xmmai-v847be: unzip over the repo root, commit. No xmmai subfolder inside.
- New icon (Geometric X) on every icon file: chat, landing page, favicons, PWA, map (with pin). Minecraft/SimpleLauncher icons untouched.
- icons/: all 3 versions (monogram, geometric, tech) as SVG+PNG. Swap with: node icons/apply-icon.js monogram|geometric|tech
- chat/v847.css + chat/v847.js: recording-style UI for mobile and PC: round sidebar button, [sound | new chat] pill, stacked logo hero, new composer, Think/Search pills, circle plus/voice buttons, first-run Welcome + Start Chat, new Settings sheet, XMM AI branding, entrance/press animations.
- Login, Supabase, chat logic untouched. Remove the 2 v847 lines in chat/index.html to go back to v840.
