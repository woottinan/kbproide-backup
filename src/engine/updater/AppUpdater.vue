<template>
  <!-- app updater -->
  <v-dialog
    v-model="updateDialog"
    scrollable
    persistent
    max-width="560px"
    content-class="update-manager-dialog"
  >
    <v-card class="update-manager-card">
      <v-card-title>
        <span class="headline">Update Manager</span>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text class="update-manager-body">
        <template v-if="updateStatus === 'UPDATING'">
          <div class="upd-hud">
            <div class="upd-ring-wrap">
              <div class="upd-ring-glow"></div>
              <v-progress-circular
                class="upd-ring"
                :rotate="-90"
                :size="180"
                :width="10"
                :value="updateValue < 0 ? 0 : updateValue"
                :indeterminate="updateValue < 0"
                color="#1b6de0"
              >
                <div class="upd-ring-inner">
                  <span class="upd-percent">{{ updateValue > 0 ? updateValue : "..." }}</span>
                  <span class="upd-percent-sign" v-if="updateValue > 0">%</span>
                </div>
              </v-progress-circular>
            </div>
            <div class="upd-status-wrap">
              <div class="upd-status-bar">
                <span class="upd-status-dot"></span>
                <span class="upd-status-text">{{ updateText || "กำลังเตรียมข้อมูล..." }}</span>
              </div>
              <div class="upd-progress-track" v-if="updateValue > 0">
                <div class="upd-progress-fill" :style="{ width: updateValue + '%' }"></div>
              </div>
            </div>
          </div>
        </template>
        <template v-else-if="updateStatus === 'ERROR'">
          <div class="text-xs-center mt-3">
            <v-icon :size="200" color="red">fa-exclamation-triangle</v-icon>
          </div>
          <div class="text-xs-center mt-3">
            <span>{{ updateText }}</span>
          </div>
        </template>
        <template v-else>
          <div v-if="isAppSelectionMode" class="update-manager-content">
            <div
              v-if="updateOptions.length > 1"
              class="update-select-wrap"
            >
              <v-select
                v-model="selectedUpdateId"
                :items="updateOptions"
                item-text="label"
                item-value="id"
                label="Select version"
                solo
                flat
                dense
                hide-details
                class="update-version-select"
              />
            </div>

            <template v-if="selectedUpdate">
              <div class="update-version-row">
                <span class="update-version-label">Version</span>
                <span class="update-version-badge">{{ selectedUpdate.version }}</span>
                <template v-if="selectedUpdate.releaseDateText">
                  <span class="update-version-sep">·</span>
                  <span class="update-version-date">{{ selectedUpdate.releaseDateText }}</span>
                </template>
              </div>
              <div
                class="update-alert"
                :class="selectedUpdateCanAutoInstall ? 'update-alert--info' : 'update-alert--warn'"
                v-if="selectedUpdateRequiresManual"
              >
                <v-icon class="update-alert__icon" small>{{
                  selectedUpdateCanAutoInstall ? 'fa-download' : 'fa-external-link'
                }}</v-icon>
                <span>{{
                  selectedUpdateCanAutoInstall
                    ? "ระบบจะดาวน์โหลดและติดตั้งโปรแกรมโดยอัตโนมัติ"
                    : "เวอร์ชันนี้จะเปิดหน้าดาวน์โหลดในเว็บเบราว์เซอร์"
                }}</span>
              </div>
              <div
                class="update-note"
                v-html="selectedUpdate.descriptionHtml"
              ></div>
            </template>
            <template v-else>
              <p class="update-note">No update selected</p>
            </template>
          </div>
          <div v-else class="update-manager-content">
            <p
              v-html="
                update.description || update.info || 'New update available.'
              "
            ></p>
          </div>
        </template>
      </v-card-text>
      <v-card-actions
        v-if="updateStatus !== 'UPDATING'"
        class="update-manager-actions"
      >
        <div class="update-manager-actions__group">
          <v-btn
            class="update-manager-btn update-manager-btn--primary"
            depressed
            @click="updateApp"
          >
            {{ selectedUpdateActionLabel }}
          </v-btn>
          <v-btn
            class="update-manager-btn update-manager-btn--ghost"
            depressed
            @click="updateDialog = false"
            >Cancel</v-btn
          >
        </div>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <!-- end update -->
</template>

<script>
const fs = require("fs");
const path = require("path");
const os = require("os");
const http = require("http");
const https = require("https");
const { ipcRenderer, shell } = require("electron");
import util from "@/engine/utils";
import Updater from "@/engine/updater/DownloadAndExtract";

const GITHUB_RELEASE_APIS = [
  "https://api.github.com/repos/MakerAsia/KBProIDE/releases?per_page=30",
  "https://api.github.com/repos/woottinan/KBProIDE/releases?per_page=30",
];
const CUSTOM_APP_RELEASE_SOURCES = [
  "https://www.princebot.co.th/downloads.html",
];
const ENABLE_GITHUB_RELEASE_FALLBACK = false;

