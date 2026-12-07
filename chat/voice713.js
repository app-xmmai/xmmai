/* v714 hands-free voice: just talk. After 1.2 s of silence your words are sent, the AI answers, then it listens again.
   Talk over the AI to interrupt it. Needs window.XMM_VHOLD (term.js) and #vo (voice660.js). Toggle with the "Auto" button. */
(function(){"use strict";
var vo=document.getElementById("vo");if(!vo)return;
var SIL=1200,KEY="xmm.vhf";
function on(){try{return localStorage.getItem(KEY)!=="0"}catch(e){return true}}
var hf=on(),stream=null,ac=null,an=null,buf=null,timer=0,raf=0,lv=0,floor=.01,heard=false,lastV=0,auto=false,cool=0,failUntil=0,loud=0,orb=null;
var pill=vo.querySelector(".v6p"),btn=document.createElement("button");btn.id="v7hf";btn.type="button";btn.setAttribute("aria-label","Hands-free");btn.title="Hands-free on/off";
btn.innerHTML='<span class="v7hl">Auto</span>';if(pill)pill.insertBefore(btn,pill.firstChild);
function paintBtn(){btn.classList.toggle("off",!hf);vo.classList.toggle("hf",hf)}paintBtn();
btn.onclick=function(e){e.stopPropagation();hf=!hf;try{localStorage.setItem(KEY,hf?"1":"0")}catch(x){}paintBtn();if(hf)begin();else{end(false);window.XMM_VLEVEL=null}};
function isOpen(){return vo.style.display&&vo.style.display!=="none"}
function T(){return window.XMM_T||{}}
function begin(){if(stream||!hf||!isOpen())return;
 var M=navigator.mediaDevices;if(!M||!M.getUserMedia)return;
 M.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){
  if(!isOpen()||!hf){s.getTracks().forEach(function(t){t.stop()});return}
  stream=s;var A=window.AudioContext||window.webkitAudioContext;ac=new A();if(ac.resume)ac.resume();
  var src=ac.createMediaStreamSource(s);an=ac.createAnalyser();an.fftSize=1024;src.connect(an);buf=new Float32Array(an.fftSize);
  timer=setInterval(tick,50);orb=vo.querySelector(".v7c");if(!raf)raf=requestAnimationFrame(anim)
 }).catch(function(){failUntil=Date.now()+8000})}
function end(stopRec){clearInterval(timer);timer=0;if(raf){cancelAnimationFrame(raf);raf=0}
 try{stream&&stream.getTracks().forEach(function(t){t.stop()})}catch(e){}stream=null;
 try{ac&&ac.close()}catch(e){}ac=null;an=null;heard=false;auto=false;window.XMM_VLEVEL=null;vo.style.removeProperty("--vg");
 if(stopRec&&window.XMM_VHOLD&&XMM_VHOLD.holding)try{XMM_VHOLD.stop()}catch(e){}}
function rms(){an.getFloatTimeDomainData(buf);var s=0;for(var i=0;i<buf.length;i++)s+=buf[i]*buf[i];return Math.sqrt(s/buf.length)}
function tick(){if(!an||!isOpen()){return}
 var now=Date.now(),r=rms(),H=window.XMM_VHOLD,t=T(),speaking=!!window.XMM_SPEAKING,busy=!!t.busy,holding=!!(H&&H.holding);
 var thr=Math.max(.02,floor*2.6+.012);
 if(!holding&&!speaking)floor=floor*.97+Math.min(r,.08)*.03;
 lv+=(Math.min(1,r*16)-lv)*.5;
 if(speaking){cool=now+700;
  /* talk over the AI to stop it */
  if(r>Math.max(.11,floor*6)){loud+=50;if(loud>=300){loud=0;try{XMM_VOICE.stop()}catch(e){}}}else loud=0;return}
 loud=0;
 if(busy){return}
 if(!holding){if(now<cool||now<failUntil)return;
  if(H){H.start();if(H.holding){auto=true;heard=false;lastV=now}else failUntil=now+3000}
  return}
 if(!auto)return;                       /* the person is holding the button themselves */
 if(r>thr){heard=true;lastV=now}
 else if(heard&&now-lastV>=SIL){heard=false;auto=false;cool=now+400;try{H.stop()}catch(e){}}}
function anim(now){raf=requestAnimationFrame(anim);
 var t=now/1000,sp=!!window.XMM_SPEAKING,listening=!!(window.XMM_VHOLD&&XMM_VHOLD.holding);
 if(listening)window.XMM_VLEVEL=lv;else if(!sp)window.XMM_VLEVEL=null;
 var L=listening?lv:sp?.35+.5*Math.abs(Math.sin(t*5.1)):0,k=.5+L;
 vo.style.setProperty("--sx",(Math.sin(t*1.7)*10*k).toFixed(1)+"px");
 vo.style.setProperty("--sy",(Math.cos(t*1.3)*8*k).toFixed(1)+"px");
 vo.style.setProperty("--vg",(.35+L*.65).toFixed(2))}
new MutationObserver(function(){if(isOpen()){if(hf){begin();setTimeout(function(){var a=document.getElementById("va");if(a&&/^Hold the button/.test(a.textContent))a.textContent="Just start talking."},60)}}else end(true)}).observe(vo,{attributes:true,attributeFilter:["style"]});
document.addEventListener("visibilitychange",function(){if(document.hidden&&stream)end(true);else if(!document.hidden&&isOpen()&&hf)begin()});
if(isOpen()&&hf)begin();
})();
