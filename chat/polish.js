/* marks the empty home screen */
(function(){var d=document,v=d.getElementById("view");if(!v)return;function sync(){d.body.classList.toggle("xhome",!!v.querySelector(".home .hi"))}new MutationObserver(sync).observe(v,{childList:true,subtree:true});sync()})();
/* v1337: --xh is the visible height and --xt how far the browser scrolled it (keyboard), so the layout follows any screen */
(function(){var v=window.visualViewport,r=document.documentElement;function fit(){if(v&&v.scale>1.01)return;var h=v?(innerHeight-v.height<=160?innerHeight:v.height):innerHeight;if(!h)return;r.style.setProperty("--xh",Math.floor(h)+"px");r.style.setProperty("--xt",Math.max(0,Math.round(v?v.offsetTop:0))+"px")}
if(v){v.addEventListener("resize",fit);v.addEventListener("scroll",fit)}addEventListener("resize",fit);addEventListener("orientationchange",function(){setTimeout(fit,300)});addEventListener("pageshow",fit);fit()})();
