/* v874 XMM Files: voice engine (text -> MP3/WAV), PNG maker, and every-format export (docx, pptx, xlsx, csv, pdf, txt, md, html, json, svg).
   The AI answers with ```xmm-file2 {json} ```; this turns it into a card with Download / View / Play buttons. Files are built in the browser. */
(function(){
"use strict";
var B=window.XMM_B;if(!B)return;
var E=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var X=function(s){return String(s==null?"":s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})};
function base(){return String((window.XMM_CONFIG||{}).GROQ_PROXY||"").replace(/\/+$/,"")}
function toast(t){try{XMM_API.toast(t)}catch(_){}}
function lib(src,ok){if(ok())return Promise.resolve();return new Promise(function(res,rej){var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=function(){rej(new Error("Could not load a library (check internet)"))};document.head.appendChild(s)})}
function clean(n,ext){return String(n||"xmm-file").replace(/[\\\/:*?"<>|]+/g,"-").replace(/\.[a-z0-9]{2,4}$/i,"").slice(0,60)+"."+ext}
function dl(blob,name){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}

var T={ /* type -> [label, ext, mime, kind] */
 mp3:["MP3","mp3","audio/mpeg","audio"],voice:["MP3","mp3","audio/mpeg","audio"],audio:["MP3","mp3","audio/mpeg","audio"],
 wav:["WAV","wav","audio/wav","audio"],
 png:["PNG","png","image/png","image"],image:["PNG","png","image/png","image"],
 pdf:["PDF","pdf","application/pdf","doc"],
 docx:["DOCX","docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document","doc"],doc:["DOCX","docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document","doc"],word:["DOCX","docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document","doc"],
 pptx:["PPTX","pptx","application/vnd.openxmlformats-officedocument.presentationml.presentation","doc"],ppt:["PPTX","pptx","application/vnd.openxmlformats-officedocument.presentationml.presentation","doc"],powerpoint:["PPTX","pptx","application/vnd.openxmlformats-officedocument.presentationml.presentation","doc"],
 xlsx:["XLSX","xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","doc"],xls:["XLSX","xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","doc"],excel:["XLSX","xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","doc"],
 csv:["CSV","csv","text/csv","doc"],txt:["TXT","txt","text/plain","doc"],md:["MD","md","text/markdown","doc"],html:["HTML","html","text/html","doc"],json:["JSON","json","application/json","doc"],svg:["SVG","svg","image/svg+xml","image"],
 xml:["XML","xml","application/xml","doc"],css:["CSS","css","text/css","doc"],js:["JS","js","text/javascript","doc"],py:["PY","py","text/x-python","doc"]
};
function typeOf(c){var t=String(c.type||c.format||"").toLowerCase().replace(/^\./,"");if(!T[t]){var m=String(c.name||"").match(/\.([a-z0-9]+)$/i);t=m?m[1].toLowerCase():"txt"}return T[t]?t:"txt"}
function plain(c){if(c.text!=null)return String(c.text);if(c.content!=null)return typeof c.content==="string"?c.content:JSON.stringify(c.content,null,2);
 var b=blocks(c);return b.map(function(k){return k.h?"# "+k.h:k.ul?k.ul.map(function(i){return"- "+i}).join("\n"):k.table?(k.table.headers||[]).join(" | ")+"\n"+(k.table.rows||[]).map(function(r){return r.join(" | ")}).join("\n"):k.p||""}).join("\n\n")}
function blocks(c){var b=c.blocks||[];if(!b.length&&c.paragraphs)b=c.paragraphs.map(function(p){return{p:p}});
 if(!b.length&&c.slides)b=[].concat.apply([],c.slides.map(function(s){return[{h:s.title}].concat(s.bullets&&s.bullets.length?[{ul:s.bullets}]:s.text?[{p:s.text}]:[])}));
 if(!b.length&&c.sheets)b=[].concat.apply([],c.sheets.map(function(s){return[{h:s.name},{table:s}]}));
 if(!b.length&&c.headers)b=[{table:c}];
 if(!b.length&&c.text!=null){b=String(c.text).split(/\n{2,}/).map(function(p){var m=p.match(/^#{1,3}\s+(.*)/);return m?{h:m[1]}:{p:p}})}
 return b}

/* ---------- VOICE ENGINE: text -> real MP3 ---------- */
function langOf(t){if(/[؀-ۿ]/.test(t))return/[پچژگ]/.test(t)?"fa":"ar";if(/[Ѐ-ӿ]/.test(t))return"ru";if(/[぀-ヿ]/.test(t))return"ja";if(/[一-鿿]/.test(t))return"zh-CN";if(/[가-힣]/.test(t))return"ko";if(/[\u0900-\u097F]/.test(t))return"hi";return"en"}
function chunks(t,max){var out=[],cur="";(t.match(/[^.!?؟。\n]+[.!?؟。]*\s*/g)||[t]).forEach(function(s){while(s.length>max){var k=s.lastIndexOf(" ",max);if(k<40)k=max;if(cur){out.push(cur);cur=""}out.push(s.slice(0,k));s=s.slice(k)}if((cur+s).length>max){out.push(cur);cur=s}else cur+=s});if(cur.trim())out.push(cur);return out.map(function(s){return s.trim()}).filter(Boolean)}
async function getMp3(c,prog){
 var text=String(c.text||c.content||plain(c)).replace(/```[\s\S]*?```/g," ").replace(/[*_#>`|~]/g," ").replace(/\s+/g," ").trim();
 if(!text)throw new Error("No text to speak");
 var l=c.lang||langOf(text),parts=chunks(text.slice(0,4000),180),bufs=[];
 for(var i=0;i<parts.length;i++){
  var q="tl="+encodeURIComponent(l)+"&q="+encodeURIComponent(parts[i]),urls=[base()+"/tts?"+q,"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&"+q],ok=null;
  for(var k=0;k<urls.length&&!ok;k++){try{var r=await fetch(urls[k]);if(r.ok){var ab=await r.arrayBuffer();if(ab.byteLength>200)ok=ab}}catch(_){}}
  if(!ok)throw new Error("Voice server unreachable, try again");
  bufs.push(ok);if(prog)prog(Math.round((i+1)/parts.length*100))}
 return new Blob(bufs,{type:"audio/mpeg"})}
async function mp3ToWav(mp3){var AC=window.AudioContext||window.webkitAudioContext,ctx=new AC(),buf=await ctx.decodeAudioData(await mp3.arrayBuffer());ctx.close&&ctx.close();
 var ch=buf.getChannelData(0),n=ch.length,v=new DataView(new ArrayBuffer(44+n*2)),w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,buf.sampleRate,true);v.setUint32(28,buf.sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var s=Math.max(-1,Math.min(1,ch[i]));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}return new Blob([v.buffer],{type:"audio/wav"})}

/* ---------- PNG maker (text card, or an SVG turned into PNG) ---------- */
function wrapText(x,t,maxW){var words=String(t).split(/\s+/),lines=[],cur="";words.forEach(function(w){var tt=cur?cur+" "+w:w;if(x.measureText(tt).width>maxW&&cur){lines.push(cur);cur=w}else cur=tt});if(cur)lines.push(cur);return lines}
async function getPng(c){
 if(c.svg||/^\s*<svg/i.test(c.text||"")){var svg=c.svg||c.text,img=new Image(),u=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  await new Promise(function(r,j){img.onload=r;img.onerror=function(){j(new Error("Bad SVG"))};img.src=u});
  var cv=document.createElement("canvas");cv.width=Math.min(2400,img.naturalWidth||1200);cv.height=Math.round(cv.width*(img.naturalHeight||800)/(img.naturalWidth||1200));var x=cv.getContext("2d");x.fillStyle=c.bg||"#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
  return new Promise(function(r){cv.toBlob(r,"image/png")})}
 var W=1280,P=80,cv2=document.createElement("canvas"),x2=cv2.getContext("2d"),title=c.title||"",body=[];
 var bl=blocks(c);bl.forEach(function(k){if(k.h)body.push({t:k.h,s:44,b:1});else if(k.ul)k.ul.forEach(function(i){body.push({t:"•  "+i,s:32})});else if(k.p)body.push({t:k.p,s:32});else if(k.table){body.push({t:(k.table.headers||[]).join("   |   "),s:28,b:1});(k.table.rows||[]).forEach(function(r){body.push({t:r.join("   |   "),s:28})})}});
 var fs=function(s,b){return(b?"bold ":"")+s+"px -apple-system,Segoe UI,Roboto,Arial,sans-serif"};
 var lines=[];cv2.width=W;if(title)x2.font=fs(60,1),wrapText(x2,title,W-2*P).forEach(function(t){lines.push({t:t,s:60,b:1})});
 body.forEach(function(o){x2.font=fs(o.s,o.b);wrapText(x2,o.t,W-2*P).forEach(function(t){lines.push({t:t,s:o.s,b:o.b})})});
 var H=P*2,y0=P;lines.forEach(function(l){H+=l.s*1.45});H=Math.max(H,420);cv2.height=Math.min(H,6000);
 var g=x2.createLinearGradient(0,0,W,cv2.height);g.addColorStop(0,c.c1||"#14141a");g.addColorStop(1,c.c2||"#1f2a44");x2.fillStyle=g;x2.fillRect(0,0,W,cv2.height);
 x2.fillStyle=c.accent||"#ff9f5a";x2.fillRect(P,P-30,120,8);
 var y=P+30;lines.forEach(function(l){x2.font=fs(l.s,l.b);x2.fillStyle=l.b?"#ffffff":"#d6dae6";x2.textBaseline="top";x2.fillText(l.t,P,y);y+=l.s*1.45});
 x2.font=fs(22);x2.fillStyle="rgba(255,255,255,.45)";x2.fillText("Made with XMM AI",P,cv2.height-48);
 return new Promise(function(r){cv2.toBlob(r,"image/png")})}

/* ---------- Office / PDF / text ---------- */
async function getDocx(c){
 await lib("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",function(){return window.JSZip});
 var z=new JSZip(),run=function(t,o){o=o||{};return"<w:r><w:rPr>"+(o.b?"<w:b/>":"")+(o.sz?'<w:sz w:val="'+o.sz+'"/>':"")+"</w:rPr><w:t xml:space=\"preserve\">"+X(t)+"</w:t></w:r>"};
 var par=function(t,o){o=o||{};return"<w:p><w:pPr>"+(o.style?'<w:pStyle w:val="'+o.style+'"/>':"")+(o.bullet?'<w:ind w:left="500" w:hanging="250"/>':"")+"</w:pPr>"+run((o.bullet?"• ":"")+t,o)+"</w:p>"};
 var cell=function(t,b){return"<w:tc><w:tcPr><w:tcW w:w=\"2400\" w:type=\"dxa\"/>"+(b?'<w:shd w:val="clear" w:color="auto" w:fill="E5E7EB"/>':"")+"</w:tcPr>"+par(String(t==null?"":t),{b:b})+"</w:tc>"};
 var tbl=function(t){var bd='<w:tblBorders>'+["top","left","bottom","right","insideH","insideV"].map(function(s){return'<w:'+s+' w:val="single" w:sz="4" w:color="999999"/>'}).join("")+'</w:tblBorders>';
  return"<w:tbl><w:tblPr>"+bd+"</w:tblPr>"+((t.headers||[]).length?"<w:tr>"+t.headers.map(function(h){return cell(h,1)}).join("")+"</w:tr>":"")+(t.rows||[]).map(function(r){return"<w:tr>"+r.map(function(v){return cell(v)}).join("")+"</w:tr>"}).join("")+"</w:tbl>"+par("")};
 var body=(c.title?par(c.title,{b:1,sz:48}):"")+blocks(c).map(function(k){return k.h?par(k.h,{b:1,sz:32}):k.ul?k.ul.map(function(i){return par(i,{bullet:1})}).join(""):k.table?tbl(k.table):par(k.p||k.text||"")}).join("");
 z.file("[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 z.file("_rels/.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 z.file("word/document.xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>');
 return z.generateAsync({type:"blob",mimeType:T.docx[2]})}
async function getPdf(c){
 await lib("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",function(){return window.jspdf});
 var d=new jspdf.jsPDF({unit:"pt",format:"a4"}),W=d.internal.pageSize.getWidth()-100,H=d.internal.pageSize.getHeight()-60,y=60,add=function(t,sz,b){d.setFont("helvetica",b?"bold":"normal");d.setFontSize(sz);d.splitTextToSize(String(t),W).forEach(function(l){if(y>H){d.addPage();y=60}d.text(l,50,y);y+=sz*1.4});y+=sz*.3};
 if(c.title)add(c.title,22,1);
 blocks(c).forEach(function(k){if(k.h)add(k.h,16,1);else if(k.ul)k.ul.forEach(function(i){add("- "+i,11)});else if(k.table){add((k.table.headers||[]).join("  |  "),11,1);(k.table.rows||[]).forEach(function(r){add(r.join("  |  "),11)})}else add(k.p||k.text||"",11)});
 return d.output("blob")}
async function build(c,prog){
 var t=typeOf(c),m=T[t],name=clean(c.name||c.title,m[1]),b;
 if(t==="mp3"||t==="voice"||t==="audio")b=await getMp3(c,prog);
 else if(t==="wav")b=await mp3ToWav(await getMp3(c,prog));
 else if(t==="png"||t==="image")b=await getPng(c);
 else if(t==="docx"||t==="doc"||t==="word")b=await getDocx(c);
 else if(t==="pdf")b=await getPdf(c);
 else if(/^(pptx|ppt|powerpoint|xlsx|xls|excel|csv)$/.test(t)){
  await lib("/chat/media.js?v=874",function(){return window.XMM_MEDIA});
  var cc=Object.assign({},c,{type:m[1].toLowerCase(),name:name});if(m[1]==="PPTX"&&!cc.slides)cc.slides=blocks(c).reduce(function(a,k){if(k.h)a.push({title:k.h,bullets:[]});else{if(!a.length)a.push({title:c.title||"",bullets:[]});var s=a[a.length-1];if(k.ul)s.bullets=s.bullets.concat(k.ul);else if(k.p)s.bullets.push(k.p);else if(k.table)s.table=k.table}return a},[]);
  var r=await XMM_MEDIA.build(cc);b=r.blob}
 else if(t==="svg")b=new Blob([c.svg||plain(c)],{type:m[2]});
 else if(t==="html")b=new Blob([/<html|<!doctype/i.test(plain(c))?plain(c):"<!doctype html><meta charset=utf-8><title>"+E(c.title||"XMM")+"</title><body style='font-family:sans-serif;max-width:760px;margin:40px auto;padding:0 16px'>"+(c.title?"<h1>"+E(c.title)+"</h1>":"")+blocks(c).map(function(k){return k.h?"<h2>"+E(k.h)+"</h2>":k.ul?"<ul>"+k.ul.map(function(i){return"<li>"+E(i)+"</li>"}).join("")+"</ul>":"<p>"+E(k.p||"")+"</p>"}).join("")],{type:"text/html"});
 else b=new Blob(["\ufeff"+plain(c)],{type:m[2]+";charset=utf-8"});
 return{blob:b,name:name,t:t}}

/* ---------- cards ---------- */
var IC={download:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>',view:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',play:'<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>'};
function one(c){
 if(!c.type&&!c.format){}var t=typeOf(c),m=T[t],name=clean(c.name||c.title,m[1]),kind=m[3];
 var btn=function(a,l){return'<button class="xw-btn xf-b" data-xf="'+a+'">'+IC[a]+'<span>'+l+'</span></button>'};
 return'<div class="xw xw-files xf-card" data-xw-t="file2" data-cfg="'+E(JSON.stringify(c))+'"><div class="xw-file xf-row"><div class="xw-fi">'+E(m[0])+'</div><div class="xw-fm"><b>'+E(name)+'</b><small class="xf-st">'+(kind==="audio"?"Voice file · tap Play to listen":kind==="image"?"Image · tap View to preview":"Ready")+'</small></div></div><div class="xf-bar">'+(kind==="audio"?btn("play","Play"):"")+btn("view","View")+btn("download","Download")+'</div></div>'};

B.file2=B.export=B.mp3=B.wav=B.voice=B.png=B.pdf=B.docx=B.pptx=B.xlsx=B.csv=B.word=B.powerpoint=B.excel=B.txt=B.md=B.html=B.json=B.svg=function(c){if(c&&Array.isArray(c.files))return c.files.map(function(f){return one(f||{})}).join("");return one(c||{})};
var CACHE=new WeakMap(),ACT=null;
function getBuilt(card,c,st){var p=CACHE.get(card);if(p)return p;st.textContent="Building…";p=build(c,function(n){st.textContent="Making voice "+n+"%"}).then(function(r){st.textContent=r.name;return r}).catch(function(e){CACHE.delete(card);st.textContent="Failed: "+(e.message||"error");throw e});CACHE.set(card,p);return p}
function modal(r,c){
 var o=document.createElement("div");o.className="xf-modal";var url=URL.createObjectURL(r.blob),t=r.t,inner;
 if(T[t][3]==="image"&&t!=="svg"||t==="svg")inner='<img src="'+url+'" alt="">';
 else if(T[t][3]==="audio")inner='<audio controls autoplay src="'+url+'"></audio>';
 else if(t==="pdf")inner='<iframe src="'+url+'"></iframe>';
 else if(t==="html")inner='<iframe sandbox="" src="'+url+'"></iframe>';
 else inner='<pre>'+E(plain(c).slice(0,12000))+'</pre>';
 o.innerHTML='<div class="xf-box"><div class="xf-top"><b>'+E(r.name)+'</b><span><button class="xw-btn xf-b" data-m="dl">Download</button><button class="xw-btn xf-b" data-m="x">Close</button></span></div><div class="xf-body">'+inner+'</div></div>';
 o.addEventListener("click",function(e){var a=e.target.getAttribute&&e.target.getAttribute("data-m");if(a==="dl")dl(r.blob,r.name);if(a==="x"||e.target===o){o.remove();URL.revokeObjectURL(url)}});document.body.appendChild(o)}
document.addEventListener("click",function(e){
 var b=e.target.closest&&e.target.closest("[data-xf]");if(!b)return;e.preventDefault();e.stopPropagation();
 var card=b.closest(".xf-card"),c={};try{c=JSON.parse(card.dataset.cfg||"{}")}catch(_){}
 var st=card.querySelector(".xf-st"),a=b.dataset.xf;b.disabled=true;
 getBuilt(card,c,st).then(function(r){
  if(a==="download"){dl(r.blob,r.name);st.textContent="Downloaded ✓"}
  else if(a==="view")modal(r,c);
  else if(a==="play"){if(ACT){ACT.pause();ACT=null;b.querySelector("span").textContent="Play";return}
   var au=new Audio(URL.createObjectURL(r.blob));ACT=au;b.querySelector("span").textContent="Stop";au.onended=function(){ACT=null;b.querySelector("span").textContent="Play"};au.play().catch(function(){toast("Tap Play again to allow sound")})}
 }).catch(function(err){toast(err.message||"Could not build file")}).then(function(){b.disabled=false})
},true);

/* tell the AI about the new formats */
var oh=window.XMM_WIDGET_HINT;
window.XMM_WIDGET_HINT=function(){var h=typeof oh==="function"?oh.apply(this,arguments):"";
 return h+" FILE CARDS (any format): when the user asks for a file, voice, audio, MP3, PNG, image file, PDF, Word, PowerPoint, Excel, CSV, TXT, HTML, JSON etc., reply with one short line then ```xmm-file2 {\"type\":\"mp3|wav|png|pdf|docx|pptx|xlsx|csv|txt|md|html|json|svg\",\"name\":\"file-name\",\"title\":\"...\",\"text\":\"full text for mp3/wav/txt/md/html/json\",\"blocks\":[{\"h\":\"heading\"},{\"p\":\"paragraph\"},{\"ul\":[\"item\"]},{\"table\":{\"headers\":[],\"rows\":[[]]}}],\"slides\":[{\"title\":\"\",\"bullets\":[]}],\"sheets\":[{\"name\":\"\",\"headers\":[],\"rows\":[[]]}],\"lang\":\"en\"} ``` . Use blocks for docx/pdf/png, slides for pptx, sheets for xlsx/csv, text for mp3/wav (the voice reads it). For several things at once (for example a Word file, a PowerPoint and an MP3 together) either write several xmm-file2 blocks or one block shaped {\"files\":[{...},{...}]}; each gets its own card. The card gets Download, View and Play buttons by itself; never say you cannot make files."};
})();
