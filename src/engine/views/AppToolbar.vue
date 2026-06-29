<template>
  <v-toolbar
    color="primary"
    fixed
    dark
    app
    :height="isCustomWindowFrame ? '112px' : '64px'"
    :class="['app-top-toolbar', { 'app-top-toolbar--custom-frame': isCustomWindowFrame }]"
  >
    <div v-if="isCustomWindowFrame" class="window-frame-row">
      <div class="window-frame-left">
        <div class="window-overlay-caption">
          <img src="/icon.png" alt="KBIDE" class="window-overlay-caption__icon" />
          <span class="window-overlay-caption__text">{{ windowOverlayTitle }}</span>
        </div>
        <div
          class="window-menubar"
          @mousedown.stop
          @dblclick.stop
        >
          <div
            v-for="(menu, menuIndex) in customMenuItems"
            :key="`custom-menu-${menuIndex}-${menu.label}`"
            class="window-menubar__item-wrap"
            @mouseenter="onCustomMenuMouseEnter(menuIndex)"
          >
            <button
              type="button"
              class="window-menubar__item"
              :class="{ 'window-menubar__item--active': activeCustomMenuIndex === menuIndex }"
              @click.stop="toggleCustomMenu(menuIndex)"
            >
              {{ menu.label }}
            </button>
            <div
              v-if="
                activeCustomMenuIndex === menuIndex &&
                menu.submenu &&
                menu.submenu.length > 0
              "
              class="window-menubar__dropdown"
            >
              <template v-for="(sub, subIndex) in menu.submenu">
                <div
                  v-if="sub.type === 'separator'"
                  :key="`custom-menu-sep-${menuIndex}-${subIndex}`"
                  class="window-menubar__separator"
                ></div>
                <button
                  v-else
                  :key="`custom-menu-sub-${menuIndex}-${subIndex}-${sub.label}`"
                  type="button"
                  class="window-menubar__subitem"
                  :disabled="sub.enabled === false"
                  @click.stop="runCustomMenuItem(sub)"
                >
                  <span class="window-menubar__subitem-label">{{ sub.label }}</span>
                  <span v-if="sub.accelerator" class="window-menubar__subitem-accel">
                    {{ sub.accelerator }}
                  </span>
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>
      <div class="window-controls" @dblclick.stop="toggleMaximize">
        <v-btn
          icon
          class="window-control-btn"
          title="Minimize"
          @click.stop="windowControl('minimize')"
        >
          <v-icon>remove</v-icon>
        </v-btn>
        <v-btn
          icon
          class="window-control-btn"
          :title="isWindowMaximized ? 'Restore' : 'Maximize'"
          @click.stop="toggleMaximize"
        >
          <v-icon>{{ isWindowMaximized ? "filter_none" : "crop_square" }}</v-icon>
        </v-btn>
        <v-btn
          icon
          class="window-control-btn window-control-btn--close"
          title="Close"
          @click.stop="windowControl('close')"
        >
          <v-icon>close</v-icon>
        </v-btn>
      </div>
    </div>

    <div v-if="isCustomWindowFrame" class="window-overlay-caption-sr">
      <img src="/icon.png" alt="KBIDE" class="window-overlay-caption__icon" />
      <span class="window-overlay-caption__text">{{ windowOverlayTitle }}</span>
    </div>

    <v-toolbar-title v-if="!$route.meta.hide_drawer" class="ml-0 pl-0">
      <v-toolbar-side-icon
        @click.stop="handleDrawerToggle"
      ></v-toolbar-side-icon>
    </v-toolbar-title>

    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <div v-on="on" class="d-flex align-center mr-3">
          <img
            src="/static/logo/princebot.png"
            height="45"
            alt="PRINCEBOT"
            class="mr-2"
            style="
              border-radius: 8px;
              transform: translateY(-5px);
            "
          />
          <span style="font-weight: 800; font-size: 24px; letter-spacing: 0.6px;">PRINCEBOT</span>
        </div>
      </template>
      <span>KBIDE by MakerAsia | PRINCEBOT CO., LTD.</span>
    </v-tooltip>
    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <img
          v-on="on"
          src="/static/logo/makerasia-1.png"
          width="56"
          height="56"
          alt="MakerAsia"
          class="mr-1"
          style="
            border-radius: 50%;
            object-fit: cover;
            object-position: center 26%;
            transform: translateY(2px);
          "
        />
      </template>
      <span>MakerAsia</span>
    </v-tooltip>
    <!-- dynamic left toolbar -->
    <template v-for="(comp, compName) in toolbars">
      <template v-for="(toolbarTarget, tbName) in comp">
        <transition name="fade">
          <async-component
            :target="toolbarTarget"
            :key="compName + '.' + tbName"
          />
        </transition>
      </template>
    </template>

    <v-divider class="mx-1" inset vertical></v-divider>

    <!-- load board package toolbar -->
    <template v-for="(comp, index) in appToolbarComp">
      <template v-for="(compName, index) in comp.comp">
        <transition name="fade">
          <component
            v-if="comp.info.loaded === true"
            :is="compName"
            :key="comp.name + '.' + index"
          ></component>
        </transition>
      </template>
    </template>

    <!-- load board package toolbar -->
    <template v-for="(comp, index) in toolbarComp">
      <template v-for="(compName, index) in comp.comp">
        <transition name="fade">
          <component
            v-if="comp.info.loaded === true"
            :is="compName"
            :key="comp.name + '.' + index"
          ></component>
        </transition>
      </template>
    </template>

    <v-spacer></v-spacer>

    <!-- load app package actionbar -->
    <template v-for="(comp, index) in appActionbarComp">
      <template v-for="(compName, index) in comp.comp">
        <transition name="fade">
          <component
            v-if="comp.info.loaded === true"
            :is="compName"
            :key="comp.name + '.' + index"
          ></component>
        </transition>
      </template>
    </template>

    <v-divider class="mx-1" inset vertical></v-divider>

    <!-- load dynamic actionbar -->
    <template v-for="(comp, compName) in actionbar">
      <template v-for="(toolbarTarget, tbName) in comp">
        <transition name="fade">
          <async-component
            :target="toolbarTarget"
            :key="compName + '.' + tbName"
          />
        </transition>
      </template>
    </template>

    <v-divider class="mx-1" inset vertical></v-divider>

    <!-- load board package actionbar -->
    <template v-for="(comp, index) in actionbarComp">
      <template v-for="(compName, index) in comp.comp">
        <transition name="fade">
          <component
            v-if="comp.info.loaded === true"
            :is="compName"
            :key="comp.name + '.' + index"
          ></component>
        </transition>
      </template>
    </template>

    <v-divider class="mx-1" inset vertical></v-divider>

    <v-btn icon @click="handleFullScreen()">
      <v-icon>fullscreen</v-icon>
    </v-btn>
    <notification></notification>
  </v-toolbar>
