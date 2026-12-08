import {SUPABASE_URL as U,SUPABASE_KEY as K} from './config.js';
const sb=window.supabase.createClient(U,K);
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me,prof,db,cur,bc,replyTo,editing,mode='login',lt=0,chats=new Map(),contacts=new Set(),blocked=new Set(),ch={};
const req=r=>new Promise((o,e)=>{r.onsuccess=()=>o(r.result);r.onerror=()=>e(r.error)});
const st=(n,m)=>db.transaction(n,m).objectStore(n);
const put=(n,v,ns)=>{if(n==='messages'&&!ns)syncUp(v);return req(st(n,'readwrite').put(v))},all=n=>req(st(n).getAll()),get=(n,k)=>req(st(n).get(k)),byChat=id=>req(st('messages').index('chat').getAll(id));
const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3500)};
const safe=async f=>{try{return await f()}catch(e){toast(e.name==='QuotaExceededError'?'Local storage is full. Export a backup and free space.':(e.message||'Something went wrong'))}};
const openDb=uid=>new Promise((o,e)=>{const r=indexedDB.open('amrok-'+uid,2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('messages')){d.createObjectStore('messages',{keyPath:'id'}).createIndex('chat','chat');d.createObjectStore('chats',{keyPath:'id'})}if(!d.objectStoreNames.contains('keys'))d.createObjectStore('keys',{keyPath:'id'})};r.onsuccess=()=>o(r.result);r.onerror=()=>e(r.error)});
const sync=()=>bc&&bc.postMessage(1);
let pend=null,myKey,pulling=0;const aes={};
const EM=['👍','❤️','😂','😮','🙏'];
const okFile=f=>f&&typeof f.data==='string'&&f.data.length<300000&&/^[A-Za-z0-9+/=]*$/.test(f.data)&&/^[\w.+-]+\/[\w.+-]+$/.test(f.type||'')?{name:String(f.name||'file').slice(0,100),type:f.type,data:f.data}:null;
// ---------- end-to-end encryption (ECDH P-256 -> AES-GCM). Private key never leaves this browser.
const b64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ECP={name:'ECDH',namedCurve:'P-256'};
const pubStr=j=>JSON.stringify({crv:j.crv,ext:true,key_ops:[],kty:j.kty,x:j.x,y:j.y});
const pwKey=(pw,salt)=>crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']).then(m=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:300000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']));
async function wrapPriv(jwk,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return{salt:b64(salt),iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await pwKey(pw,salt),new TextEncoder().encode(JSON.stringify(jwk))))}}
async function unwrapPriv(b,pw){return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(b.iv)},await pwKey(pw,unb64(b.salt)),unb64(b.ct))))}
async function ensureKeys(pw){let k=await get('keys','me');
 if(!k){const{data:v}=await sb.from('key_vault').select('blob').eq('user_id',me.id).maybeSingle();let jwk;
  if(v?.blob){pw=pw||prompt('Enter your password to unlock your encryption keys');if(!pw)throw Error('Encryption keys are locked');try{jwk=await unwrapPriv(v.blob,pw)}catch(e){throw Error('Could not unlock your encryption keys with that password')}}
  else{const p=await crypto.subtle.generateKey(ECP,true,['deriveKey']);jwk=await crypto.subtle.exportKey('jwk',p.privateKey);if(pw)await sb.from('key_vault').upsert({user_id:me.id,blob:await wrapPriv(jwk,pw)}).throwOnError()}
  k={id:'me',priv:await crypto.subtle.importKey('jwk',jwk,ECP,true,['deriveKey']),pub:pubStr(jwk)};await put('keys',k)}
 if(prof.public_key!==k.pub){await sb.from('profiles').update({public_key:k.pub}).eq('id',me.id).throwOnError();prof.public_key=k.pub}myKey=k}
async function shared(id){if(aes[id])return aes[id];const{data}=await sb.from('profiles').select('public_key').eq('id',id).single();if(!data?.public_key)throw Error('This user has no encryption key yet. They need to log in once.');
 const pk=await crypto.subtle.importKey('jwk',JSON.parse(data.public_key),ECP,true,[]);return aes[id]=await crypto.subtle.deriveKey({name:'ECDH',public:pk},myKey.priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(id,o){const k=await shared(id),iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o))))}}
async function open(id,p){for(let t=0;t<2;t++){try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(p.iv)},await shared(id),unb64(p.ct))))}catch(e){delete aes[id]}}return null}

// ---------- auth
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=e=>{e.preventDefault();mode=b.dataset.mode;$('#auth').dataset.mode=mode;$('#amsg').textContent=''});
const mail=u=>u+'@amrok.xmm-ai.com';
$('#aform').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),m=$('#amsg'),u=(f.username||'').trim().toLowerCase();m.textContent='';
 if(!/^[a-z0-9_]{3,20}$/.test(u))return m.textContent='Username: 3-20 letters, numbers or underscores.';
 if(!f.password||f.password.length<8)return m.textContent='Password must be at least 8 characters.';
 if(mode==='login'){const{data,error}=await sb.auth.signInWithPassword({email:mail(u),password:f.password});return error?m.textContent='Wrong username or password.':start(data.user,f.password)}
 const{data,error}=await sb.auth.signUp({email:mail(u),password:f.password,options:{data:{username:u,display_name:(f.display_name||'').trim()||u}}});
 if(error)return m.textContent=/registered|exists/i.test(error.message)?'That username is taken.':error.message;
 data.session?start(data.user,f.password):m.textContent='Account created. Log in now.'};
