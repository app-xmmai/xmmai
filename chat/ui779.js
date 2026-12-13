/* xllm v779: Kimi-style chat screen (behaviour). Only real features: model choice, web search toggle, new chat, export, delete chat, voice, speak, copy. */
(function(){"use strict";
var d=document;
function $(s,r){return(r||d).querySelector(s)}
function T(){return window.XMM_T}function T2(){return window.XMM_T2}
function S(p){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var IC={
 chat:S('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8.5v7M8.5 12h7"/>'),
 more:'<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
 voice:S('<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>'),
 spk:S('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
 cp:S('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>'),
 ok:S('<path d="m5 12 5 5 9-10"/>'),
 web:S('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>'),
 img:S('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>'),
 code:S('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>')
};
var NAMES={"xllm pro 7.0":"Pro 7.0","xllm pro lite 7.0":"Pro Lite 7.0","xllm 7.0":"7.0","xllm 7.0 lite":"7.0 Lite"};function full(n){return "XLLM "+short(n)}
function short(n){return NAMES[n]||String(n).replace(/^xllm /,"").replace(/^./,function(c){return c.toUpperCase()})}
function mk(t,id,h){var e=d.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;return e}

/* ---------- top bar ---------- */
var pill,right,menu=null,menuFor="";
function topbar(){
 var top=$("#top");if(!top||$("#k79m"))return !!$("#k79m");
 pill=mk("button","k79m",'<span class="a1">XLLM</span><span class="a2"></span>');pill.type="button";pill.setAttribute("aria-haspopup","menu");pill.setAttribute("aria-label","Choose model");
 right=mk("div","k79r");
 var nb=$("#nbtn");if(nb){nb.insertAdjacentHTML("beforeend",IC.chat)}
 var more=mk("button","k79more",IC.more);more.type="button";more.setAttribute("aria-label","More");more.title="More";
 var sb=$("#sbtn");if(sb&&sb.nextSibling)top.insertBefore(pill,sb.nextSibling);else top.appendChild(pill);
 if(nb)right.appendChild(nb);right.appendChild(more);top.appendChild(right);
 pill.onclick=function(e){e.stopPropagation();toggle("model")};
 more.onclick=function(e){e.stopPropagation();toggle("more")};
 paint();return true}
var lastM="";
function paint(){var t=T2();if(!t||!t.model||!pill)return;if(t.model!==lastM){lastM=t.model;pill.querySelector(".a2").textContent=short(lastM)}}
function close(){if(menu){menu.remove();menu=null;menuFor=""}}
function place(anchor){var r=anchor.getBoundingClientRect(),w=Math.min(innerWidth-28,380);menu.style.width=w+"px";menu.style.top=(r.bottom+10)+"px";menu.style.left=Math.max(14,Math.min(r.left,innerWidth-w-14))+"px"}
function toggle(kind){if(menuFor===kind){close();return}close();
 var t2=T2();if(!t2)return;menu=mk("div","k79menu");menu.setAttribute("role","menu");menuFor=kind;
 if(kind==="model"){
  t2.models.forEach(function(x){var b=mk("button",null,'<span class="tx"><b></b><small></small></span>');b.type="button";b.setAttribute("role","menuitemradio");
   b.querySelector("b").textContent=full(x[0]);b.querySelector("small").textContent=String(x[1]);
   if(x[0]===t2.model)b.insertAdjacentHTML("beforeend",'<span class="ck">'+IC.ok+'</span>');
   b.onclick=function(e){e.stopPropagation();t2.setModel(x[0]);paint();close()};menu.appendChild(b)});
  menu.appendChild(d.createElement("hr"));
  var th=$("#thk");
  if(th){var tk=mk("button",null,'<span class="tx"><b>Thinking</b><small>Think longer before answering</small></span><span class="sw'+(th.classList.contains("on")?" on":"")+'"></span>');tk.type="button";
   tk.onclick=function(e){e.stopPropagation();th.click();setTimeout(function(){tk.querySelector(".sw").classList.toggle("on",th.classList.contains("on"))},50)};menu.appendChild(tk)}
  var ws=mk("button",null,'<span class="tx"><b>Web search</b><small>Look things up online while answering</small></span><span class="sw'+(t2.search?" on":"")+'"></span>');ws.type="button";
  ws.onclick=function(e){e.stopPropagation();t2.setSearch(!t2.search);ws.querySelector(".sw").classList.toggle("on",!!t2.search)};menu.appendChild(ws);
  d.body.appendChild(menu);place($("#k79m"))}
 else{
  var ex=mk("button",null,'<span class="one">Export chat</span>');ex.type="button";ex.onclick=function(e){e.stopPropagation();close();try{T()&&T().command("/export")}catch(_){}};menu.appendChild(ex);
  var dl=mk("button",null,'<span class="one">Delete chat</span>');dl.type="button";dl.onclick=function(e){e.stopPropagation();close();try{var c=T()&&T().cur;if(c&&T2())T2().del(c.id)}catch(_){}};menu.appendChild(dl);
  d.body.appendChild(menu);place($("#k79more"));menu.style.left="auto";menu.style.right="14px"}}
d.addEventListener("click",function(e){if(menu&&!menu.contains(e.target))close()});
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("resize",close);

/* ---------- composer ---------- */
var inb,ta,go,vb,chips;
function composer(){
 inb=$("#in");ta=$("#ta");go=$("#go");if(!inb||!ta||!go)return false;if($("#k79v"))return true;
 vb=mk("button","k79v",IC.voice);vb.type="button";vb.setAttribute("aria-label","Voice");vb.title="Voice";
 vb.onclick=function(e){e.preventDefault();try{T()&&T().voiceOn()}catch(_){}};
 inb.insertBefore(vb,go);
 chips=mk("div","k79chips");
 [["Build a website",IC.web,"Build me a website: "],["Create an image",IC.img,"/image "],["Fix my code",IC.code,"/fix "]].forEach(function(c){
  var b=mk("button",null,c[1]+"<span></span>");b.type="button";b.lastChild.textContent=c[0];
  b.onclick=function(){ta.value=c[2];ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus();try{ta.setSelectionRange(ta.value.length,ta.value.length)}catch(_){}};chips.appendChild(b)});
 inb.parentNode.insertBefore(chips,inb);
 return true}
function sync(){
 if(!inb||!ta)return;
 var busy=false;try{busy=!!(T()&&T().busy)}catch(_){}
 inb.classList.toggle("k79e",!ta.value.trim()&&!busy);
 if(chips)chips.hidden=!$("#log .home")}

/* ---------- action row under answers ---------- */
function plain(row){var b=$(".body",row);return((b&&b.innerText)||"").trim()}
function copy(t,btn){var done=function(){btn.innerHTML=IC.ok;setTimeout(function(){btn.innerHTML=IC.cp},1200)};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){fb(t)&&done()})}else if(fb(t))done()}
function fb(t){var a=d.createElement("textarea");a.value=t;a.readOnly=true;a.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px";d.body.appendChild(a);a.select();var ok=false;try{ok=d.execCommand("copy")}catch(_){}a.remove();return ok}
function actions(){
 var t=T();if(!t)return;var busy=!!t.busy,all=d.querySelectorAll("#log>.a"),lastA=all[all.length-1];
 [].forEach.call(all,function(r){
  var has=r.querySelector(":scope>.k79act");
  var b=$(".body",r);
  var skip=!b||b.querySelector(".gen,.spin,.pic,img,video,canvas")||r.querySelector(".spin")||!plain(r);
  if(skip||busy&&r===lastA){if(has)has.remove();return}
  if(has)return;
  var a=mk("div",null);a.className="k79act";
  var sp=mk("button",null,IC.spk);sp.type="button";sp.title="Read aloud";sp.setAttribute("aria-label","Read aloud");
  sp.onclick=function(){try{var V=window.XMM_VOICE;if(V){V.unlock();V.speak(plain(r))}}catch(_){}};
  var cb=mk("button",null,IC.cp);cb.type="button";cb.title="Copy";cb.setAttribute("aria-label","Copy");
  cb.onclick=function(){copy(plain(r),cb)};
  var db=mk("button",null,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>');db.type="button";db.title="Download voice";db.setAttribute("aria-label","Download voice");
  db.onclick=function(){var V=window.XMM_VOICE;if(!V||db.disabled)return;db.disabled=true;db.style.opacity=".5";V.download(plain(r),"xmm-ai-voice").then(function(){},function(){}).then(function(){db.disabled=false;db.style.opacity=""})};
  a.appendChild(sp);a.appendChild(db);a.appendChild(cb);r.appendChild(a)})}

function boot(){topbar();composer();sync();paint()}
var n=0,iv=setInterval(function(){boot();if(++n>60)clearInterval(iv)},250);
setInterval(function(){paint();sync();actions()},500);
var lg=d.getElementById("log");if(lg)new MutationObserver(function(){sync();actions()}).observe(lg,{childList:true});
ta=$("#ta");if(ta){ta.addEventListener("input",sync);
 /* other scripts keep writing placeholder="Ask": keep ours, but let the "files ready" / code-tab hints through */
 var DEF="Type a message or hold to speak",cur=DEF;
 try{Object.defineProperty(ta,"placeholder",{configurable:true,get:function(){return cur},set:function(v){v=String(v);cur=(/file\(s\) ready|^Describe what to build/.test(v))?v:DEF;if(ta.getAttribute("placeholder")!==cur)ta.setAttribute("placeholder",cur)}});ta.placeholder=DEF}catch(_){}}
boot();
})();
