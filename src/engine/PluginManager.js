import util from "@/engine/utils";
import RealBlockly from "vue-blockly";

const fs = require("fs");
const os = require("os");
const request = require("request");
const request_promise = require("request-promise");
const progress = require("request-progress");
const REPO_OWNER = "woottinan";
const REPO_NAME = "kbide-board-repo";
const REPO_SLUG = `${REPO_OWNER}/${REPO_NAME}`;
const LEGACY_REPO_BASE = "https://woottinan.github.io/kbide-board-repo/";
const HOST_REPO_BASE = "https://www.princebot.co.th/downloads/kbide/";
let localBoardName = "";
let localPlugins = {};

const rewriteRepoUrl = (value) => {
  const text = String(value || "").trim();
  if (!text || text === "#") return text;
  if (text.startsWith(LEGACY_REPO_BASE)) {
    return `${HOST_REPO_BASE}${text.slice(LEGACY_REPO_BASE.length)}`;
  }
  return text;
};

const decodeArduinoLibraryConfig = function (targetFile) {
  let tmpData = fs.readFileSync(targetFile, "utf8");
  let lines = tmpData.split("\n");
  let tdata = lines.map((l) => l.split("="));
  let res = {};
  tdata.forEach((el) => {
    if (el.length && el.length === 2) {
      res[el[0].trim()] = el[1].trim();
    }
  });
  return res;
};

const listPlugin = function (dir) {
  let plugins = {};
  let blockFiles = fs.readdirSync(dir);
  if (blockFiles.length > 0) {
    blockFiles.forEach((blockFile) => {
      let fblock = `${dir}/${blockFile}`;
      if (
        blockFile.endsWith(".js") &&
        blockFile.startsWith("block") &&
        fs.lstatSync(fblock).isFile()
      ) {
        // extract block definitions
        let blocks = [];
        var Blockly = {
          Blocks: [],
        };
        try {
          if (!document.BlockyPlugin) {
            document.BlocklyPlugin = {};
          }
          let pluginWorkspace = new RealBlockly.Workspace();
          eval(fs.readFileSync(fblock, "utf8"));
          for (let i in Blockly.Blocks) {
            document.BlocklyPlugin[i] = pluginWorkspace;
            blocks.push(i);
          }
        } catch (e) {
          console.log(`plugin "${blockFile}" blocks.js error`);
        } //----------------------//

        // extract block generators
        let fgen = `${dir}/${blockFile.replace("block", "generator")}`;
        var generators = [];
        var Blockly = {
          JavaScript: [],
        };
        try {
          eval(fs.readFileSync(fgen, "utf8"));
          for (let i in Blockly.JavaScript) {
            generators.push(i);
          }
        } catch (e) {
          console.log(`plugin "${plugin}" generator.js error`);
        } //----------------------//
        // TODO : check block and generator must eq
        plugins[blockFile] = {
          dir: dir,
          file: blockFile,
          blocks: blocks,
          generators: generators,
        };
        console.log(
          `plugin "${blockFile}" found ${blocks.length} block${
            blocks.length > 1 ? "s" : ""
          }`
        );
      }
    });
  }
  return plugins;
};

const listKidBrightPlugin = function (dir) {
  let plugins = {};
  let catPlugins = fs.readdirSync(dir);
  if (catPlugins.length > 0) {
    catPlugins.forEach((plugin) => {
      let fdir = `${dir}/${plugin}`;
      if (fs.lstatSync(fdir).isDirectory()) {
        // extract block definitions
        var blocks = [];
        var Blockly = {
          Blocks: [],
        };
        try {
          eval(fs.readFileSync(`${fdir}/blocks.js`, "utf8"));
          for (let i in Blockly.Blocks) {
            blocks.push(i);
          }
        } catch (e) {
          console.log(`plugin "${plugin}" blocks.js error`);
        } //----------------------//

        // extrack block generators
        var generators = [];
        var Blockly = {
          JavaScript: [],
        };
        try {
          eval(fs.readFileSync(`${fdir}/generators.js`, "utf8"));
          for (var i in Blockly.JavaScript) {
            generators.push(i);
          }
        } catch (e) {
          console.log(`plugin "${plugin}" generator.js error`);
        } //----------------------//
        // TODO : check block and generator must eq
        plugins[plugin] = {
          dir: fdir,
          file: "blocks.js",
          name: plugin,
          blocks: blocks,
          generators: generators,
        };
        console.log(
          `plugin "${plugin}" found ${blocks.length} block${
            blocks.length > 1 ? "s" : ""
          }`
        );
      }
    });
  }
  return plugins;
};

