<template>
  <div
    id="appRoot"
    :style="{ '--kb-toolbar-height': `${toolbarHeight}px` }"
  >
    <template v-if="!$route.meta.public">
      <v-app class="app" id="inspire">
        <app-toolbar
          v-if="
            $global.editor && $global.editor.mode !== 4 && !$route.meta.public
          "
          ref="toolbar"
          class="app--toolbar"
          @created="createToolbar"
        />

        <v-content>
          <!-- Page Header -->
          <div class="page-wrapper">
            <!-- screen divider (into 3 section page,rightTab,bottomTab) -->
            <multipane
              @paneResizeStop="onResizePanel"
              class="multiplate-warper"
              layout="horizontal"
            >
              <!-- upper pane -->
              <multipane
                :style="[
                  $global.ui.bottomTab.length > 0
                    ? {}
                    : { width: '100%', height: '100%' },
                ]"
                @paneResizeStop="onResizePanel"
                class="vertical-panes"
                layout="vertical"
              >
                <!-- left page -->
                <div
                  :style="[
                    $global.ui.rightTab.length > 0
                      ? { display: 'block' }
                      : { width: '100%', height: '100%', display: 'block' },
                  ]"
                  class="page-navigation-display"
                >
                  <router-view></router-view>
                </div>

                <multipane-resizer
                  v-if="$global.ui.rightTab.length > 0"
                ></multipane-resizer>

                <!-- right tab -->
                <div
                  :style="[
                    { flexGrow: 1 },
                    $global.ui.rightTab.length > 0
                      ? { 'min-width': '20%', display: 'block' }
                      : { display: 'none' },
                  ]"
                  class="pane"
                >
                  <v-tabs
                    color="primary"
                    dark
                    ref="rtabs"
                    slider-color="yellow"
                    v-model="$global.ui.rightTabModel"
                  >
                    <draggable
                      :options="{ group: 'tab-group' }"
                      class="v-tabs__container"
                      v-model="$global.ui.rightTab"
                    >
                      <!-- tab header -->
                      <v-tab
                        :href="`#rtab-${tab.name}`"
                        :key="index"
                        v-for="(tab, index) in $global.ui.rightTab"
                      >
                        {{ tab.title }}
                        <v-btn
                          @click="closeTab(tab.name)"
                          class="close-tab-btn-control"
                          icon
                          small
                        >
                          <v-icon dark>fa-close</v-icon>
                        </v-btn>
                      </v-tab>
                      <!-- end -->
                    </draggable>

                    <!-- tab body -->
                    <v-tab-item
                      :key="`rtab-${tab.name}`"
                      :value="`rtab-${tab.name}`"
                      v-for="(tab, index) in $global.ui.rightTab"
                    >
                      <component
                        v-if="!tab.component.startsWith('.')"
                        :is="tab.component"
                        :key="index"
                      />
                      <async-component
                        v-else
                        :key="index"
                        :target="tab.component"
                      />
                    </v-tab-item>
                    <!-- end -->
                  </v-tabs>
                </div>
              </multipane>

              <multipane-resizer
                v-if="$global.ui.bottomTab.length > 0"
              ></multipane-resizer>

              <!-- lower pane -->
              <div class="bottom-tab" v-if="$global.ui.bottomTab.length > 0">
                <v-tabs
                  color="primary"
                  dark
                  slider-color="yellow"
                  v-model="$global.ui.bottomTabModel"
                >
                  <draggable
                    :options="{ group: 'tab-group' }"
                    class="v-tabs__container"
                    v-model="$global.ui.bottomTab"
                  >
                    <!-- tab header -->
                    <v-tab
                      :href="`#btab-${tab.name}`"
                      :key="index"
                      v-for="(tab, index) in $global.ui.bottomTab"
                    >
                      {{ tab.title }}
                      <v-btn
                        @click="closeTab(tab.name)"
                        class="close-tab-btn-control"
                        icon
                        small
                      >
                        <v-icon dark>fa-close</v-icon>
                      </v-btn>
                    </v-tab>
                    <!-- end -->
                  </draggable>

                  <!-- tab body -->
                  <v-tab-item
                    :key="`btab-${tab.name}`"
                    :value="`btab-${tab.name}`"
                    v-for="(tab, index) in $global.ui.bottomTab"
                  >
                    <component
                      v-if="!tab.component.startsWith('.')"
                      :is="tab.component"
                      :key="index"
                    />
                    <async-component
                      v-else
                      :key="index"
                      :target="tab.component"
                    />
                  </v-tab-item>
                  <!-- end -->
                </v-tabs>
              </div>
            </multipane>
          </div>
        </v-content>

        <!-- left drawer -->
        <v-navigation-drawer
          class="setting-drawer"
          fixed
          hide-overlay
          left
          temporary
          v-model="$global.ui.leftDrawerComponent"
        >
          <async-component :target="$global.ui.leftDrawerComponent" />
        </v-navigation-drawer>

        <!-- right drawer -->
        <v-navigation-drawer
          class="setting-drawer"
          fixed
          hide-overlay
          right
          temporary
          v-model="$global.ui.rightDrawerComponent"
        >
          <async-component :target="$global.ui.rightDrawerComponent" />
        </v-navigation-drawer>

        <app-footer />
      </v-app>
    </template>

    <template v-else>
      <transition>
        <keep-alive>
          <router-view :key="$route.fullpath" />
        </keep-alive>
      </transition>
    </template>

    <!-- Snackbar -->
    <v-snackbar
      :bottom="$global.ui.snackbarConfig.y === 'bottom'"
      :color="$global.ui.snackbarConfig.color"
      :left="$global.ui.snackbarConfig.x === 'left'"
      :multi-line="$global.ui.snackbarConfig.mode === 'multi-line'"
      :right="$global.ui.snackbarConfig.x === 'right'"
      :timeout="$global.ui.snackbarConfig.timeout"
      :top="$global.ui.snackbarConfig.y === 'top'"
      :vertical="$global.ui.snackbarConfig.mode === 'vertical'"
      v-model="$global.ui.snackbarStatus"
    >
      <span style="display:flex;align-items:center;gap:8px;color:#ffffff">
        <v-icon v-if="$global.ui.snackbarConfig.icon" small style="color:#ffffff;flex-shrink:0">{{ $global.ui.snackbarConfig.icon }}</v-icon>
        {{ $global.ui.snackbarConfig.text }}
      </span>
      <v-btn @click.native="$global.ui.snackbarStatus = false" dark flat icon>
        <v-icon>close</v-icon>
      </v-btn>
    </v-snackbar>

    <app-updater />
    <!-- <ai-explain-panel /> --> <!-- [AI disabled] -->

    <!-- Welcome dialog -->
    <v-dialog persistent v-model="firstUseDialog" max-width="560" content-class="welcome-dialog">
      <v-card>
        <v-card-title>
          <span class="headline">Welcome to KBIDE</span>
        </v-card-title>

        <v-card-text>
          <p class="title">New IDE for everyone.</p>

          <!-- ✅ Update info from GitHub -->
          <div class="update-block">
            <template v-if="updateLoading">
              <p class="subtitle">กำลังโหลดข้อมูลอัปเดต…</p>
            </template>

            <template v-else-if="updateError">
              <p class="subtitle" style="color: #d32f2f">
                โหลดข้อมูลอัปเดตไม่ได้: {{ updateError }}
              </p>
            </template>

            <template v-else-if="updates.length">
              <div v-for="(u, idx) in updates" :key="idx" class="update-item">
                <p class="update-meta-title">{{ u.title || "รายละเอียดการอัปเดต" }}</p>
                <p class="update-meta-version">เวอร์ชันล่าสุด: <strong>{{ u.new_version }}</strong></p>
                <div class="update-desc">
                  <template v-for="(line, i) in u.description">
                    <div v-if="!line.startsWith('-')" :key="'h'+i" class="update-desc-head">{{ line }}</div>
                    <div v-else :key="'l'+i" class="update-desc-line">
                      <span class="update-desc-bullet">▸</span>{{ line.slice(1).trim() }}
                    </div>
                  </template>
                </div>

                <div class="mt-1" v-if="safeGitUrl(u.git)">
                  <a
                    :href="safeGitUrl(u.git)"
                    target="_blank"
                    rel="noopener"
                    class="all-versions-link"
                    >Version ทั้งหมด</a
                  >
                </div>
              </div>
            </template>

            <template v-else>
              <p class="subtitle">ยังไม่มีข้อมูลอัปเดต</p>
            </template>
          </div>

          <p class="welcome-note" style="margin-top: 10px">
            *Note : 'Click' are disabled until the tour end.
          </p>

          <div
            class="welcome-checkbox mt-2"
            @click.stop="showAgain = !showAgain"
          >
            <v-icon
              class="welcome-checkbox__icon"
              :color="showAgain ? 'teal darken-2' : ''"
              style="pointer-events: none"
            >
              {{ showAgain ? "check_box" : "check_box_outline_blank" }}
            </v-icon>
            <span class="welcome-checkbox__label">
              แสดงหน้าต่างนี้เมื่อเปิดครั้งถัดไป
            </span>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <!-- prettier-ignore -->
          <v-btn class="welcome-btn welcome-update-btn" :disabled="isUpdateCurrent" @click="openUpdateManager"><v-icon small left>fa-download</v-icon>UPDATE</v-btn>

          <!-- <v-btn class="welcome-btn welcome-btn--primary" @click="startTour('en')">
            START TOUR
          </v-btn>
          <v-btn class="welcome-btn welcome-btn--secondary" @click="startTour('th')">
            แสดงคำแนะนำภาษาไทย
          </v-btn> -->
          <v-tooltip bottom>
            <template v-slot:activator="{ on }">
              <!-- prettier-ignore -->
              <v-btn v-on="on" class="welcome-btn welcome-btn--success" style="color:#fff !important;background:linear-gradient(135deg,#22b455 0%,#1b9a47 100%) !important;border:1px solid rgba(41,171,92,.95) !important;box-shadow:0 5px 12px rgba(20,108,53,.28) !important;" @click="skipTour">
                CLOSE
              </v-btn>
            </template>
            <span>You can start again in Help > IDE Tour</span>
          </v-tooltip>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- End-of-tour dialog -->
    <v-dialog persistent v-model="endDialog" max-width="400">
      <v-card>
        <v-card-title>
          <span class="headline">{{ endDialogTitle }}</span>
        </v-card-title>
        <v-card-text v-html="endDialogText"></v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-tooltip bottom>
            <template v-slot:activator="{ on }">
              <v-btn
                v-on="on"
                color="blue darken-1"
                flat
                @click="endDialog = false"
              >
                OK
              </v-btn>
            </template>
            <span>You can start again in Help > IDE Tour</span>
          </v-tooltip>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-tour
      name="ideTour"
      :steps="tourStep"
      :callbacks="tourCallbacks"
      :options="tourOptions"
    />
  </div>