</template>
<script>
import Vue from "vue";
import util from "@/engine/utils";
import cm from "@/engine/ComponentManager";
import bm from "@/engine/BoardManager";
import pm from "@/engine/PackageManager";
let mother = null;
const HIDDEN_ACTIONBAR_COMPONENTS = new Set([
  "ActionbarAddPluginZip",
  "ActionbarAddBoardZip",
]);
export default {
  name: "app-toolbar",
  components: {
    notification: () => import("@/engine/views/Notification"),
    AsyncComponent: () => import("@/engine/AsyncComponent"),
  },
  data: () => ({
    toolbars: [],
    actionbar: [],
    toolbarComp: [],
    actionbarComp: [],
    appToolbarComp: [],
    appActionbarComp: [],
    isCustomWindowFrame: false,
    isWindowMaximized: false,
    windowOverlayTitle: `KBIDE ${require('../../../package.json').version}`,
    customMenuItems: [],
    activeCustomMenuIndex: -1,
    _windowStateHandler: null,
    _menuTemplateHandler: null,
    _documentPointerHandler: null,
  }),
  mounted() {
    this.detectCustomWindowFrameMode();
    this.bindWindowStateListener();
    this.bindMenuTemplateListener();
    this.bindDocumentPointerHandler();
    this.loadCustomMenuStructure();
    this.$emit("mounted", this);
  },
  beforeDestroy() {
    this.unbindWindowStateListener();
    this.unbindMenuTemplateListener();
    this.unbindDocumentPointerHandler();
  },
  created() {
    this.$emit("created", this);
  },
  methods: {
    getIpcRenderer() {
      try {
        if (typeof window !== "undefined" && window.require) {
          const electron = window.require("electron");
          return electron && electron.ipcRenderer ? electron.ipcRenderer : null;
        }
      } catch (e) {}
      return null;
    },
    detectCustomWindowFrameMode() {
      try {
        const ipc = this.getIpcRenderer();
        if (ipc) {
          const mode = ipc.sendSync("window-frame-mode");
          if (mode && typeof mode.custom === "boolean") {
            this.isCustomWindowFrame = Boolean(mode.custom);
            return;
          }
        }
      } catch (e) {
        //
      }
      this.isCustomWindowFrame = false;
    },
    bindWindowStateListener() {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this.isCustomWindowFrame) return;
      this.syncWindowState();
      this._windowStateHandler = (_event, payload = {}) => {
        this.isWindowMaximized = Boolean(payload && payload.isMaximized);
      };
      ipc.on("window-maximize-state", this._windowStateHandler);
    },
    unbindWindowStateListener() {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this._windowStateHandler) return;
      ipc.removeListener("window-maximize-state", this._windowStateHandler);
      this._windowStateHandler = null;
    },
    syncWindowState() {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this.isCustomWindowFrame) return;
      try {
        const state = ipc.sendSync("window-control-state");
        this.isWindowMaximized = Boolean(state && state.isMaximized);
      } catch (e) {
        this.isWindowMaximized = false;
      }
    },
    normalizeCustomMenuItems(raw = []) {
      if (!Array.isArray(raw)) return [];
      return raw
        .filter(
          (item) =>
            item &&
            item.visible !== false &&
            item.type !== "separator" &&
            String(item.label || "").trim().length > 0
        )
        .map((item) => ({
          path: Array.isArray(item.path) ? item.path : [],
          label: String(item.label || "").trim(),
          submenu: Array.isArray(item.submenu)
            ? item.submenu.filter((sub) => sub && sub.visible !== false)
            : [],
        }));
    },
    async loadCustomMenuStructure() {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this.isCustomWindowFrame) {
        this.customMenuItems = [];
        this.activeCustomMenuIndex = -1;
        return;
      }
      try {
        const raw = await ipc.invoke("menu:get-structure");
        this.customMenuItems = this.normalizeCustomMenuItems(raw);
      } catch (e) {
        this.customMenuItems = [];
      }
    },
    bindMenuTemplateListener() {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this.isCustomWindowFrame) return;
      this._menuTemplateHandler = (_event, payload) => {
        this.customMenuItems = this.normalizeCustomMenuItems(payload);
        this.activeCustomMenuIndex = -1;
      };
      ipc.on("menu-template-updated", this._menuTemplateHandler);
    },
    unbindMenuTemplateListener() {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this._menuTemplateHandler) return;
      ipc.removeListener("menu-template-updated", this._menuTemplateHandler);
      this._menuTemplateHandler = null;
    },
    bindDocumentPointerHandler() {
      if (this._documentPointerHandler) return;
      this._documentPointerHandler = (ev) => {
        if (this.activeCustomMenuIndex < 0) return;
        const root = this.$el;
        if (!root || !root.contains(ev.target)) {
          this.activeCustomMenuIndex = -1;
        }
      };
      document.addEventListener("mousedown", this._documentPointerHandler, true);
    },
    unbindDocumentPointerHandler() {
      if (!this._documentPointerHandler) return;
      document.removeEventListener(
        "mousedown",
        this._documentPointerHandler,
        true
      );
      this._documentPointerHandler = null;
    },
    toggleCustomMenu(index) {
      const menu = this.customMenuItems[index];
      if (!menu) return;
      const hasSubmenu = Array.isArray(menu.submenu) && menu.submenu.length > 0;
      if (!hasSubmenu) {
        this.runCustomMenuItem(menu);
        return;
      }
      this.activeCustomMenuIndex =
        this.activeCustomMenuIndex === index ? -1 : index;
    },
    onCustomMenuMouseEnter(index) {
      if (this.activeCustomMenuIndex >= 0) {
        this.activeCustomMenuIndex = index;
      }
    },
    async runCustomMenuItem(item) {
      const ipc = this.getIpcRenderer();
      if (!ipc || !item) return;
      const path = Array.isArray(item.path) ? item.path : [];
      if (!path.length) return;
      try {
        await ipc.invoke("menu:run-path", { path });
      } catch (e) {
        //
      } finally {
        this.activeCustomMenuIndex = -1;
      }
    },
    windowControl(action) {
      const ipc = this.getIpcRenderer();
      if (!ipc || !this.isCustomWindowFrame) return;
      ipc.send("window-control", { action });
      if (action === "toggle-maximize") {
        setTimeout(() => this.syncWindowState(), 40);
      }
    },
    toggleMaximize() {
      this.windowControl("toggle-maximize");
    },
    isHiddenActionbarComponent(name) {
      return HIDDEN_ACTIONBAR_COMPONENTS.has(String(name || "").trim());
    },
    filterActionbarMapByName(raw = {}) {
      const next = {};
      Object.keys(raw || {}).forEach((groupName) => {
        const group = raw[groupName] || {};
        const filteredGroup = {};
        Object.keys(group).forEach((compName) => {
          if (!this.isHiddenActionbarComponent(compName)) {
            filteredGroup[compName] = group[compName];
          }
        });
        next[groupName] = filteredGroup;
      });
      return next;
    },
    filterActionbarListByName(rawList) {
      if (!Array.isArray(rawList)) return [];
      return rawList.filter(
        (compName) => !this.isHiddenActionbarComponent(compName)
      );
    },
    handleDrawerToggle() {
      window.getApp.$emit("APP_DRAWER_TOGGLED");
    },
    handleFullScreen() {
      util.toggleFullScreen();
    },
    processStaticToolbar: async (t = this) => {
      t.toolbars = cm.listToolbar;
      t.actionbar = t.filterActionbarMapByName(cm.listActionbar);
    },
    processToolbar: async function (t = this) {
      t.toolbarComp = [];
      t.actionbarComp = [];
      let boardActionBar = await bm.listActionbar(
        Vue.prototype.$global.board.board
      );
      let boardToolbar = await bm.listToolbar(
        Vue.prototype.$global.board.board
      );
      for (let packageName in Vue.prototype.$global.board.package) {
        t.actionbarComp.push({
          info: Vue.prototype.$global.board.package[packageName],
          name: packageName,
          comp: t.filterActionbarListByName(boardActionBar[packageName]),
        });
        t.toolbarComp.push({
          info: Vue.prototype.$global.board.package[packageName],
          name: packageName,
          comp: boardToolbar[packageName],
        });
      }
    },
    processAppToolbar: async function (t = this) {
      let t1 = [],
        t2 = [];
      let appActionbar = await pm.listActionbar();
      let appToolbar = await pm.listToolbar();
      for (let packageName in Vue.prototype.$global.packages) {
        t1.push({
          info: Vue.prototype.$global.packages[packageName],
          name: packageName,
          comp: t.filterActionbarListByName(appActionbar[packageName]),
        });
        t2.push({
          info: Vue.prototype.$global.board.package[packageName],
          name: packageName,
          comp: appToolbar[packageName],
        });
      }
      t.appActionbarComp = t1;
      t.appToolbarComp = t2;
    },
  },
};
</script>
<style>
.app-top-toolbar {
  background: #1e1e1e !important;
}