$('#out').onclick=async()=>{await sb.auth.signOut();location.reload()};
const{data:{session}}=await sb.auth.getSession();session?start(session.user):$('#auth').hidden=false;

// ---------- start
async function start(user,pw){try{await boot(user,pw)}catch(e){toast(e.message||'Login failed');$('#app').hidden=true;$('#auth').hidden=false}}
async function boot(user,pw){me=user;db=await openDb(user.id);
 const{data:p}=await sb.from('profiles').select('*').eq('id',user.id).single();prof=p;if(!prof)return toast('Profile missing. Run sql/schema.sql first.');await ensureKeys(pw);
 const[c,b,s]=await Promise.all([sb.from('contacts').select('contact').eq('owner',user.id),sb.from('blocked_users').select('blocked').eq('blocker',user.id),sb.from('user_settings').select('*').eq('user_id',user.id).maybeSingle()]);
 contacts=new Set((c.data||[]).map(x=>x.contact));blocked=new Set((b.data||[]).map(x=>x.blocked));prof.s=s.data||{};
 document.documentElement.dataset.theme=prof.s.theme||'light';
 chats.clear();(await all('chats')).forEach(x=>chats.set(x.id,x));
 await loadGroups();bc?.close();bc=new BroadcastChannel('amrok-'+user.id);bc.onmessage=reload;
 $('#auth').hidden=true;$('#app').hidden=false;$('#me').textContent=prof.display_name;renderList();
 sb.channel('q-'+user.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'delivery_queue',filter:'recipient=eq.'+user.id},()=>pull()).subscribe(x=>x==='SUBSCRIBED'&&pull());
 sb.channel('user:'+user.id).on('broadcast',{event:'typing'},({payload})=>{if(payload.from===cur){$('#cstatus').textContent='typing...';clearTimeout(start.t);start.t=setTimeout(setStatus,2500)}}).subscribe();
 beat();setInterval(beat,60000);setInterval(pull,20000);setInterval(()=>pullSync(),60000);setInterval(loadGroups,120000);pullSync(true);applyBg();deepLink()}
const beat=()=>sb.from('profiles').update({last_seen:prof.s.show_online===false?null:new Date().toISOString()}).eq('id',me.id).then(()=>{});
async function reload(){chats.clear();(await all('chats')).forEach(x=>chats.set(x.id,x));renderList();cur&&openChat(cur,true)}

// ---------- delivery
const send=async(to,o)=>{if(chats.get(to)?.g)return sendG(to,o);const payload=await seal(to,o),{error}=await sb.from('delivery_queue').insert({sender:me.id,recipient:to,payload});if(error)throw error};
async function pull(){if(pulling){pulling=2;return}try{do{pulling=1;const{data}=await sb.from('delivery_queue').select('*').eq('recipient',me.id).gt('expires_at',new Date().toISOString()).order('id');for(const r of data||[])await handle(r)}while(pulling===2)}finally{pulling=0}}
async function handle(r){const by=r.sender,gid=r.gid,cid=gid||by;await safe(async()=>{const p=await open(by,r.payload),done=()=>sb.from('delivery_queue').delete().eq('id',r.id);
 if(!p){await done();toast('A message could not be decrypted');return}
 if(gid&&!chats.has(gid))await loadGroups();if(gid&&!chats.has(gid)){await done();return}
 const own=m=>gid?m.by===by:m.from==='them';
 if(p.kind==='msg'&&!blocked.has(by)&&!await get('messages',p.id)){
  const c=chats.get(cid)||await mkChat(cid);if(!c){await done();return}
  await put('messages',{id:p.id,chat:cid,from:'them',by,text:String(p.text||'').slice(0,4000),ts:p.ts,replyTo:p.replyTo||null,file:gid?null:okFile(p.file)});
  c.last=p.text||('📎 '+(p.file?.name||'file'));c.ts=p.ts;
  if(cur===cid&&!document.hidden){if(!gid)send(cid,{kind:'read'}).catch(()=>{})}else{c.unread=(c.unread||0)+1;notify(c,c.last)}
  await put('chats',c);chats.set(cid,c)}
 else if(p.kind==='edit'||p.kind==='delete'){const m=await get('messages',p.id);if(m&&m.chat===cid&&own(m)){if(p.kind==='edit'){m.text=String(p.text).slice(0,4000);m.edited=1}else{m.text='';m.deleted=1}await put('messages',m)}}
 else if(p.kind==='read'&&!gid){for(const m of await byChat(cid))if(m.from==='me'&&m.status!=='read'){m.status='read';await put('messages',m)}}
 else if(p.kind==='react'){const m=await get('messages',p.id);if(m&&m.chat===cid){m.reactions=m.reactions||{};if(p.emoji==='')delete m.reactions[by];else if(EM.includes(p.emoji))m.reactions[by]=p.emoji;await put('messages',m)}}
 await done();sync();renderList();if(cur===cid)openChat(cid,true)})}
