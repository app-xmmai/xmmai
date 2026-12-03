/* Coordinate search: "35.6892, 51.3890", "35.6892 51.389", 35°41'21"N 51°23'20"E, N35.7 E51.4, geo: links, Google/OSM map links, Persian/Arabic digits */
(function(){
function norm(t){return String(t||"").replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776}).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/٫/g,".").replace(/[،؛;]/g,",").replace(/[‎‏]/g,"").trim()}
function ok(a,b){return isFinite(a)&&isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180?[a,b]:null}
function dms(d,m,s,h){var v=Math.abs(+d)+(+m||0)/60+(+s||0)/3600;return(/^-/.test(d)||/[SW]/i.test(h||""))?-v:v}
window.XMM_COORD=function(t){t=norm(t);if(!t||t.length>400)return null;var m;
 var N="(-?\\d{1,3}(?:\\.\\d+)?)";
 if(/^(geo:|https?:)/i.test(t)){var u=t;try{u=decodeURIComponent(t)}catch(e){}
  m=u.match(new RegExp("^geo:"+N+","+N,"i"))||u.match(new RegExp("[?&](?:q|query|ll|destination)="+N+",\\s*"+N))||u.match(new RegExp("@"+N+","+N))||u.match(new RegExp("#map=\\d+(?:\\.\\d+)?/"+N+"/"+N));return m?ok(+m[1],+m[2]):null}
 /* plain decimal pair */
 m=t.match(new RegExp("^\\(?\\s*"+N+"(?:\\s*[,/|]\\s*|\\s+)"+N+"\\s*\\)?$"));if(m)return ok(+m[1],+m[2]);
 /* decimal comma pair: 35,6892 51,3890 */
 m=t.match(/^(-?\d{1,3}),(\d+)\s+(-?\d{1,3}),(\d+)$/);if(m)return ok(+(m[1]+"."+m[2]),+(m[3]+"."+m[4]));
 var P="(\\d{1,3}(?:\\.\\d+)?)\\s*[°º\\s]\\s*(?:(\\d{1,2}(?:\\.\\d+)?)\\s*['′’]\\s*)?(?:(\\d{1,2}(?:\\.\\d+)?)\\s*(?:\"|″|”|'')\\s*)?";
 /* hemisphere after */
 m=t.match(new RegExp("^"+P+"([NS])\\s*,?\\s*"+P+"([EW])$","i"));if(m)return ok(dms(m[1],m[2],m[3],m[4]),dms(m[5],m[6],m[7],m[8]));
 /* hemisphere before */
 m=t.match(new RegExp("^([NS])\\s*"+P+",?\\s*([EW])\\s*"+P+"$","i"));if(m)return ok(dms(m[2],m[3],m[4],m[1]),dms(m[6],m[7],m[8],m[5]));
 return null};
})();
