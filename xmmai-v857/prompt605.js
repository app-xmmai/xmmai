/* XMM AI v607: every link to xllm.xmm-ai.com first asks "Install the app?"; also the Download platform picker. */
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
var HOW={
 ios:["iPhone / iPad",["Open <b>xllm.xmm-ai.com</b> in <b>Safari</b>","Tap the <b>Share</b> button","Tap <b>Add to Home Screen</b>, then <b>Add</b>"]],
 android:["Android",["Open <b>xllm.xmm-ai.com</b> in <b>Chrome</b>","Tap the <b>\u22EE</b> menu (top right)","Tap <b>Install app</b> (or <b>Add to Home screen</b>)"]],
 pc:["Computer",["Open <b>xllm.xmm-ai.com</b> in <b>Chrome, Edge or Brave</b>","Click the <b>install icon</b> at the right end of the address bar","Click <b>Install</b>"]]};
function myOS(){var ios=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);return ios?"ios":/Android/.test(UA)?"android":"pc"}
function pick(os){
 os=HOW[os]?os:myOS();var h=HOW[os];
 b.innerHTML='<h3>Install XMM AI</h3><p>Go to <b>xllm.xmm-ai.com</b> and do what it shows:</p><ol class="xds">'
 +h[1].map(function(x){return'<li>'+x+'</li>'}).join("")+'</ol>'
 +'<div class="xdg" style="margin:14px 0 0">'+Object.keys(HOW).map(function(k){return'<button class="xdo" type="button" data-a="os" data-os="'+k+'" style="padding:8px 4px;font-size:12px'+(k===os?';background:#d97757;color:#1f1e1d':'')+'">'+HOW[k][0]+'</button>'}).join("").replace(/<button/g,'<button')+'</div>'
 +'<a class="xdp" href="https://xllm.xmm-ai.com/" style="display:flex;align-items:center;justify-content:center;text-decoration:none;margin-top:14px">Open xllm.xmm-ai.com</a>'
 +'<button class="xdx" type="button" data-a="close">Close</button>';
 b.querySelector(".xdg").style.gridTemplateColumns="1fr 1fr 1fr";
 m.classList.add("on")}
document.addEventListener("click",function(e){
 var t=e.target.closest("[data-a]");
 if(t&&m.contains(t)){
  var a=t.getAttribute("data-a");
  if(a==="install")pick();
  else if(a==="os")pick(t.getAttribute("data-os"));
  else if(a==="close")close();
  else if(a==="browser"){var g=go;close();if(g){if(g.blank)window.open(g.href,"_blank","noopener");else location.href=g.href}}
  return}
 if(e.target===m){close();return}
 var d=e.target.closest("[data-dl]");
 if(d){e.preventDefault();pick();return}
 var l=e.target.closest("a[href]");
 if(!l||m.contains(l)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
 var h=l.href||"";
 if(/^https?:\/\/xllm\.xmm-ai\.com(\/|\?|#|$)/i.test(h)){
  e.preventDefault();ask(h,l.target==="_blank")}
},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
})();
