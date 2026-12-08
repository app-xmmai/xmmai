// Accounts use usernames, so no auth email is ever sent. This "Send Email" hook refuses every request,
// which stops anyone from using Supabase's email endpoints to send mail from our domain.
Deno.serve(() =>
  new Response(JSON.stringify({ error: { http_code: 403, message: "Email sign-in is turned off" } }), {
    status: 403,
    headers: { "Content-Type": "application/json" },
  })
);
