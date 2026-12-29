/* xmmgpt v825: DeepSeek-style shell. Builds the sidebar, collapsed pill, search + settings modals and the
   DeepThink / Search pills. Talks to the old app only through its public pieces:
   #sl .si[data-id] (open chat), #sl [data-del] (delete), #snew, #plus, #ta, #go, XMM_THEME, XMMACC, localStorage xmm5.chats.
   The Code tab and the "..." top button are removed here and in v825.css. */
(function(){"use strict";
var d=document,w=window,LS=w.localStorage;
var OPEN="x825.open",PILLS="x825.pills",LANG="x825.lang",VOICE="x825.voice";
function g(k,df){try{var v=LS.getItem(k);return v==null?df:v}catch(e){return df}}
function s(k,v){try{LS.setItem(k,v)}catch(e){}}
function $(i){return d.getElementById(i)}
function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function wide(){return w.matchMedia("(min-width:900px)").matches}

var I={
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
 side:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4.5" width="16" height="15" rx="3"/><path d="M9.5 4.5v15"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/></svg>',
 sort:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 7h10M10 12h10M10 17h10"/><circle cx="5" cy="7" r="1.2"/><path d="M4 12h2M4 17h2"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/></svg>',
 think:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 8l8 8M16 8l-8 8"/></svg>',
 globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3.3 3 13.7 0 17M12 3.5c-3 3.3-3 13.7 0 17"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>',
 help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.5a2.4 2.4 0 114 1.6c-.8.7-1.7 1.1-1.7 2.4M12 16.6v.1"/></svg>',
 out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4H6.5A1.5 1.5 0 005 5.5v13A1.5 1.5 0 006.5 20H14M10 12h10M17 8.5L20.5 12 17 15.5"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.8-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>',
 data:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg>',
 about:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 9h6M9 13h6"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>',
 mon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 20h6M12 16v4"/></svg>',
 trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 12h8l1-12"/></svg>'
};
var CLIP="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 11.5l-7.6 7.6a5 5 0 01-7.1-7.1l8-8a3.3 3.3 0 014.7 4.7l-8 8a1.7 1.7 0 01-2.4-2.4l7.3-7.3'/%3E%3C/svg%3E\")";
var sb,pill,bk,tip,qM,sM,uMenu,rMenu,list;

/* ---------- data ---------- */
function chats(){try{var a=JSON.parse(LS.getItem("xmm5.chats")||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function curId(){try{var v=LS.getItem("xmm5.cur");try{v=JSON.parse(v)}catch(e){}return v}catch(e){return null}}
function userName(){return g("xmm.name","")||"Account"}
function sod(t){var x=new Date(t);x.setHours(0,0,0,0);return x.getTime()}
function groups(L){
 var now=Date.now(),t0=sod(now),y0=t0-864e5,out=[],map={};
 L.slice().sort(function(a,b){return b.t-a.t}).forEach(function(c){
  if(!c.m||!c.m.length)return;
  var k=c.t>=t0?"Today":c.t>=y0?"Yesterday":(function(){var x=new Date(c.t);return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)})();
  if(!map[k]){map[k]={k:k,a:[]};out.push(map[k])}map[k].a.push(c)});
 return out}

/* ---------- build ---------- */
function build(){
 if($("x825s")||!d.body)return;
 sb=el("aside","","");sb.id="x825s";sb.setAttribute("aria-label","Your chats");
 sb.innerHTML='<div class="hd"><div class="lg"><img src="/chat/planet897.png?v=1151" alt="" width="26" height="26"><span>xmmgpt</span></div>'+
  '<button class="x825i" data-act="search" data-tip="Search  Ctrl K" aria-label="Search chats" type="button">'+I.search+'</button>'+
  '<button class="x825i" data-act="close" data-tip="Close sidebar" aria-label="Close sidebar" type="button">'+I.side+'</button></div>'+
  '<button class="nc" data-act="new" type="button">'+I.plus+'<span>New chat</span></button>'+
  '<div class="ls" id="x825l"></div>'+
  '<div class="us" id="x825u" role="button" tabindex="0" aria-label="Account menu"><div class="av" id="x825a"></div><div class="un" id="x825n"></div>'+I.dots+'</div>';
 d.body.appendChild(sb);
 bk=el("div");bk.id="x825b";d.body.appendChild(bk);
 pill=el("div","","");pill.id="x825p";
 pill.innerHTML='<img src="/chat/planet897.png?v=1151" alt="" width="26" height="26"><div class="gp">'+
  '<button class="x825i" data-act="open" data-tip="Open sidebar" aria-label="Open sidebar" type="button">'+I.side+'</button>'+
  '<button class="x825i" data-act="search" data-tip="Search  Ctrl K" aria-label="Search chats" type="button">'+I.search+'</button>'+
  '<button class="x825i" data-act="new" data-tip="New chat" aria-label="New chat" type="button">'+I.plus+'</button></div>';
 d.body.appendChild(pill);
 tip=el("div");tip.id="x825t";d.body.appendChild(tip);
 list=$("x825l");
 d.documentElement.style.setProperty("--clip",CLIP);
 d.body.style.setProperty("--clip",CLIP);

 sb.addEventListener("click",onAct);pill.addEventListener("click",onAct);bk.addEventListener("click",function(){setOpen(false)});
 $("x825u").addEventListener("click",function(e){e.stopPropagation();userMenu(this)});
 $("x825u").addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();userMenu(this)}});
 list.addEventListener("click",function(e){
  var mo=e.target.closest(".mo");var it=e.target.closest(".it");if(!it)return;
  if(mo){e.stopPropagation();e.preventDefault();delChat(it.dataset.id);return}
  openChat(it.dataset.id)});
 d.addEventListener("click",function(){closeMenus()});
 d.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();e.stopImmediatePropagation();openSearch()}
  if(e.key==="Escape"){closeMenus();qM&&qM.classList.remove("on");sM&&sM.classList.remove("on")}},true);
 /* tooltips */
 d.addEventListener("mouseover",function(e){var t=e.target.closest&&e.target.closest("[data-tip]");if(!t){tip.classList.remove("on");return}
  tip.textContent=t.dataset.tip;var r=t.getBoundingClientRect();tip.classList.add("on");
  var tw=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(innerWidth-tw-6,r.left+r.width/2-tw/2))+"px";tip.style.top=(r.bottom+8)+"px"});
 d.addEventListener("mouseout",function(e){if(e.target.closest&&e.target.closest("[data-tip]"))tip.classList.remove("on")});
 w.addEventListener("resize",applyOpen);
}
function onAct(e){
 var b=e.target.closest("[data-act]");if(!b)return;e.stopPropagation();
 var a=b.dataset.act;
 if(a==="close")setOpen(false);
 else if(a==="open")setOpen(true);
 else if(a==="search")openSearch();
 else if(a==="new"){newChat();if(!wide())setOpen(false)}}

