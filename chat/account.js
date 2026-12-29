/* XMM AI accounts (Supabase): username + password, chat sync, log out, delete account.
   Chats older than 7 days are deleted by the server (and here). There is no off switch. */
(function(){
"use strict";
var URL_="https://kapvamkfrpzxnchoecju.supabase.co",KEY="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo";
var SK="xmm.session",OK="xmm.owner",PK="xmm.pushed",DK="xmm.deleted",MONTH=7*864e5;
var d=document;
function get(k,df){try{var v=localStorage.getItem(k);return v==null?df:JSON.parse(v)}catch(e){return df}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function drop(k){try{localStorage.removeItem(k)}catch(e){}}
var S=get(SK,null),leaving=false,timer=0,running=null;
function cookie(on){try{document.cookie="xmm_in="+(on?"1":"")+"; path=/; max-age="+(on?31536000:0)+"; SameSite=Lax"+(/(^|\.)xmm-ai\.com$/.test(location.hostname)?"; Domain=xmm-ai.com":"")+(location.protocol==="https:"?"; Secure":"")}catch(e){}}
cookie(!!S);
var APP="https://app.xmm-ai.com",WWW="https://www.xmm-ai.com",ONAPP=location.origin===APP;
var HAND=ONAPP&&location.pathname.match(/^\/login\/id\/([a-f0-9]{32})$/);
try{if(ONAPP&&/[?&]local=1/.test(location.search))sessionStorage.setItem("xmm.local","1")}catch(e){}
function local(){try{return sessionStorage.getItem("xmm.local")==="1"}catch(e){return false}}
/* the app has no login page of its own: it uses www.xmm-ai.com/login */
if(!S&&ONAPP&&!HAND&&!local()&&!/XMMDesktop|; wv\)/.test(navigator.userAgent)&&!/access_token=|error_description=/.test(location.hash))location.replace(WWW+"/login");
else if(!S&&!ONAPP&&location.pathname==="/")location.replace("/"+location.hash);
if(S)document.documentElement.classList.add("xok"); /* the app stays hidden (see index.html) until a login session exists */

/* ---------- server ---------- */
async function authCall(body,token){
 var r;try{r=await fetch(URL_+"/functions/v1/xmm-auth",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+(token||KEY)},body:JSON.stringify(body)})}
 catch(e){throw new Error("No connection. Try again.")}
 var j=await r.json().catch(function(){return{}});
 if(!r.ok)throw new Error(j.error||"Something went wrong.");return j}
function expired(){if(leaving)return;leaving=true;drop(SK);cookie(false);out()}
var refreshing=null;
/* after logging out: the app also logs out www, so it does not sign you straight back in */
function out(){if(!ONAPP)return location.reload();try{sessionStorage.removeItem("xmm.local")}catch(e){}location.replace(WWW+"/login?out=1")}
/* www in a browser (not the installed or desktop app) hands the login over to app.xmm-ai.com */
function handsOver(){return location.origin===WWW&&!/XMMDesktop|; wv\)/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia("(display-mode: standalone)").matches}
function back(){try{return sessionStorage.getItem("xmm.back")||""}catch(e){return""}}
function toApp(){
 var b=back(),plat=b==="platforms"||b==="api",to=plat?"https://platforms.xmm-ai.com":APP;
 try{sessionStorage.removeItem("xmm.back")}catch(e){}
 if(b&&!plat){cookie(true);location.replace("https://"+b+".xmm-ai.com/");return}
 wait("Signing you in…");
 token().then(function(t){return authCall({action:"handoff_code"},t)}).then(function(r){
  document.cookie="xmm_hand="+r.id+"; path=/; max-age=30; SameSite=Lax; Secure; Domain=xmm-ai.com";
  location.replace(to+"/login/id/"+r.id)})
 .catch(function(x){if(/log in again/i.test(x.message))return expired();if(plat){wait("Sign-in to the API platform is not ready yet. Try again later.");return}location.replace(APP+"/login?local=1")})}
function fromWww(id){
 var mine=d.cookie.split("; ").indexOf("xmm_hand="+id)>=0; /* only the browser that signed in may use the id */
 try{history.replaceState(null,"","/login")}catch(e){}
 function fail(m){try{sessionStorage.setItem("xmm.local","1")}catch(e){}screen("login",m)}
 if(!mine){fail("This sign-in link expired. Please log in again.");return}
 wait("Signing you in…");
 authCall({action:"handoff_login",id:id}).then(signedIn).catch(function(x){fail(x.message)})}
function token(){
 if(!S)return Promise.reject(new Error("signed out"));
 if(S.expires_at*1000-Date.now()>60000)return Promise.resolve(S.access_token);
 if(!refreshing)refreshing=(async function(){
  var cur=get(SK,null);if(cur&&cur.expires_at*1000-Date.now()>60000){S=cur;return S.access_token} /* another tab did it */
  var r=await fetch(URL_+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY},body:JSON.stringify({refresh_token:(cur||S).refresh_token})});
  if(r.status>=400&&r.status<500&&r.status!==429){expired();throw new Error("signed out")}
  if(!r.ok)throw new Error("offline");
  var j=await r.json();S=Object.assign({},S,{access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at});put(SK,S);return S.access_token})().finally(function(){refreshing=null});
 return refreshing}
