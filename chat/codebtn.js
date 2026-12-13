/* v883 Code button (replaces the old search button), Code mode = max power, 1-minute "Server overloaded" lock with live timer. */
(function(){"use strict";
var d=document,CFG=window.XMM_CONFIG||{},on=false,used=false,until=0,tick=null;
var ICON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7.5 9.5l3 2.5-3 2.5M12.5 15h4"/></svg>';
function toast(t){try{window.XMM_API.toast(t)}catch(e){}}
function mount(){
 if(d.getElementById("xcode"))return true;
 var old=d.getElementById("srch"),go=d.getElementById("go");if(!go)return false;
 var b=d.createElement("button");b.id="xcode";b.type="button";b.setAttribute("aria-label","Code mode");b.setAttribute("aria-pressed","false");b.title="Code mode: uses the most power available";
 b.innerHTML=ICON+'<span class="xt">Code</span>';
 if(old&&old.parentNode){old.parentNode.replaceChild(b,old)}else go.parentNode.insertBefore(b,go);
 b.onclick=function(){on=!on;window.XMM_CODE_ON=on;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));
  toast(on?"Code mode on: maximum power for your next message":"Code mode off");var ta=d.getElementById("ta");if(ta)ta.focus()};
 return true}
var n=0,iv=setInterval(function(){if(mount()||++n>80)clearInterval(iv)},250);
d.addEventListener("DOMContentLoaded",mount);

/* ----- Code mode: more power in the request ----- */
var F=window.fetch;
window.fetch=function(u,o){
 try{var L=String(CFG.LLM_API||"");
  if(L&&typeof u==="string"&&u.indexOf(L)===0&&o&&typeof o.body==="string"){
   if(on){var b=JSON.parse(o.body);b.xmm_mode="code";b.reasoning_effort="high";b.max_tokens=Math.max(+b.max_tokens||0,16000);o=Object.assign({},o,{body:JSON.stringify(b)});used=true}
   return F.call(this,u,o).then(function(r){if(r&&r.status===503)lock(60);return r})}}catch(e){}
 return F.apply(this,arguments)};

/* ----- 1 minute lock with live timer ----- */
function fmt(s){return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2)}
function lock(sec){
 until=Date.now()+sec*1000;var bar=d.getElementById("xlock");
 if(!bar){bar=d.createElement("div");bar.id="xlock";bar.setAttribute("role","status");bar.setAttribute("aria-live","polite");var box=d.getElementById("in");(box&&box.parentNode)?box.parentNode.insertBefore(bar,box):d.body.appendChild(bar)}
 clearInterval(tick);
 function paint(){var s=Math.ceil((until-Date.now())/1000);if(s<=0){clearInterval(tick);bar.remove();toast("Ready again");return}
  bar.innerHTML='<i></i><span>Server overloaded. Try again in <b>'+fmt(s)+'</b></span>'}
 paint();tick=setInterval(paint,250)}
function stopped(e){if(Date.now()<until){var g=d.getElementById("go");if(g&&g.textContent==="■")return false;e.preventDefault();e.stopImmediatePropagation();var b=d.getElementById("xlock");if(b){b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake")}return true}return false}
d.addEventListener("click",function(e){var g=e.target.closest&&e.target.closest("#go");if(g)stopped(e)},true);
d.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&e.target&&e.target.id==="ta")stopped(e)},true);
/* after a Code-mode answer finishes (send button goes back to the arrow), lock for 60s */
function watch(){var g=d.getElementById("go");if(!g)return setTimeout(watch,400);
 new MutationObserver(function(){if(used&&g.textContent==="↑"){used=false;lock(60)}}).observe(g,{childList:true,characterData:true,subtree:true})}
watch();
})();
