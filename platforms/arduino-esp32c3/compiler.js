const util = require("util");
const fs = require("fs");
const path = require("path");
const os = require("os");

const execPromise = util.promisify(require("child_process").exec);
const engine = Vue.prototype.$engine;
const {default: PQueue} = engine.util.requireFunc('p-queue');
const crypto = require("crypto");
const GB = Vue.prototype.$global;
const mkdirp = engine.util.requireFunc("mkdirp");

// Use CPU count (clamped) to speed up first builds without overwhelming the host.
const DEFAULT_CONCURRENCY = (() => {
  const cores = (os.cpus && os.cpus().length) ? os.cpus().length : 8;
  return Math.max(4, Math.min(16, cores));
})();

//---- setup dir and config ----//
var platformName = "arduino-esp32c3";
var motherPlatform = "esp-idf";

var motherPlatformDir = `${engine.util.platformDir}/${motherPlatform}`;
var platformDir = `${engine.util.platformDir}/${platformName}`;
var toolDir = `${motherPlatformDir}/tools`;
//---- idf platform ----//
const idf = require(`${motherPlatformDir}/compiler`);

const log = msg => {
  console.log(`[arduino-esp32c3] : ${msg}`);
  GB.$emit("compile-log",`[arduino-esp32c3] : ${msg}`);
};

const ospath = function(p) {
  if (process.platform == "win32") {
    return p.replace(/\//g, "\\");
  }
  return p;
};

function esptool() {
  if (process.platform == "win32") {
    return `${toolDir}/esptool.exe`;
  } else if (process.platform == "darwin") {
    return `${toolDir}/esptool`;
  }
  return `${toolDir}/esptool.py`;
}

function esptoolPy() {
  const wrapper = `${toolDir}/esptool_wrapper.py`;
  if (fs.existsSync(wrapper)) {
    return wrapper;
  }
  const modernScript = `${toolDir}/esptool_py/esptool.py`;
  if (fs.existsSync(modernScript)) {
    return modernScript;
  }
  return `${toolDir}/esptool.py`;
}

const FORCE_PYTHON_ESPTOOL = String(process.env.KBIDE_FORCE_PYTHON_ESPTOOL || "").trim().toLowerCase() === "1";
const CHIPS_REQUIRING_PYTHON = new Set([
  "esp32c2",
  "esp32c3",
  "esp32c5",
  "esp32c6",
  "esp32c61",
  "esp32c51",
  "esp32s2",
  "esp32s3",
  "esp32h2",
  "esp32h4",
  "esp32p4",
]);

function needsPythonForChip(chip) {
  if (!chip) {
    return FORCE_PYTHON_ESPTOOL;
  }
  const normalized = String(chip).trim().toLowerCase();
  if (!normalized) {
    return FORCE_PYTHON_ESPTOOL;
  }
  return FORCE_PYTHON_ESPTOOL || CHIPS_REQUIRING_PYTHON.has(normalized);
}

function resolvePythonExecutable() {
  const portable = path.join(toolDir, "python-portable", process.platform === "win32" ? "python.exe" : "bin/python3");
  if (fs.existsSync(portable)) {
    return portable;
  }
  const candidates = [];
  const envPython = (process.env.PYTHON || process.env.PYTHON3 || "").trim();
  if (envPython) {
    candidates.push(envPython);
  }
  if (process.platform === "win32") {
    candidates.push("python.exe", "python", "py");
  } else {
    candidates.push("python3", "python");
  }
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    if (candidate) {
      return candidate;
    }
  }
  return null;
}

function buildEsptoolCommand(args, options = {}) {
  const opts = Object.assign({}, options);
  const forcePython = Boolean(opts.forcePython);
  delete opts.forcePython;
  let executable = esptool();
  let finalArgs = Array.isArray(args) ? args.slice() : [];
  const exeLower = executable.toLowerCase();
  const needsWrapper = forcePython || exeLower.endsWith(".py");
  if (needsWrapper) {
    const pythonExe = resolvePythonExecutable();
    if (!pythonExe) {
      throw new Error("Python interpreter is required to run esptool.py but was not found in PATH. Please install Python 3 or set the PYTHON environment variable.");
    }
    const script = exeLower.endsWith(".py") ? executable : esptoolPy();
    finalArgs = [script].concat(finalArgs);
    executable = pythonExe;
    opts.forceRsp = false;
  }
  return buildCommand(executable, finalArgs, opts);
}

const getName = (file) => path.basename(file).split(".")[0];
function objectNameFor(file) {
  const normalized = file.replace(/\\/g, "/");
  const hash = crypto.createHash("md5").update(normalized).digest("hex").slice(0, 8);
  const base = path.basename(normalized, path.extname(normalized)).replace(/[^A-Za-z0-9_]+/g, "_") || "obj";
  return `${base}_${hash}.o`;
}

const exeExt = process.platform === "win32" ? ".exe" : "";
const FLAG_TOKENIZER = /"[^"]*"|'[^']*'|\S+/g;
const MAX_CMD_LENGTH = process.platform === "win32" ? 7900 : 0;

var G = {};
let platformConfigCache = null;
const profileCache = new Map();

function readJson(filePath) {
  let raw = fs.readFileSync(filePath, "utf8");
  if (raw.charCodeAt(0) === 0xFEFF) {
    raw = raw.slice(1);
  }
  return JSON.parse(raw);
}

function normalizeCompilerPath(p) {
  let str = String(p);
  if (process.platform === "win32") {
    str = str.replace(/\\/g, "/");
  }
  return str;
}

function quotePath(p) {
  const str = normalizeCompilerPath(p);
  if (!str.length) {
    return "";
  }
  if (/^".*"$/.test(str)) {
    return str;
  }
  return `"${str.replace(/"/g, '\\"')}"`;
}

function quoteArg(arg) {
  if (arg === undefined || arg === null) {
    return "";
  }
  const str = normalizeCompilerPath(arg).trim();
  if (!str.length) {
    return "";
  }
  if (/^".*"$/.test(str)) {
    return str;
  }
  if (/\s/.test(str)) {
    return `"${str.replace(/"/g, '\\"')}"`;
  }
  return str;
}

