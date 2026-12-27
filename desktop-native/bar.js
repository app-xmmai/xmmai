// Desktop window buttons, floating over the app (no separate title bar). Shared by xmm.py and main.go.
(function () {
  if (window !== window.top) return;
  var send = function (a) {
    if (window.webkit && webkit.messageHandlers && webkit.messageHandlers.xwin) webkit.messageHandlers.xwin.postMessage(a);
    else if (window.xwin) window.xwin(a);
  };
  var CTL = 'button,a,input,select,textarea,label,summary,[role=button],[onclick]';
  function start() {
    var n = document.createElement('div');
    n.id = 'xmmwin';
    n.setAttribute('popover', 'manual');
    var svg = function (d) { return '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="' + d + '"/></svg>'; };
    n.innerHTML = '<style>#xmmwin{position:fixed;inset:8px 8px auto auto;margin:0;border:0;overflow:visible;z-index:2147483647;display:flex;gap:2px;padding:3px;border-radius:11px;background:rgba(127,127,127,.12)}' +
      '#xmmwin b{display:flex;align-items:center;justify-content:center;width:32px;height:26px;border-radius:8px;color:#d8d8de;cursor:default}' +
      '#xmmwin b:hover{background:rgba(255,255,255,.12);color:#fff}#xmmwin b[data-a=close]:hover{background:#e5484d}</style>' +
      '<b data-a="min" title="Minimize">' + svg('M2 6h8') + '</b><b data-a="max" title="Maximize">' + svg('M3.5 2h5A1.5 1.5 0 0 1 10 3.5v5A1.5 1.5 0 0 1 8.5 10h-5A1.5 1.5 0 0 1 2 8.5v-5A1.5 1.5 0 0 1 3.5 2z') + '</b><b data-a="close" title="Close">' + svg('M2.5 2.5l7 7M9.5 2.5l-7 7') + '</b>';
    n.addEventListener('click', function (e) { var b = e.target.closest('b'); if (b) send(b.dataset.a); });
    document.documentElement.appendChild(n);
    // dragging the empty top strip moves the window; a plain click is left alone
    var from = null;
    addEventListener('mousedown', function (e) {
      from = null;
      if (e.button || e.clientY > 44 || e.target.closest(CTL + ',#xmmwin') || getComputedStyle(e.target).cursor !== 'default' && getComputedStyle(e.target).cursor !== 'auto') return;
      if (e.detail === 2) send('max'); else from = [e.screenX, e.screenY];
    }, true);
    addEventListener('mousemove', function (e) {
      if (!from || !(e.buttons & 1)) { from = null; return; }
      if (Math.abs(e.screenX - from[0]) + Math.abs(e.screenY - from[1]) > 5) { from = null; send('drag'); }
    }, true);
    // slide the app's own top-right controls aside, without ever undoing a move that is already right
    var moved = new Map();
    setInterval(function () {
      var d = document.querySelectorAll('dialog[open]'), host = d.length ? d[d.length - 1] : document.documentElement;
      if (n.parentNode !== host) host.appendChild(n);
      if (n.showPopover && !n.matches(':popover-open')) n.showPopover();
      var p = n.getBoundingClientRect(), found = [], dx = 0;
      document.querySelectorAll(CTL).forEach(function (el) {
        if (n.contains(el)) return;
        var r = el.getBoundingClientRect(), o = moved.get(el) || [0, 0];
        var left = r.left - o[0], top = r.top - o[1]; // where the app itself put it
        if (!r.width || top >= p.bottom || top + r.height <= 0 || left < innerWidth / 2 || r.width > innerWidth / 3) return;
        found.push({ el: el, right: left + r.width, mid: top + r.height / 2 });
        dx = Math.max(dx, left + r.width - p.left + 6);
      });
      var next = new Map();
      found.forEach(function (f) {
        if (!dx || found.some(function (g) { return g.el !== f.el && g.el.contains(f.el); })) return;
        var dy = p.top + p.height / 2 - f.mid;
        next.set(f.el, [-Math.round(dx), Math.abs(dy) <= 24 ? Math.round(dy) : 0]);
      });
      moved.forEach(function (o, el) { if (!next.has(el)) el.style.translate = ''; });
      next.forEach(function (o, el) {
        var v = o[0] + 'px ' + o[1] + 'px';
        if (el.style.translate !== v) { el.style.setProperty('transition', 'none', 'important'); el.style.translate = v; }
      });
      moved = next;
    }, 400);
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
