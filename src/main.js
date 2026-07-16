import "./engine/shims/electronRemoteCompat";

import Vue from "vue";
import "./engine/plugins/vuetify";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import "./registerServiceWorker";
import "roboto-fontface/css/roboto/roboto-fontface.css";
import "font-awesome/css/font-awesome.css";
import "material-design-icons-iconfont/dist/material-design-icons.css";

import cm from "@/engine/ComponentManager";
import bm from "@/engine/BoardManager";
import ui from "@/engine/UIManager";
import pfm from "@/engine/PlatformManager";
import pm from "@/engine/PluginManager";
import compiler from "@/engine/Compiler";
import util from "@/engine/utils";
import blockly_utils from "@/engine/utils/blockly";
import Analytics from "electron-google-analytics";

import SmoothScrollbar from "vue-smooth-scrollbar";
Vue.use(SmoothScrollbar);
import SafeScrollbar from "@/engine/views/widgets/list/SmoothScrollbar.vue";
Vue.component("smooth-scrollbar", SafeScrollbar);

//const fs = require("fs");
const { promises: fs } = require("fs");
const checkFileExists = async (path) =>
  !!(await fs.stat(path).catch((e) => false));

//========= directus (disabled - server unavailable) ==========
const _stubDb = { getItems: async () => ({ data: [] }), getItem: async () => ({ data: null }) };
Vue.prototype.$db_dev = _stubDb;
Vue.prototype.$db2 = _stubDb;
//=============================
Vue.config.productionTip = false;
//---- Google Analytic ----//
const analytics = new Analytics("UA-140229781-1");
Vue.prototype.$track = analytics;

//----------Tour--------------//
import VueTour from "vue-tour";
Vue.use(VueTour);

// ===== Boot Dark Mode ก่อนสร้างแอป =====
const savedDark = localStorage.getItem("editorDark");
const __BOOT_EDITOR_DARK__ = savedDark === null ? true : savedDark === "true";
document.body.classList.toggle("kbide-dark-page", __BOOT_EDITOR_DARK__);
document.body.classList.toggle("kbide-dark-toolbar", __BOOT_EDITOR_DARK__);

//---- load data to global variable ----//
let componentAllData = {
  data: {},
  persistence: {},
};
let watcher = {};
let watcherHandler = {};
let addWatcher = function (name, ghandler, deep) {
  if (global.config && global.config.persistence === "false") {
    console.log("persistence disabled");
    return;
  }
  if (!(name in watcherHandler)) {
    // new handler
    watcherHandler[name] = [];
  }
  watcherHandler[name].push(ghandler);
  watcher[name] = {
    handler: function (val) {
      watcherHandler[name].forEach((h) => {
        h(val);
      });
    },
    deep: deep,
  };
};
let parseConfig = function () {
  let params = global.location.hash && global.location.hash.split("?");
  let res = {};
  if (params && params.length === 2) {
    let paramsString = params[1].split("&");
    for (let i = 0; i < paramsString.length; ++i) {
      let p = paramsString[i].split("=", 2);
      if (p.length === 1) res[p[0]] = "";
      else res[p[0]] = decodeURIComponent(p[1].replace(/\+/g, " "));
    }
  }
  return res;
};
let appVersion = "0.0.0";
try {
  const { ipcRenderer } = require("electron");
  appVersion = ipcRenderer.sendSync("app-get-version") || appVersion;
} catch (err) {
  console.warn("[main] failed to load app version via IPC:", err.message);
}

