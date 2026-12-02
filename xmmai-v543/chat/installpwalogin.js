/* XMM AI: "Install XMM AI" popup on the login screen. One file, no dependencies.
   Add ONE line at the end of chat/index.html, before </body>:
   <script src="installpwalogin.js?v=1"></script>
   Shows only while the login screen (#xg) is on screen, never inside an installed app.
   Tap Install: shows the exact steps for your device (or the native install prompt if the browser offers it). */
(function () {
  "use strict";
  var shown = false, deferred = null, KEY = "xmm.installpop.closed";

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });

  function installed() {
    try { return !!navigator.standalone || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches; } catch (e) { return false; }
  }
  function device() {
    var ua = navigator.userAgent || "";
    var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) return "ios";
    if (/android/i.test(ua)) return "android";
    return "desktop";
  }
  function steps(d) {
    if (d === "ios") return [
      "Open this page in <b>Safari</b> (not inside another app).",
      "Tap the <b>Share</b> button (square with an arrow up) at the bottom.",
      "Scroll down and tap <b>Add to Home Screen</b>.",
      "Tap <b>Add</b>. XMM AI is now on your home screen."
    ];
    if (d === "android") return [
      "Open this page in <b>Chrome</b>.",
      "Tap the <b>⋮ menu</b> (top right).",
      "Tap <b>Install app</b> (or <b>Add to Home screen</b>).",
      "Tap <b>Install</b>. XMM AI appears with your apps."
    ];
    return [
      "Use <b>Chrome</b> or <b>Edge</b>.",
      "Click the <b>install icon</b> at the right end of the address bar (a screen with a down arrow).",
      "No icon? Open the <b>⋮ menu</b> and choose <b>Install XMM AI</b> (Edge: <b>Apps → Install this site as an app</b>).",
      "Click <b>Install</b>. XMM AI opens in its own window."
    ];
  }

  function css() {
    var s = document.createElement("style");
    s.textContent =
      "#xip{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:14px;padding-bottom:max(14px,env(safe-area-inset-bottom));pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
      "#xip .c{pointer-events:auto;width:100%;max-width:420px;background:#1c1c1e;color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.55);transform:translateY(130%);transition:transform .45s cubic-bezier(.2,.9,.2,1)}" +
      "#xip.on .c{transform:none}" +
      "#xip .h{display:flex;align-items:center;gap:12px}" +
      "#xip .h img{width:46px;height:46px;border-radius:12px;background:#000;flex:none}" +
      "#xip .t{flex:1;min-width:0}#xip .t b{display:block;font-size:17px}#xip .t span{font-size:13px;opacity:.7}" +
      "#xip .x{background:none;border:0;color:#fff;opacity:.6;font-size:24px;line-height:1;padding:4px 8px;cursor:pointer}" +
      "#xip .go{margin-top:14px;width:100%;height:48px;border:0;border-radius:14px;background:#fff;color:#000;font-size:16px;font-weight:700;cursor:pointer}" +
      "#xip .go:active{filter:brightness(.88)}" +
      "#xip ol{margin:14px 0 0;padding:0 0 0 22px;font-size:15px;line-height:1.5}#xip li{margin:7px 0}" +
      "#xip .n{margin-top:12px;font-size:12px;opacity:.55}";
    document.head.appendChild(s);
  }

  function show() {
    if (shown) return;
    shown = true;
    css();
    var d = device();
    var box = document.createElement("div");
    box.id = "xip";
    box.innerHTML =
      '<div class="c"><div class="h"><img src="icon.svg" alt=""><div class="t"><b>Install XMM AI</b><span>Faster, full screen, one tap from your home screen</span></div><button class="x" type="button" aria-label="Close">×</button></div>' +
      '<div id="xipBody"><button class="go" type="button">Install</button></div></div>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("on"); }); });

    function close() {
      box.classList.remove("on");
      try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
      setTimeout(function () { box.remove(); }, 500);
    }
    box.querySelector(".x").onclick = close;
    box.querySelector(".go").onclick = function () {
      var body = box.querySelector("#xipBody");
      if (deferred) {
        var p = deferred; deferred = null;
        try { p.prompt(); p.userChoice.then(function (r) { if (r && r.outcome === "accepted") close(); else showSteps(); }); return; } catch (e) {}
      }
      showSteps();
      function showSteps() {
        body.innerHTML = "<ol>" + steps(d).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>" +
          '<div class="n">After installing, open XMM AI from your home screen or apps list.</div>';
      }
    };
  }

  function tick() {
    if (shown) return;
    try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}
    if (installed()) return;
    var g = document.getElementById("xg");
    /* login screen is up and finished its intro */
    if (g && g.classList.contains("st3") && !g.classList.contains("done")) setTimeout(function () { if (document.getElementById("xg")) show(); }, 1200);
  }
  var iv = setInterval(function () { tick(); if (shown) clearInterval(iv); }, 500);
  setTimeout(function () { clearInterval(iv); }, 60000);
})();
