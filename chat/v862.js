/* v862: Settings > Personalization. Manage what the AI remembers (stored on this device). */
(function(){"use strict";
var d=document,box;
function M(){return window.XMM_MEM}
function build(){
 box=d.createElement("div");box.id="xmm-pers";
 box.innerHTML='<div class="bx" role="dialog" aria-label="Personalization"><header><h3>Personalization</h3><button type="button" data-x aria-label="Close">✕</button></header>'+
 '<div class="row"><div>Auto memory<small>XMM AI saves key things you tell it</small></div><button type="button" class="sw" role="switch" aria-label="Auto memory"><i></i></button></div>'+
 '<form><input maxlength="300" placeholder="Add a memory for the AI" aria-label="Add a memory"><button type="submit">Add</button></form><div class="ls"></div><button type="button" class="all">Delete all memories</button></div>';
 d.body.appendChild(box);
 box.addEventListener("click",function(e){
  if(e.target===box||e.target.closest("[data-x]")){box.classList.remove("on");return}
  if(e.target.closest(".sw")){M().auto=!M().auto;paint();return}
  var del=e.target.closest("[data-del]");if(del){M().del(+del.dataset.del);paint();return}
  var all=e.target.closest(".all");if(all){if(all.dataset.sure){M().clear();paint()}else{all.dataset.sure="1";all.textContent="Tap again to delete everything"}}});
 box.addEventListener("change",function(e){var i=e.target.dataset.i;if(i!=null){M().set(+i,e.target.value);paint()}});
 box.querySelector("form").addEventListener("submit",function(e){e.preventDefault();var i=this.querySelector("input");if(M().add(i.value))i.value="";paint()})}
function paint(){
 var list=M().list(),ls=box.querySelector(".ls"),all=box.querySelector(".all");
 box.querySelector(".sw").setAttribute("aria-checked",String(M().auto));
 ls.textContent="";all.hidden=!list.length;delete all.dataset.sure;all.textContent="Delete all memories";
 if(!list.length){ls.innerHTML='<div class="empty">No memories yet.</div>';return}
 list.forEach(function(t,i){var r=d.createElement("div");r.className="it";var f=d.createElement("input");f.value=t;f.dataset.i=i;f.maxLength=300;f.setAttribute("aria-label","Memory "+(i+1));
  var b=d.createElement("button");b.type="button";b.dataset.del=i;b.textContent="✕";b.setAttribute("aria-label","Delete memory "+(i+1));r.appendChild(f);r.appendChild(b);ls.appendChild(r)})}
window.XMM_PERS={open:function(){if(!M())return;if(!box)build();paint();box.classList.add("on")}};
})();
