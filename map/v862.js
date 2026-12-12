/* XMM Maps v862: bottom search sheet, directions panel, map controls, menu, location sharing, space view. */
(function(){"use strict";
var N=window.XMM_NAV,d=document,el=null,sheet,dir,menu,space=null,globe=null,sig="",alts=[],open=false,adding=false;
window.XMM_MODE="car";window.XMM_STOPS=[];window.XMM_FROM=null;
function ic(p,f){return'<svg viewBox="0 0 24 24" fill="'+(f?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var I={
 globe:ic('<circle cx="12" cy="12" r="9"/><path d="M5 7.5l3.5 1 1.5 2.5-2 2 .5 3 2 1.5-.5 3M14 3.5l-1 3 3 1.5 4-1M20.5 14l-3.5-1.5-2.5 2 1.5 2.5-.5 2.5"/>'),
 loc:ic('<path d="M20 4L3.5 11.2l7.4 1.9 1.9 7.4z"/>'),locf:ic('<path d="M20 4L3.5 11.2l7.4 1.9 1.9 7.4z"/>',1),
 search:ic('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
 mic:ic('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>'),
 user:ic('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.8-5.4 7-5.4s6.2 1.8 7 5.4"/>'),
 share:ic('<path d="M12 15V4M8 7.5L12 3.5l4 4M8 11H6v9h12v-9h-2"/>'),
 x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),
 car:ic('<path d="M5 11l1.5-4.5h11L19 11M4 11h16v6H4zM6.5 17v2M17.5 17v2"/><path d="M7.5 14h.01M16.5 14h.01"/>'),
 walk:ic('<circle cx="13" cy="4.5" r="1.6"/><path d="M12.5 8l-1.5 6 3 3 .5 4M11 14l-2.5 7M12.5 8L9 10v3M12.5 9l2 3 2.5 1"/>'),
 transit:ic('<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 11h12M9 14h.01M15 14h.01M8 20l1.5-3.5M16 20l-1.5-3.5"/>'),
 bike:ic('<circle cx="6" cy="16" r="3.8"/><circle cx="18" cy="16" r="3.8"/><path d="M6 16l4-7h5l3 7M10 9l3 7H6M14 6h2.5"/>'),
 ride:ic('<circle cx="11" cy="5" r="1.7"/><path d="M11 8.5v6M11 10l5-4M10.99 14.5L8.5 21M11 14.5l2.5 6.5"/>'),
 plus:ic('<path d="M12 6v12M6 12h12"/>'),dot:ic('<circle cx="12" cy="12" r="5"/>',1),flag:ic('<path d="M7 21V4h11l-2.5 4 2.5 4H7"/>'),
 link:ic('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),
 pin:ic('<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 00-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
 layers:ic('<path d="M12 4l9 4.5-9 4.5-9-4.5zM3 13l9 4.5 9-4.5"/>'),chat:ic('<path d="M4 5h16v11H9l-5 4z"/>')
};
function mk(c,h,t){var e=d.createElement(t||"div");e.className=c;if(h!=null)e.innerHTML=h;if(t==="button")e.type="button";return e}
function $(s){return el&&el.querySelector(s)}
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function time(s){var m=Math.max(1,Math.round(s/60)),h=Math.floor(m/60);return h?h+" hr "+(m%60)+" min":m+" min"}
function dist(m){return m>=1000?(m/1000).toFixed(m>=1e5?0:1)+" km":Math.round(m)+" m"}
function say(t){N.say(t)}
function setOpen(v){open=v;if(sheet)sheet.classList.toggle("open",v);sig=""}

function build(){
 el.classList.add("x862");
 sheet=mk("x-sheet");var grab=mk("x-grab","<i></i>","button");grab.setAttribute("aria-label","Expand or collapse");
 var bar=$(".sbar"),inp=bar.querySelector("input"),res=$(".res");
 inp.placeholder="Search Maps";bar.classList.remove("gl");
 var mic=mk("x-mic",I.mic,"button");mic.setAttribute("aria-label","Voice search");
 var me=mk("x-me",I.user,"button");me.setAttribute("aria-label","Menu");
 bar.insertAdjacentHTML("afterbegin",'<span class="x-si">'+I.search+'</span>');bar.appendChild(mic);bar.appendChild(me);
 dir=mk("x-dir");sheet.appendChild(grab);sheet.appendChild(bar);sheet.appendChild(res);sheet.appendChild(dir);el.appendChild(sheet);
 var ctl=mk("x-ctl",'<button type="button" class="x-globe" aria-label="Space view">'+I.globe+'</button><button type="button" class="x-loc" aria-label="My location">'+I.loc+'</button>');el.appendChild(ctl);
 var lf=mk("x-left",'<button type="button" class="x-comp" aria-label="Face north"><i></i><b>N</b></button><button type="button" class="x-3d" aria-label="2D or 3D">3D</button>');el.appendChild(lf);
 menu=mk("x-menu");el.appendChild(menu);
 ctl.querySelector(".x-globe").onclick=toggleSpace;ctl.querySelector(".x-loc").onclick=locate;
 lf.querySelector(".x-comp").onclick=function(){N.north()};lf.querySelector(".x-3d").onclick=function(){exitSpace();N.toggle3D()};
 me.onclick=showMenu;
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)mic.hidden=true;
 mic.onclick=function(){var r=new SR();r.onresult=function(e){inp.value=e.results[0][0].transcript;inp.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"}))};r.onerror=function(){say("Voice search unavailable")};r.start()};
 inp.addEventListener("focus",function(){setOpen(false);sheet.classList.add("typing")});
 inp.addEventListener("blur",function(){setTimeout(function(){sheet&&sheet.classList.remove("typing")},250)});
 var y=null;
 function down(e){if(e.target.closest("input,.x-mic,.x-me"))return;y=e.clientY}
 function up(e){if(y==null)return;var dy=e.clientY-y;y=null;if(dy<-30)setOpen(true);else if(dy>30)setOpen(false);else if(e.target.closest(".x-grab"))setOpen(!open)}
 [grab,bar,dir].forEach(function(n){n.addEventListener("pointerdown",down);n.addEventListener("pointerup",up);n.addEventListener("pointercancel",up)});
 dir.addEventListener("click",onDir);
 dir.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.classList.contains("x-add-in"))addStop(e.target.value)});
}

function row(cls,icon,label,extra){return'<div class="x-row '+cls+'"><i>'+icon+'</i>'+label+(extra||"")+'</div>'}
function paint(S){
 var has=!!(S.q||S.dest),m=window.XMM_MODE,na=m==="transit"||m==="ride";
 var from=window.XMM_FROM?window.XMM_FROM.name:"My Location",to=S.q?String(S.q).split(",")[0]:"";
 var h='<div class="x-hd"><button type="button" class="x-c" data-a="share" aria-label="Share">'+I.share+'</button><div><b>Directions</b><button type="button" class="x-opt" data-a="menu">Options</button></div><button type="button" class="x-c" data-a="close" aria-label="Close">'+I.x+'</button></div>';
 h+='<div class="x-modes">'+["car","walk","transit","bike","ride"].map(function(k){return'<button type="button" data-m="'+k+'" aria-label="'+k+'" class="'+(k===m?"on":"")+'">'+I[k]+'</button>'}).join("")+'</div>';
 h+='<div class="x-stops">'+row("from",I.dot,'<button type="button" data-a="from">'+esc(from)+'</button>')+
  window.XMM_STOPS.map(function(x,i){return row("via",I.pin,'<span>'+esc(x.name)+'</span>','<button type="button" class="x-rm" data-rm="'+i+'" aria-label="Remove stop">'+I.x+'</button>')}).join("")+
  row("to",I.flag,'<button type="button" data-a="to">'+esc(to||"Choose destination")+'</button>')+
  (adding?row("add",I.plus,'<input class="x-add-in" placeholder="Stop name, then Enter" enterkeyhint="done">'):row("add",I.plus,'<button type="button" data-a="add">Add Stop</button>'))+'</div>';
 if(na)h+='<div class="x-card"><div><small>'+(m==="transit"?"Transit":"Ride")+' directions aren’t available yet.</small></div></div>';
 else if(has&&S.coords.length>1)h+='<div class="x-card"><div><b>'+time(S.straight?S.total/13:S.dur)+'</b><small>'+new Date(Date.now()+S.dur*1000).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})+' ETA · '+dist(S.total)+'</small><small>'+(S.straight?"Straight line only, no road route":(S.routes[S.cur]||{}).tag==="Best"?"Fastest":(S.routes[S.cur]||{}).tag||"")+'</small></div><button type="button" class="x-go" data-a="go">»<span>Steps</span></button></div>';
 else h+='<div class="x-card"><div><small>'+(!has?"Search for a destination to get a route.":!S.pos&&!window.XMM_FROM?"Turn on location, or tap My Location to set a start.":"Finding route…")+'</small></div></div>';
 var c=$(".sheet .call"),w=$(".sheet .web"),x="";
 [[c,"Call"],[w,"Website"]].forEach(function(a){if(has&&a[0]&&!a[0].classList.contains("off")&&a[0].getAttribute("href"))x+='<a href="'+esc(a[0].getAttribute("href"))+'" target="_blank" rel="noopener">'+a[1]+'</a>'});
 dir.innerHTML=h+(x?'<div class="x-links">'+x+'</div>':"");
}
function onDir(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a,S=N.state();
 if(b.dataset.m){window.XMM_MODE=b.dataset.m;sig="";if(b.dataset.m!=="transit"&&b.dataset.m!=="ride")N.reroute();return}
 if(b.dataset.rm!=null){window.XMM_STOPS.splice(+b.dataset.rm,1);sig="";N.reroute();return}
 if(a==="share")shareLink(S.dest||S.pos,S.q||"My location");
 else if(a==="menu")showMenu();
 else if(a==="close"){window.XMM_STOPS=[];window.XMM_FROM=null;adding=false;setOpen(false);if(S.q||S.dest)$(".sheet .cls").click()}
 else if(a==="to"){setOpen(false);$(".sbar input").focus()}
 else if(a==="add"){if(!S.dest){say("Choose a destination first");return}adding=true;sig="";tick();var i=$(".x-add-in");if(i)i.focus()}
 else if(a==="from"){var v=prompt("Start from (leave empty for My Location)","");if(v===null)return;if(!v.trim()){window.XMM_FROM=null;sig="";N.reroute();return}find(v,function(p){window.XMM_FROM=p;sig="";N.reroute()})}
 else if(a==="go"){window.XMM_FROM=null;if(!S.pos){say("Turn on location to start");return}setOpen(false);$(".sheet .st").click()}}
function find(v,cb){var S=N.state(),c=window.XMM_COORD&&XMM_COORD(v);if(c)return cb({name:v,ll:c});
 var box=S.pos?"&viewbox="+(S.pos[1]-1)+","+(S.pos[0]+1)+","+(S.pos[1]+1)+","+(S.pos[0]-1):"";
 fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1"+box+"&q="+encodeURIComponent(v)).then(function(r){return r.json()}).then(function(j){if(!j[0])return say("Place not found");cb({name:j[0].display_name.split(",")[0],ll:[+j[0].lat,+j[0].lon]})}).catch(function(){say("Search failed")})}
function addStop(v){if(!v.trim()){adding=false;sig="";return}find(v,function(p){window.XMM_STOPS.push(p);adding=false;sig="";N.reroute()})}

/* ---- menu and sharing ---- */
function copy(t,msg){var old=function(){var a=d.createElement("textarea");a.value=t;d.body.appendChild(a);a.select();var ok=false;try{ok=d.execCommand("copy")}catch(e){}a.remove();if(ok)say(msg);else prompt("Copy this",t)};
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){say(msg)},old);else old()}
function url(p){return location.origin+location.pathname+"?q="+p[0].toFixed(6)+","+p[1].toFixed(6)}
function shareLink(p,title){if(!p){say("No location to share yet");return}var u=url(p);if(navigator.share)navigator.share({title:title,url:u}).catch(function(e){if(!e||e.name!=="AbortError")copy(u,"Link copied")});else copy(u,"Link copied")}
function mine(cb){N.locate(function(p){if(!p)say("Allow location access to share it");else cb(p)})}
function item(k,icon,label,on){return'<button type="button" data-k="'+k+'" class="'+(on?"on":"")+'">'+icon+'<span>'+label+'</span></button>'}
function showMenu(){var S=N.state();
 menu.innerHTML='<div class="bx"><header><b>Menu</b><button type="button" data-k="x" aria-label="Close">'+I.x+'</button></header><small>Share my location</small><div class="gp">'+item("link",I.link,"Share as link")+item("coords",I.pin,"Copy coordinates")+'</div><small>Map</small><div class="gp">'+
  item("light",I.layers,"Light",S.th==="light")+item("dark",I.layers,"Dark",S.th==="dark")+item("sat",I.layers,"Satellite",S.th==="sat")+item("space",I.globe,"Space view",!!(space&&space.classList.contains("on")))+
  '</div><small>Tools</small><div class="gp">'+item("dir",I.car,"Directions")+item("ai",I.mic,"Talk to XMM AI")+item("type",I.chat,"Type to XMM AI")+'</div></div>';
 menu.classList.add("on");
 menu.onclick=function(e){var b=e.target.closest("button"),k=b&&b.dataset.k;if(e.target!==menu&&!k)return;menu.classList.remove("on");
  if(k==="link")mine(function(p){shareLink(p,"My location")});
  else if(k==="coords")mine(function(p){copy(p[0].toFixed(6)+", "+p[1].toFixed(6),"Coordinates copied")});
  else if(k==="light"||k==="dark"||k==="sat"){exitSpace();N.theme(k)}
  else if(k==="space")toggleSpace();
  else if(k==="dir")setOpen(true);
  else if(k==="ai")N.askAI();
  else if(k==="type")N.typeAI()}}

/* ---- location and space view ---- */
function locate(){if(space&&space.classList.contains("on")){exitSpace()}N.locate(function(p){if(!p)say("Location is off. Allow it in settings.")})}
function exitSpace(){if(!space||!space.classList.contains("on"))return;space.classList.remove("on");el.classList.remove("in-space")}
function toggleSpace(){
 if(space&&space.classList.contains("on")){exitSpace();return}
 var S=N.state(),c=S.pos||(S.map?[S.map.getCenter().lat,S.map.getCenter().lng]:[25,30]);
 if(!space){space=mk("x-space");el.appendChild(space)}
 space.classList.add("on");el.classList.add("in-space");setOpen(false);
 gl(function(ok){if(!ok){exitSpace();say("Space view is not available");return}
  if(globe){globe.resize();globe.jumpTo({center:[c[1],c[0]],zoom:1.4});return}
  try{globe=new maplibregl.Map({container:space,center:[c[1],c[0]],zoom:1.4,maxPitch:0,attributionControl:{compact:true},style:{version:8,projection:{type:"globe"},sources:{s:{type:"raster",tileSize:256,maxzoom:18,tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],attribution:"Tiles © Esri"}},layers:[{id:"s",type:"raster",source:"s"}],sky:{"atmosphere-blend":["interpolate",["linear"],["zoom"],0,1,5,1,7,0]}}})}
  catch(e){exitSpace();say("Space view needs WebGL")}})}
