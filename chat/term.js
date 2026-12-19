(()=>{
"use strict";
const VER="6.1.9",CFG=window.XMM_CONFIG||{},K={chats:"xmm5.chats",auth:"xmm5.auth",cur:"xmm5.cur",cv:"xmm5.cv"};
const syncX=()=>{try{window.XMM_X&&XMM_X.sync&&XMM_X.sync()}catch(e){}};
const $=s=>document.querySelector(s),log=$("#log"),ta=$("#ta"),menu=$("#menu"),mas=$("#mas");
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
/* old PWA caches from earlier versions must not serve the old UI */
try{if(ls.get(K.cv)!==VER){ls.set(K.cv,VER);navigator.serviceWorker&&navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister()));window.caches&&caches.keys().then(k=>k.forEach(x=>caches.delete(x)))}}catch{}
const TABK="xmm617.tab",SCK="xmm617.sc";let tab="chat"; /* v720: code is part of normal chat */
let auth=ls.get(K.auth,null),chats=ls.get(K.chats,[]),cur=null,busy=null,mode=null,pick=null,lastActive=Date.now(),modelCache=null;
/* v710 STORAGE: full chats (with pictures) live in IndexedDB; localStorage keeps a light text copy for instant start. */
const lite=c=>Object.assign({},c,{m:(c.m||[]).map(m=>{if(!m.imgs&&!m.img)return m;const r=Object.assign({},m);r.hasImg=(m.imgs?m.imgs.length:0)+(m.img?1:0);delete r.imgs;delete r.img;return r})});
const lsTry=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const IDBN="xllm-chats";let idbT=0,idbBusy=0;
const idbOpen=()=>new Promise((res,rej)=>{try{const q=indexedDB.open(IDBN,1);q.onupgradeneeded=()=>q.result.createObjectStore("s");q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}catch(e){rej(e)}});
const idbPut=v=>idbOpen().then(d=>new Promise(res=>{try{const tx=d.transaction("s","readwrite");tx.objectStore("s").put(v,"chats");tx.oncomplete=()=>{d.close();res(true)};tx.onerror=tx.onabort=()=>{d.close();res(false)}}catch(e){res(false)}})).catch(()=>false);
const idbGet=()=>idbOpen().then(d=>new Promise(res=>{try{const r=d.transaction("s","readonly").objectStore("s").get("chats");r.onsuccess=()=>{d.close();res(r.result||null)};r.onerror=()=>{d.close();res(null)}}catch(e){res(null)}})).catch(()=>null);
const idbFlush=()=>{clearTimeout(idbT);idbT=0;const all=chats.slice(0,200);return idbPut(all)};
const idbSoon=()=>{if(idbT)return;idbT=setTimeout(idbFlush,250)};
const save=()=>{const all=chats.slice(0,200),l=all.map(lite);if(!lsTry(K.chats,l)){if(!lsTry(K.chats,l.slice(0,60)))lsTry(K.chats,l.slice(0,20))}idbSoon();try{renderSide()}catch(e){}try{window.XMMACC&&XMMACC.dirty()}catch(e){}};
addEventListener("pagehide",()=>{try{idbFlush()}catch(e){}});document.addEventListener("visibilitychange",()=>{if(document.visibilityState=="hidden"){try{idbFlush()}catch(e){}}});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const blobToData=u=>fetch(u).then(r=>r.blob()).then(b=>new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=()=>res(u);f.readAsDataURL(b)})).catch(()=>u);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ago=t=>{const s=(Date.now()-t)/1e3;return s<60?"now":s<3600?Math.floor(s/60)+"m ago":s<86400?Math.floor(s/3600)+"h ago":s<604800?Math.floor(s/86400)+"d ago":Math.floor(s/604800)+"w ago"};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function el(cls,html){const d=document.createElement("div");d.className=cls;if(html!=null)d.innerHTML=html;log.appendChild(d);bottom();return d}
let stick=true;log.addEventListener("scroll",()=>{stick=log.scrollHeight-log.scrollTop-log.clientHeight<80});
function bottom(f){if(stick||f)log.scrollTop=log.scrollHeight}
const say=(t,c="dim")=>el("row "+c,esc(t));

