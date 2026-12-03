xmmai-v585  (terminal look for app.xmm-ai.com)
1. In your repo, rename chat/index.html -> chat/index-old.html   (backup, so you can go back)
2. Upload the new chat/index.html from this zip into chat/
3. Delete the "terminal" folder from the repo root
4. Commit. Vercel deploys. Open https://app.xmm-ai.com
It uses your existing chat/config.js (GROQ_PROXY), manifest.webmanifest, icons and sw.js. Nothing else is touched.
