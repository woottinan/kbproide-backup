"use strict";

import {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  Menu,
  MenuItem,
  globalShortcut,
  nativeTheme,
  session,
} from "electron";
import createProtocol from "vue-cli-plugin-electron-builder/lib/createProtocol";
const path = require("path");
const { execFile } = require("child_process");
const electronApi = require("electron");
let autoUpdater = null;
try {
  autoUpdater = require("electron-updater").autoUpdater;
} catch (err) {
  console.warn(
    "[updater] electron-updater unavailable:",
    err && err.message ? err.message : String(err)
  );
}

const isDevelopment = process.env.NODE_ENV !== "production";
const ENABLE_CUSTOM_WINDOW_FRAME =
  process.platform === "win32" && process.env.KBIDE_CUSTOM_FRAME !== "0";

// Register custom scheme for modern Electron when available.
if (
  electronApi.protocol &&
  typeof electronApi.protocol.registerSchemesAsPrivileged === "function"
) {
  electronApi.protocol.registerSchemesAsPrivileged([
    { scheme: "app", privileges: { standard: true, secure: true } },
  ]);
}

let win;
const AUTO_UI_SCALE_BASE_WIDTH = 1600;
const AUTO_UI_SCALE_MIN = 0.3;
const AUTO_UI_SCALE_MAX = 0.9;

function computeAutoZoomFactor(targetWindow) {
  if (!targetWindow || targetWindow.isDestroyed()) return AUTO_UI_SCALE_MAX;
  const bounds =
    typeof targetWindow.getContentBounds === "function"
      ? targetWindow.getContentBounds()
      : targetWindow.getBounds();
  const width = Number(bounds && bounds.width ? bounds.width : 0);
  if (!width || width <= 0) return AUTO_UI_SCALE_MAX;
  const raw = width / AUTO_UI_SCALE_BASE_WIDTH;
  return Math.max(AUTO_UI_SCALE_MIN, Math.min(AUTO_UI_SCALE_MAX, raw));
}

function applyAutoUiScale(targetWindow) {
  try {
    if (!targetWindow || targetWindow.isDestroyed()) return;
    const wc = targetWindow.webContents;
    if (!wc || wc.isDestroyed()) return;
    const next = Number(computeAutoZoomFactor(targetWindow).toFixed(3));
    const current =
      typeof wc.getZoomFactor === "function" ? Number(wc.getZoomFactor()) : 1;
    if (!Number.isFinite(next) || Math.abs(current - next) < 0.005) return;
    wc.setZoomFactor(next);
  } catch (err) {
    console.warn(
      "[ui-scale] applyAutoUiScale failed:",
      err && err.message ? err.message : err
    );
  }
}

function bindAutoUiScale(targetWindow) {
  if (!targetWindow || targetWindow.isDestroyed()) return;
  if (targetWindow.__kbAutoUiScaleBound) {
    applyAutoUiScale(targetWindow);
    return;
  }
  targetWindow.__kbAutoUiScaleBound = true;

  const onResize = () => applyAutoUiScale(targetWindow);
  targetWindow.__kbAutoUiScaleHandler = onResize;

  targetWindow.on("resize", onResize);
  targetWindow.on("maximize", onResize);
  targetWindow.on("unmaximize", onResize);
  if (targetWindow.webContents && !targetWindow.webContents.isDestroyed()) {
    targetWindow.webContents.on("did-finish-load", onResize);
  }
  targetWindow.once("ready-to-show", onResize);
  applyAutoUiScale(targetWindow);
}

function broadcastToRenderers(channel, payload) {
  const windows = BrowserWindow.getAllWindows();
  windows.forEach((w) => {
    try {
      if (w && w.webContents && !w.webContents.isDestroyed()) {
        w.webContents.send(channel, payload);
      }
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      if (!/Object has been destroyed/i.test(msg)) {
        console.warn("[window] broadcast failed:", msg);
      }
    }
  });
}

function safeWindowOp(targetWindow, fn, context = "window-op") {
  try {
    if (!targetWindow || targetWindow.isDestroyed()) return;
    fn(targetWindow);
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    if (!/Object has been destroyed/i.test(msg)) {
      console.warn(`[window] ${context} failed:`, msg);
    }
  }
}

function safeSendToWindow(targetWindow, channel, payload, context = "send") {
  safeWindowOp(
    targetWindow,
    (w) => {
      if (!w.webContents || w.webContents.isDestroyed()) return;
      w.webContents.send(channel, payload);
    },
    context
  );
}

function safeLoadURL(targetWindow, url) {
  safeWindowOp(
    targetWindow,
    (w) => {
      const loaded = w.loadURL(url);
      if (loaded && typeof loaded.catch === "function") {
        loaded.catch((err) => {
          const msg = err && err.message ? err.message : String(err);
          if (
            !/Object has been destroyed/i.test(msg) &&
            !/ERR_ABORTED/i.test(msg)
          ) {
            console.warn("[window] loadURL rejected:", msg);
          }
        });
      }
    },
    "loadURL"
  );
}

function serializeMenuItems(items, parentPath = []) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item, index) => {
      if (!item) return null;
      const path = parentPath.concat(index);
      const submenu =
        item.submenu && item.submenu.items
          ? serializeMenuItems(item.submenu.items, path)
          : [];
      return {
        path,
        label: item.label || "",
        role: item.role || "",
        type: item.type || "normal",
        visible: item.visible !== false,
        enabled: item.enabled !== false,
        accelerator: item.accelerator || "",
        submenu,
      };
    })
    .filter(Boolean);
}

