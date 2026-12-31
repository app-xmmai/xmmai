// Host router (Vercel Routing Middleware).
// www.xmm-ai.com     -> main site
// xmm-ai.com         -> 308 redirect to https://www.xmm-ai.com
// www "/" + cookie xmm_in=1 -> app; signed out -> landing page
// support/status/simplelauncher/dev/jojoamrok/map/code subdomains -> their pages
// other hosts -> 308 redirect to www.xmm-ai.com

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
  code: '/code-app/index.html', // XMM Code (PC only), code.xmm-ai.com
};

// Old names -> new names.
const OLD = { app: 1, xllm: 1, web: 1, 'xllm-pwa': 1 };
const LOCAL = ['localhost', '127.0.0.1', '[::1]'];

export default async function middleware(request) {
  let url;

  try {
    url = new URL(request.url);
  } catch (e) {
    return next();
  }

  const host = String(
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    url.hostname
  )
    .toLowerCase()
    .split(',')[0]
    .trim()
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');

  // Local development.
  if (LOCAL.includes(host)) return next();

  // Redirect the old platform hostname.
  const isPlatform = host === 'platforms.' + ROOT;

  if (host === 'platform.' + ROOT) {
    return redirectTo(
      'https://platforms.' + ROOT + url.pathname + url.search,
      308
    );
  }

  // Main site and API platform.
  if (host === ROOT || host === 'www.' + ROOT || isPlatform) {
    if (host === ROOT) return redirect(url);

    // The API platform uses the login on www.
    if (isPlatform && url.pathname === '/login') {
      return redirectTo(MAIN + '/login?next=platforms', 307);
    }

    // Home page: show the app for signed-in users, otherwise continue to landing page.
    if (url.pathname === '/' || url.pathname === '/index.html') {
      if (isPlatform) {
        return rewrite(request, '/developers/index.html', {
          'Cache-Control': 'no-store',
        });
      }

      const signedIn = /(?:^|;\s*)xmm_in=1(?:;|$)/.test(
        request.headers.get('cookie') || ''
      );

      if (signedIn) {
        return rewrite(request, '/chat/index.html', {
          'Cache-Control': 'no-store',
          Vary: 'Cookie',
        });
      }

      return next({ Vary: 'Cookie' });
    }

    // API platform landing page.
    if (url.pathname === '/api' || url.pathname === '/api/') {
      return rewrite(request, '/developers/index.html', {
        'Cache-Control': 'no-store',
      });
    }

    // Desktop login route.
    if (/^\/login\/desktop\/[a-f0-9]{32}$/.test(url.pathname)) {
      return rewrite(request, '/login/desktop/index.html', {
        'Cache-Control': 'no-store',
      });
    }

    // Keep /login in the address bar while serving the app login screen.
    if (url.pathname === '/login') {
      return rewrite(request, '/chat/index.html', {
        'Cache-Control': 'no-store',
        Vary: 'Cookie',
      });
    }

    return next();
  }

  // Official subdomains.
  const sub = host.endsWith('.' + ROOT)
    ? host.slice(0, -(ROOT.length + 1))
    : '';

  if (sub === 'auth') {
    return redirectTo(MAIN + '/login', 308);
  }

  if (OLD[sub]) {
    return redirectTo(MAIN + url.pathname + url.search, 308);
  }

  if (PAGES[sub]) {
    // XMM Code requires a signed-in account.
    // Maps and the API endpoint remain open.
    if (
      sub === 'code' &&
      (url.pathname === '/' || url.pathname === '/index.html') &&
      !/(?:^|;\s*)xmm_in=1(?:;|$)/.test(
        request.headers.get('cookie') || ''
      )
    ) {
      return redirectTo(MAIN + '/login?next=code', 307);
    }

    if (url.pathname === '/') {
      return rewrite(request, PAGES[sub]);
    }

    return next();
  }

  // Unknown domains and subdomains go to the main site.
  return redirect(url);
}

function next(extraHeaders = {}) {
  return new Response(null, {
    headers: {
      'x-middleware-next': '1',
      ...extraHeaders,
    },
  });
}

function rewrite(request, pathname, extraHeaders = {}) {
  return new Response(null, {
    headers: {
      'x-middleware-rewrite': new URL(pathname, request.url).toString(),
      ...extraHeaders,
    },
  });
}

function redirect(url) {
  return redirectTo(MAIN + url.pathname + url.search, 308);
}

function redirectTo(location, status) {
  return new Response(null, {
    status,
    headers: {
      Location: location,
      'Cache-Control': 'no-store',
    },
  });
}
