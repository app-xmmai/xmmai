/* v896 "Orbit": turns the look on and adds the starter cards to the home screen. */
(function(){"use strict";
var d=document;
var CARDS=[
 ["Sketch a website","Build me a one-page website for ",'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M3.5 9h17"/>'],
 ["Untangle a bug","Find the bug in this code and fix it:\n",'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>'],
 ["Explain it simply","Explain this to me in simple words: ",'<circle cx="12" cy="12" r="3.5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-20 12 12)"/>'],
 ["Polish my writing","Make this text clearer and fix mistakes:\n",'<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 013 3L9 18z"/>']];
function cards(){
 var st=d.querySelector("#x815 .st");if(!st||d.getElementById("x896c"))return;
 var box=d.createElement("div");box.id="x896c";
 CARDS.forEach(function(c){var b=d.createElement("button");b.type="button";b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+c[2]+'</svg><span></span>';b.lastChild.textContent=c[0];
  b.onclick=function(){var i=d.getElementById("x815in");if(!i)return;i.value=c[1];i.dispatchEvent(new Event("input",{bubbles:true}));i.focus()};
  box.appendChild(b)});
 st.appendChild(box)}
function tick(){d.body.classList.add("x896");cards()}
tick();setInterval(tick,600);
})();
