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
const session = (s: any) => ({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: { id: s.user.id, name: s.user.user_metadata?.name ?? s.user.email.split("@")[0], hasPw: s.user.email.endsWith("@u.xmm-ai.com") } });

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

  if (b.action === "status" || b.action === "addpw" || b.action === "changepw") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data: who } = await admin.auth.getUser(token);
    const u = who.user;
    if (!u) throw new Fail("Please log in again.", 401);
    const hasPw = (u.email ?? "").endsWith("@u.xmm-ai.com");
    if (b.action === "status") return { hasPassword: hasPw, twoStep: u.app_metadata?.two_step === true, name: u.user_metadata?.name ?? "" };
    await limit("ip:" + ip, 30, "Too many attempts from your network.");
    if (b.action === "addpw") {
      // Google / GitHub accounts have no password. This adds one (and a username to log in with).
      if (hasPw) throw new Fail("You already have a password. Use Change password.");
      const name = String(b.username ?? "").trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(name)) throw new Fail("Username: 3-20 letters, numbers or _.");
      if (password.length < 8 || password.length > 200) throw new Fail("Password must be at least 8 characters.");
      await limit("addpw:" + u.id, 5, "Too many tries.");
      const addr = mail(name);
      const upd = await admin.auth.admin.updateUserById(u.id, { email: addr, password: await seal(addr, password), email_confirm: true, user_metadata: { ...(u.user_metadata ?? {}), name } });
      if (upd.error) {
        if (upd.error.code === "email_exists") throw new Fail("That username is taken.", 409);
        throw new Fail("Could not add the password.", 500);
      }
      await clear("pw:" + addr);
      return { ok: true, name };
    }
    if (!hasPw) throw new Fail("You have no password yet. Add one first.");
    const np = String(b.newPassword ?? "");
    if (np.length < 8 || np.length > 200) throw new Fail("New password must be at least 8 characters.");
    await checkPassword(u.email!, password, ip);
    const upd = await admin.auth.admin.updateUserById(u.id, { password: await seal(u.email!, np) });
    if (upd.error) throw new Fail("Could not change the password.", 500);
    return { ok: true };
  }

  if (b.action === "delete") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await admin.auth.getUser(token);
    if (!data.user?.email) throw new Fail("Please log in again.", 401);
    if (data.user.email.endsWith("@u.xmm-ai.com")) await checkPassword(data.user.email, password, ip);
    const { error } = await admin.auth.admin.deleteUser(data.user.id); // chats are removed by cascade
    if (error) throw new Fail("Could not delete the account.", 500);
    return { ok: true };
  }

  if (b.action === "oauth" || b.action === "claim") {
    // "Continue with Google / GitHub": the person already has a Supabase session from GitHub.
    // They must still pick a username + password once; only then do they become a normal account.
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data: who } = await admin.auth.getUser(token);
    const u = who.user;
    if (!u || !u.identities?.some((i: any) => i.provider === "github" || i.provider === "google")) throw new Fail("Please log in again.", 401);
    const have = await admin.from("xmm_accounts").select("user_id").eq("user_id", u.id).maybeSingle();
    if (have.error) throw new Fail("Server error", 500);
    const shown = String(u.user_metadata?.name ?? "").trim() || (u.email ?? "").split("@")[0];
    if (have.data) return { claimed: true, id: u.id, name: shown, hasPw: (u.email ?? "").endsWith("@u.xmm-ai.com") };
    if (b.action === "oauth") {
      // Google / GitHub sign-in: the account is created right away with the provider's name. No password is set.
      const m = u.user_metadata ?? {};
      const nm = String(m.user_name ?? m.preferred_username ?? m.full_name ?? m.name ?? (u.email ?? "").split("@")[0] ?? "user").trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 20) || "user";
      await limit("ip:" + ip, 30, "Too many attempts from your network.");
      await limit("regip:" + ip, 10, "Too many sign-up attempts.");
      const since0 = new Date(Date.now() - 24 * HOUR * 1000).toISOString();
      const cnt = await admin.from("xmm_accounts").select("user_id", { count: "exact", head: true }).eq("ip_hash", ip).gt("created_at", since0);
      if (cnt.error) throw new Fail("Server error", 500);
      if ((cnt.count ?? 0) >= MAX_ACCOUNTS_PER_IP_PER_DAY) throw new Fail("Too many new accounts from your network. Try again tomorrow.", 429);
      const ins0 = await admin.from("xmm_accounts").insert({ user_id: u.id, ip_hash: ip });
      if (ins0.error) throw new Fail("Server error", 500);
      await admin.auth.admin.updateUserById(u.id, { user_metadata: { ...m, name: nm.length >= 3 ? nm : nm + "_user" } });
      return { claimed: true, created: true, id: u.id, name: nm.length >= 3 ? nm : nm + "_user", hasPw: false };
    }

    if (b.website) throw new Fail("Sign-up blocked.");
    const name = String(b.username ?? "").trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(name)) throw new Fail("Username: 3-20 letters, numbers or _.");
    if (password.length < 8 || password.length > 200) throw new Fail("Password must be at least 8 characters.");
    await limit("ip:" + ip, 30, "Too many attempts from your network.");
    await limit("regip:" + ip, 10, "Too many sign-up attempts.");
    await limit("claim:" + u.id, 5, "Too many tries.");
    const since = new Date(Date.now() - 24 * HOUR * 1000).toISOString();
    const recent = () => admin.from("xmm_accounts").select("user_id", { count: "exact", head: true }).eq("ip_hash", ip).gt("created_at", since);
    const tooMany = "Too many new accounts from your network. Try again tomorrow.";
    const before = await recent();
    if (before.error) throw new Fail("Server error", 500);
    if ((before.count ?? 0) >= MAX_ACCOUNTS_PER_IP_PER_DAY) throw new Fail(tooMany, 429);

    const addr = mail(name), sealed = await seal(addr, password);
    const upd = await admin.auth.admin.updateUserById(u.id, { email: addr, password: sealed, email_confirm: true, user_metadata: { name } });
    if (upd.error) {
      if (upd.error.code === "email_exists") throw new Fail("That username is taken.", 409);
      console.error("claim", upd.error.code, upd.error.message);
      throw new Fail("Could not create the account.", 500);
    }
    const ins = await admin.from("xmm_accounts").insert({ user_id: u.id, ip_hash: ip });
    const after = await recent();
    if (ins.error || after.error || (after.count ?? 0) > MAX_ACCOUNTS_PER_IP_PER_DAY) {
      await admin.auth.admin.deleteUser(u.id);
      throw new Fail(ins.error || after.error ? "Server error" : tooMany, ins.error || after.error ? 500 : 429);
    }
    await clear("pw:" + addr);
    return { ok: true };
  }

  // Desktop app login: a signed-in web session makes a one-time code, the app trades it for its own session.
  if (b.action === "device_code") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await admin.auth.getUser(token);
    if (!data.user) throw new Fail("Please log in again.", 401);
    await limit("devmake:" + data.user.id, 20, "Too many codes.");
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 letters, so no modulo bias
    const c = [...crypto.getRandomValues(new Uint8Array(8))].map((n) => abc[n % 32]).join("");
    await admin.from("xmm_device_codes").delete().eq("user_id", data.user.id);
    const ins = await admin.from("xmm_device_codes").insert({ code_hash: await sha(c), user_id: data.user.id, expires_at: new Date(Date.now() + 300000).toISOString() });
    if (ins.error) throw new Fail("Server error", 500);
    return { code: c.slice(0, 4) + "-" + c.slice(4), expires_in: 300 };
  }
  // www.xmm-ai.com/login -> app.xmm-ai.com/login/id/<id>: one use, 30 seconds. The app gets its own session.
  if (b.action === "handoff_code") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await admin.auth.getUser(token);
    if (!data.user) throw new Fail("Please log in again.", 401);
    await limit("handmake:" + data.user.id, 60, "Too many sign-ins.");
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, "0")).join("");
    const ins = await admin.from("xmm_device_codes").insert({ code_hash: await sha("h:" + id), user_id: data.user.id, expires_at: new Date(Date.now() + 30000).toISOString() });
    if (ins.error) throw new Fail("Server error", 500);
    return { id };
  }
  if (b.action === "handoff_login") {
    await limit("hand:" + ip, 60, "Too many tries.");
    const got = await admin.from("xmm_device_codes").delete().eq("code_hash", await sha("h:" + String(b.id ?? ""))).gt("expires_at", new Date().toISOString()).select("user_id").maybeSingle();
    if (got.error) throw new Fail("Server error", 500);
    if (!got.data) throw new Fail("This sign-in link expired. Please log in again.", 401);
    const who = await admin.auth.admin.getUserById(got.data.user_id);
    const link = await admin.auth.admin.generateLink({ type: "magiclink", email: who.data.user?.email ?? "" });
    if (link.error) throw new Fail("Server error", 500);
    const r = await pub().auth.verifyOtp({ token_hash: link.data.properties.hashed_token, type: "magiclink" });
    if (r.error || !r.data.session) throw new Fail("Server error", 500);
    return session(r.data.session);
  }
  if (b.action === "twostep") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await admin.auth.getUser(token);
    if (!data.user) throw new Fail("Please log in again.", 401);
    const r = await admin.auth.admin.updateUserById(data.user.id, { app_metadata: { two_step: b.on === true } });
    if (r.error) throw new Fail("Server error", 500);
    return { on: b.on === true };
  }
  if (b.action === "device_login") {
    await limit("dev:" + ip, 10, "Too many tries.");
    const c = String(b.code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const got = await admin.from("xmm_device_codes").delete().eq("code_hash", await sha(c)).gt("expires_at", new Date().toISOString()).select("user_id").maybeSingle();
    if (got.error) throw new Fail("Server error", 500);
    if (!got.data) throw new Fail("Wrong or expired code.", 401);
    const who = await admin.auth.admin.getUserById(got.data.user_id);
    const link = await admin.auth.admin.generateLink({ type: "magiclink", email: who.data.user?.email ?? "" });
    if (link.error) throw new Fail("Server error", 500);
    const r = await pub().auth.verifyOtp({ token_hash: link.data.properties.hashed_token, type: "magiclink" });
    if (r.error || !r.data.session) throw new Fail("Server error", 500);
    await clear("dev:" + ip);
    return session(r.data.session);
  }

  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Fail("Username: 3-20 letters, numbers or _.");

  if (b.action === "login") {
    const s: any = await checkPassword(email, password, ip);
    if (s.user.app_metadata?.two_step) {
      await limit("two:" + s.user.id, 10, "Too many tries.");
      const c = String(b.code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const got = await admin.from("xmm_device_codes").delete().eq("code_hash", await sha(c)).eq("user_id", s.user.id).gt("expires_at", new Date().toISOString()).select("user_id").maybeSingle();
      if (!got.data) throw new Fail("2-step verification: enter a login code from a signed-in device.", 401);
    }
    return session(s);
  }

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
    "Access-Control-Allow-Origin": ORIGIN.test(origin) ? origin : "https://www.xmm-ai.com",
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
