/* XMM AI v600: desktop bridge (Linux .deb / Windows .exe). Local vision models, AI terminal control. */
(function(){"use strict";
var N=window.xmmaiNative,CFG=window.XMM_CONFIG||{},LS=localStorage,LOCAL=null,of=window.fetch.bind(window);
var css=document.createElement("style");css.textContent=".v3-model{display:none!important}"+
"#xlm{margin-top:10px;width:100%;padding:12px;border-radius:14px;border:1px solid #fff3;background:#fff1;color:#fff;font:inherit;cursor:pointer;transition:transform .2s,background .2s}#xlm:hover{background:#fff2;transform:translateY(-1px)}"+
"#xcode{position:fixed;right:14px;bottom:86px;z-index:9998;padding:8px 14px;border-radius:999px;border:1px solid #fff3;background:#000a;color:#fff;font:600 13px system-ui;cursor:pointer;transition:all .25s}#xcode.on{background:#1f9d55;border-color:#1f9d55}"+
"#xmd{position:fixed;inset:0;z-index:99999;background:#000b;display:flex;align-items:center;justify-content:center;animation:xf .25s}@keyframes xf{from{opacity:0}}"+
"#xmd .w{background:#141414;color:#fff;border-radius:20px;width:min(560px,94vw);max-height:84vh;overflow:auto;padding:20px;font:14px system-ui;animation:xu .3s}@keyframes xu{from{transform:translateY(16px);opacity:0}}"+
"#xmd h2{margin:0 0 4px;font-size:20px}#xmd .r{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid #fff2}#xmd .r b{flex:1}#xmd .r small{opacity:.6;display:block;font-weight:400}"+
"#xmd button{border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#000;font:600 13px system-ui;cursor:pointer}#xmd button.g{background:#333;color:#fff}#xmd progress{width:100%}";
document.head.appendChild(css);
var CALL=function(){return N.call.apply(N,arguments)};
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
/* route chat to the local model when one is active */
window.fetch=function(u,o){try{if(LOCAL&&typeof u==="string"&&CFG.GROQ_PROXY&&u.indexOf(CFG.GROQ_PROXY)===0&&o&&o.body){var b=JSON.parse(o.body);b.model="local";return of(LOCAL,Object.assign({},o,{body:JSON.stringify(b)}))}}catch(e){}return of(u,o)};
function gb(n){return(n/1073741824).toFixed(2)+" GB"}
function dialog(){
 if(!N){location.href="/chat/?install=1";alert("Install the XMM AI desktop app (Windows .exe or Linux .deb) to run local models.");return}
 var d=document.createElement("div");d.id="xmd";d.innerHTML='<div class="w"><h2>Install local model</h2><div class="m" style="opacity:.65;margin-bottom:8px">Vision models that run offline on this computer.</div><div class="l"></div><div style="text-align:right;margin-top:12px"><button class="g x">Close</button></div></div>';
 document.body.appendChild(d);var L=d.querySelector(".l"),t;
 d.querySelector(".x").onclick=function(){clearInterval(t);d.remove()};
 function draw(s){
  d.querySelector(".m").textContent="Vision models that run offline on this computer."+(s.ir?" Using Iran-friendly mirror first.":"");
  L.innerHTML=s.models.map(function(m){var st=s.state[m.id]||{},inst=s.installed.indexOf(m.id)>-1,act=s.active===m.id,b="";
   if(st.state==="downloading")b='<button data-a="pause" data-i="'+m.id+'">Pause</button><button class="g" data-a="cancel" data-i="'+m.id+'">Cancel</button>';
   else if(st.state==="paused")b='<button data-a="resume" data-i="'+m.id+'">Resume</button><button class="g" data-a="cancel" data-i="'+m.id+'">Cancel</button>';
   else if(inst)b=(act?'<button class="g" disabled>In use</button>':'<button data-a="use" data-i="'+m.id+'">Use</button>')+'<button class="g" data-a="cancel" data-i="'+m.id+'">Delete</button>';
   else b='<button data-a="start" data-i="'+m.id+'">Download</button>';
   var p=(st.state==="downloading"||st.state==="paused")&&st.total?'<progress value="'+st.done+'" max="'+st.total+'"></progress><small>'+gb(st.done)+" / "+gb(st.total)+'</small>':"";
   return'<div class="r" style="flex-wrap:wrap"><b>'+esc(m.name)+'<small>'+esc(m.size)+(st.state==="error"?" · failed, tap Download to retry":"")+'</small></b>'+b+(p?'<div style="width:100%">'+p+'</div>':"")+'</div>'}).join("")}
 function tick(){CALL("state").then(draw).catch(function(){})}
 L.onclick=function(e){var a=e.target.getAttribute&&e.target.getAttribute("data-a");if(!a)return;var i=e.target.getAttribute("data-i");
  if(a==="use"){e.target.textContent="Starting...";CALL("use",i).then(function(u){LOCAL=u;LS.setItem("xmm.local",i);tick()}).catch(function(x){alert(x)})}
  else CALL(a,i).then(tick)};
 tick();t=setInterval(tick,1000)}
/* login button */
function addLoginBtn(){var f=document.querySelector("#xg .fi");if(!f||document.getElementById("xlm"))return;
 var b=document.createElement("button");b.type="button";b.id="xlm";b.textContent="Install local model";b.onclick=dialog;f.insertBefore(b,f.querySelector(".tm"))}
/* AI terminal control */
var on=LS.getItem("xmm.aiTerm")==="1";
window.XMM_AGENT_HINT=function(){return on&&N?"\n\nCOMPUTER CONTROL IS ON. You may run actions on the user's computer. Put each action in a fenced code block with language xmm containing one JSON object: {\"run\":\"shell command\"} or {\"open\":\"app command\"} or {\"win\":\"close|maximize|minimize|focus\",\"title\":\"window title\"}. Linux (X11 and Wayland apps) and Windows are supported. One action per block. Do not claim success until the user shows you the output.":""};
function codeBtn(){if(!N||document.getElementById("xcode")||!document.getElementById("xg")&&!document.body)return;
 var b=document.createElement("button");b.id="xcode";b.textContent="Code";if(on)b.className="on";
 b.onclick=function(){if(!on&&!confirm("Let the AI run commands, open apps and control windows on this computer? You will be asked to confirm every action."))return;on=!on;LS.setItem("xmm.aiTerm",on?"1":"0");b.className=on?"on":""};
 document.body.appendChild(b)}
var tm;function scan(){if(!on||!N)return;[].forEach.call(document.querySelectorAll("pre"),function(p){if(p.getAttribute("data-xx"))return;var s=p.textContent.trim(),j;
 if(!/^\{\s*"(run|open|win)"/.test(s))return;try{j=JSON.parse(s)}catch(e){return}p.setAttribute("data-xx","1");
 var o=document.createElement("div");o.style.cssText="font:12px monospace;opacity:.8;white-space:pre-wrap;margin:6px 0";p.after(o);
 if(!confirm("Allow the AI to do this?\n\n"+s)){o.textContent="Blocked.";return}
 (j.run?CALL("run",j.run):j.open?CALL("open",j.open):CALL("win",j.win,j.title||"")).then(function(r){o.textContent=String(r)}).catch(function(e){o.textContent="Error: "+e})})}
new MutationObserver(function(){addLoginBtn();clearTimeout(tm);tm=setTimeout(scan,1500)}).observe(document.documentElement,{childList:true,subtree:true});
addLoginBtn();
if(document.body)codeBtn();else document.addEventListener("DOMContentLoaded",codeBtn);
var sv=LS.getItem("xmm.local");if(N&&sv)CALL("use",sv).then(function(u){LOCAL=u}).catch(function(){});
window.XMM_LOCAL_MODELS=dialog;
})();
