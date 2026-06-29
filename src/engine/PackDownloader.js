/**
 * PackDownloader — ดาวน์โหลดและติดตั้ง KBIDE Extensions Pack
 * รองรับ resume download ผ่าน HTTP Range header
 * extract ไปที่ userData/kbide-extensions/
 *
 * NOTE: ใช้ ES module syntax (export) เพราะ webpack renderer target=web
 * ทำให้ exports CJS global ไม่ถูก inject
 *
 * NOTE: ใช้ window.require() แทน require() สำหรับ Node.js built-ins
 * เพราะ webpack แทน require() ด้วย __webpack_require__() ที่คืน polyfill ว่าง
 * แต่ใน Electron renderer nodeIntegration=true → window.require เป็น Node.js จริง
 */

// eslint-disable-next-line no-unused-vars
const _nreq = (m) => {
  if (typeof window !== "undefined" && typeof window.require === "function") {
    return window.require(m);
  }
  // fallback: test / main process (real require available)
  // eslint-disable-next-line no-eval
  return (0, eval)("require")(m);
};

const DO_SPACE_BASE = "https://princebot-kbide.sgp1.digitaloceanspaces.com";

export const REGISTRY_URL = `${DO_SPACE_BASE}/registry.json`;

export const STORAGE_KEY = {
  INSTALLED: "kbide.extpack.installed",
  DL_TEMP: "kbide.extpack.dl_temp",
  DL_BYTES: "kbide.extpack.dl_bytes",
  DL_TOTAL: "kbide.extpack.dl_total",
  DL_URL: "kbide.extpack.dl_url",
  PENDING_RESTART: "kbide.pendingPackUpdate",
};

// ─── extensionsDir ────────────────────────────────────────────────
export function getExtensionsDir() {
  const path = _nreq("path");
  const os = _nreq("os");
  try {
    const electron = _nreq("electron");
    const ipc = electron && electron.ipcRenderer;
    if (ipc) {
      const userData = ipc.sendSync("app-get-path", "userData");
      if (userData) return path.join(userData, "kbide-extensions");
    }
  } catch (_) {}
  return path.join(os.homedir(), ".kbide", "extensions");
}

// ─── platformsDir: ใช้โฟลเดอร์ที่ kbide.exe ถ้าเขียนได้ มิฉะนั้น fallback AppData ─────
export function getPlatformsExtractDir() {
  const path = _nreq("path");
  const fs = _nreq("fs");
  try {
    const isDev = typeof process !== "undefined" && process.env && process.env.NODE_ENV === "development";
    if (!isDev) {
      const electron = _nreq("electron");
      const ipc = electron && electron.ipcRenderer;
      if (ipc) {
        const exePath = ipc.sendSync("app-get-path", "exe");
        if (exePath) {
          const appDir = path.dirname(exePath);
          try {
            fs.accessSync(appDir, fs.constants.W_OK);
            return appDir;
          } catch (_) {}
        }
      }
    }
  } catch (_) {}
  return getExtensionsDir();
}

// ─── Registry ─────────────────────────────────────────────────────
export function fetchRegistry(url) {
  url = url || REGISTRY_URL;
  // In Electron renderer: use real Node.js https (bypasses CORS, reliable)
  // window.fetch() can fail silently due to Electron CORS restrictions
  if (typeof window !== "undefined" && typeof window.require === "function") {
    return new Promise((resolve, reject) => {
      const https = _nreq("https");
      const http = _nreq("http");
      const mod = url.startsWith("https") ? https : http;
      const req = mod.get(url, { timeout: 15000 }, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`registry fetch failed: HTTP ${res.statusCode}`));
          return;
        }
        let raw = "";
        res.on("data", (d) => (raw += d));
        res.on("end", () => {
          try { resolve(JSON.parse(raw)); }
          catch (e) { reject(new Error("registry JSON parse error: " + e.message)); }
        });
      });
      req.on("error", reject);
      req.on("timeout", function () { this.destroy(); reject(new Error("registry fetch timeout")); });
    });
  }
  // Browser / non-Electron fallback: window.fetch()
  if (typeof fetch !== "undefined") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    return fetch(url, { signal: controller.signal })
      .then((res) => {
        clearTimeout(timer);
        if (!res.ok) throw new Error(`registry fetch failed: HTTP ${res.status}`);
        return res.json();
      })
      .catch((err) => { clearTimeout(timer); throw err; });
  }
  // Node.js main process fallback
  return new Promise((resolve, reject) => {
    const https = _nreq("https");
    const http = _nreq("http");
    const mod = url.startsWith("https") ? https : http;
    const req = mod.get(url, { timeout: 15000 }, (res) => {
      if (res.statusCode !== 200) { reject(new Error(`registry fetch failed: HTTP ${res.statusCode}`)); return; }
      let raw = "";
      res.on("data", (d) => (raw += d));
      res.on("end", () => {
        try { resolve(JSON.parse(raw)); }
        catch (e) { reject(new Error("registry JSON parse error")); }
      });
    });
    req.on("error", reject);
    req.on("timeout", function () { this.destroy(); reject(new Error("registry fetch timeout")); });
  });
}

