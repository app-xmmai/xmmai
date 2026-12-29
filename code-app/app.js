/* XMM Code (code.xmm-ai.com): PC only. Login comes from xmmgpt through /sync.html (no second login), chats sync to Supabase (xmm_projects, ids cc_*). */
(function(){"use strict";
var API="https://xllm-api-2.xbm-bayat.workers.dev",SB="https://kapvamkfrpzxnchoecju.supabase.co",KEY="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo";
var PROD=/\.xmm-ai\.com$/.test(location.hostname),SYNC=PROD?"https://www.xmm-ai.com/sync.html":"/sync.html",XMMGPT=PROD?"https://www.xmm-ai.com/":"/chat/";
var LS="xmm.code.chats",FIRST="xmm.code.first",d=document;
var $=function(s,r){return(r||d).querySelector(s)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function ls(k,df){try{var v=localStorage.getItem(k);return v==null?df:JSON.parse(v)}catch(e){return df}}
var NOI=function(k,v){return k==="i"?undefined:v};
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v,NOI))}catch(e){}}
function show(id){["boot","mob","inst","login","app"].forEach(function(x){$("#"+x).hidden=x!==id})}
var PC=matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)").matches;
/* ---------- login bridge ---------- */
var fr,frP,tok=null,pend={};
function bridge(){return frP||(frP=new Promise(function(ok){fr=d.createElement("iframe");fr.hidden=true;fr.title="sync";fr.onload=function(){ok()};fr.onerror=function(){ok()};fr.src=SYNC;d.body.appendChild(fr)}))}
addEventListener("message",function(e){var m=e.data;if(!m||m.t!=="xmm-session"||!pend[m.id]||e.origin!==new URL(SYNC,location.href).origin)return;pend[m.id](m.s);delete pend[m.id]});
function host(){try{return window.parent!==window&&parent.XMMACC&&parent.XMMACC.token?parent.XMMACC:null}catch(e){return null}}
function session(){var h=host();if(h)return h.token().then(function(t){var p=JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));return{access_token:t,expires_at:p.exp}},function(){return null});return bridge().then(function(){return new Promise(function(res){var id=Math.random().toString(36).slice(2);pend[id]=res;
 setTimeout(function(){if(pend[id]){delete pend[id];res(null)}},7000);try{fr.contentWindow.postMessage({t:"xmm-get",id:id},new URL(SYNC,location.href).origin)}catch(e){res(null)}})})}
function inApp(){var h=host();return!!(h&&h.signedIn)}
function token(){if(tok&&tok.expires_at*1000-Date.now()>60000)return Promise.resolve(tok.access_token);
 return session().then(function(s){tok=s;if(!s){if(!inApp())signedOut();throw new Error("signed out")}return s.access_token})}
function who(){var h=host();if(h&&h.user)return h.user;try{var p=JSON.parse(atob(tok.access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))),m=p.user_metadata||{};return m.username||m.name||(p.email||"").split("@")[0]||"You"}catch(e){return"You"}}
function rest(path,o){o=o||{};return token().then(function(t){return fetch(SB+"/rest/v1/"+path,{method:o.m||"GET",headers:Object.assign({apikey:KEY,Authorization:"Bearer "+t,"Content-Type":"application/json"},o.h||{}),body:o.b}).then(function(r){if(!r.ok)throw new Error("sync "+r.status);return o.m&&o.m!=="GET"?null:r.json()})})}
/* ---------- chats (local copy + Supabase) ---------- */
var chats=ls(LS,[]),cur=null,busy=null,dirty={},pushT,sel=null,tab="code",panelOn=false;
function save(){put(LS,chats)}
function stat(t){$("#sst").textContent=t}
function touch(c){c.u=Date.now();dirty[c.id]=1;save();clearTimeout(pushT);pushT=setTimeout(push,1500)}
function push(){var ids=Object.keys(dirty);dirty={};stat("Syncing…");Promise.all(ids.map(function(id){var c=chats.filter(function(x){return x.id===id})[0];if(!c)return;
 return rest("xmm_projects?on_conflict=user_id,id",{m:"POST",h:{Prefer:"resolution=merge-duplicates,return=minimal"},b:JSON.stringify({id:"cc_"+id,data:JSON.parse(JSON.stringify({kind:"code-chat",chat:c},NOI))})}).catch(function(){dirty[id]=1})})).then(function(){stat(Object.keys(dirty).length?"Sync paused":"Synced")})}
