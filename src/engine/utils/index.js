import file from "./file";
import ui from "./ui";

const path = require("path");
const fs = require("fs");
const rootDir = __dirname; // require('electron-root-path').rootPath;
const os = require("os");
const electron = require("electron");

import unzip from "./unzip";
import compiler from "./compiler";
import regex_parser from "./regex-parser";

var baseDir = "";
console.log("app dirname = " + rootDir);
if (process.env.NODE_ENV === "development") {
  if (process.platform === "win32") {
    baseDir = rootDir + "/../../../../../..";
  } else if (process.platform === "darwin") {
    baseDir = rootDir + "/../../../../../../../..";
  } else if (process.platform === "linux") {
    baseDir = rootDir + "/../../../../../..";
  }
} else {
  // extraResources (boards, platforms) are placed one level above resources/.
  // process.resourcesPath is set by Electron to the resources/ directory.
  if (typeof process.resourcesPath === "string" && process.resourcesPath) {
    baseDir = path.resolve(process.resourcesPath, "..");
  } else if (process.platform === "win32") {
    baseDir = rootDir + "/../..";
  } else if (process.platform === "darwin") {
    baseDir = rootDir + "/../..";
  } else if (process.platform === "linux") {
    baseDir = rootDir + "/../..";
  }
}
baseDir = path.resolve(baseDir);
console.log(`baseDir=${baseDir}`);

