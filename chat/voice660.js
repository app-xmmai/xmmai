/* v660 voice mode UI: rebuilds the look of #vo, keeps all ids/handlers from term.js (hold #vtalk to talk, #vback closes) */
(function(){
"use strict";
var vo=document.getElementById("vo");if(!vo)return;
var S=function(p,w){return '<svg viewBox="0 0 24 24" width="'+(w||26)+'" height="'+(w||26)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var ICO={plus:S('<path d="M12 5v14M5 12h14"/>',34),kb:S('<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9.5 14.5h5"/>',30),mic:S('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',30),x:S('<path d="M6 6l12 12M18 6L6 18"/>',34),spk:S('<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5H4z"/><path d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"/>',26),set:S('<circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/><path d="M10 7h10M4 17h10"/>',26),spkoff:S('<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',26)};
var el=function(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
var time=el("div","v6t","0:00"),pill=el("div","v6p"),cc=el("button",null,'<span class="v6cc">CC</span>'),st=el("button",null,ICO.spk);
cc.setAttribute("aria-label","Captions");st.id="v6snd";
var gb=el("button",null,ICO.set);gb.id="v6set";gb.setAttribute("aria-label","Voice settings");gb.title="Voice settings";pill.append(cc,st,gb);
var bars=el("div","v6b"),B=[];for(var i=0;i<7;i++){var b=document.createElement("i");bars.appendChild(b);B.push(b)}
var bar=el("div","v6bar"),plus=el("button","v6c",ICO.plus),mid=el("div","v6pill"),kb=el("button",null,ICO.kb),talk=document.getElementById("vtalk"),back=document.getElementById("vback");
plus.setAttribute("aria-label","Upload a file");kb.setAttribute("aria-label","Type instead");
talk.innerHTML=ICO.mic;talk.setAttribute("aria-label","Hold to talk");back.innerHTML=ICO.x;back.setAttribute("aria-label","End voice");
mid.append(talk);bar.append(plus,mid,back);
var orb=el("div","v7o",'<i class="v7g"></i><i class="v7r v7r1"></i><i class="v7r v7r2"></i><span class="v7c"></span><svg class="v7k" viewBox="100 100 300 300" aria-hidden="true"><path d="M160 268C140 262 138 215 165 205C160 175 185 160 210 168C215 135 250 115 280 125C305 130 322 148 325 168C355 172 362 215 345 240C335 262 310 276 270 277C230 279 190 275 160 268Z"/><path d="M155 322C200 335 280 336 322 346C348 354 342 386 316 389C300 390 291 384 291 378"/></svg>'),lab=el("div","v7s","Hold the mic to talk"),L=0;
vo.append(time,pill,bars,orb,lab,bar);
/* actions */
orb.style.pointerEvents="auto";orb.style.cursor="pointer";orb.setAttribute("role","button");orb.setAttribute("aria-label","Tap to stop speaking");orb.onclick=function(){try{if(window.XMM_VOICE)XMM_VOICE.stop()}catch(e){}};
plus.onclick=function(){var f=document.getElementById("fi");if(f)f.click()};
kb.onclick=function(){back.click()};              /* closes voice and puts the cursor in the chat box */
cc.onclick=function(){vo.classList.toggle("nocc");cc.classList.toggle("off",vo.classList.contains("nocc"))};
var menu=el("div","v6m");menu.hidden=true;vo.appendChild(menu);
function gnow(){try{return localStorage.getItem("xmm.vgender")==="male"?"male":"female"}catch(e){return"female"}}
function paintMenu(){var g=gnow();menu.innerHTML='<div class="v6mh">AI voice</div><button type="button" data-g="female" class="'+(g==="female"?"on":"")+'">Female voice</button><button type="button" data-g="male" class="'+(g==="male"?"on":"")+'">Male voice</button>'}
gb.onclick=function(e){e.stopPropagation();paintMenu();menu.hidden=!menu.hidden};
menu.onclick=function(e){e.stopPropagation();var b=e.target.closest("button[data-g]");if(!b)return;try{localStorage.setItem("xmm.vgender",b.dataset.g)}catch(x){}paintMenu();var V=window.XMM_VOICE,v=document.getElementById("vsnd");if(V&&(!v||/on/.test(v.textContent))){V.stop();V.speak("Hi, this is how I sound.")}setTimeout(function(){menu.hidden=true},350)};
vo.addEventListener("click",function(){menu.hidden=true});
var vs=document.getElementById("vsnd");
function paintSnd(){var on=!vs||/on/.test(vs.textContent);st.innerHTML=on?ICO.spk:ICO.spkoff;st.classList.toggle("off",!on);st.setAttribute("aria-pressed",String(!on));var l=on?"Mute AI voice":"Unmute AI voice";st.setAttribute("aria-label",l);st.title=l}
st.onclick=function(){window.__xmmAutoMuted=false;if(vs)vs.click();paintSnd()};
if(vs){paintSnd();new MutationObserver(paintSnd).observe(vs,{childList:true,characterData:true,subtree:true})}
var vst=document.getElementById("vst");if(vst&&(!vst.textContent||matchMedia("(hover:none)").matches))vst.textContent="Hold the mic to talk";
/* timer + animation run only while voice is open */
var t0=0,raf=0,lastVa=0,va=document.getElementById("va");
if(va)new MutationObserver(function(){lastVa=performance.now()}).observe(va,{childList:true,characterData:true,subtree:true});
var C=[[0,194,255],[120,170,255],[255,200,245],[170,150,250],[0,180,255],[10,140,255],[30,150,255]];
function mix(a,b,k){return"rgb("+Math.round(a[0]+(b[0]-a[0])*k)+","+Math.round(a[1]+(b[1]-a[1])*k)+","+Math.round(a[2]+(b[2]-a[2])*k)+")"}
function frame(now){
 if(vo.style.display==="none"||!vo.style.display){raf=0;return}
 var s=Math.floor((now-t0)/1000);time.textContent=Math.floor(s/60)+":"+("0"+s%60).slice(-2);
 var t=now/1000,listening=talk.classList.contains("on"),speaking=window.XMM_SPEAKING||(now-lastVa<1400&&!/^(Hold the button|I didn|Allow|No micro|Couldn|This browser)/.test(va.textContent||""));
 var amp=listening?.95:speaking?.8:.22;
 for(var i=0;i<7;i++){
  var w=(Math.sin(t*(listening?7:speaking?5:2)-i*.9)+1)/2,n=listening?Math.random()*.35:0;
  var h=Math.max(30,30+(Math.min(1,w*amp+n))*(listening||speaking?64:26));
  B[i].style.height=h+"px";
  var k=(Math.sin(t*1.3-i*.8)+1)/2,j=Math.floor(k*(C.length-1)),f=k*(C.length-1)-j;
  var c1=mix(C[j],C[Math.min(C.length-1,j+1)],f),c2=mix(C[(j+2)%C.length],C[(j+3)%C.length],f);
  B[i].style.background=h>44?"linear-gradient(180deg,"+c1+","+c2+")":c1;
 }
 var lv=(listening&&window.XMM_VLEVEL!=null)?window.XMM_VLEVEL:listening?0:speaking?.35+.65*Math.abs(Math.sin(t*5.3))*(.6+.4*Math.sin(t*2.1)):0;L+=(lv-L)*(lv>L?.28:.09);orb.style.setProperty("--l",L.toFixed(3));
 var thinking=!listening&&!speaking&&!!(window.XMM_T&&XMM_T.busy);var stt=listening?"listening":speaking?"speaking":thinking?"thinking":"idle";if(vo.dataset.st!==stt){vo.dataset.st=stt;lab.textContent=stt==="listening"?"Listening…":stt==="speaking"?"":stt==="thinking"?"Thinking…":"Hold the mic to talk"}
 raf=requestAnimationFrame(frame)}
function check(){var open=vo.style.display&&vo.style.display!=="none";if(open&&!raf){t0=performance.now();raf=requestAnimationFrame(frame)}}
new MutationObserver(check).observe(vo,{attributes:true,attributeFilter:["style"]});check();
})();