const notify=(c,t)=>{if(prof.s.notifications!==false&&window.Notification&&Notification.permission==='granted')new Notification(c.name,{body:t})};

// ---------- list / search
$('#q').oninput=renderList;$('#tabs').onclick=e=>{const t=e.target.dataset.t;if(t){$('#tabs').dataset.t=t;renderList()}};
const AVRE=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const ava=(n,a)=>`<i>${AVRE.test(a||'')?`<img src="${a}" alt="">`:esc(n[0]||'?')}</i>`;
const row=(id,name,sub,extra='',attr='data-chat',av='',bd='')=>`<div class="row${id===cur?' on':''}" ${attr}="${id}">${ava(name,av)}<div><b>${esc(name)}${bd}</b><small>${esc(sub)}</small></div>${extra}</div>`;
let rv=0;async function renderList(){const n=++rv,q=$('#q').value.trim().toLowerCase(),tab=$('#tabs').dataset.t;let h='';
 if(tab==='contacts'){const ids=[...contacts];const{data}=ids.length?await sb.from('profiles').select('id,username,display_name,avatar_url,verified,is_owner').in('id',ids):{data:[]};
  h=(data||[]).filter(p=>!q||(p.username+p.display_name).toLowerCase().includes(q)).map(p=>row(p.id,p.display_name,'@'+p.username,'','data-user',p.avatar_url,badge(p))).join('')||'<p class="empty">No contacts yet. Search a username to add one.</p>'}
 else{const l=[...chats.values()].filter(c=>!q||c.name.toLowerCase().includes(q)).sort((a,b)=>b.ts-a.ts);
  h=l.map(c=>row(c.id,c.name,c.last,c.unread?`<em>${c.unread}</em>`:'','data-chat',c.avatar,badge({verified:c.v,is_owner:c.o}))).join('')||(q?'':'<p class="empty">No chats yet. Search a username to start one.</p>');
  if(q.length>=2){const t=q.replace(/[%,()*]/g,'');const ms=[];for(const m of await all('messages'))if(!m.deleted&&m.text.toLowerCase().includes(q)&&ms.length<10)ms.push(m);
   if(ms.length)h+='<h4>Messages</h4>'+ms.map(m=>row(m.chat,chats.get(m.chat)?.name||'?',m.text)).join('');
   const{data:gs}=await sb.from('groups').select('id,kind,name,description,avatar_url').eq('is_public',true).ilike('name',`%${t}%`).limit(8);if(gs?.length)h+='<h4>Public groups and channels</h4>'+gs.map(g=>row(g.id,g.name,g.kind+(g.description?' · '+g.description:''),'','data-pub',g.avatar_url)).join('');
   const{data}=await sb.from('profiles').select('id,username,display_name,avatar_url,verified,is_owner').or(`username.ilike.%${t}%,display_name.ilike.%${t}%`).neq('id',me.id).limit(10);
   if(data?.length)h+='<h4>People on AMROK</h4>'+data.map(p=>row(p.id,p.display_name,'@'+p.username,'','data-user',p.avatar_url,badge(p))).join('')}}
 if(n===rv)$('#list').innerHTML=h}
$('#list').onclick=async e=>{const u=e.target.closest('[data-user]'),c=e.target.closest('[data-chat]'),pb=e.target.closest('[data-pub]');
 if(pb)return safe(async()=>{if(!gm.has(pb.dataset.pub)){if(!confirm('Join this public group or channel?'))return;const{error}=await sb.rpc('join_public',{g:pb.dataset.pub});if(error)throw error;await loadGroups()}openChat(pb.dataset.pub)});
 if(u){const{data}=await sb.from('profiles').select('id,username,display_name,avatar_url,verified,is_owner').eq('id',u.dataset.user).single();if(!data)return;
  if(!chats.has(data.id)){const x={id:data.id,name:data.display_name,username:data.username,avatar:data.avatar_url||'',v:data.verified,o:data.is_owner,last:'',ts:0,unread:0};await put('chats',x);chats.set(data.id,x);sync()}openChat(data.id)}
 else if(c)openChat(c.dataset.chat)};

