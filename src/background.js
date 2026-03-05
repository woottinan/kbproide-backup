"use strict";
console.log("🧪 background.js loaded");

import {
  app,
  protocol,
  BrowserWindow,
  ipcMain,
  dialog,
  Menu,
  MenuItem,
  globalShortcut,
} from "electron";
import {
  createProtocol,
  installVueDevtools,
} from "vue-cli-plugin-electron-builder/lib";
const path = require("path");

const isDevelopment = process.env.NODE_ENV !== "production";

// ✅ Register scheme (สำหรับ Electron v4)
protocol.registerStandardSchemes(["app"], { secure: true });

let win;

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
}

function createWindow() {
  console.log("🪟 createWindow เรียกแล้ว");

  win = new BrowserWindow({
    show: false, // ซ่อนตอนแรก เพื่อไม่ให้แสดงก่อน maximize
    icon: path.join(__static, "icon.png"),
    webPreferences: {
      webSecurity: false,
      allowRunningInsecureContent: true,
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.once("ready-to-show", () => {
    win.maximize(); // ✅ ขยายหน้าต่างให้เต็มพื้นที่จอ (มี title bar, taskbar)
    win.show();
  });

  win.once("ready-to-show", () => {
    console.log("✅ ready-to-show → แสดงหน้าต่าง");
    win.show();
  });

  //win.webContents.openDevTools(); // 👈 บรรทัดนี้คือเปิด DevTools

  if (process.env.WEBPACK_DEV_SERVER_URL) {
    console.log("🌐 Loading Dev URL:", process.env.WEBPACK_DEV_SERVER_URL);
    win.loadURL(process.env.WEBPACK_DEV_SERVER_URL);
  } else {
    createProtocol("app");
    win.loadURL("app://./index.html");
  }

  // ✅ ต้องอยู่ในนี้
  win.on("closed", () => {
    win = null;
  });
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

ipcMain.on("open-example-window", (event, payload = {}) => {
  try {
    const targetWindow = getTargetWindow(event.sender);
    const childWin = new BrowserWindow({
      width: payload.width || 800,
      height: payload.height || 600,
      icon: path.join(__static, "icon.png"),
      webPreferences: {
        webSecurity: false,
      },
      parent: targetWindow || undefined,
    });
    if (payload.url) {
      childWin.loadURL(String(payload.url));
    }
    childWin.show();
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

// // 🚀 App Lifecycle
process.on("unhandledRejection", (reason, promise) => {
  console.warn("⚠️ [Handled] Unhandled Rejection:", reason.message);
});

app.on("ready", async () => {
  console.log("🚀 Electron ready");

  if (isDevelopment && !process.env.IS_TEST) {
    console.log("🧪 Installing Vue Devtools...");

    const timeout = (ms) =>
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Vue Devtools install timed out")),
          ms
        )
      );

    if (isDevelopment && !process.env.IS_TEST) {
      try {
        await Promise.race([
          installVueDevtools(),
          timeout(3000), // ⏱ Timeout ภายใน 3 วินาที
        ]);
        console.log("✅ Vue Devtools installed");
      } catch (err) {
        console.warn("⚠️ Vue Devtools install failed:", err.message);
      }
    }

    console.log("🧪 Calling createWindow...");
    createWindow();
  }

  // ✅ ไม่ว่า install จะสำเร็จหรือไม่ ก็ต้องเรียก
  console.log("🧪 Calling createWindow...");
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
