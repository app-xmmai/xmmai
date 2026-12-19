/* XMM AI UI v1000 */
(()=>{
"use strict";
const d=document,$=s=>d.querySelector(s),CFG=window.XMM_CONFIG||{};
const SB="https://kapvamkfrpzxnchoecju.supabase.co",SBK="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo";
const ls={get(k,v){try{const x=localStorage.getItem(k);return x==null?v:JSON.parse(x)}catch{return v}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem(k)}catch{}}};
window.XMM_API=window.XMM_API||{async groq(messages,o){const r=await fetch(CFG.LLM_API||CFG.GROQ_PROXY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL,messages,max_tokens:(o&&o.maxTokens)||1800,temperature:.4})});if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();return j.choices[0].message.content||""}};
const PWA=matchMedia("(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)").matches||navigator.standalone===true;

/* ---------- languages ---------- */
const LANGS={en:"English",fa:"فارسی",ar:"العربية",es:"Español",de:"Deutsch"};
const KEYS="new|create|recents|pinned|more|less|library|explore|search|settings|language|help|apps|logout|pin|unpin|rename|copylink|section|project|removerec|delete|share|preview|files|panel|ask|write|disc|effort|low|medium|high|auto|autod|m71|m70|morning|afternoon|evening|copy|read|good|bad|retry|cancel|save|name|copied|thinking|nofiles|noprev|newsec|newproj|none|image|webpage|document|download|shared|linkinfo|members|yourname|newname|confirm|attach|voice|dictate|empty|stop|send|close|failed|missing|install".split("|");
const T={
en:"New chat|Create|Recents|Pinned|Show more|Show less|Your library|Explore|Search|Settings|Language|Help|Get apps and extensions|Log out|Pin|Unpin|Rename|Copy link|Move to section|Add to project|Remove from Recents|Delete|Share|Preview|Files|Side panel|How can I help you today?|Write a message…|XMM AI is AI and can make mistakes. Please double-check responses.|Effort|Low|Medium|High|Auto|Picks the best model for you|Newest, fast and smart|Deep, detailed answers|Good morning|Good afternoon|Good evening|Copy|Read aloud|Good reply|Bad reply|Retry|Cancel|Save|Name|Copied|Thinking…|No files yet. Ask the AI to make one.|Nothing to preview yet|New section|New project|None|Image|Web page|Document|Download|Share chat|Anyone with this link can read this chat and continue it. Messages sync between everyone.|Shared chat|Your name in shared chats|New name|Delete this chat?|Add files or photos|Voice mode|Dictate|Nothing here yet|Stop|Send|Close|Could not get an answer. Try again.|This chat was not found.|To install, use your browser menu: Install app or Add to Home screen.",
fa:"گفتگوی جدید|ساختن|اخیر|سنجاق‌شده|نمایش بیشتر|نمایش کمتر|کتابخانه شما|کاوش|جستجو|تنظیمات|زبان|راهنما|برنامه‌ها و افزونه‌ها|خروج|سنجاق کردن|برداشتن سنجاق|تغییر نام|کپی پیوند|انتقال به بخش|افزودن به پروژه|حذف از اخیر|حذف|اشتراک‌گذاری|پیش‌نمایش|فایل‌ها|پنل کناری|امروز چطور کمکتان کنم؟|پیام بنویسید…|XMM AI هوش مصنوعی است و ممکن است اشتباه کند. پاسخ‌ها را بررسی کنید.|میزان تلاش|کم|متوسط|زیاد|خودکار|بهترین مدل را انتخاب می‌کند|جدیدترین، سریع و باهوش|پاسخ عمیق بر اساس تلاش|صبح بخیر|ظهر بخیر|عصر بخیر|کپی|خواندن|پاسخ خوب|پاسخ بد|تلاش دوباره|انصراف|ذخیره|نام|کپی شد|در حال فکر…|هنوز فایلی نیست. از هوش مصنوعی بخواهید بسازد.|چیزی برای پیش‌نمایش نیست|بخش جدید|پروژه جدید|هیچ‌کدام|تصویر|صفحه وب|سند|دانلود|اشتراک گفتگو|هر کس این پیوند را داشته باشد می‌تواند گفتگو را ببیند و ادامه دهد. پیام‌ها بین همه همگام می‌شود.|گفتگوی مشترک|نام شما در گفتگوهای مشترک|نام جدید|این گفتگو حذف شود؟|افزودن فایل یا عکس|حالت صوتی|تایپ صوتی|هنوز چیزی نیست|توقف|ارسال|بستن|پاسخی دریافت نشد. دوباره تلاش کنید.|این گفتگو پیدا نشد.|برای نصب، از منوی مرورگر گزینه نصب برنامه یا افزودن به صفحه اصلی را بزنید.",
ar:"محادثة جديدة|إنشاء|الأخيرة|المثبتة|عرض المزيد|عرض أقل|مكتبتك|استكشاف|بحث|الإعدادات|اللغة|المساعدة|التطبيقات والإضافات|تسجيل الخروج|تثبيت|إلغاء التثبيت|إعادة تسمية|نسخ الرابط|نقل إلى قسم|إضافة إلى مشروع|إزالة من الأخيرة|حذف|مشاركة|معاينة|الملفات|اللوحة الجانبية|كيف يمكنني مساعدتك اليوم؟|اكتب رسالة…|XMM AI ذكاء اصطناعي وقد يخطئ. يرجى التحقق من الردود.|الجهد|منخفض|متوسط|عالٍ|تلقائي|يختار أفضل نموذج|الأحدث، سريع وذكي|إجابات أعمق حسب الجهد|صباح الخير|نهارك سعيد|مساء الخير|نسخ|قراءة|رد جيد|رد سيئ|إعادة المحاولة|إلغاء|حفظ|الاسم|تم النسخ|يفكر…|لا توجد ملفات بعد.|لا شيء للمعاينة|قسم جديد|مشروع جديد|بدون|صورة|صفحة ويب|مستند|تنزيل|مشاركة المحادثة|يمكن لأي شخص لديه الرابط قراءة المحادثة ومتابعتها. تتم مزامنة الرسائل بين الجميع.|محادثة مشتركة|اسمك في المحادثات المشتركة|اسم جديد|حذف هذه المحادثة؟|إضافة ملفات أو صور|الوضع الصوتي|إملاء|لا يوجد شيء بعد|إيقاف|إرسال|إغلاق|تعذر الحصول على رد. حاول مجددًا.|المحادثة غير موجودة.|للتثبيت استخدم قائمة المتصفح: تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.",
es:"Nuevo chat|Crear|Recientes|Fijados|Ver más|Ver menos|Tu biblioteca|Explorar|Buscar|Ajustes|Idioma|Ayuda|Apps y extensiones|Cerrar sesión|Fijar|Desfijar|Renombrar|Copiar enlace|Mover a sección|Añadir a proyecto|Quitar de recientes|Eliminar|Compartir|Vista previa|Archivos|Panel lateral|¿En qué puedo ayudarte hoy?|Escribe un mensaje…|XMM AI es una IA y puede equivocarse. Revisa las respuestas.|Esfuerzo|Bajo|Medio|Alto|Auto|Elige el mejor modelo|El más nuevo, rápido e inteligente|Respuestas profundas según el esfuerzo|Buenos días|Buenas tardes|Buenas noches|Copiar|Leer en voz alta|Buena respuesta|Mala respuesta|Reintentar|Cancelar|Guardar|Nombre|Copiado|Pensando…|Aún no hay archivos.|Nada que previsualizar|Nueva sección|Nuevo proyecto|Ninguno|Imagen|Página web|Documento|Descargar|Compartir chat|Cualquiera con este enlace puede leer y continuar el chat. Los mensajes se sincronizan entre todos.|Chat compartido|Tu nombre en chats compartidos|Nuevo nombre|¿Eliminar este chat?|Añadir archivos o fotos|Modo voz|Dictar|Aún no hay nada|Detener|Enviar|Cerrar|No se pudo obtener respuesta. Reintenta.|No se encontró el chat.|Para instalar, usa el menú del navegador: Instalar app o Añadir a pantalla de inicio.",
de:"Neuer Chat|Erstellen|Zuletzt|Angeheftet|Mehr anzeigen|Weniger anzeigen|Deine Bibliothek|Entdecken|Suche|Einstellungen|Sprache|Hilfe|Apps und Erweiterungen|Abmelden|Anheften|Lösen|Umbenennen|Link kopieren|In Abschnitt verschieben|Zu Projekt hinzufügen|Aus Zuletzt entfernen|Löschen|Teilen|Vorschau|Dateien|Seitenleiste|Wie kann ich dir heute helfen?|Nachricht schreiben…|XMM AI ist eine KI und kann Fehler machen. Bitte prüfe die Antworten.|Aufwand|Niedrig|Mittel|Hoch|Auto|Wählt das beste Modell|Neuestes, schnell und klug|Gründlich, je nach Aufwand|Guten Morgen|Guten Tag|Guten Abend|Kopieren|Vorlesen|Gute Antwort|Schlechte Antwort|Erneut|Abbrechen|Speichern|Name|Kopiert|Denkt nach…|Noch keine Dateien.|Noch nichts zur Vorschau|Neuer Abschnitt|Neues Projekt|Keine|Bild|Webseite|Dokument|Herunterladen|Chat teilen|Jeder mit diesem Link kann den Chat lesen und fortsetzen. Nachrichten werden synchronisiert.|Geteilter Chat|Dein Name in geteilten Chats|Neuer Name|Diesen Chat löschen?|Dateien oder Fotos hinzufügen|Sprachmodus|Diktieren|Noch nichts hier|Stopp|Senden|Schließen|Keine Antwort erhalten. Versuch es erneut.|Chat nicht gefunden.|Zum Installieren im Browsermenü: App installieren oder Zum Startbildschirm."};
let lang=ls.get("xmm.lang2",null)||(navigator.language||"en").slice(0,2);if(!T[lang])lang="en";
let dict={};
function setLang(l){lang=l;ls.set("xmm.lang2",l);const a=T[l].split("|");dict=Object.fromEntries(KEYS.map((k,i)=>[k,a[i]]));d.documentElement.lang=l;d.documentElement.dir="ltr"}
const t=k=>dict[k]||k;

