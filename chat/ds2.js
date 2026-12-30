/* v1610 DeepSeek-style layer: login decoration, composer placeholder,
   mobile drawer auto-close. Loaded last. */
(function () {
  "use strict";
  var d = document;
  var WHALE = '<img src="/chat/icon-mark.svg?v=1705" alt="XMM AI">';

  function pop(root, html) {
    var old = root.querySelector(".ds-pop"); if (old) old.remove();
    var o = d.createElement("div");
    o.className = "ds-pop";
    o.innerHTML = '<div class="ds-pop-card" role="dialog" aria-modal="true">' + html + "</div>";
    o.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === o) o.remove(); });
    o.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { o.classList.add("x-closing"); setTimeout(function () { o.remove(); }, 200); }); });
    root.appendChild(o);
    return o;
  }
  function contactPop(root) {
    var o = pop(root, '<h3>Contact us</h3><p>Questions, feedback or a bug to report? Email us \u2014 we usually reply within a day.</p><div class="ds-pop-mail"><span>support@xmm-ai.com</span><button type="button" class="ds-pop-btn" id="dsMailCopy">Copy</button></div><a class="ds-pop-link" href="https://github.com/app-xmmai/xmmai" target="_blank" rel="noopener">GitHub \u2014 app-xmmai/xmmai</a><div class="ds-pop-row"><button type="button" class="ds-pop-btn pri" data-close>Close</button></div>');
    var cp = o.querySelector("#dsMailCopy");
    cp.addEventListener("click", function () {
      var done = function () { cp.textContent = "Copied"; setTimeout(function () { cp.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText("support@xmm-ai.com").then(done, done); else done();
    });
  }

  function decorateLogin(root) {
    if (!root || root.__ds2) return;
    var form = root.querySelector(".xk-form");
    if (!form) return;
    root.__ds2 = 1;
    if (!root.querySelector(".ds-contact")) {
      var c = d.createElement("a");
      c.className = "ds-contact";
      c.href = "mailto:support@xmm-ai.com";
      c.textContent = "Contact us";
      c.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); contactPop(root); });
      root.appendChild(c);
    }
    if (!root.querySelector(".ds-login-brand")) {
      var b = d.createElement("div");
      b.className = "ds-login-brand";
      b.innerHTML = '<div class="whale">' + WHALE + "</div><span>XMM AI</span>";
      form.insertBefore(b, form.firstChild);
    }
  }

  function placeholder() {
    var ta = d.getElementById("ta");
    if (ta) ta.placeholder = matchMedia("(max-width:760px)").matches ? "Type a message or hold to speak" : "Message XMM AI";
  }

  try { if (localStorage.getItem("xmm.ds2.read") === "1") d.body.classList.add("ds2-read"); } catch (e) {}
  function scan() {
    var x = d.getElementById("xl");
    if (x && x.classList.contains("xc")) { try { decorateLogin(x); } catch (e) {} }
    placeholder();
  }
  new MutationObserver(scan).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", placeholder);
  scan();

  /* remember the tapped button so dialogs can expand from it (hero transition) */
  d.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-a]");
    if (b) window.__ds2Trig = b;
  }, true);

  /* tapping a drawer action on mobile closes the drawer */
  d.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#side [data-a]");
    if (!b) return;
    var a = b.dataset.a;
    if (a === "open" || a === "new" || a === "xsearch" || a === "settings" || a === "xlib") {
      if (matchMedia("(max-width:760px)").matches) d.body.classList.remove("open");
    }
  }, true);
})();
