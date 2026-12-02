/* XMM AI v503 ui */
(function(){
var $=function(s){return document.querySelector(s)};
var IC={
search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
compose:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/><path d="M18.4 3.6a1.8 1.8 0 0 1 2.5 2.5L12 15l-3.5 1 1-3.5z"/></svg>',
close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>'};
function bar(){
 var side=$("#sideChat");if(!side||$("#v5Bar"))return;
 var b=document.createElement("div");b.id="v5Bar";
 b.innerHTML='<div id="v5Search"><button type="button" id="v5SBtn" aria-label="Search">'+IC.search+'</button><input id="v5SIn" placeholder="Search chats" autocomplete="off" dir="auto"><button type="button" id="v5SX" aria-label="Close search">'+IC.close+'</button></div><button type="button" id="v5New" data-act="newchat" aria-label="New chat">'+IC.compose+'</button>';
 side.appendChild(b);
 var box=$("#v5Search"),inp=$("#v5SIn");
 function sync(){var s=$("#sideSearch");if(s){s.value=inp.value;s.dispatchEvent(new Event("input",{bubbles:true}))}}
 function open(){box.classList.add("open");b.classList.add("searching");setTimeout(function(){inp.focus()},220)}
 function shut(){box.classList.remove("open");b.classList.remove("searching");inp.value="";sync();inp.blur()}
 $("#v5SBtn").onclick=function(){box.classList.contains("open")?inp.focus():open()};
 $("#v5SX").onclick=shut;inp.oninput=sync;
 $("#v5New").addEventListener("click",shut);
}
function cards(){
 var L=$("#chatList");if(!L)return;
 var A=window.XMM_API,chats=(A&&A.S&&A.S.chats)||[];
 L.querySelectorAll(".chat-i:not([data-v5])").forEach(function(el){
  el.setAttribute("data-v5","1");
  var t=el.querySelector("span");if(t)t.classList.add("v5t");
  var c=chats.filter(function(x){return x.id===el.dataset.id})[0];if(!c)return;
  var last="";for(var i=c.msgs.length-1;i>=0;i--){if(c.msgs[i].text){last=String(c.msgs[i].text);break}}
  last=last.replace(/[#*`>_\[\]]/g,"").replace(/\s+/g," ").trim().slice(0,110);
  if(last){var p=document.createElement("p");p.className="v5p";p.textContent=last;el.insertBefore(p,el.querySelector(".dots"))}
 });
}
function wrap(){
 var c=$(".composer");if(!c)return;
 var act=$("#v5Act");if(!act){act=document.createElement("div");act.id="v5Act";c.appendChild(act)}
 var arr=["modeBtn","gMic","gWave","sendBtn"].map(function(i){return document.getElementById(i)}).filter(Boolean);
 var ok=arr.every(function(e,i){return act.children[i]===e});
 if(!ok)arr.forEach(function(e){act.appendChild(e)});
 if(c.lastElementChild!==act)c.appendChild(act);
}
function init(){
 bar();cards();wrap();
 var L=$("#chatList");if(L&&!L.__v5){L.__v5=1;new MutationObserver(cards).observe(L,{childList:true})}
 var c=$(".composer");if(c&&!c.__v5){c.__v5=1;new MutationObserver(wrap).observe(c,{childList:true})}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
setTimeout(init,600);setTimeout(init,2000);
})();
