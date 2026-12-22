const { app, BrowserWindow, protocol, net, shell, session } = require("electron");
const path = require("path"), fs = require("fs"), { pathToFileURL } = require("url");
const HOST = "www.xmm-ai.com", ROOT = path.join(__dirname, "web");

// The bundled chat app is served under the real site address, so login and the APIs work unchanged.
function serve(req) {
  const u = new URL(req.url);
  if (u.hostname === HOST && req.method === "GET") {
    let p = decodeURIComponent(u.pathname);
    if (p === "/" || p === "/login" || p === "/chat" || p === "/chat/") p = "/chat/index.html";
    const f = path.join(ROOT, p);
    if (f.startsWith(ROOT + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile())
      return net.fetch(pathToFileURL(f).toString());
  }
  return net.fetch(req, { bypassCustomProtocolHandlers: true });
}

if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  protocol.handle("https", serve);
  session.defaultSession.setUserAgent(session.defaultSession.getUserAgent() + " XMMDesktop");
  const w = new BrowserWindow({ width: 1200, height: 800, minWidth: 420, title: "XMM AI", autoHideMenuBar: true, backgroundColor: "#05040f", icon: path.join(__dirname, "icon.png") });
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  w.loadURL("https://" + HOST + "/chat/");
  app.on("second-instance", () => { w.restore(); w.focus(); });
});
app.on("window-all-closed", () => app.quit());
