/* XMM AI PC layout (v489): Kimi-style desktop screen. Only runs on wide screens with a mouse. Phone UI untouched. */
(function(){
"use strict";
var mq=matchMedia("(min-width:1100px) and (hover:hover) and (pointer:fine)");
var B=document.body,$=function(s,r){return(r||document).querySelector(s)};
var st=document.createElement("style");st.textContent=".pc-x{display:none!important}";document.head.appendChild(st);
function svg(d){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'}
var IC={
 panel:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'),
 dl:svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/>'),
 code:svg('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
 folder:svg('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
 img:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>'),
 doc:svg('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5zM14 3.5V8h4M9 12.5h6M9 16h6"/>'),
 sheet:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M9.5 4.5v15"/>'),
 slides:svg('<rect x="3.5" y="4.5" width="17" height="11" rx="2"/><path d="M12 15.5v4M8 19.5h8"/>'),
 research:svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
 study:svg('<path d="M3 9.5 12 5l9 4.5-9 4.5zM7 12v4.5c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5V12"/>'),
 bulb:svg('<path d="M9.5 18h5M10 21h4M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-.6c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z"/>'),
 cube:svg('<path d="M12 3.5 20 8v8l-8 4.5L4 16V8zM4 8l8 4.5L20 8M12 12.5v8"/>'),
 hammer:svg('<path d="m14 6 4 4-8.5 8.5a2.1 2.1 0 0 1-3-3zM12 8l-2-2 3-2.5 5 5L15.5 11"/>'),
 face:svg('<circle cx="12" cy="12" r="8.5"/><path d="M9 10v.5M15 10v.5M9 14.5c1 1 5 1 6 0"/>'),
 plug:svg('<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0zM12 16v4.5"/>'),
 clock:svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5M5 4.5 3.5 6M19 4.5 20.5 6"/>'),
 dots:svg('<circle cx="5.5" cy="12" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="18.5" cy="12" r=".6"/>'),
 newp:svg('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM12 11v5M9.5 13.5h5"/>'),
 chev:svg('<path d="m9 6 6 6-6 6"/>')};
var CH=[["3D Make",IC.cube,"Create a 3D model of "],["Slides",IC.slides,"Make a slide deck about "],["Deep Research",IC.research,"Research in depth: "],["Build",IC.hammer,"Build me an app that "],["Docs",IC.doc,"Write a document about "],["Sheets",IC.sheet,"Make a spreadsheet that tracks "],["Image",IC.img,"Create an image of "],["Study",IC.study,"Help me study "]];
var IDEAS=["Explain how black holes work like I'm 12","Plan a 3-day trip to Tokyo on a budget","Write a Python script that renames files by date","Give me a 20-minute home workout","Draft a polite email asking for a deadline extension","Quiz me on world capitals, one question at a time"];
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function fill(t){var m=$("#msg");if(!m)return;m.value=t;m.dispatchEvent(new Event("input",{bubbles:true}));m.focus();try{m.setSelectionRange(t.length,t.length)}catch(e){}}
function installed(){try{return !!navigator.standalone||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||/XMMAI-Desktop/.test(navigator.userAgent)}catch(e){return false}}
function uname(){try{var n=JSON.parse(localStorage.getItem("xmm.name")||'""');return n||""}catch(e){return""}}
var NAV=[["My XMM",IC.face,"Tell me about yourself and what you can do for me"],["Plugins",IC.plug,"Which plugins can you use? "],["Task Center",IC.clock,"Schedule a task for me: "],["Inspiration",IC.bulb,"__idea"],["Slides",IC.slides,"Make a slide deck about "],["3D Make",IC.cube,"Create a 3D model of ","New"],["More",IC.dots,"__more"]];
function doNav(x){if(x[2]==="__idea")return fill(IDEAS[Math.floor(Math.random()*IDEAS.length)]);if(x[2]==="__more"){var c=$(".pc-cs");if(c)c.scrollLeft+=220;return}fill(x[2])}
var opened=0;
function build(){
 var pc=mq.matches;
 var d=$("#clDrawer"),top=$("#clTop"),conv=$("#convo"),dock=$("#mainChat .dock"),comp=$(".composer"),vc=$("#viewChat"),menu=$("#clMenu");
 if(!d||!top||!conv||!dock||!comp||!vc||!menu)return false;
 if(pc&&!opened){opened=1;if(!B.classList.contains("cl-drawer"))menu.click()}
 var dh=$(".cl-dh",d),ds=$("#clDs",d),db=$(".cl-db",d);
 if(pc&&dh&&!$("#pcCol")){var c=el("button","pc-x pc-col",IC.panel);c.id="pcCol";c.type="button";c.setAttribute("aria-label","Close sidebar");c.onclick=function(){menu.click()};dh.appendChild(c)}
 if(ds&&!$(".cl-nr[data-n=code]",ds)){var r=el("button","cl-nr pc-x",IC.code+"<span>Code</span>");r.dataset.n="code";r.type="button";var rl=$(".cl-rl",ds);ds.insertBefore(r,rl||null)}
 var nc=ds&&$(".cl-nr[data-n=chats]",ds);
 if(pc&&nc&&!$("#pcNav")){var nv=el("div","pc-x pc-nav");nv.id="pcNav";NAV.forEach(function(x){var b=el("button","pc-nvr",x[1]+"<span>"+x[0]+"</span>"+(x[3]?'<em>'+x[3]+'</em>':""));b.type="button";b.onclick=function(){doNav(x)};nv.appendChild(b)});
  nv.appendChild(el("div","pc-pl","Projects"));var np=el("button","pc-nvr",IC.newp+"<span>New project</span>");np.type="button";np.onclick=function(){var t=$('.sidenav2 [data-k="notebooks"]');if(t)t.click()};nv.appendChild(np);
  nc.parentNode.insertBefore(nv,nc.nextSibling)}
 if(pc&&db&&!$("#pcUn")){var u=el("span","pc-x pc-un",uname()||"Log in");u.id="pcUn";var av=$("#clAv",db);db.insertBefore(u,av?av.nextSibling:db.firstChild);
  if(!installed()){var b=el("button","pc-x pc-dl",IC.dl);b.type="button";b.id="pcDl";b.setAttribute("aria-label","Install app");b.onclick=doInst;db.insertBefore(b,$("#clNc",db))}}
 if(pc&&!$("#pcInst")&&!installed()){var i=el("button","pc-x pc-inst",IC.dl+"<span>Download for Desktop</span>");i.id="pcInst";i.type="button";i.onclick=doInst;var pill=$("#clPill",top);top.insertBefore(i,pill||null)}
 if(pc&&!$("#pcLog")){var lg=el("button","pc-x pc-log","Log in");lg.id="pcLog";lg.type="button";lg.onclick=function(){var a=$("#clAv");if(a)a.click()};var pi=$("#pcInst");top.insertBefore(lg,pi||$("#clPill",top)||null)}
 if(pc&&!$("#pcMd")){var cm=$(".composer");if(cm){var md=el("span","pc-x pc-md","XMM AI <b>High</b>");md.id="pcMd";cm.appendChild(md)}}
 if(!$(".pc-word",conv)){conv.insertBefore(el("div","pc-x pc-word","XMM AI"),conv.firstChild)}
 if(!$(".pc-chips")){
  var ch=el("div","pc-x pc-chips",'<div class="pc-cs"></div><button type="button" class="pc-nx" aria-label="More">'+IC.chev+'</button>');
  var cs=$(".pc-cs",ch);CH.forEach(function(x){var b=el("button","pc-chip",x[1]+"<span>"+x[0]+"</span>");b.type="button";b.onclick=function(){fill(x[2])};cs.appendChild(b)});
  $(".pc-nx",ch).onclick=function(){cs.scrollLeft+=220;if(cs.scrollLeft+cs.clientWidth>=cs.scrollWidth-4)cs.scrollLeft=0};
  if(pc){
   var s=el("div","pc-x pc-strip",'<button type="button" data-p="nb">'+IC.folder+'Choose project</button><button type="button" data-p="code">'+IC.plug+'Plugins</button>');
   s.onclick=function(e){var b=e.target.closest("button");if(!b)return;var t=b.dataset.p==="code"?$("#sideCode"):$('.sidenav2 [data-k="notebooks"]');if(t)t.click()};
   comp.parentNode.insertBefore(s,comp.nextSibling);s.parentNode.insertBefore(ch,s.nextSibling)
  }else{comp.parentNode.insertBefore(ch,comp)}}
 if(pc&&!$(".pc-insp",vc)){var n=el("button","pc-x pc-insp",IC.bulb+"<span>Explore inspiration</span>");n.type="button";n.onclick=function(){fill(IDEAS[Math.floor(Math.random()*IDEAS.length)])};vc.appendChild(n)}
 var m=$("#msg");if(m&&m.dataset.pcPh==null){m.dataset.pcPh=m.getAttribute("placeholder")||"";m.setAttribute("placeholder","Ask anything, or task an agent...")}
 return true}
function doInst(){var b=$('[data-act="install"]');if(b)b.click()}
function sw(){Array.prototype.forEach.call(document.querySelectorAll(".pc-chips,.pc-strip,.pc-insp"),function(x){x.remove()});if(!mq.matches){B.classList.remove("cl-drawer");opened=0}build()}
var n=0,iv=setInterval(function(){if(build()||++n>80)clearInterval(iv)},250);
(mq.addEventListener?mq.addEventListener("change",sw):mq.addListener(sw));
window.addEventListener("keydown",function(e){if(!mq.matches)return;if((e.ctrlKey||e.metaKey)&&(e.key||"").toLowerCase()==="k"){e.preventDefault();e.stopImmediatePropagation();var r=$('#clDrawer .cl-nr[data-n="chats"]');if(r)r.click();var m=$("#msg");if(m)m.focus()}},true);
})();
