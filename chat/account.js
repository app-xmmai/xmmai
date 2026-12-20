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
function cookie(on){try{document.cookie="xmm_in="+(on?"1":"")+"; path=/; max-age="+(on?31536000:0)+"; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")}catch(e){}}
cookie(!!S);
if(!S&&location.pathname==="/")location.replace("/"+location.hash);
if(S)document.documentElement.classList.add("xok"); /* the app stays hidden (see index.html) until a login session exists */

/* ---------- server ---------- */
async function authCall(body,token){
 var r;try{r=await fetch(URL_+"/functions/v1/xmm-auth",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+(token||KEY)},body:JSON.stringify(body)})}
 catch(e){throw new Error("No connection. Try again.")}
 var j=await r.json().catch(function(){return{}});
 if(!r.ok)throw new Error(j.error||"Something went wrong.");return j}
function expired(){if(leaving)return;leaving=true;drop(SK);cookie(false);location.reload()}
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
 var list=A.get().slice(),failed=0,lastE=null;
 for(var k=0;k<list.length;k++){var c=list[k],done=get(PK,{});
  if(!c.m||!c.m.length||old(c)||done[c.id]===c.t||get(DK,[]).indexOf(c.id)>=0)continue;
  var at=c.t;
  try{await rest("xmm_chats?on_conflict=user_id,id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
   body:JSON.stringify({user_id:S.user.id,id:c.id,data:payload(c),created_at:new Date(born(c)).toISOString()})});
   done=get(PK,{});done[c.id]=at;put(PK,done)}catch(e){failed++;lastE=e}}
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
 running=(async function(){if(full){var X=window.XMM_SYNC;try{X&&X.loading&&X.loading(true);await pull()}finally{X&&X.loading&&X.loading(false)}}await push()})().then(function(){flag(null)},function(e){flag(e);throw e}).finally(function(){running=null});
 return running}
/* visible sync status: a small pill appears when chats could not be saved/loaded, tap to retry */
function flag(e){
 var el=d.getElementById("xsync");
 if(!e){if(el)el.remove();return}
 if(!S||!d.body)return;
 if(!el){el=d.createElement("button");el.id="xsync";el.type="button";
  el.style.cssText="position:fixed;right:12px;bottom:12px;z-index:2147481000;padding:8px 14px;border-radius:99px;border:1px solid #ffffff33;background:#1f1f1e;color:#ffb4a8;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px #0008";
  el.onclick=function(){el.textContent="Syncing…";sync(true).catch(quiet)};d.body.appendChild(el)}
 el.textContent="Chats not synced ("+(e.status?"error "+e.status:"offline?")+") - tap to retry"}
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
 await wipeLocal();drop(SK);cookie(false);location.reload()}