var humanFileSize = function (bytes, si = true) {
  var thresh = si ? 1000 : 1024;
  if (Math.abs(bytes) < thresh) {
    return bytes + " B";
  }
  var units = si
    ? ["kB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]
    : ["KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"];
  var u = -1;
  do {
    bytes /= thresh;
    ++u;
  } while (Math.abs(bytes) >= thresh && u < units.length - 1);
  return bytes.toFixed(1) + " " + units[u];
};

const nativeRequire =
  typeof __webpack_require__ === "function" ? __non_webpack_require__ : require;

const isRendererProcess = Boolean(
  (electron && electron.ipcRenderer) ||
    (typeof window !== "undefined" && typeof document !== "undefined")
);

let serialportRendererShim = null;
let serialportReadlineShim = null;

function createSerialportReadlineShim() {
  const EventEmitter = nativeRequire("events").EventEmitter;
  return class ReadlineParser extends EventEmitter {
    constructor(options = {}) {
      super();
      this.delimiter =
        options && typeof options.delimiter === "string"
          ? options.delimiter
          : "\n";
      this._buffer = "";
    }

    _pushChunk(chunk) {
      const text =
        typeof chunk === "string"
          ? chunk
          : Buffer.isBuffer(chunk)
          ? chunk.toString("utf8")
          : String(chunk || "");
      this._buffer += text;

      let index = this._buffer.indexOf(this.delimiter);
      while (index !== -1) {
        const line = this._buffer.slice(0, index);
        this._buffer = this._buffer.slice(index + this.delimiter.length);
        this.emit("data", line);
        index = this._buffer.indexOf(this.delimiter);
      }
    }
  };
}

function createSerialportRendererShim() {
  const ipcRenderer = electron && electron.ipcRenderer;
  const EventEmitter = nativeRequire("events").EventEmitter;
  const createRequestId = () =>
    `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const requestMain = (
    channel,
    responseChannel,
    payload = {},
    timeoutMs = 10000
  ) =>
    new Promise((resolve, reject) => {
      if (!ipcRenderer) {
        reject(new Error("ipc_renderer_unavailable"));
        return;
      }

      const onResponse = (_event, responsePayload = {}) => {
        clearTimeout(timer);
        ipcRenderer.removeListener(responseChannel, onResponse);
        if (responsePayload && responsePayload.ok) {
          resolve(responsePayload);
        } else {
          reject(
            new Error(
              (responsePayload && responsePayload.error) ||
                `${channel}_request_failed`
            )
          );
        }
      };

      const timer = setTimeout(() => {
        ipcRenderer.removeListener(responseChannel, onResponse);
        reject(new Error(`${channel}_timeout`));
      }, timeoutMs);

      ipcRenderer.on(responseChannel, onResponse);
      ipcRenderer.send(channel, payload);
    });

  const list = (cb) => {
    const requestId = createRequestId();
    const run = new Promise((resolve, reject) => {
      const responseChannel = `serialport-list-response:${requestId}`;
      requestMain("serialport-list", responseChannel, { requestId }, 10000)
        .then((payload = {}) =>
          resolve(Array.isArray(payload.ports) ? payload.ports : [])
        )
        .catch(reject);
    });

    if (typeof cb === "function") {
      run.then((ports) => cb(null, ports)).catch((err) => cb(err));
    }
    return run;
  };

  class SerialPortShim extends EventEmitter {
    constructor(pathOrOptions, maybeOptions) {
      super();
      const path =
        typeof pathOrOptions === "string"
          ? pathOrOptions
          : pathOrOptions &&
            (pathOrOptions.path ||
              pathOrOptions.comName ||
              pathOrOptions.portname);
      const options =
        typeof pathOrOptions === "string"
          ? maybeOptions || {}
          : pathOrOptions || {};

      this.path = path || "";
      this.settings = options || {};
      this.isOpen = false;
      this._parser = null;
      this._sessionId = createRequestId();
      this._ipcAttached = false;

      this._onData = (_event, payload = {}) => {
        const chunk =
          payload && payload.data !== undefined ? payload.data : payload;
        if (this._parser && typeof this._parser._pushChunk === "function") {
          this._parser._pushChunk(chunk);
        } else if (this._parser && typeof this._parser.emit === "function") {
          this._parser.emit("data", chunk);
        }
        this.emit("data", chunk);
      };

      this._onStatus = (_event, payload = {}) => {
        const eventName = payload && payload.event ? payload.event : "";
        if (eventName === "close") {
          this.isOpen = false;
          this.emit("close");
        } else if (eventName === "error") {
          this._emitError(
            new Error(
              (payload && payload.error) || "serialport_bridge_status_error"
            )
          );
        }
      };

      const autoOpen = this.settings.autoOpen !== false;
      if (autoOpen) {
        this.open(() => {});
      }
    }

    _emitError(err) {
      if (
        typeof this.listenerCount === "function" &&
        this.listenerCount("error") > 0
      ) {
        this.emit("error", err);
      } else {
        console.error(
          "[serialport-bridge]",
          err && err.message ? err.message : err
        );
      }
    }

    _attachIpc() {
      if (!ipcRenderer || this._ipcAttached) return;
      ipcRenderer.on(`serialport-data:${this._sessionId}`, this._onData);
      ipcRenderer.on(`serialport-status:${this._sessionId}`, this._onStatus);
      this._ipcAttached = true;
    }

    _detachIpc() {
      if (!ipcRenderer || !this._ipcAttached) return;
      ipcRenderer.removeListener(
        `serialport-data:${this._sessionId}`,
        this._onData
      );
      ipcRenderer.removeListener(
        `serialport-status:${this._sessionId}`,
        this._onStatus
      );
      this._ipcAttached = false;
    }

    open(cb) {
      this._attachIpc();
      const requestId = createRequestId();
      const responseChannel = `serialport-open-response:${requestId}`;
      const run = requestMain(
        "serialport-open",
        responseChannel,
        {
          requestId,
          sessionId: this._sessionId,
          portname: this.path,
          baudRate: this.settings.baudRate || 115200,
        },
        10000
      )
        .then(() => {
          this.isOpen = true;
          this.emit("open");
          return true;
        })
        .catch((err) => {
          this._emitError(err);
          throw err;
        });

      if (typeof cb === "function") {
        run.then(() => cb(null)).catch((err) => cb(err));
      }
      return this;
    }

    close(cb) {
      const requestId = createRequestId();
      const responseChannel = `serialport-close-response:${requestId}`;
      const run = requestMain(
        "serialport-close",
        responseChannel,
        {
          requestId,
          sessionId: this._sessionId,
        },
        6000
      )
        .then(() => {
          this.isOpen = false;
          this._detachIpc();
          this.emit("close");
          return true;
        })
        .catch((err) => {
          this._emitError(err);
          throw err;
        });

      if (typeof cb === "function") {
        run.then(() => cb(null)).catch((err) => cb(err));
      }
      return this;
    }

    write(data, cb) {
      const requestId = createRequestId();
      const responseChannel = `serialport-write-response:${requestId}`;
      const run = requestMain(
        "serialport-write",
        responseChannel,
        {
          requestId,
          sessionId: this._sessionId,
          data: data === undefined ? "" : String(data),
        },
        6000
      );

      if (typeof cb === "function") {
        run.then(() => cb(null)).catch((err) => cb(err));
      }
      return this;
    }

    pause() {
      const requestId = createRequestId();
      const responseChannel = `serialport-control-response:${requestId}`;
      requestMain(
        "serialport-control",
        responseChannel,
        {
          requestId,
          sessionId: this._sessionId,
          action: "pause",
        },
        6000
      ).catch((err) => this._emitError(err));
      return this;
    }

    resume() {
      const requestId = createRequestId();
      const responseChannel = `serialport-control-response:${requestId}`;
      requestMain(
        "serialport-control",
        responseChannel,
        {
          requestId,
          sessionId: this._sessionId,
          action: "resume",
        },
        6000
      ).catch((err) => this._emitError(err));
      return this;
    }

    pipe(parser) {
      this._parser = parser;
      return parser;
    }
  }
  SerialPortShim.list = list;
  SerialPortShim.SerialPort = SerialPortShim;
  return SerialPortShim;
}

const requireFunc = function (moduleName) {
  if (moduleName === "@serialport/parser-readline" && isRendererProcess) {
    if (!serialportReadlineShim) {
      serialportReadlineShim = createSerialportReadlineShim();
    }
    return serialportReadlineShim;
  }

  if (moduleName === "serialport") {
    if (isRendererProcess) {
      if (!serialportRendererShim) {
        serialportRendererShim = createSerialportRendererShim();
      }
      return serialportRendererShim;
    }
    try {
      return nativeRequire(moduleName);
    } catch (err) {
      const message = err && err.message ? String(err.message) : "";
      if (/non-context-aware native module/i.test(message)) {
        if (!serialportRendererShim) {
          serialportRendererShim = createSerialportRendererShim();
        }
        return serialportRendererShim;
      }
      throw err;
    }
  }
  return nativeRequire(moduleName);
};

if (isRendererProcess) {
  try {
    const Module = nativeRequire("module");
    if (Module && Module.prototype && !Module.__kbideSerialportGuardInstalled) {
      const originalRequire = Module.prototype.require;
      Module.prototype.require = function patchedRequire(moduleName) {
        if (moduleName === "serialport") {
          return requireFunc("serialport");
        }
        if (moduleName === "@serialport/parser-readline") {
          return requireFunc("@serialport/parser-readline");
        }
        return originalRequire.apply(this, arguments);
      };
      Module.__kbideSerialportGuardInstalled = true;
    }
  } catch (err) {
    console.warn("[serialport-guard] failed to patch renderer require:", err);
  }
}

requireFunc.cache = nativeRequire.cache;
requireFunc.resolve = nativeRequire.resolve;
requireFunc.main = nativeRequire.main;
requireFunc.extensions = nativeRequire.extensions;
const clearCacheRequire = function () {
  Object.keys(requireFunc.cache).forEach(function (key) {
    delete requireFunc.cache[key];
  });
};
const vueLoader = function (file) {
  //this section from https://www.npmjs.com/package/vue-file-compiler
  let vue = fs.readFileSync(file, "utf-8");
  let validRegex = new RegExp(
    "^[^]*<template>[^]+</template>[^]*<script>[^]*export default[^]+</script>[^]*(<style[^]*>[^]*</style>[^]*)?$",
    "gm"
  );

  if (validRegex.test(vue)) {
    let template = vue.replace(
      new RegExp("^[^]*<template>([^]+)</template>[^]*$", "gm"),
      "$1"
    );
    template = template.split("`").join("\\`");

    let script = vue.replace(
      new RegExp("^[^]*<script>([^]*)export default[^]+</script>[^]*$", "gm"),
      "$1"
    );
    let component = vue.replace(
      new RegExp("^[^]*export default[s\n]*({[^]*})[^]*</script>[^]*$", "gm"),
      "$1"
    );

    let style = null;
    if (new RegExp("<style[^]*>[^]*</style>", "gm").test(vue)) {
      style = vue.replace(
        new RegExp("^[^]*<style[^]*>([^]*)</style>[^]*$", "gm"),
        "$1"
      );
    }

    let styleLang = "css";
    if (/lang="[^]+"/.test(vue)) {
      styleLang = vue.replace(/^[^]*lang="([^]+)"[^]*$/, "$1");
    }

    let js = `${script}

var component = ${component}
component.template = \`${template}\`

component`;

    return {
      js,
      style,
      styleLang,
    };
  } else {
    console.log("Invalid vue file : " + file);
  }
};
const vueRuntimeComponent = function (file) {
  let res = vueLoader(file);
  let component = eval(res.js);
  return component;
};