let mother = null;
export default {
  name: "app-updater",
  components: {},
  data() {
    return {
      updateDialog: false,
      update: {
        info: "",
        version: "",
        id: -1,
      },
      updateStatus: "IDLE",
      updateValue: 0,
      updateText: "",
      appDownloadStarted: false,
      currentAppVersion: "0.0.0",
      updateOptions: [],
      selectedUpdateId: null,
      updateMode: "single",
      autoUpdaterAvailable: false,
    };
  },
  created() {
    mother = this;
    mother.currentAppVersion = mother.getCurrentAppVersion();
    this.checkUpdate();
    this._onHelpUpdate = () => {
      mother.checkUpdate(true, true);
    };
    this._onUpdateState = (payload) => mother.onMainUpdaterState(payload || {});
    this._onUpdateProgress = (payload) =>
      mother.onMainUpdaterProgress(payload || {});
    this._onUpdateError = (payload) => mother.onMainUpdaterError(payload || {});

    ipcRenderer.on("help-update", this._onHelpUpdate);
    ipcRenderer.on("update:state", this._onUpdateState);
    ipcRenderer.on("update:progress", this._onUpdateProgress);
    ipcRenderer.on("update:error", this._onUpdateError);
  },
  mounted() {},
  destroyed() {
    if (this._onHelpUpdate) {
      ipcRenderer.removeListener("help-update", this._onHelpUpdate);
    }
    if (this._onUpdateState) {
      ipcRenderer.removeListener("update:state", this._onUpdateState);
    }
    if (this._onUpdateProgress) {
      ipcRenderer.removeListener("update:progress", this._onUpdateProgress);
    }
    if (this._onUpdateError) {
      ipcRenderer.removeListener("update:error", this._onUpdateError);
    }
  },
  computed: {
    isAppSelectionMode() {
      return this.updateMode === "app-select";
    },
    selectedUpdate() {
      if (
        !Array.isArray(this.updateOptions) ||
        this.updateOptions.length === 0
      ) {
        return null;
      }
      const selectedId = Number(this.selectedUpdateId);
      const found = this.updateOptions.find((x) => Number(x.id) === selectedId);
      return found || this.updateOptions[0] || null;
    },
    selectedUpdateRequiresManual() {
      if (!this.isAppSelectionMode) return false;
      const sel = this.selectedUpdate;
      if (!sel) return false;
      return !this.autoUpdaterAvailable || !sel.isLatest;
    },
    selectedUpdateCanAutoInstall() {
      if (!this.selectedUpdateRequiresManual) return false;
      const sel = this.selectedUpdate;
      if (!sel) return false;
      return this.canAutoInstallFromUrl(sel.archiveUrl);
    },
    selectedUpdateActionLabel() {
      if (!this.selectedUpdateRequiresManual) return "Update Selected Version";
      return this.selectedUpdateCanAutoInstall
        ? "Install Selected Version"
        : "Download Selected Version";
    },
  },
  methods: {
    isOnline() {
      return window.navigator.onLine;
    },
    ignoreUpdate(version) {
      mother.$global.setting.ignoreUpdateVersionID = version;
      //--tracking--//
      mother.$track
        .event("update", "ignore", {
          evLabel: "app_version_" + version,
          evValue: 1,
          clientID: mother.$track.clientID,
        })
        .catch((err) => {
          console.log(err);
        });
      mother.updateDialog = false;
    },
    onMainUpdaterState(payload) {
      const state = payload && payload.state ? String(payload.state) : "";
      if (!state) return;

      if (state === "downloaded") {
        if (!mother.appDownloadStarted) return;
        mother.updateValue = 100;
        mother.updateText = "Restarting ...";
        ipcRenderer.invoke("update:install").catch((err) => {
          mother.appDownloadStarted = false;
          mother.errorAndReset(err && err.message ? err.message : String(err));
        });
        return;
      }

      if (state === "not-available" && mother.appDownloadStarted) {
        mother.appDownloadStarted = false;
        mother.errorAndReset("No update available");
      }
    },
    onMainUpdaterProgress(payload) {
      if (!mother.appDownloadStarted) return;
      const percent = Number(payload && payload.percent);
      if (!Number.isNaN(percent)) {
        mother.updateValue = Math.max(0, Math.min(100, Math.round(percent)));
      }
      const transferred = Number(payload && payload.transferred) || 0;
      const total = Number(payload && payload.total) || 0;
      const bytesPerSecond = Number(payload && payload.bytesPerSecond) || 0;
      if (total > 0) {
        mother.updateText = `Downloading ${util.humanFileSize(
          transferred
        )} of ${util.humanFileSize(total)}, speed : ${util.humanFileSize(
          bytesPerSecond
        )}/s`;
      } else {
        mother.updateText = `Downloading ${util.humanFileSize(
          transferred
        )}, speed : ${util.humanFileSize(bytesPerSecond)}/s`;
      }
    },
    onMainUpdaterError(payload) {
      if (!mother.appDownloadStarted) return;
      mother.appDownloadStarted = false;
      mother.errorAndReset((payload && payload.error) || "app_updater_error");
    },
    progress(state) {
      if (state.size.total) {
        mother.updateValue = Math.round(state.percent * 100);
        mother.updateText = `Downloading ${util.humanFileSize(
          state.size.transferred
        )} of ${util.humanFileSize(
          state.size.total
        )}, speed : ${util.humanFileSize(state.speed)}/s`;
      } else {
        mother.updateText = `Downloading ${util.humanFileSize(
          state.size.transferred
        )} , speed : ${util.humanFileSize(state.speed)}/s`;
      }
    },
    onUnzip() {
      mother.updateText = "Unzip ... Please wait";
      mother.updateValue = -1;
    },
    errorAndReset(error) {
      mother.appDownloadStarted = false;
      mother.updateStatus = "ERROR";
      mother.updateText = error;
      setTimeout(() => {
        mother.updateStatus = "IDLE";
      }, 3000);
    },
    getCurrentAppVersion() {
      try {
        return String(ipcRenderer.sendSync("app-get-version") || "0.0.0");
      } catch (_) {
        return "0.0.0";
      }
    },
    normalizeVersionText(value) {
      return String(value || "")
        .trim()
        .replace(/^v/i, "")
        .replace(/^[^0-9]+/, "");
    },
    compareVersions(a, b) {
      const pa = this.normalizeVersionText(a)
        .split(/[^0-9]+/)
        .filter(Boolean)
        .map((x) => Number(x));
      const pb = this.normalizeVersionText(b)
        .split(/[^0-9]+/)
        .filter(Boolean)
        .map((x) => Number(x));
      const maxLen = Math.max(pa.length, pb.length);
      for (let i = 0; i < maxLen; i += 1) {
        const va = Number.isFinite(pa[i]) ? pa[i] : 0;
        const vb = Number.isFinite(pb[i]) ? pb[i] : 0;
        if (va > vb) return 1;
        if (va < vb) return -1;
      }
      return 0;
    },
    isVersionGreater(candidate, base) {
      return this.compareVersions(candidate, base) > 0;
    },
    toTypeArray(typeValue) {
      if (Array.isArray(typeValue)) {
        return typeValue.map((x) =>
          String(x || "")
            .trim()
            .toLowerCase()
        );
      }
      if (typeof typeValue === "string") {
        return typeValue
          .split(",")
          .map((x) =>
            String(x || "")
              .trim()
              .toLowerCase()
          )
          .filter(Boolean);
      }
      return [];
    },
    getArchiveSuffix() {
      const arch = require("os").arch();
      if (process.platform === "win32" && arch === "ia32") return "-win32.zip";
      if (process.platform === "win32" && arch === "x64") return "-win64.zip";
      if (process.platform === "darwin") return "-darwin.zip";
      if (process.platform === "linux") {
        if (arch.startsWith("armv7")) return "-linux-armv7.zip";
        if (arch.startsWith("arm64")) return "-linux-arm64.zip";
        return "-linux.zip";
      }
      return ".zip";
    },
    isArchiveFileUrl(target) {
      return /\.(zip|7z|exe|msi|dmg|pkg|tar|tar\.gz|tar\.xz|deb|rpm|appimage)(\?.*)?$/i.test(
        String(target || "").trim()
      );
    },
    getUrlFileExtension(targetUrl) {
      try {
        const parsed = new URL(String(targetUrl || "").trim());
        const base = path.basename(parsed.pathname || "").toLowerCase();
        const dotPos = base.lastIndexOf(".");
        if (dotPos < 0) return "";
        return base.slice(dotPos + 1);
      } catch (_) {
        return "";
      }
    },
    canAutoInstallFromUrl(targetUrl) {
      const urlText = String(targetUrl || "").trim();
      if (!/^https?:\/\//i.test(urlText)) return false;
      const ext = this.getUrlFileExtension(urlText);
      if (!ext) return false;

      if (process.platform === "win32") {
        return ext === "exe" || ext === "msi";
      }
      if (process.platform === "darwin") {
        return ext === "dmg" || ext === "pkg";
      }
      if (process.platform === "linux") {
        return ["appimage", "deb", "rpm", "run", "sh"].includes(ext);
      }
      return false;
    },
    decodeSafe(value) {
      try {
        return decodeURIComponent(String(value || ""));
      } catch (_) {
        return String(value || "");
      }
    },
    sanitizeFileName(fileName) {
      const safe = String(fileName || "").replace(/[<>:"/\\|?*]/g, "_");
      return safe || "kbide-installer.bin";
    },
    getInstallerFileName(targetUrl, fallbackVersion = "latest") {
      let derived = "";
      try {
        const parsed = new URL(String(targetUrl || "").trim());
        const fromPath = this.decodeSafe(path.basename(parsed.pathname || ""));
        derived = this.sanitizeFileName(fromPath);
      } catch (_) {
        derived = "";
      }
      if (derived && /\.[a-z0-9]+$/i.test(derived)) return derived;

      const ext =
        process.platform === "win32"
          ? "exe"
          : process.platform === "darwin"
          ? "dmg"
          : "bin";
      return `kbide-setup-v${fallbackVersion}.${ext}`;
    },
    getInstallerDownloadPath(targetUrl, fallbackVersion = "latest") {
      const baseDir = path.join(os.tmpdir(), "KBProIDE", "updates");
      if (!fs.existsSync(baseDir)) {
        fs.mkdirSync(baseDir, { recursive: true });
      }
      const fileName = this.getInstallerFileName(targetUrl, fallbackVersion);
      return path.join(baseDir, fileName);
    },
    downloadFileToPath(targetUrl, outputPath) {
      const progressTick = (transferred, total) => {
        if (total > 0) {
          mother.updateValue = Math.max(
            0,
            Math.min(100, Math.round((transferred / total) * 100))
          );
          mother.updateText = `Downloading installer ${util.humanFileSize(
            transferred
          )} of ${util.humanFileSize(total)}`;
        } else {
          mother.updateValue = -1;
          mother.updateText = `Downloading installer ${util.humanFileSize(
            transferred
          )}`;
        }
      };

      const startDownload = (urlValue, redirectCount = 0) =>
        new Promise((resolve, reject) => {
          if (redirectCount > 5) {
            reject(new Error("too_many_redirects"));
            return;
          }
          const httpClient = /^https:/i.test(urlValue) ? https : http;
          const req = httpClient.get(
            urlValue,
            {
              headers: {
                "User-Agent": "KBProIDE-Updater",
                Accept: "*/*",
              },
            },
            (res) => {
              const code = Number(res.statusCode || 0);
              if (
                [301, 302, 303, 307, 308].includes(code) &&
                res.headers &&
                res.headers.location
              ) {
                const nextUrl = new URL(
                  res.headers.location,
                  urlValue
                ).toString();
                res.resume();
                startDownload(nextUrl, redirectCount + 1)
                  .then(resolve)
                  .catch(reject);
                return;
              }
              if (code < 200 || code >= 300) {
                res.resume();
                reject(new Error(`download_failed_http_${code || "unknown"}`));
                return;
              }

              const total = Number(res.headers["content-length"] || 0) || 0;
              let transferred = 0;
              let settled = false;

              if (fs.existsSync(outputPath)) {
                try {
                  fs.unlinkSync(outputPath);
                } catch (_) {
                  // ignore
                }
              }

              const outStream = fs.createWriteStream(outputPath);
              const fail = (err) => {
                if (settled) return;
                settled = true;
                try {
                  outStream.destroy();
                } catch (_) {
                  // ignore
                }
                try {
                  if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                } catch (_) {
                  // ignore
                }
                reject(err);
              };

              outStream.on("error", fail);
              res.on("error", fail);
              res.on("data", (chunk) => {
                transferred += chunk.length;
                progressTick(transferred, total);
              });

              outStream.on("finish", () => {
                if (settled) return;
                settled = true;
                outStream.close(() => resolve(outputPath));
              });

              res.pipe(outStream);
            }
          );

          req.setTimeout(30000, () => {
            req.destroy(new Error("download_timeout"));
          });
          req.on("error", (err) => reject(err));
        });

      return startDownload(String(targetUrl || "").trim(), 0);
    },
    isManageHost(targetUrl) {
      try {
        const parsed = new URL(String(targetUrl || "").trim());
        return /(^|\.)manage\.kbide\.org$/i.test(parsed.hostname);
      } catch (_) {
        return false;
      }
    },
    buildArchiveUrl(updateRow) {
      const rawBase = String(
        (updateRow &&
          (updateRow.zip || updateRow.download_url || updateRow.url)) ||
          ""
      ).trim();
      if (!rawBase) return "";
      let target = rawBase;

      if (/^\/\//.test(target)) target = `https:${target}`;
      else if (/^\//.test(target)) target = `https://manage.kbide.org${target}`;
      if (/^[a-z0-9_-]+$/i.test(target)) {
        target = `https://manage.kbide.org/assets/${target}`;
      }

      if (/^https?:\/\//i.test(target)) {
        if (this.isArchiveFileUrl(target)) return target;
        if (!this.isManageHost(target)) return target;
        return `${target}${this.getArchiveSuffix()}`;
      }
      return target;
    },
    formatReleaseDate(input) {
      if (
        input === null ||
        input === undefined ||
        String(input).trim() === ""
      ) {
        return "";
      }
      const parsed = new Date(input);
      if (Number.isNaN(parsed.getTime())) return "";
      return parsed.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
      });
    },
    async fetchJsonWithTimeout(url, timeoutMs = 7000) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return await res.json();
      } finally {
        clearTimeout(timeout);
      }
    },
    async fetchTextWithTimeout(url, timeoutMs = 7000) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const contentType = String(
          res.headers.get("content-type") || ""
        ).toLowerCase();
        const text = await res.text();
        return { text, contentType };
      } finally {
        clearTimeout(timeout);
      }
    },
    parseVersionFromFilename(fileName) {
      const name = String(fileName || "");
      const found = name.match(/(\d+\.\d+\.\d+(?:\.\d+)?)/);
      if (!found || !found[1]) return "";
      return this.normalizeVersionText(found[1]);
    },
    scoreFileNameForCurrentPlatform(fileName) {
      const name = String(fileName || "").toLowerCase();
      const arch = require("os").arch();
      let score = 0;

      if (process.platform === "win32") {
        if (name.includes("win")) score += 35;
        if (name.endsWith(".exe") || name.endsWith(".msi")) score += 20;
        if (name.includes("setup")) score += 10;
        if (
          arch === "x64" &&
          (name.includes("win64") || name.includes("x64"))
        ) {
          score += 25;
        }
        if (
          arch === "ia32" &&
          (name.includes("win32") || name.includes("x86"))
        ) {
          score += 25;
        }
      } else if (process.platform === "darwin") {
        if (name.includes("mac") || name.includes("darwin")) score += 35;
        if (name.endsWith(".dmg") || name.endsWith(".pkg")) score += 20;
      } else if (process.platform === "linux") {
        if (name.includes("linux")) score += 35;
        if (arch.startsWith("arm64") && name.includes("arm64")) score += 25;
        if (arch.startsWith("armv7") && name.includes("arm")) score += 20;
        if (
          (arch === "x64" || arch === "amd64") &&
          (name.includes("x64") ||
            name.includes("amd64") ||
            name.includes("linux64"))
        ) {
          score += 25;
        }
      }

      if (name.endsWith(".zip") || name.endsWith(".7z")) score += 3;
      if (name.endsWith(".rar")) score += 1;
      return score;
    },
    fileRowFromSource(fileName, rawUrl, sourceUrl) {
      const version = this.parseVersionFromFilename(fileName);
      if (!version) return null;
      const url = String(rawUrl || "").trim();
      const resolvedUrl = url
        ? /^https?:\/\//i.test(url)
          ? url
          : new URL(url, sourceUrl).toString()
        : String(sourceUrl || "").trim();
      return {
        id: -Math.floor(Math.random() * 1000000 + 1),
        type: ["app"],
        status: "published",
        version,
        release_date: null,
        info: `Source file: ${fileName}`,
        zip: resolvedUrl,
        source: "hostatom",
        score: this.scoreFileNameForCurrentPlatform(fileName),
      };
    },
    reduceBestRowsByVersion(rows) {
      const byVersion = new Map();
      rows.forEach((row) => {
        if (!row || !row.version) return;
        const key = this.normalizeVersionText(row.version);
        if (!key) return;
        const current = byVersion.get(key);
        if (!current || Number(row.score || 0) > Number(current.score || 0)) {
          byVersion.set(key, row);
        }
      });
      return Array.from(byVersion.values())
        .map((row) => Object.assign({}, row, { score: undefined }))
        .sort((a, b) => this.compareVersions(b.version, a.version));
    },
    extractCandidateFileRowsFromJson(payload, sourceUrl) {
      const queues = [payload];
      const files = [];
      while (queues.length > 0) {
        const item = queues.shift();
        if (!item) continue;
        if (Array.isArray(item)) {
          queues.push(...item);
          continue;
        }
        if (typeof item !== "object") continue;

        const name = String(
          item.name || item.filename || item.fileName || item.basename || ""
        ).trim();
        const maybeUrl = String(
          item.downloadUrl ||
            item.download_url ||
            item.url ||
            item.href ||
            item.link ||
            ""
        ).trim();
        if (name) {
          const row = this.fileRowFromSource(name, maybeUrl, sourceUrl);
          if (row) files.push(row);
        }

        Object.keys(item).forEach((k) => {
          const v = item[k];
          if (v && (Array.isArray(v) || typeof v === "object")) {
            queues.push(v);
          }
        });
      }
      return this.reduceBestRowsByVersion(files);
    },
    extractCandidateFileRowsFromHtml(htmlText, sourceUrl) {
      const html = String(htmlText || "");
      if (!html) return [];
      const files = [];
      const hrefRegex =
        /href\s*=\s*["']([^"']+\.(?:exe|msi|zip|7z|rar|dmg|pkg|tar(?:\.gz|\.xz)?))["']/gi;
      let hrefMatch = null;
      while ((hrefMatch = hrefRegex.exec(html)) !== null) {
        const rawHref = hrefMatch[1];
        const filename = decodeURIComponent(
          rawHref.split("/").pop() || rawHref
        );
        const row = this.fileRowFromSource(filename, rawHref, sourceUrl);
        if (row) files.push(row);
      }

      const textRegex =
        /kbide[\w\s._-]*?(\d+\.\d+\.\d+(?:\.\d+)?)[\w\s._-]*?\.(?:exe|msi|zip|7z|rar|dmg|pkg)/gi;
      let txtMatch = null;
      while ((txtMatch = textRegex.exec(html)) !== null) {
        const filename = txtMatch[0];
        const row = this.fileRowFromSource(filename, "", sourceUrl);
        if (row) files.push(row);
      }

      return this.reduceBestRowsByVersion(files);
    },
    mergeAppRowsByVersion(baseRows, extraRows) {
      const merged = Array.isArray(baseRows) ? baseRows.slice() : [];
      const knownVersions = new Set(
        merged
          .filter((row) => this.toTypeArray(row && row.type).includes("app"))
          .map((row) => this.normalizeVersionText(row && row.version))
          .filter(Boolean)
      );
      (Array.isArray(extraRows) ? extraRows : []).forEach((row) => {
        if (!this.toTypeArray(row && row.type).includes("app")) return;
        const key = this.normalizeVersionText(row && row.version);
        if (!key || knownVersions.has(key)) return;
        knownVersions.add(key);
        merged.push(row);
      });
      return merged;
    },
    async fetchCustomAppReleaseRows() {
      const results = [];
      for (const sourceUrl of CUSTOM_APP_RELEASE_SOURCES) {
        try {
          const { text, contentType } = await mother.fetchTextWithTimeout(
            sourceUrl,
            7000
          );
          let rows = [];
          const looksLikeJson =
            contentType.includes("application/json") ||
            /^\s*[[{]/.test(String(text || ""));
          if (looksLikeJson) {
            try {
              rows = mother.extractCandidateFileRowsFromJson(
                JSON.parse(text),
                sourceUrl
              );
            } catch (_) {
              rows = [];
            }
          }
          if (rows.length === 0) {
            rows = mother.extractCandidateFileRowsFromHtml(text, sourceUrl);
          }
          results.push(...rows);
        } catch (err) {
          console.warn(
            "[updater] custom release source failed:",
            sourceUrl,
            err && err.message ? err.message : err
          );
        }
      }
      return this.reduceBestRowsByVersion(results);
    },
    hasCustomReleaseSourceConfigured() {
      return (
        Array.isArray(CUSTOM_APP_RELEASE_SOURCES) &&
        CUSTOM_APP_RELEASE_SOURCES.some(
          (u) => String(u || "").trim().length > 0
        )
      );
    },
    selectGitHubAssetUrl(release) {
      const assets = Array.isArray(release && release.assets)
        ? release.assets
        : [];
      if (assets.length === 0) {
        return String((release && release.html_url) || "").trim();
      }
      const platform = process.platform;
      const arch = require("os").arch();
      const scored = assets
        .map((asset) => {
          const name = String((asset && asset.name) || "").toLowerCase();
          const url = String(
            (asset && asset.browser_download_url) || ""
          ).trim();
          if (!name || !url) return null;
          let score = 0;

          if (platform === "win32") {
            if (name.includes("win")) score += 40;
            if (
              arch === "x64" &&
              (name.includes("win64") || name.includes("x64"))
            ) {
              score += 30;
            }
            if (
              arch === "ia32" &&
              (name.includes("win32") || name.includes("x86"))
            ) {
              score += 30;
            }
            if (name.includes("setup") || name.endsWith(".exe")) score += 15;
          } else if (platform === "darwin") {
            if (
              name.includes("mac") ||
              name.includes("darwin") ||
              name.includes("osx")
            ) {
              score += 40;
            }
            if (name.endsWith(".dmg")) score += 20;
          } else if (platform === "linux") {
            if (name.includes("linux")) score += 40;
            if (arch.startsWith("arm64") && name.includes("arm64")) score += 30;
            if (arch.startsWith("armv7") && name.includes("arm")) score += 30;
            if (
              (arch === "x64" || arch === "amd64") &&
              (name.includes("x64") ||
                name.includes("amd64") ||
                name.includes("linux64"))
            ) {
              score += 30;
            }
          }

          if (name.includes("portable")) score -= 3;
          if (name.endsWith(".exe") || name.endsWith(".dmg")) score += 5;
          if (name.endsWith(".zip") || name.endsWith(".7z")) score += 2;
          return { score, url };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0) return scored[0].url;
      return String((release && release.html_url) || "").trim();
    },
    async fetchGitHubReleaseRows() {
      for (const apiUrl of GITHUB_RELEASE_APIS) {
        try {
          const releases = await mother.fetchJsonWithTimeout(apiUrl, 7000);
          if (!Array.isArray(releases) || releases.length === 0) continue;

          const rows = releases
            .filter((r) => r && !r.draft)
            .map((r) => {
              const tag = String((r && (r.tag_name || r.name)) || "").trim();
              const parsedVersion = mother.normalizeVersionText(tag);
              const version = parsedVersion || tag || "unknown";
              const releaseId = Number(r && r.id);
              const fallbackId = Number.isFinite(releaseId)
                ? -Math.abs(releaseId)
                : -Math.floor(Math.random() * 1000000 + 1);
              return {
                id: fallbackId,
                type: ["app"],
                status: "published",
                version,
                release_date:
                  String(
                    (r && (r.published_at || r.created_at)) || ""
                  ).trim() || null,
                info: String((r && (r.body || "")) || ""),
                zip: mother.selectGitHubAssetUrl(r),
                source: "github",
              };
            })
            .filter((row) => row.version && row.version !== "unknown");
          if (rows.length > 0) {
            rows.sort((a, b) => mother.compareVersions(b.version, a.version));
            return rows;
          }
        } catch (err) {
          console.warn(
            "[updater] github release fallback failed:",
            apiUrl,
            err && err.message ? err.message : err
          );
        }
      }
      return [];
    },
    async loadPublishedRows(includeAppHistory = false) {
      const query = { limit: 30, sort: "-release_date" };
      let rows = [];
      try {
        const res = await mother.$db2.getItems("version", query);
        rows = res && Array.isArray(res.data) ? res.data : [];
      } catch (apiErr) {
        rows = [];
      }

      const publishedRows = rows.filter(
        (row) => String((row && row.status) || "").toLowerCase() === "published"
      );
      const customRows = await mother.fetchCustomAppReleaseRows();
      if (mother.hasCustomReleaseSourceConfigured()) {
        const nonAppPublishedRows = publishedRows.filter(
          (row) => !mother.toTypeArray(row && row.type).includes("app")
        );
        return mother.mergeAppRowsByVersion(nonAppPublishedRows, customRows);
      }

      const mergedPublishedRows = mother.mergeAppRowsByVersion(
        publishedRows,
        customRows
      );

      const appRows = mergedPublishedRows.filter((row) =>
        mother.toTypeArray(row && row.type).includes("app")
      );
      if (appRows.length > 0 && !includeAppHistory) return mergedPublishedRows;

      if (
        !ENABLE_GITHUB_RELEASE_FALLBACK ||
        mother.hasCustomReleaseSourceConfigured()
      ) {
        return mergedPublishedRows;
      }

      const fallbackRows = await mother.fetchGitHubReleaseRows();
      if (fallbackRows.length === 0) return mergedPublishedRows;
      return mother.mergeAppRowsByVersion(mergedPublishedRows, fallbackRows);
    },
    resolveCurrentPlatformVersion(platformName) {
      try {
        const havePlatform = fs.readdirSync(util.platformDir);
        if (!havePlatform.includes(platformName)) return "";
        const platformInfoFile = `${util.platformDir}/${platformName}/config.js`;
        if (!fs.existsSync(platformInfoFile)) return "";
        const currentPlatformInfo = eval(
          fs.readFileSync(platformInfoFile, "utf8")
        );
        return String(
          (currentPlatformInfo && currentPlatformInfo.version) || "0.0.0"
        );
      } catch (_) {
        return "";
      }
    },
    async checkAutoUpdaterOnly(showNotification = false) {
      const updaterResp = await ipcRenderer
        .invoke("update:check")
        .catch(() => null);
      if (!updaterResp || !updaterResp.ok) {
        if (showNotification) {
          if (updaterResp && updaterResp.error === "not_packaged") {
            mother.$dialog.notify.info(
              "App auto-update works in packaged build only"
            );
          } else {
            mother.$dialog.notify.info("Unable to load update list right now");
          }
        }
        return false;
      }
      if (!updaterResp.available) {
        if (showNotification) {
          mother.$dialog.notify.info("This is newest version");
        }
        return false;
      }

      const info = (updaterResp && updaterResp.info) || {};
      mother.updateMode = "single";
      mother.updateOptions = [];
      mother.selectedUpdateId = null;
      mother.autoUpdaterAvailable = true;
      mother.update = Object.assign({}, info, {
        id: Number(info && info.id) || -1,
        type: ["app"],
        version: String(
          (info && (info.version || info.tag || info.releaseName)) || "latest"
        ),
        info:
          String((info && (info.releaseNotes || info.description)) || "") ||
          "New application version is available.",
      });
      mother.updateDialog = true;
      return true;
    },
    async checkUpdate(showNotification = false, forceShowUpdate = false) {
      try {
        mother.currentAppVersion = mother.getCurrentAppVersion();
        const publishedRows = await mother.loadPublishedRows(forceShowUpdate);

        mother.updateMode = "single";
        mother.updateOptions = [];
        mother.selectedUpdateId = null;
        mother.autoUpdaterAvailable = false;

        const appRows = publishedRows
          .filter((row) => mother.toTypeArray(row && row.type).includes("app"))
          .sort((a, b) =>
            mother.compareVersions(
              String((b && b.version) || "0.0.0"),
              String((a && a.version) || "0.0.0")
            )
          );
        const hasNewerApp = appRows.some((row) =>
          mother.isVersionGreater(
            row && row.version,
            mother.currentAppVersion || "0.0.0"
          )
        );
        const appCandidates = forceShowUpdate
          ? appRows
          : appRows.filter((row) =>
              mother.isVersionGreater(
                row && row.version,
                mother.currentAppVersion || "0.0.0"
              )
            );

        if (appCandidates.length > 0) {
          const latestVersion = String(
            (appCandidates[0] && appCandidates[0].version) || ""
          );
          const options = appCandidates.map((row) => {
            const versionText = String((row && row.version) || "unknown");
            const dateText = mother.formatReleaseDate(row && row.release_date);
            const isLatest =
              mother.compareVersions(versionText, latestVersion) === 0;
            return {
              id: Number(row && row.id),
              label: dateText
                ? `v${versionText} (${dateText})`
                : `v${versionText}`,
              version: versionText,
              releaseDateText: dateText,
              descriptionHtml: String(
                (row && (row.info || row.description || "")) || ""
              ),
              archiveUrl: mother.buildArchiveUrl(row),
              isLatest,
              raw: row,
            };
          });

          const ignoredId = Number(
            mother.$global.setting.ignoreUpdateVersionID
          );
          let selected = options[0];
          if (!forceShowUpdate && Number.isFinite(ignoredId)) {
            if (Number(selected.id) === ignoredId) {
              const fallback = options.find(
                (opt) => Number(opt.id) !== ignoredId
              );
              if (!fallback && !hasNewerApp) {
                if (showNotification) {
                  mother.$dialog.notify.info("This is newest version");
                }
                return false;
              }
              if (fallback) selected = fallback;
            }
          }

          mother.updateMode = "app-select";
          mother.updateOptions = options;
          mother.selectedUpdateId = selected.id;
          mother.update = Object.assign({}, selected.raw || {});

          const updaterResp = await ipcRenderer
            .invoke("update:check")
            .catch(() => null);
          mother.autoUpdaterAvailable = !!(
            updaterResp &&
            updaterResp.ok &&
            updaterResp.available
          );

          mother.updateDialog = true;
          return true;
        }

        if (forceShowUpdate && mother.hasCustomReleaseSourceConfigured()) {
          if (showNotification) {
            mother.$dialog.notify.info(
              "Cannot read configured update source. Please use a public direct URL or update-manifest.json"
            );
          }
          return false;
        }

        const autoUpdaterOnly = await mother.checkAutoUpdaterOnly(false);
        if (autoUpdaterOnly) return true;

        const platformUpdate = publishedRows.find((row) => {
          const types = mother.toTypeArray(row && row.type);
          if (!(types.length === 1 && types[0] === "platform")) return false;
          const platformName = String((row && row.name) || "").trim();
          if (!platformName) return false;
          const currentVersion =
            mother.resolveCurrentPlatformVersion(platformName);
          if (!currentVersion) return false;
          return mother.isVersionGreater(row && row.version, currentVersion);
        });

        if (platformUpdate) {
          if (
            mother.$global.setting.ignoreUpdateVersionID ===
              platformUpdate.id &&
            forceShowUpdate === false
          ) {
            return false;
          }
          mother.updateMode = "single";
          mother.update = Object.assign({}, platformUpdate);
          mother.updateDialog = true;
          return true;
        }

        if (showNotification) {
          mother.$dialog.notify.info("This is newest version");
        }
        return false;
      } catch (err) {
        console.warn("check update error:", err);
        return mother.checkAutoUpdaterOnly(showNotification);
      }
    },
    openManualSelectedUpdate() {
      const selected = mother.selectedUpdate;
      if (!selected) {
        mother.errorAndReset("No update selected");
        return;
      }
      const targetUrl = String(selected.archiveUrl || "").trim();
      if (!/^https?:\/\//i.test(targetUrl)) {
        mother.errorAndReset("Selected version has no downloadable URL");
        return;
      }
      mother.updateText = "Opening download page ...";
      Promise.resolve(shell.openExternal(targetUrl))
        .then(() => {
          mother.updateStatus = "IDLE";
          mother.updateDialog = false;
          mother.$dialog.notify.info(
            "Opened browser for manual install of selected version"
          );
        })
        .catch((err) => {
          mother.errorAndReset(err && err.message ? err.message : String(err));
        });
    },
    downloadAndLaunchSelectedUpdate() {
      const selected = mother.selectedUpdate;
      if (!selected) {
        mother.errorAndReset("No update selected");
        return;
      }
      const targetUrl = String(selected.archiveUrl || "").trim();
      if (!mother.canAutoInstallFromUrl(targetUrl)) {
        mother.openManualSelectedUpdate();
        return;
      }

      const targetPath = mother.getInstallerDownloadPath(
        targetUrl,
        selected.version || "latest"
      );
      mother.updateValue = 0;
      mother.updateText = "Preparing installer download ...";
      mother
        .downloadFileToPath(targetUrl, targetPath)
        .then((savedPath) => {
          mother.updateValue = 100;
          mother.updateText = "Starting installer ...";
          return shell.openPath(savedPath);
        })
        .then((openErrorText) => {
          if (openErrorText) {
            throw new Error(openErrorText);
          }
          mother.updateStatus = "IDLE";
          mother.updateDialog = false;
          // mother.$dialog.notify.info(
          //   "Installer started. Continue update in setup window."
          // );
        })
        .catch((err) => {
          mother.errorAndReset(err && err.message ? err.message : String(err));
        });
    },
    updateApp() {
      const selected = mother.selectedUpdate;
      const selectedId = selected ? Number(selected.id) : -1;
      const shouldManual =
        mother.isAppSelectionMode &&
        (!mother.autoUpdaterAvailable || !selected || !selected.isLatest);
      mother.updateStatus = "UPDATING";
      mother.updateText = shouldManual
        ? "Preparing selected version download ..."
        : "Downloading ... ";

      const updateTypes = Array.isArray(mother.update.type)
        ? mother.update.type
        : [];
      const isPlatformOnly =
        updateTypes.length === 1 && updateTypes[0] === "platform";

      if (isPlatformOnly) {
        Updater.progress(mother.progress);
        let currentPlatformDir = `${util.platformDir}`;
        Updater.process(currentPlatformDir)
          .then(() => {
            console.log("Update platform success");
            mother.updateText = "Reloading in 2 seconds ...";
            setTimeout(() => {
              document.location.reload();
            }, 2000);
          })
          .catch((err) => {
            console.log("update platform error : " + err);
            mother.errorAndReset(err);
          });
        return;
      }

      if (shouldManual) {
        if (selectedId >= 0) {
          mother.update.id = selectedId;
        }
        if (mother.selectedUpdateCanAutoInstall) {
          mother.downloadAndLaunchSelectedUpdate();
        } else {
          mother.openManualSelectedUpdate();
        }
        return;
      }

      mother.appDownloadStarted = true;
      mother.updateValue = 0;
      mother.updateText = "Preparing download ...";
      ipcRenderer
        .invoke("update:download")
        .then((resp) => {
          if (!resp || !resp.ok) {
            mother.appDownloadStarted = false;
            mother.errorAndReset(
              (resp && resp.error) || "app_update_download_failed"
            );
          }
        })
        .catch((err) => {
          mother.appDownloadStarted = false;
          mother.errorAndReset(err && err.message ? err.message : String(err));
        });
    },
  },
  watch: {},
};
</script>
<style>
/* ── Updating HUD ─────────────────────────────────────────────────── */
.update-manager-dialog .upd-hud {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 0 8px;
  gap: 20px;
}

.update-manager-dialog .upd-ring-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.update-manager-dialog .upd-ring-glow {
  position: absolute;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(27, 109, 224, 0.18) 0%, transparent 70%);
  pointer-events: none;
}

.update-manager-dialog .upd-ring .v-progress-circular__underlay {
  stroke: rgba(27, 109, 224, 0.15) !important;
}

.update-manager-dialog .upd-ring .v-progress-circular__overlay {
  stroke: #1b6de0 !important;
  filter: drop-shadow(0 0 6px rgba(27, 109, 224, 0.7));
}

.update-manager-dialog .upd-ring-inner {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: center;
  gap: 1px;
}

.update-manager-dialog .upd-percent {
  font-size: 38px;
  font-weight: 900;
  color: #ffffff;
  letter-spacing: -1px;
  line-height: 1;
  text-shadow: 0 0 16px rgba(27, 109, 224, 0.9), 0 2px 4px rgba(0, 0, 0, 0.5);
}

.update-manager-dialog .upd-percent-sign {
  font-size: 16px;
  font-weight: 700;
  color: #60a5fa;
  margin-bottom: 5px;
}

/* Status bar */
.update-manager-dialog .upd-status-wrap {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.update-manager-dialog .upd-status-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(27, 109, 224, 0.08);
  border: 1px solid rgba(27, 109, 224, 0.2);
  border-radius: 8px;
  padding: 7px 12px;
}

.update-manager-dialog .upd-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #1b6de0;
  box-shadow: 0 0 6px rgba(27, 109, 224, 0.9);
  flex-shrink: 0;
  animation: upd-pulse 1.4s ease-in-out infinite;
}

