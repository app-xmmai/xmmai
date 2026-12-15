/* v1048 glow on the chat input (normal chat and Code Mode) while files are dragged over the page */
(function(){var cur=null,tm=0;
function has(e){return e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],"Files")>-1}
function tgt(){return document.querySelector("#cm .comp")||document.getElementById("in")}
function off(){clearTimeout(tm);if(cur)cur.classList.remove("xmm-dropglow");cur=null}
function on(e){if(!has(e))return;var t=tgt();if(cur&&cur!==t)cur.classList.remove("xmm-dropglow");cur=t;if(t)t.classList.add("xmm-dropglow");clearTimeout(tm);tm=setTimeout(off,500)}
addEventListener("dragenter",on,true);addEventListener("dragover",on,true);
addEventListener("dragleave",function(e){if(has(e)&&!e.relatedTarget)off()},true);
addEventListener("drop",off,true);addEventListener("dragend",off,true);
})();
