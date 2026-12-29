(function(){var d=document,$=function(i){return d.getElementById(i)};
var fa=$('fa'),on=false;if(fa)fa.onclick=function(){on=!on;d.querySelectorAll('[data-fa]').forEach(function(e){if(!e.dataset.en)e.dataset.en=e.innerHTML;if(on)e.textContent=e.dataset.fa;else e.innerHTML=e.dataset.en;e.dir=on?'rtl':'ltr'});fa.setAttribute('aria-pressed',on)};
var c=$('copy');if(c)c.onclick=function(){navigator.clipboard.writeText($('cmd').textContent).then(function(){c.textContent='Copied';setTimeout(function(){c.textContent='Copy'},1200)})};
/* live account total (supabase/migrations/009_user_count.sql); stays hidden if unavailable */
var u=$('users'),K='sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo';
function load(){fetch('https://kapvamkfrpzxnchoecju.supabase.co/rest/v1/rpc/xmm_user_count',{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null}).then(function(n){if(typeof n==='number'&&n>0){u.querySelector('b').textContent=n.toLocaleString('en-US');u.hidden=false}}).catch(function(){})}
if(u){load();setInterval(function(){if(!d.hidden)load()},60000)}})();
