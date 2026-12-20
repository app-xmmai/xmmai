/* xmmgpt v768: new UI behaviour. Sidebar, model pill, web search toggle, search/site-visit steps, Preview of AI-made files.
   Only real features are wired. Engine = term.js (window.XMM_T / XMM_T2), Settings = v678.js (window.XMM_V678). */
(function(){"use strict";
var d=document,b=d.body,T2=window.XMM_T2,T=window.XMM_T;if(!T2||!T)return;
function $(s,r){return(r||d).querySelector(s)}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function host(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return String(u||"")}}
function wide(){try{return matchMedia("(min-width:900px)").matches}catch(e){return true}}
function S(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var IC={
 plus:S('<path d="M12 5v14M5 12h14"/>'),
 search:S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
 file:S('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
 plug:S('<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>'),
 heart:S('<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),
 gear:S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 x:S('<path d="M6 6l12 12M18 6L6 18"/>'),
 back:S('<path d="M15 5l-7 7 7 7"/>'),
 dl:S('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
 chev:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
};
function close(){if(!wide())b.classList.remove("so")}
function mk(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}

/* ---------- liquid specular highlight follows the pointer ---------- */
var raf=0;
d.addEventListener("pointermove",function(e){if(raf)return;var t=e.target&&e.target.closest&&e.target.closest(".gl");if(!t)return;raf=requestAnimationFrame(function(){raf=0;var r=t.getBoundingClientRect();if(!r.width)return;t.style.setProperty("--mx",Math.round((e.clientX-r.left)/r.width*100)+"%");t.style.setProperty("--my",Math.round((e.clientY-r.top)/r.height*100)+"%")})},{passive:true});

/* ---------- composer height -> CSS var (keeps the last message clear of the glass bar) ---------- */
var inb=$("#in");
function inh(){if(inb)b.style.setProperty("--inh",inb.offsetHeight+"px")}
if(inb){inh();if(window.ResizeObserver)new ResizeObserver(inh).observe(inb);addEventListener("resize",inh)}

/* ---------- sidebar ---------- */
(function(){
 var nav=$("#snav"),bot=$("#sbot");if(!nav||!bot)return;
 function item(h,label,fn,tag){var x=mk("button","",h+"<span>"+label+"</span>"+(tag?'<em class="tag">'+tag+'</em>':""));x.type="button";x.addEventListener("click",function(){close();fn()});nav.appendChild(x)}
 item(IC.plus,"New chat",function(){T2.fresh()});
 item(IC.file,"Files",function(){openPv()});
 item(IC.plug,"Plugins",function(){var V=window.XMM_V678;if(V&&V.openSettings)V.openSettings("plugins");else T2.command("/mcp")});
 item(IC.heart,"Donate",function(){if(window.XMM_DONATE)window.XMM_DONATE()});
 var sq=mk("button","sq gl",IC.search+"<span>Search</span>");sq.type="button";sq.addEventListener("click",function(){close();var V=window.XMM_V678;if(V&&V.openSearch)V.openSearch()});
 var fb=mk("button","ib gl rnd",IC.file);fb.type="button";fb.title="Files";fb.setAttribute("aria-label","Files");fb.addEventListener("click",function(){close();openPv()});
 var sb=mk("button","ib gl rnd",IC.gear);sb.type="button";sb.title="Settings";sb.setAttribute("aria-label","Settings");sb.addEventListener("click",function(){close();var V=window.XMM_V678;if(V&&V.openSettings)V.openSettings()});
 bot.appendChild(sq);bot.appendChild(fb);bot.appendChild(sb);
 var bk=$("#sbk");if(bk)bk.addEventListener("click",function(){b.classList.remove("so")});
 var sl=$("#sl");if(sl)sl.addEventListener("click",function(e){if(e.target.closest(".si")&&!e.target.closest(".sd"))close()});
 var nb=$("#nbtn");if(nb)nb.addEventListener("click",close);
})();

/* ---------- model pill (top) ---------- */
(function(){
 var pill=$("#mpill"),nm=$("#mname"),menu=$("#mmenu");if(!pill||!menu)return;
 var L={"gemini-helium":"Gemini Helium","gemini-hydrogen":"Gemini Hydrogen","xmmgpt pro 7.0":"Pro 7.0","xmmgpt pro lite 7.0":"Pro Lite 7.0","xmmgpt 7.0":"7.0","xmmgpt 7.0 lite":"7.0 Lite"};
 function short(n){return L[n]||String(n).replace(/^xmmgpt /,"").replace(/^./,function(c){return c.toUpperCase()})}
 var last="";function paint(){var m=T2.model;if(m&&m!==last){last=m;nm.textContent=short(m)}}
 function shut(){menu.hidden=true;pill.setAttribute("aria-expanded","false")}
 function open(){menu.textContent="";T2.models.forEach(function(x){var r=mk("button");r.type="button";r.setAttribute("role","menuitemradio");r.setAttribute("aria-checked",String(x[0]===T2.model));
  var n=mk("b");n.textContent=short(x[0]);var s=mk("small");s.textContent=String(x[1]).replace(/^[A-Za-z]+ · /,"");r.appendChild(n);r.appendChild(s);
  r.addEventListener("click",function(e){e.stopPropagation();T2.setModel(x[0]);paint();shut()});menu.appendChild(r)});menu.hidden=false;pill.setAttribute("aria-expanded","true")}
 pill.addEventListener("click",function(e){e.stopPropagation();menu.hidden?open():shut()});
 d.addEventListener("click",function(e){if(!menu.hidden&&!menu.contains(e.target))shut()});
 d.addEventListener("keydown",function(e){if(e.key==="Escape")shut()});
 paint();setInterval(paint,900);
})();

/* ---------- web search toggle ---------- */
var wsb=$("#wsb");
function paintWs(){if(!wsb)return;var on=!!T2.search;wsb.classList.toggle("on",on);wsb.setAttribute("aria-pressed",String(on));wsb.title=on?"Web search: on (tap to turn off)":"Web search: off";var s=$("span",wsb);if(s)s.textContent=on?"Search on":"Search"}
if(wsb){wsb.addEventListener("click",function(){T2.setSearch(!T2.search);paintWs();var t=T.ta;if(t)t.focus()});paintWs()}

/* ---------- steps panel: thinking, web search, site visits ---------- */
function arg(t,k){var a=t&&t.arguments,o=null;if(a&&typeof a==="object")o=a;else if(a){try{o=JSON.parse(a)}catch(e){var m=String(a).match(new RegExp('"'+k+'"\\s*:\\s*"([^"]*)'));if(m)return m[1]}}return o&&o[k]||""}
function stepsOf(tools){var out=[];(tools||[]).forEach(function(t){if(!t)return;var ty=String(t.type||"").toLowerCase();
 if(ty.indexOf("search")>=0){var q=arg(t,"query"),rs=(t.search_results&&t.search_results.results)||t.results||[];
  if(t.error){out.push({i:"search",x:"Web search unavailable",s:String(t.message||"Answered without it.")});return}
  out.push({i:"search",x:"Searching the web"+(q?": "+q:""),b:rs.slice(0,8).filter(function(r){return r&&/^https?:\/\//i.test(r.url||"")}).map(function(r){return{u:r.url,t:host(r.url)}})});if(rs.length)out.push({i:"page",x:"Found "+rs.length+" web pages"})}
 else if(ty.indexOf("visit")>=0||ty.indexOf("browse")>=0||ty.indexOf("website")>=0){var u=arg(t,"url");out.push({i:"site",x:"Reading "+(u?host(u):"a website"),s:u})}
 else if(ty.indexOf("python")>=0||ty.indexOf("code")>=0)out.push({i:"code",x:"Running code"});
 else if(ty)out.push({i:"tool",x:"Using "+ty})});return out}
window.XMM_TRC=function(tr){if(!tr)return null;var st=stepsOf(tr.t),r=String(tr.r||"").trim().slice(0,6000);if(!st.length&&!r)return null;return{r:r,s:st.slice(0,40)}};
function panel(open){var p=mk("div","k768tr"+(open?" open":""),'<button type="button" class="h"><span class="t">Thinking</span>'+IC.chev+'</button><div class="bd"></div>');
 $(".h",p).addEventListener("click",function(){p.classList.toggle("open")});return p}
function fill(p,tr,done){var bd=$(".bd",p),h=$(".t",p),st=tr.s||[];
 var html="";if(tr.r)html+='<div class="rs">'+esc(tr.r)+'</div>';
 html+=st.map(function(x){return'<div class="st"><i class="'+x.i+'"></i><span>'+esc(x.x)+(x.b&&x.b.length?'<span class="srcs">'+x.b.map(function(b){return'<a class="src" href="'+esc(b.u)+'" target="_blank" rel="noopener noreferrer">'+esc(b.t)+'</a>'}).join("")+'</span>':"")+(x.s?'<small>'+esc(x.s)+'</small>':"")+'</span></div>'}).join("");
 bd.innerHTML=html;p.classList.toggle("live",!done);
 if(done){var sr=st.some(function(x){return x.i==="search"}),sv=st.some(function(x){return x.i==="site"});
  h.textContent=tr.r||!st.length?"Thinking complete":(sr?"Searched the web":sv?"Read a website":"Used tools");
  if(tr.r&&(sr||sv))h.textContent="Thinking complete · "+(sr?"searched the web":"read a website")}
 else h.textContent=st.length&&!tr.r?(st[st.length-1].x.split(":")[0]):"Thinking"}
var live=null,intent=null;
window.XMM_TRBOX=function(row,tr){if(!row||!tr||!row.insertAdjacentElement)return;if(live){live.remove();live=null}
 d.querySelectorAll("#log .k768tr:not([data-f])").forEach(function(x){x.remove()});
 var old=row.previousElementSibling;if(old&&old.classList&&old.classList.contains("k768tr")&&old.dataset.f)old.remove();
 var p=panel(false);p.dataset.f="1";fill(p,tr,true);row.insertAdjacentElement("beforebegin",p)};
function spin(){var s=d.querySelectorAll("#log .spin");var l=s[s.length-1];return l&&l.style.display!=="none"?l:null}
function liveBox(){var sp=spin();if(!sp)return null;if(live&&live.isConnected)return live;live=panel(true);sp.insertAdjacentElement("afterend",live);return live}
window.XMM_PROG=function(kind,p){var box=liveBox();if(!box)return;intent=null;
 var cur=window.XMM_TR||{r:"",t:[]},st=stepsOf(cur.t.filter(Boolean));
 fill(box,{r:cur.r,s:st},false);
 var tw=d.querySelector("#log .spin .tw");if(tw&&st.length)tw.textContent=st[st.length-1].x;
 var bd=$(".bd",box);if(bd)bd.scrollTop=bd.scrollHeight};
setInterval(function(){if(live&&live.isConnected&&!spin()){live.classList.remove("open");live.remove();live=null}},500);
/* show the steps right away (before the server sends its trace): searching / reading the sites in the message */
function noteIntent(){var t=T.ta;if(!t)return;var v=String(t.value||"").trim();if(!v)return;
 var urls=v.match(/https?:\/\/[^\s<>"')]+/gi)||[];var steps=[];
 if(T2.search&&!T.pending)steps.push({i:"search",x:"Searching the web: "+v.replace(/https?:\/\/\S+/g,"").trim().slice(0,90)});
 urls.slice(0,3).forEach(function(u){steps.push({i:"site",x:"Reading "+host(u),s:u})});
 intent=steps.length?{s:steps,t:Date.now()}:null}
var tx=T.ta;if(tx)tx.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing)noteIntent()},true);
var go=$("#go");if(go)go.addEventListener("pointerdown",noteIntent,true);
var lg=$("#log");
if(lg)new MutationObserver(function(){if(!intent||Date.now()-intent.t>6000)return;var box=liveBox();if(!box)return;if(!box.dataset.seeded){box.dataset.seeded="1";fill(box,{r:"",s:intent.s},false);var tw=d.querySelector("#log .spin .tw");if(tw)tw.textContent=intent.s[0].x}}).observe(lg,{childList:true});

/* ---------- Preview: every file the AI made ---------- */
var pv=$("#pvw"),pvn=$("#pvn"),pvBlobs=[];
var EXTM={html:"html",css:"css",javascript:"js",js:"js",jsx:"jsx",typescript:"ts",ts:"ts",tsx:"tsx",python:"py",py:"py",json:"json",bash:"sh",sh:"sh",lua:"lua",luau:"lua",java:"java",c:"c",cpp:"cpp","c++":"cpp",csharp:"cs",go:"go",rust:"rs",php:"php",ruby:"rb",sql:"sql",markdown:"md",md:"md",xml:"xml",svg:"svg",yaml:"yml",yml:"yml",kotlin:"kt",swift:"swift",text:"txt",txt:"txt",csv:"csv"};
var MIME={html:"text/html",htm:"text/html",svg:"image/svg+xml",md:"text/markdown",json:"application/json",csv:"text/csv",css:"text/css",js:"text/javascript",txt:"text/plain"};
var PREV={html:"web",htm:"web",svg:"svg",md:"md",markdown:"md",txt:"txt",log:"txt",json:"json",csv:"txt"};
function ext(n){var m=String(n).toLowerCase().match(/\.([a-z0-9]+)$/);return m?m[1]:""}
function size(n){return n<1024?n+" B":(n/1024).toFixed(1)+" KB"}
function filesOf(chat){var map=new Map(),n=0,imgs=[];
 (chat.m||[]).forEach(function(m){
  if(m.role!=="assistant")return;
  var im=[];if(m.img)im.push(m.img);if(m.imgs)im=im.concat(m.imgs);
  im.forEach(function(u){if(typeof u==="string"&&/^(data:image|blob:|https?:)/.test(u)){var mt=(u.match(/^data:image\/([a-z0-9+.-]+)/i)||[])[1]||"png";imgs.push({name:"xmmai-image-"+(imgs.length+1)+"."+mt.replace("svg+xml","svg").replace("jpeg","jpg"),src:u,size:u.length*.75})}});
  if(typeof m.content!=="string")return;
  var re=/```([^\n`]*)\n([\s\S]*?)```/g,x;
  while((x=re.exec(m.content))){var info=x[1].trim(),code=x[2];if(!code.trim())continue;
   var fm=info.match(/(?:^|\s)((?:[\w.-]+\/)*[\w.-]+\.[A-Za-z0-9]{1,6})\s*$/),name=fm?fm[1]:"";
   if(!name){var l=(info.split(/\s+/)[0]||"").toLowerCase();name=(l==="html"||/^\s*<(!doctype|html)/i.test(code))?"index.html":"file"+(++n)+"."+(EXTM[l]||"txt")}
   name=name.replace(/^\/+/,"").replace(/\.\.\//g,"");map.delete(name);map.set(name,code)}});
 var out=[];map.forEach(function(text,name){out.push({name:name,text:text,size:new Blob([text]).size})});
 return out.concat(imgs.map(function(i){return{name:i.name,src:i.src,size:i.size,img:true}}))}
function countNow(){try{var c=T.cur;var n=c?filesOf(c).length:0;if(pvn){pvn.textContent=n>99?"99+":String(n);pvn.hidden=!n}}catch(e){}}
var ct=0;function soon(){clearTimeout(ct);ct=setTimeout(countNow,500)}
if(lg)new MutationObserver(soon).observe(lg,{childList:true});setInterval(countNow,4000);countNow();
function dl(f){var a=d.createElement("a"),u;if(f.img){u=f.src}else{u=URL.createObjectURL(new Blob([f.text],{type:(MIME[ext(f.name)]||"text/plain")+";charset=utf-8"}));setTimeout(function(){URL.revokeObjectURL(u)},4000)}
 a.href=u;a.download=f.name.split("/").pop();d.body.appendChild(a);a.click();a.remove()}
function kindOf(f){return f.img?"img":(PREV[ext(f.name)]||"")}
function inlineWeb(f,all){var h=f.text,base=f.name.indexOf("/")>=0?f.name.replace(/[^/]*$/,""):"";
 function find(p){p=String(p).replace(/^\.?\//,"").split("?")[0];var r=null;all.forEach(function(x){if(x.name===p||x.name===base+p||x.name.split("/").pop()===p.split("/").pop())r=x});return r}
 h=h.replace(/<link\b[^>]*rel=["']?stylesheet["']?[^>]*>/gi,function(m){var u=(m.match(/href=["']([^"']+)["']/i)||[])[1];if(!u||/^(https?:)?\/\//i.test(u))return m;var x=find(u);return x&&x.text!=null?"<style>"+x.text+"</style>":m});
 h=h.replace(/<script\b([^>]*)src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,function(m,a,u,c){if(/^(https?:)?\/\//i.test(u))return m;var x=find(u);return x&&x.text!=null?"<script"+a+c+">"+x.text.replace(/<\/script/gi,"<\\/script")+"<\/script>":m});
 return h}
function head(title,left,right){return'<div class="ph">'+(left||"")+'<h2>'+esc(title)+'</h2>'+(right||"")+'</div>'}
function list(){
 var chats=(T2.chats||[]).slice().sort(function(a,b){return b.t-a.t});var cur=T.cur,rows=[];
 if(cur&&chats.indexOf(cur)<0)chats.unshift(cur);
 var sorted=chats.slice().sort(function(a,b){return(b===cur)-(a===cur)});
 sorted.forEach(function(c){var f=filesOf(c);if(f.length)rows.push({c:c,f:f})});
 pv.innerHTML=head("Files",'',(cur&&rows.length&&filesOf(cur).some(function(x){return !x.img})?'<button type="button" data-zip>'+IC.dl+'Zip</button>':'')+'<button type="button" data-x aria-label="Close">'+IC.x+'</button>')+'<div class="pb"></div>';
 var pb=$(".pb",pv);
 if(!rows.length){pb.innerHTML='<div class="empty"><b>No files yet</b><span>Ask xmmgpt to build a website, write a script or make an image. Everything it makes shows up here.</span></div>';return}
 rows.forEach(function(r){var g=mk("div","grp");g.textContent=(r.c===cur?"This chat · ":"")+(r.c.name||"Chat");pb.appendChild(g);
  r.f.forEach(function(f){var k=kindOf(f),e=ext(f.name)||"file";
   var it=mk("button","fi",'<span class="ic'+(k?"":" no")+'">'+esc(e.slice(0,4))+'</span><span class="nm"><b>'+esc(f.name)+'</b><small>'+size(f.size)+(k?" · preview":"")+'</small></span><span class="go">'+(k?"Preview":"↓ Download")+'</span>');
   it.type="button";it.addEventListener("click",function(){if(k)view(f,r.f);else dl(f)});pb.appendChild(it)})})}
function view(f,all){
 var k=kindOf(f);
 pv.innerHTML=head(f.name,'<button type="button" data-back aria-label="Back">'+IC.back+'</button>','<button type="button" class="pri" data-dl>'+IC.dl+'Download</button><button type="button" data-x aria-label="Close">'+IC.x+'</button>')+'<div class="vw"></div>';
 var vw=$(".vw",pv);
 if(k==="web"){var fr=d.createElement("iframe");fr.setAttribute("sandbox","allow-scripts allow-forms allow-modals allow-popups allow-pointer-lock");fr.setAttribute("referrerpolicy","no-referrer");fr.title=f.name;fr.srcdoc=inlineWeb(f,all);vw.appendChild(fr)}
 else if(k==="svg"){var im=d.createElement("img");im.className="im";im.alt=f.name;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(f.text);vw.appendChild(im)}
 else if(k==="img"){var i2=d.createElement("img");i2.className="im";i2.alt=f.name;i2.src=f.src;vw.appendChild(i2)}
 else if(k==="md"){var m=mk("div","md body");try{m.innerHTML=T.md(f.text)}catch(e){m.textContent=f.text}vw.appendChild(m)}
 else{var p=mk("pre","tx");var t=f.text;if(k==="json"){try{t=JSON.stringify(JSON.parse(t),null,2)}catch(e){}}p.textContent=t;vw.appendChild(p)}
 pv._cur=f}
function openPv(){if(!pv)return;list();pv.hidden=false;pv._all=null}
function closePv(){if(pv){pv.hidden=true;pv.innerHTML=""}}
if(pv)pv.addEventListener("click",function(e){var t=e.target.closest("button");if(!t)return;
 if(t.hasAttribute("data-x"))closePv();
 else if(t.hasAttribute("data-back"))list();
 else if(t.hasAttribute("data-dl")&&pv._cur)dl(pv._cur);
 else if(t.hasAttribute("data-zip")){T2.command("/zip")}});
var pb2=$("#pvbtn");if(pb2)pb2.addEventListener("click",function(){pv.hidden?openPv():closePv()});
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&pv&&!pv.hidden)closePv()});
})();
