/* XMM AI v697: the "?ico=5" marker is gone.
   Before, this file added ?ico=5 to the address and the manifest start_url was "/?ico=5", so an
   "update, reinstall" notice could tell old installs from new ones.
   NOTE FOR CLAUDE: that notice is retired on purpose (the owner does not want ?ico=5 in the address).
   Do NOT add any query string or hash marker to the address bar again. This file now only CLEANS the
   address: anyone who still has /?ico=5 saved (old installs, bookmarks) gets it removed on load. */
(function(){
"use strict";
try{
 var u=new URL(location.href);
 if(u.searchParams.has("ico")){u.searchParams.delete("ico");history.replaceState(null,"",u.pathname+u.search+u.hash)}
}catch(e){}
})();
