/* XMM AI v622: old installed app icon -> blocking update notice. New installs start at /?ico=2 (manifest start_url). */
(function(){
"use strict";
try{
 var ua=navigator.userAgent||"",mm=function(q){try{return matchMedia(q).matches}catch(e){return false}};
 var standalone=navigator.standalone===true||mm("(display-mode: standalone)")||mm("(display-mode: fullscreen)")||mm("(display-mode: minimal-ui)");
 var has=new URLSearchParams(location.search).get("ico")==="2",K="xmm.ico2",ok=false;
 try{ok=localStorage.getItem(K)==="1"}catch(e){}
 if(!standalone){
  /* in a browser tab: put the marker in the address so Add to Home Screen (iOS) saves it */
  if(!has){var u=new URL(location.href);u.searchParams.set("ico","2");history.replaceState(null,"",u.pathname+u.search+u.hash)}
  return}
 if(has){try{localStorage.setItem(K,"1")}catch(e){}return}
 if(ok)return;
 function show(){
  if(document.getElementById("oldapp"))return;
  var d=document.createElement("div");d.id="oldapp";
  d.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#201f1e;color:#f0eee6;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px/1.5 system-ui,sans-serif";
  d.innerHTML='<div style="max-width:360px"><img src="/chat/pwa-192.png?v=622" width="96" height="96" alt="" style="border-radius:22px;margin-bottom:18px"><h2 style="margin:0 0 10px;font-size:22px">Update needed</h2><p style="margin:0;color:#c9c6bd">Please delete this app and reinstall it from the official app page to continue.</p></div>';
  ["click","pointerdown","keydown","touchstart"].forEach(function(t){d.addEventListener(t,function(e){e.stopPropagation()},true)});
  (document.body||document.documentElement).appendChild(d);
  document.documentElement.style.overflow="hidden"}
 if(document.body)show();else document.addEventListener("DOMContentLoaded",show);
 setInterval(show,1000)
}catch(e){}
})();
