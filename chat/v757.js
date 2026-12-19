/* xmmgpt v757: Gemini-style UI layer, behaviour part. Only wires REAL features (new chat, search, donate).
   To undo: remove v757.css + v757.js and their tags + class="gm757" in chat/index.html. */
(function(){"use strict";
var d=document,b=d.body;b.classList.add("gm757");
function T(){return window.XMM_T2}
function wide(){try{return matchMedia("(min-width:900px)").matches}catch(e){return true}}
function mk(t,id,h){var e=d.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;return e}
function S(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var IC={
 search:S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
 up:S('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>'),
 img:S('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>'),
 bulb:S('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
 edit:S('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')
};
var nav=function(k){var n=d.querySelector('#x678nav [data-n="'+k+'"]');if(n){n.click();return true}return false};

/* sidebar header: logo (new chat / open rail) + search icon */
function side(){
 var sh=d.querySelector("#side .sh");if(!sh)return false;
 if(d.getElementById("gm-logo"))return true;
 var lg=mk("button","gm-logo",'<img src="/chat/pwa-180.png?v=1151" alt="" width="24" height="24">');lg.type="button";lg.title="xmmgpt";lg.setAttribute("aria-label","xmmgpt");
 lg.addEventListener("click",function(){
  if(wide()&&b.classList.contains("sc")){var s=d.getElementById("sbtn");if(s)s.click();return}
  if(!nav("new")&&T()&&T().fresh)T().fresh()});
 sh.insertBefore(lg,sh.firstChild);
 var hs=mk("button","gm-hs",IC.search);hs.type="button";hs.title="Search chats";hs.setAttribute("aria-label","Search chats");
 hs.addEventListener("click",function(){nav("search")});
 var sx=d.getElementById("sx");sh.insertBefore(hs,sx||null);
 return true}

/* top-right: New chat becomes the compose icon, Donate keeps its real action */
function top(){
 var n=d.getElementById("xnewc");if(!n)return false;
 if(!n.__gm){n.__gm=1;n.innerHTML=IC.edit;n.title="New chat";n.setAttribute("aria-label","New chat");var s=n.firstChild;if(s&&s.style){s.style.cssText="width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"}}
 return true}

var tries=0,iv=setInterval(function(){var a=side(),t=top();if((a&&t)||++tries>80)clearInterval(iv)},150);
side();
})();
