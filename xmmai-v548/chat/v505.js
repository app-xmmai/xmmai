/* XMM AI v505: card time labels + image thumbs */
(function(){
function fmt(ts){if(!ts)return"";var d=new Date(ts),n=new Date(),y=new Date(n-864e5);
 if(d.toDateString()===n.toDateString())return d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
 if(d.toDateString()===y.toDateString())return"Yesterday";
 if(n-d<6048e5)return d.toLocaleDateString([],{weekday:"long"});
 return d.toLocaleDateString([],{month:"short",day:"numeric"})}
function run(){
 var L=document.getElementById("chatList");if(!L)return;
 var A=window.XMM_API,chats=(A&&A.S&&A.S.chats)||[];
 L.querySelectorAll(".chat-i:not([data-v55])").forEach(function(el){
  el.setAttribute("data-v55","1");
  var c=chats.filter(function(x){return x.id===el.dataset.id})[0];if(!c)return;
  var ts=c.updated||c.ts||c.time||c.created||(c.msgs&&c.msgs.length&&(c.msgs[c.msgs.length-1].ts||c.msgs[c.msgs.length-1].t));
  var s=fmt(ts);
  if(s){var d=document.createElement("span");d.className="v5d";d.textContent=s;el.insertBefore(d,el.firstChild)}
  var img="";
  for(var i=c.msgs.length-1;i>=0&&!img;i--){var m=c.msgs[i],t=String(m.text||"");
   var r=t.match(/https?:\/\/[^\s)"']+\.(?:png|jpe?g|webp|gif)/i);if(r)img=r[0];else if(m.img||m.image)img=m.img||m.image}
  if(img&&/^(https?:|data:)/.test(img)){var im=document.createElement("img");im.className="v5i";im.loading="lazy";im.src=img;im.onerror=function(){im.remove();el.classList.remove("v5img")};el.classList.add("v5img");el.appendChild(im)}
 });
}
function init(){run();var L=document.getElementById("chatList");if(L&&!L.__v55){L.__v55=1;new MutationObserver(function(){setTimeout(run,30)}).observe(L,{childList:true})}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
setTimeout(init,700);setTimeout(init,2200);
})();