async function rest(path,o){
 o=o||{};var t=await token();
 var r=await fetch(URL_+"/rest/v1/"+path,{method:o.method||"GET",keepalive:!!o.keepalive,headers:Object.assign({apikey:KEY,Authorization:"Bearer "+t,"Content-Type":"application/json"},o.headers||{}),body:o.body});
 if(!r.ok){var b=await r.json().catch(function(){return null});var e=new Error("sync "+r.status+((b&&b.message)?": "+b.message:""));e.status=r.status;e.detail=(b&&b.code)||"";try{console.warn("[sync]",r.status,b)}catch(x){}throw e}
 return o.method&&o.method!=="GET"?null:r.json()}

/* ---------- chat sync ---------- */
var born=function(c){var t=parseInt(String(c.id).slice(0,-4),36);return t>16e11&&t<=Date.now()?t:(c.t||Date.now())};
var old=function(c){return Date.now()-born(c)>=MONTH};
function payload(c){
 /* attached binary files stay on this device */
 c=Object.assign({},c,{m:(c.m||[]).map(function(m){var r=Object.assign({},m);delete r.files;delete r.gk;delete r.dbg;
   if(r.img&&(/^blob:/i.test(r.img)||r.img.length>600000))delete r.img;
   if(r.vid&&(/^blob:/i.test(r.vid)||r.vid.length>600000))delete r.vid;
   if(r.vidD&&(/^blob:/i.test(r.vidD)||r.vidD.length>600000))delete r.vidD;
   if(r.imgs)r.imgs=r.imgs.filter(function(u){return typeof u==="string"&&u.length<600000&&!/^blob:/i.test(u)});
   return r})});
 delete c.autoT;delete c.auto;
 var blen=function(x){try{return new TextEncoder().encode(x).length}catch(e){return x.length*2}};
 var s=JSON.stringify(c);if(blen(s)<1400000)return c;
 var l=Object.assign({},c,{m:(c.m||[]).map(function(m){var r=Object.assign({},m);delete r.imgs;delete r.img;delete r.vid;return r})});
 while(blen(JSON.stringify(l))>=1400000&&l.m.length>2)l.m=l.m.slice(2);return l}
/* ---------- media upload (videos) to Supabase Storage so they sync to the backend ---------- */
async function mediaUpload(blob,name){
 if(!S)return null;
 var t=await token();
 var safe=String(name||"video.mp4").replace(/[^\w.-]/g,"_").slice(-80);
 var key=S.user.id+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+"-"+safe;
 var r=await fetch(URL_+"/storage/v1/object/xmm-media/"+key,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+t,"Content-Type":blob.type||"application/octet-stream","cache-control":"3600","x-upsert":"true"},body:blob});
 if(!r.ok){var tx=await r.text().catch(function(){return""});var e=new Error("media "+r.status+" "+tx.slice(0,120));try{console.warn("[media]",e.message)}catch(x){}throw e}
 return URL_+"/storage/v1/object/public/xmm-media/"+key}