function pull(){return rest("xmm_projects?select=id,data&id=like.cc_*&order=updated_at.desc&limit=50").then(function(rows){var by={},seen={};chats.forEach(function(c){by[c.id]=c});
 rows.forEach(function(r){var c=r.data&&r.data.chat;if(!c||!c.id)return;seen[c.id]=1;var l=by[c.id];if(!l||(c.u||0)>(l.u||0))by[c.id]=c});
 chats=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return(b.u||0)-(a.u||0)});save();chats.forEach(function(c){if(!seen[c.id])dirty[c.id]=1});if(Object.keys(dirty).length)push();stat("Synced")})}
function del(id){chats=chats.filter(function(c){return c.id!==id});save();delete dirty[id];rest("xmm_projects?id=eq.cc_"+encodeURIComponent(id),{m:"DELETE"}).catch(function(){});if(cur&&cur.id===id)cur=null}
/* ---------- model ---------- */
var SYS="You are XMM AI 1.6 Star Code, the coding mode of XMM AI, made by XMM AI. You focus on programming: writing, fixing, explaining and reviewing code. Never greet the user and never say 'how can I help you'; answer the request directly. Before answering, check the code for bugs, missing imports and unhandled errors. When fixing a bug, state the cause in one line. Give complete working files, not fragments. For every file, put its file name on its own line (like **index.html**) and then the complete file in a fenced code block. Keep the text outside the code short.";
var MODELS=[["auto","XMM AI 1.6 Star Code","Focused on coding"]],mdl=ls("xmm.code.model",{k:"auto"}),cat=(ls("xmm.code.cat",{})||{}).list||[],OLD="https://xmmai.xbm-bayat.workers.dev",TXT="openai/gpt-oss-120b",VIS="qwen/qwen3.8-27b";
if(mdl.k!=="pick")mdl={k:"auto"};
function mlabel(){if(mdl.k==="pick")return mdl.disp||mdl.name;var m=MODELS.filter(function(x){return x[0]===mdl.k})[0];return(m||MODELS[0])[1]}
function drawModel(){$("#mb b").textContent=mlabel()}
function msgsOf(c){var list=c.m.filter(function(m){return(m.c||m.d)&&!m.err});return[{role:"system",content:SYS}].concat(list.map(function(m,i){var t=String(m.c||"")+(m.d||"");
 return{role:m.r,content:m.i&&m.i.length&&i===list.length-1?[{type:"text",text:t}].concat(m.i.map(function(u){return{type:"image_url",image_url:{url:u}}})):t}}))}
function stream(url,body,ac,onText){return fetch(url,{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){
  if(!r.ok)throw new Error(r.status===503?"Servers are busy. Try again in a minute.":"Request failed ("+r.status+")");
  var rd=r.body.getReader(),dec=new TextDecoder(),buf="",out="";
  return(function loop(){return rd.read().then(function(x){if(x.done){if(!out)throw new Error("Empty answer");return out}buf+=dec.decode(x.value,{stream:true});var i;
   while((i=buf.indexOf("\n"))>=0){var l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(l.indexOf("data:")!==0)continue;l=l.slice(5).trim();if(l==="[DONE]")continue;
    try{var j=JSON.parse(l),dl=j.choices&&j.choices[0]&&j.choices[0].delta;if(dl&&dl.content){out+=dl.content;onText(out)}}catch(e){}}return loop()})})()})}
