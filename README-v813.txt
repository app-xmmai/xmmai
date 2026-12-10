xmmai-v813: unzip over the repo root, commit. No xmmai subfolder inside the zip.
- New-chat screen rebuilt to match the reference: rounded app icon, centered headline, centered pill suggestions, pill input ("Try xllm", white arrow button), black grid backdrop.
- Mobile: same layout, hero centered in the free space, pills wrap centered above the input, input docked at the bottom (safe-area aware).
- Old PC-only hero (v790 band/ring) disabled; it was hiding the suggestion pills and fighting the composer layout.
- Normal chat after the first message, code tab, voice, login, Supabase, WORKER.js: untouched.
Changed: chat/index.html (loads v813.css/js, v790.js removed). New: chat/v813.css, chat/v813.js.
