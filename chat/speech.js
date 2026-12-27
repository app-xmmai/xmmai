/* v672 speech: the AI talks (browser voice, free online voice as backup) and the mic works on iOS 16 / old Safari / Firefox.
   Mic = raw audio recorded to WAV with WebAudio, transcribed by Whisper through the site's own Worker. Nothing to download. */
(function(){
"use strict";
var AC=window.AudioContext||window.webkitAudioContext,syn=window.speechSynthesis;
function base(){return String((window.XMM_CONFIG||{}).API_PROXY||"").replace(/\/+$/,"")}

/* ---------- speaking ---------- */
var player=new Audio(),job=0,unlocked=false;player.preload="auto";
function wav(samples,rate){var n=samples.length,v=new DataView(new ArrayBuffer(44+n*2)),w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var s=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}
 return new Blob([v.buffer],{type:"audio/wav"})}
/* iOS only lets a page make sound after a tap: call this from inside one */
function unlock(){if(unlocked)return;unlocked=true;
 try{if(syn){var u=new SpeechSynthesisUtterance(" ");u.volume=0;syn.speak(u)}}catch(e){}
 try{player.src=URL.createObjectURL(wav(new Float32Array(400),8000));var p=player.play();if(p)p.catch(function(){unlocked=false})}catch(e){}}
function clean(t){return String(t).replace(/```[^\n]*\n?/g," ").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/https?:\/\/\S+/g," ").replace(/[*_#>`|~]/g,"").replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F]/g," ").replace(/\s+/g," ").trim()}
function langOf(t){if(/[؀-ۿ]/.test(t))return/[پچژگ]/.test(t)||/^fa/i.test(navigator.language||"")?"fa":"ar";if(/[Ѐ-ӿ]/.test(t))return"ru";if(/[぀-ヿ]/.test(t))return"ja";if(/[一-鿿]/.test(t))return"zh-CN";var n=(navigator.language||"en").slice(0,2);return/^(es|de|fr|it|pt|tr)$/.test(n)?n:"en"}
function chunks(t,max){var out=[],cur="";(t.match(/[^.!?؟。\n]+[.!?؟。]*\s*/g)||[t]).forEach(function(s){while(s.length>max){var k=s.lastIndexOf(" ",max);if(k<40)k=max;if(cur){out.push(cur);cur=""}out.push(s.slice(0,k));s=s.slice(k)}if((cur+s).length>max){out.push(cur);cur=s}else cur+=s});if(cur.trim())out.push(cur);return out.filter(function(x){return x.trim()})}
function gender(){try{return localStorage.getItem("xmm.vgender")==="male"?"male":"female"}catch(e){return"female"}}
var FEM=/aria|jenny|samantha|ava\b|allison|zira|susan|karen|serena|moira|tessa|victoria|zoe|emma|libby|sonia|female|nova|joanna|michelle|sara|catherine|hazel|google us english/i,MALE=/guy|davis|daniel|alex\b|\btom\b|fred|david|mark\b|aaron|ryan|brian|christopher|eric|roger|george|james|oliver|arthur|\bmale\b|steffan/i;
function voiceFor(l){var v=syn?syn.getVoices():[],p=l.slice(0,2).toLowerCase(),g=gender(),want=g==="male"?MALE:FEM,not=g==="male"?FEM:MALE,m=v.filter(function(x){return String(x.lang).toLowerCase().indexOf(p)===0});
 function sc(x){var n=x.name||"",s=0;if(/natural|neural|online/i.test(n))s+=100;else if(/premium|enhanced|siri/i.test(n))s+=60;else if(/google/i.test(n))s+=40;if(x.default)s+=5;if(/en[-_]US/i.test(x.lang))s+=4;if(want.test(n))s+=50;if(not.test(n)&&!want.test(n))s-=80;return s}
 m.sort(function(a,b){return sc(b)-sc(a)});return m[0]||null}
