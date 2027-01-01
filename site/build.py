#!/usr/bin/env python3
"""Builds index.html and /download/*/ pages. Run: python3 site/build.py"""
import os
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
V='1753'
def icon(path,a,b,cls='ic'):
    g='g'+a[1:]+b[1:]
    return f'<svg class="{cls}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="{g}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="13" fill="url(#{g})"/><rect x="2.5" y="2.5" width="43" height="43" rx="12.5" fill="none" stroke="#fff" stroke-opacity=".28"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">{path}</g></svg>'
I={'chat':('<path d="M13 15h22v15H22l-9 6z"/>','#8b6cff','#4a2fd6'),
'code':('<path d="M18 17l-7 7 7 7M30 17l7 7-7 7M27 14l-6 20"/>','#34d3b0','#0b7d8f'),
'img':('<rect x="12" y="13" width="24" height="22" rx="4"/><path d="M13 31l8-8 6 6 4-4 5 5"/><circle cx="29" cy="20" r="2"/>','#ff8a5c','#d6336c'),
'voice':('<path d="M12 21v6M18 16v16M24 12v24M30 17v14M36 21v6"/>','#4fb3ff','#2454e6'),
'files':('<path d="M15 12h12l7 7v17H15zM27 12v8h7M20 27h9"/>','#ffc247','#e06a12'),
'maps':('<path d="M24 37s10-9 10-17a10 10 0 0 0-20 0c0 8 10 17 10 17z"/><circle cx="24" cy="20" r="3.5"/>','#5ee37d','#12834a'),
'ios':('<rect x="15" y="10" width="18" height="28" rx="4"/><path d="M21 34h6"/>','#c9ced8','#5b6372'),
'android':('<path d="M13 32a11 11 0 0 1 22 0zM17 17l3 5M31 17l-3 5"/><path d="M19 27h.1M29 27h.1"/>','#7be08a','#1f8f4e'),
'windows':('<path d="M13 15l9-1.5V23h-9zM26 13l10-1.5V23H26zM13 26h9v9.500l-9-1.500zM26 26h10v11.500L26 36z"/>','#44b4ff','#0a5bd3'),
'appimage':('<path d="M24 11l12 7v13l-12 7-12-7V18zM12 18l12 7 12-7M24 25v13"/>','#b28bff','#5b2bb5'),
'deb':('<path d="M29 31c-7 4-15-1-14-9s10-11 16-6 3 13-3 13-7-9-1-10"/>','#ff6b8b','#b0123f'),
'rpm':('<path d="M14 34h13a10 10 0 1 0-10-10v10M27 14v20"/>','#6f9cff','#1e3a9f')}
OS={'ios':'apple','android':'android','windows':'windows','appimage':'appimage','deb':'debian','rpm':'fedora','linux':'linux','maps-ios':'apple','maps-android':'android'}
def ic(k,c='ic'):
    return f'<span class="{c} os"><img src="/img/os/{OS[k]}.svg" alt=""></span>' if k in OS else icon(*I[k],cls=c)
def size(f):
    n=os.path.getsize('downloads/'+f); return f'{n/1048576:.1f} MB' if n>1048576 else f'{max(1,round(n/1024))} KB'
