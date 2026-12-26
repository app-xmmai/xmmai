// Host router (Vercel Routing Middleware).
//   www.xmm-ai.com     -> main site (canonical, served directly)
//   xmm-ai.com         -> 308 redirect to https://www.xmm-ai.com (same path + query)  [WWW IS FORCED, owner request v698]
//   v1185: the main app now lives on www.xmm-ai.com itself:
//     www "/" + cookie xmm_in=1 (set by chat/account.js when signed in) -> app; /login -> app (login screen) (/chat/index.html, rewrite)
//     www "/" signed out -> landing page (index.html) with a Sign in button
//   app. / xllm. / web. / xllm-pwa. / auth. -> 308 to www.xmm-ai.com (same path + query)
//   support.xmm-ai.com -> Support (/support/index.html)[rewrite on "/"]
//   status.xmm-ai.com  -> Status  (/status/index.html) [rewrite on "/"]
//   simplelauncher.xmm-ai.com -> Simple Launcher (/simplelauncher/index.html) [rewrite on "/"]
//   dev.xmm-ai.com     -> Developer / founder page (/dev/index.html) [rewrite on "/"]
//   jojoamrok.xmm-ai.com -> Jojo Amrok farm (/jojoamrok/index.html) [rewrite on "/"]
//   ANY OTHER host (other domains, unknown subdomains, *.vercel.app) -> 308 redirect to https://www.xmm-ai.com (same path + query)
export const config = { matcher: ['/((?!_vercel).*)'] };

const ROOT = 'xmm-ai.com';
const MAIN = 'https://www.' + ROOT;
const PAGES = {
  support: '/support/index.html',
  status: '/status/index.html',
  simplelauncher: '/simplelauncher/index.html',
  jojoamrok: '/jojoamrok/index.html',
  dev: '/dev/index.html',
  map: '/maps/index.html',
  code: '/code-app/index.html',   // XMM Code (PC only), code.xmm-ai.com
};
// old names -> new names (v699): app.xmm-ai.com -> xllm-pwa.xmm-ai.com, web.xmm-ai.com -> xllm.xmm-ai.com
const OLD = { app: 1, xllm: 1, web: 1, 'xllm-pwa': 1 };
const LOCAL = ['localhost', '127.0.0.1', '[::1]'];

/* Human check (Cloudflare Turnstile): asked on page load, passes for 20 minutes.
   The secret lives only in the Vercel env var TURNSTILE_SECRET. Without it the widget is still shown to
   everyone, but the server cannot verify the answer, so a bot can skip it. The installed app is not asked. */
const SITE_KEY = '0x4AAAAAAG7yqGT3R8kWa73V';
const TTL = 20 * 60;
const BOTS = /googlebot|google-inspectiontool|googleother|storebot-google|google favicon|bingbot|duckduckbot|applebot|twitterbot|facebookexternalhit|linkedinbot|telegrambot|whatsapp|discordbot|slackbot/i;

async function sign(text, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode('human.' + text));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function passed(request, secret) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)xmm_human=(\d+)\.([0-9a-f]{64})(?:;|$)/);
  return !!m && Number(m[1]) * 1000 > Date.now() && (await sign(m[1], secret || SITE_KEY)) === m[2];
}