function done(id){if(id===job){window.XMM_SPEAKING=false}}
/* backup: free online voice, nothing to install */
function online(list,l,id,i){if(id!==job)return;if(i>=list.length)return done(id);
 var q="tl="+encodeURIComponent(l)+"&q="+encodeURIComponent(list[i].trim());
 var urls=[base()+"/tts?"+q,"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&"+q],k=0;
 function next(){if(id!==job)return;if(k>=urls.length){done(id);var s=document.getElementById("vst");if(s)s.textContent="No voice is available for this reply.";return}
  var failed=false,fail=function(){if(failed)return;failed=true;k++;next()};
  player.onended=function(){online(list,l,id,i+1)};player.onerror=fail;player.src=urls[k];var p=player.play();if(p)p.catch(fail)}
 next()}
function native(text,l,v,id){var list=chunks(text,170),i=0,started=false;
 function step(){if(id!==job)return;if(i>=list.length)return done(id);var u=new SpeechSynthesisUtterance(list[i]);u.lang=v?v.lang:l;if(v)u.voice=v;u.rate=.98;var gm=gender()==="male",isM=!!(v&&MALE.test(v.name||"")),isF=!!(v&&FEM.test(v.name||""));u.pitch=gm?(isM?1:.8):(isM&&!isF?1.25:1);
  u.onstart=function(){started=true};u.onend=function(){started=true;i++;step()};
  u.onerror=function(e){if(id!==job||/interrupted|canceled/.test(e.error||""))return;job++;online(chunks(text,190),l,job,0)};
  window.__xmmUtter=u;syn.speak(u)}
 step();
 setTimeout(function(){if(id===job&&!started&&!syn.speaking){syn.cancel();job++;window.XMM_SPEAKING=true;online(chunks(text,190),l,job,0)}},2500)}
function tts(c,l){return fetch(base()+"/tts?tl="+encodeURIComponent(l)+"&q="+encodeURIComponent(c.trim())).then(function(r){if(!r.ok)throw new Error("voice "+r.status);return r.blob()})}
function speak(raw){stop();var t=clean(raw).slice(0,6000);if(!t)return;var l=langOf(t),id=++job,list=chunks(t,180),i=0;window.XMM_SPEAKING=true;
 function get(k){return k<list.length?tts(list[k],l):null}
 var cur=get(0);
 function backup(){if(id!==job)return;var rest=list.slice(i).join(" ");job++;var nid=job;try{player.onended=player.onerror=null;player.pause()}catch(e){}
  if(syn&&window.SpeechSynthesisUtterance)native(rest,l,voiceFor(l),nid);else done(nid)}
 function step(){if(id!==job)return;if(i>=list.length)return done(id);var p=cur;cur=get(i+1);
  p.then(function(b){if(id!==job)return;var u=URL.createObjectURL(b);
   player.onended=function(){try{URL.revokeObjectURL(u)}catch(e){}i++;step()};player.onerror=backup;player.src=u;var pp=player.play();if(pp)pp.catch(backup)}).catch(backup)}
 step()}
/* same voice as speak(), saved as one mp3 file */
function audio(raw,lang){var t=clean(raw).slice(0,6000),l=lang||langOf(t),list=chunks(t,180),out=[];if(!t)return Promise.reject(new Error("nothing to say"));
 return list.reduce(function(p,c){return p.then(function(){return tts(c,l).then(function(b){out.push(b)})})},Promise.resolve()).then(function(){return new Blob(out,{type:"audio/mpeg"})})}
function download(raw,name){return audio(raw).then(function(b){var a=document.createElement("a"),u=URL.createObjectURL(b);a.href=u;a.download=(name||"xmm-ai-voice")+".mp3";document.body.appendChild(a);a.click();setTimeout(function(){try{URL.revokeObjectURL(u)}catch(e){}a.remove()},4000);return true})}
function stop(){job++;window.XMM_SPEAKING=false;try{syn&&syn.cancel()}catch(e){}try{player.onended=player.onerror=null;player.pause()}catch(e){}}
if(syn){try{syn.getVoices();syn.onvoiceschanged=function(){syn.getVoices()}}catch(e){}}

/* ---------- listening ---------- */
function getMic(){var md=navigator.mediaDevices,c={audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false};
 if(md&&md.getUserMedia)return md.getUserMedia(c).catch(function(e){if(e&&/Overconstrained|Constraint|TypeError/i.test(e.name||""))return md.getUserMedia({audio:true});throw e});
 var g=navigator.getUserMedia||navigator.webkitGetUserMedia||navigator.mozGetUserMedia;
 if(!g)return null;return new Promise(function(a,b){g.call(navigator,{audio:true},a,b)})}
