const {
  app,
  BrowserWindow,
  Menu,
  shell,
  ipcMain,
  nativeTheme,
  systemPreferences,
  net,
  dialog,
} = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const { Discord } = require("./discord");

app.commandLine.appendSwitch("enable-prefer-compositing-to-lcd-text");

let built = {};
try {
  built = require("./config.json");
} catch {}
const SITE =
  (process.env.NOVELIA_URL || built.url || "http://localhost:8787").replace(/\/(app\/?)?$/, "") +
  "/app/";
const ORIGIN = new URL(SITE).origin;
const oldData = path.join(app.getPath("appData"), "Folio");
try {
  const dataDir = app.getPath("userData");
  if (fs.existsSync(oldData) && !(fs.existsSync(dataDir) && fs.readdirSync(dataDir).length)) {
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.renameSync(oldData, dataDir);
  }
} catch (e) {}
const STATE = path.join(app.getPath("userData"), "window.json");
const isMac = process.platform === "darwin";

const discord = Discord(process.env.NOVELIA_DISCORD_ID || require("./package.json").discordId);
const BAR = 34;

let win = null;
let pending = [];

if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", (_e, argv) => {
  queue(epubsIn(argv));
  if (!win) createWindow();
  else {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});
app.on("open-file", (e, file) => {
  e.preventDefault();
  queue([file]);
  if (app.isReady() && !win) createWindow();
});

const epubsIn = (argv) => argv.slice(1).filter((a) => /\.epub$/i.test(a) && fs.existsSync(a));

function queue(files) {
  if (!files.length) return;
  pending.push(...files);
  flush();
}
function flush() {
  if (!win || win.webContents.isLoading() || !win.webContents.getURL().startsWith(ORIGIN)) return;
  const files = pending.splice(0);
  for (const f of files) {
    try {
      win.webContents.send("novelia:file", { name: path.basename(f), data: fs.readFileSync(f) });
    } catch (e) {}
  }
}

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE, "utf8"));
  } catch {
    return {};
  }
}
function saveState() {
  if (!win || win.isDestroyed()) return;
  const s = {
    maximized: win.isMaximized(),
    bounds: win.isMaximized() ? loadState().bounds : win.getNormalBounds(),
  };
  try {
    fs.writeFileSync(STATE, JSON.stringify(s));
  } catch {}
}

function createWindow() {
  const st = loadState();
  win = new BrowserWindow({
    width: 1180,
    height: 800,
    minWidth: 380,
    minHeight: 500,
    ...(st.bounds || {}),
    title: "Novelia",
    ...(process.platform === "linux" && { icon: path.join(__dirname, "icon.png") }),
    show: false,
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#1e1f24" : "#fbfbfa",
    autoHideMenuBar: true,
    titleBarStyle: "hidden",
    titleBarOverlay: isMac
      ? { height: BAR }
      : {
          color: nativeTheme.shouldUseDarkColors ? "#1e1f24" : "#fbfbfa",
          symbolColor: nativeTheme.shouldUseDarkColors ? "#d6d6d6" : "#222222",
          height: BAR,
        },
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });
  if (st.maximized) win.maximize();
  win.once("ready-to-show", () => win.show());
  ["resize", "move", "close"].forEach((ev) => win.on(ev, saveState));
  win.on("closed", () => {
    win = null;
    discord.set(null);
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto):/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (url.startsWith(ORIGIN + "/app/") || url.startsWith("file:")) return;
    e.preventDefault();
    if (/^(https?|mailto):/.test(url)) shell.openExternal(url);
  });

  win.webContents.session.setPermissionRequestHandler(async (_wc, perm, cb, details) => {
    if (perm === "clipboard-sanitized-write") return cb(true);
    const types = (details && details.mediaTypes) || [];
    const own =
      details &&
      typeof details.requestingUrl === "string" &&
      details.requestingUrl.startsWith(ORIGIN + "/");
    if (perm !== "media" || !own || !types.length || types.some((t) => t !== "video"))
      return cb(false);
    if (isMac && systemPreferences.getMediaAccessStatus("camera") !== "granted") {
      try {
        return cb(await systemPreferences.askForMediaAccess("camera"));
      } catch (e) {
        return cb(false);
      }
    }
    cb(true);
  });

  win.webContents.on("did-fail-load", (_e, code, _desc, url, isMain) => {
    if (isMain && code !== -3 && url.startsWith(ORIGIN))
      win.loadFile(path.join(__dirname, "offline.html"));
  });
  win.webContents.on("did-finish-load", () => setTimeout(flush, 600));
  win.loadURL(SITE);
}