window.XMM_MEDIA_UPLOAD=mediaUpload;
async function push(){
 var A=window.XMM_SYNC;if(!A||!S)return;
 var dead=get(DK,[]);
 for(var i=0;i<dead.length;i++){await rest("xmm_chats?id=eq."+encodeURIComponent(dead[i]),{method:"DELETE"});put(DK,get(DK,[]).filter(function(x){return x!==dead[i]}));var p0=get(PK,{});delete p0[dead[i]];put(PK,p0)}
 var list=A.get().slice(),failed=0,lastE=null;
 for(var k=0;k<list.length;k++){var c=list[k],done=get(PK,{});
  if(!c.m||!c.m.length||old(c)||done[c.id]===c.t||get(DK,[]).indexOf(c.id)>=0)continue;
  var at=c.t;
  try{await rest("xmm_chats?on_conflict=user_id,id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
   body:JSON.stringify({user_id:S.user.id,id:c.id,data:payload(c),created_at:new Date(born(c)).toISOString()})});
   done=get(PK,{});done[c.id]=at;put(PK,done)}catch(e){
   var recovered=false;
   if(e&&e.status===400){
    var post=function(data){return rest("xmm_chats?on_conflict=user_id,id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:S.user.id,id:c.id,data:data,created_at:new Date(born(c)).toISOString()})})};
    try{var light=payload(c);light.m=(light.m||[]).map(function(m){var r=Object.assign({},m);delete r.img;delete r.imgs;delete r.vid;return r});
     await post(light);recovered=true}catch(e2){e=e2}
    if(!recovered&&/chat limit/i.test(String(e&&e.message||""))){try{
     var rows=await rest("xmm_chats?select=id&order=created_at.asc&limit=1");
     if(rows&&rows[0]){await rest("xmm_chats?id=eq."+encodeURIComponent(rows[0].id),{method:"DELETE"});await post(payload(c));recovered=true}
    }catch(e3){e=e3}}
    if(recovered){done=get(PK,{});done[c.id]=at;put(PK,done)}}
   if(!recovered){failed++;lastE=e}}}
 if(failed){var fe=new Error("some chats not saved");fe.status=lastE&&lastE.status;throw fe}}
async function pull(){
 var A=window.XMM_SYNC;if(!A||!S)return;
 var rows=await rest("xmm_chats?select=id,t:data->t&order=updated_at.desc&limit=200");
 var local={};A.get().forEach(function(c){local[c.id]=c});
 var done=get(PK,{}),dead=get(DK,[]),there={},want=[];
 rows.forEach(function(r){there[r.id]=1;if(dead.indexOf(r.id)<0&&(!local[r.id]||Number(r.t)>(local[r.id].t||0)))want.push(r.id)});
 var got=[];
 for(var i=0;i<want.length;i+=10){var part=await rest("xmm_chats?select=data&id=in.("+want.slice(i,i+10).map(function(x){return'"'+String(x).replace(/[^a-z0-9]/gi,"")+'"'}).join(",")+")");part.forEach(function(r){got.push(r.data)})}
 got.forEach(function(c){done[c.id]=c.t});
 /* synced before but gone from the server = deleted on another device or expired */
 var gone={};Object.keys(done).forEach(function(id){if(!there[id]&&!got.some(function(c){return c.id===id})){gone[id]=1;delete done[id]}});
 put(PK,done);
 A.merge(got,function(c){return !gone[c.id]&&!old(c)})}
function sync(full){
 if(!S||leaving)return Promise.resolve();
 if(running)return running.then(function(){return sync(full)});
 running=(async function(){var firstErr=null;if(full){var X=window.XMM_SYNC;try{X&&X.loading&&X.loading(true);await pull()}catch(e){firstErr=e}finally{X&&X.loading&&X.loading(false)}}try{await push()}catch(e){throw e}if(firstErr)throw firstErr})().then(function(){flag(null)},function(e){flag(e);throw e}).finally(function(){running=null});
 return running}
/* visible sync status: a small pill appears when chats could not be saved/loaded, tap to retry */
function flag(e){
 var el=d.getElementById("xsync");
 if(!e){if(el)el.remove();return}
 if(!S||!d.body)return;
 if(!el){el=d.createElement("button");el.id="xsync";el.type="button";
  el.style.cssText="position:fixed;right:12px;bottom:12px;z-index:2147481000;padding:8px 14px;border-radius:99px;border:1px solid #ffffff33;background:#1f1f1e;color:#ffb4a8;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px #0008";
  el.onclick=function(){el.textContent="Syncing…";sync(true).catch(quiet)};d.body.appendChild(el)}
 el.textContent="Chats not synced ("+(e.status?("error "+e.status+String(e.message||"").replace(/^sync \d+:?\s*/,"").slice(0,64)):"offline?")+") - tap to retry"}
var quiet=function(){};
function dirty(){clearTimeout(timer);timer=setTimeout(function(){sync(false).catch(quiet)},1500)}
function removed(id){var x=get(DK,[]);if(x.indexOf(id)<0)x.push(id);put(DK,x);dirty()}

/* ---------- log out / delete ---------- */
async function wipeLocal(){
 if(window.XMM_SYNC)await window.XMM_SYNC.wipe();
 [PK,DK,OK].forEach(drop)}
async function logout(){
 if(leaving)return;
 try{await Promise.race([sync(false),new Promise(function(_,no){setTimeout(function(){no(new Error("slow"))},8000)})])}
 catch(e){if(!confirm("Some recent chats are not saved to your account yet. Log out anyway?"))return}
 leaving=true;
 try{var t=await token();await fetch(URL_+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+t}})}catch(e){}
 await wipeLocal();drop(SK);cookie(false);out()}
function deleteAccount(){
 var o=modal('<h2>Delete account</h2><p>This permanently deletes your account and all your chats. It cannot be undone.</p><form>'+(S&&S.user&&S.user.hasPw===false?"":'<input type="password" name="pw" placeholder="Your password" autocomplete="current-password" required>')+'<div class="er" role="alert"></div><button class="dg">Delete my account</button><button type="button" class="ln">Cancel</button></form>');
 o.querySelector(".ln").onclick=function(){o.remove()};
 o.querySelector("form").onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector(".dg");b.disabled=true;
  token().then(function(t){return authCall({action:"delete",password:f.pw?f.pw.value:""},t)}).then(async function(){leaving=true;await wipeLocal();drop(SK);cookie(false);out()})
  .catch(function(err){b.disabled=false;f.querySelector(".er").textContent=err.message})}}

/* ---------- screens ---------- */
function modal(html){
 if(!d.getElementById("xaCss")){var s=d.createElement("style");s.id="xaCss";s.textContent=
 ".xa{position:fixed;inset:0;z-index:2147482000;background:#0b0b0d;color:#f5f5f7;display:flex;overflow:auto;padding:24px 16px;box-sizing:border-box;font:15px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif}"+
 ".xa .bx{margin:auto;width:100%;max-width:340px;text-align:center}.xa h2{margin:0 0 8px;font-size:24px}.xa p{margin:0 0 16px;opacity:.65}"+
 ".xa input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:13px 16px;font:inherit;font-size:16px;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:14px;outline:0}"+
 ".xa input:focus{border-color:rgba(255,255,255,.55)}.xa button{display:block;width:100%;margin:6px 0 0;padding:13px;border:0;border-radius:999px;font:inherit;font-weight:600;background:#fff;color:#000;cursor:pointer}"+
 ".xa button:disabled{opacity:.5}.xa button.dg{background:#e5322d;color:#fff}.xa button.ln{background:none;color:#fff;opacity:.7;font-weight:500;padding:8px}.xa .er{min-height:22px;color:#ff7b74;font-size:14px}"+
 ".xa .hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}.xa small{display:block;margin-top:14px;opacity:.55}.xa a{color:inherit}";
 d.head.appendChild(s)}
 var o=d.createElement("div");o.className="xa";o.innerHTML='<div class="bx">'+html+'</div>';
 /* keep app keyboard shortcuts away from these screens */
 o.addEventListener("keydown",function(e){e.stopPropagation()});
 d.body.appendChild(o);return o}
