/* XMM AI v500 auth: the ONE place that handles sign-in state and log out. Loaded first on the chat page.
   The "account file" accounts-xmmmai.txt decides if you are signed in. No file = login screen, app hidden.
   Log out = delete the file and wipe EVERYTHING saved for this site.
   There is no server account: sign-in exists only in this browser. */
(function(){
var W=window,F="accounts-xmmmai.txt";
function has(){try{return !!localStorage.getItem(F)}catch(e){return false}}
function opfs(fn){try{if(navigator.storage&&navigator.storage.getDirectory)return navigator.storage.getDirectory().then(fn)}catch(e){}return Promise.resolve()}
function save(name){
 var txt="user="+String(name||"").slice(0,40)+"\ncreated="+new Date().toISOString()+"\n";
 try{localStorage.setItem(F,txt)}catch(e){}
 opfs(function(d){return d.getFileHandle(F,{create:true}).then(function(h){return h.createWritable()}).then(function(w){return w.write(txt).then(function(){return w.close()})})}).catch(function(){})}
function wipeSync(){
 try{localStorage.clear()}catch(e){}
 try{sessionStorage.clear()}catch(e){}
 try{var h=location.hostname.split("."),ds=[""];for(var i=0;i<h.length-1;i++){var d=h.slice(i).join(".");ds.push(d,"."+d)}
  var ps=["/"],pp="",parts=location.pathname.split("/").filter(Boolean);parts.forEach(function(x){pp+="/"+x;ps.push(pp,pp+"/")});
  document.cookie.split(";").forEach(function(c){var n=c.split("=")[0].trim();if(!n)return;
   ds.forEach(function(d){ps.forEach(function(p){document.cookie=n+"=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path="+p+(d?"; domain="+d:"")+(location.protocol==="https:"?"; Secure":"")})})})}catch(e){}}
function wipeAsync(){
 var drop=function(n){return new Promise(function(r){try{var q=indexedDB.deleteDatabase(n);q.onsuccess=q.onerror=q.onblocked=function(){r()}}catch(e){r()}})};
 var jobs=[
  (async function(){var n=["xmmcode"];try{if(indexedDB.databases)n=n.concat((await indexedDB.databases()).map(function(d){return d.name}))}catch(e){}await Promise.all(Array.from(new Set(n)).filter(Boolean).map(drop))})(),
  (async function(){if(W.caches)await Promise.all((await caches.keys()).map(function(k){return caches.delete(k)}))})(),
  (async function(){if(navigator.serviceWorker)await Promise.all((await navigator.serviceWorker.getRegistrations()).map(function(r){return r.unregister()}))})(),
  (async function(){if(navigator.storage&&navigator.storage.getDirectory){var d=await navigator.storage.getDirectory(),names=[];for await(var k of d.keys())names.push(k);await Promise.all(names.map(function(n){return d.removeEntry(n,{recursive:true})}))}})()];
 return Promise.allSettled(jobs)}
var H=document.documentElement,signed=false;
/* signed out = app invisible and unusable; only the login, install, loading and verify screens show */
function lock(){H.classList.add("xmm-out")}
function cover(){if(document.getElementById("xmmBye"))return;var c=document.createElement("div");c.id="xmmBye";c.style.cssText="position:fixed;left:0;top:0;right:0;bottom:0;background:#000;z-index:2147483647";H.appendChild(c)}
function freeze(){W.__xmmOut=1;lock();cover();
 /* nothing may save the account again while we leave, and running requests are cancelled */
 try{Storage.prototype.setItem=function(){}}catch(e){}
 try{W.stop()}catch(e){}}
function home(){location.replace(location.origin+location.pathname)}
async function logout(){
 if(W.__xmmOut)return;freeze();
 wipeSync();
 await Promise.race([wipeAsync(),new Promise(function(r){setTimeout(r,1500)})]);
 wipeSync();
 home()}
/* single check used on load, back/forward, tab focus, other tabs and before API requests */
function check(){
 if(W.__xmmOut)return false;var now=has();
 if(signed&&!now){freeze();wipeSync();home();return false}
 if(!signed&&now){signed=true;H.classList.remove("xmm-out")}
 return now}
W.XMMAUTH={file:F,has:has,save:save,check:check,logout:logout,wipe:function(){wipeSync();return wipeAsync()}};
/* if anything tries to save after logout, wipe again on the way out */
W.addEventListener("pagehide",function(){if(W.__xmmOut)wipeSync()});
/* logged out (or in) in another tab */
W.addEventListener("storage",function(e){if(e.key!==null&&e.key!==F)return;if(signed)check();else if(has())location.reload()});
/* back / forward can restore an old page from memory: never show it after log out */
W.addEventListener("pageshow",function(e){if(e.persisted&&(W.__xmmOut||has()!==signed)){lock();cover();location.reload();return}check()});
["popstate","hashchange","focus"].forEach(function(t){W.addEventListener(t,function(){check()})});
document.addEventListener("visibilitychange",function(){if(!document.hidden)check()});
setInterval(function(){if(signed)check()},1500);
/* API requests: while signed out nothing may be sent to another server */
function allowed(url,method){
 if(!W.__xmmOut&&check())return true;
 try{if(new URL(String(url),location.href).origin===location.origin)return true}catch(e){return true}
 return /^(GET|HEAD)$/i.test(method||"GET")}
var of=W.fetch;
if(of)W.fetch=function(u,o){if(!allowed((u&&u.url)||u,(o&&o.method)||(u&&u.method)))return Promise.reject(new TypeError("signed out"));return of.apply(this,arguments)};
try{var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){if(!allowed(u,m))throw new Error("signed out");return xo.apply(this,arguments)}}catch(e){}
/* boot: finish a sign-in handed over in the URL right away; otherwise no account file = forget everything */
var hand=/[#&]xmmx=([^&]+)/.exec(location.hash);
if(!has()){
 if(hand){try{var o=JSON.parse(decodeURIComponent(hand[1])),n=JSON.parse(o["xmm.name"]||'""');if(n){localStorage.setItem("xmm.name",o["xmm.name"]);save(n)}}catch(e){}}
 else{var dirty=false;try{dirty=localStorage.length>0}catch(e){}wipeSync();if(dirty)wipeAsync()}}
signed=has();if(!signed)lock();
/* signed-out lock + big logout button */
try{var s=document.createElement("style");s.textContent=
"html.xmm-out body>*:not(#xg):not(#xi):not(#xl):not(#xv):not(script):not(style),html.xmm-out body>*:not(#xg):not(#xi):not(#xl):not(#xv) *{visibility:hidden!important;pointer-events:none!important}"+
"html.xmm-out #v3host,html.xmm-out #v3ov{display:none!important}"+
".cl-grp:has(.xbo),.ip-grp:has(.xbo){background:none!important;overflow:visible!important}"+
"button.xbo{display:flex!important;align-items:center;justify-content:center;gap:10px;width:100%;min-height:58px;padding:0 20px!important;background:#e5322d!important;color:#fff!important;border-radius:18px!important;font-size:18px!important;font-weight:700!important;box-shadow:0 6px 18px rgba(229,50,45,.35)}"+
"button.xbo svg{stroke:#fff!important;color:#fff!important;width:22px;height:22px}button.xbo .ch,button.xbo .rv,button.xbo small{display:none!important}button.xbo .rt,button.xbo .t{flex:0 0 auto!important;color:#fff!important}button.xbo:active{filter:brightness(.9)}";
 (document.head||document.documentElement).appendChild(s)}catch(e){}
})();
