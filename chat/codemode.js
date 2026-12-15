/* v1044 Code Mode: Codex-style AI coding workspace. Projects with their own files + threads, chat-first layout, Changes/Files/Preview panel, Gemini via the XMM worker. */
(function(){"use strict";
var d=document,w=window,CFG=w.XMM_CONFIG||{},LS;try{LS=w.localStorage}catch(e){}
var KEY="xmm.codemode.v2",OLD="xmm.codemode.v1",S={model:"",busy:false,ctl:null,errs:[],auto:true,effort:"low",side:false,panel:false,tab:"changes",pid:"",dirty:{},collapsed:{}},DB=[],root,pend=0,orig={};
function esc(s){return String(s==null?"":s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function ea(s){return esc(s).replace(/"/g,"&quot;")}
function $(s,r){return(r||root).querySelector(s)}
function uid(){var a="abcdefghijklmnopqrstuvwxyz0123456789",o="";for(var i=0;i<10;i++)o+=a[Math.floor(Math.random()*a.length)];return o}
function toast(t){try{w.XMM_API.toast(t)}catch(e){}}
function P(){return DB.filter(function(p){return p.id===S.pid})[0]||DB[0]}
function T(){var p=P();return p.threads.filter(function(t){return t.id===p.tid})[0]||p.threads[0]}
function newProject(name){var p={id:uid(),name:name||"Project "+(DB.length+1),files:{},open:[],active:"",threads:[],tid:"",chg:{}};DB.push(p);newThread(p);S.pid=p.id;return p}
function newThread(p){var t={id:uid(),title:"New thread",chat:[],at:Date.now()};p.threads.unshift(t);p.tid=t.id;return t}
function mark(p,ai,pj){var pr=pj||P(),c=pr.chg[p],o=pr.files[p]===undefined?null:pr.files[p];if(!c)pr.chg[p]={old:o,ai:!!ai};else if(ai&&!c.ai)pr.chg[p]={old:o,ai:true}}
var SYNC={off:false,dead:[],pushed:{},status:"",timer:0,running:null,iv:0,warned:false},SKEY="xmm.codemode.sync",OWN="xmm.codemode.owner";
function acc(){return w.XMMACC&&w.XMMACC.signedIn&&w.XMMACC.rest?w.XMMACC:null}
function hash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h+":"+s.length}
function sig(p){return hash(JSON.stringify([p.name,p.files,p.open,p.active,p.tid,p.threads]))}
function persist(){try{LS.setItem(KEY,JSON.stringify({DB:DB,pid:S.pid,auto:S.auto,effort:S.effort,v57:1}));LS.setItem(SKEY,JSON.stringify({pushed:SYNC.pushed,dead:SYNC.dead}))}catch(e){toast("Storage is full. Download your project as a ZIP.")}}
function save(){var pr=P();if(pr){pr.threads.forEach(function(t){if(t.chat.length>60)t.chat=t.chat.slice(-60)});var h=sig(pr);if(pr.hh===undefined){pr.hh=h;pr.t=pr.t||Date.now()}else if(pr.hh!==h){pr.hh=h;pr.t=Date.now();delete pr.fresh}}persist();if(acc()&&!SYNC.off){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(function(){sync(false)},2500)}}
function setStatus(t){SYNC.status=t;var e=root&&$(".syn");if(e)e.textContent=t}
function payload(p){var q={id:p.id,name:p.name,files:p.files,open:p.open,active:p.active,tid:p.tid,t:p.t||Date.now(),threads:p.threads.map(function(t){return{id:t.id,title:t.title,at:t.at,chat:t.chat.slice(-40)}})};var s=JSON.stringify(q);if(s.length>1400000){q.threads.forEach(function(t){t.chat=t.chat.slice(-6)});s=JSON.stringify(q)}return s.length>1400000?null:q}
async function push(A){var i,k;
 for(i=0;i<SYNC.dead.length;i++){await A.rest("xmm_projects?id=eq."+encodeURIComponent(SYNC.dead[i]),{method:"DELETE"});delete SYNC.pushed[SYNC.dead[i]]}SYNC.dead=[];
 for(k=0;k<DB.length;k++){var p=DB[k];if(SYNC.pushed[p.id]===p.t)continue;var q=payload(p);if(!q){if(!SYNC.warned){SYNC.warned=true;toast("\u201C"+p.name+"\u201D is too large to sync (1.5 MB limit)")}continue}
  await A.rest("xmm_projects?on_conflict=user_id,id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:A.uid,id:p.id,data:q})});SYNC.pushed[p.id]=p.t}}
async function pull(A){var rows=await A.rest("xmm_projects?select=id,t:data->t&limit=100"),there={},want=[],ch=false;
 rows.forEach(function(r){there[r.id]=1;if(SYNC.dead.indexOf(r.id)>=0)return;var l=DB.filter(function(p){return p.id===r.id})[0];if(!l||Number(r.t)>(l.t||0))want.push(String(r.id).replace(/[^a-z0-9]/gi,""))});
 for(var i=0;i<want.length;i+=5){var part=await A.rest("xmm_projects?select=data&id=in.("+want.slice(i,i+5).map(function(x){return'"'+x+'"'}).join(",")+")");
  part.forEach(function(r){var d0=r.data;if(!d0||!d0.id)return;var l=DB.filter(function(p){return p.id===d0.id})[0];if(l&&S.busy&&l===P())return;
   var rec={name:d0.name||"Project",files:d0.files||{},open:d0.open||[],active:d0.active||"",tid:d0.tid||"",t:d0.t||0,threads:(d0.threads||[]).map(function(t){return{id:t.id,title:t.title||"New thread",at:t.at||0,chat:t.chat||[]}}),chg:{}};
   if(!rec.threads.length)rec.threads=[{id:uid(),title:"New thread",chat:[],at:Date.now()}];if(!rec.threads.some(function(t){return t.id===rec.tid}))rec.tid=rec.threads[0].id;
   if(l){Object.assign(l,rec)}else{l=Object.assign({id:d0.id},rec);DB.push(l)}
   l.hh=sig(l);SYNC.pushed[l.id]=l.t;ch=true})}
 /* synced before but gone from the server = deleted on another device */
 var keepP=P();var gone=DB.filter(function(p){return SYNC.pushed[p.id]!==undefined&&!there[p.id]&&!(S.busy&&p===keepP)});
 if(gone.length){DB=DB.filter(function(p){return gone.indexOf(p)<0});gone.forEach(function(p){delete SYNC.pushed[p.id]});if(!DB.length)newProject("Project 1");ch=true}
 if(rows.length){var pz=DB.filter(function(p){return p.fresh&&!Object.keys(p.files).length&&p.threads.every(function(t){return!t.chat.length})&&SYNC.pushed[p.id]===undefined});if(pz.length&&DB.length>pz.length){DB=DB.filter(function(p){return pz.indexOf(p)<0});ch=true}}
 if(ch){if(!DB.some(function(p){return p.id===S.pid}))S.pid=DB[0].id;persist();if(root)drawAll()}}
function sync(full){var A=acc();if(!A||SYNC.off)return Promise.resolve();if(SYNC.running)return SYNC.running.then(function(){return sync(full)});
 setStatus("Syncing\u2026");
 SYNC.running=(async function(){try{if(full)await pull(A);await push(A);persist();setStatus("Synced")}catch(e){if(e&&(e.status===404||e.status===400)){SYNC.off=true;setStatus("Sync not set up")}else setStatus("Offline, will retry")}})().finally(function(){SYNC.running=null});return SYNC.running}
function load(){var A0=acc();try{var ow=LS.getItem(OWN);if(A0&&A0.uid){if(ow&&ow!==A0.uid){LS.removeItem(KEY);LS.removeItem(SKEY)}LS.setItem(OWN,A0.uid)}var sm=JSON.parse(LS.getItem(SKEY)||"null");if(sm){SYNC.pushed=sm.pushed||{};SYNC.dead=sm.dead||[]}}catch(e){}try{var o=JSON.parse(LS.getItem(KEY)||"null");if(o&&o.DB&&o.DB.length){DB=o.DB;S.pid=o.pid;S.auto=o.auto!==false;S.effort=o.v57?(o.effort||"low"):"low"}else{var v=JSON.parse(LS.getItem(OLD)||"null");var p=newProject(v&&v.name||"Project 1");if(!v)p.fresh=true;if(v){p.files=v.files||{};p.open=v.open||[];p.active=v.active||"";if(v.chat&&v.chat.length){p.threads[0].chat=v.chat;p.threads[0].title="Earlier chat"}}}}catch(e){DB=[];newProject("Project 1")}if(!DB.length)newProject("Project 1");if(!P())S.pid=DB[0].id;DB.forEach(function(p){p.threads.forEach(function(t){if(!/^[A-Za-z0-9]{10}$/.test(t.id)){var n=uid();if(p.tid===t.id)p.tid=n;t.id=n}})})}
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
var CUT=false,LIM=60000,BUD={},MAXT={};
function budOf(id){if(BUD[id]===undefined)BUD[id]=prov(id)==="groq"?20000:60000;return BUD[id]}
function maxOf(id){if(MAXT[id]===undefined)MAXT[id]=prov(id)==="groq"?6500:16000;return MAXT[id]}
function looping(t){if(t.length<3000)return false;var k=t.slice(-400);return t.split(k).length-1>=3}
async function stream(body,onText,signal){var r=await fetch(CFG.LLM_API||CFG.GROQ_PROXY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:signal});
 if(!r.ok){var er=new Error("HTTP "+r.status),tx="";try{tx=await r.text();var jj=JSON.parse(tx);er.why=(jj.error&&jj.error.message||"")+(jj.tried&&jj.tried.length?" ["+jj.tried.join(", ")+"]":"")}catch(e4){er.why=String(tx).slice(0,160)}throw er}var full="",clean=function(){return full.replace(/<think>[\s\S]*?(<\/think>|$)/g,"")};
 if(!(r.headers.get("content-type")||"").includes("event-stream")){var j=await r.json();full=j.choices[0].message.content||""}
 else{var rd=r.body.getReader(),dec=new TextDecoder(),buf="";var idle;for(;;){var x;try{x=await Promise.race([rd.read(),new Promise(function(_,no){idle=setTimeout(function(){no(new Error("stalled"))},45000)})])}catch(e2){clearTimeout(idle);if(full.trim()){CUT=true;try{rd.cancel()}catch(e3){}break}throw e2}clearTimeout(idle);if(x.done)break;buf+=dec.decode(x.value,{stream:true});var ls=buf.split("\n");buf=ls.pop();
  for(var i=0;i<ls.length;i++){if(ls[i].indexOf("data:")!==0)continue;try{var c=JSON.parse(ls[i].slice(5)).choices[0].delta.content;if(c){full+=c;onText(clean())}}catch(e){}}if(full.length>LIM||looping(full)){CUT=true;try{rd.cancel()}catch(e3){}break}}}
 if(!clean().trim())throw new Error("empty");return clean()}
function nap(ms,signal){return new Promise(function(ok){var t=setTimeout(ok,ms);if(signal&&signal.addEventListener)signal.addEventListener("abort",function(){clearTimeout(t);ok()})})}
function lim(){return Math.max(3000,Math.floor(budOf(S.model)*0.6))}
async function ask(build,onText,signal){if(w.XMM_CHAT){var full0=await w.XMM_CHAT.ask(build(60000),function(t){onText(t.replace(/<think>[\s\S]*?(<\/think>|$)/g,""))},signal,{effort:S.effort||"medium",max:12000,temp:0.3});full0=String(full0).replace(/<think>[\s\S]*?(<\/think>|$)/g,"");if(!full0.trim())throw new Error("empty");return full0}await pickModels();var id=S.model||(ranked&&ranked[0])||CFG.CODE_MODEL||CFG.TEXT_MODEL,pv=prov(id);
 /* exactly ONE request per message: no retries, no fallback model, no search, no auto-fix */
 return await stream({messages:build(budOf(id)),stream:true,temperature:0.3,max_tokens:maxOf(id),model:id,xmm_pick:id,xmm_prov:pv,xmm_name:id,xmm_co:pv==="gemini"?"Google":"",reasoning_effort:S.effort||"low",xmm_strict:true,xmm_search:false},onText,signal)}

/* ---------- agent prompt + project context ---------- */
var SYS="You are XMM Code, an autonomous senior software engineer inside the XMM AI coding workspace. You see the project's file list and can read and change any file in it.\n"+
"RULES:\n- To create or change a file, output the COMPLETE new content in this exact format (never placeholders like '...rest of file'). For a small change inside a big or long file use the EDIT format instead of rewriting the file:\n<file path=\"relative/path.ext\">\ncontent\n</file>\n- To delete a file: <delete path=\"relative/path.ext\"/>\n- Do not wrap file blocks in markdown fences. Outside file blocks write brief plain text: what you did and why, plus how to run it.\n- Fix root causes. When given runtime errors, find the bug in the project files and fix it.\n- For web projects keep index.html as the entry point and link local css/js with relative paths so the live preview works. Make UIs polished and responsive.\n- Preserve existing code style and behaviour unless asked to change it. Only touch files that need to change.\n- Think about the whole project: imports, names, and file paths must stay consistent across files.\n- Files the user attached are listed first in the context: read them before anything else.\n- Before the first file block write ONE short sentence saying what you are about to do. After the last file block write one short line per file saying what changed and which part (function, section or line numbers). Never put explanations inside file blocks.\n- Big job: do the most important part first, use EDIT blocks instead of rewriting large files, split big files into smaller modules, never repeat yourself, never loop. Always close every block and finish with the short summary.\n- EDIT format (works on any file, any size, you may edit every file in the project):\n<edit path=\"relative/path.ext\">\n<<<<<<< SEARCH\nexact lines copied from the current file (enough lines to be unique)\n=======\nnew lines\n>>>>>>> REPLACE\n</edit>\nYou can put several SEARCH/REPLACE blocks in one edit. SEARCH must match the current file exactly. Use a full file block for new files.\n- If you need to see a file that is not shown or was cut, reply with only <read path=\"relative/path.ext\"/> and nothing else, then continue when its content arrives.";
function ctx(b){b=b||70000;var pr=P(),F=pr.files,names=Object.keys(F).sort(),tot=0,att=[];(pr.att||[]).forEach(function(a){a.ps.forEach(function(q){if(F[q]!==undefined&&att.indexOf(q)<0)att.push(q)})});var out="PROJECT: "+pr.name+"\nFILES ("+names.length+"):\n"+names.slice(0,400).join("\n")+(names.length>400?"\n... +"+(names.length-400)+" more":"")+"\n\nOnly the file names and the files the user attached are shown. Use <read path=\"...\"/> to open any other file before you change it.\n\n";
 if(att.length)out+="FILES THE USER JUST ATTACHED (read these first, the request is about them):\n"+att.slice(0,40).join("\n")+"\n\n";
 if(S.errs.length)out+="PREVIEW ERRORS:\n"+S.errs.slice(-8).join("\n")+"\n\n";
 function rk(n){return att.indexOf(n)>=0?2:n===pr.active?1:0}att.slice().forEach(function(n){var c=F[n],ia=att.indexOf(n)>=0;if(c.length>Math.min(ia?80000:40000,Math.floor(b*(ia?0.8:0.5)))||BIN.test(n)){out+="--- "+n+(BIN.test(n)?" (binary, cannot be edited)":" (too large to show here, use <read path=\""+n+"\"/> before editing it)")+"\n";return}if(tot+c.length>b&&!ia&&n!==pr.active){out+="--- "+n+" (omitted for size, use <read path=\""+n+"\"/> to see it)\n";return}tot+=c.length;out+='<file path="'+n+'">\n'+c+"\n</file>\n"});
 return out}
function parse(t){var ops=[],m,re=/<file path="([^"]+)">\r?\n?([\s\S]*?)(?:\r?\n)?<\/file>/g;while((m=re.exec(t))){var c=m[2].replace(/^```[\w-]*\r?\n/,"").replace(/\r?\n```\s*$/,"");ops.push({t:"w",p:norm(m[1]),c:c,i:m.index})}
 var r2=/<delete path="([^"]+)"\s*\/?>(?:<\/delete>)?/g;while((m=r2.exec(t)))ops.push({t:"d",p:norm(m[1]),i:m.index});
 var r3=/<edit path="([^"]+)">\r?\n?([\s\S]*?)<\/edit>/g;while((m=r3.exec(t))){var hs=[],hr=/<<<<<<< SEARCH\r?\n([\s\S]*?)\r?\n?=======\r?\n([\s\S]*?)\r?\n?>>>>>>> REPLACE/g,h;while((h=hr.exec(m[2])))hs.push({a:h[1],b:h[2]});ops.push({t:"e",p:norm(m[1]),h:hs,i:m.index})}
 var r4=/<read path="([^"]+)"\s*\/?>/g;while((m=r4.exec(t)))ops.push({t:"r",p:norm(m[1]),i:m.index});
 ops.sort(function(x,y){return x.i-y.i});var seen={};ops.forEach(function(o){seen[o.i]=1});ops.trunc=[];var ro=/<(?:file|edit) path="([^"]+)">/g;while((m=ro.exec(t)))if(!seen[m.index])ops.trunc.push(norm(m[1]));return ops}
