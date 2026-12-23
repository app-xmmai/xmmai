package main

import (
	"archive/zip"
	"bytes"
	_ "embed"
	"github.com/jchv/go-webview2"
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
		p := strings.TrimPrefix(r.URL.Path, "/")
		if p == "" {
			p = "chat/index.html"
		} else if strings.HasSuffix(p, "/") {
			p += "index.html"
		}
		f, err := z.Open(p)
		if err != nil {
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
	// Use a frameless window so the web UI can provide consistent navigation and window controls.
	if hwnd := uintptr(w.Window()); hwnd != 0 {
		dwm := syscall.NewLazyDLL("dwmapi.dll").NewProc("DwmSetWindowAttribute")
		user := syscall.NewLazyDLL("user32.dll")
		getStyle := user.NewProc("GetWindowLongPtrW")
		setStyle := user.NewProc("SetWindowLongPtrW")
		setPos := user.NewProc("SetWindowPos")
		style, _, _ := getStyle.Call(hwnd, ^uintptr(15))
		setStyle.Call(hwnd, ^uintptr(15), style&^0x00C00000)
		setPos.Call(hwnd, 0, 0, 0, 0, 0, 0x0027)
		dark := uint32(1)
		nearBlack := uint32(0x000C0C0C)                                      // COLORREF: R=12 G=12 B=12
		_, _, _ = dwm.Call(hwnd, 20, uintptr(unsafe.Pointer(&dark)), 4)      // DWMWA_USE_IMMERSIVE_DARK_MODE
		_, _, _ = dwm.Call(hwnd, 35, uintptr(unsafe.Pointer(&nearBlack)), 4) // DWMWA_CAPTION_COLOR
		_, _, _ = dwm.Call(hwnd, 34, uintptr(unsafe.Pointer(&nearBlack)), 4) // DWMWA_BORDER_COLOR
		show := user.NewProc("ShowWindow")
		zoomed := user.NewProc("IsZoomed")
		if err := w.Bind("XMMWindow", func(action string) {
			switch action {
			case "min":
				show.Call(hwnd, 6)
			case "max":
				if isMax, _, _ := zoomed.Call(hwnd); isMax != 0 {
					show.Call(hwnd, 9)
				} else {
					show.Call(hwnd, 3)
				}
			case "close":
				w.Destroy()
			}
		}); err != nil {
			panic(err)
		}
		if err := w.Bind("XMMDrag", func() {
			user.NewProc("ReleaseCapture").Call()
			user.NewProc("SendMessageW").Call(hwnd, 0x00A1, 2, 0)
		}); err != nil {
			panic(err)
		}
	}
	w.Init(`Object.defineProperty(navigator,"userAgent",{value:navigator.userAgent+" XMMDesktop XMMWindows"});document.addEventListener("mousedown",function(e){if(e.target.closest("#top")&&!e.target.closest("button")&&window.XMMDrag)window.XMMDrag()})`)
	w.Navigate("http://" + addr + "/code-app/")
	w.Run()
}
