/* xmmgpt v837: sidebar + new chat sit side by side in one pill (More stays as its own round button on the right) */
(function(){
 function fix(){
  var t=document.getElementById("clTop");if(!t)return;
  var m=document.getElementById("clMenu"),n=document.getElementById("clNew");if(!m||!n)return;
  var pair=document.getElementById("clPair");
  if(!pair){pair=document.createElement("div");pair.id="clPair";t.insertBefore(pair,t.firstChild)}
  if(m.parentNode!==pair)pair.appendChild(m);
  if(n.parentNode!==pair)pair.appendChild(n)}
 fix();
 new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener("DOMContentLoaded",fix)})();
