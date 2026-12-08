// Supabase "Send Email" auth hook: delivers the login code through DeoMail.
// Secrets: DEOMAIL_API_KEY, SEND_EMAIL_HOOK_SECRET
import { Webhook } from "npm:standardwebhooks@1.0.0";

const FROM = "support@xmm-ai.com";
const TYPES = ["signup", "magiclink", "email", "recovery", "reauthentication"];

const fail = (code: number, message: string) => {
  console.error(code, message);
  return new Response(JSON.stringify({ error: { http_code: code, message } }), { status: code, headers: { "Content-Type": "application/json" } });
};

Deno.serve(async (req) => {
  const secret = Deno.env.get("SEND_EMAIL_HOOK_SECRET");
  const key = Deno.env.get("DEOMAIL_API_KEY");
  if (!secret || !key) return fail(500, "Email secrets are not set");

  let data: any;
  try {
    // only Supabase Auth knows the hook secret, so nobody else can send mail with this function
    data = new Webhook(secret.replace("v1,whsec_", "")).verify(await req.text(), Object.fromEntries(req.headers));
  } catch {
    return fail(401, "Bad signature");
  }

  const to = data?.user?.email;
  const code = String(data?.email_data?.token ?? "");
  if (!to || !/^\d{6,10}$/.test(code) || !TYPES.includes(data.email_data.email_action_type)) return fail(400, "Unsupported email");

  const res = await fetch("https://api.deomail.com/v1/send", {
    method: "POST",
    headers: { "X-API-Key": key, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(4000),
    body: JSON.stringify({
      from: FROM,
      to: [to],
      subject: `${code} is your XMM AI code`,
      html: `<h2>Your XMM AI code</h2><p style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</p><p>It expires soon. If you did not ask for it, ignore this email.</p>`,
    }),
  }).catch((e) => e as Error);

  if (res instanceof Error) return fail(502, "DeoMail did not answer");
  if (!res.ok) return fail(502, `DeoMail refused the email (${res.status}): ${(await res.text()).slice(0, 200)}`);
  return new Response("{}", { headers: { "Content-Type": "application/json" } });
});