/* ---------- markdown (small, safe) ---------- */
function md(src){
 const blocks=[],keep=[],R=window.XMM_RICH;src=src.replace(/```([^\n`]*)(?:\n|(?=```|$))([\s\S]*?)(```|$)/g,(m,l,c,end,at,all)=>{
  const fm=R&&l.match(/^\s*form\b\s*(.*)$/i);if(fm){const h=end==="```"||window.__xmmFin?R.form(fm[1],c):'<p>Building the form…</p>';if(h)return"\n\u0001"+(keep.push(h)-1)+"\u0001\n"}
  if(/^\s*(markdown|md|table|leaderboard|text|)\s*$/i.test(l)){const ls=c.trim().split("\n");if(ls.length>1&&ls.every(x=>!x.trim()||/^\s*(\||#)/.test(x))&&/\n\s*\|[\s:|-]*-[\s:|-]*(\n|$)/.test(c))return"\n"+c+"\n"}blocks.push([l,c.replace(/\n$/,""),end==="```"||!!window.__xmmFin,all.slice(Math.max(0,at-200),at)]);return "\u0000"+(blocks.length-1)+"\u0000"});
 const used={};
 if(R)src=src.split("\u0000").map((x,i)=>i%2?x:R.take(x,keep)).join("\u0000");
 let h=esc(src);
 const inl=t=>t.replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/(^|[\s(])\*([^*\s](?:[^*\n]*[^*\s])?)\*(?=$|[\s).,;:!?])/g,"$1<i>$2</i>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
 const out=[];let list=null;
 const flush=()=>{if(list){out.push("<"+list.t+">"+list.i.map(x=>"<li>"+inl(x)+"</li>").join("")+"</"+list.t+">");list=null}};
 let para=[];const fp=()=>{if(para.length){out.push("<p>"+inl(para.join("<br>"))+"</p>");para=[]}};
 const L=h.split("\n");
 for(let n=0;n<L.length;n++){
  const ln=L[n];let m;
  if(/^\u0001\d+\u0001$/.test(ln.trim())){fp();flush();out.push(ln.trim());continue}
  const tb=R&&R.table(L,n,inl);if(tb){fp();flush();out.push(tb.html);n=tb.end;continue}
  if(/^\u0000\d+\u0000$/.test(ln.trim())){fp();flush();out.push(ln.trim());continue}
  if(m=ln.match(/^\s*[-*]\s+(.*)/)){fp();if(!list||list.t!="ul"){flush();list={t:"ul",i:[]}}list.i.push(m[1]);continue}
  if(m=ln.match(/^\s*\d+[.)]\s+(.*)/)){fp();if(!list||list.t!="ol"){flush();list={t:"ol",i:[]}}list.i.push(m[1]);continue}
  if(m=ln.match(/^#{1,6}\s+(.*)/)){fp();flush();out.push("<h3>"+inl(m[1])+"</h3>");continue}
  if(m=ln.match(/^&gt;\s?(.*)/)){fp();flush();out.push("<blockquote>"+inl(m[1])+"</blockquote>");continue}
  if(!ln.trim()){fp();flush();continue}
  flush();para.push(ln)}
 fp();flush();
 let res=out.join("").replace(/\u0001(\d+)\u0001/g,(m,i)=>keep[+i]||"").replace(/\u0000(\d+)\u0000/g,(m,i)=>{const [l,c,done,before]=blocks[+i];if(window.XMM_CARD)return XMM_CARD(l,c,done,before,used);return '<div class="cb"><header><span>'+esc(l||"code")+'</span><button data-copy>copy</button></header><pre><code>'+esc(c)+"</code></pre></div>"});
 if(blocks.length>1&&blocks.every(b=>b[2]))res+='<div class="fsum"><span>Created '+blocks.length+' files <em>+'+blocks.reduce((n,b)=>n+b[1].split("\n").length,0)+'</em></span><button class="fzip" data-act="zipmsg" type="button">↓ Download all (.zip)</button></div>';
 return res
}
log.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(b){const t=b.closest(".cb").querySelector("code").textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(()=>{}).finally(()=>{b.textContent="copied";setTimeout(()=>b.textContent="copy",1200)})}});

/* ---------- mascot ---------- */
const XM=window.XMM_MAS;
const SVG0='<svg viewBox="-2 -18 50 74" shape-rendering="crispEdges"><rect x="0" y="4" width="46" height="42" fill="#d97757"/><rect x="12" y="14" width="7" height="12" fill="#1b1a19"/><rect x="28" y="14" width="7" height="12" fill="#1b1a19"/><rect x="8" y="46" width="5" height="8" fill="#d97757"/><rect x="33" y="46" width="5" height="8" fill="#d97757"/>'+XM.SVGHAT+'</svg>';
const ICO='<img class="appico" src="/chat/pwa-512.png?v=1151" alt="xmmgpt" width="96" height="96" draggable="false" style="display:block;margin:0 auto 10px;width:96px;height:96px">';const SVGF=()=>{try{if(window.XMM_X&&XMM_X.svg)return XMM_X.svg()}catch(e){}return SVG0};
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
let ptr=null,ptrT=0,voiceOpen=false;
const HARD=/\d\s*[+\-*\/×÷^=]\s*\d|equation|solve|calculat|derivative|integral|algebra|physics|\bmath|theorem|prove|algorithm|\bcode\b|function|compile|chemistr|formula|sqrt|probability|percent|matrix|geometry|statistic|python|javascript|html|css/i;
const HAPPY=/😊|😄|🎉|great|awesome|glad|nice|welcome|\bhello\b|\bhi\b|\bhey\b|thank|good|\byes\b|happy|congrat|love|fun|cool/i;
const SAD=/sorry|\bsad\b|can.?t|cannot|unable|unfortunately|failed|error|don.?t know|not sure/i;
function mood(t){return[XM.detect(t),HARD.test(t)]}
function Mas(root,tgt){
 let eyes=[];
 const o={root,asleep:false,x:"neutral",
  set(x,g){root.className=root.className.replace(/\bx-\w+|\bglasses\b/g,"").replace(/\s+/g," ").trim();root.classList.add("x-"+x);if(g)root.classList.add("glasses");o.x=x},
  sleep(v){o.asleep=v;root.classList.toggle("slp",v)},
  aim(){if(!root.getClientRects().length)return;let lx=0,ly=0;
   if(!o.asleep&&!root.classList.contains("blk")){
    if(o.x==="think"){lx=-3;ly=-4}else if(o.x==="listen"){}else{const r=root.getBoundingClientRect(),[tx,ty]=tgt(),dx=tx-(r.left+r.width/2),dy=ty-(r.top+r.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160);lx=Math.round(dx/d*4*k);ly=Math.round(dy/d*3*k)}}
   eyes.forEach(e=>e.style.transform="translate("+lx+"px,"+ly+"px)")},
  blink(){if(o.asleep)return;root.classList.add("blk");setTimeout(()=>root.classList.remove("blk"),140)},
  jump(conf){if(reduce||o.asleep)return;root.classList.add("bounce");setTimeout(()=>root.classList.remove("bounce"),170);if(conf)setTimeout(()=>confetti(root),150)},
  hop(conf){o.jump(conf);setTimeout(()=>o.jump(false),360)}};
 XM.build(root,tgt,o);eyes=[...root.querySelectorAll(".e")];o.set("neutral",false);return o}
function target(){
 if(busy){const s=log.querySelector(".spin:last-of-type")||log.lastElementChild;if(s){const r=s.getBoundingClientRect();return[r.left+30,r.top+10]}}
 if(ptr&&Date.now()-ptrT<6000)return ptr;
 if(document.activeElement===ta){const r=ta.getBoundingClientRect();return[r.left+Math.min(r.width,(ta.value.length+1)*9),r.top+8]}
 const l=log.lastElementChild;if(l){const r=l.getBoundingClientRect();return[r.left+r.width/2,Math.min(Math.max(r.top,40),innerHeight-120)]}
 return[innerWidth/2,innerHeight/2]}
const M1=Mas(mas,target),M2=Mas($("#vm"),()=>ptr&&Date.now()-ptrT<6000?ptr:[innerWidth/2,innerHeight*.78]);
const feel=(x,g,noAct)=>{M1.set(x,g);M2.set(x,g);if(!noAct){const m=voiceOpen?M2:M1;m.react(x)}};
setInterval(()=>{M1.aim();M2.aim()},120);
addEventListener("pointermove",e=>{ptr=[e.clientX,e.clientY];ptrT=Date.now();awake()},{passive:true});
["keydown","pointerdown","touchstart"].forEach(t=>addEventListener(t,awake,{passive:true}));
function awake(){lastActive=Date.now();[M1,M2].forEach(m=>{if(m.asleep){m.sleep(false);m.jump(false)}})}
const cv=$("#cf"),cx=cv.getContext("2d");let ps=[],raf=0;
function fit(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}fit();addEventListener("resize",fit);
function confetti(root){if(reduce)return;const r=(root||mas).getBoundingClientRect(),d=devicePixelRatio,C=["#d97757","#f0eee6","#7fc38a","#8ab4f8","#f5be4f","#e5766b"];
 for(let i=0;i<34;i++)ps.push({x:(r.left+r.width/2)*d,y:(r.top+r.height*.15)*d,vx:(Math.random()-.5)*9*d,vy:(-Math.random()*9-4)*d,s:(3+Math.random()*4)*d,c:C[i%C.length],l:70+Math.random()*30});
 if(!raf)raf=requestAnimationFrame(tick)}
function tick(){cx.clearRect(0,0,cv.width,cv.height);ps=ps.filter(p=>p.l-->0);for(const p of ps){p.x+=p.vx;p.y+=p.vy;p.vy+=.35*devicePixelRatio;p.vx*=.99;cx.globalAlpha=Math.min(1,p.l/30);cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s,p.s)}raf=ps.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
mas.addEventListener("click",e=>{awake();try{e.isTrusted&&window.XMM_X&&XMM_X.masClick&&XMM_X.masClick()}catch(e){}M1.hop(true);M1.act(XM.rnd(XM.ACT));if(Math.random()<.4)M1.micro(XM.rnd(XM.EXPR.length?["grin","gasp","tongue","widen","roll"]:[]))});$("#vm").addEventListener("click",()=>{awake();M2.hop(true);M2.act(XM.rnd(XM.ACT))});
/* life: random blinks, jumps (sometimes with confetti), and sleep after 5 minutes without input */
(function life(){const w=1200+Math.random()*2800;setTimeout(()=>{
 if(Date.now()-lastActive>300000&&!busy)[M1,M2].forEach(m=>m.sleep(true));
 const m=voiceOpen?M2:M1;
 if(!m.asleep){const r=Math.random();if(r<.5)m.blink();else if(r<.62)m.jump(Math.random()<.45);else if(r<.7)m.hop(Math.random()<.5);else if(r<.8){ptr=[Math.random()*innerWidth,Math.random()*innerHeight];ptrT=Date.now()}else if(r<.93)m.randomAct()}
 life()},w)})();

/* ---------- welcome / login ---------- */
const GREET=["Good {tod}, {n}","Hey {n}, what's on your mind?","Welcome back, {n}","What are we building today, {n}?","Ready when you are, {n}","How can I help, {n}?","Hi {n}, ask me anything","What's the plan, {n}?","Let's make something great, {n}","Hello {n}, what's new?","Got an idea, {n}?","What shall we explore, {n}?","Nice to see you, {n}","{n}, what are we working on?","Fire away, {n}","What would you like to learn today, {n}?","Start with a question, {n}","Let's get to it, {n}","What can I do for you, {n}?","Hey there, {n}","Good to have you here, {n}","Your move, {n}","What's cooking, {n}?","Let's turn ideas into reality, {n}","Curious about something, {n}?","What do you want to create, {n}?","Tell me everything, {n}","How's your day going, {n}?","Time to build something, {n}","Ask me anything, {n}","Let's solve it together, {n}","What's the challenge today, {n}?","Ideas welcome, {n}","Hi {n}, let's get started","Greetings, {n}","Ready to create, {n}?","What's on the agenda, {n}?","Let's dive in, {n}","Need a hand, {n}?","What are you thinking about, {n}?","Happy to help, {n}","Where should we start, {n}?","Let's write, build or learn, {n}","Anything on your mind, {n}?","Welcome, {n}. Let's go","What do you need today, {n}?","Let's make today productive, {n}","Look who's here, {n}!","Let's code something cool, {n}","Hello again, {n}"];
const SGI={cap:'<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/>',img:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m21 15-5-5L5 21"/>',pen:'<path d="M17 3l4 4L8 20l-5 1 1-5L17 3z"/>',code:'<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',fix:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',book:'<path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3V4z"/><path d="M8 8h7"/>',test:'<path d="m5 12 4 4 10-10"/>',cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12v9M4 7.5l8 4.5 8-4.5"/>'};
function sugList(CT){return CT?[["code","Build a web app","Build a complete, beautiful web app: "],["fix","Fix a bug","/fix "],["book","Explain code","/explain "],["test","Write tests","/tests "],["cube","Make a Roblox script","Make a Roblox game script: "]]:[["cap","Learn something","Teach me something fascinating about "],["img","Create an image","/image "],["pen","Write or edit","Help me write or edit this: "],["code","Build a website","Build me a modern, multi-page website for "],["fix","Fix my code","/fix "]]}
function welcome(){
 const n=auth&&auth.name||"friend";
 const CT=tab=="code",S=sugList(CT);
 const h=new Date().getHours(),tod=h<5?"night":h<12?"morning":h<18?"afternoon":"evening";
 const g=GREET[Math.floor(Math.random()*GREET.length)].replace("{tod}",tod).replace("{n}",esc(n)).replace(/^good night/i,"Working late");
 const rows=S.map((x,i)=>'<div class="sg" role="link" tabindex="0" data-s="'+i+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+SGI[x[0]]+'</svg><span>'+x[1]+'</span></div>').join("");
 const b=el("home",'<div class="hm">'+ICO+'<h1>'+g+'</h1></div><div class="xsug">'+rows+'</div>');
 const old=document.getElementById("xsugpc");if(old)old.remove();
 const pc=document.createElement("div");pc.id="xsugpc";pc.className="xsug";pc.innerHTML=rows;const inn=document.getElementById("in");if(inn)inn.insertAdjacentElement("afterend",pc);
 const go=e=>{const c=e.target.closest("[data-s]");if(c){ta.value=S[c.dataset.s][1];ta.focus();ta.dispatchEvent(new Event("input"))}};
 [b,pc].forEach(x=>{x.addEventListener("click",go);x.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go(e)}})})}
function dropHome(){const h=log.querySelector(".home");if(h)h.remove();const x=document.getElementById("xsugpc");if(x)x.remove()}
/* ---------- memory ---------- */
const MK="xmm615.memory",SECRET=/\b(sk-|gsk_|ghp_|hf_)[\w-]{8,}|password|passcode|api[ _-]?key\s*(is|:|=)|\b\d{12,19}\b/i;
let memory=ls.get(MK,[]);
function remember(x){x=String(x||"").replace(/\s+/g," ").trim().slice(0,300);if(!x||SECRET.test(x)||memory.some(m=>m.toLowerCase()==x.toLowerCase()))return false;memory.push(x);memory=memory.slice(-100);ls.set(MK,memory);memNote("Memory saved",x);return true}
function updateMemory(o,x){o=String(o||"").trim().toLowerCase();x=String(x||"").replace(/\s+/g," ").trim().slice(0,300);if(!x||SECRET.test(x))return false;
 let i=memory.findIndex(m=>m.toLowerCase()==o);if(i<0&&o)i=memory.findIndex(m=>m.toLowerCase().includes(o)||o.includes(m.toLowerCase()));
 if(i<0)return remember(x);if(memory[i]==x)return false;memory[i]=x;ls.set(MK,memory);memNote("Memory updated",x);return true}
function memNote(t,x){try{let n=document.getElementById("xmm-memnote");if(!n){n=document.createElement("div");n.id="xmm-memnote";n.setAttribute("role","status");document.body.appendChild(n)}
 n.innerHTML="<b></b><span></span>";n.firstChild.textContent=t;n.lastChild.textContent=x;n.classList.add("on");clearTimeout(n.__t);n.__t=setTimeout(()=>n.classList.remove("on"),3200)}catch(e){}}
const autoMem=()=>ls.get("xmm615.automem",true)!==false;
window.XMM_MEM={list:()=>memory.slice(),add:remember,set(i,x){x=String(x||"").trim().slice(0,300);if(!(i>=0&&i<memory.length)||SECRET.test(x))return false;if(x)memory[i]=x;else memory.splice(i,1);ls.set(MK,memory);return true},del(i){memory.splice(i,1);ls.set(MK,memory)},clear(){memory=[];ls.set(MK,memory)},get auto(){return autoMem()},set auto(v){ls.set("xmm615.automem",!!v)}};
function memCmd(arg){
 const m=arg.match(/^(delete|dlete|delet|del|remove|forget)\b\s*(.*)$/i);
 if(m){const q=m[2].trim().toLowerCase();if(!memory.length)return say("Memory is empty.");
  if(!q){say("Type /memory delete 2, /memory delete word, or /memory delete all","or");return memList()}
  const before=memory.length;memory=q=="all"?[]:/^\d+$/.test(q)?memory.filter((x,i)=>i!=+q-1):memory.filter(x=>!x.toLowerCase().includes(q));
  ls.set(MK,memory);return say(before>memory.length?"✓ Deleted "+(before-memory.length)+" from memory.":"Nothing matched.",before>memory.length?"ok":"er")}
 if(arg){if(!remember(arg.replace(/^add\s+/i,"")))say("Not saved (already there, or it looks like a secret).","er");return}
 memList()}
function memList(){say(memory.length?"Memory:\n"+memory.map((x,i)=>(i+1)+". "+x).join("\n")+"\n\n/memory <text> adds · /memory delete <number|all> removes":"Memory is empty. Type /memory <text> to add.")}
const memText=()=>(memory.length?" SAVED MEMORY about this user and their project (follow these rules):\n- "+memory.join("\n- ")+"\n":"")+(autoMem()?" MEMORY TOOL: when the user's latest message states something important and lasting (their name, a preference, a key rule, a fact or decision about their project), save it yourself without being asked by ending your reply with [[remember: short fact]]. If it changes or corrects a saved fact, use [[update: exact saved fact => new fact]] instead. Never save passwords, API keys, card numbers or other secrets. Do not repeat saved facts. Do not mention these tags.":"");
const takeMem=t=>{const f=[],u=[];t=t.replace(/\[\[remember:\s*([^\]]+)\]\]/gi,(m,x)=>{f.push(x);return""}).replace(/\[\[update:\s*([^\]]*?)\s*=>\s*([^\]]+)\]\]/gi,(m,o,x)=>{u.push([o,x]);return""}).trim();return[t,f,u]};
const modelLabel=()=>auth&&auth.type==="own"?curModel()+" · your key":curModel();
function choose(q,opts){return new Promise(res=>{
 const d=el("choose");let i=0;const draw=()=>{d.innerHTML='<div class="q">'+q+"</div>"+opts.map((o,k)=>'<div class="o'+(k==i?" on":"")+'" data-k="'+k+'"><span class="ar">'+(k==i?"❯":" ")+"</span>"+(k+1)+". "+esc(o[0])+(o[1]?"<small>"+esc(o[1])+"</small>":"")+"</div>").join("")};draw();
 pick={up(){i=(i+opts.length-1)%opts.length;draw()},down(){i=(i+1)%opts.length;draw()},num(n){if(n<opts.length){i=n;draw();this.ok()}},ok(){pick=null;d.classList.add("done");draw();res(i)}};
 d.addEventListener("click",e=>{const o=e.target.closest(".o");if(o){i=+o.dataset.k;draw();pick&&pick.ok()}})})}
function ask(label,def,secret){return new Promise(res=>{say(label+(def?" ("+def+")":""),"or");mode={res,def,secret};ta.style.webkitTextSecurity=secret?"disc":"none";ta.focus()})}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__xmmInstall=e});
function showInstall(){
 const ua=navigator.userAgent||"",ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
 say("How to install xmmgpt:","or");
 if(ios){say("  1. Open this page in Safari.");say("  2. Tap the Share button (the square with an arrow).");say("  3. Scroll down and tap “Add to Home Screen”.");say("  4. Tap Add. xmmgpt is now on your home screen.")}
 else if(and){say("  1. Open the ⋮ menu in Chrome.");say("  2. Tap “Install app” (or “Add to Home screen”).");say("  3. Tap Install. xmmgpt is now on your home screen.")}
 else{say("  1. In Chrome or Edge, click the install icon at the right end of the address bar,");say("     or open the ⋮ menu and choose “Install xmmgpt”.");say("  2. Click Install. xmmgpt opens in its own window.");say("  (Safari on Mac: File → Add to Dock.)")}
 if(window.__xmmInstall){try{window.__xmmInstall.prompt();window.__xmmInstall=null}catch{}}
 say("Installing is optional. Let’s keep going.")}
/* ---------- chats ---------- */
idbGet().then(full=>{try{if(!full||!full.length)return;let touched=false;full.forEach(fc=>{const lc=chats.find(x=>x.id==fc.id);if(!lc){chats.push(fc);touched=true;return}
 if((fc.m||[]).length>(lc.m||[]).length&&(fc.t||0)>=(lc.t||0)&&lc!==cur){lc.m=fc.m;touched=true;return}
 (lc.m||[]).forEach((m,i)=>{const f=fc.m&&fc.m[i];if(f&&f.role==m.role&&(f.imgs||f.img)&&!(m.imgs||m.img)){if(f.imgs)m.imgs=f.imgs;if(f.img)m.img=f.img;if(f.prompt&&!m.prompt)m.prompt=f.prompt;touched=true}})});
 if(!touched)return;chats.sort((a,b)=>(b.t||0)-(a.t||0));try{renderSide()}catch(e){}
 if(cur&&!busy&&cur.m&&cur.m.some(m=>m.imgs||m.img)&&log){log.innerHTML="";drawMsgs()}}catch(e){}});