// ---------- chat
const tick=m=>m.from!=='me'?'':m.status==='read'?'✓✓':m.status==='failed'?'⚠':'✓';
const fileHtml=f=>{if(!f)return'';const u=`data:${f.type};base64,${f.data}`;if(/^image\/(png|jpeg|gif|webp)$/.test(f.type))return`<img class="att" src="${u}" alt="">`;if(/^video\/(mp4|webm)$/.test(f.type))return`<video class="att" controls src="${u}"></video>`;return`<a class="file-a" href="${u}" download="${esc(f.name)}">📎 ${esc(f.name)}</a>`};
const rx=m=>{const c={};for(const e of Object.values(m.reactions||{}))c[e]=(c[e]||0)+1;const t=Object.entries(c).map(([e,n])=>esc(e)+(n>1?n:'')).join(' ');return t?`<div class="rx">${t}</div>`:''};
const bub=m=>`<div class="m ${m.from==='me'?'me':''} ${m.deleted?'del':''}" data-id="${m.id}">${m.by&&m.from==='them'&&chats.get(m.chat)?.g==='group'?`<div class="by">${nameOf(m.by)}</div>`:''}${m.replyTo?`<div class="r">${esc(m.replyTo.text)}</div>`:''}${m.deleted?'Message deleted':fileHtml(m.file)+esc(m.text)}<span class="t">${m.edited?'edited ':''}${new Date(m.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})} ${m.from==='me'?tick(m):''}</span>${m.deleted?'':rx(m)}${m.deleted?'':`<span class="act">${EM.map(e=>`<button data-a="react" data-e="${e}">${e}</button>`).join('')}<button data-a="reply" title="Reply">↩</button>${m.from==='me'?'<button data-a="edit" title="Edit">✎</button><button data-a="del" title="Delete">🗑</button>':''}</span>`}</div>`;
async function openChat(id,keep){const c=chats.get(id);if(!c)return;if(!keep){cur=id;replyTo=editing=null;$('#ctx').hidden=true;$('#inp').value=''}
 const ms=(await byChat(id)).sort((a,b)=>a.ts-b.ts);
 if(c.unread){c.unread=0;await put('chats',c);if(!c.g&&ms.some(m=>m.from==='them'))send(id,{kind:'read'}).catch(()=>{});sync()}
 $('#app').classList.add('open');$('#none').hidden=true;$('#room').hidden=false;$('#cname').innerHTML=esc(c.name)+(c.g?'':badge({verified:c.v,is_owner:c.o}));const gr=!!c.g;$('#cinfo').hidden=!gr;['#csafe','#cadd','#cblock'].forEach(x=>$(x).hidden=gr);const cp=canPost(c);$('#composer').hidden=!cp;$('#nopost').hidden=cp;$('#nopost').textContent=gm.has(c.id)||!c.g?'Only admins can post here.':'You are no longer a member.';
 $('#cadd').textContent=contacts.has(id)?'Remove contact':'Add contact';$('#cblock').textContent=blocked.has(id)?'Unblock':'Block';
 {const need=[...new Set(ms.filter(m=>m.by&&!names.has(m.by)).map(m=>m.by))];if(need.length){const{data}=await sb.from('profiles').select('id,display_name,verified,is_owner').in('id',need);for(const p of data||[])names.set(p.id,{name:p.display_name,verified:p.verified,is_owner:p.is_owner})}}
 $('#msgs').innerHTML=ms.map(bub).join('');$('#msgs').scrollTop=1e9;if(!keep)setStatus();renderList()}
async function setStatus(){if(chats.get(cur)?.g){const{count}=await sb.from('group_members').select('*',{count:'exact',head:true}).eq('group_id',cur);$('#cstatus').textContent=count+(chats.get(cur).g==='channel'?' subscribers':' members');return}
 const{data}=await sb.from('profiles').select('last_seen,avatar_url,verified,is_owner').eq('id',cur).single(),t=data?.last_seen;{const c=chats.get(cur),av=AVRE.test(data?.avatar_url||'')?data.avatar_url:'';if(c&&data){c.v=data.verified;c.o=data.is_owner}if(c&&c.avatar!==av){c.avatar=av;put('chats',c);renderList()}if(av)$('#cav').src=av;else $('#cav').removeAttribute('src')}
 $('#cstatus').textContent=!t?'last seen recently':Date.now()-new Date(t)<120000?'online':'last seen '+new Date(t).toLocaleString()}
