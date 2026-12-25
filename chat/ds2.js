/* v1610 DeepSeek-style layer: login decoration, composer placeholder,
   mobile drawer auto-close. Loaded last. */
(function () {
  "use strict";
  var d = document;
  var WHALE = '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M6.5 35.5C6.5 24 16.8 14.8 29.6 14.8c6.2 0 11.6 2.2 15.4 5.9 3.6-1.1 7.4-3.6 9.4-7.6.4 4.2-.5 8.2-2.9 11.2 1.9.6 3.9.7 5.9.4-2.3 3.1-5.5 5.1-9 5.9-1.6 9.8-9.8 17-20.2 17-12.4 0-21.7-8.1-21.7-12.1z" fill="currentColor"/><path d="M17 29.5c2.6-4.4 6.9-7 11.8-7.4" stroke="#101013" stroke-width="2.6" stroke-linecap="round"/><circle cx="23.4" cy="31.6" r="2.1" fill="#101013"/><path d="M35.5 42.8c4.4-.2 8.6-2.3 11.3-5.8" stroke="#101013" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></svg>';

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
      c.addEventListener("click", function (e) { e.stopPropagation(); });
      root.appendChild(c);
    }
    if (!root.querySelector(".ds-login-brand")) {
      var b = d.createElement("div");
      b.className = "ds-login-brand";
      b.innerHTML = '<div class="whale">' + WHALE + "</div><span>XMM AI</span>";
      form.insertBefore(b, form.firstChild);
    }
    if (!root.querySelector(".ds-terms")) {
      var t = d.createElement("label");
      t.className = "ds-terms";
      t.innerHTML = '<input type="checkbox" checked><i></i><span>I confirm that I have read and agree to our <a href="/terms" target="_blank" rel="noopener">Terms of Use</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a></span>';
      t.addEventListener("click", function (e) { e.stopPropagation(); });
      form.appendChild(t);
    }
  }

  function placeholder() {
    var ta = d.getElementById("ta");
    if (ta) ta.placeholder = matchMedia("(max-width:760px)").matches ? "Type a message or hold to speak" : "Message XMM AI";
  }

  function scan() {
    var x = d.getElementById("xl");
    if (x && x.classList.contains("xc")) decorateLogin(x);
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
