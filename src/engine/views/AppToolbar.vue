<template>
  <v-toolbar
    color="primary"
    fixed
    dark
    app
    :height="isCustomWindowFrame ? '92px' : '64px'"
    :class="['app-top-toolbar', { 'app-top-toolbar--custom-frame': isCustomWindowFrame }]"
  >
    <div v-if="isCustomWindowFrame" class="window-frame-row">
      <div class="window-overlay-caption">
        <img src="/icon.png" alt="KBIDE" class="window-overlay-caption__icon" />
        <span class="window-overlay-caption__text">{{ windowOverlayTitle }}</span>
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
    windowOverlayTitle: "KBIDE v2.0.0b By Maker Asia | PRINCEBOT CO., LTD.",
    _windowStateHandler: null,
  }),
  mounted() {
    this.detectCustomWindowFrameMode();
    this.bindWindowStateListener();
    this.$emit("mounted", this);
  },
  beforeDestroy() {
    this.unbindWindowStateListener();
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
  min-height: 92px !important;
  height: 92px !important;
}

.app-top-toolbar.app-top-toolbar--custom-frame .v-toolbar__content {
  margin-top: 28px !important;
  height: 64px !important;
  min-height: 64px !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.app-top-toolbar .window-frame-row {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px 0 10px;
  background: #0c2246;
  -webkit-app-region: drag;
  z-index: 4;
}

.app-top-toolbar .window-overlay-caption {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: calc(100% - 130px);
  color: rgba(234, 241, 255, 0.96);
  pointer-events: none;
  user-select: none;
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
  gap: 2px;
  -webkit-app-region: no-drag;
}

.app-top-toolbar .window-control-btn.v-btn.v-btn--icon {
  width: 30px !important;
  height: 22px !important;
  min-width: 30px !important;
  border-radius: 6px !important;
  border: 1px solid rgba(145, 175, 224, 0.28) !important;
  background: rgba(9, 27, 56, 0.7) !important;
  box-shadow: none !important;
  color: #e7eefb !important;
}

.app-top-toolbar .window-control-btn.v-btn.v-btn--icon:hover {
  transform: none !important;
  filter: brightness(1.08);
  box-shadow: none !important;
}

.app-top-toolbar .window-control-btn .v-icon {
  font-size: 16px !important;
  color: #e7eefb !important;
}

.app-top-toolbar .window-control-btn--close.v-btn.v-btn--icon {
  border-color: rgba(255, 138, 138, 0.4) !important;
}

.app-top-toolbar .window-control-btn--close.v-btn.v-btn--icon:hover {
  background: rgba(205, 52, 68, 0.86) !important;
  border-color: rgba(255, 174, 174, 0.5) !important;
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
