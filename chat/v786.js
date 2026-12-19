/* xmmgpt v786: removes the timer element from voice mode (CSS hides it too). */
(function(){"use strict";
function kill(){var l=document.querySelectorAll("#vo .v6t");for(var i=0;i<l.length;i++){l[i].style.display="none";if(l[i].parentNode)l[i].parentNode.removeChild(l[i])}}
kill();
new MutationObserver(function(){kill()}).observe(document.documentElement,{childList:true,subtree:true});
})();
