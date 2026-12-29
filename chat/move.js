/* One-time copy of saved chats and login from www.xmm-ai.com to app.xmm-ai.com. Only these two origins talk. */
(function(){
var FROM="https://www.xmm-ai.com",TO="https://app.xmm-ai.com";
var DB=[["xllm-chats","s",null],["xmm-media","items","id"],["xmm-studio","aud","at"]];
function open(d){return new Promise(function(ok,no){var r=indexedDB.open(d[0],1);r.onupgradeneeded=function(){r.result.createObjectStore(d[1],d[2]?{keyPath:d[2]}:undefined)};r.onsuccess=function(){ok(r.result)};r.onerror=no})}
function req(r){return new Promise(function(ok,no){r.onsuccess=function(){ok(r.result)};r.onerror=no})}
async function read(){var out={ls:{},db:[]};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);out.ls[k]=localStorage.getItem(k)}
 for(var d of DB){var db=await open(d),s=db.transaction(d[1]).objectStore(d[1]),a=await Promise.all([req(s.getAllKeys()),req(s.getAll())]);out.db.push(a);db.close()}return out}
async function write(data){for(var k in data.ls)if(localStorage.getItem(k)===null)localStorage.setItem(k,data.ls[k]);
 for(var i=0;i<DB.length;i++){var d=DB[i],db=await open(d),t=db.transaction(d[1],"readwrite"),s=t.objectStore(d[1]),have=new Set(await req(s.getAllKeys()));
  data.db[i][0].forEach(function(key,j){if(!have.has(key))d[2]?s.put(data.db[i][1][j]):s.put(data.db[i][1][j],key)});
  await new Promise(function(ok,no){t.oncomplete=ok;t.onerror=t.onabort=no});db.close()}}
if(location.origin===FROM){addEventListener("message",function(e){if(e.origin!==TO||e.data!=="xmm-get")return;read().then(function(d){e.source.postMessage({xmm:d},TO)})});parent!==window&&parent.postMessage("xmm-ready",TO);return}
if(location.origin!==TO)return;
var to="/";try{var h=decodeURIComponent(location.hash.slice(1));if(h.charAt(0)==="/"&&!/^\/[\/\\]/.test(h))to=h}catch(e){}
var done=false;function go(){if(done)return;done=true;sessionStorage.setItem("xmm.tried","1");location.replace(to)}
var f=document.createElement("iframe"),timer=setTimeout(go,10000);f.hidden=true;
addEventListener("message",function(e){if(e.origin!==FROM)return;if(e.data==="xmm-ready")f.contentWindow.postMessage("xmm-get",FROM);
 else if(e.data&&e.data.xmm){clearTimeout(timer);if(to.indexOf("/login/id/")===0)delete e.data.xmm.ls["xmm.session"]; /* the id gives the app its own session */
  write(e.data.xmm).then(function(){localStorage.setItem("xmm.moved","1")}).catch(function(){}).then(go)}});
f.src=FROM+"/chat/move.html";document.body.appendChild(f);
})();
