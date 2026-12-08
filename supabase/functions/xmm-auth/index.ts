import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_, SERVICE, opts);
const pub = () => createClient(URL_, ANON, opts);

const ORIGIN = /^https:\/\/([a-z0-9-]+\.)?xmm-ai\.com$|^http:\/\/localhost(:\d+)?$/;
const THROWAWAY = /@(.*\.)?(mailinator\.com|guerrillamail\.[a-z]+|10minutemail\.[a-z]+|temp-mail\.[a-z]+|tempmail\.[a-z]+|yopmail\.com|trashmail\.[a-z]+|sharklasers\.com|getnada\.com|dispostable\.com|maildrop\.cc|throwawaymail\.com|fakeinbox\.com|mohmal\.com|emailondeck\.com)$/;
const HOUR = 3600, MAX_ACCOUNTS_PER_IP_PER_DAY = 3;

class Fail extends Error { constructor(msg: string, public status = 400) { super(msg); } }

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// The password stored by Supabase Auth is HMAC(server secret, password). Calling Supabase's own
// password endpoint directly can never succeed, so every guess has to pass the limiter below.
let pepperKey: CryptoKey | null = null;
async function seal(email: string, password: string) {
  if (!pepperKey) {
    const { data, error } = await admin.rpc("xmm_pepper");
    if (error || !data) throw new Fail("Server error", 500);
    pepperKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(data), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  }
  const sig = await crypto.subtle.sign("HMAC", pepperKey, new TextEncoder().encode(email + "\n" + password));
  return btoa(String.fromCharCode(...new Uint8Array(sig))) + "aA1!";
}
async function limit(key: string, max: number, what: string) {
  const { data, error } = await admin.rpc("xmm_hit", { p_key: key, p_max: max, p_lock_seconds: HOUR });
  if (error) throw new Fail("Server error", 500);
  if (data > 0) throw new Fail(`${what} Try again in ${Math.ceil(data / 60)} min.`, 429);
}
const clear = (key: string) => admin.rpc("xmm_clear", { p_key: key });
const session = (s: any) => ({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: { id: s.user.id, email: s.user.email, name: s.user.user_metadata?.name ?? "" } });

async function checkPassword(email: string, password: string, ip: string) {
  await limit("ip:" + ip, 30, "Too many attempts from your network.");
  await limit("pw:" + email, 5, "Too many wrong passwords.");
  const { data, error } = await pub().auth.signInWithPassword({ email, password: await seal(email, password) });
  if (error || !data.session) throw new Fail("Wrong email or password.", 401);
  await clear("pw:" + email);
  return data.session;
}

async function handle(req: Request, b: any) {
  const ip = await sha(req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "?");
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");

  if (b.action === "delete") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await admin.auth.getUser(token);
    if (!data.user?.email) throw new Fail("Please log in again.", 401);
    await checkPassword(data.user.email, password, ip);
    const { error } = await admin.auth.admin.deleteUser(data.user.id); // chats are removed by cascade
    if (error) throw new Fail("Could not delete the account.", 500);
    return { ok: true };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) throw new Fail("Enter a valid email.");

  if (b.action === "login") return session(await checkPassword(email, password, ip));

  if (b.action === "send_code") {
    if (b.website) return { ok: true }; // honeypot: only bots fill the hidden field
    if (THROWAWAY.test(email)) throw new Fail("Temporary email addresses are not allowed.");
    await limit("sendip:" + ip, 10, "Too many codes requested.");
    await limit("send:" + email, 4, "Too many codes requested.");
    const { error } = await pub().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) {
      console.error("send_code", error.code, error.message);
      throw new Fail(error.status === 429 ? "Too many emails right now. Try again later." : "Could not send the code email.", error.status === 429 ? 429 : 502);
    }
    return { ok: true };
  }

  // finish sign-up, or set a new password (forgot password): both need the emailed code
  if (b.action === "register") {
    const code = String(b.code ?? "").replace(/\s/g, "");
    if (password.length < 8 || password.length > 200) throw new Fail("Password must be at least 8 characters.");
    if (!/^\d{6,10}$/.test(code)) throw new Fail("Enter the code from the email.");
    await limit("code:" + email, 5, "Too many wrong codes.");
    const client = pub();
    const { data, error } = await client.auth.verifyOtp({ email, token: code, type: "email" });
    if (error || !data.user) throw new Fail("Wrong or expired code.", 401);
    const id = data.user.id;

    const known = await admin.from("xmm_accounts").select("user_id").eq("user_id", id).maybeSingle();
    if (known.error) throw new Fail("Server error", 500);
    if (!known.data) {
      const since = new Date(Date.now() - 24 * HOUR * 1000).toISOString();
      const { count, error: ce } = await admin.from("xmm_accounts").select("user_id", { count: "exact", head: true }).eq("ip_hash", ip).gt("created_at", since);
      if (ce) throw new Fail("Server error", 500);
      if ((count ?? 0) >= MAX_ACCOUNTS_PER_IP_PER_DAY) {
        await admin.auth.admin.deleteUser(id);
        throw new Fail("Too many new accounts from your network. Try again tomorrow.", 429);
      }
    }
    const name = String(b.name ?? "").trim().slice(0, 40);
    const sealed = await seal(email, password);
    const up = await admin.auth.admin.updateUserById(id, { password: sealed, ...(name ? { user_metadata: { name } } : {}) });
    if (up.error) throw new Fail("Could not save the password.", 500);
    if (!known.data) {
      const ins = await admin.from("xmm_accounts").insert({ user_id: id, ip_hash: ip });
      if (ins.error) throw new Fail("Server error", 500);
    }
    await clear("code:" + email);
    await clear("pw:" + email);
    const s = await pub().auth.signInWithPassword({ email, password: sealed });
    if (s.error || !s.data.session) throw new Fail("Account saved. Please log in.", 500);
    return session(s.data.session);
  }

  throw new Fail("Unknown action.");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json", "Vary": "Origin",
    "Access-Control-Allow-Origin": ORIGIN.test(origin) ? origin : "https://xllm.xmm-ai.com",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response(null, { headers });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  try {
    const raw = await req.text();
    if (raw.length > 4000) throw new Fail("Request too large.", 413);
    return reply(await handle(req, JSON.parse(raw)));
  } catch (e) {
    if (e instanceof Fail) return reply({ error: e.message }, e.status);
    console.error(e);
    return reply({ error: "Server error" }, 500);
  }
});