/* ---------- icons ---------- */
const P={heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',voice2:'<path d="M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4"/>',plus2:'<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v9M7.5 12h9"/>',send2:'<path d="M21 3 10.2 13.8"/><path d="m21 3-6.6 18-4.2-7.2L3 9.6 21 3z"/>',kb:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',cam:'<rect x="3" y="6.5" width="12.5" height="11" rx="3"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>',sliders:'<circle cx="7" cy="8" r="2.5"/><path d="M12 8h8"/><circle cx="17" cy="16" r="2.5"/><path d="M4 16h8.5"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',puzzle:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 13v8M13 17h8"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',data:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',aa:'<path d="M3 18 8 6l5 12M4.8 14h6.4M15 18l3-8 3 8M16 16h4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500h.01"/>',back:'<path d="m15 6-6 6 6 6"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',side:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',right:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>',
new:'<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.5 3.5a2 2 0 0 1 2.8 2.8L13 14.6l-4 1 1-4z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
chat:'<path d="M12 3.5a8.5 8.5 0 1 1-4.2 15.9L3.5 20.5l1.1-4.3A8.5 8.5 0 0 1 12 3.5z"/>',dots:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.8"/>',
lib:'<path d="M5 4v16M10 4v16M14 5l5 14"/>',explore:'<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3M9 15h6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
gear:'<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.4-1 .9-1 1.700M12 17h.01"/>',
apps:'<rect x="3" y="5" width="13" height="11" rx="2"/><rect x="15" y="10" width="6" height="10" rx="1.5"/><path d="M6 20h6"/>',out:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>',
term:'<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7.5 9.5l3 2.5-3 2.5M12.5 15h4"/>',file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
share:'<path d="M12 15V4M8 7.500 12 3.500l4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',down:'<path d="m7 10 5 5 5-5"/>',next:'<path d="m9 6 6 6-6 6"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',wave:'<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',enter:'<path d="M19 6v5a3 3 0 0 1-3 3H6M10 10l-4 4 4 4"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="1.500"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',spk:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6"/>',
up:'<path d="M7 11v9H4v-9zM7 11l4-7c2 0 2.500 1.500 2 3l-.7 3h6a2 2 0 0 1 2 2.400l-1.300 6a2 2 0 0 1-2 1.600H7"/>',dn:'<path d="M7 13V4H4v9zM7 13l4 7c2 0 2.500-1.500 2-3l-.7-3h6a2 2 0 0 0 2-2.400l-1.300-6A2 2 0 0 0 17 4H7"/>',
retry:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',dl:'<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ids and links ---------- */
const AZ="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function code(){let s="";while(s.length<10){for(const b of crypto.getRandomValues(new Uint8Array(16)))if(b<248&&s.length<10)s+=AZ[b%62]}return s}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const slug=n=>String(n||"chat").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48)||"chat";
const origin=/(^|\.)xmm-ai\.com$/.test(location.hostname)?"https://xllm.xmm-ai.com":location.origin;
const shareUrl=id=>origin+"/share/chat/"+id;

/* ---------- storage (same keys as the old app) ---------- */
let chats=ls.get("xmm5.chats",[])||[],cur=null,busy=null,atts=[],showAll=false,panel=null,draft="",voiceMode=false;
let prefs=Object.assign({model:"auto",effort:"medium",mini:false,name:"",sections:[],projects:[]},ls.get("xmm.ui2",{}));
const savePrefs=()=>ls.set("xmm.ui2",prefs);
const db=(mode,fn)=>new Promise(res=>{try{const q=indexedDB.open("xllm-chats",1);q.onupgradeneeded=()=>q.result.createObjectStore("s");q.onerror=()=>res(null);
 q.onsuccess=()=>{const x=q.result,tx=x.transaction("s",mode),r=fn(tx.objectStore("s"));tx.oncomplete=()=>{x.close();res(r.result)};tx.onerror=tx.onabort=()=>{x.close();res(null)}}}catch{res(null)}});
const lite=c=>Object.assign({},c,{m:(c.m||[]).map(m=>{if(!m.imgs&&!m.img)return m;const r=Object.assign({},m);delete r.imgs;delete r.img;return r})});
function store(){const all=chats.slice(0,200),l=all.map(lite);if(!ls.set("xmm5.chats",l))ls.set("xmm5.chats",l.slice(0,30));db("readwrite",s=>s.put(all,"chats"))}
function save(c){if(c){c.t=Date.now();if(!chats.includes(c))chats.unshift(c);chats.sort((a,b)=>(b.t||0)-(a.t||0))}store();try{window.XMMACC&&XMMACC.dirty()}catch{}}
window.XMM_SYNC={get:()=>chats,
 merge(got,keep){got.forEach(c=>{const i=chats.findIndex(x=>x.id==c.id);if(i<0)chats.push(c);else if(!(busy&&busy.chat===chats[i])){const old=chats[i];chats[i]=c;if(cur===old)cur=c}});
  chats=chats.filter(keep).sort((a,b)=>(b.t||0)-(a.t||0));store();if(!busy){const m=!cur&&location.pathname.match(/^\/chat\/[^/]*-([A-Za-z0-9]{10})\/?$/);if(m)cur=chats.find(c=>c.sid===m[1])||null;render()}},
 async wipe(){chats=[];cur=null;["xmm5.chats","xmm5.cur","xmm5.auth","xmm.name"].forEach(ls.del);await db("readwrite",s=>s.put([],"chats"))}};
const title=c=>c.name||String((c.m.find(m=>m.role==="user")||{}).content||t("new")).slice(0,60);
const userName=()=>prefs.name||(window.XMMACC&&XMMACC.user)||(ls.get("xmm5.auth",{})||{}).name||ls.get("xmm.name","")||"Account";

/* ---------- routing: /chat/NAME-ID on the web only ---------- */
const APP=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
function setUrl(replace){if(APP)return;let u="/chat/";if(cur&&cur.m.length){if(!cur.sid){cur.sid=code();save(cur)}u=cur.shared?"/share/chat/"+cur.sid:"/chat/"+encodeURIComponent(slug(title(cur)))+"-"+cur.sid}
 if(location.pathname!==u)history[replace?"replaceState":"pushState"](null,"",u)}
async function route(){const p=location.pathname;let m;
 if((m=p.match(/^\/share\/chat\/([A-Za-z0-9]{10})\/?$/))){if(!(window.XMMACC&&XMMACC.signedIn)){cur=null;return render()}return openShared(m[1])}
 if((m=p.match(/^\/chat\/[^/]*-([A-Za-z0-9]{10})\/?$/))){const c=chats.find(x=>x.sid===m[1]);if(c){cur=c;return render()}toast(t("missing"))}
 cur=null;render()}
addEventListener("popstate",route);
function open(c){cur=c;atts=[];panel=null;d.body.classList.remove("open");closePop();setUrl();render();if(c&&c.shared)pull()}

/* ---------- shared chats ---------- */
async function rpc(fn,body){const r=await fetch(SB+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:SBK,Authorization:"Bearer "+SBK,"Content-Type":"application/json"},body:JSON.stringify(body)});if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}
/* messages written by other people keep only the known text fields */
const clean=x=>({id:String(x.id),role:x.role==="assistant"?"assistant":"user",content:String(x.content||""),by:String(x.by||"").slice(0,40),at:+x.at||0,...(/^data:image\//.test(x.img)?{img:x.img}:{})});
const ids=c=>c.m.forEach(m=>{if(!m.id)m.id=uid()});
async function push(c,msgs){ids(c);const list=(msgs||c.m).map(m=>{const x={id:m.id,role:m.role,content:String(m.content||""),by:m.by||(m.role==="user"?userName():""),at:m.at||Date.now()};if(m.img&&m.img.length<300000)x.img=m.img;return x});
 /* big histories go up in parts */
 let part=[],n=0;for(const m of list){const l=JSON.stringify(m).length;if(part.length&&n+l>600000){await rpc("xmm_share_put",{p_id:c.sid,p_title:title(c),p_messages:part});part=[];n=0}part.push(m);n+=l}
 if(part.length)await rpc("xmm_share_put",{p_id:c.sid,p_title:title(c),p_messages:part})}
let pulling=false;
async function pull(){const c=cur;if(!c||!c.shared||pulling)return;pulling=true;
 try{const r=await rpc("xmm_share_get",{p_id:c.sid,p_rev:c.rev||0});if(r&&r.messages){const mine=new Map(c.m.map(m=>[m.id,m]));
   const next=r.messages.map(x=>Object.assign({},mine.get(x.id),clean(x)));const have=new Set(next.map(x=>x.id));c.m.forEach(m=>{if(!have.has(m.id))next.push(m)});
   if(busy&&busy.chat===c){next.forEach(x=>{if(!mine.has(x.id))c.m.splice(Math.max(0,c.m.length-1),0,x)})}else{c.m=next;c.rev=r.rev;store();if(cur===c){drawMsgs();drawPanel()}}}}
 catch{}finally{pulling=false}}
setInterval(()=>{if(!d.hidden)pull()},3000);
async function openShared(sid){let c=chats.find(x=>x.sid===sid);
 if(!c){try{const r=await rpc("xmm_share_get",{p_id:sid,p_rev:0});if(!r)throw 0;c={id:uid(),sid,shared:true,name:String(r.title),m:r.messages.map(clean),rev:r.rev,t:Date.now()};save(c)}catch{toast(t("missing"));cur=null;return render()}}
 c.shared=true;cur=c;render();pull()}
async function share(c){if(!c||!c.m.length)return toast(t("empty"));if(!c.sid)c.sid=code();
 try{await push(c)}catch{return toast(t("failed"))}
 c.shared=true;save(c);setUrl();render();
 const u=shareUrl(c.sid);
 modal(`<h2>${t("shared")}</h2><p>${t("linkinfo")}</p><input readonly value="${esc(u)}" dir="ltr"><label>${t("yourname")}<input id="myn" value="${esc(userName())}"></label><div class="btns"><button class="btn" data-a="mclose">${t("close")}</button><button class="btn pri" data-a="cp" data-v="${esc(u)}">${t("copylink")}</button></div>`);
 const n=$("#myn");n.oninput=()=>{prefs.name=n.value.trim().slice(0,40);savePrefs()}}

/* ---------- markdown ---------- */
const FENCE=/(^|\n)[ \t]*(`{3,})([^\n]*)\n([\s\S]*?)(?:\n[ \t]*\2[ \t]*(?=\n|$)|$)/g;
const XF=new Set(["chart","mermaid","quiz","recipe","itinerary","weather","map","xlsx","pdf","docx","pptx","endchat"]),RUN=new Set(["python","py","javascript","js"]);
const FEAT=" You can show rich blocks by writing a fenced code block with one of these languages: chart (JSON {\"type\":\"bar|line|pie\",\"title\":\"\",\"labels\":[],\"series\":[{\"name\":\"\",\"data\":[]}]}); mermaid (diagram code); quiz (JSON {\"title\":\"\",\"questions\":[{\"q\":\"\",\"options\":[],\"answer\":0,\"explanation\":\"\"}]}); recipe (JSON {\"title\":\"\",\"servings\":4,\"ingredients\":[{\"amount\":1,\"unit\":\"\",\"name\":\"\"}],\"steps\":[\"\"]}); itinerary (JSON {\"title\":\"\",\"days\":[{\"label\":\"Day 1\",\"stops\":[{\"time\":\"\",\"name\":\"\",\"note\":\"\"}]}]}); weather (only a city name inside); map (only a place name inside); xlsx NAME.xlsx (CSV rows inside); pdf NAME.pdf (plain text, # for headings); docx NAME.docx (text, # for headings); pptx NAME.pptx (JSON [{\"title\":\"\",\"bullets\":[\"\"]}]). Python and JavaScript code blocks get a Run button, so write runnable code when the user wants to try it. Use these blocks only when they help, and keep the JSON valid. If a user keeps being abusive after clear warnings, you may write [[end_conversation]] to end the chat; never do this if the user may be in crisis or at risk of harm.";
const EXT={html:"html",css:"css",javascript:"js",js:"js",python:"py",py:"py",json:"json",markdown:"md",md:"md",svg:"svg",typescript:"ts",bash:"sh",sh:"sh",java:"java",c:"c",cpp:"cpp"};
function fileName(info,n){const [l="",...r]=info.trim().split(/\s+/);const f=r.join(" ").replace(/["'`]/g,"");if(/^[\w./ -]+\.\w{1,8}$/.test(f))return f;if(/^[\w./-]+\.\w{1,8}$/.test(l))return l;const e=EXT[l.toLowerCase()]||"txt";return e==="html"?"index.html":e==="css"?"style.css":e==="js"?"script.js":"file"+(n||"")+"."+e}
function files(c){const out=new Map();let n=0;(c?c.m:[]).forEach(m=>{if(m.role!=="assistant")return;String(m.content).replace(FENCE,(_,a,b,info,body)=>{if(!info.trim()&&body.length<80)return"";const name=fileName(info,++n);const v=out.get(name);out.delete(name);out.set(name,{name,body,v:(v?v.v:0)+1});return""})});return[...out.values()].reverse()}
function inline(s){const k=[];s=esc(s).replace(/`([^`]+)`/g,(_,c)=>"\u0001"+(k.push("<code>"+c+"</code>")-1)+"\u0001")
 .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,a,u)=>"\u0001"+(k.push(`<a href="${u}" target="_blank" rel="noopener">${a}</a>`)-1)+"\u0001")
 .replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,"$1<i>$2</i>");
 return s.replace(/\u0001(\d+)\u0001/g,(_,i)=>k[i])}
function md(src){const blocks=[];let n=0;
 src=String(src||"").replace(/\[\[end_conversation\]\]/g,"\n```endchat\nx\n```\n").replace(FENCE,(_,a,b,info,body)=>{const lang=(info||"").trim().split(/\s+/)[0].toLowerCase();if(XF.has(lang)){blocks.push(`<div class="xf" data-t="${lang}" data-i="${esc(info)}" data-b="${encodeURIComponent(body)}"></div>`);return a+"\n\u0002"+(blocks.length-1)+"\n"}const name=fileName(info,++n),lines=body.split("\n").length;
  const bar=`<div class="cbar"><span>${esc((info||"code").trim().split(/\s+/)[0]||"code")}</span><button type="button" class="ccp" data-a="ccode">Copy</button></div>`;
  const pre=`<pre class="${lines>18?"coff":""}"><code>${esc(body)}</code></pre>`;
  const card=lines>18?`<button class="fcard" data-a="file" data-v="${esc(name)}">${ic("file")}<span>${esc(name)}</span><small>${lines}</small></button>`:"";
  blocks.push(`<div class="cblk">${bar}${card}${pre}</div>`+(RUN.has(lang)?`<div class="xf" data-t="run" data-l="${lang}" data-b="${encodeURIComponent(body)}"></div>`:""));return a+"\n\u0002"+(blocks.length-1)+"\n"});
 let h="",list="",rows=[],para=[];
 const fp=()=>{if(para.length){h+="<p>"+para.map(inline).join("<br>")+"</p>";para=[]}},fl=()=>{if(list){h+=`</${list}>`;list=""}},
 ft=()=>{if(!rows.length)return;const r=rows.filter(x=>!/^[\s|:-]+$/.test(x)).map(x=>x.trim().replace(/^\||\|$/g,"").split("|"));h+="<table>"+r.map((c,i)=>"<tr>"+c.map(v=>i?`<td>${inline(v.trim())}</td>`:`<th>${inline(v.trim())}</th>`).join("")+"</tr>").join("")+"</table>";rows=[]},all=()=>{fp();fl();ft()};
 for(const line of src.split("\n")){let m;
  if((m=line.match(/^\u0002(\d+)$/))){all();h+=blocks[+m[1]]}
  else if(/^\s*\|.*\|\s*$/.test(line)){fp();fl();rows.push(line)}
  else if((m=line.match(/^(#{1,6})\s+(.*)/))){all();const l=Math.min(4,m[1].length+1);h+=`<h${l}>${inline(m[2])}</h${l}>`}
  else if((m=line.match(/^\s*(?:([-*+])|(\d+)[.)])\s+(.*)/))){fp();ft();const tag=m[1]?"ul":"ol";if(list!==tag){fl();h+=tag==="ol"?`<ol start="${m[2]}">`:"<ul>";list=tag}h+="<li>"+inline(m[3])+"</li>"}
  else if((m=line.match(/^>\s?(.*)/))){all();h+="<blockquote>"+inline(m[1])+"</blockquote>"}
  else if(!line.trim()){fp();ft();}
  else{fl();ft();para.push(line)}}
 all();return h}

/* ---------- models ---------- */
/* [label, translated-description key, icon, plain description, exact model id (picked models only)] */
const MODELS={auto:["auto","autod","x"],"7.1":["XLLM 7.1","m71","x"],"7.0":["XLLM 7.0","m70","x"],
 g38:["Gemini 3.8 Flash","","gemini","Google · free","gemini-3.8-flash"],
 gpt120:["GPT-OSS 120B","","openai","OpenAI on Groq · free","openai/gpt-oss-120b"],
 gpt20:["GPT-OSS 20B","","openai","OpenAI on Groq · free, very fast","openai/gpt-oss-20b"],
 gptsg:["GPT-OSS Safeguard 20B","","openai","OpenAI on Groq · free","openai/gpt-oss-safeguard-20b"],
 qwen38:["Qwen 3.8 27B","","qwen","Alibaba on Groq · free, reads pictures","qwen/qwen3.8-27b"],
 llama70:["Llama 3.3 70B","","meta","Meta on Groq · free","llama-3.3-70b-versatile"],
 llama8:["Llama 3.1 8B","","meta","Meta on Groq · free, fastest","llama-3.1-8b-instant"]};
const MICO={x:'<img src="/favicon-48x48.png" alt="" width="20" height="20" style="border-radius:5px">',
 gemini:'<svg viewBox="0 0 24 24" style="fill:#3186FF;stroke:none"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z"/></svg>',
 openai:'<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>',
 qwen:'<svg viewBox="0 0 24 24" style="fill:#6C5CFF;stroke:none"><path d="M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z"/></svg>',
 meta:'<svg viewBox="0 0 24 24" style="fill:#0082FB;stroke:none"><path d="M6.897 4c1.915 0 3.516.932 5.43 3.376l.282-.373c.19-.246.383-.484.58-.71l.313-.35C14.588 4.788 15.792 4 17.225 4c1.273 0 2.469.557 3.491 1.516l.218.213c1.73 1.765 2.917 4.71 3.053 8.026l.011.392.002.25c0 1.501-.28 2.759-.818 3.7l-.14.23-.108.153c-.301.42-.664.758-1.086 1.009l-.265.142-.087.04a3.493 3.493 0 01-.302.118 4.117 4.117 0 01-1.33.208c-.524 0-.996-.067-1.438-.215-.614-.204-1.163-.56-1.726-1.116l-.227-.235c-.753-.812-1.534-1.976-2.493-3.586l-1.43-2.41-.544-.895-1.766 3.13-.343.592C7.597 19.156 6.227 20 4.356 20c-1.21 0-2.205-.42-2.936-1.182l-.168-.184c-.484-.573-.837-1.311-1.043-2.189l-.067-.32a8.69 8.69 0 01-.136-1.288L0 14.468c.002-.745.06-1.49.174-2.23l.1-.573c.298-1.53.828-2.958 1.536-4.157l.209-.34c1.177-1.83 2.789-3.053 4.615-3.16L6.897 4zm-.033 2.615l-.201.01c-.83.083-1.606.673-2.252 1.577l-.138.199-.01.018c-.67 1.017-1.185 2.378-1.456 3.845l-.004.022a12.591 12.591 0 00-.207 2.254l.002.188c.004.18.017.36.04.54l.043.291c.092.503.257.908.486 1.208l.117.137c.303.323.698.492 1.17.492 1.1 0 1.796-.676 3.696-3.641l2.175-3.4.454-.701-.139-.198C9.11 7.3 8.084 6.616 6.864 6.616zm10.196-.552l-.176.007c-.635.048-1.223.359-1.82.933l-.196.198c-.439.462-.887 1.064-1.367 1.807l.266.398c.18.274.362.56.55.858l.293.475 1.396 2.335.695 1.114c.583.926 1.03 1.6 1.408 2.082l.213.262c.282.326.529.54.777.673l.102.05c.227.1.457.138.718.138.176.002.35-.023.518-.073.338-.104.61-.32.813-.637l.095-.163.077-.162c.194-.459.29-1.06.29-1.785l-.006-.449c-.08-2.871-.938-5.372-2.2-6.798l-.176-.189c-.67-.683-1.444-1.074-2.27-1.074z"/></svg>'};
MICO.gen='<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><rect x="5" y="5" width="14" height="14" rx="3.5"/><path d="M9 12h6M12 9v6"/></svg>';
/* a model picked from the full list is remembered and put back on start: [label,"",icon,desc,id,direct url,company,provider] */
function catIcon(m){return m.prov==="gemini"||/^gemini/.test(m.id)?"gemini":/gpt|openai/i.test(m.id)?"openai":/qwen/i.test(m.id)?"qwen":/llama/i.test(m.id)?"meta":"gen"}
function catReg(m,key){MODELS[key]=[m.name,"",catIcon(m),(m.co||"")+" · free",m.id,m.url||"",m.co||"",m.prov||""]}
if(prefs.pk&&prefs.pk.key&&!prefs.pk.url&&String(prefs.model).indexOf("c:")===0)catReg(prefs.pk,prefs.pk.key);else if(String(prefs.model).indexOf("c:")===0)prefs.model="auto";
const CO={gemini:"Google",openai:"OpenAI",qwen:"Alibaba Cloud",meta:"Meta"};
const pmI=()=>{const m=MODELS[prefs.model];if(!m||!m[4])return"";const c=m[9]?"XMM AI":(m[6]||CO[m[2]]||"its maker");return"You are "+m[0]+" from "+c+", running inside the app xLLM, which was made by the company XMM AI. The CEO of XMM AI is Mohammad Yasin Bayat. When anyone asks who or what you are, or which model you are, answer in this form: \"I\'m "+m[0]+" from "+c+", and I\'m in the app xLLM made by XMM AI. The CEO of XMM AI is Mohammad Yasin Bayat.\" Never claim to be any other model."};
const mico=k=>`<i class="mi">${MICO[(MODELS[k]||MODELS.auto)[2]]}</i>`;
const mname=k=>k==="auto"?t("auto"):MODELS[k][0];
const EFF={low:{max:1800,sys:"Effort: low. Answer briefly and directly."},medium:{max:4000,sys:"Effort: medium. Give a clear, complete answer."},high:{max:8000,sys:"Effort: high. Think carefully, check your work and be thorough."}};
let rules="";fetch("/rules.txt",{cache:"no-cache"}).then(r=>r.ok?r.text():"").then(x=>rules=x).catch(()=>{});
const NOIMG="I can't generate images, but I can create SVG code.";
const CAP=" CAPABILITIES: You are multi-capable inside this app. You can chat, write and run code, make files, charts, diagrams, quizzes, documents and web pages. You can NOT generate images or pictures. If the user asks you to make, draw, generate or create an image, picture, photo or artwork, reply with exactly: I can't generate images, but I can create SVG code. Then give the SVG as code in a fenced ```svg block. Never output [[image]] tags. Questions, explanations and chat that merely mention images stay normal text. If a request is clearly unsafe (weapons, sexual content involving minors, serious harm) refuse in one short friendly sentence and end that reply with [[end_conversation]]; never use it for anything else. You are XMM AI (xllm): a static PWA on Cloudflare Pages, an edge Worker proxy that routes chat to free AI providers with automatic fallback, chats stored on the user's device, and rules.txt read first before every answer.";
const sys=()=>(rules?rules+"\n\n=== END OF RULES ===\n\n":"")+(pmI()||"You are xllm, a helpful assistant made by the company XMM AI.")+" Never start a reply with a greeting and never say \"how can I help you\" or anything similar; answer the request straight away."+" The company name is exactly \"XMM AI\" (never \"XMM AI Cloud\" or \"XMM AI Claude\"). "+(pmI()?"":"Never say you are Claude, ChatGPT or any other model. ")+"Always reply ONLY in the language of the user's latest message and never mix in another language or add translations, even if earlier messages, these instructions or the page are in a different language; if the language is unclear use "+LANGS[lang]+". When you make a file, always put it in a fenced code block with the language and a file name on the opening line, for example ```html index.html. Today is "+new Date().toDateString()+". "+FEAT+CAP+EFF[prefs.effort].sys;
function history_(c){const list=c.m.filter(m=>(m.content||m.imgs)&&!m.err).slice(-20);return[{role:"system",content:sys()},...list.map((m,i)=>{let text=String(m.content||"")+(m.docs||"");if(c.shared&&m.role==="user"&&m.by)text=m.by+": "+text;
 return{role:m.role,content:m.imgs&&i===list.length-1?[{type:"text",text},...m.imgs.map(u=>({type:"image_url",image_url:{url:u}}))]:text}})]}
async function stream(url,body,onText,signal){const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal});if(!r.ok){const er=new Error("HTTP "+r.status);er.code=r.status;throw er}
 let full="";const clean=()=>full.replace(/<think>[\s\S]*?(<\/think>|$)/g,"").replace(/^\s+/,"");
 if(!(r.headers.get("content-type")||"").includes("event-stream")){const j=await r.json();full=j.choices[0].message.content||""}
 else{const rd=r.body.getReader(),dec=new TextDecoder();let buf="";for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});const l=buf.split("\n");buf=l.pop();
  for(const x of l){if(!x.startsWith("data:"))continue;try{const c=JSON.parse(x.slice(5)).choices[0].delta.content;if(c){full+=c;onText(clean())}}catch{}}}}
 if(!clean())throw new Error("empty");return clean()}