# slug, name, file, accent, headline, lead, button, steps, needs, shot
P=[('ios','iPhone and iPad','XMM-AI.mobileconfig','#c9ced8','XMM AI on your Home Screen','A small profile adds XMM AI as an icon that opens full screen.','Download profile',['Open this page in Safari and tap Download profile, then Allow.','Open Settings and tap Profile Downloaded.','Tap Install, then open XMM AI from your Home Screen.'],'iPhone or iPad with Safari','phone-home'),
('android','Android','XMM-AI.apk','#5ee38a','Your assistant, in your pocket','A tiny app that opens XMM AI full screen.','Download APK',['Tap Download APK.','Open the file. If Android asks, allow installs from your browser.','Tap Install and open XMM AI.'],'Android 7.0 or newer','phone-chat'),
('windows','Windows','XMM-AI.exe','#44b4ff','XMM AI for your PC','One file. Open it and start chatting.','Download for Windows',['Download XMM-AI.exe.','Double-click it. If Windows SmartScreen appears, check that the file came from xmm-ai.com first.','Sign in and start chatting.'],'64-bit Windows with Microsoft Edge WebView2','pc-home'),
('appimage','Linux AppImage','XMM-AI-x86_64.AppImage','#b28bff','Run it. No install.','One portable file for most Linux desktops.','Download AppImage',['Download the AppImage.','Run: chmod +x XMM-AI-x86_64.AppImage','Run: ./XMM-AI-x86_64.AppImage'],'x86_64, Python 3, GTK 3 and WebKitGTK','pc-chat'),
('deb','Debian and Ubuntu','xmm-ai.deb','#ff6b8b','Made for apt','Install the package and find XMM AI in your app menu.','Download .deb',['Download xmm-ai.deb.','In that folder run: sudo apt install ./xmm-ai.deb','Open XMM AI from your app menu.'],'Python 3, GTK 3 and WebKitGTK (apt installs them)','pc-images'),
('rpm','Fedora and RHEL','xmm-ai.rpm','#6f9cff','Made for dnf','Install the package and find XMM AI in your app menu.','Download .rpm',['Download xmm-ai.rpm.','In that folder run: sudo dnf install ./xmm-ai.rpm','Open XMM AI from your app menu.'],'Python 3, GTK 3 and WebKitGTK (dnf installs them)','pc-home'),
('maps-android','XMM Maps for Android','XMM-Maps.apk','#5ee37d','XMM Maps for Android','Maps from XMM AI, as its own app.','Download APK',['Tap Download APK.','Allow installs from your browser if asked.','Tap Install and open XMM Maps.'],'Android phone or tablet','mountains'),
('maps-ios','XMM Maps for iPhone','XMM-Maps.mobileconfig','#3fd0c9','XMM Maps on your Home Screen','A profile that adds XMM Maps as an icon.','Download profile',['Open this page in Safari and tap Download profile.','Open Settings and tap Profile Downloaded.','Tap Install.'],'iPhone or iPad with Safari','ocean')]
kind=lambda s:{'maps-android':'maps','maps-ios':'maps'}.get(s,s)
def img(n,alt,cls=''):
    d=(585,1266) if n.startswith('phone') else (1920,1200) if n.startswith('pc') else (960,600)
    return f'<img class="{cls}" src="/img/site/{n}.webp?v={V}" alt="{alt}" width="{d[0]}" height="{d[1]}">'
def device(n,alt):
    if n.startswith('phone'): return f'<figure class="phone">{img(n,alt)}</figure>'
    if n.startswith('pc'): return f'<figure class="laptop"><div>{img(n,alt)}</div></figure>'
    return f'<figure class="photo">{img(n,alt)}</figure>'
