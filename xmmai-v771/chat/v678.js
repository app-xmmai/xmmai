/* xllm v678: Claude-style sidebar, user menu, chat search and Settings window.
   Every button here does something real. Uses window.XMM_T2 (exposed by term.js). */
(function(){
"use strict";
var d=document,T=window.XMM_T2;
if(!T||!d.getElementById("side"))return;
var body=d.body,html=d.documentElement,$=function(s,r){return(r||d).querySelector(s)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var lsGet=function(k,df){try{var v=localStorage.getItem(k);return v==null?df:v}catch(e){return df}};
var lsSet=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
var I={
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
 code:'<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
 chat:'<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/></svg>',
 file:'<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/></svg>',
 plug:'<svg viewBox="0 0 24 24"><path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 01-12 0zM12 18v4"/></svg>',
 chev:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
 gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
 help:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 114 2c-.8.6-1.5 1-1.5 2M12 17h.01"/></svg>',
 apps:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="14" height="11" rx="2"/><path d="M8 19h4M10 15v4"/><rect x="17" y="9" width="4" height="9" rx="1"/></svg>',
 out:'<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
 x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>',
 sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>',
 brain:'<svg viewBox="0 0 24 24"><path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 0V7a3 3 0 00-3-3zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 0"/></svg>',
 lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
 info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
 side:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>'
};
var wide=function(){return matchMedia("(min-width:900px)").matches};
var name=function(){var a=T.auth;return(a&&a.name)||"friend"};
var TAB=function(){return T.tab==="code"?"code":"chat"};

body.classList.add("x678");
/* dark is the default look; the choice in Settings > Appearance wins afterwards */
try{if(!lsGet("xmm.theme",null)&&!lsGet("xmm678.init",null)){lsSet("xmm678.init","1");if(window.XMM_THEME)XMM_THEME.set("dark")}}catch(e){}
var fs=lsGet("xmm678.fs","");function applyFs(){if(fs)body.style.setProperty("--b-fs",fs+"px");else body.style.removeProperty("--b-fs")}applyFs();

var toastT;function toast(t){var e=$("#x678toast");if(!e){e=d.createElement("div");e.id="x678toast";e.setAttribute("role","status");body.appendChild(e)}e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove("on")},2200)}

/* ---------- sidebar ---------- */
var side=$("#side"),sh=$(".sh",side);
var nav=d.createElement("div");nav.id="x678nav";
nav.innerHTML='<button type="button" data-n="new" class="nw">'+I.plus+'<span>New chat</span></button>'+
 '<button type="button" data-n="search">'+I.search+'<span>Search</span></button>'+
 '<button type="button" data-n="files">'+I.file+'<span>Files</span></button>'+
 '<button type="button" data-n="plugins">'+I.plug+'<span>Plugins</span></button>';
sh.insertAdjacentElement("afterend",nav);
var rh=d.createElement("button");rh.type="button";rh.id="x678rh";rh.innerHTML='<span>Recents</span>'+I.chev;
var sl=$("#sl"),scode=$("#scode");
sl.parentNode.insertBefore(rh,sl);
rh.addEventListener("click",function(){rh.classList.toggle("c");sl.classList.toggle("c");lsSet("xmm678.rc",rh.classList.contains("c")?"1":"")});
if(lsGet("xmm678.rc","")){rh.classList.add("c");sl.classList.add("c")}
var ft=d.createElement("button");ft.type="button";ft.className="x678-ft";ft.setAttribute("aria-haspopup","menu");
side.appendChild(ft);
function closeSideMobile(){if(!wide())body.classList.remove("so")}
function keepOpen(){if(wide()&&body.classList.contains("sc")){var s=$("#sbtn");if(s)s.click()}}
function refreshSide(){
 var n=name();ft.innerHTML='<span class="x678-av">'+esc(n.charAt(0))+'</span><span class="x678-nm">'+esc(n)+'</span>'+I.chev;
 rh.firstChild.textContent="Recents"}
nav.addEventListener("click",function(e){
 var b=e.target.closest("[data-n]");if(!b)return;var k=b.dataset.n;closeSideMobile();
 if(k==="new")T.fresh();
 else if(k==="search")openSearch();
 else if(k==="files")T.command("/files");
 else if(k==="plugins")T.command("/mcp")});
new MutationObserver(refreshSide).observe(sl,{childList:true});
refreshSide();

/* open-sidebar button when collapsed on desktop */
var op=d.createElement("button");op.id="x678open";op.type="button";op.setAttribute("aria-label","Open sidebar");op.title="Open sidebar";op.innerHTML=I.side;
op.addEventListener("click",function(){var s=$("#sbtn");if(s)s.click()});body.appendChild(op);

/* ---------- empty-state centering + under-composer switch ---------- */
var log=$("#log"),inp=$("#in");
function checkEmpty(){var k=log.children,e=k.length>0&&k.length===1&&k[0].classList.contains("home");body.classList.toggle("e678",e)}
new MutationObserver(checkEmpty).observe(log,{childList:true});checkEmpty();

/* ---------- user menu ---------- */
var menu=d.createElement("div");menu.id="x678menu";menu.setAttribute("role","menu");
var deferred=null;addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e});
var installed=function(){return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches};
function buildMenu(){
 menu.innerHTML='<div class="who">Signed in as '+esc(name())+'</div>'+
  '<button type="button" role="menuitem" data-a="settings">'+I.gear+'<span>Settings</span><kbd>Ctrl+Shift+,</kbd></button>'+
  '<a role="menuitem" href="https://support.xmm-ai.com" target="_blank" rel="noopener">'+I.help+'<span>Help</span></a>'+
  (installed()||window.xmmDesktop?'':'<button type="button" role="menuitem" data-a="install">'+I.apps+'<span>Get app</span></button>')+
  '<hr><button type="button" role="menuitem" data-a="logout">'+I.out+'<span>Log out</span></button>'+
  '<button type="button" role="menuitem" data-a="delacc" style="color:#ff6b64">'+I.lock+'<span>Delete account</span></button>'}