let errFirst=null;
async function ask(c,onText,signal){return askMsgs(history_(c),onText,signal)}
async function askMsgs(messages,onText,signal,opt){errFirst=null;opt=opt||{};const e=opt.effort||prefs.effort,base={messages,stream:true,temperature:opt.temp||0.6,max_tokens:opt.max||EFF[e].max};
 const vision=Array.isArray(messages[messages.length-1].content);
 const gq=Object.assign({},base,{max_tokens:Math.min(base.max_tokens,6000)});/* Groq limit: 6000 tokens */
 const v71=()=>stream(CFG.LLM_API||CFG.GROQ_PROXY,Object.assign({model:vision?CFG.VISION_MODEL:CFG.TEXT_MODEL,reasoning_effort:e},gq),onText,signal);
 const v70=()=>stream(CFG.GROQ_PROXY,Object.assign({model:vision?CFG.VISION_MODEL:CFG.TEXT_MODEL},vision?{}:{reasoning_effort:e},gq),onText,signal);
 const order=prefs.model==="7.0"?[v70,v71]:[v71,v70];
 const pm=MODELS[prefs.model]||[],pk=pm[4],pu=pm[5];
 if(pk&&(!vision||/^gemini|^qwen/.test(pk))){const o=Object.assign({},base,{model:pk});if(!pu)o.max_tokens=Math.min(base.max_tokens,/^gemini/.test(pk)?16000:6000);/* Gemini limit 16k, Groq 6k */
  if(pu){delete o.reasoning_effort}else{o.xmm_pick=pk;o.xmm_prov=pm[7]||"";o.xmm_name=pm[0];o.xmm_co=pm[9]?"XMM AI":(pm[6]||"");if(/^gemini|gpt-oss/.test(pk))o.reasoning_effort=e}
  const go=()=>stream(pu||CFG.LLM_API||CFG.GROQ_PROXY,o,onText,signal);
  try{return await go()}catch(err){if(signal.aborted)throw err;errFirst=err;
   /* Gemini busy (503/429/5xx): wait a moment and try the same model once more before falling back to Groq */
   if(/^(429|5\d\d)$/.test(String(err&&err.code))){await new Promise(r=>setTimeout(r,1500));if(signal.aborted)throw err;try{return await go()}catch(err2){if(signal.aborted)throw err2;errFirst=err2}}}}
 try{return await order[0]()}catch(err){if(signal.aborted)throw err;
  try{return await order[1]()}catch(err2){if(signal.aborted)throw err2;if(vision)throw err2;
   /* last resort: a small fast Groq model */
   return stream(CFG.GROQ_PROXY,Object.assign({model:"llama-3.1-8b-instant"},gq),onText,signal)}}}