function buildCommand(executable, args, options = {}) {
  const filtered = [];
  for (let i = 0; i < args.length; i++) {
    const value = args[i];
    if (value === undefined || value === null) {
      continue;
    }
    const str = String(value);
    if (!str.trim()) {
      continue;
    }
    filtered.push(str);
  }
  const quoted = filtered.map(quoteArg);
  const baseCommand = `"${executable}" ${quoted.join(" ")}`.trim();
  const forceRsp = Boolean(options && options.forceRsp);
  let useRsp = forceRsp;
  if (!useRsp && MAX_CMD_LENGTH && baseCommand.length > MAX_CMD_LENGTH) {
    useRsp = true;
  }
  let command = baseCommand;
  let rspPath = null;
  if (useRsp) {
    rspPath = path.join(
        os.tmpdir(),
        `kbide-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.rsp`
    );
    fs.writeFileSync(rspPath, quoted.join(os.EOL), "utf8");
    command = `"${executable}" @"${rspPath}"`;
  }
  return {cmd: command, rsp: rspPath};
}

// Returns a build directory guaranteed to contain only ASCII chars.
// GCC toolchains on Windows cannot handle non-ASCII (Thai, CJK, etc.) in paths
// even when quoted. If boardDirectory is unsafe, redirect to C:\ProgramData\KBProIDE\build\
function getSafeBuildDir(boardDirectory, boardName) {
  const preferred = path.join(boardDirectory, 'build', boardName);
  if (!/[^\x00-\x7F]/.test(preferred)) {
    return preferred;
  }
  // boardDirectory (or its parents) contains non-ASCII — use ProgramData instead.
  // C:\ProgramData is a system path that never contains username components.
  const base = process.env.PROGRAMDATA || process.env.ALLUSERSPROFILE || 'C:\\ProgramData';
  const crypto = require('crypto');
  // Use a short hash of boardDirectory so different boards get different dirs
  const hash = crypto.createHash('sha1').update(boardDirectory).digest('hex').slice(0, 10);
  return path.join(base, 'KBProIDE', 'build', hash, boardName);
}

function cleanupTempFiles(files) {
  if (!files || !files.length) {
    return;
  }
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file) {
      continue;
    }
    try {
      fs.unlinkSync(file);
    } catch (e) {
      // ignore cleanup errors
    }
  }
  files.length = 0;
}

function loadPlatformConfig() {
  if (!platformConfigCache) {
    platformConfigCache = readJson(`${platformDir}/context.json`);
  }
  return platformConfigCache || {};
}

function resolveProfilesDir(config) {
  const profilesCfg = (config && config.profiles) ? config.profiles : {};
  const rawPath = (typeof profilesCfg.path === "string" && profilesCfg.path.trim()) ?
      profilesCfg.path : "./profiles";
  const substituted = substitutePlaceholders(rawPath, {
    platform: platformDir,
    mother: motherPlatformDir,
  });
  return path.isAbsolute(substituted) ? substituted : path.resolve(platformDir, substituted);
}

function normalizeProfileName(name, fallback) {
  const value = (name || fallback || "").toString().trim();
  return value ? value.toLowerCase() : "";
}

function substitutePlaceholders(input, replacements) {
  if (typeof input !== "string") {
    return input;
  }
  return input.replace(/\{(\w+)\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(replacements, key) && replacements[key] !== undefined) {
      return replacements[key];
    }
    return match;
  });
}

function substituteArray(values, replacements) {
  if (!Array.isArray(values)) {
    return [];
  }
  return values.map(value => substitutePlaceholders(value, replacements));
}

function resolveFilePath(spec, replacements) {
  if (!spec) {
    return null;
  }
  const substituted = substitutePlaceholders(spec, replacements);
  if (!substituted) {
    return null;
  }
  return path.isAbsolute(substituted) ? substituted : path.resolve(platformDir, substituted);
}

function splitFlags(str) {
  if (!str) {
    return [];
  }
  const tokens = [];
  String(str).replace(FLAG_TOKENIZER, match => {
    tokens.push(match);
    return match;
  });
  return tokens;
}

function loadFlagTokens(spec, replacements) {
  if (!spec) {
    return [];
  }
  if (Array.isArray(spec)) {
    const tokens = [];
    for (let i = 0; i < spec.length; i++) {
      const substituted = substitutePlaceholders(spec[i], replacements);
      const parts = splitFlags(substituted);
      for (let j = 0; j < parts.length; j++) {
        tokens.push(parts[j]);
      }
    }
    return tokens;
  }
  const filePath = resolveFilePath(spec, replacements);
  if (!filePath || !fs.existsSync(filePath)) {
    return [];
  }
  const content = fs.readFileSync(filePath, "utf8");
  return splitFlags(content).map(token => substitutePlaceholders(token, replacements));
}

function unique(list) {
  return Array.from(new Set(list.filter(Boolean)));
}

function loadProfile(profileName) {
  const config = loadPlatformConfig();
  const profilesDir = resolveProfilesDir(config);
  const defaultProfileRaw = (config && config.profiles && config.profiles.default) ?
      config.profiles.default : "esp32";
  const defaultProfile = normalizeProfileName(defaultProfileRaw, "esp32") || "esp32";
  const desiredProfile = normalizeProfileName(profileName, defaultProfile) || defaultProfile;

  const attemptLoad = (name) => {
    const filePath = path.join(profilesDir, `${name}.json`);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    let stat = null;
    try {
      stat = fs.statSync(filePath);
    } catch (err) {
      return null;
    }
    const mtimeMs = stat && stat.mtimeMs ? stat.mtimeMs : 0;
    const cached = profileCache.get(filePath);
    if (!cached || cached.mtimeMs !== mtimeMs) {
      profileCache.set(filePath, {
        name,
        file: filePath,
        data: readJson(filePath),
        profilesDir,
        mtimeMs,
      });
    }
    return profileCache.get(filePath);
  };

  let profileInfo = attemptLoad(desiredProfile);
  if (!profileInfo && desiredProfile !== defaultProfile) {
    log(`Profile "${desiredProfile}" not found, falling back to "${defaultProfile}".`);
    profileInfo = attemptLoad(defaultProfile);
  }

  if (!profileInfo) {
    throw new Error(`No profile definition found (requested "${desiredProfile}")`);
  }
  return profileInfo;
}

