/* xmmgpt v761: Kimi-style layout. Sidebar (nav, chats, Donate, profile at the bottom, legal links),
   live + saved "Thinking" panel with search/browse steps. Undo: remove v761.css/js tags in index.html. */
(function(){"use strict";
var d=document,b=d.body;b.classList.add("k761");
function $(s,r){return(r||d).querySelector(s)}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function host(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return String(u||"")}}
function arg(t,k){var a=t&&t.arguments,o=null;if(a&&typeof a==="object")o=a;else if(a){try{o=JSON.parse(a)}catch(e){var m=String(a).match(new RegExp('"'+k+'"\\s*:\\s*"([^"]*)'));if(m)return m[1]}}return o&&o[k]||""}
var CH='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
/* ---------- steps from a trace ---------- */
function stepsOf(tools){var out=[];(tools||[]).forEach(function(t){if(!t)return;var ty=String(t.type||"").toLowerCase();
 if(ty.indexOf("search")>=0){var q=arg(t,"query"),rs=(t.search_results&&t.search_results.results)||t.results||[];
  out.push({i:"search",x:"Searching"+(q?": "+q:"")});if(rs.length)out.push({i:"page",x:"Found "+rs.length+" web pages",s:rs.slice(0,4).map(function(r){return host(r.url)}).join(" · ")})}
 else if(ty.indexOf("visit")>=0||ty.indexOf("browse")>=0||ty.indexOf("website")>=0){var u=arg(t,"url");out.push({i:"site",x:"Reading "+(u?host(u):"a website"),s:u})}
 else if(ty.indexOf("python")>=0||ty.indexOf("code")>=0)out.push({i:"code",x:"Running code"});
 else if(ty)out.push({i:"tool",x:"Using "+ty})});return out}
/* compact trace that is saved with the message */
window.XMM_TRC=function(tr){if(!tr)return null;var st=stepsOf(tr.t),r=String(tr.r||"").trim().slice(0,6000);if(!st.length&&!r)return null;return{r:r,s:st.slice(0,40)}};
function panel(open){var p=d.createElement("div");p.className="k761tr"+(open?" open":"");
 p.innerHTML='<button type="button" class="h"><span class="t">Thinking</span>'+CH+'</button><div class="bd"></div>';
 $(".h",p).addEventListener("click",function(){p.classList.toggle("open")});return p}
function fill(p,tr,done){var bd=$(".bd",p),h=$(".t",p),st=tr.s||[];
 var html="";if(tr.r)html+='<div class="rs">'+esc(tr.r)+'</div>';
 html+=st.map(function(x){return'<div class="st"><i class="'+x.i+'"></i><span>'+esc(x.x)+(x.s?'<small>'+esc(x.s)+'</small>':"")+'</span></div>'}).join("");
 bd.innerHTML=html;
 if(done){var n=st.filter(function(x){return x.i==="page"}).length,sr=st.some(function(x){return x.i==="search"}),sv=st.some(function(x){return x.i==="site"});
  h.textContent=tr.r||!st.length?"Thinking complete":(sr?"Searched the web":sv?"Read a website":"Used tools");if(tr.r&&(sr||sv))h.textContent="Thinking complete · "+(sr?"searched the web":"read a website")}
 else h.textContent=st.length&&!tr.r?(st[st.length-1].x.split(":")[0]):"Thinking"}
/* saved panel above an answer */
window.XMM_TRBOX=function(row,tr){if(!row||!tr||!row.insertAdjacentElement)return;if(live){live.remove();live=null}d.querySelectorAll("#log .k761tr:not([data-f])").forEach(function(x){x.remove()});var old=row.previousElementSibling;if(old&&old.classList&&old.classList.contains("k761tr")&&old.dataset.f)old.remove();
 var p=panel(false);p.dataset.f="1";fill(p,tr,true);row.insertAdjacentElement("beforebegin",p)};
/* live panel while the AI thinks / searches / reads */
var live=null;
function spin(){var s=d.querySelectorAll("#log .spin");var l=s[s.length-1];return l&&l.style.display!=="none"?l:null}
function liveBox(){var sp=spin();if(!sp)return null;if(live&&live.isConnected)return live;live=panel(true);sp.insertAdjacentElement("afterend",live);return live}
window.XMM_PROG=function(kind,p){var box=liveBox();if(!box)return;
 var tr=kind==="reason"?p:{r:(window.XMM_TR&&window.XMM_TR.r)||"",t:p};
 var cur=window.XMM_TR||{r:"",t:[]};fill(box,{r:cur.r,s:stepsOf(cur.t.filter(Boolean))},false);
 var tw=d.querySelector("#log .spin .tw");var st=stepsOf(cur.t.filter(Boolean));if(tw&&st.length)tw.textContent=st[st.length-1].x;
 var bd=$(".bd",box);if(bd)bd.scrollTop=bd.scrollHeight};
setInterval(function(){if(live&&live.isConnected&&!spin()){live.classList.remove("open");live.remove();live=null}},500);
/* ---------- sidebar ---------- */
var A="https://support.xmm-ai.com";
function build(){var s=$("#side");if(!s||$("#sfoot"))return !!$("#sfoot");
 var ft=$(".x678-ft",s);if(!ft)return false;
 var rh=$("#x678rh span");if(rh)rh.textContent="Chats";
 var f=d.createElement("div");f.id="sfoot";
 f.innerHTML='<div class="lk"><a href="'+A+'" target="_blank" rel="noopener">About</a><a href="mailto:support@xmm-ai.com">Contact</a><a href="'+A+'/privacy" target="_blank" rel="noopener">Privacy</a><a href="'+A+'/terms" target="_blank" rel="noopener">Terms</a></div><div class="pr"></div>';
 var pr=$(".pr",f);pr.appendChild(ft);
 var up=d.createElement("button");up.type="button";up.className="don";up.setAttribute("data-donate","");up.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg><span>Donate</span>';f.insertBefore(up,pr);
 s.appendChild(f);return true}
function avatar(){var av=$("#side .x678-av");if(!av||av.__k)return;if(!window.XMMACC||!XMMACC.avatar)return;av.__k=1;
 XMMACC.avatar().then(function(u){if(u){av.style.backgroundImage="url("+u.replace(/"/g,"")+")";av.style.backgroundSize="cover";av.style.backgroundPosition="center";av.style.color="transparent";av.classList.add("pic")}})}
var n=0,iv=setInterval(function(){var ok=build();avatar();if(ok&&++n>40)clearInterval(iv);if(n>200)clearInterval(iv)},250);
new MutationObserver(function(){avatar()}).observe(d.body,{childList:true,subtree:true,attributes:false});
})();
