/* XMM Code (code.xmm-ai.com): PC only. Login comes from xllm through /sync.html (no second login), chats sync to Supabase (xmm_projects, ids cc_*). */
(function(){"use strict";
var API="https://xllm-api-2.xbm-bayat.workers.dev",SB="https://kapvamkfrpzxnchoecju.supabase.co",KEY="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo";
var PROD=/\.xmm-ai\.com$/.test(location.hostname),SYNC=PROD?"https://xllm.xmm-ai.com/sync.html":"/sync.html",XLLM=PROD?"https://xllm.xmm-ai.com/":"/chat/";
var LS="xmm.code.chats",FIRST="xmm.code.first",d=document;
var $=function(s,r){return(r||d).querySelector(s)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function ls(k,df){try{var v=localStorage.getItem(k);return v==null?df:JSON.parse(v)}catch(e){return df}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function show(id){["boot","mob","login","app"].forEach(function(x){$("#"+x).hidden=x!==id})}
var PC=matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)").matches;
/* ---------- login bridge ---------- */
var fr,frP,tok=null,pend={};
function bridge(){return frP||(frP=new Promise(function(ok){fr=d.createElement("iframe");fr.hidden=true;fr.title="sync";fr.onload=function(){ok()};fr.onerror=function(){ok()};fr.src=SYNC;d.body.appendChild(fr)}))}
addEventListener("message",function(e){var m=e.data;if(!m||m.t!=="xmm-session"||!pend[m.id]||e.origin!==new URL(SYNC,location.href).origin)return;pend[m.id](m.s);delete pend[m.id]});
function session(){return bridge().then(function(){return new Promise(function(res){var id=Math.random().toString(36).slice(2);pend[id]=res;
 setTimeout(function(){if(pend[id]){delete pend[id];res(null)}},7000);try{fr.contentWindow.postMessage({t:"xmm-get",id:id},new URL(SYNC,location.href).origin)}catch(e){res(null)}})})}
function token(){if(tok&&tok.expires_at*1000-Date.now()>60000)return Promise.resolve(tok.access_token);
 return session().then(function(s){tok=s;if(!s){signedOut();throw new Error("signed out")}return s.access_token})}
function who(){try{var p=JSON.parse(atob(tok.access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))),m=p.user_metadata||{};return m.username||m.name||(p.email||"").split("@")[0]||"You"}catch(e){return"You"}}
function rest(path,o){o=o||{};return token().then(function(t){return fetch(SB+"/rest/v1/"+path,{method:o.m||"GET",headers:Object.assign({apikey:KEY,Authorization:"Bearer "+t,"Content-Type":"application/json"},o.h||{}),body:o.b}).then(function(r){if(!r.ok)throw new Error("sync "+r.status);return o.m&&o.m!=="GET"?null:r.json()})})}
/* ---------- chats (local copy + Supabase) ---------- */
var chats=ls(LS,[]),cur=null,busy=null,dirty={},pushT,sel=null,tab="code",panelOn=false;
function save(){put(LS,chats)}
function stat(t){$("#sst").textContent=t}
function touch(c){c.u=Date.now();dirty[c.id]=1;save();clearTimeout(pushT);pushT=setTimeout(push,1500)}
function push(){var ids=Object.keys(dirty);dirty={};stat("Syncing…");Promise.all(ids.map(function(id){var c=chats.filter(function(x){return x.id===id})[0];if(!c)return;
 return rest("xmm_projects?on_conflict=user_id,id",{m:"POST",h:{Prefer:"resolution=merge-duplicates,return=minimal"},b:JSON.stringify({id:"cc_"+id,data:{kind:"code-chat",chat:c}})}).catch(function(){dirty[id]=1})})).then(function(){stat(Object.keys(dirty).length?"Sync paused":"Synced")})}
function pull(){return rest("xmm_projects?select=id,data&id=like.cc_*&order=updated_at.desc&limit=50").then(function(rows){var by={},seen={};chats.forEach(function(c){by[c.id]=c});
 rows.forEach(function(r){var c=r.data&&r.data.chat;if(!c||!c.id)return;seen[c.id]=1;var l=by[c.id];if(!l||(c.u||0)>(l.u||0))by[c.id]=c});
 chats=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return(b.u||0)-(a.u||0)});save();chats.forEach(function(c){if(!seen[c.id])dirty[c.id]=1});if(Object.keys(dirty).length)push();stat("Synced")})}
