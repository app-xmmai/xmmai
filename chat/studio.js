/* Grouped sidebar + home chips; keeps the status bar the same colour as the app */
(function(){
"use strict";
var d=document,q=function(s){return d.querySelector(s)};
var I={chat:'M4 5h16v11H9l-5 4z',img:'M4 5h16v14H4zM4 16l5-5 5 5 3-3 3 3',vid:'M8 5l11 7-11 7z',aud:'M5 10v4M9 6v12M13 9v6M17 4v16M21 10v4',his:'M12 7v5l4 2M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4',code:'M8 7l-5 5 5 5M16 7l5 5-5 5',exp:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15 9l-2 4-4 2 2-4z',doc:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',news:'M6 9a6 6 0 0 1 12 0v5l2 3H4l2-3zM10 20h4'};
function b(k,l){return '<button type="button" class="st-i" data-st="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+I[k]+'"/></svg><span>'+l+'</span></button>'}
var more=false;
var NAV='<nav class="st-nav"><h4>Explore</h4>'+b('chat','Chat')+b('img','Images')+'<span class="st-build">'+b('code','Code')+'</span><button type="button" class="st-i st-more" data-st="more" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6"/></svg><span>More</span><svg class="st-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="st-extra" hidden>'+b('vid','Video')+b('aud','Audio')+b('exp','Explore')+b('his','History')+'</div></nav>';
var moreT;function showMore(){var x=q('#side .st-extra'),m=q('#side .st-more');if(x&&m){clearTimeout(moreT);m.setAttribute('aria-expanded',more);if(more){x.classList.remove('x-closing');x.hidden=false}else if(!x.hidden){x.classList.add('x-closing');moreT=setTimeout(function(){x.hidden=true;x.classList.remove('x-closing')},200)}}}
function type(t){var a=q('#ta');if(!a)return;a.value=t;a.dispatchEvent(new Event('input',{bubbles:true}));a.focus()}
function hit(s){var e=q(s);if(e)e.click();return !!e}
var GO={chat:function(){hit('#side [data-a="new"]')},
 img:function(){page('img')},
 vid:function(){page('vid')},
 aud:function(){page('aud')},
 exp:function(){hit('#side [data-a="explore"]')},
 his:function(){hit('#side [data-a="xsearch"]')},
 code:function(){if(window.XMM_CODE)window.XMM_CODE.open()}};
d.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-st]');
 if(x&&x.dataset.st==='more'){more=!more;showMore();return}
 if(e.target.closest&&e.target.closest('#side button,#top [data-a="new"]'))shut();
 if(window.XMM_CODE&&e.target.closest&&e.target.closest('#side button')&&!(x&&x.dataset.st==='code'))window.XMM_CODE.close();
 if(!x)return;GO[x.dataset.st](); if(matchMedia('(max-width:760px)').matches&&x.dataset.st!=='chat')d.body.classList.remove('open')});
function shut(){var p=q('#stp');if(p){p.remove()}}
var M={img:{t:'Images',p:'Describe it and XMM AI draws it in your chat.',pre:'Create an image of ',k:'img',now:'Make an image now!'},
 vid:{t:'Video',p:'Describe the scene and XMM AI creates it in your chat.',pre:'Create a video of ',k:'vid',now:'Make a video now!'},
 aud:{t:'Audio',p:'Type something, press Make MP3, then play it or download it.',now:'Make audio now!'}};
function adb(mode,fn){return new Promise(function(ok,no){var r=indexedDB.open('xmm-studio',1);r.onupgradeneeded=function(){r.result.createObjectStore('aud',{keyPath:'at'})};r.onerror=no;r.onsuccess=function(){var db=r.result,t=db.transaction('aud',mode),q=fn(t.objectStore('aud'));t.oncomplete=function(){db.close();ok(q&&q.result)};t.onerror=no}})}
var made_urls=[];
function made(box,k){var m=M[k];
 (k==='aud'?adb('readonly',function(o){return o.getAll()}).then(function(l){return (l||[]).reverse()},function(){return []}):Promise.resolve(window.XMM_MADE?window.XMM_MADE(m.k):[])).then(function(L){
  made_urls.forEach(URL.revokeObjectURL);made_urls=[];box.textContent='';box.className='st-list '+(!L.length?'st-empty':k==='aud'?'st-auds':'stc');
  if(!L.length){var n=d.createElement('div');n.className='st-now';n.textContent=m.now;box.appendChild(n);return}
  L.forEach(function(x){var b=d.createElement(k==='aud'?'div':'button'),t=d.createElement('span');t.textContent=x.text;b.title=x.text;
   if(k==='aud'){var au=d.createElement('audio');au.controls=true;var u=URL.createObjectURL(x.blob);made_urls.push(u);au.src=u;b.appendChild(t);b.appendChild(au)}
   else{b.type='button';b.className='st-made';b._x=x;var e=d.createElement(k==='img'?'img':'video');e.src=x.src;if(k==='vid'){e.muted=true;e.playsInline=true;e.preload='metadata'}else e.alt=x.text;b.appendChild(e);b.appendChild(t)}
   box.appendChild(b)})})}
