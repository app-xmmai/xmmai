XMM AI v1044
- Code Mode redesigned in the style of the Codex / Claude Code apps.
- Multiple projects, each with its own files, tabs and threads. Sidebar: New thread, New project, Upload project; projects list with their threads (rename/delete via the dots menu).
- Chat-first main view ("Let's build"), composer at the bottom with + upload, model switcher, reasoning effort (low/medium/high), auto-fix toggle and send/stop.
- Right panel with tabs: Changes (per-file diffs with +/- counts, syntax highlight, Open/Revert, Revert all / Accept all), Files (explorer + editor), Preview (live iframe with error console and red badge on errors).
- Header chip shows total +/- lines and files changed. Agent file edits appear as clickable cards in the chat.
- Old v1 Code Mode data is migrated into "Project 1".
Files: chat/codemode.js, chat/codemode.css, chat/index.html (version bump).