/* ask for the microphone right when voice mode opens (inside the tap), so the permission box always shows */
var micOK=false;
function askMic(){if(micOK)return Promise.resolve(true);var p=getMic();if(!p)return Promise.reject(new Error("no mic"));
 try{if(!ctx||ctx.state==="closed")ctx=new AC();if(ctx.resume)ctx.resume()}catch(e){}
 return p.then(function(s){try{s.getTracks().forEach(function(t){t.stop()})}catch(e){}micOK=true;return true})}
var ctx=null;
var canRecord=!!(AC&&((navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)||navigator.getUserMedia||navigator.webkitGetUserMedia||navigator.mozGetUserMedia));
/* start(): call from the tap itself. Returns {ready:Promise, stop():Promise<text>, cancel()} */
function listen(){
 if(!ctx||ctx.state==="closed")ctx=new AC();if(ctx.resume)try{ctx.resume()}catch(e){}
 var bufs=[],len=0,stream=null,src=null,node=null,mute=null,dead=false,rate=ctx.sampleRate;
 function end(){dead=true;window.XMM_VLEVEL=null;try{node&&(node.onaudioprocess=null,node.disconnect());src&&src.disconnect();mute&&mute.disconnect()}catch(e){}if(stream)stream.getTracks().forEach(function(t){t.stop()});stream=null}
 var ready=getMic().then(function(s){if(dead){s.getTracks().forEach(function(t){t.stop()});return false}stream=s;
  src=ctx.createMediaStreamSource(s);node=ctx.createScriptProcessor(2048,1,1);mute=ctx.createGain();mute.gain.value=0;
  node.onaudioprocess=function(e){if(len>rate*60)return;var d=new Float32Array(e.inputBuffer.getChannelData(0));bufs.push(d);len+=d.length;var q=0;for(var i=0;i<d.length;i++)q+=d[i]*d[i];window.XMM_VLEVEL=Math.min(1,Math.sqrt(q/d.length)*9)};
  src.connect(node);node.connect(mute);mute.connect(ctx.destination);return true});
 function finish(){var live=!!stream;end();if(!live)return Promise.reject(new Error("the mic was still starting, hold again"));if(len<rate*.35)return Promise.resolve("");
   var all=new Float32Array(len),o=0;bufs.forEach(function(b){all.set(b,o);o+=b.length});
   var k=rate/16000,out=all;if(k>1){out=new Float32Array(Math.floor(len/k));for(var i=0;i<out.length;i++){var a=Math.floor(i*k),b=Math.min(len,Math.floor((i+1)*k)),sum=0;for(var j=a;j<b;j++)sum+=all[j];out[i]=sum/Math.max(1,b-a)}}
   var wb=wav(out,k>1?16000:rate);
   function stt(lang){var fd=new FormData();fd.append("file",wb,"a.wav");if(lang)fd.append("language",lang);return fetch(base()+"/stt",{method:"POST",body:fd}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error((j.error&&j.error.message)||("HTTP "+r.status));return String(j.text||"").trim()})})}
   /* always try English first; the free-detect copy only decides if it was really another language */
   var en=stt("en"),auto=stt("").catch(function(){return null});window.__xmmForeign=false;
   return en.then(function(et){return auto.then(function(at){var f=!!(at&&window.XMM_V675&&XMM_V675.foreign(at,et));window.__xmmForeign=f;return f?at:et})})}
 /* record a short tail after release so the last word is not cut off */
 return{ready:ready,cancel:end,stop:function(){return new Promise(function(r){setTimeout(r,stream?220:0)}).then(finish)}}}
window.XMM_VOICE={askMic:askMic,gender:gender,speak:speak,stop:stop,audio:audio,download:download,unlock:unlock,listen:listen,canRecord:canRecord};
["touchend","mousedown"].forEach(function(t){document.addEventListener(t,function(e){if(e.target.closest&&e.target.closest("#vbtn,#vo"))unlock()},true)});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#vbtn"))unlock()},true);
})();
