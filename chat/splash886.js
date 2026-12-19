/* No loading/update screens. Keeps the small API other scripts call (XMM_SCREEN, XMM_VERSION, XMM_PC). */
(function(){"use strict";var w=window;w.XMM_VERSION="1130";
try{w.XMM_PC=matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)").matches||/XMMAI-Desktop/.test(navigator.userAgent)}catch(e){w.XMM_PC=false}
w.XMM_SCREEN={update:function(){},checked:function(){},version:"1130"}})();
