xmmai-v814: unzip over the repo root, commit. No xmmai subfolder inside the zip.
Still ONE stylesheet (chat/app.css) + one UI script (chat/app.js). The useful features are back as feature code only:
- ui779.js: top model pill (with Thinking + Web search switches), "..." menu (export / delete chat), voice button, per-message Read aloud + Copy
- v678.js: sidebar with chat search, user menu and Settings window
- v761.js: Thinking panel (search / read steps) + sidebar footer (About, Contact, Privacy, Donate, profile)
- voice660.js + voice714.js: voice mode ring / orb
Their CSS was filtered to feature rules only (no layout, #win/#log/#in/#top rules), merged into app.css. Old layout layers stay removed.
Backdrop (black grid + rays from your screenshot) now shows on every screen, not only the new-chat screen.
Not restored on purpose: snow/season effects, mascot, gemini/kimi/glass layers, v757/v760/v781/v783-v796.
Changed: chat/index.html, chat/app.css, chat/app.js. Supabase / WORKER.js untouched.