function del(id){chats=chats.filter(function(c){return c.id!==id});save();delete dirty[id];rest("xmm_projects?id=eq.cc_"+encodeURIComponent(id),{m:"DELETE"}).catch(function(){});if(cur&&cur.id===id)cur=null}
/* ---------- model ---------- */
var SYS="You are XMM Code, a fast coding assistant inside the XMM Code app, made by XMM AI. Never greet the user and never say 'how can I help you'; answer the request directly. For every file, put its file name on its own line (like **index.html**) and then the complete file in a fenced code block. Keep the text outside the code short.";
function ask(c,onText){var ac=new AbortController();busy={ac:ac};
 var ms=[{role:"system",content:SYS}].concat(c.m.filter(function(m){return m.c}).map(function(m){return{role:m.r,content:m.c}}));
 return fetch(API,{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:ms,stream:true,xmm_mode:"code",xmm_search:false,temperature:.3,max_tokens:16000})}).then(function(r){
  if(!r.ok)throw new Error(r.status===503?"Servers are busy. Try again in a minute.":"Request failed ("+r.status+")");
  var rd=r.body.getReader(),dec=new TextDecoder(),buf="",out="";
  return(function loop(){return rd.read().then(function(x){if(x.done)return out;buf+=dec.decode(x.value,{stream:true});var i;
   while((i=buf.indexOf("\n"))>=0){var l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(l.indexOf("data:")!==0)continue;l=l.slice(5).trim();if(l==="[DONE]")continue;
    try{var j=JSON.parse(l),dl=j.choices&&j.choices[0]&&j.choices[0].delta;if(dl&&dl.content){out+=dl.content;onText(out)}}catch(e){}}return loop()})})()})}
/* ---------- rendering ---------- */
function md(t){var h="";String(t).split("```").forEach(function(p,i){if(i%2){var n=p.indexOf("\n"),lang=n<0?p:p.slice(0,n).trim();h+='<div class="cb"><div class="ch"><span>'+esc(lang||"code")+'</span><button type="button" data-a="cc">Copy</button></div><pre><code>'+esc(n<0?"":p.slice(n+1).replace(/\n$/,""))+"</code></pre></div>"}
 else if(p.trim())h+="<p>"+esc(p.trim()).replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\n{2,}/g,"</p><p>").replace(/\n/g,"<br>")+"</p>"});return h}
