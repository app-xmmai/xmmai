(function(){"use strict";
/* removes every :hover rule so nothing reacts to the mouse (sidebar icon animations live in xd-sh and are kept) */
function split(t){var o=[],d=0,c="",i,ch;for(i=0;i<t.length;i++){ch=t[i];if(ch==="("||ch==="[")d++;else if(ch===")"||ch==="]")d--;if(ch===","&&!d){o.push(c);c=""}else c+=ch}o.push(c);return o}
function clean(rules,sheet){for(var i=rules.length-1;i>=0;i--){var r=rules[i];try{
 if(r.cssRules&&!r.selectorText){clean(r.cssRules);continue}
 var st=r.selectorText;if(!st||st.indexOf(":hover")<0)continue;
 var keep=split(st).filter(function(x){return x.indexOf(":hover")<0});
 if(keep.length)r.selectorText=keep.join(",");else (r.parentRule||sheet).deleteRule(i)}catch(e){}}}
function sweep(root){var ss=root.styleSheets||[];for(var i=0;i<ss.length;i++){var s=ss[i];if(s.ownerNode&&s.ownerNode.id==="xd-sh")continue;var rs;try{rs=s.cssRules}catch(e){continue}if(rs)clean(rs,s)}
 if(root.adoptedStyleSheets)root.adoptedStyleSheets.forEach(function(s){try{clean(s.cssRules,s)}catch(e){}})}
function all(){sweep(document);var h=document.getElementById("v3host");if(h&&h.shadowRoot)sweep(h.shadowRoot)}
all();[300,1000,2500,5000].forEach(function(t){setTimeout(all,t)});window.addEventListener("load",function(){all();setTimeout(all,800)});
})();