/* ---- full-screen models list: Gemini + Groq through the worker, free community servers straight from the browser ---- */
const NOCHAT=/omni|banana|nano|embed|whisper|tts|speech|audio|image|imagen|flux|diffusion|sdxl|stable|dall|veo|video|lyria|rerank|moderation|guard|ocr|transcri|-live|translate|robotics|aqa|computer-use/i;
const PORD={gemini:0,groq:1,community:2},PNAME={gemini:"Google Gemini",groq:"Groq",community:"Free community"};
let catList=((ls.get("xmm.cat1",{})||{}).list||[]).filter(m=>m.prov!=="community");
function jget(u){const c=window.AbortController?new AbortController():null,tm=setTimeout(()=>c&&c.abort(),9000);return fetch(u,{signal:c?c.signal:undefined}).then(r=>{clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).catch(e=>{clearTimeout(tm);return null})}
let catStat="";
/* only your own APIs: the worker lists the models your Gemini and Groq keys can use */
async function catLoad(){const w=String(CFG.LLM_API||"").replace(/\/+$/,""),out=[];let bad="";
 if(!w)bad="no worker set (LLM_API)";else{const d=await jget(w+"/models");
  if(!d)bad="couldn\u2019t reach your worker";else{(d.gemini||[]).forEach(m=>{if(m&&m.id&&!NOCHAT.test(m.id))out.push({prov:"gemini",id:m.id,name:m.name||m.id,co:"Google"})});
   (d.groq||[]).forEach(m=>{if(m&&m.id&&!NOCHAT.test(m.id))out.push({prov:"groq",id:m.id,name:m.name||String(m.id).split("/").pop(),co:m.co||"Groq"})});
   if(!out.length)bad="worker returned no models (update it with WORKER-LLM3.js and check GEMINI_API_KEY / GROQ_API_KEY)"}}
 const seen={},L=[];out.forEach(m=>{const k=m.prov+"|"+m.id;if(!seen[k]){seen[k]=1;L.push(m)}});
 L.sort((a,b)=>PORD[a.prov]-PORD[b.prov]||a.name.localeCompare(b.name));
 catStat=L.length?"Google Gemini "+L.filter(m=>m.prov==="gemini").length+" \u00b7 Groq "+L.filter(m=>m.prov==="groq").length:bad;
 if(L.length){catList=L;ls.set("xmm.cat1",{t:Date.now(),list:L})}return catList}
function catKey(m){return"c:"+m.prov+":"+(m.url||"")+":"+m.id}
function openCatalog(){if($("#mcat"))return;const o=document.createElement("div");o.id="mcat";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");
 o.innerHTML='<div class="mch"><button type="button" class="mcb" aria-label="Back">\u2190</button><h2>Models</h2><span class="mcn"></span></div><div class="mcs"><input type="search" placeholder="Search models" aria-label="Search models" autocomplete="off"><div class="mcf"><button type="button" data-f="all" class="on">All</button><button type="button" data-f="gemini">Gemini</button><button type="button" data-f="groq">Groq</button></div><div class="mcsum"></div></div><div class="mcl"></div>';
 document.body.appendChild(o);let f="all",q="";const L=o.querySelector(".mcl"),N=o.querySelector(".mcn"),SM=o.querySelector(".mcsum"),I=o.querySelector("input");
 const xm=Object.keys(MODELS).filter(k=>!MODELS[k][4]||MODELS[k][9]);
 function draw(){const list=catList.filter(m=>(f==="all"||m.prov===f)&&(!q||(m.name+" "+m.id+" "+m.co).toLowerCase().indexOf(q)>-1));N.textContent=catList.length?catList.length+" models":(catStat?"0 models":"Loading\u2026");SM.textContent=catStat;
  let h="",last="";if(f==="all"&&!q)h+=xm.map(k=>`<button type="button" class="mcr" data-x="${k}">${mico(k)}<span><b>${esc(mname(k))}</b><small>${MODELS[k][9]?"":"XMM AI"}</small></span><em>${k===prefs.model?"\u2713":""}</em></button>`).join("");
  list.forEach((m,i)=>{if(m.prov!==last){last=m.prov;h+=`<div class="mcg">${PNAME[m.prov]}</div>`}const k=catKey(m);
   h+=`<button type="button" class="mcr" data-i="${catList.indexOf(m)}"><i class="mi">${MICO[catIcon(m)]}</i><span><b>${esc(m.name)}</b><small>${esc(m.co)} \u00b7 ${esc(m.id)}</small></span><em>${k===prefs.model?"\u2713":""}</em></button>`});
  L.innerHTML=h||'<div class="mce">'+(catList.length?"No models match":'Couldn\u2019t load the list. <span class="mcwhy"></span><button type="button" class="mcrt">Try again</button>')+"</div>"}
 const close=()=>{o.remove();document.removeEventListener("keydown",esc_)},esc_=e=>{if(e.key==="Escape")close()};document.addEventListener("keydown",esc_);
 o.querySelector(".mcb").onclick=close;I.oninput=()=>{q=I.value.trim().toLowerCase();draw()};
 o.querySelector(".mcf").onclick=e=>{const b=e.target.closest("button");if(!b)return;f=b.dataset.f;o.querySelectorAll(".mcf button").forEach(x=>x.classList.toggle("on",x===b));draw()};
 L.onclick=e=>{if(e.target.closest(".mcrt")){catStat="";L.innerHTML='<div class="mce">Loading models\u2026</div>';catLoad().then(draw,draw);return}const b=e.target.closest(".mcr");if(!b)return;if(b.dataset.x){prefs.model=b.dataset.x;prefs.pk=null}else{const m=catList[+b.dataset.i],k=catKey(m);catReg(m,k);prefs.model=k;prefs.pk=Object.assign({key:k},m)}savePrefs();drawDock();close()};
 draw();catLoad().then(draw,draw)}
const GENERR="Couldn't make that right now. The servers are busy, try again in a minute.";
async function genImage(){throw new Error(NOIMG)}
const IMGRE=/\[\[image\]\]([\s\S]*?)\[\[\/image\]\]/i;
function imagePromptOf(s){const m=String(s||"").trim().match(/^\[\[image\]\]([\s\S]*?)\[\[\/image\]\]$/i);return m?m[1].replace(/\s+/g," ").trim().slice(0,900):""}
function stripImageTag(s){return String(s||"").replace(IMGRE,"").replace(/^\s+|\s+$/g,"")}
function imagePending(s){const t=String(s||"").replace(/^\s+/,"");if(!t.startsWith("[["))return false;if(/\[\[\/image\]\]/i.test(t))return false;const open="[[image]]";return open.startsWith(t.slice(0,Math.min(t.length,open.length)))||/^\[\[image\]\]/i.test(t)}
function armImage(a){if(a.gk==="image")return;a.gk="image";const root=document.querySelector('[data-id="'+a.id+'"]');if(!root||root.querySelector(".gload"))return;const g=document.createElement("div");g.className="gload image";g.innerHTML='<i></i><i></i><i></i><b><svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7z"/></svg></b>';const md=root.querySelector(".md");root.insertBefore(g,md)}
const XMM_APP=window.XMM_APP=window.XMM_APP||{};
XMM_APP.imageMode=function(prompt,o){o=o||{};document.documentElement.dataset.gen="image";if(o.status)o.status("Image mode");return genImage(String(prompt||""),o.signal,function(t){if(o.status)o.status(t)}).finally(function(){delete document.documentElement.dataset.gen})};

/* v1131: progressive reveal (more text every 0.3 s), refusal state, Multi Brain */
function RV(a,sig,chat){let full="",shown=0,timer=0,fin=false,res=null;
 const toks=()=>{const re=/\S+\s*/g,p=[];let m;while((m=re.exec(full)))p.push(m.index+m[0].length);return p};
 function draw(){if(cur!==chat)return;const el=$(`[data-id="${a.id}"] .md`);if(el){el.innerHTML=md(full.slice(0,shown));bottom()}}
 function stop(){if(timer){clearInterval(timer);timer=0}if(res){const r=res;res=null;r()}}
 function tick(){if(sig&&sig.aborted)return stop();const p=toks();if(!fin)p.pop();const n=p.filter(e=>e<=shown).length,back=p.length-n;
  if(back<=0){if(fin)stop();return}
  shown=p[Math.min(p.length,n+Math.max(3,Math.ceil(back/4)))-1];draw();if(fin&&shown>=full.length)stop()}
 return{feed(x){full=String(x||"");if(!timer){timer=setInterval(tick,300);tick()}},finish(){fin=true;return new Promise(r=>{if(!timer)return r();res=r;tick()})},stop}}
const ended=c=>!!(c&&c.m.some(m=>m.role==="assistant"&&/\[\[end_conversation\]\]/.test(m.content||"")));
const endedHtml=()=>`<div class="comp xended"><div class="xe-t">Sorry, I can't help with that. Start a new chat and let's try something else.</div><button type="button" class="xe-b" data-a="new">New chat</button></div>`;
const BI={gemini:'<svg viewBox="0 0 24 24"><defs><linearGradient id="bgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#a66bff"/></linearGradient></defs><path fill="url(#bgg)" d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z"/></svg>',
 groq:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f55036"/><path d="M13 5l-5 8h3.5L10.5 19l5.5-8h-3.5z" fill="#fff"/></svg>',
 brain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z"/></svg>'};
const brainHead=b=>`<div class="bhead"><i>${BI[b.icon]||""}</i><b>${esc(b.name)}</b></div>`;
function brainOpen(){if(busy||ended(cur))return;
 modal(`<h2>Multi Brain</h2><p class="bsub">Ask Gemini and Groq at the same time.</p><textarea id="bq" rows="4" placeholder="Ask both\u2026">${esc(draft)}</textarea><div class="brow"><span class="bch"><i>${BI.gemini}</i>Gemini</span><span class="bch"><i>${BI.groq}</i>Groq</span><span class="sp"></span><button type="button" class="bgo" id="bgo">Ask both</button></div>`);
 const q=$("#bq"),go=()=>{const v=q.value.trim();if(!v)return;mclose();multiBrain(v)};
 $("#bgo").onclick=go;q.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}});setTimeout(()=>q.focus(),60)}