</template>

<script>
import Vue from "vue";
//========= load manager ==========//
import bm from "@/engine/BoardManager";
import pm from "@/engine/PackageManager";
import AppEvents from "./event";
import util from "@/engine/utils";
import TourSteps from "./tour";
const electron = require("electron");
const fs = require("fs");
const path = require("path");
//========= updating =========//
import AppUpdater from "@/engine/updater/AppUpdater";
// import AIExplainPanel from "@/engine/components/AIExplainPanel"; // [AI disabled]

require("vue-tour/dist/vue-tour.css");

export default {
  components: {
    AppToolbar: () => import("@/engine/views/AppToolbar"),
    Multipane: () => import("vue-multipane").then(({ Multipane }) => Multipane),
    MultipaneResizer: () =>
      import("vue-multipane").then(({ MultipaneResizer }) => MultipaneResizer),
    draggable: () => import("vuedraggable"),
    AsyncComponent: () => import("@/engine/AsyncComponent"),
    AppFooter: () => import("@/engine/views/AppFooter"),
    AppUpdater,
    // AiExplainPanel: AIExplainPanel, // [AI disabled]
  },
  data() {
    return {
      expanded: true,
      toolbarHeight: 64,
      _toolbarHeightRaf: null,

      // เปิดครั้งแรกตามค่าที่บันทึก; ถ้ายังไม่เคยตั้ง ให้ถือว่า true = ให้โชว์
      firstUseDialog: this.$global.setting.firstUse !== false,
      // v-model ของสวิตช์
      showAgain: this.$global.setting.firstUse !== false,

      endDialog: false,
      endDialogText: TourSteps.endDialog.content.en,
      endDialogTitle: TourSteps.endDialog.title.en,
      tourStep: TourSteps.en,
      tourCallbacks: {
        onPreviousStep: this.tourPreviousStep,
        onNextStep: this.tourNextStep,
        onStop: this.tourStop,
      },
      tourOptions: {
        labels: TourSteps.button.en,
      },
      tourLang: "en",

      // อัปเดตจาก GitHub
      updates: [],
      updateLoading: false,
      updateError: "",
      currentAppVersion: "",
    };
  },
  mounted() {
    this.toolbarHeight = this.detectToolbarHeight();
    this.$nextTick(() => this.syncToolbarHeight());
    window.addEventListener("resize", this.syncToolbarHeight);
    this._injectSerialDarkCSS();
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.syncToolbarHeight);
    if (this._toolbarHeightRaf) {
      cancelAnimationFrame(this._toolbarHeightRaf);
      this._toolbarHeightRaf = null;
    }
  },
  async created() {
    AppEvents.forEach((item) => {
      this.$on(item.name, item.callback);
    });
    window.getApp = this;

    try {
      this.currentAppVersion = String(
        electron.ipcRenderer.sendSync("app-get-version") || ""
      );
    } catch (_) {
      this.currentAppVersion = "";
    }

    // theme
    const DEFAULT_THEME_COLOR = "#041634";
    const currentThemeColor = String(this.$global.setting.color || "")
      .trim()
      .toLowerCase();
    if (!currentThemeColor || currentThemeColor === "#009688") {
      this.$global.setting.color = DEFAULT_THEME_COLOR;
    }
    this.$vuetify.theme.primary = this.$global.setting.color || DEFAULT_THEME_COLOR;
    this.$global.$emit("theme-change", this.$vuetify.theme.primary);

    // subscribe events (ห้าม await ที่นี่)
    this.$global.$on("board-change", this.renderComponents);
    this.$global.$on("check-update", this.checkUpdate);
    this.$global.$on("render-packages", this.renderComponents);

    // โฟลเดอร์ชอร์ตคัต
    electron.ipcRenderer.on("file-board-folder", () => {
      electron.shell.openPath(util.boardDir);
    });
    electron.ipcRenderer.on("file-platform-folder", () => {
      electron.shell.openPath(util.platformDir);
    });
    electron.ipcRenderer.on("file-plugin-folder", () => {
      electron.shell.openPath(util.pluginDir);
    });

    // เปิดทัวร์จากเมนู Help
    electron.ipcRenderer.on("help-tour", () => {
      this.$global.setting.firstUse = true;
      this.showAgain = true;
      window.getApp.firstUseDialog = true;
    });
    electron.ipcRenderer.on("package-menu-event", (_, eventName) => {
      if (eventName) {
        Vue.prototype.$global.$emit(eventName);
      }
    });

    electron.ipcRenderer.on("kbide-calibration-data", (_, payload) => {
      const line = payload && payload.line ? payload.line.trim() : "";
      if (!line) return;
      const isFront = line.startsWith("CAL_F:");
      const raw = line.substring(6).split(",").map(Number);
      const N = raw.length / 2;
      const BlocklyLib = Vue.prototype.$global.editor && Vue.prototype.$global.editor.Blockly;
      if (!BlocklyLib) return;
      const workspace = BlocklyLib.mainWorkspace;
      if (!workspace) return;
      const blocks = workspace.getAllBlocks(false);
      let found = false;
      let foundBlk = null;
      for (const blk of blocks) {
        if (isFront && blk.type === "PuppyBot_PID_setmode_sensor" && N === 8) {
          for (let i = 0; i < 8; i++) {
            blk.setFieldValue(String(raw[i * 2]), "MIN_MF" + i);
            blk.setFieldValue(String(raw[i * 2 + 1]), "MAX_MF" + i);
          }
          foundBlk = blk; found = true; break;
        } else if (isFront && blk.type === "PuppyBot_PID_setPin" && N === 16) {
          for (let i = 0; i < 16; i++) {
            blk.setFieldValue(String(raw[i * 2]), "MIN_" + i);
            blk.setFieldValue(String(raw[i * 2 + 1]), "MAX_" + i);
          }
          foundBlk = blk; found = true; break;
        } else if (
          !isFront &&
          blk.type === "PuppyBot_PID_setmode_sensor_B" &&
          N === 8
        ) {
          for (let i = 0; i < 8; i++) {
            blk.setFieldValue(String(raw[i * 2]), "MIN_MB" + i);
            blk.setFieldValue(String(raw[i * 2 + 1]), "MAX_MB" + i);
          }
          foundBlk = blk; found = true; break;
        } else if (
          !isFront &&
          blk.type === "PuppyBot_PID_setPin16_B" &&
          N === 16
        ) {
          for (let i = 0; i < 16; i++) {
            blk.setFieldValue(String(raw[i * 2]), "MIN_B" + i);
            blk.setFieldValue(String(raw[i * 2 + 1]), "MAX_B" + i);
          }
          foundBlk = blk; found = true; break;
        }
      }
      if (foundBlk) {
        try { foundBlk.render(); } catch (e) { /* ignore */ }
        try { workspace.render(); } catch (e) { /* ignore */ }
      }
      if (found) {
        Vue.prototype.$global.ui.snackbar(
          "Calibration applied to SetPIN block",
          "success",
          "right",
          "bottom",
          4000
        );
      } else {
        Vue.prototype.$global.ui.snackbar(
          "Calibration received but no matching SetPIN block found",
          "warning",
          "right",
          "bottom",
          4000
        );
      }
    });

    // analytics
    this.$track
      .pageview("/", "/home", document.title)
      .then((response) => {
        window.getApp.$track.clientID = response.clientID;
        window.getApp.$track.set("clientID", response.clientID);
        return response;
      })
      .catch((err) => err);

    // โหลดข้อมูลอัปเดต
    this.fetchUpdates();
  },

  watch: {
    showAgain(val) {
      this.$global.setting.firstUse = val;
    },
  },

  computed: {
    isUpdateCurrent() {
      if (!this.updates || this.updates.length === 0) return false;
      const normalize = (v) =>
        String(v || "")
          .trim()
          .replace(/^v/i, "");
      const compareVer = (a, b) => {
        const pa = normalize(a).split(".").map(Number);
        const pb = normalize(b).split(".").map(Number);
        for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
          const d = (pa[i] || 0) - (pb[i] || 0);
          if (d !== 0) return d;
        }
        return 0;
      };
      const appVer = normalize(this.currentAppVersion);
      if (!appVer) return false;
      // disable when no remote version is higher than the installed version
      return !this.updates.some(
        (u) => compareVer(normalize(u.new_version), appVer) > 0
      );
    },
  },

  methods: {
    _injectSerialDarkCSS() {
      const id = "kbide-serial-dark-override";
      if (document.getElementById(id)) return;
      const style = document.createElement("style");
      style.id = id;
      // Use data-v attribute from compiled SerialMonitor scoped CSS to get
      // higher specificity (0,5,0) vs scoped's (0,3,0) — wins regardless of inject order
      const dv = "data-v-5f170220";
      style.textContent = [
        `.kbide-dark-page [${dv}].serial-console .serial-postfix-toggle .v-btn{background:#2c3f60!important;background-color:#2c3f60!important;color:#c8daf4!important;border:1px solid rgba(100,140,200,0.55)!important}`,
        `.kbide-dark-page [${dv}].serial-console .serial-postfix-toggle .v-btn--active{background:#1a3a6e!important;background-color:#1a3a6e!important;color:#e8f0ff!important;border-color:#3468b0!important}`,
        `.kbide-dark-page [${dv}].serial-console .serial-btn.serial-btn-primary{background:#1e50a0!important;background-color:#1e50a0!important;color:#fff!important;border:1px solid #2563c8!important}`,
        `.kbide-dark-page [${dv}].serial-console .serial-btn.serial-btn-primary:not(.v-btn--disabled):hover{background:#2563eb!important;background-color:#2563eb!important}`,
        `.kbide-dark-page [${dv}].serial-console .serial-message-input .v-label{color:#8aafd4!important;opacity:1!important}`,
        `.kbide-dark-page [${dv}].serial-console .serial-message-input input::placeholder{color:#8aafd4!important;opacity:1!important}`,
        `.kbide-dark-page [${dv}].serial-console .serial-btn.serial-btn-secondary{background:#243252!important;color:#c8daf4!important;border:1px solid rgba(100,140,200,0.5)!important}`,
      ].join(" ");
      document.head.appendChild(style);
    },
    detectToolbarHeight() {
      try {
        if (
          electron &&
          electron.ipcRenderer &&
          typeof electron.ipcRenderer.sendSync === "function"
        ) {
            const mode = electron.ipcRenderer.sendSync("window-frame-mode");
          if (mode && typeof mode.custom === "boolean") {
            return mode.custom ? 112 : 64;
          }
        }
      } catch (e) {
        //
      }
      return 64;
    },
    syncToolbarHeight() {
      if (this._toolbarHeightRaf) {
        cancelAnimationFrame(this._toolbarHeightRaf);
        this._toolbarHeightRaf = null;
      }
      this._toolbarHeightRaf = requestAnimationFrame(() => {
        this._toolbarHeightRaf = null;
        const tbComp = this.$refs && this.$refs.toolbar;
        const tbEl = tbComp && tbComp.$el ? tbComp.$el : null;
        if (tbEl && typeof tbEl.getBoundingClientRect === "function") {
          const next = Math.round(tbEl.getBoundingClientRect().height || 0);
          if (next > 0) {
            this.toolbarHeight = next;
            return;
          }
        }
        const noToolbar =
          (this.$route && this.$route.meta && this.$route.meta.public) ||
          (this.$global &&
            this.$global.editor &&
            Number(this.$global.editor.mode) === 4);
        this.toolbarHeight = noToolbar ? 0 : this.detectToolbarHeight();
      });
    },

    /* ---------- Toolbar helpers (safe) ---------- */
    async getToolbarRef(maxTry = 120) {
      // รอจนกว่าจะมี $refs.toolbar (สูงสุด ~2 วินาทีที่ 60fps)
      while (maxTry-- > 0) {
        const tb = this.$refs && this.$refs.toolbar;
        if (tb) return tb;
        await new Promise((r) => setTimeout(r, 16));
        await this.$nextTick();
      }
      return null;
    },
    hasToolbarAPI(tb) {
      return (
        tb &&
        typeof tb.processStaticToolbar === "function" &&
        typeof tb.processToolbar === "function" &&
        typeof tb.processAppToolbar === "function"
      );
    },

    async renderComponents() {
      await this.createToolbar();
      this.syncToolbarHeight();
    },

    async createToolbar(t) {
      // ข้ามถ้าอยู่หน้า public หรืออยู่ใน simulator mode (4)
      if (this.$route && this.$route.meta && this.$route.meta.public) return;
      if (this.$global && this.$global.editor && this.$global.editor.mode === 4)
        return;

      await this.$nextTick();

      // รับจากพารามิเตอร์ก่อน แล้วค่อย fallback เป็น refs/รอ mount
      let tb =
        t || (this.$refs && this.$refs.toolbar) || (await this.getToolbarRef());
      if (!tb || !this.hasToolbarAPI(tb)) return;

      try {
        tb.processStaticToolbar(tb);
        await this.reloadBoardPackage(); // ทำให้ compile/upload/settings โผล่ตามบอร์ด
        tb.processToolbar(tb);
        await this.loadAppPackage();
        tb.processAppToolbar(tb);
        this.$nextTick(() => this.syncToolbarHeight());
      } catch (e) {
        console.warn("[App] createToolbar error:", e);
      }
    },

    /* ---------- build package menu in main process ---------- */
    async buildPackageMenu(packages) {
      if (!electron || !electron.ipcRenderer) return;
      electron.ipcRenderer.send("package-menu-sync", packages || {});
    },

    /* ---------- โหลด package (JS/CSS) ---------- */
    async loadPackage(packageInfo) {
      return new Promise((resolve) => {
        const bp = {};

        // re-assign package to board
        Object.keys(packageInfo).forEach((packageName) => {
          bp[packageName] = {};
          const boardPackageData = util.loadCofigComponents(
            packageInfo[packageName].config,
            "package." + packageName
          );
          bp[packageName] = boardPackageData.data;
        });

        Object.keys(packageInfo).forEach((packageName, index, arr) => {
          const targetJsFile = packageInfo[packageName].js;
          const targetCssFile = packageInfo[packageName].css;
          const targetLinkFile = `file:///${targetJsFile}`;
          const targetLinkCssFile = `file:///${targetCssFile}`;
          const scope = packageInfo[packageName].scope || "unknown";
          const cacheBust = `v=${Date.now()}`;

          if (util.fs.existsSync(targetJsFile)) {
            const oldScripts = document.querySelectorAll(
              `script[data-kbide-package="${packageName}"][data-kbide-scope="${scope}"]`
            );
            oldScripts.forEach((s) => s.remove());

            const script = document.createElement("script");
            script.setAttribute(
              "src",
              `${targetLinkFile}${
                targetLinkFile.includes("?") ? "&" : "?"
              }${cacheBust}`
            );
            script.setAttribute("data-kbide-package", packageName);
            script.setAttribute("data-kbide-scope", scope);
            script.setAttribute("data-kbide-path", targetJsFile);
            script.onload = function () {
              if (packageName in window) {
                Vue.use(window[packageName]);
                bp[packageName].loaded = true;
                if (index === arr.length - 1) resolve(bp);
              }
            };
            document.head.prepend(script);
          }
          if (util.fs.existsSync(targetCssFile)) {
            const oldCss = document.querySelectorAll(
              `link[data-kbide-package="${packageName}"][data-kbide-scope="${scope}"]`
            );
            oldCss.forEach((l) => l.remove());

            const css = document.createElement("link");
            css.setAttribute("rel", "stylesheet");
            css.setAttribute("type", "text/css");
            css.setAttribute(
              "href",
              `${targetLinkCssFile}${
                targetLinkCssFile.includes("?") ? "&" : "?"
              }${cacheBust}`
            );
            css.setAttribute("data-kbide-package", packageName);
            css.setAttribute("data-kbide-scope", scope);
            css.setAttribute("data-kbide-path", targetCssFile);
            document.head.prepend(css);
          }
        });
      });
    },

    async loadAppPackage() {
      const appPackage = await pm.listPackage();
      await this.buildPackageMenu(appPackage);
      Vue.prototype.$global.packages = await this.loadPackage(appPackage);
      Vue.prototype.$global.$emit("app-package-loaded");
    },

    async reloadBoardPackage() {
      const boardName = this.$global.board.board;
      const boardPackage = await bm.packages(boardName);
      await this.buildPackageMenu(boardPackage);
      Vue.prototype.$global.board.package = await this.loadPackage(
        boardPackage
      );
      Vue.prototype.$global.$emit("board-package-loaded");
    },

    /* ---------- UI มือจับ ---------- */
    closeTab(name) {
      this.$global.ui.removeAllTab(name);
    },
    onResizePanel(pane, container, size) {
      this.$global.$emit("panel-resize", size);
      if (this.$refs.rtabs) this.$refs.rtabs.onResize();
    },

    /* ---------- Welcome / Tour ---------- */
    async openUpdateManager() {
      const res = await this.$dialog.confirm({
        title: "Save Before Update",
        text: "The app will close and restart after the update is installed. Would you like to save your work before continuing?",
        actions: [
          { text: "Save & Update", key: "confirm" },
          { text: "Cancel", key: "cancel", color: "red darken-1" },
        ],
      });
      if (res !== "confirm") return;

      const mode = this.$global && this.$global.editor ? this.$global.editor.mode : 3;
      if (mode < 3) {
        const saved = await this._saveBlockFileBeforeUpdate();
        if (!saved) return;
      } else {
        this.$global.$emit("save-active-tab-as");
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      this.$global.$emit("editor-force-sync");
      await new Promise((resolve) => setTimeout(resolve, 100));
      this.firstUseDialog = false;
      this.$nextTick(() => {
        electron.ipcRenderer.emit("help-update");
      });
    },

    _saveBlockFileBeforeUpdate() {
      return new Promise((resolve) => {
        const ipc = electron && electron.ipcRenderer;
        if (!ipc) return resolve(false);
        const requestId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const responseChannel = `save-file-dialog-response:${requestId}`;
        const timer = setTimeout(() => {
          console.log("[saveBeforeUpdate] dialog timeout — update aborted");
          resolve(false);
        }, 300000);
        ipc.once(responseChannel, (_e, result) => {
          clearTimeout(timer);
          try {
            const filePath =
              typeof result === "string"
                ? result || null
                : result && !result.canceled
                ? result.filePath || null
                : null;
            if (!filePath) {
              console.log("[saveBeforeUpdate] user canceled save — update aborted");
              this.$global.ui.snackbar("Save canceled", "warning");
              return resolve(false);
            }
            if (filePath && this.$global && this.$global.editor) {
              const Blockly = this.$global.editor.Blockly;
              const workspace = this.$global.editor.workspace || (Blockly && Blockly.mainWorkspace);
              if (Blockly && workspace) {
                const bCode = Blockly.Xml.domToText(
                  Blockly.Xml.workspaceToDom(workspace)
                );
                fs.writeFileSync(filePath, util.b64EncodeUnicode(bCode), "utf8");
                if (this.$global) {
                  this.$global.__lastSaveDir = path.dirname(filePath);
                }
              }
            }
            this.$global.ui.snackbar("Save file success", "success");
          } catch (e) {
            console.warn("[saveBeforeUpdate] save failed:", e && e.message ? e.message : e);
            this.$global.ui.snackbar("Save file failed", "error");
            return resolve(false);
          }
          resolve(true);
        });
        const lastDir = (this.$global && this.$global.__lastSaveDir) || undefined;
        ipc.send("save-file-dialog", {
          requestId,
          options: {
            title: "Save block file",
            defaultPath: lastDir,
            filters: [{ name: "Blockly file", extensions: ["bly", "txt"] }],
          },
        });
      });
    },
    skipTour() {
      this.$global.setting.firstUse = this.showAgain;
      this.firstUseDialog = false;
      this.$nextTick(() => {
        this.$global.$emit("open-package-manager", { onboarding: true });
      });
    },
    startTour(lang) {
      this.firstUseDialog = false;
      this.$global.setting.firstUse = this.showAgain;

      if (lang === "th") {
        this.tourOptions.labels = this.$options.components.AppUpdater
          ? this.tourOptions.labels
          : this.tourOptions.labels; // no-op, แค่กัน tree-shake
        this.tourOptions.labels = TourSteps.button.th;
        this.tourStep = TourSteps.th;
      } else {
        this.tourOptions.labels = TourSteps.button.en;
        this.tourStep = TourSteps.en;
      }
      this.tourLang = lang;
      this.$tours["ideTour"].start();
    },
    tourNextStep(step) {
      try {
        switch (step) {
          case 7:
            document.querySelector("#kbide-tour-setting-btn").click();
            break;
          case 8:
            this.$global.ui.rightDrawer();
            break;
          case 9:
            this.$global.$emit("open-package-manager");
            break;
        }
      } catch (e) {
        console.log(e);
      }
    },
    tourPreviousStep(step) {
      try {
        switch (step) {
          case 8:
            document.querySelector("#kbide-tour-setting-btn").click();
            break;
          case 9:
            this.$global.ui.rightDrawer();
            break;
        }
      } catch (e) {
        console.log(e);
      }
    },
    tourStop() {
      if (this.$global.setting.firstUse === true) {
        if (this.tourLang === "th") {
          this.endDialogTitle = TourSteps.endDialog.title.th;
          this.endDialogText = TourSteps.endDialog.content.th;
        } else {
          this.endDialogTitle = TourSteps.endDialog.title.en;
          this.endDialogText = TourSteps.endDialog.content.en;
        }
        this.$global.setting.firstUse = this.showAgain;
        this.endDialog = true;
        this.$global.editor.mode = 1;
        this.$global.$emit("editor-mode-change", 1);
        this.firstUseDialog = false;
      }
    },

    /* ---------- ส่วนอัปเดตจาก GitHub ---------- */
    async fetchUpdates() {
      try {
        this.updateLoading = true;
        this.updateError = ""; 

        const urls = [
          "https://princebot-kbide.sgp1.digitaloceanspaces.com/update.json",
        ];
        let json = null;
        let lastError = null;

        const base = process.cwd ? process.cwd() : "";
        const exeDir =
          process && process.execPath ? path.dirname(process.execPath) : "";
        const localAppData =
          process && process.env ? process.env.LOCALAPPDATA : "";
        const localPaths = [
          path.resolve(base, "update.json"),
          path.resolve(base, "..", "kbide-board-repo", "update.json"),
          path.resolve(__dirname || "", "..", "..", "update.json"),
          path.resolve(exeDir, "..", "kbide-board-repo", "update.json"),
          localAppData
            ? path.resolve(localAppData, "Programs", "kbide-board-repo", "update.json")
            : "",
          localAppData
            ? path.resolve(localAppData, "Programs", "KBProIDE", "..", "kbide-board-repo", "update.json")
            : "",
        ].filter(Boolean);

        for (const p of [...new Set(localPaths)]) {
          try {
            if (!p || !fs.existsSync(p)) continue;
            const raw = fs.readFileSync(p, "utf8");
            const parsed = JSON.parse(raw);
            if (parsed) {
              json = parsed;
              break;
            }
          } catch (e) {
            lastError = e;
          }
        }

        if (!json) {
          // Try all URLs in parallel; use first success (max 5s wait instead of 6x5s sequential)
          const fetchOne = (u) =>
            new Promise((resolve, reject) => {
              const controller = new AbortController();
              const timer = setTimeout(() => {
                controller.abort();
                reject(new Error("timeout"));
              }, 5000);
              fetch(u, { cache: "no-store", signal: controller.signal })
                .then((res) => {
                  clearTimeout(timer);
                  return res.ok
                    ? res.json()
                    : Promise.reject(new Error(`HTTP ${res.status}`));
                })
                .then(resolve)
                .catch((e) => {
                  clearTimeout(timer);
                  reject(e);
                });
            });
          try {
            json = await Promise.any(urls.map(fetchOne));
          } catch (e) {
            lastError = e;
          }
        }

        if (!json) {
          throw new Error(
            `��Ŵ update.json ��������${
              lastError && lastError.message ? `: ${lastError.message}` : ""
            }`
          );
        }

        this.updates = (json || []).map((x) => ({
          ...x,
          description: Array.isArray(x.description)
            ? x.description
            : typeof x.description === "string"
            ? x.description
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
        }));
      } catch (e) {
        this.updateError = e && e.message ? e.message : String(e);
      } finally {
        this.updateLoading = false;
      }
    },

    // สำหรับลิงก์ "Version ทั้งหมด"
    safeGitUrl(git) {
      if (!git || git === "#") return "";
      return String(git).replace(/\.git$/i, "");
    },
  },
};
</script>

