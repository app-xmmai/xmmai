/* v887: startup loading screen + forced update flow, all in one screen.
   Loading:  "A product by XMM AI" -> "xllm" -> icon slides to the middle, text fades -> version + loading text.
   Then:     update found  -> icon goes up and gets smaller -> "New Update Available" + Update Now (no skip)
             just updated  -> "Update Successful!" + Next -> "What's new" + Finish
             nothing       -> fades away and you are in the app.
   Loaded first in <head>. window.XMM_SCREEN = { update(c,apply), checked() } is used by v872.js. */
(function(){"use strict";
var d=document,w=window,H=d.documentElement,LS;try{LS=w.localStorage}catch(e){}
var VERSION="889",TOTAL=4400,MAXWAIT=2500;
w.XMM_MAP_VERSION=VERSION;
var S={root:null,up:null,done:false,checked:false,upd:null,t0:Date.now(),shownUpdate:false};
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ls(k){try{return LS.getItem(k)}catch(e){return null}}
function lsd(k){try{LS.removeItem(k)}catch(e){}}

var CSS='#xmap889{position:fixed;inset:0;z-index:2147483600;overflow:hidden;background:#0d0f15;color:#fff;font-family:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--W:min(62vmin,340px);opacity:1;transition:opacity .5s ease;-webkit-user-select:none;user-select:none;touch-action:none}'+
'#xmap889.out{opacity:0;pointer-events:none}'+
'#xmap889 .ic{position:absolute;left:50%;top:50%;width:var(--W);height:var(--W);margin:calc(var(--W)/-2) 0 0 calc(var(--W)/-2);border-radius:22%;opacity:0;'+
 '--x:calc(50vw - var(--W)/2 + 12vmin);--y:calc(50vh - var(--W)/2 + 12vmin);--r:-14deg;--s:1;'+
 'transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(var(--s));transition:transform 1.05s cubic-bezier(.65,0,.2,1),opacity .6s ease;'+
 'filter:drop-shadow(0 24px 50px rgba(47,123,255,.45));box-shadow:0 0 0 1px rgba(255,255,255,.08);pointer-events:none;-webkit-user-drag:none}'+
'#xmap889.c .ic{opacity:1}'+
'#xmap889.p3 .ic{--x:0px;--y:0px;--r:0deg;--s:.58}'+
'#xmap889.upd .ic{--x:0px;--y:calc(-1*min(24vh,190px));--r:0deg;--s:.34}'+
'#xmap889 .tx{position:absolute;left:0;right:0;top:50%;height:0;text-align:center}'+
'#xmap889 .tx>div{position:absolute;left:0;right:0;top:0;transform:translateY(-50%) scale(.96);opacity:0;transition:opacity .6s ease,transform .6s ease}'+
'#xmap889.p1 .t1,#xmap889.p2 .t2{opacity:1;transform:translateY(-50%) scale(1)}'+
'#xmap889 .t1 small{display:block;font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#9b9ca4;margin-bottom:10px}'+
'#xmap889 .t1 b{font-size:clamp(40px,12vw,56px);font-weight:800;letter-spacing:-.03em}'+
'#xmap889 .t2 b{font-size:clamp(52px,16vw,76px);font-weight:800;letter-spacing:-.04em}'+
'#xmap889 .ft{position:absolute;left:0;right:0;bottom:max(30px,calc(env(safe-area-inset-bottom,0px) + 22px));text-align:center;opacity:0;transform:translateY(8px);transition:opacity .5s ease,transform .5s ease}'+
'#xmap889.p4 .ft{opacity:1;transform:none}'+
'#xmap889.upd .ft,#xmap889.fin .ft{opacity:0}'+
'#xmap889 .ld{font-size:14px;color:#c4c5cb;margin-bottom:12px;min-height:20px}'+
'#xmap889 .bar{width:140px;height:3px;border-radius:2px;background:rgba(255,255,255,.14);margin:0 auto 14px;overflow:hidden}'+
'#xmap889 .bar i{display:block;height:100%;width:0;border-radius:2px;background:#2f7bff}'+
'#xmap889.p4 .bar i{width:100%;transition:width '+(TOTAL-2700)+'ms linear}'+
'#xmap889 .vr{font-size:12px;letter-spacing:.06em;color:#8b8c94}'+
'#xmap889 .up{position:absolute;left:50%;top:50%;width:min(360px,calc(100% - 48px));transform:translate(-50%,calc(-50% + min(13vh,100px)));text-align:center;opacity:0;pointer-events:none;transition:opacity .45s ease}'+
'#xmap889 .up.on{opacity:1;pointer-events:auto}'+
'#xmap889 .up h2{margin:0 0 14px;font-size:clamp(24px,7vw,30px);line-height:1.1;font-weight:700;letter-spacing:-.03em;color:#cfd0d6}'+
'#xmap889 .up p{margin:0 0 28px;font-size:15px;line-height:1.55;color:#c4c5cb}'+
'#xmap889 .up ul{margin:0 0 26px;padding:0 0 0 20px;text-align:left;max-height:30vh;overflow:auto;font-size:15px;line-height:1.5;color:#d6d7dc;touch-action:pan-y}'+
'#xmap889 .up li{margin:0 0 8px}'+
'#xmap889 .up button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 30px;border-radius:999px;background:#fff;color:#111;font-family:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s,opacity .15s}'+
'#xmap889 .up button:active{transform:scale(.96)}'+
'#xmap889 .up button:disabled{opacity:.7;cursor:default}'+
'#xmap889 .up button:focus-visible{outline:2px solid #2f7bff;outline-offset:3px}'+
'#xmap889.nomo,#xmap889.nomo *{transition-duration:0s!important}'+
'@media (prefers-reduced-motion:reduce){#xmap889 *,#xmap889{transition-duration:.01s!important}}';

function el(c,h){var e=d.createElement("div");if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function build(instant){
 if(S.root)return S.root;
 var st=d.createElement("style");st.id="xmap889css";st.textContent=CSS;(d.head||H).appendChild(st);
 var r=el("");r.id="xmap889";r.setAttribute("aria-busy","true");
 r.innerHTML='<img class="ic" src="/map/icon-512.png?v=1021" alt="" draggable="false">'+
  '<div class="tx"><div class="t1"><small>A product by</small><b>XMM AI</b></div><div class="t2"><b>XMM Maps</b></div></div>'+
  '<div class="up" role="dialog" aria-modal="true"></div>'+
  '<div class="ft"><div class="ld" aria-live="polite">Loading\u2026</div><div class="bar"><i></i></div><div class="vr">Version '+esc(VERSION)+'</div></div>';
 if(instant)r.classList.add("nomo");
 H.appendChild(r);S.root=r;S.up=r.querySelector(".up");
 if(instant){r.classList.add("c","upd");void r.offsetWidth;setTimeout(function(){r.classList.remove("nomo")},60)}
 return r}

/* ---------- the loading timeline ---------- */
var LD=["Loading\u2026","Getting things ready\u2026","Almost there\u2026"];
function start(){
 var r=build(false);
 setTimeout(function(){r.classList.add("c")},60);
 setTimeout(function(){r.classList.add("p1")},300);
 setTimeout(function(){r.classList.remove("p1");r.classList.add("p2")},1300);
 setTimeout(function(){r.classList.remove("p2");r.classList.add("p3")},2300);
 setTimeout(function(){r.classList.add("p4");var l=r.querySelector(".ld"),i=0;S.tk=setInterval(function(){i=(i+1)%LD.length;l.textContent=LD[i]},900)},2700);
 setTimeout(finish,TOTAL)}

function finish(){
 /* wait (a little) for the update check so an update never slips by */
 if(!S.checked&&Date.now()-S.t0<TOTAL+MAXWAIT)return setTimeout(finish,100);
 clearInterval(S.tk);
 if(S.upd)return toUpdate();
 var j=null;try{j=JSON.parse(ls("xmm.map.just")||"null")}catch(e){}
 if(j){lsd("xmm.map.just");return toSuccess(j)}
 leave()}

function leave(){
 var r=S.root;if(!r)return;S.done=true;r.setAttribute("aria-busy","false");r.classList.add("out");
 setTimeout(function(){try{r.remove()}catch(e){}var s=d.getElementById("xmap889css");if(s)s.remove();S.root=null;S.up=null},600)}

/* ---------- screens that sit under the icon ---------- */
function show(html,onReady){
 var u=S.up;u.classList.remove("on");
 setTimeout(function(){u.innerHTML=html;u.classList.add("on");if(onReady)onReady(u)},u.classList.contains("on")?420:0)}

function toUpdate(){
 if(S.shownUpdate)return;S.shownUpdate=true;
 var r=S.root;r.classList.add("upd");
 setTimeout(function(){
  show('<h2>New Update Available</h2><p>We\u2019ve made some exciting improvements on XMM Maps! Update now to enjoy the latest features and performance upgrades!</p><button type="button" class="go">Update Now</button>',function(u){
   u.querySelector(".go").onclick=function(){this.disabled=true;this.textContent="Updating\u2026";try{S.upd.apply()}catch(e){location.reload()}}})},S.instant?0:750)}

function items(j){
 var t=String(j.body||"").trim(),a;
 if(t){a=t.split(/\n+/)}else{a=String(j.title||"").replace(/^v?\d+[a-z]?:\s*/i,"").split(/;\s+|,\s+(?![^()]*\))|\s\+\s/)}
 a=a.map(function(x){return x.replace(/^[\s\-\*\u2022]+/,"").trim()}).filter(Boolean).slice(0,8);
 return a.length?a:["Improvements and fixes"]}

function toSuccess(j){
 var r=S.root;r.classList.add("upd");
 setTimeout(function(){
  show('<h2>Update Successful!</h2><p>XMM Maps is now up to date and ready to go.</p><button type="button" class="nx">Next</button>',function(u){
   u.querySelector(".nx").onclick=function(){
    var li=items(j).map(function(x){var s=x.charAt(0).toUpperCase()+x.slice(1);return"<li>"+esc(s)+"</li>"}).join("");
    show('<h2>What\u2019s new</h2><ul>'+li+'</ul><button type="button" class="fn">Finish \u2013 let\u2019s go!</button>',function(u2){
     u2.querySelector(".fn").onclick=function(){S.up.classList.remove("on");leave()}})}})},750)}


function verText(o){var m=String(o&&o.title||"").match(/^v?(\d+[a-z]?)\b/i);return (m?"Version "+m[1]:"Version")+(o&&o.short?" \u00b7 "+o.short:"")}
function setVer(o){var e=S.root&&S.root.querySelector(".vr");if(e&&o)e.textContent=verText(o)}
/* ---------- update check: latest commit of app-xmmai/xmmai vs the one this browser has ---------- */
var API="https://api.github.com/repos/app-xmmai/xmmai/commits/main";
function lss(k,v){try{LS.setItem(k,v)}catch(e){}}
function applyUpdate(c){
 var done=0,fin=function(){if(done)return;done=1;if(c){lss("xmm.map.inst",c.sha);lss("xmm.map.just",JSON.stringify({title:c.title,body:c.body,short:c.short}))}location.reload()};setTimeout(fin,1200);
 try{Promise.all([w.caches?caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}):0,navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister()}))}):0]).then(fin,fin)}catch(e){fin()}}
