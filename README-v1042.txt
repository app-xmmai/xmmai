XMM AI v1042
- New "Code Mode" button in the sidebar (under New chat). Opens a full-screen dark IDE: file explorer, syntax-highlighted multi-file editor with tabs, coding agent chat, live preview.
- Uses the strongest Gemini model your worker exposes (ranked automatically: Pro > Flash, newest first), with fallback to the next Gemini models, then CODE_MODEL.
- Upload files, a folder, or a ZIP (drag and drop works). Project context (file tree + contents) is sent with every request. Download the project as a ZIP.
- The agent creates/edits/deletes whole files, debugs, and auto-fixes preview runtime errors (up to 2 rounds, toggle "auto-fix").
- Requires a signed-in XMM account (same check as the rest of the app). Project autosaves in localStorage.
Files: chat/codemode.js, chat/codemode.css, chat/index.html (2 lines). Nothing existing was changed.