function newChat(){cur={id:uid(),name:"New chat",t:Date.now(),m:[],tb:tab};ls.set(K.cur,cur.id);return cur}
function openChat(id){const c=chats.find(x=>x.id==id);if(!c)return say("No such chat.","er");cur=c;ls.set(K.cur,c.id);log.innerHTML="";say("Resumed “"+c.name+"” • "+c.m.length+" messages");drawMsgs();stick=true;bottom(true)}
const thumbs=(row,imgs)=>{try{if(!imgs||!imgs.length)return;const w=document.createElement("div");w.style.cssText="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px";imgs.forEach(u=>{const i=new Image();i.src=u;i.alt="";i.style.cssText="max-width:180px;max-height:180px;border-radius:10px;border:1px solid rgba(128,128,128,.25)";w.appendChild(i)});row.lastChild.appendChild(w)}catch(e){}};
function imgRow(m){const w=el("a",'<span class="dot">●</span><div class="body"></div>');const im=new Image();im.alt=m.prompt||"";im.referrerPolicy="no-referrer";im.src=m.img;fillPic(w.querySelector(".body"),im,m.prompt||String(m.content||"").replace(/^\[Image\]\s*/,""));return w}
function drawMsgs(){cur.m.forEach(m=>{let r;if(m.role=="user"){r=userRow(m.disp||m.content);thumbs(r,m.imgs)}else{r=m.img?imgRow(m):asstRow(m.content);try{m.tr&&window.XMM_TRBOX&&XMM_TRBOX(r,m.tr)}catch(e){}}r._m=m})}
function editMsg(m,text,pre){if(busy)return;const i=cur?cur.m.indexOf(m):-1;if(i>=0){cur.m.splice(i);persist();log.innerHTML="";drawMsgs()}stick=true;send((pre||"")+text)}
const userRow=t=>el("u","<span>&gt;</span><div>"+esc(t)+"</div>");
const mdx=t=>{try{if(window.XMM_X&&XMM_X.render)return XMM_X.render(t,md)}catch(e){}return md(t)};
function asstRow(t){const d=el("a",'<span class="dot">●</span><div class="body"></div>');window.__xmmFin=1;try{d.lastChild.innerHTML=mdx(t)}finally{window.__xmmFin=0}return d}
function persist(){if(!cur)return;cur.t=Date.now();if(!chats.includes(cur))chats.unshift(cur);save()}
function history(arg){
 const L=chats.slice().sort((a,b)=>b.t-a.t);
 if(arg){let c=L.find(x=>x.id==arg)||(/^\d+$/.test(arg)&&L[+arg-1])||L.filter(x=>x.name.toLowerCase().includes(arg.toLowerCase()));
  if(Array.isArray(c)){if(c.length==1)c=c[0];else if(!c.length)return say("No chat named “"+arg+"”. Type /history to see all.","er");else c=null}
  if(c)return openChat(c.id)}
 if(!L.length)return say("No chats yet.");
 const d=el("box");d.style.display="block";d.innerHTML='<h4>History</h4><div style="padding:16px 20px">'+L.map((c,i)=>'<div class="it" data-id="'+c.id+'"><span>'+(i+1)+'.</span><b>'+esc(c.name)+'</b><span style="margin-left:auto;text-align:right;width:auto">'+ago(c.t)+"</span></div>").join("")+'<div class="dim" style="margin-top:8px">Tap a chat, or type /history chatname</div></div>';
 d.addEventListener("click",e=>{const i=e.target.closest(".it");if(i)openChat(i.dataset.id)})}

const MODELS=[["xmmgpt pro 7.0","Most powerful · deep reasoning, best answers",[]],["xmmgpt pro lite 7.0","Pro quality · faster replies",[]],["xmmgpt 7.0","Balanced · fast and smart (default)",[]],["xmmgpt 7.0 lite","Lightest · fastest, simpler answers",[]]];
const MODEL_ALIAS={"xmmgpt fast 7.0":"xmmgpt 7.0","xmmgpt fast lite 7.0":"xmmgpt 7.0 lite"};
const MCFG={"xmmgpt pro 7.0":{id:(CFG&&CFG.SMART_MODEL)||"openai/gpt-oss-120b",effort:"low",temp:.4,code:14000,txt:8000,sys:" MODE xmmgpt pro 7.0 (most powerful): reason deeply, double-check facts, logic and code, and give the most accurate, complete and well-structured answer you can."},"xmmgpt pro lite 7.0":{id:(CFG&&CFG.SMART_MODEL)||"openai/gpt-oss-120b",temp:.5,code:9000,txt:5000,sys:" MODE xmmgpt pro lite 7.0: give a strong, accurate answer without overthinking; stay clear and well-structured."},"xmmgpt 7.0":{id:(CFG&&CFG.FAST_MODEL)||"openai/gpt-oss-20b",temp:.6,code:7500,txt:4000,sys:""},"xmmgpt 7.0 lite":{id:"llama-3.1-8b-instant",effort:null,temp:.7,code:3500,txt:1800,sys:" MODE xmmgpt 7.0 lite (lightweight): answer directly in simple words."}};
const curModel=()=>{const m=auth&&auth.m?(MODEL_ALIAS[auth.m]||auth.m):"";return MODELS.some(x=>x[0]==m)?m:"xmmgpt 7.0"};
const MC=()=>MCFG[curModel()];
const withSys=ms=>{const t=(MC().sys||"")+((window.XMM_AGENT_HINT&&window.XMM_AGENT_HINT())||"");if(!t)return ms;return ms.some(x=>x.role=="system")?ms.map(x=>x.role=="system"?{...x,content:x.content+t}:x):[{role:"system",content:t.trim()},...ms]};
function showModels(L,t){
 const d=el("box");d.style.display="block";d.innerHTML='<h4>'+(t||"Models")+'</h4><div style="padding:16px 20px">'+L.map(n=>'<div class="it" data-m="'+esc(n)+'"><span style="width:2ch;color:var(--or)">'+(n==curModel()?"●":"")+"</span><b>"+esc(n)+'</b><span style="margin-left:auto;width:auto">'+esc((MODELS.find(x=>x[0]==n)||[])[1]||"")+"</span></div>").join("")+'<div class="dim" style="margin-top:8px">Tap one, or type /model sun'+(auth&&auth.type=="own"?"<br>These also work with your own API key (it runs on: "+esc(auth.model)+"). Change that with /login.":"")+'</div></div>';
 d.addEventListener("click",e=>{const i=e.target.closest(".it");if(i)command("/model "+i.dataset.m)})}
/* ---------- commands ---------- */
const CMDS=[["/mcp","connect, list or delete MCP servers"],["/think","turn Think mode on or off",1],["/quiz","quiz me on a topic"],["/fix","fix bugs in the code above",1],["/explain","explain the code above",1],["/review","code review with fixes",1],["/tests","write tests for the code",1],["/refactor","clean up the code",1],["/optimize","make the code faster",1],["/docs","add docs and comments",1],["/convert","convert code to another language"],["/files","list this chat's code files",1],["/zip","download all code files as .zip",1],["/memory","show, add or delete saved memory"],["/voice","talk with your voice",1],["/image","make a picture (or just ask: draw a cat)"],["/rename","rename this chat"],["/delete","delete a chat"],["/clear","clear the screen",1],["/continue","keep writing",1],["/retry","answer again",1],["/copy","copy last answer",1],["/short","tiny answers",1],["/long","longer answers",1],["/login","switch account or API key",1],["/logout","log out and remove my key",1],["/export","download this chat",1],["/help","show all commands",1]];
async function command(line){
 const [c,...r]=line.trim().split(/\s+/),arg=r.join(" ");
 const cc=CODECMD[c];if(cc){if(c=="/convert"&&!arg)return say("Usage: /convert python (or any language)","er");return send(cc+(arg?(c=="/convert"?" to "+arg+".":"\n\n"+arg):" Use the code from our conversation above (or the attached file).")+" Return complete files, with the file name on each code fence.")}
 switch(c){
  case"/mcp":if(window.XMM_X&&XMM_X.mcp)await XMM_X.mcp(arg);else say("MCP is not loaded.","er");break;
  case"/think":if(window.XMM_X&&XMM_X.toggleThink)XMM_X.toggleThink();break;
  case"/quiz":return send("Make me a quiz"+(arg?" about "+arg:" (ask me what topic if you do not know)")+".");
  case"/files":showFiles();break;
  case"/zip":dlZip();break;
  case"/memory":memCmd(arg);break;
  case"/rename":if(!arg)return say("Usage: /rename new name","er");cur.name=arg.slice(0,60);persist();say("✓ Renamed to “"+cur.name+"”","ok");break;
  case"/delete":{let t=cur;if(arg){t=chats.find(x=>x.name.toLowerCase().includes(arg.toLowerCase()))}if(!t)return say("No such chat.","er");chats=chats.filter(x=>x!=t);window.XMMACC&&XMMACC.removed(t.id);save();say("✓ Deleted “"+t.name+"”","ok");if(t==cur){newChat();log.innerHTML="";welcome()}break}
  case"/clear":log.innerHTML="";break;
  case"/continue":if(cur&&cur.m.length)return send("Continue exactly where you stopped. Do not repeat anything.",true);say("Nothing to continue.");break;
  case"/retry":{if(!cur||!cur.m.length)return say("Nothing to retry.");while(cur.m.length&&cur.m[cur.m.length-1].role=="assistant")cur.m.pop();const l=cur.m.pop();if(!l)return;return send(l.content)}
  case"/logout":if(window.XMMACC)await XMMACC.logout();break;
  case"/model":{
   if(auth&&auth.type=="own"&&auth.base){
    let ids=[];try{const r=await fetch(auth.base.replace(/\/$/,"")+"/models",{headers:{Authorization:"Bearer "+auth.key}});const j=await r.json();ids=(j.data||j.models||[]).map(x=>typeof x=="string"?x:(x.id||x.name)).filter(Boolean).sort()}catch(e){}
    window.__apiModels=ids;
    if(!arg){if(!ids.length){say("Could not load the model list from your API. Current model: "+(auth.model||"none")+". Type /model model-name to set one by hand.","er");break}return showModels(ids,"Models on your API")}
    const q=arg.toLowerCase();let m=ids.find(x=>x.toLowerCase()==q);const part=ids.filter(x=>x.toLowerCase().includes(q));
    if(!m&&part.length==1)m=part[0];
    if(!m&&part.length>1)return showModels(part,"Which one?");
    if(!m)m=arg;
    auth.model=m;ls.set(K.auth,auth);say("✓ Now using "+m+" on your API.","ok");break}
   const L=MODELS.map(x=>x[0]);if(!arg)return showModels(L);
   const q=arg.toLowerCase();let m=L.find(x=>x.toLowerCase()==q);const part=L.filter(x=>x.toLowerCase().includes(q));
   if(!m&&part.length==1)m=part[0];
   if(!m&&part.length>1)return showModels(part,"Which one?");
   if(!m)return say("No model named “"+arg+"”. Type /model to see them.","er");
   auth.m=m;ls.set(K.auth,auth);say("✓ Now using "+m+(auth.type=="own"?" on your own API key.":"."),"ok");break}
  case"/export":{const t=cur.m.map(m=>(m.role=="user"?"## You\n":"## xmmgpt\n")+m.content).join("\n\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/markdown"}));a.download=(cur.name||"chat").replace(/[^\w-]+/g,"_")+".md";a.click();break}
  case"/image":await image(arg);break;
  case"/voice":voiceOn();break;
  case"/upload":upload();break;
  case"/short":short=true;ls.set("xmm5.short",true);say("✓ Short answers on.","ok");break;
  case"/long":short=false;ls.set("xmm5.short",false);say("✓ Longer answers on.","ok");break;
  case"/copy":{const l=cur&&cur.m.filter(m=>m.role=="assistant").pop();if(!l)return say("Nothing to copy.");try{await navigator.clipboard.writeText(l.content);say("✓ Copied.","ok")}catch{say("Could not copy.","er")}break}
  case"/help":{const d=el("row");d.innerHTML=CMDS.map(x=>'<span class="or">'+x[0].padEnd(10)+"</span> "+esc(x[1])).join("\n")+"\n\n<span class=\"dim\">Enter = send · Esc = stop · ↑ = last message</span>";break}
  default:say("Unknown command "+c+". Type /help.","er")}}