// ─── Installed info ───────────────────────────────────────────────
export function getInstalledInfo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY.INSTALLED);
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}

export function setInstalledInfo(info) {
  localStorage.setItem(STORAGE_KEY.INSTALLED, JSON.stringify(info));
}

export function isPendingRestart() {
  return localStorage.getItem(STORAGE_KEY.PENDING_RESTART) === "true";
}

// ─── Resume state ─────────────────────────────────────────────────
export function getSavedDownload() {
  try {
    return {
      tempPath: localStorage.getItem(STORAGE_KEY.DL_TEMP) || "",
      bytes: parseInt(localStorage.getItem(STORAGE_KEY.DL_BYTES) || "0", 10),
      total: parseInt(localStorage.getItem(STORAGE_KEY.DL_TOTAL) || "0", 10),
      url: localStorage.getItem(STORAGE_KEY.DL_URL) || "",
    };
  } catch (_) { return { tempPath: "", bytes: 0, total: 0, url: "" }; }
}

function saveDlState(tempPath, bytes, total, url) {
  localStorage.setItem(STORAGE_KEY.DL_TEMP, tempPath);
  localStorage.setItem(STORAGE_KEY.DL_BYTES, String(bytes));
  localStorage.setItem(STORAGE_KEY.DL_TOTAL, String(total));
  localStorage.setItem(STORAGE_KEY.DL_URL, url);
}

function clearDlState() {
  Object.values(STORAGE_KEY).forEach((k) => {
    if (k !== STORAGE_KEY.INSTALLED && k !== STORAGE_KEY.PENDING_RESTART) {
      localStorage.removeItem(k);
    }
  });
}

// ─── Download with resume ─────────────────────────────────────────
export function downloadPack(url, onProgress, signal) {
  const path = _nreq("path");
  const fs = _nreq("fs");
  const os = _nreq("os");
  const https = _nreq("https");
  const http = _nreq("http");
  const saved = getSavedDownload();
  return new Promise((resolve, reject) => {
    const canResume = saved.url === url && saved.tempPath && saved.bytes > 0;
    let tempPath = canResume
      ? saved.tempPath
      : path.join(os.tmpdir(), `kbide-ext-${Date.now()}.zip`);
    let startByte = canResume ? saved.bytes : 0;

    const mod = url.startsWith("https") ? https : http;
    const headers = startByte > 0 ? { Range: `bytes=${startByte}-` } : {};

    const req = mod.get(url, { headers, timeout: 60000 }, (res) => {
      const isPartial = res.statusCode === 206;
      const isOk = res.statusCode === 200;
      if (!isPartial && !isOk) { reject(new Error(`HTTP ${res.statusCode}`)); return; }

      if (isOk && startByte > 0) {
        startByte = 0;
        try { fs.unlinkSync(tempPath); } catch (_) {}
        tempPath = path.join(os.tmpdir(), `kbide-ext-${Date.now()}.zip`);
      }

      const contentLength = parseInt(
        res.headers["content-range"]
          ? res.headers["content-range"].split("/")[1]
          : res.headers["content-length"] || "0",
        10
      );
      const totalBytes = contentLength > 0 ? contentLength : saved.total || contentLength;
      saveDlState(tempPath, startByte, totalBytes, url);

      const fileStream = fs.createWriteStream(tempPath, { flags: startByte > 0 ? "a" : "w" });
      let downloaded = startByte;
      let lastTime = Date.now();
      let lastBytes = startByte;
      let speedBps = 0;

      res.on("data", (chunk) => {
        if (signal && signal.cancelled) { req.destroy(); fileStream.destroy(); reject(new Error("cancelled")); return; }
        fileStream.write(chunk);
        downloaded += chunk.length;
        saveDlState(tempPath, downloaded, totalBytes, url);
        const now = Date.now();
        const elapsed = (now - lastTime) / 1000;
        if (elapsed >= 0.5) { speedBps = (downloaded - lastBytes) / elapsed; lastTime = now; lastBytes = downloaded; }
        const etaSec = speedBps > 0 ? Math.round((totalBytes - downloaded) / speedBps) : 0;
        if (onProgress) onProgress({ downloaded, total: totalBytes, speed: speedBps, etaSec });
      });

      res.on("end", () => { fileStream.end(() => { clearDlState(); resolve(tempPath); }); });
      res.on("error", (e) => { fileStream.destroy(); reject(e); });
    });

    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("download timeout")); });
  });
}

