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
 var o=modal('<h2>Delete account</h2><p>This permanently deletes your account and all your chats. It cannot be undone.</p><form>'+(S&&S.user&&S.user.hasPw===false?"":'<input type="password" name="pw" placeholder="Your password" autocomplete="current-password" required>')+'<div class="er" role="alert"></div><button class="dg">Delete my account</button><button type="button" class="ln">Cancel</button></form>');
 o.querySelector(".ln").onclick=function(){o.remove()};
 o.querySelector("form").onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector(".dg");b.disabled=true;
  token().then(function(t){return authCall({action:"delete",password:f.pw?f.pw.value:""},t)}).then(async function(){leaving=true;await wipeLocal();drop(SK);location.reload()})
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
function xcCss(){
 if(d.getElementById("xcCss"))return;var s=d.createElement("style");s.id="xcCss";
 s.textContent="#xl.xc{position:fixed;inset:0;z-index:2147482000;background:#131313;color:#f3f3f1;display:flex;overflow:auto;font:16px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;opacity:0;transition:opacity .25s}#xl.xc.in{opacity:1}"+
 "#xl.xc *{box-sizing:border-box}.xc-l{flex:1 1 50%;display:flex;flex-direction:column;padding:28px 40px;min-height:100%}.xc-brand{display:flex;gap:10px;align-items:center;font:500 27px Georgia,'Times New Roman',serif;letter-spacing:-.01em}"+
 ".xc-mid{margin:auto;width:100%;max-width:560px;text-align:center;padding:28px 0}.xc-mid h1{font:400 clamp(38px,5vw,58px)/1.08 Georgia,'Times New Roman',serif;margin:0 0 14px;letter-spacing:-.015em}.xc-sub{font:400 19px Georgia,'Times New Roman',serif;margin:0 0 36px;opacity:.92}"+
 ".xc-card{background:#1b1b1b;border:1px solid #2e2e2e;border-radius:28px;padding:28px;max-width:448px;margin:0 auto}"+
 ".xc-b{display:flex;gap:10px;justify-content:center;align-items:center;width:100%;padding:13px 16px;border:0;border-radius:12px;background:#454545;color:#f3f3f1;font:500 16px system-ui,sans-serif;cursor:pointer;margin:0 0 12px;transition:background .15s}.xc-b:hover{background:#505050}.xc-b.p{background:#efefed;color:#141414}.xc-b.p:hover{background:#fff}.xc-b:disabled{opacity:.6;cursor:default}"+
 ".xc-b .sp{display:none;width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:xcsp .7s linear infinite}.xc-b.ld .sp{display:inline-block}@keyframes xcsp{to{transform:rotate(360deg)}}"+
 ".xc-in{display:block;width:100%;padding:14px 16px;border-radius:12px;border:1px solid transparent;background:#2b2b2b;color:#f3f3f1;font:16px system-ui,sans-serif;outline:0;margin:0 0 12px}.xc-in:focus{border-color:#6a6a6a}"+
 ".xc-or{display:flex;align-items:center;gap:12px;margin:6px 0 14px;font-size:13px;color:#a09f9a}.xc-or i{flex:1;height:1px;background:#2e2e2e}"+
 ".xc-lk{background:none;border:0;color:#bdbcb6;font:14px system-ui,sans-serif;cursor:pointer;padding:6px;text-decoration:underline}.xc-er{min-height:20px;color:#ff8a82;font-size:14px;margin:0 0 6px}.xc-fine{font-size:12.5px;color:#a09f9a;margin:6px 0 0}.xc-fine a{color:#7fb2ff;text-decoration:underline}"+
 ".xc-r{flex:1 1 50%;display:flex;align-items:center;justify-content:center;padding:90px 56px 90px 0}.xc-art{position:relative;width:100%;max-width:500px;height:100%;max-height:624px;border-radius:20px;overflow:hidden;background:radial-gradient(120% 90% at 20% 10%,#5c8f8f 0%,#2c4a4d 38%,#171f21 100%)}"+
 ".xc-art:before{content:'';position:absolute;inset:0;background:radial-gradient(60% 40% at 80% 85%,rgba(217,119,87,.55),transparent 70%)}.xc-art b{position:absolute;left:28px;right:28px;bottom:30px;font:400 34px/1.15 Georgia,serif;color:#fff}.xc-art span{position:absolute;left:28px;top:28px;padding:8px 14px;border-radius:999px;background:rgba(0,0,0,.35);font-size:14px}"+
 ".xc-hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}@media(max-width:900px){.xc-r{display:none}.xc-l{padding:22px 18px}.xc-card{padding:20px}}";
 d.head.appendChild(s)}