function ask(c,onText){var ac=new AbortController();busy={ac:ac};var ms=msgsOf(c),vis=Array.isArray(ms[ms.length-1].content),
 base={messages:ms,stream:true,temperature:.2,max_tokens:16000},main=function(extra){return stream(API,Object.assign({xmm_mode:"code",xmm_search:false},base,extra||{}),ac,onText)};
 if(mdl.k==="pick"&&(!vis||/^gemini|^qwen/.test(mdl.id))){var o={model:mdl.id,xmm_pick:mdl.id,xmm_prov:mdl.prov||"",xmm_name:mdl.disp||mdl.name,xmm_co:mdl.disp?"XMM AI":(mdl.co||""),xmm_strict:true};if(/^gemini|gpt-oss/.test(mdl.id))o.reasoning_effort="high";return main(o)}
 return main(vis?{model:VIS}:{})}
/* ---------- model menu ---------- */
function catLoad(){return fetch(API+"/models").then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(j){if(!j)return cat;var no=/omni|banana|nano|embed|whisper|tts|speech|audio|image|imagen|flux|diffusion|sdxl|stable|dall|veo|video|lyria|rerank|moderation|guard|ocr|transcri|-live|translate|robotics|aqa|computer-use/i,out=[];
 (j.gemini||[]).forEach(function(m){if(m&&m.id&&!no.test(m.id))out.push({prov:"gemini",id:m.id,name:m.name||m.id,co:"Google"})});(j.groq||[]).forEach(function(m){if(m&&m.id&&!no.test(m.id))out.push({prov:"groq",id:m.id,name:m.name||String(m.id).split("/").pop(),co:m.co||"Groq"})});
 if(out.length){out.sort(function(a,b){return a.prov===b.prov?a.name.localeCompare(b.name):(a.prov==="gemini"?-1:1)});cat=out;put("xmm.code.cat",{list:out})}return cat})}
var CK='<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>';
function drawMenu(q){q=(q||"").toLowerCase();var h="",any=0,row=function(k,n,sub,on){any=1;return'<button type="button" class="it" data-k="'+esc(k)+'"><span><b>'+esc(n)+"</b><small>"+esc(sub)+"</small></span>"+(on?CK:"")+"</button>"};
 var base=MODELS.filter(function(m){return!q||m[1].toLowerCase().indexOf(q)>-1}).map(function(m){return row(m[0],m[1],m[2],mdl.k===m[0])}).join("");if(base)h+='<div class="lbl">XMM AI</div>'+base;var fk=(window.XMM_FAKE||[]).map(function(m,i){return[m,i]}).filter(function(x){return!q||x[0][0].toLowerCase().indexOf(q)>-1});if(fk.length){any=1;h+='<div class="lbl">Grok, Claude, GPT</div>'+fk.map(function(x){return'<button type="button" class="it" data-k="f'+x[1]+'"><i class="mi">'+(window.XMM_ICONS[x[0][1]]||"")+'</i><span><b>'+esc(x[0][0])+"</b></span>"+(mdl.k==="pick"&&mdl.disp===x[0][0]?CK:"")+"</button>"}).join("")}
 var H=null;try{H=window.parent!==window&&parent.XMM_MODELS?parent.XMM_MODELS():null}catch(e){}
 if(H){h=base?'<div class="lbl">XMM AI</div>'+base.replace(/<button([^>]*)><span>/,'<button$1><i class="mi"><img src="/favicon-48x48.png" alt=""></i><span>'):"";any=!!base;var lc="";
  H.forEach(function(m){if(q&&(m.name+" "+m.id).toLowerCase().indexOf(q)<0)return;any=1;var g=/^groq/.test(m.id)?"Groq":"Google Gemini";if(g!==lc){lc=g;h+='<div class="lbl">'+g+"</div>"}
   h+='<button type="button" class="it" data-k="h'+esc(m.id)+'"><i class="mi">'+m.icon+'</i><span><b>'+esc(m.name)+"</b><small>"+esc(m.sub)+"</small></span>"+(mdl.k==="pick"&&mdl.id===m.id?CK:"")+"</button>"})}
 var last="";(H?[]:cat).forEach(function(m,i){if(q&&(m.name+" "+m.id).toLowerCase().indexOf(q)<0)return;if(m.prov!==last){last=m.prov;h+='<div class="lbl">'+(m.prov==="gemini"?"Google Gemini":"Groq")+"</div>"}h+=row("c"+i,m.name,m.co+" · "+m.id,mdl.k==="pick"&&mdl.id===m.id)});
 $("#mp .ls").innerHTML=any?h:'<div class="em">No models found</div>'}
