/* v1610 DeepSeek-style layer: login decoration, composer placeholder,
   mobile drawer auto-close. Loaded last. */
(function () {
  "use strict";
  var d = document;
  var WHALE = '<img src="/chat/icon-192.png?v=1151" alt="XMM AI">';

  function pop(root, html) {
    var old = root.querySelector(".ds-pop"); if (old) old.remove();
    var o = d.createElement("div");
    o.className = "ds-pop";
    o.innerHTML = '<div class="ds-pop-card" role="dialog" aria-modal="true">' + html + "</div>";
    o.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === o) o.remove(); });
    o.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { o.remove(); }); });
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
  function agreePop(root, cb) {
    var o = pop(root, '<h3>Terms of Use &amp; Privacy Policy</h3><p>By continuing, you confirm that you have read and agree to our <a href="/terms" target="_blank" rel="noopener">Terms of Use</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p><div class="ds-pop-row"><button type="button" class="ds-pop-btn" data-close>Cancel</button><button type="button" class="ds-pop-btn pri" id="dsAgree">I agree</button></div>');
    o.querySelector("#dsAgree").addEventListener("click", function () { o.remove(); cb(); });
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
    var frm = form.querySelector("form");
    if (frm && !frm.__ds2ag) {
      frm.__ds2ag = 1;
      var agreed = false;
      var needAgree = function () { return !agreed && frm.user && frm.user.value.trim() && frm.pw && frm.pw.value; };
      var proceed = function () { agreed = true; if (frm.requestSubmit) frm.requestSubmit(); else frm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); };
      frm.addEventListener("submit", function (e) {
        if (needAgree()) { e.preventDefault(); e.stopPropagation(); agreePop(root, proceed); }
      }, true);
      var gb = frm.querySelector(".xk-go");
      if (gb) gb.addEventListener("click", function (e) {
        if (needAgree()) { e.preventDefault(); e.stopPropagation(); agreePop(root, proceed); }
      }, true);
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
