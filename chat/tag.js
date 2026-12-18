/* Adds a visible "Fake" tag next to the name of every model that is not the real thing. */
(function(){
var NAMES=["Grok 4.7", "Grok 4.6", "Grok 4.5", "Grok 4.3", "Grok 4.20", "Grok 4.1", "Grok 4", "Grok Code Fast 1", "Claude Fable 5.2", "Claude Opus 5.5", "Claude Sonnet 5.5", "Claude Haiku 5.5", "Claude Mythos 5.2", "Claude Fable 5.1", "Claude Mythos 5.1", "Claude Fable 5", "GPT-6.3 Astra", "GPT-6.2 Sol", "GPT-6.1 Terra", "GPT-6 Luna", "DeepSeek V4 Pro", "Gemini 4 Argon"];
window.XMM_FAKE_NAMES=NAMES;
var st=document.createElement("style");
st.textContent=".xfk{display:inline-block;margin-left:8px;padding:1px 7px;border-radius:999px;background:#7a2e2e;color:#ffd9d9;font:600 11px/1.5 system-ui,sans-serif;font-style:normal;vertical-align:middle;letter-spacing:.02em}";
(document.head||document.documentElement).appendChild(st);
function tag(el,host){if(!el||el.querySelector&&el.querySelector(".xfk"))return;var t=(el.firstChild&&el.firstChild.nodeType===3?el.firstChild.nodeValue:el.textContent||"").trim();
 if(NAMES.indexOf(t)<0)return;var b=document.createElement("em");b.className="xfk";b.textContent="Fake";b.title="Not the real "+t+" - see the description for the model that really answers";
 if(host){host.insertBefore(b,host.querySelector("small"))}else el.appendChild(b)}
function scan(){
 document.querySelectorAll("button.it.mo > span").forEach(function(sp){var n=sp.firstChild;if(!n||n.nodeType!==3||sp.querySelector(".xfk"))return;
  if(NAMES.indexOf(n.nodeValue.trim())<0)return;var b=document.createElement("em");b.className="xfk";b.textContent="Fake";n.after(b)});
 document.querySelectorAll(".mcr > span > b").forEach(function(b){tag(b)});
}
var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;scan()},50)}).observe(document.documentElement,{childList:true,subtree:true});
scan();
})();