function getApplicationMenuStructure() {
  const menu = Menu.getApplicationMenu();
  if (!menu || !Array.isArray(menu.items)) return [];
  return serializeMenuItems(menu.items, []);
}

function getMenuItemByPath(path = []) {
  const menu = Menu.getApplicationMenu();
  if (!menu || !Array.isArray(path) || path.length === 0) return null;

  let currentItems = menu.items;
  let currentItem = null;
  for (let i = 0; i < path.length; i++) {
    const idx = Number(path[i]);
    if (!Number.isInteger(idx) || idx < 0 || idx >= currentItems.length) {
      return null;
    }
    currentItem = currentItems[idx];
    if (!currentItem) return null;
    if (i < path.length - 1) {
      if (!currentItem.submenu || !currentItem.submenu.items) return null;
      currentItems = currentItem.submenu.items;
    }
  }
  return currentItem;
}

function runMenuRole(role, targetWindow) {
  if (!role || !targetWindow || targetWindow.isDestroyed()) return false;
  const wc = targetWindow.webContents;
  switch (role) {
    case "reload":
      targetWindow.reload();
      return true;
    case "forcereload":
      if (wc && !wc.isDestroyed()) wc.reloadIgnoringCache();
      return true;
    case "toggledevtools":
      if (wc && !wc.isDestroyed()) wc.toggleDevTools();
      return true;
    case "resetzoom":
      if (wc && !wc.isDestroyed()) wc.setZoomFactor(1);
      return true;
    case "zoomin":
      if (wc && !wc.isDestroyed()) {
        const z = wc.getZoomFactor ? wc.getZoomFactor() : 1;
        wc.setZoomFactor(Math.min(3, z + 0.1));
      }
      return true;
    case "zoomout":
      if (wc && !wc.isDestroyed()) {
        const z = wc.getZoomFactor ? wc.getZoomFactor() : 1;
        wc.setZoomFactor(Math.max(0.25, z - 0.1));
      }
      return true;
    case "togglefullscreen":
      targetWindow.setFullScreen(!targetWindow.isFullScreen());
      return true;
    case "minimize":
      targetWindow.minimize();
      return true;
    case "close":
      targetWindow.close();
      return true;
    case "quit":
      app.quit();
      return true;
    default:
      return false;
  }
}

function executeMenuPath(senderWebContents, path = []) {
  const item = getMenuItemByPath(path);
  if (!item) return { ok: false, error: "menu_item_not_found" };
  if (item.type === "separator")
    return { ok: false, error: "menu_item_separator" };
  if (item.enabled === false) return { ok: false, error: "menu_item_disabled" };
  if (item.submenu && item.submenu.items && item.submenu.items.length > 0) {
    return { ok: false, error: "menu_item_has_submenu" };
  }

  const targetWindow = getTargetWindow(senderWebContents);
  if (!targetWindow || targetWindow.isDestroyed()) {
    return { ok: false, error: "window_not_found" };
  }

  try {
    if (typeof item.click === "function") {
      item.click(item, targetWindow, {});
      return { ok: true };
    }
    if (item.role && runMenuRole(item.role, targetWindow)) {
      return { ok: true };
    }
    return { ok: false, error: "menu_item_not_runnable" };
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : String(err),
    };
  }
}

function updaterErrorText(err) {
  return err && err.message ? err.message : String(err || "updater_error");
}

if (autoUpdater) {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;

  autoUpdater.on("checking-for-update", () => {
    broadcastToRenderers("update:state", { state: "checking" });
  });
  autoUpdater.on("update-available", (info) => {
    broadcastToRenderers("update:state", {
      state: "available",
      info: info || null,
    });
  });
  autoUpdater.on("update-not-available", (info) => {
    broadcastToRenderers("update:state", {
      state: "not-available",
      info: info || null,
    });
  });
  autoUpdater.on("download-progress", (progress) => {
    broadcastToRenderers("update:progress", progress || {});
  });
  autoUpdater.on("update-downloaded", (info) => {
    broadcastToRenderers("update:state", {
      state: "downloaded",
      info: info || null,
    });
  });
  autoUpdater.on("error", (err) => {
    broadcastToRenderers("update:error", {
      error: updaterErrorText(err),
    });
  });
}

async function checkForUpdatesOnce() {
  if (!autoUpdater) {
    return { ok: false, error: "updater_unavailable" };
  }
  if (!app.isPackaged) {
    return { ok: false, error: "not_packaged" };
  }

  return new Promise((resolve) => {
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      autoUpdater.removeListener("update-available", onAvailable);
      autoUpdater.removeListener("update-not-available", onNotAvailable);
      autoUpdater.removeListener("error", onError);
      resolve(result);
    };
    const onAvailable = (info) =>
      finish({ ok: true, available: true, info: info || null });
    const onNotAvailable = (info) =>
      finish({ ok: true, available: false, info: info || null });
    const onError = (err) =>
      finish({ ok: false, error: updaterErrorText(err) });

    autoUpdater.once("update-available", onAvailable);
    autoUpdater.once("update-not-available", onNotAvailable);
    autoUpdater.once("error", onError);

    Promise.resolve(autoUpdater.checkForUpdates()).catch(onError);
  });
}

function getTargetWindow(senderWebContents) {
  return (
    BrowserWindow.fromWebContents(senderWebContents) ||
    BrowserWindow.getFocusedWindow() ||
    BrowserWindow.getAllWindows()[0] ||
    null
  );
}