$('#back').onclick=()=>$('#app').classList.remove('open');
$('#cadd').onclick=()=>safe(async()=>{if(contacts.has(cur)){await sb.from('contacts').delete().eq('owner',me.id).eq('contact',cur).throwOnError();contacts.delete(cur)}else{await sb.from('contacts').insert({owner:me.id,contact:cur}).throwOnError();contacts.add(cur)}openChat(cur,true);renderList()});
$('#cblock').onclick=()=>safe(async()=>{if(blocked.has(cur)){await sb.from('blocked_users').delete().eq('blocker',me.id).eq('blocked',cur).throwOnError();blocked.delete(cur)}else{await sb.from('blocked_users').insert({blocker:me.id,blocked:cur}).throwOnError();blocked.add(cur)}openChat(cur,true)});
const ctx=t=>{$('#ctx').hidden=false;$('#ctxt').textContent=t};
$('#cx').onclick=()=>{replyTo=editing=null;$('#ctx').hidden=true;$('#inp').value=''};
$('#msgs').onclick=e=>safe(async()=>{const b=e.target.closest('[data-a]');if(!b)return;const id=b.closest('.m').dataset.id,m=await get('messages',id);
 if(b.dataset.a==='react'){const e2=b.dataset.e;m.reactions=m.reactions||{};const same=m.reactions[me.id]===e2;if(same)delete m.reactions[me.id];else m.reactions[me.id]=e2;await put('messages',m);send(cur,{kind:'react',id,emoji:same?'':e2}).catch(x=>toast('Reaction not delivered: '+x.message));sync();return openChat(cur,true)}
 if(b.dataset.a==='reply'){replyTo={id,text:m.text.slice(0,80)};editing=null;ctx('Replying: '+m.text.slice(0,40));$('#inp').focus()}
 if(b.dataset.a==='edit'){editing=id;replyTo=null;$('#inp').value=m.text;ctx('Editing message');$('#inp').focus()}
 if(b.dataset.a==='del'&&confirm('Delete this message for everyone?')){m.text='';m.deleted=1;await put('messages',m);send(cur,{kind:'delete',id}).catch(()=>{});sync();openChat(cur,true)}});
$('#inp').oninput=()=>{if(!cur||chats.get(cur)?.g||Date.now()-lt<2000)return;lt=Date.now();(ch[cur]??=sb.channel('user:'+cur).subscribe()).send({type:'broadcast',event:'typing',payload:{from:me.id}})};
$('#composer').onsubmit=e=>{e.preventDefault();const t=$('#inp').value.trim(),fl=pend;if((!t&&!fl)||!cur)return;if(!canPost(chats.get(cur))){pend=null;return toast('You cannot post here')}if(fl&&chats.get(cur)?.g){pend=null;$('#att').textContent='📎';return toast('Files are only available in private chats')}pend=null;$('#att').textContent='📎';$('#inp').value='';safe(async()=>{
 if(editing){const m=await get('messages',editing);m.text=t;m.edited=1;await put('messages',m);send(cur,{kind:'edit',id:m.id,text:t}).catch(x=>toast('Edit not delivered: '+x.message));editing=null}
 else{const m={id:crypto.randomUUID(),chat:cur,from:'me',text:t,ts:Date.now(),replyTo,file:fl,status:'sending'},c=chats.get(cur);c.last=t||'📎 '+fl.name;c.ts=m.ts;await put('chats',c);await put('messages',m);
  try{await send(cur,{kind:'msg',id:m.id,text:t,ts:m.ts,replyTo,file:fl});m.status='sent'}catch(x){m.status='failed';toast('Not delivered: '+x.message)}await put('messages',m)}
 replyTo=null;$('#ctx').hidden=true;sync();renderList();openChat(cur,true)})};

// ---------- settings / backup
$('#set').onclick=async()=>{$('#sdn').value=prof.display_name;$('#sbio').value=prof.bio||'';$('#sth').value=prof.s.theme||'light';$('#sol').checked=prof.s.show_online!==false;$('#sno').checked=prof.s.notifications!==false;
 const e=await navigator.storage?.estimate?.();$('#sto').textContent=e?`Local storage used: ${(e.usage/1048576).toFixed(1)} MB of about ${(e.quota/1048576).toFixed(0)} MB`:'';
 const ids=[...blocked],{data}=ids.length?await sb.from('profiles').select('id,display_name').in('id',ids):{data:[]};
 $('#blk').innerHTML=(data||[]).map(p=>`<div class="row"><div><b>${esc(p.display_name)}</b></div><button data-ub="${p.id}">Unblock</button></div>`).join('')||'<small>No blocked users.</small>';$('#dlg').showModal()};
$('#blk').onclick=e=>safe(async()=>{const id=e.target.dataset.ub;if(!id)return;await sb.from('blocked_users').delete().eq('blocker',me.id).eq('blocked',id).throwOnError();blocked.delete(id);e.target.closest('.row').remove()});
$('#close').onclick=()=>$('#dlg').close();
$('#save').onclick=()=>safe(async()=>{const s={user_id:me.id,theme:$('#sth').value,show_online:$('#sol').checked,notifications:$('#sno').checked},dn=$('#sdn').value.trim()||prof.username;
 await sb.from('profiles').update({display_name:dn,bio:$('#sbio').value.slice(0,200)}).eq('id',me.id).throwOnError();await sb.from('user_settings').upsert(s).throwOnError();
 prof.display_name=dn;prof.bio=$('#sbio').value;prof.s=s;$('#me').textContent=dn;document.documentElement.dataset.theme=s.theme;
 if(s.notifications&&window.Notification&&Notification.permission==='default')Notification.requestPermission();beat();toast('Saved')});
$('#exp').onclick=()=>safe(async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({v:1,chats:await all('chats'),messages:await all('messages')})],{type:'application/json'}));a.download='amrok-backup.json';a.click()});
$('#imp').onchange=e=>safe(async()=>{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.chats)||!Array.isArray(d.messages))throw Error('Invalid backup file');
 for(const c of d.chats)if(c.id&&c.name)await put('chats',c);for(const m of d.messages)if(m.id&&m.chat&&typeof m.text==='string'){m.file=okFile(m.file);await put('messages',m,1)}sync();reload();toast('Backup imported')});