body.appendChild(menu);
function menuPos(){var r=ft.getBoundingClientRect();menu.style.left=Math.max(8,r.left+2)+"px";menu.style.bottom=Math.max(8,innerHeight-r.top+6)+"px"}
function menuOpen(){buildMenu();menuPos();menu.classList.add("on");ft.setAttribute("aria-expanded","true")}
function menuClose(){menu.classList.remove("on");ft.setAttribute("aria-expanded","false")}
ft.addEventListener("click",function(e){e.stopPropagation();menu.classList.contains("on")?menuClose():menuOpen()});
d.addEventListener("click",function(e){if(menu.classList.contains("on")&&!menu.contains(e.target))menuClose()});
menu.addEventListener("click",function(e){
 var b=e.target.closest("[data-a]");if(!b){if(e.target.closest("a"))menuClose();return}
 var a=b.dataset.a;menuClose();closeSideMobile();
 if(a==="settings")openSettings();
 else if(a==="install"){if(deferred){deferred.prompt();deferred=null}else window.open("/chat/?install=1","_blank","noopener")}
 else if(a==="logout"){T.command("/logout")}
 else if(a==="delacc"){if(window.XMMACC)XMMACC.deleteAccount()}else if(a==="pw"){openSettings("password")}});

/* ---------- search ---------- */
var so=d.createElement("div");so.className="x678-ov";so.id="x678so";so.setAttribute("role","dialog");so.setAttribute("aria-modal","true");so.setAttribute("aria-label","Search chats");
so.innerHTML='<div id="x678s"><input id="x678si" type="text" placeholder="Search chats" autocomplete="off" spellcheck="false" aria-label="Search chats"><div id="x678sr"></div></div>';
body.appendChild(so);
var si=$("#x678si"),sr=$("#x678sr"),sel=0,hits=[];
function ago(t){var s=(Date.now()-t)/1e3;return s<60?"now":s<3600?Math.floor(s/60)+"m ago":s<86400?Math.floor(s/3600)+"h ago":s<604800?Math.floor(s/86400)+"d ago":Math.floor(s/604800)+"w ago"}
function textOf(m){return typeof m.content==="string"?m.content:""}
function hl(s,q){if(!q)return esc(s);var i=s.toLowerCase().indexOf(q);if(i<0)return esc(s);return esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length))}
function runSearch(){
 var q=si.value.trim().toLowerCase(),all=T.chats.slice().sort(function(a,b){return b.t-a.t});hits=[];
 all.forEach(function(c){
  if(!q){if(hits.length<8)hits.push({c:c,s:""});return}
  var inName=(c.name||"").toLowerCase().indexOf(q)>-1,snip="";
  (c.m||[]).some(function(m){var t=textOf(m).replace(/\s+/g," "),i=t.toLowerCase().indexOf(q);if(i>-1){snip=(i>30?"…":"")+t.slice(Math.max(0,i-30),i+90);return true}return false});
  if(inName||snip)hits.push({c:c,s:snip})});
 hits=hits.slice(0,40);if(sel>=hits.length)sel=0;
 sr.innerHTML=hits.length?hits.map(function(h,i){return'<button type="button" data-i="'+i+'"'+(i===sel?' class="k"':"")+'><b>'+hl(h.c.name||"New chat",q)+'</b><span>'+(h.s?hl(h.s,q):ago(h.c.t)+" · "+((h.c.m||[]).length)+" messages")+'</span></button>'}).join(""):'<div class="none">'+(T.chats.length?"No chats match “"+esc(si.value.trim())+"”.":"No chats yet. Say hi!")+'</div>'}
