/* v1786: the ONE place that sizes the app around the on-screen keyboard.
   The visible part of the screen is the visual viewport, so while a text field is focused #app is pinned to it. */
(function(){"use strict";var d=document,r=d.documentElement,v=window.visualViewport,raf=0,full={},wasKb=false,tick=0;
function typing(){var a=d.activeElement;return!!a&&(a.isContentEditable||a.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([type=range])"))}
function set(e,k,val){if(e.style.getPropertyValue(k)!==val)e.style.setProperty(k,val,"important")}
function fit(){var a=d.getElementById("app");if(!a)return;
 if(!matchMedia("(max-width:900px)").matches){["position","top","left","right","width","height"].forEach(function(k){a.style.removeProperty(k)});["--xh","--xt","--vvh","--app-h"].forEach(function(k){r.style.removeProperty(k)});r.classList.remove("kbd");return}
 if(v&&v.scale>1.01)return;
 var t=typing(),h=innerHeight,top=0;
 if(t&&v&&(innerHeight-v.height>80||v.offsetTop>0)){h=v.height;top=v.offsetTop}
 var w=innerWidth;if(!t||!full[w])full[w]=Math.max(innerHeight,h);
 var kb=t&&full[w]-h>120;r.classList.toggle("kbd",kb);
 var H=Math.round(h)+"px",T=Math.round(top)+"px";
 set(a,"position","fixed");set(a,"left","0px");set(a,"right","0px");set(a,"width","100%");set(a,"top",T);set(a,"height",H);
 r.style.setProperty("--xh",H);r.style.setProperty("--vvh",H);r.style.setProperty("--app-h",H);r.style.setProperty("--xt",T);
 var ov=d.getElementById("xtype");if(ov){if(ov.contains(d.activeElement)){set(ov,"top",T);set(ov,"height",H)}else{ov.style.removeProperty("top");ov.style.removeProperty("height")}}
 if(kb&&!wasKb){var s=d.getElementById("view");if(s&&d.activeElement.id==="ta")s.scrollTop=s.scrollHeight}
 wasKb=kb}
function go(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)}
function later(){go();[100,250,450,700].forEach(function(ms){setTimeout(go,ms)})}
if(v){v.addEventListener("resize",go);v.addEventListener("scroll",go)}
addEventListener("resize",go);addEventListener("orientationchange",later);
d.addEventListener("focusin",function(){later();clearInterval(tick);tick=setInterval(fit,400)});
d.addEventListener("focusout",function(){clearInterval(tick);later()});
later()})();