function buildFlashDefaults(flashSpec, replacements, profileName) {
  const defaults = Object.assign({
    chip: profileName,
    mode: "dio",
    freq: "40m",
    size: "detect",
    app_offset: "0x10000",
  }, flashSpec || {});

  if (defaults.boot_app0) {
    defaults.boot_app0 = resolveFilePath(defaults.boot_app0, replacements);
  }
  if (defaults.bootloader) {
    defaults.bootloader = resolveFilePath(defaults.bootloader, replacements);
  }
  if (defaults.partitions) {
    defaults.partitions = resolveFilePath(defaults.partitions, replacements);
  }

  if (defaults.map && typeof defaults.map === "object") {
    const resolvedMap = {};
    Object.keys(defaults.map).forEach(address => {
      const value = resolveFilePath(defaults.map[address], replacements);
      if (value) {
        resolvedMap[address] = value;
      }
    });
    defaults.map = resolvedMap;
  }

  return defaults;
}

function resolveFlashMap(partitionOverride) {
  const replacements = G.replacements || {};
  const defaults = G.flashDefaults || {};

  if (partitionOverride && typeof partitionOverride === "object" && !Array.isArray(partitionOverride)) {
    const customMap = {};
    Object.keys(partitionOverride).forEach(address => {
      const rawSpec = partitionOverride[address];
      const resolved = resolveFilePath(rawSpec, replacements);
      if (resolved) {
        customMap[address] = resolved;
      }
    });
    return customMap;
  }

  const map = Object.assign({}, defaults.map || {});
  const ensureEntry = (addr, filePath) => {
    if (map[addr] || !filePath) {
      return;
    }
    const resolved = resolveFilePath(filePath, replacements);
    if (resolved) {
      map[addr] = resolved;
    }
  };

  ensureEntry("0xe000", defaults.boot_app0 || `${motherPlatformDir}/tools/partitions/boot_app0.bin`);
  ensureEntry("0x1000", defaults.bootloader);
  ensureEntry("0x8000", defaults.partitions || `${motherPlatformDir}/tools/partitions/default.bin`);

  const appOffset = defaults.app_offset || "0x10000";
  map[appOffset] = `${G.app_dir}/${G.board_name}.bin`;

  return map;
}

