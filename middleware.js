// Host router (Vercel Routing Middleware).
//   www.xmm-ai.com     -> main site (canonical, served directly)
//   xmm-ai.com         -> 308 redirect to https://www.xmm-ai.com (same path + query)  [WWW IS FORCED, owner request v698]
//   v1185: the main app now lives on www.xmm-ai.com itself:
//     www "/" + cookie xmm_in=1 (set by chat/account.js when signed in) or ?signin=1 -> app (/chat/index.html, rewrite)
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
  code: '/code-app/index.html',   // XMM Code (PC only), code.xmm-ai.com
};
// old names -> new names (v699): app.xmm-ai.com -> xllm-pwa.xmm-ai.com, web.xmm-ai.com -> xllm.xmm-ai.com
const OLD = { app: 1, xllm: 1, web: 1, 'xllm-pwa': 1 };
const LOCAL = ['localhost', '127.0.0.1', '[::1]'];

export default function middleware(request) {
  let url;
  try { url = new URL(request.url); } catch (e) { return new Response(null, { headers: { 'x-middleware-next': '1' } }); }

  const host = String(request.headers.get('x-forwarded-host') || request.headers.get('host') || url.hostname)
    .toLowerCase().split(',')[0].trim().replace(/:\d+$/, '').replace(/\.$/, '');

  // local dev
  if (LOCAL.includes(host)) return new Response(null, { headers: { 'x-middleware-next': '1' } });

  // main domain
  if (host === ROOT || host === 'www.' + ROOT) {
    if (host === ROOT) return redirect(url);   // bare xmm-ai.com -> www.xmm-ai.com
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const signedIn = /(?:^|;\s*)xmm_in=1(?:;|$)/.test(request.headers.get('cookie') || '');
      if (signedIn || url.searchParams.get('signin') === '1') {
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
  if (sub === 'auth') return new Response(null, { status: 308, headers: { Location: MAIN + '/?signin=1', 'Cache-Control': 'no-store' } });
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
