<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        color="primary darken-2"
        slot="activator"
        icon
        @click="packageDialog = !packageDialog"
      >
        <v-icon dark>fa-cubes</v-icon>
      </v-btn>
      <span>Package Manager</span>
    </v-tooltip>

    <v-dialog
      v-model="packageDialog"
      max-width="70%"
      max-height="80%"
      scrollable
      persistent
      content-class="kbide-package-dialog"
    >
      <v-card>
        <v-card-title>
          <span class="headline package-dialog-title">Package Manager</span>
          <v-spacer class="hidden-xs-only"></v-spacer>

          <v-text-field
            prepend-icon="search"
            label="package name"
            class="ma-0 pa-0 search-board"
            single-line
            clearable
            hide-details
            :append-outer-icon="searchText ? 'fa-chevron-circle-right' : ''"
            @click:append-outer="listAllPackages(searchText)"
            @click:clear="listAllPackages()"
            @change="listAllPackages(searchText)"
            v-model="searchText"
          ></v-text-field>

          <v-menu
            v-model="filter.menu"
            :close-on-content-click="false"
            :nudge-width="200"
            left
          >
            <v-btn slot="activator" icon>
              <v-icon>filter_list</v-icon>
            </v-btn>
            <v-card class="filter" max-width="350">
              <v-card-title class="subheading">Filter</v-card-title>
              <v-divider></v-divider>
              <v-card-text>
                <v-list-tile-content>
                  <v-list-tile-action>
                    <v-flex xs12 sm12 md12>
                      <v-combobox
                        v-model="filter.order.sortby"
                        :items="filter.order.init_orders"
                        label="Sort by"
                      ></v-combobox>
                    </v-flex>
                  </v-list-tile-action>
                </v-list-tile-content>
                <v-divider></v-divider>
              </v-card-text>
              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" flat @click="filter.menu = false">
                  Cancel
                </v-btn>
                <v-btn color="primary" @click="applyFilter">Apply</v-btn>
              </v-card-actions>
            </v-card>
          </v-menu>
        </v-card-title>

        <v-divider></v-divider>

        <!-- ใช้สกรอลล์บาร์แบบกำหนดเอง -->
        <smooth-scrollbar ref="scrollbar" @ready="onScrollbarReady">
          <v-card-text>
            <v-subheader> Installed </v-subheader>

            <div>
              <v-list three-line>
                <template v-for="(data, index) in localPackage">
                  <v-list-tile :key="data.name" avatar class="list-title">
                    <v-list-tile-avatar size="60px">
                      <template v-if="data.config.image">
                        <v-img
                          contain
                          v-if="data.config.image.startsWith('http')"
                          :src="data.config.image"
                        />
                        <v-img
                          contain
                          v-else
                          :src="`file:///${data.dir}/${data.config.image}`"
                        />
                      </template>
                      <v-img contain v-else src="/static/images/noimage.jpg" />
                    </v-list-tile-avatar>

                    <v-list-tile-content class="ml-2">
                      <v-list-tile-title>
                        <strong v-if="data.config.title || data.config.name">
                          {{
                            data.config.title
                              ? data.config.title
                              : typeof data.config.name === "string"
                              ? data.config.name
                              : typeof data.config.name.en === "string"
                              ? data.config.name.en
                              : data.dirName
                          }}
                        </strong>
                        <strong v-else>{{ data.dirName }}</strong>

                        <span class="body-1">
                          <span
                            v-if="data.config.version || data.config.author"
                          >
                            [
                            {{
                              data.config.version
                                ? "v" + data.config.version + " "
                                : ""
                            }}{{
                              data.config.author
                                ? "by " + data.config.author
                                : ""
                            }}
                            ]
                          </span>
                          <span v-if="data.config.git">
                            [
                            <a @click="openLink(data.config.git)"> git </a>
                            ]
                          </span>
                        </span>
                      </v-list-tile-title>

                      <v-list-tile-sub-title
                        v-html="data.config.description"
                      ></v-list-tile-sub-title>
                    </v-list-tile-content>

                    <v-list-tile-action>
                      <v-btn
                        v-if="data.status != 'UPDATABLE'"
                        icon
                        fab
                        small
                        dark
                        class="red trash-remove-btn"
                        :disabled="data.status != 'READY'"
                        @click="removePackage(data.config.name)"
                      >
                        <v-icon v-if="data.status == 'READY'">fa-trash</v-icon>
                        <v-progress-circular
                          v-else
                          indeterminate
                          color="primary lighten-4"
                        />
                      </v-btn>

                      <template v-else>
                        <v-btn
                          icon
                          fab
                          small
                          dark
                          class="green update-action-btn"
                          @click="updatePackage(data.config.name)"
                        >
                          <v-icon>fa-retweet</v-icon>
                        </v-btn>
                      </template>
                    </v-list-tile-action>

                    <p v-if="data.status != 'READY'" class="text-info-status">
                      {{ statusText }}
                    </p>
                  </v-list-tile>

                  <v-divider :key="index" inset />
                </template>
              </v-list>
            </div>

            <v-divider />

            <v-subheader> Online available </v-subheader>

            <div>
              <v-flex
                v-if="isOnline() === false"
                xs12
                md12
                sm12
                class="text-xs-center"
              >
                Please connect internet to use this feature.
              </v-flex>

              <v-flex
                v-else-if="onlinePackageStatus === 'wait'"
                xs12
                md12
                sm12
                class="text-xs-center"
              >
                <v-progress-circular :size="50" color="primary" indeterminate />
              </v-flex>

              <v-list three-line v-else>
                <template v-for="(data, index) in onlinePackage">
                  <v-list-tile :key="data.name" avatar class="list-title">
                    <v-list-tile-avatar size="60px">
                      <v-img
                        contain
                        v-if="data.image.startsWith('http')"
                        :src="data.image"
                      />
                      <v-img
                        contain
                        v-else
                        :src="`${data.git}/raw/master/${data.image}`"
                      />
                    </v-list-tile-avatar>

                    <v-list-tile-content class="ml-2">
                      <v-list-tile-title>
                        <strong>{{ data.title }}</strong>
                        <span class="body-1">
                          [ v{{ data.version }} by {{ data.author }} ] [
                          <a v-if="data.git" @click="openLink(data.git)">git</a>
                          ]
                        </span>
                      </v-list-tile-title>

                      <v-list-tile-sub-title
                        v-html="data.description"
                      ></v-list-tile-sub-title>
                    </v-list-tile-content>

                    <v-list-tile-action>
                      <v-btn
                        icon
                        fab
                        small
                        dark
                        class="primary download-fab-btn"
                        :disabled="data.status !== 'READY'"
                        @click="installOnlinePackage(data.name)"
                      >
                        <v-icon v-if="data.status === 'READY'"
                          >fa-download</v-icon
                        >
                        <v-icon v-else-if="data.status === 'DRAFT'"
                          >fa-pause</v-icon
                        >
                        <v-progress-circular
                          v-else
                          indeterminate
                          color="primary lighten-4"
                        />
                      </v-btn>
                    </v-list-tile-action>

                    <p v-if="data.status !== 'READY'" class="text-info-status">
                      {{ statusText }}
                    </p>
                  </v-list-tile>

                  <v-divider :key="index" inset />
                </template>
              </v-list>
            </div>
          </v-card-text>
        </smooth-scrollbar>

        <v-card-actions class="package-dialog-actions">
          <v-spacer></v-spacer>

          <v-btn
            v-if="$global.setting.devMode === true"
            class="btn-primary"
            flat
            @click.native="publishNewPackage"
          >
            Publish your package
          </v-btn>

          <v-btn class="btn-danger" flat @click.native="packageDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import SmoothScrollbar from "../../views/widgets/list/SmoothScrollbar";