$('#clr').onclick=()=>safe(async()=>{if(!confirm('Delete ALL locally stored messages on this browser? Export a backup first.'))return;
 for(const n of['messages','chats'])await req(st(n,'readwrite').clear());chats.clear();cur=null;$('#room').hidden=true;$('#none').hidden=false;sync();renderList();$('#dlg').close()});

// ---------- files, profile picture, background, QR, password, safety code
$('#att').onclick=()=>$('#fin').click();
$('#fin').onchange=e=>safe(async()=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>192*1024)throw Error('File too large (max 192 KB)');
 pend={name:f.name.slice(0,100),type:/^[\w.+-]+\/[\w.+-]+$/.test(f.type)?f.type:'application/octet-stream',data:b64(await f.arrayBuffer())};$('#att').textContent='📎 '+pend.name.slice(0,12)});
const resize=(file,w,h,q)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const s=Math.max(w/i.width,h/i.height),dw=i.width*s,dh=i.height*s;c.getContext('2d').drawImage(i,(w-dw)/2,(h-dh)/2,dw,dh);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',q))};i.onerror=()=>no(Error('That file is not an image'));i.src=URL.createObjectURL(file)});
$('#sav').onchange=e=>safe(async()=>{const f=e.target.files[0];if(!f)return;const d=await resize(f,128,128,.8);await sb.from('profiles').update({avatar_url:d}).eq('id',me.id).throwOnError();prof.avatar_url=d;toast('Profile picture updated')});
const BG={none:'',ocean:'linear-gradient(160deg,#0b1d4a,#1a46d6)',dusk:'linear-gradient(160deg,#2b1055,#7597de)',mint:'linear-gradient(160deg,#d4fc79,#96e6a1)',paper:'#efe9dd'};
function applyBg(){const v=localStorage.getItem('amrok-bg-'+me.id)||'p:none';$('#sbg').value=v.startsWith('p:')?v.slice(2):'custom';$('#msgs').style.background=v.startsWith('img:')?`center/cover url("${v.slice(4)}")`:(BG[v.slice(2)]||'')}
$('#sbg').onchange=()=>{if($('#sbg').value!=='custom'){localStorage.setItem('amrok-bg-'+me.id,'p:'+$('#sbg').value);applyBg()}};
$('#sbgf').onchange=e=>safe(async()=>{const f=e.target.files[0];if(!f)return;const d=await resize(f,1280,720,.7);if(!AVRE.test(d))throw Error('Bad image');localStorage.setItem('amrok-bg-'+me.id,'img:'+d);applyBg()});
$('#qr').onclick=()=>{const link=location.origin+'/messenger/#u='+prof.username,q=qrcode(0,'M');q.addData(link);q.make();$('#qrt').textContent='@'+prof.username;$('#qrs').innerHTML=q.createSvgTag(5,8);$('#qrl').textContent=link;$('#qrd').showModal()};
$('#qrx').onclick=()=>$('#qrd').close();
async function deepLink(){const gl=location.hash.match(/^#g=([a-f0-9]{12})$/);if(gl){history.replaceState(null,'',location.pathname);return safe(()=>joinCode(gl[1]))}
 const m=location.hash.match(/^#u=([a-z0-9_]{3,20})$/);if(!m)return;history.replaceState(null,'',location.pathname);
 const{data}=await sb.from('profiles').select('id,username,display_name,avatar_url,verified,is_owner').eq('username',m[1]).maybeSingle();if(!data||data.id===me.id)return toast(data?'That is your own profile.':'User not found');
 if(!chats.has(data.id)){const x={id:data.id,name:data.display_name,username:data.username,avatar:data.avatar_url||'',v:data.verified,o:data.is_owner,last:'',ts:0,unread:0};await put('chats',x);chats.set(data.id,x);sync()}openChat(data.id)}
$('#pw').onclick=()=>safe(async()=>{const p=prompt('New password (8+ characters)');if(!p)return;if(p.length<8)throw Error('Password must be at least 8 characters');const{error}=await sb.auth.updateUser({password:p});if(error)throw error;await sb.from('key_vault').upsert({user_id:me.id,blob:await wrapPriv(await crypto.subtle.exportKey('jwk',myKey.priv),p)}).throwOnError();toast('Password changed')});
$('#csafe').onclick=()=>safe(async()=>{const{data}=await sb.from('profiles').select('public_key').eq('id',cur).single();const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode([myKey.pub,data.public_key].sort().join('|'))));
 const hex=[...h].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24).replace(/(.{4})/g,'$1 ').trim();alert('Safety code with '+chats.get(cur).name+':\n\n'+hex+'\n\nCompare it on a call or in person. If it matches on both sides, nobody has tampered with your keys.')});