.update-manager-dialog .upd-status-text {
  font-size: 12px;
  font-weight: 600;
  color: #93b8e6;
  letter-spacing: 0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Linear progress track */
.update-manager-dialog .upd-progress-track {
  width: 100%;
  height: 5px;
  background: rgba(27, 109, 224, 0.15);
  border-radius: 3px;
  overflow: hidden;
}

.update-manager-dialog .upd-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0f5ac7 0%, #1b6de0 60%, #60a5fa 100%);
  border-radius: 3px;
  box-shadow: 0 0 8px rgba(27, 109, 224, 0.6);
  transition: width 0.3s ease;
}

@keyframes upd-pulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 6px rgba(27, 109, 224, 0.9); }
  50% { opacity: 0.4; box-shadow: 0 0 2px rgba(27, 109, 224, 0.3); }
}

/* ── Card ─────────────────────────────────────────────────────────── */
.update-manager-dialog .v-card {
  border-radius: 16px !important;
  border: 1px solid rgba(118, 156, 210, 0.35) !important;
  background: linear-gradient(180deg, #f6f9ff 0%, #edf3ff 100%) !important;
  box-shadow: 0 18px 42px rgba(7, 22, 52, 0.35) !important;
  overflow: hidden;
}

.update-manager-dialog .v-card__title {
  background: linear-gradient(135deg, #041634 0%, #0f2f62 100%) !important;
  border-bottom: 1px solid rgba(157, 192, 245, 0.32) !important;
  padding: 14px 18px !important;
}

.update-manager-dialog .v-card__title .headline {
  font-size: 30px !important;
  font-weight: 800 !important;
  letter-spacing: 0.3px;
  color: #eef4ff !important;
}

.update-manager-dialog .v-card__text.update-manager-body {
  height: 320px;
  padding: 16px 18px 10px !important;
  color: #11274d;
  overflow-x: hidden !important;
}

.update-manager-dialog .update-manager-content {
  margin-top: 4px;
  padding: 10px 12px;
  border: 1px solid rgba(124, 166, 222, 0.48);
  border-radius: 12px;
  background: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95),
    0 6px 16px rgba(12, 34, 70, 0.08);
}

.update-manager-dialog .update-select-wrap {
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(127, 160, 214, 0.3);
}

/* Version select */
.update-manager-dialog .update-version-select .v-input__slot {
  background: rgba(235, 242, 255, 0.8) !important;
  border: 1px solid rgba(100, 140, 210, 0.4) !important;
  border-radius: 8px !important;
  box-shadow: none !important;
}

.update-manager-dialog .update-version-select .v-input__slot::before,
.update-manager-dialog .update-version-select .v-input__slot::after {
  display: none !important;
}

/* Version row — compact inline */
.update-manager-dialog .update-version-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.update-manager-dialog .update-version-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b8db5;
}

