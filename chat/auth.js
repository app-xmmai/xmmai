/* XMM AI v479 auth: the "account file" accounts-xmmmai.txt decides if you are signed in.
   No file = login screen. Log out = delete the file and wipe EVERYTHING saved for this site. */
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
async function logout(){
 if(W.__xmmOut)return;W.__xmmOut=1;
 /* nothing may save the account again while we leave */
 try{Storage.prototype.setItem=function(){}}catch(e){}
 wipeSync();
 await Promise.race([wipeAsync(),new Promise(function(r){setTimeout(r,1500)})]);
 wipeSync();
 location.replace(location.origin+location.pathname)}
W.XMMAUTH={file:F,has:has,save:save,logout:logout,wipe:function(){wipeSync();return wipeAsync()}};
/* if anything tries to save after logout, wipe again on the way out */
W.addEventListener("pagehide",function(){if(W.__xmmOut)wipeSync()});
/* logged out in another tab: leave too, so this tab can't bring the account back */
W.addEventListener("storage",function(e){if((e.key===null||e.key===F)&&!has()&&!W.__xmmOut){W.__xmmOut=1;try{Storage.prototype.setItem=function(){}}catch(x){}location.replace(location.origin+location.pathname)}});
/* boot: no account file = not signed in = forget everything */
var hand=/[#&]xmmx=/.test(location.hash);
if(!has()){
 if(hand){setTimeout(function(){try{var n=JSON.parse(localStorage.getItem("xmm.name")||'""');if(n)save(n)}catch(e){}},0)}
 else{var dirty=false;try{dirty=localStorage.length>0}catch(e){}wipeSync();if(dirty)wipeAsync()}}
/* big logout button */
try{var s=document.createElement("style");s.textContent=
".cl-grp:has(.xbo),.ip-grp:has(.xbo){background:none!important;overflow:visible!important}"+
"button.xbo{display:flex!important;align-items:center;justify-content:center;gap:10px;width:100%;min-height:58px;padding:0 20px!important;background:#e5322d!important;color:#fff!important;border-radius:18px!important;font-size:18px!important;font-weight:700!important;box-shadow:0 6px 18px rgba(229,50,45,.35)}"+
"button.xbo svg{stroke:#fff!important;color:#fff!important;width:22px;height:22px}button.xbo .ch,button.xbo .rv,button.xbo small{display:none!important}button.xbo .rt,button.xbo .t{flex:0 0 auto!important;color:#fff!important}button.xbo:active{filter:brightness(.9)}";
 (document.head||document.documentElement).appendChild(s)}catch(e){}
})();
