/* XMM AI v847: DeepSeek-recording look layer (mobile + PC). Last layer. Pure UI: no auth, chat, storage-format or network logic is changed.
   - top bar: sidebar button round on the left, [sound | new chat] pill on the right
   - first-run Welcome screen with Start Chat
   - new Settings sheet (Profile / App / Audio / About / Help / Log out) that reuses the old keys and the old account modal
   - brand name "XMM AI" everywhere in the chrome
   Remove v847.js + v847.css (2 lines in chat/index.html) to go back to v840. */
(function(){"use strict";
var d=document,w=window,LS=w.localStorage,VER="xmmai-v847be";
function g(k,df){try{var v=LS.getItem(k);return v==null?df:v}catch(e){return df}}
function s(k,v){try{LS.setItem(k,v)}catch(e){}}
function $(i){return d.getElementById(i)}
function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var S='fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
function ic(p){return '<svg viewBox="0 0 24 24" '+S+'>'+p+'</svg>'}
var I={
 add:ic('<circle cx="12" cy="12" r="8.6"/><path d="M12 8v8M8 12h8"/>'),
 user:ic('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.8-5.4 7-5.4s6.2 1.8 7 5.4"/>'),
 data:ic('<ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>'),
 globe:ic('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3.3 3 13.7 0 17M12 3.5c-3 3.3-3 13.7 0 17"/>'),
 moon:ic('<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>'),
 aa:'<svg viewBox="0 0 24 24" fill="currentColor"><text x="2" y="17" font-size="11" font-weight="700" font-family="system-ui">A</text><text x="12" y="17" font-size="8" font-weight="700" font-family="system-ui">A</text></svg>',
 star:ic('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
 vol:ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>'),
 mic:ic('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>'),
 info:ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>'),
 doc:ic('<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 9h6M9 13h6"/>'),
 help:ic('<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.5a2.4 2.4 0 114 1.6c-.8.7-1.7 1.1-1.7 2.4M12 16.6v.1"/>'),
 out:ic('<path d="M14 4H6.5A1.5 1.5 0 005 5.5v13A1.5 1.5 0 006.5 20H14M10 12h10M17 8.5L20.5 12 17 15.5"/>'),
 chev:'<svg viewBox="0 0 24 24" '+S+'><path d="M9 6l6 6-6 6"/></svg>',
 ud:'<svg viewBox="0 0 24 24" '+S+'><path d="M8 10l4-4 4 4M8 14l4 4 4-4"/></svg>',
 x:ic('<path d="M6 6l12 12M18 6L6 18"/>')
};
function body(){
 function boot(){d.body.classList.add("x847on");applyFont();}
 if(d.body)boot();else d.addEventListener("DOMContentLoaded",boot)}

/* ---------- font size (Settings > Font size) ---------- */
var FS=["Small","Standard","Large","Extra large"],FV=[.92,1,1.1,1.2];
function applyFont(){var i=+g("x847.fs",1);if(!(i>=0&&i<FV.length))i=1;d.documentElement.style.setProperty("--x847fs",FV[i])}

/* ---------- brand text ---------- */
function brand(){
 d.querySelectorAll("#x825s .lg span").forEach(function(n){if(n.textContent!=="XMM AI")n.textContent="XMM AI"});
 d.querySelectorAll('#x815in,#ta').forEach(function(n){var a=n.getAttribute("aria-label");if(a&&/xllm/i.test(a))n.setAttribute("aria-label",a.replace(/xllm/ig,"XMM AI"))});
 if(/xllm/i.test(d.title))d.title="XMM AI"}

/* ---------- top bar: [sidebar]   ...   [sound | new chat] ---------- */
function topbar(){
 var n=$("x839n"),gp=d.querySelector("#x825p .gp");
 if(n&&gp&&n.parentNode!==gp){gp.insertBefore(n,gp.children[1]||null)}
 var p=$("x825p");
 if(p){var im=p.querySelector("img");if(im)im.style.display="none"}
 d.querySelectorAll("#x815u,#plus").forEach(function(b){if(!b.dataset.x847){b.dataset.x847="1";b.innerHTML=I.add}})}

/* ---------- welcome (first run) ---------- */
function welcome(){
 if(g("x847.w","")==="1"||$("x847w"))return;
 if($("xl")&&$("xl").offsetParent!==null)return;
 if(!$("x815")&&!$("log"))return;
 var o=el("div","","");o.id="x847w";
 o.innerHTML='<div class="c"><img src="/chat/planet897.png?v=1150" alt="" width="46" height="46"><h1>Welcome to<br>XMM AI</h1>'+
  '<b>Official Free App</b><p>Experience the latest XMM AI models with cross-device history sync.</p>'+
  '<b>XMM AI can make mistakes</b><p>Content is AI-generated. For professional fields like medicine, law, and finance, it does not represent expert advice. Please use discretion.</p></div>'+
  '<button type="button" class="go">Start Chat</button>';
 o.querySelector(".go").onclick=function(){s("x847.w","1");o.classList.add("out");setTimeout(function(){o.remove()},320)};
 d.body.appendChild(o)}

/* ---------- Settings sheet ---------- */
var LANGS=[["system","App language"],["en","English"],["fa","Persian"]],VOICES=[["Mira","Mira"],["Nova","Nova"],["Atlas","Atlas"]];
function cyc(list,key,df){var v=g(key,df),i=0;list.forEach(function(x,j){if(x[0]===v)i=j});var n=list[(i+1)%list.length];s(key,n[0]);return n[1]}
function cur(list,key,df){var v=g(key,df);var m=list.filter(function(x){return x[0]===v})[0]||list[0];return m[1]}
function theme(){var t=(w.XMM_THEME&&XMM_THEME.get&&XMM_THEME.get())||g("xmm.theme","system");return t==="light"||t==="dark"?t:"system"}
var THEMES=["system","light","dark"];
function nextTheme(){var t=theme(),n=THEMES[(THEMES.indexOf(t)+1)%3];try{if(w.XMM_THEME&&XMM_THEME.set)XMM_THEME.set(n);else s("xmm.theme",n)}catch(e){s("xmm.theme",n)}return n}
function cap(x){return x.charAt(0).toUpperCase()+x.slice(1)}
var sheet;
function row(k,icon,label,val,type){return '<button type="button" class="r" data-k="'+k+'">'+icon+'<span class="l">'+label+'</span>'+(val!=null?'<span class="v">'+esc(val)+'</span>':'')+(type==="ud"?I.ud:I.chev)+'</button>'}
function paint(){
 var h='<div class="hd"><span>Settings</span><button type="button" class="x" aria-label="Close">'+I.x+'</button></div><div class="bd">'+
 '<div class="sc">Profile</div><div class="gp">'+row("acct",I.user,"Account settings")+row("data",I.data,"Data controls")+'</div>'+
 '<div class="sc">App</div><div class="gp">'+row("lang",I.globe,"Language",cur(LANGS,"x825.lang","system"))+row("font",I.aa,"Font size",FS[+g("x847.fs",1)]||FS[1])+row("pers",I.star,"Personalization")+'</div>'+
 '<div class="sc">Audio</div><div class="gp">'+row("voice",I.vol,"Voice",cur(VOICES,"x825.voice","Mira"))+row("mlang",I.mic,"Main language",cur(LANGS,"x825.lang","system"),"ud")+'</div>'+
 '<div class="nt">Select the primary language you use for voice input to achieve better recognition results.</div>'+
 '<div class="sc">About</div><div class="gp">'+row("upd",I.info,"Check for updates",(w.XMM_UPD?XMM_UPD.label():VER))+row("tos",I.doc,"Service agreement")+'</div>'+
 '<div class="gp sp">'+row("help",I.help,"Help &amp; Feedback")+'</div>'+
 '<div class="gp sp">'+row("out",I.out,"Log out")+'</div></div>';
 sheet.firstChild.innerHTML=h}
function oldSettings(tab,act){
 /* direct open: no fake clicks, no timing races */
 var go=function(){try{if(w.X825&&X825.openSettings){X825.openSettings(tab==="profile"?"profile":tab);
   if(act)setTimeout(function(){var a=d.querySelector('#x825g [data-p="'+act+'"]');if(a)a.click()},160);return true}}catch(e){}return false};
 if(go())return;
 var u=$("x825u");if(!u)return;w.__x847pass=1;u.click();
 setTimeout(function(){var b=d.querySelector('.x825m [data-m="set"]');if(b)b.click();w.__x847pass=0;
  setTimeout(function(){var t=d.querySelector('#x825g .tb [data-t="'+tab+'"]');if(t)t.click();
   if(act)setTimeout(function(){var a=d.querySelector('#x825g [data-p="'+act+'"]');if(a)a.click()},120)},120)},140)}
function openSheet(){
 if(!sheet){sheet=el("div","","<div class='bx'></div>");sheet.id="x847s";d.body.appendChild(sheet);
  sheet.addEventListener("click",function(e){
   if(e.target===sheet||e.target.closest(".x")){close();return}
   var b=e.target.closest(".r");if(!b)return;var k=b.dataset.k;
   if(k==="lang"||k==="mlang"){cyc(LANGS,"x825.lang","system");paint()}
   else if(k==="voice"){cyc(VOICES,"x825.voice","Mira");paint()}
   else if(k==="theme"){nextTheme();paint()}
   else if(k==="font"){s("x847.fs",String(((+g("x847.fs",1))+1)%FS.length));applyFont();paint()}
   else if(k==="acct"){close();oldSettings("profile")}
   else if(k==="pers"){close();if(w.XMM_PERS)XMM_PERS.open();else oldSettings("profile")}
   else if(k==="data"){close();oldSettings("data")}
   else if(k==="out"){close();oldSettings("profile","out")}
   else if(k==="upd"){var uv=b.querySelector(".v");uv.textContent="Checking…";if(w.XMM_UPD)XMM_UPD.check(true,uv);else hardRefresh()}
   else if(k==="tos"){w.open("/terms/","_blank")}
   else if(k==="help"){w.open("/support/","_blank")}})}
 paint();requestAnimationFrame(function(){sheet.classList.add("on")})}
function close(){if(sheet)sheet.classList.remove("on")}
function hardRefresh(){
 var done=function(){location.reload()};
 try{Promise.all([w.caches?caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}):0,navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.update()}))}):0]).then(function(){setTimeout(done,400)},done)}catch(e){done()}}