.app-top-toolbar .v-toolbar__content {
  background: #1e1e1e !important;
  padding-left: 8px !important;
  padding-right: 8px !important;
}

.app-top-toolbar .v-btn.v-btn--icon {
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  padding: 0 !important;
  border-radius: 50% !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  background: linear-gradient(
    180deg,
    rgba(31, 41, 55, 0.94) 0%,
    rgba(17, 24, 39, 0.94) 100%
  ) !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.12) inset,
    0 4px 10px rgba(0, 0, 0, 0.28) !important;
  color: #fff !important;
  overflow: hidden !important;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.app-top-toolbar .v-btn.v-btn--icon:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 6px 14px rgba(0, 0, 0, 0.32) !important;
}

.app-top-toolbar .v-btn.v-btn--icon .v-icon {
  color: #ffffff !important;
}

/* Reserve space for Windows caption buttons when titleBarOverlay is enabled. */
.app-top-toolbar.app-top-toolbar--custom-frame {
  position: relative !important;
  min-height: 112px !important;
  height: 112px !important;
  background: #1e1e1e !important;
}

.app-top-toolbar.app-top-toolbar--custom-frame .v-toolbar__content {
  margin-top: 48px !important;
  height: 64px !important;
  min-height: 64px !important;
  padding-left: 8px !important;
  padding-right: 8px !important;
  background: #1e1e1e !important;
}

