/* XMM AI video maker. The AI writes a ```video block (SVG scenes + narration); this file builds the
   real video in the browser: SVG layers are animated on a canvas, narration comes from /tts, music and
   sound effects are synthesised with WebAudio, and MediaRecorder saves it (MP4, or WebM). Max 60 s. */
(function(){
"use strict";
var MAX=60,FPS=60,SS=1.5,TRANS=.35,CARDS=new Map(),busy=false,queue=[];
function el(tag,css,text){var e=document.createElement(tag);if(css)e.style.cssText=css;if(text!=null)e.textContent=text;return e}
function parse(b){try{var j=JSON.parse(String(b).replace(/^\s*```.*$/gm,"").trim());return j&&Array.isArray(j.scenes)&&j.scenes.length?j:null}catch(e){return null}}
function num(v,d,lo,hi){v=+v;return isFinite(v)&&v>0?Math.min(hi,Math.max(lo,v)):d}

/* ---------- SVG -> animated layers ---------- */
function image(svg){return new Promise(function(res,rej){var i=new Image(),done=false;function ok(v){if(!done){done=true;res(v)}}function bad(){if(!done){done=true;rej(new Error("A scene has broken SVG"))}}i.onload=function(){ok(i)};i.onerror=bad;setTimeout(bad,10000);i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)})}
function parseSvg(s,W,H){s=String(s||"").trim();if(!/xmlns=/.test(s))s=s.replace(/<svg/,'<svg xmlns="http://www.w3.org/2000/svg"');
 var d=new DOMParser().parseFromString(s,"image/svg+xml"),r=d.documentElement;if(!r||r.nodeName!=="svg"||d.getElementsByTagName("parsererror").length)throw new Error("A scene has broken SVG");
 /* fit the scene's own viewBox into the canvas by EXPANDING it (never crop, never stretch):
    a 1280x720 scene on a 720x1280 canvas keeps its native scale in the middle band */
 var vb=String(r.getAttribute("viewBox")||"").trim().split(/[\s,]+/).map(Number);
 if(vb.length===4&&vb[2]>0&&vb[3]>0){var ca=W/H,va=vb[2]/vb[3];
  if(Math.abs(ca-va)/va>.15){if(va>ca){var nh=vb[2]/ca;r.setAttribute("viewBox",vb[0]+" "+(vb[1]+vb[3]/2-nh/2)+" "+vb[2]+" "+nh)}
   else{var nw=vb[3]*ca;r.setAttribute("viewBox",(vb[0]+vb[2]/2-nw/2)+" "+vb[1]+" "+nw+" "+vb[3])}}}
 else r.setAttribute("viewBox","0 0 "+W+" "+H);
 r.setAttribute("width",W);r.setAttribute("height",H);r.setAttribute("preserveAspectRatio","xMidYMid meet");
 if(!r.getAttribute("font-family"))r.setAttribute("font-family","system-ui,Arial,sans-serif");return r}
/* common SVG breakage repair, then AI regeneration, then a clean fallback scene: a broken scene must never kill the whole video */
function repairSvg(s){s=String(s||"");var m=s.match(/<svg[\s\S]*<\/svg>/i);if(m)s=m[0];else s=s.replace(/^\s*```[^\n]*\n?/,"").replace(/```\s*$/,"");
 s=s.replace(/&nbsp;/gi," ").replace(/<br(\s[^>]*)?>/gi,"<br/>");
 s=s.replace(/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g,"&amp;");
 return s.trim()}
/* how much of the frame is actually drawn (0..1): catches "empty black scene / only tiny text" output */
function coverage2(img,W,H){try{var c=el("canvas");c.width=72;c.height=Math.max(1,Math.round(72*H/W));var x=c.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);var d=x.getImageData(0,0,c.width,c.height).data,cov=0,br=0;for(var i=0;i<d.length;i+=4){if(d[i+3]>24){cov++;if(d[i+3]>70&&d[i]+d[i+1]+d[i+2]>110)br++}}var n=d.length/4;return{cov:cov/n,bright:br/n}}catch(e){return{cov:1,bright:1}}}
function coverage(img,W,H){return coverage2(img,W,H).cov}
/* quality gate for one rendered frame: a real picture, not text on black */
function qaFrame(svgStr,fr,WW,HH){
 var s=String(svgStr||"");
 var shapes=(s.match(/<(rect|circle|ellipse|path|polygon|polyline|line|image|use)\b/gi)||[]).length;
 var texts=(s.match(/<text\b/gi)||[]).length;
 var cov=0,bright=0;fr.forEach(function(L){var q=coverage2(L.img,WW,HH);if(q.cov>cov)cov=q.cov;if(q.bright>bright)bright=q.bright});
 var reasons=[];
 if(cov<.03)reasons.push("frame is almost empty/black, only "+Math.round(cov*100)+"% drawn");
 if(bright<.02)reasons.push("frame is too dark - no visible picture");
 if(shapes<3)reasons.push("only "+shapes+" drawn shapes - draw a BIG picture object made of shapes and gradients");
 if(texts>0&&shapes<5)reasons.push("scene is mostly text ("+texts+" text elements, "+shapes+" shapes) - replace the words with a drawn picture, at most 3 short words");
 return{cov:cov,bright:bright,shapes:shapes,texts:texts,reasons:reasons}}
function frameCoverage(fr,WW,HH){var m=0;fr.forEach(function(L){var c=coverage(L.img,WW,HH);if(c>m)m=c});return m}
/* real photographic frame via the app's image generator (photo race), as a same-origin blob so canvas capture stays legal */
function blobToDataURL(b){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(fr.result)};fr.onerror=rej;fr.readAsDataURL(b)})}
async function photoFrame(prompt){
 var gen=window.XMM_PHOTO||window.XMM_RACE;if(!gen||!prompt)return null;
 try{
  var url=await Promise.race([gen(String(prompt).slice(0,300)+", photorealistic photograph, vertical portrait composition, no text, no words, no letters",720,1280),new Promise(function(_,rej){setTimeout(function(){rej(new Error("timeout"))},25000)})]);
  if(!url||window.XMM_IMG_KIND==="svg"||/^data:image\/svg/i.test(url))return null;
  var im=new Image();
  await new Promise(function(res,rej){im.onload=function(){res(1)};im.onerror=rej;setTimeout(function(){rej(new Error("timeout"))},15000);im.src=url});
  return im}catch(e){return null}}
/* guaranteed-decent replacement scene: phone with chat bubbles on a glowing dark backdrop */
function fallbackSvg(W,H){
 return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "+W+" "+H+"'>"
 +"<defs><radialGradient id='g' cx='50%' cy='36%'><stop offset='0%' stop-color='#39404d'/><stop offset='55%' stop-color='#101014'/><stop offset='100%' stop-color='#000000'/></radialGradient>"
 +"<linearGradient id='p' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#2e333b'/><stop offset='100%' stop-color='#14161a'/></linearGradient></defs>"
 +"<rect width='100%' height='100%' fill='url(#g)'/>"
 +"<circle cx='50%' cy='36%' r='26%' fill='#5b8cff' opacity='0.16'/><circle cx='50%' cy='36%' r='17%' fill='#8fb0ff' opacity='0.12'/>"
 +"<rect x='34%' y='14%' width='32%' height='52%' rx='4%' fill='url(#p)' stroke='#454c58' stroke-width='4'/>"
 +"<rect x='38.5%' y='20%' width='23%' height='3.2%' rx='1.6%' fill='#3d434d'/>"
 +"<rect x='38.5%' y='26%' width='15%' height='4.6%' rx='2.3%' fill='#4a515c'/>"
 +"<rect x='46%' y='33.5%' width='16%' height='4.6%' rx='2.3%' fill='#5b8cff' opacity='0.9'/>"
 +"<rect x='38.5%' y='41%' width='19%' height='4.6%' rx='2.3%' fill='#3d434d'/>"
 +"<rect x='38.5%' y='57%' width='23%' height='5%' rx='2.5%' fill='#101216' stroke='#33383f' stroke-width='2'/>"
 +"<circle cx='50%' cy='24.5%' r='2.6%' fill='#ffffff' opacity='0.92'/>"
 +"<circle cx='18%' cy='22%' r='1.1%' fill='#ffffff' opacity='0.5'/><circle cx='84%' cy='30%' r='1.4%' fill='#ffffff' opacity='0.4'/><circle cx='78%' cy='58%' r='1%' fill='#ffffff' opacity='0.45'/><circle cx='20%' cy='52%' r='0.9%' fill='#ffffff' opacity='0.35'/>"
 +"</svg>"}
/* middle of what a layer actually draws, so "pop" and "spin" turn around the object, not the screen */
function middle(img,W,H){var c=el("canvas");c.width=96;c.height=Math.max(1,Math.round(96*H/W));var x=c.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);
 var d=x.getImageData(0,0,c.width,c.height).data,a=1e9,b=1e9,m=-1,n=-1;for(var j=0;j<c.height;j++)for(var i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>20){if(i<a)a=i;if(i>m)m=i;if(j<b)b=j;if(j>n)n=j}
 return m<0?[W/2,H/2]:[(a+m+1)/2*W/c.width,(b+n+1)/2*H/c.height]}
async function layers(svg,W,H){
 var r=parseSvg(svg,W,H),ser=new XMLSerializer(),defs="",kids=[];
 Array.prototype.forEach.call(r.children,function(k){if(/^(defs|style|linearGradient|radialGradient|filter|clipPath|mask|pattern|marker|symbol)$/.test(k.nodeName))defs+=ser.serializeToString(k);else kids.push(k)});
 var open=ser.serializeToString(r.cloneNode(false)).replace(/\/>$/,">").replace(/<\/svg>$/,""),out=[],still="";
 async function flush(){if(!still)return;out.push({img:await image(open+defs+still+"</svg>"),anim:"",loop:"",delay:0,c:[W/2,H/2]});still=""}
 for(var i=0;i<kids.length&&i<60;i++){var k=kids[i],an=k.getAttribute("data-anim")||"",lp=k.getAttribute("data-loop")||"",s=ser.serializeToString(k);
  if(!an&&!lp){still+=s;continue}
  await flush();var im=await image(open+defs+s+"</svg>");out.push({img:im,anim:an,loop:lp,delay:Math.max(0,+k.getAttribute("data-delay")||0),c:middle(im,W,H)})}
 await flush();return out}
function ease(x){return 1-Math.pow(1-x,3)}
function back(x){return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)}
function drawLayer(g,L,t,W,H){var p=Math.min(1,Math.max(0,(t-L.delay)/.5));if(L.anim&&p<=0)return;
 var x=0,y=0,s=1,rot=0,a=1,e=ease(p),blur=0,bloom=false;
 if(L.anim){a=Math.min(1,p*2.5);
  if(L.anim==="up")y=(1-e)*H*.18;else if(L.anim==="down")y=-(1-e)*H*.18;
  else if(L.anim==="left")x=(1-e)*W*.5;else if(L.anim==="right")x=-(1-e)*W*.5;
  else if(L.anim==="pop"){s=Math.max(.01,back(p));bloom=p<1}
  else if(L.anim==="slam"){s=2.2-1.2*back(p);bloom=p<1}
  else if(L.anim==="zoom"){s=1.75-.75*e;a=p;blur=(1-p)*6}
  else if(L.anim==="fade"){a=p;blur=(1-p)*10}}
 /* ambient motion: nothing sits dead static */
 if(L.loop==="float")y+=Math.sin(t*2.4)*H*.012;
 else if(L.loop==="pulse")s*=1+.05*Math.sin(t*6);
 else if(L.loop==="spin")rot=t*1.2;
 else if(L.loop==="shake")x+=Math.sin(t*38)*W*.008;
 else if(L.loop==="drift")x+=(t-2)*W*.02;
 else{y+=Math.sin(t*1.4+L.c[0]*.01)*H*.004;s*=1+.012*Math.sin(t*1.8+L.c[1]*.01)}
 g.save();g.globalAlpha=a;g.translate(L.c[0]+x,L.c[1]+y);g.rotate(rot);g.scale(s,s);g.translate(-L.c[0],-L.c[1]);
 if(bloom){try{g.filter="blur(14px)";g.globalAlpha=a*.55;g.drawImage(L.img,0,0,W,H);g.filter="none";g.globalAlpha=a}catch(e){}}
 if(blur>0){try{g.filter="blur("+blur.toFixed(1)+"px)"}catch(e){}}
 g.drawImage(L.img,0,0,W,H);
 try{g.filter="none"}catch(e){}
 g.restore()}
function caption(g,text,t,dur,W,H){if(!text)return;var w=text.split(/\s+/).filter(Boolean),groups=[],cur=[];w.forEach(function(x){cur.push(x);if(cur.length>=4||/[.!?؟,]$/.test(x)){groups.push(cur);cur=[]}});if(cur.length)groups.push(cur);if(!groups.length)return;
 var total=text.length,acc=0,pick=groups[groups.length-1],pStart=0;
 for(var i=0;i<groups.length;i++){var gl=groups[i].join(" ").length;if(t/dur*total<acc+gl+1){pick=groups[i];pStart=acc;break}acc+=gl+1}
 var line=pick.join(" "),size=Math.round(Math.min(W,H)*.062);
 /* highlight the word being spoken right now in yellow, like the reference videos */
 var rel=Math.max(0,Math.min(total,t/dur*total))-pStart,wi=pick.length-1,acc2=0;
 for(var k=0;k<pick.length;k++){if(rel<acc2+pick[k].length+1){wi=k;break}acc2+=pick[k].length+1}
 g.save();g.textBaseline="middle";g.lineJoin="round";var rtl=/[\u0590-\u08FF]/.test(line);g.direction=rtl?"rtl":"ltr";
 function setFont(s){g.font="800 "+s+"px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif"}
 setFont(size);var sp=g.measureText(" ").width,widths=pick.map(function(x){return g.measureText(x).width}),tw=widths.reduce(function(a,b){return a+b},0)+sp*(pick.length-1);
 if(tw>W*.9&&tw>0){size=Math.max(10,Math.floor(size*(W*.9/tw)));setFont(size);sp=g.measureText(" ").width;widths=pick.map(function(x){return g.measureText(x).width});tw=widths.reduce(function(a,b){return a+b},0)+sp*(pick.length-1)}
 var x=rtl?W/2+tw/2:W/2-tw/2,y=H*.82;
 g.lineWidth=size*.22;g.strokeStyle="#000";g.textAlign="left";
 pick.forEach(function(word,kk){g.fillStyle=kk===wi?"#ffd60a":"#fff";g.strokeText(word,x,y);g.fillText(word,x,y);x+=(rtl?-1:1)*(widths[kk]+sp)});
 g.restore()}

/* ---------- sound ---------- */
function chunks(t){var o=[],s=String(t||"").replace(/\s+/g," ").trim();while(s.length){if(s.length<=180){o.push(s);break}var c=Math.max(s.lastIndexOf(". ",180),s.lastIndexOf(", ",180));if(c<60)c=s.lastIndexOf(" ",180);if(c<1)c=179;o.push(s.slice(0,c+1).trim());s=s.slice(c+1).trim()}return o}
function langOf(t){if(/[\u0600-\u06FF]/.test(t))return/[\u067E\u0686\u0698\u06AF]/.test(t)?"fa":"ar";if(/[\u0400-\u04FF]/.test(t))return"ru";if(/[\u3040-\u30FF]/.test(t))return"ja";if(/[\uAC00-\uD7AF]/.test(t))return"ko";if(/[\u4E00-\u9FFF]/.test(t))return"zh-CN";if(/[\u0900-\u097F]/.test(t))return"hi";return"en"}
async function voice(ctx,text,lang){var base=String((window.XMM_CONFIG||{}).API_PROXY||"").replace(/\/+$/,""),parts=chunks(text),bufs=[];
 for(var i=0;i<parts.length;i++){var r=await Promise.race([fetch(base+"/tts?tl="+encodeURIComponent(lang||langOf(text))+"&q="+encodeURIComponent(parts[i])),new Promise(function(_,rej){setTimeout(function(){rej(new Error("voice timeout"))},15000)})]);if(!r.ok)throw new Error("voice "+r.status);bufs.push(await ctx.decodeAudioData(await r.arrayBuffer()))}
 return bufs}
function tone(ctx,out,t,f0,f1,len,vol,type){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02)}
function noise(ctx,out,t,len,vol,freq,type){var n=Math.ceil(ctx.sampleRate*len),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
 var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type=type||"highpass";f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t)}
function sfx(ctx,out,name,t){if(name==="whoosh")noise(ctx,out,t,.35,.35,900,"bandpass");else if(name==="boom"){tone(ctx,out,t,120,35,.7,.9);noise(ctx,out,t,.2,.2,200,"lowpass")}else if(name==="pop")tone(ctx,out,t,300,900,.12,.5);else if(name==="ding"){tone(ctx,out,t,1320,1320,.8,.3);tone(ctx,out,t,1980,1980,.6,.15)}}
function music(ctx,out,mood,start,len){var M={upbeat:[128,[110,110,131,98]],chill:[78,[87,110,98,82]],epic:[96,[65,65,78,73]]}[mood];if(!M)return;var beat=60/M[0];
 for(var i=0,t=start;t<start+len-.3;i++,t=start+i*beat){var root=M[1][Math.floor(i/8)%4];
  if(mood!=="chill"){tone(ctx,out,t,150,45,.22,.8);noise(ctx,out,t+beat/2,.05,.25,7000);if(i%2)noise(ctx,out,t,.14,.2,1800,"bandpass");tone(ctx,out,t+beat/2,root,root,beat*.4,.35,"triangle")}
  else{if(i%2===0)tone(ctx,out,t,110,50,.25,.4);noise(ctx,out,t+beat/2,.04,.1,6000)}
  if(i%8===0)[2,2.5,3].forEach(function(m){tone(ctx,out,t,root*m,root*m,Math.min(beat*8,start+len-t),mood==="epic"?.14:.09,mood==="epic"?"sawtooth":"triangle")})}}

/* ---------- build ---------- */
function pickType(){var T=['video/mp4;codecs="avc1.42E01F,mp4a.40.2"',"video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];for(var i=0;i<T.length;i++)if(window.MediaRecorder&&MediaRecorder.isTypeSupported(T[i]))return T[i];return""}
/* what the viewer will actually see for one frame, as a picture */
function snapshot(fr,bg,W,H){var c=el("canvas");c.width=W;c.height=H;var x=c.getContext("2d");x.fillStyle=bg||"#000";x.fillRect(0,0,W,H);fr.forEach(function(L){x.drawImage(L.img,0,0,W,H)});return c.toDataURL("image/jpeg",.85)}
async function make(j,ctx,cv,say,regen,checker,asked){
 var W=cv.width,H=cv.height,g=cv.getContext("2d"),scenes=[],total=0,noVoice=false,unchecked=false,list=j.scenes.slice(0,30);
 var totalFrames=list.reduce(function(a,s2){return a+(Array.isArray(s2&&s2.frames)?Math.min(48,s2.frames.length):1)},0),framesDone=0;
 /* render at 2x and downscale for crisp ultra-smooth edges */
 var WW=Math.round(W*SS),HH=Math.round(H*SS),work=el("canvas"),wg=work.getContext("2d");work.width=WW;work.height=HH;var wmImg=new Image();wmImg.src="/chat/icon-192.png?v=1151";
 /* static backdrop rendered once (bg + grid + glow) instead of every frame */
 var bgc=el("canvas");bgc.width=WW;bgc.height=HH;var bgx=bgc.getContext("2d");
 bgx.fillStyle=j.bg||"#000";bgx.fillRect(0,0,WW,HH);
 bgx.strokeStyle="rgba(255,255,255,.05)";bgx.lineWidth=1;bgx.beginPath();
 for(var gx2=WW/12;gx2<WW;gx2+=WW/12){bgx.moveTo(gx2,0);bgx.lineTo(gx2,HH)}
 for(var gy2=HH/12;gy2<HH;gy2+=HH/12){bgx.moveTo(0,gy2);bgx.lineTo(WW,gy2)}
 bgx.stroke();
 var rg0=bgx.createRadialGradient(WW/2,HH*.38,0,WW/2,HH*.38,Math.min(WW,HH)*.38);rg0.addColorStop(0,"rgba(255,255,255,.15)");rg0.addColorStop(1,"rgba(255,255,255,0)");bgx.fillStyle=rg0;bgx.fillRect(0,0,WW,HH);
 var vgGrad=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.62);vgGrad.addColorStop(0,"rgba(0,0,0,0)");vgGrad.addColorStop(1,"rgba(0,0,0,.38)");
 /* watermark pill metrics cached (no measureText per frame) */
 var wmFs=Math.round(W*.042),wmIsz=Math.round(wmFs*1.5),wmPad=Math.round(wmFs*.55);
 g.font="600 "+wmFs+"px ui-monospace,Menlo,monospace";var wmTwd=g.measureText("xmm-ai.com").width;
 var wmPw=Math.round(wmIsz+wmPad*1.6+wmTwd),wmPh=Math.round(wmIsz+wmPad*1.3);
 for(var i=0;i<list.length&&total<MAX-.5;i++){var s=list[i]||{};say("Preparing scene "+(i+1)+" of "+list.length+" · frame "+Math.min(totalFrames,framesDone+1)+" of "+totalFrames+"…");
  var sc={say:String(s.say||"").trim(),sfx:s.sfx||"whoosh",bufs:[],frames:[]};
  var src=Array.isArray(s.frames)&&s.frames.length?s.frames.slice(0,48):[s.svg];
  var mismatch=false;
  for(var f=0;f<src.length;f++){var fr=null,cur=src[f],reasons=[];
   /* hard quality gate per frame: render -> programmatic QA -> checker AI (first frame of the scene) -> regenerate with the exact reasons */
   for(var att=0;att<3&&!fr;att++){
    mismatch=false;
    try{fr=await layers(att?repairSvg(cur):cur,WW,HH)}
    catch(e1){reasons=["broken SVG (invalid XML)"];fr=null}
    if(fr){var qa=qaFrame(cur,fr,WW,HH);reasons=qa.reasons;
     if(!reasons.length&&f===0){var verdict=null,seen=null;
      if(window.XMM_PICCHECK){say("Looking at scene "+(i+1)+" to check it matches your prompt…");try{seen=await window.XMM_PICCHECK(snapshot(fr,j.bg,W,H),(asked?"User asked for this video: "+asked+"\n":"")+"This scene should show: "+sc.say)}catch(e7){}}
      if(seen)verdict=seen;else{unchecked=true;try{verdict=await checker(cur,sc.say)}catch(e5){}}
      if(verdict&&!verdict.ok){mismatch=true;reasons=(verdict.issues&&verdict.issues.length?verdict.issues:["picture does not match the prompt"]);if(asked)reasons.push("the user asked for: "+asked.slice(0,200))}}
     if(reasons.length)fr=null}
    if(!fr&&att<2&&regen){
     say("Scene "+(i+1)+" frame "+(f+1)+" failed check ("+reasons.join("; ")+") — regenerating with the AI…");
     var nx="";try{nx=await regen(i,cur,true,reasons)}catch(e6){}
     if(nx)cur=nx;else break}}
   if(!fr&&mismatch)throw new Error("The video did not match your prompt. Press Regenerate to try again.");
   if(!fr){say("Scene "+(i+1)+" frame "+(f+1)+" still failing — using a clean illustrated replacement.");fr=await layers(fallbackSvg(WW,HH),WW,HH)}
   sc.frames.push(fr);framesDone++}
  sc.fps=num(s.fps,24,1,FPS);
  if(sc.say){try{sc.bufs=await voice(ctx,sc.say,j.lang)}catch(e){noVoice=true}}
  var spoken=sc.bufs.reduce(function(a,b){return a+b.duration},0);
  sc.dur=Math.min(MAX-total,Math.max(num(s.dur,3,1,20),spoken?spoken+.35:0));sc.spoken=spoken||sc.dur;sc.at=total;total+=sc.dur;scenes.push(sc)}
 var dest=ctx.createMediaStreamDestination(),master=ctx.createDynamicsCompressor(),bed=ctx.createGain(),stream=cv.captureStream(FPS),type=pickType();
 master.connect(dest);bed.gain.value=scenes.some(function(s){return s.bufs.length})?.18:.55;bed.connect(master);
 dest.stream.getAudioTracks().forEach(function(t){stream.addTrack(t)});
 var rec=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:8000000}:undefined),parts=[],cancelled=false;rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
 function drawScene(sc,lt,alpha){
  var fr=sc.frames[Math.floor(lt*sc.fps)%sc.frames.length];
  wg.save();wg.globalAlpha=alpha;
  wg.drawImage(bgc,0,0);
  /* slow cinematic push-in */
  wg.save();var z=1+.05*lt/sc.dur;wg.translate(WW/2,HH/2);wg.scale(z,z);wg.translate(-WW/2,-HH/2);fr.forEach(function(L){drawLayer(wg,L,lt,WW,HH)});wg.restore();
  wg.restore()}
 function paint(t){var k=scenes.length-1;while(k>0&&t<scenes[k].at)k--;var sc=scenes[k],lt=Math.max(0,t-sc.at);
  /* crossfade into the next scene instead of a hard cut */
  if(k>0&&lt<TRANS){var pv=scenes[k-1];drawScene(pv,pv.dur,1);drawScene(sc,lt,lt/TRANS)}
  else drawScene(sc,lt,1);
  g.drawImage(work,0,0,W,H);
  /* cinematic vignette */
  g.fillStyle=vgGrad;g.fillRect(0,0,W,H);
  /* live moving watermark: icon + xmm-ai.com bouncing around the frame (DVD style), burned into the recording */
  if(j.watermark!==false){try{
   g.font="600 "+wmFs+"px ui-monospace,Menlo,monospace";
   var isz=wmIsz,pad=wmPad,pw=wmPw,ph=wmPh;
   var rx=Math.max(1,W-pw-16),ry=Math.max(1,Math.round(H*.78)-ph-10);
   var tri=function(tt,rng,ph2){var p=((tt+ph2)%(2*rng))/(2*rng);return rng*(p<.5?2*p:2-2*p)};
   var bx=8+tri(t*90,rx,37),by=8+tri(t*63,ry,59);
   g.save();g.globalAlpha=.92;
   g.beginPath();if(g.roundRect)g.roundRect(bx,by,pw,ph,ph/2);else g.rect(bx,by,pw,ph);
   g.fillStyle="rgba(10,10,12,.55)";g.fill();g.strokeStyle="rgba(255,255,255,.20)";g.lineWidth=1;g.stroke();
   if(wmImg.complete&&wmImg.naturalWidth){g.save();g.beginPath();if(g.roundRect)g.roundRect(bx+pad*.7,by+(ph-isz)/2,isz,isz,isz/3);else g.rect(bx+pad*.7,by+(ph-isz)/2,isz,isz);g.clip();g.drawImage(wmImg,bx+pad*.7,by+(ph-isz)/2,isz,isz);g.restore()}
   g.fillStyle="#fff";g.textBaseline="middle";g.fillText("xmm-ai.com",bx+pad*.7+isz+pad*.7,by+ph/2+1);
   g.restore()}catch(e){}}
  if(j.captions!==false)caption(g,sc.say,lt,sc.spoken,W,H)}
 paint(0);
 var t0=ctx.currentTime+.15;
 music(ctx,bed,j.music==null?"upbeat":j.music,t0,total);
 scenes.forEach(function(sc){var at=t0+sc.at;sfx(ctx,master,sc.sfx,at);sc.bufs.forEach(function(b){var n=ctx.createBufferSource();n.buffer=b;n.connect(master);n.start(at+.1);at+=b.duration})});
 await new Promise(function(done){
  /* a hidden tab stops drawing, which would freeze the picture: stop and ask to try again */
  function hide(){if(document.hidden){cancelled=true;end()}}
  var over=false;function end(){if(over)return;over=true;document.removeEventListener("visibilitychange",hide);rec.onstop=done;rec.stop()}
  document.addEventListener("visibilitychange",hide);rec.start(1000);
  (function tick(){if(over)return;var t=ctx.currentTime-t0;if(t>=total)return end();paint(Math.max(0,t));say("Recording video "+Math.floor(Math.max(0,t))+" / "+Math.ceil(total)+" s. Keep this screen open.");requestAnimationFrame(tick)})();
  hide()});
 stream.getTracks().forEach(function(t){t.stop()});
 if(cancelled)throw new Error("Stopped because you left the screen. Tap to try again and keep it open.");
 var mime=(rec.mimeType||type||"video/webm").split(";")[0];
 return{blob:new Blob(parts,{type:mime}),ext:/mp4/.test(mime)?"mp4":"webm",seconds:total,noVoice:noVoice,unchecked:unchecked}}

/* ---------- card ---------- */
function card(info,j){
 var box=el("div");box.className="vgwrap";
 var name=String(info||"").trim().split(/\s+/).slice(1).join(" ").replace(/[^\w .-]/g,"").replace(/\.\w+$/,"")||"xmm-video";
 var line=el("div");line.className="vg-line";
 var sp=el("span");sp.className="vg-sp";sp.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7z"/></svg>';
 var status=el("span",null,"Creating your video…");line.append(sp,status);
 var view=el("div");view.className="vg-stage";
 var btn=el("button",null,"Make video");btn.type="button";btn.style.display="none";
 box.append(line,view,btn);
 function say(t){status.textContent=t}
 /* regenerate just one broken scene with the AI instead of failing the whole video */
 async function regen(i,broken,visualOnly,reasons){
  if(!window.XMM_API||!window.XMM_API.ai)throw new Error("no ai available");
  say("Scene "+(i+1)+" SVG is broken — asking the AI to regenerate just that scene…");
  var fixed=await Promise.race([window.XMM_API.ai([{role:"system",content:"You repair broken SVG scenes for a vertical 720x1280 video. Reply with ONLY the complete fixed <svg>...</svg> code: no explanation, no markdown fences. It must be valid XML (every tag closed, & written as &amp;, no &nbsp; or <br>, single quotes inside). Keep the same design, dark background and words. Use viewBox='0 0 720 1280'."+(visualOnly?" CRITICAL: the previous scene was nearly EMPTY (black screen, maybe stray text). Redraw it as a REAL PICTURE: one big central object made of shapes and gradients filling the middle of the frame (a phone with chat bubbles, a padlock, a rocket, a gift box, a shield, a clock, a character - whatever fits the narration), clearly visible shapes, dark background with glow. Put almost NO words in the picture (at most 3 short words); the app adds captions itself. Keep every element inside x=60..660, y=180..900.":"")+((reasons&&reasons.length)?" Checker feedback - fix every point: "+reasons.join("; ")+".":"")},{role:"user",content:"This SVG scene is broken. Fix it:\n\n"+String(broken||"").slice(0,6000)}],{maxTokens:1800}),new Promise(function(_,rej){setTimeout(function(){rej(new Error("timeout"))},30000)})]);
  var m=String(fixed||"").match(/<svg[\s\S]*<\/svg>/i);return m?m[0]:""}
 /* checker AI: judges every scene's first frame; programmatic QA above covers every single frame */
 async function checker(svg,sayText){
  if(!window.XMM_API||!window.XMM_API.ai)return null;
  say("Checking every frame with the checker AI…");
  var out=await Promise.race([window.XMM_API.ai([{role:"system",content:"You are a strict quality checker for frames of a vertical 720x1280 video, drawn as SVG. Reply with ONLY JSON {\"ok\":true,\"issues\":[]} or {\"ok\":false,\"issues\":[\"short problem\"]}. Approve ONLY if the SVG clearly draws one big central PICTURE object (made of shapes and gradients) filling the middle of the frame, on a dark background, elements inside x=60..660 and y=180..900, at most 3 short words of text. Reject if it is mostly empty/black, is just big text or words on black, has no clear picture object, is cluttered with tiny details, repeats the narration as text inside the picture, or elements overflow the safe area. ALSO reject abstract geometric blobs, plain circles or random shapes that do not clearly depict the narration subject: the subject must be instantly recognizable (a cat has ears, whiskers, tail and legs; a chicken has a comb, beak, wattle, wings and tail feathers; a person has a head, body and limbs)."},{role:"user",content:"Scene narration: "+String(sayText||"")+"\n\nFrame SVG:\n"+String(svg||"").slice(0,5000)}],{maxTokens:300}),new Promise(function(_,rej){setTimeout(function(){rej(new Error("timeout"))},25000)})]);
  var m=String(out||"").match(/\{[\s\S]*\}/);if(!m)return null;
  try{var j=JSON.parse(m[0]);return{ok:!!j.ok,issues:Array.isArray(j.issues)?j.issues.filter(Boolean).slice(0,3):[]}}catch(e){return null}}
 btn.onclick=async function(){
  if(busy){queue.push(function(){btn.click()});return say("Queued — your video starts right after the current one finishes…")}
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){btn.style.display="";return say("This browser can't record video. Try Chrome, Edge or Safari.")}
  busy=true;btn.disabled=true;view.textContent="";view.classList.add("genning");
  var ctx=null;
  try{
   ctx=new AC();ctx.resume();
   var cv=el("canvas",null);cv.className="vc-canvas";var gw=num(j.w,720,240,1280),gh=num(j.h,1280,240,1280);if(gw>gh){gw=720;gh=1280}cv.width=gw&~1;cv.height=gh&~1;view.appendChild(cv);var dots=el("div");dots.className="vg-dots";for(var dk=0;dk<12;dk++){var di=el("i");di.style.setProperty("--i",dk);dots.appendChild(di)}view.appendChild(dots);
   var host=box.closest&&box.closest('[data-id]'),asked=host&&window.XMM_MSG_ASK?window.XMM_MSG_ASK(host.dataset.id):"";
   var r=await make(j,ctx,cv,say,regen,checker,asked),url=URL.createObjectURL(r.blob),v=el("video",null);
   try{var patch={vidName:name,vidExt:r.ext};
    if(r.blob.size<450000){try{patch.vidD=await blobToDataURL(r.blob)}catch(e){}}
    if(window.XMM_LIB){try{var it2=await window.XMM_LIB.add({kind:"video",title:name,blob:r.blob,mime:r.blob.type,ext:r.ext});if(it2&&it2.id)patch.vidId=it2.id}catch(e){}}
    var midEl=box.closest&&box.closest('[data-id]');if(midEl&&window.XMM_MSG_SAVE)window.XMM_MSG_SAVE(midEl.dataset.id,patch);
   }catch(e){}
   v.className="vc-video";v.controls=true;v.playsInline=true;v.src=url;
   var dlFn=function(){var l=el("a");l.href=url;l.download=name+"."+r.ext;document.body.appendChild(l);l.click();l.remove()};
   var bar=el("div");bar.className="gmedia-bar";
   var ed=el("button",null,"Edit");ed.className="gmb";ed.type="button";ed.title="Regenerate video";ed.onclick=function(){btn.click()};
   var dl2=el("button",null,"Download");dl2.className="gmb";dl2.type="button";dl2.title="Download video";dl2.onclick=dlFn;
   bar.append(ed,dl2);
   view.textContent="";view.classList.add("gmedia");view.append(v,bar);btn.textContent="Make again";btn.style.display="none";
   say("Here is your video. "+Math.round(r.seconds)+" s · "+(r.blob.size/1048576).toFixed(1)+" MB"+(r.noVoice?" · the voice server did not answer, so some narration is missing":"")+(r.unchecked?" · the picture check did not run, press Edit to regenerate if it looks wrong":""));
  }catch(e){view.textContent="";btn.textContent="Regenerate";btn.style.display="";say(e.message||"Could not make the video.")}
  finally{view.classList.remove("genning");busy=false;btn.disabled=false;try{ctx&&ctx.close()}catch(e){}
   var nx=queue.shift();if(nx)setTimeout(nx,300)}};
 async function showSaved(m){
  try{
   var src=m.vidD||null;
   if(!src&&m.vidId&&window.XMM_LIB){var items=await window.XMM_LIB.list();var it=(items||[]).find(function(x){return x.id===m.vidId});if(it&&it.blob)src=URL.createObjectURL(it.blob)}
   if(!src)return false;
   box._savedShown=1;
   var v=el("video",null);v.className="vc-video";v.controls=true;v.playsInline=true;v.src=src;
   var dlFn=function(){var l=el("a");l.href=src;l.download=name+"."+(m.vidExt||"mp4");document.body.appendChild(l);l.click();l.remove()};
   var bar=el("div");bar.className="gmedia-bar";
   var ed=el("button",null,"Edit");ed.className="gmb";ed.type="button";ed.title="Regenerate video";ed.onclick=function(){btn.click()};
   var dl2=el("button",null,"Download");dl2.className="gmb";dl2.type="button";dl2.title="Download video";dl2.onclick=dlFn;
   bar.append(ed,dl2);view.textContent="";view.classList.add("gmedia");view.append(v,bar);
   say("Here is your video.");
   return true}catch(e){return false}}
 box._showSaved=showSaved;
 box._btn=btn;return box}
window.XMM_VIDEO=function(host,info,body){
 var key=info+"\n"+body,c=CARDS.get(key);
 if(!c){var j=parse(body);if(!j){host.textContent="Writing the video script… (if this stays, ask me to make the video again)";return}c=card(info,j);CARDS.set(key,c)}
 host.textContent="";host.appendChild(c);
 var mid=null;try{var hh=host.closest&&host.closest('[data-id]');mid=hh&&hh.dataset.id}catch(e){}
 var mg=mid&&window.XMM_MSG_GET?window.XMM_MSG_GET(mid):null;
 if(mg&&(mg.vidD||mg.vidId)&&c._showSaved&&!c._savedShown){c._started=1;c._showSaved(mg).then(function(ok){if(!ok&&c._btn){try{c._btn.click()}catch(e){}}})}
 else if(c._btn&&!c._started){c._started=1;setTimeout(function(){try{c._btn.click()}catch(e){}},700)}};
})();