const setConfig = (context) => {
  const platformConfig = loadPlatformConfig();
  const boardDir = context.board_dir || context.process_dir || "";
  const boardContext = context.board_context || {};
  const requestedChip = context.board_chip || boardContext.chip || boardContext.chipId || boardContext.chip_id;
  const profileInfo = loadProfile(requestedChip);
  const profile = profileInfo.data || {};
  const profileName = profileInfo.name;

  const platformPathRaw = context.platform_dir || platformDir;
  const resolvedPlatformDir = (() => {
    try {
      return path.isAbsolute(platformPathRaw) ? platformPathRaw : path.resolve(platformPathRaw);
    } catch {
      return platformPathRaw || platformDir;
    }
  })();
  const resolvedBoardDir = (() => {
    try {
      return boardDir ? path.resolve(boardDir) : "";
    } catch {
      return boardDir;
    }
  })();

  const replacements = {
    platform: resolvedPlatformDir,
    mother: motherPlatformDir,
    board: resolvedBoardDir || boardDir,
    app: context.app_dir || "",
    profile: profileName,
  };

  const sdkConfig = profile.sdk || {};
  const sdkRootTemplate = sdkConfig.root || `{platform}/sdk/${profileName}`;
  let sdkRoot = substitutePlaceholders(sdkRootTemplate, replacements);
  sdkRoot = path.isAbsolute(sdkRoot) ? sdkRoot : path.resolve(sdkRoot);
  replacements.sdk = sdkRoot;

  const toolchain = profile.toolchain || {};
  const toolPrefix = toolchain.prefix || "xtensa-esp32-elf";
  const toolDirTemplate = toolchain.dir || `${motherPlatformDir}/tools/${toolPrefix}`;
  let toolDir = substitutePlaceholders(toolDirTemplate, replacements);
  toolDir = path.isAbsolute(toolDir) ? toolDir : path.resolve(toolDir);
  const binDirTemplate = toolchain.bin || path.join(toolDir, "bin");
  let binDir = substitutePlaceholders(binDirTemplate, replacements);
  binDir = path.isAbsolute(binDir) ? binDir : path.resolve(toolDir, binDir);

  const arBinary = toolchain.ar || `${toolPrefix}-ar`;
  const gccBinary = toolchain.gcc || `${toolPrefix}-gcc`;
  const cppBinary = toolchain.cpp || `${toolPrefix}-g++`;

  const flagSpec = profile.flags || {};
  const profileFlags = {
    defines: loadFlagTokens(flagSpec.defines, replacements),
    cflags: loadFlagTokens(flagSpec.cflags, replacements),
    cppflags: loadFlagTokens(flagSpec.cppflags || flagSpec.cflags, replacements),
    includes: loadFlagTokens(flagSpec.includes, replacements),
    ldflags: loadFlagTokens(flagSpec.ldflags, replacements),
    ldlibs: loadFlagTokens(flagSpec.ldlibs, replacements),
    lds: loadFlagTokens(flagSpec.lds, replacements),
  };

  const combinedCFlags = unique([].concat(profileFlags.defines, profileFlags.cflags));
  const combinedCppFlags = unique([].concat(profileFlags.defines, profileFlags.cppflags));
  // Preserve ordering/duplication (e.g. repeated '-u symbol') required by the linker.
  const hasModernSdkLayout = fs.existsSync(path.join(sdkRoot, "lib", "libesp_hw_support.a"));
  const ldSearchDirs = [];
  const candidateLdDirs = [];
  if (!hasModernSdkLayout) {
    candidateLdDirs.push(
        path.join(motherPlatformDir, "lib_legacy", "soc"),
        path.join(motherPlatformDir, "lib_legacy", profileName),
        path.join(motherPlatformDir, "lib_legacy"),
    );
  }
  candidateLdDirs.push(
      path.join(resolvedPlatformDir, "lib"),
      path.join(sdkRoot, "ld"),
      path.join(sdkRoot, "lib"),
  );
  const variantLdDirs = [
    "dio_qspi",
    "qio_qspi",
    "dio_opi",
    "qio_opi",
    "opi_opi",
  ];
  for (let i = 0; i < variantLdDirs.length; i++) {
    candidateLdDirs.push(path.join(sdkRoot, variantLdDirs[i]));
  }
  for (let i = 0; i < candidateLdDirs.length; i++) {
    const dir = candidateLdDirs[i];
    try {
      if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
        const normalized = `-L${normalizeCompilerPath(dir)}`;
        if (ldSearchDirs.indexOf(normalized) === -1) {
          ldSearchDirs.push(normalized);
        }
      }
    } catch (err) {
      // ignore missing dirs
    }
  }
  const combinedLdFlags = ldSearchDirs.concat(profileFlags.ldflags || [], profileFlags.lds || []);
  const combinedLdLibs = unique(profileFlags.ldlibs);
  const arduinoCoreLib = path.join(sdkRoot, "lib", "libarduino_esp32.a");
  if (profileName === "esp32") {
    if (fs.existsSync(arduinoCoreLib) && combinedLdLibs.indexOf("-larduino_esp32") === -1) {
      combinedLdLibs.push("-larduino_esp32");
    }
    const arduinoLibsLib = path.join(resolvedPlatformDir, "lib", "libarduino_esp32_libraries.a");
    if (fs.existsSync(arduinoLibsLib) && combinedLdLibs.indexOf("-larduino_esp32_libraries") === -1) {
      combinedLdLibs.push("-larduino_esp32_libraries");
    }
    const legacyEsp32Lib = path.join(motherPlatformDir, "lib_legacy", "esp32", "libesp32.a");
    if (!hasModernSdkLayout && fs.existsSync(legacyEsp32Lib) &&
        combinedLdLibs.indexOf("-lesp32") === -1) {
      combinedLdLibs.push("-lesp32");
    }
  }
  const includeTokens = Array.isArray(profileFlags.includes) ? profileFlags.includes : [];
  const resolvedIncludeSwitches = [];

  const resolveIncludeDir = (inputPath) => {
    if (!inputPath) {
      return null;
    }
    let cleaned = substitutePlaceholders(String(inputPath).replace(/^["']|["']$/g, ""), replacements);
    if (!cleaned) {
      return null;
    }
    if (path.isAbsolute(cleaned)) {
      return cleaned;
    }
    const relPath = cleaned.replace(/\//g, path.sep);
    const candidates = [
      path.join(sdkRoot, "include", relPath),
      path.join(sdkRoot, relPath),
      path.join(resolvedPlatformDir, relPath),
      path.join(toolDir, relPath),
      path.join(motherPlatformDir, relPath),
      path.join(motherPlatformDir, "tools", relPath),
    ];
    for (let idx = 0; idx < candidates.length; idx++) {
      if (fs.existsSync(candidates[idx])) {
        return candidates[idx];
      }
    }
    return path.join(sdkRoot, relPath);
  };
  const gatherSdkVariantIncludeDirs = () => {
    const result = [];
    if (!sdkRoot || !fs.existsSync(sdkRoot)) {
      return result;
    }
    const pushIfDir = (dirPath) => {
      if (!dirPath) {
        return;
      }
      try {
        const stat = fs.statSync(dirPath);
        if (stat && stat.isDirectory()) {
          result.push(dirPath);
        }
      } catch (e) {
        // ignore missing dirs
      }
    };
    if (fs.existsSync(path.join(sdkRoot, "sdkconfig.h"))) {
      pushIfDir(sdkRoot);
    }
    let entries = [];
    try {
      entries = fs.readdirSync(sdkRoot, {withFileTypes: true});
    } catch (err) {
      try {
        entries = fs.readdirSync(sdkRoot).map(name => ({name}));
      } catch (e) {
        entries = [];
      }
    }
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const name = entry && entry.name !== undefined ? entry.name : entry;
      if (!name || typeof name !== "string") {
        continue;
      }
      const includeDir = path.join(sdkRoot, name, "include");
      if (fs.existsSync(path.join(includeDir, "sdkconfig.h"))) {
        pushIfDir(includeDir);
      }
    }
    return result;
  };
  const gatherSdkComponentIncludeDirs = () => {
    const found = new Set();
    const includeDirs = [];
    const baseInclude = path.join(sdkRoot, "include");
    if (!fs.existsSync(baseInclude)) {
      return includeDirs;
    }
    const stack = [baseInclude];
    while (stack.length) {
      const current = stack.pop();
      let entries = [];
      try {
        entries = fs.readdirSync(current, {withFileTypes: true});
      } catch (err) {
        continue;
      }
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry || entry.name === undefined) {
          continue;
        }
        if (entry.isDirectory && entry.isDirectory()) {
          const childPath = path.join(current, entry.name);
          stack.push(childPath);
          if (entry.name === "include" && !found.has(childPath)) {
            found.add(childPath);
            includeDirs.push(childPath);
          }
        }
      }
    }
    return includeDirs;
  };

  for (let i = 0; i < includeTokens.length; i++) {
    let token = includeTokens[i];
    if (!token) {
      continue;
    }
    if (token === "-iwithprefixbefore") {
      const rel = includeTokens[i + 1];
      const resolvedDir = resolveIncludeDir(rel);
      if (resolvedDir) {
        resolvedIncludeSwitches.push(`-I${normalizeCompilerPath(resolvedDir)}`);
      }
      i++;
      continue;
    }
    if (token === "-I" || token === "-isystem") {
      const rel = includeTokens[i + 1];
      const resolvedDir = resolveIncludeDir(rel);
      if (resolvedDir) {
        if (token === "-isystem") {
          resolvedIncludeSwitches.push(`-isystem${normalizeCompilerPath(resolvedDir)}`);
        } else {
          resolvedIncludeSwitches.push(`-I${normalizeCompilerPath(resolvedDir)}`);
        }
      }
      i++;
      continue;
    }
    if (token.startsWith("-I")) {
      let dir = token.slice(2);
      const resolvedDir = resolveIncludeDir(dir);
      if (resolvedDir) {
        resolvedIncludeSwitches.push(`-I${normalizeCompilerPath(resolvedDir)}`);
      }
      continue;
    }
    if (token.startsWith("-isystem")) {
      let dir = token.slice("-isystem".length);
      const resolvedDir = resolveIncludeDir(dir);
      if (resolvedDir) {
        resolvedIncludeSwitches.push(`-isystem${normalizeCompilerPath(resolvedDir)}`);
      }
      continue;
    }
  }
  const componentIncludeDirs = gatherSdkComponentIncludeDirs();
  const commonIncludeDirs = [
    path.join(resolvedPlatformDir, "include"),
    path.join(sdkRoot, "include"),
  ]
      .concat(componentIncludeDirs)
      .concat(gatherSdkVariantIncludeDirs());
  const commonIncludeSwitches = unique(commonIncludeDirs.map(dir => `-I${normalizeCompilerPath(dir)}`).concat(resolvedIncludeSwitches));

  G = {
    board_name: context.board_name,
    app_dir: context.app_dir,
    process_dir: context.process_dir,
    board_dir: resolvedBoardDir || boardDir,
    platform_dir: resolvedPlatformDir,
    cb: context.cb || function() {},
    cflags: unique(commonIncludeSwitches.concat(combinedCFlags)),
    cpp_options: unique(commonIncludeSwitches.concat(combinedCppFlags)),
    ldflags: combinedLdFlags,
    ldlibflag: combinedLdLibs,
    profileName,
    profile,
    profileInfo,
    replacements,
    sdkRoot,
    tempFiles: [],
  };

  G.COMPILER_AR = path.join(binDir, arBinary + exeExt);
  G.COMPILER_GCC = path.join(binDir, gccBinary + exeExt);
  G.COMPILER_CPP = path.join(binDir, cppBinary + exeExt);

  G.ELF_FILE = path.join(G.app_dir, `${G.board_name}.elf`);
  G.BIN_FILE = path.join(G.app_dir, `${G.board_name}.bin`);
  G.ARCHIVE_FILE = path.join(G.app_dir, "libmain.a");

  G.flashDefaults = buildFlashDefaults(profile.flash || {}, replacements, profileName);

  log(`Using profile "${profileName}"`);
  const idfContext = Object.assign({}, context, {
    board_chip: profileName,
    profile_name: profileName,
    sdk_root: sdkRoot,
    replacements,
    flashDefaults: G.flashDefaults,
  });
  idf.setConfig(idfContext);
};