var GG='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.3 5.7c4.3-4 6.9-9.9 7-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.9l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.6 2.3-8.6 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
var gateEl=null,username="",pend=null,GH='<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
function css(){
 if(d.getElementById("xlSp"))return;var s=d.createElement("style");s.id="xlSp";
 s.textContent=".xl-b{display:flex;align-items:center;justify-content:center;gap:8px}.xl-b .sp{display:none;width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:xlsp .7s linear infinite}.xl-b.ld .sp{display:inline-block}.xl-b:disabled{opacity:.65;cursor:default}.xl-hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}.xl-box .xl-sw+.xl-or{margin:14px 0}.xl-box .gh{margin-bottom:10px}.xl-wait{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;min-height:100vh;min-height:100dvh;text-align:center;color:#a1a1aa;animation:xlwin .4s ease both}.xl-wait b{font-size:20px;font-weight:600;letter-spacing:-.01em;color:#f4f4f5;margin-top:14px}.xl-wait small{font-size:14px;color:#71717a}.xl-wr{position:relative;width:96px;height:96px;display:grid;place-items:center}.xl-wr img{width:52px;height:52px;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.5)}.xl-wr svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.xl-wr circle{fill:none;stroke-width:3}.xl-wr .t{stroke:#27272a}.xl-wr .a{stroke:#8ab4f8;stroke-linecap:round;stroke-dasharray:289;stroke-dashoffset:210;transform-origin:50% 50%;animation:xlsp 1.1s linear infinite}@keyframes xlwin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.xl-wait{animation:none}.xl-wr .a{animation-duration:2.4s}}.xl-wait .sp{display:inline-block;width:22px;height:22px;border:3px solid #f4f4f5;border-right-color:transparent;border-radius:50%;animation:xlsp .7s linear infinite}@keyframes xlsp{to{transform:rotate(360deg)}}";
 d.head.appendChild(s)}
function shell(inner){
 css();if(gateEl)gateEl.remove();var o=d.createElement("div");o.id="xl";o.innerHTML=inner;
 o.addEventListener("keydown",function(e){e.stopPropagation()});
 /* top layer: a modal <dialog> renders above everything on the page, whatever its z-index, and makes the rest inert */
 if(!d.getElementById("xlTopCss")){var tc=d.createElement("style");tc.id="xlTopCss";tc.textContent="dialog#xlTop{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;color:inherit;overflow:auto}dialog#xlTop::backdrop{background:#0b0b0b}";d.head.appendChild(tc)}
 var dlg=null;try{dlg=d.createElement("dialog");if(typeof dlg.showModal!=="function")dlg=null}catch(e){dlg=null}
 if(dlg){dlg.id="xlTop";dlg.appendChild(o);dlg.addEventListener("cancel",function(e){e.preventDefault()});d.body.appendChild(dlg);try{dlg.showModal()}catch(e){dlg.setAttribute("open","")}gateEl=dlg}
 else{d.body.appendChild(o);gateEl=o}
 requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add("in")})});return o}
function wait(msg){shell('<div class="xl-wait"><div class="xl-wr"><img src="/chat/icon-512.png?v=1151" alt="" width="52" height="52"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="t" cx="50" cy="50" r="46"/><circle class="a" cx="50" cy="50" r="46"/></svg></div><b>'+msg+'</b><small>This only takes a moment</small></div>')}
function xcCss(){
 if(d.getElementById("xcCss"))return;var s=d.createElement("style");s.id="xcCss";
 var X="#xl.xc ";
 s.textContent="#xl.xc{position:fixed;inset:0;z-index:2147482000;display:flex;overflow:auto;background:#000!important;color:#ececec;font:16px/1.4 Ubuntu,-apple-system,'Segoe UI',system-ui,Roboto,sans-serif;opacity:0;transition:opacity .25s}#xl.xc.in{opacity:1}#xl.xc *{box-sizing:border-box}"+
 X+".xk-brand{position:absolute;left:32px;top:20px;font-size:23px;font-weight:600;color:#ececec}"+
 X+".xk-form{width:min(424px,100%);margin:auto;padding:76px 20px 28px;text-align:center}"+
 X+"h1{all:unset;display:block;font-size:30px;font-weight:300;margin:0 0 22px;color:#ececec}"+
 X+".xk-gg,"+X+".xk-hb,"+X+".xk-go,"+X+".xk-f{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;border-radius:999px;margin:0 0 12px;font:inherit;cursor:pointer}"+
 X+".xk-gg,"+X+".xk-hb{height:52px;background:#000;color:#ececec;border:1px solid #2a2a2a}"+X+".xk-gg:hover,"+X+".xk-hb:hover{background:#141414}"+
 X+".xk-or{display:flex;align-items:center;gap:24px;margin:24px 0;font-size:12px;color:#aaa}"+X+".xk-or:before,"+X+".xk-or:after{content:'';flex:1;height:1px;background:#262626}"+
 X+".xk-f{height:56px;padding:0 20px;border:1px solid #333;cursor:text;overflow:hidden}"+X+".xk-f:focus-within{border-color:#777}"+
 X+".xk-f input{all:unset;flex:1;min-width:0;height:100%;text-align:left;font-size:16px;color:#ececec}"+X+".xk-f input::placeholder{color:#999}"+
 X+".xk-f button{all:unset;cursor:pointer;color:#999;font-size:14px}"+
 X+".xk-go{height:52px;border:0;background:#ededed;color:#0d0d0d;margin-top:8px}"+X+".xk-go:hover{background:#fff}"+
 X+"button:disabled{cursor:default;opacity:.65}"+X+"button:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}"+
 X+".sp{display:none;width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:xksp .7s linear infinite}"+X+".xk-ld .sp{display:inline-block}@keyframes xksp{to{transform:rotate(360deg)}}"+
 X+".xk-sw{margin:8px 0 0;font-size:14px;color:#aaa}"+X+".xk-sw button{border:0;background:none;color:#ececec;font:inherit;text-decoration:underline;cursor:pointer}"+
 X+".xk-er{min-height:20px;margin:10px 0;color:#ff8a82;font-size:13.5px}"+
 X+".xk-hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}"+
 X+".xk-ft{margin-top:30px;font-size:12px;color:#aaa}"+X+".xk-ft img{display:block;margin:0 auto 16px;border-radius:5px}"+
 X+".xk-pop{position:fixed;inset:0;z-index:5;display:flex;padding:20px;overflow:auto;background:rgba(0,0,0,.75)}"+
 X+".xk-card{margin:auto;width:min(380px,100%);padding:24px;border:1px solid #333;border-radius:20px;background:#111;text-align:left;font-size:14px;line-height:1.55}"+
 X+".xk-card h2{margin:0 0 10px;font-size:19px;font-weight:600}"+X+".xk-card p{margin:0 0 18px;color:#bbb}"+X+".xk-card a{color:#ececec;text-decoration:underline}"+
 X+".xk-card button{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;height:48px;margin:10px 0 0;padding:0 16px;border:1px solid #333;border-radius:999px;font:500 15px/1 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:normal;text-transform:none;text-indent:0;white-space:nowrap;text-align:center;color:#ececec;cursor:pointer}"+
 X+".xk-card button.ok{border-color:#ededed;background:#ededed;color:#0d0d0d}"+X+".xk-card button:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}"+
 "@media(max-width:600px){"+X+".xk-brand{left:18px;top:16px;font-size:19px}}";
 d.head.appendChild(s)}