function openMenu(){var p=$("#mp");if(!p.hidden){p.hidden=true;return}p.innerHTML='<input type="search" placeholder="Search models" aria-label="Search models" autocomplete="off"><div class="ls"></div>';p.hidden=false;
 var r=$("#mb").getBoundingClientRect();p.style.left=Math.max(8,Math.min(r.right-300,innerWidth-308))+"px";p.style.bottom=(innerHeight-r.top+8)+"px";drawMenu();
 p.querySelector("input").oninput=function(){drawMenu(this.value)};if(!cat.length)p.querySelector(".ls").insertAdjacentHTML("beforeend",'<div class="em">Loading more models…</div>');
 catLoad().then(function(){if(!p.hidden)drawMenu(p.querySelector("input").value)})}
$("#mb").addEventListener("click",function(e){e.stopPropagation();openMenu()});
$("#mp").addEventListener("click",function(e){var b=e.target.closest("[data-k]");if(!b)return;var k=b.dataset.k;if(/^c\d+$/.test(k)){var m=cat[+k.slice(1)];mdl={k:"pick",id:m.id,prov:m.prov,name:m.name,co:m.co}}else if(/^f\d+$/.test(k)){var f=(window.XMM_FAKE||[])[+k.slice(1)];mdl={k:"pick",id:f[2],prov:f[3],name:f[4],co:f[5],disp:f[0]}}else if(k.charAt(0)==="h"){var x=parent.XMM_MODELS().filter(function(m){return m.id===k.slice(1)})[0];mdl={k:"pick",id:x.id,prov:/^groq/.test(x.id)?"groq":"gemini",name:x.name,co:{gemini:"Google",openai:"OpenAI",meta:"Meta"}[x.co]||""}}else mdl={k:k};put("xmm.code.model",mdl);drawModel();$("#mp").hidden=true});
d.addEventListener("click",function(e){if(!e.target.closest("#mp"))$("#mp").hidden=true});d.addEventListener("keydown",function(e){if(e.key==="Escape")$("#mp").hidden=true});
/* ---------- uploads ---------- */
var atts=[];
function drawAtts(){$("#atts").innerHTML=atts.map(function(a,i){return'<div class="at">'+(a.img?'<img src="'+a.img+'" alt="">':"")+"<span>"+esc(a.name)+'</span><button type="button" data-a="unatt" data-v="'+i+'" aria-label="Remove"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'}).join("")}
function addFiles(list){Array.prototype.slice.call(list,0,8-atts.length).forEach(function(f){
 if(/^image\//.test(f.type)){var im=new Image();im.onload=function(){var k=Math.min(1,1280/Math.max(im.width,im.height)),c=d.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);atts.push({name:f.name,img:c.toDataURL("image/jpeg",.82)});drawAtts()};im.src=URL.createObjectURL(f)}
 else if(f.size<=400000)f.text().then(function(t){if(t.indexOf("\u0000")>-1){alert(f.name+" is not a text or code file.");return}atts.push({name:f.name,text:t.slice(0,40000)});drawAtts()});else alert(f.name+" is too large (max 400 KB).")})}
$("#att").addEventListener("click",function(){$("#file").click()});$("#file").addEventListener("change",function(){addFiles(this.files);this.value=""});
d.addEventListener("paste",function(e){if(e.clipboardData&&e.clipboardData.files.length){e.preventDefault();addFiles(e.clipboardData.files)}});
d.addEventListener("dragover",function(e){e.preventDefault()});d.addEventListener("drop",function(e){e.preventDefault();if(e.dataTransfer.files.length)addFiles(e.dataTransfer.files)});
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
 $("#msgs").innerHTML=has?cur.m.map(function(m){return m.r==="user"?'<div class="m u">'+((m.f&&m.f.length)?'<div class="fl">'+m.f.map(function(n){return"<span>"+esc(n)+"</span>"}).join("")+"</div>":"")+(m.c?"<div>"+esc(m.c)+"</div>":"")+"</div>":'<div class="m a">'+(m.b?'<div class="bhead"><i>'+BI[m.b]+"</i><b>"+m.b+"</b></div>":"")+(m.err?'<p class="err">'+esc(m.err)+"</p>":md((m.v!=null?String(m.c||"").slice(0,m.v):m.c)||"…"))+"</div>"}).join(""):"";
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
function setBusy(b){var g=$("#go");g.classList.toggle("stop",b);g.setAttribute("aria-label",b?"Stop":"Send")}
function send(text){text=text.trim();if((!text&&!atts.length)||busy)return;
 if(!cur){cur={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),u:Date.now(),title:(text||atts[0].name).slice(0,44),m:[]};chats.unshift(cur)}
 var um={r:"user",c:text},im=atts.filter(function(x){return x.img}),dc=atts.filter(function(x){return!x.img});
 if(atts.length)um.f=atts.map(function(x){return x.name});if(im.length)um.i=im.map(function(x){return x.img});if(dc.length)um.d=dc.map(function(x){return"\n\nAttached file "+x.name+":\n```\n"+x.text+"\n```"}).join("");
 atts=[];drawAtts();cur.m.push(um);var a={r:"assistant",c:""};cur.m.push(a);touch(cur);setBusy(true);drawList();drawMsgs();var c=cur,raf=0;
 var rv=mkReveal(a,c,null);ask(c,function(t){a.c=t;rv.feed();if(cur===c&&filesOf(c).length&&!panelOn)setPanel(true)})
 .then(function(t){a.c=t||a.c;rv.feed();return rv.finish()},function(e){if(e&&e.name==="AbortError")return;a.err=(e&&e.message)||"Something went wrong";if(!a.c)a.c=""}).then(function(){
  rv.stop();busy=null;setBusy(false);c.m.forEach(function(m){delete m.i});if(!a.c&&!a.err)c.m.pop();touch(c);if(cur===c){drawMsgs();if(filesOf(c).length)setPanel(true)}drawList()})}

