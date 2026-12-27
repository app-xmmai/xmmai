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
    n.innerHTML = '<style>#xmmwin{position:fixed;inset:8px 8px auto auto;margin:0;border:0;overflow:visible;z-index:2147483647;display:flex;gap:2px;padding:3px;border-radius:11px;background:rgba(127,127,127,.12);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}' +
      '#xmmwin b{display:flex;align-items:center;justify-content:center;width:32px;height:26px;border-radius:8px;color:#d8d8de;cursor:default}' +
      '#xmmwin b:hover{background:rgba(255,255,255,.12);color:#fff}#xmmwin b[data-a=close]:hover{background:#e5484d}</style>' +
      '<b data-a="min" title="Minimize">' + svg('M2 6h8') + '</b><b data-a="max" title="Maximize">' + svg('M3.5 2h5A1.5 1.5 0 0 1 10 3.5v5A1.5 1.5 0 0 1 8.5 10h-5A1.5 1.5 0 0 1 2 8.5v-5A1.5 1.5 0 0 1 3.5 2z') + '</b><b data-a="close" title="Close">' + svg('M2.5 2.5l7 7M9.5 2.5l-7 7') + '</b>';
    n.addEventListener('click', function (e) { var b = e.target.closest('b'); if (b) send(b.dataset.a); });
    document.documentElement.appendChild(n);
    // the empty top strip moves the window
    addEventListener('mousedown', function (e) {
      if (e.button || e.clientY > 44 || e.target.closest(CTL + ',#xmmwin')) return;
      e.preventDefault();
      send(e.detail === 2 ? 'max' : 'drag');
    }, true);
    // slide the app's own top-right controls left so the buttons never cover them
    var moved = [];
    setInterval(function () {
      // stay above the app's modal dialogs: live inside the top one and sit in the top layer
      var d = document.querySelectorAll('dialog[open]'), host = d.length ? d[d.length - 1] : document.documentElement;
      if (n.parentNode !== host) host.appendChild(n);
      if (n.showPopover && !n.matches(':popover-open')) n.showPopover();
      moved.forEach(function (el) { el.style.translate = ''; });
      var p = n.getBoundingClientRect(), top = [], dx = 0;
      document.querySelectorAll(CTL).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (n.contains(el) || !r.width || r.top >= p.bottom || r.bottom <= 0 || r.left < innerWidth / 2 || r.width > innerWidth / 3) return;
        top.push(el);
        if (r.right > p.left - 6) dx = Math.max(dx, r.right - p.left + 6);
      });
      moved = dx ? top.filter(function (el) { return !top.some(function (o) { return o !== el && o.contains(el); }); }) : [];
      moved.forEach(function (el) {
        var r = el.getBoundingClientRect(), dy = p.top + p.height / 2 - (r.top + r.height / 2); // same line as the buttons
        el.style.translate = -dx + 'px ' + (Math.abs(dy) <= 24 ? dy : 0) + 'px';
      });
    }, 400);
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
