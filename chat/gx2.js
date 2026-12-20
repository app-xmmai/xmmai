/* gx2.js — new XMMGPT UI layer. Builds its own DOM and drives the old (hidden) app through its data-a actions. */
(function(){"use strict";
var d=document,$=function(s,r){return(r||d).querySelector(s)},ICON="/chat/icon-192.png?v=1151";
var S=function(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+"</svg>"};
var I={
 compose:S('<path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/><path d="m18.4 3.6 2 2-8.1 8.1-3 .9.9-3z"/>'),
 search:S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
 images:S('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M7 15c2.5 2.8 6.5 3 9-.2M8 9.5c2-2 5-1.5 6.6.5"/>'),
 code:S('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
 plus:S('<path d="M12 5v14M5 12h14"/>'),
 x:S('<path d="M5 5l14 14M19 5 5 19"/>'),
 menu:S('<path d="M4 7h16M4 12h16M4 17h16"/>'),
 chev:S('<path d="m6 9 6 6 6-6"/>'),
 mic:S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
 panel:S('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'),
 send:S('<path d="M12 19V5M5 12l7-7 7 7"/>'),
 stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
 gear:S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')
};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var ph=function(){return matchMedia("(max-width:760px)").matches};
function init(){
 if($("#gx")||!d.body)return;
 var r=d.createElement("div");r.id="gx";r.className="gx-isHome";
 r.innerHTML=
 '<aside class="gx-sb"><div class="gx-bh"><img src="'+ICON+'" alt=""><b>XMMGPT</b><span class="gx-sp"></span><button class="gx-ic gx-sbtn" data-gx="find" aria-label="Search chats">'+I.search+'</button><button class="gx-ic gx-tg" data-a="mini" aria-label="Collapse">'+I.panel+'</button><button class="gx-ic gx-cl" data-gx="close" aria-label="Close">'+I.x+'</button></div>'+
 '<div class="gx-find" hidden><input type="text" placeholder="Search chats" aria-label="Search chats"></div>'+
 '<nav><button class="gx-ni on" data-a="new">'+I.compose+'<span>New chat</span></button><button class="gx-ni" data-gx="find">'+I.search+'<span>Search chats</span></button><button class="gx-ni" data-gx="img">'+I.images+'<span>Images</span></button><button class="gx-ni" data-gx="code">'+I.code+'<span>Code</span></button></nav>'+
 '<div class="gx-ls"></div>'+
 '<div class="gx-ft"><button class="gx-pf" data-a="user" aria-label="Account">X</button><span class="gx-nm"></span><button class="gx-ic" data-a="user" aria-label="Settings">'+I.gear+'</button></div></aside>'+
 '<section class="gx-mn"><header class="gx-tp"><button class="gx-ic gx-hb" data-a="burger" aria-label="Menu">'+I.menu+'</button><button class="gx-ic gx-op" data-a="mini" aria-label="Open sidebar">'+I.panel+'</button><button class="gx-md" data-a="models"><span class="gx-m1">Gemini</span> <i class="gx-m2">Auto</i>'+I.chev+'</button><span class="gx-sp"></span><button class="gx-ic" data-a="new" aria-label="New chat">'+I.compose+'</button><button class="gx-ic gx-ac" data-a="user" aria-label="Account"><i>X</i></button></header>'+
 '<div class="gx-bd"><div class="gx-home"><img class="gx-lg" src="'+ICON+'" alt=""><h1></h1><div class="gx-slot"></div><div class="gx-sug"></div></div><div class="gx-th"><div class="gx-col"></div></div><div class="gx-dock"></div></div></section>';
 d.body.appendChild(r);
 var cp=d.createElement("div");cp.className="gx-cp";cp.id="gxcp";
 cp.innerHTML='<div class="gx-at"></div><div class="gx-rw"><button class="gx-ic gx-pl" data-a="plusmenu" aria-label="Attach">'+I.plus+'</button><textarea class="gx-ta" rows="1" placeholder="Ask XMMGPT" aria-label="Message"></textarea><button class="gx-pill" data-a="models"><span class="gx-pn">Auto</span>'+I.chev+'</button><button class="gx-ic gx-mc" data-a="voice" aria-label="Voice">'+I.mic+'</button><button class="gx-ic gx-sd" data-a="send" aria-label="Send">'+I.send+'</button></div>';
 $(".gx-slot",r).appendChild(cp);
 var sug=$(".gx-sug",r);
 [[I.images,"Create an image of a futuristic city"],[I.code,"Help me build a small web app"],[I.compose,"Write a short story about a robot"]].forEach(function(x){var b=d.createElement("button");b.setAttribute("data-gx","sug");b.setAttribute("data-t",x[1]);b.innerHTML=x[0]+"<span>"+x[1]+"</span>";sug.appendChild(b)});
 wire(r,cp);tick()}
var lastIn=0,sentAt=0,lastLs="",lastMsgs="",lastAt="",lastChat="",flt="",mode="";
function oldTa(){return d.getElementById("ta")}
function sync(ta){var o=oldTa();if(!o)return;o.value=ta.value;o.dispatchEvent(new Event("input",{bubbles:true}))}
function grow(ta){ta.style.height="auto";ta.style.height=Math.min(200,Math.max(40,ta.scrollHeight))+"px"}
function wire(r,cp){
 var ta=$(".gx-ta",cp);
 ta.addEventListener("input",function(){lastIn=Date.now();grow(ta);sync(ta);flags()});
 ta.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();var b=$(".gx-sd",cp);if(r.classList.contains("gx-busy"))return;if(ta.value.trim()||$(".gx-at",cp).children.length){sync(ta);sentAt=Date.now();b.click()}}});
 cp.addEventListener("click",function(e){if(e.target.closest(".gx-sd"))sentAt=Date.now()},true);
 var gl=0;function on(e){if(!e.dataTransfer||[].indexOf.call(e.dataTransfer.types||[],"Files")<0)return;cp.classList.add("xmm-dropglow");clearTimeout(gl);gl=setTimeout(off,500)}function off(){cp.classList.remove("xmm-dropglow")}
 addEventListener("dragenter",on,true);addEventListener("dragover",on,true);addEventListener("drop",off,true);addEventListener("dragend",off,true);
 r.addEventListener("click",function(e){
  var g=e.target.closest("[data-gx]");
  if(g){var k=g.getAttribute("data-gx");
   if(k==="close"){d.body.classList.remove("open");return}
   if(k==="find"){var f=$(".gx-find",r);f.hidden=!f.hidden;if(!f.hidden){var i=$("input",f);i.focus()}else{flt="";$("input",f).value=""}return}
   if(k==="img"||k==="sug"){var t=k==="img"?"Create an image of ":g.getAttribute("data-t");ta.value=t;sync(ta);grow(ta);lastIn=Date.now();flags();ta.focus();if(ph())d.body.classList.remove("open");return}
   if(k==="code"){try{window.XMM_CODE&&XMM_CODE.open()}catch(_){}d.body.classList.remove("open");return}}
  if(ph()&&e.target.closest(".gx-sb")){var a=e.target.closest("[data-a]");if(a&&a.getAttribute("data-a")!=="user")setTimeout(function(){d.body.classList.remove("open")},30)}
 });
 $(".gx-find input",r).addEventListener("input",function(){flt=this.value.trim().toLowerCase();lastLs=""});
}
function flags(){var r=$("#gx");if(!r)return;var ta=$(".gx-ta",r),has=!!ta.value.trim()||!!$(".gx-at",r).children.length,sd=$(".gx-sd",r),busy=!!$('#go [data-a="stop"]');
 r.classList.toggle("gx-has",has&&!busy);r.classList.toggle("gx-busy",busy);
 sd.setAttribute("data-a",busy?"stop":"send");var ic=busy?I.stop:I.send;if(sd.__i!==ic){sd.__i=ic;sd.innerHTML=ic}}
