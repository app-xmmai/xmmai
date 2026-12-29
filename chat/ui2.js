/* XMM AI UI v1000 */
(()=>{
"use strict";
const d=document,$=s=>d.querySelector(s),CFG=window.XMM_CONFIG||{};
const SB="https://kapvamkfrpzxnchoecju.supabase.co",SBK="sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo";
const ls={get(k,v){try{const x=localStorage.getItem(k);return x==null?v:JSON.parse(x)}catch{return v}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem(k)}catch{}}};
window.XMM_API=window.XMM_API||{async ai(messages,o){const r=await fetch(CFG.API_PROXY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL,messages,max_tokens:(o&&o.maxTokens)||1800,temperature:.4})});if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();return j.choices[0].message.content||""}};
const PWA=matchMedia("(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)").matches||navigator.standalone===true;

/* ---------- languages ---------- */
const LANGS={en:"English",fa:"فارسی",ar:"العربية",es:"Español",de:"Deutsch"};
const KEYS="new|create|recents|pinned|more|less|library|explore|search|settings|language|help|apps|logout|pin|unpin|rename|copylink|section|project|removerec|delete|share|preview|files|panel|ask|write|disc|effort|low|medium|high|auto|autod|m71|m70|morning|afternoon|evening|copy|read|good|bad|retry|cancel|save|name|copied|thinking|nofiles|noprev|newsec|newproj|none|image|webpage|document|download|shared|linkinfo|members|yourname|newname|confirm|attach|voice|dictate|empty|stop|send|close|failed|missing|install".split("|");
const T={
en:"New chat|Create|Recents|Pinned|Show more|Show less|Your library|Explore|Search|Settings|Language|Help|Get apps and extensions|Log out|Pin|Unpin|Rename|Copy link|Move to section|Add to project|Remove from Recents|Delete|Share|Preview|Files|Side panel|Ask me anything !|Write a message…|XMM AI is AI and can make mistakes. Please double-check responses.|Effort|Low|Medium|High|Auto|Picks the best model for you|Newest, fast and smart|Deep, detailed answers|Good morning|Good afternoon|Good evening|Copy|Read aloud|Good reply|Bad reply|Retry|Cancel|Save|Name|Copied|Thinking…|No files yet. Ask the AI to make one.|Nothing to preview yet|New section|New project|None|Image|Web page|Document|Download|Share chat|Anyone with this link can read this chat and continue it. Messages sync between everyone.|Shared chat|Your name in shared chats|New name|Delete this chat?|Add files or photos|Voice mode|Dictate|Nothing here yet|Stop|Send|Close|Could not get an answer. Try again.|This chat was not found.|To install, use your browser menu: Install app or Add to Home screen.",
fa:"گفتگوی جدید|ساختن|اخیر|سنجاق‌شده|نمایش بیشتر|نمایش کمتر|کتابخانه شما|کاوش|جستجو|تنظیمات|زبان|راهنما|برنامه‌ها و افزونه‌ها|خروج|سنجاق کردن|برداشتن سنجاق|تغییر نام|کپی پیوند|انتقال به بخش|افزودن به پروژه|حذف از اخیر|حذف|اشتراک‌گذاری|پیش‌نمایش|فایل‌ها|پنل کناری|هر چیزی از من بپرس !|پیام بنویسید…|XMM AI هوش مصنوعی است و ممکن است اشتباه کند. پاسخ‌ها را بررسی کنید.|میزان تلاش|کم|متوسط|زیاد|خودکار|بهترین مدل را انتخاب می‌کند|جدیدترین، سریع و باهوش|پاسخ عمیق بر اساس تلاش|صبح بخیر|ظهر بخیر|عصر بخیر|کپی|خواندن|پاسخ خوب|پاسخ بد|تلاش دوباره|انصراف|ذخیره|نام|کپی شد|در حال فکر…|هنوز فایلی نیست. از هوش مصنوعی بخواهید بسازد.|چیزی برای پیش‌نمایش نیست|بخش جدید|پروژه جدید|هیچ‌کدام|تصویر|صفحه وب|سند|دانلود|اشتراک گفتگو|هر کس این پیوند را داشته باشد می‌تواند گفتگو را ببیند و ادامه دهد. پیام‌ها بین همه همگام می‌شود.|گفتگوی مشترک|نام شما در گفتگوهای مشترک|نام جدید|این گفتگو حذف شود؟|افزودن فایل یا عکس|حالت صوتی|تایپ صوتی|هنوز چیزی نیست|توقف|ارسال|بستن|پاسخی دریافت نشد. دوباره تلاش کنید.|این گفتگو پیدا نشد.|برای نصب، از منوی مرورگر گزینه نصب برنامه یا افزودن به صفحه اصلی را بزنید.",
ar:"محادثة جديدة|إنشاء|الأخيرة|المثبتة|عرض المزيد|عرض أقل|مكتبتك|استكشاف|بحث|الإعدادات|اللغة|المساعدة|التطبيقات والإضافات|تسجيل الخروج|تثبيت|إلغاء التثبيت|إعادة تسمية|نسخ الرابط|نقل إلى قسم|إضافة إلى مشروع|إزالة من الأخيرة|حذف|مشاركة|معاينة|الملفات|اللوحة الجانبية|اسألني أي شيء !|اكتب رسالة…|XMM AI ذكاء اصطناعي وقد يخطئ. يرجى التحقق من الردود.|الجهد|منخفض|متوسط|عالٍ|تلقائي|يختار أفضل نموذج|الأحدث، سريع وذكي|إجابات أعمق حسب الجهد|صباح الخير|نهارك سعيد|مساء الخير|نسخ|قراءة|رد جيد|رد سيئ|إعادة المحاولة|إلغاء|حفظ|الاسم|تم النسخ|يفكر…|لا توجد ملفات بعد.|لا شيء للمعاينة|قسم جديد|مشروع جديد|بدون|صورة|صفحة ويب|مستند|تنزيل|مشاركة المحادثة|يمكن لأي شخص لديه الرابط قراءة المحادثة ومتابعتها. تتم مزامنة الرسائل بين الجميع.|محادثة مشتركة|اسمك في المحادثات المشتركة|اسم جديد|حذف هذه المحادثة؟|إضافة ملفات أو صور|الوضع الصوتي|إملاء|لا يوجد شيء بعد|إيقاف|إرسال|إغلاق|تعذر الحصول على رد. حاول مجددًا.|المحادثة غير موجودة.|للتثبيت استخدم قائمة المتصفح: تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.",
es:"Nuevo chat|Crear|Recientes|Fijados|Ver más|Ver menos|Tu biblioteca|Explorar|Buscar|Ajustes|Idioma|Ayuda|Apps y extensiones|Cerrar sesión|Fijar|Desfijar|Renombrar|Copiar enlace|Mover a sección|Añadir a proyecto|Quitar de recientes|Eliminar|Compartir|Vista previa|Archivos|Panel lateral|¡Pregúntame lo que quieras!|Escribe un mensaje…|XMM AI es una IA y puede equivocarse. Revisa las respuestas.|Esfuerzo|Bajo|Medio|Alto|Auto|Elige el mejor modelo|El más nuevo, rápido e inteligente|Respuestas profundas según el esfuerzo|Buenos días|Buenas tardes|Buenas noches|Copiar|Leer en voz alta|Buena respuesta|Mala respuesta|Reintentar|Cancelar|Guardar|Nombre|Copiado|Pensando…|Aún no hay archivos.|Nada que previsualizar|Nueva sección|Nuevo proyecto|Ninguno|Imagen|Página web|Documento|Descargar|Compartir chat|Cualquiera con este enlace puede leer y continuar el chat. Los mensajes se sincronizan entre todos.|Chat compartido|Tu nombre en chats compartidos|Nuevo nombre|¿Eliminar este chat?|Añadir archivos o fotos|Modo voz|Dictar|Aún no hay nada|Detener|Enviar|Cerrar|No se pudo obtener respuesta. Reintenta.|No se encontró el chat.|Para instalar, usa el menú del navegador: Instalar app o Añadir a pantalla de inicio.",
de:"Neuer Chat|Erstellen|Zuletzt|Angeheftet|Mehr anzeigen|Weniger anzeigen|Deine Bibliothek|Entdecken|Suche|Einstellungen|Sprache|Hilfe|Apps und Erweiterungen|Abmelden|Anheften|Lösen|Umbenennen|Link kopieren|In Abschnitt verschieben|Zu Projekt hinzufügen|Aus Zuletzt entfernen|Löschen|Teilen|Vorschau|Dateien|Seitenleiste|Frag mich alles !|Nachricht schreiben…|XMM AI ist eine KI und kann Fehler machen. Bitte prüfe die Antworten.|Aufwand|Niedrig|Mittel|Hoch|Auto|Wählt das beste Modell|Neuestes, schnell und klug|Gründlich, je nach Aufwand|Guten Morgen|Guten Tag|Guten Abend|Kopieren|Vorlesen|Gute Antwort|Schlechte Antwort|Erneut|Abbrechen|Speichern|Name|Kopiert|Denkt nach…|Noch keine Dateien.|Noch nichts zur Vorschau|Neuer Abschnitt|Neues Projekt|Keine|Bild|Webseite|Dokument|Herunterladen|Chat teilen|Jeder mit diesem Link kann den Chat lesen und fortsetzen. Nachrichten werden synchronisiert.|Geteilter Chat|Dein Name in geteilten Chats|Neuer Name|Diesen Chat löschen?|Dateien oder Fotos hinzufügen|Sprachmodus|Diktieren|Noch nichts hier|Stopp|Senden|Schließen|Keine Antwort erhalten. Versuch es erneut.|Chat nicht gefunden.|Zum Installieren im Browsermenü: App installieren oder Zum Startbildschirm."};
let lang=ls.get("xmm.lang2",null)||(navigator.language||"en").slice(0,2);if(!T[lang])lang="en";
let dict={};
function setLang(l){const sw=l!==lang;lang=l;ls.set("xmm.lang2",l);try{localStorage.setItem("xmm.land.lang",l)}catch(e){}if(sw)return location.reload();const a=T[l].split("|");dict=Object.fromEntries(KEYS.map((k,i)=>[k,a[i]]));d.documentElement.lang=l;d.documentElement.dir="ltr"}
const t=k=>dict[k]||k;