var LG=[['','Auto'],['en','English'],['fa','Persian'],['ar','Arabic'],['de','German'],['fr','French'],['es','Spanish'],['tr','Turkish']];
function sel(id,l,o){return '<label>'+l+'<select id="'+id+'">'+o.map(function(v){return '<option>'+v+'</option>'}).join('')+'</select></label>'}
var url;
function page(k){shut();if(window.XMM_CODE)window.XMM_CODE.close();var m=M[k],a=k==='aud',p=d.createElement('section');p.id='stp';
 p.innerHTML='<div class="stm"><header>'+m.t+'<button type="button" class="stx" aria-label="Close">×</button></header><div class="stb"><p>'+m.p+'</p><div class="st-list"></div>'+(a?'<div class="st-out" hidden><audio controls></audio><a download="xmm-ai-voice.mp3">Download MP3</a></div>':'')+'</div><div class="stq"><textarea placeholder="'+(a?'Text to turn into speech':'Describe what you want')+'"'+(a?' maxlength="6000"':'')+'></textarea><div><span class="stn" role="status"></span>'+'<button type="button" class="run">'+(a?'Make MP3':'Create')+'</button></div></div></div><aside><b>Settings</b>'+(a?'<label>Language<select id="stl">'+LG.map(function(l){return '<option value="'+l[0]+'">'+l[1]+'</option>'}).join('')+'</select></label>':sel('sta','Aspect ratio',['Auto','Square 1:1','Wide 16:9','Tall 9:16'])+sel('sts','Style',['Auto','Photorealistic','Cinematic','Illustration']))+'</aside>';
 d.body.appendChild(p);var n=q('#side');made(p.querySelector('.st-list'),k);p.style.left=(innerWidth>760&&!d.body.classList.contains('sbc')?n.offsetWidth:0)+'px';
 var t=p.querySelector('textarea'),note=p.querySelector('.stn');
 p.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.className==='stx')return shut();
  if(b.classList.contains('st-made')){var c=b._x.chat;shut();hit('#side [data-a="open"][data-v="'+c+'"]');return}
  if(b.className!=='run')return;var x=t.value.trim();if(!x){t.focus();return}
  if(a){if(!window.XMM_VOICE){note.textContent='Audio is not available right now.';return}
   var out=p.querySelector('.st-out');b.disabled=true;out.hidden=true;note.textContent='Making your MP3…';
   window.XMM_VOICE.audio(x,p.querySelector('#stl').value).then(function(blob){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);out.querySelector('audio').src=url;out.querySelector('a').href=url;out.hidden=false;adb('readwrite',function(o){o.put({at:Date.now(),text:x,blob:blob})}).then(function(){made(p.querySelector('.st-list'),k)},function(){});note.textContent='Ready.'},
    function(){note.textContent='The voice server did not answer. Try again.'}).then(function(){b.disabled=false});return}
  var r=p.querySelector('#sta').value,s=p.querySelector('#sts').value,full=m.pre+x+(r!=='Auto'?', aspect ratio '+r:'')+(s!=='Auto'?', '+s.toLowerCase()+' style':'');
  hit('#side [data-a="new"]');shut();setTimeout(function(){type(full);setTimeout(function(){hit('#go button')},80)},120)})}
var S=['Review my code before I ship it','Explain this error to me','Plan my week','Draft an email for me'],S2=['Review this code before I ship it:\n','Explain this error:\n','Help me plan my week','Draft an email about '];
function hero(){var h=d.createElement('div');h.className='st-hero';
 h.innerHTML='<div><h2>Chat with XMM AI</h2><p>Quick answers, careful reasoning and help with everyday coding.</p>'+S.map(function(t,i){return '<button type="button" data-p="'+i+'">'+t+'</button>'}).join('')+'</div><div class="st-cards"><button type="button" data-st="img">Make images</button><button type="button" data-st="code">Code workspace</button><button type="button" data-st="aud">Talk by voice</button></div>';
 h.addEventListener('click',function(e){var p=e.target.closest('[data-p]');if(p)type(S2[p.dataset.p])});return h}
function run(){
 var s=q('#side'),n=q('#side .ds-new');
 if(s&&n&&!s.querySelector('.st-nav')){n.insertAdjacentHTML('afterend',NAV);showMore()}
 var h=q('#view .col.home');if(h&&!h.querySelector('.st-hero'))h.insertBefore(hero(),h.firstChild);
  var m=q('meta[name="theme-color"]');if(m&&m.content!=='#181818')m.content='#181818';
}
new MutationObserver(run).observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['content']});
run();
})();
