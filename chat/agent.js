/* XMM AI Agent Mode (v785C). Runs the AI loop in the chat page; the extension does the browser actions. */
(function(){"use strict";
var d=document,O=location.origin,mq=matchMedia("(min-width:900px)"),LS="xmm.agent";
var state="missing",ver="",on=false,running=false,ac=null,pend={},seen=false;
try{seen=localStorage.getItem(LS+".seen")==="1";on=localStorage.getItem(LS)==="1"}catch(e){}
function T(){return window.XMM_T2}
function post(m){window.postMessage(m,O)}
function call(op,args,ms){return new Promise(function(res){var id=Math.random().toString(36).slice(2),t=setTimeout(function(){delete pend[id];res({error:"timeout"})},ms||600000);pend[id]=function(r){clearTimeout(t);res(r)};post({xmmAgent:"req",id:id,op:op,args:args||{}})})}
addEventListener("message",function(e){
 if(e.source!==window||e.origin!==O)return;var m=e.data;if(!m||typeof m!=="object")return;
 if(m.xmmAgent==="res"&&pend[m.id]){var f=pend[m.id];delete pend[m.id];f(m.r||{error:"no response"})}
 else if(m.xmmAgent==="hello"){gotHello(m.v)}
 else if(m.xmmAgent==="task"){runTask(String(m.text||""))}
 else if(m.xmmAgent==="stop"){stop(true)}});
function gotHello(v){ver=v||ver;state="connected";seen=true;try{localStorage.setItem(LS+".seen","1")}catch(e){}post({xmmAgent:"ready"});paint()}
async function detect(){var r=await call("ping",{},1200);if(r&&r.ok){ver=r.v;state="connected";seen=true;try{localStorage.setItem(LS+".seen","1")}catch(e){}}else state=seen?"disconnected":"missing";paint();return state==="connected"}

/* tell the AI about Agent Mode in normal chats */
window.XMM_AGENT_HINT=function(){
 if(state==="connected")return" AGENT MODE: the user has the XMM AI Agent Mode browser extension installed and connected. If they want something done in their browser (open sites, search, click, type, multi-step web tasks), tell them to turn on the Agent Mode switch next to the chat input (desktop) or use the extension popup, then describe the task in plain words.";
 if(state==="disconnected")return" AGENT MODE: the user installed the XMM AI Agent Mode extension earlier but it is not responding now. If they ask for browser tasks, tell them to check the extension is enabled and reload this page.";
 return" AGENT MODE: the XMM AI Agent Mode browser extension is not installed. It is desktop only (Firefox). If they ask for browser tasks, tell them to click the Agent switch next to the chat input to see the install steps."};

/* UI */
var sw,banner,modal,mEl;
function build(){
 var inp=d.getElementById("in"),plus=d.getElementById("plus"),win=d.getElementById("win");if(!inp||!plus||!win||d.getElementById("xag"))return;
 sw=d.createElement("button");sw.id="xag";sw.type="button";sw.setAttribute("role","switch");sw.title="Agent Mode: let xmmgpt use your browser";sw.innerHTML="<i></i><span>Agent</span>";
 plus.after(sw);sw.onclick=toggle;
 banner=d.createElement("div");banner.id="xagb";banner.innerHTML='<b></b><span id="xagt">Agent Mode active</span><button type="button" id="xags" hidden>Stop</button>';win.insertBefore(banner,inp);
 banner.querySelector("#xags").onclick=function(){stop(false)};
 modal=d.createElement("div");modal.id="xagi";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");
 modal.innerHTML='<div class="c"><h2>Install XMM AI Agent Mode</h2><p>Agent Mode lets xmmgpt open sites, search, click and type in your browser. It needs the free XMM AI Agent Mode extension for Firefox on desktop.</p>'+
 '<div class="d"><a class="b" href="/downloads/xmmai-agent-firefox.xpi">Download for Firefox</a></div>'+
 '<h3>Firefox</h3><ol><li>Click Download for Firefox, then click Add when Firefox asks.</li><li>If the file downloads instead, drag it into a Firefox window and click Add.</li><li>Come back here and press the check button below.</li></ol>'+
 '<p>Agent Mode asks before purchases, submissions and account changes, never sees your passwords, and you can stop it at any time.</p><div class="m" id="xagm"></div>'+
 '<div class="d"><button type="button" class="b" id="xagc">I installed it, check again</button><button type="button" class="b n" id="xagx">Close</button></div></div>';
 d.body.appendChild(modal);mEl=modal.querySelector("#xagm");
 modal.querySelector("#xagx").onclick=hideInstall;modal.addEventListener("click",function(e){if(e.target===modal)hideInstall()});
 modal.querySelector("#xagc").onclick=async function(){mEl.textContent="Checking...";if(await detect()){hideInstall();setOn(true)}else mEl.textContent="Not detected yet. Make sure the extension is enabled, then reload this page and try again."};
 d.addEventListener("keydown",function(e){if(e.key==="Escape"&&modal.classList.contains("on"))hideInstall()});
 paint()}
function showInstall(){if(modal){mEl.textContent=state==="disconnected"?"The extension was found before but is not responding. Enable it and reload this page.":"";modal.classList.add("on")}}
function hideInstall(){modal&&modal.classList.remove("on")}
function paint(){
 if(!sw)return;var act=(on&&state==="connected")||running;
 sw.setAttribute("aria-checked",String(on&&state==="connected"));
 banner.classList.toggle("on",act);
 var t=banner.querySelector("#xagt");t.textContent=running?"Agent Mode active - working in your browser":"Agent Mode active - describe a task";
 banner.querySelector("#xags").hidden=!running;
 var ta=d.getElementById("ta");if(ta){if(on&&state==="connected"){if(!ta.dataset.xph){ta.dataset.xph=ta.placeholder}ta.placeholder="Describe what to do in your browser..."}else if(ta.dataset.xph){ta.placeholder=ta.dataset.xph;delete ta.dataset.xph}}}
function setOn(v){on=!!v;try{localStorage.setItem(LS,on?"1":"0")}catch(e){}paint()}
async function toggle(){
 if(on){setOn(false);return}
 if(await detect())setOn(true);else showInstall()}

/* intercept sending while Agent Mode is on (desktop only) */
function active(){return on&&state==="connected"&&mq.matches}
function take(){var ta=d.getElementById("ta");if(!ta)return"";var t=ta.value.trim();ta.value="";ta.dispatchEvent(new Event("input",{bubbles:true}));return t}
d.addEventListener("click",function(e){var g=e.target.closest&&e.target.closest("#go");if(!g||!active())return;
 var ta=d.getElementById("ta");if(running){e.stopImmediatePropagation();e.preventDefault();return}
 if(!ta||!ta.value.trim())return;e.stopImmediatePropagation();e.preventDefault();runTask(take())},true);
d.addEventListener("keydown",function(e){if(e.key!=="Enter"||e.shiftKey||e.isComposing||!e.target||e.target.id!=="ta"||!active())return;
 e.stopImmediatePropagation();e.preventDefault();if(running||!e.target.value.trim())return;runTask(take())},true);

/* AI loop */
function SYS(){return"You are xmmgpt in AGENT MODE, made by XMM AI. You control the user's real web browser through the XMM AI Agent Mode extension (status: connected). The user describes tasks in plain language.\n"+
"Reply with EXACTLY ONE JSON object per turn and nothing else: {\"say\":\"<one short sentence for the user, in their language>\",\"action\":\"<action>\", ...}\n"+
"Actions:\n- {\"action\":\"search\",\"query\":\"...\"} search the web (the results page comes back)\n- {\"action\":\"open\",\"url\":\"https://...\"} open a website in a new tab\n- {\"action\":\"tabs\"} list open tabs\n- {\"action\":\"switch\",\"tab\":<id>} switch to a tab, {\"action\":\"close\",\"tab\":<id>} close a tab\n- {\"action\":\"read\"} re-read the current page\n- {\"action\":\"click\",\"i\":<n>} click element n from the latest page result\n- {\"action\":\"type\",\"i\":<n>,\"text\":\"...\",\"enter\":false} type into element n (enter:true presses Enter to submit)\n- {\"action\":\"press\",\"key\":\"Enter|Tab|Escape|ArrowDown|ArrowUp|PageDown|PageUp\"}\n- {\"action\":\"scroll\",\"dir\":\"down|up\"}\n- {\"action\":\"wait\",\"ms\":1000}\n- {\"action\":\"done\",\"answer\":\"<final answer for the user, markdown ok>\"}\n- {\"action\":\"fail\",\"reason\":\"...\"}\n"+
"Every result gives the page url, title, text and numbered elements. Element numbers change after every page change, so only use the latest result. You only get page text, never screenshots.\n"+
"Rules: one action per turn, at most 25 steps. Never ask for, type or guess passwords, card numbers or codes: if a login is needed the extension pauses and the user logs in by hand, then you continue. The extension asks the user to confirm purchases, submissions and account changes; if the user declines, stop that action and tell them. If a result says \"stopped\" or the extension is unavailable, finish with fail. Do not open pages the task does not need. If no browser action is needed, answer right away with done. Reply in the user's language."}
function parse(t){var a=t.indexOf("{"),b=t.lastIndexOf("}");if(a<0||b<a)return null;try{var o=JSON.parse(t.slice(a,b+1));return o&&typeof o.action==="string"?o:null}catch(e){return null}}
function short(s,n){s=typeof s==="string"?s:JSON.stringify(s);return s.length>n?s.slice(0,n)+"...":s}
async function exec(a){
 var m={search:["search",{query:a.query}],open:["open",{url:a.url}],tabs:["tabs",{}],"switch":["switch",{id:a.tab}],close:["close",{id:a.tab}],read:["read",{}],click:["click",{i:a.i}],type:["type",{i:a.i,text:a.text,enter:!!a.enter}],press:["press",{key:a.key}],scroll:["scroll",{dir:a.dir}],wait:["wait",{ms:a.ms}]}[a.action];
 if(!m)return{error:"Unknown action. Use one of the listed actions."};
 return call(m[0],m[1])}
function lost(r){return r&&r.error&&/context invalidated|Receiving end|timeout|Could not establish|no response/i.test(r.error)}
function status(t,busy){call("status",{text:t,busy:busy},4000)}
async function runTask(text){
 var X=T();if(!text||running||!X||!X.agent)return;
 if(!(await detect())){showInstall();return}
 running=true;ac=new AbortController();paint();
 var final="",msgs=[{role:"system",content:SYS()},{role:"user",content:text}];
 try{
  await X.agent.begin(text);
  var b=await call("begin");if(b&&b.error)throw new Error("Agent Mode could not start: "+b.error);
  status("Working: "+text.slice(0,80),true);
  for(var n=0;n<25&&!ac.signal.aborted;n++){
   var raw=await X.agent.ai(msgs,ac.signal),a=parse(raw);
   if(!a){msgs.push({role:"assistant",content:short(raw,500)},{role:"user",content:"Reply with one JSON object only."});continue}
   msgs.push({role:"assistant",content:JSON.stringify(a)});
   if(a.say){X.agent.step(String(a.say).slice(0,200));status(String(a.say).slice(0,160),true)}
   if(a.action==="done"){final=String(a.answer||a.say||"Done.");break}
   if(a.action==="fail"){final="I couldn't finish: "+String(a.reason||"unknown reason");break}
   var r=await exec(a);
   if(ac.signal.aborted)break;
   if(lost(r)){final="Agent Mode lost the connection to the extension. Check it is enabled, reload this page and try again.";state="disconnected";break}
   if(r&&r.error==="stopped")break;
   for(var k=msgs.length-2;k>=0;k--){if(msgs[k].role==="user"&&msgs[k].content.indexOf("RESULT:")===0&&msgs[k].content.length>300)msgs[k]={role:"user",content:msgs[k].content.slice(0,300)+"...(older page)"}}
   msgs.push({role:"user",content:"RESULT: "+short(r,6500)})}
  if(!final&&!ac.signal.aborted)final="I reached the step limit before finishing. Tell me how to continue."
 }catch(e){if(!ac.signal.aborted)final="Agent Mode error: "+(e&&e.message||e)}
 var stopped=ac.signal.aborted;
 running=false;ac=null;
 if(final)X.agent.done(final);else if(stopped)X.agent.step("Stopped.");
 call("end",{},4000);status(stopped?"Stopped.":(final?short(final,120):"Done."),false);
 paint()}
function stop(fromExt){if(ac)ac.abort();if(!fromExt)call("stop",{},4000);paint()}

function init(){build();post({xmmAgent:"ready"});if(mq.matches)setTimeout(detect,500);
 setInterval(function(){if(!on||running)return;detect().then(function(ok){if(!ok&&on){paint()}})},6000);
 new MutationObserver(function(){if(!d.getElementById("xag"))build()}).observe(d.body,{childList:true,subtree:true})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();
