xmmai-v815: unzip over the repo root, commit. No xmmai subfolder inside the zip.
- New layer on top of the old main UI (chat/v815.css + chat/v815.js, loaded last in chat/index.html).
- Matches the reference: black grid/ray backdrop, rainbow-ring app icon, "Built for the future. Available today.", pills App / Web / Desktop / Donate, pill input "Try xllm" with white arrow button.
- Shown on the empty new-chat screen; hides on the first message and the old chat UI continues as before.
- Sidebar (#side) and voice mode (#vo) are untouched and stay above the layer (z-index 25 vs 30+ / 80). Two small ghost buttons in the corners open the sidebar and voice mode, since the old top bar is covered.
- Pills: App -> /downloads/xmmai.apk, Desktop -> /downloads/XMM-AI-Setup.exe, Web -> focuses input, Donate -> existing donate page. Edit LINKS at the top of chat/v815.js.
- Changed: chat/index.html (2 tags). New: chat/v815.css, chat/v815.js. Supabase / WORKER.js untouched. Not tested in a browser.

Update (same v815): voice mode (wave) + upload (+) buttons inside the "Try xllm" input; App/Web/Desktop/Donate pills replaced by tappable suggestions (edit SUG in chat/v815.js); corner voice button removed (sidebar button stays); Agent Mode removed (chat/agent.js, agent.css, v802.js, firefox extension file deleted, script tags removed). Not tested in a browser.
