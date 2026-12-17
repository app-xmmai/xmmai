/* v887: startup loading screen + forced update flow, all in one screen.
   Loading:  "A product by XMM AI" -> "xllm" -> icon slides to the middle, text fades -> version + loading text.
   Then:     update found  -> icon goes up and gets smaller -> "New Update Available" + Update Now (no skip)
             just updated  -> "Update Successful!" + Next -> "What's new" + Finish
             nothing       -> fades away and you are in the app.
   Loaded first in <head>. window.XMM_SCREEN = { update(c,apply), checked() } is used by v872.js. */
(function(){"use strict";
var d=document,w=window,H=d.documentElement,LS;try{LS=w.localStorage}catch(e){}
var VERSION="1002",COMMIT="51c695e",TOTAL=6500,MAXWAIT=2500;
w.XMM_VERSION=VERSION;
/* PC: no loading screen and no update screen. Updates are applied silently by itself (not while you are typing). */
var PC=false;try{PC=matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)").matches||/XMMAI-Desktop/.test(navigator.userAgent)}catch(e){}
w.XMM_PC=PC;
if(PC){var pst=d.createElement("style");pst.textContent="#xl:not(.xc),#x886{display:none!important}";(d.head||H).appendChild(pst);var pb=0;
 w.XMM_SCREEN={update:function(c,apply){if(pb)return;pb=1;var go=function(){var t=d.querySelector("textarea");if(d.hidden||!t||!String(t.value).trim()){try{apply()}catch(e){location.reload()}}else setTimeout(go,15000)};go()},checked:function(){},version:VERSION};return}
var PWA=(function(){try{return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: minimal-ui)").matches}catch(e){return false}})();

/* show the latest GitHub commit on the loading screen (falls back to the built-in one offline / rate-limited) */
try{fetch("https://api.github.com/repos/app-xmmai/xmmai/commits/main",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.sha)return;COMMIT=j.sha.slice(0,7);var a=d.querySelectorAll("#x886 .vr");for(var i=0;i<a.length;i++)a[i].textContent="Commit "+COMMIT}).catch(function(){})}catch(e){}
var S={root:null,up:null,done:false,checked:false,upd:null,t0:Date.now(),shownUpdate:false};
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ls(k){try{return LS.getItem(k)}catch(e){return null}}
function lsd(k){try{LS.removeItem(k)}catch(e){}}

var CSS='#x886{position:fixed;inset:0;z-index:2147483600;overflow:hidden;background:#1a1a1a;color:#fff;font-family:"Karla",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--W:min(84vmin,480px);opacity:1;transition:opacity .5s ease;-webkit-user-select:none;user-select:none;touch-action:none}'+
'#x886.out{opacity:0;pointer-events:none}'+
'#x886 .ic{position:absolute;left:50%;top:50%;width:var(--W);height:var(--W);margin:calc(var(--W)/-2) 0 0 calc(var(--W)/-2);border-radius:0;object-fit:contain;opacity:0;'+
 '--x:calc(50vw - var(--W)/2 + 12vmin);--y:calc(50vh - var(--W)/2 + 12vmin);--r:-14deg;--s:1;'+
 'transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(var(--s));transition:transform 1.05s cubic-bezier(.65,0,.2,1),opacity .6s ease;'+
 'filter:none;box-shadow:none;background:transparent;pointer-events:none;-webkit-user-drag:none}'+
'#x886.c .ic{opacity:1}'+
'#x886.p3 .ic{--x:0px;--y:0px;--r:0deg;--s:.58}'+
'#x886.upd .ic{--x:0px;--y:calc(-1*min(24vh,190px));--r:0deg;--s:.34}'+
'#x886 .tx{position:absolute;left:0;right:0;top:50%;height:0;text-align:center}'+
'#x886 .tx>div{position:absolute;left:0;right:0;top:0;transform:translateY(-50%) scale(.96);opacity:0;transition:opacity .6s ease,transform .6s ease}'+
'#x886.p1 .t1,#x886.p2 .t2{opacity:1;transform:translateY(-50%) scale(1)}'+
'#x886 .t1 small{display:block;font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#9b9ca4;margin-bottom:10px}'+
'#x886 .t1 b{font-size:clamp(40px,12vw,56px);font-weight:800;letter-spacing:-.03em}'+
'#x886 .t2 b{font-size:clamp(52px,16vw,76px);font-weight:800;letter-spacing:-.04em}'+
'#x886 .ft{position:absolute;left:0;right:0;bottom:max(30px,calc(env(safe-area-inset-bottom,0px) + 22px));text-align:center;opacity:0;transform:translateY(8px);transition:opacity .5s ease,transform .5s ease}'+
'#x886.p4 .ft{opacity:1;transform:none}'+
'#x886.upd .ft,#x886.fin .ft{opacity:0}'+
'#x886 .ld{font-size:14px;color:#c4c5cb;margin-bottom:12px;min-height:20px}'+
'#x886 .bar{width:140px;height:3px;border-radius:2px;background:rgba(255,255,255,.14);margin:0 auto 14px;overflow:hidden}'+
'#x886 .bar i{display:block;height:100%;width:0;border-radius:2px;background:#a96bff}'+
'#x886.p4 .bar i{width:100%;transition:width '+(TOTAL-4300)+'ms linear}'+
'#x886 .vr{font-size:12px;letter-spacing:.06em;color:#8b8c94}'+
'#x886 .up{position:absolute;left:50%;top:50%;width:min(360px,calc(100% - 48px));transform:translate(-50%,calc(-50% + min(13vh,100px)));text-align:center;opacity:0;pointer-events:none;transition:opacity .45s ease}'+
'#x886 .up.on{opacity:1;pointer-events:auto}'+
'#x886 .up h2{margin:0 0 14px;font-size:clamp(24px,7vw,30px);line-height:1.1;font-weight:700;letter-spacing:-.03em;color:#cfd0d6}'+
'#x886 .up p{margin:0 0 28px;font-size:15px;line-height:1.55;color:#c4c5cb}'+
'#x886 .up ul{margin:0 0 26px;padding:0 0 0 20px;text-align:left;max-height:30vh;overflow:auto;font-size:15px;line-height:1.5;color:#d6d7dc;touch-action:pan-y}'+
'#x886 .up li{margin:0 0 8px}'+
'#x886 .up button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 30px;border-radius:999px;background:#fff;color:#111;font-family:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s,opacity .15s}'+
'#x886 .up button:active{transform:scale(.96)}'+
'#x886 .up button:disabled{opacity:.7;cursor:default}'+
'#x886 .up button:focus-visible{outline:2px solid #a96bff;outline-offset:3px}'+
'html[data-theme=light] #x886{background:#fff;color:#000}'+
'html[data-theme=light] #x886 .t1 small,html[data-theme=light] #x886 .vr{color:#666}'+
'html[data-theme=light] #x886 .ld,html[data-theme=light] #x886 .up p{color:#111}'+
'html[data-theme=light] #x886 .up h2,html[data-theme=light] #x886 .up ul{color:#000}'+
'html[data-theme=light] #x886 .bar{background:rgba(0,0,0,.12)}'+
'html[data-theme=light] #x886 .up button{background:#8a00ff;color:#fff}'+
'#x886.nomo,#x886.nomo *{transition-duration:0s!important}'+
'@media (prefers-reduced-motion:reduce){#x886 *,#x886{transition-duration:.01s!important}}';

function el(c,h){var e=d.createElement("div");if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function build(instant){
 if(S.root)return S.root;
 var st=d.createElement("style");st.id="x886css";st.textContent=CSS;(d.head||H).appendChild(st);
 var r=el("");r.id="x886";r.setAttribute("aria-busy","true");
 r.innerHTML='<img class="ic" src="/chat/planet897.png?v=1021" alt="" draggable="false">'+
  '<div class="tx"><div class="t1"><small>A product by</small><b>XMM AI</b></div><div class="t2"><b>xllm</b></div></div>'+
  '<div class="up" role="dialog" aria-modal="true"></div>'+
  '<div class="ft"><div class="ld" aria-live="polite">Loading\u2026</div><div class="bar"><i></i></div><div class="vr">Commit '+esc(COMMIT)+'</div></div>';
 if(instant)r.classList.add("nomo");
 H.appendChild(r);S.root=r;S.up=r.querySelector(".up");
 if(instant){r.classList.add("c","upd");void r.offsetWidth;setTimeout(function(){r.classList.remove("nomo")},60)}
 return r}


/* ---------- version label = latest commit on GitHub (cached, shared with the update check) ---------- */
function verText(o){var m=String(o&&o.title||"").match(/^v?(\d+[a-z]?)\b/i);return (m?"Version "+m[1]:"Version")+(o&&o.short?" \u00b7 "+o.short:"")}
function setVer(o){var e=S.root&&S.root.querySelector(".vr");if(e&&o)e.textContent=verText(o)}
function verLoad(){
 var c=null;try{c=JSON.parse(ls("xmm.latest")||"null")}catch(e){}
 if(c)setVer(c);
 if(c&&Date.now()-c.at<60000)return;
 var ctl=w.AbortController?new AbortController():null,tm=setTimeout(function(){ctl&&ctl.abort()},6000);
 fetch("https://api.github.com/repos/app-xmmai/xmmai/commits/main",{headers:{Accept:"application/vnd.github+json"},signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(j){
  var m=String(j.commit&&j.commit.message||"").trim(),o={sha:j.sha,short:String(j.sha).slice(0,7),title:m.split("\n")[0],body:m.split("\n").slice(1).join("\n").trim(),url:j.html_url,date:j.commit&&j.commit.committer&&j.commit.committer.date,at:Date.now()};
  try{LS.setItem("xmm.latest",JSON.stringify(o))}catch(e){}setVer(o)}).catch(function(){clearTimeout(tm)})}

/* ---------- the loading timeline ---------- */
var LD=["Loading\u2026","Getting things ready\u2026","Almost there\u2026"];
function start(){
 var r=build(false);verLoad();
 setTimeout(function(){r.classList.add("c")},60);
 setTimeout(function(){r.classList.add("p1")},500);
 setTimeout(function(){r.classList.remove("p1");r.classList.add("p2")},2100);
 setTimeout(function(){r.classList.remove("p2");r.classList.add("p3")},3700);
 setTimeout(function(){r.classList.add("p4");var l=r.querySelector(".ld"),i=0;S.tk=setInterval(function(){i=(i+1)%LD.length;l.textContent=LD[i]},900)},4300);
 setTimeout(finish,TOTAL)}

function finish(){
 /* wait (a little) for the update check so an update never slips by */
 if(!S.checked&&Date.now()-S.t0<TOTAL+MAXWAIT)return setTimeout(finish,100);
 clearInterval(S.tk);
 if(S.upd&&PWA)return toUpdate();
 var j=null;try{j=JSON.parse(ls("xmm.just")||"null")}catch(e){}
 if(j){lsd("xmm.just");if(PWA)return toSuccess(j)}
 leave()}

function leave(){
 var r=S.root;if(!r)return;S.done=true;r.setAttribute("aria-busy","false");r.classList.add("out");
 setTimeout(function(){try{r.remove()}catch(e){}var s=d.getElementById("x886css");if(s)s.remove();S.root=null;S.up=null},600)}

/* ---------- screens that sit under the icon ---------- */
function show(html,onReady){
 var u=S.up;u.classList.remove("on");
 setTimeout(function(){u.innerHTML=html;u.classList.add("on");if(onReady)onReady(u)},u.classList.contains("on")?420:0)}

function toUpdate(){
 if(S.shownUpdate)return;S.shownUpdate=true;
 var r=S.root;r.classList.add("upd");
 setTimeout(function(){
  show('<h2>New Update Available</h2><p>xllm has a new look that fits your phone. Tap Update Now to get it.</p><button type="button" class="go">Update Now</button>',function(u){
   u.querySelector(".go").onclick=function(){this.disabled=true;this.textContent="Updating\u2026";try{S.upd.apply()}catch(e){location.reload()}}})},S.instant?0:750)}

function items(j){
 var t=String(j.body||"").trim(),a;
 if(t){a=t.split(/\n+/)}else{a=String(j.title||"").replace(/^v?\d+[a-z]?:\s*/i,"").split(/;\s+|,\s+(?![^()]*\))|\s\+\s/)}
 a=a.map(function(x){return x.replace(/^[\s\-\*\u2022]+/,"").trim()}).filter(function(x){return x&&!/^(co-authored-by|claude-session)\b|^authored by:|https?:\/\/claude\./i.test(x)}).slice(0,8);
 return a.length?a:["Improvements and fixes"]}

function toSuccess(j){
 var r=S.root;r.classList.add("upd");
 setTimeout(function(){
  show('<h2>Update Successful!</h2><p>xllm is now up to date and ready to go.</p><button type="button" class="nx">Next</button>',function(u){
   u.querySelector(".nx").onclick=function(){
    var li=items(j).map(function(x){var s=x.charAt(0).toUpperCase()+x.slice(1);return"<li>"+esc(s)+"</li>"}).join("");
    show('<h2>What\u2019s new</h2><ul>'+li+'</ul><button type="button" class="fn">Finish \u2013 let\u2019s go!</button>',function(u2){
     u2.querySelector(".fn").onclick=function(){S.up.classList.remove("on");leave()}})}})},750)}

/* ---------- API used by v872.js ---------- */
w.XMM_SCREEN={
 update:function(c,apply){
  if(!PWA)return;
  S.upd={c:c,apply:apply};
  if(S.done||!S.root){S.done=false;S.instant=true;S.shownUpdate=false;var r=build(true);r.classList.remove("out");toUpdate()}},
 checked:function(){S.checked=true},
 version:VERSION};

/* start as soon as <html> exists */
function go(){if(H&&!S.root&&PWA)start()}
if(H)go();else d.addEventListener("DOMContentLoaded",go);
})();
