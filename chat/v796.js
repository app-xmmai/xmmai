/* xmmgpt v796: keeps #win full width at any window size (backup for CSS). */
(function(){"use strict";
/* v830: on PC the frame starts after the open sidebar */
function off(){var c=document.body.classList;if(c.contains("g870"))return innerWidth<900?0:(c.contains("g870o")?264:56);return innerWidth>=900&&c.contains("x825on")&&c.contains("x825o")?260:0}
function fit(){var w=document.getElementById("win");if(!w)return;
 var o=off(),s=w.style;s.setProperty("left",o+"px","important");s.setProperty("right","0","important");s.setProperty("width","auto","important");s.setProperty("min-width",o?"0":"100vw","important");s.setProperty("max-width","none","important")}
fit();addEventListener("resize",fit);addEventListener("orientationchange",fit);
new MutationObserver(function(){var w=document.getElementById("win");if(w&&(w.style.left!==off()+"px"||w.getBoundingClientRect().width<innerWidth-off()-1))fit()}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["class","style"]});
})();