ipcMain.on("novelia:bar", (_e, color, symbolColor) => {
  const hex = /^#[0-9a-f]{6}$/i;
  if (isMac || !win || !hex.test(color) || !hex.test(symbolColor)) return;
  try {
    win.setTitleBarOverlay({ color, symbolColor, height: BAR });
  } catch (e) {}
});
ipcMain.on("novelia:discord", (e) => (e.returnValue = discord.on));
ipcMain.on("novelia:presence", (_e, p) => discord.set(p && typeof p === "object" ? p : null));
ipcMain.on("novelia:retry", () => win && win.loadURL(SITE));

const newer = (a, b) => {
  const x = a.split(".").map(Number),
    y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
const PAT =
  process.platform === "win32"
    ? /^Novelia-Setup-(\d+\.\d+\.\d+)\.exe$/
    : isMac
      ? new RegExp(`^Novelia-(\\d+\\.\\d+\\.\\d+)-mac-${process.arch}\\.zip$`)
      : process.arch === "x64"
        ? /^Novelia-(\d+\.\d+\.\d+)-linux\.deb$/
        : null;
let found = null;
async function checkUpdate() {
  if (!PAT || !app.isPackaged) return null;
  const r = await net.fetch(ORIGIN + "/api/releases", { cache: "no-store" });
  if (!r.ok) return null;
  found = null;
  for (const x of await r.json()) {
    const m = PAT.exec(x.name);
    if (
      m &&
      /^[0-9a-f]{64}$/.test(x.sha256 || "") &&
      newer(m[1], app.getVersion()) &&
      (!found || newer(m[1], found.version))
    )
      found = { ...x, version: m[1] };
  }
  return { current: app.getVersion(), ...(found && { version: found.version, size: found.size }) };
}
async function installUpdate(e) {
  if (!found) throw new Error("aucune mise à jour");
  const u = found,
    dir = fs.mkdtempSync(path.join(app.getPath("temp"), "novelia-upd-")),
    file = path.join(dir, u.name);
  const r = await net.fetch(ORIGIN + "/dl/" + encodeURIComponent(u.name));
  if (!r.ok || !r.body) throw new Error("téléchargement " + r.status);
  const h = crypto.createHash("sha256"),
    out = fs.createWriteStream(file),
    reader = r.body.getReader();
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    h.update(value);
    got += value.length;
    out.write(value);
    e.sender.send("novelia:progress", u.size ? got / u.size : 0);
  }
  await new Promise((ok) => out.end(ok));
  if (h.digest("hex") !== u.sha256) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw new Error("empreinte invalide");
  }
  if (process.platform === "linux") {
    fs.chmodSync(dir, 0o755);
    fs.chmodSync(file, 0o644);
    const p = spawn("pkexec", ["apt-get", "install", "-y", "--allow-downgrades", file], {
      stdio: "ignore",
    });
    const ok = await new Promise((r) => p.on("close", (c) => r(c === 0)).on("error", () => r(false)));
    fs.rmSync(dir, { recursive: true, force: true });
    if (!ok) throw new Error("installation annulée");
    app.relaunch();
  } else if (process.platform === "win32") {
    spawn(file, ["/S", "--force-run"], { detached: true, stdio: "ignore" }).unref();
  } else {
    const appDir = path.resolve(path.dirname(process.execPath), "../../..");
    if (!/\.app$/.test(appDir)) throw new Error("emplacement inattendu");
    const sh = `while kill -0 ${process.pid} 2>/dev/null; do sleep 0.3; done
n=$(ditto -x -k "$1" "$2/new" && cd "$2/new" && ls -d *.app | head -1)
if [ -n "$n" ] && rm -rf "$3" && mv "$2/new/$n" "\${3%/*}/$n"; then open "\${3%/*}/$n"; else open "$3"; fi; rm -rf "$2"`;
    spawn("/bin/sh", ["-c", sh, "sh", file, dir, appDir], {
      detached: true,
      stdio: "ignore",
    }).unref();
  }
  setTimeout(() => app.quit(), 300);
}
ipcMain.handle("novelia:checkUpdate", () => checkUpdate().catch(() => null));
ipcMain.handle("novelia:installUpdate", (e) => installUpdate(e));

