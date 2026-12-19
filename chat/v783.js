/* xmmgpt v783: redrawn icons (new chat, sidebar, voice, more, voice-mode buttons) */
(function(){"use strict";
function S(p,w){return '<svg data-v783="1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var I={
 edit:S('<path d="M11 4.5H8A4 4 0 0 0 4 8.5v7.5A4 4 0 0 0 8 20h7.5a4 4 0 0 0 4-4V13"/><path d="M17.6 3.9a2 2 0 0 1 2.8 2.8l-7.6 7.6-3.4.8.8-3.4z"/>'),
 side:S('<rect x="3.5" y="4.5" width="17" height="15" rx="4.5"/><path d="M9.5 4.5v15"/>'),
 voice:S('<path d="M4 10.5v3M8 7v10M12 4v16M16 7.5v9M20 10.5v3"/>',2.2),
 more:'<svg data-v783="1" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
 mic:S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',1.9),
 x:S('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',2.1),
 kb:S('<path d="M4 12h16"/>',2)
};
function put(sel,svg,keepText){
 document.querySelectorAll(sel).forEach(function(b){
  var old=b.querySelector(":scope > svg");
  if(old&&old.getAttribute("data-v783"))return;
  if(old)old.outerHTML=svg;
  else if(!keepText&&!b.querySelector("svg"))b.insertAdjacentHTML("afterbegin",svg);
 });
}
function apply(){
 put("#nbtn",I.edit,true);
 put("#sbtn",I.side);put("#sx",I.side);
 put("#k79v",I.voice);
 put("#k79more",I.more,true);
 put("#vtalk",I.mic);put("#vback",I.x);
}
var t=0;function sched(){if(t)return;t=setTimeout(function(){t=0;apply()},120)}
apply();
new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});
})();
