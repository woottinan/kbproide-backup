<template>
    <div>
        <v-tooltip bottom>
            <v-btn color="primary darken-2" slot="activator" icon @click="compileDialog = true">
                <v-icon dark>fa-play</v-icon>
            </v-btn>
            <span>Compile &#x26; Run</span>
        </v-tooltip>
        <v-dialog v-model="compileDialog" persistent max-width="450px">
            <v-card>
                <v-card-title>
                    <span class="headline">Compile &#x26; Run</span>
                </v-card-title>

                <v-card-text>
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
                                    <v-icon color="green" size="110" v-if="compileStep > 3">
                                        check_circle_outline
                                    </v-icon>
                                </v-fade-transition>
                            </v-flex>
                        </v-layout>
                    </v-container>
                    <v-flex xs12>
                        <v-stepper v-model="compileStep" vertical class="elevation-0 pb-0">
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
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn color="blue darken-1" flat @click="compileDialog = false"
                           :disabled="compileStep < 4 && failed === false">Close
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<script>
  const engine = Vue.prototype.$engine;
  const G = Vue.prototype.$global;
  var path = `${G.board.board_info.dir}/compiler.js`;
  var boardCompiler = engine.util.requireFunc(path);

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
