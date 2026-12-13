/* v894: video analysis. The models take pictures and text, so a video becomes
   (1) frames in time order on 2 contact sheets and (2) a transcript of its sound (Worker /stt). */
(function(){"use strict";
var d=document,w=window,MAXMB=150,MAXAUDIO=600;
function clock(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function once(el,ev,ms){return new Promise(function(res,rej){
 var t=setTimeout(function(){end(new Error("timeout"))},ms),ok=function(){end()},no=function(){end(new Error("unsupported"))};
 function end(e){clearTimeout(t);el.removeEventListener(ev,ok);el.removeEventListener("error",no);e?rej(e):res()}
 el.addEventListener(ev,ok);el.addEventListener("error",no)})}

async function frames(file){
 var url=URL.createObjectURL(file),v=d.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";
 try{
  var p=once(v,"loadeddata",20000);v.src=url;v.load();
  try{var pl=v.play();if(pl)pl.then(function(){v.pause()},function(){})}catch(e){}
  await p;v.pause();
  if(!isFinite(v.duration)){var dc=once(v,"durationchange",5000);v.currentTime=1e7;await dc.catch(function(){})}
  var dur=isFinite(v.duration)?v.duration:0,W=v.videoWidth,H=v.videoHeight;if(!W||!H)throw new Error("no picture");
  var COLS=3,ROWS=2,PER=COLS*ROWS,N=dur>1?PER*2:1;
  var k=Math.min(1,1536/(W*COLS),1536/(H*ROWS)),cw=Math.max(2,Math.round(W*k)),ch=Math.max(2,Math.round(H*k));
  var sheets=[],c=null,x=null,poster="";
  for(var i=0;i<N;i++){
   var t=N>1?Math.min(dur-.05,dur*(i+.5)/N):0;
   if(Math.abs(v.currentTime-t)>.01){var s=once(v,"seeked",8000);v.currentTime=t;await s}
   if(i%PER===0){c=d.createElement("canvas");c.width=cw*Math.min(COLS,N);c.height=ch*(N>1?ROWS:1);x=c.getContext("2d")}
   var cx=(i%COLS)*cw,cy=Math.floor((i%PER)/COLS)*ch;x.drawImage(v,cx,cy,cw,ch);
   if(!poster){var pc=d.createElement("canvas"),pk=Math.min(1,480/Math.max(W,H));pc.width=Math.round(W*pk);pc.height=Math.round(H*pk);pc.getContext("2d").drawImage(v,0,0,pc.width,pc.height);poster=pc.toDataURL("image/jpeg",.8)}
   var fs=Math.max(14,Math.round(cw/18)),lb=clock(t);x.font="bold "+fs+"px sans-serif";x.textBaseline="top";
   x.fillStyle="rgba(0,0,0,.7)";x.fillRect(cx,cy,x.measureText(lb).width+12,fs+10);x.fillStyle="#fff";x.fillText(lb,cx+6,cy+5);
   if(i%PER===PER-1||i===N-1)sheets.push(c.toDataURL("image/jpeg",.8))}
  return{sheets:sheets,poster:poster,duration:dur}
 }finally{v.removeAttribute("src");v.load();URL.revokeObjectURL(url)}}

function wav(a,rate){var b=new ArrayBuffer(44+a.length*2),v=new DataView(b);
 function s(o,t){for(var i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))}
 s(0,"RIFF");v.setUint32(4,36+a.length*2,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,a.length*2,true);
 for(var i=0;i<a.length;i++){var q=Math.max(-1,Math.min(1,a[i]));v.setInt16(44+i*2,q<0?q*32768:q*32767,true)}
 return new Blob([b],{type:"audio/wav"})}

/* "" = no speech, null = the sound could not be read or transcribed */
async function transcript(file){
 try{
  var OC=w.OfflineAudioContext||w.webkitOfflineAudioContext;if(!OC)return null;
  var ctx=new OC(1,1,16000),data=await file.arrayBuffer();
  var buf=await new Promise(function(res,rej){var r=ctx.decodeAudioData(data,res,rej);if(r&&r.catch)r.catch(rej)});
  var len=Math.min(buf.length,Math.floor(buf.sampleRate*MAXAUDIO)),mono=new Float32Array(len);
  for(var c=0;c<buf.numberOfChannels;c++){var ch=buf.getChannelData(c);for(var i=0;i<len;i++)mono[i]+=ch[i]/buf.numberOfChannels}
  var rate=buf.sampleRate;
  if(rate>16000){var k=rate/16000,out=new Float32Array(Math.floor(len/k));for(var j=0;j<out.length;j++)out[j]=mono[Math.floor(j*k)];mono=out;rate=16000}
  var fd=new FormData();fd.append("file",wav(mono,rate),"a.wav");
  var base=String((w.XMM_CONFIG||{}).GROQ_PROXY||"").replace(/\/+$/,"");
  var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},60000);
  try{var r=await fetch(base+"/stt",{method:"POST",body:fd,signal:ac.signal});if(!r.ok)return null;return String((await r.json()).text||"").trim()}
  finally{clearTimeout(tm)}
 }catch(e){return null}}

w.XMM_VIDEO={
 is:function(f){return /^video\//.test(f.type)||/\.(mp4|m4v|mov|webm|ogv|mkv|3gp)$/i.test(f.name)},
 maxBytes:MAXMB*1e6,maxMB:MAXMB,
 read:async function(file){var f=await frames(file);f.transcript=await transcript(file);return f},
 /* text sent with the frames */
 note:function(a){var t=a.transcript;
  return '[Attached video "'+a.name+'", length '+clock(a.duration)+". The attached pictures include frames taken from this video, in time order (left to right, top to bottom), each stamped with its time. "+
   (t===null?"Its sound could not be read, so judge from the frames only.":t?"Transcript of its sound"+(a.duration>MAXAUDIO?" (first 10 minutes)":"")+":\n"+(t.length>4500?t.slice(0,4500)+"… [cut]":t):"No speech was heard in it.")+"]"}};
})();
