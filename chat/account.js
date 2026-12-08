/* XMM AI accounts (Supabase): email + code sign-up, password login, chat sync, log out, delete account.
   Chats older than 30 days are deleted by the server (and here). There is no off switch. */
(function(){
"use strict";
var URL_="https://kapvamkfrpzxnchoecju.supabase.co",KEY="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo";
var SK="xmm.session",OK="xmm.owner",PK="xmm.pushed",DK="xmm.deleted",MONTH=30*864e5;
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
var TERMS='<small>Chats are deleted automatically after 30 days. By continuing you agree to the <a href="https://support.xmm-ai.com/terms" target="_blank" rel="noopener">Terms</a> and <a href="https://support.xmm-ai.com/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</small>';
var gateEl=null,email="",typedName="";
function screen(kind){
 if(gateEl)gateEl.remove();
 var login=kind==="login",code=kind==="code",forgot=kind==="forgot";
 var h=login?'<h2>Log in</h2><p>Welcome to xllm</p>':code?'<h2>Check your email</h2><p></p>':forgot?'<h2>Reset password</h2><p>We will email you a code.</p>':'<h2>Create account</h2><p>We will email you a code.</p>';
 var f='<form novalidate>';
 if(!code)f+='<input type="email" name="email" placeholder="Email" autocomplete="email" autocapitalize="off">';
 if(kind==="signup")f+='<input name="nm" placeholder="What should I call you?" maxlength="40" autocomplete="nickname"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">';
 if(code)f+='<input name="code" placeholder="Code from the email" inputmode="numeric" autocomplete="one-time-code" maxlength="10">';
 if(login)f+='<input type="password" name="pw" placeholder="Password" autocomplete="current-password">';
 else if(code)f+='<input type="password" name="pw" placeholder="Set a password (8+ characters)" autocomplete="new-password">';
 f+='<div class="er" role="alert"></div><button class="go">'+(login?"Log in":code?"Finish":"Send code")+'</button></form>';
 f+=login?'<button type="button" class="ln" data-s="signup">Create account</button><button type="button" class="ln" data-s="forgot">Forgot password?</button>':'<button type="button" class="ln" data-s="login">Back to log in</button>';
 gateEl=modal(h+f+TERMS);
 var o=gateEl,form=o.querySelector("form"),er=o.querySelector(".er"),btn=o.querySelector(".go");
 if(code)o.querySelector("p").textContent="Enter the code we sent to "+email;
 if(form.email)form.email.value=email;
 [].forEach.call(o.querySelectorAll("[data-s]"),function(b){b.onclick=function(){if(form.email)email=form.email.value.trim();screen(b.dataset.s)}});
 var nm=typedName;
 form.onsubmit=function(e){e.preventDefault();er.textContent="";
  if(form.email)email=form.email.value.trim().toLowerCase();
  if(code&&form.pw.value.length<8){er.textContent="Password must be at least 8 characters.";return}
  btn.disabled=true;
  var job;
  if(login)job=authCall({action:"login",email:email,password:form.pw.value}).then(signedIn);
  else if(code)job=authCall({action:"register",email:email,code:form.code.value,password:form.pw.value,name:nm}).then(signedIn);
  else{typedName=form.nm?form.nm.value.trim():"";job=authCall({action:"send_code",email:email,website:form.website?form.website.value:""}).then(function(){screen("code")})}
  job.catch(function(err){er.textContent=err.message;btn.disabled=false})}}
async function signedIn(s){
 var owner=get(OK,null);if(owner&&owner!==s.user.id)await wipeLocal();
 put(OK,s.user.id);put(SK,s);
 var a=get("xmm5.auth",null)||{type:"free"};a.type="free";delete a.key;delete a.base;delete a.model;
 a.name=s.user.name||a.name||s.user.email.split("@")[0];put("xmm5.auth",a);put("xmm.name",a.name);
 location.reload()}

function start(){
 if(!S){screen("login");return}
 sync(true).catch(quiet);
 setInterval(function(){if(!d.hidden)sync(true).catch(quiet)},60000);
 d.addEventListener("visibilitychange",function(){sync(!d.hidden).catch(quiet)})}
window.addEventListener("storage",function(e){if(e.key!==SK)return;var n=get(SK,null);if(!n!==!S||(n&&S&&n.user.id!==S.user.id))location.reload();else S=n});
window.XMMACC={dirty:dirty,removed:removed,logout:logout,deleteAccount:deleteAccount,sync:sync,get email(){return S?S.user.email:""},get signedIn(){return !!S}};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",start);else start();
})();
