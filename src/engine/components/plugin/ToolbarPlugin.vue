<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        id="kbide-tour-plugin-btn"
        color="primary darken-2"
        slot="activator"
        icon
        @click="pluginDialog = !pluginDialog"
      >
        <v-icon dark>fa-plug</v-icon>
      </v-btn>
      <span>Plugin Manager</span>
    </v-tooltip>

    <v-dialog
      v-model="pluginDialog"
      max-width="70%"
      max-height="80%"
      scrollable
      persistent
      content-class="kbide-plugin-dialog"
    >
      <v-card>
        <v-card-title>
          <span class="headline plugin-dialog-title">Plugin Manager</span>
          <v-spacer class="hidden-xs-only"></v-spacer>

          <v-text-field
            prepend-icon="search"
            label="plugin name"
            class="ma-0 pa-0 search-board"
            single-line
            clearable
            hide-details
            :append-outer-icon="searchText ? 'fa-chevron-circle-right' : ''"
            @click:append-outer="listAllPlugins(searchText)"
            @click:clear="listAllPlugins()"
            @change="listAllPlugins(searchText)"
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

                <v-list-tile-content>
                  <v-list-tile-title>Categories</v-list-tile-title>
                  <div>
                    <v-btn
                      flat
                      small
                      color="primary"
                      @click="
                        filter.categories.selected =
                          filter.categories.init_selected
                      "
                    >
                      select all
                    </v-btn>
                    <v-btn
                      flat
                      small
                      color="primary"
                      @click="filter.categories.selected = []"
                    >
                      select none
                    </v-btn>
                  </div>

                  <v-list-tile-action>
                    <v-item-group multiple v-model="filter.categories.selected">
                      <v-item
                        v-for="(data, index) in filter.categories.name"
                        :key="index"
                      >
                        <v-chip
                          slot-scope="{ active, toggle }"
                          :selected="active"
                          @click="toggle"
                          :color="active ? 'primary' : ''"
                          :text-color="active ? 'white' : ''"
                        >
                          {{ data }}
                        </v-chip>
                      </v-item>
                    </v-item-group>
                  </v-list-tile-action>
                </v-list-tile-content>
              </v-card-text>

              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" flat @click="filter.menu = false"
                  >Cancel</v-btn
                >
                <v-btn color="primary" @click="applyFilter">Apply</v-btn>
              </v-card-actions>
            </v-card>
          </v-menu>
        </v-card-title>

        <v-divider></v-divider>

        <smooth-scrollbar ref="scrollbar" @ready="onScrollbarReady">
          <v-card-text>
            <v-subheader> Installed </v-subheader>
            <div>
              <v-list three-line>
                <template v-for="(data, index) in localPlugin">
                  <v-list-tile :key="data.name" avatar class="list-title">
                    <v-list-tile-avatar size="80px">
                      <template v-if="data.category.image">
                        <v-img contain :src="getLocalPluginImagePath(data)" />
                      </template>
                      <v-img contain v-else src="/static/images/noimage.jpg" />
                    </v-list-tile-avatar>

                    <template>
                      <v-list-tile-content class="ml-2">
                        <v-list-tile-title>
                          <strong
                            v-if="data.category.title || data.category.name"
                          >
                            {{
                              data.category.title
                                ? data.category.title
                                : typeof data.category.name === "string"
                                ? data.category.name
                                : data.category.name &&
                                  typeof data.category.name.en === "string"
                                ? data.category.name.en
                                : data.dirName
                            }}
                          </strong>
                          <strong v-else>{{ data.dirName }}</strong>

                          <span class="body-1">
                            <span
                              v-if="
                                data.category.version || data.category.author
                              "
                            >
                              [
                              {{
                                data.category.version
                                  ? "v" + data.category.version + " "
                                  : ""
                              }}
                              {{
                                data.category.author
                                  ? "by " + data.category.author
                                  : ""
                              }}
                              ]
                            </span>
                            <span v-if="data.category.git">
                              [
                              <a @click="openLink(data.category.git)"> git </a>
                              ]
                            </span>
                          </span>
                        </v-list-tile-title>

                        <v-list-tile-sub-title
                          v-html="data.category.description"
                        ></v-list-tile-sub-title>
                      </v-list-tile-content>
                    </template>

                    <v-list-tile-action>
                      <v-btn
                        v-if="data.status != 'UPDATABLE'"
                        icon
                        fab
                        small
                        dark
                        class="red trash-remove-btn"
                        :disabled="data.status != 'READY'"
                        @click="removePlugin(data.category.name)"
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
                          @click="updatePlugin(data.category.name)"
                        >
                          <v-icon>fa-retweet</v-icon>
                        </v-btn>
                      </template>
                    </v-list-tile-action>

                    <p v-if="data.status != 'READY'" class="text-info-status">
                      {{ statusText }}
                    </p>
                  </v-list-tile>

                  <v-divider :key="index" inset></v-divider>
                </template>
              </v-list>
            </div>

            <v-divider></v-divider>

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
                v-else-if="onlinePluginStatus === 'wait'"
                xs12
                md12
                sm12
                class="text-xs-center"
              >
                <v-progress-circular :size="50" color="primary" indeterminate />
              </v-flex>

              <v-list three-line v-else>
                <template v-for="(data, index) in onlinePlugin">
                  <v-list-tile :key="data.name" avatar class="list-title">
                    <v-list-tile-avatar size="80px">
                      <v-img contain :src="getOnlinePluginImagePath(data)" />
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
                        @click="installOnlinePlugin(data.name)"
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

                  <v-divider :key="index" inset></v-divider>
                </template>
              </v-list>
            </div>
          </v-card-text>
        </smooth-scrollbar>

        <v-card-actions class="plugin-dialog-actions">
          <v-spacer></v-spacer>
          <!-- <v-btn
            v-if="$global.setting.devMode === true"
            class="btn-primary"
            flat
            @click.native="publishNewPlugin"
          >
            Publish your plugin
          </v-btn> -->
          <v-btn class="btn-danger" flat @click.native="pluginDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import SmoothScrollbar from "../../views/widgets/list/SmoothScrollbar";
