xmmai-v829: unzip over the repo root, commit. No xmmai subfolder inside the zip.
Layer on top of v825, styled after the screen recording, with the XMM AI logo and name.
- Login/welcome: big "Welcome to XMM AI", blurb, Log in pill, GitHub and Google side by side (no Apple).
- New-chat screen: hero centered, composer pinned to the bottom on phone and PC, Think / Search pills, + button, voice button (waveform) that turns into the send arrow when you type.
- Phone: tap the voice button for "Hold to speak" (blue "Release to send, slide up to cancel", red "Release to cancel"). PC: voice button opens the normal voice mode.
- Round top buttons, mute + new chat, chat title, Camera / Photo / Document tiles on +, copy / like / dislike / read aloud / share / regenerate under replies.
Files: chat/v829.css, chat/v829.js (new), chat/index.html (two lines), chat/ui779.js (placeholder text only), README-v829.txt.
Undo: delete the two v829 lines in chat/index.html.
Update: top-left buttons are separate round buttons on PC and phone (no more squashed single pill). Profile pictures show in the sidebar account row (GitHub/Google photo). "Download mobile app" now shows a QR code that opens https://xllm.xmm-ai.com/?install=1 (the PWA install page) instead of the APK. The voice button no longer disappears after sending a message.
Update: hold-to-speak (blue/red screen) now also on PC, not only phone.