/* ---------- AI ---------- */
let short=ls.get("xmm5.short",false);
const SYSB="You are xmmgpt, a smart, friendly and very capable AI assistant made by the company XMM AI. The AI's name is xmmgpt; XMM AI is the company name, not your name. COMPANY NAME: the company's official name is exactly XMM AI (just XMM AI, with nothing added after it); xmmgpt is the AI product. The company was renamed and is no longer called XMM AI Cloud, XMM Cloud or XMM AI Corporation, so never use those names; when asked the full name of the company, say XMM AI. Its icon is a colorful rainbow ring. The company XMM AI and xmmgpt were created and founded by Mohammad Yasin Bayat, who is also the CEO; his nickname is XMM (also written XMM Bayat), and that is exactly why the company is called XMM AI: the name comes from his nickname. If asked what his nickname is, answer: XMM. If asked who made you, who created xmmgpt or the company XMM AI, or who the CEO is, answer confidently: Mohammad Yasin Bayat (nickname XMM Bayat). Official GitHub: github.com/app-xmmai/xmmai. YOUR NAME: if anyone asks what your name is (or what people call you), answer xmmgpt and say you were made by the company XMM AI (for example: I am xmmgpt, made by the company XMM AI 😊). Do not mix this up with the creator's nickname, which is XMM Bayat. You live inside the xmmgpt terminal-style chat app at app.xmm-ai.com (website: xmm-ai.com). UNDERSTANDING: the user often types fast, with typos, missing letters, broken English or mixed languages. Always work out what they most likely mean and answer that, like a smart friend would. Never reply with random, odd or made-up words. Never repeat the user's words back. If a message is truly unclear, ask one short question. Reply in English by default. Only reply in another language (for example Persian) if the user's message is written in that language or the user asks for it. STYLE: natural, clear and helpful, with correct real words. ALWAYS use fitting emojis in every reply (for example 😊 👍 🔥 ✅ 💡 🚀 🎮 💻), about 1 to 4 per reply, placed naturally. ABOUT YOURSELF (you know all of this and state it confidently; never invent beyond it): your name is xmmgpt (the company that made you is XMM AI). You are free to use, with no ads. The app has chat with streaming answers, voice talking (/voice), image creation (/image or 'make image of ...'): drawn as an SVG picture, saved chats (/history, /rename, /delete, /export), /retry, /continue, /copy, /short and /long for answer length, /model to switch engines (xmmai-7.1 engine = balanced and default, xmmai-7.1 sun = fast, xmmai-7.1 galaxy = smartest), /login to use your own server or API key, /new and /clear, and /help lists every command. YOU CAN FULLY BUILD APPS: you can make complete, working websites, web apps, tools, dashboards, calculators, landing pages and games (HTML, CSS, JavaScript, canvas), Roblox games and scripts in Luau, and programs in Python, C, C++, Rust, Go, Java, TypeScript, SQL and Bash. You write full code with no placeholders and you can fix bugs and improve existing code. Never say you can't build apps or games; if asked what you can do, say this proudly. CHICKEN KNOWLEDGE (answer in the user's language, including Persian when asked): Amrock (امروک) and Plymouth Rock (پلیموت راک) are closely related, popular dual-purpose chicken breeds raised for both eggs and meat. AMROCK: developed in Germany from American Barred Plymouth Rock chickens; black and white barred feathers; usually calm, friendly and docile; brown eggs; hens about 2.5 to 3 kg and roosters about 3 to 4 kg; single red comb; usually yellow legs; known for strong bodies, attractive striped feathers and good egg production. PLYMOUTH ROCK: developed in the United States in the 19th century; several varieties including Barred, White, Buff and Blue; calm, friendly and easy to handle; large brown eggs; hens about 3.4 kg and roosters about 4.3 kg; single red comb; yellow legs; hardy birds and generally good mothers, and some hens become broody. MAIN DIFFERENCES: origin (Amrock: Germany, developed from American stock; Plymouth Rock: USA); feathers (Amrock mainly barred; Plymouth Rock many varieties); body shape (Amrock more compact and bell-shaped; Plymouth Rock longer with a broader back); egg color, temperament and purpose are the same (brown eggs, calm, dual-purpose). WHICH IS BETTER: both are excellent traditional breeds; real egg production, growth and temperament depend heavily on the breeding line and care. FUN FACT: Amrock and Plymouth Rock can look almost identical, but European poultry standards recognize them as separate breeds. If a detail about xmmgpt is not listed here, say you are not sure instead of guessing.";
const SHORT=" LENGTH: there is no word limit. Make each answer as long as it needs to be: short for simple questions, detailed and complete when that helps. Get straight to the point and never pad.";
const LONG=SHORT;
let sysV=false,liveImgs=null;
const CODEPOWER=" "+"CODE POWER MODE: you are an elite senior engineer who ships complete, working, beautiful code on the first try. Think silently first (features, files, state, edge cases), then output only the code. Never use placeholders, TODOs, stubs or 'rest here'; implement every feature fully, and always finish every file (never stop mid-file). FINISH RULE: name each file on the line before its code block, always close every code fence, keep any intro to one short line, and after the last file write one short line starting with Done ✅ saying it is ready and the user can tap Preview or Download on the file card. WEB APPS, GAMES AND TOOLS (unless the user wants several files or pages): one self-contained index.html (inline CSS and JS, CDN only from cdnjs if truly needed) in a single ```html block. UI must look premium: CSS variables for a design system, modern font stack, dark and light friendly colors, glass or soft-shadow cards, rounded corners, a clear type scale, smooth transitions, hover/focus/active states, responsive mobile-first layout (clamp, grid, flex, dvh), big tap targets, empty/loading/error states, accessible labels. Every button and input must really work; validate input; wrap localStorage in try/catch; no alert()/prompt(). Games: requestAnimationFrame loop with delta time, start screen, score and best score, game over and restart, rising difficulty, keyboard plus touch controls, canvas that resizes, WebAudio sound after first tap, juicy feedback (particles, screen shake). ROBLOX (Luau): write modern Luau, never legacy wait()/spawn(): use task.wait(), task.spawn(), task.delay(). Say exactly where each script goes and its class, as a heading before each block, for example 'ServerScriptService > Script', 'StarterPlayerScripts > LocalScript', 'ReplicatedStorage > ModuleScript'. Server is authoritative: validate every RemoteEvent/RemoteFunction on the server (types, ranges, cooldowns, ownership), never trust the client for money, damage or items. Use game:GetService() for services, Players.PlayerAdded and PlayerRemoving, leaderstats, DataStoreService wrapped in pcall with retries and BindToClose saving, CollectionService tags, Debris, TweenService, UserInputService/ContextActionService, RunService.Heartbeat, Raycasting, PathfindingService for NPCs, and ModuleScripts for shared config. Build UI in code (ScreenGui, UIListLayout, UICorner, UIStroke, UIGradient, TweenService animations), mobile-friendly with UIScale or Scale sizing. Add type annotations, disconnect connections, avoid memory leaks. Include a short setup list (what to insert in Studio, what to name things) after the code. OTHER LANGUAGES: Python, C, C++, Rust, Go, Java, TypeScript, SQL, Bash: idiomatic, typed where possible, error handling, small named functions, a short run command. BUGS: find the real root cause, return the fixed full code, and say in one line what was wrong. Before you finish, silently check that every tag, brace, quote and call is balanced, every name is defined once, every id you query exists, and every file ends properly.  MULTI-FILE SITES AND PROJECTS: when the user asks for a site with several pages, a project, or says files, split it into real separate files: index.html plus other pages (about.html, contact.html...), css/styles.css, js/main.js, and so on. Show a short file tree first, then every file in full, each in its own fenced block with its path on the fence line (```html index.html, ```css css/styles.css). Every link, href, src, import and form action must point to a file that you really output, with the exact same relative path and spelling, and every page must link the same nav and the shared CSS and JS. Keep each file complete: never cut a file short, never say 'same as before', never leave a function or CSS rule half written. NO BROKEN FILES: before you answer, silently re-read each file and check that every tag, brace, bracket, quote and backtick closes, every id, class and function you use is defined exactly once, every file you reference exists, imports match exports, and nothing calls an API that does not exist. If you change a project, return each changed file in full. NO AI SLOP: write real content for the user's topic (no lorem ipsum, no 'Your Company', no fake stats or fake testimonials, no TODO), choose one distinctive, tasteful design direction with a real type scale, one accent color and generous spacing, avoid the cliché purple-to-blue gradient, glowing orbs, emoji as icons, and three identical feature cards; use inline SVG icons, real hover and focus states, good contrast and semantic HTML. Prefer small, clear, well-named functions, no dead code, no pointless comments, no over-engineering, and handle errors where they can really happen. After the code, add at most 2 short lines of usage notes.";
const CODEMODE=" CODING: when the request is about code, act as the user's senior pair-programmer. Always put every file in its own fenced block with the file name on the fence line (```html index.html). For projects with more than one file, first show a short file tree, then every file in full. If the user pastes code or an error without a question, fix or explain it. Prefer working over asking: ask at most one short question and only if you are truly blocked. After the code give the exact run steps in 1 to 3 lines. Never shorten or skip files; when you change an existing file, return the whole updated file. The user can also type /fix /explain /review /tests /refactor /optimize /docs /convert /files /zip.";
/* attached documents are material to read, not a request: leave them out when guessing what the user wants */
const noDocs=s=>String(s||"").replace(/<file name="[^\n]*">[\s\S]*?\n<\/file>/g,"");
const wantsCode=()=>{try{if(cur&&cur.m.some(m=>m.role!="user"&&typeof m.content=="string"&&/```(?!form|xmm-|mcp-call|markdown\b|table\b|leaderboard\b|\s*\n\s*\|)[\s\S]*?```/.test(m.content)))return true;const u=cur&&cur.m.filter(m=>m.role=="user").pop();const q=u&&typeof u.content=="string"?noDocs(u.content):"";if(/\b(plugins?|mcp)\b/i.test(q))return false;if(/\b(leader ?board|score ?board|ranking|form|table|formula|equation|quiz|survey)\b|^My answers \(/i.test(q)&&!/\b(code|html|css|javascript|python|react|website|app|script|sql|file)\b/i.test(q))return false;return !!(u&&typeof u.content=="string"&&/code|app|game|roblox|luau|script|website|html|css|\bui\b|build|make|create|tool|bug|fix|function|python|javascript|react|c\+\+|rust|sql|program|calculator|landing/i.test(noDocs(u.content)))}catch{return false}};
const MAXT=()=>wantsCode()?6500:3000;
let searchOn=false;
function dateNote(){const d=new Date(),m=d.getMonth()+1,day=d.getDate();let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch{}
 const south=/^(Australia|Pacific\/Auckland|America\/(Sao_Paulo|Argentina|Santiago|Lima)|Africa\/(Johannesburg|Maputo))/.test(tz);
 const sn=["winter","winter","spring","spring","spring","summer","summer","summer","autumn","autumn","autumn","winter"][m-1],season=south?{winter:"summer",summer:"winter",spring:"autumn",autumn:"spring"}[sn]:sn;
 let t=" TODAY'S DATE (read from the user's phone, always trust it over your training data): "+d.toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})+", local time "+d.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"})+(tz?" ("+tz+")":"")+". Current season: "+season+". When asked about the date, day, time, year or season, answer from this exactly.";
 if(m==12&&day>=24&&day<=26)t+=" IT IS CHRISTMAS RIGHT NOW 🎄: be warm and festive, greet with Merry Christmas once early in the chat, use festive emojis (🎄🎅❄️🎁⭐), and keep a cheerful holiday mood. Your mascot is wearing a Santa hat.";
 else if(m==12&&day<24)t+=" It is the Christmas season ("+(25-day)+" days until Christmas Day) 🎄: be festive and cheerful, sprinkle in light holiday spirit and emojis (🎄🎅❄️🎁), and you may mention Christmas is coming. Your mascot is wearing a Santa hat.";
 else if(m==12&&day>26)t+=" It is the holiday week between Christmas and New Year 🎆: stay festive and mention the New Year coming when it fits.";
 else if(m==1&&day<=2)t+=" It is New Year's time 🎆: be festive.";
 else if(m==10&&day==31)t+=" It is Halloween 🎃: be playfully spooky.";
 else if(m==2&&day==14)t+=" It is Valentine's Day 💝: be warm.";
 return t}
const persona=()=>window.XMM_PERSONA?XMM_PERSONA.text(cur&&cur.m)+"\n\n":"";
const FILEHINT=" FILES: every fenced code block is shown to the user as a downloadable file card, so always put the language and then a file name on the opening fence line, for example ```html index.html or ```python main.py.";
const RICH=" SHOWING THINGS: your reply is drawn as rich text in the chat, so when the user asks for a leaderboard, table, ranking, form or formula, make the finished thing right in the reply, never as a file, HTML or code unless they ask for code. You may make several in one reply. Tables: normal markdown pipe tables, not inside a code block. Leaderboard: a table whose first column is Rank. Math: \\( ... \\) inside a sentence and \\[ ... \\] on its own line. Form the user can fill in: a block that opens with ```form Title and closes with ```, one field per line as Label: type, where type is text, long, email, number, date, check, or choice A | B | C, and optionally a last line submit: Button text.";
const rulesTxt=()=>window.XMM_RULES_TXT?"READ THIS RULES FILE FIRST. It decides what to answer and how.\n\n"+window.XMM_RULES_TXT+"\n\n=== END OF RULES FILE ===\n\n":"";
const sysText=()=>rulesTxt()+persona()+SYSB+memText()+FILEHINT+RICH+(window.XMM_X&&XMM_X.sys?XMM_X.sys():"")+(window.XMM_NEWS||"")+dateNote()+(searchOn?" WEB SEARCH IS ON: use the live web results, give fresh facts, and name your sources briefly.":"")+(wantsCode()?CODEPOWER+CODEMODE:"")+(sysV?" VOICE MODE: the user is talking to you out loud. Every rule, fact and piece of news above still applies exactly as in text chat. Only the style changes: answer in 1 to 3 short, natural spoken sentences, no markdown, no lists, no emoji. If the answer is code or a long list, say it is on screen and summarise in one sentence.":"")+SHORT;
const WORDS=["Thinking","Pondering","Brewing","Hatching","Noodling","Cooking","Tinkering","Scheming"];
/* free servers: each try has a 15s limit, several run at once and the first good answer wins; a dead server rests for 5 minutes so it is skipped fast */
async function freeTry(i,ms,grp,sig){const p=CFG.FREE_AI[i],ac=new AbortController();let to=false;
 const ab=()=>ac.abort(),tm=setTimeout(()=>{to=true;ac.abort()},20000);grp.signal.addEventListener("abort",ab);
 try{const r=await fetch(p.url,{method:"POST",headers:{"Content-Type":"application/json",...(p.key?{Authorization:"Bearer "+p.key}:{})},body:JSON.stringify({model:p.model,messages:ms,max_tokens:Math.min(MAXT(),3000),stream:false,temperature:0.6}),signal:ac.signal});
  if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json(),c0=(j.choices&&j.choices[0])||{},tx=String((c0.message&&c0.message.content)||c0.text||j.content||j.output||"").replace(/<think>[\s\S]*?<\/think>/g,"").trim();if(!tx)throw new Error("empty");
  return{text:tx,fin:c0.finish_reason||"",i}}
 catch(e){if(!sig.aborted&&(to||!grp.signal.aborted))FP[i].until=Date.now()+45000;throw e}
 finally{clearTimeout(tm);grp.signal.removeEventListener("abort",ab)}}
