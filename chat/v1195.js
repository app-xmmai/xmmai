/* v1195: settings that really do something (sleep lock, leave warning, sound, notifications, links, spell check, cache) */
(function(){"use strict";var w=window,d=document;
var DEF={send:"enter",queue:"queue",sleep:false,warn:false,upd:true,snd:false,ntf:false,newtab:true,spell:true};
function dk(){var o={};try{o=JSON.parse(localStorage.getItem("xmm.dk"))||{}}catch(e){}return Object.assign({},DEF,o)}
function set(k,v){var o=dk();o[k]=v;try{localStorage.setItem("xmm.dk",JSON.stringify(o))}catch(e){}apply()}
function toast(m){var e=d.getElementById("toast");if(!e)return;e.textContent=m;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){e.hidden=true},3500)}
/* Prevent sleep: keep the screen awake while the app is open */
var wl=null;
function sleepApply(){
 if(dk().sleep){if(!wl&&!d.hidden&&navigator.wakeLock){navigator.wakeLock.request("screen").then(function(l){wl=l;l.addEventListener("release",function(){wl=null})}).catch(function(){})}}
 else if(wl){wl.release().catch(function(){});wl=null}}
d.addEventListener("visibilitychange",sleepApply);
/* Warn before leaving while a reply is running or a message is half written */
w.addEventListener("beforeunload",function(e){if(!dk().warn)return;var ta=d.getElementById("ta"),busy=d.querySelector('#go [data-a="stop"]');if((ta&&ta.value.trim())||busy){e.preventDefault();e.returnValue=""}});
/* Spell check in the message box */
var sq=0;function spellApply(){sq=0;var ta=d.getElementById("ta");if(ta){var v=!!dk().spell;if(ta.spellcheck!==v)ta.spellcheck=v}}
function spellSoon(){if(!sq)sq=requestAnimationFrame(spellApply)}
new MutationObserver(spellSoon).observe(d.body,{childList:true,subtree:true});
/* Links in answers: new tab or same tab */
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||!a.closest("#view"))return;if(!/^https?:/i.test(a.href)||a.origin===location.origin)return;
 if(dk().newtab){a.target="_blank";a.rel="noopener"}else a.target="_self"},true);
/* Sound and desktop notification when a reply finishes */
function chime(){try{var C=w.AudioContext||w.webkitAudioContext,c=new C(),t=c.currentTime;
 [[660,0],[880,.12]].forEach(function(p){var o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=p[0];g.gain.setValueAtTime(0,t+p[1]);g.gain.linearRampToValueAtTime(.15,t+p[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+p[1]+.35);o.connect(g);g.connect(c.destination);o.start(t+p[1]);o.stop(t+p[1]+.4)});
 setTimeout(function(){c.close()},900)}catch(e){}}
w.addEventListener("xmm:reply",function(e){var o=dk(),x=e.detail||{};if(!x.ok)return;
 if(o.snd)chime();
 if(o.ntf&&d.hidden&&"Notification" in w&&Notification.permission==="granted"){try{var n=new Notification("XMM AI",{body:String(x.text||"").replace(/\s+/g," ").slice(0,120)||"Your reply is ready",icon:"/chat/icon-192.png"});n.onclick=function(){w.focus();n.close()}}catch(er){}}});
/* A switch was flipped in Settings: apply it now. done(ok,message) */
function onToggle(k,on,done){apply();done=done||function(){};
 if(k==="snd"&&on){chime();return done(true)}
 if(k==="sleep"&&on&&!navigator.wakeLock){set(k,false);return done(false,"Your browser cannot keep the screen awake")}
 if(k==="ntf"&&on){
  if(!("Notification" in w)){set(k,false);return done(false,"Notifications are not supported in this browser")}
  if(Notification.permission==="granted")return done(true);
  if(Notification.permission==="denied"){set(k,false);return done(false,"Notifications are blocked in the browser settings")}
  Notification.requestPermission().then(function(p){if(p!=="granted"){set(k,false);done(false,"Notifications were not allowed")}else done(true)});return}
 done(true)}
function clearCache(){var p=[];
 if(w.caches)p.push(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}));
 if(navigator.serviceWorker)p.push(navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister()}))}));
 return Promise.all(p).catch(function(){}).then(function(){location.reload()})}
function apply(){sleepApply();spellApply()}
w.XMM_SETT={dk:dk,set:set,onToggle:onToggle,clearCache:clearCache,toast:toast,chime:chime};
apply();
})();
