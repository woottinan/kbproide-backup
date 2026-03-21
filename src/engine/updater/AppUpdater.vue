<template>
  <!-- app updater -->
  <v-dialog v-model="updateDialog" scrollable persistent max-width="500px">
    <v-card>
      <v-card-title>
        <span class="headline">New version found!</span>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text style="height: 300px">
        <template v-if="updateStatus === 'UPDATING'">
          <div class="text-xs-center mt-3">
            <v-progress-circular
              :rotate="360"
              :size="200"
              :width="30"
              :value="updateValue"
              :indeterminate="updateValue < 0"
              color="teal"
            >
              {{ updateValue > 0 ? updateValue + "%" : "" }}
            </v-progress-circular>
          </div>
          <div class="text-xs-center mt-4">
            <span>{{ updateText }}</span>
          </div>
        </template>
        <template v-else-if="updateStatus === 'ERROR'">
          <div class="text-xs-center mt-3">
            <v-icon :size="200" color="red">fa-exclamation-triangle</v-icon>
          </div>
        </template>
        <template v-else>
          <p v-html="update.description"></p>
        </template>
      </v-card-text>
      <v-card-actions v-if="updateStatus !== 'UPDATING'">
        <v-spacer></v-spacer>
        <v-tooltip top>
          <template v-slot:activator="{ on }">
            <v-btn
              color="blue darken-1"
              flat
              v-on="on"
              @click="ignoreUpdate(update.id)"
            >
              Ignore this version
            </v-btn>
          </template>
          <span
            >Ignore this version but you can manually update by click 'help ->
            Update' on menubar</span
          >
        </v-tooltip>
        <v-btn color="blue darken-1" flat @click="updateDialog = false"
          >Next time</v-btn
        >
        <v-btn color="primary" @click="updateApp">Update Now!</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <!-- end update -->
</template>

<script>
const fs = require("fs");
const { ipcRenderer } = require("electron");
import util from "@/engine/utils";
import Updater from "@/engine/updater/DownloadAndExtract";

