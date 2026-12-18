/* XMM AI rich features: charts, diagrams, quizzes, recipes, itineraries, weather, maps,
   downloadable Excel/PDF/Word/PowerPoint files, runnable Python/JavaScript, end-of-conversation.
   ui2.js turns fenced blocks into <div class="xf" data-t=TYPE data-i=INFO data-b=BODY>; this file fills them in. */
(function(){
var CDN={mermaid:"https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js",xlsx:"https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",jspdf:"https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",docx:"https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.js",pptx:"https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",pyodide:"https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js"};
var C=["#6c8cff","#ff8a5c","#4fd1a5","#f5c451","#c084fc","#f472b6","#60d0e0"],loaded={},cache={};
var st=document.createElement("style");
st.textContent=".xf{margin:12px 0;border:1px solid #3a3a3a;border-radius:14px;padding:14px;background:#262626;color:#ececec;font:14px/1.5 system-ui,sans-serif;text-align:left;max-width:100%;overflow:auto}.xf h4{margin:0 0 10px;font-size:15px}.xf button{font:inherit;cursor:pointer;border:1px solid #444;background:#333;color:#ececec;border-radius:10px;padding:6px 12px;margin:3px 4px 3px 0}.xf button:hover{background:#3d3d3d}.xf button.on{background:#ececec;color:#111}.xf .ok{border-color:#3d8f63;background:#1f3a2c}.xf .bad{border-color:#a24a4a;background:#3a2020}.xf pre{margin:8px 0 0;white-space:pre-wrap;background:#1a1a1a;border-radius:10px;padding:10px;font-size:13px}.xf .mut{opacity:.65;font-size:12.5px}.xf svg{max-width:100%;height:auto}.xf .q{margin:14px 0 6px;font-weight:600}.xf ul,.xf ol{margin:6px 0 6px 20px;padding:0}.xf iframe{width:100%;height:300px;border:0;border-radius:10px}.xf .row{display:flex;gap:12px;align-items:baseline;margin:4px 0}.xf .row b{min-width:64px}.xend{margin:12px 0;padding:12px 14px;border-radius:12px;background:#3a2020;color:#ffd9d9;font:14px system-ui,sans-serif;text-align:center}";
(document.head||document.documentElement).appendChild(st);
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function load(k){if(loaded[k])return loaded[k];return loaded[k]=new Promise(function(res,rej){var s=document.createElement("script");s.src=CDN[k];s.onload=res;s.onerror=function(){delete loaded[k];rej(new Error("Could not load "+k))};document.head.appendChild(s)})}
function json(b){try{return JSON.parse(b.replace(/^\s*```.*$/gm,"").trim())}catch(e){return null}}
function wait(el,t){el.innerHTML='<span class="mut">'+(t||"Building…")+"</span>"}
function dl(blob,name){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function fname(info,ext,def){var p=String(info||"").trim().split(/\s+/).slice(1).join(" ").replace(/[^\w .-]/g,"");if(!p)return def+"."+ext;return/\.\w{2,5}$/.test(p)?p:p+"."+ext}

/* ---------- chart (plain SVG, no library) ---------- */
function chart(el,j){
 var type=String(j.type||"bar").toLowerCase(),labels=j.labels||[],S=j.series||(j.data?[{name:j.title||"",data:j.data}]:[]);
 if(!S.length||!S[0].data)return wait(el);
 var W=600,H=320,L=48,R=16,T=34,B=52,svg="";
 if(type==="pie"){var d=S[0].data,tot=d.reduce(function(a,b){return a+Math.max(0,+b||0)},0)||1,a0=-Math.PI/2,cx=170,cy=175,r=110;
  d.forEach(function(v,i){v=Math.max(0,+v||0);var a1=a0+Math.min(v/tot,.9999)*2*Math.PI,x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
   svg+='<path d="M'+cx+","+cy+" L"+x0+","+y0+" A"+r+","+r+" 0 "+(a1-a0>Math.PI?1:0)+" 1 "+x1+","+y1+' Z" fill="'+C[i%C.length]+'"/>';a0=a1;
   svg+='<rect x="320" y="'+(50+i*22)+'" width="12" height="12" rx="3" fill="'+C[i%C.length]+'"/><text x="340" y="'+(61+i*22)+'" fill="currentColor" font-size="13">'+esc(labels[i]||"")+" ("+Math.round(v/tot*100)+"%)</text>"});
 }else{
  var max=0;S.forEach(function(s){(s.data||[]).forEach(function(v){max=Math.max(max,+v||0)})});max=max||1;
  var step=Math.pow(10,Math.floor(Math.log10(max))),top=Math.ceil(max/step)*step;if(top/step<3)top=Math.ceil(max/(step/2))*(step/2);
  var n=Math.max(labels.length,S[0].data.length),pw=W-L-R,ph=H-T-B,gw=pw/n;
  for(var i=0;i<=4;i++){var y=T+ph-ph*i/4;svg+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="#444"/><text x="'+(L-6)+'" y="'+(y+4)+'" text-anchor="end" fill="currentColor" font-size="11">'+Math.round(top*i/4*100)/100+"</text>"}
  for(var k=0;k<n;k++)svg+='<text x="'+(L+gw*k+gw/2)+'" y="'+(H-B+16)+'" text-anchor="middle" fill="currentColor" font-size="11">'+esc(String(labels[k]==null?k+1:labels[k]).slice(0,12))+"</text>";
  S.forEach(function(s,si){var col=C[si%C.length],dd=s.data||[];
   if(type==="line"){var pts=dd.map(function(v,i){return(L+gw*i+gw/2)+","+(T+ph-ph*(+v||0)/top)}).join(" ");svg+='<polyline fill="none" stroke="'+col+'" stroke-width="2.5" points="'+pts+'"/>';dd.forEach(function(v,i){svg+='<circle cx="'+(L+gw*i+gw/2)+'" cy="'+(T+ph-ph*(+v||0)/top)+'" r="3.5" fill="'+col+'"/>'})}
   else{var bw=gw*.7/S.length;dd.forEach(function(v,i){var h=ph*(+v||0)/top;svg+='<rect x="'+(L+gw*i+gw*.15+bw*si)+'" y="'+(T+ph-h)+'" width="'+bw+'" height="'+h+'" rx="3" fill="'+col+'"/>'})}});
  if(S.length>1)S.forEach(function(s,si){svg+='<rect x="'+(L+si*110)+'" y="8" width="10" height="10" rx="2" fill="'+C[si%C.length]+'"/><text x="'+(L+si*110+15)+'" y="17" fill="currentColor" font-size="12">'+esc(s.name||"")+"</text>"});
 }
 el.innerHTML=(j.title?"<h4>"+esc(j.title)+"</h4>":"")+'<svg viewBox="0 0 '+W+" "+H+'" role="img" aria-label="'+esc(j.title||"chart")+'">'+svg+"</svg>";
}
/* ---------- mermaid ---------- */
function mermaid(el,body){wait(el,"Drawing diagram…");var key="m"+body;
 var p=cache[key]||(cache[key]=load("mermaid").then(function(){window.mermaid.initialize({startOnLoad:false,theme:"dark",securityLevel:"strict"});return window.mermaid.render("mm"+Math.random().toString(36).slice(2),body)}).then(function(r){return r.svg}));
 p.then(function(svg){el.innerHTML=svg},function(){delete cache[key];el.innerHTML='<span class="mut">Diagram could not be drawn.</span><pre>'+esc(body)+"</pre>"})}
/* ---------- quiz ---------- */
function quiz(el,j){if(!j||!j.questions)return wait(el);var score=0,done=0,Q=j.questions;
 el.innerHTML=(j.title?"<h4>"+esc(j.title)+"</h4>":"")+Q.map(function(q,qi){return'<div data-q="'+qi+'"><div class="q">'+(qi+1)+". "+esc(q.q)+"</div>"+(q.options||[]).map(function(o,oi){return'<button data-o="'+oi+'">'+esc(o)+"</button>"}).join("")+'<div class="mut ex"></div></div>'}).join("")+'<div class="q sc"></div>';
 el.onclick=function(e){var b=e.target.closest("button[data-o]");if(!b)return;var box=b.parentNode;if(box.dataset.d)return;box.dataset.d=1;var q=Q[+box.dataset.q],o=+b.dataset.o,ans=+q.answer;done++;
  if(o===ans){score++;b.classList.add("ok")}else{b.classList.add("bad");var c=box.querySelector('[data-o="'+ans+'"]');if(c)c.classList.add("ok")}
  box.querySelector(".ex").textContent=q.explanation||"";if(done===Q.length)el.querySelector(".sc").textContent="Score: "+score+" / "+Q.length}}
/* ---------- recipe ---------- */
function recipe(el,j){if(!j||!j.ingredients||!j.steps)return wait(el);var base=+j.servings||4,cur=base;
 function fmt(n){n=Math.round(n*100)/100;return String(n)}
 function draw(){el.innerHTML="<h4>"+esc(j.title||"Recipe")+'</h4><div class="mut">Servings: <button data-s="-1">-</button> <b>'+cur+'</b> <button data-s="1">+</button></div><b>Ingredients</b><ul>'+j.ingredients.map(function(i){return"<li>"+(i.amount!=null?fmt(i.amount*cur/base)+" ":"")+esc(i.unit||"")+" "+esc(i.name)+"</li>"}).join("")+"</ul><b>Steps</b><ol>"+j.steps.map(function(s){return"<li>"+esc(typeof s==="string"?s:(s.text||s.title||""))+"</li>"}).join("")+"</ol>"}
 el.onclick=function(e){var b=e.target.closest("button[data-s]");if(!b)return;cur=Math.max(1,cur+ +b.dataset.s);draw()};draw()}
/* ---------- itinerary ---------- */
function itin(el,j){if(!j||!j.days)return wait(el);var cur=0;
 function draw(){var d=j.days[cur];el.innerHTML=(j.title?"<h4>"+esc(j.title)+"</h4>":"")+j.days.map(function(x,i){return'<button data-d="'+i+'" class="'+(i===cur?"on":"")+'">'+esc(x.label||"Day "+(i+1))+"</button>"}).join("")+(d.stops||[]).map(function(s){return'<div class="row"><b>'+esc(s.time||"")+"</b><span>"+esc(s.name||"")+(s.note?' <span class="mut">'+esc(s.note)+"</span>":"")+"</span></div>"}).join("")}
 el.onclick=function(e){var b=e.target.closest("button[data-d]");if(!b)return;cur=+b.dataset.d;draw()};draw()}
/* ---------- weather (Open-Meteo, no key) and map (OpenStreetMap) ---------- */
var WC={0:"Clear",1:"Mostly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Fog",51:"Light drizzle",53:"Drizzle",55:"Heavy drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",71:"Light snow",73:"Snow",75:"Heavy snow",80:"Showers",81:"Showers",82:"Heavy showers",95:"Thunderstorm",96:"Thunderstorm",99:"Thunderstorm"};
function weather(el,place){place=place.trim().split("\n")[0];if(!place)return wait(el);wait(el,"Loading weather for "+esc(place)+"…");var us=/en-US/i.test(navigator.language||""),key="w"+place+us;
 var p=cache[key]||(cache[key]=fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&name="+encodeURIComponent(place)).then(function(r){return r.json()}).then(function(g){var c=g.results&&g.results[0];if(!c)throw 0;
  return fetch("https://api.open-meteo.com/v1/forecast?latitude="+c.latitude+"&longitude="+c.longitude+"&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto"+(us?"&temperature_unit=fahrenheit&wind_speed_unit=mph":"")).then(function(r){return r.json()}).then(function(w){return{c:c,w:w}})}));
 p.then(function(x){var w=x.w,u=us?"°F":"°C",d=w.daily;el.innerHTML="<h4>"+esc(x.c.name+(x.c.country?", "+x.c.country:""))+'</h4><div style="font-size:30px;font-weight:600">'+Math.round(w.current.temperature_2m)+u+' <span style="font-size:15px;font-weight:400">'+esc(WC[w.current.weather_code]||"")+'</span></div><div class="mut">Wind '+Math.round(w.current.wind_speed_10m)+(us?" mph":" km/h")+"</div>"+d.time.slice(0,5).map(function(t,i){return'<div class="row"><b>'+new Date(t+"T12:00").toLocaleDateString(undefined,{weekday:"short"})+"</b><span>"+Math.round(d.temperature_2m_max[i])+u+" / "+Math.round(d.temperature_2m_min[i])+u+' <span class="mut">'+esc(WC[d.weather_code[i]]||"")+"</span></span></div>"}).join("")},function(){delete cache[key];el.innerHTML='<span class="mut">Could not find weather for '+esc(place)+".</span>"})}
function map(el,place){place=place.trim().split("\n")[0];if(!place)return wait(el);wait(el,"Finding "+esc(place)+"…");var key="p"+place;
 var p=cache[key]||(cache[key]=fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q="+encodeURIComponent(place)).then(function(r){return r.json()}).then(function(a){if(!a[0])throw 0;return a[0]}));
 p.then(function(a){var lat=+a.lat,lon=+a.lon,d=.02;el.innerHTML="<h4>"+esc(a.display_name.split(",").slice(0,2).join(","))+'</h4><iframe loading="lazy" title="Map" src="https://www.openstreetmap.org/export/embed.html?bbox='+(lon-d)+"%2C"+(lat-d)+"%2C"+(lon+d)+"%2C"+(lat+d)+"&layer=mapnik&marker="+lat+"%2C"+lon+'"></iframe><div class="mut"><a style="color:inherit" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat='+lat+"&mlon="+lon+"#map=15/"+lat+"/"+lon+'">Open in OpenStreetMap</a></div>'},function(){delete cache[key];el.innerHTML='<span class="mut">Could not find '+esc(place)+".</span>"})}
/* ---------- file creation ---------- */
function csv(b){return b.trim().split("\n").map(function(l){var o=[],cur="",q=0;for(var i=0;i<l.length;i++){var ch=l[i];if(ch==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q}else if(ch===","&&!q){o.push(cur);cur=""}else cur+=ch}o.push(cur);return o.map(function(v){var t=v.trim();return t!==""&&!isNaN(t)?+t:t})})}
var KIND={xlsx:{n:"Excel",run:function(b,name){return load("xlsx").then(function(){var ws=XLSX.utils.aoa_to_sheet(csv(b)),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"Sheet1");dl(new Blob([XLSX.write(wb,{type:"array",bookType:"xlsx"})],{type:"application/octet-stream"}),name)})}},
 pdf:{n:"PDF",run:function(b,name){return load("jspdf").then(function(){var D=new window.jspdf.jsPDF(),y=18,PH=D.internal.pageSize.getHeight();b.split("\n").forEach(function(line){var h=/^#{1,3}\s/.test(line);D.setFontSize(h?16:11);D.setFont("helvetica",h?"bold":"normal");D.splitTextToSize(line.replace(/^#{1,3}\s/,"")||" ",175).forEach(function(s){if(y>PH-16){D.addPage();y=18}D.text(s,16,y);y+=h?9:6})});D.save(name)})}},
 docx:{n:"Word",run:function(b,name){return load("docx").then(function(){var d=window.docx;var P=b.split("\n").map(function(l){var m=l.match(/^(#{1,3})\s+(.*)/);if(m)return new d.Paragraph({heading:[d.HeadingLevel.HEADING_1,d.HeadingLevel.HEADING_2,d.HeadingLevel.HEADING_3][m[1].length-1],children:[new d.TextRun(m[2])]});return new d.Paragraph({children:[new d.TextRun(l.replace(/^[-*]\s+/,"• "))]})});return d.Packer.toBlob(new d.Document({sections:[{children:P}]}))}).then(function(bl){dl(bl,name)})}},
 pptx:{n:"PowerPoint",run:function(b,name){var s=json(b);if(!s||!s.length)return Promise.reject(new Error("bad slides"));return load("pptx").then(function(){var p=new window.PptxGenJS();s.forEach(function(x){var sl=p.addSlide();sl.addText(String(x.title||""),{x:.6,y:.4,w:8.8,h:.9,fontSize:30,bold:true});if(x.bullets&&x.bullets.length)sl.addText(x.bullets.map(function(t){return{text:String(t),options:{bullet:true}}}),{x:.8,y:1.5,w:8.4,h:3.6,fontSize:20,valign:"top"})});return p.writeFile({fileName:name})})}}};
function fileBtn(el,t,info,body){var k=KIND[t],name=fname(info,t,"file");el.innerHTML='<button type="button">Download '+k.n+": "+esc(name)+'</button> <span class="mut"></span>';var m=el.querySelector("span");
 el.querySelector("button").onclick=function(){m.textContent="Creating…";Promise.resolve().then(function(){return k.run(body,name)}).then(function(){m.textContent=""},function(){m.textContent="Could not create the file."})}}
/* ---------- run code: Python (Pyodide, in-browser Linux-like WASM) and JavaScript (sandboxed iframe) ---------- */
function run(el,lang,code){var py=/^py/.test(lang);el.innerHTML='<button type="button">▶ Run '+(py?"Python":"JavaScript")+'</button> <span class="mut"></span><pre hidden></pre>';var b=el.querySelector("button"),m=el.querySelector("span"),o=el.querySelector("pre");
 function show(t){o.hidden=false;o.textContent=t||"(no output)";m.textContent=""}
 b.onclick=function(){m.textContent=py?"Starting Python (first run takes a few seconds)…":"Running…";o.hidden=true;
  if(py){load("pyodide").then(function(){return cache.py||(cache.py=window.loadPyodide())}).then(function(p){var out="";p.setStdout({batched:function(s){out+=s+"\n"}});p.setStderr({batched:function(s){out+=s+"\n"}});return p.runPythonAsync(code).then(function(r){if(r!==undefined&&r!==null&&!out)out=String(r);show(out)},function(e){show(out+String(e).split("\n").slice(-4).join("\n"))})},function(){show("Could not load Python.")})}
  else{var f=document.createElement("iframe");f.sandbox="allow-scripts";f.style.display="none";var to=setTimeout(function(){f.remove();show("Stopped: took longer than 10 seconds.")},10000);
   function onm(e){if(e.source!==f.contentWindow||!e.data||!e.data.xdone)return;removeEventListener("message",onm);clearTimeout(to);f.remove();show(e.data.out)}addEventListener("message",onm);
   f.srcdoc='<script>var L=[];function f(a){try{return typeof a==="object"?JSON.stringify(a):String(a)}catch(e){return String(a)}}["log","info","warn","error"].forEach(function(k){console[k]=function(){L.push([].map.call(arguments,f).join(" "))}});function end(){parent.postMessage({xdone:1,out:L.join("\\n")},"*")}addEventListener("message",function(e){try{var AF=Object.getPrototypeOf(async function(){}).constructor;new AF(e.data)().then(function(r){if(r!==undefined)L.push(f(r));end()},function(x){L.push("Error: "+x);end()})}catch(x){L.push("Error: "+x);end()}});<\/script>';
   f.onload=function(){f.contentWindow.postMessage(code,"*")};document.body.appendChild(f)}}}
/* ---------- end of conversation ---------- */
function endchat(el){el.className="xend";el.textContent="This conversation has ended. Start a new chat to continue.";lock(true)}
function lock(on){document.querySelectorAll(".comp textarea,#comp textarea").forEach(function(t){t.disabled=on;t.placeholder=on?"This conversation has ended":t.placeholder})}
/* ---------- hydrate ---------- */
function hydrate(el){el.dataset.h=1;var t=el.dataset.t,b="";try{b=decodeURIComponent(el.dataset.b||"")}catch(e){}var i=el.dataset.i||"";
 try{if(t==="chart")chart(el,json(b)||{});else if(t==="mermaid")mermaid(el,b);else if(t==="quiz")quiz(el,json(b));else if(t==="recipe")recipe(el,json(b));else if(t==="itinerary")itin(el,json(b));else if(t==="weather")weather(el,b);else if(t==="map")map(el,b);else if(KIND[t])fileBtn(el,t,i,b);else if(t==="run")run(el,el.dataset.l,b);else if(t==="endchat")endchat(el)}catch(e){el.innerHTML='<span class="mut">Could not show this block.</span>'}}
function scan(){document.querySelectorAll(".xf:not([data-h])").forEach(hydrate);lock(!!document.querySelector(".xend"))}
var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;scan()},60)}).observe(document.documentElement,{childList:true,subtree:true});scan();
window.XMM_FEATURES={hydrate:hydrate};
})();
