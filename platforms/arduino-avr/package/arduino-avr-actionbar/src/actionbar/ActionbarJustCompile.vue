<template>
    <div>
        <v-tooltip bottom>
            <v-btn color="primary darken-2" slot="activator" icon @click="compileDialog = true">
                <v-icon dark>fa-check</v-icon>
            </v-btn>
            <span>Just Compile</span>
        </v-tooltip>

        <v-dialog v-model="compileDialog" persistent max-width="450px">
            <v-card>
                <v-card-title>
                    <span class="headline">Compile Program</span>
                </v-card-title>

                <v-card-text>
                    <v-container>
                        <v-layout align-center column>
                            <v-flex xs12>
                                <v-progress-circular v-if="compileStep <= 2 && !failed"
                                                     :size="80"
                                                     :width="8"
                                                     color="primary"
                                                     indeterminate>
                                </v-progress-circular>
                                <v-fade-transition :hide-on-leave="true">
                                    <v-icon color="green" size="110" v-if="compileStep > 2">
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

                            <v-stepper-step step="2" :complete="compileStep >= 2 && stepResult['2'].result"
                                            :rules="[()=>{ return stepResult['2'].result }]">
                                Compile the code
                                <small v-if="compileStep > 2">{{stepResult["2"].msg}}</small>
                            </v-stepper-step>
                            <v-stepper-content step="2" v-if="compileStep >= 2">
                                {{stepResult["2"].msg}}
                            </v-stepper-content>
                        </v-stepper>
                    </v-flex>
                </v-card-text>
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn color="blue darken-1" flat @click="run"
                           :disabled="compileStep <= 2 && failed === false">Recompile
                    </v-btn>
                    <v-btn color="blue darken-1" flat @click="compileDialog = false"
                           :disabled="compileStep <= 2 && failed === false">Close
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

  var mac = "";
  var boardName = "";

  export default {
    data() {
      return {
        compileStep: 1,
        compileDialog: false,
        failed: false,
        runToken: 0,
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
      _resetStepState() {
        this.compileStep = 1;
        this.failed = false;
        this.stepResult["1"].result = true;
        this.stepResult["2"].result = true;
        this.stepResult["3"].result = true;
        this.stepResult["1"].msg = "";
        this.stepResult["2"].msg = "";
        this.stepResult["3"].msg = "";
      },
      updateCompileStep(step) {
        this.compileStep = step;
      },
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
        if (!full) {
          return generic;
        }
        // Just compile flow should always report compile-oriented feedback.
        return generic;
      },
      run() { //find port and mac
        const token = ++this.runToken;
        G.$emit("compile-begin"); //<<<<< fire event
        this._resetStepState();
        console.log("---> step 1 <---");
        this.stepResult["1"].msg = `Finding board ...`;
        const p = new Promise((resolve, reject) => {
          resolve({mac: "ff:ff:ff:ff:ff"});
        });
        p.then(boardMac => {
          if (token !== this.runToken) return;
          mac = boardMac.mac;
          boardName = mac.replace(/:/g, "-");
          this.stepResult["1"].msg = "check";
          this.updateCompileStep(2);
          console.log("---> step 2 <---");
          this.stepResult["2"].msg = "Compile board ... ";
          //------ just update it prevent unupdated data -------//
          G.editor.rawCode = G.editor.Blockly.JavaScript.workspaceToCode(G.editor.workspace);
          var xml = G.editor.Blockly.Xml.domToText(G.editor.Blockly.Xml.workspaceToDom(G.editor.Blockly.mainWorkspace));
          G.editor.blockCode = xml;
          //----------------------------------------------------//
          var rawCode = (G.editor.mode >= 3) ? G.editor.sourceCode : G.editor.rawCode;
          var isSourceCode = (G.editor.mode >= 3);
          var config = {
            board_mac_addr: mac,
            isSourceCode: isSourceCode,
          };
          //console.log(`calling boardCompiler.. from ActionbarJustCompile.`);
          return boardCompiler.compile(rawCode, boardName, config, (status) => {
            if (token !== this.runToken) return;
            this.updateCompileStep(2);
            // Keep detailed progress in console, not in dialog text.
            console.log(`[compile] ${status}`);
          });
        }).then(() => {
          if (token !== this.runToken) return;
          this.updateCompileStep(3);
          this.stepResult["2"].msg = "Compile done!";
          console.log("---> step 3 <---");
          G.$emit("compile-success"); //<<<<< fire event
        }).catch(err => {
          if (token !== this.runToken) return;
          console.log("------ process error ------");
          engine.util.compiler.parseError(err).then(errors => {
            if (token !== this.runToken) return;
            console.error(`errors:`, errors);
            G.$emit("compile-error",errors); //<<<<< fire event
            this.failed = true;
            if (this.compileStep == 1) {
              this.updateCompileStep(2);
              this.stepResult["2"].msg = this._translateCompileErrorThai(
                errors
              );
              this.stepResult["2"].result = false;
            } else if (this.compileStep == 2) {
              this.stepResult["2"].msg = this._translateCompileErrorThai(
                errors
              );
              this.stepResult["2"].result = false;
            } else if (this.compileStep == 3) {
              this.stepResult["3"].msg = this._translateCompileErrorThai([
                errors,
                err,
              ]);
              this.stepResult["3"].result = false;
            }
          }).catch(errors => {
            if (token !== this.runToken) return;
            console.log("errors", errors, err);
            if (this.compileStep == 1) {
              this.updateCompileStep(2);
              this.stepResult["2"].msg =
                "\u0e04\u0e2d\u0e21\u0e44\u0e1e\u0e25\u0e4c\u0e44\u0e21\u0e48\u0e1c\u0e48\u0e32\u0e19: \u0e42\u0e04\u0e49\u0e14\u0e1c\u0e34\u0e14\u0e2b\u0e23\u0e37\u0e2d\u0e40\u0e02\u0e35\u0e22\u0e19\u0e42\u0e04\u0e49\u0e14\u0e44\u0e21\u0e48\u0e04\u0e23\u0e1a";
              this.stepResult["2"].result = false;
            }
            this.failed = true;
          });
          this.failed = true;
        });
      },
    },
    watch: {
      "compileDialog": function(val) {
        if (val) {//on opening
          this.run();
        } else {
          this.runToken++;
        }
      },
    },
  };
</script>
