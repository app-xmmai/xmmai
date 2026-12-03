/* XMM AI agent: sandbox terminal (real git clone, node, python), file cards, compare box, quiz box.
   The sandbox lives inside the user's browser (virtual disk in IndexedDB). It never touches the user's computer. */
(()=>{
"use strict";
const CFG=window.XMM_CONFIG||{},BASE=String(CFG.GROQ_PROXY||"").replace(/\/+$/,"");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const T=()=>window.XMM_T||{};
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||"")||d}catch{return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

/* ================= fenced block parsing ================= */
function parseInfo(info){
 const t=String(info||"").trim();let lang=(t.split(/\s+/)[0]||"").toLowerCase(),name="",m;
 if(m=t.match(/(?:title|file|filename|name)=["']?([^"'\s]+)["']?/i))name=m[1];
 else if(lang.includes(":")&&!lang.startsWith("xmm-")){const p=lang.split(":");lang=p[0];name=p.slice(1).join(":")}
 else{const w=t.split(/\s+/)[1];if(w&&/^[\w.\-\/]+\.\w{1,8}$|^(Dockerfile|Makefile)$/.test(w))name=w}
 return{lang,name}}
function blocksOf(out){const r=[];String(out).replace(/```([^\n`]*)\n?([\s\S]*?)```/g,(m,i,c)=>{r.push({...parseInfo(i),code:c.replace(/\n$/,"")});return m});return r}

/* ================= file cards ================= */
const KIND={html:"HTML page",htm:"HTML page",css:"CSS stylesheet",js:"JavaScript file",mjs:"JavaScript file",ts:"TypeScript file",tsx:"React file",jsx:"React file",json:"JSON file",md:"Markdown file",txt:"Text file",py:"Python file",lua:"Lua script",luau:"Luau script",sh:"Shell script",bash:"Shell script",c:"C file",cpp:"C++ file",h:"C header",rs:"Rust file",go:"Go file",java:"Java file",sql:"SQL file",xml:"XML file",yml:"YAML file",yaml:"YAML file",csv:"CSV file",svg:"SVG image",php:"PHP file",rb:"Ruby file",kt:"Kotlin file"};
const ICON={html:"🌐",htm:"🌐",css:"🎨",js:"🟨",mjs:"🟨",ts:"🔷",tsx:"⚛️",jsx:"⚛️",json:"📋",md:"📝",txt:"📄",py:"🐍",svg:"🖼️",sh:"⌨️",bash:"⌨️",lua:"🎮",luau:"🎮",sql:"🗄️"};
const ext=n=>(String(n).split(".").pop()||"").toLowerCase();
const FILES={};
function fileCard(name,code){
 const id=hash(name+"\0"+code);FILES[id]={name,code};const e=ext(name),k=KIND[e]||(e&&e!==name.toLowerCase()?e.toUpperCase()+" file":"File"),n=code.split("\n").length;
 return '<div class="fc" data-fid="'+id+'"><div class="fi">'+(ICON[e]||"📄")+'</div><div class="fm"><b>'+esc(name)+'</b><span>'+esc(k)+" · "+n+' lines</span></div><button data-fa="dl">Download</button><button data-fa="code">Code</button></div>'}
function download(name,text){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));a.download=name.split("/").pop();document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function popup(f){
 let p=document.getElementById("fcPop");if(p)p.remove();
 p=document.createElement("div");p.id="fcPop";
 p.innerHTML='<div class="fcb"><header><b>'+esc(f.name)+'</b><span><button data-pa="copy">Copy</button><button data-pa="dl">Download</button><button data-pa="x">Close</button></span></header><pre><code>'+esc(f.code)+'</code></pre></div>';
 p.addEventListener("click",e=>{const b=e.target.closest("[data-pa]");if(e.target===p||(b&&b.dataset.pa==="x"))return p.remove();if(!b)return;
  if(b.dataset.pa==="dl")download(f.name,f.code);
  if(b.dataset.pa==="copy"){(navigator.clipboard?navigator.clipboard.writeText(f.code):Promise.reject()).catch(()=>{}).finally(()=>{b.textContent="Copied";setTimeout(()=>b.textContent="Copy",1200)})}});
 document.body.appendChild(p)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-fa]");if(!b)return;const f=FILES[b.closest("[data-fid]").dataset.fid];if(!f)return;b.dataset.fa==="dl"?download(f.name,f.code):popup(f)});

/* ================= compare box ================= */
function cmpHtml(code){
 let j;try{j=JSON.parse(code)}catch{return '<div class="tb"><pre>'+esc(code)+'</pre></div>'}
 const it=(j.items||[]).slice(0,5);if(!it.length)return "";
 const objs=it.every(x=>x.info&&typeof x.info==="object"&&!Array.isArray(x.info));
 let h='<div class="cmp">'+(j.title?'<div class="ct">📊 '+esc(j.title)+'</div>':"")+'<div class="cw">';
 if(objs){const labs=[];it.forEach(x=>Object.keys(x.info).forEach(k=>{if(!labs.includes(k))labs.push(k)}));
  h+='<table><thead><tr><th></th>'+it.map(x=>'<th>'+esc(x.name||"")+'</th>').join("")+'</tr></thead><tbody>'+labs.map(l=>'<tr><th>'+esc(l)+'</th>'+it.map(x=>'<td>'+esc(x.info[l]==null?"—":x.info[l])+'</td>').join("")+'</tr>').join("")+'</tbody></table>'}
 else h+='<div class="cg">'+it.map(x=>'<div class="cc"><b>'+esc(x.name||"")+'</b>'+(Array.isArray(x.info)?'<ul>'+x.info.map(i=>'<li>'+esc(i)+'</li>').join("")+'</ul>':'<p>'+esc(x.info||"")+'</p>')+'</div>').join("")+'</div>';
 return h+'</div></div>'}

/* ================= quiz / ask box (up to 25 questions, 3 to 5 options + "something else") ================= */
const ASK={},DONE=lsGet("xmm.askdone",{});
function askHtml(code){
 let j;try{j=JSON.parse(code)}catch{return '<div class="tb"><pre>'+esc(code)+'</pre></div>'}
 const qs=(j.questions||[]).slice(0,25).map(q=>({q:String(q.q||q.question||""),o:(q.options||[]).slice(0,5).map(String)})).filter(q=>q.q&&q.o.length>=2);
 if(!qs.length)return "";
 const id=hash(code);if(!ASK[id])ASK[id]={qs,a:[],i:0};
 return '<div class="ask" data-aid="'+id+'">'+askInner(id)+'</div>'}
function askInner(id){
 const s=ASK[id],d=DONE[id];
 if(d)return '<div class="ah">✓ Answered · '+s.qs.length+' question'+(s.qs.length>1?"s":"")+'</div>'+s.qs.map((q,i)=>'<div class="as"><span>'+esc(q.q)+'</span> <b>'+esc(d[i]||"")+'</b></div>').join("");
 const q=s.qs[s.i],a=s.a[s.i]||null,last=s.i===s.qs.length-1;
 return '<div class="ah">❓ Question '+(s.i+1)+' of '+s.qs.length+'</div><div class="aq">'+esc(q.q)+'</div><div class="ao">'+
  q.o.map((o,k)=>'<button class="opt'+(a&&!a.x&&a.t===o?" on":"")+'" data-ak="'+k+'">'+esc(o)+'</button>').join("")+
  '</div><input class="aelse" placeholder="Something else… (type your own answer)" maxlength="300" value="'+esc(a&&a.x?a.t:"")+'">'+
  '<div class="an">'+(s.i?'<button data-ab="1">← Back</button>':"")+'<button class="go" data-an="1">'+(last?"Send answers ↑":"Next →")+'</button></div>'}
function askNext(box){
 const id=box.dataset.aid,s=ASK[id];if(!s)return;
 if(!s.a[s.i]||!s.a[s.i].t){box.classList.add("need");setTimeout(()=>box.classList.remove("need"),600);return}
 if(s.i<s.qs.length-1){s.i++;box.innerHTML=askInner(id);return}
 const ans=s.qs.map((q,i)=>(s.a[i]&&s.a[i].t)||"");DONE[id]=ans;lsSet("xmm.askdone",DONE);box.innerHTML=askInner(id);
 const t=T();if(t.send)t.send("My answers:\n"+s.qs.map((q,i)=>(i+1)+". "+q.q+" → "+ans[i]).join("\n"))}
document.addEventListener("click",e=>{
 const box=e.target.closest&&e.target.closest(".ask");if(!box||!ASK[box.dataset.aid]||DONE[box.dataset.aid])return;
 const s=ASK[box.dataset.aid];
 const o=e.target.closest("[data-ak]");if(o){s.a[s.i]={t:s.qs[s.i].o[+o.dataset.ak]};box.innerHTML=askInner(box.dataset.aid);return}
 if(e.target.closest("[data-an]"))return askNext(box);
 if(e.target.closest("[data-ab]")){if(s.i>0)s.i--;box.innerHTML=askInner(box.dataset.aid)}});
document.addEventListener("input",e=>{
 const box=e.target.closest&&e.target.closest(".ask");if(!box||!e.target.classList.contains("aelse"))return;
 const s=ASK[box.dataset.aid];if(!s)return;const v=e.target.value.trim();
 s.a[s.i]=v?{t:v,x:1}:null;box.querySelectorAll(".opt").forEach(b=>b.classList.remove("on"))});
document.addEventListener("keydown",e=>{
 if(e.key!=="Enter"||!e.target.classList||!e.target.classList.contains("aelse"))return;
 e.preventDefault();e.stopPropagation();askNext(e.target.closest(".ask"))},true);

/* ================= block hook used by the markdown renderer ================= */
window.XMM_BLK=(info,code,closed)=>{
 const{lang,name}=parseInfo(info);
 if(lang==="xmm-run")return closed?'<div class="tb"><header><span>⚡ commands</span></header><pre>'+code.split("\n").filter(Boolean).map(l=>'<span class="pc">$ '+esc(l)+'</span>').join("\n")+'</pre></div>':'<div class="tb"><header><span>⚡ preparing commands…</span></header></div>';
 if(lang==="xmm-compare")return closed?cmpHtml(code):'<div class="tb"><header><span>📊 building comparison…</span></header></div>';
 if(lang==="xmm-ask")return closed?askHtml(code):'<div class="tb"><header><span>❓ preparing questions…</span></header></div>';
 if(name&&closed&&!lang.startsWith("xmm-"))return fileCard(name,code);
 return null};

/* ================= virtual disk + shell ================= */
const SH={cwd:"/home/user",env:{HOME:"/home/user",USER:"xmm",SHELL:"/bin/sh"}};
let FS=null,PFS=null,STOP=false,auto=false,rounds=0;
const loadJS=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(new Error("could not load "+u));document.head.appendChild(s)});
async function needFS(){if(PFS)return;if(!window.LightningFS)await loadJS("/chat/vendor/lightning-fs.min.js");FS=new LightningFS("xmmfs");PFS=FS.promises;await mkp("/home/user")}
async function needGit(){await needFS();if(!window.git){await loadJS("/chat/vendor/isomorphic-git.min.js");await loadJS("/chat/vendor/git-http-web.js")}}
function norm(p){const o=[];for(const s of p.split("/")){if(!s||s===".")continue;if(s==="..")o.pop();else o.push(s)}return "/"+o.join("/")}
const ab=p=>{p=String(p||"");if(p==="~"||p.startsWith("~/"))p=SH.env.HOME+p.slice(1);return norm(p.startsWith("/")?p:SH.cwd+"/"+p)};
async function stat(p){try{return await PFS.stat(p)}catch{return null}}
const isDir=async p=>{const s=await stat(p);return !!s&&s.isDirectory()};
async function mkp(p){let c="";for(const s of p.split("/").filter(Boolean)){c+="/"+s;if(!await stat(c))try{await PFS.mkdir(c)}catch{}}}
const dirOf=p=>p.split("/").slice(0,-1).join("/")||"/";
async function wr(p,d){await mkp(dirOf(p));await PFS.writeFile(p,d,"utf8")}
const rd=p=>PFS.readFile(p,"utf8");
async function rmr(p){const s=await stat(p);if(!s)return;if(s.isDirectory()){for(const n of await PFS.readdir(p))await rmr(p+"/"+n);await PFS.rmdir(p)}else await PFS.unlink(p)}
async function cpr(a,b){if(await isDir(a)){await mkp(b);for(const n of await PFS.readdir(a))await cpr(a+"/"+n,b+"/"+n)}else{await mkp(dirOf(b));await PFS.writeFile(b,await PFS.readFile(a))}}
async function walk(p,f){for(const n of(await PFS.readdir(p)).sort()){const q=(p==="/"?"":p)+"/"+n;if(n===".git")continue;if(await isDir(q))await walk(q,f);else await f(q)}}
const fl=a=>{const f=new Set(),r=[];a.forEach(x=>{if(/^-[A-Za-z]+$/.test(x))x.slice(1).split("").forEach(c=>f.add(c));else r.push(x)});return{f,r}};
const rel=p=>p==null?"(stdin)":p===SH.cwd?".":p.startsWith(SH.cwd+"/")?p.slice(SH.cwd.length+1):p;

function tok(line){
 const r=[];let cur="",q=null,has=false;
 for(let i=0;i<line.length;i++){const c=line[i];
  if(q){if(c===q)q=null;else if(c==="\\"&&q==='"'&&i+1<line.length)cur+=line[++i];else cur+=c}
  else if(c==='"'||c==="'"){q=c;has=true}
  else if(/\s/.test(c)){if(cur||has){r.push(cur);cur="";has=false}}
  else if(c==="\\"&&i+1<line.length)cur+=line[++i];
  else if(c==="|"||c===">"||c===";"||c==="&"){if(cur||has){r.push(cur);cur="";has=false}
   let o=c;if((c==="&"||c==="|")&&line[i+1]===c){o+=c;i++}else if(c===">"&&line[i+1]===">"){o=">>";i++}
   r.push({op:o})}
  else cur+=c}
 if(cur||has)r.push(cur);return r}
const unbalanced=l=>{let q=null;for(let i=0;i<l.length;i++){const c=l[i];if(q){if(c===q)q=null;else if(c==="\\"&&q==='"')i++}else if(c==='"'||c==="'")q=c;else if(c==="\\")i++}return !!q};

async function runLine(tk,hd,w){
 const segs=[];let cur=[],conn=";";
 for(const t of tk){if(t&&t.op&&["&&","||",";","&"].includes(t.op)){segs.push({conn,t:cur});cur=[];conn=t.op==="&"?";":t.op}else cur.push(t)}
 segs.push({conn,t:cur});let code=0;
 for(const s of segs){if(!s.t.length||STOP)continue;if(s.conn==="&&"&&code!==0)continue;if(s.conn==="||"&&code===0)continue;code=await runPipe(s.t,hd,w)}
 return code}
async function runPipe(tk,hd,w){
 const cmds=[];let cur=[];for(const t of tk){if(t&&t.op==="|"){cmds.push(cur);cur=[]}else cur.push(t)}cmds.push(cur);
 let input=hd==null?"":hd,code=0;
 for(let n=0;n<cmds.length;n++){
  let c=cmds[n],red=null;
  for(let k=0;k<c.length;k++)if(c[k]&&(c[k].op===">"||c[k].op===">>")){red={a:c[k].op===">>",f:c[k+1]};c.splice(k,2);break}
  c=c.filter(x=>typeof x==="string");if(!c.length)continue;
  const last=n===cmds.length-1;let buf="";
  const out=s=>{if(red||!last)buf+=s;else w(s)};
  code=await exec(c,input,out);
  if(red&&red.f){const p=ab(red.f);const old=red.a&&await stat(p)?await rd(p):"";await wr(p,old+buf)}
  else if(!last)input=buf}
 return code}
async function exec(a,i,w){
 const name=a[0],args=a.slice(1),fn=Object.prototype.hasOwnProperty.call(CMD,name)?CMD[name]:null;
 if(!fn){w(name+": command not found. Type help to see what is available.\n");return 127}
 try{return (await fn(args,i,w))|0}catch(e){w(name+": "+(e&&e.message||e)+"\n");return 1}}

const CMD={
 pwd:async(a,i,w)=>{w(SH.cwd+"\n");return 0},
 cd:async(a,i,w)=>{const p=ab(a[0]||"~");if(!await isDir(p)){w("cd: no such directory: "+(a[0]||"")+"\n");return 1}SH.cwd=p;return 0},
 echo:async(a,i,w)=>{let n=false;if(a[0]==="-n"){n=true;a=a.slice(1)}w(a.join(" ")+(n?"":"\n"));return 0},
 clear:async()=>0,true:async()=>0,false:async()=>1,
 sleep:async(a)=>{await new Promise(r=>setTimeout(r,Math.min(5,+a[0]||1)*1000));return 0},
 whoami:async(a,i,w)=>{w("xmm\n");return 0},
 uname:async(a,i,w)=>{w(a.includes("-a")?"Linux xmm-sandbox 6.1 x86_64 (in your browser)\n":"Linux\n");return 0},
 date:async(a,i,w)=>{w(new Date().toString()+"\n");return 0},
 env:async(a,i,w)=>{w(Object.entries(SH.env).map(([k,v])=>k+"="+v).join("\n")+"\n");return 0},
 export:async(a)=>{a.forEach(x=>{const m=x.match(/^(\w+)=(.*)$/);if(m)SH.env[m[1]]=m[2]});return 0},
 which:async(a,i,w)=>{const f=Object.prototype.hasOwnProperty.call(CMD,a[0]);if(f)w("/usr/bin/"+a[0]+"\n");return f?0:1},
 help:async(a,i,w)=>{w("Sandbox commands: ls cd pwd cat echo mkdir touch rm cp mv head tail wc grep find tree sort uniq curl node python git\nGit: clone status log branch init add commit ls-files remote\nUse > and >> to write files, | to pipe, && to chain, <<EOF for multi-line text.\nNot available: npm, pip, apt, sudo, servers.\n");return 0},
 ls:async(a,i,w)=>{const{f,r}=fl(a);let code=0;
  for(const t of(r.length?r:["."])){const p=ab(t),s=await stat(p);if(!s){w("ls: cannot access '"+t+"': No such file or directory\n");code=2;continue}
   if(r.length>1)w(t+":\n");
   let names=s.isDirectory()?(await PFS.readdir(p)).sort():[p.split("/").pop()];if(!f.has("a"))names=names.filter(n=>!n.startsWith("."));
   const rows=[];for(const n of names){const q=s.isDirectory()?p+"/"+n:p,st=await stat(q),d=st&&st.isDirectory();rows.push(f.has("l")?(d?"d ":"- ")+String(st?st.size:0).padStart(8)+" "+n+(d?"/":""):n+(d?"/":""))}
   w(rows.length?(f.has("l")?rows.join("\n"):rows.join("  "))+"\n":"")}return code},
 cat:async(a,i,w)=>{if(!a.length){w(i);return 0}for(const t of a){const p=ab(t);if(!await stat(p)||await isDir(p)){w("cat: "+t+": No such file\n");return 1}w(await rd(p))}return 0},
 mkdir:async(a)=>{for(const t of a.filter(x=>!x.startsWith("-")))await mkp(ab(t));return 0},
 touch:async(a)=>{for(const t of a){const p=ab(t);if(!await stat(p))await wr(p,"")}return 0},
 rm:async(a,i,w)=>{const{f,r}=fl(a);for(const t of r){const p=ab(t);if(p==="/"||p==="/home"){w("rm: refusing\n");return 1}const s=await stat(p);if(!s){if(!f.has("f")){w("rm: "+t+": No such file\n");return 1}continue}if(s.isDirectory()&&!f.has("r")&&!f.has("R")){w("rm: "+t+": is a directory (use -r)\n");return 1}await rmr(p)}return 0},
 cp:async(a,i,w)=>{const{f,r}=fl(a);if(r.length<2){w("usage: cp [-r] src dest\n");return 1}let d=ab(r[r.length-1]);for(const t of r.slice(0,-1)){const s=ab(t);if(!await stat(s)){w("cp: "+t+": No such file\n");return 1}if(await isDir(s)&&!f.has("r")&&!f.has("R")){w("cp: "+t+" is a directory (use -r)\n");return 1}await cpr(s,await isDir(d)?d+"/"+s.split("/").pop():d)}return 0},
 mv:async(a,i,w)=>{const r=a.filter(x=>!x.startsWith("-"));if(r.length<2){w("usage: mv src dest\n");return 1}const d=ab(r[r.length-1]);for(const t of r.slice(0,-1)){const s=ab(t);if(!await stat(s)){w("mv: "+t+": No such file\n");return 1}const to=await isDir(d)?d+"/"+s.split("/").pop():d;await mkp(dirOf(to));await PFS.rename(s,to)}return 0},
 head:async(a,i,w)=>{let n=10,fs=[];for(let k=0;k<a.length;k++){if(a[k]==="-n")n=+a[++k]||10;else if(/^-\d+$/.test(a[k]))n=+a[k].slice(1);else fs.push(a[k])}const t=fs.length?await rd(ab(fs[0])):i;w(t.split("\n").slice(0,n).join("\n")+"\n");return 0},
 tail:async(a,i,w)=>{let n=10,fs=[];for(let k=0;k<a.length;k++){if(a[k]==="-n")n=+a[++k]||10;else if(/^-\d+$/.test(a[k]))n=+a[k].slice(1);else fs.push(a[k])}const t=(fs.length?await rd(ab(fs[0])):i).replace(/\n$/,"");w(t.split("\n").slice(-n).join("\n")+"\n");return 0},
 wc:async(a,i,w)=>{const{f,r}=fl(a);const t=r.length?await rd(ab(r[0])):i;const L=(t.match(/\n/g)||[]).length,W=(t.trim()?t.trim().split(/\s+/).length:0);w((f.has("l")?String(L):f.has("w")?String(W):f.has("c")?String(t.length):L+" "+W+" "+t.length)+"\n");return 0},
 sort:async(a,i,w)=>{const{f,r}=fl(a);let l=(r.length?await rd(ab(r[0])):i).replace(/\n$/,"").split("\n");l.sort(f.has("n")?(x,y)=>parseFloat(x)-parseFloat(y):undefined);if(f.has("r"))l.reverse();w(l.join("\n")+"\n");return 0},
 uniq:async(a,i,w)=>{const l=i.replace(/\n$/,"").split("\n");w(l.filter((x,k)=>k===0||x!==l[k-1]).join("\n")+"\n");return 0},
 grep:async(a,i,w)=>{const{f,r}=fl(a);if(!r.length){w("usage: grep [-inrvlc] pattern [files]\n");return 2}
  let re;try{re=new RegExp(r[0],f.has("i")?"i":"")}catch{re=new RegExp(r[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),f.has("i")?"i":"")}
  const files=[];for(const t of r.slice(1)){const p=ab(t);if(await isDir(p)){if(f.has("r"))await walk(p,async q=>{files.push(q)});else w("grep: "+t+": is a directory (use -r)\n")}else files.push(p)}
  if(r.length===1)files.push(null);let hits=0;
  for(const p of files){let txt;try{txt=p===null?i:await rd(p)}catch{continue}const ls=txt.split("\n");let c=0;
   ls.forEach((l,k)=>{if(re.test(l)!==f.has("v")){c++;hits++;if(!f.has("l")&&!f.has("c"))w((files.length>1?rel(p)+":":"")+(f.has("n")?(k+1)+":":"")+l+"\n")}});
   if(f.has("l")&&c)w(rel(p)+"\n");if(f.has("c"))w((files.length>1?rel(p)+":":"")+c+"\n")}
  return hits?0:1},
 find:async(a,i,w)=>{let base=".",nm=null,ty=null;for(let k=0;k<a.length;k++){if(a[k]==="-name")nm=a[++k];else if(a[k]==="-type")ty=a[++k];else if(!a[k].startsWith("-"))base=a[k]}
  const re=nm?new RegExp("^"+nm.replace(/[.+^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$"):null;let n=0;
  const go=async p=>{for(const x of(await PFS.readdir(p)).sort()){if(x===".git")continue;const q=(p==="/"?"":p)+"/"+x,d=await isDir(q);
   if((!re||re.test(x))&&(!ty||(ty==="d")===d)){w(rel(q)+"\n");if(++n>300){w("…(more)\n");return true}}if(d&&await go(q))return true}};
  await go(ab(base));return 0},
 tree:async(a,i,w)=>{const b=ab(a.find(x=>!x.startsWith("-"))||".");let n=0;w(rel(b)+"\n");
  const go=async(p,pre,dep)=>{if(dep>3)return;const ns=(await PFS.readdir(p)).filter(x=>x!==".git"&&!x.startsWith(".")).sort();
   for(let k=0;k<ns.length&&n<200;k++){const q=p+"/"+ns[k],d=await isDir(q),last=k===ns.length-1;n++;w(pre+(last?"└── ":"├── ")+ns[k]+(d?"/":"")+"\n");if(d)await go(q,pre+(last?"    ":"│   "),dep+1)}};
  await go(b,"",1);return 0},
 curl:async(a,i,w)=>{const u=a.find(x=>/^https?:\/\//.test(x));if(!u){w("usage: curl [-o file] <url>\n");return 1}
  const r=await fetch(BASE+"/fetch?url="+encodeURIComponent(u));const j=await r.json();if(j.error){w("curl: "+j.error+"\n");return 1}
  const o=a.indexOf("-o");if(o>=0&&a[o+1]){await wr(ab(a[o+1]),j.body);w("saved "+a[o+1]+" ("+j.body.length+" bytes)\n");return 0}
  w(j.body+(j.body.endsWith("\n")?"":"\n"));return j.status<400?0:22},
 node:async(a,i,w)=>{let code="",argv=[];if(a[0]==="-e"||a[0]==="-p"){code=a[1]||"";argv=a.slice(2)}else if(a[0]){const p=ab(a[0]);if(!await stat(p)){w("node: cannot find "+a[0]+"\n");return 1}code=await rd(p);argv=[p,...a.slice(1)]}else{w("usage: node file.js | node -e \"code\"\n");return 1}
  return runFrame("node",{code,argv},w)},
 python:async(a,i,w)=>{let code="";if(a[0]==="-c")code=a[1]||"";else if(a[0]){const p=ab(a[0]);if(!await stat(p)){w("python: can't open file "+a[0]+"\n");return 1}code=await rd(p)}else{w("usage: python file.py | python -c \"code\"\n");return 1}
  return runFrame("py",{code},w)},
 git:async(a,i,w)=>gitCmd(a,w)};
CMD.python3=CMD.python;CMD.ll=(a,i,w)=>CMD.ls(["-l",...a],i,w);

/* ---------- git (real, via isomorphic-git and our Worker as CORS proxy) ---------- */
async function repoRoot(p){let d=p;for(;;){if(await isDir(d+"/.git"))return d;if(d==="/")return null;d=dirOf(d)}}
async function gitCmd(a,w){
 await needGit();const g=window.git,fs=FS,http=window.GitHttp,sub=a[0],args=a.slice(1),au={name:"XMM AI",email:"ai@xmm-ai.com"};
 if(!sub){w("usage: git clone|status|log|branch|init|add|commit|ls-files|remote\n");return 1}
 try{
  if(sub==="clone"){let url=args.find(x=>!x.startsWith("-"));const rest=args.filter(x=>!x.startsWith("-")&&x!==url);
   if(!url){w("usage: git clone <url> [folder]\n");return 1}
   if(/^[\w.-]+\/[\w.-]+$/.test(url))url="https://github.com/"+url;
   const nm=rest[0]||url.replace(/\/+$/,"").split("/").pop().replace(/\.git$/,""),d=ab(nm);
   if(await stat(d)&&(await PFS.readdir(d)).length){w("fatal: destination path '"+nm+"' already exists and is not empty\n");return 128}
   w("Cloning into '"+nm+"'...\n");let ph="";
   await g.clone({fs,http,dir:d,url,corsProxy:BASE+"/git",singleBranch:true,depth:1,onProgress:p=>{if(p.phase!==ph){ph=p.phase;w("  "+p.phase+"…\n")}}});
   const n=[];await walk(d,async q=>{n.push(q)});w("done. "+n.length+" files.\n");return 0}
  if(sub==="init"){const d=ab(args[0]||".");await mkp(d);await g.init({fs,dir:d});w("Initialized empty Git repository in "+rel(d)+"/.git\n");return 0}
  const dir=await repoRoot(SH.cwd);if(!dir){w("fatal: not a git repository\n");return 128}
  if(sub==="status"){const m=await g.statusMatrix({fs,dir});const L=[];
   for(const[f,h,wd,st]of m){if(h===1&&wd===1&&st===1)continue;L.push((h===0&&wd===2?"?? ":st===2||st===3?"M  ":wd===0?" D ":" M ")+f)}
   w("On branch "+(await g.currentBranch({fs,dir})||"HEAD")+"\n"+(L.length?L.join("\n")+"\n":"nothing to commit, working tree clean\n"));return 0}
  if(sub==="log"){const n=+((args.find(x=>/^-\d+$/.test(x))||"-5").slice(1)),ls=await g.log({fs,dir,depth:n});
   ls.forEach(c=>w("commit "+c.oid+"\nAuthor: "+c.commit.author.name+" <"+c.commit.author.email+">\nDate:   "+new Date(c.commit.author.timestamp*1000).toString()+"\n\n    "+c.commit.message.trim()+"\n\n"));return 0}
  if(sub==="branch"){const cur=await g.currentBranch({fs,dir});(await g.listBranches({fs,dir})).forEach(b=>w((b===cur?"* ":"  ")+b+"\n"));return 0}
  if(sub==="ls-files"){(await g.listFiles({fs,dir})).forEach(f=>w(f+"\n"));return 0}
  if(sub==="remote"){(await g.listRemotes({fs,dir})).forEach(r=>w(r.remote+"\t"+r.url+"\n"));return 0}
  if(sub==="add"){for(const t of args){if(t==="."||t==="-A"){const m=await g.statusMatrix({fs,dir});for(const[f,,wd]of m){if(wd===0)await g.remove({fs,dir,filepath:f});else await g.add({fs,dir,filepath:f})}}else await g.add({fs,dir,filepath:ab(t).slice(dir.length+1)})}return 0}
  if(sub==="commit"){const k=args.indexOf("-m"),msg=k>=0?args[k+1]:"update";const o=await g.commit({fs,dir,message:msg,author:au});w("[commit "+o.slice(0,7)+"] "+msg+"\n");return 0}
  w("git "+sub+": not supported here. Try clone, status, log, branch, init, add, commit, ls-files, remote.\n");return 1
 }catch(e){w("fatal: "+(e&&e.message||e)+(/Failed to fetch|NetworkError/i.test(String(e&&e.message))?" (is the Worker updated with the /git route?)":"")+"\n");return 128}}

/* ---------- node + python run in sandboxed iframes (no access to the site's data) ---------- */
function nodeSandbox(){
 const P={};let nid=0;
 addEventListener("message",async e=>{const m=e.data||{};
  if(m.t==="r"){const p=P[m.id];if(p){delete P[m.id];m.er?p.no(new Error(m.er)):p.ok(m.r)}return}
  if(m.t!=="run")return;
  const out=s=>parent.postMessage({t:"o",s:String(s)},"*");
  const fmt=a=>a.map(x=>{if(typeof x==="string")return x;try{return typeof x==="object"?JSON.stringify(x,null,2):String(x)}catch{return String(x)}}).join(" ");
  const con={log:(...a)=>out(fmt(a)+"\n"),info:(...a)=>out(fmt(a)+"\n"),warn:(...a)=>out(fmt(a)+"\n"),error:(...a)=>out(fmt(a)+"\n")};
  const call=(op,a)=>new Promise((ok,no)=>{const id=++nid;P[id]={ok,no};parent.postMessage({t:"fs",id,op,a},"*")});
  const rp=p=>String(p).startsWith("/")?String(p):(m.cwd+"/"+p);
  const fs={promises:{readFile:p=>call("read",[rp(p)]),writeFile:(p,d)=>call("write",[rp(p),String(d)]),readdir:p=>call("ls",[rp(p)]),mkdir:p=>call("mkdir",[rp(p)]),unlink:p=>call("rm",[rp(p)])}};
  const path={join:(...a)=>a.join("/").replace(/\/+/g,"/"),basename:p=>String(p).split("/").pop(),dirname:p=>String(p).split("/").slice(0,-1).join("/")||"/",extname:p=>{const b=String(p).split("/").pop(),i=b.lastIndexOf(".");return i>0?b.slice(i):""},resolve:(...a)=>rp(a.join("/"))};
  const req=n=>{n=String(n).replace(/^node:/,"");if(n==="fs")return fs;if(n==="path")return path;if(n==="util")return{inspect:x=>fmt([x]),format:(...a)=>fmt(a)};if(n==="os")return{EOL:"\n",platform:()=>"linux"};throw new Error("Cannot find module '"+n+"' (only fs.promises, path, util and os exist here)")};
  const proc={argv:["node",...(m.argv||[])],env:{},cwd:()=>m.cwd,platform:"linux",exit:c=>{throw{__exit:c|0}},stdout:{write:out}};
  let code=0;
  try{const F=Object.getPrototypeOf(async function(){}).constructor;await new F("console","require","process","module","exports",m.code)(con,req,proc,{exports:{}},{})}
  catch(x){if(x&&x.__exit!==undefined)code=x.__exit;else{out((x&&x.stack||x)+"\n");code=1}}
  parent.postMessage({t:"d",c:code},"*")})}
function pySandbox(){
 let py=null;
 addEventListener("message",async e=>{const m=e.data||{};if(m.t!=="run")return;
  const out=s=>parent.postMessage({t:"o",s:String(s)},"*");
  try{
   if(!py){out("(loading Python… the first run takes a little while)\n");
    await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";s.onload=ok;s.onerror=()=>no(new Error("could not load Python (blocked network?)"));document.head.appendChild(s)});
    py=await loadPyodide()}
   py.setStdout({batched:s=>out(s+"\n")});py.setStderr({batched:s=>out(s+"\n")});
   await py.runPythonAsync(m.code);parent.postMessage({t:"d",c:0},"*")}
  catch(x){out(String(x&&x.message||x)+"\n");parent.postMessage({t:"d",c:1},"*")}})}
const FR={};
async function fsOp(op,a){await needFS();
 if(op==="read")return rd(a[0]);if(op==="write"){await wr(a[0],a[1]);return true}
 if(op==="ls")return PFS.readdir(a[0]);if(op==="mkdir"){await mkp(a[0]);return true}if(op==="rm"){await rmr(a[0]);return true}throw new Error("bad op")}
async function runFrame(kind,msg,w){
 await needFS();
 return new Promise(res=>{
  let f=kind==="py"?FR.py:null,fresh=false;
  if(!f){f=document.createElement("iframe");f.sandbox="allow-scripts";f.style.cssText="display:none";f.srcdoc="<script>("+(kind==="node"?nodeSandbox:pySandbox).toString()+")()<\/script>";document.body.appendChild(f);fresh=true;if(kind==="py")FR.py=f}
  let done=false;
  const fin=c=>{if(done)return;done=true;clearTimeout(tm);removeEventListener("message",on);if(kind==="node")f.remove();res(c)};
  const on=async e=>{if(e.source!==f.contentWindow)return;const m=e.data||{};
   if(m.t==="o")w(m.s);else if(m.t==="d")fin(m.c||0);
   else if(m.t==="fs"){let r,er;try{r=await fsOp(m.op,m.a)}catch(x){er=String(x&&x.message||x)}f.contentWindow.postMessage({t:"r",id:m.id,r,er},"*")}};
  addEventListener("message",on);
  const tm=setTimeout(()=>{w("\n[stopped: took longer than "+(kind==="py"?90:20)+" seconds]\n");if(kind==="py"){f.remove();delete FR.py}fin(124)},kind==="py"?90000:20000);
  const send=()=>f.contentWindow.postMessage({t:"run",...msg,cwd:SH.cwd},"*");
  if(fresh)f.addEventListener("load",send,{once:true});else send()})}

/* ================= running command blocks with a live terminal box ================= */
function termRow(){
 const row=T().el("row tm",'<div class="tmh"><i class="tmd"></i><b>sandbox</b><em>running…</em></div><pre class="tmo"></pre>');
 const pre=row.querySelector("pre"),st=row.querySelector("em"),dot=row.querySelector("i");let size=0;
 return{w(s){if(size>30000)return;size+=s.length;if(s.startsWith("\u0001"))pre.insertAdjacentHTML("beforeend",'<span class="pc">'+esc(s.slice(1))+"</span>");else pre.insertAdjacentHTML("beforeend",esc(s));T().bottom&&T().bottom()},
  end(code){st.textContent=STOP?"stopped":code===0?"done":"exit "+code;dot.className="tmd "+(code===0&&!STOP?"ok":"bad")}}}
async function runBlock(code){
 await needFS();const t=termRow();let tr="";
 const w=s=>{t.w(s);tr+=s.startsWith("\u0001")?s.slice(1):s};
 const lines=String(code).split("\n");let rc=0;
 for(let n=0;n<lines.length&&!STOP;n++){
  let ln=lines[n];if(!ln.trim()||ln.trim().startsWith("#"))continue;
  while(unbalanced(ln)&&n+1<lines.length)ln+="\n"+lines[++n];
  let hd=null;const m=ln.match(/<<-?\s*(['"]?)([A-Za-z_]\w*)\1/);
  if(m){const body=[];n++;while(n<lines.length&&lines[n].trim()!==m[2]){body.push(lines[n]);n++}hd=body.join("\n")+"\n";ln=ln.replace(m[0],"")}
  w("\u0001$ "+ln.trim()+"\n");
  ln=ln.replace(/\s*(2>&1|&>\s*\/dev\/null|[12]?>\s*\/dev\/null)/g," ");
  try{rc=await runLine(tok(ln),hd,w)}catch(e){w((e&&e.message||e)+"\n");rc=1}}
 t.end(rc);return tr+(rc?"(exit code "+rc+")\n":"")}

/* ================= after each AI answer: save files, run commands, feed results back ================= */
async function after(out){
 if(!auto)rounds=0;auto=false;
 const bl=blocksOf(out);
 const files=bl.filter(b=>b.name&&!b.lang.startsWith("xmm-"));
 if(files.length){try{await needFS();for(const f of files)await wr(ab(f.name),f.code)}catch{}}
 if(bl.some(b=>b.lang==="xmm-ask"))return;
 const runs=bl.filter(b=>b.lang==="xmm-run");if(!runs.length)return;
 if(rounds>=6){T().say("⎿ Stopped after 6 rounds of commands. Say “continue” to keep going.");return}
 rounds++;STOP=false;let tr="";
 for(const r of runs){if(STOP)break;tr+=await runBlock(r.code)+"\n"}
 if(STOP){T().say("⎿ Interrupted");return}
 auto=true;T().say("⎿ sending the results to the AI…");
 T().send("[sandbox results]\n"+(tr.length>4500?tr.slice(0,1500)+"\n…(middle cut)…\n"+tr.slice(-3000):tr)+"\nContinue: briefly tell the user what happened, or run more commands if the task is not finished.",true)}
document.addEventListener("keydown",e=>{if(e.key==="Escape")STOP=true});

/* /run <command> typed by the user */
async function userRun(cmd){STOP=false;await runBlock(cmd)}

window.XMM_AGENT={after,userRun,parseInfo};
})();