/* ---------- sidebar state ---------- */
function isOpen(){var v=g(OPEN,null);if(v==null)return wide();return v==="1"}
function setOpen(o){s(OPEN,o?"1":"0");applyOpen()}
function applyOpen(){var o=isOpen();var b=d.body;b.classList.toggle("x825o",o);b.classList.toggle("x825c",!o);tip&&tip.classList.remove("on")}

/* ---------- actions on the old app ---------- */
function newChat(){var b=$("snew")||$("nbtn");if(b)b.click()}
function openChat(id){
 var q='#sl .si[data-id="'+id+'"]',it=d.querySelector(q);
 if(!it){var sbtn=$("sbtn");if(sbtn)sbtn.click();it=d.querySelector(q)}
 if(it)it.click();
 if(!wide())setOpen(false);
 setTimeout(render,120)}
function delChat(id){
 var q='#sl [data-del="'+id+'"]',b=d.querySelector(q);
 if(!b){var sbtn=$("sbtn");if(sbtn)sbtn.click();b=d.querySelector(q)}
 if(b)b.click();setTimeout(render,120)}

/* ---------- list ---------- */
var lastSig="";
function render(){
 if(!list)return;
 var L=chats(),cid=curId();
 var sig=JSON.stringify(L.map(function(c){return[c.id,c.name,c.t,(c.m||[]).length]}))+"|"+cid+"|"+userName();
 if(sig===lastSig)return;lastSig=sig;
 var G=groups(L),h="";
 G.forEach(function(gr,i){
  h+='<div class="gh"><span>'+esc(gr.k)+'</span>'+(i===0?I.sort:"")+'</div>';
  gr.a.forEach(function(c){h+='<div class="it'+(c.id==cid?" on":"")+'" data-id="'+esc(c.id)+'" role="button" tabindex="0"><span>'+esc(c.name||"New chat")+'</span><button class="mo" type="button" aria-label="Delete chat" data-tip="Delete chat">'+I.trash+'</button></div>'})});
 list.innerHTML=h||'<div class="em">No chats yet. Say hi!</div>';
 var n=userName();$("x825n").textContent=n;
 var av=$("x825a");av.textContent=(n.trim()[0]||"?").toUpperCase();
 try{if(w.XMMACC&&XMMACC.avatar){var u=XMMACC.avatar;u=typeof u==="function"?u():u;if(u&&typeof u==="string"&&/^(https?:|data:|\/)/.test(u))av.innerHTML='<img alt="" src="'+esc(u)+'">'}}catch(e){}
}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---------- menus ---------- */
function closeMenus(){[uMenu,rMenu].forEach(function(m){if(m&&m.parentNode)m.parentNode.removeChild(m)});uMenu=rMenu=null;d.querySelectorAll("#x825s .it.mn").forEach(function(i){i.classList.remove("mn")})}
function place(m,r,up){d.body.appendChild(m);var mw=m.offsetWidth,mh=m.offsetHeight;
 var x=Math.max(8,Math.min(innerWidth-mw-8,r.left)),y=up?r.top-mh-6:r.bottom+6;if(y<8)y=8;if(y+mh>innerHeight-8)y=innerHeight-mh-8;m.style.left=x+"px";m.style.top=y+"px"}
