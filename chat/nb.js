/* v1656 new layer - clean, no suggestions, no mistake text */
(function(){
"use strict";
var d=document,w=window;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
var ICON='/chat/icon-mark.svg?v=1787';
var KEY='xmm.nb.onboard.v1';

function hideSplash(){
  var s=d.getElementById('nbsplash'); if(!s||s.dataset.done)return; s.dataset.done='1';
  setTimeout(function(){ s.classList.add('done'); setTimeout(function(){ s.remove(); },650); }, w.__nb?Math.max(0,3000-(performance.now()-w.__nb)):3000);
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
   {i:'1',h:{en:'Meet XMM AI 1.6 Star',fa:'XMM AI 1.6 Star را بشناسید'},p:{en:'Deep reasoning that moves fast, plus image and speech models to try.',fa:'استدلال عمیقی که سریع حرکت می‌کند، به‌علاوه مدل‌های تصویر و صدا برای امتحان.'}},
   {i:'2',h:{en:'Turn ideas into apps',fa:'ایده‌ها را به اپ تبدیل کنید'},p:{en:'Describe an app and Build writes, runs and deploys it for you.',fa:'یک اپ توصیف کنید و Build آن را برایتان می‌نویسد، اجرا و منتشر می‌کند.'}},
   {i:'3',h:{en:'Create anything',fa:'هر چیزی بسازید'},p:{en:'Write, draw, build and explore — all in one place.',fa:'بنویسید، بکشید، بسازید و کاوش کنید — همه در یک جا.'}}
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
   {req:0,t:{en:"I'd like to receive emails for model updates, offers and useful tips.",fa:'دوست دارم ایمیل‌های به‌روزرسانی مدل، پیشنهادها و نکات مفید را دریافت کنم.'}}
  ],
  fine:{en:'By clicking &ldquo;Continue&rdquo; you agree to the <a href="/terms/">Terms of Service</a>, and the <a href="/privacy/">Privacy Policy</a>.',fa:'با کلیک روی «ادامه» با <a href="/terms/">شرایط خدمات</a> و <a href="/privacy/">سیاست حریم خصوصی</a> موافقت می‌کنید.'},
  cta:{en:'Continue',fa:'ادامه'}}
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
    h+='<button class="nb-cta" id="nbNext">'+esc(tx(sc.cta))+'</button>';
  } else if(sc.k==='purpose'){
    h+='<h1>'+esc(tx(sc.t))+'</h1><div class="nb-dots"><i class="on"></i><i></i></div>';
    sc.opts.forEach(function(o,idx){ h+='<button class="nb-opt'+(picked.indexOf(idx)>=0?' sel':'')+'" data-pick="'+idx+'">'+esc(tx(o))+'<span class="nb-plus">'+(picked.indexOf(idx)>=0?'✓':'+')+'</span></button>'; });
    h+='<div class="nb-actions"><button class="nb-skip" id="nbSkip">'+esc(tx(sc.skip))+'</button><button class="nb-next" id="nbNext" disabled>'+esc(tx(sc.cta))+'</button></div>';
  } else if(sc.k==='terms'){
    h+='<h1>'+esc(tx(sc.t))+'</h1><p class="nb-sub">'+esc(tx(sc.s))+'</p>';
    h+='<div class="nb-box">'+tx(sc.box)+'</div>';
    sc.checks.forEach(function(c,idx){ h+='<label class="nb-check"><input type="checkbox" data-chk="'+idx+'" '+(checks[idx]?'checked':'')+'><span>'+(c.req?'<em class="nb-req">*</em> ':'')+esc(tx(c.t))+'</span></label>'; });
    h+='<p class="nb-fine">'+tx(sc.fine)+'</p>';
    h+='<div class="nb-actions"><button class="nb-back" id="nbBack">← '+(L==='fa'?'بازگشت':'Back')+'</button><button class="nb-next" id="nbNext" disabled>'+esc(tx(sc.cta))+'</button></div>';
  }
  h+='</div></div><img class="nb-word" style="width:180px;height:180px;border-radius:40px" src="/chat/pwa-512.png?v=1815" alt="XMM AI">';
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