function deleteAccount(){
 var o=modal('<h2>Delete account</h2><p>This permanently deletes your account and all your chats. It cannot be undone.</p><form>'+(S&&S.user&&S.user.hasPw===false?"":'<input type="password" name="pw" placeholder="Your password" autocomplete="current-password" required>')+'<div class="er" role="alert"></div><button class="dg">Delete my account</button><button type="button" class="ln">Cancel</button></form>');
 o.querySelector(".ln").onclick=function(){o.remove()};
 o.querySelector("form").onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector(".dg");b.disabled=true;
  token().then(function(t){return authCall({action:"delete",password:f.pw?f.pw.value:""},t)}).then(async function(){leaving=true;await wipeLocal();drop(SK);cookie(false);location.reload()})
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
 s.textContent="#xl.xc{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;background:rgba(6,6,6,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#f2f2f2;font:16px/1.4 -apple-system,'Segoe UI',system-ui,Roboto,sans-serif;opacity:0;transition:opacity .25s}#xl.xc.in{opacity:1}"+
 "#xl.xc *{box-sizing:border-box}"+
 ".xk-card{display:flex;width:min(840px,100%);min-height:600px;padding:8px;gap:8px;border-radius:22px;background:#161616;box-shadow:0 30px 90px rgba(0,0,0,.6);margin:auto}"+
 ".xk-art{position:relative;flex:1 1 50%;min-width:0;border-radius:15px;background:#1b1b1b;overflow:hidden}.xk-art canvas{position:absolute;inset:0;width:100%;height:100%;display:block}"+
 ".xk-art p{position:absolute;left:22px;right:22px;bottom:20px;margin:0;font-size:13px;letter-spacing:.02em;color:#8c8c8c}"+
 ".xk-form{flex:1 1 50%;min-width:0;display:flex;flex-direction:column;justify-content:center;padding:26px 34px}"+
 ".xk-logo{display:flex;align-items:center;justify-content:center;gap:11px;margin:0 0 6px;font:800 34px/1 -apple-system,'Segoe UI',system-ui,sans-serif;letter-spacing:.06em;color:#fff}.xk-logo img{width:34px;height:34px;border-radius:9px}"+
 ".xk-sub{text-align:center;margin:0 0 26px;color:#8e8e8e;font-size:14px;min-height:20px}"+
 ".xk-f{display:flex;align-items:center;height:44px;margin:0 0 14px;padding:0 16px;border-radius:12px;background:#262626;border:1px solid transparent}.xk-f:focus-within{border-color:#505050}"+
 ".xk-f input{flex:1;min-width:0;height:100%;border:0;outline:0;background:none;color:#f2f2f2;font:16px system-ui,sans-serif}.xk-f input::placeholder{color:#8a8a8a}"+
 ".xk-f button{flex:none;border:0;background:none;color:#8a8a8a;font:15px system-ui,sans-serif;cursor:pointer;padding:0 0 0 12px}.xk-f button:hover{color:#ddd}"+
 ".xk-go,.xk-gg,.xk-hb{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:44px;border:0;border-radius:12px;font:500 16px system-ui,sans-serif;cursor:pointer;transition:background .15s,color .15s}"+
 ".xk-go{margin:6px 0 0;background:#3a3a3a;color:#8a8a8a}.xk-go.rdy{background:#f2f2f2;color:#111}.xk-go.rdy:hover{background:#fff}"+
 ".xk-go:disabled,.xk-gg:disabled,.xk-hb:disabled{cursor:default;opacity:.7}"+
 ".xk-or{text-align:center;margin:18px 0;font-size:14px;color:#a0a0a0}"+
 ".xk-gg,.xk-hb{margin:0 0 10px;background:#262626;color:#f2f2f2}.xk-gg:hover,.xk-hb:hover{background:#303030}"+
 ".xk-sw{text-align:center;margin:8px 0 0;font-size:14px;color:#9a9a9a}.xk-sw button{border:0;background:none;color:#f2f2f2;font:inherit;font-weight:600;cursor:pointer;padding:2px 4px}.xk-sw button:hover{text-decoration:underline}"+
 ".xk-er{min-height:20px;margin:10px 0 0;text-align:center;color:#ff8a82;font-size:13.5px}"+
 ".xk-ag{display:flex;align-items:flex-start;justify-content:center;gap:8px;margin:auto 0 0;padding-top:16px;font-size:12.5px;line-height:1.5;color:#8a8a8a;text-align:left}"+
 ".xk-ag input{appearance:none;-webkit-appearance:none;flex:none;width:16px;height:16px;margin:1px 0 0;border:1.5px solid #6a6a6a;border-radius:50%;background:none;cursor:pointer;position:relative}.xk-ag input:checked{background:#f2f2f2;border-color:#f2f2f2}.xk-ag input:checked:after{content:'';position:absolute;left:4.5px;top:1.5px;width:4px;height:7px;border:solid #111;border-width:0 2px 2px 0;transform:rotate(45deg)}"+
 ".xk-ag a{color:#e6e6e6;text-decoration:none}.xk-ag a:hover{text-decoration:underline}.xk-ag.bad{color:#ff8a82}.xk-ag.bad input{border-color:#ff8a82}"+
 ".xk-go .sp,.xk-gg .sp,.xk-hb .sp{display:none;width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:xksp .7s linear infinite}.xk-ld .sp{display:inline-block}@keyframes xksp{to{transform:rotate(360deg)}}"+
 "#xl.xc .xk-f input{all:unset;box-sizing:border-box!important;flex:1!important;min-width:0!important;height:100%!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#f2f2f2!important;font:16px system-ui,sans-serif!important;outline:0!important}#xl.xc .xk-f input::placeholder{color:#8a8a8a}"+
 ".xk-f{overflow:hidden}#xl.xc .xk-f button.eye{all:unset;flex:none;padding:0 0 0 12px!important;color:#8a8a8a;font:15px system-ui,sans-serif;cursor:pointer}"+
 "#xl.xc .xk-ag input{all:unset;box-sizing:border-box!important;display:block!important;flex:none!important;width:16px!important;height:16px!important;min-width:16px!important;margin:1px 0 0!important;border:1.5px solid #6a6a6a!important;border-radius:50%!important;background:none!important;position:relative!important;cursor:pointer}#xl.xc .xk-ag input:checked{background:#f2f2f2!important;border-color:#f2f2f2!important}#xl.xc .xk-ag input:before{display:none!important}#xl.xc .xk-ag input:after{content:''!important;position:absolute!important;left:4.5px!important;top:1.5px!important;width:4px!important;height:7px!important;border:solid #111!important;border-width:0 2px 2px 0!important;border-radius:0!important;background:none!important;box-shadow:none!important;transform:rotate(45deg)!important;transition:none!important;opacity:0!important}#xl.xc .xk-ag input:checked:after{opacity:1!important}"+
 "#xl.xc .xk-er{all:unset;display:block;min-height:20px;margin:10px 0 0;text-align:center;color:#ff8a82;font-size:13.5px}"+
 "#xl.xc .xk-card{background:#161616}"+
 ".xk-hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}"+
 "@media(max-width:760px){#xl.xc{padding:12px;align-items:flex-start}.xk-art{display:none}.xk-card{min-height:0;padding:0;background:#161616;border-radius:20px}.xk-form{padding:30px 22px 22px}}"+
 /* v840: the login card is a popup dialog, centered over a dimmed page */
 "#xl.xc{background:#0b0b0b!important;align-items:center!important;justify-content:center!important}"+
 
 "#xl.xc .xk-card{width:min(900px,100%)!important;min-height:0!important;padding:0!important;border-radius:28px!important;border:1px solid rgba(255,255,255,.1);background:#0d0d0e!important;display:flex!important;flex-wrap:wrap!important;gap:0!important;overflow:hidden}"+
 "#xl.xc .xk-form{padding:36px 36px 28px!important;flex:1 1 50%!important}"+
 "#xl.xc .xk-hd{flex:0 0 100%;display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.14);font:500 15px system-ui,sans-serif;color:#c8c8cc}#xl.xc .xk-hd img{border-radius:6px}"+
"#xl.xc .xk-art{display:block!important;position:static!important;flex:1 1 50%!important;background:transparent!important;border-radius:0!important;padding:36px 36px 28px;overflow:visible!important}#xl.xc .xk-art canvas{display:none!important}"+
"#xl.xc .xk-art .xk-big{width:48px;height:48px;border-radius:10px;display:block;margin:0 0 28px}#xl.xc .xk-art h1{all:unset;display:block;font:400 40px/1.15 system-ui,-apple-system,'Segoe UI',sans-serif;color:#e6e6ea;margin:0 0 18px}#xl.xc .xk-art p{all:unset;position:static!important;display:block;font:400 16px/1.4 system-ui,sans-serif;color:#c8c8cc}#xl.xc .xk-art p b{color:#8ab4f8;font-weight:500}"+
"#xl.xc .xk-logo{display:none!important}#xl.xc .xk-sub{display:none!important}"+
"@media(max-width:760px){#xl.xc{align-items:flex-start!important}#xl.xc .xk-art{flex:0 0 100%!important;padding:24px 22px 0}#xl.xc .xk-art h1{font-size:30px}#xl.xc .xk-art .xk-big{margin-bottom:16px}#xl.xc .xk-form{flex:0 0 100%!important;padding:20px 22px 22px!important}}"+
"@media(max-width:760px){#xl.xc{padding:12px!important}}"+
 "@media(prefers-reduced-motion:reduce){#xl.xc .xk-card{animation:none}}";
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
 var inner='<div class="xk-card"><div class="xk-hd"><img src="/chat/icon-192.png?v=1151" alt="" width="24" height="24"><span>Sign in with XMM AI</span></div><div class="xk-art"><img class="xk-big" src="/chat/icon-192.png?v=1151" alt="" width="48" height="48"><h1>'+(claim?"Choose a username":su?"Create account":"Sign in")+'</h1><p>to continue to <b>XMMGPT</b></p></div><div class="xk-form">'+
  '<div class="xk-logo"><img src="/chat/icon-512.png?v=1151" alt=""><span>XMMGPT</span></div><p class="xk-sub">'+sub+'</p>'+
  '<form novalidate><div class="xk-f"><input name="user" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Username"></div>'+
  '<div class="xk-f"><input type="password" name="pw" autocomplete="'+(claim||su?"new-password":"current-password")+'" placeholder="'+(claim||su?"Password (8+ characters)":"Password")+'"><button type="button" class="eye">Show</button></div>'+
  '<input class="xk-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<button type="submit" class="xk-go"><i class="sp"></i><span>'+(claim?"Continue":su?"Create account":"Log in")+'</span></button></form>'+
  (claim?'<p class="xk-sw"><button type="button" class="bk">Cancel</button></p>':
   '<div class="xk-or">OR</div><button type="button" class="xk-gg gg"><i class="sp"></i>'+GG+'<span>Continue with Google</span></button><button type="button" class="xk-hb hb"><i class="sp"></i>'+GH+'<span>Continue with GitHub</span></button>'+
   '<p class="xk-sw">'+(su?'Already have an account? <button type="button" class="xk-to">Log in</button>':'New here? <button type="button" class="xk-to">Create account</button>')+'</p>')+
  '<div class="xk-er" aria-live="polite"></div>'+
  '<label class="xk-ag"><input type="checkbox" class="ag"><span>I agree to the <a href="/terms" target="_blank" rel="noopener">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>. Continuing with Google or GitHub also accepts them. Chats older than 7 days are deleted. The AI gets its models from the Gemini API.</span></label></div></div>';
 var o=shell(inner);o.classList.add("xc");
 var form=o.querySelector("form"),er=o.querySelector(".xk-er"),btn=o.querySelector(".xk-go"),gh=o.querySelector(".hb"),gg=o.querySelector(".gg"),sw=o.querySelector(".xk-to"),bk=o.querySelector(".bk"),ag=o.querySelector(".ag"),agl=o.querySelector(".xk-ag"),eye=o.querySelector(".eye");
 var xcv=o.querySelector("canvas");if(xcv)xkArt(xcv);
 if(note)er.textContent=note;
 form.user.value=username||"";
 function ready(){btn.classList.toggle("rdy",!!(form.user.value.trim()&&form.pw.value))}
 form.user.addEventListener("input",ready);form.pw.addEventListener("input",ready);ready();
 ag.addEventListener("change",function(){agl.classList.remove("bad")});
 eye.onclick=function(){var s=form.pw.type==="password";form.pw.type=s?"text":"password";eye.textContent=s?"Hide":"Show"};
 setTimeout(function(){(form.user.value?form.pw:form.user).focus()},80);
 function busy(on,b){[btn,gh,gg].forEach(function(x){if(x){x.disabled=on;x.classList.remove("xk-ld")}});if(on&&b)b.classList.add("xk-ld")}
 function agreed(){if(ag.checked)return true;agl.classList.add("bad");er.textContent="Please agree to the Terms of Service and Privacy Policy.";return false}
 function oa(b,prov){if(!b)return;b.onclick=function(){ag.checked=true;agl.classList.remove("bad"); /* one tap: continuing accepts the terms (said in the label) */
  var u=URL_+"/auth/v1/authorize?provider="+prov+"&redirect_to="+encodeURIComponent(location.origin+"/login");
  /* open the popup first, in the same tap, so the browser allows it */
  var w=oauthPopup(u);busy(true,b);oGot=false;
  if(!w){location.href=u;return}
  pw=w;try{localStorage.setItem(PM,String(Date.now()))}catch(e){}
  oauthListen();er.textContent="Finish signing in in the popup window.";
  /* popup closed or abandoned: let the buttons work again */
  var back=function(){setTimeout(function(){if(oGot)return;window.removeEventListener("focus",back);try{localStorage.removeItem(PM)}catch(e){}er.textContent="";busy(false)},1200)};
  window.addEventListener("focus",back)}}
 oa(gh,"github");oa(gg,"google");
 if(sw)sw.onclick=function(){username=form.user.value.trim().toLowerCase();screen(su?"login":"signup")};
 if(bk)bk.onclick=function(){pend=null;screen("login")};
 function go(action){er.textContent="";
  var pw=form.pw.value,web=form.website.value;
  if(!/^[a-z0-9_]{3,20}$/.test(username)){er.textContent="Username: 3-20 letters, numbers or _.";return}
  if(!pw){er.textContent="Please enter your password.";return}
  if(action!=="login"&&pw.length<8){er.textContent="Password must be at least 8 characters.";return}
  if(!agreed())return;
  busy(true,btn);var run;
  if(claim)run=authCall({action:"claim",username:username,password:pw,website:web},pend.t).then(function(){put("xmm.newacct",1);return authCall({action:"login",username:username,password:pw})});
  else run=authCall({action:action,username:username,password:pw,website:web}).then(function(r){if(action==="register")put("xmm.newacct",1);return r});
  run.then(signedIn).catch(function(err){er.textContent=err.message;busy(false,btn)})}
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
 try{if(location.pathname==="/login")history.replaceState(null,"","/")}catch(e){}
 location.reload()}

function start(){
 var ret=oauthReturn();
 if(ret&&!S&&window.BroadcastChannel&&(window.name==="xmm-oauth"||popMark())){oauthHandoff(ret);return}
 if(ret&&!S){if(ret.t){finishOauth(ret);return}screen("login",ret.error);return}
 if(!S){try{if(location.pathname==="/"||location.pathname==="/chat/"||location.pathname==="/chat")history.replaceState(null,"","/login")}catch(e){}screen("login");try{new MutationObserver(function(){if(!S&&!d.getElementById("xl"))screen("login")}).observe(d.body,{childList:true})}catch(e){}return}
 try{if(location.pathname==="/login")history.replaceState(null,"","/")}catch(e){}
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

window.XMMACC={rest:rest,get uid(){return S?S.user.id:""},passwordModal:passwordModal,passwordStatus:passwordStatus,avatar:avatar,get hasPassword(){return !!(S&&S.user.hasPw)},dirty:dirty,removed:removed,logout:logout,deleteAccount:deleteAccount,sync:sync,get user(){return S?S.user.name:""},get signedIn(){return !!S}};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",start);else start();
})();
