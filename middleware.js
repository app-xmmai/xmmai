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
<style>body{margin:0;min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#000;color:#ececec;font:16px system-ui,sans-serif;text-align:center;padding:20px;box-sizing:border-box}img{border-radius:18px}h1{font-size:26px;font-weight:300;margin:0}p{margin:0;color:#999;min-height:20px}</style></head><body>
<img src="/chat/icon-512.png?v=1151" alt="XMM AI" width="76" height="76"><div id="w" style="min-height:65px"></div><h1>Checking that you are human</h1><p id="m" role="status"></p>
<script>/* installed app (PWA): let this one load through without a check */
var app=matchMedia("(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)").matches&&!document.fullscreenElement||navigator.standalone===true;
if(app&&navigator.cookieEnabled){document.cookie="xmm_pwa=1; Path=/; Max-Age=20; SameSite=Lax; Secure";location.reload()}
function fail(){document.getElementById("m").textContent="The check failed. Refresh the page to try again."}
function go(){if(app)return;if(!navigator.cookieEnabled){document.getElementById("m").textContent="Turn on cookies, then refresh the page.";return}turnstile.render("#w",{sitekey:"${SITE_KEY}",theme:"dark","error-callback":fail,callback:function(t){fetch("/__human",{method:"POST",body:t}).then(function(r){if(r.ok)location.reload();else fail()}).catch(fail)}})}</script>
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
