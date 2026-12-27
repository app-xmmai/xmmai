#!/usr/bin/env python3
import os,shutil,subprocess,pathlib,threading,zipfile,mimetypes,urllib.request,urllib.error
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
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
srv=ThreadingHTTPServer(('127.0.0.1',PORT),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
def integrate():
    # first run: menu entry, dock icon and file icon for the AppImage itself
    app=os.environ.get('APPIMAGE')
    if not app: return
    try:
        share=os.path.expanduser('~/.local/share'); icon=share+'/xmm-ai/icon.png'
        os.makedirs(share+'/xmm-ai',exist_ok=True); os.makedirs(share+'/applications',exist_ok=True)
        shutil.copyfile(HERE+'/xmm-ai.png',icon)
        q=app.replace('\\','\\\\').replace('"','\\"').replace('`','\\`').replace('$','\\$').replace('%','%%')
        with open(share+'/applications/xmm-ai.desktop','w') as f:
            f.write(f'[Desktop Entry]\nType=Application\nName=XMM AI\nExec="{q}"\nIcon={icon}\nCategories=Utility;\nTerminal=false\nStartupWMClass=xmm-ai\n')
        subprocess.run(['gio','set',app,'metadata::custom-icon',pathlib.Path(icon).as_uri()],stderr=subprocess.DEVNULL,timeout=5)
    except Exception as e: print('icon setup failed:',e)
integrate()
GLib.set_prgname('xmm-ai')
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
w=Gtk.Window(title='XMM AI'); w.set_default_size(1200,800); w.set_icon_from_file(HERE+'/xmm-ai.png')
# v1402: no gray line on top. Undecorated window + our own near-black drag/title bar.
w.set_decorated(False); w.set_border_width(0)
css=Gtk.CssProvider(); css.load_from_data(b"#xmmbar,#xmmbar box{background:#0c0c0c}#xmmbar label{color:#e6e6e6;font:600 12px system-ui;padding-left:14px}#xmmbar #pill{background:#17171c;border-radius:14px;padding:0 6px}#xmmbar button{background:transparent;color:#f2f2f2;border:0;box-shadow:none;border-radius:9px;padding:0;margin:3px 2px;min-width:36px;min-height:28px;font:15px system-ui}#xmmbar button:hover{background:#2c2c34}#xmmbar button#x:hover{background:#e5484d}")
Gtk.StyleContext.add_provider_for_screen(w.get_screen(),css,Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION)
bar=Gtk.EventBox(); bar.set_name('xmmbar'); bar.set_size_request(-1,44)
row=Gtk.Box(); box=Gtk.Box()
def ctl(label,tip,fn):
    b=Gtk.Button(label=label); b.set_relief(Gtk.ReliefStyle.NONE); b.set_focus_on_click(False); b.set_tooltip_text(tip); b.connect('clicked',fn); return b
pill=Gtk.Box(); pill.set_name('pill'); pill.set_valign(Gtk.Align.CENTER); pill.set_margin_end(8)
x=ctl('✕','Close',lambda b:w.destroy()); x.set_name('x')
for c in (ctl('–','Minimize',lambda b:w.iconify()),ctl('▢','Maximize',lambda b:w.unmaximize() if w.is_maximized() else w.maximize()),x): pill.pack_start(c,False,False,0)
box.pack_start(Gtk.Label(label='XMM AI'),False,False,0)
box.pack_end(pill,False,False,0)
row.pack_start(box,True,True,0); bar.add(row)
bar.connect('button-press-event',lambda b,e:w.begin_move_drag(1,int(e.x_root),int(e.y_root),e.time) if e.button==1 and e.type==Gdk.EventType.BUTTON_PRESS else (w.unmaximize() if w.is_maximized() else w.maximize()) if e.type==Gdk.EventType._2BUTTON_PRESS else False)
outer=Gtk.Box(orientation=Gtk.Orientation.VERTICAL); outer.pack_start(bar,False,False,0); outer.pack_start(v,True,True,0)
w.add(outer); w.connect('destroy',Gtk.main_quit); v.load_uri(f'http://localhost:{PORT}/chat/'); w.show_all(); Gtk.main()