//=====================================//

function compile(rawCode, boardName, config, cb) {
  //=====setup======//
  let boardDirectory = `${GB.board.board_info.dir}`;
  let platformDirectory = (() => {
    try {
      if (G && G.platform_dir) {
        return G.platform_dir;
      }
      if (config && config.platform_dir) {
        return config.platform_dir;
      }
    } catch {}
    return platformDir;
  })();
  try {
    platformDirectory = path.resolve(platformDirectory);
  } catch {
    // ignore resolve errors, keep original string
  }
  let boardIncludeDir = `${boardDirectory}/include`;
  let platformIncludeDir = `${platformDirectory}/include`;
  let context = JSON.parse(fs.readFileSync(boardDirectory + "/context.json", "utf8"));

  log(`compiler.compile platformDir = ${platformDirectory}`);

  return new Promise((resolve, reject) => {
    //--- init ---//
    let codegen = null;
    if (fs.existsSync(`${boardDirectory}/codegen.js`)) {
      codegen = require(`${boardDirectory}/codegen.js`);
    } else {
      codegen = engine.util.requireFunc(`${platformDirectory}/codegen`);
    }
    log('>>> Generate Code ...');
    //---- inc folder ----//
    let app_dir = getSafeBuildDir(boardDirectory, boardName);
    let inc_src = [];
    let inc_switch = [];
    //--- step 1 load template and create full code ---//
    let sourceCode = null;
    let codeContext = null;
    if (config.isSourceCode) {
      sourceCode = rawCode;
      //searching all include to find matched used plugin file
      codeContext = {
        plugins_sources: [],
        plugins_includes_switch: [],
      };
      let pluginInfo = GB.plugin.pluginInfo;
      let incsRex = /#include\s*(?:\<|\")(.*?\.h)(?:\>|\")/gm;
      let m;
      while (m = incsRex.exec(sourceCode)) {
        let incFile = m[1].trim();
        //lookup plugin exist inc file and not added to compiled files.
        let includedPlugin = pluginInfo.categories.find(
          obj=>
            obj.sourceFile.includes(incFile) &&
            !codeContext.plugins_includes_switch.includes(obj.sourceIncludeDir)
        );
        if(includedPlugin){
          log("Include Plugin to compiler => " + includedPlugin.category.name);
          codeContext.plugins_includes_switch.push(includedPlugin.sourceIncludeDir);
          let cppFiles = includedPlugin.sourceFile
            .filter(el=>el.endsWith(".cpp") || el.endsWith(".c"))
            .map(el=>includedPlugin.sourceIncludeDir + "/" +el);
          codeContext.plugins_sources.push(...cppFiles);
        }
      }
    } else {
      let res = codegen.generate(rawCode);
      sourceCode = res.sourceCode;
      codeContext = res.codeContext;
    }
    //----- plugin file src ----//
    inc_src = inc_src.concat(codeContext.plugins_sources);
    inc_switch = inc_switch.concat(codeContext.plugins_includes_switch);
    // filter only unique file name (give priority to plugin first)
    // merge board include file
    inc_src = inc_src.concat(engine.util.walk(boardIncludeDir).filter(
      file =>
        (path.extname(file) === ".cpp" || path.extname(file) === ".c")
        && inc_src.find(el=>el.endsWith(path.basename(file))) == null
    ));
    // merge platform include file
    inc_src = inc_src.concat(engine.util.walk(platformIncludeDir).filter(
      file =>
        (path.extname(file) === ".cpp" || path.extname(file) === ".c")
        && inc_src.find(el=>el.endsWith(path.basename(file))) == null
    ));
    //------ clear build folder and create new one --------//
    const cleanEnvRaw = String(process.env.KBIDE_FORCE_CLEAN || "").trim().toLowerCase();
    const forceCleanEnv = cleanEnvRaw === "1" || cleanEnvRaw === "true";
    const disableCleanEnv = cleanEnvRaw === "0" || cleanEnvRaw === "false";
    // Clean only when board/platform changes, not on every build.
    // user_app.cpp is in alwaysRebuildBasenames so user code is always fresh.
    const boardSigFile = path.join(app_dir, ".board_sig");
    let appVersion = "";
    try {
      const installedFile = path.resolve(engine.util.platformDir, "..", "INSTALLED");
      appVersion = fs.readFileSync(installedFile, "utf8").trim();
    } catch {}
    const currentSig = `${boardName}|${boardDirectory}|${platformDirectory}|${appVersion}|${os.hostname()}`;
    let lastSig = "";
    try { lastSig = fs.readFileSync(boardSigFile, "utf8").trim(); } catch {}
    const boardChanged = currentSig !== lastSig;
    const shouldCleanBuildDir = forceCleanEnv || (!disableCleanEnv && boardChanged);
    if (!fs.existsSync(app_dir)) {
      mkdirp.sync(app_dir);
    } else if (shouldCleanBuildDir) {
      log(`Clean build dir => ${app_dir}`);
      engine.util.rmdirf(app_dir);
      mkdirp.sync(app_dir);
    }
    try { fs.writeFileSync(boardSigFile, currentSig, "utf8"); } catch {}
    G.forceRebuild = shouldCleanBuildDir;
    const seenSources = new Set(inc_src);
    const includeDirsSet = new Set(
        inc_switch.map(dir => {
          try { return path.resolve(dir); } catch { return dir; }
        }),
    );
    const addIncludeDir = (dir) => {
      if (!dir) return;
      let abs;
      try {
        abs = path.resolve(dir);
        if (!fs.existsSync(abs) || !fs.statSync(abs).isDirectory()) return;
      } catch {
        return;
      }
      if (!includeDirsSet.has(abs)) {
        includeDirsSet.add(abs);
        inc_switch.push(abs);
      }
    };
    const addSourcesFromDir = (dir, options = {}) => {
      if (!dir) return;
      let absDir;
      try {
        absDir = path.resolve(dir);
        if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) return;
      } catch {
        return;
      }
      const excludeNames = options.excludeNames || new Set();
      addIncludeDir(absDir);
      let files = [];
      try {
        files = engine.util.walk(absDir);
      } catch {
        return;
      }
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!/\.(c|cpp|S)$/i.test(file)) continue;
        const base = path.basename(file);
        if (excludeNames.has(base)) continue;
        if (!seenSources.has(file)) {
          seenSources.add(file);
          inc_src.push(file);
        }
        addIncludeDir(path.dirname(file));
      }
    };
    const coreDir = path.join(platformDirectory, "cores", "esp32");
    addSourcesFromDir(coreDir, { excludeNames: new Set() });
    const variantDir = path.join(platformDirectory, "variants", "esp32c3");
    addIncludeDir(variantDir);
    // collect all included header basenames from user + gathered sources
    const includeHeaders = (() => {
      const headers = new Set();
      const includeRegex = /#include\s*[<"]([^">]+)[">]/g;
      const scan = (text) => {
        if (!text) return;
        let m;
        while ((m = includeRegex.exec(text))) {
          const name = path.basename((m[1] || "").trim());
          if (name) headers.add(name);
        }
      };
      scan(sourceCode || "");
      for (let i = 0; i < inc_src.length; i++) {
        try {
          const txt = fs.readFileSync(inc_src[i], "utf8");
          scan(txt);
        } catch {
          // ignore read errors
        }
      }
      return headers;
    })();
    const librariesDir = path.join(platformDirectory, "libraries");
    // always include Wire headers/sources (I2C is common and may be transitively required)
    addSourcesFromDir(path.join(librariesDir, "Wire", "src"));
    // gather user includes to decide which libraries to compile
    const FORCE_ALL_LIBS = String(process.env.KBIDE_FORCE_ALL_LIBS || "").trim() === "1";
    const ALWAYS_LIBS = new Set(["Adafruit_BusIO", "Adafruit_UnifiedSensor", "Wire", "Network", "NetworkClientSecure", "WiFi", "WiFiClientSecure"]);
    const libraryMatches = (libRoot) => {
      if (FORCE_ALL_LIBS) return true;
      try {
        const srcDir = path.join(libRoot, "src");
        if (!fs.existsSync(srcDir) || !fs.statSync(srcDir).isDirectory()) return false;
        const files = engine.util.walk(srcDir);
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          if (!/\.(h|hpp)$/i.test(f)) continue;
          const base = path.basename(f);
          if (includeHeaders.has(base)) return true;
        }
      } catch {
        return false;
      }
      return false;
    };
    try {
      if (fs.existsSync(librariesDir)) {
        const libEntries = fs.readdirSync(librariesDir, { withFileTypes: true });
        for (let i = 0; i < libEntries.length; i++) {
          const entry = libEntries[i];
          if (!entry.isDirectory()) continue;
          const libRoot = path.join(librariesDir, entry.name);
          const srcDir = path.join(libRoot, "src");
          if (ALWAYS_LIBS.has(entry.name) || libraryMatches(libRoot)) {
            addSourcesFromDir(srcDir);
          } else {
            log(`Skip library (unused) => ${entry.name}`);
          }
        }
      }
    } catch {}
    //-----------------------------------------------------//
    fs.writeFileSync(`${app_dir}/user_app.cpp`, sourceCode, "utf8");
    //--- step 3 load variable and flags ---//
    const boardChip = (context.chip || context.board_chip || context.chip_id || "")
        .toString()
        .trim()
        .toLowerCase();
    //--- step 4 compile
    let contextBoard = {
      board_name: boardName,
      app_dir: app_dir,
      process_dir: boardDirectory,
      board_dir: boardDirectory,
      platform_dir: platformDirectory,
      board_chip: boardChip,
      board_context: context,
      cb,
    };

    inc_src.push(`${app_dir}/user_app.cpp`);
    setConfig(contextBoard);

    const replacements = Object.assign({}, G.replacements || {});
    replacements.board = replacements.board || boardDirectory;

    const cflags = substituteArray(context.cflags || [], replacements);
    const cppOptions = substituteArray(context.cpp_options || [], replacements);
    const ldflags = [];
    const ldflagsRaw = substituteArray(context.ldflags || [], replacements);
    for (let i = 0; i < ldflagsRaw.length; i++) {
      const tokens = splitFlags(ldflagsRaw[i]);
      if (tokens && tokens.length) {
        for (let j = 0; j < tokens.length; j++) {
          ldflags.push(tokens[j]);
        }
      }
    }
    const libflags = [];
    const libflagsRaw = substituteArray(context.libflags || [], replacements);
    for (let i = 0; i < libflagsRaw.length; i++) {
      const tokens = splitFlags(libflagsRaw[i]);
      if (tokens && tokens.length) {
        for (let j = 0; j < tokens.length; j++) {
          libflags.push(tokens[j]);
        }
      }
    }

    // collect all included header basenames from user source and existing source files
    // (moved earlier)

    engine.util.promiseTimeout(100).then(() => {
      return compileFiles(inc_src, cppOptions, cflags, inc_switch);
    }).then(() => {
      return archiveProgram(inc_src);
    }).then(() => {
      return linkObject(ldflags, libflags);
    }).then(() => {
      return createBin();
    }).then(() => {
      resolve();
    }).catch(msg => {
      log("error msg : " + msg);
      reject(msg);
    }).finally(() => {
      cleanupTempFiles(G.tempFiles || []);
    });
  });
}


