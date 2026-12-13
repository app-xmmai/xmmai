/* v894: upload bottom sheet. The + button slides it up from the bottom: camera, photos, videos, files. */
(function(){"use strict";
var d=document,w=window,box=null,recent=[],urls=[];
var ACC=".txt,.md,.json,.csv,.js,.ts,.jsx,.tsx,.py,.html,.css,.java,.c,.cpp,.h,.go,.rs,.php,.rb,.sh,.sql,.xml,.yml,.yaml,.log,.ini,.toml,image/*";
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function ic(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var CAM=ic('<path d="M4 8.500A2 2 0 016 6.500h1.600L9 4.500h6l1.400 2H18a2 2 0 012 2V17a2 2 0 01-2 2H6a2 2 0 01-2-2z"/><circle cx="12" cy="12.500" r="3.200"/>'),
 IMG=ic('<rect x="3.5" y="4" width="17" height="16" rx="3.5"/><circle cx="8.8" cy="9.3" r="1.2"/><path d="M4 17.500l5-5 4 4 2.500-2.500 5 5"/>'),
 VID=ic('<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/>'),
 CLIP=ic('<path d="M20 11.500l-7.800 7.800a5 5 0 01-7-7l8.300-8.300a3.300 3.300 0 014.700 4.700l-8.300 8.300a1.700 1.700 0 01-2.400-2.400l7.600-7.600"/>');

function build(){
 box=d.createElement("div");box.id="u886";box.setAttribute("aria-hidden","true");
 box.innerHTML='<div class="sh" role="dialog" aria-modal="true" aria-label="Add to chat">'+
  '<div class="hd"><b>Library</b><button type="button" class="al">Allow photo access</button></div>'+
  '<div class="tiles"></div>'+
  '<div class="rows"><button type="button" data-a="video">'+VID+'<span>Add videos</span></button><button type="button" data-a="file">'+CLIP+'<span>Add files</span></button></div></div>';
 d.body.appendChild(box);
 box.addEventListener("click",function(e){
  if(e.target===box)return close();
  if(e.target.closest(".al"))return pick("image/*",true);
  var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a;
  if(a==="camera")pick("image/*",false,"environment");else if(a==="photos")pick("image/*",true);
  else if(a==="video")pick("video/*",false);else if(a==="file")pick(ACC,true);
  else if(a==="recent"){hand([recent[+b.dataset.i]]);close()}});
 d.addEventListener("keydown",function(e){if(e.key==="Escape"&&box.classList.contains("on"))close()})}

/* a web page can't list the phone's gallery, so the spare tiles show pictures picked earlier */
function draw(){
 urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];
 var h='<button type="button" class="tl" data-a="camera" aria-label="Camera">'+CAM+'</button><button type="button" class="tl" data-a="photos" aria-label="Photos">'+IMG+'</button>';
 recent.forEach(function(f,i){var u=URL.createObjectURL(f);urls.push(u);h+='<button type="button" class="tl pic" data-a="recent" data-i="'+i+'" aria-label="Add '+esc(f.name)+'" style="background-image:url('+u+')"></button>'});
 for(var n=recent.length;n<2;n++)h+='<i class="tl ph"></i>';
 box.querySelector(".tiles").innerHTML=h}

function pick(accept,many,capture){
 var f=d.createElement("input");f.type="file";f.multiple=!!many;f.accept=accept;if(capture)f.setAttribute("capture",capture);
 f.style.cssText="position:fixed;left:-99999px;width:0;height:0;opacity:0;pointer-events:none";
 d.body.appendChild(f);
 f.onchange=function(){var got=[].slice.call(f.files||[]);f.remove();if(!got.length)return;
  got.forEach(function(x){if(/^image\//.test(x.type)){recent=recent.filter(function(r){return r.name!==x.name||r.size!==x.size});recent.unshift(x)}});
  recent=recent.slice(0,8);hand(got);close()};
 f.addEventListener("cancel",function(){f.remove()});
 f.click()}

/* give the files to the app's own #fi input */
function hand(files){
 var target=d.getElementById("fi");if(!target)return;
 var dt=new DataTransfer();files.forEach(function(x){dt.items.add(x)});target.files=dt.files;
 target.dispatchEvent(new Event("change",{bubbles:true}))}

function open(){
 if(!box)build();draw();box.setAttribute("aria-hidden","false");
 void box.offsetHeight;box.classList.add("on")}
function close(){if(!box)return;box.classList.remove("on");box.setAttribute("aria-hidden","true")}
w.XMM_UPLOAD={open:open,close:close};

/* window-capture runs before every other handler, so the old attach menus never open */
w.addEventListener("click",function(e){
 var b=e.target&&e.target.closest&&e.target.closest("#plus,#attBtn,#x815u");
 if(!b||b.getAttribute("aria-disabled")==="true")return;e.preventDefault();e.stopImmediatePropagation();open()},true);
})();
