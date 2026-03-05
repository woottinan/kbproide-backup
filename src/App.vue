<template>
  <div id="appRoot">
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
    <v-dialog persistent v-model="firstUseDialog" max-width="520">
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
              <v-btn v-on="on" color="blue darken-1" flat @click="skipTour">
                SKIP IT
              </v-btn>
            </template>
            <span>You can start again in Help > IDE Tour</span>
          </v-tooltip>

          <v-btn color="blue darken-1" flat @click="startTour('en')">
            START TOUR
          </v-btn>
          <v-btn color="blue darken-1" flat @click="startTour('th')">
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
const { Menu, MenuItem, globalShortcut } = require("electron").remote;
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
  mounted() {},
  async created() {
    AppEvents.forEach((item) => {
      this.$on(item.name, item.callback);
    });
    window.getApp = this;

    // theme
    this.$vuetify.theme.primary = this.$global.setting.color;

    // subscribe events (ห้าม await ที่นี่)
    this.$global.$on("board-change", this.renderComponents);
    this.$global.$on("check-update", this.checkUpdate);
    this.$global.$on("render-packages", this.renderComponents);

    // โฟลเดอร์ชอร์ตคัต
    electron.ipcRenderer.on("file-board-folder", () => {
      electron.shell.openItem(util.boardDir);
    });
    electron.ipcRenderer.on("file-platform-folder", () => {
      electron.shell.openItem(util.platformDir);
    });
    electron.ipcRenderer.on("file-plugin-folder", () => {
      electron.shell.openItem(util.pluginDir);
    });

    // เปิดทัวร์จากเมนู Help
    electron.ipcRenderer.on("help-tour", () => {
      this.$global.setting.firstUse = true;
      this.showAgain = true;
      window.getApp.firstUseDialog = true;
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
      } catch (e) {
        console.warn("[App] createToolbar error:", e);
      }
    },

    /* ---------- สร้างเมนูจาก package ---------- */
    async buildPackageMenu(packages) {
      if (Menu === undefined) return;
      const menu = Menu.getApplicationMenu();

      for (const package_key in packages) {
        const pack = packages[package_key];
        if (pack.config && pack.config.menu) {
          const pack_menu = pack.config.menu;

          for (const pack_menu_item_key in pack_menu) {
            const pack_menu_item = pack_menu[pack_menu_item_key];

            // หา main menu
            let target_menu = menu.items.find(
              (item) => item.label === pack_menu_item.main
            );
            if (target_menu == null) {
              const main_menu = new MenuItem({
                label: pack_menu_item.main,
                submenu: [],
              });
              if (pack_menu_item.main_index) {
                menu.insert(pack_menu_item.main_index, main_menu);
              } else {
                menu.append(main_menu);
              }
              Menu.setApplicationMenu(menu);
              target_menu = menu.items.find(
                (item) => item.label === pack_menu_item.main
              );
            }

            if (target_menu) {
              pack_menu_item.click = () =>
                Vue.prototype.$global.$emit(pack_menu_item.event_emit);

              // ช็อตคัต
              globalShortcut.unregister(pack_menu_item.accelerator);
              globalShortcut.register(pack_menu_item.accelerator, () => {
                Vue.prototype.$global.$emit(pack_menu_item.event_emit);
              });

              const item = new MenuItem(pack_menu_item);

              const existed = target_menu.submenu.items.find(
                (i) => i.label === pack_menu_item.label
              );
              if (existed) {
                // แทนที่ของเดิม
                const old_submenu = target_menu.submenu.items.slice(0);
                const new_submenu = old_submenu.filter(
                  (i) => i.label !== pack_menu_item.label
                );
                new_submenu.push(item);
                target_menu.submenu.clear();
                target_menu.submenu.items = [];
                for (let i = 0; i < new_submenu.length; i++) {
                  target_menu.submenu.append(new_submenu[i]);
                }
              } else {
                target_menu.submenu.append(item);
              }
            }
          }
        }
      }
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
              `${targetLinkFile}${targetLinkFile.includes("?") ? "&" : "?"}${cacheBust}`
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
              `${targetLinkCssFile}${targetLinkCssFile.includes("?") ? "&" : "?"}${cacheBust}`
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
        for (const u of urls) {
          const res = await fetch(u, { cache: "no-store" });
          if (res.ok) {
            json = await res.json();
            break;
          }
        }
        if (!json) throw new Error("โหลด update.json ไม่สำเร็จ");

        // ทำให้ description เป็น array เสมอ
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
  height: calc(100vh - 64px - 23px)

.v-footer
  min-height: 10px !important

.page-navigation-display
  minWidth: 500px
  width: 100%
  height: 100%
  background-color: #999

.multiplate-warper
  height: calc(100vh - 64px - 23px)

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
/* อย่าใส่ .v-tour-highlight { pointer-events: none } เพราะจะกันคลิก */
</style>
