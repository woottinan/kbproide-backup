<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
  <div>
    <v-tooltip bottom>
      <v-btn
        id="kbide-tour-example-btn"
        color="primary darken-2"
        slot="activator"
        icon
        @click="exampleDialog = !exampleDialog"
      >
        <v-icon dark>fa-code</v-icon>
      </v-btn>
      <span>Examples & tutorials</span>
    </v-tooltip>
    <v-dialog
      v-model="exampleDialog"
      max-width="70%"
      max-height="80%"
      scrollable
      persistent
      content-class="kbide-example-dialog"
    >
      <v-card>
        <v-card-title>
          <span class="headline example-dialog-title"
            >Examples & Tutorials</span
          >
          <v-spacer class="hidden-xs-only"></v-spacer>
        </v-card-title>
        <v-divider></v-divider>
        <smooth-scrollbar>
          <v-card-text>
            <v-subheader class="title"> Platform Examples </v-subheader>

            <div>
              <tree-menu
                :nodes="platformExample"
                v-on:open="openExample"
              ></tree-menu>
            </div>

            <v-divider></v-divider>

            <v-subheader class="title"> Board Examples </v-subheader>
            <div>
              <tree-menu
                :nodes="boardExample"
                v-on:open="openExample"
              ></tree-menu>
            </div>

            <v-divider></v-divider>

            <v-subheader class="title"> Plugin Examples </v-subheader>
            <div>
              <tree-menu2
                :nodes="pluginInfo"
                v-on:open="openExample"
              ></tree-menu2>
            </div>
          </v-card-text>
        </smooth-scrollbar>
        <v-card-actions class="example-dialog-actions">
          <v-spacer></v-spacer>
          <v-btn
            class="example-close-btn"
            flat
            @click.native="exampleDialog = false"
            >Close</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const electron = require("electron");
import util from "@/engine/utils";
import TreeMenu from "@/engine/views/widgets/list/TreeMenu";
import TreeMenu2 from "@/engine/views/widgets/list/TreeMenu2";
let mother = null;
const { promises: fs } = require("fs");
export default {
  name: "example-dialog",
  components: {
    "tree-menu": TreeMenu,
    "tree-menu2": TreeMenu2,
  },
  data() {
    return {
      exampleDialog: false,
      searchText: "",
      platformExample: [],
      boardExample: [],
      pluginInfo: this.$global.plugin.pluginInfo.categories,
    };
  },
  created() {
    mother = this;
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (this.exampleDialog === true) {
          console.log(
            "---------> Do something when detect escape / Example & Tutorial"
          );
          this.exampleDialog = false;
        }
      }
    });
  },
  mounted() {},
  methods: {
    createMenu: async function (root, dir) {
      let res = [];
      try {
        let fullPath = `${root}/${dir}`;
        let existing = await fs.access(fullPath);
        let examples = await fs.readdir(fullPath);
        if (
          examples.find(
            (el) =>
              el.endsWith(".md") || el.endsWith(".ino") || el.endsWith(".bly")
          )
        ) {
          return examples;
        } else {
          for (let i in examples) {
            let name = examples[i];
            let fullDir = `${fullPath}/${name}`;
            let isDirectory = await fs.stat(fullDir);
            if (isDirectory.isDirectory()) {
              let rRes = await mother.createMenu(fullPath, name);
              res.push({
                title: name,
                dir: fullDir,
                examples: rRes,
              });
            }
          }
        }
        return res;
      } catch (e) {
        return res;
      }
    },
    listPlatformExample: async function () {
      let platformExampleDir = `${util.platformDir}/${this.$global.board.board_info.platform}`;
      return await this.createMenu(platformExampleDir, "examples");
    },
    listBoardExample: async function () {
      let boardExampleDir = `${util.boardDir}/${this.$global.board.board_info.name}`;
      return await this.createMenu(boardExampleDir, "examples");
    },
    openExample(type, file) {
      let mode = type === "block" ? "1" : "3";
      const boardName =
        this.$global &&
        this.$global.board &&
        this.$global.board.board_info &&
        this.$global.board.board_info.name
          ? this.$global.board.board_info.name
          : "";
      const targetUrl = `${
        document.location.href.split("?")[0]
      }?persistence=false&mode=${mode}&file=${encodeURIComponent(file)}&board=${encodeURIComponent(boardName)}`;
      if (electron && electron.ipcRenderer) {
        electron.ipcRenderer.send("open-example-window", {
          url: targetUrl,
          width: 800,
          height: 600,
        });
      } else {
        window.open(targetUrl, "_blank");
      }
      //--tracking--//
      //this.$track.event("examples", "open",
      //                  {evLabel: exampleInfo + "_code", evValue: 1, clientID: this.$track.clientID}).
      //catch(err => { console.log(err);});
    },
  },
  watch: {
    exampleDialog: async function (value) {
      if (value) {
        this.pluginInfo = this.$global.plugin.pluginInfo.categories;
        this.platformExample = await this.listPlatformExample();
        this.boardExample = await this.listBoardExample();
      }
    },
  },
};
</script>
<style lang="stylus">
@import "../../../theme/component-design.styl"

.kbide-example-dialog > .v-card
  background #ffffff !important
  border 1px solid rgba(126, 168, 220, 0.34)
  border-radius 12px !important
  box-shadow 0 14px 34px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important
  color #1f2937 !important