function emitPackageMenuEvent(senderWebContents, eventName) {
  if (!eventName) return;
  const targetWindow = getTargetWindow(senderWebContents);
  if (targetWindow && targetWindow.webContents) {
    targetWindow.webContents.send("package-menu-event", eventName);
  }
}

function syncPackageMenu(senderWebContents, packages) {
  const menu = Menu.getApplicationMenu();
  if (!menu || !packages || typeof packages !== "object") return;

  for (const packageKey in packages) {
    const pack = packages[packageKey];
    if (!pack || !pack.config || !pack.config.menu) continue;

    const packMenu = pack.config.menu;
    for (const itemKey in packMenu) {
      const packMenuItem = packMenu[itemKey];
      if (!packMenuItem || !packMenuItem.main || !packMenuItem.label) continue;

      let targetMenu = menu.items.find(
        (item) => item.label === packMenuItem.main
      );
      if (targetMenu == null) {
        const mainMenu = new MenuItem({
          label: packMenuItem.main,
          submenu: [],
        });
        if (Number.isInteger(packMenuItem.main_index)) {
          menu.insert(packMenuItem.main_index, mainMenu);
        } else {
          menu.append(mainMenu);
        }
        Menu.setApplicationMenu(menu);
        targetMenu = menu.items.find(
          (item) => item.label === packMenuItem.main
        );
      }

      if (!targetMenu || !targetMenu.submenu) continue;

      const accelerator = packMenuItem.accelerator;
      if (accelerator) {
        try {
          globalShortcut.unregister(accelerator);
          globalShortcut.register(accelerator, () => {
            emitPackageMenuEvent(senderWebContents, packMenuItem.event_emit);
          });
        } catch (err) {
          console.warn(
            "[menu] register shortcut failed:",
            accelerator,
            err.message
          );
        }
      }

      const menuItem = new MenuItem({
        label: packMenuItem.label,
        accelerator: accelerator,
        type: packMenuItem.type || "normal",
        enabled:
          typeof packMenuItem.enabled === "boolean"
            ? packMenuItem.enabled
            : true,
        click: () =>
          emitPackageMenuEvent(senderWebContents, packMenuItem.event_emit),
      });

      const existed = targetMenu.submenu.items.find(
        (item) => item.label === packMenuItem.label
      );
      if (existed) {
        const oldSubmenu = targetMenu.submenu.items.slice(0);
        const newSubmenu = oldSubmenu.filter(
          (item) => item.label !== packMenuItem.label
        );
        newSubmenu.push(menuItem);
        targetMenu.submenu.clear();
        targetMenu.submenu.items = [];
        for (let i = 0; i < newSubmenu.length; i++) {
          targetMenu.submenu.append(newSubmenu[i]);
        }
      } else {
        targetMenu.submenu.append(menuItem);
      }
    }
  }

  Menu.setApplicationMenu(menu);
  broadcastToRenderers("menu-template-updated", getApplicationMenuStructure());
}

