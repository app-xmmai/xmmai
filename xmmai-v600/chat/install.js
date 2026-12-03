/* Install page for app.xmm-ai.com/?install=1 — full-screen instructions. Never shown inside the desktop app or an installed app.
   Phones: add-to-home-screen steps. Computers: PWA install steps (no native files). Unsupported: iOS 14 and lower, Android 4.5 and lower. */
(function(){
"use strict";
var AUTH=/(^|\.)xmm-ai\.com$/.test(location.hostname)?"https://auth.xmm-ai.com/":"/login/";
function named(){try{return String(JSON.parse(localStorage.getItem("xmm.name")||'""')||"").trim()!==""}catch(e){return false}}
var deferred=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e});
function detect(){
  var ua=navigator.userAgent||"",r={os:"other",ver:0,ok:true,name:"your device"},m;
  var ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  if(ios){r.os="ios";r.name=/ipad/i.test(ua)||navigator.platform==="MacIntel"?"iPad":"iPhone";
    m=/OS (\d+)[_.](\d+)/.exec(ua);r.ver=m?parseFloat(m[1]+"."+m[2]):0;
    if(!m){m=/Version\/(\d+)\.(\d+)/.exec(ua);r.ver=m?parseFloat(m[1]+"."+m[2]):99}
    r.ok=r.ver>=15}
  else if(/android/i.test(ua)){r.os="android";r.name="Android phone";
    m=/Android\s+(\d+)(?:\.(\d+))?/i.exec(ua);r.ver=m?parseFloat(m[1]+"."+(m[2]||0)):99;r.ok=r.ver>4.5}
  else if(/windows/i.test(ua))r.os="win";
  else if(/mac/i.test(ua))r.os="mac";
  else if(/linux|x11|cros/i.test(ua))r.os="linux";
  return r}
function installed(){return !!navigator.standalone||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches}
/* decided right away (before gate.js runs): the install popup shows over the login page, or on ?install=1 */
var need=false;
try{var u=new URL(location.href),asked=u.searchParams.get("install")==="1";
  if(asked){u.searchParams.delete("install");history.replaceState(null,"",u.pathname+(u.search||"")+u.hash)}
  need=!window.xmmDesktop&&!/XMMAI-Desktop/.test(navigator.userAgent||"")&&!installed()&&(asked||!named()||u.searchParams.get("login")==="1")}catch(e){}