<style lang="stylus" scoped>
/* ====== Checkbox styles (เฉพาะ dialog ต้อนรับ) ====== */
.welcome-checkbox
  display: flex
  align-items: center
  gap: 8px
  cursor: pointer

.welcome-checkbox__icon
  color: rgba(255, 255, 255, 0.7) !important
  cursor: pointer

.welcome-checkbox__label
  color: rgba(255, 255, 255, 0.85)
  font-size: 14px
  pointer-events: none
  user-select: none

/* ====== Update block ====== */
.update-list
  margin: 4px 0 0 18px
  padding: 0
  list-style: disc

.all-versions-link
  color: #1976D2
  font-weight: 600
  text-decoration: none
.all-versions-link:hover
  text-decoration: underline

/* ====== Layout เดิม ====== */
.setting-fab
  top: 50% !important
  right: 0
  border-radius: 0

.page-wrapper
  height: calc(100vh - var(--kb-toolbar-height, 64px) - 23px)

.v-footer
  min-height: 10px !important

.page-navigation-display
  minWidth: 500px
  width: 100%
  height: 100%
  background-color: #999

.multiplate-warper
  height: calc(100vh - var(--kb-toolbar-height, 64px) - 23px)

.multiplate-warper > .vertical-panes > .multipane-resizer
  height: 100%
  background: #BBB
  width: 5px

