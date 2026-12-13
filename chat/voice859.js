/* v859 voice mode: Telegram-style recorder bar (red dot, 0:00,00 timer, "Slide to cancel", blue mic).
   Hold the mic to talk, release to send, slide left to exit voice mode.
   Runs on the app's own voice engine (term.js + speech.js: WebAudio WAV -> Whisper), so it works on iPhone Safari and the home-screen app. */
(function(){
"use strict";
if(window.__xv859)return;window.__xv859=1;
var ID="v859",root=null,logEl,stEl,dotEl,tmEl,hintEl,slideEl,micEl,sndEl,barEl;
var startX=0,startT=0,pressed=false,rec=false,exited=false,raf=0,pid=null;
var lastU="",curA=null,PH={"":1,"Listening…":1,"…":1};
var CUT=96;
var CSS="html.xv859-on #vo,html.xv859-on #clVoice,html.xv859-on #x827h,html.xv859-on #x827v,html.xv859-on .cl-vdock{visibility:hidden!important;pointer-events:none!important;opacity:0!important}"+
"#v859{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:#0e0e10;color:#f2f2f4;display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Inter',system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none;touch-action:none}"+
"#v859[hidden]{display:none!important}"+
"#v859 .vh{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(var(--v859-top,env(safe-area-inset-top,0px)) + 10px) max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left))}"+
"#v859 .vb{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.1);background:#1a1a1d;color:#cfcfd4;display:grid;place-items:center;padding:0;cursor:pointer}"+
"#v859 .vb svg{width:20px;height:20px;pointer-events:none}"+
"#v859 .vt{font-size:15px;font-weight:600;letter-spacing:-.01em;flex:1;min-width:0}"+
"#v859 .vp{display:flex;align-items:center;height:44px;padding:0 6px;border-radius:22px;background:#1a1a1d;border:1px solid rgba(255,255,255,.08)}"+
"#v859 .vp button{width:40px;height:40px;border:0;background:none;color:#cfcfd4;display:grid;place-items:center;padding:0;cursor:pointer;border-radius:50%}"+
"#v859 .vp button.off{color:#6d6d74}#v859 .vp svg{width:20px;height:20px;pointer-events:none}"+
"#v859 .vl{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:10px max(14px,env(safe-area-inset-right)) 14px max(14px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:8px;-webkit-user-select:text;user-select:text}"+
"#v859 .vl:before{content:'';flex:1 1 auto}"+
"#v859 .m{max-width:84%;padding:9px 13px 8px;border-radius:18px;font-size:16px;line-height:1.42;word-break:break-word;white-space:pre-wrap}"+
"#v859 .m.u{align-self:flex-end;background:#2b5278;border-bottom-right-radius:5px}"+
"#v859 .m.a{align-self:flex-start;background:#1c1c20;border:1px solid rgba(255,255,255,.07);border-bottom-left-radius:5px}"+
"#v859 .m small{display:block;text-align:right;font-size:11px;opacity:.55;margin-top:2px}"+
"#v859 .m.a.w{opacity:.6}"+
"#v859 .vs{flex:none;text-align:center;font-size:13px;color:#8d8d94;min-height:20px;padding:0 16px 8px}"+
"#v859 .vbar{flex:none;position:relative;display:flex;align-items:center;gap:10px;padding:6px max(12px,env(safe-area-inset-right)) calc(var(--v859-bot,env(safe-area-inset-bottom,0px)) + 12px) max(12px,env(safe-area-inset-left))}"+
"#v859 .vr{flex:1 1 auto;min-width:0;height:56px;border-radius:28px;background:#1a1a1d;display:flex;align-items:center;padding:0 18px;gap:12px;overflow:hidden;position:relative}"+
"#v859 .dot{width:11px;height:11px;border-radius:50%;background:#55555b;flex:none;transition:background .15s}"+
"#v859.rec .dot{background:#ff3b4a;animation:v859p 1s ease-in-out infinite}"+
"@keyframes v859p{50%{opacity:.25}}"+
"#v859 .vtm{font-variant-numeric:tabular-nums;font-size:17px;font-weight:500;color:#9a9aa1;flex:none;min-width:70px}"+
"#v859.rec .vtm{color:#f2f2f4}"+
"#v859 .sl{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;color:#8d8d94;font-size:16px;white-space:nowrap;will-change:transform,opacity}"+
"#v859 .sl svg{width:16px;height:16px;flex:none}"+
"#v859 .hn{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;color:#8d8d94;font-size:16px;padding-left:96px;pointer-events:none}"+
"#v859.rec .hn{display:none}#v859:not(.rec) .sl{display:none}"+
"#v859 .vm{flex:none;width:60px;height:60px;border-radius:50%;border:0;padding:0;background:#3b8cf0;color:#fff;display:grid;place-items:center;cursor:pointer;touch-action:none;position:relative;z-index:2;transition:transform .16s ease,box-shadow .16s ease;-webkit-user-select:none;user-select:none;box-shadow:0 6px 20px rgba(59,140,240,.35)}"+
"#v859 .vm svg{width:28px;height:28px;pointer-events:none}"+
"#v859 .vm,#v859 .vm:active,#v859 .vm:focus{background:#3b8cf0!important;opacity:1!important;filter:none!important;color:#fff!important;outline:0}"+
"#v859.rec .vm{transform:scale(1.34);box-shadow:0 0 0 12px rgba(59,140,240,.18),0 8px 26px rgba(59,140,240,.45)}"+
"#v859 .m .dl{display:none;align-items:center;gap:6px;margin-top:8px;height:32px;padding:0 12px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#e6e6ea;font:500 13px/1 inherit;font-family:inherit;cursor:pointer}"+
"#v859 .m.a:not(.w) .dl{display:inline-flex}#v859 .m .dl svg{width:15px;height:15px}#v859 .m .dl[disabled]{opacity:.55}"+
"@media(max-height:560px){#v859 .vt{display:none}#v859 .vr{height:50px}#v859 .vm{width:54px;height:54px}}";
var I={chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/></svg>',
spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
function $(s){return document.querySelector(s)}
function pad(n,l){n=String(n);while(n.length<l)n="0"+n;return n}
function fmt(ms){var s=Math.floor(ms/1000),c=Math.floor(ms%1000/10);return Math.floor(s/60)+":"+pad(s%60,2)+","+pad(c,2)}
function clock(){var d=new Date(),h=d.getHours(),m=d.getMinutes();return(h%12||12)+":"+pad(m,2)+" "+(h<12?"AM":"PM")}
function holding(){try{return !!(window.XMM_VHOLD&&XMM_VHOLD.holding)}catch(e){return false}}
function build(){
 if(root)return root;
 var st=document.createElement("style");st.id="v859css";st.textContent=CSS;document.head.appendChild(st);
 root=document.createElement("div");root.id=ID;root.hidden=true;root.setAttribute("role","dialog");root.setAttribute("aria-label","Voice mode");
 root.innerHTML='<div class="vh"><button type="button" class="vb" id="v859x" aria-label="Exit voice mode">'+I.chev+'</button><div class="vt">Voice mode</div><div class="vp"><button type="button" id="v859s" aria-label="Sound">'+I.spk+'</button></div></div>'+
 '<div class="vl" id="v859l" aria-live="polite"></div><div class="vs" id="v859t"></div>'+
 '<div class="vbar"><div class="vr"><span class="dot"></span><span class="vtm" id="v859m">0:00,00</span>'+
 '<span class="sl" id="v859sl">'+I.chev+'<span>Slide to cancel</span></span><span class="hn" id="v859h">Hold the mic to talk</span></div>'+
 '<button type="button" class="vm" id="v859b" aria-label="Hold to talk">'+I.mic+'</button></div>';
 document.body.appendChild(root);
 logEl=$("#v859l");stEl=$("#v859t");tmEl=$("#v859m");slideEl=$("#v859sl");micEl=$("#v859b");sndEl=$("#v859s");barEl=root.querySelector(".vbar");
 $("#v859x").addEventListener("click",function(e){e.preventDefault();exit()});
 sndEl.addEventListener("click",function(e){e.preventDefault();var b=$("#vsnd");if(b)b.click();soundUi()});
 /* hold the mic */
 micEl.addEventListener("pointerdown",down);
 micEl.addEventListener("pointermove",move);
 micEl.addEventListener("pointerup",up);
 micEl.addEventListener("pointercancel",up);
 micEl.addEventListener("contextmenu",function(e){e.preventDefault()});
 root.addEventListener("touchmove",function(e){if(!e.target.closest||!e.target.closest(".vl"))e.preventDefault()},{passive:false});
 return root}
function soundUi(){var b=$("#vsnd"),off=b&&/off/i.test(b.textContent||"");sndEl.classList.toggle("off",!!off)}
function down(e){
 if(exited||pressed)return;e.preventDefault();pressed=true;pid=e.pointerId;startX=e.clientX;
 try{micEl.setPointerCapture(e.pointerId)}catch(_){}
 try{window.XMM_VOICE&&XMM_VOICE.unlock()}catch(_){}
 try{XMM_VHOLD.start()}catch(_){}
 sync(true)}
function move(e){
 if(!pressed||e.pointerId!==pid)return;
 var dx=Math.min(0,e.clientX-startX);
 slideEl.style.transform="translateX("+(dx*.6)+"px)";slideEl.style.opacity=String(Math.max(.15,1-Math.abs(dx)/CUT));
 if(dx<=-CUT){try{navigator.vibrate&&navigator.vibrate(18)}catch(_){}pressed=false;exit()}}
function up(e){
 if(!pressed)return;if(e&&e.pointerId!==pid)return;pressed=false;
 try{micEl.releasePointerCapture(pid)}catch(_){}
 slideEl.style.transform="";slideEl.style.opacity="";
 try{XMM_VHOLD.stop()}catch(_){}
 sync(true)}
function sync(force){
 var r=holding()||pressed&&holding();
 if(r&&!rec){rec=true;startT=performance.now();root.classList.add("rec")}
 else if(!r&&rec){rec=false;root.classList.remove("rec");tmEl.textContent="0:00,00";slideEl.style.transform="";slideEl.style.opacity=""}
 if(rec)tmEl.textContent=fmt(performance.now()-startT)}
function loop(){sync();mirror();raf=requestAnimationFrame(loop)}
/* mirror what the voice engine says: your words (#vu), the answer (#va) and the status (#vst) */
function mirror(){
 var u=$("#vu"),a=$("#va"),s=$("#vst");
 if(s){var t=(s.textContent||"").trim();if(t!==stEl.__t){stEl.__t=t;stEl.textContent=/Space key/i.test(t)?"":t}}
 var ut=u?(u.textContent||"").trim():"";
 if(ut&&!PH[ut]&&ut!==lastU){lastU=ut;add("u",ut);curA=add("a","…");curA.classList.add("w")}
 var at=a?(a.textContent||"").trim():"";
 if(curA&&at&&at!==curA.__t){curA.__t=at;curA.firstChild.nodeValue=at;curA.classList.remove("w");logEl.scrollTop=logEl.scrollHeight}
 else if(!curA&&at&&at!==logEl.__n){logEl.__n=at;/* notices like "I didn't hear anything" */stEl.textContent=at}
 soundUi()}
function add(k,t){var d=document.createElement("div");d.className="m "+k;d.appendChild(document.createTextNode(t));
 if(k==="a"){var b=document.createElement("button");b.type="button";b.className="dl";b.innerHTML=I.dl+"<span>Download</span>";
  b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var txt=d.firstChild.nodeValue||"";if(!txt||!window.XMM_VOICE||b.disabled)return;
   b.disabled=true;b.lastChild.textContent="Preparing";XMM_VOICE.download(txt,"xmm-ai-voice").then(function(){b.lastChild.textContent="Download"},function(){b.lastChild.textContent="Failed, tap to retry"}).then(function(){b.disabled=false})});
  d.appendChild(b)}
 var s=document.createElement("small");s.textContent=clock();d.appendChild(s);logEl.appendChild(d);logEl.scrollTop=logEl.scrollHeight;return d}
function open(){
 build();exited=false;pressed=false;rec=false;lastU="";curA=null;logEl.innerHTML="";stEl.textContent="";stEl.__t="";logEl.__n="";
 root.classList.remove("rec");root.hidden=false;document.documentElement.classList.add("xv859-on");
 try{if(window.XMM_T&&XMM_T.voiceOn)XMM_T.voiceOn()}catch(e){}
 try{var u=$("#vu"),a=$("#va");if(u)u.textContent="";if(a)a.textContent=""}catch(e){}
 soundUi();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function exit(){
 if(exited&&root&&root.hidden)return;exited=true;pressed=false;rec=false;
 cancelAnimationFrame(raf);raf=0;
 try{var b=$("#vback");if(b)b.click()}catch(e){}
 try{window.XMM_VOICE&&XMM_VOICE.stop()}catch(e){}
 if(root){root.hidden=true;root.classList.remove("rec")}
 document.documentElement.classList.remove("xv859-on")}
/* every old voice button now opens this screen */
var SEL="#gWave,#x815v,#k79v,#vbtn,.k79v,[aria-label='Voice mode'],[data-act='voice']";
window.addEventListener("click",function(e){
 var t=e.target.closest&&e.target.closest(SEL);if(!t||t.closest("#"+ID))return;
 e.preventDefault();e.stopImmediatePropagation();open()},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&root&&!root.hidden)exit()});
window.XMM_V859={open:open,exit:exit};
})();