/* ---------- full-screen voice mode chrome (timer, cc/settings, bottom pill) ---------- */
var vTimerInt=null, vStart=0;
function fmtTime(ms){ var s=Math.floor(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function setVTimer(on){
  if(vTimerInt){clearInterval(vTimerInt);vTimerInt=null;}
  var el=d.getElementById('nbVTime'); if(!el)return;
  if(on){ vStart=Date.now(); el.textContent='0:00'; vTimerInt=setInterval(function(){ el.textContent=fmtTime(Date.now()-vStart); },250); }
  else el.textContent='0:00';
}
function buildVoiceChrome(){
  if(d.getElementById('nbVoiceTop'))return;
  var top=d.createElement('div'); top.id='nbVoiceTop'; top.className='nb-voicetop';
  top.innerHTML='<div class="nb-time" id="nbVTime">0:00</div><div class="nb-pill"><button type="button" id="nbCC" aria-label="Captions">CC</button><button type="button" id="nbVSet" aria-label="Voice settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1-1.5 2.6-.2-.1a2 2 0 0 0-2.1 0l-.2.1-1.5-2.6.1-.1a2 2 0 0 0 0-2.2l-.1-.1 1.5-2.6.2.1a2 2 0 0 0 2.1 0l.2-.1 1.5 2.6-.1.1a2 2 0 0 0 0 2.2Z" transform="translate(-2 -2)"/></svg></button></div>';
  top.insertAdjacentHTML('beforeend','<i class="nb-vorb" aria-hidden="true"></i><div class="nb-vsay" aria-live="polite">Hold the mic to talk</div>');
  d.body.appendChild(top);
  var cc=top.querySelector('#nbCC');
  cc.onclick=function(){ cc.classList.toggle('on'); var on=cc.classList.contains('on'); try{localStorage.setItem('xmm.nb.cc',on?'1':'0')}catch(e){} };
  try{ if(localStorage.getItem('xmm.nb.cc')==='1')cc.classList.add('on'); }catch(e){}
  var vs=top.querySelector('#nbVSet');
  vs.onclick=function(){ var b=d.querySelector('[data-a="settings"]'); if(b)b.click(); };
  /* bottom pill: keyboard (back to typing), camera (disabled note), mic (hold = the .vptt) */
  var bar=d.createElement('div'); bar.id='nbVBar'; bar.className='nb-vbar';
  bar.innerHTML='<button type="button" id="nbVKb" aria-label="Keyboard"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 13.5h.01M18 13.5h.01M9 13.5h6" stroke-linecap="round"/></svg></button><button type="button" id="nbVCam" aria-label="Exit voice mode" title="Exit voice mode"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" id="nbVMic" aria-label="Mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button>';
  d.body.appendChild(bar);
  d.getElementById('nbVKb').onclick=function(){ var c=d.querySelector('[data-a="vclose"]'); if(c)c.click(); setTimeout(function(){ var t=d.getElementById('ta'); if(t)t.focus(); },80); };
  d.getElementById('nbVCam').onclick=function(){ var c=d.querySelector('[data-a="vclose"]'); if(c)c.click(); };
  var mic=d.getElementById('nbVMic');
  mic.addEventListener('pointerdown',function(e){ var v=d.querySelector('.vptt'); if(v)v.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:e.pointerId})); });
  mic.addEventListener('pointerup',function(e){ d.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:e.pointerId})); });
  mic.addEventListener('pointercancel',function(e){ d.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:e.pointerId})); });
}
/* show/hide chrome + timer with vmode */
function watchVoice(){
  var was=false;
  setInterval(function(){
    var on=d.body.classList.contains('vmode');
    if(on&&!was){ buildVoiceChrome(); setVTimer(true); }
    if(!on&&was){ setVTimer(false); }
    was=on;
    if(on){ /* mirror the hidden talk button's state: Listening / Thinking */
      var src=d.querySelector('.vptt'), say=d.querySelector('.nb-vsay'), orb=d.querySelector('.nb-vorb');
      var tx=src?src.textContent.trim():'';
      if(say)say.textContent=/^hold/i.test(tx)||!tx?'Hold the mic to talk':tx;
      if(orb)orb.classList.toggle('on',/listening|thinking/i.test(tx));
    }
    /* hide bottom pill when not in voice */
    var bar=d.getElementById('nbVBar'); if(bar) bar.style.display = on?'flex':'none';
    var top=d.getElementById('nbVoiceTop'); if(top) top.style.display = on?'flex':'none';
  },200);
}
function boot(){

  watchReady();
  watchVoice();
  var iv=setInterval(function(){
    if(d.documentElement.classList.contains('xok')||d.getElementById('xl')){
      clearInterval(iv); watchChat(); setTimeout(maybeOnboard,400);
    }
  },180);
  setTimeout(function(){clearInterval(iv);watchChat();maybeOnboard();},5000);
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot); else boot();
})();
