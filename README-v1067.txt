XMM AI v1067
- NEW: XMM Code, a separate app at code.xmm-ai.com (files in /code-app/). PC only. Codex-style layout: icon rail, Recents, chat, files + preview panel.
  It is a normal chat with its own name ("XMM Code"), tuned for code (worker coding mode). Files in the answer show in the right panel with Code / Preview tabs.
- Login sync: no second login. /sync.html (served on xllm.xmm-ai.com) hands the short-lived access token to code.xmm-ai.com (only that origin is allowed; the refresh token never leaves xllm).
  First visit shows "Syncing your workspace, this may take a moment", then you are in. Not signed in on xllm: it asks you to sign in there and continues by itself.
- Code chats sync: stored per account in the existing Supabase table xmm_projects (ids cc_*, same RLS as before, max 50). No database change needed.
- Mobile: code.xmm-ai.com shows "Code mode is available for PC only for now". xllm sidebar has a "Code" button: PC opens the app, phones/tablets show that notice.
- Removed the duplicate Preview button: the top-bar one is hidden while the side panel (which has its own) is open.
- No more "How can I help you?" at the start of answers: client prompt (chat/ui2.js) and worker (WORKER-LLM3.js, paste it into xllm-api-2 again) both tell the AI to answer directly.
- middleware.js: new host code.xmm-ai.com -> /code-app/index.html. Add the domain code.xmm-ai.com in Vercel (Project -> Domains) and a DNS CNAME to cname.vercel-dns.com.