//var camel = function(str) {
//  const camel = (str || "").replace(/-([^-])/g, g => g[1].toUpperCase());
//  return capitalize(camel);
//};

const camelActual = function (str) {
  return (str || "").replace(/-(\w)/g, (_, c) => (c ? c.toUpperCase() : ""));
};
const humanize = function (str) {
  let ret = (str || "").replace(/-(\w)/g, (_, c) =>
    c ? " " + c.toUpperCase() : ""
  );
  return ret.charAt(0).toUpperCase() + ret.slice(1);
};
const kebab = (str) => {
  return (str || "").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
};
const randomString = function (length = 5) {
  let text = "";
  const possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < length; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
};

const randomElement = (arr = []) => {
  return arr[Math.floor(Math.random() * arr.length)];
};

const toggleFullScreen = () => {
  let doc = window.document;
  let docEl = doc.documentElement;

  let requestFullScreen =
    docEl.requestFullscreen ||
    docEl.mozRequestFullScreen ||
    docEl.webkitRequestFullScreen ||
    docEl.msRequestFullscreen;
  let cancelFullScreen =
    doc.exitFullscreen ||
    doc.mozCancelFullScreen ||
    doc.webkitExitFullscreen ||
    doc.msExitFullscreen;

  if (
    !doc.fullscreenElement &&
    !doc.mozFullScreenElement &&
    !doc.webkitFullscreenElement &&
    !doc.msFullscreenElement
  ) {
    requestFullScreen.call(docEl);
  } else {
    cancelFullScreen.call(doc);
  }
};