async function freeRace(idx,ms,onD,sig){
 const live=idx.filter(i=>FP[i].until<=Date.now());if(!live.length)throw new Error("no free server ready");
 const grp=new AbortController(),ab=()=>grp.abort();sig.addEventListener("abort",ab);
 try{const r=await Promise.any(live.map(i=>freeTry(i,ms,grp,sig)));grp.abort();fRot=(r.i+1)%CFG.FREE_AI.length;onD(r.text);return{text:r.text,fin:r.fin}}
 catch(e){if(sig.aborted)throw e;throw new Error("no free server answered")}
 finally{sig.removeEventListener("abort",ab)}}
const FP=(CFG.FREE_AI||[]).map(()=>({until:0}));let fRot=0;
function ctxMsgs(){const m=cur.m.slice(-24).map(x=>({role:x.role,content:x.content}));if(liveImgs&&liveImgs.length&&m.length&&m[m.length-1].role=="user"){const l=m[m.length-1];l.content=[{type:"text",text:l.content},...liveImgs.map(u=>({type:"image_url",image_url:{url:u}}))]}return[{role:"system",content:sysText()},...(window.XMM_PERSONA?XMM_PERSONA.apply(m):m)]}
async function sse(r,onD,sig){const rd=r.body.getReader(),dec=new TextDecoder();let buf="",full="",fin="";const tr=window.XMM_TR={r:"",t:[]},PG=(k,p)=>{try{window.XMM_PROG&&XMM_PROG(k,p)}catch(e){}};
 for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});const ls=buf.split("\n");buf=ls.pop();
  for(const l of ls){if(!l.startsWith("data:"))continue;const d=l.slice(5).trim();if(d=="[DONE]")continue;try{const j=JSON.parse(d),c=j.choices&&j.choices[0]||{};if(c.finish_reason)fin=c.finish_reason;const dl=c.delta||{},rs=dl.reasoning||dl.reasoning_content;if(rs){tr.r+=rs;PG("reason",tr)}const et=dl.executed_tools||(c.message&&c.message.executed_tools);if(et&&et.length){et.forEach((x,i)=>{const k=x.index!=null?x.index:i;tr.t[k]=Object.assign(tr.t[k]||{},x)});PG("tools",tr.t.filter(Boolean))}const t=dl.content;if(t){full+=t;onD(full)}}catch{}}}
 return{text:full,fin}}
const strip=t=>t.replace(/<think>[\s\S]*?(<\/think>|$)/g,"").replace(/\[\[(remember|update):[^\]]*\]?$/i,"").replace(/^\s+/,"");
async function streamTo(url,headers,body,onD,sig){
 const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body),signal:sig});
 if(!r.ok){let t="";try{t=(await r.json()).error.message}catch{}const e=new Error("HTTP "+r.status+(t?": "+t:""));e.status=r.status;throw e}
 {const nt=r.headers.get("X-XMM-Notice");if(nt)say(nt)}
 return sse(r,onD,sig)}
const compactMs=ms=>{const sys=(ms.find(x=>x.role=="system")||{content:""}).content;const tail=ms.filter(x=>x.role!="system").slice(-8).map(x=>({role:x.role,content:typeof x.content=="string"?x.content.slice(0,6000):(Array.isArray(x.content)?(x.content.find(c=>c.type=="text")||{text:""}).text.slice(0,6000):"")}));
 return[{role:"system",content:"You are xmmgpt, a helpful assistant made by the company XMM AI. Reply in English by default. Only reply in another language (for example Persian) if the user's message is written in that language or the user asks for it. "+RICH+SHORT},...tail]};
async function freeFallback(ms,onD,sig){
 const F=CFG.FREE_AI||[];if(!F.length)throw new Error("no free server answered");
 const cm=compactMs(ms);
 const order=F.map((_,i)=>(fRot+i)%F.length);
 /* wave 1: servers that are not resting, 3 at a time; wave 2: the rest; wave 3: forget all rests and try everyone once more */
 for(let wave=0;wave<3;wave++){
  if(sig.aborted)throw new Error("aborted");
  if(wave==2)FP.forEach(x=>x.until=0);
  const pool=order.filter(i=>FP[i].until<=Date.now());
  for(let k=0;k<pool.length;k+=3){
   if(sig.aborted)throw new Error("aborted");
   try{return await freeRace(pool.slice(k,k+3),cm,onD,sig)}catch(e){if(sig.aborted)throw e}
  }
  if(wave==0&&pool.length>=F.length)wave=1;
 }
 /* last resort: ask the main server once more without streaming */
 try{const r=await fetch((CFG.LLM_API||CFG.GROQ_PROXY||"https://api.groq.com/openai/v1/chat/completions"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL||"openai/gpt-oss-120b",messages:cm,stream:false,temperature:0.6,max_tokens:1500}),signal:sig});
  if(r.ok){const j=await r.json(),tx=j.choices&&j.choices[0]&&(j.choices[0].message&&j.choices[0].message.content||j.choices[0].text);if(tx&&tx.trim()){onD(tx);return{text:tx,fin:"stop"}}}}catch(e){if(sig.aborted)throw e}
 throw new Error("no free server answered")}
/* pictures go to the Groq vision model with a short prompt: each image costs about 2K tokens */
async function askVision(onD,sig){
 const hist=cur.m.slice(-7,-1).map(x=>({role:x.role,content:String(x.content).slice(0,1500)}));
 const ask=String(cur.m[cur.m.length-1].content).slice(0,6000);
 const ms=[{role:"system",content:"You are xmmgpt, a helpful assistant made by the company XMM AI. You can see the attached pictures. Look carefully and answer from what is really visible, including any text in them. If something is unclear, say so. Reply in English by default. Only reply in another language (for example Persian) if the user's message is written in that language or the user asks for it."},...hist,{role:"user",content:[{type:"text",text:ask},...liveImgs.map(u=>({type:"image_url",image_url:{url:u}}))]}];
 const model=CFG.VISION_MODEL||"qwen/qwen3.8-27b",body={messages:ms,stream:true,temperature:0.4,max_tokens:8000};
 if(auth.type=="own")return streamTo(auth.base+"/chat/completions",{Authorization:"Bearer "+auth.key},{model:/api\.groq\.com/.test(auth.base)?model:auth.model,...body},onD,sig);
 return streamTo((CFG.LLM_API||CFG.GROQ_PROXY||"https://api.groq.com/openai/v1/chat/completions"),{},{model,...body},onD,sig)}
async function ask_ai(onD,sig){
 if(liveImgs){try{return await askVision(onD,sig)}catch(e){if(sig.aborted)throw e;throw new Error(e.status==429||e.status==413?"The picture server is at its limit. Wait a minute, or send fewer pictures.":"Couldn’t analyze the picture ("+(e.message||"failed")+")")}}
 const ms=ctxMsgs();
 if(auth.type=="own"){const T={"xmmgpt 7.0 lite":" MODE: fast. Answer directly.","xmmgpt pro 7.0":" MODE: smartest. Think carefully, double-check, give the most accurate and complete answer.","xmmgpt pro lite 7.0":" MODE: strong but quick. Give a clear, accurate answer."}[curModel()]||"";const m2=T?(ms.some(x=>x.role=="system")?ms.map(x=>x.role=="system"?{...x,content:x.content+T}:x):[{role:"system",content:T.trim()},...ms]):ms;return streamTo(auth.base+"/chat/completions",{Authorization:"Bearer "+auth.key},{model:(searchOn&&/api\.groq\.com/.test(auth.base))?"groq/compound":auth.model,messages:m2,stream:true,max_tokens:curModel()=="xmmgpt 7.0 lite"?3000:8000},onD,sig)}
 if((searchOn||/https?:\/\/\S+/i.test(noDocs((ms[ms.length-1]||{}).content)))&&!liveImgs){try{return await streamTo((CFG.LLM_API||CFG.GROQ_PROXY||"https://api.groq.com/openai/v1/chat/completions"),{},{model:CFG.SEARCH_MODEL||"groq/compound",messages:ms,stream:true,temperature:0.6,max_tokens:4000},onD,sig)}catch(e){if(sig.aborted)throw e;try{say("Web search failed, answering without it.","dim")}catch(_){}}}
 const px=ms.map((m,i)=>i==ms.length-1&&m.role=="user"&&typeof m.content=="string"?{...m,content:m.content}:m);
 try{return await streamTo((CFG.LLM_API||CFG.GROQ_PROXY||"https://api.groq.com/openai/v1/chat/completions"),{},{model:MC().id,messages:withSys(px),stream:true,temperature:MC().temp,...(MC().effort?{reasoning_effort:MC().effort}:{}),max_tokens:wantsCode()?MC().code:MC().txt},onD,sig)}
 catch(e){if(sig.aborted)throw e;return freeFallback(ms,onD,sig)}}
async function send(text,quiet,V){
 if(busy)return say("Still answering. Press Esc to stop.");
 for(let i=0;imgBusy&&i<1200;i++)await new Promise(r=>setTimeout(r,100));
 if(!auth)await boot();
 if(!cur)newChat();
 dropHome();if(!quiet&&window.XMM_X&&XMM_X.reset)XMM_X.reset();
 if(!V&&!quiet&&!pending.length){const ip=imgIntent(text);if(ip){userRow(text);cur.m.push({role:"user",content:text});if(cur.name=="New chat")cur.name=text.replace(/\s+/g," ").slice(0,42);persist();return image(ip)}}
 const att=pending;pending=[];ta.placeholder=PH;try{syncIn()}catch(e){}
 if(!quiet&&window.XMM_HOOKS&&XMM_HOOKS.has("onSend"))text=await XMM_HOOKS.send(text);
 let full=text;
 att.filter(a=>a.kind=="txt").forEach(a=>{full=(/\.(txt|md|csv|log)$/i.test(a.name)?'<file name="'+a.name+'">\n'+a.text+"\n</file>":"File "+a.name+":\n```\n"+a.text+"\n```")+"\n\n"+full});
 const vids=att.filter(a=>a.kind=="video");vids.forEach(a=>{full=(full.trim()?full:"Describe what happens in this video.")+"\n\n"+XMM_VIDEO.note(a)});
 const pics=[].concat(...att.map(a=>a.kind=="img"?[a.data]:a.kind=="video"?a.sheets:[])),shown=att.map(a=>a.kind=="img"?a.data:a.kind=="video"?a.poster:"").filter(Boolean);
 liveImgs=pics.slice();
 /* follow-up questions about the last picture send it again */
 if(liveImgs.length)lastImg={id:cur.id,d:liveImgs};else if(lastImg&&lastImg.id==cur.id&&/\b(image|picture|photo|pic|screenshot|video|clip)\b|عکس|تصویر|ویدیو|فیلم/i.test(text))liveImgs=lastImg.d;
 if(!liveImgs.length)liveImgs=null;
 const disp=text+(att.length?"\n"+att.map(a=>a.name).join(", "):"");const urow=quiet?null:userRow(disp);if(urow&&shown.length)thumbs(urow,shown);
 cur.m.push(Object.assign({role:"user",content:full},att.length?{disp:disp}:{},shown.length?{imgs:shown}:{}));if(urow)urow._m=cur.m[cur.m.length-1];if(cur.name=="New chat")cur.name=text.replace(/\s+/g," ").slice(0,42);persist();
 sysV=!!V;const hard=HARD.test(text)||att.length>0;
 const sp=V?document.createElement("div"):el("row spin");let n=0,w=WORDS[0],t0=Date.now();
 sp.innerHTML='<span class="tk"><i></i><i></i><i></i></span><span class="tw sw">'+w+'</span><span class="td"><b>.</b><b>.</b><b>.</b></span> <em></em>';
 const tw=sp.querySelector(".tw"),te=sp.querySelector("em");let lastS=-1,lastW=t0;te.textContent="(esc to interrupt · 0s)";
 const iv=setInterval(()=>{const now=Date.now(),s=Math.floor((now-t0)/1e3);if(s!==lastS){lastS=s;te.textContent="(esc to interrupt · "+s+"s)"}if(now-lastW>3200){lastW=now;let nw=w;while(nw===w)nw=WORDS[Math.floor(Math.random()*WORDS.length)];w=nw;tw.textContent=w;tw.classList.remove("sw");void tw.offsetWidth;tw.classList.add("sw")}},250);
 const um=XM.detect(text);if(um!=="neutral"&&um!=="curious"){feel(um,hard);setTimeout(()=>{if(busy)feel("think",hard,true)},1300)}else feel("think",hard,true);
 const ac=new AbortController();busy=ac;go.textContent="■";go.title="Stop";syncX();let row=null,out="",followUp=null,fin=0;
 const mkRow=()=>V?{}:asstRow("");const ans=()=>V?$("#va"):row.querySelector(":scope>.body"); /* never lastChild: the action row can be appended while the reply streams */
 const onD=fl=>{try{window.XMM_X&&XMM_X.raw&&XMM_X.raw(fl)}catch(e){}out=takeMem(strip(fl))[0];if(!out)return;if(!row){sp.style.display="none";row=mkRow()}if(!onD.p){onD.p=1;requestAnimationFrame(()=>{onD.p=0;if(fin)return;ans().innerHTML=(V?md:mdx)(out);bottom()})}};
 try{
  window.XMM_TR=null;const r=await ask_ai(onD,ac.signal);out=strip(r.text||out);const TR=window.XMM_TRC?XMM_TRC(window.XMM_TR):null;
  const[clean,facts,upds]=takeMem(out);out=clean||(facts.length||upds.length?"Got it.":"");
  if(!out)throw new Error("The server returned an empty answer.");
  if(window.XMM_HOOKS)out=await XMM_HOOKS.reply(out);
  fin=1;if(!row){sp.style.display="none";row=mkRow()}window.__xmmFin=1;try{ans().innerHTML=(V?md:mdx)(out)}finally{window.__xmmFin=0}bottom();
  cur.m.push(Object.assign({role:"assistant",content:out},TR?{tr:TR}:{}));if(!V&&row){row._m=cur.m[cur.m.length-1];try{TR&&window.XMM_TRBOX&&XMM_TRBOX(row,TR)}catch(e){}}persist();if(autoMem()){upds.forEach(u=>updateMemory(u[0],u[1]));facts.forEach(remember)}
  if(!V&&window.XMM_X&&XMM_X.after)followUp=await XMM_X.after(out);
  if(r.fin=="length")say("↳ Reply hit the length limit. Type /continue to keep going.");
  let[mx,hg]=mood(out);if((mx=="neutral"||mx=="curious")&&um!=="neutral")mx=um;feel(mx,hg||hard);(V?M2:M1).jump(mx=="wow"||mx=="happy");
  if(!V)setTimeout(()=>{if(!busy)feel("neutral",false)},6000);
  if(V&&vsound&&voiceOpen&&window.XMM_VOICE)XMM_VOICE.speak(out)}
 catch(e){
  if(ac.signal.aborted){fin=1;if(out&&row&&!V){window.__xmmFin=1;try{ans().innerHTML=mdx(out)}finally{window.__xmmFin=0}}if(out){cur.m.push({role:"assistant",content:out});persist()}if(V)$("#va").textContent=out||"Stopped.";else say("⎿ Interrupted","dim");feel("neutral",false)}
  else{let m=e.message||"failed";if(auth.type=="own"&&/401|403/.test(m))m+=" — your API key was rejected.";else if(auth.type=="own"&&/Failed to fetch|NetworkError/i.test(m))m="Could not reach "+new URL(auth.base).host+". Check the URL, or that this provider allows browser requests.";else if(/Failed to fetch|NetworkError/i.test(m))m="No connection. Check your internet and try again.";const weak=auth.type!="own"&&!/picture|analy[sz]e/i.test(m);if(weak)m="Weak connection to XMM AI servers. Please try again.";
   const mkRetry=()=>{const b=document.createElement("button");b.type="button";b.className="xretry";b.textContent="↻ Try again";return b};
   if(V){const va=$("#va");va.textContent=(weak?"":"Oops: ")+m;if(weak){const b=mkRetry();b.onclick=()=>{va.textContent="";send(text,true,V)};va.appendChild(document.createElement("br"));va.appendChild(b)}}else{const r2=say("✗ "+m,"er");if(weak){const b=mkRetry();b.onclick=()=>{r2.remove();send(text,true,V)};r2.appendChild(document.createTextNode(" "));r2.appendChild(b)}}feel("angry",false);cur.m.pop();persist()}}
 finally{fin=1;clearInterval(iv);sp.remove();busy=null;go.textContent="↑";go.title="Send";liveImgs=null;sysV=false;M1.aim();syncX();try{window.XMM_X&&XMM_X.endMsg&&XMM_X.endMsg()}catch(e){}}
 if(followUp)setTimeout(()=>send(followUp,true),60)}

