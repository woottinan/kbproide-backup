/*
 * Renderer compatibility shim for legacy code paths that still read:
 *   require("electron").remote.app.*
 * or
 *   require("electron").app.*
 *
 * New Electron versions disable `remote`, so we map minimal `app` APIs to IPC.
 */

let electron;
try {
  electron = require("electron");
} catch (err) {
  electron = null;
}

if (electron && electron.ipcRenderer) {
  const { ipcRenderer } = electron;

  const appShim = {
    getVersion() {
      try {
        return ipcRenderer.sendSync("app-get-version") || "";
      } catch (err) {
        return "";
      }
    },
    getAppPath() {
      try {
        return ipcRenderer.sendSync("app-get-app-path") || "";
      } catch (err) {
        return "";
      }
    },
  };

  try {
    if (!electron.remote) {
      electron.remote = {};
    }
  } catch (err) {
    // ignore
  }

  try {
    if (!electron.remote.app) {
      electron.remote.app = appShim;
    }
  } catch (err) {
    // ignore
  }

  try {
    if (!electron.app) {
      electron.app = appShim;
    }
  } catch (err) {
    // ignore
  }
}

