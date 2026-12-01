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
/* decided right away (before gate.js runs): install comes first whenever login would show, or on ?install=1 */
var need=false;
try{var u=new URL(location.href),asked=u.searchParams.get("install")==="1";
  if(asked){u.searchParams.delete("install");history.replaceState(null,"",u.pathname+(u.search||"")+u.hash)}
  need=!window.xmmDesktop&&!/XMMAI-Desktop/.test(navigator.userAgent||"")&&!installed()&&(asked||!named()||u.searchParams.get("login")==="1")}catch(e){}
if(need)window.__xiWait=[];
function page(){
  if(!need)return;
  var D=detect();
  var steps=D.os==="ios"?[["Open this page in <b>Safari</b>.","On iPhone and iPad, only Safari can add apps to the Home Screen."],["Tap the <b>Share</b> button.","The square with an arrow pointing up, at the bottom of the screen (top right on iPad)."],["Choose <b>Add to Home Screen</b>.","Scroll down in the share sheet if you don\u2019t see it."],["Tap <b>Add</b>.","XMM-AI now opens full screen from your Home Screen."]]
   :D.os==="android"?[["Open this page in <b>Chrome</b>.","Other browsers may call the same option something different."],["Tap the <b>menu</b> button.","The three dots at the top right."],["Tap <b>Install app</b> or <b>Add to Home screen</b>.","Confirm when Chrome asks."],["Open <b>XMM-AI</b> from your app list.","It now runs full screen, like any other app."]]:null;
  var st=document.createElement("style");
  st.textContent='#xi{position:fixed;inset:0;z-index:2147483640;display:flex;gap:14px;padding:14px;box-sizing:border-box;background:#0e0e0f;color:#fff;font:16px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif}'+
  '#xi .art{flex:1 1 48%;border-radius:18px;background:#151515;display:flex;align-items:center;justify-content:center}'+
  '#xi .art img{width:min(72%,420px);height:auto}'+
  '#xi .fm{flex:1 1 52%;min-width:0;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;padding:20px;box-sizing:border-box}'+
  '#xi .w{width:min(400px,100%);margin:auto;display:flex;flex-direction:column;gap:12px}'+
  '#xi .wm{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:14px;font-size:30px;font-weight:700;letter-spacing:.06em}'+
  '#xi .wm img{width:38px;height:38px}'+
  '#xi h1{margin:0;text-align:center;font-size:21px;line-height:1.25;font-weight:600}#xi .lead{margin:0 0 6px;text-align:center;color:#8a8a8e;font-size:14px}'+
  '#xi ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;counter-reset:s}'+
  '#xi li{counter-increment:s;position:relative;padding:12px 16px 12px 52px;border-radius:14px;background:#1c1c1d}'+
  '#xi li:before{content:counter(s);position:absolute;left:16px;top:14px;width:24px;height:24px;border-radius:50%;background:#2c2c2e;display:grid;place-items:center;font-size:12px;font-weight:700}'+
  '#xi li b{font-weight:600;font-size:15px}#xi li p{margin:2px 0 0;color:#8a8a8e;font-size:13px}'+
  '#xi .btn{display:block;width:100%;min-height:54px;box-sizing:border-box;border:0;border-radius:14px;padding:0 16px;font:600 17px/1.2 inherit;font-family:inherit;background:#f2f2f0;color:#111;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  '#xi .btn.s{background:#1c1c1d;color:#fff;font-weight:500;font-size:16px}'+
  '#xi .btn[hidden]{display:none}'+
  '#xi .foot{margin-top:8px;color:#8a8a8e;font-size:13px;text-align:center}'+
  '@media(max-width:800px){#xi{padding:0}#xi .art{display:none}#xi .fm{padding:calc(20px + env(safe-area-inset-top,0px)) 24px calc(20px + env(safe-area-inset-bottom,0px))}}';
  document.head.appendChild(st);
  var d=document.createElement("div");d.id="xi";
  var top='<div class="wm"><img src="/chat/icon.svg?v=473" alt="">XMM AI</div>',body="";
  var getBtn='<button class="btn get" type="button" hidden>Install app</button>';
  if(!D.ok){
    var need=D.os==="ios"?"iOS 15 or later":"Android 5.0 or later";
    body='<h1>This device is too old</h1><p class="lead">XMM-AI needs <b>'+need+'</b> to be installed. Your '+D.name+' runs '+(D.os==="ios"?"iOS ":"Android ")+D.ver+'.</p><button class="btn s web" type="button">Continue in browser</button>'}
  else if(steps){
    body='<h1>Add XMM-AI to your '+(D.os==="ios"?"Home Screen":"phone")+'</h1><p class="lead">It takes about 20 seconds and needs no store.</p><ol>'+steps.map(function(s){return'<li><b>'+s[0]+'</b><p>'+s[1]+'</p></li>'}).join("")+'</ol>'+
      getBtn+'<button class="btn s web" type="button">Continue in browser</button><div class="foot">Free \u00b7 No ads \u00b7 Under 2 MB</div>'}
  else{
    body='<h1>Install XMM-AI on your computer</h1><p class="lead">XMM-AI is a web app (PWA). Install it from your browser in a few seconds.</p><ol><li><b>Open this page in Chrome, Edge or Brave.</b><p>Works on Windows, macOS and Linux.</p></li><li><b>Click the install icon in the address bar.</b><p>Or open the browser menu and choose <b>Install XMM-AI</b>.</p></li></ol>'+
      getBtn+
      '<button class="btn s web" type="button">Continue in browser</button><div class="foot">Free \u00b7 No ads</div>'}
  d.innerHTML='<div class="art"><img src="/chat/icon.svg?v=473" alt=""></div><div class="fm"><div class="w">'+top+body+'</div></div>';
  document.body.appendChild(d);
  function close(){d.remove();var q=window.__xiWait||[];window.__xiWait=null;q.forEach(function(fn){fn()})}
  [].forEach.call(d.querySelectorAll(".web"),function(b){b.onclick=close});
  var get=d.querySelector(".get");
  function offer(){if(get&&deferred)get.hidden=false}
  offer();window.addEventListener("beforeinstallprompt",offer);
  window.addEventListener("appinstalled",function(){if(get)get.hidden=true;var h=d.querySelector("h1"),l=d.querySelector(".lead");if(h)h.textContent="XMM-AI is installed";if(l)l.textContent="Open it from your home screen or app list."});
  if(get)get.onclick=function(){if(!deferred)return;try{deferred.prompt();deferred=null;get.hidden=true}catch(e){}};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",page);else page();
})();
