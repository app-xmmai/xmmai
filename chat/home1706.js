(function(){
var S=['Analyze my app codebase','Design a poster based on my taste','Parts list for my Linux PC'];
function add(){
  document.querySelectorAll('textarea#ta').forEach(function(x){ if(x.placeholder!=='Ask XMM AI')x.placeholder='Ask XMM AI'; });
  var h=document.getElementById('homec'); if(!h)return;
  var think=h.querySelector('.ds-think'), box=h.parentNode.querySelector('.hx');
  if(!box){
    box=document.createElement('div'); box.className='hx';
    box.innerHTML='<div class="hx-seg"><button type="button" data-m="0">Chat</button><button type="button" data-m="1">Think</button></div><div class="hx-sug">'+S.map(function(t){return '<button type="button">'+t+'</button>'}).join('')+'</div>';
    h.parentNode.appendChild(box);
    box.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b)return;
      var t=h.querySelector('.ds-think'), ta=h.querySelector('#ta');
      if(b.dataset.m){ if(t&&t.classList.contains('on')!==(b.dataset.m==='1'))t.click(); setTimeout(add,50); }
      else if(ta){ ta.value=b.textContent; ta.dispatchEvent(new Event('input',{bubbles:true})); ta.focus(); }
    });
  }
  var on=!!(think&&think.classList.contains('on'));
  box.querySelectorAll('[data-m]').forEach(function(b){ b.classList.toggle('on',(b.dataset.m==='1')===on) });
  var ta=h.querySelector('#ta'); if(ta&&ta.placeholder!=='Ask XMM AI')ta.placeholder='Ask XMM AI';
}
new MutationObserver(add).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','placeholder']});
add();
})();
(function(){
var re=/^\s*Thinking\s*(…|\.\.\.)\s*$/;
function run(){
  var root=document.getElementById('msgs'); if(!root)return;
  root.querySelectorAll('.hx-hide').forEach(function(e){ if(!re.test(e.textContent))e.classList.remove('hx-hide') });
  root.querySelectorAll('.msg *').forEach(function(e){
    if(!re.test(e.textContent)||e.closest('.hx-hide,.xthk'))return;
    if(e.matches('.md'))return;
    e.classList.add('hx-hide');
  });
}
new MutationObserver(run).observe(document.body,{childList:true,subtree:true,characterData:true});
run();
.hx-seg button[data-m="1"] {
    display: none !important;
} 