/* artwork: a dotted ring of light, drawn on a canvas (own design) */
function xkArt(cv){
 var ctx=cv.getContext("2d"),raf=0,t0=performance.now();
 function size(){var r=cv.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2);cv.width=Math.max(1,r.width*k);cv.height=Math.max(1,r.height*k);ctx.setTransform(k,0,0,k,0,0);return r}
 var R=size();addEventListener("resize",function(){R=size()});
 function frame(now){
  if(!cv.isConnected){return}
  var w=R.width,h=R.height,cx=w/2,cy=h/2-10,gap=11,rad=Math.min(w,h)*.36,hole=rad*.42,t=(now-t0)/1000,sp=t*0.55;
  ctx.clearRect(0,0,w,h);ctx.fillStyle="#ededed";
  for(var y=gap/2;y<h;y+=gap){for(var x=gap/2+((Math.round(y/gap)%2)?gap/2:0);x<w;x+=gap){
   var dx=x-cx,dy=y-cy,dd=Math.sqrt(dx*dx+dy*dy),a=Math.atan2(dy,dx),v=0;
   if(dd<rad&&dd>hole){var mid=(rad+hole)/2,band=1-Math.abs(dd-mid)/((rad-hole)/2);v=Math.pow(band,.55)*(.28+.72*(.5+.5*Math.cos(a-sp)))}
   else if(dd>=rad){v=Math.max(0,.16-(dd-rad)/(Math.min(w,h)*.9))*(.6+.4*Math.sin(a*3+t))}
   if(v<.04)continue;var r=gap*.5*Math.min(1,v);ctx.globalAlpha=Math.min(1,.35+v);ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill()}}
  ctx.globalAlpha=1;raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)}