import PluginPublishForm from "./PluginPublishForm";

const { shell } = require("electron");
const request = require("request-promise");

import util from "@/engine/utils";
import pm from "@/engine/PluginManager";

let mother = null;

function toLowerName(objName) {
  if (!objName) return "";
  if (typeof objName === "string") return objName.toLowerCase();
  if (typeof objName.en === "string") return objName.en.toLowerCase();
  // fallback ค่าตัวแรกที่เป็น string
  for (var k in objName) {
    if (typeof objName[k] === "string") return objName[k].toLowerCase();
  }
  return "";
}

export default {
  components: { SmoothScrollbar, PluginPublishForm },

  created() {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.pluginDialog === true) {
        this.pluginDialog = false;
      }
    });
  },

  data() {
    return {
      pluginDialog: false,
      publishPluginDialog: false,
      confirmRemoveDialog: false,
      confirmInstallDialog: false,
      searchText: "",
      isInstalling: false,

      installedPlugin: [],
      localPlugin: [],
      onlinePluginStatus: "wait",
      onlinePlugin: [],
      statusText: "",
      statusProgress: 0,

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
          sortby:
            (this.$global &&
              this.$global.plugin &&
              this.$global.plugin.sortby) ||
            "Name",
        },
        categories: {
          init_selected: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
          selected: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
          name: [
            "Display",
            "Communication",
            "Signal Input/Output",
            "Sensors",
            "Device Control",
            "Timing",
            "Data Storage",
            "Data Processing",
            "Other",
            "Uncategorized",
          ],
        },
      },
    };
  },

  methods: {
    rewriteRepoAssetUrl(url) {
      const text = String(url || "").trim();
      const legacyBase = "https://woottinan.github.io/kbide-board-repo/";
      const hostBase = "https://www.princebot.co.th/downloads/kbide/";
      if (!text) return "";
      if (text.startsWith(legacyBase)) {
        return `${hostBase}${text.slice(legacyBase.length)}`;
      }
      return text;
    },
    getPluginByName(name) {
      return this.localPlugin.find((obj) => {
        return obj.category && obj.category.name === name;
      });
    },

    getOnlinePluginByName(name) {
      return this.onlinePlugin.find((obj) => obj && obj.name === name);
    },

    openLink(url) {
      if (url) shell.openExternal(url);
    },
    getLocalPluginImagePath(data) {
      const image = this.rewriteRepoAssetUrl(
        data && data.category ? data.category.image : ""
      );
      if (!image) return "/static/images/noimage.jpg";
      if (/^https?:\/\//i.test(image)) return image;
      return `file:///${data.directory}/${image}`;
    },
    getOnlinePluginImagePath(data) {
      const image = this.rewriteRepoAssetUrl(data && data.image);
      if (!image) {
        return "/static/images/noimage.jpg";
      }
      if (image.startsWith("file://")) {
        return image;
      }
      if (/^https?:\/\//i.test(image)) {
        return image;
      }
      if (data && data.git) {
        return `${data.git}/raw/master/${image}`;
      }
      return "/static/images/noimage.jpg";
    },

    isOnline() {
      return window.navigator.onLine;
    },

    onScroll(status) {
      if (status && status.offset && status.limit) {
        if (status.offset.y >= status.limit.y) {
          this.listOnlinePlugin(this.searchText, true);
        }
      }
    },

    listAllPlugins(name = "") {
      this.listOnlinePlugin(name);
      this.listLocalPlugin(name);
    },

    listOnlinePlugin(name = "", loadNext = false) {
      this.onlinePluginStatus = loadNext ? "OK" : "wait";

      const boardInfo = (this.$global &&
        this.$global.board &&
        this.$global.board.board_info) || { platform: "", name: "" };

      const selected_categories = this.filter.categories.selected.map(
        (idx) => this.filter.categories.name[idx]
      );

      let query = {
        limit: this.filter.defaultLimit,
        page: this.filter.currentPage,
        meta: "page",
        sort: this.filter.order.actual_value[this.filter.order.sortby],
        filter: {
          filter1: {
            logical: "nest",
            platform: { logical: "or", contains: boardInfo.platform },
            board: { logical: "or", contains: boardInfo.name },
          },
          category: { in: selected_categories },
        },
      };

      if (name !== "") {
        query.filter.filter2 = {
          logical: "nest",
          title: { logical: "or", contains: name },
          keywords: { logical: "or", contains: name },
        };
      }

      if (loadNext) {
        query.page = query.page + 1;
        query.offset = this.filter.nextOffset;
        if (this.filter.nextOffset == null) {
          return;
        }
      }

      pm.listOnlinePlugin(query)
        .then((res) => {
          mother.filter.currentPage =
            (res.meta && res.meta.page) || mother.filter.currentPage;
          mother.filter.nextOffset =
            res.meta && res.meta.next_offset != null
              ? res.meta.next_offset
              : null;

          const filtered = [];
          (res.plugins || []).forEach((obj) => {
            const f = mother.localPlugin.find((elm) => {
              const lc = toLowerName(elm && elm.category && elm.category.name);
              const rm = toLowerName(obj && obj.name);
              return lc === rm && lc !== "";
            });

            if (f) {
              if (obj.version > f.category.version && obj.status !== "draft") {
                f.status = "UPDATABLE";
                f.nextVersion = obj.version;
                if (obj.download_url) f.onlineDownloadUrl = obj.download_url;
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

          if (loadNext) {
            mother.onlinePlugin.push(...filtered);
          } else {
            mother.onlinePlugin = filtered;
          }
          this.onlinePluginStatus = "OK";
        })
        .catch(() => {
          this.onlinePluginStatus = "ERROR";
        });
    },

    listLocalPlugin(name = "") {
      this.localPlugin = [];
      this.installedPlugin = (
        pm.plugins(
          this.$global && this.$global.board
            ? this.$global.board.board_info
            : {}
        ) || []
      ).map((obj) => {
        obj.status = "READY";
        return obj;
      });

      if (name !== "") {
        const byTitle = this.installedPlugin.filter((obj) => {
          return (
            obj.category &&
            typeof obj.category.title === "string" &&
            obj.category.title.indexOf(name) !== -1
          );
        });

        const byKeyword = this.installedPlugin.filter((obj) => {
          const kws = obj.category && obj.category.keywords;
          return Array.isArray(kws) ? kws.indexOf(name) !== -1 : false;
        });

        this.localPlugin = byTitle.concat(byKeyword);
      } else {
        this.localPlugin = this.installedPlugin;
      }
    },

    applyFilter() {
      this.filter.menu = false;
      const sortby = this.filter.order.sortby;
      if (this.$global && this.$global.plugin) {
        this.$global.plugin.sortby = sortby;
      }
      this.listAllPlugins();
    },

    installOnlinePlugin(name) {
      const b = this.getOnlinePluginByName(name);
      if (!b) return;

      b.status = "DOWNLOAD";
      this.statusText = "Downloading";
      this.statusProgress = 0;

      pm.installOnlinePlugin(b, (progress) => {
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
          pm.clearListedPlugin();
          this.listAllPlugins();
          this.$dialog.notify.info("Install success");
          this.$global.$emit("board-change", this.$global.board.board_info);

          this.$track
            .event("plugin", "install", {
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

    removePlugin: async function (name) {
      const res = await this.$dialog.confirm({
        text:
          "Do you really want to remove " +
          name +
          "? , this process will clear your code.",
        title: "Warning",
      });
      if (res === true) {
        const b = this.getPluginByName(name);
        pm.removePlugin(b)
          .then(() => {
            this.$global.blockCode = "";
            this.$dialog.notify.info("Remove plugin success");
            this.listAllPlugins();
            this.$global.$emit("board-change", this.$global.board.board_info);

            this.$track
              .event("plugin", "remove", {
                evLabel: name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch(() => {});
          })
          .catch((err) => {
            this.$dialog.notify.error("Cannot remove plugin : " + err);
          });
      }
    },

    updatePlugin: async function (name) {
      const res = await this.$dialog.confirm({
        text: "Do you want to update " + name + " plugin?",
        title: "Warning",
      });
      if (res === true) {
        const p = this.getPluginByName(name);
        const st = p.status;

        pm.backupPlugin(p)
          .then(() => {
            p.status = "DOWNLOAD";
            this.statusText = "Downloading";
            this.statusProgress = 0;

            const categoryForInstall = p.onlineDownloadUrl
              ? { ...p.category, download_url: p.onlineDownloadUrl }
              : p.category;
            return pm.installOnlinePlugin(categoryForInstall, (progress) => {
              if (progress.status === "DOWNLOAD") {
                this.statusText = `Downloading ... ${util.humanFileSize(
                  progress.state.size.transferred
                )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(
                  2
                )}Mbps`;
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

            pm.removePlugin(p, true).then(() => {
              this.$dialog.notify.info("Update plugin success");
              this.listAllPlugins();

              setTimeout(() => {
                this.$global.$emit(
                  "board-change",
                  this.$global.board.board_info
                );
              }, 1000);

              this.$track
                .event("plugin", "update", {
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
            pm.restorePlugin(p).then(() => {});
          });
      }
    },

    publishNewPlugin: async function () {
      let res = await this.$dialog.prompt({
        text: "https://github.com/user/repo/",
        title: "Input Plugin Repository",
      });
      if (res === false) return;

      this.$dialog.notify.info("Please wait...");
      if (!res.endsWith("/")) res += "/";

      pm.publishPlugin(res)
        .then(() => {
          this.$dialog.notify.success(
            "submit your plugin success, please refresh again"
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
          console.error("publish plugin error -----", err);
        });
    },
  },

  mounted() {
    mother = this;
    // ป้องกัน addListener ตอน scrollbar ยังไม่พร้อม
    const sb =
      this.$refs && this.$refs.scrollbar && this.$refs.scrollbar.scrollbar;

    if (sb && typeof sb.addListener === "function") {
      sb.addListener(this.onScroll);
    }
  },

  destroyed() {
    const sb =
      this.$refs && this.$refs.scrollbar && this.$refs.scrollbar.scrollbar;

    if (sb && typeof sb.removeListener === "function") {
      sb.removeListener(this.onScroll);
    }
  },

  watch: {
    pluginDialog(val) {
      if (val) {
        this.searchText = "";
        this.filter.categories.selected = this.filter.categories.init_selected;
        this.filter.nextOffset = 0;
        this.filter.currentPage = 1;
        this.listAllPlugins();
      }
    },
  },
};
</script>

<style lang="stylus">
@import "../../../theme/component-design.styl"

.kbide-plugin-dialog > .v-card
  background #ffffff !important
  border 1px solid rgba(126, 168, 220, 0.34)
  border-radius 12px !important
  box-shadow 0 14px 34px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important
  color #1f2937 !important

.kbide-plugin-dialog > .v-card > .v-card__title,
.kbide-plugin-dialog > .v-card > .v-card__text,
.kbide-plugin-dialog > .v-card > .v-card__actions
  background transparent !important

.kbide-plugin-dialog .plugin-dialog-title
  color #162d54 !important
  font-weight 700
  letter-spacing 0.2px

.kbide-plugin-dialog > .v-card > .v-divider
  border-color rgba(153, 188, 230, 0.28) !important

.kbide-plugin-dialog .search-board .v-label
  color #6b7280 !important

.kbide-plugin-dialog .search-board .v-input__slot
  background #f2f6fc !important
  border 1px solid rgba(167, 196, 236, 0.6) !important
  border-radius 10px !important
  min-height 40px !important
  padding 0 10px !important

.kbide-plugin-dialog .search-board .v-input__slot::before,
.kbide-plugin-dialog .search-board .v-input__slot::after
  display none !important

.kbide-plugin-dialog .search-board:hover .v-input__slot
  background #f7faff !important
  border-color rgba(190, 215, 245, 0.85) !important

.kbide-plugin-dialog .search-board.v-input--is-focused .v-input__slot
  background #ffffff !important
  border-color #9dc9ff !important
  box-shadow 0 0 0 2px rgba(123, 177, 245, 0.28) !important

.kbide-plugin-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-plugin-dialog .search-board .v-input__append-outer .v-icon
  color #4b628a !important
  opacity 1 !important

.kbide-plugin-dialog .plugin-dialog-actions
  padding 10px 12px 12px !important

.kbide-plugin-dialog .plugin-dialog-actions .v-btn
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

.kbide-plugin-dialog .plugin-dialog-actions .v-btn:hover
  background #15315f !important
  border-color #2e548d !important

.kbide-plugin-dialog .plugin-dialog-actions .v-btn:focus
  box-shadow 0 0 0 2px rgba(109, 168, 245, 0.44), 0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28) !important

.kbide-plugin-dialog .plugin-dialog-actions .v-btn.btn-primary:not(.v-btn--disabled)
  background #16a34a !important
  border-color #198f44 !important

.kbide-plugin-dialog .plugin-dialog-actions .v-btn.btn-primary:not(.v-btn--disabled):hover
  background #1ab354 !important
  border-color #1b9f4e !important

.kbide-plugin-dialog .plugin-dialog-actions .v-btn.v-btn--disabled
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

.kbide-plugin-dialog .download-fab-btn .v-btn__content
  display flex !important
  align-items center !important
  justify-content center !important
  padding 0 !important

.kbide-plugin-dialog .download-fab-btn .v-icon
  display inline-flex !important
  align-items center !important
  justify-content center !important
  margin 0 !important
  line-height 1 !important

.kbide-plugin-dialog .download-fab-btn .v-icon::before
  transform translateY(1px) !important

.search-board {
  width: 40px;
  margin-bottom: -10px !important;
}

/* ===== Dark mode overrides for plugin dialog ===== */
.kbide-dark-page .kbide-plugin-dialog > .v-card {
  background: #101721 !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.6) !important;
  color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-plugin-dialog .plugin-dialog-title {
  color: #e8f0ff !important;
}

.kbide-dark-page .kbide-plugin-dialog > .v-card > .v-divider,
.kbide-dark-page .kbide-plugin-dialog .v-divider {
  border-color: rgba(87, 117, 161, 0.3) !important;
}

/* Search input */
.kbide-dark-page .kbide-plugin-dialog .search-board .v-label {
  color: #7a9cc4 !important;
}

.kbide-dark-page .kbide-plugin-dialog .search-board .v-input__slot {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.35) !important;
}

.kbide-dark-page .kbide-plugin-dialog .search-board:hover .v-input__slot {
  background: #1e2d45 !important;
  border-color: rgba(109, 155, 215, 0.5) !important;
}

.kbide-dark-page .kbide-plugin-dialog .search-board.v-input--is-focused .v-input__slot {
  background: #1a2840 !important;
  border-color: #4d8fd6 !important;
  box-shadow: 0 0 0 2px rgba(77, 143, 214, 0.25) !important;
}

.kbide-dark-page .kbide-plugin-dialog .search-board input {
  color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-plugin-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-dark-page .kbide-plugin-dialog .search-board .v-input__append-outer .v-icon,
.kbide-dark-page .kbide-plugin-dialog .search-board .v-input__append-inner .v-icon {
  color: #7a9cc4 !important;
}

/* Section subheaders */
.kbide-dark-page .kbide-plugin-dialog .v-subheader {
  color: #94b3d6 !important;
}

/* Plugin list items */
.kbide-dark-page .kbide-plugin-dialog .list-title {
  background-color: transparent !important;
}

.kbide-dark-page .kbide-plugin-dialog .list-title:hover {
  background: rgba(87, 117, 161, 0.12) !important;
}

.kbide-dark-page .kbide-plugin-dialog .v-list {
  background: transparent !important;
}

.kbide-dark-page .kbide-plugin-dialog .v-list__tile__title {
  color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-plugin-dialog .v-list__tile__title strong {
  color: #e8f0ff !important;
}

.kbide-dark-page .kbide-plugin-dialog .v-list__tile__title .body-1 {
  color: #7a9cc4 !important;
}

.kbide-dark-page .kbide-plugin-dialog .v-list__tile__title a {
  color: #60a5fa !important;
}

.kbide-dark-page .kbide-plugin-dialog .v-list__tile__sub-title {
  color: #7a9cc4 !important;
}

/* Disabled action buttons */
.kbide-dark-page .kbide-plugin-dialog .plugin-dialog-actions .v-btn.v-btn--disabled {
  background: #1e2d3f !important;
  border-color: rgba(87, 117, 161, 0.3) !important;
  color: #4a6080 !important;
  box-shadow: none !important;
  text-shadow: none !important;
}

/* text-info-status */
.kbide-dark-page .kbide-plugin-dialog .text-info-status {
  background-color: #182032 !important;
  color: #94b3d6 !important;
}

/* Download button — make visible against dark background */
.kbide-dark-page .kbide-plugin-dialog .download-fab-btn {
  background-color: #2563eb !important;
  border-color: #1d4ed8 !important;
}

.kbide-dark-page .kbide-plugin-dialog .download-fab-btn:hover {
  background-color: #3b82f6 !important;
  border-color: #2563eb !important;
}

.kbide-dark-page .kbide-plugin-dialog .download-fab-btn .v-icon {
  color: #ffffff !important;
}
</style>
