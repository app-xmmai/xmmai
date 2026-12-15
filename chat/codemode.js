/* v1042 Code Mode: AI coding workspace (Gemini, strongest available). Uses the existing XMM worker (CFG.LLM_API) and XMM account state. */
(function(){"use strict";
var d=document,w=window,CFG=w.XMM_CONFIG||{},LS;try{LS=w.localStorage}catch(e){}
var KEY="xmm.codemode.v1",S={files:{},open:[],active:"",chat:[],name:"my-project",sel:"",model:"",busy:false,ctl:null,view:"ed",pv:false,errs:[],dirty:{},auto:true},root,pend=0;
function esc(s){return String(s==null?"":s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function $(s,r){return(r||root).querySelector(s)}
function toast(t){try{w.XMM_API.toast(t)}catch(e){}}
function save(){try{LS.setItem(KEY,JSON.stringify({files:S.files,open:S.open,active:S.active,chat:S.chat.slice(-40),name:S.name,auto:S.auto}))}catch(e){toast("Project too large to autosave. Download it as a ZIP.")}}
function load(){try{var o=JSON.parse(LS.getItem(KEY)||"null");if(o){S.files=o.files||{};S.open=o.open||[];S.active=o.active||"";S.chat=o.chat||[];S.name=o.name||S.name;S.auto=o.auto!==false}}catch(e){}}
function signedIn(){return !w.XMMACC||w.XMMACC.signedIn||!!(function(){try{return JSON.parse(LS.getItem("xmm5.auth")||"null")}catch(e){return null}})()}

/* ---------- syntax highlighting (no dependencies) ---------- */
var KW="abstract|as|async|await|break|case|catch|class|const|continue|def|default|del|do|elif|else|enum|except|export|extends|finally|fn|for|from|func|function|global|if|implements|import|in|interface|is|lambda|let|match|new|not|of|or|and|pass|private|public|raise|return|self|static|struct|super|switch|this|throw|try|type|typeof|var|void|while|with|yield|None|True|False|null|undefined|true|false|using|namespace|package|pub|impl|mut|use|where";
var RX={js:new RegExp("(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|(\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'|`(?:\\\\[\\s\\S]|[^`\\\\])*`)|\\b(\\d[\\d_.]*(?:e[+-]?\\d+)?)\\b|\\b("+KW+")\\b|([A-Za-z_$][\\w$]*)(?=\\()","g"),
py:new RegExp("(#[^\\n]*)|(\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*')|\\b(\\d[\\d_.]*)\\b|\\b("+KW+")\\b|([A-Za-z_]\\w*)(?=\\()","g"),
css:/(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#[0-9a-fA-F]{3,8}\b|-?\d[\d.]*(?:px|em|rem|%|vh|vw|s|ms|deg)?)|(@[\w-]+)|([\w-]+)(?=\s*:)/g,
html:/(<!--[\s\S]*?-->)|("[^"]*"|'[^']*')|(&\w+;)|(<\/?[A-Za-z][\w-]*)|(\s[\w:-]+)(?==)/g,
json:/(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"(?=\s*:))|("(?:\\.|[^"\\\n])*")|(-?\d[\d.eE+-]*)|\b(true|false|null)\b/g};
function lang(p){var e=(String(p).split(".").pop()||"").toLowerCase();if(/^(js|jsx|ts|tsx|mjs|cjs|java|c|cpp|cs|go|rs|php|kt|swift|dart)$/.test(e))return"js";if(/^(py|rb|sh|bash|yml|yaml|toml)$/.test(e))return"py";if(/^(css|scss|less)$/.test(e))return"css";if(/^(html|htm|xml|svg|vue)$/.test(e))return"html";if(e==="json")return"json";return"txt"}
function hl(code,l){if(l==="txt")return esc(code);var re=RX[l],out="",last=0,m;re.lastIndex=0;
 var cls={js:["c","s","n","k","f"],py:["c","s","n","k","f"],css:["c","s","n","k","f"],html:["c","s","a","t","a"],json:["c","a","s","n","k"]}[l];
 while((m=re.exec(code))){if(m[0]===""){re.lastIndex++;continue}out+=esc(code.slice(last,m.index));var g=1;while(g<m.length&&m[g]===undefined)g++;if(g>=m.length||m[g]===""){out+=esc(m[0])}else out+='<span class="tk-'+(cls[g-1]||"k")+'">'+esc(m[0])+"</span>";last=m.index+m[0].length}
 return out+esc(code.slice(last))}

/* ---------- model: strongest Gemini the XMM worker exposes ---------- */
var NOCHAT=/omni|banana|nano|embed|whisper|tts|speech|audio|image|imagen|flux|diffusion|veo|video|lyria|rerank|guard|ocr|transcri|-live|translate|robotics|aqa|computer-use|lite|learnlm|gemma/i;
function score(id){var v=(/gemini-(\d+(?:\.\d+)?)/.exec(id)||[0,0])[1]*1,s=v*100;if(/pro/.test(id))s+=1000;else if(/flash/.test(id))s+=300;if(/latest/.test(id))s+=50;if(/preview|exp/.test(id))s-=10;return s}
var ranked=null,MODELS=[];
var PREF=/carbon|gemini-?4/i;
function pickModels(){if(ranked)return Promise.resolve(ranked);var u=String(CFG.LLM_API||"").replace(/\/+$/,"");
 var cached=[];try{cached=((JSON.parse(LS.getItem("xmm.cat1")||"null")||{}).list||[]).filter(function(m){return m.prov==="gemini"||m.prov==="groq"})}catch(e){}
 function fin(list){var seen={},L=[];list.forEach(function(m){if(!m||!m.id||NOCHAT.test(m.id)||seen[m.id])return;seen[m.id]=1;L.push({id:m.id,name:m.name||m.id,prov:m.prov})});
  L.sort(function(a,b){var ag=a.prov==="gemini"?1:0,bg=b.prov==="gemini"?1:0;if(ag!==bg)return bg-ag;var ap=PREF.test(a.id+" "+a.name)?1:0,bp=PREF.test(b.id+" "+b.name)?1:0;if(ap!==bp)return bp-ap;return score(b.id)-score(a.id)});
  MODELS=L;var saved="";try{saved=LS.getItem("xmm.codemode.model")||""}catch(e){}
  var pick=L.filter(function(m){return m.id===saved})[0]||L.filter(function(m){return PREF.test(m.id+" "+m.name)})[0]||L[0];
  ranked=L.map(function(m){return m.id});if(pick){ranked=[pick.id].concat(ranked.filter(function(i){return i!==pick.id}))}S.model=ranked[0]||"";return ranked}
 if(!u)return Promise.resolve(fin(cached));
 var c=w.AbortController?new AbortController():null,tm=setTimeout(function(){c&&c.abort()},8000);
 return fetch(u+"/models",{signal:c?c.signal:undefined}).then(function(r){clearTimeout(tm);return r.json()}).then(function(j){return fin((j.gemini||[]).map(function(m){return{id:m.id||m,name:m.name,prov:"gemini"}}).concat((j.groq||[]).map(function(m){return{id:m.id||m,name:m.name,prov:"groq"}})))}).catch(function(){clearTimeout(tm);return fin(cached)})}
function prov(id){var m=MODELS.filter(function(x){return x.id===id})[0];return m?m.prov:"gemini"}
function setModel(id){if(!id)return;ranked=[id].concat((ranked||[]).filter(function(i){return i!==id}));S.model=id;try{LS.setItem("xmm.codemode.model",id)}catch(e){}hdr();toast("Model: "+((MODELS.filter(function(x){return x.id===id})[0]||{}).name||id))}

/* ---------- streaming through the existing XMM API ---------- */
async function stream(body,onText,signal){var r=await fetch(CFG.LLM_API||CFG.GROQ_PROXY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:signal});
 if(!r.ok)throw new Error("HTTP "+r.status);var full="",clean=function(){return full.replace(/<think>[\s\S]*?(<\/think>|$)/g,"")};
 if(!(r.headers.get("content-type")||"").includes("event-stream")){var j=await r.json();full=j.choices[0].message.content||""}
 else{var rd=r.body.getReader(),dec=new TextDecoder(),buf="";for(;;){var x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});var ls=buf.split("\n");buf=ls.pop();
  for(var i=0;i<ls.length;i++){if(ls[i].indexOf("data:")!==0)continue;try{var c=JSON.parse(ls[i].slice(5)).choices[0].delta.content;if(c){full+=c;onText(clean())}}catch(e){}}}}
 if(!clean().trim())throw new Error("empty");return clean()}
async function ask(messages,onText,signal){var ids=(await pickModels()).slice(0,3),base={messages:messages,stream:true,temperature:0.3,max_tokens:16000},err;
 for(var i=0;i<ids.length;i++){var pv=prov(ids[i]),extra={model:ids[i],xmm_pick:ids[i],xmm_prov:pv,xmm_name:ids[i],xmm_co:pv==="gemini"?"Google":"",reasoning_effort:"high"};
  if(i>0){S.model=ids[i];hdr()}
  try{return await stream(Object.assign({},base,extra),onText,signal)}catch(e){if(signal.aborted)throw e;err=e}}
 S.model=CFG.CODE_MODEL||"";hdr();try{return await stream(Object.assign({},base,{model:CFG.CODE_MODEL||CFG.TEXT_MODEL}),onText,signal)}catch(e){throw e||err}}

/* ---------- agent prompt + project context ---------- */
var SYS="You are XMM Code, an autonomous senior software engineer inside the XMM AI coding workspace. You can see the whole project and change it.\n"+
"RULES:\n- To create or change a file, output the COMPLETE new content in this exact format (never partial diffs, never placeholders like '...rest of file'):\n<file path=\"relative/path.ext\">\ncontent\n</file>\n- To delete a file: <delete path=\"relative/path.ext\"/>\n- Do not wrap file blocks in markdown fences. Outside file blocks write brief plain text: what you did and why, plus how to run it.\n- Fix root causes. When given runtime errors, find the bug in the project files and fix it.\n- For web projects keep index.html as the entry point and link local css/js with relative paths so the live preview works. Make UIs polished and responsive.\n- Preserve existing code style and behaviour unless asked to change it. Only touch files that need to change.\n- Think about the whole project: imports, names, and file paths must stay consistent across files.";
function ctx(){var names=Object.keys(S.files).sort(),tot=0,out="PROJECT: "+S.name+"\nFILES ("+names.length+"):\n"+names.join("\n")+"\n\n";
 if(S.errs.length)out+="PREVIEW ERRORS:\n"+S.errs.slice(-8).join("\n")+"\n\n";
 var order=names.slice().sort(function(a,b){return(b===S.active)-(a===S.active)});
 order.forEach(function(n){var c=S.files[n];if(c.length>40000||/\.(png|jpe?g|gif|webp|ico|woff2?|ttf|zip|pdf|mp[34])$/i.test(n)){out+="--- "+n+" (skipped: binary or large)\n";return}if(tot+c.length>120000&&n!==S.active){out+="--- "+n+" (omitted for size)\n";return}tot+=c.length;out+='<file path="'+n+'">\n'+c+"\n</file>\n"});
 return out}
function parse(t){var ops=[],m,re=/<file path="([^"]+)">\r?\n?([\s\S]*?)(?:\r?\n)?<\/file>/g;while((m=re.exec(t))){var c=m[2].replace(/^```[\w-]*\r?\n/,"").replace(/\r?\n```\s*$/,"");ops.push({t:"w",p:norm(m[1]),c:c})}
 var r2=/<delete path="([^"]+)"\s*\/?>(?:<\/delete>)?/g;while((m=r2.exec(t)))ops.push({t:"d",p:norm(m[1])});return ops}
function norm(p){return String(p).replace(/\\/g,"/").replace(/^\.?\//,"").replace(/\/+/g,"/").replace(/\.\.+\//g,"").trim()}
function pretty(t){var h=esc(t).replace(/&lt;file path="([^"]+)"&gt;[\s\S]*?(&lt;\/file&gt;|$)/g,function(_,p){return'\u0001W'+p+'\u0002'}).replace(/&lt;delete path="([^"]+)"\s*\/?&gt;(&lt;\/delete&gt;)?/g,function(_,p){return'\u0001D'+p+'\u0002'});
 h=h.replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>");
 return h.replace(/\u0001([WD])([^\u0002]*)\u0002/g,function(_,k,p){return'<div class="fc '+(k==="D"?"del":"")+'" data-open="'+p+'"><b>'+(k==="D"?"deleted":"edited")+"</b> "+p+"</div>"}).trim()}

/* ---------- agent loop ---------- */
async function send(text,quiet,depth){text=String(text||"").trim();if(!text||S.busy)return;if(!signedIn()){toast("Please sign in to XMM AI to use Code Mode");return}
 S.busy=true;S.ctl=w.AbortController?new AbortController():{signal:{aborted:false},abort:function(){this.signal.aborted=true}};
 if(!quiet)S.chat.push({r:"user",c:text});else S.chat.push({r:"user",c:text,sys:1});
 var a={r:"assistant",c:""};S.chat.push(a);drawChat();btns();
 var msgs=[{role:"system",content:SYS+"\n\n"+ctx()}];S.chat.slice(0,-1).slice(-12).forEach(function(m){msgs.push({role:m.r,content:m.c.length>6000?m.c.slice(0,6000):m.c})});
 var raf=0;
 try{var full=await ask(msgs,function(t){a.c=t;if(!raf)raf=requestAnimationFrame(function(){raf=0;drawLive(a)})},S.ctl.signal);a.c=full;
  var ops=parse(full),ch=[];ops.forEach(function(o){if(o.t==="w"){S.files[o.p]=o.c;S.dirty[o.p]=0;if(S.open.indexOf(o.p)<0)S.open.push(o.p);ch.push(o.p)}else if(o.t==="d"){delete S.files[o.p];S.open=S.open.filter(function(x){return x!==o.p});if(S.active===o.p)S.active=S.open[0]||""}});
  if(ch.length){S.active=ch[0];S.errs=[];if(!pv_ok())S.pv=false;if(hasHtml())S.pv=true}
  save();
  if(ch.length&&S.auto&&hasHtml()&&(depth||0)<2){S.busy=false;drawAll();setTimeout(function(){var e=S.errs.slice();if(e.length&&!S.busy)send("The preview reports these errors. Fix them:\n"+e.slice(0,6).join("\n"),true,(depth||0)+1)},1800);return}
 }catch(e){if(S.ctl.signal.aborted){a.c=(a.c||"")+"\n\n(stopped)"}else a.c="Something went wrong ("+(e&&e.message||e)+"). Try again in a moment."}
 S.busy=false;save();drawAll()}
function pv_ok(){return true}
function hasHtml(){return Object.keys(S.files).some(function(n){return/\.html?$/i.test(n)})}

/* ---------- live preview ---------- */
function build(){var f=S.files,entry=f["index.html"]?"index.html":Object.keys(f).filter(function(n){return/\.html?$/i.test(n)})[0];if(!entry)return"";
 var base=entry.indexOf("/")>0?entry.replace(/[^/]*$/,""):"",html=f[entry];
 function get(p){p=norm(p.replace(/[?#].*$/,""));return f[base+p]!==undefined?f[base+p]:f[p]}
 html=html.replace(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi,function(m,h){if(/^(https?:)?\/\//i.test(h)||!/stylesheet/i.test(m))return m;var c=get(h);return c!==undefined?"<style>"+c+"</style>":m});
 html=html.replace(/<script([^>]*?)src=["']([^"']+)["']([^>]*)><\/script>/gi,function(m,a,s,b){if(/^(https?:)?\/\//i.test(s))return m;var c=get(s);return c!==undefined?"<script"+a+b.replace(/\bsrc=\S+/,"")+">"+c.replace(/<\/script/gi,"<\\/script")+"<\/script>":m});
 var hook="<script>(function(){function p(m){try{parent.postMessage({xmmcm:1,m:String(m)},'*')}catch(e){}}addEventListener('error',function(e){p((e.message||'Error')+(e.lineno?' (line '+e.lineno+')':''))});addEventListener('unhandledrejection',function(e){p('Unhandled promise: '+(e.reason&&e.reason.message||e.reason))});var ce=console.error;console.error=function(){p([].slice.call(arguments).join(' '));ce.apply(console,arguments)}})()<\/script>";
 return/<head[^>]*>/i.test(html)?html.replace(/<head[^>]*>/i,function(m){return m+hook}):hook+html}
w.addEventListener("message",function(e){if(!e.data||!e.data.xmmcm||!root)return;S.errs.push(e.data.m);var c=$(".con");if(c){c.insertAdjacentHTML("beforeend",'<div class="er">\u2716 '+esc(e.data.m)+"</div>");c.scrollTop=1e9}});

/* ---------- files: upload, zip, download ---------- */
var BIN=/\.(png|jpe?g|gif|webp|ico|bmp|woff2?|ttf|otf|eot|zip|gz|pdf|mp[34]|mov|wav|ogg|exe|dll|so|class|jar|bin)$/i;
function addFile(p,txt){p=norm(p);if(!p||/(^|\/)(node_modules|\.git|dist|build|\.next|__pycache__|\.venv)\//.test(p))return;S.files[p]=txt}
function readText(f){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(String(r.result))};r.onerror=function(){ok(null)};r.readAsText(f)})}
function jszip(){return w.JSZip?Promise.resolve(w.JSZip):new Promise(function(ok,no){var s=d.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";s.onload=function(){ok(w.JSZip)};s.onerror=function(){no(new Error("zip library blocked"))};d.head.appendChild(s)})}
async function ingest(list){var n=0,files=[].slice.call(list),strip="";
 if(files.length&&files[0].webkitRelativePath){var top=files[0].webkitRelativePath.split("/")[0];if(files.every(function(f){return f.webkitRelativePath.indexOf(top+"/")===0}))strip=top+"/";if(!Object.keys(S.files).length)S.name=top}
 for(var i=0;i<files.length;i++){var f=files[i];if(/\.zip$/i.test(f.name)){try{var Z=await jszip(),z=await Z.loadAsync(f),ks=Object.keys(z.files).filter(function(k){return!z.files[k].dir}),pre="";var tops={};ks.forEach(function(k){tops[k.split("/")[0]]=1});if(Object.keys(tops).length===1&&ks[0].indexOf("/")>0)pre=ks[0].split("/")[0]+"/";
   for(var j=0;j<ks.length;j++){var k=ks[j];if(BIN.test(k))continue;var t=await z.files[k].async("string");addFile(k.slice(pre.length),t);n++}if(!Object.keys(S.files).length||S.name==="my-project")S.name=f.name.replace(/\.zip$/i,"")}catch(e){toast("Could not read the ZIP: "+e.message)}continue}
  if(BIN.test(f.name)||f.size>1500000)continue;var tx=await readText(f);if(tx===null||tx.indexOf("\u0000")>=0)continue;var rel=(f.webkitRelativePath||f.name);addFile(strip&&rel.indexOf(strip)===0?rel.slice(strip.length):rel,tx);n++}
 if(!S.active||!S.files[S.active]){var first=S.files["index.html"]?"index.html":Object.keys(S.files).sort()[0];S.active=first||"";if(first&&S.open.indexOf(first)<0)S.open.push(first)}
 if(hasHtml())S.pv=true;save();drawAll();toast(n?n+" file"+(n>1?"s":"")+" added":"No text files found")}
async function dl(){try{var Z=await jszip(),z=new Z();Object.keys(S.files).forEach(function(k){z.file(k,S.files[k])});var b=await z.generateAsync({type:"blob"}),a=d.createElement("a");a.href=URL.createObjectURL(b);a.download=S.name+".zip";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}catch(e){var a2=d.createElement("a");a2.href=URL.createObjectURL(new Blob([S.files[S.active]||""]));a2.download=(S.active||"file.txt").split("/").pop();a2.click()}}

/* ---------- drawing ---------- */
function ico(p){var e=(p.split(".").pop()||"").toLowerCase();return({html:"\u25C7",css:"#",js:"JS",ts:"TS",jsx:"\u269B",tsx:"\u269B",json:"{}",py:"\u2022",md:"M"})[e]||"\u00B7"}
function tree(){var names=Object.keys(S.files).sort(),dirs={},out="",ex=S.sel;
 if(!names.length)return'<div class="empty">No project yet.<br>Upload files, a folder or a ZIP, or just ask the AI to build something.<br><button class="bt" data-do="up">Upload files</button></div>';
 names.forEach(function(n){var seg=n.split("/");for(var i=1;i<seg.length;i++)dirs[seg.slice(0,i).join("/")]=1});
 var all=names.concat(Object.keys(dirs)).sort(function(a,b){var A=a.split("/"),B=b.split("/");for(var i=0;i<Math.min(A.length,B.length);i++){if(A[i]!==B[i]){var ad=(i<A.length-1)||dirs[a],bd=(i<B.length-1)||dirs[b];if(ad!==bd)return ad?-1:1;return A[i]<B[i]?-1:1}}return A.length-B.length});
 all.forEach(function(p){var dir=!!dirs[p]&&S.files[p]===undefined,depth=p.split("/").length-1,nm=p.split("/").pop();
  out+='<div class="fi '+(dir?"dir":"")+(p===S.active?" on":"")+'" style="padding-left:'+(8+depth*14)+'px" data-f="'+esc(p)+'" data-dir="'+(dir?1:0)+'"><span class="ic">'+(dir?"\u25BE":ico(nm))+"</span><span>"+esc(nm)+"</span>"+(dir?"":'<span class="x" data-del="'+esc(p)+'" title="Delete">\u2715</span>')+"</div>"});return out}
function hdr(){if(!root)return;var m=$("#cm-mdl");if(!m)return;var L=MODELS.length?MODELS:[{id:S.model||"gemini",name:S.model||"Gemini"}];m.innerHTML=L.map(function(x){return'<option value="'+esc(x.id)+'"'+(x.id===S.model?" selected":"")+">"+esc(x.name)+(x.prov==="groq"?" (Groq)":"")+"</option>"}).join("")}
function drawChat(){var l=$(".log");if(!l)return;var h="";S.chat.forEach(function(m){if(m.sys){h+='<div class="msg u" style="opacity:.7">\u21BB Auto-fixing preview errors\u2026</div>';return}h+='<div class="msg '+(m.r==="user"?"u":"a")+'">'+(m.r==="user"?esc(m.c):(pretty(m.c)||'<span style="color:var(--mut)">Thinking\u2026</span>'))+"</div>"});
 if(!S.chat.length)h='<div class="msg a">Hi, I\u2019m <b>XMM Code</b>. I can read your whole project, write and edit files, debug and fix errors, and preview the result live. Upload a project or tell me what to build.</div>';
 l.innerHTML=h;l.scrollTop=1e9}
function drawLive(a){var l=$(".log");if(!l)return;var last=l.lastElementChild;if(last&&last.classList.contains("a")){last.innerHTML=pretty(a.c)||"Thinking\u2026";l.scrollTop=1e9}else drawChat()}
function btns(){var b=$("#cm-send");if(b)b.textContent=S.busy?"Stop":"Send"; var i=$("#cm-in");if(i)i.placeholder=S.busy?"Working\u2026":"Ask me to build, change or fix something"}
function drawTabs(){var t=$(".tabs");t.innerHTML=S.open.filter(function(p){return S.files[p]!==undefined}).map(function(p){return'<div class="tab '+(p===S.active?"on":"")+'" data-f="'+esc(p)+'">'+(S.dirty[p]?"<em></em>":"")+"<span>"+esc(p.split("/").pop())+'</span><u data-close="'+esc(p)+'">\u00D7</u></div>'}).join("")}
function drawEd(){var eb=$(".eb"),p=S.active;if(!p||S.files[p]===undefined){eb.innerHTML='<div class="noed"><h2>XMM Code</h2><div>Open a file, upload a project, or ask the AI to build one.</div></div>';return}
 eb.innerHTML='<div class="gut"><div></div></div><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>';
 var ta=$("textarea",eb);ta.value=S.files[p];paint();ta.addEventListener("input",function(){S.files[p]=ta.value;S.dirty[p]=1;paint();drawTabs();clearTimeout(pend);pend=setTimeout(function(){S.dirty[p]=0;save();drawTabs();if(S.pv)drawPv()},700)});
 ta.addEventListener("scroll",sync);ta.addEventListener("keydown",function(e){if(e.key==="Tab"){e.preventDefault();var s=ta.selectionStart;ta.setRangeText("  ",s,ta.selectionEnd,"end");ta.dispatchEvent(new Event("input"))}if((e.ctrlKey||e.metaKey)&&e.key==="s"){e.preventDefault();save();toast("Saved")}})}
function paint(){var ta=$("textarea"),pre=$("pre"),g=$(".gut div");if(!ta)return;var v=ta.value;pre.innerHTML=hl(v,lang(S.active))+"\n";var n=v.split("\n").length,s="";for(var i=1;i<=n;i++)s+=i+"\n";g.textContent=s}
function sync(){var ta=$("textarea"),pre=$("pre");pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;$(".gut div").style.transform="translateY(-"+ta.scrollTop+"px)"}
function drawPv(){var pv=$(".pv");if(!S.pv){pv.style.display="none";return}pv.style.display="flex";var h=build();var f=$("iframe",pv);if(!h){f.srcdoc="<body style='font:14px system-ui;padding:24px;color:#555'>Add an index.html to see a live preview.</body>";return}$(".con").innerHTML="";f.srcdoc=h}
function drawAll(){if(!root)return;$(".tree").innerHTML=tree();drawTabs();drawEd();drawPv();drawChat();btns();hdr();$("#cm-name").textContent=S.name;$("#cm-auto").checked=S.auto;root.setAttribute("data-v",S.view);var pb=$("[data-do=pv]");if(pb)pb.classList.toggle("on",S.pv)}

function openFile(p){if(S.files[p]===undefined)return;S.active=p;if(S.open.indexOf(p)<0)S.open.push(p);S.view="ed";save();drawAll()}
function open(){if(root)return;load();if(!signedIn()){toast("Please sign in to XMM AI to use Code Mode");return}
 root=d.createElement("div");root.id="cm";root.setAttribute("data-v","ed");
 root.innerHTML='<div class="tb"><button class="bt" data-do="exit" title="Back to chat">\u2190 <span class="hd">Chat</span></button><b>XMM Code</b><select class="mdl" id="cm-mdl" title="Switch model" aria-label="Model"></select><span class="sp"></span><span class="hd" style="color:var(--mut)" id="cm-name"></span><button class="bt" data-do="up">Upload</button><button class="bt" data-do="pv">\u25B6 Preview</button><button class="bt" data-do="dl">\u2B07 ZIP</button></div>'+
 '<div class="body"><div class="pn ex"><div class="ph">Explorer<span class="sp"></span><button data-do="newf" title="New file">+ File</button><button data-do="clear" title="Clear project">\u21BA</button></div><div class="tree"></div></div>'+
 '<div class="pn ed"><div class="tabs"></div><div class="split"><div class="eb"></div><div class="pv" style="display:none"><div class="ph" style="color:#8b95a5">Live preview<span class="sp"></span><button data-do="reload">Reload</button><button data-do="pv">Close</button></div><iframe sandbox="allow-scripts allow-forms allow-modals allow-popups allow-same-origin" title="preview"></iframe><div class="con"></div></div></div></div>'+
 '<div class="pn ch"><div class="ph">Coding agent<span class="sp"></span><label style="text-transform:none;letter-spacing:0"><input type="checkbox" id="cm-auto"> auto-fix</label><button data-do="newc" title="New conversation">New</button></div><div class="log"></div><div class="sug"><button data-q="Explain this project and how it is structured">Explain project</button><button data-q="Find and fix any bugs or errors in this project">Fix bugs</button><button data-q="Improve the design and make it responsive">Polish UI</button></div><div class="inp"><textarea id="cm-in" rows="2"></textarea><div class="r"><button class="bt" data-do="fix" title="Send preview errors to the AI">Fix errors</button><span class="sp"></span><button class="bt pr" id="cm-send" data-do="send">Send</button></div></div></div></div>'+
 '<div class="nav"><button data-v="ex">Files</button><button data-v="ed">Editor</button><button data-v="ch">Chat</button></div><input type="file" id="cm-file" multiple hidden><input type="file" id="cm-dir" webkitdirectory hidden>';
 d.body.appendChild(root);root.addEventListener("click",onClick);
 $("#cm-file").onchange=function(e){ingest(e.target.files);e.target.value=""};$("#cm-dir").onchange=function(e){ingest(e.target.files);e.target.value=""};
 $("#cm-mdl").onchange=function(e){setModel(e.target.value)};$("#cm-auto").onchange=function(e){S.auto=e.target.checked;save()};
 var ta=$("#cm-in");ta.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!/Mobi|Android/i.test(navigator.userAgent)){e.preventDefault();go()}});
 root.addEventListener("dragover",function(e){e.preventDefault()});root.addEventListener("drop",function(e){e.preventDefault();if(e.dataTransfer.files.length)ingest(e.dataTransfer.files)});
 if(!S.active&&Object.keys(S.files).length){S.active=S.files["index.html"]?"index.html":Object.keys(S.files).sort()[0];S.open=[S.active]}
 S.view=Object.keys(S.files).length?"ed":"ch";if(hasHtml())S.pv=true;pickModels().then(hdr);drawAll()}
function go(){var t=$("#cm-in");if(S.busy){S.ctl&&S.ctl.abort();return}var v=t.value;t.value="";send(v)}
function onClick(e){var t=e.target;var el;
 if((el=t.closest("[data-del]"))){var p=el.getAttribute("data-del");if(confirm("Delete "+p+"?")){delete S.files[p];S.open=S.open.filter(function(x){return x!==p});if(S.active===p)S.active=S.open[0]||"";save();drawAll()}return}
 if((el=t.closest("[data-close]"))){var c=el.getAttribute("data-close");S.open=S.open.filter(function(x){return x!==c});if(S.active===c)S.active=S.open[S.open.length-1]||"";drawAll();return}
 if((el=t.closest("[data-open]"))){openFile(el.getAttribute("data-open"));return}
 if((el=t.closest("[data-f]"))){if(el.getAttribute("data-dir")==="1")return;openFile(el.getAttribute("data-f"));return}
 if((el=t.closest("[data-q]"))){send(el.getAttribute("data-q"));return}
 if((el=t.closest(".nav [data-v]"))){S.view=el.getAttribute("data-v");root.setAttribute("data-v",S.view);return}
 if((el=t.closest("[data-do]"))){var a=el.getAttribute("data-do");
  if(a==="exit"){S.ctl&&S.ctl.abort();save();root.remove();root=null}
  else if(a==="up"){var dv=confirm("Upload a whole folder? OK = folder, Cancel = files or ZIP");$(dv?"#cm-dir":"#cm-file").click()}
  else if(a==="dl")dl();
  else if(a==="pv"){S.pv=!S.pv;drawPv();el.classList.toggle("on",S.pv)}
  else if(a==="reload")drawPv();
  else if(a==="send")go();
  else if(a==="newf"){var n=prompt("New file path (e.g. src/app.js)");if(n){n=norm(n);if(n&&S.files[n]===undefined){S.files[n]="";openFile(n)}}}
  else if(a==="clear"){if(confirm("Remove all files from this project?")){S.files={};S.open=[];S.active="";S.errs=[];save();drawAll()}}
  else if(a==="newc"){S.chat=[];save();drawChat()}
  else if(a==="fix"){send(S.errs.length?"The preview reports these errors. Fix them:\n"+S.errs.slice(-8).join("\n"):"Review the whole project for bugs and errors and fix whatever you find.")}}}

/* ---------- sidebar button (survives the app redrawing the sidebar) ---------- */
function inject(){var side=d.getElementById("side");if(!side||d.getElementById("cmbtn"))return;var anchor=side.querySelector('[data-a="new"]');if(!anchor)return;
 var b=d.createElement("button");b.id="cmbtn";b.type="button";b.title="Code Mode";b.setAttribute("aria-label","Code Mode");
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg><span>Code Mode</span><i>NEW</i>';anchor.insertAdjacentElement("afterend",b)}
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#cmbtn");if(b){e.preventDefault();e.stopPropagation();open();var sc=d.getElementById("scrim");if(sc&&sc.click&&d.body.classList.contains("sb"))sc.click()}},true);
function boot(){var side=d.getElementById("side");if(!side){setTimeout(boot,300);return}inject();new MutationObserver(inject).observe(side,{childList:true})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
w.XMM_CODE={open:open};
})();
