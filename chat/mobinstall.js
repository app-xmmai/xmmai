/* First-visit install popup on phones/tablets: Install + Skip. Shown once. */
(function(){
var KEY="xmm_pwa_popup";
try{if(localStorage.getItem(KEY))return}catch(e){}
var std=matchMedia("(display-mode:standalone)").matches||navigator.standalone;
var mob=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(matchMedia("(pointer:coarse)").matches&&innerWidth<900);
if(std||!mob)return;
var ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var bip=null;addEventListener("beforeinstallprompt",function(e){bip=e});
function done(){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}var o=document.getElementById("mip");if(!o)return;o.style.opacity="0";o.firstChild.style.transform="translateY(20px) scale(.96)";setTimeout(function(){o.remove()},220)}
function steps(){return ios?'<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow up).</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then open XMM AI from your home screen.</li></ol>':'<ol><li>Open this page in <b>Chrome</b>.</li><li>Tap the menu (three dots) at the top right.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install</b>, then open XMM AI from your home screen.</li></ol>'}
function show(){
if(document.getElementById("mip"))return;
var st=document.createElement("style");st.textContent="#mip{position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);opacity:0;transition:opacity .22s}#mip .c{width:100%;max-width:440px;margin:0 12px calc(12px + env(safe-area-inset-bottom,0px));background:#2a2a2a;color:#ececec;border:1px solid #3a3a3a;border-radius:22px;padding:20px;font:15px/1.5 system-ui,sans-serif;transform:translateY(24px) scale(.96);transition:transform .25s cubic-bezier(.2,.9,.3,1.2)}#mip.on{opacity:1}#mip.on .c{transform:none}#mip h2{margin:0 0 6px;font-size:19px}#mip p{margin:0 0 12px;opacity:.85}#mip ol{margin:0 0 12px;padding-left:20px}#mip li{margin:4px 0}#mip .b{display:flex;gap:10px}#mip button{flex:1;height:46px;border:0;border-radius:14px;font:600 15px system-ui,sans-serif;cursor:pointer}#mip .i{background:#ececec;color:#111}#mip .s{background:#3a3a3a;color:#ececec}";
st.textContent+="#mip .c{box-sizing:border-box;width:min(420px,100%);text-align:center;font:400 15px/1.55 system-ui,sans-serif;letter-spacing:normal}#mip h2{font:600 21px/1.3 system-ui,sans-serif;margin:0 0 8px}#mip ol{text-align:left;padding-left:22px}#mip .b{display:flex;gap:10px;margin-top:16px}#mip .b button{all:unset;box-sizing:border-box;flex:1;display:flex;align-items:center;justify-content:center;height:48px;border-radius:999px;font:600 15px/1 system-ui,sans-serif;white-space:nowrap;cursor:pointer;border:1px solid #444;color:#eee}#mip .b button.i{background:#eee;border-color:#eee;color:#111}";document.head.appendChild(st);
var o=document.createElement("div");o.id="mip";
o.innerHTML='<div class="c" role="dialog" aria-modal="true" aria-label="Install XMM AI"><h2>Install XMM AI</h2><p>Add XMM AI to your home screen to open it like a normal app, full screen and faster.</p><div id="mipx"></div><div class="b"><button class="s" id="mips" type="button">Skip</button><button class="i" id="mipi" type="button">Install</button></div></div>';
document.body.appendChild(o);requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add("on")})});
o.querySelector("#mips").onclick=done;
o.addEventListener("click",function(e){if(e.target===o)done()});
o.querySelector("#mipi").onclick=function(){var p=bip||window.__bip;
 if(p&&p.prompt){p.prompt();if(p.userChoice)p.userChoice.then(done,done);else done();window.__bip=null;bip=null}
 else{o.querySelector("#mipx").innerHTML=steps();o.querySelector("#mipi").textContent="Got it";o.querySelector("#mipi").onclick=done}}}
if(document.readyState==="complete")setTimeout(show,1500);else addEventListener("load",function(){setTimeout(show,1500)});
})();
