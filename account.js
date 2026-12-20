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

/* ---------- server ---------- */
async function authCall(body,token){
 var r;try{r=await fetch(URL_+"/functions/v1/xmm-auth",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+(token||KEY)},body:JSON.stringify(body)})}
 catch(e){throw new Error("No connection. Try again.")}
 var j=await r.json().catch(function(){return{}});
 if(!r.ok)throw new Error(j.error||"Something went wrong.");return j}
function expired(){if(leaving)return;leaving=true;drop(SK);location.reload()}
var refreshing=null;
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
 if(!r.ok){var e=new Error("sync "+r.status);e.status=r.status;throw e}
 return o.method&&o.method!=="GET"?null:r.json()}

/* ---------- chat sync ---------- */
var born=function(c){var t=parseInt(String(c.id).slice(0,-4),36);return t>16e11&&t<=Date.now()?t:(c.t||Date.now())};
var old=function(c){return Date.now()-born(c)>=MONTH};
function payload(c){var s=JSON.stringify(c);if(s.length<1000000)return c;
 var l=Object.assign({},c,{m:(c.m||[]).map(function(m){var r=Object.assign({},m);delete r.imgs;delete r.img;return r})});
 while(JSON.stringify(l).length>1000000&&l.m.length>2)l.m=l.m.slice(2);return l}
async function push(){
 var A=window.XMM_SYNC;if(!A||!S)return;
 var dead=get(DK,[]);
 for(var i=0;i<dead.length;i++){await rest("xmm_chats?id=eq."+encodeURIComponent(dead[i]),{method:"DELETE"});put(DK,get(DK,[]).filter(function(x){return x!==dead[i]}));var p0=get(PK,{});delete p0[dead[i]];put(PK,p0)}
 var list=A.get().slice(),failed=0;
 for(var k=0;k<list.length;k++){var c=list[k],done=get(PK,{});
  if(!c.m||!c.m.length||old(c)||done[c.id]===c.t||get(DK,[]).indexOf(c.id)>=0)continue;
  var at=c.t;
  try{await rest("xmm_chats?on_conflict=user_id,id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
   body:JSON.stringify({user_id:S.user.id,id:c.id,data:payload(c),created_at:new Date(born(c)).toISOString()})});
   done=get(PK,{});done[c.id]=at;put(PK,done)}catch(e){failed++}}
 if(failed)throw new Error("some chats not saved")}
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
 running=(async function(){if(full)await pull();await push()})().finally(function(){running=null});
 return running}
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
 await wipeLocal();drop(SK);location.reload()}
function deleteAccount(){
 var o=modal('<h2>Delete account</h2><p>This permanently deletes your account and all your chats. It cannot be undone.</p><form><input type="password" name="pw" placeholder="Your password" autocomplete="current-password" required><div class="er" role="alert"></div><button class="dg">Delete my account</button><button type="button" class="ln">Cancel</button></form>');
 o.querySelector(".ln").onclick=function(){o.remove()};
 o.querySelector("form").onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector(".dg");b.disabled=true;
  token().then(function(t){return authCall({action:"delete",password:f.pw.value},t)}).then(async function(){leaving=true;await wipeLocal();drop(SK);location.reload()})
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
 s.textContent=".xl-b{display:flex;align-items:center;justify-content:center;gap:8px}.xl-b .sp{display:none;width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:xlsp .7s linear infinite}.xl-b.ld .sp{display:inline-block}.xl-b:disabled{opacity:.65;cursor:default}.xl-hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}.xl-box .xl-sw+.xl-or{margin:14px 0}.xl-box .gh{margin-bottom:10px}.xl-wait{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;color:#a1a1aa}.xl-wait .sp{display:inline-block;width:22px;height:22px;border:3px solid #f4f4f5;border-right-color:transparent;border-radius:50%;animation:xlsp .7s linear infinite}@keyframes xlsp{to{transform:rotate(360deg)}}";
 d.head.appendChild(s)}
function shell(inner){
 css();if(gateEl)gateEl.remove();var o=d.createElement("div");o.id="xl";gateEl=o;o.innerHTML=inner;
 o.addEventListener("keydown",function(e){e.stopPropagation()});d.body.appendChild(o);
 requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add("in")})});return o}
