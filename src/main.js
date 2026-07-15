// ═══════════════════════════════════════════════════════════════════
// Wahid's Aviator — Electron Main Process
// Creates a frameless window with custom title bar, loads the website,
// handles window controls, external links, and persistent sessions.
// ═══════════════════════════════════════════════════════════════════

const { app, BrowserWindow, ipcMain, shell, session } = require("electron");
const path = require("path");
const fs = require("fs");

// ── Configuration ────────────────────────────────────────────────────
const TARGET_HOST = "wahidsadik.dpdns.org";
const START_URL   = "https://wahidsadik.dpdns.org";
const WIN_W = 1280;
const WIN_H = 800;
const MIN_W = 1024;
const MIN_H = 600;

// ── Window state persistence ─────────────────────────────────────────
function getWindowStatePath() {
  const dir = app.getPath("userData");
  return path.join(dir, "window-state.json");
}

function loadWindowState() {
  try {
    const data = fs.readFileSync(getWindowStatePath(), "utf-8");
    return JSON.parse(data);
  } catch {
    return { width: WIN_W, height: WIN_H, x: undefined, y: undefined, isMaximized: false };
  }
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  const state = {
    isMaximized: win.isMaximized(),
  };
  if (!win.isMaximized()) {
    const bounds = win.getBounds();
    state.width = bounds.width;
    state.height = bounds.height;
    state.x = bounds.x;
    state.y = bounds.y;
  } else {
    // Save the restored size
    const [w, h] = win.getSize();
    state.width = w;
    state.height = h;
  }
  try {
    const dir = path.dirname(getWindowStatePath());
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(getWindowStatePath(), JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save window state:", e);
  }
}

// ── Main window ──────────────────────────────────────────────────────
let mainWindow = null;

function createWindow() {
  const saved = loadWindowState();

  mainWindow = new BrowserWindow({
    width: saved.width || WIN_W,
    height: saved.height || WIN_H,
    x: saved.x,
    y: saved.y,
    minWidth: MIN_W,
    minHeight: MIN_H,
    frame: false,          // frameless — custom HTML title bar
    transparent: false,
    backgroundColor: "#05060F",
    show: false,           // show when ready (prevents white flash)
    icon: path.join(__dirname, "..", "assets", "icon.png"),
    title: "Wahid's Aviator",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      partition: "persist:aviator",  // persistent cookies/session
    },
  });

  // Restore maximized state
  if (saved.isMaximized) {
    mainWindow.maximize();
  }

  // Load the local app shell (title bar + webview + splash)
  mainWindow.loadFile(path.join(__dirname, "app.html"));

  // Show window when ready — no white flash
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    if (saved.isMaximized) {
      mainWindow.maximize();
    }
  });

  // Save window state on changes (debounced)
  let saveTimer = null;
  const debouncedSave = () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveWindowState(mainWindow), 500);
  };
  mainWindow.on("resize", debouncedSave);
  mainWindow.on("move", debouncedSave);
  mainWindow.on("maximize", debouncedSave);
  mainWindow.on("unmaximize", debouncedSave);

  // Save on close
  mainWindow.on("close", () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveWindowState(mainWindow);
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // ── IPC: Window controls from renderer ───────────────────────────
  ipcMain.handle("win:minimize", () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.handle("win:maximize", () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    } else {
      mainWindow.maximize();
      return true;
    }
  });

  ipcMain.handle("win:close", () => {
    if (mainWindow) mainWindow.close();
  });

  ipcMain.handle("win:isMaximized", () => {
    return mainWindow ? mainWindow.isMaximized() : false;
  });

  // ── IPC: Open external URLs in default browser ───────────────────
  ipcMain.handle("shell:openExternal", (_event, url) => {
    if (typeof url === "string" && url.startsWith("http")) {
      shell.openExternal(url);
    }
  });

  // ── IPC: Navigate the webview to the target URL ──────────────────
  ipcMain.handle("app:loadUrl", () => {
    return START_URL;
  });

  // ── IPC: Get target host (for link filtering) ────────────────────
  ipcMain.handle("app:getHost", () => {
    return TARGET_HOST;
  });
}

// ── App lifecycle ────────────────────────────────────────────────────
app.whenReady().then(() => {
  // Set a custom user agent to avoid mobile redirects
  session.fromPartition("persist:aviator").webRequest.onBeforeSendHeaders((details, callback) => {
    // Ensure desktop user agent
    if (details.url.startsWith("https://")) {
      details.requestHeaders["User-Agent"] =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    }
    callback({ requestHeaders: details.requestHeaders });
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Prevent additional Electron menu items
app.on("browser-window-created", (_e, win) => {
  win.setMenu(null);
});
