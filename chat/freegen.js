/* XMM image generation: always SVG code (Gemini, then Groq) turned into a picture with the XMM AI watermark.
   window.XMM_GEN.image(prompt,{signal,status,width,height}) -> data URL of the picture, always drawn as SVG code by Gemini/Groq (no picture servers).
   Retries once if both fail. */
(function(){"use strict";
var w=window;
function abortErr(){var e=new Error("aborted");e.name="AbortError";return e}
function sleep(ms,sig){return new Promise(function(res,rej){if(sig&&sig.aborted)return rej(abortErr());var t=setTimeout(done,ms);function done(){if(sig)sig.removeEventListener("abort",ab);res()}function ab(){clearTimeout(t);rej(abortErr())}if(sig)sig.addEventListener("abort",ab,{once:true})})}
function xfetch(url,o,ms,sig){o=o||{};var c=new AbortController(),t=setTimeout(function(){c.abort()},ms||60000);
 function ab(){c.abort()}if(sig){if(sig.aborted)c.abort();else sig.addEventListener("abort",ab,{once:true})}
 return fetch(url,Object.assign({},o,{signal:c.signal})).finally(function(){clearTimeout(t);if(sig)sig.removeEventListener("abort",ab)})}
function toData(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=function(){rej(new Error("read"))};r.readAsDataURL(blob)})}
function say(o,t){try{o&&o.status&&o.status(t)}catch(e){}}
var MODELS=[{id:"svg",name:"SVG",desc:"Drawn as SVG code"}];
/* SAFETY: the AI never draws people or human-like figures. 1) the prompt is checked, 2) a "no humans" instruction is added, 3) the finished picture is scanned for faces where the browser supports it. */
var HUMAN=/\b(humans?|humanoids?|people|persons?|peoples?|m[ae]n|wom[ae]n|boys?|girls?|kids?|child|children|babys?|babies|infants?|toddlers?|teens?|teenagers?|guys?|gals?|ladies|gentlem[ae]n|couples?|famil(?:y|ies)|crowds?|portraits?|selfies?|headshots?|faces?|celebrit(?:y|ies)|actors?|actress(?:es)?|astronauts?|soldiers?|warriors?|knights?|wizards?|witch(?:es)?|elf|elves|cowboys?|police(?:man|woman)?|doctors?|nurses?|chefs?|students?|teachers?|dancers?|athletes?|boxers?|models?\s+(?:posing|walking|wearing)|lookalikes?|look-?alikes?|myself|yourself|someone|somebody|anime\s+(?:girl|boy|character)|cartoon\s+(?:girl|boy|person|character)|avatars?|nsfw|nude|naked)\b/i;
var NOHUMAN_NOTE="no people, no humans, no human faces, no human body, no human-like figures, no characters that look like humans";
function humanErr(){var e=new Error("I can't create pictures of people or anything that looks human. Try an animal, a landscape, a building, an object or abstract art instead.");e.name="SafetyBlock";e.code="busy";return e}
async function hasFace(im){try{if(w.FaceDetector){var fd=new w.FaceDetector({fastMode:true,maxDetectedFaces:1}),r=await fd.detect(im);return !!(r&&r.length)}}catch(e){}return false}
/* watermark: app icon + "XMM AI" in the bottom-right corner, drawn into the picture itself */
function loadImg(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){rej(new Error("img"))};i.src=src})}
function rr(x,X,Y,Wd,Hh,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+Wd,Y,X+Wd,Y+Hh,r);x.arcTo(X+Wd,Y+Hh,X,Y+Hh,r);x.arcTo(X,Y+Hh,X,Y,r);x.arcTo(X,Y,X+Wd,Y,r);x.closePath()}
async function mark(blob,sw,sh){var raw=await toData(blob),isSvg=/svg/.test(blob.type);
 try{var im=await loadImg(raw),W=isSvg?sw:im.naturalWidth,H=isSvg?sh:im.naturalHeight;if(W<64||H<64)return raw;if(await hasFace(im))throw humanErr();
  var ic=null;try{ic=await loadImg("/chat/icon-192.png?v=1113")}catch(e){}
  var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");x.drawImage(im,0,0,W,H);
  var k=Math.max(W,H)/1024*1.3,bh=Math.round(56*k),fs=Math.round(26*k),m=Math.round(20*k),is=Math.round(bh*.68),pad=Math.round(14*k);
  x.font="700 "+fs+"px system-ui,-apple-system,Segoe UI,sans-serif";var tw=x.measureText("XMM AI").width,bw=Math.round(pad*2+is+10*k+tw),bx=W-bw,by=H-bh,r=Math.round(18*k);
  var gr=x.createLinearGradient(bx,by,W,H);gr.addColorStop(0,"#0a3d4a");gr.addColorStop(.55,"#0b8794");gr.addColorStop(1,"#22d3ee");x.fillStyle=gr;x.beginPath();x.moveTo(bx+r,by);x.lineTo(W,by);x.lineTo(W,H);x.lineTo(bx,H);x.lineTo(bx,by+r);x.arcTo(bx,by,bx+r,by,r);x.closePath();x.fill();
  if(ic){x.save();rr(x,bx+pad,by+(bh-is)/2,is,is,is*.24);x.clip();x.drawImage(ic,bx+pad,by+(bh-is)/2,is,is);x.restore()}
  x.fillStyle="#fff";x.textBaseline="middle";x.fillText("XMM AI",bx+pad+is+10*k,by+bh/2+1);
  return c.toDataURL("image/jpeg",.92)}catch(e){if(e&&e.name==="SafetyBlock")throw e;return isSvg?(function(){throw new Error("raster")})():raw}}
