/* xmmgpt by XMM AI v753: rotating examples + REAL progress (web search / site browsing steps from the stream). */
(function(){"use strict";
var d=document;
/* rotating placeholder examples (only while the box is empty and no file is pending) */
var EX=["Try: Build a landing page for a coffee shop","Try: Debug this Python error","Try: Create a logo for a fitness app"],ix=0;
setInterval(function(){var ta=d.getElementById("ta");if(!ta||ta.value||d.activeElement===ta&&ta.value)return;
 if(ta.placeholder.indexOf("Try:")!==0)return;ix=(ix+1)%EX.length;ta.placeholder=EX[ix]},3800);
/* real progress: window.XMM_PROG is called by the stream parser with Groq compound executed_tools / reasoning */
var steps=null,seen={};
function host(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}}
function arg(t,k){var a=t&&t.arguments,o=null;if(a&&typeof a==="object")o=a;else if(a){try{o=JSON.parse(a)}catch(e){var m=String(a).match(new RegExp('"'+k+'"\\s*:\\s*"([^"]*)'));if(m)return m[1]}}return o&&o[k]||""}
function spin(){var s=d.querySelectorAll("#log .spin");return s[s.length-1]||null}
function box(){var sp=spin();if(!sp)return null;if(steps&&steps.isConnected)return steps;steps=d.createElement("div");steps.className="xsteps";steps.setAttribute("aria-live","polite");sp.insertAdjacentElement("afterend",steps);seen={};return steps}
function row(key,icon,txt,sub){var b=box();if(!b)return;var r=seen[key];
 if(!r){var prev=b.querySelector(".on");if(prev){prev.classList.remove("on");prev.firstChild.textContent="✓"}r=d.createElement("div");r.className="on";r.innerHTML="<i></i><span></span>";b.appendChild(r);seen[key]=r}
 if(r.classList.contains("on"))r.firstChild.textContent=icon;
 var sp=r.lastChild;sp.textContent=txt;if(sub){var s=d.createElement("small");s.textContent=sub;sp.appendChild(s)}
 var tw=d.querySelector("#log .spin .tw");if(tw)tw.textContent=txt}
window.XMM_PROG=function(kind,p){
 if(kind==="reason"){row("r","…","Thinking");return}
 (Array.isArray(p)?p:[]).forEach(function(t,n){var k="t"+(t.index!=null?t.index:n),ty=String(t.type||"").toLowerCase();
  if(ty.indexOf("search")>=0){var q=arg(t,"query");row(k,"🔎","Searching the web"+(q?": "+q:""));
   var rs=t.search_results&&t.search_results.results;if(rs&&rs.length)row(k,"🔎","Found "+rs.length+" results",rs.slice(0,3).map(function(x){return host(x.url)}).join(" · "))}
  else if(ty.indexOf("visit")>=0||ty.indexOf("browse")>=0){var u=arg(t,"url");row(k,"🌐","Reading "+(u?host(u):"a website"),u)}
  else if(ty.indexOf("python")>=0||ty.indexOf("code")>=0)row(k,"⚙","Running code");
  else if(ty)row(k,"⚙","Using "+ty)})};
/* when the answer starts, the spinner is gone: mark the last step done */
setInterval(function(){if(steps&&steps.isConnected&&!spin()){var o=steps.querySelector(".on");if(o){o.classList.remove("on");o.firstChild.textContent="✓"}steps=null}},700);
})();