.multiplate-warper .multipane-resizer
  height: 5px
  top: 0px
  margin: 0
  left: 0
  background: #BBB

.vertical-panes
  min-height: 200px
  height: 65%

.v-tabs
  display: flex
  flex-direction: column
  width: 100%

.bottom-tab
  display: flex
  flex-grow: 1

.close-tab-btn-control
  margin-right: -5px

.v-tabs__slider
  height: 4px !important
</style>

<style>
.v-window {
  display: flex;
  width: 100%;
  flex: 1 1 auto;
}
.v-window__container {
  display: flex;
  width: 100%;
}
.v-window-item {
  display: flex;
  width: 100%;
}
.v-step {
  z-index: 99999 !important;
}
.bottom-tab .v-tabs__container {
  height: 26px !important;
}
#appRoot #inspire > .application--wrap > main.v-content {
  padding-top: 0 !important;
}
/* อย่าใส่ .v-tour-highlight { pointer-events: none } เพราะจะกันคลิก */

.welcome-dialog .v-card {
  border-radius: 16px !important;
  border: 1px solid rgba(87, 127, 190, 0.38) !important;
  background: linear-gradient(180deg, #0e1d35 0%, #0b1628 100%) !important;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55) !important;
  overflow: hidden;
}

.welcome-dialog .v-card__title {
  background: linear-gradient(135deg, #0a1a35 0%, #0f2449 100%) !important;
  border-bottom: 1px solid rgba(87, 127, 190, 0.28) !important;
  padding: 14px 18px !important;
}

.welcome-dialog .v-card__title .headline {
  font-size: 33px !important;
  font-weight: 800 !important;
  letter-spacing: 0.3px;
  color: #eef4ff !important;
}

.welcome-dialog .v-card__text {
  padding: 16px 18px 10px !important;
  color: #b8cde8;
}

.welcome-dialog .v-card__text .title {
  margin-bottom: 10px !important;
  font-size: 19px !important;
  font-weight: 700 !important;
  color: #d8e8ff !important;
}

.welcome-dialog .update-block {
  margin-top: 8px;
  padding: 12px 14px;
  border: 1px solid rgba(87, 127, 190, 0.3);
  border-radius: 12px;
  background: rgba(6, 14, 28, 0.7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 6px 16px rgba(0, 0, 0, 0.2);
  max-height: 225px;
  overflow: auto;
  color: #e8f0ff;
}

.welcome-dialog .update-meta-title {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.3px;
}

.welcome-dialog .update-meta-version {
  margin: 0 0 10px 0;
  font-size: 15px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 0.2px;
}

.welcome-dialog .update-meta-version strong {
  color: #60a5fa;
  font-size: 17px;
}

.welcome-dialog .update-desc {
  font-size: 12px;
  line-height: 1.65;
}

.welcome-dialog .update-desc-head {
  margin: 8px 0 3px 0;
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.3px;
  border-left: 3px solid #1b6de0;
  padding-left: 7px;
}

.welcome-dialog .update-desc-head:first-child {
  margin-top: 0;
}

.welcome-dialog .update-desc-line {
  display: flex;
  gap: 5px;
  color: #d0e4ff;
  padding: 1px 0 1px 10px;
}

.welcome-dialog .update-desc-bullet {
  color: #4d9ef5;
  font-size: 10px;
  flex-shrink: 0;
  margin-top: 2px;
}

.welcome-dialog .all-versions-link {
  color: #60a5fa;
  font-weight: 700;
}

.welcome-dialog .v-card__actions .welcome-update-btn {
  color: #ffffff !important;
  background: linear-gradient(135deg, #0f5ac7 0%, #1b6de0 100%) !important;
  border: 1px solid rgba(44, 104, 200, 0.95) !important;
  box-shadow: 0 5px 12px rgba(24, 93, 194, 0.35) !important;
}

.welcome-dialog .v-card__actions .welcome-update-btn:hover {
  filter: brightness(1.08);
}

.welcome-dialog .v-card__actions .welcome-update-btn.v-btn--disabled {
  color: rgba(120, 165, 220, 0.45) !important;
  background: rgba(15, 90, 199, 0.12) !important;
  border: 1px solid rgba(44, 104, 200, 0.2) !important;
  box-shadow: none !important;
  cursor: not-allowed !important;
  pointer-events: auto !important;
}

.welcome-dialog .welcome-note {
  color: #6ea8d8;
}

.welcome-dialog .v-card__actions {
  padding: 10px 14px 14px !important;
  gap: 6px;
  border-top: 1px solid rgba(87, 127, 190, 0.2);
  background: linear-gradient(
    180deg,
    rgba(14, 29, 53, 0.95),
    rgba(11, 22, 40, 0.98)
  );
}

.welcome-dialog .v-card__actions .v-btn {
  border-radius: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px !important;
  text-transform: none !important;
  min-width: 96px;
}

.welcome-dialog .v-card__actions .v-btn:nth-child(2) {
  color: #17396d !important;
  border: 1px solid rgba(96, 136, 198, 0.55) !important;
  background: #f6fbff !important;
}

.welcome-dialog .v-card__actions .v-btn:nth-child(3) {
  color: #ffffff !important;
  background: linear-gradient(135deg, #0f5ac7 0%, #1b6de0 100%) !important;
  box-shadow: 0 6px 14px rgba(24, 93, 194, 0.3);
}

.welcome-dialog .v-card__actions .v-btn:nth-child(4) {
  color: #0b3a73 !important;
  border: 1px solid rgba(106, 150, 219, 0.55) !important;
  background: #edf5ff !important;
}

.welcome-dialog .v-card__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.welcome-dialog .v-card__actions .welcome-btn {
  min-width: 112px !important;
  height: 38px !important;
  border-radius: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px !important;
  text-transform: none !important;
  box-shadow: none !important;
  transition: all 0.15s ease;
}

.welcome-dialog .v-card__actions .welcome-btn .v-btn__content {
  color: inherit !important;
}

.welcome-dialog .v-card__actions .welcome-btn--primary,
.welcome-dialog .v-card__actions .welcome-btn--success {
  color: #ffffff !important;
  background: linear-gradient(135deg, #22b455 0%, #1b9a47 100%) !important;
  border: 1px solid rgba(41, 171, 92, 0.95) !important;
  box-shadow: 0 5px 12px rgba(20, 108, 53, 0.28) !important;
}

.welcome-dialog .v-card__actions .welcome-btn--primary:hover,
.welcome-dialog .v-card__actions .welcome-btn--success:hover {
  filter: brightness(1.05);
}

.welcome-dialog .v-card__actions .welcome-btn--ghost {
  color: #ffffff !important;
  background: linear-gradient(135deg, #163b72 0%, #0f2e5d 100%) !important;
  border: 1px solid rgba(62, 106, 173, 0.9) !important;
  box-shadow: 0 5px 12px rgba(10, 32, 68, 0.24) !important;
}

.welcome-dialog .v-card__actions .welcome-btn--ghost:hover {
  filter: brightness(1.06);
}

.welcome-dialog .v-card__actions .welcome-btn--secondary {
  color: #ffffff !important;
  background: linear-gradient(135deg, #163b72 0%, #0f2e5d 100%) !important;
  border: 1px solid rgba(62, 106, 173, 0.9) !important;
  box-shadow: 0 5px 12px rgba(10, 32, 68, 0.24) !important;
}

.welcome-dialog .v-card__actions .welcome-btn--secondary:hover {
  filter: brightness(1.06);
}

/* =====================================================
   Dark mode — Serial Monitor (extension pack, pre-built)
   ===================================================== */
.kbide-dark-page .serial-console {
  background: #1a2540 !important;
  border: 1px solid rgba(87, 117, 161, 0.45) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5) !important;
}

.kbide-dark-page .serial-console .serial-left-panel {
  background: linear-gradient(180deg, #1e2d4a 0%, #192540 100%) !important;
  border-right: 1px solid rgba(87, 117, 161, 0.35) !important;
}

.kbide-dark-page .serial-console .serial-right-panel {
  background: #161f33 !important;
}

.kbide-dark-page .serial-console .serial-send-row {
  background: #1e2d4a !important;
  border-radius: 8px !important;
  padding: 4px 8px !important;
}

.kbide-dark-page .serial-console .serial-output-panel {
  background: #111c30 !important;
  border: 1px solid rgba(87, 117, 161, 0.35) !important;
  color: #c8daf4 !important;
}

.kbide-dark-page .serial-console .serial-line {
  color: #a8c4e8 !important;
  border-left-color: rgba(87, 117, 161, 0.5) !important;
}

.kbide-dark-page .serial-console .serial-switch .v-label {
  color: #c8daf4 !important;
  font-weight: 500 !important;
}

/* Action buttons (PAUSE, RECONNECT) text override — scoped CSS sets #234170 which is invisible on dark */
.kbide-dark-page .serial-console .serial-action-row .serial-btn {
  color: #c8daf4 !important;
}

.kbide-dark-page .serial-console .serial-select .v-input__slot,
.kbide-dark-page .serial-console .serial-message-input .v-input__slot {
  background: #243252 !important;
  border: 1px solid rgba(87, 117, 161, 0.5) !important;
}

.kbide-dark-page .serial-console .serial-select .v-label {
  color: #8aafd4 !important;
  font-weight: 500 !important;
}

/* Message label (v-label, not placeholder) */
.kbide-dark-page .serial-console .serial-message-input .v-label,
.kbide-dark-page .serial-console .serial-message-input .v-label--active {
  color: #8aafd4 !important;
  opacity: 1 !important;
}

/* Message placeholder */
.kbide-dark-page .serial-console .serial-message-input input::placeholder {
  color: #8aafd4 !important;
  opacity: 1 !important;
}

.kbide-dark-page .serial-console .serial-select input,
.kbide-dark-page .serial-console .serial-message-input input,
.kbide-dark-page .serial-console .serial-select .v-select__selection {
  color: #e8f0ff !important;
}

/* Icons in action row */
.kbide-dark-page .serial-console .serial-action-row .v-icon {
  color: #c8daf4 !important;
}

.kbide-dark-page .serial-console .serial-select.v-input--is-focused .v-input__slot,
.kbide-dark-page .serial-console .serial-message-input.v-input--is-focused .v-input__slot {
  background: #2a3d60 !important;
  border-color: #4d8fd6 !important;
  box-shadow: 0 0 0 2px rgba(77, 143, 214, 0.25) !important;
}

.kbide-dark-page .serial-console .v-menu__content {
  background: #243252 !important;
  border: 1px solid rgba(100, 140, 200, 0.45) !important;
}

.kbide-dark-page .serial-console .v-menu__content .v-list {
  background: transparent !important;
}

.kbide-dark-page .serial-console .v-menu__content .v-list__tile__title {
  color: #d8e3f4 !important;
}

.kbide-dark-page .serial-console .v-menu__content .v-list__tile:hover {
  background: rgba(87, 117, 161, 0.15) !important;
}

/* Secondary buttons (PAUSE, RECONNECT) */
.kbide-dark-page .serial-console .serial-btn.serial-btn-secondary {
  background: #243252 !important;
  border: 1px solid rgba(100, 140, 200, 0.55) !important;
  color: #c8daf4 !important;
}

.kbide-dark-page .serial-console .serial-btn.serial-btn-secondary:hover {
  background: #2c3d60 !important;
  color: #e8f0ff !important;
}

.kbide-dark-page .serial-console .serial-btn.serial-btn-secondary.v-btn--disabled {
  background: #1a2540 !important;
  border-color: rgba(87, 117, 161, 0.25) !important;
  color: #4a6282 !important;
}

/* SEND button */
.kbide-dark-page .serial-console .serial-btn.serial-btn-primary {
  color: #ffffff !important;
  background: #1e50a0 !important;
  border: 1px solid #2563c8 !important;
}

.kbide-dark-page .serial-console .serial-btn.serial-btn-primary:not(.v-btn--disabled):hover {
  background: #2563eb !important;
}

.kbide-dark-page .serial-console .serial-btn.serial-btn-primary.v-btn--disabled {
  background: #1a2540 !important;
  border-color: rgba(87, 117, 161, 0.25) !important;
  color: #4a6282 !important;
}

/* RAW / LF / CR / CRLF toggle buttons — high-specificity to beat scoped CSS */
.kbide-dark-page .serial-console .serial-right-panel .serial-send-row .serial-postfix-toggle .v-btn,
.kbide-dark-page .serial-console .serial-postfix-toggle .v-btn.v-btn--flat,
.kbide-dark-page .serial-console .serial-postfix-toggle .v-btn:not(.v-btn--active) {
  background: #2c3f60 !important;
  background-color: #2c3f60 !important;
  color: #c8daf4 !important;
  border: 1px solid rgba(100, 140, 200, 0.55) !important;
}

.kbide-dark-page .serial-console .serial-right-panel .serial-send-row .serial-postfix-toggle .v-btn--active,
.kbide-dark-page .serial-console .serial-postfix-toggle .v-btn.v-btn--active {
  background: #1a3a6e !important;
  background-color: #1a3a6e !important;
  color: #e8f0ff !important;
  border-color: #3468b0 !important;
  font-weight: 700 !important;
}

/* SEND button — high-specificity */
.kbide-dark-page .serial-console .serial-right-panel .serial-send-row .serial-btn.serial-btn-primary,
.kbide-dark-page .serial-console .serial-send-row .serial-btn.serial-btn-primary {
  background: #1e50a0 !important;
  background-color: #1e50a0 !important;
  color: #ffffff !important;
  border: 1px solid #2563c8 !important;
}

.kbide-dark-page .serial-console .serial-right-panel .serial-send-row .serial-btn.serial-btn-primary:not(.v-btn--disabled):hover,
.kbide-dark-page .serial-console .serial-send-row .serial-btn.serial-btn-primary:not(.v-btn--disabled):hover {
  background: #2563eb !important;
  background-color: #2563eb !important;
}

.kbide-dark-page .serial-console .v-divider {
  border-color: rgba(87, 117, 161, 0.25) !important;
}

/* ===== Dark mode: vuetify-dialog (Warning / Confirm / Prompt) ===== */
.kbide-dark-page .vuedl-layout > .v-card {
  background: #101721 !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  border-radius: 12px !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.6) !important;
  color: #d8e3f4 !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__title {
  background: transparent !important;
  border-bottom: 1px solid rgba(87, 117, 161, 0.25) !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__title .headline {
  color: #e8f0ff !important;
  font-weight: 700 !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__text {
  background: transparent !important;
  color: #c0d0e8 !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__actions {
  background: transparent !important;
  border-top: 1px solid rgba(87, 117, 161, 0.2) !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__actions .v-btn {
  border-radius: 8px !important;
  font-weight: 700 !important;
}

/* CONFIRM button (primary) */
.kbide-dark-page .vuedl-layout > .v-card > .v-card__actions .v-btn:not(.v-btn--flat):not(:last-child) {
  background: #1e50a0 !important;
  background-color: #1e50a0 !important;
  color: #fff !important;
  border: 1px solid #2563c8 !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__actions .v-btn:not(.v-btn--flat):not(:last-child):hover {
  background: #2563eb !important;
  background-color: #2563eb !important;
}

/* CANCEL button (last / flat) */
.kbide-dark-page .vuedl-layout > .v-card > .v-card__actions .v-btn:last-child {
  background: #1a2845 !important;
  background-color: #1a2845 !important;
  color: #c8daf4 !important;
  border: 1px solid rgba(87, 117, 161, 0.4) !important;
}

.kbide-dark-page .vuedl-layout > .v-card > .v-card__actions .v-btn:last-child:hover {
  background: #243252 !important;
  background-color: #243252 !important;
}

.kbide-dark-page .vuedl-layout__closeBtn {
  color: #8aafd4 !important;
  opacity: 0.7 !important;
}

.kbide-dark-page .vuedl-layout__closeBtn:hover {
  opacity: 1 !important;
  color: #e8f0ff !important;
}

/* ===== Dark mode: Compile & Run / Compile Program dialog ===== */
body.kbide-dark-page .v-card.compile-dialog-card {
  background: linear-gradient(180deg, #111a2b, #0e1624) !important;
  background-color: #111a2b !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.6) !important;
  color: #d8e3f4 !important;
}

body.kbide-dark-page .compile-dialog-title {
  border-bottom-color: rgba(87, 117, 161, 0.25) !important;
}

body.kbide-dark-page .compile-dialog-title .headline {
  color: #e8f0ff !important;
}

body.kbide-dark-page .compile-dialog-body {
  color: #c0d0e8 !important;
}

body.kbide-dark-page .compile-dialog-actions {
  border-top-color: rgba(87, 117, 161, 0.2) !important;
}

body.kbide-dark-page .v-stepper.compile-dialog-stepper {
  background: transparent !important;
  box-shadow: none !important;
}

body.kbide-dark-page .compile-dialog-stepper .v-stepper__step__step {
  background: #1e50a0 !important;
  border-color: #2563c8 !important;
}

body.kbide-dark-page .compile-dialog-stepper .v-stepper__step--complete .v-stepper__step__step {
  background: #1a7a42 !important;
  border-color: #1f964a !important;
}

body.kbide-dark-page .compile-dialog-stepper .v-stepper__step--active .v-stepper__label,
body.kbide-dark-page .compile-dialog-stepper .v-stepper__step--complete .v-stepper__label {
  color: #c0d0e8 !important;
}

body.kbide-dark-page .compile-dialog-stepper .v-stepper__label small {
  color: #8aafd4 !important;
}

body.kbide-dark-page .compile-dialog-stepper .v-stepper__content {
  color: #8aafd4 !important;
  border-left-color: rgba(87, 117, 161, 0.3) !important;
}

body.kbide-dark-page .compile-dialog-btn--secondary {
  background: #1a2845 !important;
  background-color: #1a2845 !important;
  border-color: rgba(87, 117, 161, 0.4) !important;
  color: #c8daf4 !important;
}

body.kbide-dark-page .compile-dialog-btn--primary {
  background: #1a7a42 !important;
  background-color: #1a7a42 !important;
  border-color: #22a652 !important;
}

/* Loading spinner inside compile dialog */
body.kbide-dark-page .compile-dialog-card .v-progress-circular svg circle,
body.kbide-dark-page .compile-dialog-card .v-progress-circular__overlay {
  stroke: #5ba3e8 !important;
  color: #5ba3e8 !important;
}

body.kbide-dark-page .compile-dialog-card .v-progress-circular {
  color: #5ba3e8 !important;
}

/* Progress linear (upload step) */
body.kbide-dark-page .compile-dialog-card .v-progress-linear {
  background-color: rgba(87, 117, 161, 0.25) !important;
}

body.kbide-dark-page .compile-dialog-card .v-progress-linear__bar__indeterminate--active {
  background-color: #5ba3e8 !important;
}
</style>