function createWindow() {
  console.log("🪟 createWindow เรียกแล้ว");
  const mainTitle = `KBIDE ${app.getVersion()}`;

  const isWindows = process.platform === "win32";
  const useCustomWindowControls = ENABLE_CUSTOM_WINDOW_FRAME;

  if (isWindows && !useCustomWindowControls) {
    try {
      nativeTheme.themeSource = "dark";
    } catch (err) {
      console.warn(
        "[window] set nativeTheme dark failed:",
        err && err.message ? err.message : err
      );
    }
  }

  const mainWin = new BrowserWindow({
    show: false, // ซ่อนตอนแรก เพื่อไม่ให้แสดงก่อน maximize
    icon: path.join(__static, "icon.png"),
    title: mainTitle,
    backgroundColor: "#1E1E1E",
    frame: !useCustomWindowControls,
    webPreferences: {
      webSecurity: false,
      allowRunningInsecureContent: true,
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
  win = mainWin;
  bindAutoUiScale(mainWin);

  mainWin.once("ready-to-show", () => {
    console.log("ready-to-show -> show window");
    safeWindowOp(
      mainWin,
      (w) => {
        w.setTitle(mainTitle);
        if (!w.isVisible()) {
          w.show();
        }
        if (!w.isMaximized()) {
          w.maximize();
        }
      },
      "ready-to-show"
    );
  });

  //mainWin.webContents.openDevTools(); // 👈 บรรทัดนี้คือเปิด DevTools

  if (process.env.WEBPACK_DEV_SERVER_URL) {
    console.log("🌐 Loading Dev URL:", process.env.WEBPACK_DEV_SERVER_URL);
    safeLoadURL(mainWin, process.env.WEBPACK_DEV_SERVER_URL);
  } else {
    createProtocol("app");
    safeLoadURL(mainWin, "app://./index.html");
  }

  // ✅ ต้องอยู่ในนี้
  mainWin.on("close", () => {
    safeWindowOp(
      mainWin,
      (w) => {
        const autoScaleHandler = w.__kbAutoUiScaleHandler;
        if (autoScaleHandler) {
          try {
            w.removeListener("resize", autoScaleHandler);
            w.removeListener("maximize", autoScaleHandler);
            w.removeListener("unmaximize", autoScaleHandler);
          } catch (cleanupErr) {
            void cleanupErr;
          }
          try {
            if (w.webContents && !w.webContents.isDestroyed()) {
              w.webContents.removeListener("did-finish-load", autoScaleHandler);
            }
          } catch (cleanupErr) {
            void cleanupErr;
          }
        }

        const emitMaximizedState = w.__kbEmitMaximizedState;
        if (emitMaximizedState) {
          try {
            w.removeListener("maximize", emitMaximizedState);
            w.removeListener("unmaximize", emitMaximizedState);
            w.removeListener("enter-full-screen", emitMaximizedState);
            w.removeListener("leave-full-screen", emitMaximizedState);
          } catch (cleanupErr) {
            void cleanupErr;
          }
          try {
            if (w.webContents && !w.webContents.isDestroyed()) {
              w.webContents.removeListener(
                "did-finish-load",
                emitMaximizedState
              );
            }
          } catch (cleanupErr) {
            void cleanupErr;
          }
        }

        const emitMenuTemplate = w.__kbEmitMenuTemplate;
        if (emitMenuTemplate) {
          try {
            if (w.webContents && !w.webContents.isDestroyed()) {
              w.webContents.removeListener("did-finish-load", emitMenuTemplate);
            }
          } catch (cleanupErr) {
            void cleanupErr;
          }
        }
      },
      "window-close-cleanup"
    );
  });

  mainWin.on("closed", () => {
    try {
      if (win === mainWin) {
        win = null;
      }
    } catch (closedErr) {
      void closedErr;
    }
  });

  if (useCustomWindowControls && mainWin && mainWin.webContents) {
    const emitMaximizedState = () => {
      safeWindowOp(
        mainWin,
        (w) => {
          safeSendToWindow(
            w,
            "window-maximize-state",
            {
              isMaximized: w.isMaximized(),
            },
            "window-maximize-state"
          );
        },
        "emit-maximized-state"
      );
    };
    mainWin.__kbEmitMaximizedState = emitMaximizedState;
    mainWin.on("maximize", emitMaximizedState);
    mainWin.on("unmaximize", emitMaximizedState);
    mainWin.on("enter-full-screen", emitMaximizedState);
    mainWin.on("leave-full-screen", emitMaximizedState);
    mainWin.webContents.on("did-finish-load", emitMaximizedState);

    const emitMenuTemplate = () => {
      safeSendToWindow(
        mainWin,
        "menu-template-updated",
        getApplicationMenuStructure(),
        "menu-template-updated"
      );
    };
    mainWin.__kbEmitMenuTemplate = emitMenuTemplate;
    mainWin.webContents.on("did-finish-load", emitMenuTemplate);
  }
}

// ✅ IPC สำหรับเปิด Dialog เลือกไฟล์ .zip (รองรับ Electron v4)
ipcMain.on("open-zip-dialog", async (event) => {
  try {
    const filePaths = await dialog.showOpenDialog({
      title: "Select File.zip",
      filters: [{ name: "Zip Files", extensions: ["zip"] }],
      properties: ["openFile"],
    });

    console.log("📂 [Main] ไฟล์ที่เลือก:", filePaths);

    if (!filePaths || filePaths.length === 0) {
      event.sender.send("open-zip-dialog-response", []);
    } else {
      event.sender.send("open-zip-dialog-response", filePaths);
    }
  } catch (err) {
    console.error("❌ Error opening dialog:", err);
    event.sender.send("open-zip-dialog-response", []);
  }
});

ipcMain.on("open-file-dialog", async (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `open-file-dialog-response:${requestId}`;
  const options = (payload && payload.options) || {};

  try {
    const targetWindow = getTargetWindow(event.sender);
    const result = await dialog.showOpenDialog(targetWindow, options);
    const filePaths =
      result && Array.isArray(result.filePaths)
        ? result.filePaths
        : Array.isArray(result)
        ? result
        : [];
    event.sender.send(responseChannel, filePaths);
  } catch (err) {
    console.error("[dialog] open-file-dialog failed:", err);
    event.sender.send(responseChannel, []);
  }
});

// Electron stores zoom per-session (HostZoomMap per BrowserContext).
// Example windows use a dedicated partition so their zoom is isolated from the main window.
const EXAMPLE_PARTITION = "persist:kbide-example";
let _exampleProtocolRegistered = false;
function ensureExampleProtocol() {
  if (_exampleProtocolRegistered) return;
  if (process.env.WEBPACK_DEV_SERVER_URL) return; // dev: uses http://, no custom protocol needed
  try {
    const exSess = session.fromPartition(EXAMPLE_PARTITION);
    if (
      exSess &&
      exSess.protocol &&
      typeof exSess.protocol.registerBufferProtocol === "function" &&
      !exSess.protocol.isProtocolRegistered("app")
    ) {
      const fsM = require("fs");
      const pathM = require("path");
      const { URL: URLL } = require("url");
      exSess.protocol.registerBufferProtocol("app", (request, respond) => {
        let pName;
        try {
          pName = new URLL(request.url).pathname;
        } catch (_) {
          pName = "/index.html";
        }
        pName = decodeURI(pName);
        fsM.readFile(pathM.join(__dirname, pName), (err, data) => {
          if (err) {
            respond({ statusCode: 404, data: Buffer.alloc(0) });
            return;
          }
          const ext = pathM.extname(pName).toLowerCase();
          const mime =
            ext === ".js" ? "text/javascript" :
            ext === ".html" ? "text/html" :
            ext === ".css" ? "text/css" :
            ext === ".svg" || ext === ".svgz" ? "image/svg+xml" :
            ext === ".json" ? "application/json" : "";
          respond({ mimeType: mime, data });
        });
      });
      _exampleProtocolRegistered = true;
    }
  } catch (err) {
    console.warn("[example] ensureExampleProtocol failed:", err && err.message ? err.message : err);
  }
}

ipcMain.on("open-example-window", (event, payload = {}) => {
  try {
    ensureExampleProtocol();
    const targetWindow = getTargetWindow(event.sender);
    const winWidth = payload.width || 800;
    const winHeight = payload.height || 600;

    // Position the example window offset from the main window so they don't overlap
    let winX;
    let winY;
    try {
      if (targetWindow && !targetWindow.isDestroyed()) {
        const b = targetWindow.getBounds();
        winX = Math.round(b.x + 60);
        winY = Math.round(b.y + 60);
      }
    } catch (_) {}

    const childWin = new BrowserWindow({
      show: false,
      width: winWidth,
      height: winHeight,
      x: winX,
      y: winY,
      icon: path.join(__static, "icon.png"),
      frame: !ENABLE_CUSTOM_WINDOW_FRAME,
      webPreferences: {
        webSecurity: false,
        nodeIntegration: true,
        contextIsolation: false,
        partition: EXAMPLE_PARTITION,
      },
    });
    bindAutoUiScale(childWin);
    childWin.once("ready-to-show", () => {
      safeWindowOp(
        childWin,
        (w) => {
          if (!w.isVisible()) w.show();
        },
        "open-example-window-ready"
      );
    });
    if (payload.url) {
      safeLoadURL(childWin, String(payload.url));
    } else {
      safeWindowOp(
        childWin,
        (w) => {
          if (!w.isVisible()) w.show();
        },
        "open-example-window-show"
      );
    }
  } catch (err) {
    console.error("[window] open-example-window failed:", err);
  }
});

ipcMain.on("save-file-dialog", async (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `save-file-dialog-response:${requestId}`;
  const options = (payload && payload.options) || {};

  try {
    const targetWindow = getTargetWindow(event.sender);
    const result = await dialog.showSaveDialog(targetWindow, options);
    const filePath =
      result && typeof result === "object"
        ? result.canceled
          ? null
          : result.filePath || null
        : typeof result === "string"
        ? result || null
        : null;
    event.sender.send(responseChannel, filePath);
  } catch (err) {
    console.error("[dialog] save-file-dialog failed:", err);
    event.sender.send(responseChannel, null);
  }
});

ipcMain.on("package-menu-sync", (event, packages) => {
  try {
    syncPackageMenu(event.sender, packages);
  } catch (err) {
    console.error("[menu] package-menu-sync failed:", err);
  }
});

ipcMain.on("window-control", (event, payload = {}) => {
  const action = String((payload && payload.action) || "").trim();
  const targetWindow = getTargetWindow(event.sender);
  if (!targetWindow || targetWindow.isDestroyed()) return;

  try {
    if (action === "minimize") {
      targetWindow.minimize();
    } else if (action === "maximize") {
      targetWindow.maximize();
    } else if (action === "unmaximize" || action === "restore") {
      if (targetWindow.isMaximized()) targetWindow.unmaximize();
    } else if (action === "toggle-maximize") {
      if (targetWindow.isMaximized()) targetWindow.unmaximize();
      else targetWindow.maximize();
    } else if (action === "close") {
      targetWindow.close();
    }
  } catch (err) {
    console.warn(
      "[window] window-control failed:",
      action,
      err && err.message ? err.message : err
    );
  }
});

ipcMain.on("window-control-state", (event) => {
  const targetWindow = getTargetWindow(event.sender);
  if (!targetWindow || targetWindow.isDestroyed()) {
    event.returnValue = { isMaximized: false };
    return;
  }
  event.returnValue = {
    isMaximized: targetWindow.isMaximized(),
  };
});

ipcMain.on("window-frame-mode", (event) => {
  event.returnValue = {
    custom: Boolean(ENABLE_CUSTOM_WINDOW_FRAME),
  };
});

ipcMain.handle("menu:get-structure", async () => {
  return getApplicationMenuStructure();
});

ipcMain.handle("menu:run-path", async (event, payload = {}) => {
  const path = Array.isArray(payload.path) ? payload.path : [];
  return executeMenuPath(event.sender, path);
});

ipcMain.on("app-get-version", (event) => {
  try {
    event.returnValue = app.getVersion();
  } catch (err) {
    console.error("[app] get version failed:", err);
    event.returnValue = "0.0.0";
  }
});

ipcMain.on("app-get-path", (event, name) => {
  try {
    event.returnValue = app.getPath(name || "userData");
  } catch (err) {
    console.error("[app] get path failed:", err);
    event.returnValue = "";
  }
});

ipcMain.on("app-get-app-path", (event) => {
  try {
    event.returnValue = app.getAppPath();
  } catch (err) {
    console.error("[app] get app path failed:", err);
    event.returnValue = "";
  }
});

ipcMain.handle("update:check", async () => {
  try {
    return await checkForUpdatesOnce();
  } catch (err) {
    return { ok: false, error: updaterErrorText(err) };
  }
});

ipcMain.handle("update:download", async () => {
  if (!autoUpdater) {
    return { ok: false, error: "updater_unavailable" };
  }
  if (!app.isPackaged) {
    return { ok: false, error: "not_packaged" };
  }

  try {
    await autoUpdater.downloadUpdate();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: updaterErrorText(err) };
  }
});

ipcMain.handle("update:install", async () => {
  if (!autoUpdater) {
    return { ok: false, error: "updater_unavailable" };
  }
  if (!app.isPackaged) {
    return { ok: false, error: "not_packaged" };
  }

  try {
    setImmediate(() => {
      autoUpdater.quitAndInstall(false, true);
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: updaterErrorText(err) };
  }
});

function runPowerShellEncoded(script, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (process.platform !== "win32") {
      reject(new Error("powershell_only_supported_on_windows"));
      return;
    }

    const encodedCommand = Buffer.from(script, "utf16le").toString("base64");
    execFile(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-ExecutionPolicy",
        "Bypass",
        "-EncodedCommand",
        encodedCommand,
      ],
      {
        timeout: timeoutMs,
        maxBuffer: 1024 * 1024,
      },
      (err, stdout, stderr) => {
        if (err) {
          const stderrText = stderr && String(stderr).trim();
          const detail = stderrText || err.message || "powershell_exec_failed";
          reject(new Error(detail));
          return;
        }
        resolve((stdout || "").trim());
      }
    );
  });
}

