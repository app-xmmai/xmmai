/* marks the empty home screen */
(function(){var d=document,v=d.getElementById("view");if(!v)return;function sync(){d.body.classList.toggle("xhome",!!v.querySelector(".home .hi"))}new MutationObserver(sync).observe(v,{childList:true,subtree:true});sync()})();
/* v1337: --xh is the visible height and --xt how far the browser scrolled it (keyboard), so the layout follows any screen */
/* keyboard sizing lives in kb1786.js */
