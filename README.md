<p align="center"><img src="build/icon.png" alt="Desktop Organizer" width="120"></p>

<h1 align="center">Masaüstü Düzenleyici — Desktop Organizer</h1>

<p align="center">
  A Windows app that cleans up a messy desktop: it groups files by <b>similar name</b>, <b>file type</b> and your <b>existing folders</b>. You tick which groups become folders, and every move can be undone.
</p>

<p align="center">
  <a href="https://github.com/metehandghn/masaustu-duzenleyici/releases/latest"><img src="https://img.shields.io/github/v/release/metehandghn/masaustu-duzenleyici?label=release&style=flat-square" alt="Release"></a>
  <a href="https://github.com/metehandghn/masaustu-duzenleyici/releases"><img src="https://img.shields.io/github/downloads/metehandghn/masaustu-duzenleyici/total?style=flat-square&color=2ea44f" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/Electron-33-47848F?style=flat-square&logo=electron&logoColor=white" alt="Electron">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/metehandghn/masaustu-duzenleyici?style=flat-square" alt="License"></a>
</p>

<p align="center">
  <a href="https://github.com/metehandghn/masaustu-duzenleyici/releases/latest"><img src="https://img.shields.io/badge/DOWNLOAD-Windows%20x64-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Download for Windows"></a>
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/LANGUAGE-ENGLISH-0078D7?style=flat-square" alt="English"></a>
  <a href="README.tr.md"><img src="https://img.shields.io/badge/D%C4%B0L-T%C3%9CRK%C3%87E-E30A17?style=flat-square" alt="Türkçe"></a>
</p>

---

![Desktop Organizer screenshot](docs/ekran-goruntusu.png)

<details><summary>Dark theme</summary>

![Dark theme](docs/ekran-goruntusu-karanlik.png)

</details>

> The app is available in **English and Turkish**. It follows your Windows language by default; change it in ⋯ → Settings → Language.

## Features

- **Similar names:** `report_v1`, `report_v2`, `Report final (1)` → **Report**. Numbers, `v2`, `(1)`, "final", "copy" and double extensions like `index.html.txt` are ignored.
- **File type:** images, videos, PDFs, Word, Excel, presentations, archives, shortcuts and more.
- **Type + name:** similar names are split by type too, e.g. **Site - Videos** and **Site - Images**.
- **Leftovers:** files that fit no group are collected in one card, from which you can drag them anywhere.
- **Permanent rules:** per-folder rules such as "name starts with *invoice* **or** contains *receipt*" → **Invoices**. Conditions can be combined; the target can be a desktop folder or any full path. Rules can run automatically on startup.
- **Existing folders:** looks inside your folders and suggests adding new loose files to the folder that already holds similar ones.
- **You decide:** tick whole groups or single files, rename folders, drag files between groups.
- **Arrange desktop:** one click sorts icons by type, name, date added, date modified or size using Windows' own sort, without touching the files. Can re-sort automatically when new files arrive.
- **Duplicates:** finds byte-identical files (size, then SHA-1) and offers to move the extras to a **Duplicates** folder; the oldest file stays.
- **Old files:** suggests files untouched for 1, 3, 6 or 12 months for an **Archive** folder.
- **Runs in the background:** lives in the system tray, watches the desktop, applies automatic rules to new files and shows notifications. Can start with Windows.
- **Safe moves:** never overwrites — a name clash becomes `file (2).pdf`. A summary is shown before moving.
- **Selective undo:** the last 50 operations are kept; undo a whole operation or a single folder inside it.
- **Auto-update:** checks GitHub Releases on start and every 6 hours, downloads updates in the background.
- **English and Turkish:** follows the Windows language, or pick one in Settings. Suggested folder names (Images, Videos, …) follow the language too, and existing rules keep working after switching.
- **Light / dark / system theme**, a 5-step first-run tour, and OneDrive-friendly retries.

## Installation

Download `Masaustu-Duzenleyici-Setup-x.x.x.exe` from [Releases](https://github.com/metehandghn/masaustu-duzenleyici/releases/latest) and run it. Version 1.3.4 and later update themselves.

The app isn't code-signed, so Windows SmartScreen may warn you: click **More info → Run anyway**.

### Run from source

Requires [Node.js](https://nodejs.org) (LTS).

```bash
git clone https://github.com/metehandghn/masaustu-duzenleyici
cd masaustu-duzenleyici
npm install
npm start
```

### Build the installer

```bash
npm run dist
```

Produces `Masaustu-Duzenleyici-Setup-x.x.x.exe`, `latest.yml` and `.blockmap` in `dist/`. Upload all three to a `vX.Y.Z` release for auto-update to work.

## Project structure

| File | Role |
|---|---|
| `main.js` | Electron main process, window and IPC |
| `preload.js` | Safe API exposed to the UI (`contextIsolation`) |
| `fileops.js` | Scanning, moving, history and undo |
| `desktop-arrange.js` | Sorting desktop icons through Explorer's view (IFolderView2) |
| `grouping.js` | Grouping and matching with existing folders |
| `renderer.js`, `index.html`, `styles.css` | UI, drag & drop, history window |

Built with Electron, plain HTML/CSS/JavaScript (no framework), electron-builder (NSIS) and electron-updater.

## Known limitations

- Tested on Windows only.
- Only the first level of subfolders is scanned.
- Name similarity is rule-based; reordered or misspelled names may not match.
- Files open in another program can't be moved; the app lists them.

## License

[MIT](LICENSE) © 2026 Metehan Dağhan
