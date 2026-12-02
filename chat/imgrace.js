/* XMM image engine v538: no image providers. The text model draws an SVG, sized to fit a token budget. */
(()=>{
const CFG=window.XMM_CONFIG||{};
const PROXY=String(CFG.GROQ_PROXY||"").replace(/\/+$/,"");
const MAXTOK=3200; /* token gap: the SVG must fit in here */
const SYS="You are an SVG artist. Draw the user's request as ONE complete, valid, compact SVG. Output ONLY the SVG code starting with <svg and ending with </svg>, no markdown, no text. Use viewBox=\"0 0 W H\" with the exact size given, xmlns, gradients, layered shapes, soft shadows and rich colors so it looks polished. Keep it under 2200 tokens: reuse <defs>, few paths, short numbers (no decimals beyond 1), no comments. Always close every tag.";
const close=s=>{ /* repair a truncated SVG so it always renders */
 let i=s.lastIndexOf("<");if(i>s.lastIndexOf(">"))s=s.slice(0,i);
 const st=[],re=/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;let m;
 while((m=re.exec(s))){if(m[4]||/^(?:br|img)$/i.test(m[2]))continue;if(m[1])st.pop();else st.push(m[2])}
 while(st.length)s+="</"+st.pop()+">";return s};
window.XMM_RACE_ERR=[];
window.XMM_RACE=async(prompt,W,H,sig)=>{
 window.XMM_RACE_ERR=[];
 try{
  const r=await fetch(PROXY,{method:"POST",signal:sig,headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL,temperature:.8,max_tokens:MAXTOK,stream:false,messages:[{role:"system",content:SYS},{role:"user",content:"Size: "+W+"x"+H+" (viewBox 0 0 "+W+" "+H+").\nDraw: "+String(prompt).slice(0,600)+"\n/no_think"}]})});
  const j=await r.json();let t=String(j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content||"");
  t=t.replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/```(?:svg|xml|html)?/gi,"");
  const a=t.indexOf("<svg");if(a<0)throw new Error("no svg");
  let e=t.lastIndexOf("</svg>");t=e>a?t.slice(a,e+6):close(t.slice(a))+"";
  if(!/<\/svg>\s*$/.test(t))t=close(t)+(/<\/svg>\s*$/.test(close(t))?"":"</svg>");
  if(!/\swidth=/.test(t.slice(0,300)))t=t.replace("<svg","<svg width=\""+W+"\" height=\""+H+"\"");
  if(!/xmlns=/.test(t.slice(0,300)))t=t.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(t)
 }catch(e){if(e&&e.name==="AbortError")return null;XMM_RACE_ERR.push(String(e&&e.message||e));return null}};
window.XMM_COMMUNITY=null;
})();
