/* xmmgpt v608: "Install XMM-AI?" dialog with Android / PC / iOS tabs (PWA steps) and a "Continue in browser" button.
   Opens only when the page is opened with ?install=1 (the "Get XMM-AI" buttons). It no longer appears on the login screen.
   Never shown inside the desktop app or an installed app. Unsupported: iOS 14 and lower, Android 4.5 and lower. */
(function(){
"use strict";
var deferred=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e});
function detect(){
  var ua=navigator.userAgent||"",r={os:"pc",ver:0,ok:true},m;
  var ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  if(ios){r.os="ios";
    m=/OS (\d+)[_.](\d+)/.exec(ua);r.ver=m?parseFloat(m[1]+"."+m[2]):0;
    if(!m){m=/Version\/(\d+)\.(\d+)/.exec(ua);r.ver=m?parseFloat(m[1]+"."+m[2]):99}
    r.ok=r.ver>=15}
  else if(/android/i.test(ua)){r.os="android";
    m=/Android\s+(\d+)(?:\.(\d+))?/i.exec(ua);r.ver=m?parseFloat(m[1]+"."+(m[2]||0)):99;r.ok=r.ver>4.5}
  return r}
function installed(){return !!navigator.standalone||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches}
var need=false;
try{var u=new URL(location.href),asked=u.searchParams.get("install")==="1";
  if(asked){u.searchParams.delete("install");history.replaceState(null,"",u.pathname+(u.search||"")+u.hash)}
  need=asked&&!window.xmmDesktop&&!/XMMAI-Desktop/.test(navigator.userAgent||"")&&!installed()}catch(e){}
if(need)window.__xiPop=true;
var STEPS={
  android:[["Open this page in <b>Chrome</b>.","Other browsers may call the same option something different."],["Tap the <b>menu</b> button.","The three dots at the top right."],["Tap <b>Install app</b> or <b>Add to Home screen</b>.","Confirm when Chrome asks."],["Open <b>XMM-AI</b> from your app list.","It now runs full screen, like any other app."]],
  pc:[["Open this page in <b>Chrome, Edge or Brave</b>.","Works on Windows, macOS and Linux."],["Click the <b>install icon</b> in the address bar.","Or open the browser menu and choose <b>Install XMM-AI</b>."],["Click <b>Install</b>.","XMM-AI opens in its own window."]],
  ios:[["Open this page in <b>Safari</b>.","On iPhone and iPad, only Safari can add apps to the Home Screen."],["Tap the <b>Share</b> button.","The square with an arrow pointing up, at the bottom of the screen (top right on iPad)."],["Choose <b>Add to Home Screen</b>.","Scroll down in the share sheet if you don\u2019t see it."],["Tap <b>Add</b>.","XMM-AI now opens full screen from your Home Screen."]]
};
function page(){
  if(!need)return;
  var D=detect(),tab=D.os;
  var st=document.createElement("style");
  st.textContent='#xi{position:fixed;inset:0;z-index:2147483640;display:flex;overflow:auto;-webkit-overflow-scrolling:touch;padding:20px 16px;box-sizing:border-box;background:rgba(0,0,0,.72);color:#fff;font:16px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif}'+
  '#xi .w{width:min(400px,100%);margin:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:26px 20px 20px;border-radius:22px;background:#0e0e0f;border:1px solid #2a2a2c}'+
  '#xi [hidden]{display:none!important}#xi .ic{width:64px;height:64px;margin:0 auto}'+
  '#xi h1{margin:0;text-align:center;font-size:22px;line-height:1.25;font-weight:700}#xi .lead{margin:0;text-align:center;color:#8a8a8e;font-size:14px}'+
  '#xi .tb{display:flex;gap:4px;padding:4px;border-radius:14px;background:#1c1c1d}'+
  '#xi .tb button{flex:1;height:38px;border:0;border-radius:10px;background:transparent;color:#8a8a8e;font:600 14px inherit;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  '#xi .tb button[aria-selected=true]{background:#f2f2f0;color:#111}'+
  '#xi ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;counter-reset:s}'+
  '#xi li{counter-increment:s;position:relative;padding:12px 16px 12px 52px;border-radius:14px;background:#1c1c1d}'+
  '#xi li:before{content:counter(s);position:absolute;left:16px;top:14px;width:24px;height:24px;border-radius:50%;background:#2c2c2e;display:grid;place-items:center;font-size:12px;font-weight:700}'+
  '#xi li b{font-weight:600;font-size:15px}#xi li p{margin:2px 0 0;color:#8a8a8e;font-size:13px}'+
  '#xi .warn{margin:0;padding:10px 14px;border-radius:12px;background:#3a2a10;color:#f5c26b;font-size:13px}'+
  '#xi .btn{display:block;width:100%;flex:none;height:54px;box-sizing:border-box;border:0;border-radius:14px;padding:0 16px;font-size:17px;font-weight:600;font-family:inherit;background:#f2f2f0;color:#111;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  '#xi .btn.s{background:#1c1c1d;color:#fff;font-weight:500;font-size:16px}';
  document.head.appendChild(st);
  var d=document.createElement("div");d.id="xi";
  d.innerHTML='<div class="w" role="dialog" aria-modal="true" aria-label="Install XMM-AI?"><img class="ic" src="/chat/icon-mark.svg?v=1705" alt="">'+
    '<h1>Install XMM-AI?</h1><p class="lead">Choose your device to see how. It takes about 20 seconds and needs no store.</p>'+
    '<div class="tb" role="tablist"><button type="button" role="tab" data-t="android">Android</button><button type="button" role="tab" data-t="pc">PC</button><button type="button" role="tab" data-t="ios">iOS</button></div>'+
    '<div class="pn"></div><button class="btn get" type="button" hidden>Install now</button><button class="btn s web" type="button">Continue in browser</button></div>';
  document.body.appendChild(d);
  var pn=d.querySelector(".pn"),get=d.querySelector(".get"),done=false;
  function render(t){
    tab=t;
    [].forEach.call(d.querySelectorAll(".tb button"),function(b){b.setAttribute("aria-selected",b.getAttribute("data-t")===t?"true":"false")});
    if(done){pn.innerHTML='<h1>XMM-AI is installed</h1><p class="lead">Open it from your home screen or app list.</p>';get.hidden=true;return}
    var warn=(t===D.os&&!D.ok)?'<p class="warn">XMM-AI needs '+(t==="ios"?"iOS 15":"Android 5.0")+' or later to be installed. This device runs '+(t==="ios"?"iOS ":"Android ")+D.ver+'. You can still continue in the browser.</p>':"";
    pn.innerHTML=warn+'<ol>'+STEPS[t].map(function(s){return'<li><b>'+s[0]+'</b><p>'+s[1]+'</p></li>'}).join("")+'</ol>';
    get.hidden=!(deferred&&t!=="ios"&&t===D.os&&D.ok)}
  [].forEach.call(d.querySelectorAll(".tb button"),function(b){b.onclick=function(){render(b.getAttribute("data-t"))}});
  d.querySelector(".web").onclick=function(){d.remove()};
  window.addEventListener("beforeinstallprompt",function(){render(tab)});
  window.addEventListener("appinstalled",function(){done=true;render(tab)});
  get.onclick=function(){if(!deferred)return;try{deferred.prompt();deferred=null;get.hidden=true}catch(e){}};
  render(tab);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",page);else page();
})();