async function menuUpdate() {
  const t = M[lang()];
  let u = null;
  try {
    u = await checkUpdate();
  } catch (e) {
    return dialog.showMessageBox(win, {
      type: "warning",
      message: t.updFail,
      detail: String(e.message || e),
    });
  }
  if (!u || !u.version)
    return dialog.showMessageBox(win, { message: t.upToDate.replace("{v}", app.getVersion()) });
  const r = await dialog.showMessageBox(win, {
    message: t.updAvail.replace("{v}", u.version),
    buttons: [t.updNow, t.later],
    defaultId: 0,
    cancelId: 1,
  });
  if (r.response !== 0) return;
  try {
    await installUpdate({ sender: { send: (_c, p) => win && win.setProgressBar(p) } });
  } catch (e) {
    if (win) win.setProgressBar(-1);
    dialog.showMessageBox(win, {
      type: "warning",
      message: t.updFail,
      detail: String(e.message || e),
    });
  }
}

const M = {
  fr: {
    edit: "Édition",
    undo: "Annuler",
    redo: "Rétablir",
    cut: "Couper",
    copy: "Copier",
    paste: "Coller",
    all: "Tout sélectionner",
    view: "Affichage",
    reload: "Recharger",
    reset: "Taille réelle",
    zin: "Zoom avant",
    zout: "Zoom arrière",
    full: "Plein écran",
    about: "À propos de Novelia",
    hide: "Masquer Novelia",
    others: "Masquer les autres",
    show: "Tout afficher",
    quitApp: "Quitter Novelia",
    win: "Fenêtre",
    min: "Réduire",
    zoom: "Agrandir",
    close: "Fermer",
    file: "Fichier",
    quit: "Quitter",
    check: "Rechercher des mises à jour…",
    upToDate: "Novelia {v} est à jour.",
    updAvail: "Novelia {v} est disponible. L’installer maintenant ? Novelia redémarrera.",
    updNow: "Mettre à jour",
    later: "Plus tard",
    updFail: "Mise à jour impossible",
  },
  en: {
    edit: "Edit",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    copy: "Copy",
    paste: "Paste",
    all: "Select All",
    view: "View",
    reload: "Reload",
    reset: "Actual Size",
    zin: "Zoom In",
    zout: "Zoom Out",
    full: "Toggle Full Screen",
    about: "About Novelia",
    hide: "Hide Novelia",
    others: "Hide Others",
    show: "Show All",
    quitApp: "Quit Novelia",
    win: "Window",
    min: "Minimize",
    zoom: "Zoom",
    close: "Close",
    file: "File",
    quit: "Quit",
    check: "Check for Updates…",
    upToDate: "Novelia {v} is up to date.",
    updAvail: "Novelia {v} is available. Install it now? Novelia will restart.",
    updNow: "Update",
    later: "Later",
    updFail: "Update failed",
  },
};
const lang = () => (/^fr/i.test(app.getLocale()) ? "fr" : "en");
function buildMenu() {
  const t = M[lang()],
    check = { label: t.check, click: () => menuUpdate() };
  const edit = {
    label: t.edit,
    submenu: [
      { role: "undo", label: t.undo },
      { role: "redo", label: t.redo },
      { type: "separator" },
      { role: "cut", label: t.cut },
      { role: "copy", label: t.copy },
      { role: "paste", label: t.paste },
      { role: "selectAll", label: t.all },
    ],
  };
  const view = {
    label: t.view,
    submenu: [
      { role: "reload", label: t.reload },
      { type: "separator" },
      { role: "resetZoom", label: t.reset },
      { role: "zoomIn", label: t.zin },
      { role: "zoomOut", label: t.zout },
      { type: "separator" },
      { role: "togglefullscreen", label: t.full },
    ],
  };
  const tpl = isMac
    ? [
        {
          label: "Novelia",
          submenu: [
            { role: "about", label: t.about },
            check,
            { type: "separator" },
            { role: "hide", label: t.hide },
            { role: "hideOthers", label: t.others },
            { role: "unhide", label: t.show },
            { type: "separator" },
            { role: "quit", label: t.quitApp },
          ],
        },
        edit,
        view,
        {
          label: t.win,
          submenu: [
            { role: "minimize", label: t.min },
            { role: "zoom", label: t.zoom },
            { role: "close", label: t.close },
          ],
        },
      ]
    : [
        { label: t.file, submenu: [check, { type: "separator" }, { role: "quit", label: t.quit }] },
        edit,
        view,
      ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

app.whenReady().then(() => {
  buildMenu();
  createWindow();
  queue(epubsIn(process.argv));
  app.on("activate", () => {
    if (!BrowserWindow.getAllWindows().length) createWindow();
  });
});
app.on("window-all-closed", () => {
  if (!isMac) app.quit();
});
