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
 document.querySelectorAll(".ds-new").forEach(function(n){if(n.nextElementSibling&&n.nextElementSibling.classList.contains("xapi"))return;
  var b=document.createElement("button");b.type="button";b.className="xapi";b.textContent="</>  API";
  b.style.cssText="display:block;width:calc(100% - 24px);margin:6px 12px;padding:9px 14px;text-align:left;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer";
  var cs=getComputedStyle(n);["width","height","margin","borderRadius","backgroundColor","color","fontSize","fontWeight","fontFamily"].forEach(function(k){b.style[k]=cs[k]});
  b.style.display="flex";b.style.alignItems=b.style.justifyContent="center";b.style.padding="0";b.style.marginTop="8px";b.style.flex="none";b.textContent="</>  API";b.onclick=go;n.after(b)})},700);
})();