var loadCofigComponents = function (obj, compName) {
  if (!obj || typeof obj !== "object") {
    return {
      data: {},
      persistence: [],
      method: {},
    };
  }

  var componentData = {};
  var persistenceData = [];
  var methods = {};
  var persistenceObj =
    obj.persistence && typeof obj.persistence === "object"
      ? obj.persistence
      : {};
  var dataObj = obj.data && typeof obj.data === "object" ? obj.data : {};
  var methodObj =
    obj.method && typeof obj.method === "object" ? obj.method : {};

  if (Object.keys(persistenceObj).length > 0) {
    //load persistence
    Object.keys(persistenceObj).forEach(function (pkey) {
      if (!persistenceData.includes(pkey)) {
        persistenceData.push(pkey);
      }
      // load data from localStorage if exist
      if (localStorage[compName + "." + pkey]) {
        let lcData = localStorage[compName + "." + pkey];
        try {
          componentData[pkey] =
            lcData == "undefined" ? null : JSON.parse(lcData);
        } catch (_) {
          // If JSON.parse fails and the raw value looks like Blockly XML, use it directly
          if (typeof lcData === "string" && lcData.trimStart().startsWith("<xml")) {
            console.warn("[loadCofigComponents] JSON.parse failed for", compName + "." + pkey, "— using raw XML string as fallback");
            componentData[pkey] = lcData;
          } else {
            componentData[pkey] = persistenceObj[pkey];
          }
        }
      } else {
        componentData[pkey] = persistenceObj[pkey];
      }
    });
  }
  if (Object.keys(dataObj).length > 0) {
    //load reactive data
    Object.keys(dataObj).forEach(function (dkey) {
      componentData[dkey] = dataObj[dkey];
    });
  }
  if (Object.keys(methodObj).length > 0) {
    //load method
    Object.keys(methodObj).forEach(function (mkey) {
      methods[mkey] = methodObj[mkey];
    });
  }
  return {
    data: componentData,
    persistence: persistenceData,
    method: methods,
  };
};
var rmdirf = function (path) {
  var files = [];
  if (fs.existsSync(path)) {
    files = fs.readdirSync(path);
    files.forEach(function (file, index) {
      var curPath = path + "/" + file;
      if (fs.lstatSync(curPath).isDirectory()) {
        // recurse
        rmdirf(curPath);
      } else {
        // delete file
        fs.unlinkSync(curPath);
      }
    });
    fs.rmdirSync(path);
  }
};
const walk = function (dir) {
  var results = [];
  if (!fs.existsSync(dir)) {
    return results;
  }
  var list = fs.readdirSync(dir);
  list.forEach(function (file) {
    file = dir + "/" + file;
    var stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      /* Recurse into a subdirectory */
      results = results.concat(walk(file));
    } else {
      /* Is a file */
      results.push(file);
    }
  });
  return results;
};
//const dirWalk = source => readdirSync(source, { withFileTypes: true }).filter(dirent => dirent.isDirectory()).map(dirent => dirent.name);