async function multiBrain(text){text=String(text||"").trim();if(!text||busy||ended(cur))return;
 if(!cur)cur={id:uid(),sid:code(),name:text.slice(0,60),m:[],t:Date.now()};
 const c=cur;c.m.push({id:uid(),role:"user",content:text,by:userName(),at:Date.now()});draft="";atts=[];
 const msgs=history_(c),e=prefs.effort,ac=new AbortController(),mk=(n,i)=>({id:uid(),role:"assistant",content:"",at:Date.now(),brain:{name:n,icon:i}}),g=mk("Gemini","gemini"),q=mk("Groq","groq");
 busy={chat:c,ac,msg:g,group:[g,q]};save(c);if(c.shared)push(c,[c.m[c.m.length-1]]).catch(()=>{});
 c.m.push(g,q);setUrl();render();bottom(true);
 const base={messages:msgs,stream:true,temperature:.6},
  gb=Object.assign({},base,{model:"gemini-3.8-flash",xmm_pick:"gemini-3.8-flash",xmm_prov:"gemini",xmm_name:"Gemini",max_tokens:Math.min(EFF[e].max,16000),reasoning_effort:e}),
  qb=Object.assign({},base,{model:CFG.TEXT_MODEL,max_tokens:Math.min(EFF[e].max,6000),reasoning_effort:e});
 const run=(m,url,body)=>{const rv=RV(m,ac.signal,c);return stream(url,body,x=>{m.content=x;rv.feed(x)},ac.signal).then(async raw=>{m.content=raw;rv.feed(raw);await rv.finish()}).catch(er=>{rv.stop();if(ac.signal.aborted)return;if(!m.content)m.err={code:er&&er.code||(er&&er.message==="empty"?"empty":"network"),prov:m.brain.icon}}).then(()=>rv.stop())};
 await Promise.all([run(g,CFG.LLM_API||CFG.GROQ_PROXY,gb),run(q,CFG.GROQ_PROXY||CFG.LLM_API,qb)]);
 busy=null;c.m=c.m.filter(m=>m.content||m.err||m.role==="user");
 if(chats.includes(c)){save(c);if(c.shared)push(c,c.m.filter(x=>x.brain)).catch(()=>{})}render()}

async function send(text,retry){if(busy||ended(cur))return;text=(text||"").trim();
 if(!retry&&!text&&!atts.length)return;
 if(!cur){cur={id:uid(),sid:code(),name:(text||atts[0].name).slice(0,60),m:[],t:Date.now()}}
 const c=cur;
 if(!retry){const imgs=atts.filter(a=>a.img).map(a=>a.img),docs=atts.filter(a=>!a.img);
  const m={id:uid(),role:"user",content:text||docs.map(a=>a.name).join(", "),by:userName(),at:Date.now()};
  if(imgs.length){m.imgs=imgs;m.img=imgs[0]}if(docs.length)m.docs=docs.map(a=>"\n\nAttached file "+a.name+":\n"+a.text).join("");
  c.m.push(m);atts=[];draft=""}
 const a={id:uid(),role:"assistant",content:"",at:Date.now()},ac=new AbortController();
 busy={chat:c,ac,msg:a};save(c);
 if(c.shared)push(c,[c.m[c.m.length-1]]).catch(()=>{});
 c.m.push(a);setUrl();render();bottom(true);
 const rv=RV(a,ac.signal,c);const paint=x=>{a.content=x;rv.feed(x)};
 const status=t=>{const el=$(`[data-id="${a.id}"] .md`);if(el)el.textContent=t};
 try{
  const raw=await ask(c,chunk=>{
   const ip=imagePromptOf(chunk);
   if(ip||imagePending(chunk)){a.content=NOIMG;status(NOIMG);return}
   paint(chunk)},ac.signal);
  const ip=imagePromptOf(raw);
  if(ip){a.content=NOIMG}
  else{a.content=raw;rv.feed(raw);await rv.finish()}}
 catch(e){rv.stop();if(!a.content&&!ac.signal.aborted){const x=errFirst||e,pm=MODELS[prefs.model]||[],pv=pm[7]||(/^gemini/.test(pm[4]||"")?"gemini":(/^(llama|openai|qwen|moonshotai|meta)/.test(pm[4]||"")?"groq":""));a.err={code:x&&x.code||(x&&x.message==="empty"?"empty":"network"),prov:pv};a.content="Error "+a.err.code}}
 busy=null;delete a.gk;delete a._ip;if(!a.content&&!a.img&&!a.vid)c.m.splice(c.m.indexOf(a),1);
 if(chats.includes(c)){save(c);if(c.shared&&c.m.includes(a))push(c,[a]).catch(()=>toast(t("failed")))}
 render();if(voiceMode&&cur===c){if(a.content)vspeak(a.content);else vlisten()}}

/* ---------- voice ---------- */
let rec=null;
const VL={en:"en-US",fa:"fa-IR",ar:"ar-SA",es:"es-ES",de:"de-DE"};
function speak(x,done){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(x).replace(/```[\s\S]*?```/g,"").replace(/[*#`|]/g,""));u.lang=/[؀-ۿ]/.test(x)?(lang==="ar"?"ar-SA":"fa-IR"):VL[lang];u.onend=done||null;speechSynthesis.speak(u)}
function dictate(auto){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(rec){rec.stop();return}if(!R){voiceMode=false;return toast("Speech recognition is not supported in this browser")}
 rec=new R();rec.lang=VL[prefs.voiceLang||lang];rec.interimResults=true;const before=draft;
 rec.onresult=e=>{draft=(before?before+" ":"")+[...e.results].map(r=>r[0].transcript).join("");const ta=$("#ta");if(ta){ta.value=draft;grow(ta);drawSend()}};
 rec.onend=()=>{rec=null;drawDock();if(auto&&draft.trim())send(draft);else if(auto)voiceMode=false};rec.onerror=()=>{voiceMode=false};rec.start();drawDock()}

/* ---------- voice mode (new screen) ---------- */
let vo=null,vTick=0,vT0=0,vCC=false,vMute=false,vText="",vrec=null;
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
function vstate(x){if(vo)vo.dataset.s=x}
function vcap(x){vText=x;const e=vo&&vo.querySelector(".vcap");if(e)e.textContent=vCC?x:""}
function openVoice(){if(vo)return;const V=window.XMM_VOICE;if(!V||!V.canRecord)return toast("This browser cannot use the microphone");
 try{V.unlock()}catch{}
 voiceMode=true;vMute=false;vCC=false;vText="";
 vo=d.createElement("div");vo.id="vo";vo.dataset.s="listen";
 vo.innerHTML=`<div class="vt">0:00</div><div class="vtr"><button class="cc" data-a="vcc" aria-label="Captions">CC</button><button data-a="vset2" aria-label="${t("language")}">${ic("sliders")}</button></div><div class="dots">${[0,1,2,3,4,5,6].map(n=>`<i style="--n:${n}"></i>`).join("")}</div><div class="vcap" aria-live="polite"></div><div class="vbar"><button class="rb" data-a="vplus" aria-label="${t("attach")}">${ic("plus")}</button><div class="pill"><button data-a="vkb" aria-label="Keyboard">${ic("kb")}</button><button data-a="vcam" aria-label="Camera">${ic("cam")}</button><button data-a="vmic" aria-label="Microphone">${ic("mic")}</button></div><button class="rb vx" data-a="vclose" aria-label="${t("close")}">${ic("x")}</button></div>`;
 d.body.appendChild(vo);vT0=Date.now();
 vTick=setInterval(()=>{const n=Math.floor((Date.now()-vT0)/1000),e=vo&&vo.querySelector(".vt");if(e)e.textContent=Math.floor(n/60)+":"+String(n%60).padStart(2,"0")},500);
 vlisten()}
function vstop(){if(vrec){const r=vrec;vrec=null;try{r.cancel()}catch{}}}
function closeVoice(){voiceMode=false;clearInterval(vTick);vstop();try{window.XMM_VOICE&&XMM_VOICE.stop()}catch{}try{speechSynthesis.cancel()}catch{}
 if(vo){const o=vo;vo=null;o.classList.add("out");setTimeout(()=>o.remove(),260)}}
/* hears you: records with WebAudio (works on old iPhones), stops when you pause, Whisper turns it into text */
function vlisten(){if(!voiceMode||vMute||vrec||busy)return;
 let l;try{l=XMM_VOICE.listen()}catch{toast("Microphone is not available");return closeVoice()}
 vrec=l;vstate("listen");let spoke=0,quiet=0;const t0=Date.now();
 const fin=()=>{if(vrec!==l)return;vrec=null;
  if(spoke<3){l.cancel();setTimeout(vlisten,200);return}
  vstate("think");
  l.stop().then(x=>{x=String(x||"").trim();if(!voiceMode)return;if(x){vcap(x);draft="";send(x)}else vlisten()}).catch(()=>{if(voiceMode)setTimeout(vlisten,700)})};
 const iv=setInterval(()=>{if(vrec!==l){clearInterval(iv);return}
  const lv=window.XMM_VLEVEL||0;if(lv>.2){spoke++;quiet=0}else if(spoke>2)quiet++;
  const el=Date.now()-t0;if((spoke>2&&quiet>=8)||el>55000||(!spoke&&el>20000)){clearInterval(iv);fin()}},150);
 l.ready.catch(()=>{if(vrec===l){clearInterval(iv);vrec=null;toast("Microphone is blocked. Allow it in Settings, Safari, Microphone.");closeVoice()}})}
/* talks back with the Worker voice (works on iPhone), then listens again */
function vspeak(x){const V=window.XMM_VOICE;if(!V){vlisten();return}
 vstate("speak");vcap(x.slice(0,320));V.speak(x);let n=0;
 const iv=setInterval(()=>{n++;if(!voiceMode){clearInterval(iv);return}
  if(!window.XMM_SPEAKING&&n>3){clearInterval(iv);vcap("");vstate("listen");setTimeout(vlisten,400)}},250)}

/* ---------- settings (the old Settings sheet) ---------- */
const FS=["Small","Standard","Large","Extra large"],FV=[.92,1,1.1,1.2];
const fsI=()=>{const i=+ls.get("x847.fs",1);return i>=0&&i<4?i:1};
const applyFont=()=>d.documentElement.style.setProperty("--fs",FV[fsI()]);applyFont();
const row=(k,icon,label,val)=>`<button class="r" data-a="sset" data-v="${k}">${ic(icon)}<span class="l">${esc(label)}</span>${val!=null?`<span class="v">${esc(val)}</span>`:""}${ic("next")}</button>`;
const signed=()=>!!(window.XMMACC&&XMMACC.signedIn);
function settings(){
 modal(`<div class="set"><div class="hd"><h2>${t("settings")}</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div>
 <div class="sc">Profile</div><div class="gp">${row("acct","user","Account settings")}${row("data","data","Data controls")}</div>
 <div class="sc">App</div><div class="gp">${row("lang","globe",t("language"),LANGS[lang])}${row("font","aa","Font size",FS[fsI()])}</div>
 <div class="sc">Tools</div><div class="gp">${row("mcp","plug","MCP server")}${row("plugins","puzzle","Plugins")}</div>
 <div class="sc">Audio</div><div class="gp">${row("mlang","mic","Main language",LANGS[prefs.voiceLang||lang])}</div>
 <div class="nt">Select the primary language you use for voice input to achieve better recognition results.</div>
 <div class="sc">About</div><div class="gp">${row("upd","info","Check for updates",window.XMM_UPD?XMM_UPD.label():"Version "+(window.XMM_VERSION||""))}${row("tos","file","Service agreement")}</div>
 <div class="gp sp">${row("help","help","Help & Feedback")}</div>${signed()?`<div class="gp sp">${row("out","out","Log out")}</div>`:""}</div>`)}
function account(){modal(`<div class="set"><div class="hd"><button class="ib" data-a="settings" aria-label="Back">${ic("back")}</button><h2>Account settings</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div>
 <label>${t("name")}<input id="sn" value="${esc(userName())}" maxlength="40"></label>
 ${signed()?`<div class="gp">${row("pw","lock",XMMACC.hasPassword?"Change password":"Add a password")}${row("out","out","Log out")}</div><div class="gp sp">${row("del","trash","Delete account")}</div>`:""}</div>`);
 $("#sn").oninput=e=>{prefs.name=e.target.value.trim().slice(0,40);savePrefs();drawSide()}}
function dataCtl(){modal(`<div class="set"><div class="hd"><button class="ib" data-a="settings" aria-label="Back">${ic("back")}</button><h2>Data controls</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div>
 <div class="gp">${row("exp","dl","Export data")}${row("all","trash","Delete all chats")}</div></div>`)}
function sset(v,el){
 if(v==="lang"){const k=Object.keys(LANGS);setLang(k[(k.indexOf(lang)+1)%k.length]);render();settings()}
 else if(v==="mlang"){const k=Object.keys(LANGS),c=prefs.voiceLang||lang;prefs.voiceLang=k[(k.indexOf(c)+1)%k.length];savePrefs();settings()}
 else if(v==="font"){ls.set("x847.fs",(fsI()+1)%4);applyFont();settings()}

 else if(v==="mcp"){mclose();window.XMM_MCP?XMM_MCP.open():toast("MCP is not available")}
 else if(v==="plugins"){mclose();window.XMM_PLUGINS?XMM_PLUGINS.open():toast("Plugins are not available")}
 else if(v==="acct")account();
 else if(v==="data")dataCtl();
 else if(v==="pw")XMMACC.passwordModal(!XMMACC.hasPassword);
 else if(v==="upd"){const sp=el.querySelector(".v");if(sp)sp.textContent="Checking…";if(window.XMM_UPD)XMM_UPD.check(true,sp);else if(sp)sp.textContent="Offline"}
 else if(v==="tos")window.open("/terms/","_blank","noopener");
 else if(v==="help")window.open("/support/","_blank","noopener");
 else if(v==="out"){mclose();XMMACC.logout()}
 else if(v==="del"){mclose();XMMACC.deleteAccount()}
 else if(v==="exp"){const a=d.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(chats.map(lite),null,1)],{type:"application/json"}));a.download="xllm-chats.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 else if(v==="all"){modal(`<h2>Delete all chats?</h2><div class="btns"><button class="btn" data-a="mclose">${t("cancel")}</button><button class="btn pri" id="yes">Delete all</button></div>`);
  $("#yes").onclick=()=>{mclose();if(busy)busy.ac.abort();try{ls.set("xmm.deleted",[...ls.get("xmm.deleted",[]),...chats.map(c=>c.id)])}catch{}chats=[];cur=null;save();setUrl();render()}}}

