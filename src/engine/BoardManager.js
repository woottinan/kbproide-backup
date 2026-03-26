import util from "@/engine/utils";
import pfm from "@/engine/PlatformManager";
//import axios from 'axios';

const { promises: fs } = require("fs");
const rfs = require("fs");

const fileExists = async (path) => !!(await fs.stat(path).catch((e) => false));

const os = require("os");
const path = require("path");
const request = require("request");
const progress = require("request-progress");
//const db = Vue.prototype.$db;
const request_promise = require("request-promise");
const { pathToFileURL } = require("url");

let listedBoards = [];
let listedPackages = {};
let listedPackagesBoard = "";

const getLocalRepoRoots = () => {
  const base = process.cwd ? process.cwd() : "";
  const exeDir =
    process && process.execPath ? path.dirname(process.execPath) : "";
  const resourcesDir =
    process && process.resourcesPath ? process.resourcesPath : "";
  const localAppData = process && process.env ? process.env.LOCALAPPDATA : "";
  return [
    path.resolve(base, "..", "kbide-board-repo"),
    path.resolve(base, "kbide-board-repo"),
    path.resolve(exeDir, "..", "kbide-board-repo"),
    path.resolve(exeDir, "..", "..", "kbide-board-repo"),
    path.resolve(resourcesDir, "..", "kbide-board-repo"),
    localAppData
      ? path.resolve(localAppData, "Programs", "kbide-board-repo")
      : "",
    localAppData
      ? path.resolve(
          localAppData,
          "Programs",
          "KBProIDE",
          "..",
          "kbide-board-repo"
        )
      : "",
  ].filter(Boolean);
};

