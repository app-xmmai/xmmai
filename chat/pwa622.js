/* XMM AI v624: old installed app icon -> blocking update notice. New installs start at /?ico=4 (manifest start_url). */
(function(){
"use strict";
try{
 var ua=navigator.userAgent||"",mm=function(q){try{return matchMedia(q).matches}catch(e){return false}};
 var standalone=navigator.standalone===true||mm("(display-mode: standalone)")||mm("(display-mode: fullscreen)")||mm("(display-mode: minimal-ui)");
 var has=new URLSearchParams(location.search).get("ico")==="4",K="xmm.ico4",ok=false;
 try{ok=localStorage.getItem(K)==="1"}catch(e){}
 if(!standalone){
  /* in a browser tab: put the marker in the address so Add to Home Screen (iOS) saves it */
  if(!has){var u=new URL(location.href);u.searchParams.set("ico","4");history.replaceState(null,"",u.pathname+u.search+u.hash)}
  return}
 if(has){try{localStorage.setItem(K,"1")}catch(e){}return}
 if(ok)return;
 function show(){
  if(document.getElementById("oldapp"))return;
  var d=document.createElement("div");d.id="oldapp";
  d.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#201f1e;color:#f0eee6;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px/1.5 system-ui,sans-serif";
  d.style.overflowY="auto";
  var ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
  var open="Go to <b>app.xmm-ai.com</b> in "+(ios?"Safari":and?"Chrome":"your browser");
  var steps=ios?[open,"Tap <b>Share</b>","Tap <b>Add to Home Screen</b>, then <b>Add</b>"]
   :and?[open,"Tap <b>Share</b> or the <b>\u22EE</b> menu","Tap <b>Add to Home screen</b> (or <b>Install app</b>)"]
   :[open,"Click <b>Share</b>, the install icon or the browser menu","Choose <b>Install XMM AI</b> (Safari on Mac: <b>Add to Dock</b>)"];
  var dev=ios?(/iPhone|iPod/.test(ua)?"iPhone":"iPad"):and?"Android device":/Mac/.test(ua)?"Mac":/Windows/.test(ua)?"Windows PC":/Linux/.test(ua)?"Linux PC":"device";
  d.innerHTML='<div style="max-width:360px;margin:auto"><img src="/chat/pwa-192.png?v=625" width="96" height="96" alt="" style="border-radius:22px;margin-bottom:18px"><h2 style="margin:0 0 10px;font-size:22px">Update required</h2><p style="margin:0 0 16px;color:#c9c6bd">XMM AI has a new version. Delete this app, then reinstall it on your '+dev+':</p><ol style="text-align:left;margin:0;padding:14px 16px 14px 38px;border:1px dashed #d97757;border-radius:12px;line-height:2">'+steps.map(function(x){return"<li>"+x+"</li>"}).join("")+'</ol></div>';
  ["click","pointerdown","keydown","touchstart"].forEach(function(t){d.addEventListener(t,function(e){e.stopPropagation()},true)});
  (document.body||document.documentElement).appendChild(d);
  document.documentElement.style.overflow="hidden"}
 if(document.body)show();else document.addEventListener("DOMContentLoaded",show);
 setInterval(show,1000)
}catch(e){}
})();
