/* v885 Code mode (Code pill lives in the Think pill row), engine label + "Searching" status on the Thinking row, 1-minute lock. */
(function(){"use strict";
var d=document,CFG=window.XMM_CONFIG||{},used=false,until=0,tick=null;
function toast(t){try{window.XMM_API.toast(t)}catch(e){}}
var URLR=/https?:\/\/\S+/i,EXPL=/\b(search|look ?up|google|browse|latest|news)\b/i,FRESH=/\b(today|tonight|yesterday|tomorrow|this (?:week|month|year)|right now|currently|current|recent(?:ly)?|price of|prices|weather|forecast|score|who won|release date|stock|exchange rate|trending|2026|2027)\b/i,CODER=/```|\b(code|coding|function|bug|debug|error|exception|traceback|compile|script|regex|sql|html|css|javascript|typescript|python|java|c\+\+|c#|rust|golang|php|react|vue|node|npm|git|docker|refactor|algorithm|component|endpoint|json|class)\b/i;
function lastUser(b){var m=(b.messages||[]).slice().reverse().filter(function(x){return x&&x.role==="user"})[0];if(!m)return"";var t=Array.isArray(m.content)?m.content.filter(function(p){return p&&p.type==="text"}).map(function(p){return p.text}).join("\n"):String(m.content||"");return t.replace(/<file name="[^\n]*">[\s\S]*?\n<\/file>/g,"")}
function predictSearch(t,code,stream){return!!stream&&!code&&(URLR.test(t)||EXPL.test(t)||(FRESH.test(t)&&!CODER.test(t)))}

/* ----- label on the Thinking row ----- */
function mark(searching,eng,tries){
 var rows=d.querySelectorAll("#log .spin"),row=rows[rows.length-1];
 if(!row){if((tries||0)<20)setTimeout(function(){mark(searching,eng,(tries||0)+1)},100);return}
 if(searching)row.classList.add("xsearching");
 if(eng){var tw=row.querySelector(".tw"),e=row.querySelector(".xeng");if(!e){e=d.createElement("span");e.className="xeng";if(tw&&tw.parentNode)tw.parentNode.insertBefore(e,tw.nextSibling);else row.appendChild(e)}e.textContent=eng}}

/* ----- request wrapper ----- */
var F=window.fetch;
window.fetch=function(u,o){
 try{var L=String(CFG.LLM_API||"");
  if(L&&typeof u==="string"&&u.indexOf(L)===0&&o&&typeof o.body==="string"){
   var b=JSON.parse(o.body),code=!!window.XMM_CODE_ON,txt=lastUser(b);
   if(code){b.xmm_mode="code";b.reasoning_effort="high";b.max_tokens=Math.max(+b.max_tokens||0,16000);o=Object.assign({},o,{body:JSON.stringify(b)});used=true}
   var srch=predictSearch(txt,code,b.stream);if(srch)mark(true,"");
   return F.call(this,u,o).then(function(r){
    if(r&&r.status===503)lock(60);
    if(r&&r.ok){var p=(r.headers&&r.headers.get("X-Provider"))||"";mark(srch||/search/.test(p),/^groq/.test(p)?"xllm 7.0":(p||srch?"xllm 7.1":""))}
    return r})}}catch(e){}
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
function watch(){var g=d.getElementById("go");if(!g)return setTimeout(watch,400);
 new MutationObserver(function(){if(used&&g.textContent==="↑"){used=false;lock(60)}}).observe(g,{childList:true,characterData:true,subtree:true})}
watch();
})();
