/* dock.js v592 — keeps the mascot (#mas) inside the chat input (#in), whatever else rebuilds the page */
(function(){
  function dock(){
    var inp=document.getElementById("in"),m=document.getElementById("mas");
    if(!inp||!m)return;
    if(m.parentNode!==inp){
      var plus=document.getElementById("plus");
      if(plus&&plus.parentNode===inp)plus.insertAdjacentElement("afterend",m);else inp.appendChild(m);
    }
    if(m.style.display==="none"&&!/flex|block/.test((document.getElementById("vo")||{style:{}}).style.display||""))m.style.display="";
  }
  dock();
  document.addEventListener("DOMContentLoaded",dock);
  addEventListener("load",dock);
  try{new MutationObserver(dock).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();
