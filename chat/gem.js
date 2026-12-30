/* xmmgpt v489: Gemini-style layout (PC + phone). Builds sidebar rows, rail, start page, Turbo Apple image model tag. */
(function(){"use strict";
var B=document.body,$=function(s,r){return(r||document).querySelector(s)};
var pcq=matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)");
function svg(d,f){return'<svg viewBox="0 0 24 24" fill="'+(f||"none")+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'}
var IC={
 compose:svg('<path d="M12 5H7.5A3.5 3.5 0 0 0 4 8.5v8A3.5 3.5 0 0 0 7.5 20h8a3.5 3.5 0 0 0 3.5-3.5V12"/><path d="M17.6 3.6a2 2 0 0 1 2.8 2.8L12 14.8l-3.6.8.8-3.6z"/>'),
 search:svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>'),
 lib:svg('<rect x="4" y="4" width="6" height="6" rx="2"/><rect x="14" y="4" width="6" height="6" rx="2"/><rect x="4" y="14" width="6" height="6" rx="2"/><rect x="14" y="14" width="6" height="6" rx="2"/>'),
 img:svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M7 15.5c2-1 3-4 5-4s2 3 5 2M9 8.5v.1"/>'),
 clock:svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
 cust:svg('<path d="M12 3.5 19.5 8v8L12 20.5 4.5 16V8z"/><circle cx="12" cy="12" r="2.6"/>'),
 vid:svg('<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M3.5 9.5h17M8 5.5v4M16 5.5v4"/>'),
 plus:svg('<path d="M12 5v14M5 12h14"/>'),
 act:svg('<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4.5 8.5M4.5 4v4.5H9M12 8v4.5l2.5 1.5"/>'),
 gear:svg('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.4l2.1 1.2M17.7 15.4l2.1 1.2M4.2 16.6l2.1-1.2M17.7 8.6l2.1-1.2"/>'),
 panel:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M9 4.5v15"/>'),
 dl:svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/>'),
 user:svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.6 3.3-5.5 7-5.5s6.4 1.9 7 5.5"/>'),
 arrow:svg('<path d="M4 12h12M12 7l5 5-5 5M20 5v4"/>'),
 pen:svg('<path d="m5 19 .8-3.6L16.6 4.6a2 2 0 0 1 2.8 2.8L8.6 18.2z"/>'),
 star:'<img src="/chat/icon-mark.svg?v=1787" alt="" draggable="false">'
};
/* Turbo Apple: image model icon (an apple, in place of a banana) */
var APPLE='<svg viewBox="0 0 24 24"><path fill="#ff4d3d" d="M12 7.6c-1.2-.9-3-1.2-4.4-.4C5.500 8.300 5 11 6 14c.9 2.700 2.600 5.500 4.500 5.500.8 0 1-.4 1.500-.4s.7.4 1.500.4c1.900 0 3.600-2.800 4.500-5.500 1-3 .5-5.700-1.600-6.800-1.400-.8-3.200-.5-4.400.4z"/><path fill="none" stroke="#7a4a21" stroke-width="1.4" stroke-linecap="round" d="M12 7.600c0-1.700.7-3 1.700-3.800"/><path fill="#3fbf5a" d="M13.400 4.300c.8-1 2-1.300 3-1.100-.1 1.100-.8 2.100-1.800 2.500-.9.300-1.600-.1-1.200-1.400z"/></svg>';
window.XMM_TURBO_APPLE=APPLE;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function installed(){try{return !!navigator.standalone||matchMedia("(display-mode: standalone)").matches||/XMMAI-Desktop/.test(navigator.userAgent)}catch(e){return false}}
function uname(){try{return JSON.parse(localStorage.getItem("xmm.name")||'""')||""}catch(e){return""}}
function fill(t,send){var m=$("#msg");if(!m)return;m.value=t;m.dispatchEvent(new Event("input",{bubbles:true}));m.focus();try{m.setSelectionRange(t.length,t.length)}catch(e){}if(send)setTimeout(function(){var b=$("#sendBtn");if(b)b.click()},60)}
function row(cls,icon,label,fn,extra){var b=el("button","cl-nr "+cls,icon+"<span>"+label+"</span>");b.type="button";b.dataset.g=label;b.onclick=function(e){e.stopPropagation();fn()};if(extra)b.style.cssText=extra;return b}
function menu(){var m=$("#clMenu");if(m)m.click()}
function closeIfPhone(){if(!pcq.matches&&B.classList.contains("cl-drawer"))menu()}
function newChat(){var r=$('#clDrawer .cl-nr[data-n="chats"]');if(r)r.click()}
function openSearch(){var s=$('.sidenav2 [data-k="search"]')||$("#sideSearch");if(s)s.click()}
function openNotebooks(){var b=$('.sidenav2 [data-k="notebooks"]');if(b)b.click()}
function openSettings(){var a=$("#clAv");if(a)a.click()}
var done=0,opened=0;
function build(){
 var d=$("#clDrawer"),top=$("#clTop"),vc=$("#viewChat"),comp=$(".composer"),dock=$("#mainChat .dock");
 if(!d||!top||!vc||!comp)return false;
 var dh=$(".cl-dh",d),ds=$("#clDs",d),db=$(".cl-db",d);if(!dh||!ds||!db)return false;
 if(!$(".gm-lg",dh)){
  var lg=el("button","gm-lg",IC.star+'<span class="gm-nm" style="display:none"></span>');lg.type="button";lg.setAttribute("aria-label","Menu");lg.onclick=function(e){e.stopPropagation();menu()};
  var nm=el("span","gm-nm","xmmgpt");
  var hs=el("button","gm-hb",IC.search);hs.type="button";hs.setAttribute("aria-label","Search chats");hs.onclick=function(e){e.stopPropagation();closeIfPhone();openSearch()};
  var tg=el("button","gm-hb",IC.panel);tg.type="button";tg.setAttribute("aria-label","Close sidebar");tg.onclick=function(e){e.stopPropagation();menu()};
  dh.appendChild(el("span","",""));dh.firstChild&&0;dh.insertBefore(lg,dh.firstChild);dh.appendChild(nm);dh.appendChild(hs);dh.appendChild(tg);
  var spn=$(".gm-nm",lg);if(spn)spn.remove()}
 var nc=$('.cl-nr[data-n="chats"]',ds);
 if(nc&&!$(".gm-lib",ds)){
  var s=$("span",nc);if(s)s.textContent="New chat";
  var rs=row("gm-sr",IC.search,"Search",function(){closeIfPhone();openSearch()});
  var r1=row("gm-lib",IC.lib,"Library",function(){closeIfPhone();openNotebooks()});
  var r2=row("gm-img",IC.img,"Images",function(){closeIfPhone();fill("Make an image of ")});
  var r3=row("gm-sch",IC.clock,"Scheduled",function(){closeIfPhone();fill("Schedule a task for me: ")});
  var r4=row("gm-cus",IC.cust,"Customise",function(){closeIfPhone();openSettings()});
  var r5=row("gm-vid",IC.vid,"Videos",function(){closeIfPhone();fill("Make a video of ")});
  var lb=el("div","gm-lbl gm-o","Notebooks");
  var r6=row("gm-o gm-nb",IC.plus,"New notebook",function(){closeIfPhone();openNotebooks()});
  var ref=nc.nextSibling;[rs,r1,r2,r3,r4,r5,lb,r6].forEach(function(x){ds.insertBefore(x,ref)});
  /* rail order: New chat, Search, Library, Images, Scheduled, Customise */
 }
 if(!$(".gm-usr",db)){
  var av=$("#clAv",db),ac=el("button","gm-act",IC.act+"<span>Activity</span>");ac.type="button";ac.onclick=function(e){e.stopPropagation();closeIfPhone();openSearch()};
  var us=el("div","gm-usr");var un=el("span","gm-un",uname()||"xmmgpt");var ge=el("button","gm-gear",IC.gear);ge.type="button";ge.setAttribute("aria-label","Settings");ge.onclick=function(e){e.stopPropagation();closeIfPhone();openSettings()};
  if(av)us.appendChild(av);us.appendChild(un);us.appendChild(ge);db.insertBefore(ac,db.firstChild);db.appendChild(us)}
 /* top bar: Get app */
 if(!$("#gmGet")&&!installed()){var g=el("button","gm-get",IC.dl+"<span>Get app</span>");g.id="gmGet";g.type="button";g.onclick=function(){var b=$('[data-act="install"]');if(b)b.click()};var pill=$("#clPill",top);top.insertBefore(g,pill||null)}
 /* title + suggestions */
 if(!$(".gm-ttl",vc)){var t=el("h1","gm-ttl","Where should we start?");vc.insertBefore(t,vc.firstChild)}
 if(!$(".gm-sg")){
  var sg=el("div","gm-sg");
  var A=el("button","",APPLE+'<span>Create an image</span><span class="gm-ta">Turbo Apple</span>');A.type="button";A.onclick=function(){fill("Make an image of ")};
  var Bn=el("button","",IC.arrow+"<span>Help me plan a weekly menu</span>");Bn.type="button";Bn.onclick=function(){fill("Help me plan a weekly menu")};
  var C=el("button","",IC.pen+"<span>Draft a post about something I care about</span>");C.type="button";C.onclick=function(){fill("Draft a post about something I care about")};
  sg.appendChild(A);sg.appendChild(Bn);sg.appendChild(C);
  comp.parentNode.insertBefore(sg,comp.nextSibling)}
 var m=$("#msg");if(m&&m.getAttribute("placeholder")!=="Type @ for connectors, skills and more")m.setAttribute("placeholder","Type @ for connectors, skills and more");
 if(pcq.matches&&!opened){opened=1;if(!B.classList.contains("cl-drawer"))menu()}
 return true}
/* Turbo Apple tag under every generated image */
function tag(){var ms=$("#msgs");if(!ms)return;[].forEach.call(ms.querySelectorAll(".m-bot img"),function(i){/* only real pictures: never the small thinking icon */if(i.dataset.gm||i.closest(".think,.think-ic")||i.getBoundingClientRect().width<80)return;if(i.closest("button,a.cl-b"))return;i.dataset.gm=1;var h=i.parentNode;if(h&&!h.querySelector(".gm-badge")){var b=el("div","gm-badge",APPLE+"<span>Turbo Apple</span>");h.appendChild(b)}})}
var n=0,iv=setInterval(function(){if(build())done=1;if(done||++n>120)clearInterval(iv)},250);
setInterval(function(){var m=$("#msg");if(m&&m.getAttribute("placeholder")!=="Type @ for connectors, skills and more")m.setAttribute("placeholder","Type @ for connectors, skills and more");tag()},1500);
(pcq.addEventListener?pcq.addEventListener("change",function(){opened=0;build()}):pcq.addListener(function(){opened=0;build()}));
window.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&(e.key||"").toLowerCase()==="k"){e.preventDefault();e.stopImmediatePropagation();newChat();var m=$("#msg");if(m)m.focus()}},true);
})();
