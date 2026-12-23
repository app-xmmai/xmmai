/* v1410 TUI theme helper: terminal-style XMM AI wordmark (XMM gray, AI white) + active tab title. */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  function brand() {
    var spans = document.querySelectorAll("#view .col.home .hi > span:last-child");
    for (var i = 0; i < spans.length; i++) {
      var el = spans[i];
      if (el.dataset.tui) continue;
      var txt = (el.textContent || "XMM AI").trim() || "XMM AI";
      var m = /^(.*?)\s+(\S+)$/.exec(txt);
      var a = m ? m[1] : txt.slice(0, Math.max(1, txt.length - 2));
      var b = m ? m[2] : txt.slice(-2);
      el.dataset.tui = "1";
      el.innerHTML = '<span class="xu">' + esc(a) + '</span> <span class="xw">' + esc(b) + "</span>";
    }
  }

  function tab() {
    var top = document.querySelector("#top");
    if (!top) return;
    var t = top.querySelector(".tuitab");
    var label = (document.title || "XMM AI").replace(/\s+[-–—]\s+XMM AI\s*$/i, "").trim() || "XMM AI";
    if (!t) {
      t = document.createElement("span");
      t.className = "tuitab";
      var logo = top.querySelector(".xlogo");
      if (logo && logo.nextSibling) top.insertBefore(t, logo.nextSibling);
      else top.insertBefore(t, top.firstChild);
    }
    if (t.textContent !== label) t.textContent = label;
  }

  var raf = 0;
  function run() {
    raf = 0;
    try { brand(); tab(); } catch (e) {}
  }
  function kick() { if (!raf) raf = requestAnimationFrame(run); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kick);
  else kick();
  try {
    new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
  setInterval(run, 1200);
})();