async function verify(request, secret) {
  let ok = false;
  try {
    const token = (await request.text()).slice(0, 2048);
    const form = new URLSearchParams({ secret, response: token });
    const ip = request.headers.get('x-real-ip');
    if (ip) form.set('remoteip', ip);
    if (!secret) ok = !!token;
    else {
      const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
      ok = (await r.json()).success === true;
    }
  } catch (e) {}
  if (!ok) return new Response('failed', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  const exp = String(Math.floor(Date.now() / 1000) + TTL);
  return new Response('ok', { headers: { 'Cache-Control': 'no-store', 'Set-Cookie': `xmm_human=${exp}.${await sign(exp, secret || SITE_KEY)}; Path=/; Max-Age=${TTL}; HttpOnly; Secure; SameSite=Lax` } });
}

function challenge() {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>XMM AI</title>
<style>*{box-sizing:border-box}html,body{margin:0;min-height:100dvh;background:#05060d;color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;overflow:hidden}body{display:flex}#g{position:fixed;inset:0;z-index:0}#wrap{position:relative;z-index:1;display:flex;width:100%;height:100%}@media(min-width:761px){#wrap{flex-direction:row}}#vc{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;width:100%}@media(min-width:761px){#vc{width:42%;padding:36px}}#tc{width:100%;padding:24px;overflow:auto}@media(min-width:761px){#tc{width:58%;padding:30px 26px;border-left:1px solid rgba(255,255,255,.08)}}#o{position:relative;width:110px;height:110px;margin:0 auto 12px}#o i{position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:#7aa7ff;animation:xvs 1.1s linear infinite}#o i:nth-child(2){inset:12px;border-top-color:#c58bff;animation-duration:1.6s;animation-direction:reverse}#o i:nth-child(3){inset:24px;border-top-color:#5ef2d0;animation-duration:2.2s}#o svg{position:absolute;inset:38px;width:44px;height:44px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#o svg path.k{stroke-dasharray:30;stroke-dashoffset:30;transition:stroke-dashoffset .5s .1s}#ok .o i{animation-play-state:paused;border-top-color:#5ef2d0;opacity:.35}#ok .o svg path.k{stroke-dashoffset:0}h1{margin:0 0 8px;font-size:20px;font-weight:600}#m{margin:0 0 14px;font-size:14px;color:rgba(255,255,255,.62);min-height:20px}#b{height:4px;width:200px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin:0 auto 10px}#b bb{display:block;height:100%;width:0;background:linear-gradient(90deg,#7aa7ff,#c58bff,#5ef2d0);transition:width .45s ease}button{display:none;margin-top:6px;padding:10px 22px;border:0;border-radius:12px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}#bad button{display:inline-block}#bad .o i{border-top-color:#ff6b6b;animation-play-state:paused}#tc h2{margin:0 0 14px;font-size:17px;font-weight:700;color:#fff}#tips{display:flex;flex-direction:column;gap:10px}.tip{padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);font-size:13.5px;line-height:1.45;color:#e8ecff;cursor:pointer;transition:background .2s,border-color .2s}.tip:hover{background:rgba(255,255,255,.12);border-color:rgba(150,165,255,.35)}@keyframes xvs{to{transform:rotate(360deg)}}</style></head><body>
<canvas id="g"></canvas><div id="wrap"><div id="vc"><div id="o"><i></i><i></i><i></i><svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path class="k" d="m8.8 12.2 2.3 2.3 4.2-4.6"/></svg></div><h1 id="xvH">Checking you\u2019re human</h1><p id="m" role="status">Starting\u2026</p><div id="b"><bb id="xvB"></bb></div><button type="button">Try again</button></div><div id="tc"><h2>Tips</h2><div id="tips"></div></div></div></div>
<script>var c=document.getElementById('g'),x=c.getContext('2d'),W,H,L=[];function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);for(var l=0;l<3;l++)for(var i=0;i<(l===0?50:l===1?80:110);i++)L.push({x:Math.random(),y:Math.random(),z:0.15+l*0.35,col:l===0?'rgba(255,255,255,'+(0.4+Math.random()*0.4)+')':l===1?'rgba(160,175,255,'+(0.3+Math.random()*0.3)+')':'rgba(197,139,255,'+(0.25+Math.random()*0.25)+')'});(function f(){if(!document.getElementById('g'))return;x.clearRect(0,0,W,H);L.forEach(function(s){s.x-=s.z*0.0007;if(s.x<0){s.x=1;s.y=Math.random()}x.fillStyle=s.col;x.fillRect(s.x*W,s.y*H,s.z*1.4,s.z*1.4)});requestAnimationFrame(f)})();var TIPS=["Tap the heart in the sidebar to support XMM AI.","Ask: \u201cWrite me a Python script to scrape a website.\u201d","Generate pictures: \u201cdraw a cyberpunk cat.\u201d","Make videos up to 1 minute with the video block.","Hold the mic button to use voice input.","Your chats stay on your device \u2014 nothing leaves without you.","Switch models anytime in the composer.","Download the desktop app for Windows or Linux.","Create files, charts, and web pages right in chat.","Sign in to sync your chats across devices."];var t=document.getElementById('tips');TIPS.forEach(function(tip){var d=document.createElement('div');d.className='tip';d.textContent=tip;t.appendChild(d)});var app=matchMedia("(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)").matches&&!document.fullscreenElement||navigator.standalone===true;if(app&&navigator.cookieEnabled){document.cookie="xmm_pwa=1; Path=/; Max-Age=20; SameSite=Lax; Secure";location.reload()}function fail(){document.getElementById("m").textContent="The check failed. Refresh the page to try again."}function go(){if(app)return;if(!navigator.cookieEnabled){document.getElementById("m").textContent="Turn on cookies, then refresh the page.";return}turnstile.render("#w",{sitekey:"${SITE_KEY}",theme:"dark","error-callback":fail,callback:function(t){fetch("/__human",{method:"POST",body:t}).then(function(r){if(r.ok){document.getElementById("xvH").textContent="You\u2019re verified";document.getElementById("m").textContent="Welcome to XMM AI";document.getElementById("xvB").style.width="100%";document.getElementById("wrap").classList.add("ok");setTimeout(function(){location.reload()},600)}else fail()}).catch(fail)}})}</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=go&render=explicit" async defer></script></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export default async function middleware(request) {
  let url;
  try { url = new URL(request.url); } catch (e) { return new Response(null, { headers: { 'x-middleware-next': '1' } }); }

  const host = String(request.headers.get('x-forwarded-host') || request.headers.get('host') || url.hostname)
    .toLowerCase().split(',')[0].trim().replace(/:\d+$/, '').replace(/\.$/, '');

  // local dev
  if (LOCAL.includes(host)) return new Response(null, { headers: { 'x-middleware-next': '1' } });

  // main domain
  if (host === ROOT || host === 'www.' + ROOT) {
    if (host === ROOT) return redirect(url);   // bare xmm-ai.com -> www.xmm-ai.com
    const secret = process.env.TURNSTILE_SECRET;
    if (url.pathname === '/__human' && request.method === 'POST') return verify(request, secret);
    const page = /^\/(?:|index\.html|login|chat\/index\.html|chat\/[^/.]+-[A-Za-z0-9]{10}|share\/chat\/[A-Za-z0-9]{10})$/.test(url.pathname);
    const installed = /(?:^|;\s*)xmm_pwa=1(?:;|$)/.test(request.headers.get('cookie') || '');
    if (page && !installed && !BOTS.test(request.headers.get('user-agent') || '') && !(await passed(request, secret))) return challenge();
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const signedIn = /(?:^|;\s*)xmm_in=1(?:;|$)/.test(request.headers.get('cookie') || '');
      if (signedIn) {
        return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/chat/index.html', request.url).toString(), 'Cache-Control': 'no-store', 'Vary': 'Cookie' } });
      }
      return new Response(null, { headers: { 'x-middleware-next': '1', 'Vary': 'Cookie' } });
    }
    // /login is its own address for the login screen (no redirect, so the URL keeps saying "login")
    if (url.pathname === '/login') {
      return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/chat/index.html', request.url).toString(), 'Cache-Control': 'no-store', 'Vary': 'Cookie' } });
    }
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  // official subdomains
  const sub = host.endsWith('.' + ROOT) ? host.slice(0, -(ROOT.length + 1)) : '';
  if (sub === 'auth') return new Response(null, { status: 308, headers: { Location: MAIN + '/login', 'Cache-Control': 'no-store' } });
  if (OLD[sub]) return new Response(null, { status: 308, headers: { Location: MAIN + url.pathname + url.search, 'Cache-Control': 'no-store' } });
  if (PAGES[sub]) {
    if (url.pathname === '/') {
      return new Response(null, { headers: { 'x-middleware-rewrite': new URL(PAGES[sub], request.url).toString() } });
    }
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  // everything else -> main site
  return redirect(url);
}

function redirect(url) {
  return new Response(null, {
    status: 308,
    headers: { Location: MAIN + url.pathname + url.search, 'Cache-Control': 'no-store' },
  });
}
