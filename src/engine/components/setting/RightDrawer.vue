<template>
  <div id="themeSetting" class="settings-shell">
    <v-toolbar color="primary" dark class="settings-toolbar">
      <v-toolbar-title class="settings-toolbar-title">
        Settings
      </v-toolbar-title>
    </v-toolbar>
    <v-container class="settings-container" fluid>
      <v-layout column class="settings-layout">
        <v-flex class="settings-card">
          <v-subheader class="settings-subheader px-1 my-2">
            Theme color
          </v-subheader>
          <div class="color-option">
            <v-layout wrap class="theme-color-grid">
              <label
                class="color-option--label settings-color-label flex xs6 pa-1"
                v-for="(option, index) in themeColorOptions"
                :key="index"
              >
                <input
                  type="radio"
                  name="color"
                  v-bind:value="option.key"
                  v-model="themeColor"
                />
                <span class="color-option--item settings-color-card bg">
                  <span class="overlay">
                    <span class="material-icons">check</span>
                  </span>
                  <span
                    class="color-option--item--header sideNav"
                    :style="{ backgroundColor: option.value.sideNav }"
                  ></span>
                  <span
                    class="color-option--item--header mainNav"
                    :style="{ backgroundColor: option.value.mainNav }"
                  ></span>
                  <span
                    class="sideMenu"
                    :style="{ backgroundColor: option.value.sideMenu }"
                  ></span>
                </span>
              </label>
            </v-layout>
          </div>
        </v-flex>
        <v-flex v-if="showMutatorColorControls" class="settings-card">
          <v-subheader class="settings-subheader px-1 my-2">
            Mutator block color
          </v-subheader>
          <div class="mutator-color-group">
            <div class="mutator-color-item">
              <div class="mutator-color-item__label">Logic IF/DO (gear)</div>
              <div class="mutator-color-item__controls">
                <label class="mutator-color-picker">
                  <input
                    type="color"
                    :value="logicMutatorColorPicker"
                    @input="onPickMutatorColor('logic', $event.target.value)"
                  />
                  <span
                    class="mutator-color-chip"
                    :style="{ backgroundColor: logicMutatorColorPicker }"
                  ></span>
                </label>
                <span class="mutator-color-value">{{
                  $global.setting.logicMutatorColor || "Auto"
                }}</span>
                <v-btn
                  small
                  flat
                  class="mutator-color-auto-btn"
                  @click="clearMutatorColor('logic')"
                >
                  Auto
                </v-btn>
              </div>
            </div>

            <div class="mutator-color-item">
              <div class="mutator-color-item__label">Functions (gear)</div>
              <div class="mutator-color-item__controls">
                <label class="mutator-color-picker">
                  <input
                    type="color"
                    :value="functionMutatorColorPicker"
                    @input="onPickMutatorColor('function', $event.target.value)"
                  />
                  <span
                    class="mutator-color-chip"
                    :style="{ backgroundColor: functionMutatorColorPicker }"
                  ></span>
                </label>
                <span class="mutator-color-value">{{
                  $global.setting.functionMutatorColor || "Auto"
                }}</span>
                <v-btn
                  small
                  flat
                  class="mutator-color-auto-btn"
                  @click="clearMutatorColor('function')"
                >
                  Auto
                </v-btn>
              </div>
            </div>
          </div>
        </v-flex>
        <v-flex class="settings-card">
          <v-subheader class="settings-subheader px-1 my-2">
            Workspace background image
          </v-subheader>
          <div class="workspace-bg-group">
            <input
              ref="workspaceBgInput"
              class="workspace-bg-input"
              type="file"
              accept="image/*"
              @change="onWorkspaceBgFileChange"
            />
            <div
              class="workspace-bg-preview"
              :class="{ 'workspace-bg-preview--empty': !workspaceBgPreview }"
              :style="workspaceBgPreviewStyle"
            >
              <span v-if="!workspaceBgPreview">No background image</span>
            </div>
            <div class="workspace-bg-actions">
              <v-btn
                small
                depressed
                class="workspace-bg-btn"
                @click="openWorkspaceBgPicker"
              >
                Import image
              </v-btn>
              <v-btn
                small
                depressed
                class="workspace-bg-clear-btn"
                :disabled="!workspaceBgPreview"
                @click="clearWorkspaceBgImage"
              >
                Clear
              </v-btn>
            </div>
            <div v-if="workspaceBgStatus" class="workspace-bg-status">
              {{ workspaceBgStatus }}
            </div>
            <div class="workspace-bg-hint">
              Auto resize to workspace (max import 10MB)
            </div>
          </div>
        </v-flex>
        <!-- component setting -->
        <div class="settings-component-slot settings-card">
          <template v-for="(comp, compName) in componentSetting">
            <template v-for="(settingTarget, settingName) in comp">
              <async-component
                :target="settingTarget"
                :key="compName + '.' + settingName"
              />
            </template>
          </template>
        </div>
        <div class="settings-card settings-card--switch">
          <v-flex>
            <v-subheader class="settings-subheader px-1 my-2">
              Developer Mode
            </v-subheader>
            <div class="settings-switch-wrap my-3">
              <v-switch
                class="settings-switch"
                v-model="$global.setting.devMode"
                :label="`Enabled : ${$global.setting.devMode ? 'ON' : 'OFF'}`"
              >
              </v-switch>
            </div>
          </v-flex>
        </div>
      </v-layout>
    </v-container>
  </div>