function screen(kind,note){
 xcCss();var step1=kind==="login",pass=kind==="pass",claim=kind==="claim",si=kind==="signin",su=kind==="signup";
 var title=claim?"Choose a username":pass||si?"Welcome back":su?"Create your account":"Ask what’s next";
 var sub=su?"Pick a username and password.":si?"Log in with your username and password.":claim?"Signed in. Pick a username and password to finish.":pass?"Enter your password for "+esc2(username):"Your AI assistant for big ambitions";
 var inner='<div class="xc-l"><div class="xc-brand"><img src="/chat/icon-512.png?v=659" alt="" width="32" height="32"><span>xllm</span></div><div class="xc-mid"><h1>'+title+'</h1><p class="xc-sub">'+sub+'</p><div class="xc-card">'+
  (step1?'<button type="button" class="xc-b gg"><i class="sp"></i>'+GG+'<span>Continue with Google</span></button><button type="button" class="xc-b hb"><i class="sp"></i>'+GH+'<span>Continue with GitHub</span></button><div class="xc-or"><i></i><span>OR</span><i></i></div><button type="button" class="xc-b p ca">Create account</button><button type="button" class="xc-b lgn">Log in</button>':'')+
  (step1?'':'<form novalidate>')+
  (pass||step1?'':'<input class="xc-in" name="user" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Enter your username">')+
  (pass||claim||si||su?'<input class="xc-in" type="password" name="pw" autocomplete="'+(claim||su?"new-password":"current-password")+'" placeholder="'+(claim||su?"Password (8+ characters)":"Password")+'">':'')+
  (step1?'':'<input class="xc-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit" class="xc-b p go"><i class="sp"></i><span>'+(su?"Create account":claim?"Continue":"Log in")+'</span></button></form>')+
  ((si||su)?'<button type="button" class="xc-lk bk">Back</button>':'')+
  (pass?'<button type="button" class="xc-lk mk">New here? Create account with this username</button><br><button type="button" class="xc-lk bk">Use a different username</button>':'')+
  (claim?'<button type="button" class="xc-lk bk">Cancel</button>':'')+
  '<div class="xc-er" role="alert"></div><p class="xc-fine">By continuing, you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>. Chats are deleted after 7 days.</p></div></div></div>'+
  '<div class="xc-r" aria-hidden="true"><div class="xc-art"><span>xllm by XMM AI</span><b>Search the web. Read sites. Build anything.</b></div></div>';
 var o=shell(inner);o.classList.add("xc");
 var form=o.querySelector("form"),er=o.querySelector(".xc-er"),btn=o.querySelector(".go"),gh=o.querySelector(".hb"),gg=o.querySelector(".gg"),mk=o.querySelector(".mk"),bk=o.querySelector(".bk"),ca=o.querySelector(".ca"),lgn=o.querySelector(".lgn");
 if(note)er.textContent=note;
 if(step1){ca.onclick=function(){screen("signup")};lgn.onclick=function(){screen("signin")};oa(gh,"github");oa(gg,"google");return}
 if(note)er.textContent=note;if(form.user)form.user.value=username;
 setTimeout(function(){var f=form.user||form.pw;if(f)f.focus()},60);
 function busy(on,b){[btn,gh,gg,mk].forEach(function(x){if(x)x.disabled=on});if(b){b.classList.toggle("ld",on)}}
 function oa(b,prov){if(!b)return;b.onclick=function(){busy(true,b);location.href=URL_+"/auth/v1/authorize?provider="+prov+"&redirect_to="+encodeURIComponent(location.origin+"/chat/")}}
 oa(gh,"github");oa(gg,"google");
 if(bk)bk.onclick=function(){if(claim){pend=null}screen("login")};
 function go(action){er.textContent="";
  var pw=form.pw?form.pw.value:"",web=form.website.value;
  if(!/^[a-z0-9_]{3,20}$/.test(username)){er.textContent="Username: 3-20 letters, numbers or _.";return}
  if(!pw){er.textContent="Please enter your password.";return}
  if(action!=="login"&&pw.length<8){er.textContent="Password must be at least 8 characters.";return}
  busy(true,action==="register"&&mk?mk:btn);var run;
  if(claim)run=authCall({action:"claim",username:username,password:pw,website:web},pend.t).then(function(){return authCall({action:"login",username:username,password:pw})});
  else run=authCall({action:action,username:username,password:pw,website:web});
  run.then(signedIn).catch(function(err){er.textContent=err.message;busy(false,btn);if(mk)mk.classList.remove("ld")})}
 if(mk)mk.onclick=function(){go("register")};
 form.onsubmit=function(e){e.preventDefault();if(btn.disabled)return;
  if(si||su){var u2=form.user.value.trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(u2)){er.textContent="Username: 3-20 letters, numbers or _.";return}username=u2;go(si?"login":"register");return}
  if(claim){username=form.user?form.user.value.trim().toLowerCase():username}
  go(claim?"claim":"login")}}
function esc2(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* "Continue with GitHub" comes back to /chat/ with the session in the URL hash */
function oauthReturn(){
 var h=location.hash;if(h.indexOf("access_token=")<0&&h.indexOf("error_description=")<0)return null;
 var q=new URLSearchParams(h.slice(1));try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 if(q.get("error_description"))return{error:"Sign-in failed. Please try again."};
 return{t:q.get("access_token"),r:q.get("refresh_token"),e:+q.get("expires_at")||Math.floor(Date.now()/1e3)+(+q.get("expires_in")||3600)}}
function finishOauth(ret){
 wait("Signing you in…");
 authCall({action:"oauth"},ret.t).then(function(r){
  if(r.claimed)return signedIn({access_token:ret.t,refresh_token:ret.r,expires_at:ret.e,user:{id:r.id,name:r.name,hasPw:r.hasPw}});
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

window.XMMACC={passwordModal:passwordModal,passwordStatus:passwordStatus,avatar:avatar,get hasPassword(){return !!(S&&S.user.hasPw)},dirty:dirty,removed:removed,logout:logout,deleteAccount:deleteAccount,sync:sync,get user(){return S?S.user.name:""},get signedIn(){return !!S}};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",start);else start();
})();