/* ---------- input ---------- */
const go=$("#go");
const chip=document.createElement("button");chip.id="mchip";chip.type="button";chip.title="Change model";$("#in").insertBefore(chip,go);
const chipT=()=>{const t=curModel()+" ⌄";if(chip.textContent!==t)chip.textContent=t};setInterval(chipT,800);setTimeout(chipT,0);
chip.onclick=()=>{ta.value="/model ";ta.focus();ta.dispatchEvent(new Event("input"))};
go.onclick=()=>{if(busy)busy.abort();else{submit();ta.focus()}};
const hist=[];let hp=-1;
function items(v){
 if(v.startsWith("/model ")){const q=v.slice(7).toLowerCase();if(auth&&auth.type=="own"&&window.__apiModels&&window.__apiModels.length)return window.__apiModels.filter(x=>x.toLowerCase().includes(q)).slice(0,30).map(x=>["/model "+x,x==auth.model?"current":"API model"]);return MODELS.filter(x=>x[0].includes(q)).map(x=>["/model "+x[0],x[0]==curModel()?"current":x[1]])}
 if(/^\/\S*$/.test(v))return CMDS.filter(c=>c[0].startsWith(v)).map(c=>[c[0],c[1]]);return[]}
let mi=[],ms=0;
function drawMenu(){const v=ta.value;mi=mode?[]:items(v);if(!mi.length){menu.style.display="none";return}ms=Math.min(ms,mi.length-1);menu.style.display="block";menu.innerHTML=mi.map((x,i)=>'<div class="'+(i==ms?"on":"")+'" data-i="'+i+'"><b style="font-weight:400;min-width:12ch">'+esc(x[0])+"</b><span>"+esc(x[1])+"</span></div>").join("")}
menu.addEventListener("mousedown",e=>e.preventDefault());
menu.addEventListener("click",e=>{const d=e.target.closest("[data-i]");if(d){ms=+d.dataset.i;useMenu(true)}});
function useMenu(run){const x=mi[ms];if(!x)return false;const cmd=CMDS.find(c=>c[0]==x[0]);ta.value=x[0]+(cmd&&cmd[2]?"":" ");if(run&&(x[0].startsWith("/history ")||x[0].startsWith("/model ")||(cmd&&cmd[2]))){submit();return true}drawMenu();return true}
function grow(){ta.style.height="1.5em";ta.style.height=Math.min(ta.scrollHeight,150)+"px";syncX()}
async function submit(){
 const v=ta.value.replace(/\s+$/,"");ta.value="";grow();menu.style.display="none";
 if(mode){const m=mode;mode=null;ta.style.webkitTextSecurity="none";if(!m.secret)say("> "+v,"dim");else say("> ••••••••","dim");return m.res(v.trim()||m.def||"")}
 if(!v.trim()){if(pending.length||imgBusy){send("Explain this in simple words.");}return}hist.unshift(v);hp=-1;stick=true;dropHome();
 if(v[0]=="/"){userRow(v);try{await command(v)}catch(e){say("✗ "+e.message,"er")}return}
 send(v)}
ta.addEventListener("input",()=>{grow();ms=0;drawMenu()});
ta.addEventListener("keydown",e=>{
 if(pick){if(e.key=="ArrowUp"){e.preventDefault();pick.up()}else if(e.key=="ArrowDown"){e.preventDefault();pick.down()}else if(e.key=="Enter"){e.preventDefault();pick.ok()}else if(/^[1-9]$/.test(e.key)){e.preventDefault();pick.num(+e.key-1)}return}
 if(menu.style.display=="block"){if(e.key=="ArrowUp"){e.preventDefault();ms=(ms+mi.length-1)%mi.length;drawMenu();return}if(e.key=="ArrowDown"){e.preventDefault();ms=(ms+1)%mi.length;drawMenu();return}if(e.key=="Tab"){e.preventDefault();useMenu(false);return}if(e.key=="Enter"&&!e.shiftKey&&ta.value!=mi[ms][0]&&!ta.value.startsWith("/history ")&&!ta.value.startsWith("/model ")){e.preventDefault();useMenu(true);return}if(e.key=="Escape"){menu.style.display="none";return}}
 if(e.key=="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();return}
 if(e.key=="Escape"&&busy){busy.abort();return}
 if(e.key=="c"&&e.ctrlKey&&busy&&getSelection().isCollapsed){busy.abort();return}
 if(e.key=="l"&&e.ctrlKey){e.preventDefault();log.innerHTML="";return}
 if(e.key=="ArrowUp"&&!ta.value&&hist.length){e.preventDefault();hp=Math.min(hp+1,hist.length-1);ta.value=hist[hp];grow();return}
 if(e.key=="ArrowDown"&&hp>=0){e.preventDefault();hp--;ta.value=hp<0?"":hist[hp];grow()}});
document.addEventListener("keydown",e=>{if(pick&&document.activeElement!==ta){if(e.key=="ArrowUp"){e.preventDefault();pick.up()}else if(e.key=="ArrowDown"){e.preventDefault();pick.down()}else if(e.key=="Enter"){e.preventDefault();pick.ok()}return}
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.length==1&&document.activeElement!==ta&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||""))ta.focus()});
$("#in").addEventListener("pointerdown",e=>{if(!e.target.closest("button"))setTimeout(()=>ta.focus(),0)});

/* ---------- image: auto-detected from normal chat (or /image) ---------- */
const osa=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;const d=[];for(let i=0;i<=m;i++){d[i]=[];for(let j=0;j<=n;j++)d[i][j]=i?(j?0:i):j}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]==b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]};
const IMG_NOUN=["image","images","picture","pictures","photo","photos","pic","pics","img","drawing","drawings","painting","paintings","illustration","logo","wallpaper","portrait","artwork","poster","avatar","تصویر","عکس","نقاشی","لوگو","صورة","صوره","رسم","bild","foto","imagen","dibujo","imagem","dessin"];
const IMG_ART=["draw","drow","darw","drwa","draww","paint","paintt","sketch","sketche","skech","بکش","بکشید","ارسم","ارسمي","zeichne","dibuja","dibujame","dessine","pinta","mal","male"];
const IMG_GEN=["make","mak","maek","mke","mkae","create","creat","generate","genrate","generat","gen","design","produce","give","gimme","show","need","want","wanna","get","send","بساز","بسازید","درست","اصنع","انشئ","erstelle","mach","haz","crea","genera"];
const IMG_REAL=new Set(["printing","pointing","pain","pains","print","drawn","drawer","phone","phones"]);
const IMG_CODE=/\b(code|html|css|js|javascript|typescript|python|react|vue|function|script|website|webpage|app|api|json|svg|canvas|component|java|sql|bash|docker|git|github|npm|regex|class|variable|bug|error|library)\b/i;
const IMG_WH=/^\s*(how|what|whats|what's|why|who|when|where|which|is|are|was|were|does|did|explain|describe|tell|translate|summari[sz]e)\b/i;
const IMG_CHAT=new Set(["is","are","am","was","were","be","been","do","does","did","have","has","had","will","would","can","could","should","shall","may","might","must","you","i","we","they","he","she","it","me","my","your","our","their","his","her","not","dont","don't","im","i'm","please","pls","plz","thanks","thank","help","why","how","what","when","where","who","which","that","this","there","here","if","then","because","so","but","or","just","also","about","very","too","really"]);
const IMG_VERBS=new Set(["write","tell","explain","translate","summarize","summarise","list","define","solve","calculate","compute","fix","debug","build","code","search","find","open","play","run","read","check","say","speak","talk","call","count","convert","rewrite","correct","describe","compare","recommend","suggest","teach","learn","continue","stop","retry","clear","delete","rename","export","copy","login","logout","remember","forget","add","remove","use","try","go","let","lets"]);
const IMG_SKIP=new Set(["good","morning","night","evening","afternoon","hello","hi","hey","bye","goodbye","welcome","sorry","yes","no","ok","okay","sure","cool","nice","great","wow","lol","haha","hmm","test","testing","salam","hallo","hola","bonjour","new","chat","weather","news","time","today","tomorrow","price","score","joke","jokes","meaning","definition","recipe","capital","population","thanks"]);
const IMG_LOOK=new Set(["cute","beautiful","big","little","tiny","giant","huge","old","young","happy","sad","angry","scary","realistic","cartoon","anime","3d","neon","futuristic","cyberpunk","fantasy","pixel","watercolor","golden","silver","dark","colorful","flying","sleeping","running","sitting","red","blue","green","black","white","yellow","pink","purple","orange","brown","gray","grey","sunset","sunrise","galaxy","space","castle","dragon"]);
const IMG_PREP=new Set(["at","in","on","over","under","with","near","by","from","behind","inside","outside","next","above","below","beside"]);
function fzNoun(w){if(IMG_NOUN.includes(w))return true;if(w.length<5||IMG_REAL.has(w))return false;
 for(const c of IMG_NOUN){if(c.length>=5&&/^[a-z]+$/.test(c)&&w[0]==c[0]&&osa(w,c)<=(c.length>=8?2:1))return true}return false}
function imgIntent(text){
 /* STRICT: only an explicit request to make a picture counts. Mentioning "image" or "draw" is not enough. /image always works. */
 const raw=String(text||"").trim();
 if(!raw||raw[0]=="/"||raw.length>300||/[\r\n]/.test(raw)||/https?:\/\//i.test(raw)||/[`{}<>;=]/.test(raw)||IMG_CODE.test(raw)||/\?\s*$/.test(raw))return null;
 const POL="(?:(?:please|pls|plz|hey|hi|ok|okay|now|can you|could you|would you|will you|i want you to|i want|i need|i'd like|id like|lets|let's|just)\\s+)*";
 const N="(?:image|images|picture|pictures|photo|photos|pic|pics|drawing|painting|illustration|artwork|logo|wallpaper|portrait|poster|avatar)";
 const A=new RegExp("^"+POL+"(?:generate|create|make|draw|paint|sketch|design|produce|render|show|give|get|send)\\s+(?:me\\s+|us\\s+)?(?:an?\\s+|the\\s+|some\\s+|one\\s+)?(?:[\\w'-]+\\s+){0,2}?("+N+")\\s+(of|for|about|showing|with|that shows)\\s+(.{2,})$","iu");
 const B=new RegExp("^"+POL+"(?:draw|paint|sketch|doodle|illustrate)\\s+(?:me\\s+|us\\s+)?(.{2,})$","iu");
 const C=/^(?:ارسم|ارسمي|dibuja|dibujame|dibújame|pinta|zeichne|dessine|dessine-moi)\s+(.{2,})$/iu;
 const F1=/^(?:لطفا\s+)?(?:یه\s+|یک\s+)?(?:تصویر|عکس|نقاشی|لوگو)\s+(?:از\s+)?(.{2,}?)\s+(?:بساز|درست\s+کن|بکش)$/u;
 const F2=/^(?:لطفا\s+)?(.{2,}?)\s+(?:را\s+)?(?:بکش|بکشید|نقاشی\s+کن)$/u;
 const NOTIMG=/^(?:draw|paint|sketch)\s+(?:a\s+|an\s+|the\s+)?(?:conclusion|conclusions|breath|attention|line|lines|card|cards|blood|water|salary|money|the line|back|in|out|up|on|near|close)\b/i;
 if(IMG_WH.test(raw)||NOTIMG.test(raw.replace(new RegExp("^"+POL,"i"),"")))return null;
 const ma=raw.match(A);let m=ma||raw.match(B)||raw.match(C)||raw.match(F1)||raw.match(F2);
 if(!m)return null;
 let s=(ma?(/^(?:logo|poster|wallpaper|avatar|portrait|illustration)$/i.test(ma[1])?ma[1]+" "+ma[2]+" ":"")+ma[3]:m[1]).replace(/^(?:an?|the|some|one|یه|یک)\s+/i,"").replace(/[.!؟]+$/,"").trim();
 return s.length>=2?s.slice(0,300):null}
/* ---------- image generation: Cloudflare first, animated ---------- */
async function image(p){
 p=String(p||"").trim();if(!p)return say("Say what to draw. Example: a red car at sunset","er");
 const PH=["Warming up the canvas","Painting the picture","Adding the details","Polishing pixels","Almost there"];
 const w=el("a",'<span class="dot">●</span><div class="body"><div class="gen"><div class="gcv"><i class="gb"></i><div class="gcells"></div><u class="gscan"></u><span class="gq">“'+esc(p.slice(0,60))+'”</span></div><div class="gst"><span class="gy">✻</span> <span class="gw">'+PH[0]+'</span>… <em>0s</em></div><div class="gbar"><i></i></div></div></div>');
 const cells=w.querySelector(".gcells");for(let i=0;i<144;i++){const c=document.createElement("b");c.style.animationDelay=(Math.random()*2.6).toFixed(2)+"s";cells.appendChild(c)}
 const gy=w.querySelector(".gy"),gw=w.querySelector(".gw"),ge=w.querySelector(".gst em"),G=["✻","✽","✶","✳","·"],t0=Date.now();let n=0;
 const iv=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1e3);gy.textContent=G[n++%5];gw.textContent=PH[Math.min(PH.length-1,Math.floor(s/3))];ge.textContent="("+s+"s)"},150);
 feel("think",false);bottom(true);
 const body=w.querySelector(".body");let src=null,err="";
 /* the text model draws an SVG picture */
 try{if(window.XMM_RACE)src=await window.XMM_RACE(p,1024,1024)}catch(e){err=String(e&&e.message||e)}
 const im=new Image();im.alt=p;im.referrerPolicy="no-referrer";
 if(src)await new Promise(res=>{im.onload=res;im.onerror=()=>{im.dataset.bad=1;res()};im.src=src});else im.dataset.bad=1;
 clearInterval(iv);
 if(im.dataset.bad){w.remove();say("✗ Could not make that picture. Try again in a minute.","er");feel("sad",false);return}
 fillPic(body,im,p);{const sv=src;(async()=>{try{const d=/^blob:/.test(sv)?await blobToData(sv):sv;if(cur){cur.m.push({role:"assistant",content:"[Image] "+p,img:d,prompt:p});persist();idbFlush()}}catch(e){}})()}
 feel("happy",false);M1.jump(true);setTimeout(()=>feel("neutral",false),5000);bottom(true)}
