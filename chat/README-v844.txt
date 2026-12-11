xmmai-v844 (iPhone layout + forced optimizer)

Unzip / drop the folder over the repo root and commit.
Open at /xmmai-v844/  (e.g. https://www.xmm-ai.com/xmmai-v844/)

CHANGES vs 842
--------------
1. Forced first-run (and every run for this version) "Optimizing the app for your device" screen.
   - Exactly 12 seconds. No skip button.
   - Steps shown: detect screen → safe-area → measure viewport → calc button positions → align header/input → remove black bars → final pass.
   - During it the real screen size (innerWidth/innerHeight + devicePixelRatio) and safe-area insets are read and written into CSS variables.
   - All header buttons (sidebar, new-chat, login, more) are forced to the exact same height so none sits higher than another.

2. Full-bleed / kill black bars on iPhone 8, SE, and every other phone
   - viewport-fit=cover + black-translucent status bar
   - #app locked to measured 100dvh / -webkit-fill-available
   - position:fixed; inset:0 on html/body and #app
   - safe-area-inset-top/bottom applied consistently to header and input bar
   - On short screens (h < 700, classic iPhone 8/SE) tighter but even padding so nothing looks "higher"

3. Browser-test ready
   - Works under Chrome DevTools device mode for:
     • iPhone 8 (375×667)
     • iPhone 16 Pro Max (430×932 + dynamic island)

Same lean single-file architecture, same Supabase session key, same worker.