// ---------- groups and channels, badges, cross-device sync
const gm=new Map(),names=new Map();let syncSince=0;const syncQ=new Map();let syncT;
const badge=p=>(p?.verified?'<span class="vf" title="Verified">✓</span>':'')+(p?.is_owner?'<span class="ow" title="Owner">✓</span>':'');
const nameOf=id=>{const n=names.get(id);return n?esc(n.name)+badge(n):'…'};
const canPost=c=>{if(!c||!c.g)return true;const g=gm.get(c.id);return!!g&&(['owner','admin'].includes(g.role)||(g.kind==='group'&&g.members_can_post))};
async function loadGroups(){const{data}=await sb.from('group_members').select('role,groups(*)').eq('user_id',me.id);gm.clear();
 for(const r of data||[]){const g=r.groups;if(!g)continue;gm.set(g.id,{...g,role:r.role});let c=chats.get(g.id);
  if(!c){c={id:g.id,g:g.kind,name:g.name,avatar:g.avatar_url||'',last:'',ts:0,unread:0};chats.set(g.id,c);await put('chats',c)}
  else if(c.g!==g.kind||c.name!==g.name||c.avatar!==(g.avatar_url||'')){Object.assign(c,{g:g.kind,name:g.name,avatar:g.avatar_url||''});await put('chats',c)}}
 renderList()}
async function mkChat(id){let c;const{data:g}=await sb.from('groups').select('id,kind,name,avatar_url').eq('id',id).maybeSingle();
 if(g)c={id,g:g.kind,name:g.name,avatar:g.avatar_url||'',last:'',ts:0,unread:0};
 else{const{data:p}=await sb.from('profiles').select('username,display_name,avatar_url,verified,is_owner').eq('id',id).maybeSingle();if(!p)return null;c={id,name:p.display_name,username:p.username,avatar:p.avatar_url||'',v:p.verified,o:p.is_owner,last:'',ts:0,unread:0}}
 chats.set(id,c);await put('chats',c);return c}
async function sendG(gid,o){const{data}=await sb.from('group_members').select('user_id').eq('group_id',gid);const rows=[];let skip=0;
 for(const x of data||[]){if(x.user_id===me.id)continue;try{rows.push({sender:me.id,recipient:x.user_id,gid,payload:await seal(x.user_id,o)})}catch(e){skip++}}
 if(rows.length){const{error}=await sb.from('delivery_queue').insert(rows);if(error)throw error}
 if(skip)toast(skip+' member(s) have not set up encryption yet and will miss this message')}
// Sync: an encrypted (to yourself) text copy of recent messages. The server keeps only the 10 newest per chat.
function syncUp(m){if(!me)return;syncQ.set(m.id,m);clearTimeout(syncT);syncT=setTimeout(flushSync,1500)}
async function flushSync(){const ms=[...syncQ.values()];syncQ.clear();if(!ms.length)return;try{const rows=[];
 for(const m of ms)rows.push({owner:me.id,chat:m.chat,msg_id:m.id,ts:m.ts,blob:await seal(me.id,{from:m.from,by:m.by||null,text:m.deleted?'':String(m.text||'').slice(0,1000),ts:m.ts,replyTo:m.replyTo||null,edited:m.edited||0,deleted:m.deleted||0,reactions:m.reactions||null,fn:m.file?.name||null,read:m.status==='read'?1:0})});
 await sb.from('synced_messages').upsert(rows).throwOnError()}catch(e){/* best effort */}}
async function pullSync(full){const t0=Date.now();let q=sb.from('synced_messages').select('*').eq('owner',me.id).order('ts');if(!full&&syncSince)q=q.gte('ts',syncSince);const{data}=await q;syncSince=t0-180000;let ch=false;
 for(const r of data||[]){const b=await open(me.id,r.blob);if(!b)continue;const ex=await get('messages',r.msg_id);
  if(ex){if(b.deleted&&!ex.deleted){ex.text='';ex.deleted=1;await put('messages',ex,1);ch=true}continue}
  let c=chats.get(r.chat)||await mkChat(r.chat);if(!c)continue;
  await put('messages',{id:r.msg_id,chat:r.chat,from:b.from,by:b.by||undefined,text:(b.text||'')+(b.fn?' 📎 '+b.fn+' (file not synced)':''),ts:b.ts,replyTo:b.replyTo,edited:b.edited,deleted:b.deleted,reactions:b.reactions||undefined,status:b.read?'read':'sent'},1);
  if(b.ts>(c.ts||0)){c.ts=b.ts;c.last=b.text||c.last}await put('chats',c);chats.set(r.chat,c);ch=true}
 if(ch){sync();renderList();if(cur)openChat(cur,true)}}
// ---------- group UI
$('#new').onclick=()=>$('#ndlg').showModal();$('#ncl').onclick=()=>$('#ndlg').close();
$('#ncre').onclick=()=>safe(async()=>{const name=$('#nname').value.trim();if(!name)throw Error('Enter a name');const id=crypto.randomUUID();
 await sb.from('groups').insert({id,kind:$('#nkind').value,name,description:$('#ndesc').value.trim(),is_public:$('#npub').checked,owner:me.id}).throwOnError();
 await loadGroups();$('#ndlg').close();$('#nname').value=$('#ndesc').value='';openChat(id)});