// ─── Extract ──────────────────────────────────────────────────────
export function extractPack(zipPath, destDir, onProgress) {
  const fs = _nreq("fs");
  const path = _nreq("path");
  const yauzl = _nreq("yauzl");
  return new Promise((resolve, reject) => {
    yauzl.open(zipPath, { lazyEntries: true }, (err, zipfile) => {
      if (err) return reject(err);
      const total = zipfile.entryCount;
      let extracted = 0;
      try { fs.mkdirSync(destDir, { recursive: true }); } catch (_) {}
      let _logCount = 0;
      zipfile.readEntry();
      zipfile.on("entry", (entry) => {
        const parts = entry.fileName.split("/");
        const relPath = parts.length > 1 ? parts.slice(1).join("/") : entry.fileName;
        if (_logCount < 5) { console.log("[extractPack] entry:", entry.fileName, "→", relPath, "→", path.join(destDir, relPath || "(skip)")); _logCount++; }
        if (!relPath) { zipfile.readEntry(); return; }
        const fullPath = path.join(destDir, relPath);
        if (/\/$/.test(entry.fileName)) {
          try { fs.mkdirSync(fullPath, { recursive: true }); } catch (_) {}
          extracted++;
          if (onProgress) onProgress({ extracted, total });
          zipfile.readEntry();
        } else {
          try { fs.mkdirSync(path.dirname(fullPath), { recursive: true }); } catch (_) {}
          zipfile.openReadStream(entry, (streamErr, readStream) => {
            if (streamErr) return reject(streamErr);
            const writeStream = fs.createWriteStream(fullPath);
            readStream.pipe(writeStream);
            writeStream.on("finish", () => { extracted++; if (onProgress) onProgress({ extracted, total }); zipfile.readEntry(); });
            writeStream.on("error", reject);
          });
        }
      });
      zipfile.on("end", () => { try { fs.unlinkSync(zipPath); } catch (_) {} resolve(); });
      zipfile.on("error", reject);
    });
  });
}

// ─── Install flow ─────────────────────────────────────────────────
export async function installPack(packInfo, callbacks, signal) {
  callbacks = callbacks || {};
  signal = signal || {};
  const { onDownloadProgress, onExtractProgress, onDone, onError } = callbacks;
  const extDir = getExtensionsDir();
  try {
    const zipPath = await downloadPack(packInfo.url, onDownloadProgress, signal);
    if (signal.cancelled) return;
    await extractPack(zipPath, extDir, onExtractProgress);
    setInstalledInfo({ version: packInfo.version, installedAt: new Date().toISOString(), extDir });
    localStorage.setItem(STORAGE_KEY.PENDING_RESTART, "true");
    if (onDone) onDone();
  } catch (err) {
    if (signal.cancelled) return;
    if (onError) onError(err);
  }
}

// ─── Cancel ───────────────────────────────────────────────────────
export function cancelDownload(signal) {
  if (signal) signal.cancelled = true;
}

// ─── Per-platform install tracking ───────────────────────────────
const PLATFORM_PREFIX = "kbide.platform.installed.";
const PLATFORM_PENDING_PREFIX = "kbide.platform.pending.";