const resolveMirrorFileFromUrl = (rawUrl) => {
  const url = String(rawUrl || "");
  const match = url.match(
    /^https?:\/\/woottinan\.github\.io\/kbide-board-repo\/(.+)$/i
  );
  if (!match || !match[1]) return null;
  const relativePath = match[1].replace(/\//g, path.sep);
  for (const root of [...new Set(getLocalRepoRoots())]) {
    const absPath = path.resolve(root, relativePath);
    if (rfs.existsSync(absPath)) {
      return absPath;
    }
  }
  return null;
};

const hydrateOnlineBoardAssets = (boards) =>
  (Array.isArray(boards) ? boards : []).map((board) => {
    const item = { ...board };
    const localImage = resolveMirrorFileFromUrl(item.image);
    if (localImage) {
      item.image = pathToFileURL(localImage).href;
    }
    const localZip = resolveMirrorFileFromUrl(item.download_url);
    if (localZip) {
      item.__local_download_path = localZip;
    }
    return item;
  });

const listBoard = async function () {
  let context = [];
  // [FIX] กันกรณีโฟลเดอร์ไม่พร้อม
  let dirs = [];
  try {
    dirs = await fs.readdir(util.boardDir);
  } catch (e) {
    console.warn("[BoardManager] boardDir not found:", util.boardDir);
    return context;
  }

  for (let i in dirs) {
    let dir = `${util.boardDir}/${dirs[i]}`;
    try {
      if ((await fs.lstat(dir)).isFile()) continue;
    } catch (_) {
      continue;
    }

    let dirBoards = [];
    try {
      dirBoards = await fs.readdir(dir);
    } catch (_) {
      continue;
    }
    if (!dirBoards.includes("config.js")) continue; // only folder that contain config.js

    try {
      let config = util.requireFunc(dir + "/config");
      config["dir"] = dir;
      context.push(config);
    } catch (e) {
      console.warn("[BoardManager] cannot import board config:", dir, e);
    }
  }
  return context;
};

const listPackage = async function (boardName, includePlatform = true) {
  // [FIX] กันพารามิเตอร์ว่าง
  if (!boardName || typeof boardName !== "string") {
    console.warn("[BoardManager] listPackage called without boardName");
    return {};
  }

  let targetBoardDir = `${util.boardDir}/${boardName}`;
  let targetBoardPackage = `${targetBoardDir}/package`;
  let context = {};

  // -------- packages ใต้บอร์ด --------
  if (await fileExists(targetBoardPackage)) {
    let packageName = [];
    try {
      packageName = await fs.readdir(targetBoardPackage);
    } catch (e) {
      console.warn("[BoardManager] readdir board package failed:", e);
      packageName = [];
    }

    for (let i in packageName) {
      let element = packageName[i];
      let fullPathPackage = `${targetBoardPackage}/${element}`;
      let configFile = `${fullPathPackage}/config.js`;
      let packageJsFile = `${fullPathPackage}/dist/${element}.umd.js`;

      try {
        if ((await fs.lstat(fullPathPackage)).isFile()) continue; // skip file
      } catch (_) {
        continue;
      }
      if (!(await fileExists(configFile))) continue; // package must contain config.js
      if (!(await fileExists(packageJsFile))) continue; // package must contain js umd file

      if (!(element in context)) {
        context[element] = {};
        try {
          context[element]["config"] = util.requireFunc(configFile);
          context[element]["dir"] = fullPathPackage;
          context[element]["js"] = packageJsFile;
          context[element]["scope"] = "board";
        } catch (error) {
          console.log("cannot import config : " + fullPathPackage, error);
        }
      }
    }
  }

  // -------- packages ใต้ platform --------
  if (includePlatform) {
    // [FIX] กัน targetBoard ว่าง → ไม่อ้าง .platform ตรง ๆ
    let targetBoard = (await boards()).find(
      (obj) => obj && obj.name === boardName
    );
    const platformName = targetBoard && targetBoard.platform; // อาจเป็น string หรือ undefined

    if (!platformName) {
      // ไม่มี platform → ข้ามส่วน platform ไป
      // (ยังคงคืน context ของ board ตามปกติ)
    } else {
      let platformPackageDir = `${util.platformDir}/${platformName}/package`;
      if (await fileExists(platformPackageDir)) {
        let platformPackageName = [];
        try {
          platformPackageName = await fs.readdir(platformPackageDir);
        } catch (e) {
          console.warn(
            "[BoardManager] readdir platform package failed:",
            platformPackageDir,
            e
          );
          platformPackageName = [];
        }

        for (let i in platformPackageName) {
          let element = platformPackageName[i];
          let fullPathPackage = `${platformPackageDir}/${element}`;
          let configFile = `${fullPathPackage}/config.js`;
          let packageJsFile = `${fullPathPackage}/dist/${element}.umd.js`;

          try {
            if ((await fs.lstat(fullPathPackage)).isFile()) continue; // skip file
          } catch (_) {
            continue;
          }
          if (!(await fileExists(configFile))) continue; // package must contain config.js
          if (!(await fileExists(packageJsFile))) continue; // package must contain js umd file

          if (!(element in context)) {
            context[element] = {};
            try {
              context[element]["config"] = util.requireFunc(configFile);
              context[element]["dir"] = fullPathPackage;
              context[element]["js"] = packageJsFile;
              context[element]["scope"] = "platform";
            } catch (error) {
              console.log("cannot import config : " + fullPathPackage, error);
            }
          }
        }
      }
    }
  }

  // sort menu by config index
  let orderedContext = {};
  Object.keys(context)
    .sort(function (a, b) {
      if (context[a].config && context[b].config) {
        if ("index" in context[a].config && "index" in context[b].config)
          return context[a].config.index - context[b].config.index;
      }
      return 0;
    })
    .forEach(function (key) {
      orderedContext[key] = context[key];
    });
  return orderedContext;
};

const listOnlineBoard = function (query = {}) {
  const candidateUrls = [
    "https://woottinan.github.io/kbide-board-repo/boards.json",
    "https://raw.githubusercontent.com/woottinan/kbide-board-repo/main/boards.json",
    "https://raw.githubusercontent.com/woottinan/kbide-board-repo/master/boards.json",
  ];

  const normalizePayload = (raw) => {
    if (Array.isArray(raw)) {
      return { boards: raw, meta: {} };
    }
    if (raw && Array.isArray(raw.boards)) {
      return { boards: raw.boards, meta: raw.meta || {} };
    }
    if (raw && Array.isArray(raw.items)) {
      return { boards: raw.items, meta: raw.meta || {} };
    }
    if (raw && raw.data && Array.isArray(raw.data)) {
      return { boards: raw.data, meta: raw.meta || {} };
    }
    throw new Error("invalid boards payload");
  };

  const applyQuery = (boards, meta) => {
    let result = Array.isArray(boards) ? boards.slice() : [];

    const titleFilter =
      query &&
      query.filter &&
      query.filter.title &&
      typeof query.filter.title.contains === "string"
        ? query.filter.title.contains.trim().toLowerCase()
        : "";
    if (titleFilter) {
      result = result.filter((b) =>
        String((b && (b.title || b.name)) || "")
          .toLowerCase()
          .includes(titleFilter)
      );
    }

    const limit = Math.max(
      1,
      Number(query && query.limit) || result.length || 1
    );
    const offsetRaw = Number(query && query.offset);
    const offset = Number.isFinite(offsetRaw) ? Math.max(0, offsetRaw) : 0;
    const pageRaw = Number(query && query.page);
    const page =
      Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

    const hasPagedMeta =
      meta &&
      (Number.isFinite(Number(meta.next_offset)) ||
        Number.isFinite(Number(meta.page)) ||
        Number.isFinite(Number(meta.total)));

    if (!hasPagedMeta) {
      const sliced = result.slice(offset, offset + limit);
      const nextOffset = offset + limit < result.length ? offset + limit : null;
      return {
        boards: sliced,
        meta: {
          page,
          next_offset: nextOffset,
          total: result.length,
        },
      };
    }

    return {
      boards: result,
      meta: {
        page: Number(meta.page) || page,
        next_offset:
          typeof meta.next_offset === "undefined" ? null : meta.next_offset,
        total: Number(meta.total) || result.length,
      },
    };
  };

  return new Promise(async (resolve) => {
    let lastError = null;
    const base = process.cwd ? process.cwd() : "";
    const localPaths = [
      path.resolve(base, "boards.json"),
      path.resolve(__dirname || "", "..", "..", "..", "boards.json"),
      ...getLocalRepoRoots().map((root) => path.resolve(root, "boards.json")),
    ].filter(Boolean);

    const loadLocalBoards = () => {
      for (const p of [...new Set(localPaths)]) {
        try {
          if (!p || !rfs.existsSync(p)) continue;
          const rawText = rfs.readFileSync(p, "utf8");
          const raw = JSON.parse(rawText);
          const normalized = normalizePayload(raw);
          return applyQuery(
            hydrateOnlineBoardAssets(normalized.boards),
            normalized.meta
          );
        } catch (e) {
          lastError = e;
        }
      }
      return null;
    };

    try {
      // Prefer local mirror first to avoid noisy 404 logs when remote endpoint is down.
      const localResult = loadLocalBoards();
      if (localResult) {
        return resolve(localResult);
      }

      for (const url of candidateUrls) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 7000);
          const res = await fetch(url, {
            cache: "no-store",
            signal: controller.signal,
          });
          clearTimeout(timer);
          if (!res.ok) {
            lastError = new Error(`HTTP ${res.status} (${url})`);
            continue;
          }
          const raw = await res.json();
          const normalized = normalizePayload(raw);
          return resolve(
            applyQuery(hydrateOnlineBoardAssets(normalized.boards), normalized.meta)
          );
        } catch (e) {
          lastError = e;
        }
      }

      const fallbackLocalResult = loadLocalBoards();
      if (fallbackLocalResult) {
        return resolve(fallbackLocalResult);
      }
    } catch (e) {
      lastError = e;
    }

    const msg =
      lastError && lastError.message
        ? lastError.message
        : String(lastError || "list online board error");
    console.warn(
      "[BoardManager] list online board error, fallback to empty list:",
      msg
    );
    resolve({
      boards: [],
      meta: {
        page:
          Number(query && query.page) > 0
            ? Math.floor(Number(query.page))
            : 1,
        next_offset: null,
        total: 0,
      },
    });
  });
};

