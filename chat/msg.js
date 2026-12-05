/* v672 message menu. Phone: tap or hold a message. PC: right-click (or the ⋯ button). Yours: Edit + Copy. AI: Copy. */
(function(){
"use strict";
var d=document,log=d.getElementById("log");if(!log)return;
var menu=null,openedAt=0,timer=0,start=null,lastTouch=0;
function row(t){if(!t||!t.closest)return null;var r=t.closest("#log>.u,#log>.a");return r}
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
d.addEventListener("contextmenu",function(e){var t=e.target;if(t.closest&&t.closest("textarea,input"))return;e.preventDefault();var r=row(t);if(r&&!(menu&&Date.now()-openedAt<700))open(r,e.clientX,e.clientY)},true);
/* hold on touch screens */
function cancel(){clearTimeout(timer);start=null}
log.addEventListener("touchstart",function(e){lastTouch=Date.now();cancel();var r=row(e.target);if(!r||e.touches.length>1||own(e.target))return;var p=e.touches[0];start={x:p.clientX,y:p.clientY};timer=setTimeout(function(){if(!start)return;open(r,start.x,start.y);start=null;try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}},450)},{passive:true});
log.addEventListener("touchmove",function(e){if(!start)return;var p=e.touches[0];if(Math.abs(p.clientX-start.x)+Math.abs(p.clientY-start.y)>10)cancel()},{passive:true});
["touchend","touchcancel"].forEach(function(t){log.addEventListener(t,function(){lastTouch=Date.now();cancel()},{passive:true})});
/* tap on a phone */
log.addEventListener("click",function(e){var r=row(e.target);if(!r||own(e.target)||Date.now()-lastTouch>800||Date.now()-openedAt<700)return;e.stopPropagation();open(r,e.clientX,e.clientY)});
/* ⋯ button for mouse users */
var more=d.createElement("button");more.type="button";more.id="mmore";more.textContent="⋯";more.setAttribute("aria-label","Message menu");more.hidden=true;d.body.appendChild(more);var over=null;
log.addEventListener("mouseover",function(e){if(Date.now()-lastTouch<1500)return;var r=row(e.target);if(!r)return;over=r;var b=r.getBoundingClientRect();more.hidden=false;
 more.style.top=Math.max(8,Math.min(b.top,innerHeight-40))+"px";more.style.left=Math.max(8,Math.min(innerWidth-40,r.classList.contains("u")?b.left-38:b.right-32))+"px"});
more.onclick=function(e){e.stopPropagation();if(over&&over.isConnected){var b=more.getBoundingClientRect();open(over,b.left,b.bottom);openedAt=0}};
log.addEventListener("scroll",function(){more.hidden=true;close();cancel()},{passive:true});
["pointerdown","touchstart"].forEach(function(t){d.addEventListener(t,function(e){if(menu&&!menu.contains(e.target)&&Date.now()-openedAt>350&&e.target!==more)close()},{capture:true,passive:true})});
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("resize",close);
})();