function listSerialPortsViaPowerShell() {
  const script = `
$ports = [System.IO.Ports.SerialPort]::GetPortNames() | Sort-Object
$items = @()
foreach ($p in $ports) {
  $items += [PSCustomObject]@{
    path = $p
    comName = $p
    pnpId = ""
    manufacturer = ""
    friendlyName = $p
    vendorId = ""
    productId = ""
    serialNumber = ""
    locationId = ""
  }
}
$items | ConvertTo-Json -Compress
`;

  return runPowerShellEncoded(script).then((raw) => {
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return parsed ? [parsed] : [];
  });
}

function escapePowerShellSingleQuoted(value) {
  return String(value).replace(/'/g, "''");
}

function writeSerialClockViaPowerShell(payload = {}) {
  const portname = payload && payload.portname ? String(payload.portname) : "";
  const txStr = payload && payload.tx_str ? String(payload.tx_str) : "";
  if (!portname) {
    return Promise.reject(new Error("serialport_portname_required"));
  }
  if (!txStr) {
    return Promise.reject(new Error("serialport_tx_required"));
  }

  const escapedPort = escapePowerShellSingleQuoted(portname);
  const escapedTx = escapePowerShellSingleQuoted(txStr);
  const script = `
$port = New-Object System.IO.Ports.SerialPort('${escapedPort}', 115200, [System.IO.Ports.Parity]::None, 8, [System.IO.Ports.StopBits]::One)
$port.Handshake = [System.IO.Ports.Handshake]::None
$port.ReadTimeout = 1000
$port.WriteTimeout = 1000
try {
  $port.Open()
  $port.WriteLine('rtc set ${escapedTx}')
  Start-Sleep -Milliseconds 500
} finally {
  if ($port.IsOpen) { $port.Close() }
  $port.Dispose()
}
`;

  return runPowerShellEncoded(script, 12000).then(() => true);
}

function listSerialPortsMain() {
  return new Promise((resolve, reject) => {
    let serialportModule;
    try {
      serialportModule = require("serialport");
    } catch (err) {
      console.warn(
        "[serialport] native module unavailable, using PowerShell fallback:",
        err && err.message ? err.message : String(err)
      );
      listSerialPortsViaPowerShell().then(resolve).catch(reject);
      return;
    }

    const listFn =
      serialportModule && typeof serialportModule.list === "function"
        ? serialportModule.list.bind(serialportModule)
        : serialportModule &&
          serialportModule.SerialPort &&
          typeof serialportModule.SerialPort.list === "function"
        ? serialportModule.SerialPort.list.bind(serialportModule.SerialPort)
        : null;

    if (!listFn) {
      listSerialPortsViaPowerShell().then(resolve).catch(reject);
      return;
    }

    // Support both callback and Promise API across serialport versions.
    if (listFn.length > 0) {
      listFn((err, ports) => {
        if (err) {
          console.warn(
            "[serialport] native list failed, using PowerShell fallback:",
            err && err.message ? err.message : String(err)
          );
          listSerialPortsViaPowerShell().then(resolve).catch(reject);
          return;
        }
        resolve(Array.isArray(ports) ? ports : []);
      });
      return;
    }

    Promise.resolve(listFn())
      .then((ports) => resolve(Array.isArray(ports) ? ports : []))
      .catch((err) => {
        console.warn(
          "[serialport] native list failed, using PowerShell fallback:",
          err && err.message ? err.message : String(err)
        );
        listSerialPortsViaPowerShell().then(resolve).catch(reject);
      });
  });
}

ipcMain.on("serialport-list", async (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `serialport-list-response:${requestId}`;

  try {
    const ports = await listSerialPortsMain();
    event.sender.send(responseChannel, {
      ok: true,
      ports,
    });
  } catch (err) {
    console.error("[serialport] list failed:", err);
    event.sender.send(responseChannel, {
      ok: false,
      error: err && err.message ? err.message : String(err),
      ports: [],
    });
  }
});

function writeSerialClockMain(payload = {}) {
  return new Promise((resolve, reject) => {
    let serialportModule;
    try {
      serialportModule = require("serialport");
    } catch (err) {
      console.warn(
        "[serialport] native write unavailable, using PowerShell fallback:",
        err && err.message ? err.message : String(err)
      );
      writeSerialClockViaPowerShell(payload).then(resolve).catch(reject);
      return;
    }

    const SerialPortCtor =
      typeof serialportModule === "function"
        ? serialportModule
        : serialportModule && serialportModule.SerialPort
        ? serialportModule.SerialPort
        : null;

    if (!SerialPortCtor) {
      writeSerialClockViaPowerShell(payload).then(resolve).catch(reject);
      return;
    }

    const portname =
      payload && payload.portname ? String(payload.portname) : "";
    const txStr = payload && payload.tx_str ? String(payload.tx_str) : "";
    if (!portname) {
      return reject(new Error("serialport_portname_required"));
    }
    if (!txStr) {
      return reject(new Error("serialport_tx_required"));
    }

    const line = `rtc set ${txStr}\n`;
    const serialport = createSerialPortInstance(SerialPortCtor, portname, {
      baudRate: 115200,
      dataBits: 8,
      stopBits: 1,
      parity: "none",
      rtscts: false,
      xon: false,
      xoff: false,
      xany: false,
      autoOpen: false,
    });

    serialport.open((openErr) => {
      if (openErr) {
        writeSerialClockViaPowerShell(payload).then(resolve).catch(reject);
        return;
      }
      serialport.write(line, (writeErr) => {
        if (writeErr) {
          serialport.close(() => {
            writeSerialClockViaPowerShell(payload)
              .then(resolve)
              .catch(() => reject(writeErr));
          });
          return;
        }
        setTimeout(() => {
          serialport.close((closeErr) => {
            if (closeErr) {
              writeSerialClockViaPowerShell(payload)
                .then(resolve)
                .catch(() => reject(closeErr));
              return;
            }
            resolve(true);
          });
        }, 500);
      });
    });
  });
}

ipcMain.on("serialport-set-clock", async (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `serialport-set-clock-response:${requestId}`;

  try {
    await writeSerialClockMain(payload);
    event.sender.send(responseChannel, { ok: true });
  } catch (err) {
    console.error("[serialport] set clock failed:", err);
    event.sender.send(responseChannel, {
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
});

const serialBridgeSessions = new Map();

function serialBridgeKey(senderId, sessionId) {
  return `${senderId}:${sessionId}`;
}

function getNativeSerialPortCtor() {
  const serialportModule = require("serialport");
  const SerialPortCtor =
    typeof serialportModule === "function"
      ? serialportModule
      : serialportModule && serialportModule.SerialPort
      ? serialportModule.SerialPort
      : null;
  if (!SerialPortCtor) {
    throw new Error("serialport_ctor_not_found");
  }
  return SerialPortCtor;
}

function createSerialPortInstance(SerialPortCtor, portname, options = {}) {
  const modernOptions = Object.assign({ path: portname }, options || {});
  try {
    return new SerialPortCtor(modernOptions);
  } catch (_modernErr) {
    return new SerialPortCtor(portname, options || {});
  }
}

function closeSerialBridgeSession(session, cb) {
  if (!session || !session.port) {
    if (typeof cb === "function") cb();
    return;
  }
  if (typeof session.port.isOpen === "boolean" && !session.port.isOpen) {
    if (typeof cb === "function") cb();
    return;
  }
  session.port.close(() => {
    if (typeof cb === "function") cb();
  });
}

ipcMain.on("serialport-open", (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `serialport-open-response:${requestId}`;
  const sessionId =
    payload && payload.sessionId ? String(payload.sessionId) : "default";
  const senderId = event.sender.id;
  const key = serialBridgeKey(senderId, sessionId);
  const portname = payload && payload.portname ? String(payload.portname) : "";
  const baudRate = Number(payload && payload.baudRate) || 115200;

  if (!portname) {
    event.sender.send(responseChannel, {
      ok: false,
      error: "serialport_portname_required",
    });
    return;
  }

  const existing = serialBridgeSessions.get(key);
  if (existing) {
    serialBridgeSessions.delete(key);
    closeSerialBridgeSession(existing);
  }

  let SerialPortCtor;
  try {
    SerialPortCtor = getNativeSerialPortCtor();
  } catch (err) {
    event.sender.send(responseChannel, {
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
    return;
  }

  let port;
  try {
    port = createSerialPortInstance(SerialPortCtor, portname, {
      baudRate,
      autoOpen: false,
    });
  } catch (err) {
    event.sender.send(responseChannel, {
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
    return;
  }

  const session = {
    key,
    senderId,
    sessionId,
    port,
    paused: false,
    calBuffer: '',
  };
  serialBridgeSessions.set(key, session);

  port.on("data", (chunk) => {
    if (session.paused) return;
    const data =
      typeof chunk === "string"
        ? chunk
        : Buffer.isBuffer(chunk)
        ? chunk.toString("utf8")
        : String(chunk || "");
    event.sender.send(`serialport-data:${sessionId}`, { data });

    session.calBuffer += data;
    const lines = session.calBuffer.split('\n');
    session.calBuffer = lines[lines.length - 1];
    for (let i = 0; i < lines.length - 1; i++) {
      const line = lines[i].trim();
      if (line.startsWith('CAL_F:') || line.startsWith('CAL_B:')) {
        event.sender.send('kbide-calibration-data', { line, sessionId });
      }
    }
  });

  port.on("error", (err) => {
    event.sender.send(`serialport-status:${sessionId}`, {
      event: "error",
      error: err && err.message ? err.message : String(err),
    });
  });

  port.on("close", () => {
    serialBridgeSessions.delete(key);
    event.sender.send(`serialport-status:${sessionId}`, {
      event: "close",
    });
  });

  port.open((err) => {
    if (err) {
      serialBridgeSessions.delete(key);
      event.sender.send(responseChannel, {
        ok: false,
        error: err && err.message ? err.message : String(err),
      });
      return;
    }
    event.sender.send(responseChannel, { ok: true });
    event.sender.send(`serialport-status:${sessionId}`, {
      event: "open",
    });
  });
});

ipcMain.on("serialport-close", (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `serialport-close-response:${requestId}`;
  const sessionId =
    payload && payload.sessionId ? String(payload.sessionId) : "default";
  const key = serialBridgeKey(event.sender.id, sessionId);
  const session = serialBridgeSessions.get(key);

  if (!session) {
    event.sender.send(responseChannel, { ok: true });
    return;
  }

  serialBridgeSessions.delete(key);
  closeSerialBridgeSession(session, () => {
    event.sender.send(responseChannel, { ok: true });
  });
});

ipcMain.on("serialport-write", (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `serialport-write-response:${requestId}`;
  const sessionId =
    payload && payload.sessionId ? String(payload.sessionId) : "default";
  const key = serialBridgeKey(event.sender.id, sessionId);
  const session = serialBridgeSessions.get(key);
  if (!session || !session.port) {
    event.sender.send(responseChannel, {
      ok: false,
      error: "serialport_session_not_open",
    });
    return;
  }

  const data =
    payload && payload.data !== undefined ? String(payload.data) : "";
  session.port.write(data, (err) => {
    if (err) {
      event.sender.send(responseChannel, {
        ok: false,
        error: err && err.message ? err.message : String(err),
      });
      return;
    }
    event.sender.send(responseChannel, { ok: true });
  });
});

ipcMain.on("serialport-control", (event, payload = {}) => {
  const requestId =
    payload && payload.requestId ? String(payload.requestId) : "default";
  const responseChannel = `serialport-control-response:${requestId}`;
  const sessionId =
    payload && payload.sessionId ? String(payload.sessionId) : "default";
  const action = payload && payload.action ? String(payload.action) : "";
  const key = serialBridgeKey(event.sender.id, sessionId);
  const session = serialBridgeSessions.get(key);
  if (!session || !session.port) {
    event.sender.send(responseChannel, {
      ok: false,
      error: "serialport_session_not_open",
    });
    return;
  }

  if (action === "pause") {
    session.paused = true;
    if (typeof session.port.pause === "function") session.port.pause();
    event.sender.send(responseChannel, { ok: true });
    return;
  }
  if (action === "resume") {
    session.paused = false;
    if (typeof session.port.resume === "function") session.port.resume();
    event.sender.send(responseChannel, { ok: true });
    return;
  }

  event.sender.send(responseChannel, {
    ok: false,
    error: "serialport_control_invalid_action",
  });
});

app.on("web-contents-created", (_event, contents) => {
  contents.on("destroyed", () => {
    const senderId = contents.id;
    const keys = Array.from(serialBridgeSessions.keys()).filter((key) =>
      key.startsWith(`${senderId}:`)
    );
    keys.forEach((key) => {
      const session = serialBridgeSessions.get(key);
      serialBridgeSessions.delete(key);
      closeSerialBridgeSession(session);
    });
  });
});
process.on("unhandledRejection", (reason) => {
  const msg =
    reason && reason.message
      ? reason.message
      : typeof reason === "string"
      ? reason
      : String(reason);
  if (/Object has been destroyed/i.test(msg)) {
    console.warn("[main] ignored unhandledRejection:", msg);
    return;
  }
  console.warn("[main] unhandledRejection:", msg);
});

process.on("uncaughtException", (err) => {
  const msg = err && err.message ? err.message : String(err);
  if (/Object has been destroyed/i.test(msg)) {
    console.warn("[main] ignored uncaughtException:", msg);
    return;
  }
  console.error("[main] uncaughtException:", err);
});

app.on("ready", async () => {
  console.log("Electron ready");

  session.defaultSession.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
  );

  // Make princebot.co.th requests look like browser navigation to pass Imunify360 WAF
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ["https://www.princebot.co.th/*", "https://princebot.co.th/*"] },
    (details, callback) => {
      const headers = details.requestHeaders;
      // Remove headers that signal this is an XHR/fetch, not browser navigation
      delete headers["Origin"];
      delete headers["Referer"];
      delete headers["Sec-Fetch-Site"];
      delete headers["Sec-Fetch-Mode"];
      delete headers["Sec-Fetch-Dest"];
      delete headers["Sec-Fetch-User"];
      delete headers["Content-Type"];
      delete headers["X-Requested-With"];
      // Add headers that Chrome sends for browser navigation
      headers["Accept"] = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7";
      headers["Accept-Language"] = "th-TH,th;q=0.9,en-US;q=0.8,en;q=0.7";
      headers["Accept-Encoding"] = "gzip, deflate, br, zstd";
      headers["Cache-Control"] = "max-age=0";
      headers["Upgrade-Insecure-Requests"] = "1";
      headers["sec-ch-ua"] = '"Chromium";v="130", "Not?A_Brand";v="99", "Google Chrome";v="130"';
      headers["sec-ch-ua-mobile"] = "?0";
      headers["sec-ch-ua-platform"] = '"Windows"';
      console.log("[webRequest] cleaned for", details.url, "| headers:", JSON.stringify(headers));
      callback({ requestHeaders: headers });
    }
  );

  if (isDevelopment && !process.env.IS_TEST) {
    console.log(
      "[devtools] Skipping legacy installVueDevtools hook for modern Electron"
    );
  }
  console.log("Calling createWindow...");
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("activate", () => {
  if (win === null) {
    createWindow();
  }
});

// ♻️ Restart after update
ipcMain.on("update-restart", () => {
  app.relaunch();
  app.exit(0);
});

// 🛑 Graceful Exit (Dev Mode)
if (isDevelopment) {
  const shutdown = () => app.quit();
  process.platform === "win32"
    ? process.on("message", (msg) => msg === "graceful-exit" && shutdown())
    : process.on("SIGTERM", shutdown);
}

// 📂 Load custom menu
require("./menu");