/* fallback: when the picture servers are busy, a Gemini model draws it as SVG (then it is turned into a picture + watermark) */
var SVG_MODELS=["gemini-4-carbon","gemini-3.8-flash"];
var SVG_LIM={g:16000,q:6000};/* max output tokens: Gemini 16k, Groq 6k (reasoning + SVG code together) */
function svgSys(W,H,isG){return "You are an expert SVG illustrator. Reply with ONE complete SVG file and nothing else: no markdown, no explanation, no thinking text. Use viewBox=\"0 0 "+W+" "+H+"\" with width=\""+W+"\" height=\""+H+"\". HARD SIZE LIMIT: the whole file must stay under "+(isG?"26000":"9000")+" characters. Write compactly: reuse shapes with <defs> and <use>, round path numbers to at most 1 decimal. STRICT LOOK, all required: a full-bleed rich background that covers the whole canvas (never empty or transparent); one large clear subject that matches the request; a midground and a foreground so it has depth; a harmonious palette of 3 to 6 colors; a few linearGradient or radialGradient fills and one soft shadow; light coming from the upper left; about 8 percent margin so nothing important is cut off; clean closed shapes, not a scribble, not a wireframe, not a diagram of the words in the prompt; text only if the user asked for text, and then only a few words; no people, human figures, faces, hands, or anything that resembles a human; no external images or fonts, no <script>. The picture must look finished and impressive, like a polished illustration, not a placeholder. Always end the file with </svg>."}
/* if the model ran out of tokens in the middle of the file, cut at the last full tag and close every open tag so the picture still renders */
function closeSvg(t){t=String(t||"").replace(/<think>[\s\S]*?(<\/think>|$)/g,"");var s=t.search(/<svg[\s>]/i);if(s<0)return t;t=t.slice(s);if(/<\/svg>/i.test(t))return t;
 var k=t.lastIndexOf(">");if(k<0)return t;t=t.slice(0,k+1);var st=[],re=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g,m;
 while((m=re.exec(t))){if(!m[2]||m[3])continue;if(m[1]){var q=st.lastIndexOf(m[2]);if(q>=0)st.length=q}else st.push(m[2])}
 return t+st.reverse().map(function(n){return"</"+n+">"}).join("")}
