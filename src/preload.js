// ═══════════════════════════════════════════════════════════════════
// Preload script — safe bridge between renderer and main process.
// Exposes only window-control and navigation APIs. No Node.js access.
// ═══════════════════════════════════════════════════════════════════

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("aviator", {
  // Window controls
  minimize: () => ipcRenderer.invoke("win:minimize"),
  toggleMaximize: () => ipcRenderer.invoke("win:maximize"),
  close: () => ipcRenderer.invoke("win:close"),
  isMaximized: () => ipcRenderer.invoke("win:isMaximized"),

  // Open URL in system default browser
  openExternal: (url) => ipcRenderer.invoke("shell:openExternal", url),

  // Get the target URL to load
  getStartUrl: () => ipcRenderer.invoke("app:loadUrl"),

  // Get the target host for link filtering
  getTargetHost: () => ipcRenderer.invoke("app:getHost"),
});
