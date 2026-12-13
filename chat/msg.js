/* v886 message actions. PC: hover a message, Edit/Copy buttons appear. Phone: press and hold (no tap, no system selection menu). Yours: Edit + Copy. AI: Copy. */
(function(){
"use strict";
var d=document,log=d.getElementById("log");if(!log)return;
var menu=null,openedAt=0,timer=0,start=null,lastTouch=0;
function row(t){if(!t||!t.closest)return null;var r=t.closest("#log>.u");return r} /* v887: AI answers have no hold / hover / right-click menu */
function own(t){return !!t.closest("button,a,input,textarea,select,summary,label,img,video,canvas,iframe,.fc,.box")}
function textOf(r){if(r._m&&typeof r._m.content==="string")return r._m.content;var b=r.classList.contains("u")?r.querySelector("div"):r.querySelector(".body");return((b||r).innerText||"").trim()}
function close(){if(menu){menu.remove();menu=null}[].forEach.call(d.querySelectorAll(".msel"),function(x){x.classList.remove("msel")})}
function fallbackCopy(t){var a=d.createElement("textarea");a.value=t;a.readOnly=true;a.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px";d.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,t.length);var ok=false;try{ok=d.execCommand("copy")}catch(e){}a.remove();return ok}
function toast(t){var x=d.createElement("div");x.className="mtoast";x.textContent=t;d.body.appendChild(x);setTimeout(function(){x.remove()},1400)}
function copy(t){var fb=function(){toast(fallbackCopy(t)?"Copied":"Couldn’t copy")};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast("Copied")},fb);else fb()}
function edit(r){
 var full=textOf(r),m=full.match(/^((?:File [^\n]*:\n```\n[\s\S]*?\n```\n\n)+)/),pre=m?m[1]:"";
 var o=d.createElement("div");o.id="medit";
 o.innerHTML='<div class="w" role="dialog" aria-label="Edit message"><b>Edit message</b><textarea rows="5"></textarea><div class="r"><button type="button" class="c">Cancel</button><button type="button" class="s">Save &amp; send</button></div></div>';
 d.body.appendChild(o);var ta=o.querySelector("textarea");ta.value=full.slice(pre.length);ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);
 o.querySelector(".c").onclick=function(){o.remove()};
 o.addEventListener("click",function(e){if(e.target===o)o.remove()});
 ta.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Escape")o.remove();if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))o.querySelector(".s").click()});
 o.querySelector(".s").onclick=function(){var v=ta.value.trim(),T=window.XMM_T;if(!v||!T)return;if(T.busy){toast("Wait for the answer to finish");return}o.remove();T.edit(r._m,v,pre)}}
function open(r,x,y){
 close();openedAt=Date.now();r.classList.add("msel");
 menu=d.createElement("div");menu.id="mmenu";menu.setAttribute("role","menu");
 function item(label,fn){var b=d.createElement("button");b.type="button";b.setAttribute("role","menuitem");b.textContent=label;b.onclick=function(e){e.stopPropagation();if(Date.now()-openedAt<350)return;close();fn()};menu.appendChild(b)}
 if(r.classList.contains("u"))item("Edit message",function(){edit(r)});
 item("Copy",function(){copy(textOf(r))});
 d.body.appendChild(menu);var w=menu.offsetWidth,h=menu.offsetHeight;
 menu.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+"px";menu.style.top=Math.max(8,y+h+8>innerHeight?y-h-6:y+6)+"px"}
/* never show the system menu (typing boxes keep it so paste still works) */
d.addEventListener("contextmenu",function(e){var t=e.target;if(t.closest&&t.closest("textarea,input"))return;var r=row(t);if(!r)return;e.preventDefault();if(!(menu&&Date.now()-openedAt<700))open(r,e.clientX,e.clientY)},true);
/* hold on touch screens */
function cancel(){clearTimeout(timer);start=null}
log.addEventListener("touchstart",function(e){lastTouch=Date.now();cancel();var r=row(e.target);if(!r||e.touches.length>1||own(e.target))return;var p=e.touches[0];start={x:p.clientX,y:p.clientY};timer=setTimeout(function(){if(!start)return;open(r,start.x,start.y);start=null;try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}},450)},{passive:true});
log.addEventListener("touchmove",function(e){if(!start)return;var p=e.touches[0];if(Math.abs(p.clientX-start.x)+Math.abs(p.clientY-start.y)>10)cancel()},{passive:true});
["touchend","touchcancel"].forEach(function(t){log.addEventListener(t,function(){lastTouch=Date.now();cancel()},{passive:true})});

/* hover buttons (mouse devices only) */
var fine=window.matchMedia&&matchMedia("(hover:hover) and (pointer:fine)"),bar=null,barRow=null,hideT=0;
var IC={copy:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>',
 edit:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'};
function mkBar(){
 bar=d.createElement("div");bar.id="mhover";bar.setAttribute("role","toolbar");
 bar.innerHTML='<button type="button" data-a="edit" aria-label="Edit message" title="Edit">'+IC.edit+'</button><button type="button" data-a="copy" aria-label="Copy" title="Copy">'+IC.copy+'</button>';
 bar.addEventListener("mouseenter",function(){clearTimeout(hideT)});
 bar.addEventListener("mouseleave",function(){hideBar(120)});
 bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!barRow)return;e.stopPropagation();var r=barRow;
  if(b.dataset.a==="copy"){copy(textOf(r));b.classList.add("ok");setTimeout(function(){b.classList.remove("ok")},900)}
  else{hideBar(0);edit(r)}});
 d.body.appendChild(bar)}
function hideBar(ms){clearTimeout(hideT);hideT=setTimeout(function(){if(bar)bar.classList.remove("on");barRow=null},ms)}
function showBar(r){
 if(!fine||!fine.matches||menu)return;clearTimeout(hideT);
 if(!bar)mkBar();barRow=r;
 var mine=r.classList.contains("u");bar.querySelector('[data-a="edit"]').style.display=mine?"":"none";
 var rc=r.getBoundingClientRect(),lc=log.getBoundingClientRect(),w=bar.offsetWidth||64,h=bar.offsetHeight||32;
 var x=mine?Math.min(rc.right,lc.right-8)-w:Math.max(rc.left,lc.left+8);
 var y=Math.max(lc.top+4,Math.min(rc.bottom-h-2,rc.top-h+6));
 if(rc.bottom<lc.top||rc.top>lc.bottom){bar.classList.remove("on");return}
 bar.style.left=Math.round(Math.max(8,x))+"px";bar.style.top=Math.round(y)+"px";bar.classList.add("on")}
log.addEventListener("mouseover",function(e){var r=row(e.target);if(!r){if(bar&&bar.classList.contains("on"))hideBar(80);return}if(r!==barRow||!bar||!bar.classList.contains("on"))showBar(r)});
log.addEventListener("mouseleave",function(){hideBar(160)});
log.addEventListener("scroll",function(){hideBar(0)},{passive:true});
log.addEventListener("scroll",function(){close();cancel()},{passive:true});
["pointerdown","touchstart"].forEach(function(t){d.addEventListener(t,function(e){if(menu&&!menu.contains(e.target)&&Date.now()-openedAt>350)close()},{capture:true,passive:true})});
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("resize",close);
})();
