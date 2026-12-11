xmmai-v825: unzip over the repo root, commit. No xmmai subfolder inside the zip.
New: chat UI rebuilt to look like the screen recording (sidebar with logo/search/collapse, New chat pill, date-grouped chats, account row with menu, collapsed top-left pill, centered composer card with DeepThink / Search pills, search modal, settings modal). Works on phone (drawer sidebar) and PC.
Removed: the Code tab and code shortcuts in the sidebar, and the "..." button in the top bar.
Files: chat/v825.css, chat/v825.js (new, loaded last), chat/index.html (two lines added).
Note: DeepThink and Search are on/off pills (state saved, exposed as window.XMM825) - they are not wired to the AI yet. Not tested against the live server.