//=====================================//

const compileFiles = function(sources, boardCppOptions, boardcflags,
                              plugins_includes_switch, concurrent = DEFAULT_CONCURRENCY) {
  log('>>> Compile Files ...');
  const queue = new PQueue({concurrency: concurrent});
  const forceCppCache = G.forceCppCache || (G.forceCppCache = new Map());
  const alwaysRebuildBasenames = new Set(["user_app.cpp", "sketch.cpp"]);
  const shouldForceCpp = (file) => {
    if (!file || typeof file !== "string") {
      return false;
    }
    if (!file.toLowerCase().endsWith(".c")) {
      return false;
    }
    let normalizedFile;
    try {
      normalizedFile = normalizeCompilerPath(path.resolve(file)).toLowerCase();
    } catch {
      normalizedFile = normalizeCompilerPath(file).toLowerCase();
    }
    const boardDir = G.board_dir ? (() => {
      try {
        return normalizeCompilerPath(path.resolve(G.board_dir)).toLowerCase();
      } catch {
        return normalizeCompilerPath(G.board_dir).toLowerCase();
      }
    })() : "";
    if (!boardDir) {
      return false;
    }
    if (forceCppCache.has(normalizedFile)) {
      return forceCppCache.get(normalizedFile);
    }
    let needsCpp = false;
    try {
      const fileContent = fs.readFileSync(file, "utf8");
      const includeRegex = /#\s*include\s*[<"]\s*Arduino\.h\s*[>"]/i;
      needsCpp = includeRegex.test(fileContent);
    } catch {
      needsCpp = false;
    }
    forceCppCache.set(normalizedFile, needsCpp);
    return needsCpp;
  };

  return new Promise(async (resolve, reject) => {
    const rspFiles = G.tempFiles || (G.tempFiles = []);
    const FORCE_REBUILD = String(process.env.KBIDE_FORCE_REBUILD || "").trim() === "1";
    const incremental = !(FORCE_REBUILD || G.forceRebuild);
    const tasks = [];
    let cflagsList = [].concat(G.cflags || [], boardcflags || []).filter(Boolean);
    let cppOptionsList = [].concat(G.cpp_options || [], boardCppOptions || []).filter(Boolean);
    const incSwitchList = [];
    for (let i = 0; i < plugins_includes_switch.length; i++) {
      const dir = plugins_includes_switch[i];
      if (!dir) {
        continue;
      }
      const trimmed = dir.toString().trim();
      if (!trimmed) {
        continue;
      }
      incSwitchList.push(`-I${quotePath(trimmed)}`);
    }
    const exec = async function(file, cmd) {
      try {
        log("Compiling => " + file);
        const {stdout, stderr} = await execPromise(ospath(cmd), {cwd: G.process_dir});
        const base = path.basename(file);
        if (!stderr) {
          log(`Compiled ... ${file} OK.`);
        } else {
          log(`Compiled... ${file} OK. (with warnings)`);
        }
        G.cb(`compiling... ${base} ok.`);
      } catch (e) {
        log("Compile Error : " + e);
        console.error(`[arduino-esp32c3].compiler.js catch something`, e.error);
        console.error(`[arduino-esp32c3].compiler.js >>> `, e);
        let _e = {
          file: file,
          error: e,
        };
        throw _e;
      }
    };
    for (let i = 0; i < sources.length; i++) {
      let file = sources[i];
      const objName = objectNameFor(file);
      const fn_obj = path.join(G.app_dir, objName);
      if (incremental) {
        const baseName = path.basename(file).toLowerCase();
        const shouldAlwaysRebuild = alwaysRebuildBasenames.has(baseName);
        if (shouldAlwaysRebuild) {
          // Always rebuild user source to avoid stale object false-pass.
        } else {
          try {
            const srcStat = fs.statSync(file);
            const objStat = fs.statSync(fn_obj);
            if (objStat.mtimeMs >= srcStat.mtimeMs) {
              log(`Skip (up-to-date) => ${file}`);
              continue;
            }
          } catch {
            // rebuild if stat fails or obj missing
          }
        }
      }
      const lowerFile = file.toLowerCase();
      const isCFile = lowerFile.endsWith(".c");
      const isAsmFile = lowerFile.endsWith(".s");
      let compiler;
      let compileArgs;
      if (isAsmFile) {
        compiler = G.COMPILER_GCC || G.COMPILER_CPP;
        compileArgs = [].concat(cflagsList, incSwitchList, ["-c", file, "-o", fn_obj]);
      } else if (isCFile && shouldForceCpp(file)) {
        compiler = G.COMPILER_CPP;
        compileArgs = [].concat(cppOptionsList, cflagsList, incSwitchList, ["-x", "c++", "-c", file, "-o", fn_obj]);
      } else if (isCFile) {
        compiler = G.COMPILER_GCC || G.COMPILER_CPP;
        compileArgs = [].concat(cflagsList, incSwitchList, ["-c", file, "-o", fn_obj]);
      } else {
        compiler = G.COMPILER_CPP;
        compileArgs = [].concat(cppOptionsList, cflagsList, incSwitchList, ["-c", file, "-o", fn_obj]);
      }
      const execInfo = buildCommand(compiler, compileArgs);
      if (execInfo.rsp) {
        rspFiles.push(execInfo.rsp);
      }
      const task = queue.add(async () => {
        await exec(file, execInfo.cmd);
      });
      tasks.push(task);
    }
    try {
      await Promise.all(tasks);
      await queue.onIdle();
      resolve();
    } catch (err) {
      reject(err);
    } finally {
      cleanupTempFiles(rspFiles);
    }
  });
};