(async () => {
  //---------------- first run / version upgrade -----------//
  const _installedExists = await checkFileExists(util.baseDir + "/INSTALLED");
  const _lastVersion = localStorage.getItem("kbide.lastInstalledVersion");

  if (!_installedExists && !_lastVersion) {
    // True first install — clear all stale state
    try { await fs.writeFile(util.baseDir + "/INSTALLED", appVersion); } catch (e) {
      console.warn("[KBIDE] Cannot write INSTALLED marker:", e.message);
    }
    localStorage.clear();
    localStorage.setItem("kbide.lastInstalledVersion", appVersion);
    localStorage.setItem("editorDark", "true");
    document.body.classList.add("kbide-dark-page", "kbide-dark-toolbar");
  } else if (!_installedExists && _lastVersion) {
    // Reinstall after uninstall — INSTALLED file gone but localStorage survived.
    // Keep user preferences (theme, settings) but reset board selection so the
    // app opens with the default board instead of the one from the previous install.
    try { await fs.writeFile(util.baseDir + "/INSTALLED", appVersion); } catch (_) {}
    localStorage.setItem("kbide.lastInstalledVersion", appVersion);
    localStorage.removeItem("board.board");
    localStorage.removeItem("board.board_info");
    const reinstallStaleKeys = Object.keys(localStorage).filter(k =>
      k.startsWith("board.block.") || k.startsWith("board.package.") || k === "board.template"
    );
    reinstallStaleKeys.forEach(k => localStorage.removeItem(k));
    console.log("[KBIDE] Reinstall detected: board selection reset to default.");
    // Remove user-downloaded platform directories so they get a fresh download.
    // Bundled platforms (listed in platforms/bundled.json) are left untouched.
    try {
      const bundledRaw = await fs.readFile(util.platformDir + "/bundled.json", "utf8").catch(() => null);
      const bundledList = bundledRaw ? (JSON.parse(bundledRaw).platforms || null) : null;
      const platformEntries = await fs.readdir(util.platformDir).catch(() => []);
      for (const entry of platformEntries) {
        if (entry === "bundled.json") continue;
        if (bundledList && bundledList.includes(entry)) continue; // bundled — skip
        const entryPath = util.platformDir + "/" + entry;
        try {
          const stat = await fs.stat(entryPath);
          if (stat.isDirectory()) {
            await fs.rm(entryPath, { recursive: true, force: true });
            console.log(`[KBIDE] Reinstall: removed stale platform "${entry}" for fresh download.`);
          }
        } catch (e) {
          console.warn(`[KBIDE] Could not remove platform "${entry}":`, e.message);
        }
      }
    } catch (e) {
      console.warn("[KBIDE] Reinstall: platform cleanup skipped:", e.message);
    }
  } else if (_installedExists && !_lastVersion) {
    // Migration: old INSTALLED file exists but no localStorage version → record it
    localStorage.setItem("kbide.lastInstalledVersion", appVersion);
    localStorage.removeItem("setting.firstUse");
  } else if (_lastVersion && _lastVersion !== appVersion) {
    // Version upgrade: clear stale board-specific state that may conflict
    localStorage.setItem("kbide.lastInstalledVersion", appVersion);
    try { await fs.writeFile(util.baseDir + "/INSTALLED", appVersion); } catch (_) {}
    const staleKeys = Object.keys(localStorage).filter(k =>
      k.startsWith("board.block.") || k === "board.template"
    );
    staleKeys.forEach(k => localStorage.removeItem(k));
    // Reset brightness so the new code default takes effect (slider UI is hidden)
    localStorage.removeItem("setting.blocklyBrightness");
  }
  //-------------------------------------------------------//
  global.config = parseConfig();

  //========= component  manager =========//
  let comps = cm.listComponent();
  Object.keys(comps).forEach(function (key) {
    if ("config" in comps[key]) {
      let cmConfigData = util.loadCofigComponents(comps[key].config, key);
      componentAllData.data[key] = cmConfigData.data;
      componentAllData.persistence[key] = cmConfigData.persistence;
    }
  });
  //=====================================//

  // ===== ใส่โหนด setting + ยัด editorDark จากค่าบูต =====
  componentAllData.data.setting = componentAllData.data.setting || {};
  componentAllData.data.setting.editorDark = __BOOT_EDITOR_DARK__;
  // Migrate legacy theme defaults to the new base color.
  const DEFAULT_THEME_COLOR = "#041634";
  const normalizeThemeColor = (v) =>
    String(v || "")
      .trim()
      .toLowerCase();
  const bootThemeColor = normalizeThemeColor(
    componentAllData.data.setting.color
  );
  if (!bootThemeColor || bootThemeColor === "#009688") {
    componentAllData.data.setting.color = DEFAULT_THEME_COLOR;
    try {
      localStorage["setting.color"] = JSON.stringify(DEFAULT_THEME_COLOR);
    } catch (_) {}
  }

  //=========== extensions pack pending restart ===========//
  if (localStorage.getItem("kbide.pendingPackUpdate") === "true") {
    localStorage.removeItem("kbide.pendingPackUpdate");
    console.log("[ExtPack] applying pending extensions pack update");
    // listBoard() จะ merge extensionsDir อัตโนมัติ (ดู BoardManager.js)
  }

  //=========== board manager ===========//
  let boards = await bm.listBoard();
  let boardInfo = await bm.loadBoardManagerConfig();
  let boardInfoComponent = util.loadCofigComponents(boardInfo, "board");
  boardInfoComponent.data = boardInfoComponent.data || {};
  const boardData = boardInfoComponent.data;
  const findBoardByName = (name) =>
    (boards || []).find((b) => b && b.name === name) || null;

  let selectedBoardName =
    (global.config && global.config.board) ||
    boardData.board ||
    (boardData.board_info && boardData.board_info.name) ||
    "";
  let selectedBoardInfo = findBoardByName(selectedBoardName);
  if (!selectedBoardInfo && Array.isArray(boards) && boards.length > 0) {
    selectedBoardInfo = boards[0];
  }

  if (selectedBoardInfo) {
    boardData.board = selectedBoardInfo.name || "";
    boardData.board_info = Object.assign({}, selectedBoardInfo);
    if (!boardData.board_info.dir && boardData.board_info.name) {
      boardData.board_info.dir = `${util.boardDir}/${boardData.board_info.name}`;
    }
  } else {
    boardData.board = selectedBoardName || "";
    const info =
      boardData.board_info && typeof boardData.board_info === "object"
        ? Object.assign({}, boardData.board_info)
        : {};
    if (!info.name && boardData.board) info.name = boardData.board;
    if (!info.dir && info.name) info.dir = `${util.boardDir}/${info.name}`;
    boardData.board_info = info;
  }

  if (!boardData.block || typeof boardData.block !== "object") {
    boardData.block = {};
  }
  if (typeof boardData.template !== "string") {
    boardData.template = "";
  }

  // assign data to $global
  componentAllData.data["board"] = boardInfoComponent.data;
  componentAllData.persistence["board"] = boardInfoComponent.persistence;
  // load packages
  let boardPackage = boardData.board ? await bm.packages(boardData.board) : {};

  // assign package to board
  componentAllData.data["board"]["package"] = {};
  Object.keys(boardPackage).forEach((packageName) => {
    componentAllData.data.board.package[packageName] = {};
    let boardPackageData = util.loadCofigComponents(
      boardPackage[packageName].config,
      "board.package." + packageName
    );
    componentAllData.data.board.package[packageName] = boardPackageData.data;
    componentAllData.persistence["board.package." + packageName] =
      boardPackageData.persistence;
  });

  addWatcher(
    "board.board",
    function (val) {
      console.log("board changed to : " + val);
      localStorage["board.board"] = JSON.stringify(val);
    },
    false
  );
  //=====================================//

  //============= ui manager ============//
  let uiComponentData = util.loadCofigComponents(ui, "ui");
  componentAllData.data["ui"] = uiComponentData.data;
  componentAllData.persistence["ui"] = uiComponentData.persistence;
  //=====================================//

  // ===== watcher: บันทึก editorDark ลง localStorage และ sync คลาส body =====
  addWatcher(
    "setting.editorDark",
    function (val) {
      localStorage.setItem("editorDark", String(!!val));
      document.body.classList.toggle("kbide-dark-page", !!val);
      document.body.classList.toggle("kbide-dark-toolbar", !!val);
    },
    false
  );

  //---- persistence data watcher ----//
  Object.keys(componentAllData.persistence).forEach(function (key) {
    componentAllData.persistence[key].forEach(function (pkey) {
      addWatcher(
        key + "." + pkey,
        function (val) {
          localStorage[key + "." + pkey] = JSON.stringify(val);
        },
        true
      );
    });
  });

  //---- setup $global ----//
  Vue.prototype.$global = new Vue({
    data: componentAllData.data,
    watch: watcher,
  });

  //=========== load form config ==============//
  if (global.config.mode) {
    global.config.mode = parseInt(global.config.mode);
    Vue.prototype.$global.editor.mode = global.config.mode;
  }
  if (global.config.file && (await checkFileExists(global.config.file))) {
    let targetFile = global.config.file;
    if (targetFile.endsWith(".bly")) {
      // Try localStorage first (has unsaved edits from last session)
      let restored = false;
      try {
        const raw = localStorage.getItem("editor.blockCode");
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved && typeof saved === "string" && /<block[\s>]/.test(saved)) {
            Vue.prototype.$global.editor.blockCode = saved;
            restored = true;
          }
        }
      } catch (_) {}
      // Fall back to the file if localStorage was empty
      if (!restored) {
        let contentFile = await fs.readFile(targetFile, "utf8");
        Vue.prototype.$global.editor.blockCode =
          util.b64DecodeUnicode(contentFile);
      }
    } else if (global.config.file.endsWith(".ino")) {
      Vue.prototype.$global.editor.sourceCode = await fs.readFile(
        targetFile,
        "utf8"
      );
    }
  } else {
    // No file argument — restore from localStorage
    try {
      const raw = localStorage.getItem("editor.blockCode");
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && typeof saved === "string" && /<block[\s>]/.test(saved)) {
          Vue.prototype.$global.editor.blockCode = saved;
        }
      }
    } catch (_) {}
  }

  if (global.config.persistence === "false") {
    document.title +=
      " << Example Mode :: this mode will not save persistence data >>";
  }

  //---- setup $engine ----//
  let engineData = {
    util: util,
    compiler: compiler,
    componentManager: cm,
    boardManager: bm,
    platformManager: pfm,
    uiManager: ui,
    pluginManager: pm,
  };
  Vue.prototype.$engine = new Vue({ data: () => engineData });

  //=======================================================//
  new Vue({
    router,
    store,
    render: (h) => h(App),
  }).$mount("#app");
  //=======================================================//

  // ย้ำสัญญาณให้หน้าที่ฟังอีเวนต์ (เช่น Editor) หลัง mount แล้ว
  if (Vue.prototype.$global && Vue.prototype.$global.$emit) {
    Vue.prototype.$global.$emit(
      "editor-set-dark",
      Vue.prototype.$global.setting.editorDark
    );
  }
})().catch((err) => {
  console.error("[KBIDE] startup error:", err);
  // Ensure the app always mounts — a partial setup is better than infinite loading
  if (!Vue.prototype.$global) {
    Vue.prototype.$global = new Vue({
      data: {
        editor: { mode: 1, blockCode: "", sourceCode: "" },
        board: { board: "", board_info: { name: "", dir: "" }, block: {}, template: "", package: {} },
        ui: { bottomTab: [], rightTab: [], rightTabModel: null, bottomTabModel: null, leftDrawerComponent: null, rightDrawerComponent: null, snackbarStatus: false, snackbarConfig: {}, snackbar: () => {} },
        setting: { firstUse: false, editorDark: true, color: "#041634" },
        packages: {},
      },
    });
  }
  if (!Vue.prototype.$engine) {
    Vue.prototype.$engine = new Vue({
      data: () => ({ util, compiler, componentManager: cm, boardManager: bm, platformManager: pfm, uiManager: ui, pluginManager: pm }),
    });
  }
  try {
    new Vue({ router, store, render: (h) => h(App) }).$mount("#app");
  } catch (mountErr) {
    console.error("[KBIDE] mount failed:", mountErr);
  }
});
