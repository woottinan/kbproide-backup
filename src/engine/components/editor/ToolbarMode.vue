<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        id="kbide-tour-mode-btn"
        color="primary darken-2"
        slot="activator"
        icon
        @click="onChangeModeDialog"
      >
        <v-icon dark>fa-users</v-icon>
      </v-btn>
      <span>Programming Mode</span>
    </v-tooltip>

    <v-dialog
      v-model="modeDialog"
      max-width="800px"
      persistent
      content-class="mode-select-dialog"
    >
      <v-card>
        <v-card-title>
          <span class="headline">Select programming mode</span>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <v-item-group>
            <v-container grid-list-md>
              <v-layout wrap>
                <v-flex
                  v-for="mode in visibleModes"
                  :key="mode.mode"
                  xs12
                  :class="`md${$global.setting.devMode ? '4' : '6'}`"
                >
                  <v-hover>
                    <template v-slot="{ hover }">
                      <v-card
                        light
                        :class="[
                          'mode-option-card',
                          `elevation-${
                            hover ? 12 : selectingMode == mode.mode ? 8 : 2
                          }`,
                        ]"
                        @click.native="selectingMode = mode.mode"
                        height="200"
                      >
                        <transition name="fade">
                          <div
                            class="sneaker"
                            v-if="selectingMode == mode.mode"
                            transition="fade-transition"
                          >
                            <v-layout
                              row
                              justify-space-between
                              class="ma-0 bg-success lighten-2"
                            >
                              <v-flex xs2></v-flex>
                              <v-flex xs2 class="text-sm-right">
                                <i
                                  class="fa fa-check-circle fa-lg text-white"
                                ></i>
                              </v-flex>
                            </v-layout>
                          </div>
                        </transition>

                        <v-card-text>
                          <div class="layout ma-0 align-center column pt-4">
                            <v-avatar color="primary" :size="mode.icon.size">
                              <img :src="mode.icon.src" :alt="mode.name" />
                            </v-avatar>
                            <div class="mode-option-text text-sm-center">
                              <div class="subheading">{{ mode.name }}</div>
                              <span class="caption">{{ mode.desc }}</span>
                            </div>
                          </div>
                        </v-card-text>
                      </v-card>
                    </template>
                  </v-hover>
                </v-flex>
              </v-layout>
            </v-container>
          </v-item-group>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            :loading="selectingMode === 4 && isOpeningSim"
            :disabled="
              (selectingMode !== 4 && selectingMode === $global.editor.mode) ||
              (selectingMode === 4 && isOpeningSim)
            "
            class="mode-action-btn"
            :class="{
              'btn-success':
                selectingMode !== $global.editor.mode || selectingMode === 4,
              disabled:
                (selectingMode !== 4 &&
                  selectingMode === $global.editor.mode) ||
                (selectingMode === 4 && isOpeningSim),
            }"
            flat
            @click.native="changeEditorMode(selectingMode)"
          >
            {{
              selectingMode === 4
                ? isOpeningSim
                  ? "Opening…"
                  : "Open Simulator"
                : "Change Editor"
            }}
          </v-btn>
          <v-btn
            class="mode-action-btn mode-close-btn"
            flat
            @click.native="modeDialog = false"
          >
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  created() {
    this._escHandler = (e) => {
      if (e.key === "Escape" && this.modeDialog === true)
        this.modeDialog = false;
    };
    window.addEventListener("keydown", this._escHandler);
  },
  beforeDestroy() {
    window.removeEventListener("keydown", this._escHandler);
  },
  data() {
    return {
      selectingMode: this.$global.editor.mode,
      isOpeningSim: false,
      modes: [
        {
          name: "Block programming",
          desc: "Easy programming with blocks",
          icon: { src: "/static/icons/jigsaw_128_wbg.png", size: "96" },
          mode: 1,
        },
        {
          name: "Dual mode (Block & C/C++)",
          desc: "Learning convert block to code",
          icon: { src: "/static/icons/dual2_128_wbg.png", size: "96" },
          mode: 2,
        },
        {
          name: "Text-based programming",
          desc: "Coding with C/C++ language",
          icon: { src: "/static/icons/source-code2_128_wbg.png", size: "96" },
          mode: 3,
        },
        // Simulator launcher (mode 4)
        {
          name: "Simulator",
          desc: "Mini Robot Simulator",
          icon: { src: "/static/icons/display.png", size: "96" },
          mode: 4,
        },
      ],
      modeDialog: false,
    };
  },
  computed: {
    // Hide Dual (2) and Simulator (4) when devMode=false
    visibleModes() {
      const dev = !!(
        this.$global &&
        this.$global.setting &&
        this.$global.setting.devMode
      );
      return dev ? this.modes : this.modes.filter((m) => m.mode !== 2 && m.mode !== 4);
    },
  },
  methods: {
    onChangeModeDialog() {
      if (this.$global.editor.rollbackMode !== 0) {
        this.$store.dispatch("rawCodeMode", false);
        this.$global.editor.rawCodeMode = false;
        this.$global.editor.mode = this.$global.editor.rollbackMode;
        this.$global.$emit(
          "editor-mode-change",
          this.$global.editor.rollbackMode
        );
        this.$global.editor.rollbackMode = 0;
      }
      this.modeDialog = !this.modeDialog;
    },

    _isNavDup(err) {
      const msg = (err && (err.message || err.toString())) || "";
      return /NavigationDuplicated|Avoided redundant navigation/i.test(msg);
    },

    openSimulator() {
      if (this._simLock || this.isOpeningSim) return;
      this._simLock = true;
      this.isOpeningSim = true;
      setTimeout(() => (this._simLock = false), 300);

      this.$router
        .push({ name: "Simulator" })
        .catch((err) => {
          const msg = (err && (err.message || err.toString())) || "";
          if (!/NavigationDuplicated|Avoided redundant navigation/i.test(msg)) {
            try {
              const href = this.$router.resolve({ name: "Simulator" }).href;
              if (href)
                window.location.href = href;
              else window.location.href = "/#/simulator";
            } catch (_) {
              window.location.href = "/#/simulator";
            }
          }
        })
        .finally(() => {
          this.isOpeningSim = false;
        });
    },

    softRefreshEditor() {
      try {
        if (this.$global && this.$global.$emit) {
          this.$global.$emit("workspace-reload");
          this.$global.$emit("monaco-reload");
          this.$global.$emit("monaco-relayout");
        }
      } catch (e) {
        console.log(e);
      }

      try {
        const ed =
          (this.$global &&
            this.$global.editor &&
            (this.$global.editor.monacoEditor ||
              this.$global.editor.editor ||
              this.$global.editor.codeEditor)) ||
          null;
        if (ed && typeof ed.layout === "function") {
          ed.layout();
          setTimeout(function () {
            try { ed.layout(); } catch (_) {}
          }, 60);
          setTimeout(function () {
            try { ed.layout(); } catch (_) {}
          }, 200);
        }
      } catch (e) {
        console.log(e);
      }

      try {
        window.dispatchEvent(new Event("resize"));
        setTimeout(function () {
          window.dispatchEvent(new Event("resize"));
        }, 50);
        setTimeout(function () {
          window.dispatchEvent(new Event("resize"));
        }, 250);
      } catch (e) {}
    },

    async changeEditorMode(mode) {
      console.log("editor change mode to : " + mode);
      this.modeDialog = false;

      // โหมด 4 = Simulator: เปิดอย่างเดียว ไม่แตะ editor.mode
      if (mode === 4) {
        this.openSimulator();
        this.selectingMode = this.$global.editor.mode;
        try {
          if (this.$track && typeof this.$track.event === "function") {
            this.$track
              .event("editor", "open_simulator", {
                evLabel: "mode_4_sim",
                evValue: 1,
                clientID: this.$track && this.$track.clientID,
              })
              .catch(function () {});
          }
        } catch (e) {}
        return;
      }

      if (mode >= 3) {
        // ---- Text mode ----
        this.$global.editor.editor_options.readOnly = false;
        this.$global.editor.mode = mode;

        this.$nextTick(() => {
          this.$global.$emit("editor-mode-change", mode);

          const hasFiles =
            Array.isArray(this.$global.editor.files) &&
            this.$global.editor.files.length > 0;
          const current =
            (this.$global.editor.sourceCode &&
              this.$global.editor.sourceCode.trim()) ||
            "";
          const DEFAULT_ARDUINO_TEMPLATE =
            (this.$global &&
              this.$global.templates &&
              this.$global.templates.arduino) ||
            (typeof window !== "undefined" &&
              window.DEFAULT_ARDUINO_TEMPLATE) ||
            "void setup(){}\nvoid loop(){}";

          if (!hasFiles) {
            const initial = current !== "" ? current : DEFAULT_ARDUINO_TEMPLATE;
            this.$global.$emit("text-tabs-init", {
              files: [{ id: "sketch.cpp", name: "main.ino", content: initial }],
              activeId: "sketch.cpp",
            });
            this.$global.editor.sourceCode = initial;
          } else {
            this.$global.$emit("text-tabs-init", { keep: true });
          }

          this.softRefreshEditor();
        });
      } else {
        // ---- Block / Dual ----
        this.$global.editor.editor_options.readOnly = true;
        this.$global.editor.mode = mode;
        this.$nextTick(() => {
          this.$global.$emit("editor-mode-change", mode);
          this.softRefreshEditor();
        });
      }

      // tracking mode change
      try {
        if (this.$track && typeof this.$track.event === "function") {
          this.$track
            .event("editor", "mode_change", {
              evLabel: "mode_" + mode,
              evValue: 1,
              clientID: this.$track && this.$track.clientID,
            })
            .catch(function (err) {
              console.log(err);
            });
        }
      } catch (e) {
        console.log(e);
      }
    },
  },

  watch: {
    modeDialog(val) {
      if (val) {
        this.selectingMode = this.$global.editor.mode;
      }
    },
  },
};
</script>

