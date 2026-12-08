import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_, SERVICE, opts);
const pub = () => createClient(URL_, ANON, opts);

const ORIGIN = /^https:\/\/([a-z0-9-]+\.)?xmm-ai\.com$|^http:\/\/localhost(:\d+)?$/;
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
// Supabase Auth needs an email, so each username gets an internal address. Nothing is ever sent to it.
const mail = (username: string) => username + "@u.xmm-ai.com";
const session = (s: any) => ({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: { id: s.user.id, name: s.user.user_metadata?.name ?? s.user.email.split("@")[0] } });

async function checkPassword(email: string, password: string, ip: string) {
  await limit("ip:" + ip, 30, "Too many attempts from your network.");
  await limit("pw:" + email, 5, "Too many wrong passwords.");
  const { data, error } = await pub().auth.signInWithPassword({ email, password: await seal(email, password) });
  if (error || !data.session) throw new Fail("Wrong username or password.", 401);
  await clear("pw:" + email);
  return data.session;
}

async function handle(req: Request, b: any) {
  const ip = await sha(req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "?");
  const username = String(b.username ?? "").trim().toLowerCase();
  const email = mail(username);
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

  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Fail("Username: 3-20 letters, numbers or _.");

  if (b.action === "login") return session(await checkPassword(email, password, ip));

  if (b.action === "register") {
    if (b.website) throw new Fail("Sign-up blocked."); // honeypot: only bots fill the hidden field
    if (password.length < 8 || password.length > 200) throw new Fail("Password must be at least 8 characters.");
    await limit("regip:" + ip, 10, "Too many sign-up attempts.");
    const since = new Date(Date.now() - 24 * HOUR * 1000).toISOString();
    const recent = () => admin.from("xmm_accounts").select("user_id", { count: "exact", head: true }).eq("ip_hash", ip).gt("created_at", since);
    const tooMany = "Too many new accounts from your network. Try again tomorrow.";
    const before = await recent();
    if (before.error) throw new Fail("Server error", 500);
    if ((before.count ?? 0) >= MAX_ACCOUNTS_PER_IP_PER_DAY) throw new Fail(tooMany, 429);

    const sealed = await seal(email, password);
    const made = await admin.auth.admin.createUser({ email, password: sealed, email_confirm: true, user_metadata: { name: username } });
    if (made.error || !made.data.user) {
      if (made.error?.code === "email_exists") throw new Fail("That username is taken.", 409);
      console.error("createUser", made.error?.code, made.error?.message);
      throw new Fail("Could not create the account.", 500);
    }
    const id = made.data.user.id;
    const ins = await admin.from("xmm_accounts").insert({ user_id: id, ip_hash: ip });
    const after = await recent(); // checked again so parallel requests cannot slip past the limit
    if (ins.error || after.error || (after.count ?? 0) > MAX_ACCOUNTS_PER_IP_PER_DAY) {
      await admin.auth.admin.deleteUser(id);
      throw new Fail(ins.error || after.error ? "Server error" : tooMany, ins.error || after.error ? 500 : 429);
    }
    await clear("pw:" + email);
    const r = await pub().auth.signInWithPassword({ email, password: sealed });
    if (r.error || !r.data.session) throw new Fail("Account created. Please log in.", 500);
    return session(r.data.session);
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