function applyEdit(txt,hs){if(!hs.length)return{err:"no SEARCH/REPLACE block found in the edit"};var out=txt;for(var k=0;k<hs.length;k++){var a=hs[k].a,b=hs[k].b;if(a==="")return{err:"empty SEARCH on an existing file"};var n=out.split(a).length-1;
  if(n===1){out=out.replace(a,function(){return b});continue}if(n>1)return{err:"SEARCH block "+(k+1)+" matches "+n+" places, include more surrounding lines"};
  var L=out.split("\n"),A=a.split("\n").map(function(x){return x.trim()}),hit=[],i,j;for(i=0;i+A.length<=L.length;i++){for(j=0;j<A.length;j++)if(L[i+j].trim()!==A[j])break;if(j===A.length)hit.push(i)}
  if(hit.length===1){L.splice.apply(L,[hit[0],A.length].concat(b.split("\n")));out=L.join("\n");continue}
  return{err:"SEARCH block "+(k+1)+(hit.length?" matches "+hit.length+" places":" was not found in the file")}}
 return{c:out}}
function norm(p){return String(p).replace(/\\/g,"/").replace(/^\.?\//,"").replace(/\/+/g,"/").replace(/\.\.+\//g,"").trim()}

/* ---------- diff ---------- */
function diff(a,b){a=a==null?[]:String(a).split("\n");b=b==null?[]:String(b).split("\n");var s=0;while(s<a.length&&s<b.length&&a[s]===b[s])s++;var ea_=a.length,eb=b.length;while(ea_>s&&eb>s&&a[ea_-1]===b[eb-1]){ea_--;eb--}
 var A=a.slice(s,ea_),B=b.slice(s,eb),out=[],i;for(i=0;i<s;i++)out.push([" ",a[i]]);
 if(A.length*B.length>2.5e6){A.forEach(function(x){out.push(["-",x])});B.forEach(function(x){out.push(["+",x])})}
 else{var n=A.length,m=B.length,L=[];for(i=0;i<=n;i++)L.push(new Uint16Array(m+1));for(i=n-1;i>=0;i--)for(var j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  i=0;j=0;while(i<n&&j<m){if(A[i]===B[j]){out.push([" ",A[i]]);i++;j++}else if(L[i+1][j]>=L[i][j+1]){out.push(["-",A[i]]);i++}else{out.push(["+",B[j]]);j++}}while(i<n)out.push(["-",A[i++]]);while(j<m)out.push(["+",B[j++]])}
 for(i=ea_;i<a.length;i++)out.push([" ",a[i]]);return out}
function stat(p){var pr=P(),c=pr.chg[p];if(!c||!c.ai)return null;var nw=pr.files[p]===undefined?null:pr.files[p];if(c.old===nw)return null;var df=diff(c.old,nw),ad=0,de=0;df.forEach(function(x){if(x[0]==="+")ad++;else if(x[0]==="-")de++});return{df:df,ad:ad,de:de,kind:c.old===null?"new":nw===null?"deleted":"edited"}}

/* ---------- agent loop ---------- */
async function send(text,quiet,depth){text=String(text||"").trim();if(!text||S.busy)return;if(!signedIn()){toast("Please sign in to XMM AI to use Code Mode");return}if(S.skipCool)S.skipCool=false;else if(coolBlock())return;if(S.autoCall)S.autoCall=false;else S.chain=0;
 var pr=P(),th=T();S.busy=true;S.ctl=w.AbortController?new AbortController():{signal:{aborted:false},abort:function(){this.signal.aborted=true}};
 if(th.title==="New thread")th.title=text.replace(/\s+/g," ").slice(0,42);
 var um={r:"user",c:quiet>1?text.split("\n")[0]:text,sys:quiet?(quiet>1?quiet:1):0,att:quiet?[]:attNames(pr)};if(quiet>1)um.x=text;th.chat.push(um);var a={r:"assistant",c:"",ch:[]};th.chat.push(a);th.at=Date.now();drawLog();drawSide();btns();
 function today(){var n=new Date(),ok=n.getFullYear()>=2026;return"The current year is 2026"+(ok?". Today is "+n.toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"}):"")+". Use 2026 for dates, copyright lines and anything time-related, and prefer current library versions."}
 function tidy(m){if(m.sys||m.err)return"";var c=String(m.c||"");if(m.r==="assistant")c=c.replace(/<file path="([^"]+)">[\s\S]*?(<\/file>|$)/g,"[wrote $1]").replace(/<edit path="([^"]+)">[\s\S]*?(<\/edit>|$)/g,"[edited $1]").replace(/<delete path="([^"]+)"\s*\/?>(<\/delete>)?/g,"[deleted $1]").replace(/<read path="([^"]+)"\s*\/?>/g,"[read $1]").replace(/^(The selected model did not answer|Request was too big|Something went wrong|The model you picked|Your last reply was stopped).*$/gm,"").replace(/\(stopped\)/g,"");return c.replace(/<think>[\s\S]*?(<\/think>|$)/g,"").replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim()}
 function mk(b){var small=b<20000,cap=small?1200:5000,ms=[{role:"system",content:SYS+"\n"+today()+"\n\n"+ctx(b)}],H=th.chat.slice(0,-1),last=H.length-1;
  H.slice(small?-5:-14).forEach(function(m,idx,arr){var cur=H.indexOf(m)===last,t=cur?String(m.x||m.c||""):tidy(m);if(!t)return;t=t.length>(cur?Math.max(3000,b):cap)?t.slice(0,cur?Math.max(3000,b):cap):t;var pv=ms[ms.length-1];if(pv.role===m.r&&ms.length>1)pv.content+="\n\n"+t;else ms.push({role:m.r,content:t})});return ms}
 var raf=0;CUT=false;if(!quiet){pr.att=[];drawAtt()}
 try{var full=await ask(mk,function(t){a.c=t;if(!raf)raf=requestAnimationFrame(function(){raf=0;drawLive(a)})},S.ctl.signal);a.c=full;delete um.x;
  var ops=parse(full),fails=[],reads=[];
  ops.forEach(function(o){if(o.t==="r"){reads.push(o.p);return}
   if(o.t==="e"){var cur=pr.files[o.p],r;if(cur===undefined){r=o.h.length&&o.h.every(function(x){return x.a===""})?{c:o.h.map(function(x){return x.b}).join("\n")}:{err:"file does not exist (use a full file block to create it)"}}else r=applyEdit(cur,o.h);if(r.err){fails.push({p:o.p,why:r.err});return}o={t:"w",p:o.p,c:r.c}}
   if(o.t==="w"&&BIN.test(o.p)){fails.push({p:o.p,why:"binary files cannot be edited as text"});return}
   mark(o.p,true,pr);if(o.t==="w"){pr.files[o.p]=o.c;if(pr.open.indexOf(o.p)<0)pr.open.push(o.p);if(a.ch.indexOf(o.p)<0)a.ch.push(o.p)}else{delete pr.files[o.p];pr.open=pr.open.filter(function(x){return x!==o.p});if(pr.active===o.p)pr.active=pr.open[0]||"";if(a.ch.indexOf(o.p)<0)a.ch.push(o.p)}});
  ops.trunc.forEach(function(q){fails.push({p:q,why:"the reply was cut off before this file ended, so nothing was applied"})});a.fails=fails;
  if(a.ch.length){var wr=a.ch.filter(function(p){return pr.files[p]!==undefined});if(wr.length)pr.active=wr[0];S.errs=[];S.panel=true;S.tab="changes"}
  save();
  var again=null,dp=(depth||0);
  if(fails.length&&dp<3)again={k:2,m:"Some of your edits could not be applied:\n"+fails.map(function(f){return"- "+f.p+": "+f.why}).join("\n")+"\nThe current content of those files is below. Send each fix again: use a complete <file> block, or an <edit> whose SEARCH text is copied exactly from the current content.\n\n"+fails.map(function(f){var c=pr.files[f.p];return c===undefined?"":'<file path="'+f.p+'">\n'+c.slice(0,lim())+"\n</file>"}).join("\n")};
  else if(reads.length&&dp<3)again={k:3,m:"Here are the files you asked to read:\n\n"+reads.slice(0,5).map(function(q){return pr.files[q]===undefined?"("+q+" does not exist)":'<file path="'+q+'">\n'+pr.files[q].slice(0,lim())+"\n</file>"}).join("\n")+"\n\nNow continue the task."};
  if(CUT&&dp<3){var cn="Your last reply was stopped because it got too long or started repeating. Keep every reply under 6000 tokens: use <edit> blocks instead of rewriting big files, split big files into smaller ones, never repeat yourself. Send ONLY the work that is still missing, nothing that already succeeded.";if(again)again.m=cn+"\n\n"+again.m;else again={k:2,m:cn}}
  if(again)a.next=again;
  a.done=!a.next;save();
  if(false&&a.ch.length&&S.auto&&hasHtml()&&(depth||0)<2){S.busy=false;drawAll();setTimeout(function(){var e=S.errs.slice();if(e.length&&!S.busy&&P()===pr)send("The preview reports these errors. Fix them:\n"+e.slice(0,6).join("\n"),true,(depth||0)+1)},1800);return}
 }catch(e){if(S.ctl.signal.aborted){a.c=(a.c||"")+"\n\n(stopped)"}else{a.rt=text;a.rq=quiet;var em=String(e&&e.message||e);a.err={code:(/HTTP (\d+)/.exec(em)||[])[1]||(em==="empty"?"empty":"network"),prov:(w.XMM_CHAT?w.XMM_CHAT.prov():prov(S.model))};a.c="Error "+a.err.code;if(0)a.c=/HTTP (5\d\d|429)/.test(em)?"The model you picked ("+S.model+") did not answer ("+em.replace(/^HTTP /,"")+(e&&e.why?" \u2014 "+e.why:"")+"). I retried it several times and did not switch models. Try again in a few minutes or pick another model yourself."+(/\b429\b/.test(em+(e&&e.why||""))?" 429 means this model's rate limit or free quota is used up, so wait a few minutes or pick another model.":""):"Something went wrong ("+em+"). Try again in a moment."}}
 S.busy=false;delete um.x;save();if(!S.ctl.signal.aborted)startCool();drawAll();
 if(a.next&&!a.err&&!S.ctl.signal.aborted&&S.autoCont!==false&&(S.chain||0)<3){S.chain=(S.chain||0)+1;var nx2=a.next;a.next=null;a.done=true;save();S.cool=0;try{LS.removeItem(COOLK)}catch(e6){}coolTick();drawAll();setTimeout(function(){if(!S.busy){S.autoCall=true;S.skipCool=true;send(nx2.m,nx2.k,0)}},400)}else if(!a.next)S.chain=0}
function hasHtml(){return Object.keys(P().files).some(function(n){return/\.html?$/i.test(n)})}
w.addEventListener("message",function(e){if(!e.data||!e.data.xmmcm||!root)return;S.errs.push(e.data.m);var c=$(".con");if(c){c.insertAdjacentHTML("beforeend",'<div class="er">\u2716 '+esc(e.data.m)+"</div>");c.scrollTop=1e9}var b=$("[data-t=preview] i");if(b)b.hidden=false});

function build(){var f=P().files,entry=f["index.html"]?"index.html":Object.keys(f).filter(function(n){return/\.html?$/i.test(n)})[0];if(!entry)return"";
 var base=entry.indexOf("/")>0?entry.replace(/[^/]*$/,""):"",html=f[entry];
 function get(p){p=norm(p.replace(/[?#].*$/,""));return f[base+p]!==undefined?f[base+p]:f[p]}
 html=html.replace(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi,function(m,h){if(/^(https?:)?\/\//i.test(h)||!/stylesheet/i.test(m))return m;var c=get(h);return c!==undefined?"<style>"+c+"</style>":m});
 html=html.replace(/<script([^>]*?)src=["']([^"']+)["']([^>]*)><\/script>/gi,function(m,a,s,b){if(/^(https?:)?\/\//i.test(s))return m;var c=get(s);return c!==undefined?"<script"+a+b.replace(/\bsrc=\S+/,"")+">"+c.replace(/<\/script/gi,"<\\/script")+"<\/script>":m});
 var hook="<script>(function(){function p(m){try{parent.postMessage({xmmcm:1,m:String(m)},'*')}catch(e){}}addEventListener('error',function(e){p((e.message||'Error')+(e.lineno?' (line '+e.lineno+')':''))});addEventListener('unhandledrejection',function(e){p('Unhandled promise: '+(e.reason&&e.reason.message||e.reason))});var ce=console.error;console.error=function(){p([].slice.call(arguments).join(' '));ce.apply(console,arguments)}})()<\/script>";
 return/<head[^>]*>/i.test(html)?html.replace(/<head[^>]*>/i,function(m){return m+hook}):hook+html}

var BIN=/\.(png|jpe?g|gif|webp|ico|bmp|woff2?|ttf|otf|eot|zip|gz|pdf|mp[34]|mov|wav|ogg|exe|dll|so|class|jar|bin)$/i;
var ADD=null;
function addFile(p,txt){p=norm(p);if(!p||/(^|\/)(node_modules|\.git|dist|build|\.next|__pycache__|\.venv)\//.test(p))return;if(ADD&&ADD.indexOf(p)<0)ADD.push(p);delete P().chg[p];P().files[p]=txt}
function attach(pr,ps,lbl){if(!ps.length)return;pr.att=pr.att||[];if(ps.length<=6)ps.forEach(function(q){if(!pr.att.some(function(a){return a.ps.length===1&&a.ps[0]===q}))pr.att.push({l:q.split("/").pop(),ps:[q]})});else pr.att.push({l:(lbl||"Upload")+" \u00B7 "+ps.length+" files",ps:ps.slice()})}
function attNames(pr){return(pr.att||[]).map(function(a){return a.l})}
function drawAtt(){var e=$(".atts");if(!e)return;var a=(P().att||[]);e.hidden=!a.length;e.innerHTML=a.map(function(x,i){return'<span class="ac" title="'+ea(x.ps.join(", "))+'">'+(x.ps.length>1?I.folder:"<b>"+esc(ico(x.l))+"</b>")+"<span>"+esc(x.l)+'</span><u data-adel="'+i+'">\u00D7</u></span>'}).join("")}
function readText(f){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(String(r.result))};r.onerror=function(){ok(null)};r.readAsText(f)})}
function jszip(){return w.JSZip?Promise.resolve(w.JSZip):new Promise(function(ok,no){var s=d.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";s.onload=function(){ok(w.JSZip)};s.onerror=function(){no(new Error("zip library blocked"))};d.head.appendChild(s)})}
async function ingest(list){var n=0,files=[].slice.call(list),strip="",pr=P();ADD=[];
 if(files.length&&files[0].webkitRelativePath){var top=files[0].webkitRelativePath.split("/")[0];if(files.every(function(f){return f.webkitRelativePath.indexOf(top+"/")===0}))strip=top+"/";if(!Object.keys(pr.files).length)pr.name=top}
 for(var i=0;i<files.length;i++){var f=files[i];if(/\.zip$/i.test(f.name)){try{var Z=await jszip(),z=await Z.loadAsync(f),ks=Object.keys(z.files).filter(function(k){return!z.files[k].dir}),pre="",tops={};ks.forEach(function(k){tops[k.split("/")[0]]=1});if(Object.keys(tops).length===1&&ks[0].indexOf("/")>0)pre=ks[0].split("/")[0]+"/";
   for(var j=0;j<ks.length;j++){var k=ks[j];if(BIN.test(k))continue;addFile(k.slice(pre.length),await z.files[k].async("string"));n++}if(!Object.keys(pr.files).length||/^Project \d+$/.test(pr.name))pr.name=f.name.replace(/\.zip$/i,"")}catch(e){toast("Could not read the ZIP: "+e.message)}continue}
  if(BIN.test(f.name)||f.size>1500000)continue;var tx=await readText(f);if(tx===null||tx.indexOf("\u0000")>=0)continue;var rel=(f.webkitRelativePath||f.name);addFile(strip&&rel.indexOf(strip)===0?rel.slice(strip.length):rel,tx);n++}
 ADD.forEach(function(q){delete pr.chg[q]});attach(pr,ADD,strip.replace(/\/$/,""));ADD=null;if(!pr.active||pr.files[pr.active]===undefined){var first=pr.files["index.html"]?"index.html":Object.keys(pr.files).sort()[0];pr.active=first||"";if(first&&pr.open.indexOf(first)<0)pr.open.push(first)}
 save();drawAll();toast(n?n+" file"+(n>1?"s":"")+" added":"No text files found")}
async function dl(){try{var Z=await jszip(),z=new Z();var pf=P().files;Object.keys(pf).forEach(function(k){z.file(k,pf[k])});var b=await z.generateAsync({type:"blob"}),a=d.createElement("a");a.href=URL.createObjectURL(b);a.download=P().name+".zip";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}catch(e){var a2=d.createElement("a");a2.href=URL.createObjectURL(new Blob([P().files[P().active]||""]));a2.download=(P().active||"file.txt").split("/").pop();a2.click()}}

/* ---------- URL: /code/chat/NAME-ID (normal browser only, not the installed app) ---------- */
var WEB=!(navigator.standalone===true||(w.matchMedia&&matchMedia("(display-mode: standalone)").matches));
function slug(s){return String(s||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40).replace(/-+$/,"")||"chat"}
function codeId(p){var m=String(p||location.pathname).match(/^\/code\/chat\/[^/]*-([A-Za-z0-9]{10})\/?$/);return m?m[1]:""}
function findT(id){for(var i=0;i<DB.length;i++)for(var j=0;j<DB[i].threads.length;j++)if(DB[i].threads[j].id===id)return{p:DB[i],t:DB[i].threads[j]};return null}
function syncUrl(){if(!WEB||!root||!DB.length)return;var t=T(),u="/code/chat/"+slug(t.title)+"-"+t.id,c=location.pathname;if(c===u)return;try{history[codeId(c)===t.id?"replaceState":"pushState"](null,"",u)}catch(e){}}
function closeUI(quiet){if(!root)return;S.ctl&&S.ctl.abort();save();clearInterval(SYNC.iv);sync(false);root.remove();root=null;if(!quiet&&WEB&&/^\/code(\/|$)/.test(location.pathname)){try{history.pushState(null,"","/chat/");w.dispatchEvent(new PopStateEvent("popstate"))}catch(e){}}}
w.addEventListener("popstate",function(){if(!WEB)return;var id=codeId();if(id){if(!root){open(id);return}var f=findT(id);if(f){S.pid=f.p.id;f.p.tid=f.t.id;S.errs=[];save();drawAll()}}else if(root&&!/^\/code(\/|$)/.test(location.pathname))closeUI(true)});

/* ---------- in-app dialogs (no browser confirm/prompt) ---------- */
function dlg(o){var bs=o.b||[{t:"Cancel",v:null},{t:"OK",v:"ok",c:"pr"}];return new Promise(function(ok){var m=d.createElement("div");m.className="dlg";
 m.innerHTML='<div class="dbx" role="dialog" aria-modal="true"><h3>'+esc(o.t||"")+"</h3>"+(o.m?"<p>"+esc(o.m)+"</p>":"")+(o.input!==undefined?'<input class="din" value="'+ea(o.input)+'" spellcheck="false" autocomplete="off">':"")+(o.html||"")+'<div class="dbt">'+bs.map(function(b,i){return'<button class="bt '+(b.c||"")+'" data-b="'+i+'">'+esc(b.t)+"</button>"}).join("")+"</div></div>";
 function end(v){var i=m.querySelector(".din"),val=i?i.value:"";m.remove();ok({v:v,val:val})}
 m.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-b]");if(b)end(bs[+b.getAttribute("data-b")].v);else if(e.target===m)end(null)});
 m.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();end(null)}else if(e.key==="Enter"&&e.target.classList.contains("din")){e.preventDefault();end(bs[bs.length-1].v)}});
 root.appendChild(m);var i=m.querySelector(".din")||m.querySelector(".bt.pr,.bt.dg,.bt");if(i){i.focus();if(i.select&&i.classList.contains("din"))i.select()}})}
function ask1(t,m,btn){return dlg({t:t,m:m,b:[{t:"Cancel",v:null},{t:btn||"OK",v:"ok",c:"dg"}]}).then(function(r){return r.v==="ok"})}
function upDlg(){dlg({t:"Add files to this project",m:"Drop files here or pick them. They stay above the chat box until you send them.",html:'<div class="updz">Drop files, a folder or a ZIP here</div><div class="upb"><button class="bt" data-pick="f">Files</button><button class="bt" data-pick="d">Folder</button><button class="bt" data-pick="z">ZIP</button></div>',b:[{t:"Close",v:null}]});
 var m=root.querySelector(".dlg:last-child");if(!m)return;var z=m.querySelector(".updz");
 m.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pick]");if(!b)return;var k=b.getAttribute("data-pick");m.remove();$(k==="d"?"#cm-dir":k==="z"?"#cm-zip":"#cm-file").click()});
 m.addEventListener("dragover",function(e){e.preventDefault();e.stopPropagation();z.classList.add("on")});m.addEventListener("dragleave",function(){z.classList.remove("on")});
 m.addEventListener("drop",function(e){e.preventDefault();e.stopPropagation();m.remove();if(e.dataTransfer.files.length)ingest(e.dataTransfer.files)})}

/* ---------- drawing ---------- */
function ico(p){var e=(p.split(".").pop()||"").toLowerCase();return({html:"\u25C7",css:"#",js:"JS",ts:"TS",jsx:"\u269B",tsx:"\u269B",json:"{}",py:"\u2022",md:"M"})[e]||"\u00B7"}
var I={thread:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',folder:'<svg viewBox="0 0 24 24"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',side:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>',panel:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/></svg>',stop:'<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',dots:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>'};
function drawSide(){var h='<div class="sh"><button class="it" data-do="newt">'+I.thread+'<span>New thread</span></button><button class="it" data-do="newp">'+I.folder+'<span>New project</span></button><button class="it" data-do="up">'+I.plus+'<span>Upload project</span></button></div><div class="sl">Projects</div><div class="sp2">';
 DB.forEach(function(p){var on=p.id===S.pid;h+='<div class="pg"><div class="ph2 '+(on?"on":"")+'" data-proj="'+p.id+'">'+I.folder+"<b>"+esc(p.name)+'</b><span class="cnt">'+Object.keys(p.files).length+'</span><button class="mini" data-pmenu="'+p.id+'" title="Rename or delete">'+I.dots+"</button></div>";
  if(on||DB.length<4)p.threads.slice(0,12).forEach(function(t){h+='<div class="th '+(p.id===S.pid&&t.id===p.tid?"on":"")+'" data-th="'+t.id+'" data-proj="'+p.id+'"><span>'+esc(t.title)+'</span><u data-tdel="'+t.id+'" data-proj="'+p.id+'" title="Delete thread">\u00D7</u></div>'});h+="</div>"});
 h+='</div><div class="sf"><div class="syn">'+esc(SYNC.status||(acc()?"":"Sign in to sync"))+'</div><button class="it" data-do="exit">'+I.back+"<span>Back to XMM AI</span></button></div>";$(".side").innerHTML=h}
function drawHead(){var pr=P(),th=T(),n=0,ad=0,de=0;Object.keys(pr.chg).forEach(function(p){var s=stat(p);if(s){n++;ad+=s.ad;de+=s.de}});
 $(".hdr").innerHTML='<button class="ib" data-do="side" title="Projects">'+I.side+'</button><div class="ht"><b>'+esc(th.title)+'</b><span>'+esc(pr.name)+'</span></div><span class="gap"></span>'+(n?'<button class="chip" data-do="chg"><span class="ad">+'+ad+'</span> <span class="de">\u2212'+de+"</span> \u00B7 "+n+" file"+(n>1?"s":"")+"</button>":"")+'<button class="ib '+(S.panel?"on":"")+'" data-do="panel" title="Changes, files and preview">'+I.panel+"</button>"}
function rng(s,p){if(!s)return"";if(s.kind==="new")return"new file \u00B7 "+s.df.length+" lines";if(s.kind==="deleted")return"file removed";var r=[],ln=0,st=0,en=0;
 s.df.forEach(function(x){if(x[0]!=="-")ln++;if(x[0]==="+"){if(!st)st=ln;en=ln}else if(x[0]==="-"){if(!st){st=ln+1;en=st}}else if(st){r.push([st,en]);st=0}});if(st)r.push([st,en]);if(!r.length)return"";
 var t=r.slice(0,4).map(function(a){return a[0]>=a[1]?""+a[0]:a[0]+"\u2013"+a[1]}).join(", ")+(r.length>4?" +"+(r.length-4)+" more":"");var w=where(p,r[0][0]);return"changed line"+(r.length>1||r[0][1]>r[0][0]?"s ":" ")+t+(w?" \u00B7 in "+w:"")}
function where(p,l){var c=P().files[p];if(c===undefined)return"";var L=c.split("\n"),m;for(var i=Math.min(l,L.length)-1;i>=0;i--){if((m=/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?|class|def|fn|func)\s+([\w$]+)/.exec(L[i])))return m[1]+"()";if((m=/^\s*(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|[\w$]+\s*=>)/.exec(L[i])))return m[1]+"()";if(/\.(css|scss|less)$/i.test(p)&&(m=/^\s*([^{}\n;]+?)\s*\{\s*$/.exec(L[i])))return m[1].trim().slice(0,40);if(/\.html?$/i.test(p)&&(m=/<(script|style|body|head|header|main|section|footer|nav|form)\b/i.exec(L[i])))return"<"+m[1].toLowerCase()+">"}return""}
function errCard(e){var g=e.prov==="gemini";return'<div class="ec"><div class="ech">Error '+esc(String(e.code))+'</div><div class="ect">Try again later, or switch to another model.</div><div class="ect">'+(g?"You\u2019re on Gemini. Switch to Groq and try again.":"If you\u2019re on Gemini, switch to Groq and try again.")+"</div></div>"}
function msgHtml(m){if(m.sys)return'<div class="note">\u21BB '+(m.sys===2?"Continuing / retrying what did not finish":m.sys===3?"Reading files for the AI":"Auto-fixing preview errors")+"\u2026</div>";if(m.r==="user")return'<div class="msg u">'+(m.att&&m.att.length?'<div class="ua">'+m.att.map(function(x){return'<span class="ac"><span>'+esc(x)+"</span></span>"}).join("")+"</div>":"")+esc(m.c)+"</div>";
 var h=esc(m.c).replace(/&lt;file path="([^"]+)"&gt;([\s\S]*?)(&lt;\/file&gt;|$)/g,function(_,p,b,cl){var L=b.replace(/^\s+/,"").split("\n"),last=L[L.length-1].replace(/[`*]/g,"").trim().slice(0,70);return"\u0001"+(cl?"W":"L")+p+"\u0003"+L.length+"\u0003"+last+"\u0002"}).replace(/&lt;edit path="([^"]+)"&gt;([\s\S]*?)(&lt;\/edit&gt;|$)/g,function(_,p,b,cl){var n=(b.match(/&lt;&lt;&lt;&lt;&lt;&lt;&lt; SEARCH/g)||[]).length;return"\u0001"+(cl?"W":"K")+p+"\u0003"+n+"\u0003\u0002"}).replace(/&lt;read path="([^"]+)"\s*\/?&gt;/g,function(_,p){return"\u0001R"+p+"\u0002"}).replace(/&lt;delete path="([^"]+)"\s*\/?&gt;(&lt;\/delete&gt;)?/g,function(_,p){return"\u0001D"+p+"\u0002"});
 h=h.replace(/```[\w-]*\n?([\s\S]*?)```/g,"<pre class='cb'>$1</pre>").replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>");
 h=h.replace(/\u0001([WDLKR])([^\u0003\u0002]*)(?:\u0003(\d+)\u0003([^\u0002]*))?\u0002/g,function(_,k,p,n,last){var lv=S.busy&&T().chat[T().chat.length-1]===m;if(k==="R")return'<div class="fc live"><b>Reading</b><span>'+p+"</span></div>";if((k==="L"||k==="K")&&!lv)return'<div class="fc bad"><b>Not applied</b><span>'+p+'</span><em class="rg">the reply was cut off before this change ended</em></div>';if(k==="K")return'<div class="fc live"><i class="pd"></i><b>Editing</b><span>'+p+'</span><em class="lv">change '+n+"</em></div>";if(k==="L")return'<div class="fc live"><i class="pd"></i><b>Writing</b><span>'+p+'</span><em class="lv">line '+n+(last?" \u00B7 "+last:"")+"</em></div>";var pp=ea0(p),s=stat(pp),st=s?'<span class="ad">+'+s.ad+'</span> <span class="de">\u2212'+s.de+"</span>":"",rg=k==="D"?"file removed":rng(s,pp);var fl=(m.fails||[]).filter(function(x){return x.p===pp})[0];if(fl)return'<div class="fc bad"><b>Not applied</b><span>'+p+'</span><em class="rg">'+esc(fl.why)+"</em></div>";return'<div class="fc '+(k==="D"?"del":"")+'" data-chg="'+p+'"><b>'+(k==="D"?"Deleted":(s&&s.kind==="new"?"Created":"Edited"))+"</b><span>"+p+"</span>"+st+(rg?'<em class="rg">'+esc(rg)+"</em>":"")+"</div>"}).trim();
 if(m.err)h=errCard(m.err);return'<div class="msg a">'+(h||'<span class="think"><i></i><i></i><i></i></span><span class="rd">Reading '+Object.keys(P().files).length+' files\u2026</span>')+(m.next?'<div class="nx"><button class="bt pr" data-cont="1">Continue</button><span>'+(m.next.k===3?"The AI asked to read files first. One more request needed.":"Some changes are missing. One more request needed.")+"</span></div>":"")+(m.rt?'<div class="nx"><button class="bt pr" data-retry="1">Retry</button><span>Sends one new request.</span></div>':"")+(m.done?'<div class="dn">\u2713 Done'+(m.ch&&m.ch.length?" \u00B7 "+m.ch.length+" file"+(m.ch.length>1?"s":"")+" changed":"")+"</div>":"")+"</div>"}
function ea0(p){return String(p).replace(/&amp;/g,"&")}
function drawLog(){var th=T(),l=$(".log"),e=$(".empty0");if(!th.chat.length){l.innerHTML="";l.style.display="none";e.style.display="flex";$(".eproj").textContent=P().name;return}e.style.display="none";l.style.display="flex";l.innerHTML=th.chat.map(msgHtml).join("");l.scrollTop=1e9}
function drawLive(a){var l=$(".log");if(!l||!l.lastElementChild)return;var th=T();if(th.chat[th.chat.length-1]!==a){return}l.lastElementChild.outerHTML=msgHtml(a);l.scrollTop=1e9}
var COOLK="xmm.cm.cool",COOLMS=30000,coolIv=0;
try{S.cool=+LS.getItem(COOLK)||0}catch(e){S.cool=0}
function coolLeft(){return Math.max(0,Math.ceil(((S.cool||0)-Date.now())/1000))}
function coolBlock(){if(coolLeft()>0){toast("Cooldown: wait "+coolLeft()+"s");return true}return false}
function coolTick(){var n=coolLeft(),b=$("#cm-cool"),i=$("#cm-in"),s=$("#cm-send");if(b){b.hidden=!n;if(n)b.innerHTML="<b>Cooldown "+n+"s</b> I\u2019m broke so I needed to add this limit."}if(i)i.disabled=!!n;if(s)s.disabled=!!n&&!S.busy;if(!n&&coolIv){clearInterval(coolIv);coolIv=0;if(i)i.placeholder="Ask anything"}else if(n&&i)i.placeholder="Cooldown "+n+"s"}
function startCool(){S.cool=Date.now()+COOLMS;try{LS.setItem(COOLK,String(S.cool))}catch(e){}if(!coolIv)coolIv=setInterval(coolTick,500);coolTick()}
function btns(){var b=$("#cm-send");if(b){b.innerHTML=S.busy?I.stop:I.up;b.classList.toggle("stop",S.busy)}var i=$("#cm-in");if(i)i.placeholder=S.busy?"Working\u2026 (press stop to cancel)":"Ask anything";if(coolLeft()&&!coolIv)coolIv=setInterval(coolTick,500);coolTick()}
function fit(sel){if(!sel||!root)return;var o=sel.options[sel.selectedIndex];if(!o)return;var m=d.createElement("span");m.style.cssText="position:absolute;visibility:hidden;white-space:pre;font:"+getComputedStyle(sel).font;m.textContent=o.text;root.appendChild(m);var wd=m.getBoundingClientRect().width;m.remove();sel.style.width=Math.ceil(wd+16)+"px"}
function fitAll(){fit($("#cm-mdl"));fit($("#cm-eff"))}
function hdr(){if(!root)return;var m=$("#cm-mdl");if(!m)return;var L=MODELS.length?MODELS:[{id:S.model||"gemini",name:S.model||"Gemini"}];m.innerHTML=L.map(function(x){return'<option value="'+ea(x.id)+'"'+(x.id===S.model?" selected":"")+">"+esc(x.name)+(x.prov==="groq"?" (Groq)":"")+"</option>"}).join("");fit(m)}
/* right panel */
function tree(){var pr=P(),names=Object.keys(pr.files).sort(),dirs={};if(!names.length)return'<div class="emp">No files yet.<br>Upload a project or ask the agent to build one.</div>';
 names.forEach(function(n){var seg=n.split("/");for(var i=1;i<seg.length;i++)dirs[seg.slice(0,i).join("/")]=1});var out="";
 names.concat(Object.keys(dirs)).sort(function(a,b){var A=a.split("/"),B=b.split("/");for(var i=0;i<Math.min(A.length,B.length);i++){if(A[i]!==B[i]){var ad=(i<A.length-1)||dirs[a],bd=(i<B.length-1)||dirs[b];if(ad!==bd)return ad?-1:1;return A[i]<B[i]?-1:1}}return A.length-B.length}).forEach(function(p){
  var dir=!!dirs[p]&&pr.files[p]===undefined,depth=p.split("/").length-1,nm=p.split("/").pop(),c=pr.chg[p]&&stat(p);
  out+='<div class="fi '+(dir?"dir":"")+(p===pr.active?" on":"")+'" style="padding-left:'+(8+depth*12)+'px" data-f="'+ea(p)+'" data-dir="'+(dir?1:0)+'"><span class="ic">'+(dir?"\u25BE":ico(nm))+"</span><span class=\"nm\">"+esc(nm)+"</span>"+(c?'<span class="dot"></span>':"")+(dir?"":'<span class="x" data-del="'+ea(p)+'" title="Delete">\u2715</span>')+"</div>"});return out}
function drawTabs(){var pr=P();$(".tabs").innerHTML=pr.open.filter(function(p){return pr.files[p]!==undefined}).map(function(p){return'<div class="tab '+(p===pr.active?"on":"")+'" data-f="'+ea(p)+'"><span>'+esc(p.split("/").pop())+'</span><u data-close="'+ea(p)+'">\u00D7</u></div>'}).join("")}
function drawEd(){var pr=P(),eb=$(".eb"),p=pr.active;if(!p||pr.files[p]===undefined){eb.innerHTML='<div class="noed">Select a file to edit</div>';return}
 eb.innerHTML='<div class="gut"><div></div></div><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>';
 var ta=$("textarea",eb);ta.value=pr.files[p];paint();ta.addEventListener("input",function(){mark(p);pr.files[p]=ta.value;paint();clearTimeout(pend);pend=setTimeout(function(){save();drawChg();drawHead();if(hasHtml())drawPv()},700)});
 ta.addEventListener("scroll",edSync);ta.addEventListener("keydown",function(e){if(e.key==="Tab"){e.preventDefault();ta.setRangeText("  ",ta.selectionStart,ta.selectionEnd,"end");ta.dispatchEvent(new Event("input"))}if((e.ctrlKey||e.metaKey)&&e.key==="s"){e.preventDefault();save();toast("Saved")}})}
function paint(){var ta=$(".eb textarea"),pre=$(".eb pre"),g=$(".eb .gut div");if(!ta)return;var v=ta.value;pre.innerHTML=hl(v,lang(P().active))+"\n";var n=v.split("\n").length,s="";for(var i=1;i<=n;i++)s+=i+"\n";g.textContent=s}
function edSync(){var ta=$(".eb textarea"),pre=$(".eb pre");pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;$(".eb .gut div").style.transform="translateY(-"+ta.scrollTop+"px)"}
function drawChg(){var pr=P(),keys=Object.keys(pr.chg).filter(function(p){return stat(p)}),ad=0,de=0,h="";
 if(!keys.length){$(".pc").innerHTML='<div class="emp">No changes yet.<br>Edits made by the agent or by you show up here as diffs.</div>';return}
 keys.forEach(function(p){var s=stat(p);ad+=s.ad;de+=s.de;var open=!S.collapsed[p],body="";
  if(open){var df=s.df,keep=new Array(df.length),i,last=-1;for(i=0;i<df.length;i++)if(df[i][0]!==" ")for(var k=Math.max(0,i-3);k<=Math.min(df.length-1,i+3);k++)keep[k]=1;
   var ln=0,lo=0;df.forEach(function(x,i){if(x[0]!=="+")lo++;if(x[0]!=="-")ln++;if(!keep[i]){last=i;return}if(last>=0&&last===i-1||(i>0&&!keep[i-1]))body+='<div class="dl sep">\u22EF</div>';body+='<div class="dl '+(x[0]==="+"?"pl":x[0]==="-"?"mi":"")+'"><i>'+(x[0]==="-"?lo:ln)+"</i><em>"+x[0]+"</em><span>"+hl(x[1],lang(p))+"</span></div>"})}
  h+='<div class="df"><div class="dh" data-tog="'+ea(p)+'"><span class="kd '+s.kind+'">'+s.kind+"</span><b>"+esc(p)+'</b><span class="ad">+'+s.ad+'</span><span class="de">\u2212'+s.de+'</span><button class="mini" data-open="'+ea(p)+'">Open</button><button class="mini" data-rev="'+ea(p)+'">Revert</button></div>'+(open?'<div class="db">'+body+"</div>":"")+"</div>"});
 $(".pc").innerHTML='<div class="cs"><b>'+keys.length+" file"+(keys.length>1?"s":"")+' changed</b> <span class="ad">+'+ad+'</span> <span class="de">\u2212'+de+'</span><span class="gap"></span><button class="bt" data-do="revall">Revert all</button><button class="bt pr" data-do="accept">Accept all</button></div>'+h}
function drawPv(){var f=$("iframe");var h=build();if(!h){f.srcdoc="<body style='font:14px system-ui;padding:24px;color:#666'>Add an index.html to see a live preview.</body>";return}$(".con").innerHTML="";f.srcdoc=h}
function drawPanel(){root.classList.toggle("pon",S.panel);root.setAttribute("data-t",S.tab);root.classList.toggle("son",S.side);[].forEach.call(root.querySelectorAll(".rtabs [data-t]"),function(b){b.classList.toggle("on",b.getAttribute("data-t")===S.tab)})}
function drawFiles(){$(".ftree").innerHTML=tree();drawTabs();drawEd()}
function drawAll(){if(!root)return;syncUrl();drawSide();drawHead();drawLog();drawFiles();drawChg();drawPv();drawPanel();btns();hdr();drawAtt();$("#cm-auto").checked=S.auto;$("#cm-eff").value=S.effort;fitAll()}
function openFile(p){var pr=P();if(pr.files[p]===undefined)return;pr.active=p;if(pr.open.indexOf(p)<0)pr.open.push(p);S.panel=true;S.tab="files";save();drawFiles();drawPanel()}
function switchTo(pid,tid){S.pid=pid;var p=P();if(tid)p.tid=tid;S.errs=[];S.side=false;S.tab=Object.keys(p.chg).some(function(x){return stat(x)})?S.tab:"files";save();drawAll()}
function open(tid){if(root)return;if(!signedIn()){toast("Please sign in to XMM AI to use Code Mode");return}load();if(tid){var f=findT(tid);if(f){S.pid=f.p.id;f.p.tid=f.t.id}else toast("That thread isn\u2019t on this device")}
 root=d.createElement("div");root.id="cm";
 root.innerHTML='<aside class="side"></aside><div class="scr"></div><main class="mn"><header class="hdr"></header><div class="stage"><div class="empty0"><div class="logo"><svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg></div><h1>Let\u2019s build</h1><button class="chip eproj" data-do="side"></button><div class="sug"><button data-q="Build a polished landing page for a coffee shop (HTML, CSS, JS)">Landing page</button><button data-q="Build a todo app with local storage and a clean dark UI">Todo app</button><button data-q="Explain this project and how it is structured">Explain project</button><button data-q="Find and fix any bugs or errors in this project">Fix bugs</button></div></div><div class="log"></div></div>'+
 '<div class="comp"><div class="cool" id="cm-cool" hidden></div><div class="atts" hidden></div><textarea id="cm-in" rows="1" placeholder="Ask anything"></textarea><div class="cr"><button class="ib" data-do="up" title="Upload files, folder or ZIP">'+I.plus+'</button><select id="cm-mdl" title="Model" aria-label="Model"></select><select id="cm-eff" title="Reasoning effort" aria-label="Effort"><option value="low">low</option><option value="medium">medium</option><option value="high">high</option></select><label class="au" title="Automatically fix preview errors"><input type="checkbox" id="cm-auto"> auto-fix</label><span class="gap"></span><button class="send" id="cm-send" data-do="send"></button></div></div></main>'+
 '<section class="rp"><div class="rtabs"><button data-t="changes">Changes</button><button data-t="files">Files</button><button data-t="preview">Preview<i hidden></i></button><span class="gap"></span><button class="mini" data-do="dl">\u2B07 ZIP</button><button class="mini" data-do="panel">\u2715</button></div>'+
 '<div class="rpane pc"></div><div class="rpane pf"><div class="ftree"></div><div class="fed"><div class="tabs"></div><div class="eb"></div></div></div><div class="rpane pp"><div class="pbar"><button class="mini" data-do="reload">Reload</button><button class="mini" data-do="fix">Fix errors</button></div><iframe sandbox="allow-scripts allow-forms allow-modals allow-popups allow-same-origin" title="preview"></iframe><div class="con"></div></div></section>'+
 '<input type="file" id="cm-file" multiple hidden><input type="file" id="cm-dir" webkitdirectory hidden><input type="file" id="cm-zip" accept=".zip,application/zip" multiple hidden>';
 d.body.appendChild(root);root.addEventListener("click",onClick);
 $("#cm-file").onchange=function(e){ingest(e.target.files);e.target.value=""};$("#cm-dir").onchange=function(e){ingest(e.target.files);e.target.value=""};$("#cm-zip").onchange=function(e){ingest(e.target.files);e.target.value=""};
 $("#cm-mdl").onchange=function(e){setModel(e.target.value);fit(e.target)};$("#cm-auto").onchange=function(e){S.auto=e.target.checked;save()};$("#cm-eff").onchange=function(e){S.effort=e.target.value;save();fit(e.target)};
 var ta=$("#cm-in");ta.addEventListener("input",function(){ta.style.height="auto";ta.style.height=Math.min(180,ta.scrollHeight)+"px"});
 ta.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!/Mobi|Android/i.test(navigator.userAgent)){e.preventDefault();go()}});
 root.addEventListener("dragover",function(e){e.preventDefault()});root.addEventListener("drop",function(e){e.preventDefault();if(e.dataTransfer.files.length)ingest(e.dataTransfer.files)});
 var pr=P();if(!pr.active&&Object.keys(pr.files).length){pr.active=pr.files["index.html"]?"index.html":Object.keys(pr.files).sort()[0];pr.open=[pr.active]}
 S.tab="files";pickModels().then(hdr);drawAll();sync(true);clearInterval(SYNC.iv);SYNC.iv=setInterval(function(){if(root&&!S.busy&&!d.hidden)sync(true)},45000)}
function go(){var t=$("#cm-in");if(S.busy){S.ctl&&S.ctl.abort();return}var v=t.value;if(!v.trim()&&(P().att||[]).length)v="Look at the attached files, tell me what they contain and fix anything that is broken.";t.value="";t.style.height="auto";send(v)}
function onClick(e){var t=e.target,el,pr=P();
 if(t.closest("[data-cont]")){var lc=T().chat[T().chat.length-1];if(lc&&lc.next&&!S.busy){var nx=lc.next;lc.next=null;S.skipCool=true;S.cool=0;try{LS.removeItem(COOLK)}catch(e5){}coolTick();send(nx.m,nx.k,0)}return}
 if(t.closest("[data-retry]")){var ch=T().chat,la=ch[ch.length-1];if(la&&la.rt!==undefined&&!S.busy&&!coolBlock()){var rt=la.rt,rq=la.rq;ch.pop();if(ch.length)ch.pop();send(rt,rq,0)}return}
 if((el=t.closest("[data-adel]"))){var ai=+el.getAttribute("data-adel"),ax=(pr.att||[])[ai];e.stopPropagation();if(ax){ax.ps.forEach(function(q){delete pr.files[q];delete pr.chg[q];pr.open=pr.open.filter(function(y){return y!==q})});if(pr.files[pr.active]===undefined)pr.active=pr.open[0]||"";pr.att.splice(ai,1);save();drawAll()}return}
 if((el=t.closest("[data-tdel]"))){var id=el.getAttribute("data-tdel"),p=DB.filter(function(x){return x.id===el.getAttribute("data-proj")})[0];e.stopPropagation();if(p)ask1("Delete this thread?","","Delete").then(function(y){if(!y)return;p.threads=p.threads.filter(function(x){return x.id!==id});if(!p.threads.length)newThread(p);else if(p.tid===id)p.tid=p.threads[0].id;save();drawAll()});return}
 if((el=t.closest("[data-pmenu]"))){e.stopPropagation();var pj=DB.filter(function(x){return x.id===el.getAttribute("data-pmenu")})[0];if(!pj)return;dlg({t:"Project",input:pj.name,b:[{t:"Cancel",v:null},{t:"Delete",v:"del",c:"dg"},{t:"Save",v:"ok",c:"pr"}]}).then(function(r){if(r.v==="ok"){var a=r.val.trim();if(a){pj.name=a;save();drawAll()}}else if(r.v==="del"){if(DB.length<2){toast("You need at least one project");return}ask1("Delete \u201C"+pj.name+"\u201D and all its files?","This can\u2019t be undone.","Delete").then(function(y){if(!y)return;DB=DB.filter(function(x){return x!==pj});SYNC.dead.push(pj.id);if(S.pid===pj.id)S.pid=DB[0].id;save();drawAll()})}});return}
 if((el=t.closest("[data-th]"))){switchTo(el.getAttribute("data-proj"),el.getAttribute("data-th"));return}
 if((el=t.closest("[data-proj]"))){switchTo(el.getAttribute("data-proj"));return}
 if((el=t.closest("[data-del]"))){var p2=el.getAttribute("data-del");e.stopPropagation();ask1("Delete "+p2+"?","","Delete").then(function(y){if(!y)return;delete pr.files[p2];delete pr.chg[p2];pr.open=pr.open.filter(function(x){return x!==p2});if(pr.active===p2)pr.active=pr.open[0]||"";save();drawAll()});return}
 if((el=t.closest("[data-close]"))){var c=el.getAttribute("data-close");e.stopPropagation();pr.open=pr.open.filter(function(x){return x!==c});if(pr.active===c)pr.active=pr.open[pr.open.length-1]||"";drawFiles();return}
 if((el=t.closest("[data-rev]"))){var rp=el.getAttribute("data-rev"),c0=pr.chg[rp];if(c0){if(c0.old===null)delete pr.files[rp];else pr.files[rp]=c0.old;delete pr.chg[rp];if(pr.files[pr.active]===undefined)pr.active="";save();drawAll()}return}
 if((el=t.closest("[data-tog]"))){var q=el.getAttribute("data-tog");S.collapsed[q]=!S.collapsed[q];drawChg();return}
 if((el=t.closest("[data-open]"))){openFile(el.getAttribute("data-open"));return}
 if((el=t.closest("[data-chg]"))){S.panel=true;S.tab="changes";drawPanel();drawChg();return}
 if((el=t.closest("[data-f]"))){if(el.getAttribute("data-dir")==="1")return;openFile(el.getAttribute("data-f"));return}
 if((el=t.closest("[data-q]"))){send(el.getAttribute("data-q"));return}
 if((el=t.closest(".rtabs [data-t]"))){S.tab=el.getAttribute("data-t");if(S.tab==="preview"){var bd=el.querySelector("i");if(bd)bd.hidden=true}drawPanel();return}
 if(t.classList&&t.classList.contains("scr")){S.side=false;drawPanel();return}
 if((el=t.closest("[data-do]"))){var a2=el.getAttribute("data-do");
  if(a2==="exit")closeUI(false)
  else if(a2==="up")upDlg();
  else if(a2==="dl")dl();
  else if(a2==="send")go();
  else if(a2==="side"){S.side=!S.side;drawPanel()}
  else if(a2==="panel"){S.panel=!S.panel;drawPanel()}
  else if(a2==="chg"){S.panel=true;S.tab="changes";drawPanel()}
  else if(a2==="newt"){newThread(pr);S.side=false;save();drawAll();$("#cm-in").focus()}
  else if(a2==="newp"){dlg({t:"New project",input:"Project "+(DB.length+1),b:[{t:"Cancel",v:null},{t:"Create",v:"ok",c:"pr"}]}).then(function(r){if(r.v!=="ok")return;newProject(r.val.trim()||undefined);S.tab="files";S.side=false;save();drawAll()})}
  else if(a2==="reload")drawPv();
  else if(a2==="accept"){pr.chg={};save();drawAll()}
  else if(a2==="revall"){ask1("Revert all changes?","Every file the AI changed goes back to how it was.","Revert").then(function(y){if(!y)return;Object.keys(pr.chg).forEach(function(k){var o=pr.chg[k];if(!o.ai)return;if(o.old===null)delete pr.files[k];else pr.files[k]=o.old});pr.chg={};if(pr.files[pr.active]===undefined)pr.active="";save();drawAll()})}
  else if(a2==="fix"){send(S.errs.length?"The preview reports these errors. Fix them:\n"+S.errs.slice(-8).join("\n"):"Review the whole project for bugs and errors and fix whatever you find.")}}}

/* ---------- sidebar button (survives the app redrawing the sidebar) ---------- */
function inject(){var side=d.getElementById("side");if(!side||d.getElementById("cmbtn"))return;var anchor=side.querySelector('[data-a="new"]');if(!anchor)return;
 var b=d.createElement("button");b.id="cmbtn";b.type="button";b.title="Code Mode";b.setAttribute("aria-label","Code Mode");
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg><span>Code Mode</span><i>NEW</i>';anchor.insertAdjacentElement("afterend",b)}
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#cmbtn");if(b){e.preventDefault();e.stopPropagation();open();var sc=d.getElementById("scrim");if(sc&&sc.click&&d.body.classList.contains("sb"))sc.click()}},true);
function boot(){var side=d.getElementById("side");if(!side){setTimeout(boot,300);return}inject();new MutationObserver(inject).observe(side,{childList:true});
 if(WEB&&/^\/code(\/|$)/.test(location.pathname)){var id=codeId(),n=0,tick=function(){if(w.XMMACC&&!w.XMMACC.signedIn&&n++<20)return setTimeout(tick,250);open(id)};tick()}}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
d.addEventListener("visibilitychange",function(){if(!d.hidden&&root&&!S.busy)sync(true)});
w.XMM_CODE={open:open};
})();