const listExamples = function (exampleDir) {
  let exampleInfo = [];
  if (fs.existsSync(exampleDir)) {
    let exampleFolders = fs.readdirSync(exampleDir);
    exampleFolders.forEach((folder) => {
      let targetDir = `${exampleDir}/${folder}`;
      if (fs.lstatSync(targetDir).isDirectory()) {
        let exampleContent = fs.readdirSync(targetDir);
        exampleInfo.push({
          folder: folder,
          dir: targetDir,
          files: exampleContent,
        });
      }
    });
  }
  return exampleInfo;
};
const listCategoryPlugins = function (pluginDir, boardInfo) {
  let categories = [];
  let allPlugin = {};
  if (fs.existsSync(pluginDir)) {
    let cats = fs.readdirSync(pluginDir);
    cats.forEach((cat) => {
      let dir = `${pluginDir}/${cat}`;
      if (!fs.lstatSync(dir).isDirectory()) {
        return;
      }
      //------- load kidbright plugins -------//
      let pluginContents = fs.readdirSync(dir, { withFileTypes: true });
      let kbPluginInfoFile = pluginContents.find(
        (el) =>
          el.isFile() && el.name.endsWith(".json") && el.name !== "library.json"
      );
      if (kbPluginInfoFile && boardInfo.name === "kidbright") {
        let kbPluginInfoFileFull = `${dir}/${kbPluginInfoFile.name}`;
        let catInfoFile = JSON.parse(
          fs.readFileSync(kbPluginInfoFileFull, "utf8")
        );
        let blockPlugins = listKidBrightPlugin(dir);
        let incDirectory = pluginContents.filter((el) => el.isDirectory());
        categories.push({
          directory: dir,
          dirName: cat,
          plugins: blockPlugins,
          category: catInfoFile,
          sourceIncludeDir: incDirectory,
        });
        Object.assign(allPlugin, blockPlugins);
        //------- load normal plugins ---------//
      } else if (boardInfo.name !== "kidbright") {
        let pluginInfo = null;
        let infoFile = `${dir}/library.json`;
        let arduinoInfoFile = `${dir}/library.properties`;
        if (fs.existsSync(infoFile)) {
          pluginInfo = JSON.parse(fs.readFileSync(infoFile, "utf8"));
          if ("frameworks" in pluginInfo && "platforms" in pluginInfo) {
            //this is platformIO config file
            if (pluginInfo.frameworks === "arduino") {
              if (pluginInfo.platforms === "*") {
                pluginInfo.platform = ["*"];
              }
              if (
                typeof pluginInfo.platforms === "object" &&
                pluginInfo.platforms.includes("espressif32")
              ) {
                pluginInfo.platform = ["arduino-esp32"];
              }
            }
            if (pluginInfo.repository && pluginInfo.repository.type === "git") {
              pluginInfo["git"] = pluginInfo.repository.url
                .replace(".git", "/")
                .trim();
            } else {
              return; //this plugin cannot update
            }
            if (pluginInfo.authors) {
              pluginInfo["author"] = pluginInfo.authors.name;
            }
            pluginInfo["title"] = pluginInfo["name"];
            pluginInfo["name"] = pluginInfo["name"].replace(/\s/g, "-").trim();
          }
        } else if (fs.existsSync(arduinoInfoFile)) {
          pluginInfo = decodeArduinoLibraryConfig(arduinoInfoFile);
          if ("url" in pluginInfo) {
            pluginInfo["git"] = pluginInfo.url;
          } else {
            return; //reject
          }
          pluginInfo.title = pluginInfo.name;
          pluginInfo.name = pluginInfo.name.replace(/\s/g, "-").trim();
          pluginInfo.description = pluginInfo.sentence;
          pluginInfo.platform = pluginInfo.architectures;
        } else {
          return; //there are no info file in this library.
        }
        //---------- rejection other board platform ----------//
        if (boardInfo !== undefined && boardInfo.platform) {
          if (
            typeof pluginInfo.platform === "string" && //single param platform
            !pluginInfo.platform.includes(",") &&
            pluginInfo.platform !== boardInfo.platform &&
            pluginInfo.platform !== "*"
          ) {
            //any platform ? is that real!?
            return;
          } else if (
            typeof pluginInfo.platform === "string" && //string with comma
            pluginInfo.platform.includes(",")
          ) {
            let supportedPlugins = pluginInfo.platform
              .split(",")
              .map((el) => el.trim());
            if (!supportedPlugins.includes(boardInfo.platform)) {
              return;
            }
          } else if (pluginInfo.platform.constructor === Array) {
            //array of platform
            if (!pluginInfo.platform.includes(boardInfo.platform)) {
              return;
            }
          }
        }
        //---------- load plugin ----------//
        let srcDir = `${dir}/src`;
        let blockDir = `${dir}/blocks`;
        let exampleDir = `${dir}/examples`;

        let blockPlugins = {};
        let srcFile = [];
        let srcIncDir = dir;
        if (fs.existsSync(blockDir)) {
          blockPlugins = listPlugin(blockDir);
        }
        if (fs.existsSync(srcDir)) {
          srcFile = fs.readdirSync(srcDir);
          srcIncDir = srcDir;
        } else if (fs.readdirSync(dir).find((el) => el.endsWith(".h"))) {
          srcFile = fs.readdirSync(dir);
          srcIncDir = dir;
        }
        let exampleInfo = [];
        if (fs.existsSync(exampleDir)) {
          exampleInfo = listExamples(exampleDir);
        }
        categories.push({
          directory: dir,
          dirName: cat,
          sourceFile: srcFile,
          sourceIncludeDir: srcIncDir,
          plugins: blockPlugins,
          category: pluginInfo,
          examples: exampleInfo,
        });
        Object.assign(allPlugin, blockPlugins);
      }
    });
  }
  return { categories: categories, plugins: allPlugin };
};
//TODO : look for platform blocks

