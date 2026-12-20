/* xmmgpt v802: Agent Mode popup. Shows ONLY on www.xmm-ai.com, once per visitor. Tapping X removes it for good. */
(function(){
if(location.hostname!=="www.xmm-ai.com")return;
var K="xmm.agpop.v802",gone=false;
try{if(localStorage.getItem(K))return}catch(e){}
try{if(sessionStorage.getItem(K))return}catch(e){}
var css='#x802{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);animation:x802f .25s ease}'+
'#x802 .c{position:relative;width:min(460px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#0b0b0b;color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:26px;box-shadow:0 30px 90px rgba(0,0,0,.6);font-family:Inter,system-ui,sans-serif;animation:x802i .35s cubic-bezier(.2,.9,.3,1.1)}'+
'#x802 .bn{position:relative;overflow:hidden;isolation:isolate;min-height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:28px 20px;background:#05050a}'+
'#x802 .g{position:absolute;left:50%;top:50%;width:150%;aspect-ratio:1;translate:-50% -50%;background:conic-gradient(from 0deg,#7b2ff7,#00d4ff,#1fe08f,#ffd60a,#ff375f,#7b2ff7);filter:blur(70px);opacity:.5;z-index:-1;animation:x802r 16s linear infinite}'+
'#x802 .nw{font:800 11px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;padding:6px 11px;border-radius:99px;background:#fff;color:#0a0a0a}'+
'#x802 .t{font:900 clamp(32px,8vw,48px)/1 Inter,system-ui,sans-serif;letter-spacing:-.03em}'+
'#x802 .s{font-size:15px;line-height:1.4;color:rgba(255,255,255,.82);max-width:24em}'+
'#x802 .b{padding:18px 20px 20px}#x802 .b p{margin:0 0 16px;color:#a9a9a9;font-size:15px;line-height:1.5}'+
'#x802 .r{display:flex;gap:10px;flex-wrap:wrap}#x802 .r a{flex:1;min-width:140px;text-align:center;text-decoration:none;font-weight:700;font-size:15px;padding:12px 14px;border-radius:99px;background:#fff;color:#000}#x802 .r a.o{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2)}'+
'#x802 .x{position:absolute;right:12px;top:12px;z-index:3;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:24px;line-height:1;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
'@keyframes x802f{from{opacity:0}}@keyframes x802i{from{opacity:0;transform:scale(.94) translateY(10px)}}@keyframes x802r{to{rotate:360deg}}'+
'@media(prefers-reduced-motion:reduce){#x802,#x802 .c,#x802 .g{animation:none}}';
function close(){if(gone)return;gone=true;try{localStorage.setItem(K,"1")}catch(e){}try{sessionStorage.setItem(K,"1")}catch(e){}
 var o=document.getElementById("x802");if(o&&o.parentNode)o.parentNode.removeChild(o);var st=document.getElementById("x802s");if(st&&st.parentNode)st.parentNode.removeChild(st);document.removeEventListener("keydown",esc)}
function esc(e){if(e.key==="Escape")close()}
function busy(){return document.getElementById("xwn")||document.getElementById("cine")||document.querySelector(".modal:not([hidden])")}
function show(){if(gone)return;if(busy()){setTimeout(show,800);return}
 var st=document.createElement("style");st.id="x802s";st.textContent=css;document.head.appendChild(st);
 var o=document.createElement("div");o.id="x802";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","New feature: Agent Mode");
 o.innerHTML='<div class="c"><button class="x" type="button" aria-label="Close">\u00d7</button><div class="bn"><div class="g" aria-hidden="true"></div><span class="nw">NEW FEATURE</span><div class="t">Agent Mode</div><div class="s">in Firefox lets you control your tabs with XMM\u00a0AI</div></div><div class="b"><p>Ask xmmgpt to open sites, search, click and type in your Firefox tabs. It asks before anything important and never sees your passwords.</p><div class="r"><a href="/downloads/xmmai-agent-firefox.xpi">Get it for Firefox</a><a class="o" href="https://www.xmm-ai.com/#agent" target="_blank" rel="noopener">Learn more</a></div></div></div>';
 document.body.appendChild(o);
 var x=o.querySelector(".x");
 x.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();close()});
 x.addEventListener("touchend",function(e){e.preventDefault();e.stopPropagation();close()},{passive:false});
 o.querySelectorAll(".r a").forEach(function(a){a.addEventListener("click",close)});
 o.addEventListener("click",function(e){if(e.target===o)close()});
 document.addEventListener("keydown",esc);
 try{x.focus({preventScroll:true})}catch(e){}
}
function go(){setTimeout(show,1800)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