<style lang="stylus" scoped>
@import "../../../theme/component-design.styl"

/*https://github.com/vuetifyjs/vuetify/issues/2111*/
.dialog {
  z-index: inherit
}

.caption, .subheading {
  font-weight: 400;
}

.sneaker {
  width: 100%;
  height: 20px;
  display: block;
  position: absolute;
  z-index: 999;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity .3s;
}

.fade-enter, .fade-leave-to {
  opacity: 0;
}

.mode-option-card {
  border-radius: 12px !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
}

.mode-option-card .v-card__text {
  flex: 1 1 auto;
  padding-top: 12px !important;
  padding-bottom: 18px !important;
}

.mode-option-card .layout.ma-0.align-center.column {
  height: 100%;
  justify-content: flex-start;
  gap: 4px;
}

.mode-option-card .mode-option-text {
  width: 100%;
  flex: 0 0 auto !important;
  margin-top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

.mode-option-card .subheading {
  line-height: 1.22;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  margin: 0 0 4px 0;
}

.mode-option-card .caption {
  line-height: 1.2;
  min-height: 0;
  display: block;
  text-align: center;
  margin: 0;
}

.sneaker .bg-success {
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}

/deep/ .mode-select-dialog .v-card {
  background: #ffffff !important;
  border: 1px solid rgba(126, 168, 220, 0.34);
  border-radius: 12px !important;
  box-shadow:
    0 14px 34px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  color: #1f2937 !important;
}

/deep/ .mode-select-dialog .v-card__title,
/deep/ .mode-select-dialog .v-card__text,
/deep/ .mode-select-dialog .v-card__actions {
  background: transparent !important;
}

/deep/ .mode-select-dialog .headline {
  color: #162d54 !important;
  font-weight: 700;
  letter-spacing: 0.2px;
}

/deep/ .mode-select-dialog .v-divider {
  border-color: rgba(153, 188, 230, 0.28) !important;
}

/deep/ .mode-select-dialog .v-card__actions {
  padding: 10px 12px 12px !important;
}

/deep/ .mode-select-dialog .v-card__actions .mode-action-btn {
  min-width: 122px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.28);
  color: #ffffff !important;
  font-weight: 800 !important;
  letter-spacing: 0.4px !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35) !important;
  opacity: 1 !important;
}

