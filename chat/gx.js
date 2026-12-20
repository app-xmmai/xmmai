/* gx.js — Gemini-style DOM patches for the live shell. Re-applies after every render. */
(function(){"use strict";
var $=function(s,r){return(r||document).querySelector(s)};
var S=function(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var I={
 compose:S('<path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/><path d="m18.4 3.6 2 2-8.1 8.1-3 .9.9-3z"/>'),
 search:S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
 images:S('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M7 15c2.5 2.8 6.5 3 9-.2M8 9.5c2-2 5-1.5 6.6.5"/>'),
 lib:S('<rect x="4" y="3.5" width="6" height="6" rx="2"/><rect x="14" y="3.5" width="6" height="6" rx="2"/><circle cx="7" cy="17" r="3"/><rect x="14" y="14" width="6" height="6" rx="2"/>'),
 plus:S('<path d="M12 5v14M5 12h14"/>'),
 x:S('<path d="M5 5l14 14M19 5 5 19"/>'),
 menu:S('<path d="M4 7h16M4 12h16M4 17h16"/>'),
 chev:S('<path d="m6 9 6 6 6-6"/>'),
 mic:S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
 panel:S('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'),
 gear:S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 code:S('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
 spark:'<svg viewBox="0 0 24 24"><defs><linearGradient id="gxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".5" stop-color="#34a853"/><stop offset=".75" stop-color="#fbbc04"/><stop offset="1" stop-color="#ea4335"/></linearGradient></defs><path fill="url(#gxg)" d="M12 1c.7 6.3 4.7 10.3 11 11-6.3.7-10.3 4.7-11 11-.7-6.3-4.7-10.3-11-11C7.3 11.3 11.3 7.3 12 1z"/></svg>'
};
function uname(){var p=$("#side .pfp");var t=p&&p.getAttribute("title");if(t)return t;try{return String(JSON.parse(localStorage.getItem("xmm.name"))||"").trim()||"there"}catch(e){return"there"}}
function btn(cls,html,attrs){var b=document.createElement("button");b.type="button";b.className=cls;b.innerHTML=html;for(var k in attrs)b.setAttribute(k,attrs[k]);return b}
function side(){var s=$("#side");if(!s||$(".gx-done",s))return;
 var br=$(".brand",s),nw=$('.it[data-a="new"]',s),list=$("#list",s),dr=$(".dockrow",s);if(!br||!nw||!list)return;
 br.innerHTML='<b>Gemini</b><button class="ib gx-s" data-a="search" aria-label="Search">'+I.search+'</button><button class="ib gx-t" data-a="mini" aria-label="Panel">'+I.panel+'</button><button class="ib gx-x" data-gx="close" aria-label="Close">'+I.x+'</button>';
 var sp=nw.querySelector("span");if(sp)sp.textContent="New chat";var ic=nw.querySelector("svg");if(ic)ic.outerHTML=I.compose;
 var mk=function(i,t,a){var b=btn("it",i+"<span>"+t+"</span>",a);return b};
 var a=mk(I.search,"Search chats",{"data-a":"search"}),b=mk(I.images,"Images",{"data-gx":"img"}),c=mk(I.lib,"Library",{"data-gx":"lib"});
 nw.after(a,b,c);
 var l=document.createElement("div");l.className="lbl gx-done";l.textContent="Notebooks";c.after(l);
 l.after(mk(I.plus,"New notebook",{"data-gx":"nb"}));
 [].forEach.call(list.querySelectorAll(".lbl"),function(e){if(/^recents?$/i.test(e.textContent.trim()))e.textContent="Recent"});
 if(dr&&!$(".gx-nm",dr)){var n=document.createElement("span");n.className="gx-nm";n.textContent=uname();var g=btn("gx-gear",I.gear,{"data-a":"user","aria-label":"Settings"});var p=$(".pfp",dr);if(p)p.after(n,g)}
}
function top(){var t=$("#top");if(!t)return;var bu=$("#burger",t);
 if(bu&&!bu.dataset.gx){bu.dataset.gx=1;bu.innerHTML=I.menu}
 if(bu&&!$(".gx-mp",t))bu.after(btn("gx-mp","Gemini <i>Auto</i>"+I.chev,{"data-a":"models"}));
 var nb=$(".ib.mob",t);if(nb&&!nb.dataset.gx){nb.dataset.gx=1;nb.innerHTML=I.compose}
 if(!$(".gx-av",t)){var u=$("#side .pfp .av"),b=btn("gx-av",'<i class="av">'+((u&&u.textContent)||"X")+"</i>",{"data-a":"user","aria-label":"Settings"});t.appendChild(b)}
}
function home(){var h=$("#view .hi");
 if(h){var m=matchMedia("(max-width:760px)").matches,n=uname(),key=(m?"m":"d")+n;
  if(h.dataset.gx!==key){h.dataset.gx=key;h.innerHTML=I.spark+"<span>"+(m?"What\u2019s next, "+n+"?":"Hi "+n+", what\u2019s the move?")+"</span>";var s=h.querySelector("svg");if(s){s.removeAttribute("width")}}}
 var hc=$("#homec");if(hc&&$(".comp",hc)&&!$(".gx-sug",hc)){var d=document.createElement("div");d.className="gx-sug";
  [[I.images,"Create an image of a futuristic city"],[I.code,"Help me build a small web app"],[I.compose,"Write a short story about a robot"]].forEach(function(x){var b=btn("",x[0]+"<span>"+x[1]+"</span>",{});b.onclick=function(){var ta=$("#ta");if(!ta)return;ta.value=x[1];ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus()};d.appendChild(b)});hc.appendChild(d)}
}
function comp(){[].forEach.call(document.querySelectorAll(".comp"),function(c){
 var ta=$("textarea",c);if(ta&&ta.placeholder!=="Ask Gemini")ta.placeholder="Ask Gemini";
 var pl=$("#plus",c);if(pl&&!pl.dataset.gx){pl.dataset.gx=1;var sv=pl.querySelector("svg");if(sv)sv.outerHTML=I.plus}
 var v=$('.ib[data-a="voice"]',c);if(v){if(!v.dataset.gx){v.dataset.gx=1;v.innerHTML=I.mic}
  if(!$(".gx-mdl",c))v.before(btn("gx-mdl","Auto"+I.chev,{"data-a":"models"}))}
})}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-gx]");if(!t)return;var k=t.dataset.gx;e.preventDefault();e.stopPropagation();
 if(k==="close"){document.body.classList.remove("open");return}
 document.body.classList.remove("open");
 if(k==="img"){var p=$("#plus");if(p)p.click();return}
 if(k==="lib"){var a=$('#side .it[data-a="all"]');if(a)a.click();return}
 if(k==="nb"){try{window.XMM_CODE&&XMM_CODE.open()}catch(_){}}
},true);
function tick(){try{side();top();home();comp()}catch(_){}}
setInterval(tick,300);tick();
})();
