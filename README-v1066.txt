XMM AI v1066
- Code Mode removed completely: the Code Mode workspace (chat/codemode.js, chat/codemode.css), its sidebar button, the /code and /code/chat/... routes (vercel.json and _redirects), the unused old Code pill/button scripts (chat/code.js, chat/code-ui.css, chat/codebtn.js, chat/codebtn.css) and the unused CODE_MODEL setting in chat/config.js are gone.
- Normal chat is unchanged. The drop-a-file glow on the chat box still works.
- Not touched: the separate Terminal app, the Cloudflare workers (their automatic coding-help detection for normal chat stays), old version snapshot folders, and the xmm_projects table in Supabase (see migration 005; drop it manually if you no longer want the saved Code Mode projects).