if(need)window.__xiPop=true;
function page(){
  if(!need)return;
  var D=detect();
  var steps=D.os==="ios"?[["Open this page in <b>Safari</b>.","On iPhone and iPad, only Safari can add apps to the Home Screen."],["Tap the <b>Share</b> button.","The square with an arrow pointing up, at the bottom of the screen (top right on iPad)."],["Choose <b>Add to Home Screen</b>.","Scroll down in the share sheet if you don\u2019t see it."],["Tap <b>Add</b>.","XMM-AI now opens full screen from your Home Screen."]]
   :D.os==="android"?[["Open this page in <b>Chrome</b>.","Other browsers may call the same option something different."],["Tap the <b>menu</b> button.","The three dots at the top right."],["Tap <b>Install app</b> or <b>Add to Home screen</b>.","Confirm when Chrome asks."],["Open <b>XMM-AI</b> from your app list.","It now runs full screen, like any other app."]]:null;
  var st=document.createElement("style");
  st.textContent='#xi{position:fixed;inset:0;z-index:2147483640;display:flex;overflow:auto;-webkit-overflow-scrolling:touch;padding:20px 16px;box-sizing:border-box;background:rgba(0,0,0,.72);color:#fff;font:16px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif}'+
  '#xi .w{width:min(400px,100%);margin:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:26px 20px 20px;border-radius:22px;background:#0e0e0f;border:1px solid #2a2a2c}'+
  '#xi .v{display:flex;flex-direction:column;gap:12px}#xi [hidden]{display:none!important}'+
  '#xi .ic{width:76px;height:76px;margin:0 auto}'+
  '#xi h1{margin:0;text-align:center;font-size:22px;line-height:1.25;font-weight:700}#xi .lead{margin:0 0 6px;text-align:center;color:#8a8a8e;font-size:14px}'+
  '#xi ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;counter-reset:s}'+
  '#xi li{counter-increment:s;position:relative;padding:12px 16px 12px 52px;border-radius:14px;background:#1c1c1d}'+
  '#xi li:before{content:counter(s);position:absolute;left:16px;top:14px;width:24px;height:24px;border-radius:50%;background:#2c2c2e;display:grid;place-items:center;font-size:12px;font-weight:700}'+
  '#xi li b{font-weight:600;font-size:15px}#xi li p{margin:2px 0 0;color:#8a8a8e;font-size:13px}'+
  '#xi .btn{display:block;width:100%;flex:none;height:54px;box-sizing:border-box;border:0;border-radius:14px;padding:0 16px;font-size:17px;font-weight:600;font-family:inherit;background:#f2f2f0;color:#111;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  '#xi .btn.s{background:#1c1c1d;color:#fff;font-weight:500;font-size:16px}';
  document.head.appendChild(st);
  var d=document.createElement("div");d.id="xi";
  var body="";
  var getBtn='<button class="btn get" type="button" hidden>Install now</button>';
  if(!D.ok){
    var need=D.os==="ios"?"iOS 15 or later":"Android 5.0 or later";
    body='<h1>This device is too old</h1><p class="lead">XMM-AI needs <b>'+need+'</b> to be installed. Your '+D.name+' runs '+(D.os==="ios"?"iOS ":"Android ")+D.ver+'.</p><button class="btn s web" type="button">Continue in browser</button>'}
  else if(steps){
    body='<h1>Add XMM-AI to your '+(D.os==="ios"?"Home Screen":"phone")+'</h1><p class="lead">It takes about 20 seconds and needs no store.</p><ol>'+steps.map(function(s){return'<li><b>'+s[0]+'</b><p>'+s[1]+'</p></li>'}).join("")+'</ol>'+
      getBtn+'<button class="btn s web" type="button">Continue in browser</button>'}
  else{
    body='<h1>Install XMM-AI on your computer</h1><p class="lead">XMM-AI is a web app (PWA). Install it from your browser in a few seconds.</p><ol><li><b>Open this page in Chrome, Edge or Brave.</b><p>Works on Windows, macOS and Linux.</p></li><li><b>Click the install icon in the address bar.</b><p>Or open the browser menu and choose <b>Install XMM-AI</b>.</p></li></ol>'+
      getBtn+
      '<button class="btn s web" type="button">Continue in browser</button>'}
  var ic='<img class="ic" src="/chat/icon.svg?v=551" alt="">';
  var ask='<div class="v ask">'+ic+'<h1>Install XMM AI app</h1><p class="lead">Get the full-screen app on your '+(D.os==="ios"||D.os==="android"?D.name:"computer")+'.</p>'+(D.os==="linux"?'<a class="btn dl" href="/downloads/xmmai_6.0.0_all.deb" download>Download for Linux</a>':D.os==="win"?'<a class="btn dl" href="/downloads/XMM-AI-Setup.exe" download>Download for Windows</a>':D.os==="android"?'<a class="btn dl" href="/downloads/xmmai.apk" download hidden>Download for Android</a>':'')+'<button class="btn s how" type="button">'+(D.os==="ios"?"Install":"Install in browser")+'</button><button class="btn s web" type="button">Continue in browser</button></div>';
  d.innerHTML='<div class="w" role="dialog" aria-modal="true" aria-label="Install XMM AI app">'+(D.ok?ask+'<div class="v steps" hidden>'+body+'</div>':'<div class="v">'+body+'</div>')+'</div>';
  document.body.appendChild(d);
  var dla=d.querySelector('a.dl[hidden]');if(dla)fetch(dla.href,{method:'HEAD'}).then(function(r){if(r.ok)dla.hidden=false}).catch(function(){});
  function close(){d.remove()}
  [].forEach.call(d.querySelectorAll(".web"),function(b){b.onclick=close});
  var how=d.querySelector(".how");
  if(how)how.onclick=function(){d.querySelector(".ask").hidden=true;d.querySelector(".steps").hidden=false;d.scrollTop=0};
  var get=d.querySelector(".get");
  function offer(){if(get&&deferred)get.hidden=false}
  offer();window.addEventListener("beforeinstallprompt",offer);
  window.addEventListener("appinstalled",function(){if(get)get.hidden=true;var v=d.querySelector(".steps");if(v){v.hidden=false;var q=d.querySelector(".ask");if(q)q.hidden=true}var h=v&&v.querySelector("h1"),l=v&&v.querySelector(".lead");if(h)h.textContent="XMM-AI is installed";if(l)l.textContent="Open it from your home screen or app list."});
  if(get)get.onclick=function(){if(!deferred)return;try{deferred.prompt();deferred=null;get.hidden=true}catch(e){}};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",page);else page();
})();
