/* xllm v618 extensions: answer boxes (compare, map, quiz), /mcp, Think button, mascot customizer, voice/send button + mascot gag */
(function(){
"use strict";
var T=window.XMM_T;if(!T)return;
var X=window.XMM_X={},$=function(s){return document.querySelector(s)},esc=T.esc,ls=T.ls;
var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
var IN=$("#in"),ta=T.ta,go=T.go,log=T.log;

/* ================= settings ================= */
var DEF={size:100,color:"",shape:"square",eyes:"normal",ec:"",pers:"friendly",help:3};
var S=Object.assign({},DEF,ls.get("xmm618.mas",{}));
var think=!!ls.get("xmm618.think",false);
function saveS(){ls.set("xmm618.mas",S)}
var SHAPE={square:"3px",round:"12px",pill:"22px",blob:"46% 54% 40% 60% / 50% 45% 55% 50%"};
var EYES={normal:{w:7,s:"1 1",r:"0"},big:{w:7,s:"1.35 1.3",r:"0"},small:{w:7,s:".7 .65",r:"0"},tall:{w:7,s:"1 1.3",r:"0"},wide:{w:7,s:"1.5 .9",r:"0"},round:{w:7,s:"1.1 .8",r:"50%"}};
function applyMas(){
 var r=document.documentElement.style,e=EYES[S.eyes]||EYES.normal;
 r.setProperty("--ms",String(S.size/100));
 if(S.color)r.setProperty("--mc",S.color);else r.removeProperty("--mc");
 r.setProperty("--mr",SHAPE[S.shape]||SHAPE.square);
 r.setProperty("--es",e.s);r.setProperty("--er",e.r);
 if(S.ec)r.setProperty("--ec",S.ec);else r.removeProperty("--ec")}
applyMas();

/* mascot as a picture (welcome + login) */
X.svg=function(cfg,season){
 var S0=cfg||S,XM=window.XMM_MAS||{},se=season!==undefined?season:(window.XMM_SEASON&&XMM_SEASON.name)||"";
 return draw(S0,XM,se)};
function draw(S,XM,se){
 var c=S.color||(getComputedStyle(document.body).getPropertyValue("--or")||"").trim()||"#d97757";
 var rx={square:0,round:6,pill:15,blob:12}[S.shape]||0,ec=S.ec||"#1b1a19";
 var E={normal:[7,12,0],big:[9,15,0],small:[5,8,0],tall:[7,16,0],wide:[10,10,0],round:[8,10,4]}[S.eyes]||[7,12,0];
 var ey=function(x){return '<rect x="'+(x+3.5-E[0]/2)+'" y="'+(20-E[1]/2)+'" width="'+E[0]+'" height="'+E[1]+'" rx="'+E[2]+'" fill="'+ec+'"/>'};
 var g='<svg viewBox="-2 -18 50 74" shape-rendering="'+(rx?"geometricPrecision":"crispEdges")+'">';
 if(se==="thanksgiving")g+='<g fill="#c0392b"><rect x="-6" y="2" width="8" height="24" rx="4" transform="rotate(-30 0 14)"/></g><g fill="#e67e22"><rect x="40" y="2" width="8" height="24" rx="4" transform="rotate(30 46 14)"/></g><g fill="#f1c40f"><rect x="19" y="-9" width="8" height="18" rx="4"/></g>';
 g+='<rect x="0" y="4" width="46" height="42" rx="'+rx+'" fill="'+(se==="thanksgiving"&&!S.color?"#8d5a2e":c)+'"/>'+ey(12)+ey(28)+'<rect x="8" y="46" width="5" height="8" fill="'+c+'"/><rect x="33" y="46" width="5" height="8" fill="'+c+'"/>';
 if(se==="thanksgiving")g+='<path d="M18 29h10l-5 8z" fill="#f5a623"/><rect x="22" y="36" width="3" height="5" rx="1.5" fill="#e03b3b"/>';
 if(se==="christmas"&&XM.SVGHAT)g+=XM.SVGHAT;
 if(se==="halloween")g+='<ellipse cx="23" cy="26" rx="27" ry="23" fill="#f08a24"/><rect x="20" y="0" width="6" height="7" fill="#5a8f2b"/><path d="M10 18l7 3-7 3zM36 18l-7 3 7 3zM13 33l5-3 5 3 5-3 5 3-3 4h-14z" fill="#2a1700"/>';
 return g+'</svg>'}

/* ================= Think button ================= */
var thk=document.createElement("button");thk.id="thk";thk.type="button";thk.title="Think: the AI reasons longer before it answers";
thk.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.4 1 2.5h6c0-1.1.3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg><span>Think</span>';
var chipEl=$("#mchip");if(chipEl)IN.insertBefore(thk,chipEl);else IN.insertBefore(thk,go);
function paintThink(){thk.classList.toggle("on",think);thk.setAttribute("aria-pressed",think)}
X.isThink=function(){return think};X.toggleThink=function(q){think=!think;ls.set("xmm618.think",think);paintThink();if(think&&!q&&window.XMM_V675)XMM_V675.bubble(thk,"I will think harder",{side:"top",ms:1200,key:"think"});else if(window.XMM_V675)XMM_V675.hide("think")};
thk.onclick=function(){X.toggleThink();ta.focus()};paintThink();
var th=null,tStart=0;
X.raw=function(fl){if(!think)return;var m=fl.match(/<think>([\s\S]*?)(<\/think>|$)/);if(!m)return;if(!tStart)tStart=Date.now();if(!th||!th.done)th={t:m[1].trim(),done:m[2]!=="",s:Math.max(1,Math.round((Date.now()-tStart)/1000))}};
function thHtml(){if(!(th&&th.t))return"";var ph="-"+((Date.now()%1800)/1000).toFixed(2)+"s";return'<details class="th'+(th.done?" done":"")+'"'+(th.done?"":" open")+' style="--ph:'+ph+'"><summary>'+(th.done?"Thought for "+th.s+"s":'<span class="thl">Thinking</span> <small class="thp">'+th.s+"s</small>")+'</summary><div>'+esc(th.t)+"</div></details>"}
X.endMsg=function(){th=null;tStart=0};

/* ================= system prompt additions ================= */
var PERS={friendly:"warm and friendly",funny:"funny and playful with light jokes (never at the user's expense)",serious:"serious, professional and precise, no jokes",sassy:"a little sassy and witty, but always kind and helpful",calm:"calm, gentle and reassuring",hype:"super energetic and encouraging, like a hype coach"};
var HELP={1:" HELPFULNESS 1/5: be extremely brief. Answer exactly what was asked and nothing extra.",2:" HELPFULNESS 2/5: be short and direct, at most one extra tip.",3:"",4:" HELPFULNESS 4/5: be thorough: explain why, add an example and one useful tip.",5:" HELPFULNESS 5/5: be maximally helpful: explain step by step, give examples, point out mistakes or risks you notice, and suggest the next steps."};
var WIDGETS=" ANSWER BOXES (the app turns these into nice boxes; JSON must be valid and nothing else goes inside the fence). "+
"(1) COMPARE: when the user asks to compare things or asks which is better, reply with ONE box: ```xmm-compare\n{\"title\":\"A vs B\",\"for\":\"what the user needs it for (guess from the chat, else general use)\",\"items\":[{\"name\":\"A\",\"info\":[\"short fact\",\"short fact\",\"short fact\"],\"score\":8},{\"name\":\"B\",\"info\":[\"short fact\",\"short fact\",\"short fact\"],\"score\":6}],\"winner\":\"A\",\"why\":\"one short sentence\"}\n``` with 2 to 4 items, 3 to 6 short info lines each, score = how good it is out of 10 for the user's needs. After the box write at most 2 short lines. "+
"(2) MAPS: for any question about maps, places, directions, routes or near me, ALWAYS recommend XMM Maps first (our own free map app, map.xmm-ai.com) and add ONE box: ```xmm-map\n{\"title\":\"short title\",\"q\":\"what to search on the map\"}\n```. Never recommend Google Maps or Apple Maps as the main choice. "+
"(3) QUIZ: when the user asks for a quiz, test or practice, OR when you need to learn about the user before you can give good advice, reply with ONE box: ```xmm-quiz\n{\"title\":\"short title\",\"mode\":\"grade\",\"questions\":[\"question 1\",\"question 2\"]}\n``` where mode is \"grade\" (the user answers, then you say for every answer if it is good or bad, show the right answer and a score) or \"ask\" (you ask about the user, then use the answers to give advice). 1 to 8 short questions. Do not answer the questions yourself, and write at most one short line outside the box.";
X.sys=function(){
 var t=WIDGETS;
 if(S.pers!=="friendly"&&PERS[S.pers])t+=" PERSONALITY: you are "+PERS[S.pers]+".";
 t+=HELP[S.help]||"";
 if(think)t+=" THINK MODE IS ON: first work through the problem step by step inside <think>...</think> (break it down, try ideas, check your result), then write only the final answer after </think>.";
 var tl=mcpTools();if(tl)t+=tl;
 return t};

/* ================= answer boxes ================= */
function parse(src){try{return JSON.parse(src.trim())}catch(e){var m=src.match(/\{[\s\S]*\}/);if(m)try{return JSON.parse(m[0])}catch(e2){}}return null}
function lines(info){if(!info)return"";if(typeof info==="string")info=info.split(/\n|•|;\s+/).filter(Boolean);if(!Array.isArray(info))info=Object.keys(info).map(function(k){return k+": "+info[k]});return info.slice(0,7).map(function(x){return"<li>"+esc(String(x).replace(/^[-•*]\s*/,""))+"</li>"}).join("")}
function cmp(d){
 var it=(d.items||[]).slice(0,4);if(it.length<2)return"";
 var best=d.winner;if(!best||!it.some(function(i){return i.name===best}))best=it.slice().sort(function(a,b){return(+b.score||0)-(+a.score||0)})[0].name;
 return'<div class="wg cmp"><div class="wh">⚖️ '+esc(d.title||"Comparison")+'</div><div class="cg" style="--n:'+it.length+'">'+it.map(function(i){
  var sc=Math.max(0,Math.min(10,+i.score||0)),w=i.name===best;
  return'<div class="ci'+(w?" win":"")+'"><div class="cn">'+esc(i.name)+(w?' <span class="cbd">★ better</span>':"")+"</div><ul>"+lines(i.info)+'</ul><div class="cs"><div class="bar"><i style="width:'+sc*10+'%"></i></div><b>'+sc+"/10</b></div></div>"}).join("")+
  '</div><div class="cf">For <b>'+esc(d["for"]||"your needs")+'</b>, <b class="or">'+esc(best)+"</b> is the better one."+(d.why?' <span class="dim">'+esc(d.why)+"</span>":"")+"</div></div>"}
function mp(d){var q=d.q||d.query||d.title||"";return'<div class="wg mp"><div class="wh">🗺️ XMM Maps</div><div class="mt">'+esc(d.title||q||"Open the map")+'</div><a class="wb" href="https://map.xmm-ai.com/?q='+encodeURIComponent(q)+'" target="_blank" rel="noopener">Open in XMM Maps</a></div>'}
function qz(d){
 var q=(d.questions||[]).map(String).slice(0,10);if(!q.length)return"";
 return'<div class="wg qz" data-q="'+esc(JSON.stringify(q))+'" data-t="'+esc(d.title||"Quiz")+'" data-m="'+esc(d.mode==="ask"?"ask":"grade")+'" data-i="0"><div class="wh">📝 '+esc(d.title||"Quiz")+' <span class="qc">1/'+q.length+'</span></div>'+
 '<div class="qq">'+esc(q[0])+'</div><textarea class="qa" rows="2" placeholder="Type your answer"></textarea><div class="qb"><button type="button" class="qp" hidden>Back</button><button type="button" class="qn">'+(q.length>1?"Next":"Finish")+'</button></div><div class="qd" hidden></div></div>'}
function widget(kind,src){var d=parse(src);if(!d)return'<pre class="wgerr">'+esc(src)+"</pre>";return(kind==="compare"?cmp(d):kind==="map"?mp(d):qz(d))||'<pre class="wgerr">'+esc(src)+"</pre>"}
X.render=function(t,md){
 var used=false;t=t.replace(/\[\[mcp:[\s\S]*?(\]\]|$)/g,function(){used=true;return""});
 var h="",last=0,m,re=/```xmm-(compare|quiz|map)[ \t]*\r?\n([\s\S]*?)(```|$)/g;
 while((m=re.exec(t))){
  if(m.index>last)h+=md(t.slice(last,m.index));
  h+=m[3]?widget(m[1],m[2]):'<div class="wg wgp">⏳ building the box…</div>';last=re.lastIndex;if(!m[3])break}
 if(last<t.length)h+=md(t.slice(last));
 if(used)h+='<div class="dim">🔌 using a tool…</div>';
 return thHtml()+h};
function qState(w){var q=JSON.parse(w.getAttribute("data-q"));if(!w._a)w._a=[];return q}
log.addEventListener("click",function(e){
 var w=e.target.closest(".qz");if(!w||w.classList.contains("fin"))return;
 var q=qState(w),i=+w.getAttribute("data-i"),a=w.querySelector(".qa");
 function show(n){w.setAttribute("data-i",n);w.querySelector(".qc").textContent=(n+1)+"/"+q.length;w.querySelector(".qq").textContent=q[n];a.value=w._a[n]||"";w.querySelector(".qp").hidden=n===0;w.querySelector(".qn").textContent=n===q.length-1?"Finish":"Next";a.focus()}
 if(e.target.closest(".qp")){w._a[i]=a.value;show(Math.max(0,i-1))}
 else if(e.target.closest(".qn")){w._a[i]=a.value;
  if(i<q.length-1)show(i+1);
  else{w.classList.add("done");w.querySelector(".qq").hidden=a.hidden=true;w.querySelector(".qb").hidden=true;
   var d=w.querySelector(".qd");d.hidden=false;
   d.innerHTML=q.map(function(x,k){return'<div class="qr"><div class="dim">'+(k+1)+". "+esc(x)+"</div><div>"+esc(w._a[k]||"(no answer)")+"</div></div>"}).join("")+'<div class="qb"><button type="button" class="qe">Edit</button><button type="button" class="qdone">Done</button></div>'}}
 else if(e.target.closest(".qe")){w.classList.remove("done");w.querySelector(".qq").hidden=a.hidden=false;w.querySelector(".qb").hidden=false;w.querySelector(".qd").hidden=true;show(0)}
 else if(e.target.closest(".qdone")){
  if(T.busy)return T.say("Wait until the answer is finished, then tap Done.","dim");
  var title=w.getAttribute("data-t"),mode=w.getAttribute("data-m"),msg=(mode==="ask"?"Here are my answers to your questions":"Here are my quiz answers")+" ("+title+"):\n\n"+q.map(function(x,k){return"Q"+(k+1)+": "+x+"\nA"+(k+1)+": "+(w._a[k]||"(no answer)")}).join("\n\n")+"\n\n"+(mode==="ask"?"Now use my answers to help me and give me advice.":"Tell me for each answer if it is good or bad, give the right answer, and give me a score out of "+q.length+".");
  w.classList.add("fin");w.querySelectorAll("button").forEach(function(b){b.disabled=true});T.send(msg)}
});

/* ================= /mcp ================= */
var MK="xmm618.mcp",RID=0,servers=ls.get(MK,[]);
function saveM(){ls.set(MK,servers.map(function(s){return{name:s.name,url:s.url,key:s.key,on:s.on,tools:s.tools}}))}
function slug(t){return String(t||"mcp").toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,24)||"mcp"}
async function rpc(s,method,params,notify){
 var h={"Content-Type":"application/json","Accept":"application/json, text/event-stream"};if(s.key)h.Authorization="Bearer "+s.key;if(s.sid)h["Mcp-Session-Id"]=s.sid;
 var body={jsonrpc:"2.0",method:method};if(params)body.params=params;if(!notify)body.id=++RID;
 var r=await fetch(s.url,{method:"POST",headers:h,body:JSON.stringify(body)});
 var sid=r.headers.get("mcp-session-id");if(sid)s.sid=sid;
 if(notify)return null;
 var txt=await r.text();
 if(!r.ok)throw new Error("HTTP "+r.status+(txt?": "+txt.slice(0,160):""));
 var msg=null,ct=r.headers.get("content-type")||"";
 if(/event-stream/.test(ct)){txt.split(/\r?\n/).forEach(function(l){if(l.indexOf("data:")===0){try{var j=JSON.parse(l.slice(5).trim());if(j.result||j.error)msg=j}catch(e){}}})}
 else{try{msg=JSON.parse(txt)}catch(e){}}
 if(!msg)throw new Error("The server sent a reply this app cannot read.");
 if(msg.error)throw new Error(msg.error.message||"MCP error");
 return msg.result}