function gl(cb){if(window.maplibregl)return cb(true);var u="https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl";
 var l=d.createElement("link");l.rel="stylesheet";l.href=u+".css";d.head.appendChild(l);
 var s=d.createElement("script");s.src=u+".js";s.onload=function(){cb(true)};s.onerror=function(){s.remove();cb(false)};d.head.appendChild(s)}

/* ---- route time bubbles on the map ---- */
function bubbles(S){
 alts.forEach(function(l){l.remove()});alts=[];
 if(!S.map||!window.L||S.driving||!S.routes.length||S.coords.length<2)return;
 S.routes.forEach(function(o,i){var pts=o.r.geometry.coordinates.map(function(c){return[c[1],c[0]]});
  if(i!==S.cur){var p=L.polyline(pts,{color:"#8ec2ff",weight:6,opacity:.95}).addTo(S.map).on("click",function(){N.pick(i)});p.bringToBack();alts.push(p)}
  var at=pts[Math.floor(pts.length*(.35+.18*i))];
  alts.push(L.marker(at,{zIndexOffset:800+(i===S.cur?50:0),icon:L.divIcon({className:"x-bub-w",iconSize:[0,0],html:'<div class="x-bub '+(i===S.cur?"on":"")+'">'+time(o.r.duration)+(i===S.cur&&o.tag==="Best"?"<small>Fastest</small>":"")+'</div>'})}).addTo(S.map).on("click",function(){N.pick(i)}))})}

