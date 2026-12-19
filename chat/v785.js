/* xmmgpt v785: 3-dot menu gets Rename / Share, voice mode tap-to-talk, sidebar button fallback */
(function(){"use strict";
var d=document;
function T(){return window.XMM_T||{}}
function S(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var IC={
 ren:S('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
 shr:S('<circle cx="6" cy="12" r="2.4"/><circle cx="17.5" cy="6" r="2.4"/><circle cx="17.5" cy="18" r="2.4"/><path d="M8.2 10.8l7.1-3.6M8.2 13.2l7.1 3.6"/>'),
 exp:S('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>'),
 del:S('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>')
};
function closeMenu(){d.body.click()}  /* ui779 closes its menu on any outside click */
function say(t,k){try{T().say(t,k||"ok")}catch(e){}}
function transcript(c){
 var out=[(c.name||"Chat")+" – XMM AI",""];
 (c.m||[]).forEach(function(m){
  if(m.role!=="user"&&m.role!=="assistant")return;
  var t=typeof m.content==="string"?m.content:(m.disp||"");
  if(!t)return;out.push((m.role==="user"?"You: ":"XMM AI: ")+t,"")});
 return out.join("\n").trim()}
function rename(){
 closeMenu();
 var c=T().cur;if(!c)return;
 setTimeout(function(){
  var n=window.prompt("Rename chat",c.name||"");
  if(n==null)return;n=n.replace(/\s+/g," ").trim().slice(0,60);if(!n)return;
  try{T().command("/rename "+n)}catch(e){}
 },60)}
function share(){
 closeMenu();
 var c=T().cur;if(!c||!(c.m||[]).length){say("Nothing to share yet.","dim");return}
 var tx=transcript(c);
 if(navigator.share){navigator.share({title:c.name||"XMM AI chat",text:tx}).catch(function(){})}
 else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(tx).then(function(){say("✓ Chat copied. Paste it anywhere to share.")},function(){say("Could not copy the chat.","er")})}
 else say("Sharing is not supported in this browser.","er")}
function mkBtn(icon,label,fn,cls){
 var b=d.createElement("button");b.type="button";b.setAttribute("role","menuitem");if(cls)b.className=cls;
 b.innerHTML=icon+'<span class="one">'+label+'</span>';
 b.onclick=function(e){e.stopPropagation();fn()};return b}
function fixMenu(){
 var m=d.getElementById("k79menu");
 if(!m||m.getAttribute("data-v785")||!m.querySelector(".one"))return;  /* only the 3-dot menu (the model menu has no .one) */
 m.setAttribute("data-v785","1");m.classList.add("k785m");
 var bs=m.querySelectorAll("button"),ex=null,dl=null;
 bs.forEach(function(b){var t=(b.textContent||"").trim();if(/^Export/i.test(t))ex=b;else if(/^Delete/i.test(t))dl=b});
 if(ex){ex.insertAdjacentHTML("afterbegin",IC.exp)}
 if(dl){dl.classList.add("k785d");dl.insertAdjacentHTML("afterbegin",IC.del)}
 var first=ex||dl||m.firstChild;
 m.insertBefore(mkBtn(IC.ren,"Rename chat",rename),first);
 m.insertBefore(mkBtn(IC.shr,"Share chat",share),first);
 /* order: Rename, Share, Export, Delete */
 if(dl&&ex)m.appendChild(dl)}

/* ---- voice mode: quick tap = tap to start, tap again to send; holding still works ---- */
function voice(){
 var talk=d.getElementById("vtalk");if(!talk||talk.__k785)return;talk.__k785=1;
 var down=0,latched=false,vst=d.getElementById("vst");
 function hint(t){if(vst&&t)vst.textContent=t}
 talk.addEventListener("pointerdown",function(e){
  if(latched){latched=false;e.stopImmediatePropagation();e.preventDefault();talk.classList.remove("k785l");try{window.XMM_VHOLD.stop()}catch(x){}return}
  down=Date.now()},true);
 talk.addEventListener("pointerup",function(e){
  var H=window.XMM_VHOLD;
  if(!latched&&H&&H.holding&&Date.now()-down<320){e.stopImmediatePropagation();latched=true;talk.classList.add("k785l");hint("Listening… tap again to send")}
 },true);
 talk.addEventListener("pointercancel",function(e){if(latched)e.stopImmediatePropagation()},true);
 /* release the latch when recording ended some other way (error, voice closed, finished) */
 new MutationObserver(function(){if(latched&&!talk.classList.contains("on")){latched=false;talk.classList.remove("k785l")}}).observe(talk,{attributes:true,attributeFilter:["class"]});
 var vo=d.getElementById("vo");
 if(vo)new MutationObserver(function(){if(!vo.style.display||vo.style.display==="none"){latched=false;talk.classList.remove("k785l")}}).observe(vo,{attributes:true,attributeFilter:["style"]});
}

/* ---- sidebar button: if the click did not open the drawer on a phone, open it ---- */
function side(){
 var b=d.getElementById("sbtn");if(!b||b.__k785)return;b.__k785=1;
 b.addEventListener("click",function(){
  setTimeout(function(){
   if(matchMedia("(min-width:900px)").matches)return;
   var s=d.getElementById("side");
   if(s&&!d.body.classList.contains("so")&&s.getBoundingClientRect().right<=0)d.body.classList.add("so")
  },90)})}

var t=0;function run(){if(t)return;t=setTimeout(function(){t=0;try{fixMenu();voice();side()}catch(e){}},40)}
run();new MutationObserver(run).observe(d.documentElement,{childList:true,subtree:true});
})();
