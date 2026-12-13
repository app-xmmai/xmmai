/* v907: math, tables, leaderboards and forms drawn right inside the reply. term.js md() calls these. */
(function(){"use strict";
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function math(tex,block){
 var h;try{h=window.katex.renderToString(tex.trim(),{displayMode:block,throwOnError:false,output:"htmlAndMathml",trust:false,maxExpand:200})}catch(e){h="<code>"+esc(tex)+"</code>"}
 return block?'<div class="mth">'+h+'</div>':h}
/* takes math out of the text before markdown runs; `inline code` is left alone */
function take(src,keep){
 return src.replace(/(`[^`\n]*`)|\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$|\\\(([\s\S]+?)\\\)|\$(?=[^\s$])((?:\\.|[^$\n])*?[^\s$\\])\$(?!\d)/g,function(m,code,a,b,c,e){
  if(code)return code;
  if(a!=null||b!=null)return"\n\u0001"+(keep.push(math(a!=null?a:b,true))-1)+"\u0001\n";
  if(c!=null)return"\u0001"+(keep.push(math(c,false))-1)+"\u0001";
  if(!/[\\^_={}]/.test(e)&&!/^[A-Za-z]$/.test(e))return m; /* prices like $5 stay text */
  return"\u0001"+(keep.push(math(e,false))-1)+"\u0001"})}
function cells(l){l=l.trim().replace(/^\|/,"").replace(/\|$/,"");return l.split(/(?<!\\)\|/).map(function(x){return x.trim().replace(/\\\|/g,"|")})}
function isSep(l){return l!=null&&l.indexOf("-")>=0&&l.indexOf("|")>=0&&/^\s*\|?\s*:?-+:?\s*(\|\s*:?-*:?\s*)*$/.test(l)}
/* lines[i] is a header row when lines[i+1] is the |---| row */
function table(lines,i,inl){
 if(lines[i].indexOf("|")<0||!isSep(lines[i+1]))return null;
 var head=cells(lines[i]),al=cells(lines[i+1]).map(function(c){return/^:.*:$/.test(c)?"center":/:$/.test(c)?"right":""}),rows=[],j=i+2;
 while(j<lines.length&&lines[j].trim()&&lines[j].indexOf("|")>=0){rows.push(cells(lines[j]));j++}
 var rank=/^(\*\*)?(#|rank|place|pos(ition)?\.?|رتبه)(\*\*)?$/i.test(head[0]||"");
 var td=function(tag,c,k){return"<"+tag+(al[k]?' style="text-align:'+al[k]+'"':"")+' dir="auto">'+inl(c||"")+"</"+tag+">"};
 return{end:j-1,html:'<div class="tbw'+(rank?" lb":"")+'"><table><thead><tr>'+head.map(function(c,k){return td("th",c,k)}).join("")+"</tr></thead><tbody>"+
  rows.map(function(r){return"<tr>"+head.map(function(_,k){return td("td",r[k],k)}).join("")+"</tr>"}).join("")+"</tbody></table></div>"}}
/* ```form Title  /  Label: type  /  Label: choice A | B  /  submit: Send */
function form(title,body){
 var f="",send="Send",n=0;
 body.split("\n").forEach(function(l){
  l=l.trim().replace(/^[-*]\s+/,"");if(!l)return;
  var m=l.match(/^([^:]+):\s*(.*)$/),label=m?m[1].trim():l,rest=m?m[2].trim():"text";
  if(/^title$/i.test(label)){title=rest;return}
  if(/^submit$/i.test(label)){send=rest||send;return}
  var p=rest.match(/^(\S*)\s*(.*)$/),type=p[1].toLowerCase(),opts=p[2].split("|").map(function(x){return x.trim()}).filter(Boolean),a=' data-l="'+esc(label)+'"',c;
  if(type==="choice"||type==="select")c="<select"+a+'><option value="">Choose…</option>'+opts.map(function(o){return"<option>"+esc(o)+"</option>"}).join("")+"</select>";
  else if(type==="long"||type==="textarea")c="<textarea"+a+' rows="3" dir="auto"></textarea>';
  else if(type==="check"||type==="checkbox"){f+='<label class="ck"><input type="checkbox"'+a+"><span>"+esc(label)+"</span></label>";n++;return}
  else c="<input"+a+' type="'+(/^(email|number|date|tel|time|url)$/.test(type)?type:"text")+'" dir="auto" autocomplete="off">';
  f+="<label><span>"+esc(label)+"</span>"+c+"</label>";n++});
 if(!n)return"";
 return'<form class="xfm" novalidate data-t="'+esc(title||"Form")+'">'+(title?'<b class="h">'+esc(title)+"</b>":"")+f+'<button type="submit">'+esc(send)+"</button></form>"}
document.addEventListener("submit",function(e){
 var f=e.target;if(!f.classList||!f.classList.contains("xfm"))return;e.preventDefault();
 var T=window.XMM_T;if(!T||!T.send)return;
 if(T.busy)return T.say("Wait until the answer is finished, then send the form.","dim");
 var out=[].map.call(f.querySelectorAll("[data-l]"),function(i){return i.getAttribute("data-l")+": "+(i.type==="checkbox"?(i.checked?"yes":"no"):(i.value.trim()||"(empty)"))});
 T.send("My answers ("+f.getAttribute("data-t")+"):\n"+out.join("\n"));
 [].forEach.call(f.elements,function(x){x.disabled=true})},true);
window.XMM_RICH={take:take,table:table,form:form};
})();
