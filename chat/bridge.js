/* Hands the API platform a short-lived access token for the login saved on www.xmm-ai.com.
   The refresh token never leaves this origin. Only the two origins below are answered. */
(function(){
var U="https://kapvamkfrpzxnchoecju.supabase.co",K="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo",SK="xmm.session";
var OK=["https://platforms.xmm-ai.com","https://www.xmm-ai.com"],busy=null;
function load(){try{return JSON.parse(localStorage.getItem(SK))}catch(e){return null}}
function signedOut(){try{localStorage.removeItem(SK)}catch(e){}return{signedOut:true}}
async function get(){
 var S=load();if(!S||!S.refresh_token)return{signedOut:true};
 if((S.expires_at||0)*1000>Date.now()+60000)return{token:S.access_token};
 var r=await fetch(U+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:K,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:S.refresh_token})});
 if(!r.ok)return r.status===400||r.status===401||r.status===403?signedOut():{};
 var j=await r.json();Object.assign(S,{access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at});
 localStorage.setItem(SK,JSON.stringify(S));return{token:S.access_token}}
addEventListener("message",function(e){
 if(OK.indexOf(e.origin)<0||e.source!==parent||!e.data||e.data.xmm!=="token")return;
 if(!busy)busy=get().catch(function(){return{}}).finally(function(){busy=null});
 busy.then(function(r){e.source.postMessage(Object.assign({id:e.data.id},r),e.origin)})});
if(parent!==window)OK.forEach(function(o){parent.postMessage("xmm-ready",o)});
})();
