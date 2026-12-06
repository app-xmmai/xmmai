/* XMM AI v685: on PC the Chat/Code switcher moves into the chat input; on phone it stays out of the way (hidden by CSS). */
(function(){
 var d=document;
 function wide(){try{return matchMedia("(min-width:900px)").matches}catch(e){return true}}
 function place(){
  var un=d.getElementById("x678under"),inp=d.getElementById("in");
  if(!un||!inp)return false;
  if(wide()){if(un.parentNode!==inp)inp.appendChild(un)}
  else if(un.parentNode===inp){inp.insertAdjacentElement("afterend",un)}
  return true;
 }
 var tries=0,iv=setInterval(function(){if(place()||++tries>40)clearInterval(iv)},250);
 addEventListener("resize",place);addEventListener("orientationchange",function(){setTimeout(place,150)});
 if(d.readyState!=="loading")place();else d.addEventListener("DOMContentLoaded",place);
})();
