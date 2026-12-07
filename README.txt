v716: orb changes form much more when you speak (stronger mic gain + deformation).
v715: voice orb = blue dotted sphere (chat/voice714.js) that warps with the voice.
v714: hands-free voice (chat/voice713.js: auto listen, sends after 1.2 s of silence, talk over the AI to interrupt, Auto button toggles), 3D planet orb, bottom glow, keyboard button removed.
v713: voice screen Claude-style: no cloud icon, no status text, soft glow orb, plain transcript, mic becomes stop button while xllm talks.
v712: VOICE FIX: rules.txt + news now apply in voice mode (chat/rules.js matches any xllm prompt; chat/term.js puts the rules in the system prompt itself; the voice instruction now keeps all rules/news and only shortens the style). VOICE UI: chat/voice712.css (calm dark orb), new Thinking state, tap the orb to stop the AI talking (chat/voice660.js). APP: chat/ui712.css (cleaner messages, composer, sidebar, sans greeting), sidebar chat search, Ctrl/Cmd+K new chat, Ctrl/Cmd+Shift+F search. LANDING: index.html now near-black, no green.
v711: version bump of v710 (chat pictures+code saved in IndexedDB, minimal landing page). No other changes.
v710 FIX: chats now keep pictures and code. chat/term.js: full chats (uploaded pictures, generated images, files) are saved in IndexedDB (database xllm-chats); localStorage keeps a light text copy and no longer fails silently when full. Image requests now save the user line + the picture. Reopen a chat = pictures come back. chat/index.html: term.js?v=710.
v710 LANDING: index.html rebuilt minimal and professional (one accent, no orbit/globe/floating cards). Same links, install dialog, FAQ, donate and snow hooks.
xmmai-v710
NEW v710: rules.txt (top level) = one file with all AI rules and facts. chat/rules.js makes the AI read it FIRST before every answer (added to the start of the system prompt). Edit rules.txt to change what the AI knows. Includes: xllm free no paid plans, SpikeDash (web Geometry Dash), SimpleLauncher (cracked, Ely.by, simplelauncher.xmm-ai.com), how long it took (Mohammad Yasin Bayat, 3-5 months, solo), donation heart button.
E. COMPANY NAME = "XMM AI Cloud" (not Corporation). New cloud icon ONLY on the main landing page (nav logo + favicon + apple icon: media/cloud-*.png/ico). The xllm icon (chat/ + PWA icons) is unchanged. The AI prompts (chat/app.js, chat/term.js) know the company is XMM AI Cloud.
A. RENAMED HOSTS: app.xmm-ai.com -> xllm-pwa.xmm-ai.com (install page), web.xmm-ai.com -> xllm.xmm-ai.com (web chat). Old app./web. 308-redirect to the new ones (middleware.js). All links, vercel.json rules, guards, support pages updated.
   VERCEL > Domains: ADD xllm-pwa.xmm-ai.com and xllm.xmm-ai.com (CNAME to cname.vercel-dns.com). Keep app. and web. so they can redirect.
B. AI NAME = xllm, COMPANY = XMM AI (CEO Mohammad Yasin Bayat). System prompts updated in chat/app.js and chat/term.js. Title/manifest renamed to xllm.
C. INSTALL SCREEN now shows 100% in a normal browser tab (chat/forceinstall.js): removed false "installed" signals (browser fullscreen, in-app browsers), z-index max, hides everything else, re-shows itself every second.
D. LANDING PAGE: dark mode, "CEO Mohammad Yasin Bayat", no "Corporation", projects section moved above the globe section.
0. NEW LANDING PAGE (index.html): rebuilt to match the screencast style: light mint hero with floating pill nav, phone mockup, floating cards, orbit feature section, dark dotted-globe section, step cards, tabs, project cards, device cards, FAQ accordion, green footer card. Smooth dialog animation (install popup). No zoom on mobile.
   WWW: landing page is served at www.xmm-ai.com and bare xmm-ai.com 308-redirects to www.xmm-ai.com (middleware.js + vercel.json, kept from v698). In Vercel > Domains add BOTH domains, and set a DNS CNAME for www to cname.vercel-dns.com.
1. NEW forced "Install XMM AI" screen, xllm-pwa.xmm-ai.com ONLY (not xllm.xmm-ai.com). Cannot be skipped. File: chat/forceinstall.js (it has a note for Claude at the top: how it works + how to test)
   The old inline install code at the bottom of chat/index.html was removed (this replaces it).
2. Top bar is now frosted glass (transparent + weak blur) instead of a black bar. File: chat/v696.css
3. Think button yellow + chat blur (v695), donate page (donate.js), see earlier notes.
4. ?ico=5 is gone from the address. Files: chat/pwa622.js, chat/manifest.webmanifest (start_url is now "/"). The old "update, reinstall" notice is retired.
5. WWW IS FORCED: xmm-ai.com now redirects to www.xmm-ai.com (middleware.js + vercel.json). Links/canonical/sitemap/robots updated. app./web./support./status. etc are untouched.
   In Vercel > Domains: add BOTH xmm-ai.com and www.xmm-ai.com to the project, and have a DNS record for www (CNAME to cname.vercel-dns.com).
Upload/replace in your repo: middleware.js, vercel.json, robots.txt, sitemap.xml, all changed html files (just copy the whole zip), chat/pwa622.js, chat/manifest.webmanifest, chat/index.html, chat/forceinstall.js, chat/v693.css, chat/v695.css, chat/v695.js, chat/v696.css, chat/donate.js, index.html
Commit. Vercel deploys.
Optional: open chat/donate.js and set USDT_NET to your USDT network (for example "BEP-20").