const loadBoardManagerConfig = async function () {
  let configFile = util.boardDir + "/config.js";
  if (!(await fileExists(configFile))) {
    return null;
  }
  return util.requireFunc(configFile);
};

function validateZipFile(filePath) {
  const sig = rfs
    .readFileSync(filePath, { encoding: null, flag: "r" })
    .slice(0, 4)
    .toString("hex");
  return sig === "504b0304"; // ZIP signature
}

const installOnlineBoard = function (info, cb) {
  return new Promise((resolve, reject) => {
    const localDownloadFromMirror = resolveMirrorFileFromUrl(info.download_url);
    const explicitLocalDownload =
      typeof info.download_url === "string" &&
      !/^https?:\/\//i.test(info.download_url) &&
      rfs.existsSync(info.download_url)
        ? info.download_url
        : null;
    const localDownload =
      (info.__local_download_path && rfs.existsSync(info.__local_download_path)
        ? info.__local_download_path
        : null) ||
      localDownloadFromMirror ||
      explicitLocalDownload;

    if (localDownload) {
      console.log("Installing board from local mirror:", localDownload);
      return resolve(localDownload);
    }

    let zipUrl = "";
    if (info.download_url && /^https?:\/\//.test(info.download_url)) {
      zipUrl = info.download_url;
    } else {
      return reject("No valid download_url provided");
    }

    console.log("Downloading from:", zipUrl);

    let zipFile = os.tmpdir() + "/" + util.randomString(10) + ".zip";
    let file = rfs.createWriteStream(zipFile);
    progress(request(zipUrl), {
      throttle: 2000, // Throttle the progress event to 2000ms, defaults to 1000ms
      delay: 1000, // Only start to emit after 1000ms delay, defaults to 0ms
      followAllRedirects: true,
      follow: true,
    })
      .on("progress", function (state) {
        cb && cb({ process: "board", status: "DOWNLOAD", state: state });
      })
      .on("error", function (err) {
        reject(err);
      })
      .on("end", function () {
        file.end();
        // ✨ LOG FILE SIZE
        const size = rfs.statSync(zipFile).size;
        console.log("📦 Downloaded ZIP file size:", size, "bytes");

        if (size < 100) {
          // Optional: แสดง preview ไฟล์ ถ้าเล็ก
          const preview = rfs.readFileSync(zipFile, "utf8");
          console.log("🧪 File preview (first bytes):", preview.slice(0, 200));
        }
        return resolve(zipFile);
      })
      .pipe(file);
  })
    .then((zipFile) => {
      if (!validateZipFile(zipFile)) {
        throw new Error("❌ Downloaded file is not a valid ZIP archive.");
      }
      return util.unzip(zipFile, { dir: util.boardDir }, (p) => {
        cb && cb({ process: "board", status: "UNZIP", state: p });
      });
    })

    .then(() => {
      //rename folder
      //rename ended with word '-master' in boards
      let dirs = rfs.readdirSync(util.boardDir);
      for (let i = 0; i < dirs.length; i++) {
        let dirname = path.join(util.boardDir, dirs[i]);
        if (
          rfs.lstatSync(dirname).isDirectory() &&
          dirname.endsWith("-master")
        ) {
          let sourceDir = dirname;
          let targetDir = path.join(util.boardDir, info.name);
          rfs.renameSync(sourceDir, targetDir);
        }
      }
      return true;
    })
    .then(() => {
      //install platform
      let havePlatform = rfs.readdirSync(util.platformDir);
      let nonExistPlatform = [];

      if (typeof info.platform === "string") {
        nonExistPlatform = havePlatform.includes(info.platform)
          ? []
          : [info.platform];
      } else if (Array.isArray(info.platform)) {
        nonExistPlatform = info.platform.filter(
          (el) => !havePlatform.includes(el)
        );
        console.log("🔧 Platform info:", info.platform);
      } else {
        nonExistPlatform = [];
      }

      if (nonExistPlatform && nonExistPlatform.length === 1) {
        //we only support single platform only
        let np = nonExistPlatform[0];
        return pfm.installPlatformByName(np, cb);
      }
      return true;
    })
    .then(() => {
      return Promise.resolve();
    });
};

