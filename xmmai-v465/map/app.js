/* XMM Maps: start the map, offline shell, install button */
(function(){
var u=new URLSearchParams(location.search);
XMM_NAV.open(u.get("q")||u.get("ll")||"",null);
if("serviceWorker"in navigator)navigator.serviceWorker.register("/map/sw.js",{scope:/^map\./.test(location.hostname)?"/":"/map/"}).catch(function(){});
var b=document.getElementById("inst"),ev=null;
var app=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
addEventListener("beforeinstallprompt",function(e){e.preventDefault();ev=e;b.hidden=false});
addEventListener("appinstalled",function(){b.hidden=true});
if(ios&&!app){b.hidden=false}
b.onclick=function(){if(ev){ev.prompt();ev=null;b.hidden=true}else{alert("To install: tap the Share button, then \"Add to Home Screen\".");b.hidden=true}};
setTimeout(function(){b.hidden=true},15000);
})();