.update-manager-dialog .update-version-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 10px;
  border-radius: 20px;
  background: linear-gradient(135deg, #1b4c9c 0%, #1b6de0 100%);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
}

.update-manager-dialog .update-version-sep {
  color: #94aec8;
  font-size: 12px;
}

.update-manager-dialog .update-version-date {
  font-size: 12px;
  color: #5a7da8;
}

/* Alert banner */
.update-manager-dialog .update-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  margin: 10px 0 6px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.update-manager-dialog .update-alert--info {
  background: rgba(27, 109, 224, 0.1);
  border: 1px solid rgba(27, 109, 224, 0.3);
  color: #1b4c9c;
}

.update-manager-dialog .update-alert--warn {
  background: rgba(216, 106, 0, 0.1);
  border: 1px solid rgba(216, 106, 0, 0.3);
  color: #9a4500;
}

.update-manager-dialog .update-alert__icon {
  margin-top: 1px;
  flex-shrink: 0;
}

.update-manager-dialog .update-note {
  margin-top: 8px;
  color: #1c3a68;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.update-manager-dialog .v-card__actions.update-manager-actions {
  padding: 10px 14px 14px !important;
  border-top: 1px solid rgba(142, 176, 228, 0.35);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.78),
    rgba(238, 245, 255, 0.78)
  );
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.update-manager-dialog .update-manager-actions__group {
  margin-left: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: nowrap;
}

