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
  return new Response("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:440px) and (device-height:956px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1320x2868.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:430px) and (device-height:932px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1290x2796.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:428px) and (device-height:926px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1284x2778.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:420px) and (device-height:912px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1260x2736.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1242x2688.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:2) and (orientation:portrait)\" href=\"/img/splash/xmm-828x1792.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:414px) and (device-height:736px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1242x2208.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:402px) and (device-height:874px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1206x2622.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:393px) and (device-height:852px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1179x2556.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:390px) and (device-height:844px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1170x2532.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:375px) and (device-height:812px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)\" href=\"/img/splash/xmm-1125x2436.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:375px) and (device-height:667px) and (-webkit-device-pixel-ratio:2) and (orientation:portrait)\" href=\"/img/splash/xmm-750x1334.png\"><link rel=\"apple-touch-startup-image\" media=\"(device-width:320px) and (device-height:568px) and (-webkit-device-pixel-ratio:2) and (orientation:portrait)\" href=\"/img/splash/xmm-640x1136.png\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>XMM AI</title><style>*{box-sizing:border-box}html,body{margin:0;min-height:100dvh;background:#05060d;color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;overflow:hidden}body{display:flex}#g{position:fixed;inset:0;z-index:0}#wrap{position:relative;z-index:1;display:flex;width:100%;height:100dvh}#vc{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;width:50%;background:rgba(0,0,0,0.3)}#tc{width:50%;padding:28px 24px;border-left:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column}#o{width:72px;height:72px;margin:0 auto 10px}#o img{width:100%;height:100%;object-fit:cover;display:block;border-radius:12px}h1{margin:0 0 6px;font-size:20px;font-weight:600}#m{margin:0 0 10px;font-size:13px;color:rgba(255,255,255,.62);min-height:18px}#b{height:3px;width:180px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden;margin:0 auto 10px}#b bb{display:block;height:100%;width:0;background:linear-gradient(90deg,#7aa7ff,#c58bff,#5ef2d0);transition:width .45s ease}button{display:none;margin-top:8px;padding:10px 22px;border:0;border-radius:12px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}.showbtn{display:inline-block}#tc h2{margin:0 0 12px;font-size:17px;font-weight:700;color:#fff}#tips{display:flex;flex-direction:column;gap:10px;flex:1}.tip{padding:16px 18px;border-radius:14px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.03);color:#e8ecff;font-size:15px;line-height:1.45;display:flex;align-items:center;gap:14px;overflow:hidden}.tip img{width:44px;height:44px;border-radius:10px;object-fit:cover;flex-shrink:0}.tip .t{flex:1}@keyframes tipfade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@media(max-width:760px){#wrap{flex-direction:column}#vc,#tc{width:100%}}#tc{min-height:0}#tips{min-height:0}.tip{flex:1;min-height:0;flex-direction:column;align-items:stretch;gap:0;padding:0;border-radius:22px}.tip img{flex:1 1 0;min-height:0;width:100%;height:100%;object-fit:cover}.tip .t{flex:none;padding:16px 18px;font-size:16px;font-weight:600}@media(max-width:760px){#wrap #vc{flex:none;padding:12px 24px}#wrap #tc{flex:1;padding:14px 16px}#o{width:52px;height:52px}}</style></head><body><div id=\"xsp\" hidden style=\"position:fixed;top:0;left:0;right:0;height:100vh;z-index:2147483646;background:#0a0a0a;transition:opacity .25s\"><div style=\"position:absolute;top:50%;left:0;right:0;margin-top:-68px;text-align:center;color:#fff;font:700 22px -apple-system,system-ui,sans-serif\"><img alt=\"\" width=\"96\" height=\"96\" style=\"display:block;margin:0 auto 18px;border-radius:22px\" src=\"data:image/png;base64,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\">XMM AI</div></div><script>(function(){var s=document.getElementById('xsp');if(!(navigator.standalone===true||matchMedia('(display-mode:standalone)').matches)||!navigator.cookieEnabled){s.remove();return}s.hidden=false;var t=Date.now();var i=setInterval(function(){var a=Date.now()-t;if(a>500&&(document.documentElement.classList.contains('xok'))||a>12000){clearInterval(i);s.style.opacity=0;setTimeout(function(){s.remove()},300)}},100)})()</script><script>window.SITE_KEY=\"0x4AAAAAAG7yqGT3R8kWa73V\";</script><canvas id=\"g\"></canvas><div id=\"wrap\"><div id=\"vc\"><div id=\"o\"><img src=\"/chat/icon.svg\" alt=\"XMM AI\"></div><h1 id=\"xvH\">Checking you&rsquo;re human</h1><p id=\"m\" role=\"status\">Verifying&hellip;</p><div id=\"b\"><bb id=\"xvB\"></bb></div><div id=\"w\" style=\"min-height:68px;margin-top:12px\"></div><button type=\"button\" id=\"xvBtn\">Try again</button></div><div id=\"tc\"><h2>Tips</h2><div id=\"tips\"></div></div></div><script>var c=document.getElementById('g'),x=c.getContext('2d'),W,H,L=[];function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);for(var l=0;l<3;l++)for(var i=0;i<(l===0?50:l===1?80:110);i++)L.push({x:Math.random(),y:Math.random(),z:0.15+l*0.35,col:l===0?'rgba(255,255,255,'+(0.4+Math.random()*0.4)+')':l===1?'rgba(160,175,255,'+(0.3+Math.random()*0.3)+')':'rgba(197,139,255,'+(0.25+Math.random()*0.25)+')'});(function f(){if(!document.getElementById('g'))return;x.clearRect(0,0,W,H);L.forEach(function(s){s.x-=s.z*0.0007;if(s.x<0){s.x=1;s.y=Math.random()}x.fillStyle=s.col;x.fillRect(s.x*W,s.y*H,s.z*1.4,s.z*1.4)});requestAnimationFrame(f)})();var TIPS=[{t:\"Tap the heart in the sidebar to support XMM AI.\",i:\"/chat/tips/heart.svg\"},{t:\"Ask: \\u201cWrite me a Python script to scrape a website.\\u201d\",i:\"/chat/tips/code.svg\"},{t:\"Generate pictures: \\u201cdraw a cyberpunk cat.\\u201d\",i:\"/chat/tips/image.svg\"},{t:\"Make videos up to 1 minute with the video block.\",i:\"/chat/tips/video.svg\"},{t:\"Hold the mic button to use voice input.\",i:\"/chat/tips/mic.svg\"},{t:\"Your chats stay on your device that\\u2019s private \\u2014 nothing leaves without you.\",i:\"/chat/tips/privacy.svg\"},{t:\"Switch models anytime in the composer.\",i:\"/chat/tips/model.svg\"},{t:\"Download the desktop app for Windows or Linux.\",i:\"/chat/tips/download.svg\"},{t:\"Create files, charts, and web pages right in chat.\",i:\"/chat/tips/files.svg\"},{t:\"Sign in to sync your chats across devices.\",i:\"/chat/tips/sync.svg\"}];var ti=document.getElementById('tips'),cur=0;function renderTip(){ti.innerHTML='';var d=document.createElement('div');d.className='tip';d.style.animation='tipfade .45s ease both';var im=document.createElement('img');im.src=TIPS[cur].i.replace('.svg','-wide.svg');im.alt='';d.appendChild(im);var tx=document.createElement('div');tx.className='t';tx.textContent=TIPS[cur].t;d.appendChild(tx);ti.appendChild(d)}function nextTip(){cur=(cur+1)%TIPS.length;renderTip()}renderTip();setInterval(nextTip,4500);var app=matchMedia(\"(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)\").matches&&!document.fullscreenElement||navigator.standalone===true;if(app&&navigator.cookieEnabled){document.cookie=\"xmm_pwa=1; Path=/; Max-Age=20; SameSite=Lax; Secure\";location.reload()}function fail(){document.getElementById(\"m\").textContent=\"The check failed. Refresh the page to try again.\";document.getElementById(\"xvBtn\").classList.add(\"showbtn\")}function go(){if(app)return;if(!navigator.cookieEnabled){document.getElementById(\"m\").textContent=\"Turn on cookies, then refresh the page.\";return}if(typeof turnstile===\"undefined\"){setTimeout(go,300);return}turnstile.render(\"#w\",{sitekey:window.SITE_KEY,theme:\"dark\",\"error-callback\":fail,callback:function(t){document.getElementById(\"xvB\").style.width=\"100%\";document.getElementById(\"xvH\").textContent=\"You\\u2019re verified\";document.getElementById(\"m\").textContent=\"Welcome to XMM AI\";fetch(\"/__human\",{method:\"POST\",body:t}).then(function(r){if(r.ok){setTimeout(function(){location.reload()},600)}else fail()}).catch(fail)}})}window.addEventListener('load',function(){go()});document.getElementById(\"xvBtn\").onclick=function(){if(typeof turnstile!==\"undefined\")turnstile.reset();go()};</script><script src=\"https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit\" async defer onload=\"go()\"></script></body></html>",{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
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
