/* xmmgpt v591: file cards + code side panel (terminal style) */
(function(){
"use strict";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const EXT={html:"html",htm:"html",css:"css",scss:"scss",javascript:"js",js:"js",jsx:"jsx",typescript:"ts",ts:"ts",tsx:"tsx",python:"py",py:"py",json:"json",bash:"sh",sh:"sh",shell:"sh",zsh:"sh",powershell:"ps1",bat:"bat",c:"c",cpp:"cpp","c++":"cpp",csharp:"cs","c#":"cs",cs:"cs",java:"java",kotlin:"kt",swift:"swift",go:"go",golang:"go",rust:"rs",rs:"rs",php:"php",ruby:"rb",rb:"rb",sql:"sql",lua:"lua",luau:"lua",markdown:"md",md:"md",xml:"xml",svg:"svg",yaml:"yml",yml:"yml",toml:"toml",ini:"ini",dart:"dart",r:"r"};
const DEF={html:"index.html",css:"styles.css",js:"script.js",py:"main.py",md:"README.md",json:"data.json",sh:"commands.sh",java:"Main.java",rs:"main.rs",go:"main.go",c:"main.c",cpp:"main.cpp",lua:"script.lua",sql:"query.sql",svg:"image.svg"};
const TYPE={html:"HTML page",css:"CSS stylesheet",js:"JavaScript",jsx:"React JSX",ts:"TypeScript",tsx:"React TSX",py:"Python script",json:"JSON data",sh:"Shell script",md:"Markdown",svg:"SVG image",lua:"Lua script",java:"Java",c:"C source",cpp:"C++ source",cs:"C# source",go:"Go",rs:"Rust",php:"PHP",sql:"SQL",txt:"Text file"};
const FN=/(?:^|[\s`*"'(:])((?:[\w-]+\/)*[\w.-]*\w\.(?:html?|css|scss|jsx?|tsx?|py|json|sh|md|java|kt|swift|go|rs|php|rb|sql|lua|xml|svg|ya?ml|toml|txt|cpp|cs|c|h))(?=$|[\s`*"'):,])/i;
const extOf=n=>(n.split(".").pop()||"").toLowerCase();
function pickName(info,code,before,used){
 const parts=info.trim().split(/\s+/).filter(Boolean),first=(parts[0]||"").toLowerCase();
 let m=info.match(FN),name=m&&m[1];
 if(!name){const last=(before||"").trim().split("\n").pop()||"";if(last.length<90){m=last.match(FN);name=m&&m[1]}}
 if(!name){m=(code.split("\n")[0]||"").match(/^\s*(?:\/\/|#|\/\*|<!--|--)\s*(?:file:\s*)?([\w./-]+\.\w{1,5})\s*(?:\*\/|-->)?\s*$/i);name=m&&m[1]}
 let lang=EXT[first]?first:"";
 if(!name){let x=EXT[first];if(!x){x=/^\s*<(!doctype html|html)/i.test(code)?"html":/^\s*<svg/i.test(code)?"svg":"txt"}name=DEF[x]||("snippet."+x)}
 name=name.replace(/^\/+/,"").replace(/\.\.\//g,"");
 const base=name;let i=2;while(used[name.toLowerCase()])name=base.replace(/(\.\w+)?$/,"-"+(i++)+"$1");used[name.toLowerCase()]=1;
 const ext=extOf(name);return{name,ext,type:TYPE[ext]||(lang||ext||"text").toUpperCase()+" file"}}
const size=n=>n<1024?n+" B":(n/1024).toFixed(1)+" KB";
const canPreview=x=>/^(html?|svg|md)$/.test(x);
function card(info,code,closed,before,used){
 const f=pickName(info,code,before,used),lines=code?code.split("\n").length:0;
 return '<div class="fc'+(closed?"":" wr")+'" data-name="'+esc(f.name)+'" data-ext="'+esc(f.ext)+'" data-type="'+esc(f.type)+'"><button class="fm" data-act="code" type="button"><i class="fi">'+esc(f.ext.slice(0,4))+'</i><span class="ft"><b>'+esc(f.name)+'</b><small>'+(closed?"Done ✓ · "+esc(f.type)+" · "+size(new Blob([code]).size):"writing…")+' · <em>+'+lines+'</em></small></span></button><div class="fb"><button data-act="code" type="button">&lt;/&gt; Code</button>'+(canPreview(f.ext)?'<button data-act="preview" type="button">▶ Preview</button>':"")+'<button data-act="copy" type="button">Copy</button><button class="dl" data-act="download" type="button">↓ Download</button></div><pre hidden><code>'+esc(code)+"</code></pre></div>"}
window.XMM_CARD=card;

const log=document.getElementById("log"),body=document.body;
const read=c=>({name:c.dataset.name,ext:c.dataset.ext,type:c.dataset.type,code:c.querySelector("code").textContent,el:c,msg:c.closest(".body,#va")});
const all=()=>[...log.querySelectorAll(".fc")];
function save(name,data){const a=document.createElement("a");a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:"application/octet-stream"}));a.download=name;body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const dl=f=>save(f.name.split("/").pop(),f.code);
function copy(t,b){const old=b.textContent,done=s=>{b.textContent=s;setTimeout(()=>b.textContent=old,1300)};(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>done("Copied ✓"),()=>done("Copy failed"))}
/* tiny zip writer (no compression) */
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function zip(files){const enc=new TextEncoder(),parts=[],dir=[],used={};let off=0;
 const u=(...a)=>{const out=[];a.forEach(([v,n])=>{for(let i=0;i<n;i++)out.push((v>>>(8*i))&255)});return new Uint8Array(out)};
 files.forEach(f=>{let nm=f.name,i=2;while(used[nm])nm=f.name.replace(/(\.\w+)?$/,"-"+(i++)+"$1");used[nm]=1;
  const n=enc.encode(nm),d=enc.encode(f.code);let c=~0;for(const x of d)c=CRC[(c^x)&255]^(c>>>8);c=~c>>>0;
  const common=[[20,2],[0x800,2],[0,2],[0,2],[33,2],[c,4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
  parts.push(u([0x04034b50,4],...common),n,d);dir.push(u([0x02014b50,4],[20,2],...common,[0,2],[0,2],[0,2],[0,4],[off,4]),n);off+=30+n.length+d.length});
 const ds=dir.reduce((a,b)=>a+b.length,0);return new Blob([...parts,...dir,u([0x06054b50,4],[0,4],[files.length,2],[files.length,2],[ds,4],[off,4],[0,2])],{type:"application/zip"})}

/* side panel */
const P=document.createElement("aside");P.id="cx";P.setAttribute("aria-label","Code panel");
P.innerHTML='<div class="ch"><span class="cn"></span><em class="cl"></em><button data-p="close" type="button" aria-label="Close panel">✕</button></div><div class="cbar"><div class="tabs"><button data-p="code" type="button">Code</button><button data-p="preview" type="button">Preview</button></div><div class="acts"><button data-p="copy" type="button">Copy</button><button data-p="download" type="button">↓ Download</button></div></div><div class="cmain"></div><div class="ctree"><div class="th"><span>Files in this chat</span><button data-p="zip" type="button">↓ .zip</button></div><div class="tl"></div></div>';
body.appendChild(P);
const q=s=>P.querySelector(s);
let sel=-1,view="code",shown="";
function previewDoc(f){
 if(f.ext=="svg")return '<body style="margin:0;display:grid;place-items:center;min-height:100vh">'+f.code;
 if(f.ext=="md")return '<meta charset="utf-8"><body style="font:15px/1.6 system-ui;padding:16px;white-space:pre-wrap">'+esc(f.code);
 const sib=f.msg?[...f.msg.querySelectorAll(".fc")].map(read):[];
 const find=h=>sib.find(s=>s.name.split("/").pop()==h.split(/[?#]/)[0].split("/").pop());
 return f.code.replace(/<link\b[^>]*href=["'](?!https?:|\/\/)([^"']+)["'][^>]*>/gi,(m,h)=>{const s=find(h);return s?"<style>"+s.code+"</style>":m})
  .replace(/<script\b([^>]*)src=["'](?!https?:|\/\/)([^"']+)["']([^>]*)>\s*<\/script>/gi,(m,a,h,b)=>{const s=find(h);return s?"<script"+a+b+">"+s.code.replace(/<\/script/gi,"<\\/script")+"<\/script>":m})}
function draw(){
 const cs=all();if(!cs[sel]){close();return}
 const f=read(cs[sel]),pv=canPreview(f.ext);if(!pv)view="code";
 q(".cn").textContent=f.name;q(".cl").textContent="+"+f.code.split("\n").length;
 const pb=q('[data-p="preview"]');pb.disabled=!pv;pb.title=pv?"":"Preview works for HTML, SVG and Markdown";
 q('[data-p="code"]').classList.toggle("on",view=="code");pb.classList.toggle("on",view=="preview");
 const key=view+"\u0001"+f.name+"\u0001"+f.code;
 if(key!=shown){shown=key;const m=q(".cmain");
  if(view=="code"){const y=m.scrollTop;m.innerHTML='<div class="src">'+f.code.split("\n").map((l,i)=>'<div><u>'+(i+1)+'</u><code>'+(esc(l)||" ")+"</code></div>").join("")+"</div>";m.scrollTop=y}
  else{m.innerHTML="";const fr=document.createElement("iframe");fr.setAttribute("sandbox","allow-scripts allow-modals allow-pointer-lock");fr.title="Preview of "+f.name;fr.srcdoc=previewDoc(f);m.appendChild(fr)}}
 q(".tl").innerHTML=cs.map((c,i)=>'<button type="button" data-i="'+i+'" class="'+(i==sel?"on":"")+'"><i>↓</i>'+esc(c.dataset.name)+"</button>").join("")}
function open(i,v){sel=i;view=v||"code";shown="";body.classList.add("cxo");const t=document.getElementById("ta");if(t&&innerWidth<=900)t.blur();draw()}
function close(){body.classList.remove("cxo");shown="";q(".cmain").innerHTML=""}
P.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
 if(t.dataset.i!=null){sel=+t.dataset.i;shown="";draw();return}
 const a=t.dataset.p,c=all()[sel];if(a=="close")return close();if(!c)return;
 if(a=="code"||a=="preview"){view=a;draw()}else if(a=="copy")copy(read(c).code,t);else if(a=="download")dl(read(c));else if(a=="zip")save("xmmai-files.zip",zip(all().map(read)))});
document.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t||P.contains(t))return;const a=t.dataset.act;
 if(a=="zipmsg"){const m=t.closest(".body,#va");return save("xmmai-files.zip",zip([...m.querySelectorAll(".fc")].map(read)))}
 const c=t.closest(".fc");if(!c||!log.contains(c))return;
 if(a=="download")dl(read(c));else if(a=="copy")copy(read(c).code,t);else open(all().indexOf(c),a)});
addEventListener("keydown",e=>{if(e.key=="Escape"&&body.classList.contains("cxo")){e.stopImmediatePropagation();close()}},true);

/* top bar button */
const tb=document.createElement("button");tb.id="fbtn";tb.type="button";tb.hidden=true;
const top=document.getElementById("top");{const nb0=document.getElementById("nbtn");top.insertBefore(tb,nb0&&nb0.parentNode===top?nb0:null)}
tb.hidden=false;tb.innerHTML='<span style="color:#ff5a7a;margin-right:5px">♥</span>Donate';tb.onclick=()=>{if(window.XMM_DONATE)window.XMM_DONATE()};
let pend=false;
new MutationObserver(()=>{if(pend)return;pend=true;requestAnimationFrame(()=>{pend=false;const n=all().length;body.classList.toggle("hasf",!!n);if(body.classList.contains("cxo"))draw()})}).observe(log,{childList:true,subtree:true});
})();