.update-manager-dialog .update-manager-btn {
  min-height: 38px !important;
  min-width: 128px !important;
  border-radius: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px !important;
  text-transform: none !important;
  white-space: nowrap !important;
  line-height: 1.2 !important;
}

.update-manager-dialog .update-manager-btn--ghost {
  color: #ffffff !important;
  border: 1px solid rgba(62, 106, 173, 0.9) !important;
  background: linear-gradient(135deg, #163b72 0%, #0f2e5d 100%) !important;
  box-shadow: 0 5px 12px rgba(10, 32, 68, 0.24) !important;
}

.update-manager-dialog .update-manager-btn--primary {
  color: #ffffff !important;
  background: linear-gradient(135deg, #0f5ac7 0%, #1b6de0 100%) !important;
  border: 1px solid rgba(44, 104, 200, 0.95) !important;
  box-shadow: 0 6px 14px rgba(24, 93, 194, 0.3) !important;
  min-width: 198px !important;
}

@media (max-width: 720px) {
  .update-manager-dialog .v-card__title .headline {
    font-size: 24px !important;
  }

  .update-manager-dialog .v-card__actions.update-manager-actions {
    justify-content: stretch;
    align-items: stretch;
  }

  .update-manager-dialog .update-manager-actions__group {
    width: 100%;
    margin-left: 0;
    flex-wrap: wrap;
    justify-content: stretch;
  }

  .update-manager-dialog .update-manager-btn {
    flex: 1 1 100%;
    min-width: 0 !important;
    white-space: normal !important;
  }
}

/* ── Dark mode ────────────────────────────────────────────────────── */
.kbide-dark-page .update-manager-dialog .v-card {
  background: linear-gradient(180deg, #0d1626 0%, #101c30 100%) !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.6) !important;
}

.kbide-dark-page .update-manager-dialog .v-card__text.update-manager-body {
  color: #c8d8f0 !important;
}

.kbide-dark-page .update-manager-dialog .update-manager-content {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.3) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 6px 16px rgba(0, 0, 0, 0.25) !important;
}

.kbide-dark-page .update-manager-dialog .update-select-wrap {
  border-bottom-color: rgba(87, 117, 161, 0.25) !important;
}

/* version select dark */
.kbide-dark-page .update-manager-dialog .update-version-select .v-input__slot {
  background: rgba(24, 32, 50, 0.9) !important;
  border: 1px solid rgba(87, 117, 161, 0.45) !important;
}

.kbide-dark-page .update-manager-dialog .update-version-select .v-label {
  color: #5a7fa8 !important;
}

.kbide-dark-page .update-manager-dialog .update-version-select .v-select__selection,
.kbide-dark-page .update-manager-dialog .update-version-select input {
  color: #d8e3f4 !important;
}

.kbide-dark-page .update-manager-dialog .update-version-select .v-icon {
  color: #5a7fa8 !important;
}

/* version row dark */
.kbide-dark-page .update-manager-dialog .update-version-label {
  color: #5a7fa8 !important;
}

.kbide-dark-page .update-manager-dialog .update-version-sep {
  color: #3d5675 !important;
}

.kbide-dark-page .update-manager-dialog .update-version-date {
  color: #93b8e6 !important;
}

.kbide-dark-page .update-manager-dialog .update-alert--info {
  background: rgba(27, 109, 224, 0.15) !important;
  border-color: rgba(27, 109, 224, 0.35) !important;
  color: #7eb8f7 !important;
}

.kbide-dark-page .update-manager-dialog .update-alert--warn {
  background: rgba(245, 158, 11, 0.12) !important;
  border-color: rgba(245, 158, 11, 0.35) !important;
  color: #f59e0b !important;
}

.kbide-dark-page .update-manager-dialog .update-note {
  color: #94b3d6 !important;
}

.kbide-dark-page .update-manager-dialog .v-card__actions.update-manager-actions {
  border-top-color: rgba(87, 117, 161, 0.25) !important;
  background: linear-gradient(
    180deg,
    rgba(16, 28, 48, 0.85),
    rgba(13, 22, 38, 0.85)
  ) !important;
}

.kbide-dark-page .update-manager-dialog .update-manager-btn--ghost {
  color: #c8d8f0 !important;
  border: 1px solid rgba(62, 106, 173, 0.6) !important;
  background: linear-gradient(135deg, #0d1e38 0%, #0a1628 100%) !important;
  box-shadow: 0 5px 12px rgba(0, 0, 0, 0.35) !important;
}


</style>