/* the old user menu's "Settings" opens the new sheet; our own programmatic open of the old modal passes through */
d.addEventListener("click",function(e){
 if(w.__x847pass)return;
 var b=e.target.closest&&e.target.closest('.x825m [data-m="set"]');if(!b)return;
 e.stopImmediatePropagation();e.preventDefault();var m=b.closest(".x825m");if(m&&m.parentNode)m.parentNode.removeChild(m);openSheet()},true);


/* ---------- v847b: closer to the recording ---------- */
var ATOM='<svg viewBox="0 0 24 24" '+S+'><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)"/></svg>';
var WAVE='<svg viewBox="0 0 24 24" '+S+'><circle cx="9" cy="12" r="1.3" fill="currentColor"/><path d="M12.5 8.5a5 5 0 010 7M15.8 5.8a9 9 0 010 12.4"/></svg>';
var BURGER='<svg viewBox="0 0 24 24" '+S+'><path d="M5 8.5h14M5 15.5h9"/></svg>';
var STACK='<svg viewBox="0 0 24 24" '+S+'><ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg>';
function polish2(){
 d.querySelectorAll('.x825pl [data-p="think"]').forEach(function(b){var v=b.querySelector("svg");if(v&&!v.dataset.x847){var n=el("span","",ATOM);var sv=n.firstChild;sv.dataset.x847="1";b.replaceChild(sv,v)}});
 if(!d.body.classList.contains("x827hm"))d.querySelectorAll("#x815v,#k79v").forEach(function(b){if(b.dataset.x847w!=="1"){b.dataset.x847w="1";b.dataset.wav=WAVE;b.innerHTML=WAVE}});
 d.querySelectorAll("#x825p .x825i,#x815m").forEach(function(b){if(b.dataset.act==="open"||b.id==="x815m"){if(b.dataset.x847b!=="1"){b.dataset.x847b="1";b.innerHTML=BURGER}}});
 /* hero line: first run vs later */
 var used=g("x847.used","")==="1";
 try{var L=JSON.parse(LS.getItem("xmm5.chats")||"[]");if(L.some&&L.some(function(c){return c&&c.m&&c.m.length}))used=true}catch(e){}
 d.querySelectorAll("#x815 h1 span").forEach(function(n){var t=used?"Whenever you’re ready":"Where would you like to begin?";if(n.textContent!==t)n.textContent=t});
 /* placeholder when focused */
 var i=$("x815in");if(i&&!i.dataset.x847p){i.dataset.x847p="1";i.addEventListener("focus",function(){i.placeholder="Type a message"});i.addEventListener("blur",function(){i.placeholder="Type a message or hold to speak"})}
 /* reply action row: add the stack button, send redo to the far right */
 d.querySelectorAll(".x827ac").forEach(function(r){if(r.dataset.x847)return;r.dataset.x847="1";var rd=r.querySelector('[data-a="redo"]');var b=el("button","",STACK);b.dataset.a="stack";b.setAttribute("aria-label","Save");b.type="button";r.insertBefore(b,rd||null)});
 /* sidebar search field (phone) */
 var sb=$("x825s");if(sb&&!$("x847sf")){var hd=sb.querySelector(".hd");if(hd){var f=el("label","",'<svg viewBox="0 0 24 24" '+S+'><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Search chat content…" autocomplete="off" enterkeyhint="search">');f.id="x847sf";hd.insertBefore(f,hd.firstChild);
  f.querySelector("input").addEventListener("input",function(){var q=this.value.trim().toLowerCase();var ls=$("x825l");if(!ls)return;ls.querySelectorAll(".it").forEach(function(it){it.style.display=!q||it.textContent.toLowerCase().indexOf(q)>-1?"":"none"});ls.querySelectorAll(".gh").forEach(function(h){var n=h.nextElementSibling,any=false;while(n&&!n.classList.contains("gh")){if(n.style.display!=="none")any=true;n=n.nextElementSibling}h.style.display=any||!q?"":"none"})})}}
}
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#go,#x815s");if(b)s("x847.used","1")},true);
d.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&(e.target.id==="x815in"||e.target.id==="ta"))s("x847.used","1")},true);

/* ---------- polish loop ---------- */
function tick(){try{brand();topbar();welcome();polish2()}catch(e){}}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;tick()})}).observe(d.documentElement,{childList:true,subtree:true});
d.addEventListener("DOMContentLoaded",tick);w.addEventListener("load",function(){tick();setTimeout(tick,800);setTimeout(tick,2500)});
tick();
body();
})();