export function getInstalledPlatforms() {
  const result = {};
  // localStorage เป็น source of truth — เฉพาะ platform ที่ user กด install เท่านั้น
  // (bundled platforms ไม่มี key นี้ จะถูก handle โดย _initBundledSet() แยกต่างหาก)
  try {
    const fs = _nreq("fs");
    const path = _nreq("path");
    const platDir = path.join(getPlatformsExtractDir(), "platforms");
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(PLATFORM_PREFIX)) continue;
      const id = key.slice(PLATFORM_PREFIX.length);
      try {
        const dirExists = fs.existsSync(path.join(platDir, id));
        if (dirExists) {
          try { result[id] = JSON.parse(localStorage.getItem(key)); } catch (_) { result[id] = {}; }
        }
        // ไม่ลบ key ถ้าโฟลเดอร์ไม่เจอ — อาจเป็นสาเหตุชั่วคราว เช่น Antivirus สแกน
        // หรือ disk write ยังไม่เสร็จหลัง extract การลบ key ถาวรทำให้ต้อง install ใหม่ทั้งหมด
        // key จะถูกลบโดย removePlatform() เมื่อ user กด Remove เท่านั้น
      } catch (_) {
        try { result[id] = JSON.parse(localStorage.getItem(key)); } catch (__) { result[id] = {}; }
      }
    }
  } catch (_) {}
  return result;
}

export function setInstalledPlatform(id, info) {
  localStorage.setItem(PLATFORM_PREFIX + id, JSON.stringify(info));
}

export function isPlatformPendingRestart(id) {
  return localStorage.getItem(PLATFORM_PENDING_PREFIX + id) === "true";
}

export function clearPlatformPending(id) {
  localStorage.removeItem(PLATFORM_PENDING_PREFIX + id);
}

export function removePlatform(id) {
  try {
    const fs = _nreq("fs");
    const path = _nreq("path");
    const platDir = path.join(getPlatformsExtractDir(), "platforms", id);
    if (fs.existsSync(platDir)) {
      fs.rmSync(platDir, { recursive: true, force: true });
    }
  } catch (_) {}
  try { localStorage.removeItem(PLATFORM_PREFIX + id); } catch (_) {}
}

// ─── Install individual platform ──────────────────────────────────
// opts.bundledPlatformsDir: path to app's built-in platforms/ dir
//   → after extraction, creates Windows junctions so that
//     platformDir getter finds both bundled + downloaded platforms
export async function installPlatform(platformInfo, callbacks, signal, opts) {
  callbacks = callbacks || {};
  signal = signal || {};
  opts = opts || {};
  const { onDownloadProgress, onExtractProgress, onDone, onError } = callbacks;
  const baseDir = getPlatformsExtractDir();
  const path = _nreq("path");
  // zip root = <id>/ → strip หนึ่งชั้น → ให้ extract ตรงไปที่ platforms/<id>/
  const extDir = path.join(baseDir, "platforms", platformInfo.id);
  console.log("[installPlatform] extracting to:", extDir);
  try {
    const zipPath = await downloadPack(platformInfo.url, onDownloadProgress, signal);
    if (signal.cancelled) return;
    await extractPack(zipPath, extDir, onExtractProgress);

    // Ensure bundled platforms are accessible under extensionsDir/platforms/
    // via Windows directory junctions (no admin rights needed)
    if (opts.bundledPlatformsDir) {
      try {
        const fs = _nreq("fs");
        const path = _nreq("path");
        const extPlatDir = path.join(extDir, "platforms");
        const bundledDir = opts.bundledPlatformsDir;
        if (fs.existsSync(bundledDir)) {
          fs.readdirSync(bundledDir).forEach((name) => {
            if (name.startsWith(".") || name === "DO_NOT_REMOVE_FOLDER_HERE") return;
            const junctionPath = path.join(extPlatDir, name);
            if (!fs.existsSync(junctionPath)) {
              const src = path.join(bundledDir, name);
              if (fs.existsSync(src)) {
                try { fs.symlinkSync(src, junctionPath, "junction"); } catch (_) {}
              }
            }
          });
        }
      } catch (_) {}
    }

    setInstalledPlatform(platformInfo.id, {
      version: platformInfo.version,
      installedAt: new Date().toISOString(),
      extDir,
    });
    localStorage.setItem(PLATFORM_PENDING_PREFIX + platformInfo.id, "true");
    if (onDone) onDone();
  } catch (err) {
    if (signal.cancelled) return;
    if (onError) onError(err);
  }
}