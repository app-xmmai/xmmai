/* v874 Media hub: one Media button -> Image / Video (beta) / Voice, plus a saved library (IndexedDB).
   Video = slideshow of AI images (1 image per second, 3s or 5s), joined with smooth zooms + cross-fades, optional sound.
   Images: Pollinations first -> wait 30s -> Pollinations again -> Cloudflare Workers AI per image -> (never SVG) reuse the last good frame. */
(function(){"use strict";
var d=document,w=window,CFG=w.XMM_CONFIG||{};
function $(i){return d.getElementById(i)}
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function base(){return String(CFG.GROQ_PROXY||"").replace(/\/+$/,"")}
function toast(t){try{w.XMM_API.toast(t)}catch(e){}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function tmo(p,ms){return Promise.race([p,new Promise(function(_,j){setTimeout(function(){j(new Error("timeout"))},ms)})])}
function svg(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var IC={x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),img:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>'),vid:svg('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/>'),mic:svg('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'),dl:svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),play:svg('<path d="M8 5l11 7-11 7z"/>'),trash:svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),snd:svg('<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7"/>'),back:svg('<path d="M15 5l-7 7 7 7"/>')};

/* ================= LIBRARY (saved images, videos, voices) ================= */
var DB=null;
function db(){return DB||(DB=new Promise(function(res,rej){var q=indexedDB.open("xmm-media",1);q.onupgradeneeded=function(){q.result.createObjectStore("items",{keyPath:"id"})};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}))}
function tx(mode,fn){return db().then(function(D){return new Promise(function(res,rej){var t=D.transaction("items",mode),r=fn(t.objectStore("items"));t.oncomplete=function(){res(r&&r.result)};t.onerror=function(){rej(t.error)}})})}
var LIB=w.XMM_LIB={
 add:function(it){it.id=it.id||Date.now()+Math.random().toString(36).slice(2,6);it.ts=Date.now();return tx("readwrite",function(s){return s.put(it)}).then(function(){return it}).catch(function(){return it})},
 list:function(){return tx("readonly",function(s){return s.getAll()}).then(function(a){return(a||[]).sort(function(x,y){return y.ts-x.ts})}).catch(function(){return[]})},
 del:function(id){return tx("readwrite",function(s){return s.delete(id)})},
 addFromUrl:function(kind,title,src){return fetch(src).then(function(r){return r.blob()}).then(function(b){return LIB.add({kind:kind,title:title,blob:b,mime:b.type,ext:(b.type.split("/")[1]||"png").replace("jpeg","jpg")})}).catch(function(){})}};
function dl(blob,name){var a=d.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function slug(t){return String(t||"xmm").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,"-").replace(/^-|-$/g,"").slice(0,32)||"xmm"}

/* ================= TEXT (script writer) ================= */
async function askText(system,user,max){
 var r=await tmo(fetch(base()||"https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL||"openai/gpt-oss-120b",messages:[{role:"system",content:system},{role:"user",content:user}],stream:false,temperature:.7,max_tokens:max||700})}),30000);
 var j=await r.json(),t=j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(!t)throw new Error("no text");
 return String(t).replace(/<think>[\s\S]*?<\/think>/g,"").trim()}

/* ================= IMAGES for video: no SVG, ever ================= */
function loadImg(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){rej(new Error("img"))};i.src=src})}
function thumb(im,n){var c=d.createElement("canvas");c.width=c.height=n;c.getContext("2d").drawImage(im,0,0,n,n);try{return c.getContext("2d").getImageData(0,0,n,n).data}catch(e){return null}}
/* scan: real picture, big enough, not blank, not an error card, and its colours fit the previous frame (same scene) */
function scan(im,prev){
 if(im.naturalWidth<256||im.naturalHeight<256)return false;
 var a=thumb(im,16);if(!a)return true;var n=0,s=0,q=0;for(var i=0;i<a.length;i+=4){var l=(a[i]+a[i+1]+a[i+2])/3;s+=l;q+=l*l;n++}var m=s/n;if(q/n-m*m<25)return false;
 if(prev){var b=thumb(prev,16);if(b){var df=0;for(var k=0;k<a.length;k+=4)df+=Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]);df/=n*3;if(df>95)return false}}
 return true}
function pol(p,W,H,seed,model){return"https://image.pollinations.ai/prompt/"+encodeURIComponent(p)+"?width="+W+"&height="+H+"&seed="+seed+"&nologo=true&model="+model+"&private=true"}
async function fromPol(p,W,H,seed,model,prev){
 var r=await tmo(fetch(pol(p,W,H,seed,model),{referrerPolicy:"no-referrer"}),75000);
 if(!r.ok)throw new Error("http "+r.status);if((r.headers.get("content-type")||"").indexOf("image")<0)throw new Error("type");
 var b=await r.blob();if(b.size<4000)throw new Error("small");var im=await loadImg(URL.createObjectURL(b));if(!scan(im,prev))throw new Error("scan");return im}
async function fromCF(p,W,H,prev){
 for(var t=0;t<2;t++){
  var r=await tmo(fetch(base()+"/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:p.slice(0,900),width:W,height:H})}),90000),j={};try{j=await r.json()}catch(e){}
  if(r.status===429&&t===0){await sleep(Math.min(25,(j.wait||20)+1)*1000);continue}
  if(!r.ok||!j.image)throw new Error(j.error||"cf failed");var im=await loadImg(j.image);if(!scan(im,null))throw new Error("scan");return im}
 throw new Error("cf busy")}
async function frame(p,W,H,seed,prev,say){
 try{return await fromPol(p,W,H,seed,"flux",prev)}catch(e){}
 for(var s=30;s>0;s--){say("Server busy. Trying again in "+s+"s…");await sleep(1000)}
 say("Trying again…");
 try{return await fromPol(p,W,H,seed,"flux",prev)}catch(e){}
 say("Using backup server…");
 try{return await fromCF(p,W,H,prev)}catch(e){}
 try{return await fromPol(p,W,H,seed+7,"turbo",null)}catch(e){}
 return null}
var CAMS=["wide establishing shot","same view, camera slowly moving closer","medium shot, camera drifted slightly to the right","closer detail of the same scene","wide shot, camera pulling back"];

/* ================= VIDEO ENCODER (canvas -> MediaRecorder) ================= */
function cover(x,im,W,H,z,a){x.globalAlpha=a;var k=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,iw=im.naturalWidth*k,ih=im.naturalHeight*k;x.drawImage(im,(W-iw)/2,(H-ih)/2,iw,ih)}
function pickMime(){var c=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];for(var i=0;i<c.length;i++)if(w.MediaRecorder&&MediaRecorder.isTypeSupported(c[i]))return c[i];return""}
async function encode(frames,W,H,dur,snd,ac,prog){
 if(!w.MediaRecorder)throw new Error("This browser cannot record video");
 var cv=d.createElement("canvas");cv.width=W;cv.height=H;var x=cv.getContext("2d"),st=cv.captureStream(30),mime=pickMime(),N=frames.length,src=null;
 if(snd&&ac){try{await ac.resume()}catch(e){}var dest=ac.createMediaStreamDestination(),g=ac.createGain();src=ac.createBufferSource();src.buffer=snd.buffer;src.connect(g);g.connect(dest);g.gain.setValueAtTime(1,ac.currentTime);g.gain.setValueAtTime(1,ac.currentTime+Math.max(0,dur-.5));g.gain.linearRampToValueAtTime(0,ac.currentTime+dur);dest.stream.getAudioTracks().forEach(function(t){st.addTrack(t)})}
 var rec=new MediaRecorder(st,mime?{mimeType:mime,videoBitsPerSecond:4e6}:{}),ch=[];rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
 var done=new Promise(function(r){rec.onstop=r});
 function draw(t){x.globalAlpha=1;x.fillStyle="#000";x.fillRect(0,0,W,H);var i=Math.min(N-1,Math.floor(t)),u=t-i,Z=.07;
  function zoom(k,uu){return k%2===0?1+Z*uu:1+Z*(1-uu)}
  cover(x,frames[i],W,H,zoom(i,u),1);
  if(i<N-1&&u>.62){cover(x,frames[i+1],W,H,zoom(i+1,0),(u-.62)/.38)}x.globalAlpha=1}
 draw(0);rec.start(200);if(src)src.start();var t0=performance.now();
 await new Promise(function(res){(function loop(){var t=(performance.now()-t0)/1000;draw(Math.min(t,dur-.001));if(prog)prog(Math.min(1,t/dur));if(t>=dur)res();else requestAnimationFrame(loop)})()});
 await sleep(150);rec.stop();await done;try{src&&src.stop()}catch(e){}
 var type=(rec.mimeType||mime||"video/webm").split(";")[0];return{blob:new Blob(ch,{type:type}),ext:type.indexOf("mp4")>-1?"mp4":"webm"}}

/* ================= VOICE ENGINE ================= */
function langOf(t){if(/[؀-ۿ]/.test(t))return/[پچژگ]/.test(t)?"fa":"ar";if(/[Ѐ-ӿ]/.test(t))return"ru";if(/[぀-ヿ]/.test(t))return"ja";if(/[一-鿿]/.test(t))return"zh-CN";if(/[가-힣]/.test(t))return"ko";if(/[\u0900-\u097F]/.test(t))return"hi";if(/[äöüß]/i.test(t)&&/\b(und|der|die|das|ich|nicht|ist)\b/i.test(t))return"de";if(/[¿¡ñ]/.test(t)||/\b(el|la|los|que|para|por|una)\b/i.test(t))return"es";return"en"}
function chunks(t,max){var out=[],cur="";(t.match(/[^.!?؟。\n]+[.!?؟。]*\s*/g)||[t]).forEach(function(s){while(s.length>max){var k=s.lastIndexOf(" ",max);if(k<40)k=max;if(cur){out.push(cur);cur=""}out.push(s.slice(0,k));s=s.slice(k)}if((cur+s).length>max){out.push(cur);cur=s}else cur+=s});if(cur.trim())out.push(cur);return out.map(function(s){return s.trim()}).filter(Boolean)}
async function ttsPol(text,voice){var r=await tmo(fetch("https://text.pollinations.ai/"+encodeURIComponent(text)+"?model=openai-audio&voice="+voice,{referrerPolicy:"no-referrer"}),40000);
 if(!r.ok||(r.headers.get("content-type")||"").indexOf("audio")<0)throw new Error("no audio");var b=await r.blob();if(b.size<3000)throw new Error("small");return b}
async function ttsGoogle(text,l,prog){var parts=chunks(text,180),bufs=new Array(parts.length),done=0,idx=0;
 async function work(){while(idx<parts.length){var i=idx++,q="tl="+encodeURIComponent(l)+"&q="+encodeURIComponent(parts[i]),urls=[base()+"/tts?"+q,"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&"+q],ok=null;
  for(var k=0;k<urls.length&&!ok;k++){try{var r=await fetch(urls[k]);if(r.ok){var ab=await r.arrayBuffer();if(ab.byteLength>200)ok=ab}}catch(e){}}
  if(!ok)throw new Error("Voice server unreachable, try again");bufs[i]=ok;done++;if(prog)prog(done/parts.length)}}
 await Promise.all([work(),work(),work()]);return new Blob(bufs,{type:"audio/mpeg"})}
async function speak(text,voice,prog){var l=langOf(text);
 if(voice!=="classic"&&l==="en"){try{return await ttsPol(text,voice)}catch(e){}}
 return ttsGoogle(text,l,prog)}

/* ================= UI ================= */
var G=function(){return w.XMM_G873||{}};
var S={tab:"all",urls:[],ac:null,sound:null,frames:null,fW:0,fH:0,busy:false,dur:3,ratio:"16:9",vmode:"write",vlen:30,voice:"nova",engine:"slides"};
var RS={"16:9":[960,544],"9:16":[544,960],"1:1":[768,768]};
function root(){return $("g874")}
function render(html){var e=G().page("g874",html);G().show(e);return e}
function freeUrls(){S.urls.forEach(function(u){try{URL.revokeObjectURL(u)}catch(e){}});S.urls=[]}
function url(b){var u=URL.createObjectURL(b);S.urls.push(u);return u}

function hubPage(){
 freeUrls();
 var e=render('<header><button type="button" class="bk" data-m="close" aria-label="Back">'+IC.x+'</button><h1>Media</h1></header><div class="bd m874"><p class="sub">Make images, videos and voices. Everything you make is saved here.</p>'+
 '<div class="m874c"><button type="button" class="cd" data-m="image"><i>'+IC.img+'</i><b>Image</b><span>Describe it, get a picture.</span></button>'+
 '<button type="button" class="cd" data-m="video"><i>'+IC.vid+'</i><b>Video <em>Beta</em></b><span>3 or 5 second clip made from AI images.</span></button>'+
 '<button type="button" class="cd" data-m="voice"><i>'+IC.mic+'</i><b>Voice</b><span>Audio up to 1 minute from a prompt.</span></button></div>'+
 '<h2>Your library</h2><div class="m874t" id="m874tabs">'+["all","images","videos","voices"].map(function(t){return'<button type="button" data-m="tab" data-t="'+t+'" class="'+(S.tab===t?"on":"")+'">'+t[0].toUpperCase()+t.slice(1)+'</button>'}).join("")+'</div><div class="m874g" id="m874lib"><div class="em">Loading…</div></div></div>');
 e.onclick=function(ev){var b=ev.target.closest("[data-m]");if(!b)return;var a=b.dataset.m;
  if(a==="close")G().close();else if(a==="image"){G().images()}else if(a==="video")videoPage();else if(a==="voice")voicePage();
  else if(a==="tab"){S.tab=b.dataset.t;e.querySelectorAll("#m874tabs button").forEach(function(x){x.classList.toggle("on",x===b)});lib()}
  else if(a==="dl"||a==="view"||a==="del"){libAct(a,b.dataset.id)}};
 lib()}
var CACHE=[];
function lib(){LIB.list().then(function(a){CACHE=a;var k={images:"image",videos:"video",voices:"voice"}[S.tab],L=a.filter(function(x){return!k||x.kind===k}),g=$("m874lib");if(!g)return;
 if(!L.length){g.innerHTML='<div class="em">Nothing here yet.</div>';return}
 g.innerHTML=L.map(function(x){var u=url(x.blob),m=x.kind==="image"?'<img src="'+u+'" alt="">':x.kind==="video"?'<video src="'+u+'#t=0.1" preload="metadata" muted playsinline></video>':'<div class="vo">'+IC.mic+'</div>';
  return'<div class="it">'+'<div class="th" data-m="view" data-id="'+x.id+'">'+m+'<span class="k">'+x.kind+'</span></div><div class="nm" title="'+esc(x.title)+'">'+esc(x.title)+'</div><div class="ac"><button type="button" data-m="view" data-id="'+x.id+'" aria-label="'+(x.kind==="voice"?"Play":"View")+'">'+IC.play+'</button><button type="button" data-m="dl" data-id="'+x.id+'" aria-label="Download">'+IC.dl+'</button><button type="button" data-m="del" data-id="'+x.id+'" aria-label="Delete">'+IC.trash+'</button></div></div>'}).join("")})}
function libAct(a,id){var x=CACHE.filter(function(i){return i.id===id})[0];if(!x)return;
 if(a==="dl")dl(x.blob,slug(x.title)+"."+(x.ext||"bin"));
 else if(a==="del"){LIB.del(id).then(lib)}
 else viewer(x)}
function viewer(x){var u=url(x.blob),o=d.createElement("div");o.className="m874v";
 o.innerHTML='<div class="bx"><div class="tp"><b>'+esc(x.title)+'</b><span><button type="button" data-v="dl">Download</button><button type="button" data-v="x">Close</button></span></div><div class="bd2">'+(x.kind==="image"?'<img src="'+u+'" alt="">':x.kind==="video"?'<video src="'+u+'" controls autoplay playsinline></video>':'<audio src="'+u+'" controls autoplay></audio>')+'</div></div>';
 o.onclick=function(e){var a=e.target.dataset&&e.target.dataset.v;if(a==="dl")dl(x.blob,slug(x.title)+"."+(x.ext||"bin"));if(a==="x"||e.target===o)o.remove()};d.body.appendChild(o)}

/* ---------- sound picker (for video) ---------- */
async function ctx(){if(!S.ac){var AC=w.AudioContext||w.webkitAudioContext;S.ac=new AC()}try{await S.ac.resume()}catch(e){}return S.ac}
async function setSound(ab,name){var ac=await ctx();var buf=await ac.decodeAudioData(ab);S.sound={buffer:buf,name:name};soundLabel()}
function soundLabel(){var e=$("m874snd");if(e)e.textContent=S.sound?S.sound.name.slice(0,22)+" ✕":"Sound"}
function soundMenu(btn){
 if(S.sound){S.sound=null;soundLabel();return}
 var m=d.createElement("div");m.className="m874m";m.innerHTML='<button type="button" data-s="file">Upload audio file</button><button type="button" data-s="link">Audio from a link</button><button type="button" data-s="lib">From my voices</button><button type="button" data-s="x">Cancel</button>';
 btn.parentNode.appendChild(m);
 m.onclick=async function(e){var s=e.target.dataset&&e.target.dataset.s;if(!s)return;m.remove();
  try{
   if(s==="file"){var f=d.createElement("input");f.type="file";f.accept="audio/*,video/*";f.onchange=async function(){if(f.files[0])try{await setSound(await f.files[0].arrayBuffer(),f.files[0].name)}catch(er){toast("Could not read that audio")}};f.click()}
   else if(s==="link"){var u=prompt("Paste a link to an audio file (mp3, wav…)");if(!u)return;toast("Loading sound…");var r=await fetch(u);if(!r.ok)throw 0;await setSound(await r.arrayBuffer(),u.split("/").pop().split("?")[0]||"sound")}
   else if(s==="lib"){var v=(await LIB.list()).filter(function(i){return i.kind==="voice"});if(!v.length){toast("No saved voices yet. Make one in Voice.");return}
    var pick=v[0];if(v.length>1){var n=prompt("Pick a voice:\n"+v.slice(0,9).map(function(i,k){return(k+1)+". "+i.title}).join("\n"),"1");pick=v[(parseInt(n,10)||1)-1]||v[0]}
    await setSound(await pick.blob.arrayBuffer(),pick.title)}
  }catch(er){toast("That link blocks downloads. Upload the file instead.")}}}

/* ---------- video page ---------- */
function chips(name,opts,cur){return opts.map(function(o){return'<button type="button" data-c="'+name+'" data-v="'+o[0]+'" class="'+(String(cur)===String(o[0])?"on":"")+'">'+o[1]+'</button>'}).join("")}
function videoPage(){
 freeUrls();S.frames=null;
 var e=render('<header><button type="button" class="bk" data-m="back" aria-label="Back">'+IC.back+'</button><h1>Video <em class="beta">Beta</em></h1></header><div class="bd m874"><p class="sub">Videos are in beta. The AI paints one image for every second and joins them into a smooth clip.</p>'+
 '<div class="m874r" id="m874out"><div class="ph">'+IC.vid+'<span>Your video shows here</span></div></div>'+
 '<textarea id="m874p" rows="3" placeholder="Describe the scene, e.g. a lighthouse on a cliff at sunset"></textarea>'+
 '<div class="m874o"><div class="g"><label>Length</label>'+chips("dur",[[3,"3 sec"],[5,"5 sec"]],S.dur)+'</div><div class="g"><label>Shape</label>'+chips("ratio",[["16:9","16:9"],["9:16","9:16"],["1:1","1:1"]],S.ratio)+'</div></div>'+
 (CFG.VIDEO_WORKER?'<div class="m874o"><div class="g"><label>Type</label>'+chips("engine",[["slides","Slideshow (free)"],["ai","AI video (paid)"]],S.engine)+'</div></div>':'')+'<div class="m874o"><div class="g"><button type="button" class="snd" data-m="snd" id="m874snd">'+(S.sound?esc(S.sound.name.slice(0,22))+" ✕":"Sound")+'</button></div><div class="g"><button type="button" class="go" data-m="go" id="m874go">Make video</button></div></div></div>');
 e.onclick=function(ev){var b=ev.target.closest("[data-m],[data-c]");if(!b)return;
  if(b.dataset.c){S[b.dataset.c]=b.dataset.c==="dur"?+b.dataset.v:b.dataset.v;e.querySelectorAll('[data-c="'+b.dataset.c+'"]').forEach(function(x){x.classList.toggle("on",x===b)});return}
  var a=b.dataset.m;if(a==="back")hubPage();else if(a==="snd")soundMenu(b);else if(a==="go")makeVideo($("m874p").value)}}
function say(t){var s=$("m874st");if(s)s.textContent=t}
async function makeVideo(prompt){
 prompt=String(prompt||"").trim();if(!prompt){toast("Describe your video first");return}if(S.busy)return;if(S.engine==="ai"&&CFG.VIDEO_WORKER)return makeAiVideo(prompt);S.busy=true;
 var go=$("m874go");go.disabled=true;await ctx();
 var N=S.dur,W=RS[S.ratio][0],H=RS[S.ratio][1],out=$("m874out"),frames=[],seed=Math.floor(Math.random()*1e6);
 out.innerHTML='<div class="m874f" style="aspect-ratio:'+W+'/'+H+'">'+Array(N).fill(0).map(function(_,i){return'<div class="fs" id="m874f'+i+'"><span>'+(i+1)+'</span></div>'}).join("")+'</div><div class="st" id="m874st">Starting…</div><div class="pb"><i id="m874pb"></i></div>';
 try{
  for(var i=0;i<N;i++){
   say("Painting image "+(i+1)+" of "+N+"…");
   var p=prompt+". Same exact location, same subject, same lighting, same colour palette, same style, photorealistic, cinematic, "+CAMS[i%CAMS.length]+". Frame "+(i+1)+" of "+N+" of one continuous shot.";
   var im=await frame(p,W,H,seed,frames[frames.length-1]||null,say);
   if(!im){if(!frames.length)throw new Error("The image servers are busy. Try again in a minute.");im=frames[frames.length-1]}
   frames.push(im);var f=$("m874f"+i);if(f){f.style.backgroundImage="url("+im.src+")";f.classList.add("ok")}
   var pb=$("m874pb");if(pb)pb.style.width=Math.round((i+1)/(N+1)*100)+"%"}
  S.frames=frames;S.fW=W;S.fH=H;S.fP=prompt;
  await finish(prompt)
 }catch(er){say(er.message||"Something went wrong");toast(er.message||"Video failed")}
 S.busy=false;go.disabled=false}
async function makeAiVideo(p){
 S.busy=true;var go=$("m874go");go.disabled=true;var out=$("m874out"),t0=Date.now();
 out.innerHTML='<div class="ph"><div class="spin"></div><span id="m874st">Sending to the AI video server…</span></div>';
 var iv=setInterval(function(){say("Making your video… "+Math.round((Date.now()-t0)/1000)+"s (can take a few minutes)")},1000);
 try{
  var code="";try{code=localStorage.getItem("xmm.vcode")||""}catch(e){}
  var go2=function(c){return fetch(String(CFG.VIDEO_WORKER).replace(/\/+$/,"")+"/video",{method:"POST",headers:{"Content-Type":"application/json","X-Code":c},body:JSON.stringify({prompt:p,duration:Math.max(4,S.dur),ratio:S.ratio})})};
  var r=await go2(code);
  if(r.status===401){var c=w.prompt("Enter the video access code");if(!c)throw new Error("Access code needed");try{localStorage.setItem("xmm.vcode",c)}catch(e){}r=await go2(c)}
  if(!r.ok){var j={};try{j=await r.json()}catch(e){}throw new Error(j.error||"Video server error "+r.status)}
  var blob=new Blob([await r.blob()],{type:"video/mp4"}),v=url(blob),title=p.slice(0,40);
  LIB.add({kind:"video",title:title,blob:blob,mime:"video/mp4",ext:"mp4"});
  out.innerHTML='<video class="rv" src="'+v+'" controls autoplay loop playsinline></video><div class="acts"><button type="button" data-r="dl">'+IC.dl+'Download</button><button type="button" data-r="redo">Redo</button></div><div class="st">Saved to your library ✓</div>';
  out.onclick=function(e){var b=e.target.closest("[data-r]");if(!b)return;if(b.dataset.r==="dl")dl(blob,slug(title)+".mp4");else makeAiVideo(p)}
 }catch(er){out.innerHTML='<div class="ph"><span>'+esc(er.message||"Video failed")+'</span></div>'}
 clearInterval(iv);S.busy=false;go.disabled=false}
async function finish(prompt){
 say("Joining the images into a video…");var pb=$("m874pb");
 var r=await encode(S.frames,S.fW,S.fH,S.frames.length,S.sound,S.ac,function(p){if(pb)pb.style.width=Math.round(100*(S.frames.length/(S.frames.length+1)+p/(S.frames.length+1)))+"%"});
 var title=prompt.slice(0,40),v=url(r.blob);
 LIB.add({kind:"video",title:title,blob:r.blob,mime:r.blob.type,ext:r.ext});
 $("m874out").innerHTML='<video class="rv" src="'+v+'" controls autoplay loop playsinline style="aspect-ratio:'+S.fW+'/'+S.fH+'"></video><div class="acts"><button type="button" data-r="dl">'+IC.dl+'Download</button><button type="button" data-r="snd">'+IC.snd+(S.sound?"Change sound":"Add sound")+'</button><button type="button" data-r="redo">Redo</button></div><div class="st">Saved to your library ✓</div>';
 $("m874out").onclick=async function(e){var b=e.target.closest("[data-r]");if(!b)return;var a=b.dataset.r;
  if(a==="dl")dl(r.blob,slug(title)+"."+r.ext);
  else if(a==="redo")makeVideo(prompt);
  else if(a==="snd"){if(S.sound)S.sound=null;await new Promise(function(res){soundMenu(b);var t=setInterval(function(){if(S.sound||!b.parentNode.querySelector(".m874m")){clearInterval(t);res()}},300)});if(S.sound&&!S.busy){S.busy=true;try{await ctx();say("Adding sound…");await finish(prompt)}catch(er){toast("Could not add sound")}S.busy=false}}}}

/* ---------- voice page ---------- */
var VOICES=[["nova","Nova"],["alloy","Alloy"],["echo","Echo"],["onyx","Onyx"],["shimmer","Shimmer"],["classic","Classic"]];
function voicePage(){
 freeUrls();
 var e=render('<header><button type="button" class="bk" data-m="back" aria-label="Back">'+IC.back+'</button><h1>Voice</h1></header><div class="bd m874"><p class="sub">Type what you want. Audio can be up to 1 minute.</p>'+
 '<div class="m874r" id="m874out"><div class="ph">'+IC.mic+'<span>Your audio shows here</span></div></div>'+
 '<textarea id="m874p" rows="4" placeholder="e.g. a friendly welcome message for my coffee shop"></textarea>'+
 '<div class="m874o"><div class="g"><label>Mode</label>'+chips("vmode",[["write","Write it for me"],["exact","Read exactly"]],S.vmode)+'</div><div class="g"><label>Length</label>'+chips("vlen",[[15,"15s"],[30,"30s"],[60,"60s"]],S.vlen)+'</div></div>'+
 '<div class="m874o"><div class="g"><label>Voice</label>'+chips("voice",VOICES,S.voice)+'</div></div>'+
 '<div class="m874o"><div class="g"><button type="button" class="go" data-m="go" id="m874go">Make voice</button></div></div></div>');
 e.onclick=function(ev){var b=ev.target.closest("[data-m],[data-c]");if(!b)return;
  if(b.dataset.c){S[b.dataset.c]=/^(vlen)$/.test(b.dataset.c)?+b.dataset.v:b.dataset.v;e.querySelectorAll('[data-c="'+b.dataset.c+'"]').forEach(function(x){x.classList.toggle("on",x===b)});return}
  var a=b.dataset.m;if(a==="back")hubPage();else if(a==="go")makeVoice($("m874p").value)}}
async function makeVoice(prompt){
 prompt=String(prompt||"").trim();if(!prompt){toast("Type what you want first");return}if(S.busy)return;S.busy=true;
 var go=$("m874go"),out=$("m874out");go.disabled=true;
 out.innerHTML='<div class="ph"><div class="spin"></div><span id="m874st">Writing…</span></div>';
 try{
  var maxChars=Math.round(S.vlen*14.5),text=prompt;
  if(S.vmode==="write"){
   say("Writing the script…");
   try{text=await askText("You write short spoken scripts. Reply with ONLY the words to be spoken, no title, no notes, no stage directions, no emojis, no markdown. Write in the SAME language as the request. Natural, friendly, easy to say aloud. About "+Math.round(S.vlen*2.4)+" words (it must take about "+S.vlen+" seconds to say).",prompt,700)}catch(er){text=prompt}
  }
  text=text.replace(/[*_#>`~]/g," ").replace(/\s+/g," ").trim();
  if(text.length>maxChars){var cut=text.slice(0,maxChars),k=Math.max(cut.lastIndexOf(". "),cut.lastIndexOf("! "),cut.lastIndexOf("? "));text=k>maxChars*.5?cut.slice(0,k+1):cut}
  say("Making the voice…");
  var blob=await speak(text,S.voice,function(p){say("Making the voice "+Math.round(p*100)+"%")}),u=url(blob),title=(S.vmode==="write"?prompt:text).slice(0,40);
  LIB.add({kind:"voice",title:title,blob:blob,mime:blob.type,ext:"mp3",text:text});
  out.innerHTML='<audio class="ra" src="'+u+'" controls autoplay></audio><div class="tx">'+esc(text)+'</div><div class="acts"><button type="button" data-r="dl">'+IC.dl+'Download MP3</button><button type="button" data-r="redo">Redo</button></div><div class="st">Saved to your library ✓</div>';
  out.onclick=function(e){var b=e.target.closest("[data-r]");if(!b)return;if(b.dataset.r==="dl")dl(blob,slug(title)+".mp3");else makeVoice(prompt)}
 }catch(er){out.innerHTML='<div class="ph"><span>'+esc(er.message||"Could not make the voice")+'</span></div>'}
 S.busy=false;go.disabled=false}

w.XMM_HUB={open:hubPage,video:videoPage,voice:voicePage};
})();