function checkUpdate(){
 var ctl=w.AbortController?new AbortController():null,tm=setTimeout(function(){ctl&&ctl.abort()},5000);
 fetch(API,{headers:{Accept:"application/vnd.github+json"},signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(j){
  var m=String(j.commit&&j.commit.message||"").trim(),c={sha:j.sha,short:String(j.sha).slice(0,7),title:m.split("\n")[0],body:m.split("\n").slice(1).join("\n").trim()},inst=ls("xmm.map.inst");
  setVer(c);
  if(!inst)lss("xmm.map.inst",c.sha);else if(inst!==c.sha)S.upd={c:c,apply:function(){applyUpdate(c)}};
  S.checked=true}).catch(function(){clearTimeout(tm);S.checked=true})}

/* ---------- API ---------- */
w.XMM_MAPSCREEN={
 update:function(c,apply){
  S.upd={c:c,apply:apply};
  if(S.done||!S.root){S.done=false;S.instant=true;S.shownUpdate=false;var r=build(true);r.classList.remove("out");toUpdate()}},
 checked:function(){S.checked=true},
 version:VERSION};

/* start as soon as <html> exists */
function go(){if(H&&!S.root){checkUpdate();start()}}
if(H)go();else d.addEventListener("DOMContentLoaded",go);
})();
