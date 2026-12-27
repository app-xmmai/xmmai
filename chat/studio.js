/* Grouped sidebar + home chips; keeps the status bar the same colour as the app */
(function(){
"use strict";
var d=document,q=function(s){return d.querySelector(s)};
var I={chat:'M4 5h16v11H9l-5 4z',img:'M4 5h16v14H4zM4 16l5-5 5 5 3-3 3 3',vid:'M8 5l11 7-11 7z',aud:'M5 10v4M9 6v12M13 9v6M17 4v16M21 10v4',his:'M12 7v5l4 2M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4',code:'M8 7l-5 5 5 5M16 7l5 5-5 5',exp:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15 9l-2 4-4 2 2-4z',doc:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',news:'M6 9a6 6 0 0 1 12 0v5l2 3H4l2-3zM10 20h4'};
function b(k,l){return '<button type="button" class="st-i" data-st="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+I[k]+'"/></svg><span>'+l+'</span></button>'}
var NAV='<nav class="st-nav"><h4>Explore</h4>'+b('chat','Chat')+b('img','Images')+b('vid','Video')+b('aud','Audio')+b('exp','Explore')+b('his','History')+'<h4>Build</h4>'+b('code','Code')+'</nav>';
function type(t){var a=q('#ta');if(!a)return;a.value=t;a.dispatchEvent(new Event('input',{bubbles:true}));a.focus()}
function hit(s){var e=q(s);if(e)e.click();return !!e}
var GO={chat:function(){hit('#side [data-a="new"]')},
 img:function(){if(!hit('#side [data-a="images"]'))type('Create an image of ')},
 vid:function(){hit('#side [data-a="new"]');setTimeout(function(){type('Create a video of ')},80)},
 aud:function(){hit('[data-a="voice"]')},
 exp:function(){hit('#side [data-a="explore"]')},
 his:function(){hit('#side [data-a="xsearch"]')},
 code:function(){if(window.XMM_CODE)window.XMM_CODE.open()}};
d.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-st]');
 if(window.XMM_CODE&&e.target.closest&&e.target.closest('#side button')&&!(x&&x.dataset.st==='code'))window.XMM_CODE.close();
 if(!x)return;GO[x.dataset.st]();if(x.dataset.st==='code'){var o=q('#codetab'),n=q('#side');if(o&&innerWidth>760)o.style.left=n.offsetWidth+'px'}
 if(matchMedia('(max-width:760px)').matches&&x.dataset.st!=='chat')d.body.classList.remove('open')});
var S=['Review my code before I ship it','Explain this error to me','Plan my week','Draft an email for me'],S2=['Review this code before I ship it:\n','Explain this error:\n','Help me plan my week','Draft an email about '];
function hero(){var h=d.createElement('div');h.className='st-hero';
 h.innerHTML='<div><h2>Chat with XMM AI</h2><p>Quick answers, careful reasoning and help with everyday coding.</p>'+S.map(function(t,i){return '<button type="button" data-p="'+i+'">'+t+'</button>'}).join('')+'</div><div class="st-cards"><button type="button" data-st="img">Make images</button><button type="button" data-st="code">Code workspace</button><button type="button" data-st="aud">Talk by voice</button></div>';
 h.addEventListener('click',function(e){var p=e.target.closest('[data-p]');if(p)type(S2[p.dataset.p])});return h}
function run(){
 var s=q('#side'),n=q('#side .ds-new');
 if(s&&n&&!s.querySelector('.st-nav'))n.insertAdjacentHTML('afterend',NAV);
 var h=q('#view .col.home');if(h&&!h.querySelector('.st-hero'))h.insertBefore(hero(),h.firstChild);
 var t=q('#top .dsb-ttl');if(t&&!t.textContent)t.textContent='Untitled chat';
 var m=q('meta[name="theme-color"]');if(m&&m.content!=='#181818')m.content='#181818';
}
new MutationObserver(run).observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['content']});
run();
})();
