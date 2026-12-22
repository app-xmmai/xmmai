/* "Which download?" chooser, used by the landing page and Settings */
(function(){
function open(){
 if(document.getElementById("xdl"))return;
 var o=document.createElement("div");o.id="xdl";
 o.style.cssText="position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.65)";
 var b="display:block;box-sizing:border-box;width:100%;margin-top:10px;padding:13px;border-radius:999px;border:0;text-align:center;text-decoration:none;cursor:pointer;font:600 15px system-ui,sans-serif;";
 o.innerHTML='<div role="dialog" aria-modal="true" aria-label="Download XMM AI" style="width:100%;max-width:340px;padding:22px;border-radius:20px;background:#1b1c1f;color:#ececec;font:15px system-ui,sans-serif;text-align:center">'
 +'<b style="font-size:18px">What do you want to download?</b>'
 +'<a href="/downloads/XMM-AI.exe" download style="'+b+'background:#e8eaed;color:#202124">Windows</a>'
 +'<a href="/downloads/XMM-AI-x86_64.AppImage" download style="'+b+'background:#e8eaed;color:#202124">Linux (AppImage)</a>'
 +'<button type="button" style="'+b+'background:transparent;color:#aaa">Cancel</button></div>';
 function close(){o.remove();removeEventListener("keydown",esc,true)}
 function esc(e){if(e.key==="Escape"){e.stopPropagation();close()}}
 o.onclick=function(e){e.stopPropagation();if(e.target===o||e.target.closest("a,button"))setTimeout(close,0)};
 addEventListener("keydown",esc,true);
 document.body.appendChild(o);o.querySelector("a").focus();
}
window.XMMDL=open;
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-dl]"))open()});
})();