const loadPlugin = function (boardInfo) {
  if (
    (Object.entries(localPlugins).length === 0 &&
      localPlugins.constructor === Object) ||
    boardInfo.name !== localBoardName
  ) {
    // check empty object !!!
    //load mother platform
    //TODO : implement look up in mother of platform again
    //load from platform
    let platformPlugins = listCategoryPlugins(
      `${util.platformDir}/${boardInfo.platform}/plugin`,
      boardInfo
    );
    //load from board
    let boardPlugins = listCategoryPlugins(
      `${util.boardDir}/${boardInfo.name}/plugin`,
      boardInfo
    );
    //load global plugin
    let globalPlugins = listCategoryPlugins(util.pluginDir, boardInfo);
    //join all together
    let allPlugins = {};
    Object.assign(allPlugins, platformPlugins.plugins);
    Object.assign(allPlugins, boardPlugins.plugins);
    Object.assign(allPlugins, globalPlugins.plugins);
    let allPluginsCat = globalPlugins.categories.concat(
      platformPlugins.categories,
      boardPlugins.categories
    );
    localPlugins = {
      categories: allPluginsCat,
      plugins: allPlugins,
    };
  }
  return localPlugins;
};

const clearListedPlugin = function () {
  localPlugins = {};
};

const plugins = function (boardInfo) {
  let lpg = loadPlugin(boardInfo);
  return lpg.categories;
};

