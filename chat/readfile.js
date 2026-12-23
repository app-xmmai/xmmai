/* XMM_READ(file): the text inside an attached file, extracted in the browser. Returns "" when there is none. */
(function(){
const MAX=30000,PART=8e6;
const cut=s=>s.length>MAX?s.slice(0,MAX)+"\n[cut: only the first "+MAX+" characters are included]":s;
function decode(u){
 const enc=u[0]===255&&u[1]===254?"utf-16le":u[0]===254&&u[1]===255?"utf-16be":"utf-8";
 let s=new TextDecoder(enc).decode(u),bad=0;const n=Math.min(s.length,4000);
 for(let i=0;i<n;i++){const c=s.charCodeAt(i);if(c===0xfffd||c<9||(c>13&&c<32&&c!==27))bad++}
 if(bad>n*.02&&enc==="utf-8"){ /* not UTF-8: accept an old 8-bit text file, refuse binary */
  const h=u.subarray(0,4000);if(h.some(c=>c<9||(c>13&&c<32&&c!==27)))return"";s=new TextDecoder("windows-1256").decode(u)}
 return s}
/* minimal ZIP reader (stored and deflate), enough for Office, OpenDocument, EPUB and plain archives */
function entries(u){
 const v=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;
 while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error("not a zip");
 const out=[];let p=v.getUint32(e+16,true);
 for(let i=v.getUint16(e+10,true);i>0&&p+46<=u.length&&v.getUint32(p,true)===0x02014b50;i--){
  const n=v.getUint16(p+28,true),o=v.getUint32(p+42,true);
  out.push({name:new TextDecoder().decode(u.subarray(p+46,p+46+n)),method:v.getUint16(p+10,true),size:v.getUint32(p+20,true),locked:v.getUint16(p+8,true)&1,o});
  p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 return out}
async function unzip(u,f){
 const v=new DataView(u.buffer,u.byteOffset,u.byteLength),s=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true),d=u.subarray(s,s+f.size);
 if(f.locked)return new Uint8Array(0);
 if(f.method===0)return d.subarray(0,PART);
 if(f.method!==8)return new Uint8Array(0);
 const r=new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(),got=[];let len=0;
 while(len<PART){const x=await r.read();if(x.done)break;got.push(x.value);len+=x.value.length}
 r.cancel().catch(()=>{});
 return new Uint8Array(await new Blob(got).arrayBuffer())}
const xml=s=>new DOMParser().parseFromString(s,"application/xml");
const tags=(n,t)=>[...n.getElementsByTagNameNS("*",t)];
const num=s=>+(/(\d+)\.xml$/.exec(s)||[0,0])[1];
async function office(u,ext){
 const list=entries(u),by=new Map(list.map(f=>[f.name,f]));
 const read=async n=>by.has(n)?new TextDecoder().decode(await unzip(u,by.get(n))):"";
 const sorted=re=>list.map(f=>f.name).filter(n=>re.test(n)).sort((a,b)=>num(a)-num(b));
 let out="";
 const paras=s=>tags(xml(s),"p").map(p=>[...p.getElementsByTagName("*")].map(e=>e.localName==="t"?e.textContent:e.localName==="tab"?"\t":e.localName==="br"?"\n":"").join("")).join("\n");
 if(ext==="docx")for(const n of ["word/document.xml","word/footnotes.xml"]){const s=await read(n);if(s)out+=paras(s)+"\n"}
 else if(ext==="pptx")for(const n of sorted(/^ppt\/slides\/slide\d+\.xml$/)){if(out.length>MAX)break;out+="--- Slide "+num(n)+" ---\n"+paras(await read(n))+"\n"}
 else if(ext==="xlsx"){
  const shared=tags(xml(await read("xl/sharedStrings.xml")||"<a/>"),"si").map(si=>tags(si,"t").map(t=>t.textContent).join(""));
  const names=tags(xml(await read("xl/workbook.xml")||"<a/>"),"sheet").map(s=>s.getAttribute("name"));
  let k=0;for(const n of sorted(/^xl\/worksheets\/sheet\d+\.xml$/)){if(out.length>MAX)break;
   out+="--- "+(names[k++]||"Sheet "+k)+" ---\n";
   for(const row of tags(xml(await read(n)),"row")){if(out.length>MAX)break;
    out+=tags(row,"c").map(c=>{const t=c.getAttribute("t"),x=(tags(c,"v")[0]||{}).textContent;const val=t==="s"?shared[+x]:t==="inlineStr"?tags(c,"t").map(q=>q.textContent).join(""):x;return val==null?"":(c.getAttribute("r")||"")+": "+val}).filter(Boolean).join("\t")+"\n"}}}
 else{const s=await read("content.xml"),doc=xml(s);out=[...doc.getElementsByTagName("*")].filter(e=>e.localName==="p"||e.localName==="h").map(e=>e.textContent).join("\n")}
 return out}
async function archive(u,epub){
 const list=entries(u).filter(f=>!f.name.endsWith("/"));
 let out=epub?"":"Files in this archive:\n"+list.slice(0,300).map(f=>f.name+(f.locked?" (password protected)":"")).join("\n")+"\n";
 for(const f of list){if(out.length>MAX)break;
  if(epub?!/\.x?html?$/i.test(f.name):/\.(png|jpe?g|gif|webp|mp[34]|zip|exe|dll|so|class|woff2?)$/i.test(f.name))continue;
  let t=decode(await unzip(u,f));if(!t)continue;
  if(epub)t=new DOMParser().parseFromString(t,"text/html").body.textContent;
  out+="\n=== "+f.name+" ===\n"+t.slice(0,8000)+"\n"}
 return out}
async function pdf(u){
 const lib=await import("/chat/vendor/pdfjs/pdf.min.js");
 lib.GlobalWorkerOptions.workerSrc="/chat/vendor/pdfjs/pdf.worker.min.js";
 const task=lib.getDocument({data:u,isEvalSupported:false});
 try{const doc=await task.promise;let out="";
  for(let i=1;i<=doc.numPages&&out.length<=MAX;i++){const c=await(await doc.getPage(i)).getTextContent();
   const t=c.items.map(x=>(x.str||"")+(x.hasEOL?"\n":"")).join("");if(t.trim())out+="--- Page "+i+" ---\n"+t+"\n"}
  return out}finally{task.destroy()}}
window.XMM_READ=async function(f){
 const ext=(/\.([^.]+)$/.exec(f.name)||[0,""])[1].toLowerCase();
 try{
  if(f.size>5e7)return"";
  const u=new Uint8Array(await f.arrayBuffer());
  let t;
  if(ext==="pdf"||f.type==="application/pdf")t=await pdf(u);
  else if(/^(docx|xlsx|pptx|odt|ods|odp)$/.test(ext))t=await office(u,ext);
  else if(u[0]===80&&u[1]===75)t=await archive(u,ext==="epub");
  else t=decode(u);
  return t.trim()?cut(t):""
 }catch(e){console.warn("could not read "+f.name,e);return""}}
})();
