/* xmmgpt v839: sidebar + new chat sit side by side in ONE pill. More stays its own round button on the right. */
(function(){
 function fix(){
  var t=document.getElementById("clTop");if(!t)return;
  var m=document.getElementById("clMenu"),n=document.getElementById("clNew");if(!m||!n)return;
  var pair=document.getElementById("clPair");
  if(!pair){pair=document.createElement("div");pair.id="clPair";t.insertBefore(pair,t.firstChild)}
  if(m.parentNode!==pair)pair.insertBefore(m,pair.firstChild);
  if(n.parentNode!==pair)pair.appendChild(n);
  if(pair.firstChild!==m)pair.insertBefore(m,pair.firstChild)}
 fix();
 var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;fix()})}).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener("DOMContentLoaded",fix)})();