/deep/ .mode-select-dialog .v-card__actions .mode-action-btn:hover {
  background: #15315f !important;
  border-color: #2e548d !important;
}

/deep/ .mode-select-dialog .v-card__actions .mode-action-btn:focus {
  box-shadow:
    0 0 0 2px rgba(109, 168, 245, 0.44),
    0 1px 0 rgba(255, 255, 255, 0.12) inset,
    0 3px 10px rgba(8, 27, 58, 0.28) !important;
}

/deep/ .mode-select-dialog .v-card__actions .mode-action-btn.v-btn--disabled {
  background: #c7d0dd !important;
  border-color: #b8c2cf !important;
  color: #7a8799 !important;
  box-shadow: none !important;
  text-shadow: none !important;
  opacity: 1 !important;
}

/deep/ .mode-select-dialog .v-card__actions .mode-action-btn:not(.mode-close-btn):not(.v-btn--disabled) {
  background: #16a34a !important;
  border-color: #198f44 !important;
}

/deep/ .mode-select-dialog .v-card__actions .mode-action-btn:not(.mode-close-btn):not(.v-btn--disabled):hover {
  background: #1ab354 !important;
  border-color: #1b9f4e !important;
}
</style>

<style>
/* ===== Dark mode overrides for mode-select-dialog ===== */
.kbide-dark-page .mode-select-dialog .v-card {
  background: #101721 !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  border-radius: 12px !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.6) !important;
  color: #d8e3f4 !important;
}

