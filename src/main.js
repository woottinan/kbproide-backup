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

//========= directus ==========
const DirectusSDK = require("@directus/sdk-js");
const directus_client = DirectusSDK({
  url: "https://manage.kbide.org/",
  project: "_",
  storage: window.localStorage,
});
const directus_dev_client = DirectusSDK({
  url: "https://manage.kbide.org/",
  project: "_",
  token: "FB7AECD641C6981EC81498704BCECFAE",
});
Vue.prototype.$db_dev = directus_dev_client;
Vue.prototype.$db2 = directus_client;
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
  //---------------- first run -----------//
  if (!(await checkFileExists(util.baseDir + "/INSTALLED"))) {
    await fs.writeFile(util.baseDir + "/INSTALLED", appVersion);
    localStorage.clear();
    // ค่าพื้นฐานหลังติดตั้งใหม่: ปิดดาร์กและลบคลาส
    localStorage.setItem("editorDark", "true");
    document.body.classList.add("kbide-dark-page", "kbide-dark-toolbar");
  }
  //--------------------------------------//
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
  const normalizeThemeColor = (v) => String(v || "").trim().toLowerCase();
  const bootThemeColor = normalizeThemeColor(componentAllData.data.setting.color);
  if (!bootThemeColor || bootThemeColor === "#009688") {
    componentAllData.data.setting.color = DEFAULT_THEME_COLOR;
    try {
      localStorage["setting.color"] = JSON.stringify(DEFAULT_THEME_COLOR);
    } catch (_) {}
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
      let contentFile = await fs.readFile(targetFile, "utf8");
      Vue.prototype.$global.editor.blockCode =
        util.b64DecodeUnicode(contentFile);
    } else if (global.config.file.endsWith(".ino")) {
      Vue.prototype.$global.editor.sourceCode = await fs.readFile(
        targetFile,
        "utf8"
      );
    }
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
  console.error(err);
});
