const { app, BaseWindow, WebContentsView, ipcMain, protocol, net, shell, session } = require("electron");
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
  // Frameless window: our own title bar in one view, the chat app in another.
  const w = new BaseWindow({ width: 1200, height: 800, minWidth: 420, minHeight: 400, frame: false, title: "XMM AI", backgroundColor: "#000000", icon: path.join(__dirname, "icon.png") });
  const bar = new WebContentsView({ webPreferences: { preload: path.join(__dirname, "preload.js") } });
  const page = new WebContentsView();
  w.contentView.addChildView(bar); w.contentView.addChildView(page);
  const layout = () => {
    const { width, height } = w.contentView.getBounds(), h = w.isFullScreen() ? 0 : 36;
    bar.setBounds({ x: 0, y: 0, width, height: h });
    page.setBounds({ x: 0, y: h, width, height: height - h });
  };
  ["resize", "maximize", "unmaximize", "enter-full-screen", "leave-full-screen"].forEach((e) => w.on(e, () => setImmediate(layout)));
  layout();
  ipcMain.on("win", (e, a) => {
    if (e.sender !== bar.webContents) return;
    if (a === "min") w.minimize();
    else if (a === "max") w.isMaximized() ? w.unmaximize() : w.maximize();
    else if (a === "close") w.close();
  });
  page.webContents.on("enter-html-full-screen", () => w.setFullScreen(true));
  page.webContents.on("leave-html-full-screen", () => w.setFullScreen(false));
  page.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  bar.webContents.loadFile(path.join(__dirname, "bar.html"));
  page.webContents.loadURL("https://" + HOST + "/chat/");
  w.on("closed", () => app.quit());
  app.on("second-instance", () => { w.restore(); w.focus(); });
});
app.on("window-all-closed", () => app.quit());
