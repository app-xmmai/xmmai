/* xllm v796: keeps #win full width at any window size (backup for CSS). */
(function(){"use strict";
function fit(){var w=document.getElementById("win");if(!w)return;
 var s=w.style;s.setProperty("left","0","important");s.setProperty("right","0","important");s.setProperty("width","auto","important");s.setProperty("min-width","100vw","important");s.setProperty("max-width","none","important")}
fit();addEventListener("resize",fit);addEventListener("orientationchange",fit);
new MutationObserver(function(){var w=document.getElementById("win");if(w&&w.getBoundingClientRect().width<innerWidth-1)fit()}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["class","style"]});
})();