/* ---------- v1133: progressive reveal (every 0.3 s) + Multi Brain (Gemini and Groq at once) ---------- */
var BI={Gemini:'<svg viewBox="0 0 24 24"><defs><linearGradient id="bgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#a66bff"/></linearGradient></defs><path fill="url(#bgg)" d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z"/></svg>',Groq:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f55036"/><path d="M13 5l-5 8h3.5L10.5 19l5.5-8h-3.5z" fill="#fff"/></svg>'};
function mkReveal(m,c,ac){var timer=0,fin=false,res=null;
 function ends(){var re=/\S+\s*/g,p=[],x,t=String(m.c||"");while((x=re.exec(t)))p.push(x.index+x[0].length);return p}
 function stop(){if(timer){clearInterval(timer);timer=0}delete m.v;if(res){var r=res;res=null;r()}}
 function tick(){if(ac&&ac.signal.aborted)return stop();var p=ends();if(!fin)p.pop();var n=0;p.forEach(function(e){if(e<=(m.v||0))n++});var back=p.length-n;
  if(back<=0){if(fin)stop();return}
  m.v=p[Math.min(p.length,n+Math.max(3,Math.ceil(back/4)))-1];if(cur===c)drawMsgs();if(fin&&m.v>=String(m.c||"").length)stop()}
 return{feed:function(){if(!timer){m.v=m.v||0;timer=setInterval(tick,300);tick()}},finish:function(){fin=true;return new Promise(function(r){if(!timer)return r();res=r;tick()})},stop:stop}}
function brainOpen(){if(busy)return;var o=d.createElement("div");o.id="brw";
 o.innerHTML='<div class="bwc"><h3>Multi Brain</h3><p>Ask Gemini and Groq at the same time.</p><textarea rows="4" placeholder="Ask both\u2026"></textarea><div class="bwr"><span class="bch"><i>'+BI.Gemini+'</i>Gemini</span><span class="bch"><i>'+BI.Groq+'</i>Groq</span><span class="gr"></span><button type="button" class="bx">Cancel</button><button type="button" class="bgo">Ask both</button></div></div>';
 d.body.appendChild(o);var t=o.querySelector("textarea");t.value=$("#in").value;
 function close(){o.remove()}function go(){var v=t.value.trim();if(!v)return;$("#in").value="";close();multiBrain(v)}
 o.querySelector(".bgo").onclick=go;o.querySelector(".bx").onclick=close;o.addEventListener("mousedown",function(e){if(e.target===o)close()});
 t.addEventListener("keydown",function(e){if(e.key==="Escape")close();if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}});setTimeout(function(){t.focus()},40)}
