xmmai-v699
0. NEW LANDING PAGE (index.html): rebuilt to match the screencast style: light mint hero with floating pill nav, phone mockup, floating cards, orbit feature section, dark dotted-globe section, step cards, tabs, project cards, device cards, FAQ accordion, green footer card. Smooth dialog animation (install popup). No zoom on mobile.
   WWW: landing page is served at www.xmm-ai.com and bare xmm-ai.com 308-redirects to www.xmm-ai.com (middleware.js + vercel.json, kept from v698). In Vercel > Domains add BOTH domains, and set a DNS CNAME for www to cname.vercel-dns.com.
1. NEW forced "Install XMM AI" screen, app.xmm-ai.com ONLY (not web.xmm-ai.com). Cannot be skipped. File: chat/forceinstall.js (it has a note for Claude at the top: how it works + how to test)
   The old inline install code at the bottom of chat/index.html was removed (this replaces it).
2. Top bar is now frosted glass (transparent + weak blur) instead of a black bar. File: chat/v696.css
3. Think button yellow + chat blur (v695), donate page (donate.js), see earlier notes.
4. ?ico=5 is gone from the address. Files: chat/pwa622.js, chat/manifest.webmanifest (start_url is now "/"). The old "update, reinstall" notice is retired.
5. WWW IS FORCED: xmm-ai.com now redirects to www.xmm-ai.com (middleware.js + vercel.json). Links/canonical/sitemap/robots updated. app./web./support./status. etc are untouched.
   In Vercel > Domains: add BOTH xmm-ai.com and www.xmm-ai.com to the project, and have a DNS record for www (CNAME to cname.vercel-dns.com).
Upload/replace in your repo: middleware.js, vercel.json, robots.txt, sitemap.xml, all changed html files (just copy the whole zip), chat/pwa622.js, chat/manifest.webmanifest, chat/index.html, chat/forceinstall.js, chat/v693.css, chat/v695.css, chat/v695.js, chat/v696.css, chat/donate.js, index.html
Commit. Vercel deploys.
Optional: open chat/donate.js and set USDT_NET to your USDT network (for example "BEP-20").
