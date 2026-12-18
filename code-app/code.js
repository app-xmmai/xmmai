/* XMM Code: fake-named models + the "Fake" tag.
   Each model: [shownName, iconKey, realModelId, realProvider, realName, realCompany]
   The Fake tag is added at the bottom of this file (search for TAG). */
window.XMM_ICONS={};
window.XMM_FAKE=[];
/* ---------- TAG: adds a red "Fake" tag next to the model names in the model menu ---------- */
(function(){
var NAMES=window.XMM_FAKE.map(function(m){return m[0]});
var st=document.createElement("style");
st.textContent=".xfk{display:inline-block;margin-left:8px;padding:1px 7px;border-radius:999px;background:#7a2e2e;color:#ffd9d9;font:600 11px/1.5 system-ui,sans-serif;font-style:normal;vertical-align:middle;letter-spacing:.02em}#mp .it .mi{width:20px;height:20px;flex:none;display:inline-flex;margin-right:10px}#mp .it .mi svg{width:20px;height:20px}";
document.head.appendChild(st);
function scan(){document.querySelectorAll("#mp .it b").forEach(function(b){if(b.querySelector(".xfk"))return;var t=(b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue:"").trim();if(NAMES.indexOf(t)<0)return;var e=document.createElement("em");e.className="xfk";e.textContent="Fake";b.appendChild(e)})}
var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;scan()},40)}).observe(document.documentElement,{childList:true,subtree:true});scan();
})();