function uname(){var p=$("#side .pfp"),t=p&&p.getAttribute("title");if(t&&t.trim())return t.trim();try{return String(JSON.parse(localStorage.getItem("xmm.name"))||"").trim()||"there"}catch(e){return"there"}}
function mname(){var m=$(".dmdl");var t=m&&m.textContent.split("\u2014")[0].replace(/\s+/g," ").trim();return t||"Gemini Auto"}
function mirrorList(r){var l=$("#list");if(!l)return;var h="";
 [].forEach.call(l.children,function(e){
  var a=e.hasAttribute("data-a")?e:null;if(!a){var q=e.querySelectorAll("[data-a]");for(var i=0;i<q.length;i++){if(!/^(cmenu|pin|hide|del)$/.test(q[i].getAttribute("data-a"))){a=q[i];break}}}
  var c=e.cloneNode(true);[].forEach.call(c.querySelectorAll("button,svg"),function(x){if(!(x===c))x.remove()});var tt=(c.textContent||"").replace(/\s+/g," ").trim();
  if(!a){if(tt)h+='<div class="gx-lb">'+esc(tt)+"</div>";return}
  if(flt&&tt.toLowerCase().indexOf(flt)<0)return;
  var dots=e.querySelector('[data-a="cmenu"]'),dv=dots?dots.getAttribute("data-v"):"";
  var act=a.getAttribute("data-a"),mut=/^(all)$/.test(act);
  h+='<div class="gx-r'+(e.classList.contains("on")||a.classList.contains("on")?" on":"")+(mut?" mut":"")+'" data-a="'+esc(act)+'"'+(a.hasAttribute("data-v")?' data-v="'+esc(a.getAttribute("data-v"))+'"':"")+'><span>'+esc(tt)+"</span>"+(dv?'<button class="gx-dt" data-a="cmenu" data-v="'+esc(dv)+'" aria-label="More">\u22EF</button>':"")+"</div>"});
 if(h!==lastLs){lastLs=h;var ls=$(".gx-ls",r);ls.innerHTML=h}}
