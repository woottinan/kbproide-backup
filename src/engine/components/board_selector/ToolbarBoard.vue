<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        id="kbide-tour-board-btn"
        color="primary darken-2"
        slot="activator"
        icon
        @click="boardDialog = !boardDialog"
      >
        <v-icon dark>fa-microchip</v-icon>
      </v-btn>
      <span>Board Manager</span>
    </v-tooltip>
    <v-dialog
      v-model="boardDialog"
      max-width="80%"
      max-height="81%"
      scrollable
      persistent
      content-class="kbide-board-dialog"
    >
      <v-card>
        <v-card-title>
          <span class="headline board-dialog-title"
            >Current board : {{ this.$global.board.board_info.title }}</span
          >
          <v-spacer class="hidden-xs-only"></v-spacer>
          <v-text-field
            prepend-icon="search"
            label="Board name"
            class="ma-0 pa-0 search-board"
            single-line
            clearable
            hide-details
            :append-outer-icon="searchText ? 'fa-chevron-circle-right' : ''"
            @click:append-outer="listAllBoard(searchText)"
            @click:clear="listAllBoard()"
            @change="listAllBoard(searchText)"
            v-model="searchText"
          ></v-text-field>
          <v-menu bottom left>
            <template v-slot:activator="{ on }">
              <v-btn icon v-on="on">
                <v-icon>more_vert</v-icon>
              </v-btn>
            </template>
            <v-list>
              <!--v-list-tile @click="changeOrder('vendor')">
                                              <v-list-tile-title>Order by vendor</v-list-tile-title>
                                          </v-list-tile-->
              <v-list-tile @click="changeOrder('recommended')">
                <v-list-tile-title>Order by recommended</v-list-tile-title>
              </v-list-tile>
              <v-list-tile @click="changeOrder('name')">
                <v-list-tile-title>Order by name</v-list-tile-title>
              </v-list-tile>
              <v-list-tile @click="changeOrder('platform')">
                <v-list-tile-title>Order by platform</v-list-tile-title>
              </v-list-tile>
              <v-list-tile @click="changeOrder('vendor')">
                <v-list-tile-title>Order by vendor</v-list-tile-title>
              </v-list-tile>
            </v-list>
          </v-menu>
        </v-card-title>
        <v-divider></v-divider>
        <smooth-scrollbar ref="scrollbar">
          <v-card-text>
            <div v-for="(boardData, index) in localBoards" :key="index">
              <v-subheader>
                {{ humanize(index) }}
              </v-subheader>
              <div>
                <v-container grid-list-xl fluid>
                  <v-layout wrap>
                    <v-flex
                      sm6
                      md4
                      lg3
                      v-for="data in boardData"
                      :key="data.name"
                    >
                      <v-hover>
                        <v-card
                          slot-scope="{ hover }"
                          :class="`elevation-${
                            hover
                              ? 12
                              : selectingBoard.name === data.name
                              ? 8
                              : 2
                          }`"
                        >
                          <v-responsive @click.native="selectingBoard = data">
                            <h4
                              class="board-card-header pa-1 pl-2 mb-1"
                              :class="
                                selectingBoard.name === data.name
                                  ? 'bg-success text-white'
                                  : 'bg-gray-400'
                              "
                            >
                              <span class="board-card-title">{{
                                data.title
                              }}</span>
                              <div class="board-action-buttons">
                                <v-btn
                                  v-if="data.status === 'UPDATABLE'"
                                  icon
                                  fab
                                  small
                                  dark
                                  class="btn-success board-action-btn update-action-btn"
                                  @click.stop="updateBoard(data)"
                                >
                                  <v-icon>fa-retweet</v-icon>
                                </v-btn>
                                <v-btn
                                  icon
                                  fab
                                  small
                                  dark
                                  class="red board-action-btn trash-remove-btn"
                                  @click.stop="removeBoard(data)"
                                  :disabled="
                                    (data.status !== 'READY' &&
                                      data.status !== 'INSTALLED' &&
                                      data.status !== 'UPDATABLE') ||
                                    $global.board.board_info.name === data.name
                                  "
                                >
                                  <v-progress-circular
                                    v-if="
                                      data.status === 'DOWNLOAD' ||
                                      data.status === 'UNZIP'
                                    "
                                    indeterminate
                                    :size="16"
                                    :width="2"
                                    color="primary lighten-4"
                                  >
                                  </v-progress-circular>
                                  <v-icon v-else>fa-trash-o</v-icon>
                                </v-btn>
                              </div>
                            </h4>
                            <img
                              class="board-image"
                              :src="getBoardImagePath(data)"
                              alt="board image"
                              style="object-fit: contain"
                            />
                          </v-responsive>
                          <v-card-text>
                            <div
                              class="board-desc-text"
                              @click="
                                (e) =>
                                  e.target.classList.toggle(
                                    'board-desc-text-more'
                                  )
                              "
                            >
                              <div class="board-desc-more">
                                <v-icon>fa-chevron-down</v-icon>
                              </div>
                              {{ data.description }}
                            </div>

                            <transition name="fade">
                              <div
                                v-if="selectingBoard.name === data.name"
                                class="selected-board-icon"
                              >
                                <div class="corner-icon">
                                  <v-icon size="70" color="light-green">
                                    fa-check-circle-o
                                  </v-icon>
                                </div>
                                <div class="corner-select"></div>
                              </div>
                            </transition>
                          </v-card-text>
                          <v-divider></v-divider>
                          <p
                            v-if="data.status !== 'READY'"
                            class="text-info-status"
                          >
                            {{ statusText }}
                          </p>
                          <v-progress-linear
                            v-if="data.status !== 'READY'"
                            height="2"
                            style="position: absolute; margin-top: -2px"
                            color="primary"
                            v-model="statusProgress"
                            :indeterminate="data.status === 'DOWNLOAD'"
                          >
                          </v-progress-linear>
                          <v-card-actions class="board-card-actions">
                            <span class="ml-2"
                              ><strong>{{ data.version }}</strong></span
                            >
                            <div class="board-link-actions">
                              <v-btn
                                flat
                                small
                                color="primary"
                                dark
                                class="pa-0 ma-0 board-link-btn"
                                style="min-width: 40px"
                                @click="openLink(data.website)"
                                v-if="data.website"
                              >
                                <v-icon>fa-link</v-icon>
                              </v-btn>
                              <v-btn
                                flat
                                small
                                color="primary"
                                dark
                                class="pa-0 ma-0 board-link-btn"
                                style="min-width: 40px"
                                @click="openLink('mailto:' + data.email)"
                                v-if="data.email"
                              >
                                <v-icon>fa-envelope-o</v-icon>
                              </v-btn>
                              <v-btn
                                flat
                                small
                                color="primary"
                                dark
                                class="pa-0 ma-0 board-link-btn"
                                style="min-width: 40px"
                                @click="openLink(data.git)"
                                v-if="data.git"
                              >
                                <v-icon>fa-github</v-icon>
                              </v-btn>
                            </div>
                          </v-card-actions>
                        </v-card>
                      </v-hover>
                    </v-flex>
                  </v-layout>
                </v-container>
                <!--v-divider></v-divider-->
              </div>
            </div>

            <v-divider></v-divider>
            <h3 class="ml-2 mt-2">Online available</h3>

            <div>
              <v-container grid-list-xl fluid>
                <v-layout wrap>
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
                    v-else-if="onlineBoardStatus === 'wait'"
                    xs12
                    md12
                    sm12
                    class="text-xs-center"
                  >
                    <v-progress-circular
                      :size="50"
                      color="primary"
                      indeterminate
                    ></v-progress-circular>
                  </v-flex>
                  <v-flex
                    sm6
                    md4
                    lg3
                    v-else-if="onlineBoardStatus !== 'wait'"
                    v-for="data in onlineBoards"
                    :key="data.name"
                  >
                    <template v-if="data.status !== 'INSTALLED'">
                      <v-card>
                        <v-responsive>
                          <h4
                            class="white--text pa-1 pl-2 primary darken-1 mb-1"
                          >
                            {{ data.title }}
                          </h4>
                          <v-img
                            contain
                            class="board-image"
                            :src="getOnlineBoardImagePath(data)"
                          />
                        </v-responsive>
                        <v-card-text>
                          <v-btn
                            icon
                            fab
                            absolute
                            right
                            bottom
                            small
                            dark
                            style="bottom: 25px; right: 5px"
                            class="primary download-fab-btn"
                            :disabled="data.status !== 'READY'"
                            @click="installOnlineBoard(data)"
                          >
                            <v-icon v-if="data.status === 'READY'"
                              >fa-download</v-icon
                            >
                            <v-icon v-if="data.status === 'DRAFT'"
                              >fa-pause</v-icon
                            >
                            <v-progress-circular
                              v-else-if="data.status !== 'READY'"
                              indeterminate
                              color="primary lighten-4"
                            >
                            </v-progress-circular>
                          </v-btn>
                          <div
                            class="board-desc-text"
                            @click="
                              (e) =>
                                e.target.classList.toggle(
                                  'board-desc-text-more'
                                )
                            "
                          >
                            <div class="board-desc-more">
                              <v-icon>fa-chevron-down</v-icon>
                            </div>
                            {{ data.status === "DRAFT" ? "(Under review) " : ""
                            }}{{ data.description }}
                          </div>
                        </v-card-text>
                        <v-divider></v-divider>
                        <p
                          v-if="data.status !== 'READY'"
                          class="text-info-status"
                        >
                          {{ statusText }}
                        </p>
                        <v-progress-linear
                          v-if="data.status !== 'READY'"
                          height="2"
                          style="position: absolute; margin-top: -2px"
                          color="primary"
                          v-model="statusProgress"
                          :indeterminate="data.status === 'DOWNLOAD'"
                        >
                        </v-progress-linear>
                        <v-card-actions class="board-card-actions">
                          <span class="ml-2"
                            ><strong>{{ data.version }}</strong></span
                          >
                          <div class="board-link-actions">
                            <v-btn
                              flat
                              small
                              color="primary"
                              dark
                              class="pa-0 ma-0 board-link-btn"
                              style="min-width: 40px"
                              @click="openLink(data.url)"
                              v-if="data.url"
                            >
                              <v-icon>fa-link</v-icon>
                            </v-btn>
                            <v-btn
                              flat
                              small
                              color="primary"
                              dark
                              class="pa-0 ma-0 board-link-btn"
                              style="min-width: 40px"
                              @click="openLink('mailto:' + data.email)"
                              v-if="data.email"
                            >
                              <v-icon>fa-envelope-o</v-icon>
                            </v-btn>
                            <v-btn
                              flat
                              small
                              color="primary"
                              dark
                              class="pa-0 ma-0 board-link-btn"
                              style="min-width: 40px"
                              @click="openLink(data.git)"
                              v-if="data.git"
                            >
                              <v-icon>fa-github</v-icon>
                            </v-btn>
                          </div>
                        </v-card-actions>
                      </v-card>
                    </template>
                  </v-flex>
                </v-layout>
              </v-container>
            </div>
          </v-card-text>
        </smooth-scrollbar>
        <v-card-actions class="board-dialog-actions">
          <v-spacer></v-spacer>
          <!-- <v-btn
            v-if="$global.setting.devMode == true"
            class="btn-primary"
            flat
            @click.native="publishNewBoard"
          >
            Publish your board
          </v-btn> -->
          <v-btn
            :class="{
              'btn-gray-400':
                this.$global.board.board_info.name === this.selectingBoard.name,
              'btn-success':
                this.$global.board.board_info.name !== this.selectingBoard.name,
            }"
            flat
            @click="changeBoard(selectingBoard)"
            :disabled="
              this.$global.board.board_info.name === this.selectingBoard.name
            "
          >
            Change Board
          </v-btn>
          <v-btn class="btn-danger" flat @click.native="boardDialog = false"
            >Close</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const { shell } = require("electron");
const path = require("path");
import bm from "@/engine/BoardManager";
import util from "@/engine/utils";
import { setTimeout } from "timers";

let mother = null;
export default {
  created: function () {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (this.boardDialog === true) {
          console.log(
            "---------> Do something when detect escape / ToolbarBoard"
          );
          this.boardDialog = false;
        }
      }
    });
  },
  data() {
    return {
      selectingBoard: this.$global.board.board_info,
      boardDialog: false,
      searchText: "",
      boardOrderBy: "recommended",
      installedBoard: [],
      localBoards: {},
      onlineBoards: {},
      onlineBoardStatus: "wait",
      statusText: "",
      statusProgress: 0,
      //--- feature use ---//
      onlineBoardPage: 0,
      filter: {
        defaultLimit: 20,
        currentPage: 1,
        nextOffset: 0,
        menu: false,
        order: {
          init_orders: [],
          actual_value: {
            Name: "title",
            Newest: "-modified_on",
            Popular: "installed",
            Recommended: "rating",
          },
          sortby: "none",
        },
      },
    };
  },
  methods: {
    humanize: util.humanize,
    changeOrder: async function (orderName) {
      this.boardOrderBy = orderName;
      await this.listLocalBoard(this.searchText);
      this.$global.board_selector.sortby = orderName;
    },
    orderBoardBy(obj, orderBy, defaultName) {
      let sorted = {};
      if (orderBy === "recommended") {
        sorted["Recommended"] = [];
        obj.forEach((el) => {
          let key =
            el.recommended === "ilovekbide"
              ? "Recommended"
              : defaultName;
          if (!(key in sorted)) {
            sorted[key] = [];
          }
          sorted[key].push(el);
        });
        if (sorted["Recommended"].length === 0) {
          delete sorted["Recommended"];
        } else {
          sorted["Recommended"].sort((a, b) => {
            const oa = Number.isFinite(Number(a.order)) ? Number(a.order) : 9999;
            const ob = Number.isFinite(Number(b.order)) ? Number(b.order) : 9999;
            return oa - ob;
          });
        }
        return sorted;
      } else if (orderBy === "name") {
        sorted[defaultName] = obj;
        sorted[defaultName].sort((a, b) => a.title.localeCompare(b.title));
        return sorted;
      } else if (orderBy === "platform") {
        for (let i in obj) {
          let board = obj[i];
          if (!(board.platform in sorted)) {
            sorted[board.platform] = [];
          }
          sorted[board.platform].push(board);
        }
        Object.keys(sorted).forEach((el) =>
          sorted[el].sort((a, b) => a.title.localeCompare(b.title))
        );
        return sorted;
      } else if (orderBy === "vendor") {
        for (let i in obj) {
          let board = obj[i];
          if (!board.vendor) {
            board.vendor = "Others";
          }
          if (!(board.vendor in sorted)) {
            sorted[board.vendor] = [];
          }
          sorted[board.vendor].push(board);
        }
        return sorted;
      }
    },
    getBoardImagePath(data) {
      if (data.image && data.image.startsWith("http")) return data.image;
      if (data.image && data.image.startsWith("file://")) return data.image;

      const baseDir = data.dir || ""; // absolute path
      const imagePath = path.join(baseDir, data.image || "static/display.jpg");
      return "file://" + imagePath.replace(/\\/g, "/"); // for Windows path
    },
    getOnlineBoardImagePath(data) {
      const image = String((data && data.image) || "").trim();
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
        return `${data.git}raw/master/${image}`;
      }
      return "/static/images/noimage.jpg";
    },

    openLink(url) {
      shell.openExternal(url);
    },
    isOnline() {
      return window.navigator.onLine;
    },
    onScroll(status) {
      if (status.offset.y >= status.limit.y) {
        console.log("load more boards");
        this.listOnlineBoard(this.searchText, true);
      }
    },
    listAllBoard: async function (name = "") {
      await this.listLocalBoard(name);
      this.listOnlineBoard(name);
    },
    listOnlineBoard(name = "", loadNext = false) {
      this.onlineBoardStatus = loadNext ? "OK" : "wait";
      let query = {
        limit: this.filter.defaultLimit,
        page: this.filter.currentPage,
        sort: "-modified_on",
        meta: "page",
      };
      if (name) {
        query.filter = { title: { contains: name } };
      }
      if (loadNext) {
        query.page = query.page + 1;
        query.offset = this.filter.nextOffset;
        if (this.filter.nextOffset == null) {
          return;
        }
      }

      bm.listOnlineBoard(query)
        .then((res) => {
          this.filter.currentPage = res.meta.page;
          this.filter.nextOffset = res.meta.next_offset;

          // เตรียมอัปเดต installedBoard ให้ Reactive ด้วย map
          const updatedInstalled = this.installedBoard.map((local) => {
            const online = res.boards.find(
              (obj) => obj.name.toLowerCase() === local.name.toLowerCase()
            );
            if (online) {
              const merged = { ...local };
              if (online.recommended) merged.recommended = online.recommended;
              if (online.order !== undefined) merged.order = online.order;
              if (online.download_url) merged.download_url = online.download_url;
              if (online.version > local.version && online.status !== "draft") {
                merged.status = "UPDATABLE";
              }
              return merged;
            }
            return local;
          });

          // อัปเดตให้ Vue detect การเปลี่ยนแปลง
          this.installedBoard = updatedInstalled;
          this.localBoards = this.orderBoardBy(
            this.installedBoard,
            this.boardOrderBy,
            "Installed"
          );

          // filter online boards ที่ยังไม่ติดตั้ง
          const filtered = res.boards.filter((obj) => {
            const isInstalled = this.installedBoard.some(
              (local) => local.name.toLowerCase() === obj.name.toLowerCase()
            );
            if (!isInstalled) {
              obj.status =
                obj.status === "published"
                  ? "READY"
                  : obj.status === "draft"
                  ? "DRAFT"
                  : "ERROR";
              return true;
            }
            return false;
          });

          if (loadNext) {
            this.onlineBoards.push(...filtered);
          } else {
            this.onlineBoards = filtered;
          }

          this.onlineBoardStatus = "OK";
        })
        .catch((err) => {
          this.onlineBoardStatus = "ERROR";
        });
    },

    listLocalBoard: async function (name = "") {
      this.installedBoard = (await bm.boards()).map((obj) => {
        obj.status = "READY";
        return obj;
      });
      this.localBoards = {};
      if (name !== "") {
        let filtered = this.installedBoard.filter((obj) => {
          return obj.name.startsWith(name);
        });
        this.localBoards = this.orderBoardBy(
          filtered,
          this.boardOrderBy,
          "Installed"
        );
      } else {
        this.localBoards = this.orderBoardBy(
          this.installedBoard,
          this.boardOrderBy,
          "Installed"
        );
      }
    },
    changeBoard: async function (boardInfo) {
      this.boardDialog = false;
      const res = await this.$dialog.confirm({
        text: "Changing board will clear your workspace. please confirm.",
        title: "Warning",
        actions: [
          { text: "Confirm", key: "confirm" },
          { text: "Cancel", key: "cancel", color: "red darken-1" },
        ],
      });
      if (res) {
        if (res === "confirm") {
          this.$global.board.board_info = (await bm.boards()).find(
            (obj) => obj.name === boardInfo.name
          );
          this.$global.board.board = boardInfo.name;
          this.$global.editor.blockCode = "";
          this.$global.editor.rawCode = "";
          this.$global.$emit("board-change", this.$global.board.board_info);
          this.$global.$emit(
            "editor-mode-change",
            this.$global.editor.mode,
            false,
            true
          ); //change with convert code
          //--tracking--//
          this.$track
            .event("board", "change", {
              evLabel: boardInfo.name,
              evValue: 1,
              clientID: this.$track.clientID,
            })
            .catch((err) => {
              console.log(err);
            });
        }
      }
    },
    installOnlineBoard: async function (boardInfo) {
      const res = await this.$dialog.confirm({
        text: "Do you really want to install " + boardInfo.title + "?",
        title: "Warning",
      });
      if (res === true) {
        boardInfo.status = "DOWNLOAD";
        this.statusText = "Downloading";
        this.statusProgress = 0;
        bm.installOnlineBoard(boardInfo, (progress) => {
          //{process : 'board', status : 'DOWNLOAD', state:state }
          if (progress.status === "DOWNLOAD") {
            //update status if download platform
            if (progress.process === "platform") {
              boardInfo.status = "DOWNLOAD";
            }
            //when download just show to text
            this.statusText = `Downloading ... ${util.humanFileSize(
              progress.state.size.transferred
            )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(2)}Mbps`;
          } else if (progress.status === "UNZIP") {
            boardInfo.status = "UNZIP";
            this.statusText = `Unzip file ${progress.state.percentage}%`;
            this.statusProgress = progress.state.percentage;
          }
        })
          .then(() => {
            //install success
            boardInfo.status = "INSTALLED";
            this.statusText = "";
            bm.clearListedBoard();
            mother.listAllBoard();
            //--tracking--//
            mother.$track
              .event("board", "install", {
                evLabel: boardInfo.name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch((err) => {
                console.log(err);
              });
          })
          .catch((err) => {
            this.statusText = `Error : ${err}`;
            boardInfo.status = "ERROR";
            setTimeout(() => {
              boardInfo.status = "READY";
              this.statusText = "";
            }, 5000);
          });
      }
    },
    removeBoard: async function (boardInfo) {
      const res = await this.$dialog.confirm({
        text: "Do you really want to remove " + boardInfo.title + "?",
        title: "Warning",
      });
      if (res === true) {
        console.log("removing board : " + boardInfo.name);
        bm.removeBoard(boardInfo)
          .then(() => {
            bm.clearListedBoard();
            mother.listAllBoard();
            //--tracking--//
            mother.$track
              .event("board", "remove", {
                evLabel: boardInfo.name,
                evValue: 1,
                clientID: this.$track.clientID,
              })
              .catch((err) => {
                console.log(err);
              });
          })
          .catch((err) => {
            console.log("Error : cannot remove board");
            console.log(err);
          });
      }
    },
    updateBoard: async function (boardInfo) {
      const res = await this.$dialog.confirm({
        text: "Do you want to update " + boardInfo.title,
        title: "Warning",
      });
      if (res === true) {
        let b = boardInfo;
        let st = b.status;
        bm.backupBoard(boardInfo)
          .then(() => {
            console.log("update board : " + boardInfo.name);
            b.status = "DOWNLOAD";
            this.statusText = "Downloading";
            this.statusProgress = 0;
            return bm.installOnlineBoard(boardInfo, (progress) => {
              //{process : 'board', status : 'DOWNLOAD', state:state }
              if (progress.status === "DOWNLOAD") {
                //when download just show to text
                this.statusText = `Downloading ... ${util.humanFileSize(
                  progress.state.size.transferred
                )} at ${(progress.state.speed / 1000.0 / 1000.0).toFixed(
                  2
                )}Mbps`;
              } else if (progress.status === "UNZIP") {
                b.status = "UNZIP";
                this.statusText = `Unzip file ${progress.state.percentage}%`;
                this.statusProgress = progress.state.percentage;
              }
            });
          })
          .then(() => {
            //install success
            b.status = "READY";
            this.statusText = "";
            bm.removeBackupBoard(boardInfo).then(() => {
              bm.clearListedBoard();
              mother.localBoards = {};
              setTimeout(() => {
                this.listAllBoard();
              }, 1000);
              //--tracking--//
              mother.$track
                .event("board", "update", {
                  evLabel: boardInfo.name,
                  evValue: 1,
                  clientID: this.$track.clientID,
                })
                .catch((err) => {
                  console.log(err);
                });
            });
          })
          .catch((err) => {
            console.error(err);
            this.statusText = `Error : ${err}`;
            b.status = "ERROR";
            bm.restoreBoard(boardInfo).then(() => {});
            setTimeout(() => {
              b.status = st;
              this.statusText = "";
            }, 5000);
          });
      }
    },
    publishNewBoard: async function () {
      let res = await this.$dialog.prompt({
        text: "https://github.com/user/repo/",
        title: "Input Board Repository",
      });
      if (res === false) {
        // user cancel
        return;
      }
      this.$dialog.notify.info("Please wait...");
      bm.publishBoard(res)
        .then((_) => {
          this.$dialog.notify.success(
            "Added your board success, please refresh again"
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
          console.error(err);
        });
    },
  },
  mounted() {
    mother = this;
    if (this.$refs.scrollbar) {
      this.$refs.scrollbar.scrollbar.addListener(this.onScroll);
    }
  },
  destroyed() {
    if (this.$refs.scrollbar) {
      this.$refs.scrollbar.scrollbar.removeListener(this.onScroll);
    }
  },
  watch: {
    boardDialog: async function (val) {
      if (val) {
        //on opening
        this.searchText = "";
        this.filter.nextOffset = 0;
        this.filter.currentPage = 1;
        this.selectingBoard = this.$global.board.board_info;
        await this.listAllBoard();
      }
    },
  },
};
</script>
<style lang="stylus">
@import "../../../theme/component-design.styl"

.kbide-board-dialog .v-card {
    background: #ffffff !important;
    border: 1px solid rgba(126, 168, 220, 0.34);
    border-radius: 12px !important;
    box-shadow:
      0 14px 34px rgba(0, 0, 0, 0.35),
      inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
    color: #1f2937 !important;
}

.kbide-board-dialog .v-card__title,
.kbide-board-dialog .v-card__text,
.kbide-board-dialog .v-card__actions {
    background: transparent !important;
}

.kbide-board-dialog .board-dialog-title {
    color: #162d54 !important;
    font-weight: 700;
    letter-spacing: 0.2px;
}

.kbide-board-dialog .v-divider {
    border-color: rgba(153, 188, 230, 0.28) !important;
}

.kbide-board-dialog .search-board .v-label {
    color: #6b7280 !important;
}

.kbide-board-dialog .search-board .v-input__slot {
    background: #f2f6fc !important;
    border: 1px solid rgba(167, 196, 236, 0.6) !important;
    border-radius: 10px !important;
    min-height: 40px !important;
    padding: 0 10px !important;
}

.kbide-board-dialog .search-board .v-input__slot::before,
.kbide-board-dialog .search-board .v-input__slot::after {
    display: none !important;
}

.kbide-board-dialog .search-board:hover .v-input__slot {
    background: #f7faff !important;
    border-color: rgba(190, 215, 245, 0.85) !important;
}

.kbide-board-dialog .search-board.v-input--is-focused .v-input__slot {
    background: #ffffff !important;
    border-color: #9dc9ff !important;
    box-shadow: 0 0 0 2px rgba(123, 177, 245, 0.28) !important;
}

.kbide-board-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-board-dialog .search-board .v-input__append-outer .v-icon {
    color: #4b628a !important;
    opacity: 1 !important;
}

.kbide-board-dialog .board-dialog-actions {
    padding: 10px 12px 12px !important;
}

.kbide-board-dialog .board-dialog-actions .v-btn {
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

.kbide-board-dialog .board-dialog-actions .v-btn:hover {
    background: #15315f !important;
    border-color: #2e548d !important;
}

.kbide-board-dialog .board-dialog-actions .v-btn:focus {
    box-shadow:
      0 0 0 2px rgba(109, 168, 245, 0.44),
      0 1px 0 rgba(255, 255, 255, 0.12) inset,
      0 3px 10px rgba(8, 27, 58, 0.28) !important;
}

.kbide-board-dialog .board-dialog-actions .v-btn.btn-success:not(.v-btn--disabled) {
    background: #16a34a !important;
    border-color: #198f44 !important;
}

.kbide-board-dialog .board-dialog-actions .v-btn.btn-success:not(.v-btn--disabled):hover {
    background: #1ab354 !important;
    border-color: #1b9f4e !important;
}

.kbide-board-dialog .board-dialog-actions .v-btn.btn-gray-400,
.kbide-board-dialog .board-dialog-actions .v-btn.v-btn--disabled {
    background: #c7d0dd !important;
    border-color: #b8c2cf !important;
    color: #7a8799 !important;
    box-shadow: none !important;
    text-shadow: none !important;
    opacity: 1 !important;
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

.search-board {
    width: 40px;
    margin-bottom: -10px !important;
}

.board-desc-text {
    cursor: pointer;
    max-height: 42px;
    min-height: 42px;
    transition: max-height 0.2s ease-out;
    overflow: hidden;
    padding-right: 25px;
}

.board-card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    border-radius: 10px 10px 0 0;
}

.board-card-header.bg-gray-400 {
    background: linear-gradient(180deg, #eaf3ff 0%, #dce9fb 100%) !important;
    border-bottom: 1px solid rgba(118, 150, 198, 0.38);
}

.board-card-header.bg-success {
    background: linear-gradient(180deg, #1d3a6e 0%, #162d54 100%) !important;
    border-bottom: 1px solid rgba(107, 155, 225, 0.45);
}

.board-card-title {
    flex: 1;
    min-width: 0;
    color: #162d54;
    font-weight: 700;
    letter-spacing: 0.15px;
}

.board-card-header.bg-success .board-card-title {
    color: #ffffff;
}

.board-card-actions {
    display: flex;
    align-items: center;
}

.board-link-actions {
    margin-left: auto;
    display: flex;
    align-items: center;
}

.board-link-actions .board-link-btn + .board-link-btn {
    margin-left: 8px;
}

.board-action-buttons {
    display: flex;
    align-items: center;
}

.board-action-buttons .v-btn {
    margin: 0;
}

.board-action-buttons .board-action-btn {
    width: 24px;
    height: 24px;
    min-width: 24px;
}

.board-action-buttons .board-action-btn.update-action-btn {
    transform: translateX(3px);
}

.board-action-buttons .board-action-btn + .board-action-btn {
    margin-left: 12px;
}

.board-action-buttons .board-action-btn .v-btn__content {
    padding: 0;
}

.board-action-buttons .board-action-btn .v-icon {
    font-size: 14px;
}

.board-action-buttons .board-action-btn.trash-remove-btn .v-btn__content {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
}

.board-action-buttons .board-action-btn.trash-remove-btn .v-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    font-size: 14px;
    line-height: 1;
    margin: 0;
    vertical-align: middle;
}

.board-action-buttons .board-action-btn.trash-remove-btn .v-icon::before {
    display: block;
    line-height: 1;
    margin: 0;
    position: static;
    transform: translateY(0);
}

.board-action-buttons .board-action-btn.update-action-btn .v-btn__content {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
}

.board-action-buttons .board-action-btn.update-action-btn .v-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    font-size: 14px;
    line-height: 1;
    margin: 0;
    vertical-align: middle;
}

.board-action-buttons .board-action-btn.update-action-btn .v-icon::before {
    display: block;
    line-height: 1;
    margin: 0;
    position: static;
    transform: translateY(0);
}

.kbide-board-dialog .download-fab-btn .v-btn__content {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 0 !important;
}

.kbide-board-dialog .download-fab-btn .v-icon {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    margin: 0 !important;
    line-height: 1 !important;
}

.kbide-board-dialog .download-fab-btn .v-icon::before {
    transform: translateY(1px) !important;
}

.board-desc-text-more {
    transition: max-height 0.5s ease-in;
    max-height: 200px;
}

.board-desc-text-more > .board-desc-more {
    transform: rotate(180deg);
    -webkit-transform: rotate(180deg);
}

.board-desc-more {
    position: absolute;
    bottom: 80px;
    right: 15px;
    overflow: hidden;
    transition-duration: 0.8s;
    transition-property: transform;
    pointer-events: none;
}

.board-desc-icon {
    margin-left: 5px;
}

.board-image {
    display: block;
    max-width: 100%;
    width: 100%;
    margin-left: auto;
    margin-right: auto;
    line-height: 0;
    height: 240px;
    object-fit: contain;
    filter: brightness(1.1) contrast(1.05) drop-shadow(0 4px 8px rgba(0, 0, 0, 0.9));
}

.selected-board-icon {
    top: 0;
    width: 130px;
    height: 130px;
    padding-top: 0px;
    padding-right: 0px;
    right: 0;
    position: absolute;
}

.corner-select {
    border-top: 130px solid rgba(0, 0, 0, 0.6);
    border-left: 130px solid transparent;
    height: 0px;
    width: 0px;
    position: absolute;
}

.corner-icon {
    position: absolute;
    right: 5px;
    top: 5px;
    z-index: 1;
    text-shadow: 1px 1px 5px #000;
}

.fade-enter-active, .fade-leave-active {
    transition: opacity .3s;
}

.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */
{
    opacity: 0;
}

/* ===== Dark mode overrides for board dialog ===== */
.kbide-dark-page .kbide-board-dialog .v-card {
    background: #101721 !important;
    border: 1px solid rgba(87, 117, 161, 0.32) !important;
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.6) !important;
    color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-board-dialog .board-dialog-title {
    color: #e8f0ff !important;
}

.kbide-dark-page .kbide-board-dialog .v-divider {
    border-color: rgba(87, 117, 161, 0.3) !important;
}

/* Search input */
.kbide-dark-page .kbide-board-dialog .search-board .v-label {
    color: #7a9cc4 !important;
}

.kbide-dark-page .kbide-board-dialog .search-board .v-input__slot {
    background: #182032 !important;
    border: 1px solid rgba(87, 117, 161, 0.35) !important;
}

.kbide-dark-page .kbide-board-dialog .search-board:hover .v-input__slot {
    background: #1e2d45 !important;
    border-color: rgba(109, 155, 215, 0.5) !important;
}

.kbide-dark-page .kbide-board-dialog .search-board.v-input--is-focused .v-input__slot {
    background: #1a2840 !important;
    border-color: #4d8fd6 !important;
    box-shadow: 0 0 0 2px rgba(77, 143, 214, 0.25) !important;
}

.kbide-dark-page .kbide-board-dialog .search-board input {
    color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-board-dialog .search-board .v-input__prepend-outer .v-icon,
.kbide-dark-page .kbide-board-dialog .search-board .v-input__append-outer .v-icon,
.kbide-dark-page .kbide-board-dialog .search-board .v-input__append-inner .v-icon {
    color: #7a9cc4 !important;
}

/* Section subheaders (Recommended, Installed, Online available) */
.kbide-dark-page .kbide-board-dialog .v-subheader,
.kbide-dark-page .kbide-board-dialog h3 {
    color: #94b3d6 !important;
}

/* Board item cards (nested inside dialog) */
.kbide-dark-page .kbide-board-dialog .v-card .v-card {
    background: #182032 !important;
    border: 1px solid rgba(87, 117, 161, 0.22) !important;
}

.kbide-dark-page .kbide-board-dialog .v-card .v-card:hover {
    background: #1e2d45 !important;
    border-color: rgba(87, 117, 161, 0.4) !important;
}

.kbide-dark-page .kbide-board-dialog .v-card .v-card.elevation-8,
.kbide-dark-page .kbide-board-dialog .v-card .v-card.elevation-12 {
    background: #1a3050 !important;
    border-color: rgba(109, 168, 245, 0.5) !important;
    box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2) !important;
}

/* Board card header - unselected */
.kbide-dark-page .board-card-header.bg-gray-400 {
    background: linear-gradient(180deg, #1a2745 0%, #162038 100%) !important;
    border-bottom: 1px solid rgba(87, 117, 161, 0.35) !important;
}

.kbide-dark-page .board-card-title {
    color: #c8dbf4 !important;
}

/* Board description text */
.kbide-dark-page .kbide-board-dialog .board-desc-text {
    color: #94a3b8 !important;
}

/* Version text */
.kbide-dark-page .kbide-board-dialog .v-card__actions strong {
    color: #94b3d6 !important;
}

/* text-info-status */
.kbide-dark-page .kbide-board-dialog .text-info-status {
    background-color: #182032 !important;
    color: #94b3d6 !important;
}

/* Divider inside board cards */
.kbide-dark-page .kbide-board-dialog .v-card .v-card .v-divider {
    border-color: rgba(87, 117, 161, 0.25) !important;
}

/* Dropdown menu (order by) */
.kbide-dark-page .kbide-board-dialog .v-menu__content {
    background: #1a2745 !important;
    border: 1px solid rgba(87, 117, 161, 0.32) !important;
}

.kbide-dark-page .kbide-board-dialog .v-menu__content .v-list__tile__title {
    color: #d8e3f4 !important;
}

.kbide-dark-page .kbide-board-dialog .v-menu__content .v-list {
    background: transparent !important;
}

/* Disabled action buttons (dark variant) */
.kbide-dark-page .kbide-board-dialog .board-dialog-actions .v-btn.btn-gray-400,
.kbide-dark-page .kbide-board-dialog .board-dialog-actions .v-btn.v-btn--disabled {
    background: #1e2d3f !important;
    border-color: rgba(87, 117, 161, 0.3) !important;
    color: #4a6080 !important;
    box-shadow: none !important;
    text-shadow: none !important;
}
</style>