var EXT={html:"index.html",css:"styles.css",javascript:"script.js",js:"script.js",python:"main.py",py:"main.py",json:"data.json"};
function filesOf(c){var map={},order=[],n=0;(c?c.m:[]).forEach(function(m){if(m.r!=="assistant")return;var p=m.c.split("```");
 for(var i=1;i<p.length;i+=2){var nl=p[i].indexOf("\n");if(nl<0)continue;var lang=p[i].slice(0,nl).trim().toLowerCase(),code=p[i].slice(nl+1).replace(/\n$/,""),b=(p[i-1].trim().split("\n").pop()||""),name=null;
  var mm=b.length<90&&/([\w.\-\/]+\.[A-Za-z][A-Za-z0-9]{0,5})\b/.exec(b);if(mm)name=mm[1];
  if(!name){var f=/^(?:\/\/|#|<!--|\/\*)\s*([\w.\-\/]+\.[A-Za-z][A-Za-z0-9]{0,5})/.exec(code);name=f?f[1]:(EXT[lang]||"snippet"+(++n)+"."+(lang||"txt"))}
  if(!map[name])order.push(name);map[name]={name:name,code:code}}});return order.map(function(k){return map[k]})}
function title(c){return c.title||"New chat"}
function drawList(){var q=($("#q").value||"").toLowerCase();$("#list").innerHTML=chats.filter(function(c){return!q||title(c).toLowerCase().indexOf(q)>-1}).map(function(c){
 return'<div class="row'+(cur&&cur.id===c.id?" on":"")+'"><button class="o" type="button" data-a="open" data-v="'+c.id+'">'+esc(title(c))+'</button><button class="x" type="button" data-a="del" data-v="'+c.id+'" aria-label="Delete">✕</button></div>'}).join("")}
function drawMsgs(){var has=cur&&cur.m.length;$("#empty").hidden=!!has;$("#msgs").hidden=!has;$("#ttl").textContent=has?title(cur):"";
 $("#msgs").innerHTML=has?cur.m.map(function(m){return m.r==="user"?'<div class="m u"><div>'+esc(m.c)+"</div></div>":'<div class="m a">'+(m.err?'<p class="err">'+esc(m.err)+"</p>":md(m.c||"…"))+"</div>"}).join(""):"";
 var st=$("#stage");st.scrollTop=st.scrollHeight;drawPanel()}
function previewDoc(fs,f){var h=f.code;fs.forEach(function(x){if(/\.css$/.test(x.name))h=h.replace(new RegExp('<link[^>]*href=["\']'+x.name.replace(/[.\/]/g,"\\$&")+'["\'][^>]*>',"i"),"<style>"+x.code+"</style>");
 if(/\.js$/.test(x.name))h=h.replace(new RegExp('<script[^>]*src=["\']'+x.name.replace(/[.\/]/g,"\\$&")+'["\'][^>]*></script>',"i"),function(){return"<script>"+x.code.replace(/<\/script/gi,"<\\/script")+"<\/script>"})});return h}
function drawPanel(){var fs=filesOf(cur);$("#ptb").hidden=!fs.length;if(!fs.length){setPanel(false);return}if(!sel||!fs.some(function(f){return f.name===sel}))sel=(fs.filter(function(x){return/\.html?$/i.test(x.name)})[0]||fs[fs.length-1]).name;
 var f=fs.filter(function(x){return x.name===sel})[0],pv=fs.filter(function(x){return/\.(html?|svg)$/i.test(x.name)})[0],canP=!!pv;if(!canP)tab="code";
 $('[data-t="preview"]').disabled=!canP;d.querySelectorAll(".tabs button").forEach(function(b){b.classList.toggle("on",b.dataset.t===tab)});
 $("#tree").innerHTML='<div class="lbl">Files</div>'+fs.map(function(x){return'<button type="button" data-a="file" data-v="'+esc(x.name)+'" class="'+(x.name===sel?"on":"")+'">'+esc(x.name)+"</button>"}).join("");
 var v=$("#view");if(tab==="preview"&&canP){var fi=v.querySelector("iframe"),doc=previewDoc(fs,pv);if(!fi||fi.__d!==doc){v.innerHTML="";fi=d.createElement("iframe");fi.setAttribute("sandbox","allow-scripts allow-modals");fi.title="Preview";fi.srcdoc=doc;fi.__d=doc;v.appendChild(fi)}}
 else v.innerHTML="<pre>"+esc(f.code)+"</pre>"}
function setPanel(on){panelOn=on;$("#app").classList.toggle("pn",on)}
/* ---------- send ---------- */
function setBusy(b){var g=$("#go");g.classList.toggle("stop",b);g.textContent=b?"■":"↑";g.setAttribute("aria-label",b?"Stop":"Send")}
function send(text){text=text.trim();if(!text||busy)return;
 if(!cur){cur={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),u:Date.now(),title:text.slice(0,44),m:[]};chats.unshift(cur)}
 cur.m.push({r:"user",c:text});var a={r:"assistant",c:""};cur.m.push(a);touch(cur);setBusy(true);drawList();drawMsgs();var c=cur,raf=0;
 ask(c,function(t){a.c=t;if(!raf)raf=requestAnimationFrame(function(){raf=0;if(cur===c){drawMsgs();if(filesOf(c).length&&!panelOn)setPanel(true)}})})
 .then(function(t){a.c=t||a.c},function(e){if(e&&e.name==="AbortError")return;a.err=(e&&e.message)||"Something went wrong";if(!a.c)a.c=""}).then(function(){
  busy=null;setBusy(false);if(!a.c&&!a.err)c.m.pop();touch(c);if(cur===c){drawMsgs();if(filesOf(c).length)setPanel(true)}drawList()})}
/* ---------- events ---------- */
d.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a,v=b.dataset.v;
 if(a==="new"){if(busy)busy.ac.abort();cur=null;sel=null;setPanel(false);drawList();drawMsgs();$("#in").focus()}
 else if(a==="open"){if(busy)busy.ac.abort();cur=chats.filter(function(c){return c.id===v})[0]||null;sel=null;drawList();drawMsgs();if(filesOf(cur).length)setPanel(true)}
 else if(a==="del")del(v),drawList(),drawMsgs();
 else if(a==="find"){var q=$("#q");q.hidden=!q.hidden;if(!q.hidden)q.focus()}
 else if(a==="panel")setPanel(!panelOn);
 else if(a==="file"){sel=v;drawPanel()}
 else if(a==="cc"){navigator.clipboard&&navigator.clipboard.writeText(b.closest(".cb").querySelector("code").textContent);b.textContent="Copied";setTimeout(function(){b.textContent="Copy"},1200)}
 else if(a==="copy"){var f=filesOf(cur).filter(function(x){return x.name===sel})[0];if(f&&navigator.clipboard)navigator.clipboard.writeText(f.code)}
 else if(a==="dl"){var g=filesOf(cur).filter(function(x){return x.name===sel})[0];if(g){var l=d.createElement("a");l.href=URL.createObjectURL(new Blob([g.code],{type:"text/plain"}));l.download=g.name.split("/").pop();l.click();setTimeout(function(){URL.revokeObjectURL(l.href)},2000)}}});