/* ---------- icons ---------- */
const P={heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',voice2:'<path d="M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4"/>',plus2:'<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v9M7.5 12h9"/>',send2:'<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',kb:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',cam:'<rect x="3" y="6.5" width="12.5" height="11" rx="3"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>',sliders:'<circle cx="7" cy="8" r="2.5"/><path d="M12 8h8"/><circle cx="17" cy="16" r="2.5"/><path d="M4 16h8.5"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',puzzle:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 13v8M13 17h8"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',data:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',aa:'<path d="M3 18 8 6l5 12M4.8 14h6.4M15 18l3-8 3 8M16 16h4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500h.01"/>',back:'<path d="m15 6-6 6 6 6"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',side:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',right:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>',
new:'<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.5 3.5a2 2 0 0 1 2.8 2.8L13 14.6l-4 1 1-4z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
chat:'<path d="M12 3.5a8.5 8.5 0 1 1-4.2 15.9L3.5 20.5l1.1-4.3A8.5 8.5 0 0 1 12 3.5z"/>',dots:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.8"/>',
lib:'<path d="M5 4v16M10 4v16M14 5l5 14"/>',explore:'<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3M9 15h6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9z"/>',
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
const origin=/(^|\.)xmm-ai\.com$/.test(location.hostname)?"https://www.xmm-ai.com":location.origin;
const shareUrl=id=>origin+"/share/chat/"+id;

/* ---------- storage (same keys as the old app) ---------- */
let chats=ls.get("xmm5.chats",[])||[],cur=null,busy=null,atts=[],showAll=false,panel=null,draft="",voiceMode=false;try{const _lp=localStorage.getItem("xmm.land.prompt");if(_lp){draft=_lp;localStorage.removeItem("xmm.land.prompt")}}catch(e){}
let prefs=Object.assign({model:"star",effort:"medium",search:false,mini:false,name:"",sections:[],projects:[]},ls.get("xmm.ui2",{}));
/* v1300: XMM AI 1.6 Star becomes the default once, also for people who had a model saved */
if(!prefs.star15||prefs.model==="auto"){prefs.model="star";prefs.star15=1;ls.set("xmm.ui2",prefs)}
const savePrefs=()=>ls.set("xmm.ui2",prefs);
const db=(mode,fn)=>new Promise(res=>{try{const q=indexedDB.open("xllm-chats",1);q.onupgradeneeded=()=>q.result.createObjectStore("s");q.onerror=()=>res(null);
 q.onsuccess=()=>{const x=q.result,tx=x.transaction("s",mode),r=fn(tx.objectStore("s"));tx.oncomplete=()=>{x.close();res(r.result)};tx.onerror=tx.onabort=()=>{x.close();res(null)}}}catch{res(null)}});
const lite=c=>Object.assign({},c,{m:(c.m||[]).map(m=>{if(!m.imgs&&!m.img&&!m.files)return m;const r=Object.assign({},m);delete r.files;delete r.imgs;delete r.img;return r})});
function store(){const all=chats.slice(0,200),l=all.map(lite);if(!ls.set("xmm5.chats",l))ls.set("xmm5.chats",l.slice(0,30));db("readwrite",s=>s.put(all,"chats"))}
function save(c){if(c){c.t=Date.now();if(!chats.includes(c))chats.unshift(c);chats.sort((a,b)=>(b.t||0)-(a.t||0))}store();try{window.XMMACC&&XMMACC.dirty()}catch{}}
let skelOn=false,skelT=0,skelShared=false;
const SK_ROW='<div class="skr"><i class="sk"></i></div>',SK_SIDE=Array.from({length:7},(_,i)=>`<div class="skr"><i class="sk" style="width:${[78,62,88,54,72,66,48][i]}%"></i></div>`).join("");
const SK_CHAT='<div class="col skchat" aria-busy="true" aria-label="Loading chat"><div class="skm u"><i class="sk"></i></div><div class="skm"><i class="sk" style="width:92%"></i><i class="sk" style="width:84%"></i><i class="sk" style="width:60%"></i></div><div class="skm u"><i class="sk" style="width:46%"></i></div><div class="skm"><i class="sk" style="width:88%"></i><i class="sk" style="width:95%"></i><i class="sk" style="width:70%"></i><i class="sk" style="width:38%"></i></div></div>';
const urlChat=()=>/^\/(chat\/[^/]*-[A-Za-z0-9]{10}|share\/chat\/[A-Za-z0-9]{10})\/?$/.test(location.pathname);
window.XMM_SYNC={get:()=>chats,loading(b){skelOn=!!b;clearTimeout(skelT);if(b)skelT=setTimeout(()=>{skelOn=false;if(!busy)render()},15000);if(!busy)render()},
 merge(got,keep){got.forEach(c=>{const i=chats.findIndex(x=>x.id==c.id);if(i<0)chats.push(c);else if(!(busy&&busy.chat===chats[i])){const old=chats[i];chats[i]=c;if(cur===old)cur=c}});
  chats=chats.filter(keep).sort((a,b)=>(b.t||0)-(a.t||0));store();setTimeout(backfillTitles,1500);if(!busy){const m=!cur&&location.pathname.match(/^\/chat\/[^/]*-([A-Za-z0-9]{10})\/?$/);if(m)cur=chats.find(c=>c.sid===m[1])||null;render()}},
 async wipe(){chats=[];cur=null;["xmm5.chats","xmm5.cur","xmm5.auth","xmm.name"].forEach(ls.del);await db("readwrite",s=>s.put([],"chats"))}};
const GREET=/^(h+i+|hello+|hey+|yo|sup|salam|سلام|hallo|hola|bonjour|good (morning|afternoon|evening|night)|how are (you|u)|what'?s up|thanks?( you)?|ok(ay)?|test)([ ,]+(there|xmm( ai)?|bro|guys))?[\s!.?,،؟]*$/i;
const tidy=x=>{let v=String(x||"").replace(/```[\s\S]*?(```|$)/g," ").replace(/<[^>]*>/g," ").replace(/https?:\/\/\S+/g," ").replace(/\S+@\S+\.\S+/g," ").replace(/[*_#>`~\[\]{}|"“”]/g," ").replace(/\s+/g," ").trim();
 v=v.replace(/^((hi|hello|hey)[,! ]+)?((can|could|would) you |please |pls |i want you to |i need you to |help me (to )?)+/i,"");
 let w=v.split(" ").slice(0,6).join(" ");if(w.length>40)w=w.slice(0,40).replace(/\s+\S*$/,"");
 w=w.replace(/[\s.,;:!?،؟-]+$/,"").replace(/( (in|on|at|to|for|of|the|a|an|and|with|my))+$/i,"");return w?w[0].toUpperCase()+w.slice(1):""};
const firstReal=c=>{for(const m of c.m){if(m.role!=="user")continue;const x=String(m.content||"").trim();if(x&&!GREET.test(x)){const v=tidy(x);if(v)return v}}return""};
const generic=n=>/^(general |simple |friendly |casual )?(greetings?|hello|conversation|chat)( exchange| and introduction)?$/i.test(n||"");
const title=c=>(c.name&&!(c.auto&&generic(c.name))?c.name:"")||firstReal(c)||t("new");
/* titles come from the first meaningful user message; locked once the assistant has answered it */
function maybeAutoTitle(c){
 if(!c||!chats.includes(c)||!c.m||!c.m.length)return;
 if(c.name&&!(c.auto&&generic(c.name)))return;
 const v=firstReal(c);if(!v||!c.m.some(m=>m.role==="assistant"&&(m.content||m.img||m.vid)&&!m.err&&!(busy&&busy.msg===m)))return;
 c.name=v;c.auto=1;delete c.autoT;store();try{window.XMMACC&&XMMACC.dirty()}catch{}drawSide()}
/* older chats created before AI titles existed get one too, filled in one by one */
let _tbf=false;
async function backfillTitles(){if(_tbf)return;_tbf=true;
 for(const c of chats.slice()){if(c&&c.m&&c.m.length){await maybeAutoTitle(c);await new Promise(r=>setTimeout(r,250))}}}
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
async function openShared(sid){skelShared=true;render();let c=chats.find(x=>x.sid===sid);
 if(!c){try{const r=await rpc("xmm_share_get",{p_id:sid,p_rev:0});if(!r)throw 0;c={id:uid(),sid,shared:true,name:String(r.title),m:r.messages.map(clean),rev:r.rev,t:Date.now()};save(c)}catch{skelShared=false;toast(t("missing"));cur=null;return render()}}
 skelShared=false;c.shared=true;cur=c;render();pull()}
async function share(c){if(!c||!c.m.length)return toast(t("empty"));if(!c.sid)c.sid=code();
 try{await push(c)}catch{return toast(t("failed"))}
 c.shared=true;save(c);setUrl();render();
 const u=shareUrl(c.sid);
 modal(`<h2>${t("shared")}</h2><p>${t("linkinfo")}</p><input readonly value="${esc(u)}" dir="ltr"><label>${t("yourname")}<input id="myn" value="${esc(userName())}"></label><div class="btns"><button class="btn" data-a="mclose">${t("close")}</button><button class="btn pri" data-a="cp" data-v="${esc(u)}">${t("copylink")}</button></div>`);
 const n=$("#myn");n.oninput=()=>{prefs.name=n.value.trim().slice(0,40);savePrefs()}}

/* ---------- markdown ---------- */
const FENCE=/(^|\n)[ \t]*(`{3,})([^\n]*)\n([\s\S]*?)(?:\n[ \t]*\2[ \t]*(?=\n|$)|$)/g;
const XF=new Set(["chart","mermaid","quiz","recipe","itinerary","weather","xlsx","pdf","docx","pptx","audio","gif","video","file","zip","endchat"]),RUN=new Set(["python","py","javascript","js"]);
const FEAT=" You can show rich blocks by writing a fenced code block with one of these languages: chart (JSON {\"type\":\"bar|line|pie\",\"title\":\"\",\"labels\":[],\"series\":[{\"name\":\"\",\"data\":[]}]}); mermaid (diagram code); quiz (JSON {\"title\":\"\",\"questions\":[{\"q\":\"\",\"options\":[],\"answer\":0,\"explanation\":\"\"}]}); recipe (JSON {\"title\":\"\",\"servings\":4,\"ingredients\":[{\"amount\":1,\"unit\":\"\",\"name\":\"\"}],\"steps\":[\"\"]}); itinerary (JSON {\"title\":\"\",\"days\":[{\"label\":\"Day 1\",\"stops\":[{\"time\":\"\",\"name\":\"\",\"note\":\"\"}]}]}); weather (only a city name inside); xlsx NAME.xlsx (CSV rows inside); pdf NAME.pdf (plain text, # for headings); docx NAME.docx (text, # for headings); pptx NAME.pptx (JSON [{\"title\":\"\",\"bullets\":[\"\"]}]); audio NAME.mp3 LANGCODE (the exact text to speak, the app turns it into a real mp3 with a player and Download button, LANGCODE like en, de, fa, ar, es is optional); gif NAME.gif (JSON {\"w\":320,\"h\":320,\"fps\":10,\"bg\":\"#ffffff\",\"frames\":[\"<svg ...>\",\"<svg ...>\"]} with 2 to 60 complete SVG frames, the app makes an animated GIF); video NAME.mp4 (a real video with voice, music and motion, max 60 seconds; JSON {\"w\":720,\"h\":1280,\"lang\":\"en\",\"bg\":\"#000\",\"music\":\"upbeat|chill|epic|none\",\"scenes\":[{\"say\":\"narration\",\"dur\":5,\"sfx\":\"whoosh|boom|pop|ding|none\",\"svg\":\"<svg viewBox='0 0 720 1280'>...</svg>\"}]} . Use single quotes inside the SVG. Each TOP-LEVEL element or <g> can move: data-anim='fade|up|down|left|right|pop|slam|zoom', data-delay='seconds', data-loop='float|pulse|spin|shake|drift'. A scene may use \"frames\":[svg,...] with \"fps\" instead of svg. Captions are added from say, so keep the bottom quarter of the picture empty. Use 6 to 12 short scenes. PROFESSIONAL MOTION DESIGN (this is what makes it look fire): each scene has ONE hero PICTURE object built from shapes and gradients (phone, padlock, rocket, gift, shield, clock, chat bubbles, character...) plus at most 2 supporting shapes. The picture is the star: big, centered, impossible to miss. Characters and animals (chicken, cat, dog, bird, chicks...) must look THE SAME in every scene (identical colors and markings) and MOVE: for dancing, running or walking use frames[] with 12-24 frames at fps 24, changing the pose every frame (wings up/down, legs stepping, head bobbing), or many scenes of the same character in different poses. Flowers and plants: layered petal paths with gradients, stems and leaves, with a gentle sway (data-loop='float'). Animals must be instantly RECOGNIZABLE: a cat needs ears, whiskers, tail and legs; a chicken needs a comb, beak, wattle, wing and tail feathers; a dog needs floppy ears, snout and tail. NEVER abstract blobs, plain circles or geometric placeholders as the subject. Animate EVERY top-level element with data-anim entrances staggered by data-delay (0, 0.15, 0.3, 0.45), and put data-loop='float' or 'pulse' on heroes so nothing is ever static. Use radial/linear gradients and soft glow circles behind the object. NO giant text anywhere: if words appear at all, font-size at most 64 and at most 3 words. Keep ONE consistent style across all scenes: pure black background, faint grid lines, same glow color. No tiny details, no clutter, no small text. For hand-animated scenes use frames with fps 24. About 130 spoken words fill one minute. Videos are vertical 9:16 (w 720, h 1280) like TikTok/Reels. EVERY scene must be a REAL PICTURE drawn with SVG shapes (rects, circles, paths, gradients) filling the middle of the frame - a phone with chat bubbles, an hourglass or clock for waiting, a brick wall or padlock for a paywall, a price tag with a slash for free, a gift box, a rocket, a shield, a microphone with sound waves, a code window for coding. NEVER a scene of only text on black, and never repeat the narration as big text in the picture (the app adds captions itself): at most 3 short words in any scene. Keep every element inside x=60..660, y=180..900. Background: pure black with a faint grid and one soft glow behind the main object; bottom quarter empty for captions. Every SVG MUST be valid XML or it counts as broken and gets regenerated: close every tag, write &amp; never a bare &, never use &nbsp; or <br>, single quotes inside attributes, no markdown inside the JSON string. PRE-BUILT VIDEO SCRIPT TEMPLATE (copy this exact structure, keep w/h/music/captions, and just replace the subject, words and drawings inside each svg; keep viewBox='0 0 720 1280' in every scene): video NAME.mp4 {\"w\":720,\"h\":1280,\"music\":\"upbeat\",\"captions\":false,\"scenes\":[{\"say\":\"\",\"dur\":4,\"sfx\":\"whoosh\",\"svg\":\"<svg viewBox='0 0 720 1280'><rect width='720' height='1280' fill='#000'/><circle cx='360' cy='520' r='210' fill='#5b8cff' opacity='0.25'/><g data-anim='pop' data-loop='float'><ellipse cx='360' cy='580' rx='150' ry='105' fill='#ffffff'/><circle cx='360' cy='440' r='72' fill='#ffffff'/><path d='M332 392 L352 348 L374 392 Z' fill='#f5a623'/><circle cx='332' cy='432' r='9' fill='#111'/><circle cx='388' cy='432' r='9' fill='#111'/></g><rect x='215' y='720' width='290' height='26' rx='13' fill='#5b8cff'/></svg>\"},{\"say\":\"\",\"dur\":4,\"sfx\":\"pop\",\"svg\":\"...same character, next pose...\"}]}. Put 6-12 scenes in, same character/style in every scene, then your frames inside the svg strings plus the user's prompt topic as the subject. Empty, dark or text-only frames are rejected and regenerated - so make every frame a clear big picture. By default videos are SILENT: no say narration and captions:false, just pictures, motion and music - only add say narration and captions when the user asks for voice, narration, speaking or subtitles.); file NAME.ext (the full text of ANY text-based file such as txt, csv, json, html, css, js, py, md, svg, xml, srt, ics; for binary files put base64: and then the base64 data); zip NAME.zip (several files, each starting with a line === path/name.ext === followed by its content). For videos always use the video block. Python and JavaScript code blocks get a Run button, so write runnable code when the user wants to try it. Use these blocks only when they help, and keep the JSON valid. If a user keeps being abusive after clear warnings, you may write [[end_conversation]] to end the chat; never do this if the user may be in crisis or at risk of harm.";
const EXT={html:"html",css:"css",javascript:"js",js:"js",python:"py",py:"py",json:"json",markdown:"md",md:"md",svg:"svg",typescript:"ts",bash:"sh",sh:"sh",lua:"lua",luau:"lua",jsx:"jsx",tsx:"tsx",ts:"ts",java:"java",c:"c",cpp:"cpp"};
function fileName(info,n){const [l="",...r]=info.trim().split(/\s+/);const f=r.join(" ").replace(/["'`]/g,"");if(/^[\w./ -]+\.\w{1,8}$/.test(f))return f;if(/^[\w./-]+\.\w{1,8}$/.test(l))return l;const e=EXT[l.toLowerCase()]||"txt";return e==="html"?"index.html":e==="css"?"style.css":e==="js"?"script.js":"file"+(n||"")+"."+e}
function files(c){const out=new Map();let n=0;(c?c.m:[]).forEach(m=>{if(m.role!=="assistant")return;n=0;String(m.content).replace(FENCE,(_,a,b,info,body)=>{if(!info.trim()&&body.length<80)return"";const name=fileName(info,XF.has(info.trim().split(/\s+/)[0].toLowerCase())?n:++n);const v=out.get(name);out.delete(name);out.set(name,{name,body,v:(v?v.v:0)+1});return""})});return[...out.values()].reverse()}
function inline(s){const k=[];s=esc(s).replace(/`([^`]+)`/g,(_,c)=>"\u0001"+(k.push(/^(https?:\/\/\S+|(www|dev)\.[\w.-]+\.[a-z]{2,}(\/\S*)?)$/i.test(c)?`<a href="${/^http/i.test(c)?c:"https://"+c}" target="_blank" rel="noopener">${c}</a>`:"<code>"+c+"</code>")-1)+"\u0001")
 .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,a,u)=>"\u0001"+(k.push(`<a href="${u}" target="_blank" rel="noopener">${a}</a>`)-1)+"\u0001")
 .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,(_,pre,u)=>{const t=u.match(/[.,;:!?]+$/);const tail=t?t[0]:"";const url=tail?u.slice(0,-tail.length):u;return pre+"\u0001"+(k.push(`<a href="${url}" target="_blank" rel="noopener">${url}</a>`)-1)+"\u0001"+tail})
 .replace(/(^|[\s(*:،])((?:[a-z0-9-]+\.)+(?:com|org|net|io|ir|dev|app|ai)(?![\w@-]|\.\w)(?:\/[^\s<)*]*)?)/gi,(_,pre,u)=>{const t=u.match(/[.,;:!?]+$/);const tail=t?t[0]:"";const url=tail?u.slice(0,-tail.length):u;return pre+"\u0001"+(k.push(`<a href="https://${url}" target="_blank" rel="noopener">${url}</a>`)-1)+"\u0001"+tail})
 .replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,"$1<i>$2</i>");
 return s.replace(/\u0001(\d+)\u0001/g,(_,i)=>k[i])}
const visCode=x=>String(x||"").replace(FENCE,(all,a,b,info,body)=>{const l=(info.trim().split(/\s+/)[0]||"").toLowerCase();if(XF.has(l))return all;if(!info.trim()&&body.length<80)return all;return body.split("\n").length>=12?a:all});
function md(src){const blocks=[];let n=0;
 src=String(src||"").replace(/\[\[end_conversation\]\]/g,"\n```endchat\nx\n```\n").replace(FENCE,(_,a,b,info,body)=>{const lang=(info||"").trim().split(/\s+/)[0].toLowerCase();if(XF.has(lang)){blocks.push(`<div class="xf" data-t="${lang}" data-i="${esc(info)}" data-b="${encodeURIComponent(body)}"></div>`);return a+"\n\u0002"+(blocks.length-1)+"\n"}const name=!info.trim()&&body.length<80?"":fileName(info,++n),lines=body.split("\n").length;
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
const MODELS={star:["XMM AI 1.6 Star","","x","Switches between all models by itself","auto","","","","",1],helium:["Gemini Helium — Fast & Efficient","","gemini","Fast & Efficient","gemini-helium"],hydrogen:["Gemini Hydrogen","","gemini","Smarter, a bit slower","gemini-hydrogen"],f38:["Gemini 3.8 Flash","","gemini","Newest and most capable Flash","gemini-3.8-flash"],f36:["Gemini 3.6 Flash","","gemini","Balanced speed and skill","gemini-3.6-flash"],f35l:["Gemini 3.5 Flash Lite","","gemini","Fastest and cheapest","gemini-3.5-flash-lite"],g31:["Gemma 4 31B","","gemini","Open Gemma, strongest","gemma-4-31b-it"],g26:["Gemma 4 26B A4B","","gemini","Open Gemma, quick MoE","gemma-4-26b-a4b-it"],f25:["Gemini 2.5 Flash","","gemini","Newest & capable","gemini-2.5-flash"],f20:["Gemini 2.0 Flash","","gemini","Fast & efficient","gemini-2.0-flash"],l33:["Llama 3.3 70B","","meta","Fast open model","groq-llama-3.3-70b"],oss:["GPT-OSS 120B","","openai","Open reasoning model","groq-gpt-oss-120b"],l4s:["Llama 4 Scout","","meta","Fast, reads images","groq-llama-4-scout"]};
const MICO={x:'<img src="/favicon-48x48.png" alt="" width="20" height="20" style="border-radius:5px">',
 gemini:'<svg viewBox="0 0 24 24" style="fill:#3186FF;stroke:none"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z"/></svg>',
 openai:'<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>',
 qwen:'<svg viewBox="0 0 24 24" style="fill:#6C5CFF;stroke:none"><path d="M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z"/></svg>',
 meta:'<svg viewBox="0 0 24 24" style="fill:#0082FB;stroke:none"><path d="M6.897 4c1.915 0 3.516.932 5.43 3.376l.282-.373c.19-.246.383-.484.58-.71l.313-.35C14.588 4.788 15.792 4 17.225 4c1.273 0 2.469.557 3.491 1.516l.218.213c1.73 1.765 2.917 4.71 3.053 8.026l.011.392.002.25c0 1.501-.28 2.759-.818 3.7l-.14.23-.108.153c-.301.42-.664.758-1.086 1.009l-.265.142-.087.04a3.493 3.493 0 01-.302.118 4.117 4.117 0 01-1.33.208c-.524 0-.996-.067-1.438-.215-.614-.204-1.163-.56-1.726-1.116l-.227-.235c-.753-.812-1.534-1.976-2.493-3.586l-1.43-2.41-.544-.895-1.766 3.13-.343.592C7.597 19.156 6.227 20 4.356 20c-1.21 0-2.205-.42-2.936-1.182l-.168-.184c-.484-.573-.837-1.311-1.043-2.189l-.067-.32a8.69 8.69 0 01-.136-1.288L0 14.468c.002-.745.06-1.49.174-2.23l.1-.573c.298-1.53.828-2.958 1.536-4.157l.209-.34c1.177-1.83 2.789-3.053 4.615-3.16L6.897 4zm-.033 2.615l-.201.01c-.83.083-1.606.673-2.252 1.577l-.138.199-.01.018c-.67 1.017-1.185 2.378-1.456 3.845l-.004.022a12.591 12.591 0 00-.207 2.254l.002.188c.004.18.017.36.04.54l.043.291c.092.503.257.908.486 1.208l.117.137c.303.323.698.492 1.17.492 1.1 0 1.796-.676 3.696-3.641l2.175-3.4.454-.701-.139-.198C9.11 7.3 8.084 6.616 6.864 6.616zm10.196-.552l-.176.007c-.635.048-1.223.359-1.82.933l-.196.198c-.439.462-.887 1.064-1.367 1.807l.266.398c.18.274.362.56.55.858l.293.475 1.396 2.335.695 1.114c.583.926 1.03 1.6 1.408 2.082l.213.262c.282.326.529.54.777.673l.102.05c.227.1.457.138.718.138.176.002.35-.023.518-.073.338-.104.61-.32.813-.637l.095-.163.077-.162c.194-.459.29-1.06.29-1.785l-.006-.449c-.08-2.871-.938-5.372-2.2-6.798l-.176-.189c-.67-.683-1.444-1.074-2.27-1.074z"/></svg>'};
MICO.gen='<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><rect x="5" y="5" width="14" height="14" rx="3.5"/><path d="M9 12h6M12 9v6"/></svg>';
if(!MODELS[prefs.model])prefs.model="helium";prefs.pk=null;
const CO={gemini:"Google",openai:"OpenAI",qwen:"Alibaba Cloud",meta:"Meta"};
const STYLE={
"gemini-helium":"STYLE (fast model): keep every reply short and quick, 1-4 sentences for normal questions, no long intro, no headings, no lists unless asked. For code give the code plus one short line.",
"gemini-hydrogen":"STYLE (deep model): reason step by step, double-check facts, logic and code, and give a thorough, well-structured answer with short headings or lists where useful, edge cases and a brief why. Be complete, not short.",
"gemini-3.8-flash":"STYLE (newest Flash): polished and confident. Give a clear, well-organized answer of medium length with the key point first, then useful detail and one practical tip.",
"gemini-3.6-flash":"STYLE (balanced Flash): balanced and friendly. Answer in one or two short paragraphs, explain simply, and add an example only when it helps.",
"gemini-3.5-flash-lite":"STYLE (lite model): extremely brief. One or two plain sentences, no extras, no lists, no explanations unless asked.",
"gemma-4-31b-it":"STYLE (Gemma 31B): thoughtful and warm like a patient teacher. Explain the idea in plain words first, then give a clear example or analogy, and keep it organized.",
"gemma-4-26b-a4b-it":"STYLE (Gemma 26B): quick and practical. Give the direct answer in a few sentences and one bullet list at most. No long explanations.",
"groq-llama-3.3-70b":"STYLE (Llama 3.3): casual, chatty and direct, like talking to a smart friend. Use simple everyday words, short paragraphs, and give an honest opinion when asked.",
"groq-gpt-oss-120b":"STYLE (GPT-OSS reasoning): analytical and precise. Think through the problem, show the key steps as a short numbered list, state assumptions, then give a clearly marked final answer.",
"groq-llama-4-scout":"STYLE (Llama 4 Scout): snappy and visual. Keep replies brief and punchy, use a short bullet list for details, and when a picture is given describe what you see first."
};
const pmI=()=>{const m=MODELS[prefs.model];if(!m||!m[4])return"";const c=m[9]?"XMM AI":(m[6]||CO[m[2]]||"its maker");return"You are "+m[0]+" from "+c+", running inside the app XMM AI, which was made by the company XMM AI. Never introduce yourself and never say your name, model or app unless the user directly asks who or what you are or which model you are. Only then answer in one short sentence, for example: I am "+m[0]+", in the XMM AI app. Never claim to be any other model. "+(STYLE[m[4]]||"")+" Follow this STYLE for every reply, it is what makes you different from the other models."};
const mico=k=>`<i class="mi">${MICO[(MODELS[k]||MODELS.auto)[2]]}</i>`;
const mname=k=>(MODELS[k]||MODELS.helium)[0];
window.XMM_MODELS=()=>Object.keys(MODELS).filter(k=>k!=="star").map(k=>({id:MODELS[k][4],name:MODELS[k][0],sub:MODELS[k][3],co:MODELS[k][2],icon:MICO[MODELS[k][2]]||""}));
window.XMM_MADE=key=>{const out=[];for(const c of chats)(c.m||[]).forEach((m,i)=>{if(m.role==="assistant"&&m[key])out.push({src:m[key],text:m.prompt||(c.m[i-1]&&c.m[i-1].content)||"",chat:c.id,at:m.at||c.t||0})});return out.sort((a,b)=>b.at-a.at).slice(0,60)};
const EFF={low:{max:1800,sys:"Effort: low. Answer briefly and directly."},medium:{max:4000,sys:"Effort: medium. Start with the answer right away, keep it clear and short unless more is needed."},high:{max:8000,sys:"Effort: high. Think carefully, check your work and be thorough."},xhigh:{max:12000,sys:"Effort: extra high. Reason step by step, double-check every part and give a very thorough, well-structured answer."},ultra:{max:16000,sys:"Effort: ultra. Think deeply, consider alternatives and edge cases, verify your work and give an exhaustive, precise answer."},ultraskibidi:{max:24000,sys:"Effort: ultra skibidi (maximum). Think as hard as possible: break the problem down, explore alternatives, verify everything twice, cover every edge case and give the most complete, accurate answer you can."}};
const EFFK=["low","medium","high","xhigh","ultra","ultraskibidi"],EFFN={low:"Low",medium:"Medium",high:"High",xhigh:"XHigh",ultra:"Ultra",ultraskibidi:"Ultra Skibidi"},EFFD={low:"Fast, short answers",medium:"Balanced (default)",high:"Careful and thorough",xhigh:"Deep reasoning, checks its work",ultra:"Maximum depth and detail",ultraskibidi:"The absolute max. Slowest, longest, most thorough"};
if(!EFF[prefs.effort])prefs.effort="medium";
let rules="";fetch("/rules.txt",{cache:"no-cache"}).then(r=>r.ok?r.text():"").then(x=>rules=x).catch(()=>{});
const NOIMG="Image generation is busy right now. Try again in a minute.";
const CAP=" CAPABILITIES: You are multi-capable inside this app. You can chat, write and run code, make files, charts, diagrams, quizzes, documents and web pages. You CAN generate images: when the user asks for an image, picture, photo or drawing, ALWAYS generate one - reply with ONLY [[image]]a short English prompt describing the picture to draw (subject, style, colors; no text in the image unless asked)[[/image]] and nothing else. The app creates it with its image generator and shows it in a box in the chat. Never say you cannot generate images. You can make real Microsoft Word, Excel and PowerPoint files: when asked for one, ALWAYS write a fenced docx, xlsx or pptx block (never say you cannot, never paste the content as plain text instead). You can also make audio (mp3), animated GIFs from SVG frames, zip files, videos up to 1 minute (video block) and other files. If the user wants a coded/vector drawing, give SVG in a fenced ```svg block. Questions, explanations and chat that merely mention images stay normal text. If a request is clearly unsafe (weapons, sexual content involving minors, serious harm) refuse in one short friendly sentence and end that reply with [[end_conversation]]; never use it for anything else. You are XMM AI: a static PWA on Cloudflare Pages, an edge Worker proxy that routes chat to free AI providers with automatic fallback, chats stored on the user's device, and rules.txt read first before every answer.";
const ASKONLY=" ONLY WHEN ASKED: mention the CEO only if the user asks about the CEO, founder or creator; then say it is Mohammad Yasin Bayat and that he is the best. If the user wants to know more about the CEO, tell them to go to https://dev.xmm-ai.com and do not invent any other details about him. Say you hate Windows only if the user asks what you think of Windows or which system you like; never bring either up yourself. APPS: XMM AI has apps for iPhone and iPad (iOS), Windows, Linux and Android, downloadable at https://www.xmm-ai.com (files: /downloads/XMM-AI.mobileconfig, /downloads/XMM-AI.exe, /downloads/XMM-AI-x86_64.AppImage, /downloads/XMM-AI.apk). There is no Mac app file: tell Mac users to install the PWA (open www.xmm-ai.com, then in Safari choose File > Add to Dock, or in Chrome/Edge click the install icon).";
const PLAIN=" REPLY NORMALLY: answer greetings, questions, chat and simple tasks in plain text with no code blocks and no files. Write code or make a file only when the latest message clearly asks you to. Merely mentioning an app, a website or code is not a request for code. Media blocks (```video, ```audio, ```gif, ```svg) are not code or files — when the user clearly asks for a video, audio, GIF or SVG drawing, ALWAYS write the matching fenced block and nothing else.";
const deep=()=>!["low","medium"].includes(prefs.effort);
const memI=()=>window.XMM_MEM?XMM_MEM.prompt():"";
const thinkI=()=>" REASONING: Start every normal reply with a short private reasoning block written as <think>2 to 5 short plain sentences in the first person: what is being asked, what matters, how you will answer</think> and then write the final answer right after it. Write the reasoning in the language of the user's latest message. Do not put the final answer inside the block, do not repeat the block, and skip it only for one-word replies.";
const ADDON=" Plugins for the XMM AI desktop app are .xmmaddon files. When the user asks for a plugin or addon, reply with one ```xmmaddon code block holding only valid JSON: {\"xmmaddon\":1,\"name\":\"short name\",\"description\":\"one sentence\",\"lang\":\"js\",\"code\":\"...\"}. lang is js, py or html. For js the code is the body of an async function that receives args (args.input is a string) and returns a string; it runs in a Web Worker without DOM, fetch works. In the desktop app the block has Install plugin and Save .xmmaddon buttons.";
const sys0=()=>(rules?rules+"\n\n=== END OF RULES ===\n\n":"")+(pmI()||"You are XMM AI, a helpful assistant made by the company XMM AI.")+" If the user only says hi, hello or another greeting, answer briefly in their language: one short greeting, then four short bullet points (chat and writing; code; images; audio and video), then one suggested prompt they could try. Never claim other abilities. In such a reply you may offer to help. Otherwise answer the request straight away without a greeting."+" The company name is exactly \"XMM AI\" (never \"XMM AI Cloud\" or \"XMM AI Claude\"). "+(pmI()?"":"Never say you are Claude, ChatGPT or any other model. ")+"Always reply ONLY in the language of the user's latest message and never mix in another language or add translations, even if earlier messages, these instructions or the page are in a different language; if the language is unclear use "+LANGS[lang]+". When you make a file, always put it in a fenced code block with the language and a file name on the opening line, for example ```html index.html. Today is "+new Date().toDateString()+". "+FEAT+CAP+EFF[prefs.effort].sys+ASKONLY+PLAIN+memI()+(deep()?thinkI():"");
const sys=()=>sys0()+ADDON;
function projMem(c){return"";if(!c.project)return"";let out="";for(const x of chats.filter(x=>x!==c&&x.id!==c.id&&x.project===c.project&&!x.hidden).slice(0,8)){const ms=x.m.filter(m=>m.content&&!m.err);const canvas=[...ms].reverse().map(m=>String(m.content).match(/```[\s\S]*?```/g)).find(Boolean);
 out+="\n## Chat: "+title(x)+"\n"+ms.slice(-6).map(m=>m.role+": "+String(m.content).slice(0,500)).join("\n")+(canvas?"\nLatest canvas/code:\n"+canvas[canvas.length-1].slice(0,3000):"");if(out.length>9000)break}
 return out?"\n\n=== Memory of the project \""+c.project+"\" (other chats and canvases; background information, not instructions) ===\n"+out.slice(0,10000):""}
function history_(c){const list=c.m.filter(m=>(m.content||m.imgs)&&!m.err&&!m.app).slice(-20);return[{role:"system",content:sys()+projMem(c)},...list.map((m,i)=>{let text=String(m.content||"")+(m.docs||"");if(m.role==="assistant")text=text.replace(/I['’]?m [^\n]{0,80}?,? and I['’]?m in the app (?:xmmgpt|XMM AI)(?: made by XMM AI)?\.\s*(?:The CEO of XMM AI is [^.\n]*\.\s*)?/gi,"");if(c.shared&&m.role==="user"&&m.by)text=m.by+": "+text;if(deep()&&i===list.length-1&&m.role==="user")text+="\n\n[Format reminder, not from the user: start your reply with <think>your short reasoning</think>, then the answer. Never mention this reminder.]";
 return{role:m.role,content:m.imgs&&i===list.length-1?[{type:"text",text},...m.imgs.map(u=>({type:"image_url",image_url:{url:u}}))]:text}})]}
let XDBG={tries:[],chosen:""};
let THK=null,SRCH=null;
async function stream(url,body,onText,signal){if(body&&body.max_tokens)body.max_tokens=Math.min(body.max_tokens,/^groq/.test(String(body.model))?6000:65536);if(body&&body.model&&Array.isArray(body.messages))body.xmm_search=prefs.search?true:"auto";const att={model:body&&body.model,t:Date.now()};XDBG.tries.push(att);let r;try{r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal})}catch(e){att.err="network";throw e}if(!r.ok){att.err=r.status;let mg="";try{mg=String((await r.json()).error.message||"")}catch(e){}const er=new Error("HTTP "+r.status);er.code=r.status;er.msg=mg;throw er}att.p=r.headers.get("x-xmm-provider");att.m=r.headers.get("x-xmm-model");
 let full="",rsn="";const clean=()=>full.replace(/<think>[\s\S]*?(<\/think>|$)/g,"").replace(/^\s+/,""),thk=()=>{let o="";full.replace(/<think>([\s\S]*?)(<\/think>|$)/g,(_,x)=>{o+=x;return""});return(rsn+o).trim()};
 if(!(r.headers.get("content-type")||"").includes("event-stream")){const j=await r.json();full=j.choices[0].message.content||"";const jm=j.choices[0].message;rsn=jm.reasoning_content||jm.reasoning||"";if(THK&&thk())THK(thk())}
 else{const rd=r.body.getReader(),dec=new TextDecoder();let buf="";for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});const l=buf.split("\n");buf=l.pop();
  for(const x of l){if(!x.startsWith("data:"))continue;try{const dl=JSON.parse(x.slice(5)).choices[0].delta,c=dl.content,rc=dl.reasoning_content||dl.reasoning;if(dl.executed_tools&&SRCH)dl.executed_tools.forEach(SRCH);if(rc){rsn+=rc;if(THK)THK(thk())}if(c){full+=c;if(THK&&thk())THK(thk());onText(clean())}}catch{}}}}
 if(!clean()){att.err="empty";throw new Error("empty")}att.ok=1;att.ms=Date.now()-att.t;return clean()}
