/* Full-screen "Download desktop app" page, used by the landing page and Settings */
(function(){
"use strict";
var app=/XMMDesktop|XMMAndroid/.test(navigator.userAgent)||navigator.standalone===true;
var CSS='#xdl{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;overflow:auto;background:#141416;color:#ececea;font:16px/1.5 system-ui,sans-serif;animation:xin .45s ease both}'
+'#xdl::backdrop{background:#141416}#xdl canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}'
+'#xdl .w{position:relative;min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:72px 20px 40px;text-align:center}'
+'#xdl .x{position:fixed;z-index:2;top:calc(14px + env(safe-area-inset-top,0px));right:16px;width:44px;height:44px;border-radius:50%;border:1px solid #ffffff26;background:#ffffff0d;color:inherit;font-size:22px;cursor:pointer}'
+'#xdl .x{display:grid;place-items:center;padding:0}'
+'@supports (-webkit-touch-callout:none){@media (display-mode:standalone) and (orientation:portrait) and (max-width:500px){#xdl .x{top:calc(14px + max(env(safe-area-inset-top,0px),44px))}}}'
+'#xdl .logo{width:76px;height:76px;border-radius:20px;animation:xup .7s cubic-bezier(.2,.8,.2,1) both,xfl 4s 1s ease-in-out infinite}'
+'#xdl h2{margin:22px 0 8px;font:400 clamp(32px,6vw,56px)/1.1 Georgia,serif;animation:xup .7s .1s cubic-bezier(.2,.8,.2,1) both}'
+'#xdl p{margin:0;color:#a3a3a0;animation:xup .7s .18s both}'
+'#xdl .g{display:grid;grid-template-columns:repeat(4,minmax(0,230px));gap:18px;margin-top:40px}'
+'#xdl .c{display:flex;flex-direction:column;align-items:center;gap:8px;padding:32px 20px;border-radius:24px;border:1px solid #ffffff1f;background:#1f1f22;color:inherit;text-decoration:none;transition:transform .25s,border-color .25s,background .25s;animation:xup .7s .28s cubic-bezier(.2,.8,.2,1) backwards}'
+'#xdl .c:nth-child(2){animation-delay:.36s}#xdl .c:nth-child(3){animation-delay:.44s}#xdl .c:nth-child(4){animation-delay:.52s}#xdl .c:hover,#xdl .c:focus-visible{transform:translateY(-8px);border-color:#ffffff73;background:#27272b;outline:0}#xdl .c:active{transform:scale(.97)}'
+'#xdl .c.me{border-color:#ffffff59}#xdl .c svg{width:54px;height:54px;fill:currentColor}#xdl .c b{font-size:21px}#xdl .c small{color:#a3a3a0}'
+'#xdl .go{margin-top:10px;padding:10px 24px;border-radius:99px;background:#ececea;color:#141416;font-weight:600}'
+'#xdl .h{min-height:3em;max-width:560px;margin-top:26px;font-size:14px}'
+'@media(max-width:1040px){#xdl .g{grid-template-columns:repeat(2,minmax(0,260px))}}'
+'@media(max-width:620px){#xdl .g{grid-template-columns:minmax(0,320px);width:100%;justify-content:center}#xdl .c{padding:22px}}'
+'@keyframes xin{from{opacity:0;transform:scale(1.04)}}@keyframes xup{from{opacity:0;transform:translateY(28px)}}@keyframes xfl{50%{transform:translateY(-8px)}}'
+'#xdl.box{position:relative;inset:auto;width:100%;height:auto;overflow:hidden;box-sizing:border-box;border:1px solid #ffffff1f;border-radius:28px;animation:none}#xdl.box canvas{position:absolute}#xdl.box .w{padding:36px 18px}#xdl.box h2{color:#ececea}#xdl.box .x{display:none}#xdl.box .g{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));width:100%}'
+'@media(prefers-reduced-motion:reduce){#xdl,#xdl *{animation:none!important;transition:none!important}}';
var WIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5l8-1.1v7.1H3zM12 4.2L21 3v8.5h-9zM3 12.5h8v7.1l-8-1.1zM12 12.5h9V21l-9-1.2z"/></svg>';
var AND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17a8 8 0 0116 0zM7.6 6.2l1.2-.7 1.6 2.800-1.2.7zM15.200 5.500l1.200.7-1.600 2.800-1.2-.7z"/></svg>';
var IOS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 1h10a2 2 0 012 2v18a2 2 0 01-2 2H7a2 2 0 01-2-2V3a2 2 0 012-2zm0 3v15h10V4zm3 16.200v1.2h4v-1.2z"/></svg>';
var LIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18a1 1 0 011 1v14a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1zm2.6 5L8 11.5 5.6 14l1.2 1.2 3.6-3.7-3.6-3.7zM11 14v1.7h6V14z"/></svg>';
/* the Apple profile has no download attribute, so Safari offers to install it */
function card(os,file,icon,name,kind,me){return '<a class="c'+(me?' me':'')+'" data-os="'+os+'" href="/downloads/'+file+'"'+(os==="ios"?'':' download')+'>'+icon+'<b>'+name+'</b><small>'+kind+'</small><span class="go">Download</span></a>'}
function linuxView(o){
 var B="https://www.xmm-ai.com/downloads/",C=[["Desktop app: Debian, Ubuntu, Mint","wget "+B+"xmm-ai.deb && sudo apt install ./xmm-ai.deb"],["Desktop app: Fedora, RHEL","sudo dnf install "+B+"xmm-ai.rpm"],["Desktop app: any Linux (AppImage)","wget "+B+"XMM-AI-x86_64.AppImage && chmod +x XMM-AI-x86_64.AppImage && ./XMM-AI-x86_64.AppImage"],["Terminal app (then type xmm)","curl -fsSL "+B+"install.sh | sh"]];
 var F=[["xmm-ai.deb",".deb"],["xmm-ai.rpm",".rpm"],["XMM-AI-x86_64.AppImage","AppImage"]];
 o.querySelector(".w").innerHTML='<h2>XMM AI for Linux</h2><p>Copy a command to install.</p><div style="width:100%;max-width:680px;text-align:left;margin-top:24px">'
 +C.map(function(c){return '<div style="margin-bottom:14px"><small>'+c[0]+'</small><div style="display:flex;gap:8px;align-items:center;background:#1f1f22;border:1px solid #ffffff1f;border-radius:12px;padding:10px 12px"><code style="flex:1;overflow-x:auto;white-space:nowrap;font-size:13px">'+c[1].replace(/&/g,"&amp;")+'</code><button type="button" class="cp go" style="margin:0;border:0;cursor:pointer;padding:6px 14px">Copy</button></div></div>'}).join("")
 +'</div><p style="margin-top:20px">Or download the desktop app</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px">'+F.map(function(f){return '<a class="go" style="text-decoration:none" href="/downloads/'+f[0]+'" download>'+f[1]+'</a>'}).join("")+'</div>';
 o.querySelectorAll(".cp").forEach(function(b){b.onclick=function(){navigator.clipboard.writeText(b.previousElementSibling.textContent).then(function(){b.textContent="Copied"},function(){b.textContent="Select and copy"})}});
}
function outside(url){var a='open:'+url;
 if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.xwin)webkit.messageHandlers.xwin.postMessage(a);else if(window.xwin)window.xwin(a)}
function open(kind,host){
 var map=kind==="map";
 if(!host&&document.getElementById("xdl"))return;
 if(!document.getElementById("xdlcss")){var s=document.createElement("style");s.id="xdlcss";s.textContent=CSS;document.head.appendChild(s)}
 var ua=navigator.userAgent,droid=/Android/.test(ua),ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),linux=/Linux/.test(ua)&&!droid,win=/Windows/.test(ua);
 var o=document.createElement(host?"div":"dialog");if(host)o.className="box";o.id="xdl";o.setAttribute("aria-label","Download XMM AI");
 o.innerHTML='<canvas aria-hidden="true"></canvas><button type="button" class="x" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="width:18px;height:18px"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="w"><img class="logo" src="/icon-512.png" alt=""><h2>'+(map?"Get XMM Maps":"Get XMM AI")+'</h2><p>Choose your device.</p><div class="g">'
 +(map?card("android","XMM-Maps.apk",AND,"Android","XMM Maps for Android 7+ (.apk)",droid)+card("ios","XMM-Maps.mobileconfig",IOS,"iPhone and iPad","XMM Maps Home Screen profile",ios):card("win","XMM-AI.exe",WIN,"Windows","Windows 10 and 11 (.exe)",win)+card("linux","XMM-AI-x86_64.AppImage",LIN,"Linux","AppImage, 64-bit",linux)+card("android","XMM-AI.apk",AND,"Android","Android 7 and up (.apk)",droid)+card("ios","XMM-AI.mobileconfig",IOS,"iPhone and iPad","Home Screen profile",ios))+'</div><p class="h" role="status"></p></div>';
 if(host){host.textContent="";host.appendChild(o)}else{document.body.appendChild(o);o.showModal()}
 var c=o.querySelector("canvas"),g=c.getContext("2d"),F=[],still=matchMedia("(prefers-reduced-motion:reduce)").matches,i;
 for(i=0;i<80;i++)F.push({x:Math.random(),y:Math.random(),r:Math.random()*1.8+.5,v:Math.random()*.05+.02});
 var last=performance.now();
 (function snow(n){if(!o.isConnected)return;var dt=Math.max(0,Math.min(.05,((n||last)-last)/1000));last=n||last;
  var W=host?o.clientWidth:innerWidth,H=host?o.clientHeight:innerHeight;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  g.clearRect(0,0,c.width,c.height);g.fillStyle="rgba(236,236,234,.45)";
  F.forEach(function(f){if(!still)f.y=(f.y+f.v*dt)%1;g.beginPath();g.arc(f.x*c.width,f.y*c.height,f.r,0,6.29);g.fill()});
  requestAnimationFrame(snow)})();
 var h=o.querySelector(".h");
 o.onclick=function(e){e.stopPropagation();if(e.target.closest(".x"))return o.close();var a=e.target.closest(".c");if(!a)return;
  /* the desktop app does not carry the download files: fetch them with the real browser */
  if(/XMMDesktop/.test(ua)){e.preventDefault();outside("https://www.xmm-ai.com"+a.getAttribute("href"));h.textContent="Opening your browser to download it.";return}
  if(a.dataset.os==="linux"){e.preventDefault();linuxView(o);if(host){var k=document.createElement("button");k.type="button";k.className="go";k.textContent="Back";k.style.cssText="border:0;cursor:pointer;margin-top:24px";k.onclick=function(){open(kind,host)};o.querySelector(".w").appendChild(k)}return}
  h.textContent={win:"Downloading. Open the .exe when it finishes. If Windows warns you, choose More info, then Run anyway.",
   linux:"Downloading. Make the file executable (right-click, Properties), then open it.",
   android:"Downloading. Open the .apk and allow installs from your browser if Android asks.",
   ios:"In Safari, tap Allow. Then open Settings, tap Profile Downloaded, and tap Install."}[a.dataset.os]};
 o.addEventListener("keydown",function(e){e.stopPropagation()});
 o.addEventListener("close",function(){o.remove()});
 if(kind==="linux")linuxView(o);
}
window.XMMDL=open;
/* desktop apps are still beta: warn before any desktop download */
var DESK=/\/downloads\/(XMM-AI\.exe|XMM-AI-x86_64\.AppImage|xmm-ai\.(deb|rpm))(\?|$)/;
function betaWarn(a){var fa=document.documentElement.lang==="fa",w=document.createElement("dialog");w.dir=fa?"rtl":"ltr";
 w.style.cssText="max-width:min(420px,90vw);box-sizing:border-box;padding:24px;border:1px solid #444;border-radius:20px;background:#161616;color:#ececea;font:15px/1.6 system-ui,sans-serif;text-align:center";
 w.innerHTML='<h3 style="margin:0 0 10px;font-size:19px">'+(fa?"نسخه آزمایشی":"Desktop app is in beta")+'</h3><p style="margin:0 0 18px">'+(fa?"برنامه دسکتاپ هنوز آزمایشی است و باگ‌های زیادی دارد. لطفاً مشکلات را به این ایمیل گزارش کنید:":"The desktop app is still in beta and has a lot of bugs. Please report them to")+' <a href="mailto:support@xmm-ai.com" style="color:#8ab4ff" dir="ltr">support@xmm-ai.com</a></p><button type="button" data-ok style="font:inherit;cursor:pointer;border:0;border-radius:12px;padding:10px 18px;margin:4px;background:#ececea;color:#111">'+(fa?"دانلود":"Download anyway")+'</button><button type="button" data-no style="font:inherit;cursor:pointer;border:1px solid #444;border-radius:12px;padding:9px 18px;margin:4px;background:none;color:inherit">'+(fa?"انصراف":"Cancel")+'</button>';
 w.onclick=function(e){e.stopPropagation();if(e.target.closest("[data-ok]")){w.close();var l=document.createElement("a");l.href=a.getAttribute("href");l.download="";l.dataset.ok="1";document.body.appendChild(l);l.click();l.remove()}else if(e.target.closest("[data-no]"))w.close()};
 w.onclose=function(){w.remove()};(document.body).appendChild(w);w.showModal()}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.dataset.ok||a.dataset.os==="linux"||!DESK.test(a.getAttribute("href")))return;e.preventDefault();e.stopPropagation();betaWarn(a)},true);
var box=document.querySelector("[data-dlbox]");if(box)open(undefined,box);
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-dllinux]")){e.preventDefault();open("linux")}});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-dlmap]"))open("map")});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-dl]"))open()});
if(app){var s=document.createElement("style");s.textContent="[data-dl],[data-v=dl]{display:none!important}";document.head.appendChild(s)}
})();
