/* XMM AI v505: card sidebar + pill composer inside the v3 shadow root (phone + PC identical) */
(function(){
var CSS=`
:host{--c-side:#eceef3;--c-card:#fff;--c-tx:#111216;--c-mu:rgba(0,0,0,.45);--c-gl:rgba(255,255,255,.75);--c-gb:rgba(0,0,0,.08)}
:host(:not([data-th="light"])){--c-side:#0e0e11;--c-card:#1b1b20;--c-tx:#f3f3f6;--c-mu:rgba(255,255,255,.5);--c-gl:rgba(255,255,255,.09);--c-gb:rgba(255,255,255,.14)}
#v3[data-k] #v3Side{background:var(--c-side)!important;position:relative}
#v3[data-k] .v3-sh,#v3[data-k] .v3-nav,#v3[data-k] #v3Lbl{display:none!important}
#v3[data-k] .v3-list{position:absolute!important;inset:0!important;overflow-y:auto!important;padding:20px 14px 110px!important;column-count:2;column-gap:12px;scrollbar-width:none;display:block!important}
#v3[data-k] .v3-list::-webkit-scrollbar{display:none}
#v3[data-k] .v3-ci{display:block!important;position:relative;break-inside:avoid;width:100%!important;height:auto!important;min-height:88px;margin:0 0 12px!important;padding:16px 16px 17px!important;border-radius:30px!important;background:var(--c-card)!important;color:var(--c-tx)!important;box-shadow:0 1px 3px rgba(0,0,0,.06);overflow:hidden;box-sizing:border-box;transition:transform .25s cubic-bezier(.22,1,.36,1)}
#v3[data-k] .v3-ci:active{transform:scale(.97)}
#v3[data-k] .v3-ci.on{outline:2px solid rgba(110,130,255,.7);outline-offset:-2px}
#v3[data-k] .v3-ci>i{display:none!important}
#v3[data-k] .v3-ci .d{position:absolute!important;top:8px;right:8px}
#v3[data-k] .v3-ci .dt{display:block;font:500 12px var(--sans);color:var(--c-mu);margin:0 0 6px}
#v3[data-k] .v3-ci span.t{display:-webkit-box!important;-webkit-line-clamp:3;-webkit-box-orient:vertical;white-space:normal!important;overflow:hidden;font:700 17px/1.18 var(--sans)!important;letter-spacing:-.2px;padding-right:8px}
#v3[data-k] .v3-ci .sn{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;margin:7px 0 0;font:400 14px/1.32 var(--sans);color:var(--c-mu)}
#v3[data-k] .v3-ci .im{display:block;width:calc(100% + 32px);height:96px;object-fit:cover;margin:12px -16px -17px}
#v3[data-k] .v3-user{position:absolute!important;left:0;right:0;bottom:0;z-index:5;padding:30px 16px calc(18px + env(safe-area-inset-bottom,0px))!important;background:linear-gradient(transparent,var(--c-side) 55%)!important;display:flex!important;align-items:center;gap:10px}
#v3[data-k] #kSearch,#v3[data-k] #kSet,#v3[data-k] #kNew{width:52px!important;height:52px!important;padding:0!important;flex:none!important;border-radius:50%!important;justify-content:center;background:var(--c-gl)!important;border:1px solid var(--c-gb)!important;-webkit-backdrop-filter:blur(24px) saturate(1.7);backdrop-filter:blur(24px) saturate(1.7);color:var(--c-tx)!important}
#v3[data-k] #kSearch span{display:none}
#v3[data-k] #kNew{margin-left:auto;background:var(--c-tx)!important;color:var(--c-side)!important;order:0}
#v3[data-k] #v3Side{width:360px}
#v3[data-k] .v3-comp{border-radius:30px!important}
`;
function T(ts){if(!ts)return"";var d=new Date(ts),n=new Date();if(isNaN(d))return"";
 if(d.toDateString()===n.toDateString())return d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
 if(d.toDateString()===new Date(n-864e5).toDateString())return"Yesterday";
 if(n-d<6048e5)return d.toLocaleDateString([],{weekday:"long"});
 return d.toLocaleDateString([],{month:"short",day:"numeric"})}
function go(r){
 var L=r.getElementById("v3List");if(!L)return;
 var A=window.XMM_SUNAPI,ch=(A&&A.S&&A.S.chats)||[];
 L.querySelectorAll(".v3-ci:not([data-c])").forEach(function(el){
  el.setAttribute("data-c","1");
  var c=ch.filter(function(x){return x.id===el.dataset.id})[0];if(!c||!c.msgs)return;
  var ms=c.msgs,l=ms[ms.length-1]||{},s=T(c.updated||c.ts||c.time||c.created||l.ts||l.t);
  var t=el.querySelector("span.t");
  if(s){var d=document.createElement("span");d.className="dt";d.textContent=s;el.insertBefore(d,t)}
  var txt="",img="";
  for(var i=ms.length-1;i>=0&&!(txt&&img);i--){var m=ms[i],x=String(m.text||"");
   if(!txt&&m.role!=="user"&&x)txt=x;
   if(!img){var q=x.match(/https?:\/\/[^\s)"']+\.(?:png|jpe?g|webp|gif)/i);img=q?q[0]:(typeof(m.img||m.image)==="string"?(m.img||m.image):"")}}
  txt=txt.replace(/https?:\S+/g,"").replace(/[#*`>_\[\]]/g,"").replace(/\s+/g," ").trim().slice(0,110);
  if(txt&&!img){var p=document.createElement("p");p.className="sn";p.textContent=txt;el.insertBefore(p,el.querySelector(".d"))}
  if(img&&/^(https?:|data:image)/.test(img)){var im=document.createElement("img");im.className="im";im.loading="lazy";im.src=img;im.onerror=function(){im.remove()};el.insertBefore(im,el.querySelector(".d"))}
 });
}
var n=0,iv=setInterval(function(){
 var h=document.getElementById("v3host"),r=h&&h.shadowRoot;
 if(!r||!r.getElementById("kNew")||!r.getElementById("v3List")){if(++n>300)clearInterval(iv);return}
 clearInterval(iv);
 var st=document.createElement("style");st.id="v505-sh";st.textContent=CSS;r.appendChild(st);
 var u=r.querySelector(".v3-user"),nw=r.getElementById("kNew");if(u&&nw)u.appendChild(nw);
 var L=r.getElementById("v3List");go(r);
 new MutationObserver(function(){go(r)}).observe(L,{childList:true});
},100);
})();
