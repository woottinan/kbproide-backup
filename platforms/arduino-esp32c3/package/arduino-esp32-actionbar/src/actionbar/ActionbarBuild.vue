<template>
    <div>
        <v-tooltip bottom>
            <v-btn color="primary darken-2" slot="activator" icon @click="compileDialog = true">
                <v-icon dark>fa-play</v-icon>
            </v-btn>
            <span>Compile &#x26; Run</span>
        </v-tooltip>
        <v-dialog v-model="compileDialog" persistent max-width="450px">
            <v-card class="compile-dialog-card">
                <v-card-title class="compile-dialog-title">
                    <span class="headline">Compile &#x26; Run</span>
                </v-card-title>

                <v-card-text class="compile-dialog-body">
                    <v-container>
                        <v-layout align-center column>
                            <v-flex xs12>
                                <v-progress-circular v-if="compileStep <= 3"
                                                     :size="80"
                                                     :width="8"
                                                     color="primary"
                                                     indeterminate>
                                </v-progress-circular>
                                <v-fade-transition :hide-on-leave="true">
                                    <v-icon class="compile-dialog-success-icon" color="#16a34a" size="110" v-if="compileStep > 3">
                                        check_circle_outline
                                    </v-icon>
                                </v-fade-transition>
                            </v-flex>
                        </v-layout>
                    </v-container>
                    <v-flex xs12>
                        <v-stepper v-model="compileStep" vertical class="elevation-0 pb-0 compile-dialog-stepper">
                            <v-stepper-step step="1" :complete="compileStep > 1"
                                            :rules="[()=>{ return stepResult['1'].result }]">
                                Finding board
                                <small v-if="compileStep > 1">{{stepResult["1"].msg}}</small>
                            </v-stepper-step>
                            <v-stepper-content step="1" v-if="compileStep >= 1">
                                {{stepResult["1"].msg}}
                            </v-stepper-content>

                            <v-stepper-step step="2" :complete="compileStep > 2"
                                            :rules="[()=>{ return stepResult['2'].result }]">
                                Compile the code
                                <small v-if="compileStep > 2">{{stepResult["2"].msg}}</small>
                            </v-stepper-step>
                            <v-stepper-content step="2" v-if="compileStep >= 2">
                                {{stepResult["2"].msg}}
                            </v-stepper-content>

                            <v-stepper-step step="3" :complete="compileStep > 3"
                                            :rules="[()=>{ return stepResult['3'].result }]">
                                Upload program and Run
                                <small v-if="compileStep > 3">{{stepResult["3"].msg}}</small>
                            </v-stepper-step>
                            <v-stepper-content step="3" v-if="compileStep >= 3">
                                {{stepResult["3"].msg}}
                                <v-progress-linear
                                        height="2"
                                        :active="compileStep < 4"
                                        :indeterminate="true"
                                ></v-progress-linear>
                            </v-stepper-content>
                        </v-stepper>
                    </v-flex>
                </v-card-text>
                <v-card-actions class="compile-dialog-actions">
                    <v-spacer></v-spacer>
                    <v-btn class="compile-dialog-btn compile-dialog-btn--secondary" @click="compileDialog = false">Close
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<script>
  const engine = Vue.prototype.$engine;
  const G = Vue.prototype.$global;
  const getBoardCompiler = () => {
    const boardDir =
      G &&
      G.board &&
      G.board.board_info &&
      G.board.board_info.dir
        ? G.board.board_info.dir
        : "";
    if (!boardDir) {
      throw new Error("board directory is not ready");
    }
    return engine.util.requireFunc(`${boardDir}/compiler.js`);
  };

  var comport = "";
  var baudrate = 230400;
  var mac = "";
  var boardName = "";

  export default {
    data() {
      return {
        compileStep: 1,
        compileDialog: false,
        failed: false,
        stepResult: {
          "1": {
            result: true,
            msg: "",
          },
          "2": {
            result: true,
            msg: "",
          },
          "3": {
            result: true,
            msg: "",
          },
        },
      };
    },

    mounted() {

    },

    beforeDestroy() {

    },
    methods: {
      _translateCompileErrorThai(errors) {
        const raw = Array.isArray(errors)
          ? errors
              .filter(Boolean)
              .map((e) =>
                typeof e === "string"
                  ? e
                  : e && (e.stderr || e.message || e.error)
                  ? e.stderr || e.message || e.error
                  : String(e)
              )
              .join("\n")
          : typeof errors === "string"
          ? errors
          : errors && (errors.stderr || errors.message || errors.error)
          ? errors.stderr || errors.message || errors.error
          : String(errors || "");
        const full = raw.trim();
        const generic = "\u0e04\u0e2d\u0e21\u0e44\u0e1e\u0e25\u0e4c\u0e44\u0e21\u0e48\u0e1c\u0e48\u0e32\u0e19: \u0e42\u0e04\u0e49\u0e14\u0e1c\u0e34\u0e14\u0e2b\u0e23\u0e37\u0e2d\u0e40\u0e02\u0e35\u0e22\u0e19\u0e42\u0e04\u0e49\u0e14\u0e44\u0e21\u0e48\u0e04\u0e23\u0e1a";
        const noBoardMsg =
          "\u0e44\u0e21\u0e48\u0e1e\u0e1a\u0e1a\u0e2d\u0e23\u0e4c\u0e14: \u0e44\u0e21\u0e48\u0e44\u0e14\u0e49\u0e40\u0e2a\u0e35\u0e22\u0e1a\u0e2a\u0e32\u0e22\u0e2d\u0e31\u0e1b\u0e42\u0e2b\u0e25\u0e14";
        if (!full) {
          return generic;
        }
        if (
          /Failed to connect to Espressif device|No serial data received|could not open port|access is denied|permission denied|Cannot find COMPORT|PortNotOpenError|serial\.serialutil/i.test(
            full
          )
        ) {
          return noBoardMsg;
        }
        return generic;
      },
      getRealComPort() {
        const rawPort = G.board.package["arduino-esp32-actionbar"].comport;
        if (!rawPort || typeof rawPort !== "string") return "";
        return rawPort.split(" ")[0];
      },
      run() { //find port and mac
        const SKIP_UPLOAD = { skip: true };
        const noBoardMsg =
          "\u0e44\u0e21\u0e48\u0e1e\u0e1a\u0e1a\u0e2d\u0e23\u0e4c\u0e14: \u0e44\u0e21\u0e48\u0e44\u0e14\u0e49\u0e40\u0e2a\u0e35\u0e22\u0e1a\u0e2a\u0e32\u0e22\u0e2d\u0e31\u0e1b\u0e42\u0e2b\u0e25\u0e14";
        G.$emit("compile-begin"); //<<<<< fire event
        console.log("---> step 1 <---");
        this.compileStep = 1;
        this.failed = false;
        this.stepResult["1"].result = true;
        this.stepResult["2"].result = true;
        this.stepResult["3"].result = true;
        this.stepResult["1"].msg = "check";
        this.stepResult["2"].msg = "";
        this.stepResult["3"].msg = "";

        this.compileStep = 2;
        console.log("---> step 2 <---");

        this.stepResult["2"].msg = "Compile board ... ";
        //------ just update it prevent unupdated data -------//
        G.editor.rawCode = G.editor.Blockly.JavaScript.workspaceToCode(G.editor.workspace);
        var xml = G.editor.Blockly.Xml.domToText(G.editor.Blockly.Xml.workspaceToDom(G.editor.Blockly.mainWorkspace));
        G.editor.blockCode = xml;
        //----------------------------------------------------//
        var rawCode = (G.editor.mode >= 3) ? G.editor.sourceCode : G.editor.rawCode;
        var isSourceCode = (G.editor.mode >= 3) ? true : false;
        const stableBoardName =
          (G.board &&
            G.board.board_info &&
            (G.board.board_info.name || G.board.board_info.title)) ||
          "PicoMini";
        boardName = stableBoardName;
        let compileConfig = {
          board_mac_addr: "ff:ff:ff:ff:ff:ff",
          isSourceCode: isSourceCode,
        };
        let compileCb = (status) => {
          // Keep full compile details in console only.
          console.log(`[compile] ${status}`);
        };
        const boardCompiler = getBoardCompiler();
        boardCompiler.compile(rawCode, boardName, compileConfig, compileCb).then(() => {
          G.$emit("compile-success"); //<<<<< fire event
          this.stepResult["2"].msg = "Compile done!";
          this.compileStep = 3;
          console.log("---> step 3 <---");

          comport = this.getRealComPort();
          baudrate = G.board.package["arduino-esp32-actionbar"].baudrate;
          this.stepResult["3"].msg = `Finding board using ${comport || "-"}`;
          if (!comport) {
            this.stepResult["3"].msg = noBoardMsg;
            this.stepResult["3"].result = false;
            this.failed = true;
            return SKIP_UPLOAD;
          }
          return boardCompiler.readMac({
            portName: comport,
            baudrate,
          });
        }).then(boardMac => {
          if (boardMac === SKIP_UPLOAD) return SKIP_UPLOAD;
          this.stepResult["3"].msg += ` MAC ${boardMac.mac}`;
          mac = boardMac.mac;
          console.log(`[STEP 3] got it boardName = ${boardName} mac = ${mac}`);
          this.stepResult["3"].msg = "Uploading ... ";
          G.$emit("upload-begin"); //<<<<< fire event
          return boardCompiler.flash(comport, baudrate);
        }).then(uploadResult => {
          if (uploadResult === SKIP_UPLOAD) return;
          this.stepResult["3"].msg = "Upload success";
          this.compileStep = 4;
          G.$emit("upload-success"); //<<<<< fire event
        }).catch(err => {
          console.log("------ process error ------", err);
          this.failed = true;
          engine.util.compiler.parseError(err).then(errors => {
            this.failed = true;
            console.error(`errors:`, errors);
            G.$emit("compile-error", errors); //<<<<< fire event
            if (this.compileStep === 1) {
              this.stepResult["1"].msg = noBoardMsg;
              this.stepResult["1"].result = false;
            } else if (this.compileStep === 2) {
              this.stepResult["2"].msg = this._translateCompileErrorThai(
                errors
              );
              this.stepResult["2"].result = false;
            } else if (this.compileStep === 3) {
              this.stepResult["3"].msg = this._translateCompileErrorThai([
                errors,
                err,
              ]);
              this.stepResult["3"].result = false;
            }
          }).catch(() => {
            if (this.compileStep === 1) {
              this.stepResult["1"].msg = noBoardMsg;
              this.stepResult["1"].result = false;
            } else if (this.compileStep === 2) {
              this.stepResult["2"].msg = this._translateCompileErrorThai([err]);
              this.stepResult["2"].result = false;
            } else if (this.compileStep === 3) {
              this.stepResult["3"].msg = this._translateCompileErrorThai([err]);
              this.stepResult["3"].result = false;
            }
            this.failed = true;
          });
        });
      },
    },
    watch: {
      "compileDialog": function(val) {
        if (val) {//on opening
          this.compileStep = 1;
          this.failed = false;
          this.stepResult["1"].result = true;
          this.stepResult["2"].result = true;
          this.stepResult["3"].result = true;
          this.run();
        }
      },
    },
  };
