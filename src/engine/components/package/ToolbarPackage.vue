<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        id="kbide-pkg-btn"
        color="primary darken-2"
        slot="activator"
        icon
        @click="packageDialog = !packageDialog"
      >
        <v-icon dark>fa-cubes</v-icon>
      </v-btn>
      <span>Package Manager</span>
    </v-tooltip>

    <v-dialog
      id="kbide-pkg-dialog"
      v-model="packageDialog"
      max-width="70%"
      max-height="80%"
      scrollable
      persistent
      content-class="kbide-package-dialog"
    >
      <v-card>
        <v-card-title>
          <span class="headline package-dialog-title">Package Manager</span>
          <v-spacer class="hidden-xs-only"></v-spacer>

          <v-text-field
            prepend-icon="search"
            label="package name"
            class="ma-0 pa-0 search-board"
            single-line
            clearable
            hide-details
            :append-outer-icon="searchText ? 'fa-chevron-circle-right' : ''"
            @click:append-outer="listAllPackages(searchText)"
            @click:clear="listAllPackages()"
            @change="listAllPackages(searchText)"
            v-model="searchText"
          ></v-text-field>

          <v-menu
            v-model="filter.menu"
            :close-on-content-click="false"
            :nudge-width="200"
            left
          >
            <v-btn slot="activator" icon>
              <v-icon>filter_list</v-icon>
            </v-btn>
            <v-card class="filter" max-width="350">
              <v-card-title class="subheading">Filter</v-card-title>
              <v-divider></v-divider>
              <v-card-text>
                <v-list-tile-content>
                  <v-list-tile-action>
                    <v-flex xs12 sm12 md12>
                      <v-combobox
                        v-model="filter.order.sortby"
                        :items="filter.order.init_orders"
                        label="Sort by"
                      ></v-combobox>
                    </v-flex>
                  </v-list-tile-action>
                </v-list-tile-content>
                <v-divider></v-divider>
              </v-card-text>
              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" flat @click="filter.menu = false">
                  Cancel
                </v-btn>
                <v-btn color="primary" @click="applyFilter">Apply</v-btn>
              </v-card-actions>
            </v-card>
          </v-menu>
        </v-card-title>

        <v-divider></v-divider>

        <!-- Onboarding banner: shown when opened from Welcome dialog SKIP -->
        <div v-if="showOnboardingBanner" class="pkg-onboarding-banner">
          <v-icon class="pkg-onboarding-icon">info_outline</v-icon>
          <div class="pkg-onboarding-text">
            <strong>ก่อนเริ่มใช้งาน KBIDE</strong><br>
            คุณต้องติดตั้ง <strong>Platform Toolchain</strong> ให้ตรงกับบอร์ดของคุณก่อน
            เพื่อให้สามารถ compile และ upload โค้ดได้<br>
            ดูรายการ <strong>Online available</strong> ด้านล่าง แล้วกด
            <strong>INSTALL</strong> ที่ platform ที่มีป้าย
            <span class="plat-chip plat-chip--recommended">Require</span>
          </div>
          <v-btn icon small class="pkg-onboarding-close" @click="showOnboardingBanner = false">
            <v-icon small>close</v-icon>
          </v-btn>
        </div>

        <!-- ใช้สกรอลล์บาร์แบบกำหนดเอง -->
        <smooth-scrollbar ref="scrollbar" @ready="onScrollbarReady">
          <v-card-text>

            <v-subheader> Installed </v-subheader>

            <div>
              <v-list three-line>
                <template v-for="(data, index) in localPackage">
                  <v-list-tile :key="data.name" avatar class="list-title">
                    <v-list-tile-avatar size="60px">
                      <template v-if="data.config.image">
                        <v-img
                          contain
                          v-if="data.config.image.startsWith('http')"
                          :src="data.config.image"
                        />
                        <v-img
                          contain
                          v-else
                          :src="`file:///${data.dir}/${data.config.image}`"
                        />
                      </template>
                      <v-img contain v-else src="/static/images/noimage.jpg" />
                    </v-list-tile-avatar>

                    <v-list-tile-content class="ml-2">
                      <v-list-tile-title>
                        <strong v-if="data.config.title || data.config.name">
                          {{
                            data.config.title
                              ? data.config.title
                              : typeof data.config.name === "string"
                              ? data.config.name
                              : typeof data.config.name.en === "string"
                              ? data.config.name.en
                              : data.dirName
                          }}
                        </strong>
                        <strong v-else>{{ data.dirName }}</strong>

                        <span class="body-1">
                          <span
                            v-if="data.config.version || data.config.author"
                          >
                            [
                            {{
                              data.config.version
                                ? "v" + data.config.version + " "
                                : ""
                            }}{{
                              data.config.author
                                ? "by " + data.config.author
                                : ""
                            }}
                            ]
                          </span>
                          <span v-if="data.config.git">
                            [
                            <a @click="openLink(data.config.git)"> git </a>
                            ]
                          </span>
                        </span>
                      </v-list-tile-title>

                      <v-list-tile-sub-title
                        v-html="data.config.description"
                      ></v-list-tile-sub-title>
                    </v-list-tile-content>

                    <v-list-tile-action>
                      <v-btn
                        v-if="data.status != 'UPDATABLE'"
                        icon
                        fab
                        small
                        dark
                        class="red trash-remove-btn"
                        :disabled="data.status != 'READY'"
                        @click="removePackage(data.config.name)"
                      >
                        <v-icon v-if="data.status == 'READY'">fa-trash</v-icon>
                        <v-progress-circular
                          v-else
                          indeterminate
                          color="primary lighten-4"
                        />
                      </v-btn>

                      <template v-else>
                        <v-btn
                          icon
                          fab
                          small
                          dark
                          class="green update-action-btn"
                          @click="updatePackage(data.config.name)"
                        >
                          <v-icon>fa-retweet</v-icon>
                        </v-btn>
                      </template>
                    </v-list-tile-action>

                    <p v-if="data.status != 'READY'" class="text-info-status">
                      {{ statusText }}
                    </p>
                  </v-list-tile>

                  <v-divider :key="index" inset />
                </template>
              </v-list>
            </div>

            <v-divider />

            <v-subheader id="kbide-online-section"> Online available </v-subheader>

            <!-- ══════════ PLATFORM PACK LIST ══════════ -->

            <!-- Hint: current board needs a platform that isn't installed yet -->
            <div v-if="platformHint && platforms.status === 'idle'" class="plat-hint-banner">
              <v-icon class="plat-hint-icon">info_outline</v-icon>
              <span class="plat-hint-text">{{ platformHint }}</span>
            </div>

            <!-- loading -->
            <div v-if="platforms.status === 'fetching'" class="text-xs-center py-2">
              <v-progress-circular indeterminate size="24" color="primary" />
              <span class="ml-2 grey--text">กำลังโหลดรายการ Platform...</span>
            </div>

            <!-- error -->
            <div v-else-if="platforms.status === 'error'" class="extpack-banner extpack-banner--error">
              ❌ {{ platforms.error }} &nbsp;
              <a @click="initPlatforms">ลองใหม่</a>
            </div>

            <!-- platform list -->
            <v-list v-else-if="platformsList.length" three-line class="pa-0">
              <template v-for="plat in platformsList">

                <!-- active: downloading / extracting -->
                <v-list-tile v-if="platforms.active === plat.id" :key="plat.id + '-active'" avatar class="plat-list-tile plat-list-tile--active">
                  <v-list-tile-avatar size="44">
                    <v-icon class="plat-icon plat-icon--active">fa-microchip</v-icon>
                  </v-list-tile-avatar>
                  <v-list-tile-content class="ml-2 plat-dl-content">
                    <v-list-tile-title class="plat-title">
                      <strong>{{ plat.title }}</strong>
                      <span class="plat-version ml-1">[v{{ plat.version }}]</span>
                    </v-list-tile-title>
                    <template v-if="platforms.dl.status !== 'extracting'">
                      <v-progress-linear
                        :value="platforms.dl.total > 0 ? (platforms.dl.downloaded / platforms.dl.total) * 100 : 0"
                        :background-opacity="0.08"
                        color="#2563eb" height="4" class="plat-progress mt-1 mb-1"
                      />
                      <v-list-tile-sub-title class="plat-progress-text">
                        {{ formatFileSize(platforms.dl.downloaded) }} / {{ formatFileSize(platforms.dl.total) }}
                        &nbsp;·&nbsp; ↓ {{ formatSpeed(platforms.dl.speed) }}
                        &nbsp;·&nbsp; ETA {{ formatEta(platforms.dl.etaSec) }}
                      </v-list-tile-sub-title>
                    </template>
                    <template v-else>
                      <v-progress-linear
                        :value="platforms.dl.total_files > 0 ? (platforms.dl.extracted / platforms.dl.total_files) * 100 : 0"
                        :background-opacity="0.08"
                        color="#16a34a" height="4" class="plat-progress mt-1 mb-1"
                      />
                      <v-list-tile-sub-title class="plat-progress-text">กำลัง extract... {{ platforms.dl.extracted }} / {{ platforms.dl.total_files }} ไฟล์</v-list-tile-sub-title>
                    </template>
                  </v-list-tile-content>
                  <v-list-tile-action class="plat-dl-action">
                    <v-btn icon fab small dark class="red darken-1" @click="cancelPlatform">
                      <v-icon small>fa-times</v-icon>
                    </v-btn>
                  </v-list-tile-action>
                </v-list-tile>

                <!-- idle row -->
                <div v-else :key="plat.id" :class="['plat-idle-row', isRecommendedPlatform(plat.id) ? 'plat-list-tile--recommended' : '']" style="display:flex;align-items:flex-start;min-height:88px;padding:10px 16px;">
                  <div class="plat-idle-row__avatar">
                    <v-icon :class="['plat-icon', isPlatformBundled(plat.id) ? 'plat-icon--builtin' : isPlatformInstalled(plat.id) ? 'plat-icon--installed' : 'plat-icon--default']">fa-microchip</v-icon>
                  </div>
                  <div class="plat-idle-row__content">
                    <div class="plat-title">
                      <strong>{{ plat.title }}</strong>
                      <span class="plat-version ml-1">[v{{ plat.version }} by PRINCEBOT CO., LTD.]</span>
                      <span v-if="isPlatformBundled(plat.id)" class="plat-chip plat-chip--builtin ml-1">Build-in</span>
                      <span v-else-if="isPlatformInstalled(plat.id)" class="plat-chip plat-chip--installed ml-1">Installed</span>
                      <span v-if="isRecommendedPlatform(plat.id)" class="plat-chip plat-chip--recommended ml-1">Require</span>
                      <span v-if="platforms.lastResult && platforms.lastResult.id === plat.id && platforms.lastResult.status === 'success'" class="plat-chip plat-chip--success ml-1">✓ Success</span>
                      <span v-if="platforms.lastResult && platforms.lastResult.id === plat.id && platforms.lastResult.status === 'error'" class="plat-chip plat-chip--error ml-1" :title="platforms.lastResult.message">✕ Error</span>
                    </div>
                    <div class="platform-boards-strip">
                      <div v-for="boardId in (plat.boards || [])" :key="boardId" class="plat-board-thumb" :title="boardImageMap[boardId] ? boardImageMap[boardId].title : boardId">
                        <img v-if="boardImageMap[boardId] && boardImageMap[boardId].img" :src="boardImageMap[boardId].img" class="plat-board-thumb__img" @error="_onBoardImgError(boardId)" />
                        <div v-else class="plat-board-thumb__fallback"><v-icon small>fa-microchip</v-icon></div>
                        <div class="plat-board-thumb__name">{{ boardId }}</div>
                      </div>
                    </div>
                    <div v-if="plat.description" class="extpack-changelog">{{ plat.description }}{{ plat.size ? "  " + formatFileSize(plat.size) : "" }}</div>
                  </div>
                  <div class="plat-idle-row__action" style="display:flex;align-items:center;justify-content:center;width:56px;flex-shrink:0;align-self:center;">
                    <v-btn
                      v-if="!isPlatformBundled(plat.id) && !isPlatformInstalled(plat.id)"
                      icon fab small dark class="plat-action-btn plat-action-btn--install"
                      :disabled="!!platforms.active"
                      :title="'Install ' + plat.title"
                      @click="installPlatform(plat)"
                    >
                      <v-icon small>fa-download</v-icon>
                    </v-btn>
                    <v-btn
                      v-if="isPlatformBundled(plat.id) || isPlatformInstalled(plat.id)"
                      icon fab small dark class="plat-action-btn plat-action-btn--reinstall"
                      :disabled="!!platforms.active"
                      :title="'Reinstall ' + plat.title"
                      @click="reinstallPlatform(plat)"
                    >
                      <v-icon small>fa-retweet</v-icon>
                    </v-btn>
                  </div>
                </div>

                <v-divider :key="plat.id + '-div'" inset />
              </template>
            </v-list>

            <!-- empty: fetched but no platforms -->
            <div v-else-if="platforms.status === 'idle'" class="grey--text caption py-1 pl-2">
              ไม่พบ Platform — ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตและลองใหม่
              <a @click="initPlatforms" class="ml-1">Refresh</a>
            </div>

            <!-- ══════════ END PLATFORM PACK LIST ══════════ -->

            <div>
              <v-flex
                v-if="isOnline() === false"
                xs12
                md12
                sm12
                class="text-xs-center"
              >
                Please connect internet to use this feature.
              </v-flex>

              <v-flex
                v-else-if="onlinePackageStatus === 'wait'"
                xs12
                md12
                sm12
                class="text-xs-center"
              >
                <v-progress-circular :size="50" color="primary" indeterminate />
              </v-flex>

              <v-list three-line v-else>
                <template v-for="(data, index) in onlinePackage">
                  <v-list-tile :key="data.name" avatar class="list-title">
                    <v-list-tile-avatar size="60px">
                      <v-img
                        contain
                        v-if="data.image.startsWith('http')"
                        :src="data.image"
                      />
                      <v-img
                        contain
                        v-else
                        :src="`${data.git}/raw/master/${data.image}`"
                      />
                    </v-list-tile-avatar>

                    <v-list-tile-content class="ml-2">
                      <v-list-tile-title>
                        <strong>{{ data.title }}</strong>
                        <span class="body-1">
                          [ v{{ data.version }} by {{ data.author }} ] [
                          <a v-if="data.git" @click="openLink(data.git)">git</a>
                          ]
                        </span>
                      </v-list-tile-title>

                      <v-list-tile-sub-title
                        v-html="data.description"
                      ></v-list-tile-sub-title>
                    </v-list-tile-content>

                    <v-list-tile-action>
                      <v-btn
                        icon
                        fab
                        small
                        dark
                        class="primary download-fab-btn"
                        :disabled="data.status !== 'READY'"
                        @click="installOnlinePackage(data.name)"
                      >
                        <v-icon v-if="data.status === 'READY'"
                          >fa-download</v-icon
                        >
                        <v-icon v-else-if="data.status === 'DRAFT'"
                          >fa-pause</v-icon
                        >
                        <v-progress-circular
                          v-else
                          indeterminate
                          color="primary lighten-4"
                        />
                      </v-btn>
                    </v-list-tile-action>

                    <p v-if="data.status !== 'READY'" class="text-info-status">
                      {{ statusText }}
                    </p>
                  </v-list-tile>

                  <v-divider :key="index" inset />
                </template>
              </v-list>
            </div>
          </v-card-text>
        </smooth-scrollbar>

        <v-card-actions class="package-dialog-actions">
          <v-spacer></v-spacer>

          <!-- <v-btn
            v-if="$global.setting.devMode === true"
            class="btn-primary"
            flat
            @click.native="publishNewPackage"
          >
            Publish your package
          </v-btn> -->

          <v-btn class="btn-danger" flat @click.native="packageDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import SmoothScrollbar from "../../views/widgets/list/SmoothScrollbar";

