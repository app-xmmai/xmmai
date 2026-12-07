/* XMM AI v607: every link to xllm-pwa.xmm-ai.com first asks "Install the app?"; also the Download platform picker. */
(function(){
"use strict";
if(window.__xmmPrompt)return;window.__xmmPrompt=1;
var UA=navigator.userAgent||"";
if(/XMMAI-Desktop/.test(UA))return;
var css=document.createElement("style");
css.textContent=".xdm{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.65);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}"
+".xdm.on{display:flex}"
+".xdb{width:100%;max-width:420px;background:#201f1e;color:#f0eee6;border:1px solid #4a4946;border-radius:16px;padding:22px;box-shadow:0 24px 70px rgba(0,0,0,.6)}"
+".xdb h3{font-size:18px;margin:0 0 4px}.xdb p{color:#8f8d86;font-size:13px;margin:0 0 16px}"
+".xdg{display:grid;grid-template-columns:1fr 1fr;gap:10px}"
+".xdo{display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 8px;border:1px dashed #d97757;border-radius:12px;background:transparent;color:#f0eee6;font:700 14px system-ui,sans-serif;cursor:pointer;text-decoration:none}"
+".xdo span{font-size:11px;font-weight:400;color:#8f8d86}.xdo:hover{background:#d97757;color:#1f1e1d}.xdo:hover span{color:#1f1e1d}"
+".xdp{display:block;width:100%;height:44px;border-radius:10px;border:1px solid #d97757;background:#d97757;color:#1f1e1d;font:700 14px system-ui,sans-serif;cursor:pointer;margin-bottom:10px}"
+".xdx{display:block;width:100%;height:40px;border-radius:10px;border:1px solid #4a4946;background:transparent;color:#8f8d86;font:14px system-ui,sans-serif;cursor:pointer;margin-top:10px}"
+".xdp+.xdx{margin-top:0}"
+".xds{list-style:none;counter-reset:s;margin:0}.xds li{counter-increment:s;position:relative;padding:10px 0 10px 34px;font-size:14px;border-bottom:1px solid #4a4946}"
+".xds li:before{content:counter(s);position:absolute;left:0;top:9px;width:24px;height:24px;border-radius:50%;background:#d97757;color:#1f1e1d;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center}"
+".xds a{color:#d97757;text-decoration:underline}";
document.head.appendChild(css);
var m=document.createElement("div");m.className="xdm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
var b=document.createElement("div");b.className="xdb";m.appendChild(b);
document.body.appendChild(m);
var go=null;
function close(){m.classList.remove("on");go=null}
function ask(href,blank){
 go={href:href,blank:blank};
 b.innerHTML='<h3>Install the XMM AI app?</h3><p>Get the app, or keep going in your browser.</p>'
 +'<button class="xdp" type="button" data-a="install">Install app</button>'
 +'<button class="xdx" type="button" data-a="browser">No thanks, continue in browser</button>';
 m.classList.add("on")}
function pick(){
 b.innerHTML='<h3>Download XMM AI</h3><p>Which platform?</p><div class="xdg">'
 +'<button class="xdo" type="button" data-a="ios">iOS<span>Install as PWA</span></button>'
 +'<a class="xdo" href="/downloads/XMM-AI-Setup.exe" download>Windows<span>.exe</span></a>'
 +'<a class="xdo" href="/downloads/xmmai_6.0.0_all.deb" download>Linux<span>.deb</span></a>'
 +'<a class="xdo" href="/downloads/xmmai.apk" download>Android<span>.apk</span></a></div>'
 +'<button class="xdx" type="button" data-a="close">Close</button>';
 m.classList.add("on")}
function ios(){
 b.innerHTML='<h3>Install on iOS</h3><p>Install XMM AI as a PWA:</p><ol class="xds">'
 +'<li>Go to <b>xllm-pwa.xmm-ai.com</b></li><li>Tap <b>Share</b></li><li>Tap <b>Add to Home Screen</b></li></ol>'
 +'<button class="xdx" type="button" data-a="back">Back</button>'}
document.addEventListener("click",function(e){
 var t=e.target.closest("[data-a]");
 if(t&&m.contains(t)){
  var a=t.getAttribute("data-a");
  if(a==="install")pick();
  else if(a==="ios")ios();
  else if(a==="back")pick();
  else if(a==="close")close();
  else if(a==="browser"){var g=go;close();if(g){if(g.blank)window.open(g.href,"_blank","noopener");else location.href=g.href}}
  return}
 if(e.target===m){close();return}
 var d=e.target.closest("[data-dl]");
 if(d){e.preventDefault();pick();return}
 var l=e.target.closest("a[href]");
 if(!l||m.contains(l)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
 var h=l.href||"";
 if(/^https?:\/\/xllm-pwa\.xmm-ai\.com(\/|\?|#|$)/i.test(h)){
  e.preventDefault();ask(h,l.target==="_blank")}
},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
})();