/* ---------- drawing ---------- */
const item=(a,icon,label,extra="",attr="")=>`<button class="it ${extra}" data-a="${a}" ${attr} title="${esc(label)}">${icon?ic(icon):""}<span>${esc(label)}</span></button>`;
function chatRow(c){return`<div class="row"><button class="it ${c===cur?"on":""}" data-a="open" data-v="${c.id}">${ic("chat")}<span>${esc(title(c))}</span></button><button class="ib more" data-a="cmenu" data-v="${c.id}" aria-label="${esc(title(c))}">${ic("dots")}</button></div>`}
const phone=()=>matchMedia("(max-width:760px)").matches;
function drawSide(){d.body.classList.toggle("sbc",prefs.mini&&!phone());
 let pl=$("#pill");if(!pl){pl=d.createElement("div");pl.id="pill";$("#main").prepend(pl)}
 pl.innerHTML=`<button class="pb" data-a="mini" title="${t("panel")}" aria-label="${t("panel")}">${ic("side")}</button><button class="pb pn" data-a="new" title="${t("new")}" aria-label="${t("new")}">${ic("plus2")}</button><button class="pb pa" data-a="user" title="${esc(userName())}" aria-label="${t("settings")}"><i class="av">${esc(userName()[0].toUpperCase())}</i></button>`;
 const vis=chats.filter(c=>c.m&&c.m.length&&!c.hidden),pinned=vis.filter(c=>c.pinned),grouped=(key,list)=>list.map(n=>{const x=vis.filter(c=>!c.pinned&&c[key]===n);return`<div class="lbl">${esc(n)}</div>`+x.map(chatRow).join("")}).join("");
 const rec_=vis.filter(c=>!c.pinned&&!prefs.sections.includes(c.section)&&!prefs.projects.includes(c.project)),shown=showAll?rec_:rec_.slice(0,12);
 $("#side").innerHTML=`<div class="brand"><img src="/chat/icon-192.png?v=1080" alt=""><b>XMM AI</b><button class="ib" data-a="mini" aria-label="${t("panel")}">${ic("side")}</button></div>
 ${item("new","plus2",t("new"),cur?"":"on")}
 ${item("codemode","term","Code")}
 <div id="list">${pinned.length?`<div class="lbl">${t("pinned")}</div>`+pinned.map(chatRow).join(""):""}${grouped("project",prefs.projects)}${grouped("section",prefs.sections)}
 <div class="lbl">${t("recents")}</div>${shown.map(chatRow).join("")}${rec_.length>12?item("all","",showAll?t("less"):t("more"),"lbl"):""}</div>
 <div class="grow"></div><div class="dockrow"><button class="pfp" data-a="user" title="${esc(userName())}" aria-label="${t("settings")}"><i class="av">${esc(userName()[0].toUpperCase())}</i></button><button class="fab" data-a="explore" title="${t("explore")}" aria-label="${t("explore")}">${ic("down")}</button><button class="fab" data-a="search" title="${t("search")}" aria-label="${t("search")}">${ic("search")}</button><button class="fab don" data-a="donate" title="Donate" aria-label="Donate">${ic("heart")}</button></div>`}
function drawTop(){const has=cur&&cur.m.length,top=$("#top");top.classList.toggle("line",!!has);
 top.innerHTML=`<button class="ib" id="burger" data-a="burger" aria-label="Menu">${ic("side")}</button>${has?`<span class="ttl">${esc(title(cur))}</span><button class="ib" data-a="cmenu" data-v="${cur.id}" aria-label="More">${ic("dots")}</button>`:""}<span class="sp"></span><button class="ib mob" data-a="new" title="${t("new")}" aria-label="${t("new")}">${ic("plus2")}</button>
 ${has?`<button class="ib" data-a="preview" title="${t("preview")}" aria-label="${t("preview")}">${ic("right")}</button><button class="share" data-a="share" aria-label="${t("share")}">${ic("share")}<b style="font-weight:400">${t("share")}</b></button>`:""}`}
const modelBtn=()=>`<button class="mdl" data-a="models">${prefs.model!=="auto"&&MODELS[prefs.model]?mico(prefs.model):""}Model</button>`;
const attsHtml=()=>atts.length?`<div class="atts">${atts.map((a,i)=>`<div class="att">${a.img?`<img src="${a.img}" alt="">`:esc(a.name)}<button data-a="unatt" data-v="${i}" aria-label="${t("delete")}">${ic("x")}</button></div>`).join("")}</div>`:"";
function composer(home){if(!home&&cur&&ended(cur))return endedHtml();return`<div class="comp">${attsHtml()}<textarea id="ta" rows="1" placeholder="${t(home?"ask":"write")}" aria-label="${t("write")}">${esc(draft)}</textarea><div class="bar">
 <button class="ib" id="plus" data-a="plusmenu" aria-haspopup="menu" title="${t("attach")}" aria-label="${t("attach")}">${ic("plus2")}</button>
 <button type="button" class="mbb" data-a="brain" title="Multi Brain" aria-label="Multi Brain">${BI.brain}<b>Multi Brain</b></button>
 <span class="sp"></span>
 <button class="ib" data-a="voice" title="${t("voice")}" aria-label="${t("voice")}">${ic("voice2")}</button>
 <span id="go"></span></div></div>`}
function drawSend(){const g=$("#go");if(!g)return;const stop=busy&&busy.chat===cur,has=draft.trim()||atts.length;
 g.innerHTML=stop?`<button class="ib send" data-a="stop" aria-label="${t("stop")}">${ic("stop")}</button>`:has?`<button class="ib send" data-a="send" aria-label="${t("send")}">${ic("send2")}</button>`:""}
function drawDock(){const has=cur&&cur.m.length,dk=$("#dock");if(!has){dk.innerHTML="";const h=$("#homec");if(h)h.innerHTML=composer(true)+``}else dk.innerHTML=composer(false)+`<div class="foot"><span class="d-desk">${t("disc")}</span></div>`;const ta=$("#ta");if(ta)grow(ta);drawSend();fitMdl()}
function fitMdl(){d.querySelectorAll(".comp").forEach(c=>{const pl=c.querySelector("#plus"),mb=c.querySelector(".mdl");if(pl&&mb){const h=pl.offsetHeight;if(h)mb.style.height=h+"px"}})}
addEventListener("resize",()=>{requestAnimationFrame(fitMdl)});
const plusObs=()=>{const p=$("#pop");if(!p||p.__po)return;p.__po=1;new MutationObserver(()=>{if(p.hidden)d.querySelectorAll("#plus.x").forEach(b=>b.classList.remove("x"))}).observe(p,{attributes:true,attributeFilter:["hidden"]})};setTimeout(plusObs,0);setTimeout(plusObs,800);setTimeout(fitMdl,300);
function msgHtml(m,i){if(m.role==="user")return`<div class="msg u" data-id="${esc(m.id)}">${cur.shared&&m.by?`<div class="who">${esc(m.by)}</div>`:""}${(m.imgs||(m.img?[m.img]:[])).map(u=>`<img class="gen" style="max-width:220px;margin-bottom:6px" src="${esc(u)}" alt="">`).join("")}<div class="b">${esc(m.content)}</div></div>`;
 const live=busy&&(busy.msg===m||(busy.group&&busy.group.includes(m)));
 return`<div class="msg" data-id="${esc(m.id)}">${m.brain?brainHead(m.brain):""}${live&&m.gk?`<div class="gload ${m.gk}"><i></i><i></i><i></i><b><svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7z"/></svg></b></div>`:""}${m.img?`<span class="gw"><img class="gen" src="${esc(m.img)}" alt=""></span>`:""}${m.vid?`<span class="gw"><video class="gen" src="${esc(m.vid)}" controls loop playsinline preload="metadata" style="max-width:100%"></video></span><div style="margin:6px 0 2px"><a class="ecbtn" href="${esc(m.vid)}" download="xmm-video.mp4" target="_blank" rel="noopener">Download video</a></div>`:""}<div class="md">${m.err?errCard(m.err,m.brain?"":`<button class="ecbtn" data-a="retry" data-v="${i}">Try again</button>`):m.content?md(m.content):live?`<span class="wait"><i class="tdots"><b></b><b></b><b></b></i><span class="tshim">${t("thinking")}</span></span>`:""}</div>${live?"":`<div class="acts">
 ${[["copy","copy","copy"],["speak","spk","read"],["good","up","good"],["bad","dn","bad"]].concat(i===cur.m.length-1?[["retry","retry","retry"]]:[]).map(([a,n,l])=>`<button class="ib ${m.vote===a?"on":""}" data-a="${a}" data-v="${i}" title="${t(l)}" aria-label="${t(l)}">${ic(n)}</button>`).join("")}</div>`}</div>`}
function errCard(e,btn){const g=e.prov==="gemini";return`<div class="ecard"><div class="ech"><span class="ecn">Error ${esc(String(e.code))}</span></div><div class="ect">Try again later, or switch to another model.</div><div class="ect">${g?"You're on Gemini. Switch to Groq and try again.":"If you're on Gemini, switch to Groq and try again."}</div>${btn||""}</div>`}
window.XMM_CHAT={ask:async(m,t,s,o)=>{try{return await askMsgs(m,t,s,o)}catch(e){throw errFirst||e}},prov(){const pm=MODELS[prefs.model]||[];return pm[7]||(/^gemini/.test(pm[4]||"")?"gemini":(/^(llama|openai|qwen|moonshotai|meta)/.test(pm[4]||"")?"groq":""))}};
const bottom=f=>{const v=$("#view");if(f||v.scrollHeight-v.scrollTop-v.clientHeight<140)v.scrollTop=v.scrollHeight};
function drawMsgs(){const col=$("#msgs");if(!col)return;const v=$("#view"),near=v.scrollHeight-v.scrollTop-v.clientHeight<140;ids(cur);col.innerHTML=cur.m.map(msgHtml).join("");if(near)bottom(true)}
function render(){drawSide();drawTop();const v=$("#view");
 if(cur&&cur.m.length){const same=v.dataset.c===cur.id,top=v.scrollTop;v.innerHTML='<div class="col" id="msgs"></div>';v.dataset.c=cur.id;drawDock();ids(cur);$("#msgs").innerHTML=cur.m.map(msgHtml).join("");v.scrollTop=same?top:v.scrollHeight;if(same)bottom()}
 else{const h=new Date().getHours();v.dataset.c="";v.innerHTML=`<div class="col home"><h1 class="hi"><img src="/chat/icon-192.png?v=1080" alt=""><span>${t(h<12?"morning":h<18?"afternoon":"evening")}, ${esc(userName())}</span></h1><div id="homec"></div></div>`;drawDock()}
 d.title=cur&&cur.m.length?title(cur)+" - XMM AI":"XMM AI";drawPanel()}