function userMenu(anchor){
 closeMenus();var m=el("div","x825m","");
 m.innerHTML='<button data-m="app" type="button">'+I.phone+'Download mobile app</button><button data-m="set" type="button">'+I.gear+'Settings</button><button data-m="help" type="button">'+I.help+'Help &amp; Feedback</button><button data-m="out" type="button">'+I.out+'Log out</button>';
 m.addEventListener("click",function(e){var b=e.target.closest("[data-m]");if(!b)return;e.stopPropagation();var k=b.dataset.m;closeMenus();
  if(k==="app")w.open("/downloads/xmmai.apk","_blank");
  else if(k==="set")openSettings("general");
  else if(k==="help")w.open("/support/","_blank");
  else if(k==="out"){try{if(w.XMMACC&&XMMACC.logout)XMMACC.logout()}catch(x){}}});
 uMenu=m;var r=anchor.getBoundingClientRect();place(m,{left:r.left+4,top:r.top},true)}
function rowMenu(btn,id){
 closeMenus();var m=el("div","x825m","");m.style.minWidth="150px";
 m.innerHTML='<button class="rd" type="button">'+I.trash+'Delete</button>';
 m.addEventListener("click",function(e){e.stopPropagation();closeMenus();delChat(id)});
 rMenu=m;btn.closest(".it").classList.add("mn");var r=btn.getBoundingClientRect();place(m,{left:r.left,top:r.bottom-30},false)}

/* ---------- search modal ---------- */
function openSearch(){
 if(!qM){qM=el("div","x825o2");qM.id="x825q";
  qM.innerHTML='<div class="bx"><div class="sf">'+I.search+'<input type="text" placeholder="Search chat content..." autocomplete="off" aria-label="Search chat content"><button class="x825i" type="button" aria-label="Clear" data-clr style="width:26px;height:26px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="rs"></div></div>';
  d.body.appendChild(qM);
  var inp=qM.querySelector("input"),rs=qM.querySelector(".rs");
  qM.addEventListener("click",function(e){if(e.target===qM)qM.classList.remove("on")});
  qM.querySelector("[data-clr]").addEventListener("click",function(){inp.value="";rs.innerHTML="";qM.classList.remove("on")});
  inp.addEventListener("input",function(){var q=inp.value.trim().toLowerCase();if(!q){rs.innerHTML="";return}
   var r=chats().filter(function(c){return (c.m||[]).length&&(String(c.name).toLowerCase().indexOf(q)>-1||(c.m||[]).some(function(m){return String(m.content||"").toLowerCase().indexOf(q)>-1}))}).sort(function(a,b){return b.t-a.t}).slice(0,30);
   rs.innerHTML=r.map(function(c){return '<div data-id="'+esc(c.id)+'">'+esc(c.name||"New chat")+'</div>'}).join("")||'<div style="color:#8d8d93;cursor:default">No results</div>'});
  rs.addEventListener("click",function(e){var x=e.target.closest("[data-id]");if(!x)return;qM.classList.remove("on");openChat(x.dataset.id)});
 }
 qM.classList.add("on");var i=qM.querySelector("input");i.value="";qM.querySelector(".rs").innerHTML="";setTimeout(function(){i.focus()},30)}