function screen(kind,note){
 xcCss();var claim=kind==="claim",su=kind==="signup";
 var sub=claim?"Signed in. Pick a username and password to finish.":su?"Create your account":"Log in to continue";
 var inner='<div class="xk-brand">XMM AI</div><div class="xk-form"><h1>'+(claim?"Choose a username":su?"Create your account":"Log in or sign up")+'</h1>'+
  (claim?'':'<button type="button" class="xk-gg gg"><i class="sp"></i>'+GG+'<span>Continue with Google</span></button><button type="button" class="xk-hb hb"><i class="sp"></i>'+GH+'<span>Continue with GitHub</span></button><div class="xk-or">OR</div>')+
  '<form novalidate><div class="xk-f"><input name="user" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Username"></div>'+
  '<div class="xk-f"><input type="password" name="pw" autocomplete="'+(claim||su?"new-password":"current-password")+'" placeholder="'+(claim||su?"Password (8+ characters)":"Password")+'"><button type="button" class="eye">Show</button></div>'+
  '<input class="xk-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<button type="submit" class="xk-go"><i class="sp"></i><span>'+(su?"Create account":"Continue")+'</span></button></form>'+
  (claim?'<p class="xk-sw"><button type="button" class="bk">Cancel</button></p>':
   '<p class="xk-sw">'+(su?'Already have an account? <button type="button" class="xk-to">Log in</button>':'New here? <button type="button" class="xk-to">Create account</button>')+'</p>')+
  '<div class="xk-er" aria-live="polite"></div>'+
  '<div class="xk-ft"><img src="/chat/icon-192.png?v=1151" alt="" width="24" height="24"></div></div>';
 var o=shell(inner);o.classList.add("xc");
 var form=o.querySelector("form"),er=o.querySelector(".xk-er"),btn=o.querySelector(".xk-go"),gh=o.querySelector(".hb"),gg=o.querySelector(".gg"),sw=o.querySelector(".xk-to"),bk=o.querySelector(".bk"),eye=o.querySelector(".eye");
 var xcv=o.querySelector("canvas");if(xcv)xkArt(xcv);
 if(note)er.textContent=note;
 form.user.value=username||"";
 function ready(){btn.classList.toggle("rdy",!!(form.user.value.trim()&&form.pw.value))}
 form.user.addEventListener("input",ready);form.pw.addEventListener("input",ready);ready();
 eye.onclick=function(){var s=form.pw.type==="password";form.pw.type=s?"text":"password";eye.textContent=s?"Hide":"Show"};
 setTimeout(function(){(form.user.value?form.pw:form.user).focus()},80);
 function busy(on,b){[btn,gh,gg].forEach(function(x){if(x){x.disabled=on;x.classList.remove("xk-ld")}});if(on&&b)b.classList.add("xk-ld")}
 /* terms pop-up: nothing is sent until "I agree" */
 function askTerms(yes){
  if(o.querySelector(".xk-pop"))return;
  var back=d.activeElement,m=d.createElement("div");m.className="xk-pop";
  m.innerHTML='<div class="xk-card" role="dialog" aria-modal="true" aria-labelledby="xkTt"><h2 id="xkTt">Agree to continue</h2><p>By choosing \u201cI agree\u201d you accept the <a href="/terms" target="_blank" rel="noopener">Terms of use</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy policy</a>. Chats older than 7 days are deleted. The AI gets its models from the Gemini API.</p><button type="button" class="ok">I agree</button><button type="button" class="no">Decline</button></div>';
  var kids=[].slice.call(o.children);o.appendChild(m);kids.forEach(function(k){k.inert=true});
  function close(){m.remove();kids.forEach(function(k){k.inert=false});if(back&&back.focus)back.focus()}
  m.querySelector(".ok").onclick=function(){close();yes()};
  m.querySelector(".no").onclick=close;
  m.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();close()}});
  m.querySelector(".ok").focus()}
 function oa(b,prov){if(!b)return;b.onclick=function(){askTerms(function(){start(b,prov)})}}
 function start(b,prov){
  if(DESK){deskBrowser(prov);er.textContent="Finish signing in in your browser, then press “Log in on desktop”.";return}
  var u=URL_+"/auth/v1/authorize?provider="+prov+"&redirect_to="+encodeURIComponent(location.origin+"/login");
  /* open the popup first, in the same tap, so the browser allows it */
  var w=oauthPopup(u);busy(true,b);oGot=false;
  if(!w){location.href=u;return}
  pw=w;try{localStorage.setItem(PM,String(Date.now()))}catch(e){}
  oauthListen();er.textContent="Finish signing in in the popup window.";
  /* popup closed or abandoned: let the buttons work again */
  var back=function(){setTimeout(function(){if(oGot)return;window.removeEventListener("focus",back);try{localStorage.removeItem(PM)}catch(e){}er.textContent="";busy(false)},1200)};
  window.addEventListener("focus",back)}
 oa(gh,"github");oa(gg,"google");
 if(!su&&!claim){var lc=d.createElement("button");lc.type="button";lc.className="xk-go rdy";lc.textContent="Log in with login code";lc.onclick=deskScreen;o.querySelector("form").after(lc)}
 if(sw)sw.onclick=function(){username=form.user.value.trim().toLowerCase();screen(su?"login":"signup")};
 if(bk)bk.onclick=function(){pend=null;screen("login")};
 function go(action){er.textContent="";
  var pw=form.pw.value,web=form.website.value;
  if(!/^[a-z0-9_]{3,20}$/.test(username)){er.textContent="Username: 3-20 letters, numbers or _.";return}
  if(!pw){er.textContent="Please enter your password.";return}
  if(action!=="login"&&pw.length<8){er.textContent="Password must be at least 8 characters.";return}
  if(claim)send(action,pw,web);else askTerms(function(){send(action,pw,web)})}
 function send(action,pw,web){
  busy(true,btn);var run;
  if(claim)run=authCall({action:"claim",username:username,password:pw,website:web},pend.t).then(function(){put("xmm.newacct",1);return authCall({action:"login",username:username,password:pw})});
  else run=authCall({action:action,username:username,password:pw,website:web,code:form.code?form.code.value:""}).then(function(r){if(action==="register")put("xmm.newacct",1);return r});
  run.then(signedIn).catch(function(err){er.textContent=err.message;if(/2-step/.test(err.message)&&!form.code)btn.insertAdjacentHTML("beforebegin",'<div class="xk-f"><input name="code" maxlength="9" placeholder="Login code" autocomplete="off"></div>');busy(false,btn)})}
 form.onsubmit=function(e){e.preventDefault();if(btn.disabled)return;
  username=form.user.value.trim().toLowerCase();
  go(claim?"claim":su?"register":"login")}}
