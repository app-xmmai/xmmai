/* v710: makes the AI read /rules.txt FIRST before answering.
   Wraps fetch: any chat request whose first system message starts with "You are xmmgpt"
   or "You are XMM" gets the text of /rules.txt put in front of it. Edit /rules.txt only. */
(function(){
 if(window.__xmmRules)return;window.__xmmRules=1;window.XMM_RULES_TXT="";
 var F=window.fetch.bind(window),txt="",p=null;
 function lock(m){for(var i=m.length-1;i>=0;i--){if(m[i].role==="user"){if(typeof m[i].content==="string"&&m[i].content.indexOf("(Reply only in the language")<0)m[i].content+="\n\n(Reply only in the language this message is written in. Never switch language.)";break}}}
 function load(){if(p)return p;p=Promise.race([F("/rules.txt",{cache:"no-cache"}).then(function(r){return r.ok?r.text():""}).then(function(t){txt=String(t||"").trim();window.XMM_RULES_TXT=txt;return txt}),new Promise(function(r){setTimeout(function(){r(txt)},3000)})]).catch(function(){return txt});return p}
 load();
 window.fetch=function(u,o){
  try{
   if(o&&typeof o.body==="string"&&/^\s*\{/.test(o.body)&&o.body.indexOf('"messages"')>-1){
    var b=JSON.parse(o.body),m=b&&b.messages;
    if(Array.isArray(m)&&m.length&&m[0].role==="system"&&typeof m[0].content==="string"&&/xmmgpt|XMM AI/i.test(m[0].content)&&m[0].content.indexOf("XMMGPT RULES FILE")<0){lock(m);
     return load().then(function(t){
      if(t){m[0].content="READ THIS RULES FILE FIRST. It decides what to answer and how.\n\n"+t+"\n\n=== END OF RULES FILE ===\n\n"+m[0].content;var o2=Object.assign({},o,{body:JSON.stringify(b)});return F(u,o2)}
      return F(u,Object.assign({},o,{body:JSON.stringify(b)}))});
    }
   }
  }catch(e){}
  return F(u,o);
 };
})();
