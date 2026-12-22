const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("win", (a) => ipcRenderer.send("win", a));