function cleanSvg(t,W,H){var m=String(t||"").replace(/<think>[\s\S]*?(<\/think>|$)/g,"").match(/<svg[\s\S]*<\/svg>/i);if(!m)return null;var v=m[0];
 v=v.replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi,"").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi,"").replace(/(xlink:)?href\s*=\s*("|')\s*(https?:|data:text|javascript:)[^"']*\2/gi,"");
 var head=v.match(/<svg[^>]*>/i)[0],nh=head;if(!/xmlns=/.test(nh))nh=nh.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');
 nh=nh.replace(/\s(width|height)\s*=\s*("[^"]*"|'[^']*')/gi,"");if(!/viewBox=/i.test(nh))nh=nh.replace("<svg",'<svg viewBox="0 0 '+W+' '+H+'"');
 nh=nh.replace("<svg",'<svg width="'+W+'" height="'+H+'"');return v.replace(head,nh)}
async function svgArt(prompt,W,H,o){o=o||{};var cfg=w.XMM_CONFIG||{},url=cfg.LLM_API||cfg.GROQ_PROXY;if(!url)throw new Error("no api");
 var lastErr=null,list=SVG_MODELS.concat([cfg.TEXT_MODEL||"openai/gpt-oss-120b"]);
 for(var i=0;i<list.length;i++){var model=list[i],isG=/^gemini/.test(model);
  try{say(o,"Writing the SVG code\u2026");
   var body={model:model,messages:[{role:"system",content:svgSys(W,H,isG)},{role:"user",content:"Draw a polished finished illustration, not a sketch. Subject: "+prompt}],max_tokens:isG?SVG_LIM.g:SVG_LIM.q,temperature:.55};
   if(isG){body.xmm_pick=model;body.xmm_prov="gemini";body.xmm_name=model}
   if(isG||/gpt-oss/.test(model))body.reasoning_effort="low";
   var r=await xfetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)},120000,o.signal);
   if(!r.ok)throw new Error("HTTP "+r.status);var j=await r.json(),ch=j&&j.choices&&j.choices[0],txt=ch&&ch.message&&ch.message.content;
   var v=cleanSvg(closeSvg(txt),W,H);if(!v||v.length<400)throw new Error("no svg");
   try{w.XMM_GEN.lastSvg=v}catch(e){}
   return v}
  catch(e){if(o.signal&&o.signal.aborted)throw e;if(e&&e.name==="SafetyBlock")throw e;lastErr=e}}
 throw lastErr||new Error("svg failed")}
function clipThink(t){return String(t||"").replace(/<think>[\s\S]*?(<\/think>|$)/g,"").trim()}
function weakSvg(svg){if(!svg||svg.length<450)return"too empty";if(!/<\/svg>/i.test(svg))return"not closed";
 var shapes=(svg.match(/<(path|rect|circle|ellipse|polygon|polyline)\b/gi)||[]).length,texts=(svg.match(/<text\b/gi)||[]).length;
 if(shapes<4)return"too few shapes, looks unfinished";if(texts>5&&shapes<8)return"mostly text, not a picture";if(!/<(rect|path)\b/i.test(svg))return"missing a full background";return""}
async function critique(prompt,svg,o){var cfg=w.XMM_CONFIG||{},url=cfg.GROQ_PROXY||cfg.LLM_API;if(!url)return{pass:true,note:""};
 var sys="You are a strict art director. You are looking at SVG source that will be shown as a picture. Reply with exactly PASS or FAIL, then a space, then at most 18 words. FAIL if it is empty, broken, the wrong subject, mostly words, a tiny scribble, missing a full background, cut off, cluttered, flat and empty, or would look bad. PASS only if it would look like a finished illustration of the request. No other text.";
 var user="Request: "+String(prompt).slice(0,500)+"\nSVG:\n"+String(svg).slice(0,4500);
 try{say(o,"Checking the picture\u2026");
  var body={model:"llama-3.1-8b-instant",messages:[{role:"system",content:sys},{role:"user",content:user}],max_tokens:80,temperature:0};
  var r=await xfetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)},25000,o.signal);
  if(!r.ok)return{pass:true,note:""};var j=await r.json(),ch=j&&j.choices&&j.choices[0],txt=clipThink(ch&&ch.message&&ch.message.content||"");
  if(!txt)return{pass:true,note:""};
  return{pass:/^\s*PASS\b/i.test(txt),note:txt.replace(/^\s*(PASS|FAIL)\b[:\s-]*/i,"").slice(0,160)}}
 catch(e){if(o.signal&&o.signal.aborted)throw e;return{pass:true,note:""}}}