d.querySelector(".tabs").addEventListener("click",function(e){var b=e.target.closest("button");if(b&&!b.disabled){tab=b.dataset.t;drawPanel()}});
$("#q").addEventListener("input",drawList);
$("#comp").addEventListener("submit",function(e){e.preventDefault();if(busy){busy.ac.abort();return}var t=$("#in");var v=t.value;t.value="";t.style.height="auto";send(v)});
$("#in").addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#comp").requestSubmit()}});
$("#in").addEventListener("input",function(){this.style.height="auto";this.style.height=Math.min(this.scrollHeight,200)+"px"});
/* ---------- start ---------- */
var poll=0;
function signedOut(){show("login");if(!poll)poll=setInterval(function(){session().then(function(s){if(s){clearInterval(poll);poll=0;tok=s;boot()}})},2500)}
$("#lgo").onclick=function(){window.open(XLLM,"_blank");$("#lmsg").textContent="Waiting for you to sign in…"};
function enter(){show("app");$("#me").textContent=(who()[0]||"X").toUpperCase();drawList();drawMsgs();$("#in").focus()}
function boot(){var first=!ls(FIRST,0),t0=Date.now(),bar=$("#boot .bar i");if(first||!chats.length){show("boot");bar.style.width="14%"}else enter();
 session().then(function(s){if(!s){signedOut();return}tok=s;bar.style.width="50%";stat("Syncing…");
  return pull().catch(function(){stat("Sync paused")}).then(function(){bar.style.width="92%";return new Promise(function(r){setTimeout(r,first?Math.max(0,1500-(Date.now()-t0)):0)})}).then(function(){put(FIRST,1);bar.style.width="100%";setTimeout(enter,first?250:0)})})}
if(!PC)show("mob");else boot();
})();