const listOnlinePlugin = function (query = {}) {
  const candidateUrls = [
    "https://princebot-kbide.sgp1.cdn.digitaloceanspaces.com/plugins.json",
    "https://www.princebot.co.th/downloads/kbide/plugins.json",
    `https://${REPO_OWNER}.github.io/${REPO_NAME}/plugins.json`,
    `https://raw.githubusercontent.com/${REPO_SLUG}/main/plugins.json`,
    `https://raw.githubusercontent.com/${REPO_SLUG}/master/plugins.json`,
    `https://cdn.jsdelivr.net/gh/${REPO_SLUG}@main/plugins.json`,
  ];

  const normalizeName = (text) =>
    String(text || "")
      .toLowerCase()
      .replace(/[\s_\-]/g, "")
      .trim();

  const normalizeVersion = (v) =>
    String(v || "")
      .toLowerCase()
      .replace(/^v/, "")
      .replace(/\s/g, "")
      .replace(/\./g, "")
      .trim();

  const normalizePayload = (raw) => {
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.plugins)) return raw.plugins;
    if (raw && Array.isArray(raw.items)) return raw.items;
    if (raw && raw.data && Array.isArray(raw.data)) return raw.data;
    throw new Error("invalid plugins payload");
  };

  const applyQuery = (plugins) => {
    let result = Array.isArray(plugins) ? plugins.slice() : [];
    const term =
      query &&
      query.filter &&
      query.filter.filter2 &&
      query.filter.filter2.title &&
      typeof query.filter.filter2.title.contains === "string"
        ? query.filter.filter2.title.contains.toLowerCase().trim()
        : "";
    if (term) {
      result = result.filter((p) => {
        const title = String(p.title || p.name || "").toLowerCase();
        const keywords = String(p.keywords || "").toLowerCase();
        return title.includes(term) || keywords.includes(term);
      });
    }

    const installedPluginsMap = {};
    const allInstalled =
      localPlugins && localPlugins.plugins
        ? Object.values(localPlugins.plugins)
        : [];
    allInstalled.forEach((p) => {
      const rawName =
        p.category && p.category.name
          ? p.category.name
          : p.name
          ? p.name
          : p.title
          ? p.title
          : "";
      const rawVersion =
        p.category && p.category.version
          ? p.category.version
          : p.version
          ? p.version
          : "";
      const name = normalizeName(rawName);
      const version = normalizeVersion(rawVersion);
      if (name && version) installedPluginsMap[name] = version;
    });
    result = result.filter((op) => {
      const name = normalizeName(op.name);
      const version = normalizeVersion(op.version);
      if (!name || !version) return true;
      const localVersion = installedPluginsMap[name];
      return !localVersion || localVersion !== version;
    });

    const limit = Math.max(
      1,
      Number(query && query.limit) || result.length || 1
    );
    const offsetRaw = Number(query && query.offset);
    const offset = Number.isFinite(offsetRaw) ? Math.max(0, offsetRaw) : 0;
    const pageRaw = Number(query && query.page);
    const page =
      Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
    const sliced = result.slice(offset, offset + limit);
    const nextOffset = offset + limit < result.length ? offset + limit : null;
    return {
      plugins: sliced,
      meta: { page, next_offset: nextOffset, total: result.length },
    };
  };

  return new Promise(async (resolve) => {
    let lastError = null;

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
        const rewrittenPlugins = (normalizePayload(raw) || []).map((row) => ({
          ...row,
          image: rewriteRepoUrl(row && row.image),
          download_url: rewriteRepoUrl(row && row.download_url),
          git: rewriteRepoUrl(row && row.git),
        }));
        return resolve(applyQuery(rewrittenPlugins));
      } catch (e) {
        lastError = e;
      }
    }

    console.warn(
      "[PluginManager] list online plugin error, fallback to empty list:",
      lastError && lastError.message ? lastError.message : String(lastError)
    );
    resolve({
      plugins: [],
      meta: {
        page:
          Number(query && query.page) > 0 ? Math.floor(Number(query.page)) : 1,
        next_offset: null,
        total: 0,
      },
    });
  });
};
const installOnlinePlugin = function (info, cb) {
  let targetDir = util.pluginDir;

  return new Promise((resolve, reject) => {
    let completed = false;
    const doneResolve = (value) => {
      if (completed) return;
      completed = true;
      resolve(value);
    };
    const doneReject = (error) => {
      if (completed) return;
      completed = true;
      reject(error);
    };
    let zipUrl = "";

    // ✅ ลองใช้ download_url ก่อน
    if (info.download_url && /^https?:\/\//.test(info.download_url)) {
      zipUrl = rewriteRepoUrl(info.download_url);
    } else if (info.git && /^https?:\/\//.test(info.git)) {
      zipUrl = `${rewriteRepoUrl(info.git).replace(
        /\/$/,
        ""
      )}/archive/HEAD.zip`;
    } else {
      return reject("❌ No valid download URL or git URL provided");
    }

    console.log("📥 Downloading plugin from:", zipUrl);

    const zipFile = os.tmpdir() + "/" + util.randomString(10) + ".zip";
    const file = fs.createWriteStream(zipFile);
    const req = request({
      url: zipUrl,
      followAllRedirects: true,
      followRedirect: true,
      timeout: 30000,
      headers: {
        "User-Agent": "KBIDE/2.0.0",
        Accept: "application/zip,application/octet-stream,*/*",
      },
    });
    let httpStatus = 0;

    progress(req, {
      throttle: 2000,
      delay: 1000,
    })
      .on("response", (res) => {
        httpStatus = Number((res && res.statusCode) || 0);
        if (httpStatus < 200 || httpStatus >= 300) {
          try {
            req.abort();
          } catch (_) {}
          doneReject(new Error(`HTTP ${httpStatus} (${zipUrl})`));
        }
      })
      .on("progress", (state) => {
        cb && cb({ process: "plugin", status: "DOWNLOAD", state: state });
      })
      .on("error", (err) => {
        doneReject(err);
      })
      .on("end", () => {
        // wait for file flush via writeStream "finish"
      })
      .pipe(file);

    file.on("error", (err) => {
      doneReject(err);
    });
    file.on("finish", () => {
      try {
        if (httpStatus < 200 || httpStatus >= 300) {
          doneReject(new Error(`HTTP ${httpStatus || 0} (${zipUrl})`));
          return;
        }
        const stat = fs.statSync(zipFile);
        if (!stat || stat.size < 4) {
          doneReject(new Error("Downloaded file is empty or too small."));
          return;
        }
        const fd = fs.openSync(zipFile, "r");
        try {
          const sig = Buffer.alloc(4);
          fs.readSync(fd, sig, 0, 4, 0);
          const isZip =
            (sig[0] === 0x50 && sig[1] === 0x4b && sig[2] === 0x03 && sig[3] === 0x04) ||
            (sig[0] === 0x50 && sig[1] === 0x4b && sig[2] === 0x05 && sig[3] === 0x06) ||
            (sig[0] === 0x50 && sig[1] === 0x4b && sig[2] === 0x07 && sig[3] === 0x08);
          if (!isZip) {
            doneReject(
              new Error(
                "Downloaded file is not a ZIP archive (PK signature missing)."
              )
            );
            return;
          }
        } finally {
          fs.closeSync(fd);
        }
        doneResolve(zipFile);
      } catch (e) {
        doneReject(e);
      }
    });
  })
    .then((zipFile) => {
      return util.unzip(zipFile, { dir: targetDir }, (p) => {
        cb && cb({ process: "plugin", status: "UNZIP", state: p });
      });
    })
    .then(() => true);
};