function esc2(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* "Continue with GitHub" comes back to /login with the session in the URL hash */
/* v837: Google / GitHub open in a popup window. The popup comes back to /chat/ with the session in its hash,
   hands it to this window over a same-origin channel and closes itself. No popup allowed -> normal redirect. */
var oGot=false,oc=null,pw=null,PM="xmm.oauthpop";
function oauthPopup(u){
 var W=480,H=660,sc=window.screen||{},x=Math.max(0,Math.round(((sc.width||W)-W)/2)),y=Math.max(0,Math.round(((sc.height||H)-H)/2)),w=null;
 try{w=window.open(u,"xmm-oauth","popup=yes,width="+W+",height="+H+",left="+x+",top="+y)}catch(e){}
 if(!w)return null;try{w.focus()}catch(e){}return w}
function popMark(){try{var t=+localStorage.getItem(PM);return t&&Date.now()-t<3e5}catch(e){return false}}
function oauthListen(){
 if(oc||!window.BroadcastChannel)return;
 oc=new BroadcastChannel("xmm-oauth");
 oc.onmessage=function(e){var m=e.data;if(!m||!m.xo||S||oGot)return;
  oGot=true;try{oc.postMessage({xoAck:1})}catch(x){}try{if(pw&&!pw.closed)pw.close()}catch(x){}
  if(m.t)finishOauth(m);else screen("login",m.error||"Sign-in failed. Please try again.")}}
function oauthHandoff(ret){
 var c=new BroadcastChannel("xmm-oauth"),ok=false;
 wait("Signing you in…");
 c.onmessage=function(e){if(e.data&&e.data.xoAck){ok=true;try{localStorage.removeItem(PM)}catch(x){}try{window.close()}catch(x){}wait("Signed in. You can close this window.")}};
 c.postMessage({xo:1,t:ret.t,r:ret.r,e:ret.e,error:ret.error});
 /* nobody answered (popup became its own window, e.g. an installed app): finish here instead */
 setTimeout(function(){if(ok)return;c.close();window.name="";try{localStorage.removeItem(PM)}catch(x){}if(ret.t)finishOauth(ret);else screen("login",ret.error)},700)}
function oauthReturn(){
 var h=location.hash;if(h.indexOf("access_token=")<0&&h.indexOf("error_description=")<0)return null;
 var q=new URLSearchParams(h.slice(1));try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 if(q.get("error_description"))return{error:"Sign-in failed. Please try again."};
 return{t:q.get("access_token"),r:q.get("refresh_token"),e:+q.get("expires_at")||Math.floor(Date.now()/1e3)+(+q.get("expires_in")||3600)}}
function finishOauth(ret){
 wait("Signing you in…");
 authCall({action:"oauth"},ret.t).then(function(r){
  if(r.claimed){if(r.created)put("xmm.newacct",1)}if(r.claimed)return signedIn({access_token:ret.t,refresh_token:ret.r,expires_at:ret.e,user:{id:r.id,name:r.name,hasPw:r.hasPw}});
  pend=ret;screen("claim")})
 .catch(function(err){screen("login",err.message)})}
async function signedIn(s){
 var owner=get(OK,null);if(owner&&owner!==s.user.id)await wipeLocal();
 put(OK,s.user.id);put(SK,s);
 var a=get("xmm5.auth",null)||{type:"free"};a.type="free";delete a.key;delete a.base;delete a.model;
 a.name=s.user.name;put("xmm5.auth",a);put("xmm.name",a.name);
 if(handsOver()||(location.origin===WWW&&back())){S=s;cookie(true);toApp();return}
 try{if(location.pathname==="/login")history.replaceState(null,"","/")}catch(e){}
 location.reload()}

/* desktop app: log in with a one-time code made on the website */
var DESK=/XMMDesktop/.test(navigator.userAgent);
function native(a){
 if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.xwin)webkit.messageHandlers.xwin.postMessage(a);else if(window.xwin)window.xwin(a)}
/* Google / GitHub in the desktop app: sign in in the real browser, which hands the session back through xmmai:// */
var DL="xmm.desklogin";
function deskBrowser(prov){
 var id=Array.from(crypto.getRandomValues(new Uint8Array(16)),function(b){return(b+256).toString(16).slice(1)}).join("");
 put(DL,{id:id,at:Date.now()});
 native("open:https://www.xmm-ai.com/login/desktop/"+id+"?p="+prov)}
window.xmmDeskAuth=function(url){
 var q=new URLSearchParams(String(url).split("?")[1]||""),w=get(DL,null);
 /* only accept the sign-in this app started, within 10 minutes */
 if(S||!w||q.get("id")!==w.id||Date.now()-w.at>6e5||!q.get("t")||!q.get("r"))return;
 drop(DL);finishOauth({t:q.get("t"),r:q.get("r"),e:+q.get("e")})};
function deskScreen(){
 xcCss();
 var o=shell('<div class="xk-brand">XMM AI</div><div class="xk-form"><h1>Log in</h1><p style="text-align:center;margin:0 0 20px">On a device that is already signed in, open <b>Settings</b>, tap <b>Login code</b> and type the code here.</p><form novalidate><div class="xk-f"><input name="code" autocomplete="off" spellcheck="false" maxlength="9" placeholder="Login code" style="text-transform:uppercase"></div><button type="submit" class="xk-go rdy"><i class="sp"></i><span>Continue</span></button></form><div class="xk-er" aria-live="polite"></div><div class="xk-ft"><img src="/chat/icon-192.png" alt="" width="24" height="24"></div></div>');
 o.classList.add("xc");
 var f=o.querySelector("form"),er=o.querySelector(".xk-er"),btn=o.querySelector(".xk-go");
 f.onsubmit=function(ev){ev.preventDefault();if(btn.disabled)return;er.textContent="";btn.disabled=true;btn.classList.add("xk-ld");
  authCall({action:"device_login",code:f.code.value}).then(signedIn).catch(function(x){er.textContent=x.message;btn.disabled=false;btn.classList.remove("xk-ld")})};
 {var b=d.createElement("button");b.type="button";b.className="ln";b.textContent="Use password instead";b.onclick=function(){screen("login")};f.after(b)}
 setTimeout(function(){f.code.focus()},80)}