import util from "@/engine/utils";
import pm from "@/engine/PackageManager";
import bm from "@/engine/BoardManager";
let packDl = {};
try { packDl = require("@/engine/PackDownloader"); } catch (e) { console.error("[ToolbarPackage] PackDownloader load error:", e); }

// electron shell (fallback ถ้าไม่ได้รันใน Electron)
const shell = (() => {
  try {
    return require("electron").shell;
  } catch (_) {
    return { openExternal: (url) => window.open(url, "_blank") };
  }
})();

let mother = null;

export default {
  components: { SmoothScrollbar },

  created() {
    mother = this; // ใช้ใน pm.listOnlinePackage callback
    const savedResult = localStorage.getItem("kbide.platform.lastResult");
    if (savedResult) {
      try { this.platforms.lastResult = JSON.parse(savedResult); } catch (_) {}
      localStorage.removeItem("kbide.platform.lastResult");
    }
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.packageDialog === true) {
        this.packageDialog = false;
      }
    });
    this.$global.$on("open-package-manager", (payload) => {
      const { onboarding = false } = payload || {};
      this.packageDialog = true;
      this.showOnboardingBanner = onboarding;
    });
    this._onBoardChange = (boardInfo) => { this._checkBoardPlatform(boardInfo); };
    this.$global.$on("board-change", this._onBoardChange);
  },

  data() {
    return {
      packageDialog: false,
      showOnboardingBanner: false,
      boardImageMap: {}, // { boardId: { img: "file://...", title: "..." } }
      publishPackageDialog: false,
      confirmRemoveDialog: false,
      confirmInstallDialog: false,
      searchText: "",
      isInstalling: false,

      // ── Platform Pack state ────────────────────────────────────
      platforms: {
        status: "idle",   // idle | fetching | error
        list: [],         // [{id, title, description, version, url, size, boards, bundled}]
        installed: {},    // {id: {version, installedAt}}
        bundledSet: {},   // {id: true} — platforms bundled with the app
        active: null,     // id of platform currently being installed
        dl: { status: "idle", downloaded: 0, total: 0, speed: 0, etaSec: 0, extracted: 0, total_files: 0 },
        signal: null,
        error: "",
        lastResult: null, // { id, status: 'success'|'error', message? }
      },

      installedPackage: [],
      localPackage: [],
      onlinePackageStatus: "wait",
      onlinePackage: [],
      statusText: "",
      statusProgress: 0,

      // สำหรับจัดการ listener ของ smooth-scrollbar
      _sb: null,
      _onScrollBound: null,
      _pendingScrollToPlat: false,

      filter: {
        defaultLimit: 20,
        currentPage: 1,
        nextOffset: 0,
        menu: false,
        order: {
          init_orders: ["Name", "Newest", "Popular", "Recommended"],
          actual_value: {
            Name: "title",
            Newest: "-modified_on",
            Popular: "installed",
            Recommended: "rating",
          },
          sortby: (this.$global && this.$global.package && this.$global.package.sortby) || "Recommended",
        },
      },
    };
  },

  computed: {
    platformsList() {
      return this.platforms.list || [];
    },

    currentBoardPlatform() {
      return (
        this.$global &&
        this.$global.board &&
        this.$global.board.board_info &&
        this.$global.board.board_info.platform
      ) || "";
    },

    platformHint() {
      const needed = this.currentBoardPlatform;
      if (!needed) return "";
      if (this.isPlatformBundled(needed) || this.isPlatformInstalled(needed)) return "";
      const boardName =
        (this.$global && this.$global.board && this.$global.board.board_info && this.$global.board.board_info.name) || "";
      const plat = this.platformsList.find((p) => p.id === needed);
      if (plat) {
        return `บอร์ด "${boardName}" ต้องการ "${plat.title}" — กด INSTALL เพื่อให้ compile/upload ได้`;
      }
      if (needed) {
        return `บอร์ด "${boardName}" ต้องการ platform "${needed}" — กรุณาติดตั้งก่อนใช้งาน`;
      }
      return "";
    },
  },

  methods: {
    // ── Board image map ───────────────────────────────────────────
    async _loadBoardImageMap() {
      if (Object.keys(this.boardImageMap).length > 0) return;
      try {
        const path = require("path");
        const boards = await bm.listBoard();
        const map = {};
        boards.forEach((b) => {
          if (!b.dir) return;
          const dirName = path.basename(b.dir);
          const imgRel = (b.image || "/static/display.jpg").replace(/^\//, "");
          const imgAbs = path.join(b.dir, imgRel);
          const entry = {
            img: "file://" + imgAbs.replace(/\\/g, "/"),
            title: b.title || b.name || dirName,
          };
          if (b.name) map[b.name] = entry;
          if (dirName && dirName !== b.name) map[dirName] = entry;
        });
        this.boardImageMap = map;
      } catch (_) {}
    },
    _onBoardImgError(boardId) {
      const entry = this.boardImageMap[boardId];
      if (entry) this.$set(this.boardImageMap, boardId, { ...entry, img: null });
    },

    // ── Platform Pack ─────────────────────────────────────────────

    _initBundledSet() {
      const result = {};
      try {
        const fs = window.require("fs");
        const path = window.require("path");
        const platDir = path.join(util.baseDir, "platforms");
        if (fs.existsSync(platDir)) {
          fs.readdirSync(platDir).forEach((name) => {
            if (!name.startsWith(".") && name !== "DO_NOT_REMOVE_FOLDER_HERE") {
              result[name] = true;
            }
          });
        }
      } catch (_) {}
      return result;
    },

    async initPlatforms() {
      try {
        if (typeof packDl.fetchRegistry !== "function") {
          this.platforms.status = "error";
          this.platforms.error = "PackDownloader ไม่ได้โหลด — กรุณา restart KBIDE";
          return;
        }
        this.platforms.installed = packDl.getInstalledPlatforms ? packDl.getInstalledPlatforms() : {};
        this.platforms.bundledSet = this._initBundledSet();
        this.platforms.status = "fetching";
        const registry = await packDl.fetchRegistry();
        this.platforms.list = (registry && registry.platforms) ? registry.platforms : [];
        this.platforms.status = "idle";
        if (this._pendingScrollToPlat) {
          this._pendingScrollToPlat = false;
          this.$nextTick(() => this._scrollToOnlineSection());
        }
      } catch (err) {
        this.platforms.status = "error";
        this.platforms.error = err && err.message ? err.message : String(err);
        console.error("[Platforms] init error:", err);
      }
    },

    installPlatform(plat) {
      if (this.platforms.active) return;
      this.platforms.active = plat.id;
      this.platforms.error = "";
      this.platforms.signal = { cancelled: false };
      this.platforms.dl = { status: "downloading", downloaded: 0, total: plat.size || 0, speed: 0, etaSec: 0, extracted: 0, total_files: 0 };

      packDl.installPlatform(
        plat,
        {
          onDownloadProgress: ({ downloaded, total, speed, etaSec }) => {
            this.platforms.dl.downloaded = downloaded;
            this.platforms.dl.total = total;
            this.platforms.dl.speed = speed;
            this.platforms.dl.etaSec = etaSec;
          },
          onExtractProgress: ({ extracted, total }) => {
            this.platforms.dl.status = "extracting";
            this.platforms.dl.extracted = extracted;
            this.platforms.dl.total_files = total;
          },
          onDone: () => {
            const installed = packDl.getInstalledPlatforms ? packDl.getInstalledPlatforms() : {};
            if (!installed[plat.id]) {
              installed[plat.id] = { version: plat.version, installedAt: new Date().toISOString() };
            }
            this.platforms.installed = installed;
            this.platforms.active = null;
            this.platforms.dl = { status: "idle", downloaded: 0, total: 0, speed: 0, etaSec: 0, extracted: 0, total_files: 0 };
            this.platforms.lastResult = { id: plat.id, status: "success" };
            localStorage.setItem("kbide.platform.lastResult", JSON.stringify({ id: plat.id, status: "success" }));
            setTimeout(() => { location.reload(); }, 1500);
          },
          onError: (err) => {
            this.platforms.installed = packDl.getInstalledPlatforms ? packDl.getInstalledPlatforms() : {};
            this.platforms.active = null;
            this.platforms.error = err && err.message ? err.message : String(err);
            this.platforms.dl = { status: "idle", downloaded: 0, total: 0, speed: 0, etaSec: 0, extracted: 0, total_files: 0 };
            this.platforms.lastResult = { id: plat.id, status: "error", message: this.platforms.error };
            console.error("[installPlatform] error:", err);
          },
        },
        this.platforms.signal,
        { bundledPlatformsDir: util.baseDir + "/platforms" }
      );
    },

    cancelPlatform() {
      packDl.cancelDownload(this.platforms.signal);
      this.platforms.active = null;
      this.platforms.dl = { status: "idle", downloaded: 0, total: 0, speed: 0, etaSec: 0, extracted: 0, total_files: 0 };
    },

    async removePlatform(plat) {
      const res = await this.$dialog.confirm({
        text: `ลบ "${plat.title}" ออก? สามารถติดตั้งใหม่ได้ทีหลัง`,
        title: "ยืนยันการลบ Platform",
      });
      if (res !== true) return;
      try {
        if (typeof packDl.removePlatform === "function") {
          packDl.removePlatform(plat.id);
        }
        this.platforms.installed = packDl.getInstalledPlatforms ? packDl.getInstalledPlatforms() : {};
        this.$dialog.notify.success(`ลบ ${plat.title} สำเร็จ — กรุณา restart KBIDE`);
      } catch (err) {
        this.$dialog.notify.error("ลบ Platform ไม่สำเร็จ: " + err);
      }
    },

    async reinstallPlatform(plat) {
      const res = await this.$dialog.confirm({
        text: `ติดตั้ง "${plat.title}" ใหม่จากอินเทอร์เน็ต? ใช้เมื่อ toolchain มีปัญหา`,
        title: "Reinstall Platform",
      });
      if (res !== true) return;
      this.installPlatform(plat);
    },

    isPlatformBundled(id) {
      return !!(this.platforms.bundledSet && this.platforms.bundledSet[id]);
    },

    isPlatformInstalled(id) {
      return !!(this.platforms.installed && this.platforms.installed[id]);
    },

    isRecommendedPlatform(id) {
      return this.currentBoardPlatform === id;
    },

    formatFileSize(bytes) {
      if (!bytes || bytes === 0) return "";
      return util.humanFileSize(bytes);
    },

    formatSpeed(bps) {
      if (!bps || bps < 1024) return "< 1 KB/s";
      return util.humanFileSize(bps) + "/s";
    },

    formatEta(sec) {
      if (!sec || sec <= 0) return "--";
      if (sec < 60) return `${sec} วิ`;
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${m} นาที${s > 0 ? " " + s + " วิ" : ""}`;
    },

    _checkBoardPlatform(boardInfo) {
      if (!boardInfo || !boardInfo.platform) return;
      const id = boardInfo.platform;
      const bundled = this._initBundledSet();
      if (bundled[id]) return;
      const installed = packDl && packDl.getInstalledPlatforms ? packDl.getInstalledPlatforms() : {};
      if (installed[id]) return;
      this._pendingScrollToPlat = true;
      this.packageDialog = true;
    },

    _scrollToOnlineSection() {
      const el = document.getElementById("kbide-online-section");
      if (!el) return;
      const sb = this._sb || (this.$refs.scrollbar && this.$refs.scrollbar.scrollbar);
      if (sb && typeof sb.scrollTo === "function") {
        sb.scrollTo(0, Math.max(0, el.offsetTop - 16), 350);
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },

    // ── END Platform Pack ─────────────────────────────────────────

    onScrollbarReady(_sb) {
      // SmoothScrollbar emits 'ready' with the instance; our _bindScrollbar() handles binding
    },

    // ---------- SmoothScrollbar binding (ปลอดภัย) ----------
    _bindScrollbar() {
      const comp = this.$refs.scrollbar;
      const sb = comp && comp.scrollbar;
      if (sb && typeof sb.addListener === "function") {
        if (!this._onScrollBound) {
          this._onScrollBound = (status) => this.onScroll(status);
        }
        sb.addListener(this._onScrollBound);
        this._sb = sb;
      } else {
        // ยังไม่พร้อม → ลองใหม่หลัง DOM เสร็จ
        this.$nextTick(() => {
          setTimeout(() => this._bindScrollbar(), 0);
        });
      }
    },
    _unbindScrollbar() {
      const sb =
        this._sb || (this.$refs.scrollbar && this.$refs.scrollbar.scrollbar);
      if (
        sb &&
        typeof sb.removeListener === "function" &&
        this._onScrollBound
      ) {
        try {
          sb.removeListener(this._onScrollBound);
        } catch (_) {}
      }
      this._sb = null;
    },

    // ---------- Utils ----------
    openLink(url) {
      shell.openExternal(url);
    },
    isOnline() {
      return window.navigator.onLine;
    },

    // เรียกตอน scroll สุดล่าง ให้โหลดเพิ่ม
    onScroll(status) {
      if (!status) return;
      if (status.offset && status.limit && status.offset.y >= status.limit.y) {
        this.listOnlinePackage(this.searchText, true);
      }
    },

    // ---------- Packages ----------
    getPackageByName(name) {
      return this.localPackage.find((obj) => obj.name === name);
    },
    getOnlinePackageByName(name) {
      return this.onlinePackage.find((obj) => obj.name === name);
    },

    listAllPackages(name = "") {
      this.listOnlinePackage(name);
      this.listLocalPackage(name);
    },

    listOnlinePackage(name = "", loadNext = false) {
      this.onlinePackageStatus = loadNext ? "OK" : "wait";

      const query = {
        limit: this.filter.defaultLimit,
        page: this.filter.currentPage,
        meta: "page",
        sort: this.filter.order.actual_value[this.filter.order.sortby],
      };

      if (name !== "") {
        query.filter = query.filter || {};
        query.filter.filter2 = {
          logical: "nest",
          title: { logical: "or", contains: name },
          keywords: { logical: "or", contains: name },
        };
      }

      if (loadNext) {
        query.page = query.page + 1;
        query.offset = this.filter.nextOffset;
        if (this.filter.nextOffset == null) return;
      }

      pm.listOnlinePackage(query)
        .then((res) => {
          mother.filter.currentPage = res.meta.page;
          mother.filter.nextOffset = res.meta.next_offset;

          const filtered = [];
          res.packages.forEach((obj) => {
            const f = mother.localPackage.find((elm) => {
              const lc = elm.config.name.en
                ? elm.config.name.en.toLowerCase()
                : elm.config.name.toLowerCase();
              const rm = obj.name.en
                ? obj.name.en.toLowerCase()
                : obj.name.toLowerCase();
              return lc === rm;
            });

            if (f) {
              if (obj.version > f.config.version && obj.status !== "draft") {
                f.status = "UPDATABLE";
                f.nextVersion = obj.version;
              }
            } else {
              obj.status =
                obj.status === "published"
                  ? "READY"
                  : obj.status === "draft"
                  ? "DRAFT"
                  : "ERROR";
              filtered.push(obj);
            }
          });

          if (loadNext) mother.onlinePackage.push(...filtered);
          else mother.onlinePackage = filtered;

          this.onlinePackageStatus = "OK";

          // อัปเดตความสูงสกรอลล์บาร์หลังรายการเปลี่ยน
          this.$nextTick(() => {
            if (this._sb && typeof this._sb.update === "function")
              this._sb.update();
          });
        })
        .catch(() => {
          this.onlinePackageStatus = "ERROR";
        });
    },

    async listLocalPackage(name = "") {
      this.localPackage = [];
      const installedPackage = await pm.packages();
      const listedInstalledPackages = [];

      Object.keys(installedPackage).map((name) => {
        const objData = { name, status: "READY" };
        Object.assign(objData, installedPackage[name]);
        listedInstalledPackages.push(objData);
      });

      this.installedPackage = listedInstalledPackages;

      if (name !== "") {
        this.localPackage = this.installedPackage.filter((obj) =>
          obj.config.title.includes(name)
        );
        this.localPackage = this.localPackage.concat(
          ...this.installedPackage.filter((obj) =>
            obj.config.keywords ? obj.config.keywords.includes(name) : false
          )
        );
      } else {
        this.localPackage = this.installedPackage;
      }

      this.$nextTick(() => {
        if (this._sb && typeof this._sb.update === "function")
          this._sb.update();
      });
    },

    applyFilter() {
      this.filter.menu = false;
      const sortby = this.filter.order.sortby;
      this.$global.package.sortby = sortby;
      this.listAllPackages();
    },

    installOnlinePackage(name) {
      const b = this.getOnlinePackageByName(name);
      b.status = "DOWNLOAD";
      this.statusText = "Downloading";
      this.statusProgress = 0;

      pm.installOnlinePackage(b, (progress) => {
        if (progress.status === "DOWNLOAD") {
          this.statusText = `Downloading ... ${util.humanFileSize(
            progress.state.size.transferred
          )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(2)}Mbps`;
        } else if (progress.status === "UNZIP") {
          b.status = "UNZIP";
          this.statusText = `Unzip file ${progress.state.percentage}%`;
          this.statusProgress = progress.state.percentage;
        }
      })
        .then(() => {
          b.status = "INSTALLED";
          this.statusText = "";
          this.listAllPackages();
          this.$dialog.notify.info("Install success");
          this.$global.$emit("render-packages", this.$global.board.board_info);

          this.$track
            .event("package", "install", {
              evLabel: name,
              evValue: 1,
              clientID: this.$track.clientID,
            })
            .catch(() => {});
        })
        .catch((err) => {
          console.log(err);
          this.statusText = `Error : ${err}`;
          b.status = "ERROR";
          setTimeout(() => {
            b.status = "READY";
            this.statusText = "";
          }, 5000);
        });
    },

    async removePackage(name) {
      const res = await this.$dialog.confirm({
        text:
          "Do you really want to remove " +
          name +
          "? , this process will clear your code.",
        title: "Warning",
      });
      if (res === true) {
        const b = this.getPackageByName(name);
        pm.removePackage(b)
          .then(() => {
            this.$global.blockCode = "";
            this.$dialog.notify.info("Remove package success");
            pm.clearListedPackage();
            this.listAllPackages();
            this.$global.$emit("board-change", this.$global.board.board_info);

            this.$track
              .event("package", "remove", {
                evLabel: name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch(() => {});
          })
          .catch((err) => {
            this.$dialog.notify.error("Cannot remove package : " + err);
          });
      }
    },

    async updatePackage(name) {
      const res = await this.$dialog.confirm({
        text: "Do you want to update " + name + " package?",
        title: "Warning",
      });
      if (res !== true) return;

      const p = this.getPackageByName(name);
      const st = p.status;

      pm.backupPackage(p)
        .then(() => {
          p.status = "DOWNLOAD";
          this.statusText = "Downloading";
          this.statusProgress = 0;
          return pm.installOnlinePackage(p.config, (progress) => {
            if (progress.status === "DOWNLOAD") {
              this.statusText = `Downloading ... ${util.humanFileSize(
                progress.state.size.transferred
              )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(2)}Mbps`;
            } else if (progress.status === "UNZIP") {
              p.status = "UNZIP";
              this.statusText = `Unzip file ${progress.state.percentage}%`;
              this.statusProgress = progress.state.percentage;
            }
          });
        })
        .then(() => {
          p.status = "READY";
          this.statusText = "";
          pm.removePackage(p, true).then(() => {
            this.$dialog.notify.info("Update package success");
            this.listAllPackages();
            setTimeout(() => {
              this.$global.$emit("board-change", this.$global.board.board_info);
            }, 1000);

            this.$track
              .event("package", "update", {
                evLabel: name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch(() => {});
          });
        })
        .catch((err) => {
          this.statusText = `Error : ${err}`;
          p.status = "ERROR";
          setTimeout(() => {
            p.status = st;
            this.statusText = "";
          }, 5000);
          pm.restorePackage(p).then(() => {});
        });
    },

    async publishNewPackage() {
      let res = await this.$dialog.prompt({
        text: "https://github.com/user/repo/",
        title: "Input Package Repository",
      });
      if (res === false) return;

      this.$dialog.notify.info("Please wait...");
      if (!res.endsWith("/")) res += "/";

      pm.publishPackage(res)
        .then(() => {
          this.$dialog.notify.success(
            "submit your package success, please refresh again"
          );
        })
        .catch((err) => {
          if (typeof err === "string") {
            this.$dialog.notify.error(err);
          } else {
            this.$dialog.notify.error(
              "Error something went wrong, please check the log"
            );
          }
          console.error("publish package error -----", err);
        });
    },
  },

  mounted() {
    // ถ้า dialog เปิดอยู่ตั้งแต่เริ่ม ให้ลอง bind ให้เลย (กรณีบางจอ)
    if (this.packageDialog) {
      this.$nextTick(() => this._bindScrollbar());
    }
  },

  beforeDestroy() {
    this._unbindScrollbar();
    this.$global.$off("open-package-manager");
    if (this._onBoardChange) this.$global.$off("board-change", this._onBoardChange);
  },

  watch: {
    packageDialog(val) {
      if (val) {
        // เปิด dialog → รีเซ็ตและ bind หลัง DOM เสร็จ
        this.searchText = "";
        this.filter.nextOffset = 0;
        this.filter.currentPage = 1;

        this.$nextTick(() => {
          this._bindScrollbar();
          this.listAllPackages();
          this.initPlatforms();
          this._loadBoardImageMap();
        });
      } else {
        // ปิด dialog → ถอด listener + reset banner
        this._unbindScrollbar();
        this.showOnboardingBanner = false;
      }
    },
  },
};
</script>

<style lang="stylus">
@import "../../../theme/component-design.styl"

.kbide-package-dialog > .v-card
  background #ffffff !important
  border 1px solid rgba(126, 168, 220, 0.34)
  border-radius 12px !important
  box-shadow 0 14px 34px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important
  color #1f2937 !important

.kbide-package-dialog > .v-card > .v-card__title,
.kbide-package-dialog > .v-card > .v-card__text,
.kbide-package-dialog > .v-card > .v-card__actions
  background transparent !important

.kbide-package-dialog .package-dialog-title
  color #162d54 !important
  font-weight 700
  letter-spacing 0.2px

.kbide-package-dialog > .v-card > .v-divider
  border-color rgba(153, 188, 230, 0.28) !important

// ── Platform Pack ─────────────────────────────────────────────────
.platform-boards-strip
  display flex
  flex-wrap wrap
  gap 6px

.plat-board-thumb
  display flex
  flex-direction column
  align-items center
  width 80px
  cursor default

.plat-board-thumb__img
  width 80px
  height 56px
  object-fit contain
  border-radius 4px
  background rgba(255, 255, 255, 0.06)
  border 1px solid rgba(255, 255, 255, 0.08)
  display block

.plat-board-thumb__fallback
  width 80px
  height 56px
  display flex
  align-items center
  justify-content center
  border-radius 4px
  background rgba(255, 255, 255, 0.05)
  border 1px solid rgba(255, 255, 255, 0.08)
  color #4d6a8a !important

.plat-board-thumb__name
  font-size 12px
  color #ffffff
  text-align center
  margin-top 4px
  max-width 64px
  overflow hidden
  text-overflow ellipsis
  white-space nowrap
  line-height 1.2

// ── Extensions Pack cards ──────────────────────────────────────────
.extpack-card
  border-radius 8px
  padding 4px 8px
  margin-bottom 4px
  border 1px solid rgba(100, 160, 220, 0.2)

.extpack-installed
  background rgba(34, 197, 94, 0.06)
  border-color rgba(34, 197, 94, 0.25)

.extpack-missing
  background rgba(250, 204, 21, 0.06)
  border-color rgba(250, 204, 21, 0.3)

.extpack-progress
  background rgba(59, 130, 246, 0.06)
  border-color rgba(59, 130, 246, 0.3)

.extpack-banner
  font-size 12px
  padding 4px 12px 6px
  border-radius 0 0 6px 6px
  margin-top -4px

.extpack-banner--warn
  background rgba(251, 191, 36, 0.12)
  color #92400e

.extpack-banner--error
  background rgba(239, 68, 68, 0.1)
  color #b91c1c

.extpack-changelog
  color #7a9cc4
  font-size 12px

.theme--dark
  .extpack-installed
    background rgba(34, 197, 94, 0.08)
    border-color rgba(34, 197, 94, 0.3)
  .extpack-missing
    background rgba(250, 204, 21, 0.05)
    border-color rgba(250, 204, 21, 0.25)
  .extpack-progress
    background rgba(59, 130, 246, 0.08)
    border-color rgba(59, 130, 246, 0.3)
  .extpack-banner--warn
    color #fde68a
  .extpack-banner--error
    color #fca5a5

.kbide-package-dialog .search-board .v-label
  color #6b7280 !important

.kbide-package-dialog .search-board .v-input__slot
  background #f2f6fc !important
  border 1px solid rgba(167, 196, 236, 0.6) !important
  border-radius 10px !important
  min-height 40px !important
  padding 0 10px !important

.kbide-package-dialog .search-board .v-input__slot::before,
.kbide-package-dialog .search-board .v-input__slot::after
  display none !important

.kbide-package-dialog .search-board:hover .v-input__slot
  background #f7faff !important
  border-color rgba(190, 215, 245, 0.85) !important

.kbide-package-dialog .search-board.v-input--is-focused .v-input__slot
  background #ffffff !important
  border-color #9dc9ff !important
  box-shadow 0 0 0 2px rgba(123, 177, 245, 0.28) !important

.kbide-package-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-package-dialog .search-board .v-input__append-outer .v-icon
  color #4b628a !important
  opacity 1 !important

.kbide-package-dialog .package-dialog-actions
  padding 10px 12px 12px !important

.kbide-package-dialog .package-dialog-actions .v-btn
  min-width 122px !important
  height 34px !important
  border-radius 8px !important
  background #0c2246 !important
  border 1px solid #234170 !important
  box-shadow 0 1px 0 rgba(255, 255, 255, 0.16) inset, 0 3px 10px rgba(8, 27, 58, 0.28)
  color #ffffff !important
  font-weight 800 !important
  letter-spacing 0.4px !important
  text-shadow 0 1px 1px rgba(0, 0, 0, 0.35) !important
  opacity 1 !important

.kbide-package-dialog .package-dialog-actions .v-btn:hover
  background #15315f !important
  border-color #2e548d !important

.kbide-package-dialog .package-dialog-actions .v-btn:focus
  box-shadow 0 0 0 2px rgba(109, 168, 245, 0.44), 0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28) !important

.kbide-package-dialog .package-dialog-actions .v-btn.btn-success:not(.v-btn--disabled),
.kbide-package-dialog .package-dialog-actions .v-btn.btn-primary:not(.v-btn--disabled)
  background #16a34a !important
  border-color #198f44 !important

.kbide-package-dialog .package-dialog-actions .v-btn.btn-success:not(.v-btn--disabled):hover,
.kbide-package-dialog .package-dialog-actions .v-btn.btn-primary:not(.v-btn--disabled):hover
  background #1ab354 !important
  border-color #1b9f4e !important

.kbide-package-dialog .package-dialog-actions .v-btn.btn-gray-400,
.kbide-package-dialog .package-dialog-actions .v-btn.v-btn--disabled
  background #c7d0dd !important
  border-color #b8c2cf !important
  color #7a8799 !important
  box-shadow none !important
  text-shadow none !important
  opacity 1 !important

// ── Platform action button icon centering ────────────────────────
.plat-action-btn .v-btn__content
  display flex !important
  align-items center !important
  justify-content center !important
  padding 0 !important

.plat-action-btn .v-icon
  display inline-flex !important
  align-items center !important
  justify-content center !important
  margin 0 !important
  line-height 1 !important

.plat-action-btn .v-icon::before
  transform translateY(0) !important
  display block !important
  line-height 1 !important

// ── Install game-style button ─────────────────────────────────────
.plat-action-btn--install
  background linear-gradient(135deg, #16a34a 0%, #15803d 100%) !important
  border 1px solid rgba(22, 163, 74, 0.8) !important
  box-shadow 0 3px 10px rgba(22, 163, 74, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2) !important

.plat-action-btn--install:hover:not(.v-btn--disabled)
  background linear-gradient(135deg, #1ab354 0%, #18924a 100%) !important
  border-color rgba(22, 163, 74, 0.95) !important
  box-shadow 0 5px 12px rgba(22, 163, 74, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25) !important

.plat-action-btn--install .v-icon
  color #ffffff !important
  text-shadow 0 1px 3px rgba(0, 0, 0, 0.3) !important

// ── Reinstall game-style button ───────────────────────────────────
.plat-action-btn--reinstall
  background linear-gradient(135deg, #0c2246 0%, #112b55 100%) !important
  border 1px solid #234170 !important
  box-shadow 0 3px 10px rgba(8, 27, 58, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.16) !important

.plat-action-btn--reinstall:hover:not(.v-btn--disabled)
  background linear-gradient(135deg, #15315f 0%, #1a3c70 100%) !important
  border-color #2e548d !important
  box-shadow 0 5px 12px rgba(8, 27, 58, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.2) !important

.plat-action-btn--reinstall .v-icon
  color #ffffff !important
  text-shadow 0 1px 3px rgba(0, 0, 0, 0.35) !important

// ── Platform idle row (custom layout bypasses Vuetify tile) ──────
.plat-idle-row
  display flex
  align-items center
  padding 8px 16px
  min-height 72px
  cursor default
  transition background 0.15s ease
  border-bottom 1px solid rgba(0,0,0,0.08)
  &:hover
    background rgba(12, 34, 70, 0.04) !important

.plat-idle-row__avatar
  width 20px
  flex-shrink 0
  display flex
  align-items center
  justify-content center
  margin-right 8px
  padding-top 2px

.plat-idle-row__content
  flex 1 1 auto
  overflow hidden
  min-width 0
  display flex
  flex-direction column
  gap 6px

.plat-idle-row__action
  flex-shrink 0
  width 56px
  display flex
  align-items center
  justify-content center

// ── Platform list tiles ───────────────────────────────────────────
.v-list--three-line .v-list__tile__avatar
  margin-top unset !important
  margin-left -5px !important

.plat-list-tile
  background transparent !important
  transition background 0.15s ease
  &:hover
    background rgba(12, 34, 70, 0.04) !important

.plat-list-tile--active
  background rgba(37, 99, 235, 0.04) !important
  border-left 2px solid #2563eb
  &:hover
    background rgba(37, 99, 235, 0.07) !important

// ── Platform icons ────────────────────────────────────────────────
.plat-icon
  font-size 20px !important
.plat-icon--builtin
  color #16a34a !important
.plat-icon--installed
  color #2563eb !important
.plat-icon--default
  color #9ca3af !important
.plat-icon--active
  color #3b82f6 !important

// ── Platform title & version ──────────────────────────────────────
.plat-title
  font-size 16px !important
  font-weight 700 !important
  color #ffffff !important
  display flex !important
  align-items center !important
  flex-wrap wrap !important
  gap 4px
  line-height 1.4
  letter-spacing 0.6px

.plat-version
  font-size 11.5px !important
  font-weight 400 !important
  color #94b3d6 !important

// ── Status chips ──────────────────────────────────────────────────
.plat-chip
  display inline-flex
  align-items center
  height 20px
  padding 0 9px
  border-radius 6px
  font-size 10px
  font-weight 800
  letter-spacing 0.5px
  line-height 1
  vertical-align middle
  text-transform uppercase
  text-shadow 0 1px 2px rgba(0, 0, 0, 0.25)

.plat-chip--builtin
  background linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)
  color #ffffff
  border 1px solid rgba(37, 99, 235, 0.8)
  box-shadow 0 3px 8px rgba(37, 99, 235, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)

.plat-chip--installed
  background linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)
  color #ffffff
  border 1px solid rgba(37, 99, 235, 0.8)
  box-shadow 0 3px 8px rgba(37, 99, 235, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)

.plat-chip--recommended
  background linear-gradient(135deg, #ca8a04 0%, #a16207 100%)
  color #ffffff
  border 1px solid rgba(202, 138, 4, 0.8)
  box-shadow 0 3px 8px rgba(202, 138, 4, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)

.plat-chip--success
  background linear-gradient(135deg, #16a34a 0%, #15803d 100%)
  color #ffffff
  border 1px solid rgba(22, 163, 74, 0.8)
  box-shadow 0 3px 8px rgba(22, 163, 74, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)

.plat-chip--error
  background linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)
  color #ffffff
  border 1px solid rgba(220, 38, 38, 0.8)
  box-shadow 0 3px 8px rgba(220, 38, 38, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)
  cursor help

.plat-list-tile--recommended
  background rgba(27, 109, 224, 0.1) !important

// ── Platform hint banner ──────────────────────────────────────────
.plat-hint-banner
  display flex
  align-items center
  gap 10px
  font-size 12.5px
  font-weight 500
  line-height 1.6
  color #c8d8f0
  background linear-gradient(135deg, #0c1e3d 0%, #0f2650 100%)
  border-top 1px solid rgba(62, 106, 173, 0.4)
  border-bottom 1px solid rgba(62, 106, 173, 0.4)
  border-left 3px solid #1b6de0
  border-right none
  border-radius 0
  padding 9px 14px
  margin 0 0 2px 0
  box-shadow inset 0 1px 0 rgba(255, 255, 255, 0.05)

.plat-hint-icon
  color #60a5fa !important
  font-size 20px !important
  flex-shrink 0

.plat-hint-text
  flex 1

// ── Onboarding banner (shown when opened from Welcome SKIP) ──────
.pkg-onboarding-banner
  display flex
  align-items flex-start
  gap 12px
  font-size 12.5px
  font-weight 400
  line-height 1.7
  color #c8d8f0
  background linear-gradient(135deg, #0c1e3d 0%, #0f2650 100%)
  border-top 1px solid rgba(62, 106, 173, 0.4)
  border-bottom 1px solid rgba(62, 106, 173, 0.4)
  border-left 3px solid #1b6de0
  padding 12px 16px
  margin 0
  box-shadow inset 0 1px 0 rgba(255, 255, 255, 0.05)

.pkg-onboarding-icon
  color #60a5fa !important
  font-size 22px !important
  flex-shrink 0
  margin-top 2px

.pkg-onboarding-text
  flex 1
  strong
    color #e8f0ff
    font-weight 700

.pkg-onboarding-close
  flex-shrink 0
  margin -4px -6px 0 0
  opacity 0.45
  &:hover
    opacity 1

.pkg-onboarding-chip
  display inline-flex
  align-items center
  height 18px
  background linear-gradient(135deg, #d97706 0%, #b45309 100%)
  color #ffffff
  padding 0 8px
  border-radius 6px
  font-size 10px
  font-weight 800
  letter-spacing 0.5px
  text-transform uppercase
  text-shadow 0 1px 2px rgba(0, 0, 0, 0.25)
  border 1px solid rgba(217, 119, 6, 0.8)
  box-shadow 0 2px 6px rgba(217, 119, 6, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)
  vertical-align middle

// ── Progress bar & text ───────────────────────────────────────────
.plat-progress
  border-radius 4px !important
.plat-progress-text
  font-size 11.5px !important
  color #5f7394 !important

// ── Buttons ───────────────────────────────────────────────────────
.plat-btn
  border-radius 6px !important
  font-size 11.5px !important
  font-weight 700 !important
  letter-spacing 0.5px !important
  text-transform uppercase !important
  box-shadow none !important
  height 28px !important
  min-width 76px !important

.plat-btn--install
  background #0c2246 !important
  border 1px solid #1e3a6e !important
  color #ffffff !important
  &:hover:not(.v-btn--disabled)
    background #15315f !important
    border-color #2a4f8f !important
  &.v-btn--disabled
    background #c7d0dd !important
    border-color #b8c2cf !important
    color #7a8799 !important

.plat-dl-content
  overflow hidden !important
  min-width 0 !important

.plat-dl-action
  flex 0 0 48px !important
  min-width 48px !important
  padding-left 8px !important

.plat-btn--cancel
  background transparent !important
  border 1px solid rgba(220, 38, 38, 0.35) !important
  color #dc2626 !important
  &:hover
    background rgba(220, 38, 38, 0.06) !important
    border-color rgba(220, 38, 38, 0.55) !important

.plat-btn--remove
  background transparent !important
  border none !important
  color #b91c1c !important
  opacity 0.55
  &:hover:not(.v-btn--disabled)
    opacity 1
    background rgba(220, 38, 38, 0.08) !important
  &.v-btn--disabled
    opacity 0.25

// ── Dark mode overrides ───────────────────────────────────────────
.theme--dark
  .plat-list-tile:hover
    background rgba(87, 117, 161, 0.1) !important
  .plat-list-tile--active
    background rgba(37, 99, 235, 0.08) !important
    &:hover
      background rgba(37, 99, 235, 0.13) !important
  .plat-title
    color #d8e3f4 !important
  .plat-version
    color #8fa3c0 !important
  .plat-icon--default
    color #6b7280 !important
  .plat-chip--builtin
    background linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)
    color #ffffff
    border-color rgba(37, 99, 235, 0.7)
    box-shadow 0 3px 8px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15)
  .plat-chip--installed
    background linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)
    color #ffffff
    border-color rgba(37, 99, 235, 0.7)
    box-shadow 0 3px 8px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15)
  .plat-chip--recommended
    background linear-gradient(135deg, #a16207 0%, #854d0e 100%)
    color #ffffff
    border-color rgba(202, 138, 4, 0.7)
    box-shadow 0 3px 8px rgba(202, 138, 4, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15)
  .plat-chip--success
    background linear-gradient(135deg, #15803d 0%, #166534 100%)
    color #ffffff
    border-color rgba(22, 163, 74, 0.7)
    box-shadow 0 3px 8px rgba(22, 163, 74, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.15)
  .plat-chip--error
    background linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)
    color #ffffff
    border-color rgba(220, 38, 38, 0.7)
    box-shadow 0 3px 8px rgba(220, 38, 38, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.15)
  .plat-list-tile--recommended
    background rgba(27, 109, 224, 0.12) !important
  .plat-hint-banner
    color #93b8e6 !important
    background linear-gradient(135deg, #070f1e 0%, #0a1628 100%)
    border-top-color rgba(44, 86, 150, 0.35)
    border-bottom-color rgba(44, 86, 150, 0.35)
  .plat-hint-icon
    color #60a5fa !important
  .pkg-onboarding-banner
    color #93b8e6 !important
    background linear-gradient(135deg, #070f1e 0%, #0a1628 100%)
    border-top-color rgba(44, 86, 150, 0.35)
    border-bottom-color rgba(44, 86, 150, 0.35)
    border-left-color #1b6de0
  .pkg-onboarding-icon
    color #60a5fa !important
  .pkg-onboarding-text
    color #93b8e6 !important
    strong
      color #c8d8f0 !important
  .pkg-onboarding-chip
    background linear-gradient(135deg, #b45309 0%, #92400e 100%)
    color #ffffff
    border-color rgba(180, 83, 9, 0.8)
    box-shadow 0 2px 6px rgba(180, 83, 9, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.15)
  .pkg-onboarding-close
    color rgba(147, 184, 230, 0.5) !important
    &:hover
      color #ffffff !important
  .plat-progress-text
    color #8fa3c0 !important
  .plat-btn--install
    background #1a3a6e !important
    border-color #2a5299 !important
    &:hover:not(.v-btn--disabled)
      background #1e4080 !important
  .plat-btn--cancel
    color #f87171 !important
    border-color rgba(248, 113, 113, 0.35) !important
    &:hover
      background rgba(248, 113, 113, 0.08) !important
  .plat-btn--remove
    color #f87171 !important
    &:hover:not(.v-btn--disabled)
      background rgba(248, 113, 113, 0.10) !important

.text-info-status {
  position: absolute;
  font-size: 12px;
  right: 0px;
  background-color: white;
  margin: 0;
  margin-right: 10px;
  bottom: 2px;
  z-index: 999;
}

.trash-remove-btn .v-btn__content
  display flex
  align-items center
  justify-content center
  width 100%
  height 100%

.trash-remove-btn .v-icon
  display inline-flex
  align-items center
  justify-content center
  width 16px
  height 16px
  font-size 14px
  line-height 1
  margin 0
  vertical-align middle

.trash-remove-btn .v-icon::before
  display block
  line-height 1
  margin 0
  position static
  transform translateY(0)

.update-action-btn .v-btn__content
  display flex
  align-items center
  justify-content center
  width 100%
  height 100%

.update-action-btn .v-icon
  display inline-flex
  align-items center
  justify-content center
  width 16px
  height 16px
  font-size 14px
  line-height 1
  margin 0
  vertical-align middle

.update-action-btn .v-icon::before
  display block
  line-height 1
  margin 0
  position static
  transform translateY(0)

.kbide-package-dialog .download-fab-btn .v-btn__content
  display flex !important
  align-items center !important
  justify-content center !important
  padding 0 !important

.kbide-package-dialog .download-fab-btn .v-icon
  display inline-flex !important
  align-items center !important
  justify-content center !important
  margin 0 !important
  line-height 1 !important

.kbide-package-dialog .download-fab-btn .v-icon::before
  transform translateY(1px) !important

.search-board {
  width: 40px;
  margin-bottom: -10px !important;
}

/* ===== Dark mode overrides for package dialog ===== */
.kbide-dark-page .kbide-package-dialog > .v-card {
  background: #101721 !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.6) !important;
  color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-package-dialog .package-dialog-title {
  color: #e8f0ff !important;
}

.kbide-dark-page .kbide-package-dialog > .v-card > .v-divider,
.kbide-dark-page .kbide-package-dialog .v-divider {
  border-color: rgba(87, 117, 161, 0.3) !important;
}

/* Search input */
.kbide-dark-page .kbide-package-dialog .search-board .v-label {
  color: #7a9cc4 !important;
}

.kbide-dark-page .kbide-package-dialog .search-board .v-input__slot {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.35) !important;
}

.kbide-dark-page .kbide-package-dialog .search-board:hover .v-input__slot {
  background: #1e2d45 !important;
  border-color: rgba(109, 155, 215, 0.5) !important;
}

.kbide-dark-page .kbide-package-dialog .search-board.v-input--is-focused .v-input__slot {
  background: #1a2840 !important;
  border-color: #4d8fd6 !important;
  box-shadow: 0 0 0 2px rgba(77, 143, 214, 0.25) !important;
}

.kbide-dark-page .kbide-package-dialog .search-board input {
  color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-package-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-dark-page .kbide-package-dialog .search-board .v-input__append-outer .v-icon,
.kbide-dark-page .kbide-package-dialog .search-board .v-input__append-inner .v-icon {
  color: #7a9cc4 !important;
}

/* Section subheaders */
.kbide-dark-page .kbide-package-dialog .v-subheader {
  color: #94b3d6 !important;
}

/* Package list items */
.kbide-dark-page .kbide-package-dialog .list-title {
  background-color: transparent !important;
}

.kbide-dark-page .kbide-package-dialog .list-title:hover {
  background: rgba(87, 117, 161, 0.12) !important;
}

.kbide-dark-page .kbide-package-dialog .v-list {
  background: transparent !important;
}

.kbide-dark-page .kbide-package-dialog .v-list__tile__title {
  color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-package-dialog .v-list__tile__title strong {
  color: #e8f0ff !important;
}

.kbide-dark-page .kbide-package-dialog .v-list__tile__title .body-1 {
  color: #7a9cc4 !important;
}

.kbide-dark-page .kbide-package-dialog .v-list__tile__title a {
  color: #60a5fa !important;
}

.kbide-dark-page .kbide-package-dialog .v-list__tile__sub-title {
  color: #7a9cc4 !important;
}

/* Disabled action buttons */
.kbide-dark-page .kbide-package-dialog .package-dialog-actions .v-btn.btn-gray-400,
.kbide-dark-page .kbide-package-dialog .package-dialog-actions .v-btn.v-btn--disabled {
  background: #1e2d3f !important;
  border-color: rgba(87, 117, 161, 0.3) !important;
  color: #4a6080 !important;
  box-shadow: none !important;
  text-shadow: none !important;
}

/* text-info-status */
.kbide-dark-page .kbide-package-dialog .text-info-status {
  background-color: #182032 !important;
  color: #94b3d6 !important;
}

/* Download button — make visible against dark background */
.kbide-dark-page .kbide-package-dialog .download-fab-btn {
  background-color: #2563eb !important;
  border-color: #1d4ed8 !important;
}

.kbide-dark-page .kbide-package-dialog .download-fab-btn:hover {
  background-color: #3b82f6 !important;
  border-color: #2563eb !important;
}

.kbide-dark-page .kbide-package-dialog .download-fab-btn .v-icon {
  color: #ffffff !important;
}
</style>