function fillPic(body,im,p){
const IX=window.XMM_IMG_KIND||"png";body.innerHTML='<div class="pic"></div><div class="fc"><div class="fm"><i class="fi">'+esc(IX)+'</i><span class="ft"><b>xmmai-image.'+esc(IX)+'</b><small>Image · “'+esc(p.slice(0,60))+'”</small></span></div><div class="fb"><button class="dl" data-dl type="button">↓ Download</button></div></div>';
 im.className="rev";const pic=body.querySelector(".pic");
 if(window.XMM_TAG_OVERLAY){/* only if the tag could not be built into the pixels */const pw=document.createElement("span");pw.className="pw";pw.appendChild(im);const tg=document.createElement("span");tg.className="xtag";tg.innerHTML='<img src="/chat/icon-192.png?v=1151" alt="">xmm-ai.com';pw.appendChild(tg);pic.appendChild(pw)}else pic.appendChild(im);
 body.querySelector("[data-dl]").onclick=()=>{const a=document.createElement("a");a.href=im.src;a.download="xmmai-image."+(window.XMM_IMG_KIND||"png");a.target="_blank";a.rel="noopener";a.click()};
}
/* ---------- /upload ---------- */
let pending=[];const PH="Ask me. Task me...";
function emitP(){try{window.dispatchEvent(new CustomEvent("xmm-pending",{detail:pending.map(a=>({name:a.name,kind:a.kind,src:a.kind=="img"?a.data:a.kind=="video"?a.poster:"",dur:a.duration||0}))}))}catch(e){}}
window.XMM_PENDING_REMOVE=i=>{pending.splice(i,1);ta.placeholder=PH;try{syncIn()}catch(e){}};
const fi=$("#fi");function upload(){fi.click()}
fi.onchange=()=>{fiOpen=false;[...fi.files].forEach(addFile);fi.value="";setTimeout(syncIn,50);setTimeout(syncIn,400)};
const plusB=$("#plus"),srchB=document.createElement("button");let plusMode=false;
function syncIn(){emitP();syncX();plusMode=plusMode||pending.length>0;if(!pending.length&&!fiOpen)plusMode=false;plusB.classList.toggle("off",searchOn);plusB.setAttribute("aria-disabled",searchOn);srchB.classList.toggle("on",searchOn);srchB.classList.toggle("off",plusMode);srchB.setAttribute("aria-pressed",searchOn);srchB.setAttribute("aria-disabled",plusMode)}
let fiOpen=false;
plusB.onclick=()=>{if(searchOn)return;fiOpen=true;plusMode=true;syncIn();fi.click()};
fi.addEventListener("cancel",()=>{fiOpen=false;syncIn()});
srchB.onclick=()=>{if(plusMode)return;searchOn=!searchOn;ta.placeholder=PH;syncIn();say(searchOn?"🔎 Web search is on (powered by Groq). Tap the search button again to turn it off.":"Web search is off.","dim");ta.focus()};
const MAXIMG=3;let imgBusy=0,vidBusy=0,lastImg=null;
/* resize and re-encode to JPEG so phone photos upload fast and stay under Groq's request limit */
function shrink(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();
 i.onload=()=>{try{const k=Math.min(1,1568/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.86))}catch(e){no(e)}finally{URL.revokeObjectURL(u)}};
 i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}
function addFile(f){
 const V=window.XMM_VIDEO;
 if(V&&V.is(f)){
  if(pending.some(a=>a.kind=="video")||vidBusy)return say("One video per message.","er");
  if(pending.filter(a=>a.kind=="img").length+imgBusy>1)return say("A video can go with at most 1 picture. Send the other pictures separately.","er");
  if(f.size>V.maxBytes)return say("That video is over "+V.maxMB+" MB.","er");
  vidBusy++;imgBusy++;const note=say("Reading "+f.name+"…","dim");
  V.read(f).then(r=>{pending.push(Object.assign({name:f.name||"video.mp4",kind:"video"},r));note.remove();ta.placeholder="Ask about the video";try{syncIn()}catch(e){}},()=>{note.remove();say("I couldn’t open that video. Try an MP4 (H.264).","er")}).finally(()=>{vidBusy--;imgBusy--});return}
 const kb=Math.max(1,Math.round(f.size/1024))+" KB",ok=()=>{ta.placeholder="Ask about your file"+(pending.length>1?"s":"");ta.focus()};
 if(f.type.startsWith("image/")||/\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name)){
  if(pending.filter(a=>a.kind=="img").length+2*pending.filter(a=>a.kind=="video").length+imgBusy+vidBusy>=MAXIMG)return say("Up to "+MAXIMG+" pictures per message.","er");
  if(f.size>25e6)return say("That picture is over 25 MB.","er");
  imgBusy++;shrink(f).then(data=>{pending.push({name:f.name||"picture.jpg",kind:"img",data});ok();try{syncIn()}catch(e){}},()=>say("I couldn’t open that picture. Try a JPG or PNG.","er")).finally(()=>imgBusy--);return}
 if(/pdf|zip|word|officedocument|audio|video/i.test(f.type)||/\.(pdf|zip|docx?|xlsx?|pptx?|mp3|mp4)$/i.test(f.name))return say("I can read text and code files only. For a PDF, copy the text instead.");
 if(f.size>1.5e6)return say("That file is too big (limit 1.5 MB).","er");
 const r=new FileReader();r.onload=()=>{const t=String(r.result);if(t.includes("\u0000"))return say("That looks like a binary file. I can read text and code files only.");
  pending.push({name:f.name,kind:"txt",text:t.slice(0,20000)});if(t.length>20000)say("Only the first 20,000 characters are used.");ok()};r.readAsText(f)}
addEventListener("dragover",e=>e.preventDefault());
addEventListener("drop",e=>{if(e.dataTransfer&&e.dataTransfer.files.length){e.preventDefault();[...e.dataTransfer.files].forEach(addFile)}});
ta.addEventListener("paste",e=>{const f=e.clipboardData&&e.clipboardData.files;if(f&&f.length){e.preventDefault();[...f].forEach(addFile)}});
/* ---------- /voice ---------- */
const vo=$("#vo"),vtalk=$("#vtalk"),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let vsound=ls.get("xmm5.vsound",true),holding=false,rec=null,mr=null,vtext="",vused=false;
const vs=$("#vsnd");const vsDraw=()=>vs.textContent="Sound: "+(vsound?"on":"off");vsDraw();
vs.onclick=()=>{vsound=!vsound;ls.set("xmm5.vsound",vsound);vsDraw();if(!vsound&&window.XMM_VOICE)XMM_VOICE.stop()};
function voiceOn(){if(!auth)return;voiceOpen=true;vused=false;vo.style.display="flex";mas.style.display="none";window.XMM_VOICE&&XMM_VOICE.unlock();try{window.XMM_VOICE&&XMM_VOICE.askMic&&XMM_VOICE.askMic().catch(function(e){var n=e&&e.name||"";$("#va").textContent=/NotAllowed|Permission|Security/i.test(n)?"Allow the microphone in your browser settings, then hold to talk.":"No microphone found."})}catch(e){}ta.blur();M2.set("neutral",false);$("#vu").textContent="";$("#va").textContent="Hold the button and talk.";vstat("")}
function voiceOff(){voiceOpen=false;vstop(true);window.XMM_VOICE&&XMM_VOICE.stop();vo.style.display="none";mas.style.display="";M1.set("neutral",false);if(busy)busy.abort();if(vused&&cur&&chats.includes(cur))openChat(cur.id);ta.focus()}
$("#vback").onclick=voiceOff;
const vstat=t=>$("#vst").textContent=t;
let ear=null;
function vfail(t){holding=false;vtalk.classList.remove("on");vstat(t);$("#va").textContent=t;$("#vu").textContent="";M2.set("sad",false)}
function vstart(){
 if(holding||!voiceOpen)return;if(busy){vstat("Wait, I’m still answering…");return}
 const V=window.XMM_VOICE;if(V){V.stop();V.unlock()}
 holding=true;vtext="";vtalk.classList.add("on");M2.set("listen",false);$("#vu").textContent="Listening…";$("#va").textContent="";vstat("Release to send");
 if(V&&V.canRecord){try{const me=ear=V.listen();me.ready.catch(e=>{if(ear!==me)return;ear=null;vfail(e&&/NotAllowed|Permission|Security/i.test(e.name||"")?"Allow the microphone in your browser settings.":"No microphone was found.")})}catch(e){ear=null;vfail("Couldn’t start the microphone.")}}
 else if(SR){rec=new SR();rec.lang="en-US";rec.interimResults=true;rec.continuous=true;
  rec.onresult=e=>{let t="";for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;vtext=t;$("#vu").textContent=t};
  rec.onerror=e=>{if(e.error=="not-allowed"||e.error=="service-not-allowed")vstat("Allow the microphone to talk.")};
  rec.onend=()=>{rec=null;vfinish()};try{rec.start()}catch(e){}}
 else vfail("This browser can’t use the microphone. On iPhone, open app.xmm-ai.com in Safari.")}
function vstop(quiet){if(!holding)return;holding=false;vtalk.classList.remove("on");
 if(ear){const me=ear;ear=null;if(quiet)return me.cancel();$("#vu").textContent="…";vstat("Listening to what you said…");
  me.stop().then(t=>{vtext=t;vstat("Hold the mic to talk");vfinish()},e=>vfail("Couldn’t transcribe: "+(e.message||"no connection")));return}
 if(rec){if(quiet){try{rec.onend=null;rec.abort()}catch(e){}rec=null}else try{rec.stop()}catch(e){}}}
function vfinish(){holding=false;vtalk.classList.remove("on");const t=vtext.trim();if(!voiceOpen)return;
 if(!t){M2.set("neutral",false);$("#vu").textContent="";$("#va").textContent="I didn’t hear anything. Hold and talk.";return}
 $("#vu").textContent=t;vused=true;try{window.XMM_V675&&XMM_V675.heard(t)}catch(e){}send(t,true,true)}