</script>

<style scoped>
.compile-dialog-card {
  border: 1px solid rgba(126, 168, 220, 0.34);
  border-radius: 12px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  box-shadow: 0 14px 30px rgba(8, 27, 58, 0.22);
}

.compile-dialog-title {
  min-height: 58px;
  padding: 16px 20px 12px 20px;
  border-bottom: 1px solid rgba(153, 188, 230, 0.28);
}

.compile-dialog-title .headline {
  color: #0c2246 !important;
  font-size: 34px;
  font-weight: 700;
  line-height: 1.2;
  margin: 0;
}

.compile-dialog-body {
  color: #223a62;
  padding: 20px;
}


.compile-dialog-success-icon {
  color: #16a34a !important;
  filter: drop-shadow(0 2px 6px rgba(22, 163, 74, 0.35));
}
.compile-dialog-actions {
  padding: 10px 16px 14px;
  border-top: 1px solid rgba(153, 188, 230, 0.24);
}

.compile-dialog-btn {
  min-width: 122px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.28) !important;
  color: #ffffff !important;
  font-weight: 800 !important;
  letter-spacing: 0.4px !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35) !important;
  text-transform: uppercase !important;
  opacity: 1 !important;
}

.compile-dialog-btn--primary {
  background: #16a34a !important;
  border-color: #198f44 !important;
  color: #ffffff !important;
}

.compile-dialog-btn--primary:hover {
  background: #1ab354 !important;
  border-color: #1b9f4e !important;
}

.compile-dialog-btn--secondary {
  background: #0c2246 !important;
  border-color: #234170 !important;
  color: #ffffff !important;
}

.compile-dialog-btn--secondary:hover {
  background: #15315f !important;
  border-color: #2e548d !important;
}

::v-deep .compile-dialog-stepper .v-stepper__step__step {
  background: #0c2246;
  border-color: #0c2246;
}

::v-deep .compile-dialog-stepper .v-stepper__step--active .v-stepper__label,
::v-deep .compile-dialog-stepper .v-stepper__step--complete .v-stepper__label {
  color: #0c2246 !important;
  font-weight: 700;
}

::v-deep .compile-dialog-stepper .v-stepper__content {
  color: #3e557a;
}
</style>


