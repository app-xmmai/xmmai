(function(){
if(parent!==window)document.documentElement.classList.add('emb');
var $=function(s){return document.querySelector(s)},e=$('#empty'),st=$('#stage'),inp=$('#in');if(!e||!inp)return;
e.innerHTML='<img src="/code-app/icon-192.png" alt=""><h2>What should we build today?</h2>';
var x=document.createElement('div');x.id='stx';x.innerHTML='<div class="chips"><button type="button">Build a website</button><button type="button">Build a Roblox game</button><button type="button">Fix a bug</button><button type="button">Write a Python tool</button></div><div class="mine"><b>My projects</b><div></div></div>';
$('#comp').after(x);
x.querySelector('.chips').onclick=function(ev){var b=ev.target.closest('button');if(!b)return;inp.value=b.textContent+': ';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.focus()};
var g=x.querySelector('.mine div'),last;
g.onclick=function(ev){var b=ev.target.closest('button');if(b)b.src.click()};
function sync(){var home=!e.hidden;$('#main').classList.toggle('home',home);
 var r=[].slice.call(document.querySelectorAll('#list .row .o'),0,8),k=r.map(function(a){return a.textContent}).join('|');
 if(k===last)return;last=k;g.textContent=r.length?'':'Your projects show up here.';
 r.forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent=a.textContent;b.src=a;g.appendChild(b)})}
new MutationObserver(sync).observe($('#app'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});sync();
})();