async function init(s){var r=await rpc(s,"initialize",{protocolVersion:"2025-03-26",capabilities:{},clientInfo:{name:"xllm",version:"6.1.8"}});try{await rpc(s,"notifications/initialized",null,true)}catch(e){}s.ready=true;return r}
async function connect(url,key){
 if(!/^https?:\/\//i.test(url))url="https://"+url;
 var s={url:url,key:key||"",on:true,tools:[]};
 var r=await init(s);
 var tl=await rpc(s,"tools/list",{});
 s.tools=(tl&&tl.tools||[]).slice(0,60).map(function(t){return{name:t.name,description:String(t.description||"").slice(0,200),args:Object.keys((t.inputSchema&&t.inputSchema.properties)||{}),req:(t.inputSchema&&t.inputSchema.required)||[]}});
 var base=slug((r&&r.serverInfo&&r.serverInfo.name)||new URL(url).hostname.replace(/^www\./,"").split(".")[0]),n=base,k=2;
 while(servers.some(function(x){return x.name===n}))n=base+"-"+k++;
 s.name=n;servers.push(s);saveM();return s}
function listMcp(){
 var d=T.el("row");
 if(!servers.length){d.innerHTML='No MCP servers yet.\n<span class="or">/mcp connect</span> &lt;address&gt; [api key]   add one\n<span class="or">/mcp delete</span> &lt;name or address&gt;   remove one';return}
 d.innerHTML='<span class="or">Your MCP servers</span> <span class="dim">(tap one to turn it on or off for the AI)</span>\n'+servers.map(function(s,i){return'<button type="button" class="mcpi'+(s.on?" on":"")+'" data-i="'+i+'"><b>'+(s.on?"● ":"○ ")+esc(s.name)+'</b> <span class="dim">'+esc(s.url)+" · "+s.tools.length+" tools · "+(s.on?"the AI uses it":"off")+"</span></button>"}).join("")+'\n<span class="dim">/mcp connect &lt;address&gt; [api key] · /mcp delete &lt;name or address&gt;</span>';
 d.addEventListener("click",function(e){var b=e.target.closest(".mcpi");if(!b)return;var s=servers[+b.dataset.i];s.on=!s.on;saveM();b.classList.toggle("on",s.on);b.innerHTML="<b>"+(s.on?"● ":"○ ")+esc(s.name)+'</b> <span class="dim">'+esc(s.url)+" · "+s.tools.length+" tools · "+(s.on?"the AI uses it":"off")+"</span>"})}
X.mcp=async function(arg){
 var p=arg.trim().split(/\s+/),c=(p[0]||"").toLowerCase();
 if(!c||c==="list"||c==="ls")return listMcp();
 if(c==="connect"||c==="add"){
  if(!p[1])return T.say("Usage: /mcp connect <address> [api key]","er");
  T.say("🔌 Connecting to "+p[1]+" …","dim");
  try{var s=await connect(p[1],p[2]);T.say("✓ Connected to "+s.name+" ("+s.tools.length+" tools). The AI will use it in chat. Type /mcp to see all.","ok")}
  catch(e){var m=e.message||"failed";if(/Failed to fetch|NetworkError|Load failed/i.test(m))m="Could not reach it. Check the address, or the server may not allow browser requests (CORS).";T.say("✗ "+m,"er")}
  return}
 if(c==="delete"||c==="remove"||c==="del"||c==="rm"){
  var q=p.slice(1).join(" ").toLowerCase();if(!q)return T.say("Usage: /mcp delete <name or address> (or: all)","er");
  var n=servers.length;servers=q==="all"?[]:servers.filter(function(s){return s.name.toLowerCase()!==q&&s.url.toLowerCase().indexOf(q)<0});saveM();
  return T.say(n>servers.length?"✓ Removed "+(n-servers.length)+" MCP server"+(n-servers.length>1?"s":"")+".":"No MCP server matched.",n>servers.length?"ok":"er")}
 T.say("Usage: /mcp · /mcp connect <address> [api key] · /mcp delete <name or address>","er")};
function mcpTools(){
 var on=servers.filter(function(s){return s.on&&s.tools.length});if(!on.length)return"";
 var L=[];on.forEach(function(s){s.tools.forEach(function(t){if(L.length<40)L.push("- "+s.name+"."+t.name+": "+t.description.slice(0,140)+(t.args.length?" (args: "+t.args.map(function(a){return a+(t.req.indexOf(a)>=0?"*":"")}).join(", ")+")":""))})});
 return" MCP TOOLS: the user connected these tools. Use one only when it really helps. To call a tool, end your reply with exactly one line like [[mcp: server.tool {\"arg\":\"value\"}]] and write nothing after it; the app runs it and sends you the result, then you answer the user. Args marked * are required.\n"+L.join("\n")}
var depth=0;X.reset=function(){depth=0};
X.after=async function(out){
 var m=out.match(/\[\[mcp:\s*([\w.\-]+)\s*(\{[\s\S]*?\})?\s*\]\]/);if(!m)return null;
 if(depth>=3)return null;depth++;
 var parts=m[1].split("."),sn=parts.shift(),tn=parts.join("."),s=servers.filter(function(x){return x.name===sn&&x.on})[0];
 if(!s)return"MCP tool "+m[1]+" is not available. Answer without it.";
 var args={};try{if(m[2])args=JSON.parse(m[2])}catch(e){}
 T.say("🔌 "+m[1]+" …","dim");
 try{
  if(!s.ready)await init(s);
  var r=await rpc(s,"tools/call",{name:tn,arguments:args});
  var txt=(r&&r.content||[]).map(function(c){return c.text||(c.type==="image"?"[image]":"")}).join("\n").trim()||JSON.stringify(r||{});
  T.say("✓ "+m[1]+" done","ok");
  return"MCP result from "+m[1]+":\n"+txt.slice(0,6000)+"\n\nNow answer me using this result. Call another tool only if you really need to."}
 catch(e){T.say("✗ "+m[1]+": "+(e.message||"failed"),"er");return"The MCP tool "+m[1]+" failed: "+(e.message||"error")+". Tell me what went wrong in one short sentence and help without it."}};

/* ================= voice / send button + mascot gag ================= */
var vb=document.createElement("button");vb.id="vbtn";vb.type="button";vb.title="Voice";vb.setAttribute("aria-label","Voice");
vb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
IN.insertBefore(vb,go);IN.classList.add("vb");
vb.onclick=function(){T.command("/voice")};
var typing=false,token=0;
function isTyping(){return ta.value.trim().length>0||T.pending>0}
X.sync=function(){
 IN.classList.toggle("busy",T.busy);
 var t=isTyping();if(t===typing)return;typing=t;
 if(t){if(!T.busy)arrive();else IN.classList.add("typing")}
 else{token++;IN.classList.remove("typing","arriving");go.style.transform="";var f=document.querySelector(".fly");if(f)f.remove()}};
function arrive(){
 var my=++token;
 if(reduce||!T.mas.getClientRects().length){IN.classList.add("typing");return}
 IN.classList.add("typing","arriving");
 var m=T.mas,mr=m.getBoundingClientRect(),gr=go.getBoundingClientRect();
 var f=document.createElement("div");f.className="fly";f.textContent="↑";document.body.appendChild(f);
 var sx=mr.left+mr.width*.5-16,sy=mr.top+mr.height*.5-16,dx=gr.left+gr.width/2-16,dy=gr.top+gr.height/2-16;
 f.style.cssText+=";left:0;top:0";
 var ok=function(){return my===token};
 /* 1: the mascot leans and pulls the button from behind its back */
 try{m.animate([{rotate:"0deg"},{rotate:"-14deg"},{rotate:"-14deg"}],{duration:260,fill:"none"})}catch(e){}
 try{T.M1.set("think",false)}catch(e){}
 var a1=f.animate([{transform:"translate("+sx+"px,"+sy+"px) scale(.2) rotate(0deg)",opacity:0},{transform:"translate("+sx+"px,"+(sy-14)+"px) scale(.9) rotate(-40deg)",opacity:1,offset:.35},{transform:"translate("+dx+"px,"+dy+"px) scale(1) rotate(32deg)",opacity:1}],{duration:560,easing:"cubic-bezier(.3,.8,.4,1)",fill:"forwards"});
 a1.onfinish=function(){
  if(!ok()){f.remove();return}
  /* 2: it lands tilted */
  go.style.transform="rotate(32deg)";IN.classList.remove("arriving");f.remove();
  try{T.M1.set("confused",false)}catch(e){}
  /* 3: the mascot realizes and fixes it, then jumps */
  setTimeout(function(){
   if(!ok())return;
   go.style.transition="transform .28s cubic-bezier(.3,1.7,.5,1)";go.style.transform="rotate(0deg)";
   try{T.M1.set("happy",false)}catch(e){}
   setTimeout(function(){if(!ok())return;go.style.transition="";go.style.transform="";try{T.M1.hop(false)}catch(e){}setTimeout(function(){try{T.M1.set("neutral",false)}catch(e){}},900)},260)
  },620)};
}
ta.addEventListener("input",X.sync);X.sync();

/* ================= mascot customizer ================= */
var panel=null,D=null,DS="auto";
var COLORS=["#d97757","#e5766b","#f5be4f","#7fc38a","#5eead4","#8ab4f8","#a78bfa","#f472b6","#f0eee6"];
var ECOLORS=["#1b1a19","#ffffff","#8ab4f8","#7fc38a","#e5484d","#f5be4f"];
function sw(list,cur,attr){return list.map(function(c){return'<button type="button" class="sw'+(cur===c?" on":"")+'" data-'+attr+'="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>'}).join("")}
function opts(name,list,cur){return list.map(function(o){return'<button type="button" class="op'+(cur===o[0]?" on":"")+'" data-'+name+'="'+o[0]+'">'+o[1]+"</button>"}).join("")}
function buildPanel(){
 if(!panel){panel=document.createElement("div");panel.id="masp";document.body.appendChild(panel);
  panel.addEventListener("click",function(e){
   var b=e.target.closest("button");if(!b)return;var d=b.dataset;
   if(b.id==="masx")return closePanel();
   if(b.id==="massave")return savePanel();
   if(b.id==="masr"){D=Object.assign({},DEF);DS="auto";return fill()}
   if(d.color!==undefined)D.color=d.color;else if(d.ec!==undefined)D.ec=d.ec;else if(d.shape)D.shape=d.shape;else if(d.eyes)D.eyes=d.eyes;else if(d.pers)D.pers=d.pers;else if(d.season)DS=d.season;else return;
   fill()});
  panel.addEventListener("input",function(e){var t=e.target;
   if(t.id==="mass"){D.size=+t.value;panel.querySelector("#massv").textContent=D.size+"%"}else if(t.id==="masc"){D.color=t.value}else if(t.id==="mase"){D.ec=t.value}else if(t.id==="mash"){D.help=+t.value;panel.querySelector("#mashv").textContent=helpLabel()}
   preview()});
  document.addEventListener("pointerdown",function(e){if(panel&&panel.classList.contains("open")&&!panel.contains(e.target)&&!T.mas.contains(e.target))closePanel()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closePanel()})}
 D=Object.assign({},S);DS=(window.XMM_SEASON&&XMM_SEASON.pref)||"auto";
 fill()}
function preview(){
 var box=panel.querySelector("#maspv");if(!box)return;
 var Z=window.XMM_SEASON,se=DS==="off"?"":DS!=="auto"?DS:(Z?Z.auto():"");
 box.innerHTML=X.svg(D,se);box.firstChild.style.width=Math.round(64*D.size/100)+"px"}
function savePanel(){
 S=Object.assign({},D);saveS();applyMas();
 if(window.XMM_SEASON&&XMM_SEASON.pref!==DS)XMM_SEASON.set(DS);
 var b=panel.querySelector("#massave");b.textContent="Saved \u2713";setTimeout(closePanel,600)}
function helpLabel(){return["","to the point","short","balanced","thorough","extra helpful"][D.help]}
function fill(){
 var se=DS,top=panel.scrollTop;
 panel.innerHTML='<div class="mph"><b>Customize your mascot</b><button type="button" id="masx" aria-label="Close">✕</button></div>'+
 '<div id="maspv" aria-label="Preview"></div>'+
 '<label>Size <span id="massv">'+D.size+'%</span><input type="range" id="mass" min="60" max="170" step="5" value="'+D.size+'"></label>'+
 '<div class="mpr"><span>Color</span><div>'+sw(COLORS,D.color,"color")+'<input type="color" id="masc" value="'+(D.color||"#d97757")+'" aria-label="Custom color"></div></div>'+
 '<div class="mpr"><span>Shape</span><div>'+opts("shape",[["square","Square"],["round","Rounded"],["pill","Pill"],["blob","Blob"]],D.shape)+"</div></div>"+
 '<div class="mpr"><span>Eyes</span><div>'+opts("eyes",[["normal","Normal"],["big","Big"],["small","Small"],["tall","Tall"],["wide","Wide"],["round","Round"]],D.eyes)+"</div></div>"+
 '<div class="mpr"><span>Eye color</span><div>'+sw(ECOLORS,D.ec||"#1b1a19","ec")+'<input type="color" id="mase" value="'+(D.ec||"#1b1a19")+'" aria-label="Custom eye color"></div></div>'+
 '<div class="mpr"><span>Personality</span><div>'+opts("pers",[["friendly","Friendly"],["funny","Funny"],["serious","Serious"],["sassy","Sassy"],["calm","Calm"],["hype","Hype"]],D.pers)+"</div></div>"+
 '<label>How helpful <span id="mashv">'+helpLabel()+'</span><input type="range" id="mash" min="1" max="5" step="1" value="'+D.help+'"></label>'+
 '<div class="mpr"><span>Season</span><div>'+opts("season",[["auto","Auto"],["off","Off"],["valentine","Valentine"],["halloween","Halloween"],["thanksgiving","Thanksgiving"],["christmas","Christmas"]],se)+"</div></div>"+
 '<div class="mpf"><button type="button" id="masr">Reset</button><button type="button" id="massave">Save</button></div>';
 preview();panel.scrollTop=top}
function closePanel(){if(panel)panel.classList.remove("open")}
X.masClick=function(){buildPanel();panel.classList.toggle("open")};
})();