const fs = require("fs");
const request = require("request-promise");

import util from "@/engine/utils";
import pm from "@/engine/PackageManager";

// electron shell (fallback ถ้าไม่ได้รันใน Electron)
const shell = (() => {
  try {
    return require("electron").shell;
  } catch (_) {
    return { openExternal: (url) => window.open(url, "_blank") };
  }
})();

let mother = null;

export default {
  components: { SmoothScrollbar },

  created() {
    mother = this; // ใช้ใน pm.listOnlinePackage callback
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.packageDialog === true) {
        this.packageDialog = false;
      }
    });
  },

  data() {
    return {
      packageDialog: false,
      publishPackageDialog: false,
      confirmRemoveDialog: false,
      confirmInstallDialog: false,
      searchText: "",
      isInstalling: false,

      installedPackage: [],
      localPackage: [],
      onlinePackageStatus: "wait",
      onlinePackage: [],
      statusText: "",
      statusProgress: 0,

      // สำหรับจัดการ listener ของ smooth-scrollbar
      _sb: null,
      _onScrollBound: null,

      filter: {
        defaultLimit: 20,
        currentPage: 1,
        nextOffset: 0,
        menu: false,
        order: {
          init_orders: ["Name", "Newest", "Popular", "Recommended"],
          actual_value: {
            Name: "title",
            Newest: "-modified_on",
            Popular: "installed",
            Recommended: "rating",
          },
          sortby: this.$global.package.sortby,
        },
      },
    };
  },

  methods: {
    // ---------- SmoothScrollbar binding (ปลอดภัย) ----------
    _bindScrollbar() {
      const comp = this.$refs.scrollbar;
      const sb = comp && comp.scrollbar;
      if (sb && typeof sb.addListener === "function") {
        if (!this._onScrollBound) {
          this._onScrollBound = (status) => this.onScroll(status);
        }
        sb.addListener(this._onScrollBound);
        this._sb = sb;
      } else {
        // ยังไม่พร้อม → ลองใหม่หลัง DOM เสร็จ
        this.$nextTick(() => {
          setTimeout(() => this._bindScrollbar(), 0);
        });
      }
    },
    _unbindScrollbar() {
      const sb =
        this._sb || (this.$refs.scrollbar && this.$refs.scrollbar.scrollbar);
      if (
        sb &&
        typeof sb.removeListener === "function" &&
        this._onScrollBound
      ) {
        try {
          sb.removeListener(this._onScrollBound);
        } catch (_) {}
      }
      this._sb = null;
    },

    // ---------- Utils ----------
    openLink(url) {
      shell.openExternal(url);
    },
    isOnline() {
      return window.navigator.onLine;
    },

    // เรียกตอน scroll สุดล่าง ให้โหลดเพิ่ม
    onScroll(status) {
      if (!status) return;
      if (status.offset && status.limit && status.offset.y >= status.limit.y) {
        this.listOnlinePackage(this.searchText, true);
      }
    },

    // ---------- Packages ----------
    getPackageByName(name) {
      return this.localPackage.find((obj) => obj.name === name);
    },
    getOnlinePackageByName(name) {
      return this.onlinePackage.find((obj) => obj.name === name);
    },

    listAllPackages(name = "") {
      this.listOnlinePackage(name);
      this.listLocalPackage(name);
    },

    listOnlinePackage(name = "", loadNext = false) {
      this.onlinePackageStatus = loadNext ? "OK" : "wait";

      const query = {
        limit: this.filter.defaultLimit,
        page: this.filter.currentPage,
        meta: "page",
        sort: this.filter.order.actual_value[this.filter.order.sortby],
      };

      if (name !== "") {
        query.filter = query.filter || {};
        query.filter.filter2 = {
          logical: "nest",
          title: { logical: "or", contains: name },
          keywords: { logical: "or", contains: name },
        };
      }

      if (loadNext) {
        query.page = query.page + 1;
        query.offset = this.filter.nextOffset;
        if (this.filter.nextOffset == null) return;
      }

      pm.listOnlinePackage(query)
        .then((res) => {
          mother.filter.currentPage = res.meta.page;
          mother.filter.nextOffset = res.meta.next_offset;

          const filtered = [];
          res.packages.forEach((obj) => {
            const f = mother.localPackage.find((elm) => {
              const lc = elm.config.name.en
                ? elm.config.name.en.toLowerCase()
                : elm.config.name.toLowerCase();
              const rm = obj.name.en
                ? obj.name.en.toLowerCase()
                : obj.name.toLowerCase();
              return lc === rm;
            });

            if (f) {
              if (obj.version > f.config.version && obj.status !== "draft") {
                f.status = "UPDATABLE";
                f.nextVersion = obj.version;
              }
            } else {
              obj.status =
                obj.status === "published"
                  ? "READY"
                  : obj.status === "draft"
                  ? "DRAFT"
                  : "ERROR";
              filtered.push(obj);
            }
          });

          if (loadNext) mother.onlinePackage.push(...filtered);
          else mother.onlinePackage = filtered;

          this.onlinePackageStatus = "OK";

          // อัปเดตความสูงสกรอลล์บาร์หลังรายการเปลี่ยน
          this.$nextTick(() => {
            if (this._sb && typeof this._sb.update === "function")
              this._sb.update();
          });
        })
        .catch(() => {
          this.onlinePackageStatus = "ERROR";
        });
    },

    async listLocalPackage(name = "") {
      this.localPackage = [];
      const installedPackage = await pm.packages();
      const listedInstalledPackages = [];

      Object.keys(installedPackage).map((name) => {
        const objData = { name, status: "READY" };
        Object.assign(objData, installedPackage[name]);
        listedInstalledPackages.push(objData);
      });

      this.installedPackage = listedInstalledPackages;

      if (name !== "") {
        this.localPackage = this.installedPackage.filter((obj) =>
          obj.config.title.includes(name)
        );
        this.localPackage = this.localPackage.concat(
          ...this.installedPackage.filter((obj) =>
            obj.config.keywords ? obj.config.keywords.includes(name) : false
          )
        );
      } else {
        this.localPackage = this.installedPackage;
      }

      this.$nextTick(() => {
        if (this._sb && typeof this._sb.update === "function")
          this._sb.update();
      });
    },

    applyFilter() {
      this.filter.menu = false;
      const sortby = this.filter.order.sortby;
      this.$global.package.sortby = sortby;
      this.listAllPackages();
    },

    installOnlinePackage(name) {
      const b = this.getOnlinePackageByName(name);
      b.status = "DOWNLOAD";
      this.statusText = "Downloading";
      this.statusProgress = 0;

      pm.installOnlinePackage(b, (progress) => {
        if (progress.status === "DOWNLOAD") {
          this.statusText = `Downloading ... ${util.humanFileSize(
            progress.state.size.transferred
          )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(2)}Mbps`;
        } else if (progress.status === "UNZIP") {
          b.status = "UNZIP";
          this.statusText = `Unzip file ${progress.state.percentage}%`;
          this.statusProgress = progress.state.percentage;
        }
      })
        .then(() => {
          b.status = "INSTALLED";
          this.statusText = "";
          this.listAllPackages();
          this.$dialog.notify.info("Install success");
          this.$global.$emit("render-packages", this.$global.board.board_info);

          this.$track
            .event("package", "install", {
              evLabel: name,
              evValue: 1,
              clientID: this.$track.clientID,
            })
            .catch(() => {});
        })
        .catch((err) => {
          console.log(err);
          this.statusText = `Error : ${err}`;
          b.status = "ERROR";
          setTimeout(() => {
            b.status = "READY";
            this.statusText = "";
          }, 5000);
        });
    },

    async removePackage(name) {
      const res = await this.$dialog.confirm({
        text:
          "Do you really want to remove " +
          name +
          "? , this process will clear your code.",
        title: "Warning",
      });
      if (res === true) {
        const b = this.getPackageByName(name);
        pm.removePackage(b)
          .then(() => {
            this.$global.blockCode = "";
            this.$dialog.notify.info("Remove package success");
            pm.clearListedPackage();
            this.listAllPackages();
            this.$global.$emit("board-change", this.$global.board.board_info);

            this.$track
              .event("package", "remove", {
                evLabel: name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch(() => {});
          })
          .catch((err) => {
            this.$dialog.notify.error("Cannot remove package : " + err);
          });
      }
    },

    async updatePackage(name) {
      const res = await this.$dialog.confirm({
        text: "Do you want to update " + name + " package?",
        title: "Warning",
      });
      if (res !== true) return;

      const p = this.getPackageByName(name);
      const st = p.status;

      pm.backupPackage(p)
        .then(() => {
          p.status = "DOWNLOAD";
          this.statusText = "Downloading";
          this.statusProgress = 0;
          return pm.installOnlinePackage(p.config, (progress) => {
            if (progress.status === "DOWNLOAD") {
              this.statusText = `Downloading ... ${util.humanFileSize(
                progress.state.size.transferred
              )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(2)}Mbps`;
            } else if (progress.status === "UNZIP") {
              p.status = "UNZIP";
              this.statusText = `Unzip file ${progress.state.percentage}%`;
              this.statusProgress = progress.state.percentage;
            }
          });
        })
        .then(() => {
          p.status = "READY";
          this.statusText = "";
          pm.removePackage(p, true).then(() => {
            this.$dialog.notify.info("Update package success");
            this.listAllPackages();
            setTimeout(() => {
              this.$global.$emit("board-change", this.$global.board.board_info);
            }, 1000);

            this.$track
              .event("package", "update", {
                evLabel: name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch(() => {});
          });
        })
        .catch((err) => {
          this.statusText = `Error : ${err}`;
          p.status = "ERROR";
          setTimeout(() => {
            p.status = st;
            this.statusText = "";
          }, 5000);
          pm.restorePackage(p).then(() => {});
        });
    },

    async publishNewPackage() {
      let res = await this.$dialog.prompt({
        text: "https://github.com/user/repo/",
        title: "Input Package Repository",
      });
      if (res === false) return;

      this.$dialog.notify.info("Please wait...");
      if (!res.endsWith("/")) res += "/";

      pm.publishPackage(res)
        .then(() => {
          this.$dialog.notify.success(
            "submit your package success, please refresh again"
          );
        })
        .catch((err) => {
          if (typeof err === "string") {
            this.$dialog.notify.error(err);
          } else {
            this.$dialog.notify.error(
              "Error something went wrong, please check the log"
            );
          }
          console.error("publish package error -----", err);
        });
    },
  },

  mounted() {
    // ถ้า dialog เปิดอยู่ตั้งแต่เริ่ม ให้ลอง bind ให้เลย (กรณีบางจอ)
    if (this.packageDialog) {
      this.$nextTick(() => this._bindScrollbar());
    }
  },

  beforeDestroy() {
    this._unbindScrollbar();
  },

  watch: {
    packageDialog(val) {
      if (val) {
        // เปิด dialog → รีเซ็ตและ bind หลัง DOM เสร็จ
        this.searchText = "";
        this.filter.nextOffset = 0;
        this.filter.currentPage = 1;

        this.$nextTick(() => {
          this._bindScrollbar();
          this.listAllPackages();
        });
      } else {
        // ปิด dialog → ถอด listener
        this._unbindScrollbar();
      }
    },
  },
};
</script>

<style lang="stylus">
@import "../../../theme/component-design.styl"

.kbide-package-dialog > .v-card
  background #ffffff !important
  border 1px solid rgba(126, 168, 220, 0.34)
  border-radius 12px !important
  box-shadow 0 14px 34px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important
  color #1f2937 !important

.kbide-package-dialog > .v-card > .v-card__title,
.kbide-package-dialog > .v-card > .v-card__text,
.kbide-package-dialog > .v-card > .v-card__actions
  background transparent !important

.kbide-package-dialog .package-dialog-title
  color #162d54 !important
  font-weight 700
  letter-spacing 0.2px

.kbide-package-dialog > .v-card > .v-divider
  border-color rgba(153, 188, 230, 0.28) !important

.kbide-package-dialog .search-board .v-label
  color #6b7280 !important

.kbide-package-dialog .search-board .v-input__slot
  background #f2f6fc !important
  border 1px solid rgba(167, 196, 236, 0.6) !important
  border-radius 10px !important
  min-height 40px !important
  padding 0 10px !important

.kbide-package-dialog .search-board .v-input__slot::before,
.kbide-package-dialog .search-board .v-input__slot::after
  display none !important

.kbide-package-dialog .search-board:hover .v-input__slot
  background #f7faff !important
  border-color rgba(190, 215, 245, 0.85) !important

.kbide-package-dialog .search-board.v-input--is-focused .v-input__slot
  background #ffffff !important
  border-color #9dc9ff !important
  box-shadow 0 0 0 2px rgba(123, 177, 245, 0.28) !important

.kbide-package-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-package-dialog .search-board .v-input__append-outer .v-icon
  color #4b628a !important
  opacity 1 !important

.kbide-package-dialog .package-dialog-actions
  padding 10px 12px 12px !important

.kbide-package-dialog .package-dialog-actions .v-btn
  min-width 122px !important
  height 34px !important
  border-radius 8px !important
  background #0c2246 !important
  border 1px solid #234170 !important
  box-shadow 0 1px 0 rgba(255, 255, 255, 0.16) inset, 0 3px 10px rgba(8, 27, 58, 0.28)
  color #ffffff !important
  font-weight 800 !important
  letter-spacing 0.4px !important
  text-shadow 0 1px 1px rgba(0, 0, 0, 0.35) !important
  opacity 1 !important

.kbide-package-dialog .package-dialog-actions .v-btn:hover
  background #15315f !important
  border-color #2e548d !important

.kbide-package-dialog .package-dialog-actions .v-btn:focus
  box-shadow 0 0 0 2px rgba(109, 168, 245, 0.44), 0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28) !important

.kbide-package-dialog .package-dialog-actions .v-btn.btn-success:not(.v-btn--disabled),
.kbide-package-dialog .package-dialog-actions .v-btn.btn-primary:not(.v-btn--disabled)
  background #16a34a !important
  border-color #198f44 !important

.kbide-package-dialog .package-dialog-actions .v-btn.btn-success:not(.v-btn--disabled):hover,
.kbide-package-dialog .package-dialog-actions .v-btn.btn-primary:not(.v-btn--disabled):hover
  background #1ab354 !important
  border-color #1b9f4e !important

.kbide-package-dialog .package-dialog-actions .v-btn.btn-gray-400,
.kbide-package-dialog .package-dialog-actions .v-btn.v-btn--disabled
  background #c7d0dd !important
  border-color #b8c2cf !important
  color #7a8799 !important
  box-shadow none !important
  text-shadow none !important
  opacity 1 !important

.list-title {
  background-color: white !important;
}

.v-list--three-line .v-list__tile__avatar {
  margin-top: unset !important;
  margin-left: -5px !important;
}

.list-title:hover {
  background: #eee !important;
}

.text-info-status {
  position: absolute;
  font-size: 12px;
  right: 0px;
  background-color: white;
  margin: 0;
  margin-right: 10px;
  bottom: 2px;
  z-index: 999;
}

.trash-remove-btn .v-btn__content
  display flex
  align-items center
  justify-content center
  width 100%
  height 100%

.trash-remove-btn .v-icon
  display inline-flex
  align-items center
  justify-content center
  width 16px
  height 16px
  font-size 14px
  line-height 1
  margin 0
  vertical-align middle

.trash-remove-btn .v-icon::before
  display block
  line-height 1
  margin 0
  position static
  transform translateY(0)

.update-action-btn .v-btn__content
  display flex
  align-items center
  justify-content center
  width 100%
  height 100%

.update-action-btn .v-icon
  display inline-flex
  align-items center
  justify-content center
  width 16px
  height 16px
  font-size 14px
  line-height 1
  margin 0
  vertical-align middle

.update-action-btn .v-icon::before
  display block
  line-height 1
  margin 0
  position static
  transform translateY(0)

.kbide-package-dialog .download-fab-btn .v-btn__content
  display flex !important
  align-items center !important
  justify-content center !important
  padding 0 !important

.kbide-package-dialog .download-fab-btn .v-icon
  display inline-flex !important
  align-items center !important
  justify-content center !important
  margin 0 !important
  line-height 1 !important

.kbide-package-dialog .download-fab-btn .v-icon::before
  transform translateY(1px) !important

.search-board {
  width: 40px;
  margin-bottom: -10px !important;
}
</style>
