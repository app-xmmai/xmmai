/* v1270: starter prompts on the empty home screen; tapping one fills the message box */
(function(){var d=document,L=[["Make a website","Build a one-page site for my coffee shop, with a menu and opening hours."],["Script a Roblox game","Write a Roblox coin collector with saved scores, and tell me where each script goes."],["Fix my code","Help me debug this error. I will paste the code and the message."],["Explain something","Explain how the internet works, simply, with one example."]];
function add(){var h=d.getElementById("homec");if(!h||d.querySelector(".xstart")||!/^en/i.test(d.documentElement.lang||"en"))return;
var g=d.createElement("div");g.className="xstart";L.forEach(function(x){var b=d.createElement("button");b.type="button";var t=d.createElement("b");t.textContent=x[0];b.appendChild(t);b.appendChild(d.createTextNode(x[1]));
b.onclick=function(){var a=d.getElementById("ta");if(!a)return;a.value=x[1];a.dispatchEvent(new Event("input",{bubbles:true}));a.focus()};g.appendChild(b)});h.parentNode.appendChild(g)}
var v=d.getElementById("view");if(v){new MutationObserver(add).observe(v,{childList:true,subtree:true});add()}})();