function wait(msg){shell('<div class="xl-wait"><i class="sp"></i><span>'+msg+'</span></div>')}
var ART='<div class="xl-r" aria-hidden="true"><div class="xl-a1"></div><div class="xl-a2"><b>72%</b><small>Chats answered instantly</small><div class="xl-dots"></div></div><div class="xl-a3"></div><div class="xl-a4"></div><h2>Chat, create, build, fix<em>.</em></h2></div>';
function screen(kind,note){
 var login=kind==="login",claim=kind==="claim";
 var title=claim?"Choose a username":login?"Log in to xmmgpt":"Create your account";
 var o=shell('<div class="xl-l"><div class="xl-brand"><img src="/chat/icon-512.png?v=1151" alt="" width="34" height="34"><span>xmmgpt<small>by XMM AI</small></span></div><div class="xl-hero"><h2>Meet xmmgpt</h2><p>The AI assistant by XMM AI</p></div><div class="xl-box"><h1>'+title+'</h1>'+
 (claim?'<p class="xl-sub" style="margin:-12px 0 18px">Signed in. Pick a username and a password to finish.</p>':'')+
 '<form class="xl-sw" novalidate><label class="xl-f"><span>Username</span><input name="user" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="username"></label>'+
 '<label class="xl-f"><span>Password</span><input type="password" name="pw" autocomplete="'+(login?"current-password":"new-password")+'" placeholder="'+(login?"password":"8+ characters")+'"></label>'+
 (login?"":'<input class="xl-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">')+
 '<button type="submit" class="xl-b xl-p go"><i class="sp"></i><span>'+(login?"Log in":claim?"Continue":"Create account")+'</span></button></form>'+
 '<div class="xl-or"><i></i><span>OR</span><i></i></div>'+
 (claim?'':'<button type="button" class="xl-b gh gg"><i class="sp"></i>'+GG+'<span>Continue with Google</span></button><button type="button" class="xl-b gh hb"><i class="sp"></i>'+GH+'<span>Continue with GitHub</span></button>')+
 '<button type="button" class="xl-b ln">'+(claim?"Cancel":login?"Create an account":"Back to log in")+'</button>'+
 '<div class="xl-er" role="alert"></div><p class="xl-sub">Free. Chats sync to your account and are deleted after 7 days.</p></div>'+
 '<p class="xl-t"><a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>.</p></div>'+ART);
 var dots=o.querySelector(".xl-dots");for(var n=0;n<28;n++){var i=d.createElement("i");if([3,10,16,23].indexOf(n)>=0)i.className="b";else if([6,13,20,27].indexOf(n)>=0)i.className="r";else if(n%3==1)i.className="g";dots.appendChild(i)}
 var form=o.querySelector("form"),er=o.querySelector(".xl-er"),btn=o.querySelector(".go"),gh=o.querySelector(".hb"),gg=o.querySelector(".gg");
 form.user.value=username;if(note)er.textContent=note;
 function oa(b,prov){if(!b)return;b.onclick=function(){b.disabled=true;b.classList.add("ld");btn.disabled=true;if(gh)gh.disabled=true;if(gg)gg.disabled=true;
  location.href=URL_+"/auth/v1/authorize?provider="+prov+"&redirect_to="+encodeURIComponent(location.origin+"/login")}}
 oa(gh,"github");oa(gg,"google");
 o.querySelector(".ln").onclick=function(){if(claim){pend=null;screen("login");return}username=form.user.value.trim();screen(login?"signup":"login")};
 form.onsubmit=function(e){e.preventDefault();if(btn.disabled)return;er.textContent="";username=form.user.value.trim().toLowerCase();
  if(!/^[a-z0-9_]{3,20}$/.test(username)){er.textContent="Username: 3-20 letters, numbers or _.";return}
  if(!form.pw.value){er.textContent="Please enter your password.";return}
  if(!login&&form.pw.value.length<8){er.textContent="Password must be at least 8 characters.";return}
  btn.disabled=true;btn.classList.add("ld");if(gh)gh.disabled=true;if(gg)gg.disabled=true;
  var pw=form.pw.value,web=form.website?form.website.value:"",run;
  if(claim)run=authCall({action:"claim",username:username,password:pw,website:web},pend.t).then(function(){return authCall({action:"login",username:username,password:pw})});
  else run=authCall({action:login?"login":"register",username:username,password:pw,website:web});
  run.then(signedIn).catch(function(err){er.textContent=err.message;btn.disabled=false;btn.classList.remove("ld");if(gh)gh.disabled=false;if(gg)gg.disabled=false})};
 requestAnimationFrame(function(){try{form.user.focus({preventScroll:true})}catch(e){}})}
/* "Continue with GitHub" comes back to /chat/ with the session in the URL hash */
function oauthReturn(){
 var h=location.hash;if(h.indexOf("access_token=")<0&&h.indexOf("error_description=")<0)return null;
 var q=new URLSearchParams(h.slice(1));try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 if(q.get("error_description"))return{error:"Sign-in failed. Please try again."};
 return{t:q.get("access_token"),r:q.get("refresh_token"),e:+q.get("expires_at")||Math.floor(Date.now()/1e3)+(+q.get("expires_in")||3600)}}
function finishOauth(ret){
 wait("Signing you in…");
 authCall({action:"oauth"},ret.t).then(function(r){
  if(r.claimed)return signedIn({access_token:ret.t,refresh_token:ret.r,expires_at:ret.e,user:{id:r.id,name:r.name}});
  pend=ret;screen("claim")})
 .catch(function(err){screen("login",err.message)})}
async function signedIn(s){
 var owner=get(OK,null);if(owner&&owner!==s.user.id)await wipeLocal();
 put(OK,s.user.id);put(SK,s);
 var a=get("xmm5.auth",null)||{type:"free"};a.type="free";delete a.key;delete a.base;delete a.model;
 a.name=s.user.name;put("xmm5.auth",a);put("xmm.name",a.name);
 location.reload()}

function start(){
 var ret=oauthReturn();
 if(ret&&!S){if(ret.t){finishOauth(ret);return}screen("login",ret.error);return}
 if(!S){screen("login");return}
 sync(true).catch(quiet);
 setInterval(function(){if(!d.hidden)sync(true).catch(quiet)},60000);
 d.addEventListener("visibilitychange",function(){sync(!d.hidden).catch(quiet)})}
window.addEventListener("storage",function(e){if(e.key!==SK)return;var n=get(SK,null);if(!n!==!S||(n&&S&&n.user.id!==S.user.id))location.reload();else S=n});
window.XMMACC={dirty:dirty,removed:removed,logout:logout,deleteAccount:deleteAccount,sync:sync,get user(){return S?S.user.name:""},get signedIn(){return !!S}};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",start);else start();
})();