/* ---------- settings modal ---------- */
function openSettings(tab){
 if(!sM){sM=el("div","x825o2");sM.id="x825g";
  sM.innerHTML='<div class="bx" role="dialog" aria-label="Settings"><div class="th"><span>Settings</span><button class="x825i" type="button" data-x aria-label="Close" style="width:28px;height:28px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bd"><div class="tb"></div><div class="pn"></div></div></div>';
  d.body.appendChild(sM);
  sM.addEventListener("click",function(e){if(e.target===sM||e.target.closest("[data-x]"))sM.classList.remove("on")});
  var tb=sM.querySelector(".tb");
  [["general","General",I.gear],["profile","Profile",I.user],["data","Data",I.data],["about","About",I.about]].forEach(function(t){var b=el("button","",t[2]+t[1]);b.type="button";b.dataset.t=t[0];tb.appendChild(b)});
  tb.addEventListener("click",function(e){var b=e.target.closest("[data-t]");if(b)paneOf(b.dataset.t)})}
 sM.classList.add("on");paneOf(tab||"general")}
function paneOf(t){
 var pn=sM.querySelector(".pn");sM.querySelectorAll(".tb button").forEach(function(b){b.classList.toggle("on",b.dataset.t===t)});
 var h="",th=(w.XMM_THEME&&XMM_THEME.get&&XMM_THEME.get())||g("xmm.theme","system");
 if(th!=="light"&&th!=="dark")th="system";
 if(t==="general"){
  h='<div class="rw"><span>Language</span><button class="bt sel" type="button" data-k="'+LANG+'" data-o="system:System|en:English|fa:Persian"></button></div>'+
  '<div class="rw"><span>Voice</span><button class="bt sel" type="button" data-k="'+VOICE+'" data-o="Mira:Mira|Nova:Nova|Atlas:Atlas"></button></div>'}
 else if(t==="profile"){
  h='<div class="rw"><span>Name</span><span>'+esc(userName())+'</span></div>'+
  '<div class="rw"><span>Log out</span><button class="bt rd" type="button" data-p="out">Log out</button></div>'+
  '<div class="rw"><span>Delete account</span><button class="bt rd" type="button" data-p="del">Delete</button></div>'}
 else if(t==="data"){
  h='<div class="rw"><div>Improve the model for everyone<small>Allow your content to be used to train our models and improve our services. We secure your data privacy.</small></div><div class="sw off" data-sw role="switch" aria-checked="false"></div></div>'+
  '<div class="rw"><span>Export data</span><button class="bt" type="button" data-p="exp">Export</button></div>'+
  '<div class="rw"><span>Delete all chats</span><button class="bt rd" type="button" data-p="all">Delete all</button></div>'}
 else{
  h='<div class="ab"><p><b>xmmgpt</b> by xmmai.</p><p><a href="/terms/" target="_blank" style="color:#7f9cff">Terms</a> · <a href="/privacy/" target="_blank" style="color:#7f9cff">Privacy</a> · <a href="/child-safety/" target="_blank" style="color:#7f9cff">Child safety</a></p></div>'}
 pn.innerHTML=h;
 pn.querySelectorAll(".sel").forEach(function(se){var o=se.dataset.o.split("|").map(function(x){return x.split(":")});
  function show(){var v=g(se.dataset.k,o[0][0]);var m=o.filter(function(x){return x[0]===v})[0]||o[0];se.textContent=m[1]+"  \u25BE"}
  show();se.onclick=function(e){e.stopPropagation();var v=g(se.dataset.k,o[0][0]);var i=0;o.forEach(function(x,j){if(x[0]===v)i=j});s(se.dataset.k,o[(i+1)%o.length][0]);show()}});
 pn.onclick=function(e){
  var b=e.target.closest("[data-th]");if(b){try{XMM_THEME.set(b.dataset.th)}catch(x){s("xmm.theme",b.dataset.th)}paneOf("general");return}
  var sw=e.target.closest("[data-sw]");if(sw){sw.classList.toggle("off");sw.setAttribute("aria-checked",sw.classList.contains("off")?"false":"true");return}
  var p=e.target.closest("[data-p]");if(!p)return;var k=p.dataset.p;
  if(k==="out"){try{XMMACC.logout()}catch(x){}}
  else if(k==="del"){try{XMMACC.deleteAccount()}catch(x){}}
  else if(k==="all"){if(confirm("Delete all chats?")){chats().forEach(function(c){var b=d.querySelector('#sl [data-del="'+c.id+'"]');if(b)b.click()});setTimeout(function(){render();sM.classList.remove("on")},200)}}
  else if(k==="exp"){var bl=new Blob([JSON.stringify(chats(),null,1)],{type:"application/json"}),a=el("a");a.href=URL.createObjectURL(bl);a.download="xllm-chats.json";d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}}}