const archiveProgram = function(sources) {
  log(`>>> Archiving ... ${G.ARCHIVE_FILE}`);
  G.cb(`archiving... ${path.basename(G.ARCHIVE_FILE)}`);
  const objs = sources.map(file => path.join(G.app_dir, objectNameFor(file)));
  const execInfo = buildCommand(G.COMPILER_AR, ['cru', G.ARCHIVE_FILE].concat(objs), {forceRsp: true});
  const rsp = execInfo.rsp;
  return execPromise(ospath(execInfo.cmd), {
    cwd: G.process_dir,
    maxBuffer: 1024 * 1024 * 10,
  }).finally(() => {
    if (rsp) {
      cleanupTempFiles([rsp]);
    }
  });
};

const linkObject = function(ldflags, extarnal_libflags) {
  log(`>>> Linking... ${G.ELF_FILE}`);
  G.cb(`linking... ${G.ELF_FILE}`);
  const ldFlagList = [].concat(G.ldflags || [], ldflags || []).filter(Boolean);
  const libFlagList = [].concat(G.ldlibflag || [], extarnal_libflags || []).filter(Boolean);
  const args = [].concat(
      ldFlagList,
      ["-Wl,--start-group"],
      libFlagList,
      [`-L${quotePath(G.app_dir)}`, "-lmain", "-lgcov", "-Wl,--end-group", "-Wl,-EL",
        "-o", G.ELF_FILE],
  );
  const execInfo = buildCommand(G.COMPILER_GCC, args, {forceRsp: true});
  const rsp = execInfo.rsp;
  return execPromise(ospath(execInfo.cmd), {
    cwd: G.process_dir,
    maxBuffer: 1024 * 1024 * 10,
  }).finally(() => {
    if (rsp) {
      cleanupTempFiles([rsp]);
    }
  });
};