function multiBrain(text){if(busy)return;
 if(!cur){cur={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),u:Date.now(),title:text.slice(0,44),m:[]};chats.unshift(cur)}
 cur.m.push({r:"user",c:text});var c=cur,ms=msgsOf(c),ac=new AbortController();busy={ac:ac};
 var g={r:"assistant",c:"",b:"Gemini"},q={r:"assistant",c:"",b:"Groq"};c.m.push(g,q);touch(c);setBusy(true);drawList();drawMsgs();
 var base={messages:ms,stream:true,temperature:.3,max_tokens:16000};
 function run(m,url,body){var rv=mkReveal(m,c,ac);return stream(url,body,ac,function(t){m.c=t;rv.feed()}).then(function(t){m.c=t||m.c;rv.feed();return rv.finish()},function(e){rv.stop();if(e&&e.name==="AbortError")return;m.err=(e&&e.message)||"Something went wrong"}).then(function(){rv.stop()})}
 Promise.all([run(g,API,Object.assign({xmm_mode:"code",xmm_search:false,model:"gemini-3.8-flash",xmm_pick:"gemini-3.8-flash",xmm_prov:"gemini",xmm_name:"Gemini",xmm_strict:true,reasoning_effort:"high"},base)),
  run(q,OLD,Object.assign({model:TXT,reasoning_effort:"high"},base,{max_tokens:6000}))]).then(function(){
  busy=null;setBusy(false);c.m=c.m.filter(function(m){return m.r==="user"||m.c||m.err});touch(c);if(cur===c){drawMsgs();if(filesOf(c).length)setPanel(true)}drawList()})}
/* ---------- events ---------- */
d.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a,v=b.dataset.v;
 if(a==="new"){if(busy)busy.ac.abort();cur=null;sel=null;setPanel(false);drawList();drawMsgs();$("#in").focus()}
 else if(a==="open"){if(busy)busy.ac.abort();cur=chats.filter(function(c){return c.id===v})[0]||null;sel=null;drawList();drawMsgs();if(filesOf(cur).length)setPanel(true)}
 else if(a==="del")del(v),drawList(),drawMsgs();
 else if(a==="unatt"){atts.splice(+v,1);drawAtts()}
 else if(a==="panel")setPanel(!panelOn);
 else if(a==="file"){sel=v;drawPanel()}
 else if(a==="cc"){navigator.clipboard&&navigator.clipboard.writeText(b.closest(".cb").querySelector("code").textContent);b.textContent="Copied";setTimeout(function(){b.textContent="Copy"},1200)}
 else if(a==="copy"){var f=filesOf(cur).filter(function(x){return x.name===sel})[0];if(f&&navigator.clipboard)navigator.clipboard.writeText(f.code)}
 else if(a==="dl"){var g=filesOf(cur).filter(function(x){return x.name===sel})[0];if(g){var l=d.createElement("a");l.href=URL.createObjectURL(new Blob([g.code],{type:"text/plain"}));l.download=g.name.split("/").pop();l.click();setTimeout(function(){URL.revokeObjectURL(l.href)},2000)}}});