const removeBoard = function (boardInfo) {
  return new Promise((resolve, reject) => {
    let target = `${boardInfo.dir}`;
    if (rfs.existsSync(target)) {
      util.rmdirf(target);
      resolve();
    } else {
      reject("no directory");
    }
  });
};

const removeBackupBoard = function (boardInfo) {
  return new Promise((resolve, reject) => {
    let target = `${boardInfo.dir}-backup-board`;
    if (rfs.existsSync(target)) {
      util.rmdirf(target);
      resolve();
    } else {
      reject("no directory");
    }
  });
};

const backupBoard = function (boardInfo) {
  return new Promise((resolve, reject) => {
    let target = `${boardInfo.dir}`;
    let newer = `${boardInfo.dir}-backup-board`;
    rfs.renameSync(target, newer);
    resolve();
  });
};

const restoreBoard = function (boardInfo) {
  return new Promise((resolve, reject) => {
    let target = `${boardInfo.dir}`;
    let newer = `${boardInfo.dir}-backup-board`;
    rfs.renameSync(newer, target);
    resolve();
  });
};

const publishBoard = function (url) {
  return new Promise((resolve, reject) => {
    if (!util.regex.isValidGithubUrl(url)) {
      reject("Invalid GitHub urrl");
      return;
    }
    let json = null;
    request_promise(url + "raw/master/config.js?random=" + util.randomString()) //add randomstring prevent cached response
      .then((res) => {
        json = eval(res);
        if (json.name) {
          //search if existing
          let query = { filter: { name: { eq: json.name } } };
          return Vue.prototype.$db2
            .getItems("boards", query)
            .then((data, meta) => {
              return data.data && data.data.length === 1 && data.data[0];
            })
            .catch((err) => {
              console.error("list online plugin error : " + err);
              return false;
            });
        } else {
          return false;
        }
      })
      .then((res) => {
        if (res && res.version) {
          return json.version > res.version;
        } else {
          return true;
        }
      })
      .then((res) => {
        /*if (res) {
          //Vue.prototype.$db_dev.setItems() .collection("boards").doc(json.name).set(json);
          if (res) {
            resolve();
          }
        } else {
          reject("Existing board name or is not newest version");
        }*/
        if (res) {
          delete json.homepage; //please use URL instead.
          json.status = "draft";
          if (typeof json.platform === "string") {
            if (json.platform.includes(",")) {
              json.platform = json.platform
                .split(",")
                .map((el) => el.toLowerCase().trim());
            } else {
              json.platform = [json.platform];
            }
          }
          Vue.prototype.$db_dev
            .createItem("boards", json)
            .then((res) => {
              //console.log(res);
              if (res) {
                resolve("submit your board success, please refresh again");
              } else {
                reject(
                  "Fail to add new board, please open console log to review."
                );
              }
            })
            .catch((err) => {
              console.log("Publish data failed : ");
              console.log(err);
              reject(err);
            });
        } else {
          reject("Existing board name or is not newest version");
        }
      })
      .catch((err) => {
        reject(err);
      });
  });
};