var lastDest=null,lastMap=null,bsig="";
function tick(){
 var S=N.state();if(!S.el){el=null;return}
 if(S.el!==el){el=S.el;space=null;globe&&globe.remove();globe=null;alts=[];sig="";bsig="";build();setOpen(open)}
 if(S.map!==lastMap){lastMap=S.map;bsig=""}
 var key=S.dest?S.dest.join():"";if(key!==lastDest){if(key&&!open)setOpen(true);lastDest=key}
 var s=[S.q,key,S.cur,S.coords.length,Math.round(S.total),Math.round(S.dur),!!S.pos,window.XMM_MODE,window.XMM_STOPS.length,window.XMM_FROM&&window.XMM_FROM.name,adding,S.straight,!!$(".sheet .call:not(.off)")].join("|");
 if(s!==sig){sig=s;paint(S)}
 var b=[S.cur,S.coords.length,Math.round(S.total),S.routes.length,S.driving,!!S.map].join("|");if(b!==bsig){bsig=b;bubbles(S)}
 el.classList.toggle("driving",S.driving);
 var h=S.driving?0:sheet.offsetHeight;el.style.setProperty("--xh",h+"px");
 var deg=((S.heading%360)+360)%360,c=$(".x-comp");
 c.querySelector("b").textContent=["N","NE","E","SE","S","SW","W","NW"][Math.round(deg/45)%8];c.querySelector("i").style.transform="rotate("+(-deg)+"deg)";
 $(".x-3d").textContent=S.m3?"2D":"3D";
 var on=!!S.pos;var lb=$(".x-loc");if(lb.dataset.on!==String(on)){lb.dataset.on=on;lb.innerHTML=on?I.locf:I.loc}}
setInterval(tick,300);tick();
})();