const createBin = function() {
  const defaults = G.flashDefaults || {};
  const chip = defaults.chip || G.profileName || "esp32c3";
  const flashMode = defaults.mode || "dio";
  const flashFreq = defaults.freq || "40m";
  const flashSize = defaults.size || "detect";
  log(`>>> Creating bin image... ${G.BIN_FILE}`);
  const execInfo = buildEsptoolCommand([
    "--chip", chip,
    "elf2image",
    "--flash_mode", flashMode,
    "--flash_freq", flashFreq,
    "--flash_size", flashSize,
    "-o", G.BIN_FILE,
    G.ELF_FILE,
  ], {forceRsp: true, forcePython: needsPythonForChip(chip)});
  const rsp = execInfo.rsp;
  return execPromise(ospath(execInfo.cmd), {
    cwd: G.process_dir,
    maxBuffer: 1024 * 1024 * 10,
  }).finally(() => {
    if (rsp) {
      cleanupTempFiles([rsp]);
    }
  });
};

function flash(port, baudrate, stdio, partition, flash_mode = "dio",
               flash_freq = "40m") {
  const flashDefaults = G.flashDefaults || {};
  const flashChip = flashDefaults.chip || "esp32";
  const flashMode = flash_mode || flashDefaults.mode || "dio";
  const flashFreq = flash_freq || flashDefaults.freq || "40m";
  const flashSize = flashDefaults.size || "detect";

  baudrate = baudrate || 115200;
  const flashMap = resolveFlashMap(partition);
  const flashArgs = [
    "--chip", flashChip,
    "--port", port,
    "--baud", baudrate,
    "--before", "default_reset",
    "--after", "hard_reset",
    "write_flash",
    "-z",
    "--flash_mode", flashMode,
    "--flash_freq", flashFreq,
    "--flash_size", flashSize,
  ];
  Object.keys(flashMap).forEach(address => {
    flashArgs.push(address, flashMap[address]);
  });
  log(`Flashing ... ${G.app_dir}/${G.board_name}.bin`);
  const logStream = (label, data) => {
    if (!data) {
      return;
    }
    const trimmed = data.trim();
    if (!trimmed) {
      return;
    }
    trimmed.split(/\r?\n/).forEach(line => {
      log(`${label} ${line}`);
    });
  };
  const execInfo = buildEsptoolCommand(flashArgs, {
    forceRsp: true,
    forcePython: needsPythonForChip(flashChip),
  });
  const rsp = execInfo.rsp;
  return execPromise(ospath(execInfo.cmd), {
    cwd: G.process_dir,
    maxBuffer: 1024 * 1024 * 10,
  }).then(({stdout, stderr}) => {
    logStream("[esptool]", stdout);
    logStream("[esptool]", stderr);
  }).catch(err => {
    if (err) {
      logStream("[esptool]", err.stdout);
      logStream("[esptool]", err.stderr);
    }
    throw err;
  }).finally(() => {
    if (rsp) {
      cleanupTempFiles([rsp]);
    }
  });
}
//-------- heritance somefunction from esp-idf ----------//

let exp = {};
Object.assign(exp, idf);
Object.assign(exp,
              {
                compile,
                setConfig,
                archiveProgram,
                linkObject,
                compileFiles,
                createBin,
                flash,
              },
);

module.exports = exp;

