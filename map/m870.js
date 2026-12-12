/* XMM Maps v870: one small MapLibre app. The compass turns with the map and turns the map. */
(function(){"use strict";
var d=document,$=function(i){return d.getElementById(i)},LS=window.localStorage;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var toast;function say(t){$("say").textContent=t;$("say").hidden=false;clearTimeout(toast);toast=setTimeout(function(){$("say").hidden=true},3000)}
if(!window.maplibregl){say("Map could not load. Check your connection.");return}
var th="dark";try{th=LS.getItem("xmm.map.th")||(matchMedia("(prefers-color-scheme:light)").matches?"light":"dark")}catch(e){}
var SAT={version:8,sources:{s:{type:"raster",tileSize:256,maxzoom:18,tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],attribution:"Tiles © Esri"}},layers:[{id:"s",type:"raster",source:"s"}]};
function style(t){return t==="sat"?SAT:"https://tiles.openfreemap.org/styles/"+(t==="dark"?"dark":"liberty")}
var map;
try{map=new maplibregl.Map({container:"map",style:style(th),center:[51.389,35.689],zoom:11,maxPitch:65,attributionControl:{compact:true}})}
catch(e){say("This device cannot draw the map (WebGL is off).");return}
d.body.dataset.th=th;
var me=null,meM=null,pin=null,dest=null,name="",route=null,mode="car",steps=false,watch=null,seq=0;
function ll(p){return[p[1],p[0]]}
function draw(){
 var data={type:"Feature",geometry:{type:"LineString",coordinates:route?route.geometry.coordinates:[]},properties:{}};
 if(map.getSource("r")){map.getSource("r").setData(data);return}
 try{map.addSource("r",{type:"geojson",data:data});
  map.addLayer({id:"rc",type:"line",source:"r",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fff","line-width":9}});
  map.addLayer({id:"rl",type:"line",source:"r",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#0a84ff","line-width":6}})}catch(e){}}
map.on("styledata",function(){if(!map.getSource("r"))draw()});
map.on("error",function(){});

/* compass: the needle follows the map; tap = face north, drag = turn the map */
var comp=$("comp"),needle=$("needle");
function spin(){needle.style.transform="rotate("+(-map.getBearing())+"deg)";$("tilt").textContent=map.getPitch()>5?"2D":"3D"}
map.on("rotate",spin);map.on("pitch",spin);
var drag=null;
function ang(e){var r=comp.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
comp.addEventListener("pointerdown",function(e){drag={a:ang(e),b:map.getBearing(),moved:false,x:e.clientX,y:e.clientY};comp.setPointerCapture(e.pointerId)});
comp.addEventListener("pointermove",function(e){if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;if(drag.moved)map.setBearing(drag.b-(ang(e)-drag.a))});
comp.addEventListener("pointerup",function(){if(drag&&!drag.moved)map.easeTo({bearing:Math.abs(map.getBearing())<1?90:0,duration:500});drag=null});
comp.addEventListener("pointercancel",function(){drag=null});

function fmt(m){return m>=1000?(m/1000).toFixed(1)+" km":Math.round(m)+" m"}
function dur(s){var m=Math.max(1,Math.round(s/60));return m<60?m+" min":Math.floor(m/60)+" hr "+m%60+" min"}
function locate(cb){
 if(!navigator.geolocation)return say("Location is not available");
 if(watch!=null&&me){cb&&cb(me);return}
 var first=true;if(watch!=null)navigator.geolocation.clearWatch(watch);
 watch=navigator.geolocation.watchPosition(function(p){me=[p.coords.latitude,p.coords.longitude];
  if(!meM){var e=d.createElement("div");e.className="me";meM=new maplibregl.Marker({element:e}).setLngLat(ll(me)).addTo(map)}else meM.setLngLat(ll(me));
  $("loc").classList.add("on");if(first){first=false;cb&&cb(me)}},function(){navigator.geolocation.clearWatch(watch);watch=null;say("Allow location access first")},{enableHighAccuracy:true,timeout:15000,maximumAge:5000})}
function show(p,n,fly){dest=p;name=n;route=null;steps=false;try{window.XMM_ONSHOW&&XMM_ONSHOW(p,n)}catch(e){}
 if(pin)pin.remove();pin=new maplibregl.Marker({color:"#ff453a"}).setLngLat(ll(p)).addTo(map);
 if(fly!==false)map.flyTo({center:ll(p),zoom:15,duration:900});draw();paint()}
function clear(){dest=null;route=null;if(pin)pin.remove();pin=null;$("q").value="";$("out").innerHTML="";draw();try{window.XMM_HOME&&XMM_HOME()}catch(e){}}
function directions(){
 if(!me){say("Finding your location…");return locate(directions)}
 var n=++seq,prof={car:"routed-car/route/v1/driving/",foot:"routed-foot/route/v1/foot/",bike:"routed-bike/route/v1/bike/"}[mode];
 fetch("https://routing.openstreetmap.de/"+prof+me[1]+","+me[0]+";"+dest[1]+","+dest[0]+"?overview=full&geometries=geojson&steps=true").then(function(r){return r.json()}).then(function(j){
  if(n!==seq)return;if(!j.routes||!j.routes[0])return say("No route found");route=j.routes[0];draw();paint();
  var b=new maplibregl.LngLatBounds();route.geometry.coordinates.forEach(function(c){b.extend(c)});
  map.fitBounds(b,{padding:innerWidth<800?{top:70,bottom:Math.round(innerHeight*.5),left:40,right:70}:{top:60,bottom:60,left:420,right:80},bearing:map.getBearing()})}).catch(function(){say("Directions failed. Try again.")})}
function paint(){
 var h='<div class="info"><b>'+esc(name)+'</b>';
 if(route){h+='<span class="sub">'+dur(route.duration)+" · "+fmt(route.distance)+'</span><div class="bar">'+[["car","Drive"],["foot","Walk"],["bike","Bike"]].map(function(m){return'<button data-m="'+m[0]+'" class="'+(m[0]===mode?"on":"")+'">'+m[1]+'</button>'}).join("")+'<button data-a="steps">Steps</button><button data-a="x">Close</button></div>'}
 else h+='<span class="sub">'+dest[0].toFixed(5)+", "+dest[1].toFixed(5)+'</span><div class="bar"><button class="pri" data-a="dir">Directions</button><button data-a="share">Share</button><button data-a="x">Close</button></div>';
 h+="</div>";
 if(route&&steps)route.legs[0].steps.forEach(function(s){var m=s.maneuver;h+='<button class="it" data-go="'+m.location.join()+'">'+esc((m.type+" "+(m.modifier||"")).replace(/^\w/,function(c){return c.toUpperCase()}))+(s.name?" · "+esc(s.name):"")+'<small>'+fmt(s.distance)+"</small></button>"});
 $("out").innerHTML=h}
function share(p){var u=location.origin+location.pathname+"?q="+p[0].toFixed(6)+","+p[1].toFixed(6);
 var copy=function(){if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){say("Link copied")},function(){prompt("Copy this link",u)});else prompt("Copy this link",u)};
 if(navigator.share)navigator.share({url:u,title:"XMM Maps"}).catch(function(e){if(e.name!=="AbortError")copy()});else copy()}
var found=[];
function search(v,bd){
 v=v.trim();if(!v)return;var c=v.match(/^(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)$/);
 if(c&&Math.abs(c[1])<=90&&Math.abs(c[2])<=180)return show([+c[1],+c[2]],"Dropped pin");
 var n=++seq,o=map.getCenter();$("out").innerHTML='<div class="info">Searching…</div>';
 fetch("https://nominatim.openstreetmap.org/search?format=json&limit=6&viewbox="+[o.lng-1,o.lat+1,o.lng+1,o.lat-1].join()+"&q="+encodeURIComponent(v)+(bd?"&bounded=1":"")).then(function(r){return r.json()}).then(function(j){
  if(n!==seq)return;found=j;$("out").innerHTML=j.length?j.map(function(x,i){var p=x.display_name.split(",");return'<button class="it" data-i="'+i+'">'+esc(p[0])+'<small>'+esc(p.slice(1,4).join(","))+"</small></button>"}).join(""):'<div class="info">No places found</div>'}).catch(function(){$("out").innerHTML='<div class="info">Search failed. Try again.</div>'})}
$("sf").addEventListener("submit",function(e){e.preventDefault();try{window.XMM_ONQ&&XMM_ONQ($("q").value)}catch(x){}search($("q").value);$("q").blur()});
$("out").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.dataset;
 if(k.i!=null){var x=found[+k.i];show([+x.lat,+x.lon],x.display_name.split(",")[0])}
 else if(k.a==="dir")directions();else if(k.a==="share")share(dest);else if(k.a==="x")clear();
 else if(k.a==="steps"){steps=!steps;paint()}else if(k.m){mode=k.m;directions()}
 else if(k.go){map.flyTo({center:k.go.split(",").map(Number),zoom:17})}});
var press=null;
map.on("contextmenu",function(e){show([e.lngLat.lat,e.lngLat.lng],"Dropped pin",false)});
map.on("touchstart",function(e){clearTimeout(press);if(e.points.length===1)press=setTimeout(function(){show([e.lngLat.lat,e.lngLat.lng],"Dropped pin",false)},600)});
["touchend","touchmove","touchcancel","movestart"].forEach(function(t){map.on(t,function(){clearTimeout(press)})});
$("loc").onclick=function(){locate(function(p){map.flyTo({center:ll(p),zoom:16})})};
$("tilt").onclick=function(){map.easeTo({pitch:map.getPitch()>5?0:60,duration:500})};
$("layer").onclick=function(){th={light:"dark",dark:"sat",sat:"light"}[th];try{LS.setItem("xmm.map.th",th)}catch(e){}d.body.dataset.th=th;map.setStyle(style(th),{diff:false});say(th==="sat"?"Satellite":th==="dark"?"Dark":"Light")};
window.XMMMAP={map:map,show:show,search:search,locate:locate,say:say,share:share,directions:directions,cur:function(){return{p:dest,n:name}},me:function(){return me}};
spin();
var u=new URLSearchParams(location.search),q=u.get("q")||u.get("ll");if(q){$("q").value=q;search(q)}
})();
