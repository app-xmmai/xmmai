// XMM AI desktop launcher: opens the web app in its own window using a
// Chromium-based browser that is already installed (Edge, Chrome, Brave...).
package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
)

const url = "https://www.xmm-ai.com/login"

func browsers() []string {
	if runtime.GOOS == "windows" {
		var out []string
		for _, rel := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`, `BraveSoftware\Brave-Browser\Application\brave.exe`} {
			for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
				if d := os.Getenv(env); d != "" {
					out = append(out, filepath.Join(d, rel))
				}
			}
		}
		return out
	}
	return []string{"google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable", "brave-browser"}
}

func main() {
	for _, b := range browsers() {
		p, err := exec.LookPath(b)
		if err != nil {
			continue
		}
		if exec.Command(p, "--app="+url, "--window-size=1200,800", "--class=XMMAI").Start() == nil {
			return
		}
	}
	// No Chromium-based browser: open the default browser instead.
	if runtime.GOOS == "windows" {
		exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	} else {
		exec.Command("xdg-open", url).Start()
	}
}
