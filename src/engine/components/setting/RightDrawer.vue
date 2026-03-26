<template>
  <div id="themeSetting" class="settings-shell">
    <v-toolbar color="primary" dark class="settings-toolbar">
      <v-toolbar-title class="settings-toolbar-title"> Settings </v-toolbar-title>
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
                    @input="
                      onPickMutatorColor('function', $event.target.value)
                    "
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
  }),
  mounted: function () {
    if (this.$global && this.$global.setting) {
      this.$delete(this.$global.setting, "performanceMode");
    }
    Object.keys(this.colors).forEach((key) => {
      if (this.colors[key].base == this.$vuetify.theme.primary) {
        this.themeColor = key;
      }
    });
    this.syncMutatorColorPickerFromSetting();
    this.emitMutatorColorChange();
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
</style>