function tick(){var r=$("#gx");if(!r)return;
 var home=!!$("#view .col.home"),chat=!!$("#msgs");var m=home?"home":chat?"chat":mode||"home";
 if(m!==mode){mode=m;r.classList.toggle("gx-isHome",m==="home");r.classList.toggle("gx-isChat",m==="chat");
  var cp=$("#gxcp"),host=m==="home"?$(".gx-slot",r):$(".gx-dock",r);if(cp.parentNode!==host)host.appendChild(cp);
  if(m==="chat"&&!$(".gx-ft2",r)){var f=d.createElement("div");f.className="gx-ft2";f.textContent="XMMGPT is AI and can make mistakes.";$(".gx-dock",r).appendChild(f)}}
 var n=uname(),h1=$(".gx-home h1",r),txt=ph()?"What\u2019s next, "+n+"?":"Hi "+n+", what\u2019s the move?";if(h1.textContent!==txt)h1.textContent=txt;
 var nm=$(".gx-nm",r);if(nm.textContent!==n)nm.textContent=n;
 var av=$("#side .pfp .av"),l=av?av.textContent:(n[0]||"X").toUpperCase();var pf=$(".gx-pf",r);if(pf.textContent!==l)pf.textContent=l;var ac=$(".gx-ac i",r);if(ac&&ac.textContent!==l)ac.textContent=l;
 var mn=mname(),pn=$(".gx-pn",r);if(pn.textContent!==mn)pn.textContent=mn;var sp=mn.split(" "),m1=$(".gx-m1",r),m2=$(".gx-m2",r);if(m1.textContent!==sp[0])m1.textContent=sp[0];var rest=sp.slice(1).join(" ")||"Auto";if(m2.textContent!==rest)m2.textContent=rest;
 mirrorList(r);
 var ta=$(".gx-ta",r),o=oldTa();
 if(o&&o.value!==ta.value&&(d.activeElement!==ta||Date.now()-lastIn>1500||(o.value===""&&Date.now()-sentAt<2500))){ta.value=o.value;grow(ta)}
 var oa=$(".comp .atts"),ah=oa?oa.innerHTML:"";if(ah!==lastAt){lastAt=ah;$(".gx-at",r).innerHTML=ah}
 var ms=$("#msgs"),v=$("#view"),cid=v?v.dataset.c||"":"";
 if(ms){var mh=ms.innerHTML;if(mh!==lastMsgs||cid!==lastChat){var th=$(".gx-th",r),col=$(".gx-col",r),near=th.scrollHeight-th.scrollTop-th.clientHeight<180||cid!==lastChat;lastMsgs=mh;lastChat=cid;col.innerHTML=mh;if(near)th.scrollTop=th.scrollHeight}}
 flags();
 var nw=$('.gx-ni[data-a="new"]',r);if(nw)nw.classList.toggle("on",m==="home")}
function boot(){init();setInterval(tick,200);var v=$("#view");if(v&&window.MutationObserver)new MutationObserver(function(){requestAnimationFrame(tick)}).observe(v,{childList:true,subtree:true,characterData:true})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
})();