const dirWalk = function (dir) {
  let results = [];
  if (!fs.existsSync(dir)) {
    return results;
  }
  let list = fs.readdirSync(dir, { withFileTypes: true });
  list.forEach(function (file) {
    if (!file.isDirectory()) {
      return;
    }
    let target = dir + "/" + file.name;
    results.push(target);
    results = results.concat(dirWalk(target));
  });
  return results;
};

function promiseTimeout(time) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      resolve(time);
    }, time);
  });
}

//from kbide
// https://stackoverflow.com/questions/30106476/using-javascripts-atob-to-decode-base64-doesnt-properly-decode-utf-8-strings#answer-30106551
function b64EncodeUnicode(str) {
  return btoa(
    encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (match, p1) {
      return String.fromCharCode(parseInt(p1, 16));
    })
  );
}

function b64DecodeUnicode(str) {
  return decodeURIComponent(
    Array.prototype.map
      .call(atob(str), function (c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      })
      .join("")
  );
}

export default {
  //camel,
  randomString,
  randomElement,
  toggleFullScreen,
  camelActual,
  kebab,
  humanize,
  ui,
  requireFunc,
  clearRequire: clearCacheRequire,
  humanFileSize,
  loadCofigComponents,
  walk,
  dirWalk,
  rmdirf,
  promiseTimeout,
  b64EncodeUnicode,
  b64DecodeUnicode,
  filterFileName: function (obj, filterName) {
    var res = {};
    Object.keys(obj).forEach((key) => {
      Object.keys(obj[key]).forEach((ckey) => {
        if (ckey.toLowerCase().startsWith(filterName.toLowerCase())) {
          //ignorcase naja
          if (!(key in res)) {
            res[key] = {};
          }
          res[key][ckey] = obj[key][ckey];
        }
      });
    });
    return res;
  },
  //-------- file ------//
  fs: fs,
  os: os,
  rootDir: rootDir,
  baseDir: baseDir,
  componentDir: `${baseDir}/components`,
  staticComponentWebpackDir: "./components",
  pluginDir: `${baseDir}/plugins`,
  packageDir: `${baseDir}/packages`,
  boardDir: `${baseDir}/boards`,
  get platformDir() {
    return path.join(baseDir, "platforms");
  },
  // Returns the correct directory for a specific platform:
  // extensions dir if a real (non-junction) directory exists there, otherwise bundled.
  resolvePlatformDir(name) {
    const extPath = path.join(this.extensionsDir, "platforms", name);
    try {
      const stat = fs.lstatSync(extPath);
      // Only prefer extensions if it is a real directory (not a junction/symlink to bundled)
      if (stat.isDirectory() && !stat.isSymbolicLink()) return extPath;
    } catch (_) {}
    return path.join(baseDir, "platforms", name);
  },
  get extensionsDir() {
    try {
      const el = require("electron");
      const ipc = el && el.ipcRenderer;
      if (ipc) {
        const userData = ipc.sendSync("app-get-path", "userData");
        if (userData) return path.join(userData, "kbide-extensions");
      }
    } catch (_) {}
    return path.join(os.homedir(), ".kbide", "extensions");
  },
  //------- plugin -----//
  vueLoader,
  vueRuntimeComponent,
  //------- zip --------//
  unzip: unzip.unzip,
  compiler,
  regex: regex_parser,
};