.kbide-example-dialog > .v-card > .v-card__title,
.kbide-example-dialog > .v-card > .v-card__text,
.kbide-example-dialog > .v-card > .v-card__actions
  background transparent !important

.kbide-example-dialog .example-dialog-title
  color #162d54 !important
  font-weight 700
  letter-spacing 0.2px

.kbide-example-dialog > .v-card > .v-divider
  border-color rgba(153, 188, 230, 0.28) !important

.kbide-example-dialog .v-subheader.title
  color #2b4a78 !important
  font-weight 700
  letter-spacing 0.15px

.kbide-example-dialog .v-list__tile
  border-radius 8px
  margin 2px 6px
  transition background-color .15s ease, box-shadow .15s ease

.kbide-example-dialog .v-list__tile:hover
  background rgba(141, 181, 233, 0.14)
  box-shadow inset 0 0 0 1px rgba(156, 195, 245, 0.2)

.kbide-example-dialog .v-list__group__items
  background-color #edf4ff
  border-radius 8px
  padding-left 20px

.kbide-example-dialog .example-dialog-actions
  padding 10px 12px 12px !important

.kbide-example-dialog .example-dialog-actions .example-close-btn
  min-width 96px !important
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

.kbide-example-dialog .example-dialog-actions .example-close-btn:hover
  background #15315f !important
  border-color #2e548d !important

.kbide-example-dialog .example-dialog-actions .example-close-btn:focus
  box-shadow 0 0 0 2px rgba(109, 168, 245, 0.44), 0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28) !important

/* ===== Dark mode overrides for example dialog ===== */
.kbide-dark-page .kbide-example-dialog > .v-card
  background #101721 !important
  border 1px solid rgba(87, 117, 161, 0.32) !important
  box-shadow 0 14px 34px rgba(0, 0, 0, 0.6) !important
  color #d8e3f4 !important

.kbide-dark-page .kbide-example-dialog .example-dialog-title
  color #e8f0ff !important

.kbide-dark-page .kbide-example-dialog > .v-card > .v-divider,
.kbide-dark-page .kbide-example-dialog .v-divider
  border-color rgba(87, 117, 161, 0.3) !important

/* Section subheaders (Platform Examples, Board Examples, Plugin Examples) */
.kbide-dark-page .kbide-example-dialog .v-subheader.title
  color #7ab2e8 !important

/* List items */
.kbide-dark-page .kbide-example-dialog .v-list
  background transparent !important

.kbide-dark-page .kbide-example-dialog .v-list__tile
  border-radius 8px

.kbide-dark-page .kbide-example-dialog .v-list__tile:hover,
.kbide-dark-page .kbide-example-dialog .v-list__tile--link:hover,
.kbide-dark-page .kbide-example-dialog .v-list__tile--highlighted,
.kbide-dark-page .kbide-example-dialog .v-list__group__header:hover
  background rgba(87, 117, 161, 0.15) !important
  box-shadow inset 0 0 0 1px rgba(87, 117, 161, 0.25) !important

/* Inner tile inside group header must NOT get its own hover/ripple — looks like a ghost button */
.kbide-dark-page .kbide-example-dialog .v-list__group__header .v-list__tile--link:hover,
.kbide-dark-page .kbide-example-dialog .v-list__group__header .v-list__tile:hover
  background transparent !important
  box-shadow none !important

.kbide-dark-page .kbide-example-dialog .v-list__group__header .v-ripple__container
  display none !important

.kbide-dark-page .kbide-example-dialog .v-list__group--active::before,
.kbide-dark-page .kbide-example-dialog .v-list__group--active::after
  background rgba(87, 117, 161, 0.12) !important

.kbide-dark-page .kbide-example-dialog .v-list__group__items
  background-color rgba(24, 32, 50, 0.8) !important

.kbide-dark-page .kbide-example-dialog .v-list__tile__title
  color #d8e3f4 !important

.kbide-dark-page .kbide-example-dialog .v-list__tile__sub-title
  color #7a9cc4 !important

.kbide-dark-page .kbide-example-dialog .v-list__group__header .v-list__tile__title
  color #c8dbf4 !important

.kbide-dark-page .kbide-example-dialog .v-list__group__header .v-icon
  color #7a9cc4 !important

/* Expansion panel (sub-items) */
.kbide-dark-page .kbide-example-dialog .v-expansion-panel
  background #131e30 !important
  box-shadow none !important
  border 1px solid rgba(87, 117, 161, 0.2) !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__container
  background #131e30 !important
  border-top 1px solid rgba(87, 117, 161, 0.18) !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__header
  background #182032 !important
  color #d8e3f4 !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__header:hover
  background #1e2d45 !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__header .v-icon
  color #7a9cc4 !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__body
  background #101721 !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__body .v-card
  background #131e30 !important
  border none !important
  box-shadow none !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__body .v-card__text
  color #94a3b8 !important
  background #131e30 !important

/* Row text inside expansion header */
.kbide-dark-page .kbide-example-dialog .v-expansion-panel__header .v-icon.fa-play
  color #7a9cc4 !important

.kbide-dark-page .kbide-example-dialog .v-expansion-panel__header .v-layout
  color #d8e3f4 !important

/* Dividers between rows */
.kbide-dark-page .kbide-example-dialog .v-expansion-panel__container + .v-expansion-panel__container
  border-top 1px solid rgba(87, 117, 161, 0.18) !important
</style>