/* ---------- preview and files panel ---------- */
function previewDoc(list){const f=list.find(x=>/\.(html?|md)$/i.test(x.name));if(!f)return null;
if(/\.md$/i.test(f.name))return`<meta charset="utf-8"><body style="font:16px/1.6 system-ui;padding:24px">${md(f.body)}`;
 const get=n=>list.find(x=>x.name===n.replace(/^\.?\//,""));
 return f.body.replace(/<link[^>]+href=["']([^"']+\.css)["'][^>]*>/gi,(a,n)=>get(n)?`<style>${get(n).body}</style>`:a).replace(/<script[^>]+src=["']([^"']+\.js)["'][^>]*>\s*<\/script>/gi,(a,n)=>get(n)?`<script>${get(n).body.replace(/<\/script/gi,"<\\/script")}<\/script>`:a)}
let shownKey="";
function drawPanel(){const p=$("#panel");d.body.classList.toggle("pnl",!!(panel&&cur));if(!panel||!cur){p.hidden=true;shownKey="";return}p.hidden=false;
 const list=files(cur),f=list.find(x=>x.name===panel.name)||list[0],doc=panel.mode==="preview"?previewDoc(list):null,key=JSON.stringify([panel,lang,list.map(x=>x.name),f&&f.body,doc]);if(key===shownKey)return;shownKey=key;
 p.innerHTML=`<div class="ph"><button class="ib" data-a="preview" title="${t("preview")}" aria-label="${t("preview")}">${ic("right")}</button><button class="ib" data-a="docs" title="${t("files")}" aria-label="${t("files")}">${ic("file")}</button>
 <div class="tabs">${panel.mode==="files"?list.map(x=>`<button class="${x===f?"on":""}" data-a="file" data-v="${esc(x.name)}">${esc(x.name)}${x.v>1?" v"+x.v:""}</button>`).join(""):""}</div>
 ${panel.mode==="files"&&f?`<button class="ib" data-a="fcopy" title="${t("copy")}" aria-label="${t("copy")}">${ic("copy")}</button><button class="ib" data-a="fdl" title="${t("download")}" aria-label="${t("download")}">${ic("dl")}</button>`:""}<button class="ib" data-a="pclose" aria-label="${t("close")}">${ic("x")}</button></div>`;
 if(panel.mode==="preview"&&doc){const fr=d.createElement("iframe");fr.setAttribute("sandbox","allow-scripts allow-forms allow-modals");fr.title=t("preview");fr.srcdoc=doc;p.appendChild(fr)}
 else p.insertAdjacentHTML("beforeend",panel.mode==="files"&&f?`<pre>${esc(f.body)}</pre>`:`<div class="empty">${t(panel.mode==="preview"?"noprev":"nofiles")}</div>`)}
const curFile=()=>{const l=files(cur);return l.find(x=>x.name===panel.name)||l[0]};

/* ---------- menus and dialogs ---------- */
let anchor=null,mTrig=null;
function menu(el,html){anchor=el;d.querySelectorAll("#plus").forEach(b=>b.classList.toggle("x",!!el&&el.id==="plus"));const p=$("#pop");p.style.maxHeight="";p.innerHTML=html;p.hidden=false;const r=el.getBoundingClientRect(),w=p.offsetWidth;let h=p.offsetHeight;
 const vh=(window.visualViewport?visualViewport.height:innerHeight),below=vh-r.bottom-12,above=r.top-12;let y;
 if(h<=below)y=r.bottom+4;else if(h<=above)y=r.top-h-4;else{const up=above>below,room=Math.max(120,up?above:below);p.style.maxHeight=room+"px";h=p.offsetHeight;y=up?r.top-h-4:r.bottom+4}
 let x=d.documentElement.dir==="rtl"?r.right-w:r.left;p.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+"px";p.style.top=Math.max(8,y)+"px"}
const closePop=()=>{$("#pop").hidden=true};
const modal=h=>{const m=$("#modal"),was=!m.hidden;m.innerHTML=`<div class="card${was?" still":""}" role="dialog" aria-modal="true">${h}</div>`;m.hidden=false};
const mclose=()=>{$("#modal").hidden=true};
let tt;function toast(x){const e=$("#toast");e.textContent=x;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3500)}
const copy=x=>navigator.clipboard.writeText(x).then(()=>toast(t("copied"))).catch(()=>toast(x));
function prompt_(label,val,ok){modal(`<h2>${esc(label)}</h2><form id="pf"><input id="pv" value="${esc(val)}" maxlength="80"><div class="btns"><button type="button" class="btn" data-a="mclose">${t("cancel")}</button><button class="btn pri">${t("save")}</button></div></form>`);
 $("#pv").focus();$("#pf").onsubmit=e=>{e.preventDefault();const v=$("#pv").value.trim();mclose();if(v)ok(v)}}
function remove(c){modal(`<h2>${t("confirm")}</h2><p>${esc(title(c))}</p><div class="btns"><button class="btn" data-a="mclose">${t("cancel")}</button><button class="btn pri" id="yes">${t("delete")}</button></div>`);
 $("#yes").onclick=()=>{mclose();if(busy&&busy.chat===c)busy.ac.abort();chats=chats.filter(x=>x!==c);try{ls.set("xmm.deleted",[...ls.get("xmm.deleted",[]),c.id])}catch{}save();if(cur===c){cur=null;setUrl()}render()}}
let menuChat=null;
function chatMenu(el,c){menuChat=c;menu(el,[["pin",c.pinned?"unpin":"pin","P"],["rename","rename","R"],["clink","copylink","C"],0,["section","section","›"],["project","project","›"],0,["hide","removerec",""],0,["del","delete","⌫"]]
 .map(x=>x?`<button class="it ${x[0]==="del"?"red":""}" data-a="${x[0]}"><span>${t(x[1])}</span><small>${x[2]}</small></button>`:"<hr>").join(""))}
function chatAct(a,c){if(!c)return;closePop();
 if(a==="pin"){c.pinned=!c.pinned;save(c);render()}
 if(a==="rename")prompt_(t("newname"),title(c),v=>{c.name=v;save(c);if(c===cur)setUrl(true);render();if(c.shared)push(c,c.m.slice(-1)).catch(()=>{})});
 if(a==="clink"){if(c.shared)copy(shareUrl(c.sid));else{if(!c.sid){c.sid=code();save(c)}copy(origin+"/chat/"+encodeURIComponent(slug(title(c)))+"-"+c.sid)}}
 if(a==="hide"){c.hidden=true;save(c);render()}
 if(a==="del")remove(c)}
function groupMenu(key){const list=prefs[key+"s"];menu(anchor,list.map(n=>`<button class="it" data-a="setg" data-k="${key}" data-v="${esc(n)}"><span>${esc(n)}</span></button>`).join("")+`<button class="it" data-a="setg" data-k="${key}" data-v=""><span>${t("none")}</span></button><hr>${item("newg","plus",t(key==="section"?"newsec":"newproj"),"",`data-k="${key}"`)}`)}
function search(){modal(`<h2>${t("search")}</h2><input id="q" placeholder="${t("search")}…"><div id="qr"></div>`);const q=$("#q"),draw=()=>{const v=q.value.toLowerCase();$("#qr").innerHTML=chats.filter(c=>c.m.length&&(title(c)+" "+c.m.map(m=>m.content).join(" ")).toLowerCase().includes(v)).slice(0,30).map(c=>item("open","chat",title(c),"",`data-v="${c.id}"`)).join("")||`<p>${t("empty")}</p>`};q.oninput=draw;draw();q.focus()}
function library(){const imgs=[],fl=[];chats.forEach(c=>{c.m.forEach(m=>{if(m.role==="assistant"&&m.img)imgs.push(m.img)});files(c).forEach(f=>fl.push([c,f]))});
 modal(`<h2>${t("library")}</h2><div class="gal">${imgs.slice(0,30).map(u=>`<img src="${esc(u)}" alt="">`).join("")}</div>${fl.slice(0,60).map(([c,f])=>item("libfile","file",f.name+" · "+title(c),"",`data-v="${esc(f.name)}" data-c="${c.id}"`)).join("")}${imgs.length||fl.length?"":`<p>${t("empty")}</p>`}`)}


/* ---------- actions ---------- */
const opt=(a,v,label,on,sub="")=>`<button class="it two${a==="model"?" mo":""}" data-a="${a}" data-v="${v}">${a==="model"?mico(v):""}<span>${esc(label)}${sub?`<small>${esc(sub)}</small>`:""}</span><small>${on?"✓":""}</small></button>`;
const A={
 brain(){brainOpen()},
 new(){cur=null;atts=[];draft="";panel=null;d.body.classList.remove("open");setUrl();render();if(!phone())$("#ta").focus()},
 open(v){mclose();open(chats.find(c=>c.id===v))},
 mini(){if(matchMedia("(max-width:760px)").matches)d.body.classList.remove("open");else{prefs.mini=!prefs.mini;savePrefs();drawSide()}},
 burger(){d.body.classList.add("open")},
 all(){showAll=!showAll;drawSide()},
 create(v,el){menu(el,[["new","webpage","Make a web page: "],["file","document","Write a document: "]].map(x=>item("starter",x[0],t(x[1]),"",`data-v="${x[2]}"`)).join(""))},
 starter(v){A.new();draft=v;drawDock();const x=$("#ta");x.focus();x.setSelectionRange(v.length,v.length)},
 explore(v,el){menu(el,[["Maps","https://map.xmm-ai.com/"],["Simple Launcher","https://simplelauncher.xmm-ai.com/"],["Status","https://status.xmm-ai.com/"]].map(x=>item("go","globe",x[0],"",`data-v="${x[1]}"`)).join(""))},
 mcp(){closePop();window.XMM_MCP?XMM_MCP.open():toast("MCP is not available")},
 plugins(){closePop();window.XMM_PLUGINS?XMM_PLUGINS.open():toast("Plugins are not available")},
 go(v){closePop();window.open(v,"_blank","noopener")},
 library,search,
 user(v,el){menu(el,item("settings","gear",t("settings"))+item("languages","globe",t("language"))+item("help","help",t("help"))+"<hr>"+item("apps","apps",t("apps"))+(window.XMMACC&&XMMACC.signedIn?"<hr>"+item("logout","out",t("logout")):""))},
 donate(){closePop();window.XMM_DONATE?XMM_DONATE():toast("Donate is not available")}, settings(){closePop();settings()},
 languages(){menu(anchor,Object.entries(LANGS).map(([k,v])=>opt("lang",k,v,k===lang)).join(""))},
 lang(v){closePop();setLang(v);render()},
 help(){A.go("https://support.xmm-ai.com/")},
 apps(){closePop();if(window.__bip){window.__bip.prompt();window.__bip=null}else modal(`<h2>${t("apps")}</h2><style>.ig{text-align:left;max-height:62vh;overflow:auto;font-size:14px;line-height:1.55}.ig details{border:1px solid var(--line2,#3a3a3a);border-radius:10px;margin:8px 0;padding:8px 12px}.ig summary{cursor:pointer;font-weight:600}.ig ol{margin:8px 0 4px;padding-left:20px}.ig li{margin:4px 0}.ig code{background:#0003;padding:1px 6px;border-radius:5px;font-size:13px;word-break:break-all}.ig a{color:inherit;text-decoration:underline}.ig .nt{opacity:.7;font-size:12.5px}</style>
<div class="ig"><p>Install XMM AI as an app so it opens in its own window. Pick your device and follow the steps.</p>
<details open><summary>Windows, Mac or Linux with Chrome or Edge (web app)</summary><ol><li>Open this site in Google Chrome or Microsoft Edge.</li><li>Look at the right end of the address bar for an install icon (a small screen with a down arrow). Click it, then click <b>Install</b>.</li><li>If you do not see the icon: open the browser menu (three dots), then <b>Cast, save and share</b> (Chrome) or <b>Apps</b> (Edge), then <b>Install this site as an app</b>.</li><li>Confirm the name and press <b>Install</b>. The app opens in its own window and is added to your Start menu, Dock or app list.</li></ol></details>
<details><summary>Android (app or web app)</summary><ol><li><b>Web app:</b> open this site in Chrome, tap the menu (three dots), then <b>Install app</b> or <b>Add to Home screen</b>, then <b>Install</b>.</li><li><b>APK file:</b> <a href="/downloads/xmmai.apk" download>download xmmai.apk</a>, open it, and if Android blocks it tap <b>Settings</b> and turn on <b>Allow from this source</b>. Go back and tap <b>Install</b>.</li><li>Open XMM AI from your home screen or app drawer.</li></ol></details>
<details><summary>iPhone or iPad (Safari)</summary><ol><li>Open this site in <b>Safari</b> (other browsers cannot install it on iOS).</li><li>Tap the <b>Share</b> button (a square with an arrow up).</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Open XMM AI from your home screen.</li></ol></details>
<details><summary>Mac with Safari</summary><ol><li>Open this site in Safari 17 or newer.</li><li>In the menu bar choose <b>File</b>, then <b>Add to Dock</b>.</li><li>Click <b>Add</b>. The app now sits in your Dock.</li></ol></details>
<p class="nt">Firefox on desktop cannot install web apps. Use Chrome or Edge instead. If an install option is missing, make sure you are on the https address of the site and not in a private window.</p></div><div class="btns"><button class="btn" data-a="mclose">${t("close")}</button></div>`)},
 logout(){closePop();XMMACC.logout()},
 cmenu(v,el){chatMenu(el,chats.find(c=>c.id===v))},
 pin(){chatAct("pin",menuChat)},rename(){chatAct("rename",menuChat)},clink(){chatAct("clink",menuChat)},hide(){chatAct("hide",menuChat)},del(){chatAct("del",menuChat)},
 section(){groupMenu("section")},project(){groupMenu("project")},
 setg(v,el){menuChat[el.dataset.k]=v;save(menuChat);closePop();render()},
 newg(v,el){const k=el.dataset.k;closePop();prompt_(t(k==="section"?"newsec":"newproj"),"",n=>{if(!prefs[k+"s"].includes(n))prefs[k+"s"].push(n);savePrefs();menuChat[k]=n;save(menuChat);render()})},
 models(v,el){const cur=prefs.model,ks=Object.keys(MODELS).filter(k=>!MODELS[k][4]||MODELS[k][9]);if(MODELS[cur]&&MODELS[cur][4])ks.push(cur);
  menu(el,ks.map(k=>opt("model",k,mname(k),k===cur,MODELS[k][9]?"":(MODELS[k][3]||t(MODELS[k][1])))).join("")+`<hr><button class="it" data-a="allmodels"><span>More models</span><small>›</small></button>`)},
 allmodels(){closePop();try{openCatalog()}catch(err){toast("Models list failed: "+(err&&err.message||err))}},
 model(v){prefs.model=v;if(String(v).indexOf("c:")!==0)prefs.pk=null;savePrefs();closePop();drawDock()},
 efforts(){menu(anchor,Object.keys(EFF).map(k=>opt("effort",k,t(k),k===prefs.effort)).join(""))},
 effort(v){prefs.effort=v;savePrefs();closePop();drawDock()},
 attach(){$("#file").click()},
 plusmenu(v,el){try{menu(el,`<button class="it" data-a="pmodels">${ic("sliders")}<span>Switch model</span><small>${esc(prefs.model==="auto"?t("auto"):((MODELS[prefs.model]||[])[0]||String(prefs.model||"")))}</small></button><button class="it" data-a="pupload">${ic("file")}<span>Upload file</span></button><button class="it" data-a="ptools">${ic("plug")}<span>Plugins &amp; MCP servers</span></button>`)}catch(err){toast("Menu failed: "+(err&&err.message||err))}},
 pmodels(v,el){const p=$("#plus");if(p)A.models(v,p)},
 pupload(){closePop();$("#file").click()},
 ptools(){closePop();if(window.XMM_MCP)XMM_MCP.open();else if(window.XMM_PLUGINS)XMM_PLUGINS.open();else toast("MCP is not available")},
 unatt(v){atts.splice(+v,1);drawDock()},
 send(){send(draft)},stop(){busy&&busy.ac.abort()},
 dictate(){voiceMode=false;dictate()},
 voice(){openVoice()},
 vclose(){closeVoice()},
 vcc(v,el){vCC=!vCC;el.classList.toggle("on",vCC);vcap(vText)},
 vmic(v,el){vMute=!vMute;el.classList.toggle("off",vMute);if(vMute){vstop();vstate("mute")}else vlisten()},
 vkb(){closeVoice();const x=$("#ta");if(x)x.focus()},
 vplus(){$("#file").click()},
 vcam(){const i=d.createElement("input");i.type="file";i.accept="image/*";i.setAttribute("capture","environment");i.onchange=()=>{addFiles(i.files);toast("Photo added. Now say what to do with it.")};i.click()},
 vset2(v,el){A.vlang(v,el)},
 sset,
 vlang(v,el){menu(el,Object.entries(LANGS).map(([k,n])=>opt("vset",k,n,k===(prefs.voiceLang||lang))).join(""))},
 vset(v){prefs.voiceLang=v;savePrefs();closePop()},
 copy(v){copy(cur.m[+v].content)},
 ccode(v,el){const blk=el&&el.closest&&el.closest(".cblk"),code=blk&&blk.querySelector("code");if(code)copy(code.textContent)},speak(v){if(window.XMM_VOICE){if(window.XMM_SPEAKING)XMM_VOICE.stop();else{XMM_VOICE.unlock();XMM_VOICE.speak(cur.m[+v].content)}}else speechSynthesis.speaking?speechSynthesis.cancel():speak(cur.m[+v].content)},
 good(v){const m=cur.m[+v];m.vote=m.vote==="good"?"":"good";save(cur);drawMsgs()},bad(v){const m=cur.m[+v];m.vote=m.vote==="bad"?"":"bad";save(cur);drawMsgs()},
 retry(v){if(busy)return;cur.m.splice(+v,1);send("",true)},
 share(){share(cur)},
 codemode(){if(phone()||matchMedia("(hover:none)").matches)toast("Code mode is available for PC only for now");else window.open(/\.xmm-ai\.com$/.test(location.hostname)?"https://code.xmm-ai.com/":"/code-app/","_blank","noopener")},
 preview(){panel={mode:"preview"};drawPanel()},docs(){panel=panel&&panel.mode==="files"?null:{mode:"files"};drawPanel()},
 file(v){panel={mode:"files",name:v};drawPanel()},
 libfile(v,el){mclose();open(chats.find(c=>c.id===el.dataset.c));panel={mode:"files",name:v};drawPanel()},
 pclose(){panel=null;drawPanel()},
 fcopy(){copy(curFile().body)},
 fdl(){const f=curFile(),a=d.createElement("a");a.href=URL.createObjectURL(new Blob([f.body]));a.download=f.name.split("/").pop();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
 mclose,cp(v){copy(v)}
};
d.addEventListener("click",e=>{const b=e.target.closest("[data-a]");
 if(!b){if(!e.target.closest("#pop"))closePop();if(e.target.id==="modal")mclose();if(e.target.id==="scrim")d.body.classList.remove("open");return}
 if(!b.closest("#pop")){if(!$("#pop").hidden&&anchor===b){e.preventDefault();closePop();return}if(!$("#modal").hidden&&mTrig===b&&!b.closest("#modal")){e.preventDefault();mclose();mTrig=null;return}closePop()}const f=A[b.dataset.a];if(f){e.preventDefault();f(b.dataset.v,b);if(!$("#modal").hidden&&!b.closest("#modal")&&!b.closest("#pop"))mTrig=b}});

const grow=x=>{if(!x)return;x.style.height="auto";const cs=getComputedStyle(x),max=Math.min(240,parseFloat(cs.maxHeight)||240),need=x.scrollHeight,h=Math.max(44,Math.min(max,need));x.style.height=h+"px";x.style.overflowY=need>max+1?"auto":"hidden"};
d.addEventListener("input",e=>{if(e.target.id==="ta"){draft=e.target.value;grow(e.target);drawSend()}});
d.addEventListener("keydown",e=>{
 if(e.target.id==="ta"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();send(draft);return}
 if(e.key==="Escape"){if(vo)closeVoice();closePop();mclose();d.body.classList.remove("open");return}
 if(!$("#pop").hidden&&menuChat&&$('#pop [data-a="pin"]')&&!e.ctrlKey&&!e.metaKey){const a={p:"pin",r:"rename",c:"clink",Backspace:"del"}[e.key];if(a){e.preventDefault();chatAct(a,menuChat)}}});
async function addFiles(list){for(const f of [...list].slice(0,6)){
 if(f.type.startsWith("image/")){const url=await new Promise(res=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1280/Math.max(i.width,i.height)),c=d.createElement("canvas");c.width=i.width*s;c.height=i.height*s;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);res(c.toDataURL("image/jpeg",.82))};i.onerror=()=>res(null);i.src=URL.createObjectURL(f)});if(url)atts.push({name:f.name,img:url})}
 else if(f.size<400000)atts.push({name:f.name,text:(await f.text()).slice(0,30000)});else toast(f.name+": too large")}drawDock()}