async function joinCode(code){if(!/^[a-f0-9]{12}$/.test(code))throw Error('Invalid invite code');const{data,error}=await sb.rpc('join_by_code',{c:code});if(error)throw error;await loadGroups();openChat(data)}
$('#jgo').onclick=()=>safe(async()=>{await joinCode($('#jcode').value.trim().replace(/^.*#g=/,''));$('#ndlg').close()});
$('#cinfo').onclick=()=>safe(openInfo);
async function openInfo(){const g=gm.get(cur);if(!g)throw Error('You are no longer a member');const{data:mem}=await sb.from('group_members').select('user_id,role').eq('group_id',cur);
 const{data:ps}=await sb.from('profiles').select('id,username,display_name,verified,is_owner').in('id',(mem||[]).map(m=>m.user_id));const pm=new Map((ps||[]).map(p=>[p.id,p]));
 const adm=['owner','admin'].includes(g.role),own=g.role==='owner';
 $('#gname').textContent=g.name+(g.kind==='channel'?' (channel)':'');$('#gdesc').textContent=g.description||'';
 $('#ginv').innerHTML=`<small>Invite link (${g.is_public?'public':'private'})</small><input readonly value="${esc(location.origin)}/messenger/#g=${esc(g.invite_code)}">`;
 $('#gadm').innerHTML=adm?`<label>Add member by username<input id="gau" placeholder="username"></label><button id="gad">Add</button><button id="gni">New invite link</button><label class="ck"><input type="checkbox" id="gpub" ${g.is_public?'checked':''}>Public</label>${g.kind==='group'?`<label class="ck"><input type="checkbox" id="gmp" ${g.members_can_post?'checked':''}>Members can post</label>`:''}<label>Picture<input type="file" id="gav" accept="image/*"></label>${own?'<button id="gdel">Delete for everyone</button>':''}`:'';
 $('#gmem').innerHTML=(mem||[]).map(m=>{const p=pm.get(m.user_id)||{};const act=adm&&m.role!=='owner'&&m.user_id!==me.id?(own?`<button data-gr="${m.user_id}" data-r="${m.role==='admin'?'member':'admin'}">${m.role==='admin'?'Demote':'Make admin'}</button>`:'')+`<button data-gk="${m.user_id}">Remove</button>`:'';
  return`<div class="row"><div><b>${esc(p.display_name||'?')}${badge(p)}</b><small>@${esc(p.username||'')} · ${esc(m.role)}</small></div>${act}</div>`}).join('');
 $('#gdlg').showModal()}
$('#gdlg').onclick=e=>safe(async()=>{const t=e.target,g=gm.get(cur);if(t.id==='gx')return $('#gdlg').close();
 if(t.dataset.gk){await sb.from('group_members').delete().eq('group_id',cur).eq('user_id',t.dataset.gk).throwOnError();return openInfo()}
 if(t.dataset.gr){await sb.from('group_members').update({role:t.dataset.r}).eq('group_id',cur).eq('user_id',t.dataset.gr).throwOnError();return openInfo()}
 if(t.id==='gad'){const u=$('#gau').value.trim().toLowerCase().replace(/^@/,'');const{data:p}=await sb.from('profiles').select('id').eq('username',u).maybeSingle();if(!p)throw Error('User not found');const{error}=await sb.rpc('add_member',{g:cur,u:p.id});if(error)throw error;return openInfo()}
 if(t.id==='gni'){const{error}=await sb.rpc('new_invite',{g:cur});if(error)throw error;await loadGroups();return openInfo()}
 if(t.id==='gleave'){if(!g)return;if(g.role==='owner')throw Error('Owners cannot leave. Delete it instead.');if(!confirm('Leave this '+g.kind+'?'))return;await sb.from('group_members').delete().eq('group_id',cur).eq('user_id',me.id).throwOnError();await loadGroups();$('#gdlg').close();openChat(cur,true)}
 if(t.id==='gdel'){if(!confirm('Delete this '+g.kind+' for everyone?'))return;await sb.from('groups').delete().eq('id',cur).throwOnError();chats.delete(cur);await req(st('chats','readwrite').delete(cur));cur=null;$('#room').hidden=true;$('#none').hidden=false;await loadGroups();$('#gdlg').close()}});
$('#gdlg').onchange=e=>safe(async()=>{const t=e.target;if(t.id==='gpub'||t.id==='gmp'){await sb.from('groups').update(t.id==='gpub'?{is_public:t.checked}:{members_can_post:t.checked}).eq('id',cur).throwOnError();await loadGroups()}
 if(t.id==='gav'&&t.files[0]){const d=await resize(t.files[0],128,128,.6);await sb.from('groups').update({avatar_url:d}).eq('id',cur).throwOnError();await loadGroups()}});
