package main

import (
	"archive/zip"
	"bytes"
	_ "embed"
	"io"
	"mime"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"path"
	"strings"
	"syscall"
	"unsafe"
	"github.com/jchv/go-webview2"
)

//go:embed site.zip
var site []byte

const addr, api = "localhost:47821", "https://xllm-api-2.xbm-bayat.workers.dev"

func main() {
	z, _ := zip.NewReader(bytes.NewReader(site), int64(len(site)))
	u, _ := url.Parse(api)
	px := &httputil.ReverseProxy{Rewrite: func(r *httputil.ProxyRequest) {
		r.SetURL(u)
		r.Out.URL.Path = strings.TrimPrefix(r.Out.URL.Path, "/_w")
		r.Out.URL.RawPath = ""
		r.Out.Header.Set("Origin", "https://www.xmm-ai.com")
	}}
	l, err := net.Listen("tcp", addr)
	if err != nil {
		return
	}
	go http.Serve(l, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr {
			w.WriteHeader(403)
			return
		}
		if strings.HasPrefix(r.URL.Path, "/_w") {
			px.ServeHTTP(w, r)
			return
		}
		if r.URL.Path == "/_shell" {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, shell)
			return
		}
		p := strings.TrimPrefix(r.URL.Path, "/")
		f, err := z.Open(p)
		if err != nil || p == "" || strings.HasSuffix(p, "/") {
			p = "chat/index.html"
			f, _ = z.Open(p)
		}
		b, _ := io.ReadAll(f)
		if path.Ext(p) == ".js" {
			b = bytes.ReplaceAll(b, []byte(api), []byte("/_w"))
		}
		// fixed types first: the Windows registry can map .js to text/plain
		t := map[string]string{".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml"}[path.Ext(p)]
		if t == "" {
			t = mime.TypeByExtension(path.Ext(p))
		}
		w.Header().Set("Content-Type", t)
		w.Write(b)
	}))
	w := webview2.NewWithOptions(webview2.WebViewOptions{DataPath: os.Getenv("LOCALAPPDATA") + `\XMM-AI`, AutoFocus: true,
		WindowOptions: webview2.WindowOptions{Title: "XMM AI", Width: 1200, Height: 800, IconId: 1, Center: true}})
	if w == nil {
		title, _ := syscall.UTF16PtrFromString("XMM AI")
		msg, _ := syscall.UTF16PtrFromString("XMM AI needs Microsoft Edge WebView2 Runtime. Install it from https://developer.microsoft.com/microsoft-edge/webview2 and open XMM AI again.")
		syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(msg)), uintptr(unsafe.Pointer(title)), 0x30)
		return
	}
	defer w.Destroy()
	// v1402: make the native title bar and window border near-black (no gray line on top).
	if hwnd := uintptr(w.Window()); hwnd != 0 {
		dwm := syscall.NewLazyDLL("dwmapi.dll").NewProc("DwmSetWindowAttribute")
		dark := uint32(1)
		nearBlack := uint32(0x000C0C0C) // COLORREF: R=12 G=12 B=12
		_, _, _ = dwm.Call(hwnd, 20, uintptr(unsafe.Pointer(&dark)), 4)        // DWMWA_USE_IMMERSIVE_DARK_MODE
		_, _, _ = dwm.Call(hwnd, 35, uintptr(unsafe.Pointer(&nearBlack)), 4)   // DWMWA_CAPTION_COLOR
		_, _, _ = dwm.Call(hwnd, 34, uintptr(unsafe.Pointer(&nearBlack)), 4)   // DWMWA_BORDER_COLOR
	}
	w.Init(`Object.defineProperty(navigator,"userAgent",{value:navigator.userAgent+" XMMDesktop"})`)
	frameless(uintptr(w.Window()))
	hw := uintptr(w.Window())
	w.Bind("xwin", func(a string) {
		switch a {
		case "min":
			user32.NewProc("ShowWindow").Call(hw, 6)
		case "max":
			n := uintptr(3)
			if z, _, _ := user32.NewProc("IsZoomed").Call(hw); z != 0 {
				n = 9
			}
			user32.NewProc("ShowWindow").Call(hw, n)
		case "close":
			user32.NewProc("PostMessageW").Call(hw, 0x10, 0, 0)
		case "drag":
			user32.NewProc("ReleaseCapture").Call()
			user32.NewProc("SendMessageW").Call(hw, 0xA1, 2, 0)
		}
	})
	w.Navigate("http://" + addr + "/_shell")
	w.Run()
}

const shell = `<!doctype html><meta charset="utf-8"><title>XMM AI</title><style>
html,body{margin:0;height:100%;overflow:hidden;background:#0c0c0c}
body{display:flex;flex-direction:column}
header{height:44px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 14px;color:#e6e6e6;font:600 12px system-ui;user-select:none}
nav{display:flex;gap:4px;background:#17171c;border-radius:14px;padding:3px 6px}
button{width:36px;height:28px;border:0;border-radius:9px;background:none;color:#f2f2f2;font:15px "Segoe UI Symbol",system-ui}
button:hover{background:#2c2c34}#x:hover{background:#e5484d}
iframe{flex:1;border:0;width:100%}
</style><header onmousedown="if(event.button==0&&!event.target.closest('nav'))xwin(event.detail==2?'max':'drag')">XMM AI<nav>
<button title="Minimize" onclick="xwin('min')">&#8211;</button><button title="Maximize" onclick="xwin('max')">&#9634;</button><button id="x" title="Close" onclick="xwin('close')">&#10005;</button></nav></header>
<iframe src="/chat/" allow="microphone; geolocation; clipboard-read; clipboard-write; fullscreen"></iframe>`

var user32 = syscall.NewLazyDLL("user32.dll")

type rect struct{ L, T, R, B int32 }

var oldProc uintptr

// frameless drops the native title bar but keeps resizing, snapping and the minimize animation.
func frameless(h uintptr) {
	cb := syscall.NewCallback(func(hw, msg, wp, lp uintptr) uintptr {
		if msg == 0x83 && wp != 0 { // WM_NCCALCSIZE
			r := (*rect)(unsafe.Pointer(lp))
			top := r.T
			user32.NewProc("CallWindowProcW").Call(oldProc, hw, msg, wp, lp)
			r.T = top
			if z, _, _ := user32.NewProc("IsZoomed").Call(hw); z != 0 {
				x, _, _ := user32.NewProc("GetSystemMetrics").Call(33)
				p, _, _ := user32.NewProc("GetSystemMetrics").Call(92)
				r.T += int32(x + p)
			}
			return 0
		}
		v, _, _ := user32.NewProc("CallWindowProcW").Call(oldProc, hw, msg, wp, lp)
		return v
	})
	gwl := -4
	oldProc, _, _ = user32.NewProc("SetWindowLongPtrW").Call(h, uintptr(gwl), cb)
	user32.NewProc("SetWindowPos").Call(h, 0, 0, 0, 0, 0, 0x27) // apply the new frame
}
