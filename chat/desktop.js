/* v1175: PC layout like the XMM desktop app (sidebar, greeting, composer, two-pane settings). Phones are untouched. */
(function(){var w0=window,d=document,b=d.body,mq=matchMedia("(min-width:761px)");if(!b)return;
var $=function(s,r){return(r||d).querySelector(s)};
function ls(k,df){try{var v=localStorage.getItem(k);return v?JSON.parse(v):df}catch(e){return df}}
function st(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function dk(){return Object.assign({send:"enter",queue:"queue",sleep:false,warn:false,upd:true,snd:false,ntf:false,newtab:true,spell:true},ls("xmm.dk",{}))}
function on(){return mq.matches}
function tog(){b.classList.toggle("xdesk",on());if(on())b.classList.remove("ios-grid")}
var SV='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
var G={gear:SV+'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
palette:SV+'<circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 22 11c0-5-4.5-9-10-9z"/></svg>',
kbd:SV+'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10"/></svg>',
bell:SV+'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
spark:SV+'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
shield:SV+'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/></svg>',
globe:SV+'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
puzzle:SV+'<path d="M10 4a2 2 0 1 1 4 0v1h4v4h1a2 2 0 1 1 0 4h-1v4h-4v-1a2 2 0 1 0-4 0v1H6v-4H5a2 2 0 1 1 0-4h1V5h4z"/></svg>',
term:SV+'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 10 3 2-3 2M12 15h5"/></svg>',
fb:SV+'<path d="M4 4h16v12H8l-4 4z"/><path d="M9 9h6"/></svg>',
chev:SV+'<path d="m6 9 6 6 6-6"/></svg>',
info:SV+'<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>',
user:SV+'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
brain:SV+'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/></svg>'};
function uname(){var p=$("#side .pfp");var n=p&&p.getAttribute("title");return n||""}
function pref(){var p=ls("xmm.ui2",{});return p&&typeof p==="object"?p:{}}
function mname(){var m=pref().model,n={auto:"Auto",helium:"Gemini Helium",hydrogen:"Gemini Hydrogen",f38:"Gemini 3.8 Flash",f36:"Gemini 3.6 Flash",f35l:"Gemini 3.5 Flash Lite",g31:"Gemma 4 31B",g26:"Gemma 4 26B A4B",l33:"Llama 3.3 70B",oss:"GPT-OSS 120B",l4s:"Llama 4 Scout"};return n[m]||"Gemini Helium"}
var FLS='<svg viewBox="0 0 24 32" aria-hidden="true"><path class="fo" d="M12 1c1 5 7 8 7 16a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5.3 2 1.2 3 2.2 3.5C9.5 9 10.5 5 12 1z"/><path class="fi" d="M12 15c.6 2.4 3 3.6 3 6.2a3 3 0 0 1-6 0c0-1.5.8-2.4 1.6-3.2.2.9.6 1.4 1.1 1.6-.4-1.4-.2-3 .3-4.6z"/></svg>';
function effIdx(){var k=["low","medium","high","xhigh","ultra","ultraskibidi"].indexOf(pref().effort||"medium");return k<0?1:k}
function eff(){var e=pref().effort||"medium",n={low:"Low",medium:"Medium",high:"High",xhigh:"XHigh",ultra:"Ultra",ultraskibidi:"Ultra Skibidi"};return n[e]||"Medium"}
var gs=0,GD=1900;
function glow(){gs=Date.now()}
function fix(){if(!on())return;
 var n=uname(),h=$("#view .hi span");
 if(h&&n){var t="Good to see you, "+n+". What's next?";if(h.textContent!==t)h.textContent=t}
 var hm=$("#view .col.home");if(hm){var g=$(".dgreet",hm),gt="Good to see you"+(n?", "+n:"")+". What's next?";if(!g){g=d.createElement("div");g.className="dgreet";g.innerHTML='<img src="/chat/icon-192.png?v=1151" alt=""><div class="dgt"></div>';hm.insertBefore(g,hm.firstChild)}var dt=$(".dgt",g);if(dt&&dt.textContent!==gt)dt.textContent=gt}
 if(hm&&!hm.dataset.gl){hm.dataset.gl=1;glow()}
 var hc=$("#homec .comp"),el=Date.now()-gs;
 if(hc){if(el<GD){if(!hc.classList.contains("dglow")){hc.style.setProperty("--dgd",(-el/1000)+"s");hc.classList.add("dglow")}}else hc.classList.remove("dglow")}
 var nb=$("#side .it[data-a=new] span");if(nb&&nb.textContent!=="New chat")nb.textContent="New chat";
 var lb=$("#side #list .lbl");if(lb&&/^(recents|recientes|zuletzt)$/i.test(lb.textContent))lb.textContent="Chats";
 var sd=$("#side");if(sd&&!$(".dsetbtn",sd)){var s=d.createElement("button");s.type="button";s.className="dsetbtn";s.setAttribute("data-a","settings");s.innerHTML=G.gear+"<span>Settings</span>";sd.appendChild(s)}
 d.querySelectorAll("#app .comp:not(.xended)").forEach(function(c){
  var op=c.querySelector(".dproj");if(op)op.remove();
  var pl=c.querySelector("#plus"),m=c.querySelector(".dmdl"),txt=mname();
  if(pl&&!m){m=d.createElement("button");m.type="button";m.className="dmdl";m.setAttribute("data-a","models");pl.parentNode.insertBefore(m,pl.nextSibling)}
  if(m){var li=effIdx(),h2="<b>"+txt+"</b> <i class=\"lvt\" data-lv=\""+li+"\">"+(li?'<span class="fl mini">'+FLS+"</span>":"")+eff()+"</i>"+G.chev;if(m.dataset.h!==h2){m.dataset.h=h2;m.innerHTML=h2}}
 })}
/* ---- settings: two panes ---- */
var NAV=[["ACCOUNT",[["account","Account & Security","user"]]],["PERSONALIZATION",[["memory","Memory","brain"]]],["PREFERENCES",[["general","General","gear"],["appearance","Appearance","palette"],["keys","Keyboard Shortcuts","kbd"],["notif","Notifications","bell"]]],["AGENT",[["models","Models & Usage","spark"],["perm","Permissions","shield"],["browser","Browser","globe"],["plugins","Plugins","puzzle"]]],["SYSTEM",[["env","Environments","term"]]]];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function seg(key,opts,val){return'<div class="dseg">'+opts.map(function(o){return'<button type="button" data-dk="'+key+'" data-val="'+o[0]+'" class="'+(val===o[0]?"on":"")+'">'+o[1]+"</button>"}).join("")+"</div>"}
function tg(key,val){return'<button type="button" class="dtg'+(val?" on":"")+'" data-dkt="'+key+'" aria-pressed="'+!!val+'"><i></i></button>'}
function rw(t,s,r){return'<div class="drow"><div class="dl"><b>'+t+"</b>"+(s?"<small>"+s+"</small>":"")+"</div>"+(r||"")+"</div>"}
function lk(t,s,v){return'<button type="button" class="drow dlink" data-a="sset" data-v="'+v+'"><div class="dl"><b>'+t+"</b>"+(s?"<small>"+s+"</small>":"")+"</div>"+G.chev+"</button>"}
function memPage(){var M=w0.XMM_MEM;if(!M)return'<h1>Memory</h1><p class="dsub">Memory is not available.</p>';var it=M.items().slice().reverse();
 var rows=it.map(function(x){if(x.id===memEdit)return'<div class="drow dmr"><input class="dmi" id="dmie" maxlength="300" value="'+esc(x.text)+'"><div class="dma"><button type="button" data-mm="save" data-id="'+x.id+'">Save</button><button type="button" data-mm="cancel">Cancel</button></div></div>';
  return'<div class="drow dmr"><div class="dl"><b>'+esc(x.text)+'</b><small>'+(x.src==="ai"?"Saved by the AI":"Added by you")+" · "+new Date(x.at).toLocaleDateString()+'</small></div><div class="dma"><button type="button" data-mm="edit" data-id="'+x.id+'">Edit</button><button type="button" data-mm="del" data-id="'+x.id+'">Remove</button></div></div>'}).join("");
 return'<h1>Memory</h1><p class="dsub">When something important comes up in a chat, the AI saves it here and uses it in later chats. You can also add, edit and remove memories yourself. They sync with your account.</p><div class="dgrp">'+rw("Remember things about me","The AI can save, update and forget memories on its own.",'<button type="button" class="dtg'+(M.on()?" on":"")+'" data-mm="tog" aria-pressed="'+M.on()+'"><i></i></button>')+'</div><h3>Saved memories</h3><div class="dmadd"><input class="dmi" id="dmi" maxlength="300" placeholder="Add a memory, for example: I am a teacher and I like short answers"><button type="button" data-mm="add">Add</button></div><div class="dgrp dmem">'+(rows||'<div class="drow"><div class="dl"><small>Nothing saved yet. Tell the AI something about yourself and it shows up here.</small></div></div>')+'</div>'+(it.length?'<div class="dmfoot"><button type="button" class="dmclr" data-mm="clear">Clear all memories</button></div>':"")}
var memEdit="";
function accPage(){var n=uname()||"Account",A=w0.XMMACC,out=A&&A.signedIn;
 return'<div class="dacct"><i class="av">'+esc((n[0]||"A").toUpperCase())+'</i><b>'+esc(n)+'</b></div><div class="dsec">Account</div><div class="dgrp">'+lk("Account settings","Name and password","acct")+lk("Data controls","Export or delete your chats","data")+"</div>"+(out?'<button type="button" class="dlogout" data-a="sset" data-v="out">Log out</button><button type="button" class="ddel" data-a="sset" data-v="del">Delete account</button>':'<p class="dsub" style="text-align:center;margin-top:18px">You are not signed in. Chats stay on this device.</p>')}
function page(p){var o=dk(),h="";
 if(p==="memory")return memPage();
 if(p==="account")return accPage();
 if(p==="general")h='<h1>General</h1><p class="dsub">Configure your interface layout, chat input, application behavior, and workspace defaults.</p><h3>Input Box</h3><div class="dgrp">'+rw("Queued messages","Configure when follow-up messages are sent.",seg("queue",[["queue","Queue"],["now","Send Immediately"]],o.queue))+rw("Send message","Choose which key sends a message in the chat composer.",seg("send",[["enter","Enter"],["ctrl","Ctrl+Enter"]],o.send))+'</div><h3>Application</h3><div class="dgrp">'+rw("Prevent sleep","Prevent the computer from sleeping while the app is running.",tg("sleep",o.sleep))+rw("Warn before leaving","Ask for confirmation before closing or reloading the tab while a reply is running or a message is half written.",tg("warn",o.warn))+rw("Automatic check for updates","Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.",tg("upd",o.upd))+'</div><h3>Version</h3><div class="dgrp">'+rw("App version","",'<span class="dmono">'+esc(window.XMM_VERSION||"")+"</span>")+"</div>";
 else if(p==="appearance")h='<h1>Appearance</h1><p class="dsub">Language and text size.</p><div class="dgrp">'+lk("Language","","lang")+lk("Font size","","font")+lk("Main language (voice)","","mlang")+"</div>";
 else if(p==="keys")h='<h1>Keyboard Shortcuts</h1><p class="dsub">Shortcuts available in the chat.</p><div class="dgrp">'+rw("Send message","",'<span class="dmono">'+(o.send==="ctrl"?"Ctrl+Enter":"Enter")+"</span>")+rw("New line","",'<span class="dmono">Shift+Enter</span>')+rw("Close menus","",'<span class="dmono">Esc</span>')+"</div>";
 else if(p==="notif")h='<h1>Notifications</h1><p class="dsub">Know when a reply is ready.</p><div class="dgrp">'+rw("Sound when a reply finishes","Plays a short chime when the answer is done.",tg("snd",o.snd))+rw("Desktop notification","Shows a notification when a reply finishes while this tab is in the background.",tg("ntf",o.ntf))+"</div>";
 else if(p==="models")h='<h1>Models &amp; Usage</h1><p class="dsub">Pick the model used for new messages.</p><div class="dgrp"><button type="button" class="drow dlink" data-a="models"><div class="dl"><b>Model</b><small>'+esc(mname())+"</small></div>"+G.chev+"</button>"+lk("Thinking effort",eff(),"eff")+"</div>";
 else if(p==="perm")h='<h1>Permissions</h1><p class="dsub">Your data and what the app can access.</p><div class="dgrp">'+lk("Data controls","","data")+lk("Account settings","","acct")+"</div>";
 else if(p==="browser")h='<h1>Browser</h1><p class="dsub">How links, typing and the app files behave in this browser.</p><div class="dgrp">'+rw("Open links in a new tab","Links in answers open in a separate tab so your chat stays open.",tg("newtab",o.newtab))+rw("Spell check in the message box","Underline misspelled words while you type.",tg("spell",o.spell))+'</div><h3>Storage</h3><div class="dgrp">'+lk("Install the app","","inst")+lk("Clear cache and reload","Fixes a stuck or outdated version. Your chats stay.","cache")+"</div>";
 else if(p==="plugins")h='<h1>Plugins</h1><p class="dsub">Extend the assistant with plugins and MCP servers.</p><div class="dgrp">'+lk("Plugins","","plugins")+lk("MCP server","","mcp")+"</div>";
 else if(p==="env")h='<h1>Environments</h1><p class="dsub">App information.</p><div class="dgrp">'+lk("Check for updates","","upd")+lk("Service agreement","","tos")+"</div>";
 return h}
function build(){var n=uname()||"Account",av=(n[0]||"A").toUpperCase(),acc=window.XMMACC,em=(acc&&(acc.email||(acc.user&&acc.user.email)))||"";
 var nav=NAV.map(function(g){return'<div class="dgl">'+g[0]+"</div>"+g[1].map(function(i){return'<button type="button" class="dn'+(i[0]==="account"?" on":"")+'" data-dp="'+i[0]+'">'+G[i[2]]+"<span>"+i[1]+"</span></button>"}).join("")}).join("");
 return'<div class="dset"><nav class="dsl"><button type="button" class="dn dback" data-a="mclose"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg><span>Back</span></button><div class="dsn">'+nav+'<div class="dgl">NOT IN PROJECT</div><button type="button" class="dn" data-a="mclose"><span>Conversations</span></button></div><button type="button" class="dn dfb" data-a="sset" data-v="help">'+G.fb+"<span>Give Feedback</span></button>"+'<button type="button" class="dacc" data-a="sset" data-v="acct"><i class="av">'+esc(av)+'</i><span><b>'+esc(n)+"</b>"+(em?"<small>"+esc(em)+"</small>":"")+'</span></button></nav><section class="dsr"><button type="button" class="dx" data-a="mclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="dpg" id="dpg">'+page("account")+"</div></section></div>"}
function modalFix(){if(!on())return;var m=$("#modal");if(!m||m.hidden)return;var c=$(".card",m);if(!c||$(".dset",c))return;var s=$(".set",c);if(!s||!s.querySelector('[data-v="acct"]'))return;c.innerHTML=build();c.classList.add("dcard")}
var q=0;function run(){q=0;try{fix();modalFix()}catch(e){}}
function sch(){if(!q)q=requestAnimationFrame(run)}
d.addEventListener("click",function(e){
 var n=e.target.closest&&e.target.closest(".dn[data-dp]");
 if(n){d.querySelectorAll(".dset .dn").forEach(function(x){x.classList.toggle("on",x===n)});var pg=$("#dpg");if(pg)pg.innerHTML=page(n.getAttribute("data-dp"));return}
 var s=e.target.closest&&e.target.closest("[data-dk]");
 if(s){var o=dk();o[s.getAttribute("data-dk")]=s.getAttribute("data-val");st("xmm.dk",o);var pg2=$("#dpg");if(pg2)pg2.innerHTML=page("general");return}
 var t=e.target.closest&&e.target.closest("[data-dkt]");
 if(t){var o2=dk(),k=t.getAttribute("data-dkt");o2[k]=!o2[k];st("xmm.dk",o2);t.classList.toggle("on",!!o2[k]);t.setAttribute("aria-pressed",!!o2[k]);if(w0.XMM_SETT)w0.XMM_SETT.onToggle(k,!!o2[k],function(ok,msg){if(!ok){t.classList.remove("on");t.setAttribute("aria-pressed","false");if(msg)w0.XMM_SETT.toast(msg)}})}
},true);

d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-mm]");if(!b)return;var M=w0.XMM_MEM;if(!M)return;var k=b.getAttribute("data-mm"),id=b.getAttribute("data-id");
 if(k==="tog")M.setOn(!M.on());
 else if(k==="add"){var i=$("#dmi");if(i&&i.value.trim())M.add(i.value,"user");else if(i){i.focus();return}}
 else if(k==="edit")memEdit=id;
 else if(k==="cancel")memEdit="";
 else if(k==="save"){var ie=$("#dmie");if(ie&&ie.value.trim())M.update(id,ie.value);memEdit=""}
 else if(k==="del")M.remove(id);
 else if(k==="clear"){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again to clear everything";return}M.clear()}
 var pg=$("#dpg");if(pg)pg.innerHTML=memPage()},true);
d.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&(e.target.id==="dmi"||e.target.id==="dmie")){e.preventDefault();var bt=e.target.id==="dmi"?$('[data-mm="add"]'):$('[data-mm="save"]');if(bt)bt.click()}},true);
w0.addEventListener("xmm:memory",function(){var pg=$("#dpg"),on0=$('.dset .dn.on[data-dp="memory"]');if(pg&&on0&&!memEdit)pg.innerHTML=memPage()});
/* Send key: Enter or Ctrl+Enter (chosen in Settings > General) */
d.addEventListener("keydown",function(e){if(!on()||!e.target||e.target.id!=="ta"||e.key!=="Enter"||e.isComposing||e.shiftKey)return;if(dk().send!=="ctrl")return;
 if(e.ctrlKey||e.metaKey){e.preventDefault();e.stopImmediatePropagation();var s=$('.send[data-a="send"]');if(s)s.click()}else e.stopImmediatePropagation()},true);
d.addEventListener("click",function(e){if(on()&&e.target.closest&&e.target.closest("[data-a=new]")){glow();setTimeout(sch,40);setTimeout(sch,GD+60)}},true);
setInterval(function(){if(on()&&Date.now()-gs>=GD&&Date.now()-gs<GD+700)sch()},350);
var mo=new MutationObserver(sch);["#side","#view","#dock","#modal"].forEach(function(s){var e=$(s);if(e)mo.observe(e,{childList:true,subtree:true})});
mq.addEventListener&&mq.addEventListener("change",function(){tog();sch()});
tog();sch();setTimeout(sch,600);
})();
