/* xllm v685: on PC the Chat/Code switcher moves into the chat input; on phone it stays out of the way (hidden by CSS). */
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
 var WAVE='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>';
 function icon(){var v=d.getElementById("vbtn");if(!v)return false;if(v.dataset.w!=="1"){v.innerHTML=WAVE;v.dataset.w="1"}return true}
 function ask(){var t=d.getElementById("ta");if(!t)return false;if(t.placeholder!=="Ask")t.placeholder="Ask";
  if(!t.__ask){t.__ask=1;new MutationObserver(function(){if(t.placeholder!=="Ask")t.placeholder="Ask"}).observe(t,{attributes:true,attributeFilter:["placeholder"]})}return true}
 var kk=0,iv2=setInterval(function(){var a=icon(),b=ask();if((a&&b)||++kk>60)clearInterval(iv2)},200);
})();
/* v689: model picker, PC donate button, "New models!" popup */
(function(){
 var d=document,T=function(){return window.XMM_T2};
 function wide(){try{return matchMedia("(min-width:900px)").matches}catch(e){return true}}
 function mk(t,id,h,c){var e=d.createElement(t);if(id)e.id=id;if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
 var CH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 function init(){
  var t=T();if(!t||!t.models||!d.getElementById("in"))return false;
  if(d.getElementById("xmodel"))return true;
  var btn=mk("button","xmodel",'<span></span>'+CH);btn.type="button";btn.setAttribute("aria-label","Choose model");
  var menu=mk("div","xmenu");
  d.body.appendChild(btn);d.body.appendChild(menu);
  function paint(){btn.firstChild.textContent=t.model;
   menu.innerHTML=t.models.map(function(m){return '<button type="button" data-m="'+m[0]+'" class="'+(m[0]===t.model?"on":"")+'"><b>'+m[0]+'</b><small>'+m[1]+'</small></button>'}).join("")}
  paint();
  btn.addEventListener("click",function(e){e.stopPropagation();paint();var r=btn.getBoundingClientRect();menu.style.top=(r.bottom+8)+"px";menu.style.left=Math.max(12,Math.min(r.left,innerWidth-menu.offsetWidth-12||r.left))+"px";menu.classList.toggle("on")});
  menu.addEventListener("click",function(e){var b=e.target.closest("[data-m]");if(!b)return;t.setModel(b.dataset.m);paint();menu.classList.remove("on")});
  d.addEventListener("click",function(){menu.classList.remove("on")});
  /* donate: phone uses the top-bar button, PC gets this one */
  var HT='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" style="fill:#ff5a7a;stroke:none"><path d="M12 21s-7.5-4.6-9.6-9.1C1 8.7 2.7 5 6.2 5c2.1 0 3.6 1.2 5.8 3.4C14.2 6.2 15.7 5 17.8 5c3.5 0 5.2 3.7 3.8 6.9C19.5 16.4 12 21 12 21z"/></svg>';
  var tp=mk("div","xtop");
  var nc=mk("button","xnewc",'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>New chat</span>');nc.type="button";
  nc.addEventListener("click",function(){if(T()&&T().fresh)T().fresh()});
  var dn=mk("button","xdon",HT+'<span>Donate</span>');dn.type="button";dn.addEventListener("click",function(){if(window.XMM_DONATE)window.XMM_DONATE()});
  tp.appendChild(nc);tp.appendChild(dn);d.body.appendChild(tp);
  return true}
 var n=0,iv=setInterval(function(){if(init()||++n>60)clearInterval(iv)},200);
 /* New models popup: once per release, after the login screen is gone */
 var KEY="xmm.newmodels.689",seen=false;try{seen=!!localStorage.getItem(KEY)}catch(e){}
 if(!seen){var w=0,pv=setInterval(function(){
  if(++w>120){clearInterval(pv);return}
  if((window.XMMACC&&!XMMACC.signedIn)||d.getElementById("xl")||d.getElementById("lg")||d.getElementById("xgate")||d.getElementById("xsplash")||!d.getElementById("in")||!T()||!T().models)return;
  clearInterval(pv);
  var o=mk("div","xnm",'<div class="bx" role="dialog" aria-modal="true" aria-label="New models"><h2>New models!</h2><p>Every model is now called xllm. Bigger models give better answers, smaller ones are faster but simpler.</p>'+
   T().models.map(function(m){return '<div class="m"><b>'+m[0]+(m[0]==="xllm fast 7.0"?'<i>Default</i>':'')+'</b><small>'+m[1]+'</small></div>'}).join("")+'<button type="button" class="ok">Got it</button></div>');
  d.body.appendChild(o);requestAnimationFrame(function(){o.classList.add("on")});
  function close(){o.remove();try{localStorage.setItem(KEY,"1")}catch(e){}}
  o.querySelector(".ok").addEventListener("click",close);o.addEventListener("click",function(e){if(e.target===o)close()})
 },300)}
})();