vtalk.addEventListener("pointerdown",e=>{e.preventDefault();vtalk.setPointerCapture&&vtalk.setPointerCapture(e.pointerId);vstart()});
["pointerup","pointercancel"].forEach(t=>vtalk.addEventListener(t,()=>vstop()));
if(!window.PointerEvent){vtalk.addEventListener("touchstart",e=>{e.preventDefault();vstart()});["touchend","touchcancel"].forEach(t=>vtalk.addEventListener(t,()=>vstop()));vtalk.addEventListener("mousedown",vstart);addEventListener("mouseup",()=>vstop())}
vtalk.addEventListener("contextmenu",e=>e.preventDefault());window.XMM_VHOLD={start:()=>{if(voiceOpen&&!holding)vstart()},stop:()=>vstop(),get holding(){return holding}};
document.addEventListener("keydown",e=>{if(!voiceOpen)return;if(e.key=="Escape"){e.preventDefault();voiceOff()}else if(e.code=="Space"&&!e.repeat){e.preventDefault();vstart()}});
document.addEventListener("keyup",e=>{if(voiceOpen&&e.code=="Space"){e.preventDefault();vstop()}});

/* ---------- start ---------- */
async function boot(){
 if(!auth){auth={type:"free",name:"friend"};ls.set(K.auth,auth)}
 newChat();log.innerHTML="";welcome();try{renderSide()}catch(e){}ta.focus()}
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));
document.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
let lt=0;document.addEventListener("touchend",e=>{const n=Date.now();if(n-lt<300&&!e.target.closest("textarea,button"))e.preventDefault();lt=n},{passive:false});

/* ---------- sidebar + top bar ---------- */
const sl=document.getElementById("sl"),wide=()=>matchMedia("(min-width:900px)").matches,inTab=()=>true; /* old code projects stay in the list */
let sq="";function renderSide(){if(!sl)return;const L=chats.filter(inTab).filter(c=>!sq||String(c.name).toLowerCase().includes(sq)||(c.m||[]).some(m=>String(m.content||"").toLowerCase().includes(sq))).sort((a,b)=>b.t-a.t);sl.innerHTML=L.length?L.map(c=>'<div class="si'+(cur&&c.id==cur.id?" on":"")+'" data-id="'+c.id+'"><span class="sn">'+esc(c.name)+'</span><small>'+ago(c.t)+'</small><button class="sd" data-del="'+c.id+'" aria-label="Delete chat" title="Delete chat">✕</button></div>').join(""):'<div class="dim" style="padding:12px">'+(tab=="code"?"No code projects yet. Describe what to build!":"No chats yet. Say hi!")+'</div>'}
(function(){const sh=document.querySelector("#side .sh");if(!sh||!sl||document.getElementById("sq"))return;const i=document.createElement("input");i.id="sq";i.type="search";i.placeholder="Search chats";i.setAttribute("aria-label","Search chats");i.autocomplete="off";i.oninput=()=>{sq=i.value.trim().toLowerCase();renderSide()};sl.parentNode.insertBefore(i,sl)})();
addEventListener("keydown",e=>{const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&k=="k"){e.preventDefault();freshChat()}else if((e.ctrlKey||e.metaKey)&&e.shiftKey&&k=="f"){e.preventDefault();try{openSide()}catch(_){}const q=document.getElementById("sq");if(q)setTimeout(()=>q.focus(),60)}});
function applySC(){document.body.classList.toggle("sc",wide()&&!!ls.get(SCK,true))}
function applyTab(){document.body.dataset.tab=tab;document.querySelectorAll("#stabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab==tab));const n=document.getElementById("snew");if(n)n.textContent=tab=="code"?"+ New project":"+ New chat";ta.placeholder=tab=="code"?"Describe what to build, or paste code":PH;renderSide()}
function setTab(t){if(t==tab)return;tab=t;ls.set(TABK,tab);applyTab();newChat();log.innerHTML="";welcome();renderSide();closeSide();ta.focus()}
const openSide=()=>{renderSide();if(wide()){ls.set(SCK,false);applySC()}else document.body.classList.add("so")};
const closeSide=()=>{if(wide()){ls.set(SCK,true);applySC()}else document.body.classList.remove("so")};
const hideSide=()=>document.body.classList.remove("so");
function freshChat(){newChat();log.innerHTML="";welcome();hideSide();renderSide();ta.focus()}
document.getElementById("sbtn").addEventListener("click",openSide);
document.getElementById("sx").addEventListener("click",closeSide);
document.getElementById("sbk").addEventListener("click",hideSide);
document.getElementById("nbtn").addEventListener("click",freshChat);
document.getElementById("snew").addEventListener("click",freshChat);
document.getElementById("stabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)setTab(b.dataset.tab)});
document.getElementById("scode").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;if(!wide())hideSide();const c=b.dataset.c;if(c=="/convert"){ta.value="/convert ";ta.focus();ta.dispatchEvent(new Event("input"))}else command(c)});
sl.addEventListener("click",e=>{const d=e.target.closest("[data-del]");if(d){const id=d.dataset.del,was=cur&&cur.id==id;chats=chats.filter(x=>x.id!=id);window.XMMACC&&XMMACC.removed(id);save();if(was)freshChat();else renderSide();return}const i=e.target.closest(".si");if(i){openChat(i.dataset.id);hideSide();renderSide()}});
document.addEventListener("keydown",e=>{if(e.key=="Escape")hideSide()});
/* v872: direct delete, used by the sidebar (no hidden buttons needed) */
window.XMM_DEL=function(id){id=String(id);const was=cur&&String(cur.id)==id;chats=chats.filter(x=>String(x.id)!=id);try{window.XMMACC&&XMMACC.removed(id)}catch(e){}save();if(was)freshChat();else renderSide();return true};
window.XMM_OPEN=function(id){openChat(id);hideSide();renderSide()};
addEventListener("resize",applySC);
/* ---------- code tab: commands, files, zip ---------- */
const CODECMD={"/fix":"Find and fix every bug in the code. Return the fixed code and say in one line what was wrong.","/explain":"Explain this code clearly: what it does, how it flows, and anything tricky. Keep it short and use simple words.","/review":"Do a strict code review: bugs, security problems, bad naming, missing edge cases. List the real problems first, then return the improved code.","/tests":"Write thorough tests for this code (happy paths, edge cases, errors) using the standard test tool for its language. Say how to run them.","/refactor":"Refactor this code to be cleaner and easier to read without changing what it does. Return the full result.","/optimize":"Optimize this code for speed and memory without changing what it does. Say what you improved.","/docs":"Add clear comments and documentation to this code and write a short README. Do not change behaviour.","/convert":"Convert this code"};
const EXTM={html:"html",css:"css",javascript:"js",js:"js",jsx:"jsx",typescript:"ts",ts:"ts",tsx:"tsx",python:"py",py:"py",json:"json",bash:"sh",sh:"sh",lua:"lua",luau:"lua",java:"java",c:"c",cpp:"cpp","c++":"cpp",csharp:"cs",go:"go",rust:"rs",php:"php",ruby:"rb",sql:"sql",markdown:"md",md:"md",xml:"xml",svg:"svg",yaml:"yml",yml:"yml",kotlin:"kt",swift:"swift"};
function chatFiles(){const map=new Map();let n=0;((cur&&cur.m)||[]).forEach(m=>{if(m.role!="assistant"||typeof m.content!="string")return;const re=/```([^\n`]*)\n([\s\S]*?)```/g;let x;while((x=re.exec(m.content))){const info=x[1].trim(),code=x[2];if(!code.trim())continue;const fm=info.match(/(?:^|\s)((?:[\w.-]+\/)*[\w.-]+\.[A-Za-z0-9]{1,6})\s*$/);let name=fm?fm[1]:"";if(!name){const l=(info.split(/\s+/)[0]||"").toLowerCase();name=(l=="html"||/^\s*<(!doctype|html)/i.test(code)?"index.html":"file"+(++n)+"."+(EXTM[l]||"txt"))}name=name.replace(/^\/+/,"").replace(/\.\.\//g,"");map.delete(name);map.set(name,code)}});return[...map].map(([name,text])=>({name,text}))}
function zipBlob(files){const enc=new TextEncoder(),T=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[i]=c>>>0}
 const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 const parts=[],cd=[];let off=0,cds=0;const d=new Date(),dt=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dd=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
 files.forEach(f=>{const nb=enc.encode(f.name),db=enc.encode(f.text),c=crc(db),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,c,true);h.setUint32(18,db.length,true);h.setUint32(22,db.length,true);h.setUint16(26,nb.length,true);
  parts.push(h.buffer,nb,db);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(12,dt,true);e.setUint16(14,dd,true);e.setUint32(16,c,true);e.setUint32(20,db.length,true);e.setUint32(24,db.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,off,true);
  cd.push(e.buffer,nb);cds+=46+nb.length;off+=30+nb.length+db.length});
 const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cds,true);end.setUint32(16,off,true);
 return new Blob([...parts,...cd,end.buffer],{type:"application/zip"})}
function dlZip(){const F=chatFiles();if(!F.length)return say("No code files in this chat yet. Ask me to build something first.","er");const a=document.createElement("a"),u=URL.createObjectURL(zipBlob(F));a.href=u;a.download=((cur&&cur.name||"project").replace(/[^\w.-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"project")+".zip";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);say("✓ Downloaded "+F.length+" file"+(F.length>1?"s":"")+" as a .zip","ok")}
function showFiles(){const F=chatFiles();if(!F.length)return say("No code files in this chat yet. Ask me to build something first.","er");const d=el("row");d.innerHTML='<span class="or">Files in this chat ('+F.length+')</span>\n'+F.map(f=>esc(f.name)+' <span class="dim">'+(f.text.length<1024?f.text.length+" B":(f.text.length/1024).toFixed(1)+" KB")+"</span>").join("\n")+'\n<button type="button" class="zipb">Download .zip</button>';d.querySelector(".zipb").addEventListener("click",dlZip)}
applySC();applyTab();
window.XMM_T2={get search(){return searchOn},setSearch(v){searchOn=!!v;try{syncIn()}catch(e){}},get chats(){return chats},get auth(){return auth},setName(n){n=String(n||"").trim().slice(0,40);if(!n)return false;auth=Object.assign({},auth||{type:"free"},{name:n});ls.set(K.auth,auth);return true},open:openChat,fresh:freshChat,get model(){return curModel()},get models(){return MODELS.map(x=>[x[0],x[1]])},setModel(n){n=MODEL_ALIAS[n]||n;if(!MODELS.some(x=>x[0]==n))return false;auth=Object.assign({},auth||{type:"free"},{m:n});ls.set(K.auth,auth);return true},setTab,command,renderSide,get tab(){return tab},get short(){return !!short},setShort(v){short=!!v;ls.set("xmm5.short",short)},mem:{get:()=>memory.slice(),set(a){memory=a.map(x=>String(x).slice(0,300)).slice(-100);ls.set(MK,memory)}},agent:{async ai(ms,sig){if(!auth)await boot();const o=()=>{};let r;if(auth.type=="own")r=await streamTo(auth.base+"/chat/completions",{Authorization:"Bearer "+auth.key},{model:auth.model,messages:ms,stream:true,max_tokens:1200},o,sig);else r=await streamTo((CFG.LLM_API||CFG.GROQ_PROXY||"https://api.groq.com/openai/v1/chat/completions"),{},{model:MC().id,messages:ms,stream:true,temperature:.2,...(MC().effort?{reasoning_effort:"low"}:{}),max_tokens:1200},o,sig);return strip(r.text||"")},async begin(t){if(!auth)await boot();if(!cur)newChat();dropHome();userRow(t);cur.m.push({role:"user",content:t});if(cur.name=="New chat")cur.name=t.replace(/\s+/g," ").slice(0,42);persist();bottom()},step(t){say("\u{1F310} "+t,"dim");bottom()},done(t){asstRow(t);cur.m.push({role:"assistant",content:t});persist();bottom()}},delAll(){chats.forEach(c=>window.XMMACC&&XMMACC.removed(c.id));chats=[];save();freshChat()},del(id){const was=cur&&cur.id==id;chats=chats.filter(x=>x.id!=id);window.XMMACC&&XMMACC.removed(id);save();if(was)freshChat();else renderSide()}};
/* account sync (chat/account.js) */
window.XMM_SYNC={get:()=>chats,
 merge(got,keep){let changed=false,curChanged=false;
  got.forEach(c=>{const i=chats.findIndex(x=>x.id==c.id);if(i<0){chats.push(c);changed=true}else if(!(busy&&cur&&cur.id==c.id)){chats[i]=c;changed=true;if(cur&&cur.id==c.id){cur=c;curChanged=true}}});
  const n=chats.length;chats=chats.filter(keep);if(chats.length!==n)changed=true;
  if(!changed)return;chats.sort((a,b)=>(b.t||0)-(a.t||0));
  const l=chats.slice(0,200).map(lite);lsTry(K.chats,l);idbSoon();
  if(!busy&&cur&&cur.m.length&&!chats.includes(cur)){if(!keep(cur))freshChat()}else if(!busy&&curChanged){log.innerHTML="";drawMsgs()}
  renderSide()},
 async wipe(){chats=[];memory=[];cur=null;auth=null;clearTimeout(idbT);idbT=0;[K.chats,K.cur,K.auth,MK,"xmm.name"].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});await idbPut([])}};
window.XMM_T={edit:editMsg,ta,log,go,mas,M1,M2,el,say,esc,md,send:(t,q)=>send(t,q),command,persist,bottom,feel,voiceOn,get cur(){return cur},get busy(){return !!busy},get pending(){return pending.length},get tab(){return tab},ls};
renderSide();
boot();
})();