function start(){
 if(!S&&DESK)setTimeout(function(){native("ready")},0);
 if(HAND&&!S){fromWww(HAND[1]);return}
 var ret=oauthReturn();
 if(ret&&!S&&window.BroadcastChannel&&(window.name==="xmm-oauth"||popMark())){oauthHandoff(ret);return}
 if(ret&&!S){if(ret.t){finishOauth(ret);return}screen("login",ret.error);return}
 if(!S){try{if(location.pathname==="/"||location.pathname==="/chat/"||location.pathname==="/chat")history.replaceState(null,"","/login")}catch(e){}screen("login");try{new MutationObserver(function(){if(!S&&!d.getElementById("xl"))screen("login")}).observe(d.body,{childList:true})}catch(e){}return}
 if(location.pathname==="/login"&&(handsOver()||(location.origin===WWW&&back()))){toApp();return}
 try{if(location.pathname==="/login"||HAND)history.replaceState(null,"","/")}catch(e){}
 sync(true).catch(quiet);
 setInterval(function(){if(!d.hidden)sync(true).catch(quiet)},60000);
 d.addEventListener("visibilitychange",function(){sync(!d.hidden).catch(quiet)})}
window.addEventListener("storage",function(e){if(e.key!==SK)return;var n=get(SK,null);if(!n!==!S||(n&&S&&n.user.id!==S.user.id))location.reload();else S=n});

async function passwordStatus(){
 var st=await authCall({action:"status"},await token());return !!st.hasPassword}
function passwordModal(add){
 if(d.querySelector(".xa.dlg"))return;
 var nm=String(S.user.name||"").toLowerCase().replace(/[^a-z0-9_]/g,"_").slice(0,20);
 var o=modal(add?'<h2>Add a password</h2><p>You signed in with Google or GitHub, so you have no password yet. Add one to also log in with a username and password.</p><form><input name="user" maxlength="20" placeholder="Choose a username" autocomplete="username" value="'+esc2(nm)+'" required><input type="password" name="pw" placeholder="New password (8+ characters)" autocomplete="new-password" required><div class="er" role="alert"></div><button class="go">Add password</button><button type="button" class="ln">Cancel</button></form>'
  :'<h2>Change password</h2><form><input type="password" name="old" placeholder="Current password" autocomplete="current-password" required><input type="password" name="pw" placeholder="New password (8+ characters)" autocomplete="new-password" required><div class="er" role="alert"></div><button class="go">Change password</button><button type="button" class="ln">Cancel</button></form>');
 o.classList.add("dlg");o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");
 o.addEventListener("mousedown",function(e){if(e.target===o)o.remove()});
 o.addEventListener("keydown",function(e){if(e.key==="Escape")o.remove()});
 setTimeout(function(){var i=o.querySelector("input");if(i)i.focus()},30);
 o.querySelector(".ln").onclick=function(){o.remove()};
 o.querySelector("form").onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector(".go"),er=f.querySelector(".er");b.disabled=true;er.textContent="";
  token().then(function(tk){return authCall(add?{action:"addpw",username:f.user.value.trim().toLowerCase(),password:f.pw.value}:{action:"changepw",password:f.old.value,newPassword:f.pw.value},tk)})
  .then(function(r){if(add){S.user.hasPw=true;S.user.name=r.name||S.user.name;put(SK,S);put("xmm.name",S.user.name)}window.dispatchEvent(new Event("xmm-pw"));f.innerHTML='<p>'+(add?"Password added. You can now log in with your username and password.":"Password changed.")+'</p><button type="button" class="ln" style="opacity:1">Done</button>';f.querySelector(".ln").onclick=function(){o.remove()}})
  .catch(function(err){b.disabled=false;er.textContent=err.message})}}
async function avatar(){
 var c=get("xmm.avatar",null);if(c&&c.u===(S&&S.user.id))return c.a||"";
 try{var t=await token(),r=await fetch(URL_+"/auth/v1/user",{headers:{apikey:KEY,Authorization:"Bearer "+t}}),j=await r.json(),m=j.user_metadata||{},a=m.avatar_url||m.picture||"";put("xmm.avatar",{u:S.user.id,a:a});return a}catch(e){return""}}

window.XMMACC={token:token,desktop:DESK,status:async function(){return authCall({action:"status"},await token())},twoStep:async function(on){return authCall({action:"twostep",on:on},await token())},deviceCode:async function(){return authCall({action:"device_code"},await token())},rest:rest,get uid(){return S?S.user.id:""},passwordModal:passwordModal,passwordStatus:passwordStatus,avatar:avatar,get hasPassword(){return !!(S&&S.user.hasPw)},dirty:dirty,removed:removed,logout:logout,deleteAccount:deleteAccount,sync:sync,get user(){return S?S.user.name:""},get signedIn(){return !!S}};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",start);else start();
})();
