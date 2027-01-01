#!/usr/bin/env python3
import os,sys,json,shutil,subprocess,pathlib,threading,zipfile,mimetypes,urllib.request,urllib.error
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
# WebKitGTK's DMA-BUF renderer flickers and garbles the window on many Linux graphics drivers
os.environ.setdefault('WEBKIT_DISABLE_DMABUF_RENDERER','1')
import gi
gi.require_version('Gtk','3.0')
try: gi.require_version('WebKit2','4.1')
except ValueError: gi.require_version('WebKit2','4.0')
from gi.repository import Gdk,Gtk,WebKit2,GLib
HERE=os.path.dirname(os.path.abspath(__file__)); Z=zipfile.ZipFile(HERE+'/site.zip'); L=threading.Lock()
API='https://xllm-api-2.xbm-bayat.workers.dev'; PORT=47821
class H(BaseHTTPRequestHandler):
    def log_message(*a): pass
    def send(s,code,type,body):
        s.send_response(code); s.send_header('Content-Type',type); s.end_headers(); s.wfile.write(body)
    def proxy(s):
        data=s.rfile.read(int(s.headers.get('Content-Length',0))) or None
        h={k:v for k,v in s.headers.items() if k.lower() in('content-type','authorization','accept')}
        h.update({'Origin':'https://www.xmm-ai.com','User-Agent':'XMMDesktop'})
        try: r=urllib.request.urlopen(urllib.request.Request(API+s.path[3:],data,h,method=s.command),timeout=120)
        except urllib.error.HTTPError as e: r=e
        except Exception: return s.send(502,'text/plain',b'Offline')
        s.send_response(r.status); s.send_header('Content-Type',r.headers.get('Content-Type','application/json')); s.end_headers()
        while c:=r.read1(4096): s.wfile.write(c); s.wfile.flush()
    def do_POST(s):
        if s.path=='/_deep':
            # sent by a second copy of the app; the custom header keeps web pages out
            if s.headers.get('Host')!=f'localhost:{PORT}' or s.headers.get('X-XMM')!='1': return s.send(403,'text/plain',b'')
            u=s.rfile.read(min(int(s.headers.get('Content-Length',0)),8192)).decode()
            GLib.idle_add(deep,u); return s.send(200,'text/plain',b'ok')
        if s.headers.get('Host')!=f'localhost:{PORT}' or not s.path.startswith('/_w'): return s.send(403,'text/plain',b'')
        s.proxy()
    def do_GET(s):
        if s.headers.get('Host')!=f'localhost:{PORT}': return s.send(403,'text/plain',b'')
        if s.path.startswith('/_w'): return s.proxy()
        p=s.path.split('?')[0].lstrip('/')
        if p.endswith('/') or p not in Z.namelist(): p=p+'index.html' if p+'index.html' in Z.namelist() else 'chat/index.html'
        with L: b=Z.read(p)
        if p.endswith('.js'): b=b.replace(API.encode(),b'/_w')
        s.send(200,mimetypes.guess_type(p)[0] or 'application/octet-stream',b)
LINK=next((a for a in sys.argv[1:] if a.startswith('xmmai:')),'')
# taskbar right-click actions (see the .desktop file)
ACTION=next((a[2:] for a in sys.argv[1:] if a in('--restart','--logout','--quit')),'')
try: srv=ThreadingHTTPServer(('127.0.0.1',PORT),H)
except OSError:
    urllib.request.urlopen(urllib.request.Request(f'http://localhost:{PORT}/_deep',('xmm:'+ACTION if ACTION else LINK).encode(),{'X-XMM':'1'}),timeout=5); sys.exit()
if ACTION=='quit': sys.exit()
threading.Thread(target=srv.serve_forever,daemon=True).start()
ACTIONS=''.join(f'[Desktop Action {k}]\nName={n}\nExec={{exe}} --{k}\n' for k,n in(('restart','Restart XMM AI'),('logout','Log out'),('quit','Quit')))
def integrate():
    # first run: menu entry, dock icon and file icon for the AppImage itself
    app=os.environ.get('APPIMAGE')
    if not app:
        try: subprocess.run(['xdg-mime','default','xmm-ai.desktop','x-scheme-handler/xmmai'],timeout=5)
        except Exception as e: print('link setup failed:',e)
        return
    try:
        share=os.path.expanduser('~/.local/share'); icon=share+'/xmm-ai/icon.png'
        os.makedirs(share+'/xmm-ai',exist_ok=True); os.makedirs(share+'/applications',exist_ok=True)
        shutil.copyfile(HERE+'/xmm-ai.png',icon)
        theme=share+'/icons/hicolor/512x512/apps'; os.makedirs(theme,exist_ok=True); shutil.copyfile(HERE+'/xmm-ai.png',theme+'/xmm-ai.png')
        q=app.replace('\\','\\\\').replace('"','\\"').replace('`','\\`').replace('$','\\$').replace('%','%%')
        with open(share+'/applications/xmm-ai.desktop','w') as f:
            f.write(f'[Desktop Entry]\nType=Application\nName=XMM AI\nExec="{q}" %u\nMimeType=x-scheme-handler/xmmai;\nIcon={icon}\nCategories=Utility;\nTerminal=false\nStartupWMClass=xmm-ai\nActions=restart;logout;quit;\n'+ACTIONS.format(exe=f'"{q}"'))
        subprocess.run(['xdg-mime','default','xmm-ai.desktop','x-scheme-handler/xmmai'],timeout=5)
        subprocess.run(['gio','set',app,'metadata::custom-icon',pathlib.Path(icon).as_uri()],stderr=subprocess.DEVNULL,timeout=5)
    except Exception as e: print('icon setup failed:',e)
