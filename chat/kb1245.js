/* v1245: keep the message box above the mobile keyboard */
(()=>{const v=window.visualViewport;if(!v)return;
function fit(){const m=document.getElementById("main"),a=document.activeElement;if(!m)return;
const kb=innerWidth<=760&&a&&a.id==="ta"?Math.max(0,Math.round(innerHeight-v.height-v.offsetTop)):0;
if(kb>80){m.style.setProperty("bottom",kb+"px","important");m.style.setProperty("padding-bottom","0px","important");
const s=document.getElementById("view");if(s)s.scrollTop=s.scrollHeight}
else{m.style.removeProperty("bottom");m.style.removeProperty("padding-bottom")}}
v.addEventListener("resize",fit);v.addEventListener("scroll",fit);
addEventListener("focusin",()=>setTimeout(fit,300));addEventListener("focusout",()=>setTimeout(fit,100))})();
/* v1664: .xkb only while a text field is focused */
(()=>{const r=document.documentElement,f=()=>{const a=document.activeElement;r.classList.toggle("xkb",!!a&&a.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=file])"))};
addEventListener("focusin",f);addEventListener("focusout",()=>setTimeout(f,100))})();