def page(title,desc,body,head=''):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#000000"><title>{title}</title><meta name="description" content="{desc}"><link rel="icon" href="/chat/favicon.ico?v=1777"><link rel="apple-touch-icon" href="/chat/pwa-180.png?v=1777">{head}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap"><link rel="stylesheet" href="/site/site.css?v={V}"></head><body>
<header class="xc"><a class="logo" href="/"><img src="/chat/icon-mark.svg" alt="">XMM AI</a><nav><a href="/models/xmm-ai-1.6/">XMM AI 1.6</a><a href="/models/xmm-ai-1.6-code/">1.6 Star Code</a><a href="/news/">News</a><a href="/#download">Download</a></nav><button class="langbtn" id="lang" type="button" aria-haspopup="dialog" aria-label="Language"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.5 3 3.5 15 0 18M12 3c-3.5 3-3.5 15 0 18"/></svg><span>English</span></button><a class="btn sm" href="/login">Start chatting</a></header><dialog id="langdlg" aria-labelledby="langh"><h2 id="langh">Choose your language</h2><div></div><form method="dialog"><button class="btn line sm">Close</button></form></dialog><main>{body}</main>
<footer class="xc"><div><a class="logo" href="/"><img src="/chat/icon-mark.svg" alt="">XMM AI</a><p>© XMM AI</p></div><div><b>Models</b><a href="/models/xmm-ai-1.6/">XMM AI 1.6 Star</a><a href="/models/xmm-ai-1.6-code/">1.6 Star Code</a><a href="/models/xmm-ai-1.5/">XMM AI 1.5 Star</a></div><div><b>Download</b>{"".join(f'<a href="/download/{p[0]}/">{p[1]}</a>' for p in P)}</div><div><b>Terms and help</b><a href="/terms/">Terms</a><a href="/privacy/">Privacy</a><a href="/child-safety/">Child safety</a><a href="mailto:support@xmm-ai.com">Support</a></div></footer><a class="made" href="https://dev.xmm-ai.com"><canvas aria-hidden="true"></canvas><span>made by Mohammad Yasin Bayat</span></a><script src="/credit.js?v=1757" defer></script>
<script src="/site/site.js?v={V}" defer></script></body></html>'''
def cards():
    return '<div class="dlgrid">'+''.join(f'<a class="dl" style="--a:{a}" href="/download/{s}/">{ic(s)}<span><b>{n}</b><small>{f.split(".")[-1]} · {size(f)}</small></span><i aria-hidden="true">→</i></a>' for s,n,f,a,*_ in P)+'</div>'
def feature(title,text,rows,visual,flip=False):
    r=''.join(f'<div class="prod">{ic(k)}<div><h3>{h}</h3><p>{t}</p><a class="more" href="{u}">{l}</a></div></div>' for k,h,t,l,u in rows)
    return f'<section class="split{" flip" if flip else ""}"><div><h2>{title}</h2><p>{text}</p>{r}</div>{visual}</section>'
tiles=lambda l:'<div class="row">'+''.join(f'<span class="tile">{ic(k)}{n}</span>' for k,n in l)+'</div>'
home='<section class="hero"><a class="anniv" href="/news/xmm-ai-25dec-2026/" data-fa="اولین سالگرد XMM AI مبارک">Happy 1 year anniversary to XMM AI</a><h1 data-fa="گفتگو، کدنویسی و ساخت">Chat, code and create with one assistant</h1><p data-fa="دستیار هوش مصنوعی رایگان روی گوشی و رایانه.">A free AI assistant on your phone and computer.</p><div class="cta"><a class="btn" href="/login" data-fa="شروع کنید">Create a free account</a><a class="btn line" href="#download" data-fa="دریافت برنامه">Get the app</a></div><div class="wall">'+tiles([('chat','Chat'),('code','Code'),('img','Images'),('voice','Voice'),('files','Files')])+tiles([('maps','Maps'),('android','Android'),('ios','iPhone'),('windows','Windows'),('linux','Linux')])+'</div>'+device('pc-chat','XMM AI chat with an example conversation')+'<div class="trust"><span id="users" hidden><b></b> accounts and counting</span><span><b>Free</b> to use</span><span class="keep">Chats older than 7 days are deleted</span></div></section>'
home+=feature('Ask. Write. Plan.','Clear answers for everyday questions, on any screen.',[('chat','Chat','Ask anything, attach files, edit a message and resubmit it.','Open chat','/login'),('voice','Voice','Hold to talk and hear the answer read aloud.','Try voice','/login')],device('phone-chat','XMM AI on a phone'))
home+=feature('Build with Code mode.','A separate workspace for writing and fixing code.',[('code','1.6 Star Code','Write, preview and download your files.','About Star Code','/models/xmm-ai-1.6-code/'),('files','Files','Send a file and ask about it.','Start now','/login')],device('pc-home','XMM AI home screen'),True)
home+=feature('Turn words into pictures.','Describe it, choose a shape and a style.',[('img','Images','Pictures are made right inside your chat.','Make an image','/login')],device('pc-images','The image screen in XMM AI'))
home+='<section class="center"><h2 data-fa="برنامه را دریافت کنید" id="download">Get the app</h2><p>Every version has its own download page.</p>'+cards()+'<div class="term"><code id="cmd">curl -fsSL https://www.xmm-ai.com/downloads/install.sh | sh</code><button class="btn sm" id="copy" type="button">Copy</button></div></section><section class="center"><h2 data-fa="فیلم سالگرد">Our anniversary film</h2><video controls playsinline preload="none" poster="/media/anniversary-poster.jpg" src="/media/anniversary.mp4"></video></section><section class="band"><h2 data-fa="همین حالا شروع کنید">Start using XMM AI</h2><a class="btn" href="/login" data-fa="شروع کنید">Create a free account</a></section>'
login='<script>try{if(localStorage.getItem("xmm.session")){document.cookie="xmm_in=1; path=/; max-age=31536000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");location.replace("/")}}catch(e){}</script>'
open('site/index.generated.html','w').write(page('XMM AI: free AI for chat and code','XMM AI is a free AI assistant for chat, coding and files.',home,login))
for s,n,f,a,h,lead,btn,steps,needs,shot in P:
    os.makedirs('download/'+s,exist_ok=True)
    st=''.join(f'<li><b>{i}</b><span>{x}</span></li>' for i,x in enumerate(steps,1))
    body=f'<div class="v-{s}" style="--a:{a}"><section class="dhero">{ic(s,"big")}<h1>{h}</h1><p>{lead}</p><a class="get" href="/downloads/{f}" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span><b>{btn}</b><small>{f} · {size(f)}</small></span></a><small class="needs">Needs: {needs}</small>{device(shot,"XMM AI preview")}</section><section class="center"><h2>Install in three steps</h2><ol class="steps">{st}</ol></section><section class="center"><h2>Other versions</h2>{cards()}</section></div>'
    open(f'download/{s}/index.html','w').write(page(f'Download XMM AI: {n}' if 'maps' not in s else 'Download '+n,lead,body))
open('download/index.html','w').write(page('Download XMM AI','Get XMM AI for your device.',f'<section class="center top"><h1>Get the app</h1><p>Pick your device.</p>{cards()}</section>'))

import runpy; runpy.run_path('site/chrome.py')  # landing page header, footer and colours
