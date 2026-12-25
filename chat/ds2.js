/* v1610 DeepSeek-style layer: login decoration, composer placeholder,
   mobile drawer auto-close. Loaded last. */
(function () {
  "use strict";
  var d = document;
  var WHALE = '<img src="/chat/icon-192.png?v=1151" alt="XMM AI">';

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

  try { if (localStorage.getItem("xmm.ds2.read") === "1") d.body.classList.add("ds2-read"); } catch (e) {}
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