.kbide-dark-page .mode-select-dialog .v-card__title,
.kbide-dark-page .mode-select-dialog .v-card__text,
.kbide-dark-page .mode-select-dialog .v-card__actions {
  background: transparent !important;
}

.kbide-dark-page .mode-select-dialog .headline {
  color: #e8f0ff !important;
}

.kbide-dark-page .mode-select-dialog .v-divider {
  border-color: rgba(87, 117, 161, 0.3) !important;
}

/* Mode option cards */
.kbide-dark-page .mode-select-dialog .mode-option-card {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.22) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4) !important;
}

.kbide-dark-page .mode-select-dialog .mode-option-card:hover {
  background: #1e2d45 !important;
  border-color: rgba(87, 117, 161, 0.45) !important;
}

.kbide-dark-page .mode-select-dialog .mode-option-card.elevation-8,
.kbide-dark-page .mode-select-dialog .mode-option-card.elevation-12 {
  background: #1a3050 !important;
  border-color: rgba(109, 168, 245, 0.5) !important;
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2) !important;
}

.kbide-dark-page .mode-select-dialog .mode-option-card .subheading {
  color: #d8e3f4 !important;
}

.kbide-dark-page .mode-select-dialog .mode-option-card .caption {
  color: #7a9cc4 !important;
}

/* Disabled button in dark mode */
.kbide-dark-page .mode-select-dialog .v-card__actions .mode-action-btn.v-btn--disabled {
  background: #1e2d3f !important;
  border-color: rgba(87, 117, 161, 0.3) !important;
  color: #4a6080 !important;
  box-shadow: none !important;
  text-shadow: none !important;
}
</style>