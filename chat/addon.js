/* .xmmaddon plugin files (desktop app): {"xmmaddon":1,"name","description","lang":"js"|"py"|"html","code"} */
(function(){"use strict";
if(!/XMMDesktop/.test(navigator.userAgent))return;
function say(t){try{XMM_API.toast(t)}catch(e){alert(t)}}
function parse(text){var j;try{j=JSON.parse(String(text).replace(/^\uFEFF/,""))}catch(e){return null}
 return j&&j.xmmaddon===1&&typeof j.name==="string"&&typeof j.code==="string"&&/^(js|py|html)$/.test(j.lang)&&j.code.length<=400000?j:null}
function install(j){
 var n=j.name.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,30)||"plugin";
 var code=j.lang==="js"?j.code+"\nif(typeof main==='function')return await main(args);":j.code;
 var bad=window.XMM_HOOKS&&XMM_HOOKS.problem(code,j.lang);if(bad)return say("Not added. "+bad);
 if(!window.XMM_MCP||!XMM_MCP.addPlugin)return say("Plugins are still loading, try again");
 /* show what is being added: an addon is code from someone else */
 if(!confirm('Add the plugin "'+j.name.slice(0,30)+'" ('+j.lang+')?\n'+String(j.description||"").slice(0,300)+'\n\nOnly add plugins you trust.'))return;
 XMM_MCP.addPlugin({id:"p"+Date.now().toString(36)+Math.floor(Math.random()*99),name:j.name.slice(0,30),plugin:1,local:1,source:"you",on:true,
  tools:[{name:n,description:String(j.description||"Plugin "+j.name).slice(0,300),lang:j.lang,inputSchema:{type:"object",properties:{input:{type:"string",description:"Input for the plugin"}}},code:code}]});
 say(j.name.slice(0,30)+" added")}
function read(f){if(!/\.xmmaddon$/i.test(f.name))return say(f.name+" is not a .xmmaddon file");
 if(f.size>500000)return say("That file is too big");
 f.text().then(function(t){var j=parse(t);j?install(j):say("That .xmmaddon file is not valid")})}
function btn(label,fn){var b=document.createElement("button");b.type="button";b.className="xaddon";b.textContent=label;
 b.style.cssText="margin:6px 6px 0 0;padding:8px 14px;border-radius:10px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;cursor:pointer";b.onclick=function(e){e.stopPropagation();fn()};return b}
function scan(){
 document.querySelectorAll('[data-up="html"],[data-pl="html"]').forEach(function(x){var p=x.parentNode;if(p.querySelector(".xaddon"))return;
  p.appendChild(btn("Add .xmmaddon",function(){var i=document.createElement("input");i.type="file";i.accept=".xmmaddon";i.onchange=function(){if(i.files[0])read(i.files[0])};i.click()}))});
 document.querySelectorAll(".cblk pre code").forEach(function(c){var box=c.closest(".cblk");if(box.dataset.xa||c.textContent.indexOf('"xmmaddon"')<0)return;
  var j=parse(c.textContent);if(!j)return;box.dataset.xa="1";
  box.appendChild(btn("Install plugin",function(){install(j)}));
  box.appendChild(btn("Save .xmmaddon",function(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c.textContent],{type:"application/octet-stream"}));a.download=(j.name.replace(/[^\w-]+/g,"_")||"plugin")+".xmmaddon";document.body.appendChild(a);a.click();a.remove()}))})}
setInterval(scan,800);
addEventListener("dragover",function(e){e.preventDefault()});
addEventListener("drop",function(e){var f=e.dataTransfer&&e.dataTransfer.files[0];if(f&&/\.xmmaddon$/i.test(f.name)){e.preventDefault();e.stopPropagation();read(f)}},true);
})();
