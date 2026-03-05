"use strict";
console.log("๐งช background.js loaded");

import {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  Menu,
  MenuItem,
  globalShortcut,
} from "electron";
import createProtocol from "vue-cli-plugin-electron-builder/lib/createProtocol";
const path = require("path");
const { execFile } = require("child_process");
const electronApi = require("electron");

const isDevelopment = process.env.NODE_ENV !== "production";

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
  console.log("๐ช createWindow เน€เธฃเธตเธขเธเนเธฅเนเธง");

  win = new BrowserWindow({
    show: false, // เธเนเธญเธเธ•เธญเธเนเธฃเธ เน€เธเธทเนเธญเนเธกเนเนเธซเนเนเธชเธ”เธเธเนเธญเธ maximize
    icon: path.join(__static, "icon.png"),
    webPreferences: {
      webSecurity: false,
      allowRunningInsecureContent: true,
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.once("ready-to-show", () => {
    win.maximize(); // โ… เธเธขเธฒเธขเธซเธเนเธฒเธ•เนเธฒเธเนเธซเนเน€เธ•เนเธกเธเธทเนเธเธ—เธตเนเธเธญ (เธกเธต title bar, taskbar)
    win.show();
  });

  win.once("ready-to-show", () => {
    console.log("โ… ready-to-show โ’ เนเธชเธ”เธเธซเธเนเธฒเธ•เนเธฒเธ");
    win.show();
  });

  //win.webContents.openDevTools(); // ๐‘ เธเธฃเธฃเธ—เธฑเธ”เธเธตเนเธเธทเธญเน€เธเธดเธ” DevTools

  if (process.env.WEBPACK_DEV_SERVER_URL) {
    console.log("๐ Loading Dev URL:", process.env.WEBPACK_DEV_SERVER_URL);
    win.loadURL(process.env.WEBPACK_DEV_SERVER_URL);
  } else {
    createProtocol("app");
    win.loadURL("app://./index.html");
  }

  // โ… เธ•เนเธญเธเธญเธขเธนเนเนเธเธเธตเน
  win.on("closed", () => {
    win = null;
  });
}

// โ… IPC เธชเธณเธซเธฃเธฑเธเน€เธเธดเธ” Dialog เน€เธฅเธทเธญเธเนเธเธฅเน .zip (เธฃเธญเธเธฃเธฑเธ Electron v4)
ipcMain.on("open-zip-dialog", async (event) => {
  try {
    const filePaths = await dialog.showOpenDialog({
      title: "Select File.zip",
      filters: [{ name: "Zip Files", extensions: ["zip"] }],
      properties: ["openFile"],
    });

    console.log("๐“ [Main] เนเธเธฅเนเธ—เธตเนเน€เธฅเธทเธญเธ:", filePaths);

    if (!filePaths || filePaths.length === 0) {
      event.sender.send("open-zip-dialog-response", []);
    } else {
      event.sender.send("open-zip-dialog-response", filePaths);
    }
  } catch (err) {
    console.error("โ Error opening dialog:", err);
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

    const portname = payload && payload.portname ? String(payload.portname) : "";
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

  const data = payload && payload.data !== undefined ? String(payload.data) : "";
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
process.on("unhandledRejection", (reason, promise) => {
  console.warn("โ ๏ธ [Handled] Unhandled Rejection:", reason.message);
});

app.on("ready", async () => {
  console.log("Electron ready");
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

// โป๏ธ Restart after update
ipcMain.on("update-restart", () => {
  app.relaunch();
  app.exit(0);
});

// ๐‘ Graceful Exit (Dev Mode)
if (isDevelopment) {
  const shutdown = () => app.quit();
  process.platform === "win32"
    ? process.on("message", (msg) => msg === "graceful-exit" && shutdown())
    : process.on("SIGTERM", shutdown);
}

// ๐“ Load custom menu
require("./menu");

