# Wahid's Aviator — Windows Desktop App

A native Windows desktop app for Wahid's Aviator. Built with Electron —
frameless window, custom title bar, game-themed loading screen, no browser
chrome.

## Features

- **Frameless window** — custom dark title bar with rocket icon + Win controls
- **Game-themed splash** — floating rocket, "Preparing for takeoff…", animated dots
- **No browser vibes** — looks and feels like a native game
- **Persistent sessions** — cookies and login survive restarts
- **External links** — open in the default browser, not inside the app
- **Window state** — remembers position, size, and maximized state
- **Offline screen** — friendly "Connection Lost" with retry button
- **F12 DevTools** — press F12 to inspect the webview (for debugging)
- **Portable .exe** — no installation required (also has NSIS installer)

## Quick Start

```bash
# Install dependencies
npm install

# Run in development
npm start

# Build portable .exe (single file, no install needed)
npm run dist

# Build NSIS installer (standard Windows setup.exe)
npm run build
```

## Build Output

After building, the executables are in the `release/` folder:

| File | Type | Size (approx) |
|------|------|---------------|
| `Wahids-Aviator-Portable-1.0.0.exe` | Portable — run directly, no install | ~80 MB |
| `Wahids-Aviator-Setup-1.0.0.exe` | NSIS installer — standard Windows setup | ~80 MB |

## Icon

The icon is an SVG (`assets/icon.svg`) — a cute rocket with cyan accents on
a dark background. When building, `electron-builder` needs a PNG version.

To generate `assets/icon.png` from the SVG:

```bash
# Using ImageMagick (if installed):
convert -density 256 -resize 256x256 assets/icon.svg assets/icon.png

# Or using Inkscape:
inkscape --export-type=png --export-filename=assets/icon.png -w 256 -h 256 assets/icon.svg

# Or use any online SVG-to-PNG converter (256×256px)
```

electron-builder will automatically convert the PNG to `.ico` for Windows.

## Architecture

```
wahids-aviator-win/
├── src/
│   ├── main.js        ← Electron main process (window, security, IPC)
│   ├── preload.js     ← Safe bridge: renderer ↔ main (window controls)
│   └── app.html       ← Full UI: title bar + webview + splash + offline
├── assets/
│   └── icon.svg       ← Cute rocket icon
├── .github/
│   └── workflows/
│       └── build.yml  ← GitHub Actions: builds .exe automatically
├── package.json       ← App config + electron-builder packaging rules
├── .gitignore
└── README.md
```

## How the Loading Screen Works

1. On launch, the main process loads `app.html` (which includes the splash)
2. The splash shows immediately: floating rocket + "Wahid's Aviator" + dots
3. The webview loads `https://wahidsadik.dpdns.org` in the background
4. When the page finishes loading, the splash fades out (400ms)
5. Subsequent navigations show a thin sliding bar at the top

## Customization

| What | Where |
|------|-------|
| Website URL | `src/main.js` → `START_URL`, `TARGET_HOST` |
| Window size | `src/main.js` → `WIN_W`, `WIN_H`, `MIN_W`, `MIN_H` |
| Colors | `src/app.html` → `:root` CSS variables |
| Icon | `assets/icon.svg` |
| App name | `package.json` → `build.productName` |

## CI/CD (GitHub Actions)

The included workflow (`.github/workflows/build.yml`) automatically builds
both the portable `.exe` and NSIS installer when you push a tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The artifacts are uploaded to GitHub Releases automatically.

---

© 2026 Wahid's Aviator. Designed & built by Wahid Sadik.
