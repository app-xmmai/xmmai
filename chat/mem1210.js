/* v1210: memory. The AI saves, updates and forgets lasting facts about the user; the user can add, edit and remove memories in Settings.
   Stored on this device; when signed in it also syncs to the account (table xmm_memories, see supabase/migrations/006_memories.sql). */
(function(){"use strict";
var w=window,KEY="xmm.mem",MAX=100,LEN=300,syncOff=false,tmr=0,pulled=false;
function rd(){try{var v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&typeof v==="object"&&Array.isArray(v.items))return v}catch(e){}return{on:true,t:0,items:[]}}
function wr(s,quiet){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}if(!quiet)bump()}
function uid(){return Math.random().toString(36).slice(2,6)}
function clip(x){return String(x==null?"":x).replace(/\s+/g," ").replace(/\]\]/g,"] ]").trim().slice(0,LEN)}
function acc(){return w.XMMACC&&w.XMMACC.signedIn&&w.XMMACC.rest?w.XMMACC:null}
function changed(){try{w.dispatchEvent(new CustomEvent("xmm:memory"))}catch(e){}}

/* ---- sync (last write wins on the whole list) ---- */
function bump(){var s=rd();s.t=Date.now();wr(s,true);changed();clearTimeout(tmr);tmr=setTimeout(push,1200)}
async function push(){var A=acc();if(!A||syncOff)return;var s=rd();try{await A.rest("xmm_memories?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:A.uid,data:{on:s.on,t:s.t,items:s.items}})})}catch(e){if(e&&(e.status===404||e.status===400))syncOff=true}}
async function pull(){var A=acc();if(!A||syncOff)return;try{var rows=await A.rest("xmm_memories?select=data&limit=1");var r=rows&&rows[0]&&rows[0].data,s=rd();pulled=true;
  if(r&&Array.isArray(r.items)&&(r.t||0)>(s.t||0)){wr({on:r.on!==false,t:r.t,items:r.items.slice(0,MAX)},true);changed()}
  else if((s.t||0)>((r&&r.t)||0))push()}catch(e){if(e&&(e.status===404||e.status===400))syncOff=true}}
setInterval(function(){if(!document.hidden)pull()},45000);
w.addEventListener("focus",function(){pull()});
setTimeout(pull,2500);setTimeout(pull,9000);

/* ---- store ---- */
var M=w.XMM_MEM={
 on:function(){return rd().on!==false},
 setOn:function(v){var s=rd();s.on=!!v;wr(s)},
 items:function(){return rd().items.slice()},
 add:function(text,src){text=clip(text);if(!text)return null;var s=rd();
  var dup=s.items.filter(function(x){return x.text.toLowerCase()===text.toLowerCase()})[0];if(dup)return dup;
  if(s.items.length>=MAX)s.items.shift();
  var it={id:uid(),text:text,at:Date.now(),src:src||"user"};s.items.push(it);wr(s);return it},
 update:function(id,text){text=clip(text);if(!text)return false;var s=rd(),it=s.items.filter(function(x){return x.id===id})[0];if(!it)return false;it.text=text;it.at=Date.now();wr(s);return true},
 remove:function(id){var s=rd(),n=s.items.length;s.items=s.items.filter(function(x){return x.id!==id});if(s.items.length!==n)wr(s);return s.items.length!==n},
 clear:function(){var s=rd();s.items=[];wr(s)},
 sync:pull,
 /* text the model reads before every answer */
 prompt:function(){var s=rd();if(s.on===false)return"";
  var list=s.items.length?s.items.map(function(x){return x.id+": "+x.text}).join("\n"):"(none yet)";
  return" MEMORY: You have a long-term memory about the user. Saved memories (id: text):\n"+list+"\nUse them naturally when they help; never recite the list or say you checked it. "+
  "When the user tells you something important and lasting about themselves (name, job, location, language, preferences, goals, projects, people, constraints) or asks you to remember something, add one line at the very END of your reply for each change: "+
  "[[mem:save|the fact written as a short sentence about the user]] for a new memory, [[mem:update|id|the corrected sentence]] when a saved memory changed, [[mem:forget|id]] when the user asks you to forget it or it is no longer true. "+
  "Do not save passwords, keys, health or financial details, or one-off requests. Do not save what is already saved. Never mention or explain these tags, and never put them inside code."},
 /* hide tags (also half-typed ones) while a reply streams */
 strip:function(x){return String(x||"").replace(/\[\[mem:[^\]]*\]\]/g,"").replace(/\[(?:\[(?:m(?:e(?:m(?::[^\]]*)?)?)?)?)?$/,"").replace(/[ \t]+$/,"")},
 /* read the tags of a finished reply: returns the clean text and what to do */
 parse:function(raw){var ops=[],text=String(raw||"").replace(/\[\[mem:(save|update|forget)\|([^\]]*)\]\]/g,function(_,k,rest){
   var p=rest.split("|");
   if(k==="save"&&clip(p[0]))ops.push({k:"save",text:clip(p.join("|"))});
   else if(k==="update"&&p.length>=2&&clip(p.slice(1).join("|")))ops.push({k:"update",id:clip(p[0]),text:clip(p.slice(1).join("|"))});
   else if(k==="forget"&&clip(p[0]))ops.push({k:"forget",id:clip(p[0])});
   return""});
  text=M.strip(text).replace(/\n{3,}/g,"\n\n").replace(/\s+$/,"");return{text:text,ops:ops.slice(0,5)}},
 /* run the ops; returns what actually happened, for the step card */
 commit:function(ops){var done=[];(ops||[]).forEach(function(o){
   if(o.k==="save"){var it=M.add(o.text,"ai");if(it)done.push({k:"save",text:it.text})}
   else if(o.k==="update"){var old=M.items().filter(function(x){return x.id===o.id})[0];if(old&&M.update(o.id,o.text))done.push({k:"update",text:clip(o.text),was:old.text})}
   else if(o.k==="forget"){var f=M.items().filter(function(x){return x.id===o.id})[0];if(f&&M.remove(o.id))done.push({k:"forget",text:f.text})}});return done}
};
})();
