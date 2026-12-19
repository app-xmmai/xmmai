/* v1101: iOS 27 Siri-style home. Reads the chat list the app already exposes (XMM_SYNC.get) and draws it as a masonry grid of cards.
   Opening a card, search, new chat and the menu all reuse the app's own data-a actions, so nothing in the app's logic changes. */
(function(){"use strict";
var d=document,b=d.body,main=d.getElementById("main"),v=d.getElementById("view");if(!main||!v)return;
var compose=false,raf=0,sig="";
function chats(){try{var a=(window.XMM_SYNC&&XMM_SYNC.get&&XMM_SYNC.get())||[];return a.filter(function(c){return c&&c.m&&c.m.length&&!c.hidden})}catch(e){return[]}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function plain(s){return String(s||"").replace(/```[\s\S]*?(```|$)/g," ").replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[#>*_`|~]+/g," ").replace(/\s+/g," ").trim()}
function title(c){var u=c.m.filter(function(m){return m.role==="user"})[0];return plain(c.name||(u&&u.content)||"New chat").slice(0,60)||"New chat"}
function preview(c){var a=c.m.filter(function(m){return m.role==="assistant"&&m.content&&!m.err})[0]||c.m.filter(function(m){return m.content&&!m.err})[0];return plain(a&&a.content).slice(0,230)}
function image(c){for(var i=0;i<c.m.length;i++){var m=c.m[i];if(m.role==="assistant"&&m.img&&String(m.img).length<900000)return m.img}return""}
function when(t){if(!t)return"";var dd=Math.floor((Date.now()-t)/864e5);if(dd<=0)return"Today";if(dd===1)return"Yesterday";if(dd<7)return dd+" days ago";if(dd<14)return"1 week ago";if(dd<30)return Math.floor(dd/7)+" weeks ago";try{return new Date(t).toLocaleDateString(undefined,{month:"short",day:"numeric"})}catch(e){return""}}
function fire(a,val){var x=d.createElement("button");x.setAttribute("data-a",a);x.setAttribute("data-ios","1");if(val!=null)x.setAttribute("data-v",val);x.style.display="none";b.appendChild(x);x.click();x.remove()}
function card(c,i,imgs){var im=imgs.n<14?image(c):"",full=im&&i%3===1,cl=[6,4,8,5,3,7][i%6];if(im)imgs.n++;
 var body='<span class="ig-when">'+esc(when(c.t))+'</span><b class="ig-t">'+esc(title(c))+'</b>'+(full?"":'<span class="ig-p" style="--cl:'+cl+'">'+esc(preview(c))+"</span>");
 if(full)return'<button type="button" class="ig-card ig-full" data-id="'+esc(c.id)+'"><span class="ig-more" role="button" tabindex="0" aria-label="Chat options" data-a="cmenu" data-v="'+esc(c.id)+'"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></span><img loading="lazy" alt="" src="'+esc(im)+'"><span class="ig-body">'+body+"</span></button>";
 return'<button type="button" class="ig-card" data-id="'+esc(c.id)+'"><span class="ig-more" role="button" tabindex="0" aria-label="Chat options" data-a="cmenu" data-v="'+esc(c.id)+'"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></span>'+body+(im?'<img loading="lazy" alt="" src="'+esc(im)+'">':"")+"</button>"}
function buildGrid(list){var cols=["",""],imgs={n:0};list.slice(0,60).forEach(function(c,i){cols[i%2]+=card(c,i,imgs)});return'<div class="ig-col">'+cols[0]+'</div><div class="ig-col">'+cols[1]+"</div>"}
var ICON={s:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
 c:'<svg viewBox="0 0 24 24"><path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/><path d="M18.4 3.6a2 2 0 0 1 2.8 2.8L12.5 15 9 15.8l.8-3.5z"/></svg>',
 d:'<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',h:'<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
 m:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>'};
function fabs(){if(d.getElementById("ios-fab"))return;var f=d.createElement("div");f.id="ios-fab";
 f.innerHTML='<button type="button" class="f-m" aria-label="Menu">'+ICON.m+'</button><button type="button" class="f-s" aria-label="Search">'+ICON.s+'</button><button type="button" class="f-c" aria-label="New chat">'+ICON.c+'</button><div class="f-top"><button type="button" class="f-u" data-a="user" aria-label="Settings"><i class="av">A</i></button><button type="button" class="f-k" data-a="codemode" aria-label="Code"><svg viewBox="0 0 24 24"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg></button><button type="button" class="f-x" data-a="explore" aria-label="Explore">'+ICON.d+'</button><button type="button" class="f-h" data-a="donate" aria-label="Donate">'+ICON.h+"</button></div>";
 f.addEventListener("click",function(e){var x=e.target.closest("button");if(!x||x.hasAttribute("data-a"))return;
  if(x.classList.contains("f-s"))fire("search");
  else if(x.classList.contains("f-m"))fire("burger");
  else{compose=true;fire("new");setTimeout(function(){var t=d.getElementById("ta");if(t&&!matchMedia("(pointer:coarse)").matches)t.focus()},60)}});
 b.appendChild(f)}
function fit(){var t=d.getElementById("ta");if(!t)return;t.rows=1;t.style.height="auto";t.style.height=Math.min(t.scrollHeight,140)+"px"}
function sync(){raf=0;try{var an=d.querySelector("#side .pfp .av"),ai=d.querySelector("#ios-fab .f-u .av");if(an&&ai&&ai.textContent!==an.textContent)ai.textContent=an.textContent}catch(e){}var home=!!v.querySelector(".col.home"),list=chats(),grid=home&&!compose&&list.length>0;
 if(!home)compose=false;
 b.classList.toggle("ios-has",list.length>0);b.classList.toggle("ios-grid",grid);
 var g=d.getElementById("ios-grid");
 if(grid){var s=list.slice(0,60).map(function(c){return c.id+":"+(c.t||0)+":"+(c.name||"")+":"+c.m.length}).join("|")+":"+(new Date().getDate());
  if(!g){g=d.createElement("div");g.id="ios-grid";g.addEventListener("click",function(e){if(e.target.closest(".ig-more"))return;var x=e.target.closest(".ig-card");if(!x)return;compose=false;fire("open",x.getAttribute("data-id"))})}
  if(g.parentNode!==v)v.appendChild(g);
  if(g.dataset.s!==s){g.dataset.s=s;g.innerHTML=buildGrid(list)}}
 else if(g&&g.parentNode)g.remove();
 fit()}
function queue(){if(!raf)raf=requestAnimationFrame(sync)}
function back(){compose=false;fire("new")}
/* any "new chat" button of the app (drawer, etc.) means: show the input. Only the back chevron and cards go to the grid. */
d.addEventListener("click",function(e){var t=e.target;if(!t||!t.closest)return;
 var bb=t.closest("#top #burger");if(bb&&chats().length){e.preventDefault();e.stopPropagation();back();return}
 var n=t.closest('[data-a="new"]');if(n&&!n.getAttribute("data-ios"))compose=true},true);
d.addEventListener("input",function(e){if(e.target&&e.target.id==="ta")fit()});
fabs();
new MutationObserver(queue).observe(main,{childList:true,subtree:true});
setTimeout(queue,0);setTimeout(queue,600);setTimeout(queue,1800);
window.addEventListener("pageshow",queue);
})();