const boards = async function () {
  if (listedBoards.length === 0) {
    // check empty object !!!
    listedBoards = await listBoard();
  }
  return listedBoards;
};
const clearListedBoard = function () {
  listedBoards = [];
  Object.keys(util.requireFunc.cache).map((file) => {
    if (
      /\/boards\/.*?\/config\.js/g.test(file) ||
      /\\boards\\.*?\\config\.js/g.test(file)
    ) {
      delete util.requireFunc.cache[file];
    }
  });
};
const packages = async function (selectedBoard) {
  // [FIX] กันค่า selectedBoard ว่าง จะไม่พัง
  if (!selectedBoard || typeof selectedBoard !== "string") {
    listedPackages = {};
    listedPackagesBoard = "";
    return {};
  }

  if (
    (Object.entries(listedPackages).length === 0 &&
      listedPackages.constructor === Object) ||
    listedPackagesBoard != selectedBoard
  ) {
    // check empty object !!!
    listedPackages = await listPackage(selectedBoard);
    listedPackagesBoard = selectedBoard;
  }
  return listedPackages;
};

const filerBoardPackageComponent = function (localPackage, name) {
  let components = {};
  Object.keys(localPackage).forEach((packageName) => {
    if ("config" in localPackage[packageName]) {
      let conf = localPackage[packageName].config;
      components[packageName] = [];
      if ("components" in conf) {
        conf.components.forEach((componentName) => {
          if (componentName.toLowerCase().startsWith(name.toLowerCase())) {
            if (!components[packageName].includes(componentName)) {
              components[packageName].push(componentName);
            }
          }
        });
      }
    }
  });
  return components;
};

export default {
  boards,
  clearListedBoard,
  packages,
  listBoard,
  listOnlineBoard,
  listPackage,
  listToolbar: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "Toolbar"),
  listActionbar: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "Actionbar"),
  listPage: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "Page"),
  listLeftDrawer: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "LeftDrawer"),
  listRightDrawer: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "RightDrawer"),
  listBottomPanel: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "BottomPanel"),
  listRightTab: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "RightTab"),
  listBottomTab: async (selectedBoard) =>
    filerBoardPackageComponent(await packages(selectedBoard), "BottomTab"),
  loadBoardManagerConfig,
  installOnlineBoard,
  removeBoard,
  removeBackupBoard,
  backupBoard,
  restoreBoard,
  publishBoard,
};


