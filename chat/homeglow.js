/* v1242: start the rainbow sweep when the home screen shows, like before the redesign */
(function(){var gs=0,GD=1900,seen=null;
function fix(){var hm=document.querySelector("#view .col.home");
 if(hm&&seen!==hm){seen=hm;gs=Date.now()}else if(!hm){seen=null}
 var hc=document.querySelector("#homec .comp");if(!hc)return;var el=Date.now()-gs;
 if(hm&&el<GD){if(!hc.classList.contains("dglow")){hc.style.setProperty("--dgd",(-el/1000)+"s");hc.classList.add("dglow")}}
 else hc.classList.remove("dglow")}
new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});
setInterval(fix,500);fix()})();