/* ---------- DeepThink / Search pills ---------- */
var CODE_I='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7.5 9.5l3 2.5-3 2.5M12.5 15h4"/></svg>';
function syncThink(on){try{if(window.XMM_X&&XMM_X.isThink&&XMM_X.isThink()!==on)XMM_X.toggleThink(true)}catch(e){}}
function pillBox(){
 var box=el("div","x825pl");
 var st={};try{st=JSON.parse(g(PILLS,"{}"))||{}}catch(e){}
 [["think","DeepThink",I.think],["code","Code",CODE_I]].forEach(function(p){
  var b=el("button","",p[2]+(p[0]==="code"?'<span class="t">Code</span>':p[1]));b.type="button";b.dataset.p=p[0];b.setAttribute("aria-pressed",st[p[0]]?"true":"false");if(p[0]==="code"?w.XMM_CODE_ON:st[p[0]])b.classList.add("on");
  b.dataset.tip=p[0]==="think"?"Think before responding to solve reasoning problems":"Code mode: maximum power for coding";
  b.addEventListener("click",function(e){e.stopPropagation();var on=!b.classList.contains("on");if(p[0]==="code"){w.XMM_CODE_ON=on;d.querySelectorAll('.x825pl [data-p="code"]').forEach(function(x){x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false")});return}st[p[0]]=on;s(PILLS,JSON.stringify(st));
   d.querySelectorAll('.x825pl [data-p="'+p[0]+'"]').forEach(function(x){x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false")});
   w.XMM825=st;if(p[0]==="think")syncThink(on)});
  box.appendChild(b)});
 w.XMM825=st;setTimeout(function(){syncThink(!!st.think)},1500);return box}
function pills(){
 var fm=d.querySelector("#x815 .fm"),inn=$("in");
 if(fm&&!fm.querySelector(".x825pl"))fm.appendChild(pillBox());
 if(inn&&!inn.querySelector(".x825pl"))inn.appendChild(pillBox());
 var h=d.querySelector("#x815 h1");if(h&&!h.dataset.x){h.dataset.x="1";h.innerHTML='<img src="/chat/planet897.png?v=1151" alt="" width="30" height="30"><span>Where would you like to begin?</span>'}
 var xi=$("x815in");if(xi&&xi.placeholder!=="Message xmmgpt")xi.placeholder="Message xmmgpt";
 var ta=$("ta");if(ta&&ta.placeholder!=="Message xmmgpt")ta.placeholder="Message xmmgpt"}

/* ---------- remove the Code tab + old "..." for good ---------- */
function purge(){
 ["stabs","scode","k79more"].forEach(function(i){var e=$(i);if(e&&e.parentNode)e.parentNode.removeChild(e)});
 d.querySelectorAll(".k79more,[data-tab=code]").forEach(function(e){if(e.parentNode)e.parentNode.removeChild(e)})}

function init(){
 build();d.body.classList.add("x825on");applyOpen();render();pills();purge();
 setInterval(function(){render();pills();purge();if(isOpen()!==d.body.classList.contains("x825o"))applyOpen()},700);
 w.addEventListener("storage",render)}
w.X825={openSettings:function(t){openSettings(t)},paneOf:function(t){if(sM)paneOf(t)}};
function boot(){try{init()}catch(e){console.error("v825",e)}}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
})();
