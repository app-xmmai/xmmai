/* v886: upload bottom sheet. The + button opens a box that slides up from the bottom.
   "Choose file" picks files and keeps the box open; picked files show in a list;
   "Add" (top) puts them into the conversation. Hands the files to the app's own #fi input. */
(function(){"use strict";
var d=document,w=window,box=null,list=null,addB=null,files=[],urls=[];
var ACC=".txt,.md,.json,.csv,.js,.ts,.jsx,.tsx,.py,.html,.css,.java,.c,.cpp,.h,.go,.rs,.php,.rb,.sh,.sql,.xml,.yml,.yaml,.log,.ini,.toml,image/*";
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function size(n){return n<1024?n+" B":n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toFixed(1)+" MB"}
function isImg(f){return /^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name)}
function key(f){return f.name+"|"+f.size+"|"+f.lastModified}

function build(){
 box=d.createElement("div");box.id="u886";box.setAttribute("aria-hidden","true");
 box.innerHTML='<div class="sh" role="dialog" aria-modal="true" aria-label="Upload files"><div class="gr"></div>'+
  '<div class="tp"><button type="button" class="x" aria-label="Close">Cancel</button><b>Add files</b><button type="button" class="ad" disabled>Add</button></div>'+
  '<div class="ls" aria-live="polite"></div>'+
  '<button type="button" class="ch">Choose file</button></div>';
 d.body.appendChild(box);
 list=box.querySelector(".ls");addB=box.querySelector(".ad");
 box.addEventListener("click",function(e){if(e.target===box)close()});
 box.querySelector(".x").onclick=close;
 box.querySelector(".ch").onclick=choose;
 addB.onclick=commit;
 list.addEventListener("click",function(e){var b=e.target.closest("[data-rm]");if(!b)return;files.splice(+b.dataset.rm,1);draw()});
 d.addEventListener("keydown",function(e){if(e.key==="Escape"&&box.classList.contains("on"))close()})}

function draw(){
 urls.forEach(function(u){try{URL.revokeObjectURL(u)}catch(e){}});urls=[];
 if(!files.length){list.innerHTML='<div class="em">No files yet.<br>Tap “Choose file”, then tap Add.</div>'}
 else list.innerHTML=files.map(function(f,i){
  var th;if(isImg(f)){var u=URL.createObjectURL(f);urls.push(u);th='<div class="th" style="background-image:url('+u+')"></div>'}
  else{var m=f.name.match(/\.([a-z0-9]{1,5})$/i);th='<div class="th">'+esc(m?m[1]:"file")+'</div>'}
  return '<div class="it">'+th+'<div class="nm"><span>'+esc(f.name)+'</span><small>'+size(f.size)+'</small></div><button type="button" class="rm" data-rm="'+i+'" aria-label="Remove '+esc(f.name)+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'}).join("");
 addB.disabled=!files.length;addB.textContent=files.length?"Add ("+files.length+")":"Add"}

/* the file dialog does NOT close the box */
function choose(){
 var f=d.createElement("input");f.type="file";f.multiple=true;f.accept=ACC;
 f.style.cssText="position:fixed;left:-99999px;width:0;height:0;opacity:0;pointer-events:none";
 d.body.appendChild(f);
 f.onchange=function(){var seen={};files.forEach(function(x){seen[key(x)]=1});
  [].forEach.call(f.files||[],function(x){if(!seen[key(x)]){files.push(x);seen[key(x)]=1}});
  draw();try{f.remove()}catch(e){}};
 f.addEventListener("cancel",function(){try{f.remove()}catch(e){}});
 try{f.click()}catch(e){try{f.remove()}catch(x){}}}

function commit(){
 if(!files.length)return;
 var target=d.getElementById("fi")||d.getElementById("file");
 if(!target){target=d.createElement("input");target.type="file";target.id="file";target.multiple=true;target.style.cssText="position:fixed;left:-99999px;width:0;height:0;opacity:0";d.body.appendChild(target)}
 try{var dt=new DataTransfer();files.forEach(function(x){dt.items.add(x)});target.files=dt.files}catch(e){}
 target.dispatchEvent(new Event("change",{bubbles:true}));
 files=[];close()}

var lastFocus=null;
function open(){
 if(!box)build();lastFocus=d.activeElement;files=[];draw();
 box.setAttribute("aria-hidden","false");
 requestAnimationFrame(function(){requestAnimationFrame(function(){box.classList.add("on");var c=box.querySelector(".ch");try{c.focus({preventScroll:true})}catch(e){}})})}
function close(){
 if(!box)return;box.classList.remove("on");box.setAttribute("aria-hidden","true");
 setTimeout(function(){if(!box.classList.contains("on")){files=[];draw()}},360);
 try{lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})}catch(e){}}
w.XMM_UPLOAD={open:open,close:close};

/* window-capture runs before every other handler, so the old attach menus never open */
w.addEventListener("click",function(e){
 var b=e.target&&e.target.closest&&e.target.closest("#plus,#attBtn");
 if(!b||b.getAttribute("aria-disabled")==="true")return;e.preventDefault();e.stopImmediatePropagation();open()},true);
})();