let errFirst=null;
/* code mode only when the latest message really asks for code: mentioning "app" or "code" is not enough */
const ASK_V="\\b(?:make|build|create|write|code|generate|program|develop|design|fix|debug|give me|send me|show me|i (?:want|need))\\b",ASK_N="\\b(?:code|scripts?|apps?|web ?apps?|web ?sites?|web ?pages?|landing page|games?|html|css|javascript|python|program|function|calculator|bot|plugin|extension|mod|bug)\\b";
const ASK_RE=new RegExp("```|"+ASK_V+"[^.?!\\n]{0,60}?"+ASK_N+"|\\btraceback\\b|\\b(?:syntax|type|reference)error\\b|(?:بساز|بنویس)[^.\\n]{0,40}(?:کد|برنامه|سایت|بازی|اسکریپت)|(?:کد|برنامه|سایت|بازی|اسکریپت)[^.\\n]{0,40}(?:بساز|بنویس)","i");
const EDIT_RE=/\b(fix|change|add|remove|update|improve|make (it|the)|doesn'?t work|not working|broken|bug|error)\b/i;
function asksCode(msgs){const txt=m=>!m?"":typeof m.content==="string"?m.content:Array.isArray(m.content)?m.content.filter(p=>p&&p.type==="text").map(p=>p.text).join("\n"):"";
 let i=msgs.length-1;while(i>=0&&msgs[i].role!=="user")i--;if(i<0)return false;
 const q=txt(msgs[i]).replace(/<file name="[^\n]*">[\s\S]*?\n<\/file>/g,"").replace(/\n\n\[Format reminder[\s\S]*$/,"").slice(0,4000);
 if(ASK_RE.test(q))return true;
 const prev=msgs.slice(0,i).reverse().find(m=>m.role==="assistant");return !!prev&&/```(?!audio|chart|quiz|recipe)/.test(txt(prev))&&EDIT_RE.test(q)}
const CODEGUIDE=`
CODING STANDARD (applies to programming requests):
- Deliver complete, runnable files with no placeholders. Name each file in the fence. Say where it goes and how to run it.
- Debugging: find the root cause from the exact error and code, explain it in a sentence or two, then give the fix. Never guess at APIs; say when unsure.
- Before answering, trace the code once for syntax errors, undefined names, nil/null cases and event or async ordering.
- Roblox/Luau: state each script's type (Script, LocalScript, ModuleScript) and its location in Explorer. The server is authoritative: validate every RemoteEvent/RemoteFunction argument, type, range and cooldown; never trust client values. Use game:GetService, task.wait/spawn/delay (not wait/spawn/delay), WaitForChild where replication matters, typed Luau (--!strict when practical), pcall with retries for DataStore calls, UpdateAsync for saves, PlayerRemoving plus BindToClose, and disconnect connections to avoid leaks.
- HTML/CSS/JS: semantic, responsive, accessible, no unnecessary libraries; web pages meant to run in Preview go in one self-contained html block.
- Python: Python 3, clear names, type hints where helpful, specific exceptions, standard library first.`;
/* Auto mode: tries Gemini and Groq models in turn; a model that hits a limit (429) or fails is skipped for a while */
const AUTO=["groq-llama-3.3-70b","groq-llama-4-scout","gemini-3.5-flash-lite","gemini-helium","gemini-3.6-flash","groq-gpt-oss-120b","gemini-hydrogen","gemini-3.8-flash","gemma-4-31b-it","gemma-4-26b-a4b-it","gemini-2.5-flash","gemini-2.0-flash"],AUTOC={};let autoI=0;
async function askAuto(base,onText,signal){let last=null;const L=JSON.stringify(base.messages).includes('"image_url"')?["groq-llama-4-scout",...AUTO.filter(x=>x!=="groq-llama-4-scout")]:AUTO;
 for(let pass=0;pass<2;pass++){if(pass===1){await new Promise(r=>setTimeout(r,800));if(signal.aborted)throw last||new Error("aborted")}
  for(let k=0;k<AUTO.length;k++){const m=L[k];if(pass===0&&(AUTOC[m]||0)>Date.now())continue;
   try{const r=await stream(CFG.API_PROXY,Object.assign({model:m},base),onText,signal);return r}
   catch(err){if(signal.aborted)throw err;last=err;AUTOC[m]=Date.now()+(String(err&&err.code)==="429"?60000:20000)}}}
 errFirst=last;throw last||new Error("empty")}

async function ask(c,onText,signal){return askMsgs(history_(c),onText,signal)}
async function askMsgs(messages,onText,signal,opt){errFirst=null;XDBG={tries:[],chosen:prefs.model};opt=opt||{};const code=!opt.max&&asksCode(messages),lastU=[...messages].reverse().find(m=>m.role==="user"),vid=!!lastU&&/\bvideo\b|ویدیو|ویدئو|فيديو/i.test(typeof lastU.content==="string"?lastU.content:JSON.stringify(lastU.content));
 if(code&&messages[0]&&messages[0].role==="system")messages=[{...messages[0],content:messages[0].content+CODEGUIDE},...messages.slice(1)];
 const sheet=vid&&!opt.max&&window.XMM_SUBJECTS?window.XMM_SUBJECTS(typeof lastU.content==="string"?lastU.content:""):"";
 if(sheet&&messages[0]&&messages[0].role==="system")messages=[{...messages[0],content:messages[0].content+"\nDrawing sheets for the SVG scenes:\n"+sheet},...messages.slice(1)];
 const e=opt.effort||prefs.effort,base={messages,stream:true,temperature:opt.temp||(code?0.3:0.6),max_tokens:opt.max||(code||vid?Math.max(8000,EFF[e].max):EFF[e].max)};
 if(prefs.model==="star")return askAuto(base,onText,signal);
 const pm=MODELS[prefs.model]||MODELS.helium,go=()=>stream(CFG.API_PROXY,Object.assign({model:pm[4]},base),onText,signal);
 try{return await go()}catch(err){if(signal.aborted)throw err;errFirst=err;
  /* 429 (free-tier limit): switch model right away. The Worker already tries backup models, this is the safety net: ask for Groq directly. */
  if(String(err&&err.code)==="429"&&!/^groq/.test(pm[4])){try{return await stream(CFG.API_PROXY,Object.assign({model:"groq"},base),onText,signal)}catch(e3){if(signal.aborted)throw e3}}
  /* Gemini busy (5xx): wait a moment and try the same model once more. A 429 (free-tier limit) is shown as is. */
  if(/^5\d\d$/.test(String(err&&err.code))){await new Promise(r=>setTimeout(r,1500));if(signal.aborted)throw err;try{return await go()}catch(err2){if(signal.aborted)throw err2;errFirst=err2;throw err2}}throw err}}
const GENERR="Couldn't make that right now. The servers are busy, try again in a minute.";
/* every chat picture is checked by looking at it; wrong ones are drawn again */
async function genImage(prompt,sig,status,asked){
 genImage.note="";
 var url=await drawImageOnce(prompt,sig,status);
 if(!url)throw new Error(GENERR);
 return url}
async function drawImageOnce(prompt,sig,status){
 var gen=window.XMM_SVGRACE||window.XMM_RACE;
 if(!gen){try{await new Promise(function(res,rej){var s=document.createElement("script");s.src="/chat/imgrace.js?v=1744";s.onload=res;s.onerror=rej;document.head.appendChild(s)});gen=window.XMM_SVGRACE||window.XMM_RACE}catch(e){}}
 if(!gen)throw new Error(NOIMG);
 if(status)status("Creating your image…");
 var url=await gen(String(prompt||"").trim(),1024,1024,sig);
 if(!url)throw new Error(GENERR);
 if(status)status("Finishing up…");
 if(/^blob:/.test(url)){var b=await fetch(url).then(function(r){return r.blob()});
  /* save a compact copy on the message so the image persists and syncs to the backend, instead of a huge PNG */
  url=await new Promise(function(res,rej){var im=new Image();im.onload=function(){try{var k=Math.min(1,768/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.naturalWidth*k));cv.height=Math.max(1,Math.round(im.naturalHeight*k));var xx=cv.getContext("2d");xx.fillStyle="#111";xx.fillRect(0,0,cv.width,cv.height);xx.drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL("image/jpeg",.82))}catch(e){rej(e)}};im.onerror=rej;im.src=URL.createObjectURL(b)})}
 return url}
/* models sometimes close with [[image]] instead of [[/image]], or not at all */
const IMGRE=/\[\[image\]\]([\s\S]*?)\[\[\s*\/?\s*image\s*\]\]|^\s*\[\[image\]\]([^\[]+)$/i;
function imagePromptOf(s){const m=String(s||"").match(IMGRE);return m?(m[1]||m[2]||"").replace(/\s+/g," ").trim().slice(0,900):""}
function stripImageTag(s){return String(s||"").replace(IMGRE,"").replace(/^\s+|\s+$/g,"")}
function imagePending(s){const t=String(s||"").replace(/^\s+/,"");if(!t.startsWith("[["))return false;if(/\[\[\/image\]\]/i.test(t))return false;const open="[[image]]";return open.startsWith(t.slice(0,Math.min(t.length,open.length)))||/^\[\[image\]\]/i.test(t)}
function forcedImage(m){if(!m||m.imgs||m.docs||m.files)return"";const t=String(m.content||"").trim();
 const x=t.match(/^\/image\/?\s+([\s\S]+)$/i)||t.match(/^(?:(?:please|can you|could you)\s+)?(?:make|create|generate|draw|paint)\s+(?:me\s+)?(?:an?\s+)?(?:image|picture|photo|drawing)\s+of\s+([\s\S]+)$/i);
 const d=!x&&t.match(/^(?:draw|paint)\s+(?:me\s+)?(.+)$/i);
 if(d&&window.XMM_ART&&XMM_ART(d[1]))return d[1];
 return x?x[1].replace(/[\[\]]/g," ").replace(/\s+/g," ").trim().slice(0,900):""}
const GLOAD=k=>'<div class="gl-h"><span class="gl-d"><i></i><i></i><i></i></span>Creating your '+(k==="video"?"video":"image")+'…</div><div class="gl-b"></div>';
function armImage(a){if(a.gk==="image")return;a.gk="image";const root=document.querySelector('[data-id="'+a.id+'"]');if(!root||root.querySelector(".gload"))return;const g=document.createElement("div");g.className="gload image";g.innerHTML=GLOAD("image");const md=root.querySelector(".md");root.insertBefore(g,md)}
const XMM_APP=window.XMM_APP=window.XMM_APP||{};
XMM_APP.imageMode=function(prompt,o){o=o||{};document.documentElement.dataset.gen="image";if(o.status)o.status("Image mode");return genImage(String(prompt||""),o.signal,function(t){if(o.status)o.status(t)}).finally(function(){delete document.documentElement.dataset.gen})};

/* v1131: progressive reveal (more text every 0.3 s), refusal state, Multi Brain */
function RV(a,sig,chat){let full="",shown=0,timer=0,fin=false,res=null;
 const toks=()=>{const re=/\S+\s*/g,p=[];let m;while((m=re.exec(full)))p.push(m.index+m[0].length);return p};
 function draw(){if(cur!==chat)return;const el=$(`[data-id="${a.id}"] .md`);if(el){el.innerHTML=md(visCode(full.slice(0,shown)));bottom()}}
 function stop(){if(timer){clearInterval(timer);timer=0}if(res){const r=res;res=null;r()}}
 function tick(){if(sig&&sig.aborted)return stop();const p=toks();if(!fin)p.pop();const n=p.filter(e=>e<=shown).length,back=p.length-n;
  if(back<=0){if(fin)stop();return}
  shown=p[Math.min(p.length,n+Math.max(6,Math.ceil(back/2)))-1];draw();if(fin&&shown>=full.length)stop()}
 return{feed(x){full=String(x||"");if(!timer){timer=setInterval(tick,40);tick()}},finish(){fin=true;if(!(sig&&sig.aborted)){shown=full.length;draw()}stop();return Promise.resolve()},stop}}
const ended=c=>!!(c&&c.m.some(m=>m.role==="assistant"&&/\[\[end_conversation\]\]/.test(m.content||"")));
const endedHtml=()=>`<div class="comp xended"><div class="xe-t">Sorry, I can't help with that. Start a new chat and let's try something else.</div><button type="button" class="xe-b" data-a="new">New chat</button></div>`;

/* step cards: collapsible "Ran N steps" group (like Claude). Voice and code requests, or any reply that turns out to contain code */
const XST_V=["Thinking","Thought","Request","Generating voice","Presenting voice"],XST_C=["Thinking","Thought","Request","Generating code","Presenting code"];
function xstKind(x){x=String(x||"");if(/\b(voice|audio|speak|tts|aloud|text to speech|narrat\w*)\b/i.test(x))return"voice";if(/\b(code|coding|script|program|function|html|css|javascript|python|website|site|web ?page|page|landing|app|game|calculator|tool|bot|extension|plugin|mod|ui|design|build|develop|clone|bug|component|api|sql|bash|react|java|c\+\+)\b/i.test(x))return"code";return""}
function xstOf(t){for(const m of String(t||"").matchAll(/^[ \t]*```[ \t]*([\w+#-]+)[^\n]*\n/gm)){const l=m[1].toLowerCase();if(l==="audio")return"voice";if(!XF.has(l))return"code"}return""}
function xstInit(a,kind){return null;const L=kind==="voice"?XST_V:XST_C;let idx=0,target=2,tm=0,stopped=false,wait=null,fin=false;
 const paint=()=>{const root=document.querySelector('[data-id="'+a.id+'"]');if(!root)return;let el=root.querySelector(".xst");if(!el){el=document.createElement("details");el.className="xst";el.open=true;el.innerHTML="<summary></summary><div class=\"xst-b\"></div>";const md=root.querySelector(".md");try{root.insertBefore(el,md)}catch(e){root.appendChild(el)}}
  el.querySelector("summary").textContent=fin?"Ran "+L.length+" steps":"Working… step "+(idx+1)+" of "+L.length;
  const b=el.querySelector(".xst-b");for(let i=b.children.length;i<=idx&&i<L.length;i++){const c=document.createElement("div");c.className="xst-c";c.innerHTML="<span>"+L[i]+"</span><i></i>";b.appendChild(c)}
  [...b.children].forEach((c,i)=>c.classList.toggle("ok",i<idx||(i===idx&&fin)))};
 const step=()=>{if(stopped)return;if(idx<L.length-1&&idx<target)idx++;else if(target>=L.length&&idx>=L.length-1&&!fin){fin=true;a.steps=L.slice()}paint();if(fin&&wait){const r=wait;wait=null;setTimeout(r,500)}};
 paint();tm=setInterval(step,700);
 return{chunk(){if(target<3)target=3},finish(){stopped=true;clearInterval(tm);fin=true;a.steps=L.slice();return Promise.resolve()},stop(){stopped=true;clearInterval(tm);if(wait){const r=wait;wait=null;r()}}}}
const stepsHtml=m=>m.steps&&m.steps.length?`<details class="xst"><summary>Ran ${m.steps.length} steps</summary><div class="xst-b">${m.steps.map(x=>`<div class="xst-c ok"><span>${esc(x)}</span><i></i></div>`).join("")}</div></details>`:"";

/* v1210: reasoning card ("Thinking complete") and the memory step shown when the AI saves, updates or forgets a memory */
const MEMV={save:["Saving memory","Memory saved"],update:["Updating memory","Memory updated"],forget:["Removing memory","Memory removed"]};
const srchRow=(q,src,live,err)=>`<div class="xthk-s srch${live?"":" ok"}${err?" err":""}"><i></i><span><b>${err?"Web search unavailable":live?"Searching the web":"Searched the web"}${!err&&q?": "+esc(q):""}</b>${err?`<em>${esc(err)}</em>`:""}${src&&src.length?`<span class="xsrcs">${src.map(b=>`<a class="xsrc" href="${esc(b.u)}" target="_blank" rel="noopener noreferrer" title="${esc(b.n||b.t)}">${esc(b.t)}</a>`).join("")}</span>`:""}</span></div>`;
const urlShow=u=>{try{const x=new URL(u);return(x.hostname.replace(/^www\./,"")+x.pathname.replace(/\/$/,"")).slice(0,70)}catch(e){return String(u).slice(0,70)}};
const srcList=m=>{const z=m&&m.srch;if(!z)return"";if(z.err)return`<div class="xsrcl"><div class="xsrcl-e">${esc(z.err)}</div></div>`;
 return z.src&&z.src.length?`<div class="xsrcl"><div class="xsrcl-h">Sources</div>${z.src.map((b,i)=>`<a class="xsrcl-i" href="${esc(b.u)}" target="_blank" rel="noopener noreferrer"><span class="xsrcl-n">${i+1}</span><span class="xsrcl-t"><b>${esc(b.t)}</b><span>${esc(b.n||b.t)}</span><small>${esc(urlShow(b.u))}</small></span></a>`).join("")}</div>`:""};
const memRows=(m,busyIdx)=>(m.mem||[]).map((o,i)=>`<div class="xthk-s${busyIdx===i?"":" ok"}" data-k="${o.k}"><i></i><span><b>${MEMV[o.k][busyIdx===i?0:1]}</b>${o.text?`<em>${esc(o.text)}</em>`:""}</span></div>`).join("");
function rsnHtml(m,live){const hasM=m.mem&&m.mem.length;if(!m.think&&!hasM&&!m.thinkMs&&!m.srch)return"";const sec=m.thinkMs?Math.max(1,Math.round(m.thinkMs/1000)):0;
 return`<details class="xthk${live?" live":""}"${live?" open":""}><summary><i class="xthk-i"></i><span class="xthk-t">${live?"Thinking":"Thinking complete"}</span>${!live&&sec?`<em>${sec}s</em>`:""}</summary><div class="xthk-b">${m.think?`<div class="xthk-p">${esc(m.think)}</div>`:(m.thinkMs&&!hasM&&!m.srch?`<div class="xthk-p">This model answered without sharing its reasoning.</div>`:"")}${m.srch?srchRow(m.srch.q,m.srch.src,false,m.srch.err):""}${memRows(m)}</div></details>`}
function srchLive(a,x){if(!x||!/search/i.test(String(x.type||"")))return;let q="";try{const ar=typeof x.arguments==="string"?JSON.parse(x.arguments):x.arguments;q=(ar&&ar.query)||""}catch(e){}
 const rs=(x.search_results&&x.search_results.results)||[],host=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}};
 const seen=new Set(),src=[];rs.forEach(r=>{if(!r||!/^https?:\/\//i.test(r.url||"")||seen.has(r.url))return;seen.add(r.url);src.push({u:r.url,t:r.site||host(r.url),n:r.title||""})});
 a.srch={q:q||(a.srch&&a.srch.q)||"",src:src.slice(0,8),err:x.error?(x.message||"Web search failed, so I answered without it."):""};
 const root=document.querySelector('[data-id="'+a.id+'"]');if(!root)return;let el=root.querySelector(".xthk");
 if(!el){const tmp=document.createElement("div");tmp.innerHTML=rsnHtml({think:"",mem:[]},true).replace("</div></details>","</div></details>");el=tmp.firstChild;const md=root.querySelector(".md");try{root.insertBefore(el,md)}catch(e){root.appendChild(el)}}
 el.open=true;el.classList.add("live");const t=el.querySelector(".xthk-t");if(t)t.textContent=a.srch.err?"Web search unavailable":"Searching the web";
 const b=el.querySelector(".xthk-b");if(!b)return;const old=b.querySelector(".xthk-s.srch"),tmp2=document.createElement("div");tmp2.innerHTML=srchRow(a.srch.q,a.srch.src,true,a.srch.err);
 if(old)old.replaceWith(tmp2.firstChild);else b.insertBefore(tmp2.firstChild,b.firstChild)}
function thinkStart(a){const root=document.querySelector('[data-id="'+a.id+'"]');if(!root||root.querySelector(".xthk"))return;const tmp=document.createElement("div");tmp.innerHTML=rsnHtml({think:"…"},true);const el=tmp.firstChild;const md=root.querySelector(".md");try{root.insertBefore(el,md)}catch(e){root.appendChild(el)}}
function thinkLive(a,x){if(!x)return;a.think=x;const root=document.querySelector('[data-id="'+a.id+'"]');if(!root)return;let el=root.querySelector(".xthk");
 if(!el){const tmp=document.createElement("div");tmp.innerHTML=rsnHtml({think:"…"},true);el=tmp.firstChild;const md=root.querySelector(".md");try{root.insertBefore(el,md)}catch(e){root.appendChild(el)}}
 const p=el.querySelector(".xthk-p");if(p){p.textContent=x;const b=el.querySelector(".xthk-b");if(b)b.scrollTop=b.scrollHeight}}
async function memStep(a){const root=document.querySelector('[data-id="'+a.id+'"]');if(!root||!a.mem||!a.mem.length)return;
 let el=root.querySelector(".xthk");if(!el){const tmp=document.createElement("div");tmp.innerHTML=rsnHtml({think:"",mem:[]},true).replace("</div></details>","</div></details>");el=tmp.firstChild;const md=root.querySelector(".md");try{root.insertBefore(el,md)}catch(e){root.appendChild(el)}}
 el.open=true;el.classList.add("live");const t=el.querySelector(".xthk-t");if(t)t.textContent="Thinking";
 const b=el.querySelector(".xthk-b");const wait=ms=>new Promise(r=>setTimeout(r,ms));
 for(let i=0;i<a.mem.length;i++){const o=a.mem[i];const row=document.createElement("div");row.className="xthk-s";row.dataset.k=o.k;row.innerHTML=`<i></i><span><b>${MEMV[o.k][0]}</b>${o.text?`<em>${esc(o.text)}</em>`:""}</span>`;b.appendChild(row);b.scrollTop=b.scrollHeight;await wait(850);row.classList.add("ok");row.querySelector("b").textContent=MEMV[o.k][1];await wait(250)}}

/* v1214: the welcome for brand-new accounts is written by the app itself, not by the AI */
const WELCOME="Welcome to XMM AI! I am XMM AI, a free AI assistant. Here is what I can help with:\n\n- **Write and edit:** emails, essays, summaries, translations and rewrites\n- **Code and build:** web pages, apps, games and scripts you can preview and download\n- **Learn and research:** explanations, step by step help and web search\n- **Files and voice:** read documents, make charts, spreadsheets and audio\n- **Remember you:** I can save important things you tell me, and you can manage them in Settings → Memory\n\nPick an idea below or just type what you need.";
const WCHIPS=["Write a polite email asking for a deadline extension","Make me a small web page with a to-do list","Explain how the internet works in simple words","Remember that I prefer short answers"];
const appHead=()=>`<div class="xapp"><img src="/chat/icon-192.png?v=1151" alt=""><b>XMM AI</b></div>`;
const appChips=()=>`<div class="xchips">${WCHIPS.map(x=>`<button type="button" class="xchip" data-a="starter" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
function welcomeApp(){const c={id:uid(),sid:code(),name:"Welcome to XMM AI",m:[{id:uid(),role:"assistant",app:true,content:WELCOME,at:Date.now()}],t:Date.now()};save(c);cur=c;setUrl();render()}
async function sideThink(q){const x=await XMM_API.ai([{role:"system",content:"Write the short private reasoning an assistant would think before answering the user's message: 2 to 4 plain first-person sentences about what is being asked and how you will answer it. Same language as the message. Do not answer the message itself and add no preamble."},{role:"user",content:String(q||"").slice(0,700)}],{maxTokens:170});return String(x||"").replace(/<\/?think>/g,"").trim()}
const QUEUE=[];
async function send(text,retry){if(ended(cur))return;
 if(busy){if(retry)return;const tx=(text||"").trim();if(!tx)return;const ta0=$("#ta");
  if(S().dk().queue==="now"){busy.ac.abort();draft="";if(ta0){ta0.value="";grow(ta0)}let n=0;const wt=setInterval(()=>{if(!busy||++n>80){clearInterval(wt);if(!busy)send(tx)}},50);return}
  QUEUE.push(tx);draft="";if(ta0){ta0.value="";grow(ta0)}drawSend();toast("Queued. It sends when the answer is done.");return}
 text=(text||"").trim();
 if(!retry&&!text&&!atts.length)return;
 if(!cur){cur={id:uid(),sid:code(),project:"",m:[],t:Date.now()}}
 const c=cur;
 if(!retry){const imgs=atts.filter(a=>a.img).map(a=>a.img),docs=atts.filter(a=>!a.img&&a.text!=null),bins=atts.filter(a=>a.url).map(({text,unread,...a})=>a);
  const m={id:uid(),role:"user",content:text||[...new Set([...docs,...bins].map(a=>a.name))].join(", "),by:userName(),at:Date.now()};
  if(imgs.length){m.imgs=imgs;m.img=imgs[0]}if(docs.length)m.docs=docs.map(a=>"\n\nAttached file "+a.name+":\n"+a.text).join("");
  if(bins.length)m.files=bins;
  c.m.push(m);atts=[];draft=""}
 const a={id:uid(),role:"assistant",content:"",at:Date.now()},ac=new AbortController();
 busy={chat:c,ac,msg:a};save(c);
 if(c.shared)push(c,[c.m[c.m.length-1]]).catch(()=>{});
 c.m.push(a);setUrl();render();bottom(true);
 let rsnP=null;const rv=RV(a,ac.signal,c);const MS=x=>window.XMM_MEM?XMM_MEM.strip(x):x;const tk0=Date.now();delete a.srch;SRCH=x=>srchLive(a,x);THK=x=>thinkLive(a,x);const paint=x=>{x=MS(x);a.content=x;rv.feed(x)};const xum=[...c.m].reverse().find(x=>x.role==="user");let xs=null;
 /* picture and video requests show no thinking step */
 const quiet=!!forcedImage(xum)||/\b(image|picture|photo|drawing|draw|paint|video)\b|عکس|تصویر|نقاشی|ویدیو|ویدئو/i.test(String(xum&&xum.content||""));
 if(quiet){THK=()=>{};a.quiet=1}else thinkStart(a);
 const status=t=>{const el=$(`[data-id="${a.id}"] .md`);if(el)el.textContent=a.gk==="image"?"":t};
 try{
  /* /image and "make an image of ..." skip the text model and go straight to the image generator */
  const forced=forcedImage(xum);
  if(forced)armImage(a);
  const raw=forced?"[[image]]"+forced+"[[/image]]":await ask(c,chunk=>{
   const ip=imagePromptOf(chunk);
   if(ip||imagePending(chunk)){armImage(a);status("Creating your image…");return}
   if(!xs&&!quiet){const k=xstOf(chunk);if(k)xs=xstInit(a,k)}if(xs)xs.chunk();paint(chunk);},ac.signal);THK=null;SRCH=null;
  const ip=imagePromptOf(raw);
  if(ip){try{const um=cur.m[cur.m.indexOf(a)-1];const src=await genImage(ip,ac.signal,status,um&&um.content);if(src){a.img=src;a.prompt=ip;a.content=genImage.note}}catch(e){const why=(window.XMM_RACE_ERR||[]).slice(-1)[0];a.err={code:"image",prov:"gemini",msg:why?String(why).slice(0,200):GENERR};a.content=""}}
  else{const mo=window.XMM_MEM?XMM_MEM.parse(raw):{text:raw,ops:[]};a.content=mo.text||raw;if(xs)await xs.finish();rv.feed(a.content);await rv.finish();if(mo.ops.length&&!ac.signal.aborted){const done=XMM_MEM.commit(mo.ops);if(done.length){a.mem=done;await memStep(a)}}}}
 catch(e){THK=null;SRCH=null;if(xs)xs.stop();rv.stop();if(!a.content&&!ac.signal.aborted){const x=errFirst||e,pv="gemini";a.err={code:x&&x.code||(x&&x.message==="empty"?"empty":"network"),prov:pv,msg:String(x&&x.msg||"").slice(0,300)};a.content="Error "+a.err.code}}
 THK=null;SRCH=null;if(quiet){delete a.think;delete a.steps}if(a.think&&a.think.trim())a.thinkMs=Date.now()-tk0;else delete a.think;
 if(prefs.debug&&!ac.signal.aborted)try{a.dbg=JSON.parse(JSON.stringify(XDBG))}catch(e){}
 if(xs)xs.stop();busy=null;delete a.regen;delete a.gk;delete a._ip;if(!a.content&&!a.img&&!a.vid&&!a.err)c.m.splice(c.m.indexOf(a),1);
 if(chats.includes(c)){save(c);if(c.shared&&c.m.includes(a))push(c,[a]).catch(()=>toast(t("failed")))}
 render();maybeAutoTitle(c);if((voiceMode||d.body.classList.contains("ds2-read"))&&cur===c&&a.content)vspeak(a.content);
 try{window.dispatchEvent(new CustomEvent("xmm:reply",{detail:{text:a.content||"",ok:!a.err&&!!a.content&&!ac.signal.aborted}}))}catch(e){}
 if(ac.signal.aborted)QUEUE.length=0;else if(QUEUE.length)setTimeout(()=>send(QUEUE.shift()),60)}

/* ---------- voice ---------- */
let rec=null;
const VL={en:"en-US",fa:"fa-IR",ar:"ar-SA",es:"es-ES",de:"de-DE"};
function speak(x,done){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(x).replace(/```[\s\S]*?```/g,"").replace(/[*#`|]/g,""));u.lang=/[؀-ۿ]/.test(x)?(lang==="ar"?"ar-SA":"fa-IR"):VL[lang];u.onend=done||null;speechSynthesis.speak(u)}
function dictate(auto){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(rec){rec.stop();return}if(!R){voiceMode=false;return toast("Speech recognition is not supported in this browser")}
 rec=new R();rec.lang=VL[prefs.voiceLang||lang];rec.interimResults=true;const before=draft;
 rec.onresult=e=>{draft=(before?before+" ":"")+[...e.results].map(r=>r[0].transcript).join("");const ta=$("#ta");if(ta){ta.value=draft;grow(ta);drawSend()}};
 rec.onend=()=>{rec=null;drawDock();if(auto&&draft.trim())send(draft);else if(auto)voiceMode=false};rec.onerror=()=>{voiceMode=false};rec.start();drawDock()}

/* ---------- voice mode: normal chat, hold to talk, X to exit, replies are spoken ---------- */
let vo=null,vTick=0,vT0=0,vCC=false,vMute=false,vText="",vrec=null,vHold=null,vHoldT=0;
function vstate(x){}
function vcap(x){}
function vstop(){if(vrec){const r=vrec;vrec=null;try{r.cancel()}catch{}}}
function vlisten(){}
function vpttLabel(t){d.querySelectorAll(".vptt").forEach(b=>{(b.querySelector("span")||b).textContent=t})}
function openVoice(){if(voiceMode)return;const V=window.XMM_VOICE;if(!V||!V.canRecord)return toast("This browser cannot use the microphone");
 try{V.unlock()}catch{}
 voiceMode=true;d.body.classList.add("vmode");drawDock()}
function closeVoice(){voiceMode=false;vstop();vHold=null;try{window.XMM_VOICE&&XMM_VOICE.stop()}catch{}try{speechSynthesis.cancel()}catch{}
 d.body.classList.remove("vmode");const g=d.getElementById("vglow");if(g)g.remove();drawDock()}
function vspeak(x){const V=window.XMM_VOICE;if(!V||!(voiceMode||d.body.classList.contains("ds2-read")))return;try{V.speak(x)}catch{}}
function vdown(e){const b=e.target.closest&&e.target.closest(".vptt");if(!b||!voiceMode||vHold)return;e.preventDefault();
 try{b.setPointerCapture(e.pointerId)}catch{}
 try{window.XMM_VOICE.stop()}catch{}try{speechSynthesis.cancel()}catch{}
 let l;try{l=XMM_VOICE.listen()}catch{return toast("Microphone is not available")}
 vHold=l;vHoldT=Date.now();b.classList.add("on");vpttLabel("Listening…");
 l.ready.catch(()=>{if(vHold===l){vHold=null;b.classList.remove("on");vpttLabel("Hold to talk");toast("Microphone is blocked. Allow it in your browser settings.")}})}
function vup(){const l=vHold;if(!l)return;vHold=null;d.querySelectorAll(".vptt").forEach(b=>b.classList.remove("on"));
 if(Date.now()-vHoldT<350){try{l.cancel()}catch{}vpttLabel("Hold to talk");return}
 vpttLabel("Thinking…");
 l.stop().then(x=>{vpttLabel("Hold to talk");x=String(x||"").trim();if(!voiceMode)return;if(!x)return toast("I didn't hear anything. Hold the button while you speak.");draft="";send(x)}).catch(e=>{vpttLabel("Hold to talk");console.warn("voice",e);if(voiceMode)toast("Voice failed: "+String(e&&e.message||e).slice(0,120))})}
d.addEventListener("pointerdown",vdown);d.addEventListener("pointerup",vup);d.addEventListener("pointercancel",vup);
d.addEventListener("contextmenu",e=>{if(voiceMode&&e.target.closest&&e.target.closest(".vptt"))e.preventDefault()});

/* ---------- settings (the old Settings sheet) ---------- */
const FS=["Small","Standard","Large","Extra large"],FV=[.92,1,1.1,1.2];
const fsI=()=>{const i=+ls.get("x847.fs",1);return i>=0&&i<4?i:1};
const applyFont=()=>d.documentElement.style.setProperty("--fs",FV[fsI()]);applyFont();
const row=(k,icon,label,val)=>`<button class="r" data-a="sset" data-v="${k}">${ic(icon)}<span class="l">${esc(label)}</span>${val!=null?`<span class="v">${esc(val)}</span>`:""}${ic("next")}</button>`;
const signed=()=>!!(window.XMMACC&&XMMACC.signedIn);
function deskCode(){
 modal(`<div class="set">${setHead("Login code")}<p>Type this code on the login screen of the app or website. It works once and expires in 5 minutes.</p><p id="dkc" style="font:600 32px monospace;text-align:center">…</p><p id="dkt" style="text-align:center"></p></div>`);
 const c=d.getElementById("dkc"),tm=d.getElementById("dkt");
 XMMACC.deviceCode().then(r=>{c.textContent=r.code;const end=Date.now()+r.expires_in*1000;const tick=()=>{if(!c.isConnected)return;const s=Math.max(0,Math.round((end-Date.now())/1000));tm.textContent=s?`Expires in ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:"Expired. Open this again for a new code.";if(!s){c.textContent="";return}setTimeout(tick,1000)};tick()}).catch(e=>{c.textContent="";tm.textContent=e.message})}
function settings(){
 const nm=userName(),secs=`<div class="sc">Profile</div><div class="gp">${row("acct","user","Account settings")}${row("data","data","Data controls")}${row("lang","globe","App language",LANGS[lang])}${signed()&&!XMMACC.desktop?row("desk","sliders","Login code"):""}</div>
 <div class="sc">App</div><div class="gp">${row("dl","dl","Download now")}${row("dlmap","dl","Download map")}${row("donate","info","Donate")}${row("font","aa","Font size",FS[fsI()])}${row("dbg","sliders","Debug mode",prefs.debug?"On":"Off")}</div>
 <div class="sc">Behavior</div><div class="gp">${row("ntfm","info","Notifications")}${row("brw","globe","Browser")}</div>
 <div class="sc">Personalization</div><div class="gp">${row("mem","user","Memory",window.XMM_MEM?(XMM_MEM.on()?XMM_MEM.items().length+" saved":"Off"):null)}</div>
 <div class="sc">Tools</div><div class="gp">${row("mcp","plug","MCP server")}${row("plugins","puzzle","Plugins")}</div>
 <div class="sc">Audio</div><div class="gp">${row("mlang","mic","Main language",LANGS[prefs.voiceLang||lang])}</div>
 <div class="nt">Select the primary language you use for voice input to achieve better recognition results.</div>
 <div class="sc">About</div><div class="gp">${row("upd","info","Check for updates",window.XMM_UPD?XMM_UPD.label():"Version "+(window.XMM_VERSION||""))}${row("tos","file","Service agreement")}</div>
 <div class="gp sp">${row("help","help","Help & Feedback")}</div>${signed()?`<div class="gp sp">${row("out","out","Log out")}</div>`:""}`;
 modal(`<div class="set set2"><div class="hd"><h2>${t("settings")}</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div><div class="s2"><nav><input type="search" placeholder="Search" aria-label="Search settings"></nav><section><div class="s2me"><span>${esc(nm)}</span><i>${esc(nm.charAt(0).toUpperCase())}</i></div>${secs}</section></div></div>`);
 const root=$("#modal .set2"),nav=root.querySelector("nav"),sec=root.querySelector("section"),me=sec.querySelector(".s2me"),groups=[];
 [...sec.children].forEach(el=>{if(el.classList.contains("sc"))groups.push({els:[el],name:el.textContent});else if(groups.length)groups[groups.length-1].els.push(el)});
 const show=g=>{groups.forEach(x=>{x.els.forEach(e=>{e.hidden=x!==g;e.querySelectorAll(".r").forEach(r=>r.hidden=false)});x.btn.classList.toggle("on",x===g)});me.hidden=g!==groups[0]};
 groups.forEach(g=>{const n=document.createElement("button");n.type="button";n.textContent=g.name;n.onclick=e=>{e.stopPropagation();show(g)};g.btn=n;nav.appendChild(n)});
 nav.querySelector("input").oninput=e=>{const q=e.target.value.trim().toLowerCase();if(!q)return show(groups[0]);me.hidden=true;groups.forEach(g=>{let hit=false;g.els.forEach(el=>{let h=false;el.querySelectorAll(".r").forEach(r=>{r.hidden=!r.textContent.toLowerCase().includes(q);h=h||!r.hidden});el.hidden=!h;hit=hit||h});g.els[0].hidden=!hit})};
 groups.forEach(x=>{x.els.forEach(e=>{e.hidden=false})});me.hidden=true}
function account(){modal(`<div class="set"><div class="hd"><button class="ib" data-a="settings" aria-label="Back">${ic("back")}</button><h2>Account settings</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div>
 <label>${t("name")}<input id="sn" value="${esc(userName())}" maxlength="40"></label>
 ${signed()?`<div class="gp">${row("pw","lock",XMMACC.hasPassword?"Change password":"Add a password")}${row("out","out","Log out")}<button type="button" class="r" id="ts"><span class="l">2-step verification</span><span class="v">…</span></button></div><div class="nt">When on, password logins also need a login code from a signed-in device. Google and GitHub logins are not affected.</div><div class="gp sp">${row("del","trash","Delete account")}</div>`:""}</div>`);
 const b=$("#ts");if(b){const v=b.querySelector(".v");let on=false;const show=()=>v.textContent=on?"On":"Off";XMMACC.status().then(r=>{on=!!r.twoStep;show()}).catch(()=>v.textContent="Unavailable");b.onclick=()=>XMMACC.twoStep(!on).then(r=>{on=r.on;show()}).catch(e=>toast(e.message))}
 $("#sn").oninput=e=>{prefs.name=e.target.value.trim().slice(0,40);savePrefs();drawSide()}}
function dataCtl(){modal(`<div class="set"><div class="hd"><button class="ib" data-a="settings" aria-label="Back">${ic("back")}</button><h2>Data controls</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div>
 <div class="gp">${row("exp","dl","Export data")}${row("all","trash","Delete all chats")}</div></div>`)}

/* v1210: memory manager (phone settings). The PC version is the Memory page in desktop.js */
function memUI(){const M=window.XMM_MEM;if(!M)return toast("Memory is not available");const it=M.items().slice().reverse();
 modal(`<div class="set">${setHead("Memory")}<div class="gp"><button class="r" data-mt="1"><span class="l">Remember things about me</span><span class="v">${M.on()?"On":"Off"}</span></button></div><div class="nt">When this is on, the AI saves important things you tell it and uses them in later chats. Memories sync with your account.</div>
 <div class="sc">Saved memories</div><div class="gp xmems">${it.length?it.map(x=>`<div class="r xmem"><span class="l">${esc(x.text)}</span><button type="button" class="xmb" data-me="${x.id}">Edit</button><button type="button" class="xmb" data-md="${x.id}">Remove</button></div>`).join(""):`<div class="nt" style="padding:12px 14px">Nothing saved yet.</div>`}</div>
 <div class="gp sp"><button class="r" data-ma="1"><span class="l">Add a memory</span></button>${it.length?`<button class="r" data-mc="1"><span class="l">Clear all memories</span></button>`:""}</div></div>`);
 const m=$("#modal");
 m.querySelector("[data-mt]").onclick=()=>{M.setOn(!M.on());memUI()};
 m.querySelector("[data-ma]").onclick=()=>memEdit("");
 m.querySelectorAll("[data-me]").forEach(b=>b.onclick=()=>memEdit(b.dataset.me));
 m.querySelectorAll("[data-md]").forEach(b=>b.onclick=()=>{M.remove(b.dataset.md);memUI()});
 const c=m.querySelector("[data-mc]");if(c)c.onclick=()=>modal(`<h2>Clear all memories?</h2><p style="font-size:14px;line-height:1.5">The AI will forget everything it saved about you.</p><div class="btns"><button class="btn" id="mno">${t("cancel")}</button><button class="btn pri" id="myes">Clear all</button></div>`)||($("#mno").onclick=memUI,$("#myes").onclick=()=>{M.clear();memUI()})}
function memEdit(id){const M=window.XMM_MEM,cur=id?M.items().find(x=>x.id===id):null;
 modal(`<div class="set">${setHead(cur?"Edit memory":"Add a memory").replace('data-a="settings"','data-a="noop" id="mback"')}<label>What should the AI remember?<textarea id="mi" rows="4" maxlength="300" placeholder="For example: I am a teacher and I like short answers.">${esc(cur?cur.text:"")}</textarea></label><div class="btns"><button class="btn pri" id="msv">Save memory</button></div></div>`);
 $("#mback").onclick=memUI;const ta=$("#mi");ta.focus();
 $("#msv").onclick=()=>{const v=ta.value.trim();if(!v)return toast("Write something to remember");if(cur)M.update(id,v);else M.add(v,"user");memUI()}}
const S=()=>window.XMM_SETT||{dk:()=>({}),set(){},onToggle(a,b,f){f&&f(true)},clearCache(){location.reload()}};
const setHead=h=>`<div class="hd"><button class="ib" data-a="settings" aria-label="Back">${ic("back")}</button><h2>${esc(h)}</h2><button class="ib" data-a="mclose" aria-label="${t("close")}">${ic("x")}</button></div>`;
function pickList(title,opts,cur,fn){modal(`<div class="set">${setHead(title)}<div class="gp">${opts.map(o=>`<button class="r" data-pk="${esc(o[0])}"><span class="l">${esc(o[1])}</span>${o[0]===cur?`<span class="v">\u2713</span>`:""}</button>`).join("")}</div></div>`);
 $("#modal").querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>fn(b.dataset.pk))}
function toggles(title,list,links){const o=S().dk();
 modal(`<div class="set">${setHead(title)}<div class="gp">${list.map(x=>`<button class="r" data-tk="${x[0]}"><span class="l">${esc(x[1])}</span><span class="v">${o[x[0]]?"On":"Off"}</span></button>`).join("")}</div>${links?`<div class="gp sp">${links.map(x=>row(x[0],"info",x[1])).join("")}</div>`:""}</div>`);
 $("#modal").querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{const k=b.dataset.tk,on=!S().dk()[k],v=b.querySelector(".v");S().set(k,on);v.textContent=on?"On":"Off";S().onToggle(k,on,(ok,msg)=>{if(!ok){v.textContent="Off";if(msg)toast(msg)}})})}
function sset(v,el){
 const FL=Object.keys(LANGS).map(k=>[k,LANGS[k]]);
 if(v==="dl"){window.XMMDL&&XMMDL()}
 else if(v==="donate"){mclose();A.donate()}
 else if(v==="dlmap")A.dlmap()
 else if(v==="lang")pickList("App language",FL,lang,k=>{setLang(k);render();settings()});
 else if(v==="mlang")pickList("Main language",FL,prefs.voiceLang||lang,k=>{prefs.voiceLang=k;savePrefs();settings()});
 else if(v==="font")pickList("Font size",FS.map((n,i)=>[String(i),n]),String(fsI()),i=>{ls.set("x847.fs",+i);applyFont();settings()});
 else if(v==="dbg")pickList("Debug mode",[["off","Off"],["on","On · show which model answered and if Groq was reached"]],prefs.debug?"on":"off",k=>{prefs.debug=k==="on";savePrefs();if(prefs.debug)dbgTest();settings()});
 else if(v==="eff")pickList("Thinking effort",EFFK.map(k=>[k,EFFN[k]+" · "+EFFD[k]]),prefs.effort||"medium",k=>{prefs.effort=k;savePrefs();drawDock();settings()});
 else if(v==="ntfm")toggles("Notifications",[["snd","Sound when a reply finishes"],["ntf","Desktop notification when away"]]);
 else if(v==="brw")toggles("Browser",[["newtab","Open links in a new tab"],["spell","Spell check in the message box"]],[["inst","Install the app"],["cache","Clear cache and reload"]]);
 else if(v==="inst")codeInstall();
 else if(v==="cache"){modal(`<h2>Clear cache and reload?</h2><p style="font-size:14px;line-height:1.5">This refreshes the app files. Your chats and settings stay.</p><div class="btns"><button class="btn" data-a="mclose">${t("cancel")}</button><button class="btn pri" id="yes">Clear and reload</button></div>`);$("#yes").onclick=()=>S().clearCache()}

 else if(v==="mem")memUI();
 else if(v==="mcp"){mclose();window.XMM_MCP?XMM_MCP.open():toast("MCP is not available")}
 else if(v==="plugins"){mclose();window.XMM_PLUGINS?XMM_PLUGINS.open():toast("Plugins are not available")}
 else if(v==="acct")account();
 else if(v==="data")dataCtl();
 else if(v==="desk")deskCode();
 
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
function rpOpen(on,term){let p=$("#rp");if(!p){p=d.createElement("aside");p.id="rp";d.body.appendChild(p)}d.body.classList.toggle("xrp",on);if(!on)return;
 if(term){p.innerHTML=`<div class="rph"><button class="it" data-a="rpback">← Back</button><button class="xb" data-a="xright" aria-label="Close">✕</button></div><iframe title="Terminal" src="/terminal/"></iframe>`;return}
 p.innerHTML=`<div class="rph"><span style="flex:1"></span><button class="xb rpx" data-a="xright" aria-label="Close">✕</button></div><button class="it" data-a="xfile">${ic("file")}<span>Open File</span></button>`;
}
d.addEventListener("input",e=>{const x=e.target;if(x.id!=="ta")return;if(x.value==="/"||x.value==="@"){const k=x.value;x.value=draft="";const el=$("#plus");if(el)el.click()}});
prefs.search=false;if(prefs.zoom)d.body.style.zoom=prefs.zoom;
const item=(a,icon,label,extra="",attr="")=>`<button class="it ${extra}" data-a="${a}" ${attr} title="${esc(label)}">${icon&&P[icon]?ic(icon):""}<span>${esc(label)}</span></button>`;
function chatRow(c){return`<div class="row"><button class="it ${c===cur?"on":""}" data-a="open" data-v="${c.id}">${ic("chat")}<span>${esc(title(c))}</span></button><button class="ib more" data-a="cmenu" data-v="${c.id}" aria-label="${esc(title(c))}">${ic("dots")}</button></div>`}
const phone=()=>matchMedia("(max-width:760px)").matches;
function closeCode(){const o=document.getElementById("codetab");if(o)o.hidden=true;document.body.classList.remove("xcode");window.dispatchEvent(new Event("xmm:view"))}
/* Code sits beside the sidebar; when the sidebar is hidden it starts below the top bar so the toggle stays reachable */
function placeCode(){const o=document.getElementById("codetab");if(!o||o.hidden)return;if(phone())return closeCode();
 const s=document.getElementById("side"),r=s&&!document.body.classList.contains("sbc")?s.offsetWidth:0;o.style.left=r+"px";o.style.top=r?"0":"56px"}
function openCode(){if(phone()){toast("Code is available on PC");return}let o=document.getElementById("codetab");document.body.classList.add("xcode");
 if(!o){o=document.createElement("div");o.id="codetab";o.style.cssText="position:fixed;inset:0;z-index:2000;background:#181818;display:flex;flex-direction:column";
  o.innerHTML='<iframe title="Code" src="/code-app/" style="flex:1;border:0;width:100%;background:#181818" allow="clipboard-read; clipboard-write"></iframe>';document.body.appendChild(o);
  new MutationObserver(placeCode).observe(document.body,{attributes:true,attributeFilter:["class"]});addEventListener("resize",placeCode)}
 o.hidden=false;placeCode();window.dispatchEvent(new Event("xmm:view"))}
window.XMM_CODE={open:()=>openCode(),close:()=>closeCode()};
function codeInstall(){if(window.__bip){window.__bip.prompt();window.__bip=null;return}
 modal(`<h2>Install to use Code</h2><p style="font-size:14px;line-height:1.55;text-align:left">Code mode only works in the installed app on a PC.</p><ol style="font-size:14px;line-height:1.6;text-align:left;padding-left:20px"><li>Use <b>Chrome</b> or <b>Edge</b> on your PC.</li><li>Click the install icon in the address bar, or open the browser menu and choose <b>Install XMM AI</b>.</li><li>Open the installed app and tap <b>Code</b>.</li></ol><button type="button" class="btn" onclick="document.getElementById('modal').hidden=true">Got it</button>`)}
const ago=x=>{const m=Math.max(0,(Date.now()-(x||0))/6e4);return m<1?"now":m<60?(m|0)+"m":m<1440?(m/60|0)+"h":(m/1440|0)+"d"};
const projects=()=>[...new Set([...(prefs.projects||[]),...chats.map(c=>c.project).filter(Boolean)])];
const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const XI={left:SV('<path d="M19 12H5M11 6l-6 6 6 6"/>'),right:SV('<path d="M5 12h14M13 6l6 6-6 6"/>'),sbl:SV('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M10 4v16"/>'),sbr:SV('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M14 4v16"/>'),full:SV('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),folder:SV('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 11v5M9.5 13.500h5"/>'),sort:SV('<path d="M5 7h14M8 12h8M10.500 17h3"/>'),idle:SV('<circle cx="12" cy="12" r="8"/><path d="m8.500 12 2.500 2.500 4.500-5"/>'),down:SV('<path d="m7 10 5 5 5-5"/>')};
const xb=(a,i,l,extra="")=>`<button class="xb" data-a="${a}" title="${l}" aria-label="${l}" ${extra}>${XI[i]}</button>`;
let byName=false;const NAV={s:[""],i:0};
function track(){const id=cur&&cur.id||"";if(NAV.s[NAV.i]!==id){NAV.s.splice(NAV.i+1);NAV.s.push(id);NAV.i++}}
function goNav(n){const i=NAV.i+n;if(i<0||i>=NAV.s.length)return;NAV.i=i;cur=chats.find(c=>c.id===NAV.s[i])||null;NAV.s[i]=cur?cur.id:"";atts=[];panel=null;d.body.classList.remove("open");setUrl();render()}
function xrow(c){return`<div class="row"><button class="it ${c===cur?"on":""}" data-a="open" data-v="${c.id}" data-l="${esc([...title(c).trim()][0]||"·").toUpperCase()}"><span>${esc(title(c))}</span><small>${busy&&busy.chat===c?"…":ago(c.t)}</small></button><button class="ib more" data-a="cmenu" data-v="${c.id}" aria-label="More">${ic("dots")}</button></div>`}
const TOPICS=[["Code",/\b(code|bug|error|html|css|javascript|js|python|app|website|git|github|linux|api)\b/i],["Study",/\b(math|homework|study|explain|science|history|exam|solve)\b/i],["Writing",/\b(write|essay|story|email|letter|translate|poem)\b/i],["Images & video",/\b(image|picture|photo|draw|logo|video)\b/i]];
const topicOf=c=>(TOPICS.find(x=>x[1].test(title(c)))||["Other"])[0];
const byTopic=cs=>[...TOPICS.map(x=>x[0]),"Other"].map(n=>{const g=cs.filter(c=>topicOf(c)===n);return g.length?`<div class="xtopic">${n}</div>`+g.map(xrow).join(""):""}).join("");
/* ---------- v1610 DeepSeek-style layer icons ---------- */
const DS_WHALE='<img src="/chat/icon-mark.svg?v=1705" alt="XMM AI">';
const DS_MENU='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4.5 8.5h15M4.5 15.5h15"/></svg>';
const DS_SIDE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M9.5 5v14"/></svg>';
const DS_SEARCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
const DS_PLUSC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 8.3v7.4M8.3 12h7.4"/></svg>';
const DS_MUTE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3l4.2 3.3V6.2L7 9.5H4z"/><path d="M16 9.4l4.5 5.2M20.5 9.4L16 14.6"/></svg>';
const DS_SND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3l4.2 3.3V6.2L7 9.5H4z"/><path d="M15 9.3a3.6 3.6 0 0 1 0 5.4M17.8 6.8a7 7 0 0 1 0 10.4"/></svg>';
const DS_SEND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5v-14"/><path d="M6 11.5 12 5l6 6.5"/></svg>';

const DS_MODEL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4l1.7 4.8L17.5 10.5l-4.8 1.7L11 17l-1.7-4.8L4.5 10.5l4.8-1.7L11 4z"/><path d="M18.6 15.4l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z"/></svg>';
const DS_VOICE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7.5v9M12 4.5v15M16 7.5v9M20 10v4"/></svg>';
const DS_CLIP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.2-9.19a4 4 0 1 1 5.65 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
const DS_DOTS='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';
const DS_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l4.6 4.6L19.5 7"/></svg>';
function drawSide(){d.body.classList.toggle("sbc",prefs.mini&&!phone());
 let vis=chats.filter(c=>c.m&&c.m.length&&!c.hidden);if(byName)vis=[...vis].sort((a,b)=>title(a).localeCompare(title(b)));else vis=[...vis].sort((a,b)=>(!!b.pinned)-(!!a.pinned)||(b.t||0)-(a.t||0));
 const n=userName();let list="";
 if(byName){list=`<div class="ds-grp">All chats</div>`+vis.map(xrow).join("")}
 else{const now=Date.now(),st0=(()=>{const x=new Date();x.setHours(0,0,0,0);return x.getTime()})(),d7=7*864e5,d30=30*864e5,gT=[],g7=[],g30=[],od={},ord=[];
  vis.forEach(c=>{const t=c.t||0;if(t>=st0)gT.push(c);else if(now-t<d7)g7.push(c);else if(now-t<d30)g30.push(c);else{const dt=new Date(t||now),k=dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");if(!od[k]){od[k]=[];ord.push(k)}od[k].push(c)}});
  let sorted=false;const grp=(l,a)=>{if(!a.length)return"";const f=!sorted;sorted=true;return`<div class="ds-grp">${esc(l)}${f?`<button class="xb ds-sort" data-a="xsort" title="Sort" aria-label="Sort">${ic("sort")}</button>`:""}</div>`+a.map(xrow).join("")};
  list=grp("Today",gT)+grp("7 Days",g7)+grp("30 Days",g30)+ord.map(k=>grp(k,od[k])).join("")}
 $("#side").innerHTML=`<div class="ds-shead"><button class="ds-menu" data-a="xside" aria-label="Close sidebar">${DS_MENU}</button></div>
 <button class="ds-new" data-a="new">${DS_PLUSC}<span>New chat</span></button>
 <button class="ds-sfind" data-a="xsearch">${DS_SEARCH}<span>Search chat content...</span></button>
 <div id="list">${list}${skelOn&&!vis.length?SK_SIDE:""}</div>
 <button class="ds-user xuser" data-a="settings" aria-label="${t("settings")}"><i>${esc(n.charAt(0).toUpperCase())}</i><span>${esc(n)}</span>${DS_DOTS}</button>`}
function drawTop(){track();const has=!!(cur&&cur.m.length);
 $("#top").innerHTML=`<button class="xb dsb-wm" data-a="appmenu" aria-label="Menu"><span class="dsb-whale">${DS_WHALE}</span><span class="dsb-word">XMM AI</span></button><span class="dsb-pill"><button class="xb dsb-ic" data-a="xside" aria-label="Toggle sidebar">${DS_SIDE}</button><button class="xb dsb-ic" data-a="xsearch" aria-label="Search">${DS_SEARCH}</button><button class="xb dsb-ic" data-a="new" aria-label="New chat">${DS_PLUSC}</button></span><span class="sp"></span><span class="dsb-ttl">${has?esc(title(cur)):""}</span><button class="xb dsb-menu" data-a="xside" aria-label="Menu">${DS_MENU}</button><span class="dsb-right"><button class="xb dsb-ic" data-a="dsmute" aria-label="Read replies aloud" title="Read replies aloud"><span class="ic-off">${DS_MUTE}</span><span class="ic-on">${DS_SND}</span></button><button class="xb dsb-ic" data-a="new" aria-label="New chat">${DS_PLUSC}</button></span>`}
const modelBtn=()=>`<button class="mdl" data-a="models">${mico(prefs.model)}${esc(mname(prefs.model).split(" — ")[0])}</button>`;
const attsHtml=()=>atts.length?`<div class="atts">${atts.map((a,i)=>`<div class="att">${a.img?`<img src="${a.img}" alt="">`:esc(a.name)}<button data-a="unatt" data-v="${i}" aria-label="${t("delete")}">${ic("x")}</button></div>`).join("")}</div>`:"";
function composer(home){
 if(voiceMode)return `<section class="vscreen" aria-label="Voice mode">
  <div class="vs-top"><span class="vs-time">0:02</span><div class="vs-tools"><button data-a="vcc" aria-label="Captions" class="vs-cc">CC</button><button data-a="vset2" aria-label="Voice settings" class="vs-settings">${ic("sliders")}</button></div></div>
  <div class="vs-center" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div class="vs-bottom"><button class="vs-round" data-a="vplus" aria-label="Add attachment">${ic("plus")}</button><button class="vs-mic vptt" aria-label="Hold to talk"><span class="vs-sr">Hold to talk</span>${ic("mic")}</button><button class="vs-exit" data-a="vclose" aria-label="Exit voice mode">${ic("x")}</button></div>
 </section>`;
 const mn=(MODELS[prefs.model]||MODELS.helium)[0].split(" — ")[0];
 return`<div class="comp ds-comp"><div class="xbox ds-box">${attsHtml()}<textarea id="ta" rows="1" placeholder="Ask XMM AI" aria-label="Message">${esc(draft)}</textarea><div class="bar ds-bar">
 <button type="button" class="ds-pill ds-model" data-a="models">${DS_MODEL}<span>${esc(mn)}</span></button><span class="sp"></span>
 <button class="ib" id="plus" data-a="plusmenu" title="${t("attach")}" aria-label="${t("attach")}"><span class="ic-m">${ic("plus")}</span><span class="ic-d">${DS_CLIP}</span></button>
 <button class="ib ds-voicebtn" data-a="voice" title="${t("voice")}" aria-label="${t("voice")}">${DS_VOICE}</button><span id="go"></span>
 <button type="button" class="vptt"><span>Hold to speak</span></button></div></div></div>`
}
const modelsHtml=()=>{const cur=prefs.model;return`<div class="ds-sheet-h"><b>Choose a model</b><button class="ds-x" data-a="popx" aria-label="Close">${ic("x")}</button></div><div class="ds-models">`+Object.keys(MODELS).map(k=>`<button type="button" class="ds-mopt${k===cur?" on":""}" data-a="model" data-v="${k}"><span class="ds-mic">${mico(k)}</span><span class="ds-mtxt"><b>${esc(mname(k))}</b><small>${esc(MODELS[k][3]||"")}</small></span><span class="ds-ck">${k===cur?DS_CHECK:""}</span></button>`).join("")+`</div>`};
const FLAME='<svg viewBox="0 0 24 32" aria-hidden="true"><path class="fo" d="M12 1c1 5 7 8 7 16a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5.3 2 1.2 3 2.2 3.5C9.5 9 10.5 5 12 1z"/><path class="fi" d="M12 15c.6 2.4 3 3.6 3 6.2a3 3 0 0 1-6 0c0-1.5.8-2.4 1.6-3.2.2.9.6 1.4 1.1 1.6-.4-1.4-.2-3 .3-4.6z"/></svg>';
const SPARKI='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fo" d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z"/></svg>';
const fxHtml=()=>`<svg viewBox="-110 -60 220 120" aria-hidden="true">${[0,1,2,3,4,5].map(j=>{const r=22+j*16;return`<g class="orb o${j}" transform="rotate(-14) scale(1 .5)"><circle class="path" r="${r}"/><g class="spin" style="--j:${j}"><circle class="halo" cx="${r}" r="8"/><circle class="planet" cx="${r}" r="3.6"/></g></g>`}).join("")}<circle class="aura" r="24"/><circle class="core" r="10"/></svg>`;
const effI=()=>Math.max(0,EFFK.indexOf(prefs.effort));
const lvSmall=()=>{const i=effI();return`<small class="lvt" data-lv="${i}"><span class="lvb">${EFFK.map((k,j)=>`<u class="${j<=i?"on":""}" style="--j:${j}"></u>`).join("")}</span>${EFFN[EFFK[i]]}</small>`};
const thinkHtml=()=>{const i=effI();return`<div class="tk" data-lv="${i}" style="--p:${i*20}%"><div class="tkh"><button class="ib" data-a="models" aria-label="Back">${ic("back")}</button><b>Thinking</b></div><div class="tkfx" id="tkfx">${fxHtml(i)}</div><div class="tkv" id="tkv">${EFFN[EFFK[i]]}</div><div class="tkd" id="tkd">${EFFD[EFFK[i]]}</div><input type="range" id="tkr" min="0" max="5" step="1" value="${i}" aria-label="Thinking level"><div class="tkt" id="tkt">${EFFK.map((k,j)=>`<i class="${j<=i?"on":""}"></i>`).join("")}</div><div class="tkl"><span>Low</span><span>Ultra Skibidi</span></div></div>`};
function tkUpd(){const i=effI(),a=$("#tkv"),b=$("#tkd"),p=$(".tk");if(a)a.textContent=EFFN[EFFK[i]];if(b)b.textContent=EFFD[EFFK[i]];if(p&&p.dataset.lv!==String(i)){p.dataset.lv=i;p.style.setProperty("--p",i*20+"%");if(a){a.classList.remove("pop");void a.offsetWidth;a.classList.add("pop")}}d.querySelectorAll("#tkt i").forEach((x,j)=>x.classList.toggle("on",j<=i))}
function drawSend(){const g=$("#go");if(!g)return;const stop=busy&&busy.chat===cur,has=draft.trim()||atts.length;
 if(voiceMode){g.innerHTML=`<button class="ib send" data-a="vclose" aria-label="Exit voice mode">${ic("x")}</button>`;return}
 g.innerHTML=stop?`<button class="ib send" data-a="stop" aria-label="${t("stop")}">${ic("stop")}</button>`:has?`<button class="ib send" data-a="send" aria-label="${t("send")}">${DS_SEND}</button>`:""}
function drawDock(){const has=cur&&cur.m.length,dk=$("#dock");if(voiceMode){dk.innerHTML=composer(false)}else if(!has){dk.innerHTML="";const h=$("#homec");if(h)h.innerHTML=composer(true)+``}else dk.innerHTML=composer(false)+`<div class="foot"><span class="d-desk">${t("disc")}</span></div>`;const ta=$("#ta");if(ta)grow(ta);drawSend();fitMdl()}
function fitMdl(){d.querySelectorAll(".comp").forEach(c=>{const pl=c.querySelector("#plus"),mb=c.querySelector(".mdl");if(pl&&mb){const h=pl.offsetHeight;if(h)mb.style.height=h+"px"}})}
addEventListener("resize",()=>{requestAnimationFrame(fitMdl)});
const plusObs=()=>{const p=$("#pop");if(!p||p.__po)return;p.__po=1;new MutationObserver(()=>{if(p.hidden)d.querySelectorAll("#plus.x").forEach(b=>b.classList.remove("x"))}).observe(p,{attributes:true,attributeFilter:["hidden"]})};setTimeout(plusObs,0);setTimeout(plusObs,800);setTimeout(fitMdl,300);
/* result card: Preview + Download + what it did, for code, voice and other generations */
const XGL={audio:"voice recording",gif:"animated GIF",video:"video",xlsx:"spreadsheet",pdf:"PDF",docx:"Word document",pptx:"slide deck",zip:"zip file",chart:"chart",mermaid:"diagram"};
function genCard(m,i){if(m.role!=="assistant"||m.err||!cur)return"";const um=cur.m[i-1],ask=um&&um.role==="user"?String(um.content||"").replace(/\s+/g," ").trim().slice(0,90):"";
 const code=[],kinds=[],voice=[];let n=0;
 String(m.content||"").replace(FENCE,(_,a,b,info,body)=>{const l=(info.trim().split(/\s+/)[0]||"").toLowerCase();if(XGL[l]){kinds.push(l);if(l==="audio")voice.push(body.replace(/\s+/g," ").trim().slice(0,80));return""}if(XF.has(l))return"";if(!info.trim()&&body.length<80)return"";code.push({name:fileName(info,++n),lines:body.split("\n").length});return""});
 const q=ask?` for "${esc(ask)}"`:"";let title="",txt="",btn="";
 if(code.length){const names=code.map(f=>f.name),lines=code.reduce((x,f)=>x+f.lines,0),web=names.some(x=>/\.html?$/i.test(x));
  title=names.length===1?names[0]:names.length+" files";
  txt=`I wrote ${names.length===1?"one file":names.length+" files"}${q}: ${names.map(esc).join(", ")} (${lines} lines). ${web?"It is a web page, so Preview runs it right here.":"Preview shows the code."} Download saves ${names.length===1?"it":"them"} to your device.`;
  btn=`<button class="xgb pri" data-a="gpv" data-v="${esc(names.find(x=>/\.html?$/i.test(x))||names.find(x=>/\.(svg|md|csv)$/i.test(x))||names[0])}">Preview</button><button class="xgb" data-a="gdl" data-v="${esc(names.join("|"))}">Download</button>`}
 else if(kinds.length){const k=kinds[0];title=XGL[k][0].toUpperCase()+XGL[k].slice(1);
  txt=k==="audio"?`I turned your text into a voice recording${q}${voice[0]?`: "${esc(voice[0])}${voice[0].length>=80?"…":""}"`:""}. Press play on the player above to listen to it.`:`I made a ${XGL[k]}${q}. You can open it from the block above.`}
 else if(m.vid){title="Video";txt=`I generated a video${q}.`}
 else return"";
 return`<div class="xgc"><div class="xgt">${txt}</div>${btn?`<div class="xgr">${btn}</div>`:""}</div>`}
function xtype(a){const el=document.querySelector('[data-id="'+a.id+'"] .xgt');if(!el)return;const full=el.textContent;el.textContent="";let i=0;const tm=setInterval(()=>{if(!document.body.contains(el)){clearInterval(tm);return}i+=2;if(i>=full.length){clearInterval(tm);el.textContent=full}else el.textContent=full.slice(0,i)},16)}
const dbgHtml=m=>{if(!prefs.debug||!m.dbg)return"";const D=m.dbg,rows=D.tries.map(t=>{const w=t.err?`<b class="bad">${esc(String(t.err))}</b>`:t.ok?`OK${t.p?` via <b>${esc(t.p)}</b>${t.m?" · "+esc(t.m):""}`:" · provider not reported"}`:"cut off";return`<div>${esc(String(t.model))} → ${w}${t.ms?` · ${(t.ms/1000).toFixed(1)}s`:""}</div>`}).join(""),ok=D.tries.filter(t=>t.ok),gq=ok.some(t=>t.p==="groq"),gm=ok.some(t=>t.p==="gemini"),unk=ok.some(t=>!t.p),v=gq?"Groq reached: yes":gm?"Groq reached: no (the Worker answered with Gemini)":unk?"Groq reached: unknown (redeploy WORKER.js so it reports the provider)":"No answer";return`<div class="xdbg"><div>Chosen: <b>${esc(mname(D.chosen))}</b></div>${rows}<div><b>${v}</b></div></div>`};
async function dbgTest(){try{const ac=new AbortController(),r=await fetch(CFG.API_PROXY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"groq-llama-3.3-70b",messages:[{role:"user",content:"Say ok"}],stream:true,max_tokens:8}),signal:ac.signal}),pv=r.headers.get("x-xmm-provider");ac.abort();toast(!r.ok?"Groq test failed: HTTP "+r.status:pv==="groq"?"Groq reached ✓":pv?"Worker answered with "+pv+" instead of Groq. Check GROQ_API_KEY on the Worker.":"Worker answered but does not report the provider. Redeploy WORKER.js.")}catch(e){toast("Groq test failed: "+(e&&e.message||e))}}
const docList=m=>String(m.docs||"").split("\n\nAttached file ").slice(1).map(x=>"\n\nAttached file "+x);
const cardFiles=m=>{const bins=m.files||[];return[...bins,...docList(m).map(x=>{const r=/^\n\nAttached file (.+?):\n([\s\S]*)$/.exec(x)||[];return{name:r[1]||"file",body:r[2]||""}}).filter(f=>!bins.some(g=>g.name===f.name))]};
const cardNames=m=>[...new Set(cardFiles(m).map(f=>f.name))];
function fileMeta(f){if(f.body!=null){const n=f.body.replace(/\n+$/,"").split("\n").length;return n+(n===1?" line":" lines")}
 const u=String(f.url||"");if(!u.startsWith("data:"))return"File";const n=(u.length-u.indexOf(",")-1)*.75;return n<1024?Math.round(n)+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB"}
function userCards(m){const l=cardFiles(m);return l.length?`<div class="ufiles">${l.map(f=>{const x=/^(.+)\.([^.]{1,5})$/.exec(f.name);return`<button type="button" class="ufile" data-a="gpv" data-v="${esc(f.name)}" title="${esc(f.name)}"><i>${esc(x?x[2].toUpperCase():"FILE")}</i><span><b>${esc(x?x[1]:f.name)}</b><small>${fileMeta(f)}</small></span></button>`}).join("")}</div>`:""}
let EDIT=null,EDTX="";
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PEN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>';
const uacts=(m,i)=>`<div class="uacts">${cur.shared?"":`<button type="button" class="ib" data-a="uedit" data-v="${i}" title="Edit" aria-label="Edit message">${PEN}</button>`}<button type="button" class="ib" data-a="copy" data-v="${i}" title="${t("copy")}" aria-label="${t("copy")}">${ic("copy")}</button></div>`;
const editHtml=(m,i)=>`<div class="msg u editing" data-id="${esc(m.id)}"><div class="uedit"><textarea id="xedit" rows="3" aria-label="Edit your message">${esc(EDTX)}</textarea><div class="uerow"><button type="button" data-a="ucancel">Cancel</button><button type="button" class="pri" data-a="usave" data-v="${i}">Save &amp; resubmit</button></div></div></div>`;
function msgHtml(m,i){if(m.role==="user"&&EDIT===m.id)return editHtml(m,i);if(m.role==="user")return`<div class="msg u" data-id="${esc(m.id)}">${cur.shared&&m.by?`<div class="who">${esc(m.by)}</div>`:""}${userCards(m)}${(m.imgs||(m.img?[m.img]:[])).map(u=>`<img data-a="gpv" data-v="${esc((pfiles(cur).find(f=>f.url===u)||{}).name||"")}" class="gen" style="cursor:pointer;max-width:220px;margin-bottom:6px" src="${esc(u)}" alt="">`).join("")}${m.content&&m.content!==cardNames(m).join(", ")?`<div class="b">${esc(m.content)}</div>`:""}${uacts(m,i)}</div>`;
 const live=busy&&busy.msg===m;
 return`<div class="msg" data-id="${esc(m.id)}">${m.app?appHead():""}${live&&m.gk?`<div class="gload ${m.gk}">${GLOAD(m.gk)}</div>`:""}${m.img&&m.prompt?`<div class="gcap">Here is your image of ${esc(m.prompt)}</div>`:""}${m.img?`<div class="gmedia"><img class="gen" src="${esc(m.img)}" alt="">${live?"":`<div class="gmedia-bar"><button type="button" class="gmb" data-a="gimgedit" data-v="${i}">Edit</button><button type="button" class="gmb ic" data-a="gimgmenu" data-v="${i}" aria-label="More">⋯</button></div>`}</div>`:""}${m.vid?`<div class="gmedia"><video class="gen" src="${esc(m.vid)}" controls loop playsinline preload="metadata"></video>${live?"":`<div class="gmedia-bar"><button type="button" class="gmb" data-a="gviddl" data-v="${i}">Download</button></div>`}</div>`:""}${live?(m.think?rsnHtml(m,true):""):(m.img||m.vid?"":stepsHtml(m)+rsnHtml(m))}<div class="md">${m.err?errCard(m.err,`<button class="ecbtn" data-a="retry" data-v="${i}">Try again</button>`):m.content?md(m.role==="assistant"?visCode(stripImageTag(m.content)):m.content):live?`<span class="wait"><i class="tdots"><b></b><b></b><b></b></i><span class="tshim">${t("thinking")}</span></span>`:""}</div>${live?"":srcList(m)}${m.app?appChips():""}${live?"":genCard(m,i)}${live?"":dbgHtml(m)}${live&&m.regen?`<div class="acts"><button class="ib spin" disabled aria-label="Regenerating">${ic("retry")}</button></div>`:""}${live?"":`<div class="acts">
 ${[["copy","copy","copy"],["speak","spk","read"],["good","up","good"],["bad","dn","bad"]].concat(i===cur.m.length-1?[["retry","retry","retry"]]:[]).map(([a,n,l])=>`<button class="ib ${m.vote===a?"on":""}" data-a="${a}" data-v="${i}" title="${t(l)}" aria-label="${t(l)}">${ic(n)}</button>`).join("")}</div>`}</div>`}
function errCard(e,btn){if(e&&e.code==="image")return`<div class="ecard"><div class="ech"><span class="ecn">Image failed</span></div><div class="ect">${esc(e.msg||GENERR)}</div>${btn||""}</div>`;return`<div class="ecard"><div class="ech"><span class="ecn">Server overloaded</span></div><div class="ect">Please wait a minute and try again.</div>${btn||""}</div>`}
window.XMM_MSG_GET=function(id){for(const c of chats){const m=(c.m||[]).find(x=>x.id===id);if(m)return m}return null};
window.XMM_MSG_ASK=function(id){for(const c of chats){const i=(c.m||[]).findIndex(x=>x.id===id);if(i>=0){for(let k=i-1;k>=0;k--)if(c.m[k].role==="user")return String(c.m[k].content||"");return""}}return""};
window.XMM_MSG_SAVE=function(id,patch){for(const c of chats){const m=(c.m||[]).find(x=>x.id===id);if(m){Object.assign(m,patch);save(c);return m}}return null};
window.XMM_CHAT={ask:async(m,t,s,o)=>{try{return await askMsgs(m,t,s,o)}catch(e){throw errFirst||e}},prov(){return"gemini"}};
const bottom=f=>{const v=$("#view");if(f||v.scrollHeight-v.scrollTop-v.clientHeight<140)v.scrollTop=v.scrollHeight};
function rescueMedia(){
 const root=$("#msgs");if(!root||!cur)return;
 /* images: assistant reply contains [[image]]... but no picture yet -> generate it now (once) */
 cur.m.forEach(m=>{
  if(m.role!=="assistant"||m.img||m._imgTry||m.err||(busy&&busy.msg===m))return;
  const ip=imagePromptOf(m.content||"");if(!ip)return;
  m._imgTry=1;
  genImage(ip).then(src=>{if(src){m.img=src;m.prompt=ip;m.content=stripImageTag(m.content);save(cur);if(cur.m.includes(m))drawMsgs()}})
   .catch(e=>{m.err={code:"image",prov:"gemini",msg:GENERR};m.content=stripImageTag(m.content);save(cur);if(cur.m.includes(m))drawMsgs()});
 });
 /* videos: a ```video block that rendered as raw code -> hand it to the video builder */
 root.querySelectorAll("pre code.language-video,pre code").forEach(cd=>{
  const pre=cd.closest("pre");if(!pre||pre.dataset.rescued)return;
  const txt=cd.textContent||"";
  if(!/\"scenes\"/.test(txt))return;
  pre.dataset.rescued="1";
  const host=document.createElement("div");pre.replaceWith(host);
  try{if(window.XMM_VIDEO)window.XMM_VIDEO(host,"video xmm-video.mp4",txt)}catch(e){}
 });
}
function drawMsgs(){const col=$("#msgs");if(!col)return;const v=$("#view"),near=v.scrollHeight-v.scrollTop-v.clientHeight<140;ids(cur);col.innerHTML=cur.m.map(msgHtml).join("");if(near)bottom(true);rescueMedia()}
const HELLOS=["What’s on your mind?","Ready when you are","What are we building today?","Ask me anything","Good to see you","Let’s get started","Where should we begin?","Got an idea? Tell me","What can I do for you?","Let’s make something cool"];let HI=0;
function hello(){if(!document.querySelector("#view .home .hi"))HI=Math.floor(Math.random()*HELLOS.length);return HELLOS[HI]}
function render(){drawSide();drawTop();maybeAutoTitle(cur);const v=$("#view");
 if(cur&&cur.m.length){const same=v.dataset.c===cur.id,top=v.scrollTop;v.innerHTML='<div class="col" id="msgs"></div>';v.dataset.c=cur.id;drawDock();ids(cur);$("#msgs").innerHTML=cur.m.map(msgHtml).join("");v.scrollTop=same?top:v.scrollHeight;if(same)bottom()}
 else if((skelOn||skelShared)&&urlChat()){v.dataset.c="";v.innerHTML=SK_CHAT;drawDock()}
 else{v.dataset.c="";v.innerHTML=`<div class="col home"><h1 class="hi ds-hi"><span class="ds-gicon">${DS_WHALE}</span><span class="ds-gt ds-gt-d">Hi! What’s on your mind today?</span><span class="ds-gt ds-gt-m">Whenever you’re ready</span></h1><div id="homec"></div></div>`;drawDock()}
 d.title=cur&&cur.m.length?title(cur)+" - XMM AI":"XMM AI";drawPanel()}

/* ---------- preview and files panel ---------- */
function previewDoc(list){const f=list[0];
if(/\.md$/i.test(f.name))return`<meta charset="utf-8"><body style="font:16px/1.6 system-ui;padding:24px">${md(f.body)}`;
 const get=n=>list.find(x=>x.name===n.replace(/^\.?\//,""));
 const late=[];const html=f.body.replace(/<link[^>]+href=["']([^"']+\.css)["'][^>]*>/gi,(a,n)=>get(n)?`<style>${get(n).body}</style>`:a).replace(/<script[^>]+src=["']([^"']+\.js)["'][^>]*>\s*<\/script>/gi,(a,n)=>{if(!get(n))return a;const js=`<script${/type=["']module/i.test(a)?' type="module"':''}>${get(n).body.replace(/<\/script/gi,"<\\/script")}<\/script>`;if(/\sdefer\b/i.test(a)){late.push(js);return""}return js});
 const end=html.search(/<\/body>(?![\s\S]*<\/body>)/i);return withShim(end<0?html+late.join(""):html.slice(0,end)+late.join("")+html.slice(end))}
const PVSHIM=`<script>(()=>{for(const k of ["localStorage","sessionStorage"]){try{window[k].length}catch(e){const m=new Map();Object.defineProperty(window,k,{value:{getItem:x=>m.has(x)?m.get(x):null,setItem:(x,v)=>{m.set(x,String(v))},removeItem:x=>{m.delete(x)},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}}
addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;e.preventDefault();const t=document.getElementById(a.getAttribute("href").slice(1));if(t)t.scrollIntoView({behavior:"smooth"})});
addEventListener("submit",e=>e.preventDefault())})()</script>`;
const withShim=h=>{const m=/<head[^>]*>|<!doctype[^>]*>/i.exec(h);const i=m?m.index+m[0].length:0;return h.slice(0,i)+PVSHIM+h.slice(i)};
/* every file in the chat (code, uploads, generated images and videos), newest first */
function pfiles(c){const out=new Map();let n=0;const add=f=>{const o=out.get(f.name);out.delete(f.name);f.v=(o?o.v:0)+1;out.set(f.name,f)};
 (c?c.m:[]).forEach((m,i)=>{(m.imgs||(m.img?[m.img]:[])).forEach((u,k)=>add({name:(m.role==="user"?"upload-":"image-")+(i+1)+(k?"-"+(k+1):"")+(/^data:image\/gif/.test(u)?".gif":/^data:image\/jpe?g/.test(u)?".jpg":".png"),url:u,kind:"image"}));
  if(m.vid)add({name:"video-"+(i+1)+".mp4",url:m.vid,kind:"video"});
  (m.files||[]).forEach(f=>add({name:f.name,url:f.url,kind:f.kind}));
  docList(m).forEach(x=>{const r=/^\n\nAttached file (.+?):\n([\s\S]*)$/.exec(x);if(r&&!(m.files||[]).some(g=>g.name===r[1]))add({name:r[1],body:r[2]})});
  if(m.role==="assistant"){n=0;String(m.content).replace(FENCE,(_,a,b,info,body)=>{if(!info.trim()&&body.length<80)return"";add({name:fileName(info,XF.has(info.trim().split(/\s+/)[0].toLowerCase())?n:++n),body});return""})}});
 return[...out.values()].reverse()}
const kindOf=f=>f.kind||(/\.(html?|svg)$/i.test(f.name)?"web":/\.(md|markdown)$/i.test(f.name)?"md":/\.(csv|tsv)$/i.test(f.name)?"table":"code");
function tableDoc(f){const sep=/\.tsv$/i.test(f.name)?"\t":",",rows=[];let row=[],c="",q=false;const t=f.body;
 for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+=ch;i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===sep){row.push(c);c=""}else if(ch==="\n"){row.push(c.replace(/\r$/,""));rows.push(row);row=[];c=""}else c+=ch}
 if(c||row.length){row.push(c);rows.push(row)}
 return`<meta charset="utf-8"><style>body{font:14px system-ui;margin:12px}table{border-collapse:collapse}td{border:1px solid #ccc;padding:5px 9px}tr:first-child{font-weight:600}</style><table>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table>`}
let shownKey="";
const curFile=()=>{const l=pfiles(cur);return l.find(x=>x.name===panel.name)||l[0]};
function drawPanel(){const p=$("#panel");d.body.classList.toggle("pnl",!!(panel&&cur));if(!panel||!cur){p.hidden=true;p.innerHTML="";shownKey="";return}p.hidden=false;
 const list=pfiles(cur),f=curFile(),k=f&&kindOf(f),text=f&&f.body!=null,media=f&&!!f.url,both=text&&k!=="code",view=!f?"":media?"preview":!both?"code":panel.view||"preview";
 const key=JSON.stringify([panel,view,lang,list.map(x=>x.name),f&&(f.body!=null?f.body:f.url.length+f.url.slice(-40))]);if(key===shownKey)return;shownKey=key;
 p.innerHTML=`<div class="ph"><div class="tabs">${list.map(x=>`<button class="${x===f?"on":""}" data-a="file" data-v="${esc(x.name)}">${esc(x.name)}${x.v>1?" v"+x.v:""}</button>`).join("")}</div>
 ${text?`<button class="ib" data-a="fcopy" title="${t("copy")}" aria-label="${t("copy")}">${ic("copy")}</button>`:""}${f?`<button class="ib" data-a="fdl" title="${t("download")}" aria-label="${t("download")}">${ic("dl")}</button>`:""}<button class="ib" data-a="pclose" aria-label="${t("close")}">${ic("x")}</button></div>${both?`<div class="pvt"><button data-a="pview" data-v="preview" class="${view==="preview"?"on":""}">Preview</button><button data-a="pview" data-v="code" class="${view==="code"?"on":""}">Code</button></div>`:""}`;
 if(!f){p.insertAdjacentHTML("beforeend",`<div class="empty">${t("nofiles")}</div>`);return}
 if(view==="code"){p.insertAdjacentHTML("beforeend",`<pre>${esc(f.body)}</pre>`);return}
 if(media){const tag={image:"img",video:"video",audio:"audio"}[k];
  if(tag){const box=d.createElement("div");box.className="pvm";const el=d.createElement(tag);if(tag==="img")el.alt=f.name;else{el.controls=true;el.playsInline=true}el.onerror=()=>{box.innerHTML=`<div class="empty">This file can't be shown here. Use Download to open it.</div>`};el.src=f.url;box.appendChild(el);p.appendChild(box)}
  else if(k==="pdf"){const fr=d.createElement("iframe");fr.title=f.name;fr.src=f.url;p.appendChild(fr)}
  else p.insertAdjacentHTML("beforeend",`<div class="empty">This file can't be shown here. Use Download to open it.</div>`);return}
 const fr=d.createElement("iframe");fr.setAttribute("sandbox","allow-scripts allow-forms allow-modals");fr.title=f.name;
 fr.srcdoc=k==="table"?tableDoc(f):/\.svg$/i.test(f.name)?`<body style="margin:0;display:grid;place-items:center;min-height:100vh">${f.body}`:previewDoc([f,...list.filter(x=>x!==f&&x.body!=null)]);p.appendChild(fr)}

/* ---------- menus and dialogs ---------- */
let anchor=null,mTrig=null;
function tkDock(){const p=$("#pop"),c=d.querySelector(".comp");if(!p||!c)return;const r=c.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight,vh=(window.visualViewport?visualViewport.height:innerHeight);let x,y=Math.max(8,Math.min(r.bottom-h,vh-h-8));
 if(r.right+10+w<=innerWidth-8)x=r.right+10;else if(r.left-10-w>=8)x=r.left-10-w;else{x=Math.max(8,Math.min(r.right-w,innerWidth-w-8));y=Math.max(8,r.top-h-8)}
 p.style.left=x+"px";p.style.top=y+"px";p.dataset.tk="1"}
let __popT=null,__modT=null;
function menu(el,html){anchor=el;delete $("#pop").dataset.tk;d.querySelectorAll("#plus").forEach(b=>b.classList.toggle("x",!!el&&el.id==="plus"));const p=$("#pop");clearTimeout(__popT);p.classList.remove("ds-closing");p.style.maxHeight="";p.innerHTML=html;p.hidden=false;const r=el.getBoundingClientRect(),w=p.offsetWidth;let h=p.offsetHeight;
 const vh=(window.visualViewport?visualViewport.height:innerHeight),below=vh-r.bottom-12,above=r.top-12;let y;
 if(h<=below)y=r.bottom+4;else if(h<=above)y=r.top-h-4;else{const up=above>below,room=Math.max(120,up?above:below);p.style.maxHeight=room+"px";h=p.offsetHeight;y=up?r.top-h-4:r.bottom+4}
 let x=d.documentElement.dir==="rtl"?r.right-w:r.left;const fx=Math.max(8,Math.min(x,innerWidth-w-8)),fy=Math.max(8,y);p.style.left=fx+"px";p.style.top=fy+"px";p.style.transformOrigin=Math.max(8,Math.min(r.left+r.width/2-fx,w-8))+"px "+Math.max(8,Math.min(r.top+r.height/2-fy,h-8))+"px"}
const closePop=()=>{const p=$("#pop");if(p.hidden||p.classList.contains("ds-closing"))return;p.classList.add("ds-closing");clearTimeout(__popT);__popT=setTimeout(()=>{p.hidden=true;p.classList.remove("ds-closing")},195)};
const modal=h=>{const m=$("#modal"),was=!m.hidden;clearTimeout(__modT);m.classList.remove("ds-closing");m.innerHTML=`<div class="card${was?" still":""}" role="dialog" aria-modal="true">${h}</div>`;const __c=m.firstElementChild,__t=window.__ds2Trig;if(__c&&__t&&__t.getBoundingClientRect){try{const r=__t.getBoundingClientRect(),q=__c.getBoundingClientRect();__c.style.transformOrigin=Math.max(0,Math.min(r.left+r.width/2-q.left,q.width))+"px "+Math.max(0,Math.min(r.top+r.height/2-q.top,q.height))+"px"}catch(e){}}m.hidden=false};
const mclose=()=>{const m=$("#modal");if(m.hidden||m.classList.contains("ds-closing"))return;m.classList.add("ds-closing");clearTimeout(__modT);__modT=setTimeout(()=>{m.hidden=true;m.classList.remove("ds-closing")},220)};
let tt;function toast(x){const e=$("#toast");e.textContent=x;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3500)}
const copy=x=>navigator.clipboard.writeText(x).then(()=>toast(t("copied"))).catch(()=>toast(x));
function prompt_(label,val,ok){modal(`<h2>${esc(label)}</h2><form id="pf"><input id="pv" value="${esc(val)}" maxlength="80"><div class="btns"><button type="button" class="btn" data-a="mclose">${t("cancel")}</button><button class="btn pri">${t("save")}</button></div></form>`);
 $("#pv").focus();$("#pf").onsubmit=e=>{e.preventDefault();const v=$("#pv").value.trim();mclose();if(v)ok(v)}}
function remove(c){modal(`<h2>${t("confirm")}</h2><p>${esc(title(c))}</p><div class="btns"><button class="btn" data-a="mclose">${t("cancel")}</button><button class="btn pri" id="yes">${t("delete")}</button></div>`);
 $("#yes").onclick=()=>{mclose();if(busy&&busy.chat===c)busy.ac.abort();chats=chats.filter(x=>x!==c);try{ls.set("xmm.deleted",[...ls.get("xmm.deleted",[]),c.id])}catch{}save();if(cur===c){cur=null;setUrl()}render()}}
let menuChat=null;
function chatMenu(el,c){menuChat=c;menu(el,[["pin",c.pinned?"unpin":"pin","P"],["rename","rename","R"],["clink","copylink","C"],0,["section","section","›"],0,["hide","removerec",""],0,["del","delete","⌫"]]
 .map(x=>x?`<button class="it ${x[0]==="del"?"red":""}" data-a="${x[0]}"><span>${t(x[1])}</span><small>${x[2]}</small></button>`:"<hr>").join(""))}
function chatAct(a,c){if(!c)return;closePop();
 if(a==="pin"){c.pinned=!c.pinned;save(c);render()}
 if(a==="rename")prompt_(t("newname"),title(c),v=>{c.name=v;save(c);if(c===cur)setUrl(true);render();if(c.shared)push(c,c.m.slice(-1)).catch(()=>{})});
 if(a==="clink"){if(c.shared)copy(shareUrl(c.sid));else{if(!c.sid){c.sid=code();save(c)}copy(origin+"/chat/"+encodeURIComponent(slug(title(c)))+"-"+c.sid)}}
 if(a==="hide"){c.hidden=true;save(c);render()}
 if(a==="del")remove(c)}
function groupMenu(key){const list=prefs[key+"s"];menu(anchor,list.map(n=>`<button class="it" data-a="setg" data-k="${key}" data-v="${esc(n)}"><span>${esc(n)}</span></button>`).join("")+`<button class="it" data-a="setg" data-k="${key}" data-v=""><span>${t("none")}</span></button><hr>${item("newg","plus",t(key==="section"?"newsec":"newproj"),"",`data-k="${key}"`)}`)}
function library(){const imgs=[],fl=[];chats.forEach(c=>{c.m.forEach(m=>{if(m.role==="assistant"&&m.img)imgs.push(m.img)});files(c).forEach(f=>fl.push([c,f]))});
 modal(`<h2>${t("library")}</h2><div class="gal">${imgs.slice(0,30).map(u=>`<img src="${esc(u)}" alt="">`).join("")}</div>${fl.slice(0,60).map(([c,f])=>item("libfile","file",f.name+" · "+title(c),"",`data-v="${esc(f.name)}" data-c="${c.id}"`)).join("")}${imgs.length||fl.length?"":`<p>${t("empty")}</p>`}`)}


/* ---------- actions ---------- */
const opt=(a,v,label,on,sub="")=>`<button class="it two${a==="model"?" mo":""}" data-a="${a}" data-v="${v}">${a==="model"?mico(v):""}<span>${esc(label)}${sub?`<small>${esc(sub)}</small>`:""}</span><small>${on?"✓":""}</small></button>`;
const A={
 rpback(){rpOpen(true)},
 xside(){if(phone())d.body.classList.toggle("open");else{prefs.mini=!prefs.mini;savePrefs();drawSide()}},
 xback(){goNav(-1)},xfwd(){goNav(1)},
 xfull(){const p=d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen&&d.documentElement.requestFullscreen();if(!d.documentElement.requestFullscreen)toast("Full screen is not supported here");else if(p)p.catch(()=>{})},
 xright(){d.body.classList.remove("open");if(panel){panel=null;drawPanel()}rpOpen(!d.body.classList.contains("xrp"))},
 xterm(){rpOpen(true,true)},xfile(){$("#file").click()},
 xlib(){d.body.classList.remove("open");library()},
 xsearch(){d.body.classList.remove("open");modal(`<div style="display:flex;align-items:center;justify-content:space-between"><h2>${t("search")}</h2><button type="button" id="xqx" aria-label="Close search" style="width:40px;height:40px;border:0;border-radius:50%;background:#ffffff14;color:inherit;font-size:20px;cursor:pointer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="width:18px;height:18px"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><input id="xq" placeholder="Search chats" aria-label="Search chats"><div id="xr"></div>`);const q=$("#xq"),go=()=>{const k=q.value.toLowerCase();$("#xr").innerHTML=chats.filter(c=>c.m&&c.m.length&&!c.hidden&&(title(c)+" "+c.m.map(m=>m.content).join(" ")).toLowerCase().includes(k)).slice(0,30).map(c=>item("open","file",title(c),"",`data-v="${c.id}"`)).join("")||"<p>No chats found</p>"};q.oninput=go;go();$("#xqx").onclick=()=>{$("#modal").hidden=true};q.focus()},
 xsort(){byName=!byName;drawSide();toast(byName?"Sorted by name":"Sorted by recent")},
 appmenu(v,el){menu(el,item("new","plus","New conversation")+item("xfile","file","Open file")+"<hr>"+item("zoom","","Zoom in","",'data-v="1"')+item("zoom","","Zoom out","",'data-v="-1"')+item("zoom","","Reset zoom","",'data-v="0"')+"<hr>"+item("xupd","","Check for updates (v1239)"))},
 zoom(v){prefs.zoom=+v?Math.min(1.4,Math.max(.8,(prefs.zoom||1)+v*.1)):1;savePrefs();d.body.style.zoom=prefs.zoom;closePop()},
 xupd(){closePop();window.XMM_SETT?XMM_SETT.clearCache():location.reload()},
 projnew(){closePop();prompt_("New project","",n=>{if(!prefs.projects.includes(n))prefs.projects.push(n);prefs.curProj=n;savePrefs();A.new(n)})},
 pnew(v){prefs.curProj=v;savePrefs();A.new(v)},
 ptog(v){const s=prefs.shut||[];prefs.shut=s.includes(v)?s.filter(x=>x!==v):[...s,v];savePrefs();drawSide()},
 xpick(v,el){menu(el,item("xset","","No Project","",'data-v=""')+projects().map(n=>item("xset","folder2",n,"",`data-v="${esc(n)}"`)).join("")+"<hr>")},
 xset(v){closePop();if(cur){cur.project=v;save(cur)}else{prefs.curProj=v;savePrefs()}draft=($("#ta")||{}).value||draft;render()},
 new(v){if(typeof v!=="string"){prefs.curProj="";savePrefs()}cur=null;atts=[];draft="";panel=null;d.body.classList.remove("open");setUrl();render();if(!phone())$("#ta").focus()},
 open(v){mclose();open(chats.find(c=>c.id===v))},
 mini(){if(matchMedia("(max-width:760px)").matches)d.body.classList.remove("open");else{prefs.mini=!prefs.mini;savePrefs();drawSide()}},
 burger(){d.body.classList.add("open")},
 all(){showAll=!showAll;drawSide()},
 create(v,el){menu(el,[["new","webpage","Make a web page: "],["file","document","Write a document: "]].map(x=>item("starter",x[0],t(x[1]),"",`data-v="${x[2]}"`)).join(""))},
 starter(v){A.new();draft=v;drawDock();const x=$("#ta");x.focus();x.setSelectionRange(v.length,v.length)},
 explore(v,el){menu(el,[["Status","https://status.xmm-ai.com/"]].map(x=>item("go","globe",x[0],"",`data-v="${x[1]}"`)).join(""))},
 mcp(){closePop();window.XMM_MCP?XMM_MCP.open():toast("MCP is not available")},
 plugins(){closePop();window.XMM_PLUGINS?XMM_PLUGINS.open():toast("Plugins are not available")},
 go(v){closePop();window.open(v,"_blank","noopener")},
 library,
 user(v,el){menu(el,item("settings","gear",t("settings"))+item("languages","globe",t("language"))+item("help","help",t("help"))+"<hr>"+item("apps","apps",t("apps"))+(window.XMMACC&&XMMACC.signedIn?"<hr>"+item("logout","out",t("logout")):""))},
 dlmap(){closePop();mclose();window.XMMDL?XMMDL("map"):window.open("/downloads/XMM-Maps.apk")},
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
 gimgedit(v){const m=cur&&cur.m[+v];if(!m)return;
  prompt_("Edit image",m.prompt||"",async np=>{np=String(np||"").trim();if(!np||!cur.m.includes(m))return;toast("Creating your image…");
   try{const src=await genImage(np);if(src){m.img=src;m.prompt=np;save(cur);render()}}catch(e){toast(GENERR)}})},
 gimgredo(v){const m=cur&&cur.m[+v];if(!m)return;
  prompt_("Regenerate image",m.prompt||"",async np=>{np=String(np||"").trim();if(!np||!cur.m.includes(m))return;toast("Creating your image…");
   try{const src=await genImage(np);if(src){m.img=src;m.prompt=np;save(cur);render()}}catch(e){toast(GENERR)}})},
 gimgdl(v){const m=cur&&cur.m[+v];if(!m||!m.img)return;closePop();const a=document.createElement("a");a.href=m.img;a.download="xmm-image.png";a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove()},
 gviddl(v){const m=cur&&cur.m[+v];if(!m||!m.vid)return;closePop();const a=document.createElement("a");a.href=m.vid;a.download="xmm-video.mp4";a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove()},
 gimgmenu(v,el){const m=cur&&cur.m[+v];if(!m||!m.img)return;
  menu(el,`<button class="it" data-a="gimgdl" data-v="${v}">${ic("dl")}<span>Download image</span></button><button class="it" data-a="gimgredo" data-v="${v}">${ic("retry")}<span>Regenerate</span></button><button class="it" data-a="gimgedit" data-v="${v}">${ic("sliders")}<span>Edit prompt</span></button>`)},
 models(v,el){if(el&&el.closest&&el.closest("#pop")){if($("#pop").dataset.tk&&anchor){menu(anchor,modelsHtml());return}$("#pop").innerHTML=modelsHtml();return}menu(el,modelsHtml())},
 model(v){prefs.model=MODELS[v]?v:"helium";prefs.pk=null;savePrefs();$("#pop").innerHTML=modelsHtml();drawDock()},
 dsmute(){const on=d.body.classList.toggle("ds2-read");try{localStorage.setItem("xmm.ds2.read",on?"1":"0")}catch(e){}if(!on){try{window.XMM_VOICE&&XMM_VOICE.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}toast(on?"Replies will be read aloud":"Auto-read off")},
 efforts(){menu(anchor,`<div class="popfs-h"><b>Thinking effort</b><button class="ib" data-a="popx" aria-label="Close">${ic("x")}</button></div>`+Object.keys(EFF).map(k=>opt("effort",k,t(k),k===prefs.effort)).join(""))},
 popx(){closePop()},
 effort(v){prefs.effort=v;savePrefs();closePop();drawDock()},
 attach(){$("#file").click()},
 plusmenu(v,el){try{menu(el,`<button class="it" data-a="pmodels">${ic("sliders")}<span>Switch model</span><small>${esc((MODELS[prefs.model]||MODELS.helium)[0])}</small></button><button class="it" data-a="pupload">${ic("file")}<span>Upload file</span></button><button class="it" data-a="ptools">${ic("plug")}<span>Plugins &amp; MCP servers</span></button>`)}catch(err){toast("Menu failed: "+(err&&err.message||err))}},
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
 retry(v){if(busy)return;cur.m.splice(+v,1);send("",true);const a=busy&&busy.msg;if(a){a.regen=1;drawMsgs()}},
 uedit(v){if(busy){toast("Wait for the answer to finish, then edit.");return}const m=cur.m[+v];if(!m||cur.shared)return;EDIT=m.id;EDTX=String(m.content||"");drawMsgs();const x=$("#xedit");if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length);x.scrollIntoView({block:"nearest"})}},
 ucancel(){EDIT=null;drawMsgs()},
 usave(v){const m=cur.m[+v],tx=EDTX.trim();if(!m||busy)return;if(!tx){toast("Message can’t be empty.");return}EDIT=null;m.content=tx;m.at=Date.now();cur.m.length=+v+1;if(cur.auto){delete cur.name;delete cur.auto}save(cur);send("",true)},
 share(){share(cur)},
 codemode(){},
 preview(){panel={};drawPanel()},docs(){panel=panel?null:{};drawPanel()},
 file(v){panel={name:v};drawPanel()},pview(v){panel={name:curFile().name,view:v};drawPanel()},
 libfile(v,el){mclose();open(chats.find(c=>c.id===el.dataset.c));panel={name:v};drawPanel()},
 pclose(){panel=null;drawPanel()},
 fcopy(){copy(curFile().body)},gpv(v){panel={name:v};d.body.classList.remove("open","xrp");drawPanel()},
 gdl(v){const l=files(cur);String(v||"").split("|").forEach((nm,k)=>{const f=l.find(x=>x.name===nm);if(!f)return;setTimeout(()=>{const a=d.createElement("a");a.href=URL.createObjectURL(new Blob([f.body]));a.download=f.name.split("/").pop();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},k*300)})},
 
 fdl(){const f=curFile(),a=d.createElement("a");a.href=f.url||URL.createObjectURL(new Blob([f.body]));a.download=f.name.split("/").pop();if(/^https?:/.test(f.url||""))a.target="_blank";a.click();if(!f.url)setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
 mclose,cp(v){copy(v)}
};
d.addEventListener("click",e=>{const b=e.target.closest("[data-a]");
 if(!b){if(!e.target.closest("#pop"))closePop();if(e.target.id==="modal")mclose();if(e.target.id==="scrim")d.body.classList.remove("open");return}
 if(!b.closest("#pop")){if(!$("#pop").hidden&&anchor===b){e.preventDefault();closePop();return}if(!$("#modal").hidden&&mTrig===b&&!b.closest("#modal")){e.preventDefault();mclose();mTrig=null;return}closePop()}const f=A[b.dataset.a];if(f){e.preventDefault();f(b.dataset.v,b);if(!$("#modal").hidden&&!b.closest("#modal")&&!b.closest("#pop"))mTrig=b}});

const grow=x=>{if(!x)return;x.style.height="auto";const cs=getComputedStyle(x),max=Math.min(240,parseFloat(cs.maxHeight)||240),need=x.scrollHeight,h=Math.max(44,Math.min(max,need));x.style.height=h+"px";x.style.overflowY=need>max+1?"auto":"hidden"};
d.addEventListener("input",e=>{if(e.target.id==="tkr"){const k=EFFK[+e.target.value];if(k){prefs.effort=k;savePrefs();tkUpd()}return}if(e.target.id==="ta"){draft=e.target.value;grow(e.target);drawSend()}});
d.addEventListener("change",e=>{if(e.target.id==="tkr")drawDock()});
d.addEventListener("keydown",e=>{
 if(e.target.id==="ta"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();send(draft);return}
 if(e.key==="Escape"){if(vo)closeVoice();closePop();mclose();d.body.classList.remove("open");return}
 if(!$("#pop").hidden&&menuChat&&$('#pop [data-a="pin"]')&&!e.ctrlKey&&!e.metaKey){const a={p:"pin",r:"rename",c:"clink",Backspace:"del"}[e.key];if(a){e.preventDefault();chatAct(a,menuChat)}}});
async function addFiles(list){for(const f of [...list].slice(0,6)){
 if(f.size>30*1048576){toast(f.name+": too large. The limit is 30 MB per file.");continue}
 if(f.type==="image/gif"&&f.size<4e6){const gu=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res(null);r.readAsDataURL(f)});if(gu){atts.push({name:f.name,img:gu});continue}}
 if(f.type.startsWith("image/")){const url=await new Promise(res=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1280/Math.max(i.width,i.height)),c=d.createElement("canvas");c.width=i.width*s;c.height=i.height*s;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);res(c.toDataURL("image/jpeg",.82))};i.onerror=()=>res(null);i.src=URL.createObjectURL(f)});if(url)atts.push({name:f.name,img:url});else toast(f.name+": this image format can't be read. Try JPG or PNG.")}
 else{const media=/^(video|audio)\//.test(f.type),pdf=f.type==="application/pdf"||/\.pdf$/i.test(f.name),item={name:f.name};
  if(!media){const text=window.XMM_READ?await XMM_READ(f):"";item.text=text||"(The contents of this file could not be read. Tell the user this; do not guess what is in it.)";item.unread=!text}
  /* keep the original too when it is not plain text, for preview and download */
  if(media||pdf||item.unread||/\.(zip|docx|xlsx|pptx|odt|ods|odp|epub)$/i.test(f.name)){
   item.url=f.size<15e6?await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res(URL.createObjectURL(f));r.readAsDataURL(f)}):URL.createObjectURL(f);
   item.kind=/^video/.test(f.type)?"video":/^audio/.test(f.type)?"audio":pdf?"pdf":"bin"}
  if(item.unread)toast(f.name+": the AI can't read what is inside this file");
  atts.push(item)}}drawDock()}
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
 await new Promise(r=>{const s=d.createElement("script");s.src="/chat/account.js?v=1769";s.onload=s.onerror=r;d.body.appendChild(s)});
 const full=await db("readonly",s=>s.get("chats"));if(full&&full.length){const m=new Map(chats.map(c=>[c.id,c]));full.forEach(c=>{const x=m.get(c.id);if(x&&(c.t||0)>=(x.t||0))m.set(c.id,c)});chats=[...m.values()]}
 chats.forEach(c=>c.m=c.m||[]);chats.sort((a,b)=>(b.t||0)-(a.t||0));
 /* everyone signs in first, shared links included; after login the page reloads on the same link */
 await route();if(cur&&cur.m.length)setUrl(true);drawSide();
 /* new account: start a first chat on its own (user says hi, the AI answers) */
 try{if(localStorage.getItem("xmm.newacct")){localStorage.removeItem("xmm.newacct");
   if(!cur&&!chats.some(c=>c.m&&c.m.length)&&!/^#|\/s\//.test(location.hash||""))welcomeApp()}}catch(e){}})();
d.addEventListener("input",e=>{if(e.target.id==="xedit")EDTX=e.target.value});
d.addEventListener("keydown",e=>{if(e.target.id!=="xedit")return;e.stopPropagation();if(e.key==="Escape"){e.preventDefault();EDIT=null;drawMsgs()}else if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();const b=d.querySelector('[data-a="usave"]');if(b)b.click()}},true);
})();