const removePlugin = function (pluginInfo, isBackupRemove = false) {
  return new Promise((resolve, reject) => {
    let target = pluginInfo.directory;
    if (isBackupRemove) {
      target += "-backup-plugin";
    }
    if (fs.existsSync(target)) {
      util.rmdirf(target);
      resolve();
    } else {
      reject("no directory");
    }
  });
};

const backupPlugin = function (pluginInfo) {
  return new Promise((resolve, reject) => {
    let target = pluginInfo.directory;
    if (target.endsWith("/")) {
      target = target.substring(0, target.length - 1);
    }
    let newer = `${target}-backup-plugin`;
    if (!fs.existsSync(target)) {
      reject("no directory");
    } else {
      fs.renameSync(target, newer);
      resolve();
    }
  });
};

const restorePlugin = function (pluginInfo) {
  return new Promise((resolve, reject) => {
    let target = pluginInfo.directory;
    if (target.endsWith("/")) {
      target = target.substring(0, target.length - 1);
    }
    let newer = `${target}-backup-plugin`;
    if (!fs.existsSync(newer)) {
      reject("no backup directory");
    } else {
      fs.renameSync(newer, target);
      resolve();
    }
  });
};

const publishPlugin = function (url) {
  return new Promise((resolve, reject) => {
    let json = null;
    if (!util.regex.isValidGithubUrl(url)) {
      reject("wrong github url format");
      return;
    }
    request_promise(
      url + "raw/master/library.json?random=" + util.randomString()
    ) //add randomstring prevent cached response
      .then((res) => {
        json = JSON.parse(res);
        if (json.name) {
          //search if existing
          let query = { filter: { name: { eq: json.name } } };
          return Vue.prototype.$db2
            .getItems("plugins", query)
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
        if (res) {
          delete json.homepage; //please use URL instead.
          json.status = "draft";
          json.board =
            json.board && json.board.includes(",")
              ? json.board.split(",").map((el) => el.toLowerCase().trim())
              : null;
          json.keywords =
            json.keywords && json.keywords.includes(",")
              ? json.keywords.split(",").map((el) => el.toLowerCase().trim())
              : [""];
          if (!json.category) {
            json.category = "Uncategorized";
          }
          Vue.prototype.$db_dev
            .createItem("plugins", json)
            .then((res) => {
              console.log(res);
              if (res) {
                resolve("submit your plugin success, please refresh again");
              } else {
                reject(
                  "Fail to add new plugin, please open console log to review."
                );
              }
            })
            .catch((err) => {
              console.log("Publish data failed : ");
              console.log(err);
              reject(err);
            });
        } else {
          reject("Existing plugin name or is not newest version");
        }
      })
      .catch((err) => {
        console.log("Plugin Publishing Error : ");
        console.log(err);
        reject(err);
      });
  });
};

export default {
  listPlugin,
  loadPlugin,
  plugins,
  listOnlinePlugin,
  installOnlinePlugin,
  clearListedPlugin,
  removePlugin,
  backupPlugin,
  restorePlugin,
  publishPlugin,
};