d.querySelector(".tabs").addEventListener("click",function(e){var b=e.target.closest("button");if(b&&!b.disabled){tab=b.dataset.t;drawPanel()}});
$("#q").addEventListener("input",drawList);
$("#mbr").addEventListener("click",brainOpen);
$("#comp").addEventListener("submit",function(e){e.preventDefault();if(busy){busy.ac.abort();return}var t=$("#in");var v=t.value;t.value="";t.style.height="auto";send(v)});
$("#in").addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#comp").requestSubmit()}});
$("#in").addEventListener("input",function(){this.style.height="auto";this.style.height=Math.min(this.scrollHeight,200)+"px"});
/* ---------- resizable menus ---------- */
(function(){var app=$("#app"),W=ls("xmm.code.w",{});function apply(){if(W.s)app.style.setProperty("--sw",W.s+"px");if(W.p)app.style.setProperty("--pw",W.p+"px")}apply();
 function wire(id,key,get,min,max){var h=$(id);h.addEventListener("pointerdown",function(e){e.preventDefault();h.setPointerCapture(e.pointerId);app.classList.add("rs");h.classList.add("on")});
  h.addEventListener("pointermove",function(e){if(!h.hasPointerCapture(e.pointerId))return;W[key]=Math.round(Math.max(min,Math.min(max(),get(e.clientX))));apply()});
  var end=function(e){if(!h.hasPointerCapture(e.pointerId))return;h.releasePointerCapture(e.pointerId);app.classList.remove("rs");h.classList.remove("on");put("xmm.code.w",W)};h.addEventListener("pointerup",end);h.addEventListener("pointercancel",end);
  h.addEventListener("dblclick",function(){delete W[key];app.style.removeProperty(key==="s"?"--sw":"--pw");put("xmm.code.w",W)})}
 wire("#rzs","s",function(x){return x-48},200,function(){return Math.min(520,innerWidth*.4)});
 wire("#rzp","p",function(x){return innerWidth-x},320,function(){return innerWidth*.75})})();
/* ---------- start ---------- */
var poll=0;
function signedOut(){show("login");if(!poll)poll=setInterval(function(){session().then(function(s){if(s){clearInterval(poll);poll=0;tok=s;boot()}})},2500)}
$("#lgo").onclick=function(){window.open(XMMGPT,"_blank");$("#lmsg").textContent="Waiting for you to sign in…"};
function enter(){show("app");$("#me").textContent=(who()[0]||"X").toUpperCase();drawModel();drawList();drawMsgs();$("#in").focus()}
function boot(){var first=!ls(FIRST,0),t0=Date.now(),bar=$("#boot .bar i");if(first||!chats.length){show("boot");bar.style.width="14%"}else enter();
 session().then(function(s){if(!s){if(inApp()){stat("Sync paused");enter()}else signedOut();return}tok=s;bar.style.width="50%";stat("Syncing…");
  return pull().catch(function(){stat("Sync paused")}).then(function(){bar.style.width="92%";return new Promise(function(r){setTimeout(r,first?Math.max(0,1500-(Date.now()-t0)):0)})}).then(function(){put(FIRST,1);bar.style.width="100%";setTimeout(enter,first?250:0)})})}
var STD=window.parent!==window||/XMMDesktop/.test(navigator.userAgent)||matchMedia("(display-mode:standalone)").matches||navigator.standalone;var dip=null;
if("serviceWorker" in navigator)navigator.serviceWorker.register("/code-app/sw.js",{scope:"/code-app/"}).catch(function(){});
addEventListener("beforeinstallprompt",function(e){e.preventDefault();dip=e});
(function(){var app=$("#app"),mb=$("#mbtn"),sc=$("#scrim");if(!app||!mb)return;
 function sb(x){app.classList.toggle("sb",x)}
 mb.onclick=function(){sb(!app.classList.contains("sb"))};if(sc)sc.onclick=function(){sb(false)};
 $("#side").addEventListener("click",function(e){if(e.target.closest(".row .o,.nc"))sb(false)})})();
if(PC&&!STD){show("inst");var b=$("#instbtn");b.onclick=function(){if(dip){dip.prompt()}else $("#insthint").textContent="Use your browser menu: Install XMM Code."};addEventListener("appinstalled",function(){$("#insthint").textContent="Installed. Open it from your apps."})}else boot();
})();