function openHit(i){var h=hits[i];if(!h)return;closeSearch();T.open(h.c.id)}
function openSearch(){so.classList.add("on");si.value="";sel=0;runSearch();setTimeout(function(){si.focus()},30)}
function closeSearch(){so.classList.remove("on")}
si.addEventListener("input",function(){sel=0;runSearch()});
si.addEventListener("keydown",function(e){
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!hits.length)return;sel=(sel+(e.key==="ArrowDown"?1:-1)+hits.length)%hits.length;runSearch();var k=$(".k",sr);if(k)k.scrollIntoView({block:"nearest"})}
 else if(e.key==="Enter"){e.preventDefault();openHit(sel)}});
sr.addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(b)openHit(+b.dataset.i)});
so.addEventListener("mousedown",function(e){if(e.target===so)closeSearch()});

/* ---------- settings ---------- */
var st=d.createElement("div");st.className="x678-ov mid";st.id="x678st";st.setAttribute("role","dialog");st.setAttribute("aria-modal","true");st.setAttribute("aria-label","Settings");
var PANELS=[["account","Account",I.user],["password","Password",I.lock],["appearance","Appearance",I.sun],["chat","Chat",I.chat],["memory","Memory",I.brain],["plugins","Plugins",I.plug],["privacy","Privacy",I.lock],["about","About",I.info]];
st.innerHTML='<div id="x678set"><header><h2>Settings</h2><button class="x" type="button" aria-label="Close settings">'+I.x+'</button></header><div class="bd"><nav aria-label="Settings sections">'+PANELS.map(function(p){return'<button type="button" data-p="'+p[0]+'">'+p[2]+'<span>'+p[1]+'</span></button>'}).join("")+'</nav><div id="x678pn" tabindex="-1"></div></div></div>';
body.appendChild(st);
var pn=$("#x678pn",st),curP="account",armed=0;
function row(l,sub,ctrl){return'<div class="x678-r"><div class="l"><b>'+l+'</b>'+(sub?'<small>'+sub+'</small>':"")+'</div>'+ctrl+'</div>'}
function dl(fn,text,type){var a=d.createElement("a"),u=URL.createObjectURL(new Blob([text],{type:type||"application/json"}));a.href=u;a.download=fn;body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},3000)}
function memArr(){return T.mem.get()}
var P={
 account:function(){return'<h3>Account</h3><p class="sub">Your name is used in the greeting and by the assistant.</p>'+
  row("Profile",esc(window.XMMACC&&XMMACC.user||""),'<span class="x678-av2">'+esc(name().charAt(0))+'</span>')+
  row("Name","Shown in your greeting",'<input class="x678-in" id="x678nm" type="text" maxlength="40" value="'+esc(name())+'" aria-label="Your name">')+
  (installed()||window.xmmDesktop?"":row("Install app","Use xllm like a normal app",'<button class="x678-b" type="button" data-do="install">Install</button>'))+
  row("Log out","Your chats stay saved in your account",'<button class="x678-b" type="button" data-do="logout">Log out</button>')+
  row("Delete account","Deletes your account and all chats forever",'<button class="x678-b dg" type="button" data-do="delacc">Delete account</button>')},
 password:function(){return'<h3>Password</h3><p class="sub" id="x764msg">Checking your account…</p>'+
  row("Add password","For Google or GitHub accounts without one",'<button class="x678-b" type="button" data-do="pwadd" disabled>Add password</button>')+
  row("Change password","Replace your current password",'<button class="x678-b" type="button" data-do="pwchange" disabled>Change password</button>')},
 appearance:function(){var th=window.XMM_THEME?XMM_THEME.get():"dark";return'<h3>Appearance</h3><p class="sub">Choose how xllm looks on this device.</p>'+
  row("Theme","Dark or light",'<div class="x678-sg" role="group" aria-label="Theme"><button type="button" data-th="dark" class="'+(th==="dark"?"on":"")+'">Dark</button><button type="button" data-th="light" class="'+(th==="light"?"on":"")+'">Light</button></div>')+
  row("Text size","Size of chat messages",'<div class="x678-sg" role="group" aria-label="Text size">'+[["14.5","Small"],["","Default"],["17","Large"]].map(function(x){return'<button type="button" data-fs="'+x[0]+'" class="'+(fs===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</div>')+
  row("Sidebar","Show or hide the chat list",'<button class="x678-b" type="button" data-do="sidebar">'+(wide()&&body.classList.contains("sc")?"Show sidebar":"Hide sidebar")+'</button>')},
 chat:function(){return'<h3>Chat</h3><p class="sub">How the assistant answers.</p>'+
  row("Short answers","Keep replies brief unless you ask for more",'<button type="button" class="x678-tg'+(T.short?" on":"")+'" role="switch" aria-checked="'+T.short+'" aria-label="Short answers" data-do="short"></button>')+
  row("Export this chat","Download the current conversation as text",'<button class="x678-b" type="button" data-do="export">Export</button>')+
  row("Clear this screen","Hides messages on screen, keeps your saved chat",'<button class="x678-b" type="button" data-do="clear">Clear</button>')},
 memory:function(){var m=memArr();return'<h3>Memory</h3><p class="sub">Things xllm remembers about you. Say “remember that…” in a chat, or add one here.</p>'+
  '<form class="x678-add" data-f="mem"><input class="x678-in" id="x678mi" type="text" maxlength="300" placeholder="Add something to remember" aria-label="Add memory"><button class="x678-b pr" type="submit">Add</button></form>'+
  (m.length?m.map(function(x,i){return'<div class="x678-mem"><span>'+esc(x)+'</span><button type="button" data-md="'+i+'" aria-label="Delete this memory" title="Delete">✕</button></div>'}).join("")+'<div style="margin-top:12px"><button class="x678-b dg" type="button" data-do="memclear">'+(armed==="memclear"?"Click again to confirm":"Delete all memory")+'</button></div>':'<p class="sub">Nothing saved yet.</p>')},
 plugins:function(){return'<h3>Plugins</h3><p class="sub">Connect MCP tools so the assistant can use them in chat.</p>'+
  row("MCP tools","Connect, list or delete servers",'<button class="x678-b pr" type="button" data-do="mcp">Manage tools</button>')},
 privacy:function(){return'<h3>Privacy</h3><p class="sub">Chats are saved to your account and deleted automatically after 7 days. Memory and settings stay on this device.</p>'+
  row("Export all chats","Download "+T.chats.length+" chat"+(T.chats.length===1?"":"s")+" as a JSON file",'<button class="x678-b" type="button" data-do="exportall">Export</button>')+
  row("Delete all chats","This cannot be undone",'<button class="x678-b dg" type="button" data-do="delall">'+(armed==="delall"?"Click again to confirm":"Delete all")+'</button>')+
  '<div class="x678-lk" style="margin-top:14px"><a href="https://support.xmm-ai.com/privacy" target="_blank" rel="noopener">Privacy Policy<span>↗</span></a><a href="https://support.xmm-ai.com/terms" target="_blank" rel="noopener">Terms of Use<span>↗</span></a></div>'},
 about:function(){return'<h3>About</h3><p class="sub">xllm v678 · by XMM AI</p>'+
  '<div class="x678-lk"><a href="https://support.xmm-ai.com" target="_blank" rel="noopener">Support<span>↗</span></a><a href="https://status.xmm-ai.com" target="_blank" rel="noopener">System status<span>↗</span></a><a href="https://discord.gg/Bb9x8rMe5" target="_blank" rel="noopener">Community on Discord<span>↗</span></a><a href="https://www.xmm-ai.com/child-safety" target="_blank" rel="noopener">Child safety<span>↗</span></a><a href="mailto:support@xmm-ai.com">support@xmm-ai.com<span>✉</span></a></div>'}
};
function pwState(){var A=window.XMMACC;if(!A||!A.passwordStatus)return;
 A.passwordStatus().then(function(has){var m=$("#x764msg",pn),a=$('[data-do="pwadd"]',pn),c=$('[data-do="pwchange"]',pn);if(!m||!a||!c)return;
  a.disabled=has;c.disabled=!has;m.textContent=has?"Your account has a password.":"Your account has no password yet."})
 .catch(function(e){var m=$("#x764msg",pn);if(m)m.textContent="Couldn’t check your password: "+e.message})}
window.addEventListener("xmm-pw",function(){if(st.classList.contains("on")&&curP==="password")show("password")});
function show(p){curP=p;armed=0;pn.innerHTML=P[p]();if(p==="password")pwState();[].forEach.call(st.querySelectorAll("nav button"),function(b){var on=b.dataset.p===p;b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")})}
function openSettings(p){st.classList.add("on");show(p||curP);setTimeout(function(){var b=$("nav button.on",st);if(b)b.focus()},30)}
function closeSettings(){st.classList.remove("on")}
function saveName(){var i=$("#x678nm",st);if(!i)return;var v=i.value.trim();if(!v){i.value=name();return}if(v!==name()){T.setName(v);refreshSide();toast("Name saved")}}
st.addEventListener("mousedown",function(e){if(e.target===st)closeSettings()});
st.querySelector(".x").addEventListener("click",closeSettings);
st.querySelector("nav").addEventListener("click",function(e){var b=e.target.closest("[data-p]");if(b)show(b.dataset.p)});
pn.addEventListener("change",function(e){if(e.target.id==="x678nm")saveName()});
pn.addEventListener("keydown",function(e){if(e.target.id==="x678nm"&&e.key==="Enter"){e.preventDefault();saveName();e.target.blur()}});
pn.addEventListener("submit",function(e){
 var f=e.target.closest("[data-f]");if(!f)return;e.preventDefault();
 if(f.dataset.f==="mem"){var i=$("#x678mi",pn),v=i.value.replace(/\s+/g," ").trim();if(!v)return;var m=memArr();if(m.some(function(x){return x.toLowerCase()===v.toLowerCase()})){toast("Already saved");return}
  if(/\b(sk-|gsk_|ghp_|hf_)[\w-]{8,}|password|passcode|api[ _-]?key\s*(is|:|=)|\b\d{12,19}\b/i.test(v)){toast("Passwords, keys and card numbers can't be saved");return}
  m.push(v);T.mem.set(m);show("memory")}});
pn.addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 if(b.dataset.th){if(window.XMM_THEME)XMM_THEME.set(b.dataset.th);show("appearance");return}
 if(b.dataset.fs!==undefined&&b.hasAttribute("data-fs")){fs=b.dataset.fs;lsSet("xmm678.fs",fs);applyFs();show("appearance");return}
 if(b.dataset.md!==undefined&&b.hasAttribute("data-md")){var m=memArr();m.splice(+b.dataset.md,1);T.mem.set(m);show("memory");return}
 var a=b.dataset["do"];if(!a)return;
 if(a==="sidebar"){if(wide()){var s=$("#sbtn"),x=$("#sx");body.classList.contains("sc")?s.click():x.click()}else{body.classList.toggle("so")}closeSettings();return}
 if(a==="short"){T.setShort(!T.short);show("chat");return}
 if(a==="export"){closeSettings();T.command("/export");return}
 if(a==="clear"){closeSettings();T.command("/clear");return}
 if(a==="mcp"){closeSettings();T.command("/mcp");return}
 if(a==="install"){if(deferred){deferred.prompt();deferred=null}else window.open("/chat/?install=1","_blank","noopener");return}
 if(a==="logout"){closeSettings();T.command("/logout");return}
 if(a==="pwadd"||a==="pwchange"){if(window.XMMACC)XMMACC.passwordModal(a==="pwadd");return}
 if(a==="delacc"){closeSettings();if(window.XMMACC)XMMACC.deleteAccount();return}
 if(a==="exportall"){if(!T.chats.length){toast("No chats to export");return}dl("xmm-ai-chats-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(T.chats,null,2));toast("Chats exported");return}
 if(a==="memclear"||a==="delall"){
  if(armed!==a){armed=a;show(curP);armed=a;pn.innerHTML=P[curP]();setTimeout(function(){if(armed===a){armed=0;if(st.classList.contains("on")&&curP===(a==="delall"?"privacy":"memory"))pn.innerHTML=P[curP]()}},4000);return}
  armed=0;if(a==="memclear"){T.mem.set([]);toast("Memory cleared");show("memory")}else{T.delAll();toast("All chats deleted");show("privacy")}}});

/* ---------- keys ---------- */
d.addEventListener("keydown",function(e){
 if(e.key==="Escape"){if(so.classList.contains("on"))closeSearch();else if(st.classList.contains("on"))closeSettings();else menuClose();return}
 if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key===","||e.key==="<"||e.code==="Comma")){e.preventDefault();openSettings()}
 else if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==="k"||e.key==="K")){e.preventDefault();openSearch()}});
addEventListener("resize",function(){if(menu.classList.contains("on"))menuPos()});
window.XMM_V678={openSettings:openSettings,openSearch:openSearch};
})();