.app-top-toolbar .window-frame-row {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 48px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 2px 4px 0 10px;
  background: #1e1e1e;
  -webkit-app-region: drag;
  z-index: 4;
}

.app-top-toolbar .window-frame-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  gap: 0;
}

.app-top-toolbar .window-overlay-caption {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 300px;
  color: rgba(234, 241, 255, 0.96);
  pointer-events: none;
  user-select: none;
}

.app-top-toolbar .window-menubar {
  display: inline-flex;
  align-items: stretch;
  min-width: 0;
  margin-top: 1px;
  -webkit-app-region: no-drag;
}

.app-top-toolbar .window-menubar__item-wrap {
  position: relative;
  display: inline-flex;
}

.app-top-toolbar .window-menubar__item {
  height: 24px;
  padding: 0 8px;
  border: 0;
  background: transparent;
  color: #e7eefb;
  font-size: 12px;
  line-height: 24px;
  border-radius: 4px;
  cursor: pointer;
}

.app-top-toolbar .window-menubar__item:hover,
.app-top-toolbar .window-menubar__item--active {
  background: rgba(86, 131, 201, 0.28);
}

.app-top-toolbar .window-menubar__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 220px;
  padding: 6px 0;
  border-radius: 8px;
  border: 1px solid rgba(132, 170, 228, 0.35);
  background: #102a54;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
  z-index: 20;
}