</template>

<script>
import cm from "@/engine/ComponentManager";
import colors from "vuetify/es5/util/colors";
import AsyncComponent from "@/engine/AsyncComponent";
export default {
  name: "app-setting",
  components: {
    AsyncComponent,
  },
  data: () => ({
    themeColor: false,
    showMutatorColorControls: false,
    colors: Object.assign({}, colors, {
      kbideNavy: { base: "#041634" },
    }),
    componentSetting: cm.listSetting,
    lightThemeArray: ["red", "purple", "indigo", "pink"],
    darkThemeArray: [
      "kbideNavy",
      "lightBlue",
      "teal",
      "orange",
      "cyan",
      "green",
    ],
    logicMutatorColorPicker: "#9c3f7d",
    functionMutatorColorPicker: "#e03131",
    workspaceBgPreview: "",
    workspaceBgStatus: "",
  }),
  mounted: function () {
    if (this.$global && this.$global.setting) {
      this.$delete(this.$global.setting, "performanceMode");
      this.$delete(this.$global.setting, "lowSpecAggressive");
    }
    Object.keys(this.colors).forEach((key) => {
      if (this.colors[key].base == this.$vuetify.theme.primary) {
        this.themeColor = key;
      }
    });
    this.syncMutatorColorPickerFromSetting();
    this.emitMutatorColorChange();
    this.syncWorkspaceBgFromSetting();
  },
  methods: {
    normalizeHexColor(value) {
      const raw = String(value || "").trim();
      if (!raw) return "";
      const hex = raw.startsWith("#") ? raw : `#${raw}`;
      return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : "";
    },
    emitMutatorColorChange() {
      const setting =
        this.$global && this.$global.setting ? this.$global.setting : {};
      const logic = this.normalizeHexColor(setting.logicMutatorColor || "");
      const func = this.normalizeHexColor(setting.functionMutatorColor || "");
      if (setting.logicMutatorColor !== logic) {
        this.$global.setting.logicMutatorColor = logic;
      }
      if (setting.functionMutatorColor !== func) {
        this.$global.setting.functionMutatorColor = func;
      }
      this.$global.$emit("mutator-colors-change", {
        logicMutatorColor: logic,
        functionMutatorColor: func,
      });
    },
    syncMutatorColorPickerFromSetting() {
      const setting =
        this.$global && this.$global.setting ? this.$global.setting : {};
      const logic = this.normalizeHexColor(setting.logicMutatorColor || "");
      const func = this.normalizeHexColor(setting.functionMutatorColor || "");
      this.logicMutatorColorPicker = logic || "#9c3f7d";
      this.functionMutatorColorPicker = func || "#e03131";
    },
    onPickMutatorColor(target, color) {
      const hex = this.normalizeHexColor(color || "");
      if (!hex) return;
      if (target === "logic") {
        this.logicMutatorColorPicker = hex;
        this.$global.setting.logicMutatorColor = hex;
      } else {
        this.functionMutatorColorPicker = hex;
        this.$global.setting.functionMutatorColor = hex;
      }
      this.emitMutatorColorChange();
    },
    clearMutatorColor(target) {
      if (target === "logic") {
        this.$global.setting.logicMutatorColor = "";
      } else {
        this.$global.setting.functionMutatorColor = "";
      }
      this.syncMutatorColorPickerFromSetting();
      this.emitMutatorColorChange();
    },
    normalizeWorkspaceBgImage(value) {
      const raw = String(value || "").trim();
      if (!raw) return "";
      if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(raw)) return raw;
      if (/^(https?:\/\/|file:\/\/|\/|\.\/|\.\.\/)/.test(raw)) return raw;
      return "";
    },
    syncWorkspaceBgFromSetting() {
      const setting =
        this.$global && this.$global.setting ? this.$global.setting : {};
      const normalized = this.normalizeWorkspaceBgImage(
        setting.workspaceBgImage || ""
      );
      if (setting.workspaceBgImage !== normalized) {
        this.$set(this.$global.setting, "workspaceBgImage", normalized);
      }
      this.workspaceBgPreview = normalized;
    },
    emitWorkspaceBgChange() {
      const image = this.normalizeWorkspaceBgImage(
        this.$global && this.$global.setting
          ? this.$global.setting.workspaceBgImage || ""
          : ""
      );
      this.$global.$emit("workspace-bg-change", { image });
    },
    openWorkspaceBgPicker() {
      this.workspaceBgStatus = "";
      if (!this.$refs.workspaceBgInput) return;
      this.$refs.workspaceBgInput.value = "";
      this.$refs.workspaceBgInput.click();
    },
    readFileAsDataURL(file) {
      return new Promise((resolve, reject) => {
        try {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("read-failed"));
          reader.readAsDataURL(file);
        } catch (error) {
          reject(error);
        }
      });
    },
    loadImageFromDataURL(dataURL) {
      return new Promise((resolve, reject) => {
        try {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("image-load-failed"));
          img.src = dataURL;
        } catch (error) {
          reject(error);
        }
      });
    },
    getWorkspaceViewportSize() {
      const el = document.getElementById("blocklyDiv");
      const width = Math.max(
        320,
        Math.round((el && el.clientWidth) || window.innerWidth || 1280)
      );
      const height = Math.max(
        240,
        Math.round((el && el.clientHeight) || window.innerHeight || 720)
      );
      return { width, height };
    },
    async resizeWorkspaceBgImage(file) {
      const srcDataURL = this.normalizeWorkspaceBgImage(
        await this.readFileAsDataURL(file)
      );
      if (!srcDataURL) return null;
      const img = await this.loadImageFromDataURL(srcDataURL);
      const sourceWidth = Number(img.naturalWidth || img.width || 0);
      const sourceHeight = Number(img.naturalHeight || img.height || 0);
      if (sourceWidth <= 0 || sourceHeight <= 0) return null;

      const viewport = this.getWorkspaceViewportSize();
      const scale = Math.min(
        1,
        viewport.width / sourceWidth,
        viewport.height / sourceHeight
      );
      const width = Math.max(1, Math.round(sourceWidth * scale));
      const height = Math.max(1, Math.round(sourceHeight * scale));
      const resized = width !== sourceWidth || height !== sourceHeight;

      if (!resized) {
        return {
          image: srcDataURL,
          resized: false,
          sourceWidth,
          sourceHeight,
          width,
          height,
        };
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      const sourceType = String(file.type || "").toLowerCase();
      const allowed = ["image/png", "image/jpeg", "image/webp"];
      const outputType = allowed.includes(sourceType)
        ? sourceType
        : "image/png";
      let image =
        outputType === "image/png"
          ? canvas.toDataURL(outputType)
          : canvas.toDataURL(outputType, 0.9);
      image = this.normalizeWorkspaceBgImage(image);
      if (!image) return null;

      return {
        image,
        resized: true,
        sourceWidth,
        sourceHeight,
        width,
        height,
      };
    },
    async onWorkspaceBgFileChange(event) {
      const file =
        event &&
        event.target &&
        event.target.files &&
        event.target.files.length > 0
          ? event.target.files[0]
          : null;
      if (!file) return;
      if (!String(file.type || "").startsWith("image/")) {
        this.workspaceBgStatus = "Please select an image file.";
        return;
      }
      const maxBytes = 10 * 1024 * 1024;
      if (Number(file.size || 0) > maxBytes) {
        this.workspaceBgStatus = "Image is too large. Please use file <= 10MB.";
        return;
      }
      this.workspaceBgStatus = "Processing image...";
      try {
        const result = await this.resizeWorkspaceBgImage(file);
        if (!result || !result.image) {
          this.workspaceBgStatus = "Unable to process this image file.";
          return;
        }
        this.workspaceBgPreview = result.image;
        this.workspaceBgStatus = result.resized
          ? `Workspace background updated (${result.sourceWidth}x${result.sourceHeight} -> ${result.width}x${result.height}).`
          : `Workspace background updated (${result.width}x${result.height}).`;
        this.$set(this.$global.setting, "workspaceBgImage", result.image);
        this.emitWorkspaceBgChange();
      } catch (_) {
        this.workspaceBgStatus = "Unable to process this image file.";
      }
    },
    clearWorkspaceBgImage() {
      this.workspaceBgPreview = "";
      this.workspaceBgStatus = "Workspace background image cleared.";
      if (this.$refs.workspaceBgInput) {
        this.$refs.workspaceBgInput.value = "";
      }
      this.$set(this.$global.setting, "workspaceBgImage", "");
      this.emitWorkspaceBgChange();
    },
    cssTextLight() {
      let elements = document.getElementsByClassName("blocklyTreeLabel");
      for (let i in elements) {
        if (elements.hasOwnProperty(i)) {
          elements[i].classList.add("text-white");
        }
      }
    },
    cssTextDark() {
      let elements = document.getElementsByClassName("blocklyTreeLabel");
      for (let i in elements) {
        if (elements.hasOwnProperty(i)) {
          elements[i].classList.remove("text-white");
        }
      }
    },
  },
  computed: {
    blocklyBrightness: {
      get() {
        const v = this.$global && this.$global.setting
          ? this.$global.setting.blocklyBrightness
          : 100;
        return (v == null || isNaN(v)) ? 100 : Number(v);
      },
      set(val) {
        if (this.$global && this.$global.setting) {
          this.$global.setting.blocklyBrightness = val;
        }
        this.$global.$emit("blockly-brightness-change", val);
      },
    },
    workspaceBgPreviewStyle() {
      if (!this.workspaceBgPreview) return {};
      return {
        backgroundImage: `url("${this.workspaceBgPreview}")`,
      };
    },
    themeColorOptions() {
      return [
        {
          key: "kbideNavy",
          value: {
            sideNav: "#041634",
            mainNav: "#0f2f62",
            sideMenu: "#1e2c44",
          },
        },
        {
          key: "lightBlue",
          value: {
            sideNav: "#2196f3",
            mainNav: "#4dabf7",
            sideMenu: "#1f314d",
          },
        },
        {
          key: "teal",
          value: {
            sideNav: "#009688",
            mainNav: "#26a69a",
            sideMenu: "#274049",
          },
        },
        {
          key: "red",
          value: {
            sideNav: "#f44336",
            mainNav: "#ef5350",
            sideMenu: "#4a2629",
          },
        },
        {
          key: "orange",
          value: {
            sideNav: "#ff9800",
            mainNav: "#ffb74d",
            sideMenu: "#4a3822",
          },
        },
        {
          key: "purple",
          value: {
            sideNav: "#9c27b0",
            mainNav: "#ab47bc",
            sideMenu: "#3d2947",
          },
        },
        {
          key: "indigo",
          value: {
            sideNav: "#3f51b5",
            mainNav: "#5c6bc0",
            sideMenu: "#29355c",
          },
        },
        {
          key: "cyan",
          value: {
            sideNav: "#00bcd4",
            mainNav: "#26c6da",
            sideMenu: "#23424a",
          },
        },
        {
          key: "pink",
          value: {
            sideNav: "#e91e63",
            mainNav: "#ec407a",
            sideMenu: "#4b2737",
          },
        },
        {
          key: "green",
          value: {
            sideNav: "#4caf50",
            mainNav: "#66bb6a",
            sideMenu: "#294334",
          },
        },
        {
          key: "grey",
          value: {
            sideNav: "#9e9e9e",
            mainNav: "#b0bec5",
            sideMenu: "#3c4350",
          },
        },
      ];
    },
  },
  watch: {
    "$global.setting.logicMutatorColor"() {
      this.syncMutatorColorPickerFromSetting();
    },
    "$global.setting.functionMutatorColor"() {
      this.syncMutatorColorPickerFromSetting();
    },
    "$global.setting.workspaceBgImage"() {
      this.syncWorkspaceBgFromSetting();
    },
    themeColor: {
      handler(val) {
        this.lightThemeArray.find((theme) => theme === val) &&
          this.cssTextLight();
        this.darkThemeArray.find((theme) => theme === val) &&
          this.cssTextDark();

        if (val) {
          this.$vuetify.theme.primary = this.colors[val].base;
          this.$global.$emit("theme-change", this.colors[val].base);
          this.$global.setting.color = this.colors[val].base;
        }
      },
      immediate: true,
    },
  },
};
</script>
<style lang="stylus" scoped>
.settings-shell
  min-height: 100%
  background: linear-gradient(180deg, #f4f8ff 0%, #ebf2ff 44%, #e5eeff 100%)
  color: #1f3b68

.settings-toolbar
  background: linear-gradient(135deg, #041634 0%, #0f2f62 100%) !important
  box-shadow: 0 8px 20px rgba(8, 29, 62, 0.28) !important

.settings-toolbar-title
  color: #f7fbff !important
  font-weight: 800 !important
  letter-spacing: 0.2px !important

.settings-container
  padding: 14px 12px 18px !important

.settings-layout
  gap: 12px

.settings-card
  background: rgba(255, 255, 255, 0.86)
  border: 1px solid rgba(96, 138, 191, 0.2)
  border-radius: 14px
  padding: 8px 8px 10px
  box-shadow: 0 6px 14px rgba(10, 30, 68, 0.08)

.settings-card--switch
  padding-bottom: 2px

.settings-subheader
  min-height: 28px !important
  height: auto !important
  color: #203f73 !important
  font-size: 14px !important
  font-weight: 700 !important
  letter-spacing: 0.2px !important

.settings-divider
  border-color: rgba(109, 152, 209, 0.34) !important

.settings-component-slot
  padding-top: 2px

/deep/ .settings-component-slot .v-subheader
  color: #2a4a7e !important
  font-weight: 700 !important

.settings-switch-wrap
  padding: 2px 4px 0

/deep/ .settings-switch .v-label
  color: #2f4f85 !important
  font-weight: 700 !important
  font-size: 14px !important

/deep/ .settings-switch .v-input--selection-controls__ripple
  color: rgba(27, 94, 170, 0.18) !important

.color-option
  padding: 2px

  .theme-color-grid
    margin: 0 -4px !important

  &--label
    position: relative
    display: block
    cursor: pointer

    & input[type="radio"]
      display: none
      &+span
        position: relative
        border-radius: 12px
        border: 1px solid rgba(96, 138, 191, 0.24)
        transition: all 0.2s ease
        &>.overlay
          display: none
          position: absolute
          top: 0
          bottom: 0
          right: 0
          left: 0
          width: 100%
          height: 100%
          border-radius: 12px
          background: rgba(12, 34, 70, 0.4)
          text-align: center
          line-height: 44px
          color: #fff
      &:checked+span>.overlay
        display: block
      &:checked+span
        border-color: rgba(13, 59, 118, 0.9)
        box-shadow: 0 0 0 2px rgba(54, 124, 211, 0.32), 0 8px 14px rgba(12, 32, 66, 0.16)

    & .bg
      background-color: rgba(237, 243, 253, 0.86)

  &--item
    overflow: hidden
    display: block
    margin-bottom: 10px
    box-shadow: 0 3px 10px rgba(11, 35, 75, 0.08)

    &--header
      height: 12px

    &>span
      display: block
      float: left
      width: 50%
      height: 22px

.kbide-navy
  background-color: #041634 !important

.blockly-brightness-group
  padding: 0 4px

.blockly-brightness-row
  display: flex
  align-items: center
  gap: 6px

.blockly-brightness-icon
  color: rgba(255, 255, 255, 0.5) !important
  flex-shrink: 0

.blockly-brightness-slider
  flex: 1

.blockly-brightness-value
  font-size: 12px
  color: rgba(255, 255, 255, 0.7)
  min-width: 38px
  text-align: right

.blockly-brightness-reset
  margin-top: 2px
  font-size: 11px !important
  color: rgba(255, 255, 255, 0.5) !important

.mutator-color-group
  display: flex
  flex-direction: column
  gap: 10px

.mutator-color-item
  border: 1px solid rgba(4, 22, 52, 0.16)
  border-radius: 8px
  padding: 8px 10px

.mutator-color-item__label
  font-size: 13px
  font-weight: 600
  color: #243f70
  margin-bottom: 6px

.mutator-color-item__controls
  display: flex
  align-items: center
  gap: 8px

.mutator-color-picker
  position: relative
  width: 28px
  height: 28px
  border-radius: 50%
  overflow: hidden
  border: 1px solid rgba(4, 22, 52, 0.28)
  cursor: pointer
  flex: 0 0 auto

.mutator-color-picker input[type="color"]
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  opacity: 0
  cursor: pointer
  border: 0
  padding: 0

.mutator-color-chip
  display: block
  width: 100%
  height: 100%

.mutator-color-value
  min-width: 74px
  font-size: 12px
  color: #4b628a
  font-weight: 600

.mutator-color-auto-btn
  min-width: 48px !important
  margin: 0 !important

.workspace-bg-group
  display: flex
  flex-direction: column
  gap: 8px
  padding: 2px 2px 4px

.workspace-bg-input
  display: none

.workspace-bg-preview
  min-height: 92px
  border-radius: 10px
  border: 1px solid rgba(4, 22, 52, 0.18)
  background-color: rgba(240, 246, 255, 0.92)
  background-size: cover
  background-repeat: no-repeat
  background-position: center center
  display: flex
  align-items: center
  justify-content: center
  padding: 8px
  color: #4b628a
  font-size: 12px
  font-weight: 600
  text-align: center

.workspace-bg-preview--empty
  background-image: linear-gradient(135deg, #edf4ff 0%, #dde8fa 100%)

.workspace-bg-actions
  display: flex
  align-items: center
  gap: 8px
  width: 100%

.workspace-bg-btn
  flex: 1 1 0
  min-width: 0 !important
  min-height: 32px !important
  height: 32px !important
  margin: 0 !important
  border-radius: 8px !important
  border: 1px solid rgba(144, 196, 255, 0.68) !important
  background: linear-gradient(135deg, #1b4e97 0%, #256fcb 100%) !important
  color: #f1f7ff !important
  box-shadow: 0 4px 10px rgba(6, 26, 58, 0.28) !important
  text-transform: uppercase !important
  letter-spacing: 0.35px !important
  font-weight: 700 !important

.workspace-bg-btn:hover
  filter: brightness(1.06)

.workspace-bg-btn:active
  transform: translateY(1px)

.workspace-bg-clear-btn
  flex: 0 0 auto
  min-width: 72px !important
  min-height: 32px !important
  height: 32px !important
  margin: 0 !important
  border-radius: 8px !important
  border: 1px solid rgba(119, 153, 201, 0.62) !important
  background: rgba(9, 26, 52, 0.44) !important
  color: #d1e1ff !important
  box-shadow: 0 3px 8px rgba(4, 17, 36, 0.2) !important
  text-transform: uppercase !important
  letter-spacing: 0.3px !important
  font-weight: 700 !important

.workspace-bg-clear-btn:hover
  background: rgba(15, 39, 73, 0.58) !important
  border-color: rgba(136, 174, 228, 0.78) !important

.workspace-bg-clear-btn.v-btn--disabled
  opacity: 1 !important
  color: rgba(165, 184, 213, 0.7) !important
  border-color: rgba(92, 119, 157, 0.42) !important
  background: rgba(25, 38, 60, 0.4) !important

/deep/ .workspace-bg-btn .v-btn__content,
/deep/ .workspace-bg-clear-btn .v-btn__content
  font-size: 11.5px !important
  line-height: 1 !important

.workspace-bg-status
  color: #2f4f85
  font-size: 12px
  font-weight: 600

.workspace-bg-hint
  color: #5f759b
  font-size: 11px
</style>