let mother = null;
export default {
  name: "app-updater",
  components: {},
  data() {
    return {
      updateDialog: false,
      update: {
        info: "",
        version: "",
        id: -1,
      },
      updateStatus: "IDLE",
      updateValue: 0,
      updateText: "",
      appDownloadStarted: false,
    };
  },
  created() {
    mother = this;
    this.checkUpdate();
    this._onHelpUpdate = () => {
      mother.$dialog.notify.info("Checking new update");
      mother.checkUpdate(true, true);
    };
    this._onUpdateState = (payload) => mother.onMainUpdaterState(payload || {});
    this._onUpdateProgress = (payload) =>
      mother.onMainUpdaterProgress(payload || {});
    this._onUpdateError = (payload) => mother.onMainUpdaterError(payload || {});

    ipcRenderer.on("help-update", this._onHelpUpdate);
    ipcRenderer.on("update:state", this._onUpdateState);
    ipcRenderer.on("update:progress", this._onUpdateProgress);
    ipcRenderer.on("update:error", this._onUpdateError);
  },
  mounted() {},
  destroyed() {
    if (this._onHelpUpdate) {
      ipcRenderer.removeListener("help-update", this._onHelpUpdate);
    }
    if (this._onUpdateState) {
      ipcRenderer.removeListener("update:state", this._onUpdateState);
    }
    if (this._onUpdateProgress) {
      ipcRenderer.removeListener("update:progress", this._onUpdateProgress);
    }
    if (this._onUpdateError) {
      ipcRenderer.removeListener("update:error", this._onUpdateError);
    }
  },
  methods: {
    isOnline() {
      return window.navigator.onLine;
    },
    checkUpdate(showNotification = false, forceShowUpdate = false) {
      return new Promise((resolve) => {
        let query = {
          limit: 1,
          sort: "-release_date",
        };
        mother.$db2
          .getItems("version", query)
          .then((res) => {
            if (
              res &&
              res.data &&
              res.data.length === 1 &&
              res.data[0].status === "published"
            ) {
              let data = res.data[0];
              let arch = require("os").arch();
              if (process.platform === "win32" && arch === "ia32") {
                data.zip = data.zip + "-win32.zip";
              } else if (process.platform === "win32" && arch === "x64") {
                data.zip = data.zip + "-win64.zip";
              } else if (process.platform === "darwin") {
                data.zip = data.zip + "-darwin.zip";
              } else if (process.platform === "linux") {
                if (arch.startsWith("armv7")) {
                  data.zip = data.zip + "-linux-armv7.zip";
                } else if (arch.startsWith("arm64")) {
                  data.zip = data.zip + "-linux-arm64.zip";
                } else {
                  data.zip = data.zip + "-linux.zip";
                }
              }
              mother.update = data;
              console.log("checking new update ==>");
              console.log(data);

              if (data.type.length === 1 && data.type[0] === "platform") {
                //single platform update, let check
                let havePlatform = fs.readdirSync(util.platformDir);
                if (!havePlatform.includes(data.name)) {
                  //found target platform
                  return resolve("no target platform");
                }
                let platformInfoFile = `${util.platformDir}/${data.name}/config.js`;
                if (!fs.existsSync(platformInfoFile)) {
                  return resolve("Target platform no config file");
                }
                if (
                  mother.$global.setting.ignoreUpdateVersionID === data.id &&
                  forceShowUpdate === false
                ) {
                  console.log("User ignored update popup");
                  return resolve(false);
                }
                let currentPlatformInfo = eval(
                  fs.readFileSync(platformInfoFile, "utf8")
                );
                if (data.version <= currentPlatformInfo.version) {
                  if (showNotification) {
                    mother.$dialog.notify.info("This is newest version");
                  }
                  return resolve(false); // no
                }
                mother.updateDialog = true;
                return resolve(true);
              } else if (data.type.includes("app")) {
                if (
                  mother.$global.setting.ignoreUpdateVersionID === data.id &&
                  forceShowUpdate === false
                ) {
                  console.log("User ignored update popup");
                  return resolve(false);
                }

                ipcRenderer
                  .invoke("update:check")
                  .then((resp) => {
                    if (!resp || !resp.ok) {
                      if (showNotification) {
                        if (resp && resp.error === "not_packaged") {
                          mother.$dialog.notify.info(
                            "App auto-update works in packaged build only"
                          );
                        } else {
                          mother.$dialog.notify.error(
                            "check app update error : " +
                              ((resp && resp.error) || "updater_unavailable")
                          );
                        }
                      }
                      return resolve(false);
                    }

                    if (!resp.available) {
                      if (showNotification) {
                        mother.$dialog.notify.info("This is newest version");
                      }
                      return resolve(false);
                    }

                    mother.updateDialog = true;
                    return resolve(true);
                  })
                  .catch((err) => {
                    if (showNotification) {
                      mother.$dialog.notify.error(
                        "check app update error : " +
                          (err && err.message ? err.message : String(err))
                      );
                    }
                    return resolve(false);
                  });
              }
            }
          })
          .catch((err) => {
            console.warn("❌ listOnlineBoard error:", err);
            // reject(err);
          });
      });
    },
    ignoreUpdate(version) {
      mother.$global.setting.ignoreUpdateVersionID = version;
      //--tracking--//
      mother.$track
        .event("update", "ignore", {
          evLabel: "app_version_" + version,
          evValue: 1,
          clientID: mother.$track.clientID,
        })
        .catch((err) => {
          console.log(err);
        });
      mother.updateDialog = false;
    },
    updateApp() {
      mother.updateStatus = "UPDATING";
      mother.updateText = "Downloading ... ";

      const updateTypes = Array.isArray(mother.update.type)
        ? mother.update.type
        : [];
      const isPlatformOnly =
        updateTypes.length === 1 && updateTypes[0] === "platform";

      if (isPlatformOnly) {
        Updater.progress(mother.progress);
        let currentPlatformDir = `${util.platformDir}`;
        Updater.process(currentPlatformDir)
          .then(() => {
            console.log("Update platform success");
            mother.updateText = "Reloading in 2 seconds ...";
            setTimeout(() => {
              document.location.reload();
            }, 2000);
          })
          .catch((err) => {
            console.log("update platform error : " + err);
            mother.errorAndReset(err);
          });
        return;
      }

      //======== app update (main process via electron-updater) ========//
      mother.appDownloadStarted = true;
      mother.updateValue = 0;
      mother.updateText = "Preparing download ...";
      ipcRenderer
        .invoke("update:download")
        .then((resp) => {
          if (!resp || !resp.ok) {
            mother.appDownloadStarted = false;
            mother.errorAndReset(
              (resp && resp.error) || "app_update_download_failed"
            );
          }
        })
        .catch((err) => {
          mother.appDownloadStarted = false;
          mother.errorAndReset(err && err.message ? err.message : String(err));
        });
      /*
        } else if (mother.update.type === "platform") {
          Updater.progress(mother.progress);
          //let currentPlatformDir = `${util.platformDir}/${mother.$global.board.board_info.platform}`;
          let currentPlatformDir = `${util.platformDir}`;
          Updater.process(currentPlatformDir).then(() => {
            console.log("Update platform success");
            mother.updateText = "Reloading in 2 seconds ...";
            setTimeout(() => {
              document.location.reload();
            }, 2000);
            //--tracking--//
            mother.$track.event("update", "success", {
              evLabel: "platform_" + mother.update.platform + "_version_" + mother.update.version,
              evValue: 1,
              clientID: mother.$track.clientID,
            }).catch(err=>{ console.log(err)});
          }).catch(err => {
            //--tracking--//
            mother.$track.event("update", "failed", {
              evLabel: mother.update.name + "_" + mother.update.version,
              evValue: 1,
              clientID: mother.$track.clientID,
            }).catch(err=>{ console.log(err)});
            console.log("update platform error : " + err);
            mother.errorAndReset(err);
            return false;
          });
        }
        */
    },
    onMainUpdaterState(payload) {
      const state = payload && payload.state ? String(payload.state) : "";
      if (!state) return;

      if (state === "downloaded") {
        if (!mother.appDownloadStarted) return;
        mother.updateValue = 100;
        mother.updateText = "Restarting ...";
        ipcRenderer.invoke("update:install").catch((err) => {
          mother.appDownloadStarted = false;
          mother.errorAndReset(err && err.message ? err.message : String(err));
        });
        return;
      }

      if (state === "not-available" && mother.appDownloadStarted) {
        mother.appDownloadStarted = false;
        mother.errorAndReset("No update available");
      }
    },
    onMainUpdaterProgress(payload) {
      if (!mother.appDownloadStarted) return;
      const percent = Number(payload && payload.percent);
      if (!Number.isNaN(percent)) {
        mother.updateValue = Math.max(0, Math.min(100, Math.round(percent)));
      }
      const transferred = Number(payload && payload.transferred) || 0;
      const total = Number(payload && payload.total) || 0;
      const bytesPerSecond = Number(payload && payload.bytesPerSecond) || 0;
      if (total > 0) {
        mother.updateText = `Downloading ${util.humanFileSize(
          transferred
        )} of ${util.humanFileSize(total)}, speed : ${util.humanFileSize(
          bytesPerSecond
        )}/s`;
      } else {
        mother.updateText = `Downloading ${util.humanFileSize(
          transferred
        )}, speed : ${util.humanFileSize(bytesPerSecond)}/s`;
      }
    },
    onMainUpdaterError(payload) {
      if (!mother.appDownloadStarted) return;
      mother.appDownloadStarted = false;
      mother.errorAndReset((payload && payload.error) || "app_updater_error");
    },
    progress(state) {
      if (state.size.total) {
        mother.updateValue = Math.round(state.percent * 100);
        mother.updateText = `Downloading ${util.humanFileSize(
          state.size.transferred
        )} of ${util.humanFileSize(
          state.size.total
        )}, speed : ${util.humanFileSize(state.speed)}/s`;
      } else {
        mother.updateText = `Downloading ${util.humanFileSize(
          state.size.transferred
        )} , speed : ${util.humanFileSize(state.speed)}/s`;
      }
    },
    onUnzip() {
      mother.updateText = "Unzip ... Please wait";
      mother.updateValue = -1;
    },
    errorAndReset(error) {
      mother.appDownloadStarted = false;
      mother.updateStatus = "ERROR";
      mother.updateText = error;
      setTimeout(() => {
        mother.updateStatus = "IDLE";
      }, 3000);
    },
  },
  watch: {},
};
</script>