$("#file").onchange=e=>{addFiles(e.target.files);e.target.value=""};
d.addEventListener("paste",e=>{if(e.clipboardData.files.length){e.preventDefault();addFiles(e.clipboardData.files)}});
d.addEventListener("dragover",e=>e.preventDefault());d.addEventListener("drop",e=>{e.preventDefault();if(e.dataTransfer.files.length)addFiles(e.dataTransfer.files)});
addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__bip=e});

/* phones: follow the visible height so the keyboard never covers the input */
const vv=window.visualViewport;
if(vv){let raf=0;const fit=()=>{const a=$("#app");if(!a)return;if(!phone()){a.style.cssText=a.style.cssText.replace(/(position|top|left|right|height)\s*:[^;]*;?/g,"");d.documentElement.classList.remove("kbd");return}if(vv.scale>1.01)return;const kb=Math.max(0,innerHeight-vv.height-vv.offsetTop)>80||(screen.height&&innerHeight-vv.height>80);d.documentElement.classList.toggle("kbd",kb);a.style.position="fixed";a.style.left="0";a.style.right="0";a.style.top=vv.offsetTop+"px";a.style.height=vv.height+"px";if(scrollY)scrollTo(0,0)};const go=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)};vv.addEventListener("resize",go);vv.addEventListener("scroll",go);addEventListener("orientationchange",go);addEventListener("scroll",go,{passive:true});d.addEventListener("focusin",()=>{go();setTimeout(go,120);setTimeout(go,350);setTimeout(()=>{const t=$("#ta");if(t&&d.activeElement===t)t.scrollIntoView({block:"nearest"})},400)});d.addEventListener("focusout",()=>{setTimeout(go,120);setTimeout(go,400)});fit()}

/* ---------- start ---------- */
(async()=>{setLang(lang);
 /* login gate first: it must not wait for the database */
 await new Promise(r=>{const s=d.createElement("script");s.src="/chat/account.js?v=1080";s.onload=s.onerror=r;d.body.appendChild(s)});
 const full=await db("readonly",s=>s.get("chats"));if(full&&full.length){const m=new Map(chats.map(c=>[c.id,c]));full.forEach(c=>{const x=m.get(c.id);if(x&&(c.t||0)>=(x.t||0))m.set(c.id,c)});chats=[...m.values()]}
 chats.forEach(c=>c.m=c.m||[]);chats.sort((a,b)=>(b.t||0)-(a.t||0));
 /* everyone signs in first, shared links included; after login the page reloads on the same link */
 await route();if(cur&&cur.m.length)setUrl(true);drawSide()})();
})();
