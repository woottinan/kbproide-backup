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
      {{ $global.ui.snackbarConfig.text }}
      <v-btn @click.native="$global.ui.snackbarStatus = false" dark flat icon>
        <v-icon>close</v-icon>
      </v-btn>
    </v-snackbar>

    <app-updater />

    <!-- Welcome dialog -->
    <v-dialog persistent v-model="firstUseDialog" max-width="560" content-class="welcome-dialog">
      <v-card>
        <v-card-title>
          <span class="headline">Welcome to KBIDE</span>
        </v-card-title>

        <v-card-text>
          <p class="title">New IDE for everyone.</p>

          <!-- ✅ ข้อมูลอัปเดตจาก GitHub -->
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
                <p class="subtitle" style="margin: 0 0 6px 0">
                  {{ u.title || "รายละเอียดการอัปเดต" }}
                </p>
                <p class="subtitle" style="margin: 0 0 6px 0">
                  เวอร์ชันล่าสุด: <strong>{{ u.new_version }}</strong>
                </p>
                <ul class="update-list">
                  <li v-for="(line, i) in u.description" :key="i">
                    {{ line }}
                  </li>
                </ul>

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

          <p style="color: #1565c0; margin-top: 10px">
            *Note : 'Click' are disabled until the tour end.
          </p>

          <!-- ใช้สวิตช์แทนเช็กบ็อกซ์; คลิกได้เฉพาะตัวสวิตช์ -->
          <v-switch
            v-model="showAgain"
            hide-details
            class="welcome-switch mt-2"
            :ripple="false"
            color="teal darken-2"
            :aria-label="'แสดงหน้าต่างนี้เมื่อเปิดครั้งถัดไป'"
          >
            <template v-slot:label>
              <span class="welcome-switch__text" @mousedown.prevent @click.stop>
                แสดงหน้าต่างนี้เมื่อเปิดครั้งถัดไป
              </span>
            </template>
          </v-switch>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-tooltip bottom>
            <template v-slot:activator="{ on }">
              <v-btn v-on="on" class="welcome-btn welcome-btn--success" style="color:#fff !important;background:linear-gradient(135deg,#22b455 0%,#1b9a47 100%) !important;border:1px solid rgba(41,171,92,.95) !important;box-shadow:0 5px 12px rgba(20,108,53,.28) !important;" @click="skipTour">
                SKIP IT
              </v-btn>
            </template>
            <span>You can start again in Help > IDE Tour</span>
          </v-tooltip>

          <v-btn class="welcome-btn welcome-btn--primary" @click="startTour('en')">
            START TOUR
          </v-btn>
          <v-btn class="welcome-btn welcome-btn--secondary" @click="startTour('th')">
            แสดงคำแนะนำภาษาไทย
          </v-btn>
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
    };
  },
  mounted() {
    this.toolbarHeight = this.detectToolbarHeight();
    this.$nextTick(() => this.syncToolbarHeight());
    window.addEventListener("resize", this.syncToolbarHeight);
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

  methods: {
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
    skipTour() {
      this.$global.setting.firstUse = this.showAgain;
      this.firstUseDialog = false;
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
          case 3:
            document
              .querySelector(
                this.tourStep[step].target + " > span > span > button"
              )
              .click();
            break;
          case 4:
            document
              .querySelector(
                "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__text > div > div > div > div:nth-child(2) > div > div"
              )
              .click();
            break;
          case 5:
            this.tourStop();
            document.querySelector(this.tourStep[step].target).click();
            break;
          case 6:
            document
              .querySelector(
                "#inspire > div.v-dialog__content.v-dialog__content--active > div > div.v-card.v-sheet.v-sheet--tile.theme--light > div.v-card__actions > span > button:nth-child(2)"
              )
              .click();
            break;
          case 7:
            document
              .querySelector(
                this.tourStep[step].target + " > span > span > button"
              )
              .click();
            break;
          case 8:
            document
              .querySelector(
                "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button:nth-child(2)"
              )
              .click();
            break;
          case 9:
            document
              .querySelector(
                this.tourStep[step].target + " > span > span > button"
              )
              .click();
            break;
          case 10:
            document
              .querySelector(
                "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button"
              )
              .click();
            break;
          case 11:
            document
              .querySelector(
                this.tourStep[step].target + " > span > span > button"
              )
              .click();
            break;
          case 12:
            document
              .querySelector(
                "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button"
              )
              .click();
            break;
          case 13:
            document
              .querySelector(
                "#inspire > div.application--wrap > nav > div > span:nth-child(6) > span > button"
              )
              .click();
            break;
        }
      } catch (e) {
        console.log(e);
      }
    },
    tourPreviousStep(step) {
      switch (step) {
        case 4:
          document
            .querySelector(
              "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button:nth-child(2)"
            )
            .click();
          break;
        case 6:
          document
            .querySelector(
              "#inspire > div.v-dialog__content.v-dialog__content--active > div > div.v-card.v-sheet.v-sheet--tile.theme--light.v-tour-highlight.v-tour-position > div.v-card__actions > span > button:nth-child(1)"
            )
            .click();
          break;
        case 8:
          document
            .querySelector(
              "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button:nth-child(2)"
            )
            .click();
          break;
        case 9:
          document
            .querySelector(this.tourStep[7].target + " > span > span > button")
            .click();
          break;
        case 10:
          document
            .querySelector(
              "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button"
            )
            .click();
          break;
        case 11:
          document
            .querySelector(this.tourStep[9].target + " > span > span > button")
            .click();
          break;
        case 12:
          document
            .querySelector(
              "#inspire > div.v-dialog__content.v-dialog__content--active > div > div > div.v-card__actions > button"
            )
            .click();
          break;
        case 13:
          document
            .querySelector(this.tourStep[11].target + " > span > span > button")
            .click();
          break;
        case 14:
          this.$global.ui.rightDrawer();
          break;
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
          "https://raw.githubusercontent.com/woottinan/kbide-board-repo/main/update.json",
          "https://raw.githubusercontent.com/woottinan/kbide-board-repo/master/update.json",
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
          for (const u of urls) {
            try {
              const controller = new AbortController();
              const timeout = setTimeout(() => controller.abort(), 5000);
              const res = await fetch(u, {
                cache: "no-store",
                signal: controller.signal,
              });
              clearTimeout(timeout);
              if (!res.ok) {
                lastError = new Error(`HTTP ${res.status} (${u})`);
                continue;
              }
              json = await res.json();
              if (json) break;
            } catch (e) {
              lastError = e;
            }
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
/* ====== Switch styles (เฉพาะ dialog ต้อนรับ) ====== */
.welcome-switch__text
  color: #37474F
  user-select: text
  cursor: default

::v-deep .welcome-switch
  .v-input--selection-controls__ripple
    opacity: 0
    background-color: transparent !important
    pointer-events: auto
  .v-input--switch__track
    opacity: 1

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
  border: 1px solid rgba(118, 156, 210, 0.35) !important;
  background: linear-gradient(180deg, #f6f9ff 0%, #edf3ff 100%) !important;
  box-shadow: 0 18px 42px rgba(7, 22, 52, 0.35) !important;
  overflow: hidden;
}

.welcome-dialog .v-card__title {
  background: linear-gradient(135deg, #0f2449 0%, #132b55 100%) !important;
  border-bottom: 1px solid rgba(157, 192, 245, 0.32) !important;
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
  color: #11274d;
}

.welcome-dialog .v-card__text .title {
  margin-bottom: 10px !important;
  font-size: 19px !important;
  font-weight: 700 !important;
  color: #153263 !important;
}

.welcome-dialog .update-block {
  margin-top: 8px;
  padding: 12px 14px;
  border: 1px solid rgba(124, 166, 222, 0.48);
  border-radius: 12px;
  background: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95),
    0 6px 16px rgba(12, 34, 70, 0.08);
  max-height: 225px;
  overflow: auto;
}

.welcome-dialog .update-list {
  margin: 6px 0 0 18px;
}

.welcome-dialog .all-versions-link {
  color: #0d3c80;
  font-weight: 700;
}

.welcome-dialog .v-card__actions {
  padding: 10px 14px 14px !important;
  gap: 6px;
  border-top: 1px solid rgba(142, 176, 228, 0.35);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.78), rgba(238, 245, 255, 0.78));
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
</style>





