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
	"os/exec"
	"encoding/json"
	"path"
	"strings"
	"syscall"
	"unsafe"
	"github.com/jchv/go-webview2"
	"golang.org/x/sys/windows/registry"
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
	link := ""
	if len(os.Args) > 1 && strings.HasPrefix(os.Args[1], "xmmai:") {
		link = os.Args[1]
	}
	l, err := net.Listen("tcp", addr)
	if err != nil {
		req, _ := http.NewRequest("POST", "http://"+addr+"/_deep", strings.NewReader(link))
		req.Header.Set("X-XMM", "1")
		http.DefaultClient.Do(req)
		return
	}
	register()
	var view webview2.WebView
	deliver := func() {
		if link != "" && view != nil {
			j, _ := json.Marshal(link)
			view.Eval("window.xmmDeskAuth&&xmmDeskAuth(" + string(j) + ")")
			link = ""
		}
	}
	go http.Serve(l, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr {
			w.WriteHeader(403)
			return
		}
		if r.URL.Path == "/_deep" {
			// sent by a second copy of the app; the custom header keeps web pages out
			if r.Method != "POST" || r.Header.Get("X-XMM") != "1" || view == nil {
				w.WriteHeader(403)
				return
			}
			b, _ := io.ReadAll(io.LimitReader(r.Body, 8192))
			view.Dispatch(func() {
				if strings.HasPrefix(string(b), "xmmai:") {
					link = string(b)
					deliver()
				}
				h := uintptr(view.Window())
				user32.NewProc("ShowWindow").Call(h, 9)
				user32.NewProc("SetForegroundWindow").Call(h)
			})
			return
		}
		if strings.HasPrefix(r.URL.Path, "/_w") {
			px.ServeHTTP(w, r)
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
	view = w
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
		if a == "ready" {
			deliver()
		}
		if strings.HasPrefix(a, "open:https://www.xmm-ai.com/login/desktop/") {
			exec.Command("rundll32", "url.dll,FileProtocolHandler", a[5:]).Start()
		}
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
	if f, err := z.Open("desktop-native/bar.js"); err == nil {
		b, _ := io.ReadAll(f)
		w.Init(string(b))
	}
	w.Navigate("http://" + addr + "/chat/")
	w.Run()
}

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

// register makes Windows open xmmai:// links with this exe.
func register() {
	exe, err := os.Executable()
	if err != nil {
		return
	}
	k, _, err := registry.CreateKey(registry.CURRENT_USER, `Software\Classes\xmmai`, registry.SET_VALUE)
	if err != nil {
		return
	}
	defer k.Close()
	k.SetStringValue("", "URL:XMM AI")
	k.SetStringValue("URL Protocol", "")
	c, _, err := registry.CreateKey(k, `shell\open\command`, registry.SET_VALUE)
	if err != nil {
		return
	}
	defer c.Close()
	c.SetStringValue("", `"`+exe+`" "%1"`)
}