.app-top-toolbar .window-menubar__separator {
  height: 1px;
  margin: 6px 10px;
  background: rgba(153, 188, 230, 0.24);
}

.app-top-toolbar .window-menubar__subitem {
  width: 100%;
  height: 28px;
  border: 0;
  background: transparent;
  color: #ecf3ff;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  cursor: pointer;
  text-align: left;
}

.app-top-toolbar .window-menubar__subitem:hover:not(:disabled) {
  background: rgba(86, 131, 201, 0.28);
}

.app-top-toolbar .window-menubar__subitem:disabled {
  opacity: 0.5;
  cursor: default;
}

.app-top-toolbar .window-menubar__subitem-accel {
  color: rgba(214, 227, 248, 0.76);
  font-size: 11px;
  padding-left: 8px;
}

.app-top-toolbar .window-overlay-caption-sr {
  position: absolute;
  left: -99999px;
  top: -99999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.app-top-toolbar .window-controls {
  display: inline-flex;
  align-items: center;
  gap: 0;
  margin-top: 2px;
  -webkit-app-region: no-drag;
}

.app-top-toolbar .window-control-btn.v-btn.v-btn--icon {
  width: 40px !important;
  height: 30px !important;
  min-width: 40px !important;
  margin: 0 !important;
  border-radius: 0 !important;
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  color: #e7eefb !important;
  transition: color 120ms ease, opacity 120ms ease;
}

.app-top-toolbar .window-control-btn.v-btn.v-btn--icon::before {
  border-radius: 0 !important;
}

.app-top-toolbar .window-control-btn.v-btn.v-btn--icon:hover {
  transform: none !important;
  filter: none;
  background: transparent !important;
  box-shadow: none !important;
  opacity: 0.9;
}

.app-top-toolbar .window-control-btn.v-btn.v-btn--icon:active {
  box-shadow: none !important;
  background: transparent !important;
  opacity: 0.75;
}

.app-top-toolbar .window-control-btn .v-icon {
  font-size: 18px !important;
  color: #e7eefb !important;
}

.app-top-toolbar .window-control-btn--close.v-btn.v-btn--icon:hover {
  background: transparent !important;
  box-shadow: none !important;
  opacity: 0.9;
}

.app-top-toolbar .window-overlay-caption__text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-top-toolbar .window-overlay-caption-sr .window-overlay-caption__icon,
.app-top-toolbar .window-overlay-caption-sr .window-overlay-caption__text {
  display: none !important;
}

.app-top-toolbar .window-overlay-caption {
  left: auto;
  top: auto;
  height: 22px;
  z-index: 3;
}

.app-top-toolbar .window-overlay-caption__icon {
  width: 15px;
  height: 15px;
  object-fit: contain;
}

.app-top-toolbar .window-overlay-caption__text {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.15px;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