async function image(prompt,o){o=o||{};var full=String(prompt||"").trim().slice(0,900);if(!full){var e0=new Error("Write what to draw first.");e0.code="busy";throw e0}
 if(HUMAN.test(full))throw humanErr();
 var sv=full.replace(/\b(an?\s+)?(svg|vector)\s*(image|picture|art|graphic|file)?\b/ig," ").replace(/\s+/g," ").trim()||full;sv=sv+", "+NOHUMAN_NOTE;
 var W=o.width||1024,H=o.height||1024,errs=[],note="",lastSvg="";
 for(var t=0;t<2;t++){
  try{var askP=sv+(note?". The last picture was rejected: "+note+". Draw a clearly better one with a different composition.":"");
   var svg=await svgArt(askP,W,H,o);lastSvg=svg;var bad=weakSvg(svg),verdict=bad?{pass:false,note:bad}:await critique(full,svg,o);
   if(verdict.pass||t===1)return await mark(new Blob([svg],{type:"image/svg+xml"}),W,H);
   note=verdict.note||bad||"does not look finished";say(o,"Not good enough, drawing it again\u2026")}
  catch(e){if(o.signal&&o.signal.aborted)throw e;if(e&&e.name==="SafetyBlock")throw e;errs.push(e&&e.message||String(e));if(t===0)await sleep(800,o.signal)}}
 if(lastSvg){try{return await mark(new Blob([lastSvg],{type:"image/svg+xml"}),W,H)}catch(e){}}
 var err=new Error("Couldn't draw that right now. Please try again in a minute.");err.code="busy";err.details=errs;throw err}

/* generating animation (used by the chat while a picture is being made) */
(function(){var st=document.createElement("style");st.textContent=".gload{position:relative;width:min(420px,100%);aspect-ratio:1/1;border-radius:18px;overflow:hidden;background:#1a1a1a;border:1px solid #ffffff14;margin:4px 0 8px}.gload.video{aspect-ratio:16/9}"+
".gload i{position:absolute;width:62%;height:62%;border-radius:50%;filter:blur(40px);opacity:.8;animation:glA 5s ease-in-out infinite alternate}"+
".gload i:nth-child(1){background:#0b5cff;left:-12%;top:-12%}.gload i:nth-child(2){background:#8a5cff;right:-14%;bottom:-10%;animation-name:glB;animation-duration:6.5s}.gload i:nth-child(3){background:#19c6d8;left:30%;top:34%;opacity:.5;animation-duration:4s}"+
".gload::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff26 50%,transparent 70%);transform:translateX(-100%);animation:glS 1.9s linear infinite}"+
".gload b{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:2;color:#fff;animation:glP 1.6s ease-in-out infinite}.gload b svg{width:100%;height:100%;fill:currentColor;filter:drop-shadow(0 2px 14px #000a)}"+
"@keyframes glA{to{transform:translate(48%,42%) scale(1.25)}}@keyframes glB{to{transform:translate(-44%,-46%) scale(1.18)}}@keyframes glS{to{transform:translateX(100%)}}@keyframes glP{0%,100%{transform:scale(.85) rotate(0);opacity:.7}50%{transform:scale(1.1) rotate(18deg);opacity:1}}"+
".gload~.md{font:14px system-ui,sans-serif;color:#9a9a9a}"+
"@media (prefers-reduced-motion:reduce){.gload i,.gload::after,.gload b{animation:none}}";(document.head||document.documentElement).appendChild(st)})();
w.XMM_GEN={image:image,models:MODELS};
})();