integrate()
# the taskbar matches the window to xmm-ai.desktop by these names
GLib.set_prgname('xmm-ai'); GLib.set_application_name('XMM AI'); Gdk.set_program_class('xmm-ai')
data=os.path.expanduser('~/.local/share/xmm-ai')
ctx=WebKit2.WebContext.new_with_website_data_manager(WebKit2.WebsiteDataManager(base_data_directory=data,base_cache_directory=data+'/cache'))
v=WebKit2.WebView.new_with_context(ctx)
v.get_settings().set_user_agent(v.get_settings().get_user_agent()+' XMMDesktop')
st=v.get_settings(); st.set_enable_media_stream(True); st.set_enable_webaudio(True); st.set_media_playback_requires_user_gesture(False)
def permit(view,req):
    # microphone and location only, and only for the app's own page
    if isinstance(req,WebKit2.UserMediaPermissionRequest) and req.props.is_for_audio_device and not req.props.is_for_video_device and (view.get_uri() or '').startswith(f'http://localhost:{PORT}/'): req.allow()
    elif isinstance(req,WebKit2.GeolocationPermissionRequest) and (view.get_uri() or '').startswith(f'http://localhost:{PORT}/'): req.allow()
    else: req.deny()
    return True
v.connect('permission-request',permit)
def popup(view,action):
    u=action.get_request().get_uri() or ''
    if u.startswith(f'http://localhost:{PORT}/'): view.load_uri(u)
    elif u.startswith('https://'): Gtk.show_uri_on_window(None,u,0)
    return None
v.connect('create',popup)
def download(c,dl):
    def dest(dl,name):
        folder=GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DOWNLOAD) or os.path.expanduser('~')
        os.makedirs(folder,exist_ok=True); stem,ext=os.path.splitext(os.path.basename(name) or 'download'); n=1
        path=os.path.join(folder,stem+ext)
        while os.path.exists(path): path=os.path.join(folder,f'{stem} ({n}){ext}'); n+=1
        dl.set_destination(pathlib.Path(path).as_uri()); return True
    dl.connect('decide-destination',dest)
ctx.connect('download-started',download)
w=Gtk.Window(title='XMM AI'); w.set_default_size(1200,800); w.set_icon_from_file(HERE+'/xmm-ai.png')
Gtk.Window.set_default_icon_from_file(HERE+'/xmm-ai.png'); w.set_skip_taskbar_hint(False)
# no title bar: bar.js draws the window buttons inside the page
w.set_decorated(False); w.set_border_width(0)
cm=v.get_user_content_manager()
cm.add_script(WebKit2.UserScript(Z.read('desktop-native/bar.js').decode(),WebKit2.UserContentInjectedFrames.TOP_FRAME,WebKit2.UserScriptInjectionTime.START,None,None))
def deliver():
    global LINK
    if LINK: v.run_javascript('window.xmmDeskAuth&&xmmDeskAuth('+json.dumps(LINK)+')',None,None,None); LINK=''
def logout():
    # the page may still be loading, so wait until its account code is there
    v.run_javascript('(function go(n){if(window.XMMACC){if(XMMACC.signedIn||localStorage.getItem("xmm.session"))XMMACC.logout()}else if(n<50)setTimeout(go,200,n+1)})(0)',None,None,None)
def act(a):
    if a=='logout': w.present(); logout()
    elif a=='quit': w.destroy()
    elif a=='restart':
        # free the port first, then start a fresh copy that outlives this one
        srv.shutdown(); srv.server_close()
        app=os.environ.get('APPIMAGE')
        subprocess.Popen([app] if app else [sys.executable,os.path.abspath(__file__)],start_new_session=True)
        w.destroy()
def deep(u):
    global LINK
    if u.startswith('xmm:'): act(u[4:]); return False
    if u.startswith('xmmai:'): LINK=u; deliver()
    w.present(); return False
def win(m,r):
    a=r.get_js_value().to_string()
    if a=='ready': deliver()
    elif a.startswith('open:https://www.xmm-ai.com/'): Gtk.show_uri_on_window(None,a[5:],0)
    elif a=='min': w.iconify()
    elif a=='max': w.unmaximize() if w.is_maximized() else w.maximize()
    elif a=='close': w.destroy()
    elif a=='drag':
        p=Gdk.Display.get_default().get_default_seat().get_pointer().get_position()
        w.begin_move_drag(1,p[1],p[2],Gtk.get_current_event_time())
# a crashed page must not leave a dead window behind
v.connect('web-process-terminated',lambda *a:GLib.timeout_add(500,lambda:v.load_uri(f'http://localhost:{PORT}/chat/') or False))
if ACTION=='logout':
    def first(view,event):
        global ACTION
        if event==WebKit2.LoadEvent.FINISHED and ACTION: ACTION=''; logout()
    v.connect('load-changed',first)
cm.connect('script-message-received::xwin',win); cm.register_script_message_handler('xwin')
w.add(v); w.connect('destroy',Gtk.main_quit); v.load_uri(f'http://localhost:{PORT}/chat/'); w.show_all(); Gtk.main()
