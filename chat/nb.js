/* v1656 new layer - clean, no suggestions, no mistake text */
(function(){
"use strict";
var d=document,w=window;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
var ICON='/chat/icon-512.png?v=1151';
var KEY='xmm.nb.onboard.v1';

function hideSplash(){
  var s=d.getElementById('nbsplash'); if(!s||s.dataset.done)return; s.dataset.done='1';
  s.classList.add('done'); setTimeout(function(){ s.remove(); },650);
}
function watchReady(){
  var iv=setInterval(function(){
    if(d.documentElement.classList.contains('xok')||d.getElementById('xl')){clearInterval(iv);hideSplash();}
  },120);
  setTimeout(function(){clearInterval(iv);hideSplash()},6000);
}

function lang(){
  try{ var L=localStorage.getItem('xmm.land.lang')||localStorage.getItem('xmm.lang2'); L=L&&JSON.parse(L); if(L==='fa')return 'fa'; }catch(e){}
  return (navigator.language||'en').toLowerCase().indexOf('fa')===0?'fa':'en';
}
function tx(o){ return o ? (o[lang()]||o.en||'') : ''; }
function esc(s){ return String(s||'').replace(/</g,'&lt;'); }

var SCREENS=[
 {k:'welcome',
  t:{en:'Welcome to XMM AI',fa:'به XMM AI خوش آمدید'},
  s:{en:'The fastest way to chat, code and create.',fa:'سریع‌ترین راه برای گفتگو، کدنویسی و ساخت.'},
  rows:[
   {i:'✦',h:{en:'Meet XMM AI 4 Neon',fa:'XMM AI 4 Neon را بشناسید'},p:{en:'Deep reasoning that moves fast, plus image and speech models to try.',fa:'استدلال عمیقی که سریع حرکت می‌کند، به‌علاوه مدل‌های تصویر و صدا برای امتحان.'}},
   {i:'✦',h:{en:'Turn ideas into apps',fa:'ایده‌ها را به اپ تبدیل کنید'},p:{en:'Describe an app and Build writes, runs and deploys it for you.',fa:'یک اپ توصیف کنید و Build آن را برایتان می‌نویسد، اجرا و منتشر می‌کند.'}},
   {i:'◆',h:{en:'Create anything',fa:'هر چیزی بسازید'},p:{en:'Write, draw, build and explore — all in one place.',fa:'بنویسید، بکشید، بسازید و کاوش کنید — همه در یک جا.'}}
  ],
  cta:{en:'Get started',fa:'شروع کنید'}},
 {k:'purpose',
  t:{en:'What brings you to XMM AI?',fa:'برای چه کاری به XMM AI آمده‌اید؟'},
  opts:[
   {en:'Explore the latest models in the playground',fa:'آخرین مدل‌ها را در زمین بازی کاوش کنید'},
   {en:'Vibe code with XMM Build',fa:'با XMM Build کدنویسی کنید'},
   {en:'Chat with XMM AI',fa:'با XMM AI گفتگو کنید'}
  ],
  cta:{en:'Continue',fa:'ادامه'}, skip:{en:'Skip',fa:'رد کردن'}},
 {k:'terms',
  t:{en:'Before you start building',fa:'قبل از شروع ساخت'},
  s:{en:'Accept the terms to continue.',fa:'برای ادامه شرایط را بپذیرید.'},
  box:{en:'Chats and files stay on your device. XMM AI is free, with no ads and no tracking.',fa:'گفتگوها و فایل‌ها روی دستگاه شما می‌مانند. XMM AI رایگان است، بدون تبلیغ و بدون ردیابی.'},
  checks:[
   {req:1,t:{en:'I acknowledge that I am at least 18 years old, and that I am using XMM AI for personal or professional purposes.',fa:'تأیید می‌کنم که حداقل ۱۸ سال دارم و از XMM AI برای اهداف شخصی یا حرفه‌ای استفاده می‌کنم.'}},
   {req:0,t:{en:"I'd like to receive emails for model updates, offers and useful tips.",fa:'دوست دارم ایمیل‌های به‌روزرسانی مدل، پیشنهادها و نکات مفید را دریافت کنم.'}}
  ],
  fine:{en:'By clicking &ldquo;Continue&rdquo; you agree to the <a href="/terms/">Terms of Service</a>, and the <a href="/privacy/">Privacy Policy</a>.',fa:'با کلیک روی «ادامه» با <a href="/terms/">شرایط خدمات</a> و <a href="/privacy/">سیاست حریم خصوصی</a> موافقت می‌کنید.'},
  cta:{en:'Continue',fa:'ادامه'}},
 {k:'first',
  t:{en:'Make your first API call',fa:'اولین تماس API خود را برقرار کنید'},
  s:{en:'Use the snippet below to start building with the XMM API.',fa:'از قطعه‌کد زیر برای شروع ساخت با API‏ XMM استفاده کنید.'},
  code:{
   py:'from xmm import Client\n\nclient = Client(api_key="your-key")\n\nreply = client.chat.create(\n    model="gemini-helium",\n    input="Explain how AI works in a few words",\n)\nprint(reply.text)',
   js:'import { XMM } from "@xmm/sdk";\n\nconst client = new XMM({ apiKey: "your-key" });\n\nconst reply = await client.chat.create({\n  model: "gemini-helium",\n  input: "Explain how AI works in a few words",\n});\nconsole.log(reply.text);',
   curl:'curl https://xmm-ai.com/api/chat \\\n  -H "Authorization: Bearer your-key" \\\n  -d \'{"model":"gemini-helium","input":"Explain how AI works in a few words"}\''},
  cta:{en:'Continue to XMM AI',fa:'ادامه به XMM AI'}, skip:{en:'Skip',fa:'رد کردن'}}
];
var cur=0, picked=[], checks={};
function saveDone(){ try{localStorage.setItem(KEY,'1')}catch(e){} }
function validate(){
  var root=d.getElementById('nbonboard'); if(!root)return;
  var nxt=$('#nbNext',root); if(!nxt)return;
  var sc=SCREENS[cur];
  if(sc.k==='purpose') nxt.disabled=!picked.length;
  else if(sc.k==='terms'){ var ok=true; sc.checks.forEach(function(c,i){ if(c.req&&!checks[i])ok=false; }); nxt.disabled=!ok; }
  else nxt.disabled=false;
}
function render(i){
  cur=i;
  var root=d.getElementById('nbonboard'); if(!root)return;
  var sc=SCREENS[i], L=lang();
  var h='<div class="nb-glow"></div><div class="nb-panel"><div class="nb-in">';
  h+='<div class="nb-ic"><img src="'+ICON+'" alt="XMM AI"></div>';
  if(sc.k==='welcome'){
    h+='<h1>'+esc(tx(sc.t))+'</h1><p class="nb-sub">'+esc(tx(sc.s))+'</p>';
    sc.rows.forEach(function(r){ h+='<div class="nb-row"><span class="nb-rimg">'+esc(r.i)+'</span><div><b>'+esc(tx(r.h))+'</b><p>'+esc(tx(r.p))+'</p></div></div>'; });
    h+='<button class="nb-cta" id="nbNext">'+esc(tx(sc.cta))+' →</button>';
  } else if(sc.k==='purpose'){
    h+='<h1>'+esc(tx(sc.t))+'</h1><div class="nb-dots"><i class="on"></i><i></i></div>';
    sc.opts.forEach(function(o,idx){ h+='<button class="nb-opt'+(picked.indexOf(idx)>=0?' sel':'')+'" data-pick="'+idx+'">'+esc(tx(o))+'<span class="nb-plus">'+(picked.indexOf(idx)>=0?'✓':'+')+'</span></button>'; });
    h+='<div class="nb-actions"><button class="nb-skip" id="nbSkip">'+esc(tx(sc.skip))+'</button><button class="nb-next" id="nbNext" disabled>'+esc(tx(sc.cta))+' →</button></div>';
  } else if(sc.k==='terms'){
    h+='<h1>'+esc(tx(sc.t))+'</h1><p class="nb-sub">'+esc(tx(sc.s))+'</p>';
    h+='<div class="nb-box">'+tx(sc.box)+'</div>';
    sc.checks.forEach(function(c,idx){ h+='<label class="nb-check"><input type="checkbox" data-chk="'+idx+'" '+(checks[idx]?'checked':'')+'><span>'+(c.req?'<em class="nb-req">*</em> ':'')+esc(tx(c.t))+'</span></label>'; });
    h+='<p class="nb-fine">'+tx(sc.fine)+'</p>';
    h+='<div class="nb-actions"><button class="nb-back" id="nbBack">← '+(L==='fa'?'بازگشت':'Back')+'</button><button class="nb-next" id="nbNext" disabled>'+esc(tx(sc.cta))+' →</button></div>';
  } else if(sc.k==='__first_unused__'){
    h+='<h1>'+esc(tx(sc.t))+'</h1><div class="nb-dots"><i></i><i class="on"></i></div><p class="nb-sub">'+esc(tx(sc.s))+'</p>';
    h+='<div class="nb-code"><div class="nb-code-h"><span class="nb-k on" data-k="py">Python</span><span class="nb-k" data-k="js">JavaScript</span><span class="nb-k" data-k="curl">cURL</span><button class="nb-copy" id="nbCopy" title="Copy">⧉</button></div><pre class="nb-pre">'+esc(sc.code.py)+'</pre></div>';
    h+='<div class="nb-actions"><button class="nb-skip" id="nbSkip">'+esc(tx(sc.skip))+'</button><button class="nb-back" id="nbBack">← '+(L==='fa'?'بازگشت':'Back')+'</button><button class="nb-next" id="nbNext">'+esc(tx(sc.cta))+' →</button></div>';
  }
  h+='</div></div>';
  root.innerHTML=h;
  var nxt=$('#nbNext',root);
  if(nxt) nxt.onclick=function(){
    if(sc.k==='welcome') render(1);
    else if(sc.k==='purpose'){ if(picked.length) render(2); }
    else if(sc.k==='terms') finish();
    else finish();
  };
  var sk=$('#nbSkip',root); if(sk) sk.onclick=function(){ if(sc.k==='purpose') render(2); else finish(); };
  var bk=$('#nbBack',root); if(bk) bk.onclick=function(){ render(Math.max(0,cur-1)); };
  $$('.nb-opt',root).forEach(function(b){ b.onclick=function(){ var ix=+b.dataset.pick, j=picked.indexOf(ix); if(j>=0)picked.splice(j,1); else picked.push(ix); render(cur); }; });
  $$('.nb-check input',root).forEach(function(c){ c.onchange=function(){ checks[c.dataset.chk]=c.checked; validate(); }; });
  var cp=$('#nbCopy',root); if(cp) cp.onclick=function(){ var pre=$('.nb-pre',root); if(pre&&navigator.clipboard)try{navigator.clipboard.writeText(pre.textContent)}catch(e){} cp.textContent='✓'; setTimeout(function(){cp.textContent='⧉'},1200); };
  $$('.nb-k',root).forEach(function(k){ k.onclick=function(){ $$('.nb-k',root).forEach(function(x){x.classList.remove('on')}); k.classList.add('on'); $('.nb-pre',root).textContent=sc.code[k.dataset.k]; }; });
  validate();
}
function finish(){
  saveDone();
  var root=d.getElementById('nbonboard'); if(root){ root.classList.add('bye'); setTimeout(function(){ root.remove(); },420); }
}
function maybeOnboard(){
  try{ if(localStorage.getItem(KEY))return; }catch(e){}
  if(d.getElementById('nbonboard')||!d.body)return;
  var root=d.createElement('div'); root.id='nbonboard'; root.className='nb-ov';
  d.body.appendChild(root);
  render(0);
}

function restyle(){
  var h1=d.querySelector('.col.home .hi .ds-gt-d');
  if(h1){
    var nm=''; try{ nm=(JSON.parse(localStorage.getItem('xmm.name')||'""')||''); }catch(e){}
    var want="What's next"+(nm?', '+nm:'')+'?';
    if(h1.textContent!==want) h1.textContent=want;
  }
}
function watchChat(){
  var mo=new MutationObserver(function(){ restyle(); });
  mo.observe(d.body,{childList:true,subtree:true});
  restyle();
}

function boot(){
  watchReady();
  var iv=setInterval(function(){
    if(d.documentElement.classList.contains('xok')||d.getElementById('xl')){
      clearInterval(iv); watchChat(); setTimeout(maybeOnboard,400);
    }
  },180);
  setTimeout(function(){clearInterval(iv);watchChat();maybeOnboard();},5000);
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot); else boot();
})();
