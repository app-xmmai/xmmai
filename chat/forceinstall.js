/* =====================================================================================
   xmmgpt v756: "How to install" screen on www.xmm-ai.com (xllm-pwa was merged into xmmgpt)
   * Shows in a normal browser tab. NEVER shows when running as an installed app (PWA).
   * Has a "Skip, continue in browser" button. Skip is remembered for 7 days (localStorage xmm.installSkip).
   * Steps: edit STEPS below. Test locally with  /chat/index.html?forceinstall=1  (localhost only).
   ===================================================================================== */
(function(){
"use strict";
var ID="xforce";
var host=location.hostname;
var local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(host);
var forced=false;try{forced=local&&/[?&]forceinstall=1(&|$)/.test(location.search)}catch(e){}
if(host!=="www.xmm-ai.com"&&!forced)return;           /* www.xmm-ai.com only */
var SKEY="xmm.installSkip";
try{if(/[?&]skipinstall=1(&|$)/.test(location.search)){localStorage.setItem(SKEY,String(Date.now()));return}}catch(e){}
try{var sk=+localStorage.getItem(SKEY)||0;if(!forced&&sk&&Date.now()-sk<6048e5)return}catch(e){}

var ua=navigator.userAgent||"";
function mm(q){try{return matchMedia(q).matches}catch(e){return false}}
function isInstalled(){
  if(forced)return false;
  /* v699: only REAL installed-app signals. Removed: display-mode fullscreen (F11 browser fullscreen matched it),
     any "; wv)" WebView (in-app browsers like Instagram/Facebook matched it), and bare android-app:// referrers
     from browsers. Install screen must show 100% of the time in a normal browser tab. */
  var inApp=/FBAN|FBAV|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|Twitter|GSA\//i.test(ua);
  return /XMMAI-Desktop/.test(ua)||!!window.xmmDesktop||navigator.standalone===true||
    mm("(display-mode: standalone)")||mm("(display-mode: window-controls-overlay)")||
    (!inApp&&/; wv\)/.test(ua)&&/XMMAI|xmmgpt/i.test(ua))||
    ((document.referrer||"").indexOf("android-app://")===0&&mm("(display-mode: minimal-ui)"))}
if(isInstalled())return;
try{var pre=document.createElement("style");pre.id=ID+"-pre";pre.textContent="body>*:not(#"+ID+"){visibility:hidden!important}";(document.head||document.documentElement).appendChild(pre)}catch(e){}


var ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var and=/Android/.test(ua);
var os=ios?"ios":and?"android":"pc";
var ICON={
 share:'<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a2 2 0 00-2 2v6a2 2 0 002 2h14a2 2 0 002-2v-6a2 2 0 00-2-2h-1"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
 dots:'<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none"/></svg>',
 down:'<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
 globe:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>',
 check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
var STEPS={
 ios:[["globe","Open <b>www.xmm-ai.com</b> in <b>Safari</b>","Safari gives the most reliable install on iPhone and iPad."],
      ["share","Tap the <b>Share</b> button","The square with an arrow, at the bottom (or top) of Safari."],
      ["plus","Tap <b>Add to Home Screen</b>, then <b>Add</b>","Scroll down in the share sheet if you do not see it."]],
 android:[["globe","Open <b>www.xmm-ai.com</b> in <b>Chrome</b>","Other browsers may word the option differently."],
      ["dots","Tap the <b>\u22EE</b> menu","The three dots at the top right."],
      ["down","Tap <b>Install app</b> (or <b>Add to Home screen</b>)","Confirm when Chrome asks."]],
 pc:[["globe","Open <b>www.xmm-ai.com</b> in <b>Chrome, Edge or Brave</b>","Safari on Mac: <b>File \u2192 Add to Dock</b>."],
      ["down","Click the <b>install icon</b> in the address bar","It sits at the right end of the address bar."],
      ["plus","Click <b>Install</b>","xmmgpt opens in its own window."]]};

var css='#'+ID+'{position:fixed;inset:0;z-index:2147483647!important;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#08080a;color:#f5f5f7;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color-scheme:dark;-webkit-font-smoothing:antialiased}'+
'#'+ID+' *{box-sizing:border-box}'+
'#'+ID+' .g{position:absolute;inset:0 0 auto 0;height:480px;pointer-events:none;background:radial-gradient(60% 70% at 50% 0%,rgba(110,140,255,.26),transparent 70%),radial-gradient(40% 50% at 90% 8%,rgba(255,255,255,.07),transparent 70%)}'+
'#'+ID+' .w{position:relative;min-height:100%;display:flex;align-items:center;justify-content:center;padding:calc(28px + env(safe-area-inset-top,0px)) 20px calc(28px + env(safe-area-inset-bottom,0px))}'+
'#'+ID+' .c{width:100%;max-width:420px;text-align:center}'+
'#'+ID+' .ic{width:88px;height:88px;border-radius:22px;margin:0 auto 18px;box-shadow:0 12px 40px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.12)}'+
'#'+ID+' h2{margin:0 0 8px;font-size:30px;line-height:1.1;letter-spacing:-.035em;font-weight:800}'+
'#'+ID+' .s{margin:0 auto 22px;max-width:340px;color:#a1a1aa;font-size:15px;line-height:1.5}'+
'#'+ID+' ol{list-style:none;margin:0 0 18px;padding:0;text-align:left;display:grid;gap:10px}'+
'#'+ID+' li{display:flex;gap:14px;align-items:flex-start;padding:14px;border-radius:20px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'+
'#'+ID+' .n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#f5f5f7;color:#0b0b0d;font-weight:800;font-size:15px}'+
'#'+ID+' .t{font-size:15.5px;line-height:1.35}#'+ID+' .t small{display:block;margin-top:3px;color:#a1a1aa;font-size:13px;line-height:1.35}'+
'#'+ID+' .ci{flex:none;margin-left:auto;width:26px;height:26px;opacity:.55}#'+ID+' .ci svg{width:100%;height:100%;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'#'+ID+' button.b{all:unset;box-sizing:border-box;display:none;align-items:center;justify-content:center;gap:8px;width:100%;height:52px;border-radius:999px;background:#f5f5f7;color:#0b0b0d;font-weight:700;font-size:16px;cursor:pointer}'+
'#'+ID+' button.b:active{transform:scale(.98)}'+
'#'+ID+' button.sk{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;height:50px;margin-top:12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);color:inherit;font-weight:600;font-size:15px;cursor:pointer}#'+ID+' button.sk:active{transform:scale(.98)}'+
'#'+ID+' .f{margin-top:16px;color:#8b8b94;font-size:13px;line-height:1.5}'+
'#'+ID+' .ok{display:none}#'+ID+'.done .ok{display:block}#'+ID+'.done .st{display:none}'+
'#'+ID+' .ok .big{width:76px;height:76px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:#22c55e}#'+ID+' .ok .big svg{width:38px;height:38px;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'+
'@media(prefers-color-scheme:light){#'+ID+'{background:#f6f5f3;color:#16161a;color-scheme:light}#'+ID+' li{background:rgba(255,255,255,.8);border-color:rgba(0,0,0,.1)}#'+ID+' .n,#'+ID+' button.b{background:#16161a;color:#fff}#'+ID+' .s,#'+ID+' .t small,#'+ID+' .f{color:#5f6068}}';

var el=null,cleanup=false;
function build(){
  var st=document.createElement("style");st.id=ID+"-css";st.textContent=css;
  var steps=STEPS[os].map(function(x,i){return'<li><span class="n">'+(i+1)+'</span><span class="t">'+x[1]+'<small>'+x[2]+'</small></span><span class="ci">'+ICON[x[0]]+'</span></li>'}).join("");
  var d=document.createElement("div");d.id=ID;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Install xmmgpt");
  d.innerHTML='<div class="g"></div><div class="w"><div class="c"><img class="ic" src="/chat/pwa-192.png?v=1151" width="88" height="88" alt="">'+
   '<div class="st"><h2>Install xmmgpt</h2><p class="s">Add it to your '+(os==="pc"?"computer":"home screen")+' to use xmmgpt like a real app. It only takes a few seconds.</p><ol>'+steps+'</ol>'+
   '<button type="button" class="b" id="'+ID+'b">'+ICON.down.replace("<svg","<svg width=\"20\" height=\"20\" style=\"stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round\"")+'Install xmmgpt</button>'+
   '<button type="button" class="sk" id="'+ID+'sk">Skip, continue in browser</button>'+
   '<p class="f">After installing, open xmmgpt from your '+(os==="pc"?"app list or desktop":"home screen")+'. This screen never shows inside the installed app.</p></div>'+
   '<div class="ok"><div class="big">'+ICON.check+'</div><h2>Installed \u2713</h2><p class="s">Now open <b>xmmgpt</b> from your '+(os==="pc"?"app list or desktop":"home screen")+' to start.</p></div></div></div>';
  return [st,d];
}
function lock(on){
  try{document.documentElement.style.overflow=on?"hidden":""}catch(e){}
  var kids=document.body?document.body.children:[];
  for(var i=0;i<kids.length;i++){var k=kids[i];if(k.id===ID||k.id===ID+"-css")continue;
    if(on){k.setAttribute("inert","");k.setAttribute("aria-hidden","true")}else{k.removeAttribute("inert");k.removeAttribute("aria-hidden")}}
}
function btn(){var b=document.getElementById(ID+"b");if(!b)return;b.style.display=(window.__xmmInstall||deferred)?"flex":"none"}
var deferred=null;
addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;btn()});
addEventListener("appinstalled",function(){var e=document.getElementById(ID);if(e)e.classList.add("done")});
function show(){
  if(document.getElementById(ID))return;
  var p=build();document.head.appendChild(p[0]);document.body.appendChild(p[1]);el=p[1];lock(true);
  var b=document.getElementById(ID+"b");
  b.addEventListener("click",function(){var e=window.__xmmInstall||deferred;if(!e)return;try{e.prompt();window.__xmmInstall=null;deferred=null}catch(x){}btn()});
  btn();setInterval(btn,600);
  function dismiss(remember){cleanup=true;if(remember){try{localStorage.setItem(SKEY,String(Date.now()))}catch(e){}}
    lock(false);var e=document.getElementById(ID);if(e)e.remove();
    ["-css","-pre"].forEach(function(x){var n=document.getElementById(ID+x);n&&n.remove()})}
  document.getElementById(ID+"sk").addEventListener("click",function(){dismiss(true)});
  addEventListener("keydown",function(e){if(e.key==="Escape"&&document.getElementById(ID))dismiss(true)});
  /* leaves by itself when the page becomes an installed app window */
  try{matchMedia("(display-mode: standalone)").addEventListener("change",function(e){if(e.matches&&!forced)dismiss(false)})}catch(e){}
}
function safeShow(){try{show()}catch(e){setTimeout(function(){try{show()}catch(x){}},300)}}
if(document.body)safeShow();else document.addEventListener("DOMContentLoaded",safeShow);
})();
