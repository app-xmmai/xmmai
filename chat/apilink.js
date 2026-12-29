(function(){
if(new URLSearchParams(location.search).get("next")==="/api")sessionStorage.setItem("xmm.next","/api");
function signed(){try{return !!JSON.parse(localStorage.getItem("xmm.session"))}catch(e){return false}}
if(sessionStorage.getItem("xmm.next")&&signed()){sessionStorage.removeItem("xmm.next");location.replace("/api");return}
if(!matchMedia("(min-width:900px) and (pointer:fine)").matches)return;
function go(){var u="https://www.xmm-ai.com/api";
 if(!/XMMDesktop/.test(navigator.userAgent))location.href="/api";
 else if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.xwin)webkit.messageHandlers.xwin.postMessage("open:"+u);else if(window.xwin)window.xwin("open:"+u)}
setInterval(function(){
 if(sessionStorage.getItem("xmm.next")&&signed()){sessionStorage.removeItem("xmm.next");location.replace("/api");return}
 /* a normal sidebar row, right under Code */
 document.querySelectorAll(".st-nav .st-build").forEach(function(n){if(n.parentNode.querySelector(".xapi"))return;
  var b=document.createElement("button");b.type="button";b.className="st-i xapi";
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M12 12h9M18 12v4M21 12v3"/></svg><span>API</span>';
  b.onclick=go;n.after(b)})},700);
})();
