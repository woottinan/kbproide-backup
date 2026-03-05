<template>
  <multipane
    class="vertical-panes-editor"
    layout="vertical"
    @paneResizeStop="onResizePanel"
    fill-height
  >
    <!-- editor -->
    <div
      class="pane"
      :style="[
        $global.editor.mode == 1
          ? { width: '100%', height: '100%' }
          : $global.editor.mode == 2
          ? { minWidth: '500px', width: '75%' }
          : { width: '0px' },
      ]"
    >
      <div
        id="blocklyDiv"
        style="position: absolute; top: 0; left: 0; right: 0; bottom: 0"
      ></div>

      <xml id="toolbox" ref="toolbox" style="display: none">
        <category name="Basic" colour="160" icon="/static/icons/SVG/c1.svg">
          <block type="basic_led16x8"></block>
        </category>
      </xml>

      <!-- Variable Dialog -->
      <v-dialog v-model="variableDialog" persistent max-width="600px">
        <v-card>
          <v-card-title>
            <span class="headline">{{ variableMessage }}</span>
          </v-card-title>
          <v-card-text>
            <v-container grid-list-md>
              <v-flex xs12>
                <v-text-field
                  v-model="variable_name"
                  label="Variable name"
                  required
                  clearable
                  counter
                  maxlength="32"
                  :rules="[variable_name_validator]"
                />
              </v-flex>
            </v-container>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn
              color="blue darken-1"
              flat
              @click="
                variableDialog = false;
                $nextTick(() => applyCategoryColorsProxy());
              "
            >
              Close
            </v-btn>

            <v-btn
              color="blue darken-1"
              flat
              :disabled="!validated"
              ref="variableOK"
              @click="variableDialog = false"
            >
              Save
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Music / TTS -->
      <v-dialog v-model="musicDialog" max-width="785px">
        <piano-dialog
          ref="musicNotes"
          @close="
            () => {
              musicDialog = false;
            }
          "
        />
      </v-dialog>
      <v-dialog v-model="ttsDialog" max-width="600px">
        <t-t-s-dialog
          ref="ttsWords"
          @close="
            () => {
              ttsDialog = false;
            }
          "
        />
      </v-dialog>
    </div>
    <!-- end editor -->

    <multipane-resizer v-if="$global.editor.mode == 2"></multipane-resizer>

    <!-- source code -->
    <div
      class="pane pane--code"
      :style="[
        $global.editor.mode == 1
          ? { width: '0px' }
          : $global.editor.mode == 2
          ? { flexGrow: 1 }
          : { width: '100%', height: '100%' },
      ]"
    >
      <!-- NOTE: comment cleaned (garbled encoding). -->
      <div
        v-if="$global.editor.mode >= 3"
        class="editor-tabs d-flex align-center"
      >
        <v-tabs
          v-model="activeTabIndex"
          dark
          slider-color="primary"
          show-arrows
          class="flex-grow-1"
        >
          <v-tab
            v-for="(f, i) in files"
            :key="f.id"
            class="px-3"
            @click.stop="switchTab(f.id, i)"
            :style="{ textTransform: 'none', letterSpacing: 'normal' }"
          >
            <v-icon small class="mr-2">fa-file-code-o</v-icon>
            <span class="mr-2" :style="{ textTransform: 'none' }">
              {{ (f.name || "").toLowerCase() }}<span v-if="f.dirty">* </span>
            </span>
            <v-btn icon small @click.stop="closeTabAndSpawnNew(f)">
              <v-icon small>fa-times</v-icon>
            </v-btn>
          </v-tab>
        </v-tabs>

        <!-- NOTE: comment cleaned (garbled encoding). -->
        <div class="tabs-actions-right d-flex align-center pl-2">
          <v-btn
            v-if="$global.editor.mode === 4"
            small
            color="primary"
            class="mr-2"
            title="Switch to Mode 1"
            @click="goMode1"
          >
            <v-icon left small>fa-arrow-left</v-icon>
            Mode 1
          </v-btn>
          <v-btn
            icon
            small
            class="tab-menu-btn"
            :ripple="false"
            @click.stop="actionsDialog = true"
          >
            <v-icon small>fa-ellipsis-v</v-icon>
          </v-btn>

          <v-dialog v-model="actionsDialog" max-width="360px">
            <v-card>
              <v-card-title class="headline py-2 px-3"
                >File actions</v-card-title
              >
              <v-divider></v-divider>

              <v-card-text class="py-4">
                <div class="kbide-dialog-actions">
                  <v-btn
                    block
                    class="mb-2"
                    color="success"
                    dark
                    @click="doAction('new')"
                  >
                    <v-icon left small>fa-plus</v-icon>
                    New Tab
                  </v-btn>

                  <v-btn
                    block
                    class="mb-2"
                    color="warning"
                    dark
                    :disabled="!activeFile"
                    @click="doAction('rename')"
                  >
                    <v-icon left small>fa-pencil</v-icon>
                    Rename
                  </v-btn>

                  <!-- Save All -->
                  <v-btn
                    block
                    class="mb-2"
                    color="info"
                    dark
                    @click="doAction('saveAll')"
                  >
                    <v-icon left small>fa-save</v-icon>
                    Save All
                  </v-btn>

                  <v-btn
                    block
                    class="mb-2"
                    color="error"
                    dark
                    @click="doAction('delete')"
                  >
                    <v-icon left small>fa-trash</v-icon>
                    Delete
                  </v-btn>
                </div>
              </v-card-text>

              <v-card-actions class="justify-end">
                <v-btn flat small @click="actionsDialog = false">Close</v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>

          <!-- New-File Dialog -->
          <v-dialog v-model="newFileDialog" max-width="420px">
            <v-card>
              <v-card-title class="headline py-2 px-3"
                >Create new .h</v-card-title
              >
              <v-divider></v-divider>
              <v-card-text>
                <v-text-field
                  v-model="newFileName"
                  label="Filename (A-Z a-z 0-9 and _ only)"
                  hint=".h file name only (no extension, no spaces)"
                  persistent-hint
                  clearable
                  counter="64"
                />
              </v-card-text>
              <v-card-actions class="justify-end">
                <v-btn flat small @click="newFileDialog = false">Cancel</v-btn>
                <v-btn
                  color="success"
                  dark
                  small
                  :disabled="!canCreateNewFile"
                  @click="confirmNewFile"
                >
                  Create
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>

          <!-- Rename-File Dialog -->
          <v-dialog v-model="renameFileDialog" max-width="420px">
            <v-card>
              <v-card-title class="headline py-2 px-3"
                >Rename file</v-card-title
              >
              <v-divider></v-divider>
              <v-card-text>
                <v-text-field
                  v-model="renameFileName"
                  label="New name (A-Z a-z 0-9 and _ only)"
                  :hint="
                    renameOldExt
                      ? 'Current extension: ' +
                        renameOldExt
                      : 'Use letters, digits, and underscore only. Name must be unique.'
                  "
                  persistent-hint
                  clearable
                  counter="64"
                />
              </v-card-text>
              <v-card-actions class="justify-end">
                <v-btn flat small @click="renameFileDialog = false"
                  >Cancel</v-btn
                >
                <v-btn
                  color="warning"
                  dark
                  small
                  :disabled="!canRenameFile"
                  @click="confirmRenameFile"
                >
                  Rename
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
        </div>
      </div>

      <!-- Block/Dual -->
      <MonacoEditor
        ref="cm"
        v-if="$global.editor.mode < 3"
        v-model="
          $global.editor.rawCodeMode
            ? $global.editor.rawCode
            : $global.editor.previewSourceCode
        "
        class="editor"
        language="cpp"
        theme="vs-dark"
        :options="editor_options"
      />
      <!-- Text -->
      <MonacoEditor
        ref="cm"
        v-else-if="$global.editor.mode == 3"
        :key="activeFileId"
        :value="activeFile ? activeFile.content : ''"
        class="editor"
        :language="activeFile ? activeFile.language : 'cpp'"
        theme="vs-dark"
        :options="editor_options"
        @change="onMonacoChange"
      />
    </div>
    <!-- end source -->
  </multipane>
</template>

<script>
import Vue from "vue";
const electron = require("electron");
const os = require("os");
var path = require("path");
const xmlParser = new DOMParser();
import { Multipane, MultipaneResizer } from "vue-multipane";
import Blockly from "vue-blockly";
import en from "vue-blockly/dist/msg/en";
import util from "@/engine/utils";
const fs = require("fs");
import plug from "@/engine/PluginManager";
import { applyCategoryColors } from "@/engine/components/editor/utils/categoryColors";

/* Polyfill: requestIdleCallback */
if (!window.requestIdleCallback) {
  window.requestIdleCallback = (cb) =>
    setTimeout(() => cb({ timeRemaining: () => 0, didTimeout: true }), 1);
}

/* NOTE: comment cleaned (garbled encoding). */
const DEFAULT_ARDUINO_TEMPLATE = `void setup() {
  // put your setup code here, to run once:

}

void loop() {
  // put your main code here, to run repeatedly:

}
`;

const htmlEntities = function (str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

const reformatCode = util.requireFunc(
  util.packageDir + "/kbide-package-clang-format/main"
);

/* ===== Block/Plugin render helpers ===== */
/* NOTE: comment cleaned (garbled encoding). */
const runPluginCode = function (src, BlocklyInstance) {
  const fn = new Function("Blockly", "console", src);
  return fn(BlocklyInstance, console);
};

const renderBlock = function (blocks, level = 1) {
  let res = "";
  if (blocks === undefined) return res;
  blocks.forEach((element) => {
    if (level === 1) {
      let insideBlock = element.blocks
        ? renderBlock(element.blocks, level + 1)
        : element.xml
        ? element.xml
        : "";
      let custom = element.custom ? `custom="${element.custom}" ` : "";
      res += `<category name="${element.name}" colour="${element.color}" ${custom}icon="${element.icon}">${insideBlock}</category>`;
    } else {
      if (typeof element === "string") {
        res += `<block type="${element}"></block>`;
      } else if (typeof element == "object" && element.xml) {
        res += element.xml;
      } else if (
        typeof element === "object" &&
        "type" in element &&
        element.type === "category"
      ) {
        let insideBlock = renderBlock(element.blocks, level + 1);
        let custom = element.custom ? `custom="${element.custom}" ` : "";
        res += `<category name="${element.name}" ${custom}icon="${element.icon}">${insideBlock}</category>`;
      } else if (typeof element === "object" && "mutation" in element) {
        let objKey = [];
        Object.keys(element.mutation).forEach((key) => {
          objKey.push(`${key}="${element.mutation[key]}"`);
        });
        res += `<mutation ${objKey.join(" ")}></mutation>`;
      } else if (typeof element === "object") {
        let insideBlock = renderBlock(element.blocks, level + 1);
        res += `<block type="${element.name}">${insideBlock}</block>`;
      }
    }
  });
  return res;
};

const loadAndRenderPluginsBlock = function (Blockly, boardInfo, pluginInfo) {
  let pluginName = " Plugins";
  let plugins = pluginInfo;
  let catStr = "";
  plugins.categories.forEach((cat) => {
    let pluginDirectory = cat.directory;
    let pluginBlockDirectory = `${pluginDirectory}/blocks`;
    if (Object.entries(cat.plugins).length === 0) return;
    let blockStr = "";
    Object.keys(cat.plugins).forEach((subPlugin) => {
      let blocks = cat.plugins[subPlugin].blocks;
      let dir = cat.plugins[subPlugin].dir;
      let file = cat.plugins[subPlugin].file;
      try {
        runPluginCode(fs.readFileSync(`${dir}/${file}`, "utf8"), Blockly);
        runPluginCode(
          fs.readFileSync(
            `${dir}/${file.replace("block", "generator")}`,
            "utf8"
          ),
          Blockly
        );
        if (fs.existsSync(`${dir}/msg/en.js`)) {
          runPluginCode(fs.readFileSync(`${dir}/msg/en.js`, "utf8"), Blockly);
        }
      } catch (e) {
        console.log(`Error : cannot load plugin block [${subPlugin}] => ` + e);
      }
      blocks.forEach((typeName) => {
        blockStr += `<block type="${typeName}"></block>`;
      });
    });
    if (fs.existsSync(`${pluginBlockDirectory}/config.js`)) {
      let blockConfig = util.requireFunc(`${pluginBlockDirectory}/config.js`);
      catStr += renderBlock(blockConfig);
    } else {
      let name = cat.category.name.en
        ? cat.category.name.en
        : cat.category.title;
      let color = cat.category.color;
      catStr += `<category name="${name}" colour="${color}">${blockStr}</category>`;
    }
  });
  return `<sep></sep><category name="${pluginName}" colour="290">${catStr}</category>`;
};

const mergeBlockConfig = function (blockConfig) {
  blockConfig.base_blocks.sort((a, b) => (a.index > b.index ? 1 : -1));
  blockConfig.blocks &&
    blockConfig.blocks.sort((a, b) => (a.index > b.index ? 1 : -1));
  for (let i in blockConfig.base_blocks) {
    let el = blockConfig.base_blocks[i];
    let name = el.name;
    let heritageBlock = blockConfig.blocks.find((sel) => sel.name === name);
    if (heritageBlock) {
      if (
        heritageBlock.blocks[0] &&
        heritageBlock.blocks[0].type === "category" &&
        el.blocks[0] &&
        el.blocks[0].type === "category"
      ) {
        let respSubmerge = mergeBlockConfig({
          base_blocks: el.blocks,
          blocks: heritageBlock.blocks,
        });
        el.blocks = respSubmerge.base_blocks;
        blockConfig.blocks = blockConfig.blocks.filter(
          (e) => e.name !== heritageBlock.name
        );
      } else if (heritageBlock.override === true) {
        blockConfig.base_blocks[i] = Object.assign({}, heritageBlock);
        blockConfig.blocks = blockConfig.blocks.filter(
          (e) => e.name !== heritageBlock.name
        );
      } else {
        let platformNonDuplicateBlocks = el.blocks.filter((item) => {
          try {
            let typename =
              typeof item === "string"
                ? item
                : xmlParser
                    .parseFromString(item.xml, "text/xml")
                    .getElementsByTagName("block")[0]
                    .getAttribute("type");
            let foundDuplication = heritageBlock.blocks.find((mItem) => {
              if (typeof mItem === "string") {
                return mItem === typename;
              } else {
                let parsed = xmlParser
                  .parseFromString(mItem.xml, "text/xml")
                  .getElementsByTagName("block");
                return parsed.length !== 0
                  ? parsed[0].getAttribute("type") === typename
                  : false;
              }
            });
            return foundDuplication === undefined;
          } catch (e) {
            return false;
          }
        });
        el.blocks = heritageBlock.blocks.concat(
          {
            xml: '<sep gap="20"></sep><label text="Platform Blocks" web-class="title"></label>',
          },
          platformNonDuplicateBlocks
        );
        blockConfig.blocks = blockConfig.blocks.filter(
          (e) => e.name !== heritageBlock.name
        );
      }
    }
  }
  let merged = [];
  while (blockConfig.base_blocks.length > 0 && blockConfig.blocks.length > 0) {
    let f1 = blockConfig.base_blocks[0];
    let f2 = blockConfig.blocks[0];
    if (!f2.index) f2.index = 0;
    if (f2.index < f1.index) merged.push(blockConfig.blocks.shift());
    else merged.push(blockConfig.base_blocks.shift());
  }
  if (blockConfig.base_blocks.length > 0)
    merged.push(...blockConfig.base_blocks);
  else if (blockConfig.blocks.length > 0) merged.push(...blockConfig.blocks);
  blockConfig.base_blocks = merged;
  blockConfig.blocks = [];
  return blockConfig;
};

const loadBlock = function (boardInfo) {
  let boardBlockFile = `${boardInfo.dir}/block/config.js`;
  let platformBlockFile = `${util.platformDir}/${boardInfo.platform}/block/config.js`;
  Object.keys(util.requireFunc.cache).map((file) => {
    if (file.endsWith("block\\config.js") || file.endsWith("block/config.js")) {
      delete util.requireFunc.cache[file];
    }
  });
  let platformBlocks = util.requireFunc(platformBlockFile);
  let boardBlocks = util.fs.existsSync(boardBlockFile)
    ? util.requireFunc(boardBlockFile)
    : {};
  let blockConfig = Object.assign(platformBlocks, boardBlocks);
  return mergeBlockConfig(blockConfig);
};

const initBlockly = function (boardInfo) {
  let platformName = boardInfo.platform;
  let blockyDir = `${boardInfo.dir}/block`;
  let platformBlockDir = `${util.platformDir}/${platformName}/block`;
  let platformBlockFile = util.fs
    .readdirSync(platformBlockDir)
    .map((obj) => `${platformBlockDir}/${obj}`);
  platformBlockFile.sort(function (a, b) {
    return a.length - b.length;
  });
  let blocklyFile = util.fs
    .readdirSync(blockyDir)
    .map((obj) => `${blockyDir}/${obj}`);
  blocklyFile.sort(function (a, b) {
    return a.length - b.length;
  });
  let blocks = platformBlockFile.concat(blocklyFile);
  blocks.forEach((element) => {
    if (element.includes("config.js")) return;
    try {
      let name = path.basename(element);
      if (name.startsWith("block") && name.endsWith("js")) {
        util.requireFunc(element)(Blockly);
        let generatorFile = name.replace("block", "generator");
        util.requireFunc(`${path.dirname(element)}/${generatorFile}`)(Blockly);
      }
    } catch (error) {
      console.log("load blockly error");
      console.log(error);
      console.log(element);
    }
  });
};

let myself;

export default {
  name: "editor",
  components: {
    Multipane,
    MultipaneResizer,
    MonacoEditor: () => import("vue-monaco"),
    VariableNamingDialog: () =>
      import("@/engine/views/dialog/VariableNamingDialog"),
    PianoDialog: () => import("@/engine/views/dialog/PianoDialog"),
    TTSDialog: () => import("@/engine/views/dialog/TTSDialog"),
  },
  data() {
    return {
      codegen: null,
      alertErrors: "",
      compileStep: 1,
      compileDialog: false,
      failed: false,
      stepResult: {
        1: { result: true, msg: "" },
        2: { result: true, msg: "" },
        3: { result: true, msg: "" },
      },
      workspace: null,
      toolbox: null,
      editor_options: this.$global.editor.editor_options,

      variableDialog: false,
      variable_name: "",
      variableMessage: "Variable Name",
      validated: false,
      variable_name_validator: (value) => {
        const pattern =
          /^([A-Za-z_\u0E00-\u0E7F])([A-Za-z0-9_\u0E00-\u0E7F]*)$/;
        this.validated = pattern.test(String(value || ""));
        if (value == null || value === "") this.validated = false;
        return this.validated || "Invalid variable name";
      },

      musicDialog: false,
      ttsDialog: false,

      actionsDialog: false,
      newFileDialog: false,
      newFileName: "",

      renameFileDialog: false,
      renameFileName: "",
      renameOldExt: "",
      renameTargetId: null,

      themeColors: [
        { name: "blue", color: "#2196f3" },
        { name: "lightBlue", color: "#03a9f4" },
        { name: "teal", color: "#009688" },
        { name: "red", color: "#f44336" },
        { name: "orange", color: "#ff9800" },
        { name: "purple", color: "#9c27b0" },
        { name: "indigo", color: "#3f51b5" },
        { name: "cyan", color: "#00bcd4" },
        { name: "pink", color: "#e91e63" },
        { name: "green", color: "#4caf50" },
        { name: "grey", color: "#9e9e9e" },
      ],
      lightThemeArray: ["red", "purple", "indigo", "pink"],
      darkThemeArray: ["blue", "lightBlue", "teal", "orange", "cyan", "green"],

      /* Tabs state */
      files: [], // [{id,name,language,content,dirty,isMain,filePath?}]
      activeFileId: null,
      activeTabIndex: 0,
      _syncHeadersTimer: null,
      _workspaceSyncTimer: null,
      _previewSyncTimer: null,
      _autoDisableQueued: false,
      _categoryColorTimer: null,
      _categoryColorRaf: null,
      _skipCategoryColorUntil: 0,
      _mutatorOpen: false,
      _pendingWorkspaceSyncAfterMutator: false,
      _suppressHeavyUntil: 0,
      _programmaticEditorUpdate: 0,
      _programmaticEditorValue: "",
      _ignoreMonacoUntil: 0,
      _bulkWorkspaceLoad: false,
    };
  },

  computed: {
    activeFile() {
      return this.files.find((f) => f.id === this.activeFileId) || null;
    },
    editorDark() {
      return !!this.$global.setting.editorDark;
    },
    canCreateNewFile() {
      const n = (this.newFileName || "").trim();
      if (!n) return false;
      const toHeader = this.sanitizeHeaderName(n);
      if (!toHeader) return false;
      const dup = this.files.some(
        (f) => f.name.toLowerCase() === toHeader.toLowerCase()
      );
      return !dup;
    },
    canRenameFile() {
      const base = (this.renameFileName || "").trim();
      if (!/^[A-Za-z0-9]+$/.test(base)) return false;
      const newFull = base + (this.renameOldExt || "");
      const dup = this.files.some(
        (f) =>
          f.id !== this.renameTargetId &&
          f.name.toLowerCase() === newFull.toLowerCase()
      );
      return !dup;
    },
  },

  created() {
    myself = this;

    this.$global.$on("text-tabs-init", this.initTextTabs);
    this._monacoRelayout = () => {
      const ed = this.getCm();
      if (ed && typeof ed.layout === "function") ed.layout();
    };
    this.$global.$on("monaco-relayout", this._monacoRelayout);

    this.$global.$on("editor-set-dark", this.applyEditorDark);

    // NOTE: comment cleaned (garbled encoding).
    this.$global.$on("save-active-tab", this.saveActiveTab);
    this.$global.$on("save-active-tab-as", this.saveActiveTabAs);
    this.$global.$on("save-all-tabs", this.saveAllTabs);

    // NOTE: comment cleaned (garbled encoding).
    this.$global.$on("compile-begin", this._syncHeaderTabsIntoBoardInclude);

    // NOTE: comment cleaned (garbled encoding).
    const ipc = electron.ipcRenderer;

    // NOTE: comment cleaned (garbled encoding).
    this._onOpenCodeFile = async (_evt, payload) => {
      try {
        if (this.$global.editor.mode !== 3) return;
        if (!payload || !payload.filePath) return;
        if (!this.isArduinoLikeExt(payload.filePath)) return;

        if (!this.files || this.files.length === 0) this.initTextTabs();
        this.addTabFromOpenedFile(
          {
            filePath: payload.filePath,
            content: payload.content,
          },
          {
            activate: true,
            syncHeader: false,
            saveSession: true,
          }
        );
      } catch (e) {
        console.log("open-code-file handler error:", e);
      }
    };
    ipc.on("open-code-file", this._onOpenCodeFile);

    this._onTabsOpenFiles = async (payloads) => {
      try {
        if (this.$global.editor.mode !== 3) return;
        const list = Array.isArray(payloads) ? payloads : [payloads];
        if (!this.files || this.files.length === 0) this.initTextTabs();

        const queue = list.filter(
          (p) => p && p.filePath && this.isArduinoLikeExt(p.filePath)
        );

        queue.forEach((p, i) => {
          const isLast = i === queue.length - 1;
          this.addTabFromOpenedFile(p, {
            activate: isLast,
            syncHeader: false,
            saveSession: false,
          });
        });

        if (queue.length) this._saveSessionSoon();
      } catch (e) {
        console.log("text-tabs-open-files handler error:", e);
      }
    };
    this.$global.$on("text-tabs-open-files", this._onTabsOpenFiles);

    // NOTE: comment cleaned (garbled encoding).
    this._ipcHandlers = {
      "edit-undo": () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "Z".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm) cm.trigger("keyboard", "undo", null);
        }
      },
      "edit-redo": () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "Y".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm) cm.trigger("keyboard", "redo", null);
        }
      },
      "edit-cut": async () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "X".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm) {
            const model = cm.getModel();
            const sel = cm.getSelection();
            const text = model && sel ? model.getValueInRange(sel) : "";
            if (text) {
              try {
                await navigator.clipboard.writeText(text);
              } catch (_) {
                electron.clipboard.writeText(text || "");
              }
            }
            if (sel) cm.executeEdits("cut", [{ range: sel, text: "" }]);
          }
        }
      },
      "edit-copy": async () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "C".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm) {
            const model = cm.getModel();
            const sel = cm.getSelection();
            const text = model && sel ? model.getValueInRange(sel) : "";
            if (text) {
              try {
                await navigator.clipboard.writeText(text);
              } catch (_) {
                electron.clipboard.writeText(text || "");
              }
            }
          }
        }
      },
      "edit-paste": async () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "V".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm) {
            let text = "";
            try {
              text = await navigator.clipboard.readText();
            } catch (_) {
              text = electron.clipboard.readText() || "";
            }
            if (text) cm.trigger("keyboard", "type", { text });
          }
        }
      },
      "edit-find": () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "F".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm) cm.trigger("keyboard", "actions.find");
        }
      },
      "edit-replace": () => {
        if (this.$global.editor.mode < 3) {
          Blockly.onKeyDown_({
            keyCode: "H".charCodeAt(0),
            ctrlKey: true,
            target: { type: "none" },
          });
        } else {
          const cm = this.getCm();
          if (cm)
            cm.trigger("keyboard", "editor.action.startFindReplaceAction");
        }
      },
      "clang-format": () => {
        this.clangFormat();
      },
    };
    Object.entries(this._ipcHandlers).forEach(([ch, fn]) => ipc.on(ch, fn));
  },

  mounted() {
    /* Monaco config */
    this.$global.editor.editor_options.readOnly = this.$global.editor.mode < 3;
    this.$global.$on("editor-diagnostics", this.onEditorDiagnostics);

    // sync dark state
    this.applyEditorDark(!!this.$global.setting.editorDark);

    Blockly.Msg = Object.assign(en, Blockly.Msg);
    Blockly.Msg = Blockly.Msg();
    Blockly.utils.getMessageArray_ = function () {
      return Blockly.Msg;
    };

    // NOTE: comment cleaned (garbled encoding).
    this.toolbox = document.getElementById("toolbox");
    this.workspace = Blockly.inject("blocklyDiv", {
      toolbox: this.toolbox,
      grid: { spacing: 25, length: 3, colour: "#ccc", snap: true },
      media: "./static/blockly/media/",
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1,
        maxScale: 2,
        minScale: 0.3,
        scaleSpeed: 1.07,
      },
    });
    // NOTE: comment cleaned (garbled encoding).
    this._shadowUndoFixer = (e) => {
      if (!e) return;
      if (!this._isMainWorkspaceEvent(e)) return;
      if (this._mutatorOpen) return;
      const types = [
        Blockly.Events.UNDO,
        Blockly.Events.REDO,
      ];
      if (!types.includes(e.type)) return;

      // NOTE: comment cleaned (garbled encoding).
      if (e.type === Blockly.Events.UNDO || e.type === Blockly.Events.REDO) {
        const blk = e.blockId ? this.workspace.getBlockById(e.blockId) : null;
        this.$nextTick(() => {
          if (blk) this._refreshDisabledShadows(blk);
          else this._refreshDisabledShadowsAll();
        });
      }
    };
    this.workspace.addChangeListener(this._shadowUndoFixer);

    const toolboxEl = document.querySelector(".blocklyToolboxDiv");
    if (toolboxEl) {
      // NOTE: comment cleaned (garbled encoding).
      this._toolboxEl = toolboxEl;
      this._toolboxClickHandler = () =>
        this.scheduleApplyCategoryColors({
          type: Blockly.Events.UI,
          element: "click",
        });
      toolboxEl.addEventListener("click", this._toolboxClickHandler);

      this.toolboxObserver = new MutationObserver(() =>
        this.scheduleApplyCategoryColors()
      );
      this.toolboxObserver.observe(toolboxEl, {
        childList: true,
        subtree: true,
      });
    }

    this._workspaceUIHandler = (event) => {
      if (!event) return;
      if (event.type !== Blockly.Events.UI) return;
      const isMutatorToggle = event.element === "mutatorOpen";
      if (!isMutatorToggle && !this._isMainWorkspaceEvent(event)) return;

      if (isMutatorToggle) {
        const isOpen =
          event.newValue === true ||
          event.newValue === "true" ||
          event.newValue === 1 ||
          event.newValue === "1";
        const isClose =
          event.newValue === false ||
          event.newValue === "false" ||
          event.newValue === 0 ||
          event.newValue === "0";

        if (isOpen) {
          this._setMutatorOpen(true);
        } else if (isClose) {
          this._setMutatorOpen(false);
        }
      }
      this.scheduleApplyCategoryColors(event);
    };
    this.workspace.addChangeListener(this._workspaceUIHandler);

    this._blocklyMouseDownHandler = (ev) => {
      try {
        const target = ev && ev.target;
        if (!target || !target.closest) return;
        if (target.closest(".blocklyIconGroup")) {
          this._suppressHeavyUntil = Date.now() + 700;
          this._pendingWorkspaceSyncAfterMutator = true;
        }
      } catch (_) {
        // Ignore read failures from editor.getValue() guard path.
      }
    };
    const blocklyDiv = document.getElementById("blocklyDiv");
    if (blocklyDiv) {
      this._blocklyDivEl = blocklyDiv;
      blocklyDiv.addEventListener(
        "mousedown",
        this._blocklyMouseDownHandler,
        true
      );
    }

    this.workspace.addChangeListener(this.updatecode);
    this._patchMutatorVisibilityHook();
    this._patchMutatorRuntimeThrottle();
    Blockly.svgResize(this.workspace);
    this.workspace.scrollCenter();
    this.registerWorkspaceListener();

    /* blockly prompts/music/tts */
    const self = this;
    Blockly.prompt = function (message, defaultValue, callback) {
      self.variable_name = defaultValue || "";
      self.variableMessage = message || "Variable Name";
      self.$refs.variableOK.$on("click", function () {
        let new_val = self.variable_name;
        if (new_val && new_val !== "" && self.validated) callback(new_val);
        else callback(null);
        self.$refs.variableOK.$off("click");
        self.variableDialog = false;
      });
      self.variableDialog = true;
    };
    Blockly.music = function (notes, cb) {
      if (notes) {
        self.$refs.musicNotes.tags = notes
          .split(",")
          .map((el) => ({ text: el }));
      }
      self.$refs.musicNotes.$on("result", function (n) {
        self.musicDialog = false;
        self.$refs.musicNotes.$off("result");
        cb(n);
      });
      self.musicDialog = true;
    };
    Blockly.tts = function (words, cb) {
      if (words) {
        self.$refs.ttsWords.tags = words.split(" ").map((el) => ({ text: el }));
      }
      self.$refs.ttsWords.$on("result", function (n) {
        self.ttsDialog = false;
        self.$refs.ttsWords.$off("result");
        cb(n);
      });
      self.ttsDialog = true;
    };

    this.$global.$on("theme-change", this.onThemeChange);
    this.$global.$on("panel-resize", this.onResizePanel);
    this.$global.$on("board-change", this.onBoardChange);

    // NOTE: comment cleaned (garbled encoding).
    this.workspace.updateToolbox(this.toolbox);
    this.$global.$on("editor-mode-change", this.onEditorModeChange);
    this.$global.$on("editor-theme-change", this.onEditorThemeChange);
    this.$global.$on("editor-fontsize-change", this.onEditorFontsizeChange);
    this.$global.$on("compile-begin", this.clearError);
    this.$global.$on("compile-error", this.addError);

    if (Vue.prototype.$vuetify.theme.primary === "") {
      Vue.prototype.$vuetify.theme.primary = "#009688";
    }

    if (!this.$global.setting.editorDark) {
      const theme = this.$vuetify.theme.primary;
      const lighter = util.ui.colorLuminance(theme, 0.2);
      const el = document.body.getElementsByClassName("blocklyToolboxDiv")[0];
      if (el) el.style.backgroundColor = lighter;
    }

    // render block + editor
    const bi =
      (this.$global && this.$global.board && this.$global.board.board_info) ||
      null;
    if (bi && bi.platform && bi.dir) {
      this.onBoardChange(bi, true);
    } else {
      console.warn("[editor] board_info not ready; wait for board-change");
    }
    this.onEditorThemeChange(this.$global.editor.theme);
    this.onEditorFontsizeChange(this.$global.editor.fontSize);
    this.onEditorModeChange(this.$global.editor.mode, false);
    this.$global.editor.Blockly = Blockly;
    this.$global.editor.workspace = this.workspace;
    this.$global.editor.CodeMirror = null;
    this.$global.editor.Editor = this.getCm();

    this.detectTheme();

    if (this.$global.editor.mode >= 3) {
      this._restoreSessionIfAny().then((ok) => {
        if (!ok) {
          const opened = this._openLastMainIfAny(); // NOTE: comment cleaned (garbled encoding).
          if (!opened) this.initTextTabs(); // NOTE: comment cleaned (garbled encoding).
        }
      });
    }

    // NOTE: comment cleaned (garbled encoding).
    this._boundBeforeUnload = this.onBeforeUnloadHandler.bind(this);
    window.addEventListener("beforeunload", this._boundBeforeUnload);
  },

  beforeDestroy() {
    try {
      if (this.__sessionTimer) {
        clearTimeout(this.__sessionTimer);
        this.__sessionTimer = null;
      }
      this._saveSessionNow();
    } catch (_) {}
    // NOTE: comment cleaned (garbled encoding).
    if (this._boundBeforeUnload) {
      window.removeEventListener("beforeunload", this._boundBeforeUnload);
      this._boundBeforeUnload = null;
    }

    this.$global.$off("editor-set-dark", this.applyEditorDark);
    this.$global.$off("text-tabs-init", this.initTextTabs);
    this.$global.$off("monaco-relayout", this._monacoRelayout);
    this.$global.$off("save-active-tab", this.saveActiveTab);
    this.$global.$off("save-active-tab-as", this.saveActiveTabAs);
    this.$global.$off("save-all-tabs", this.saveAllTabs);
    this.$global.$off("compile-begin", this._syncHeaderTabsIntoBoardInclude);
    this.$global.$off("theme-change", this.onThemeChange);
    this.$global.$off("panel-resize", this.onResizePanel);
    this.$global.$off("board-change", this.onBoardChange);
    this.$global.$off("editor-mode-change", this.onEditorModeChange);
    this.$global.$off("editor-theme-change", this.onEditorThemeChange);
    this.$global.$off("editor-fontsize-change", this.onEditorFontsizeChange);
    this.$global.$off("compile-error", this.addError);
    document.body.classList.remove("kbide-dark-page", "kbide-dark-toolbar");
    this.$global.$off("editor-diagnostics", this.onEditorDiagnostics);

    if (this.toolboxObserver) {
      this.toolboxObserver.disconnect();
      this.toolboxObserver = null;
    }
    if (this._toolboxEl && this._toolboxClickHandler) {
      this._toolboxEl.removeEventListener("click", this._toolboxClickHandler);
      this._toolboxEl = null;
      this._toolboxClickHandler = null;
    }
    if (this._blocklyDivEl && this._blocklyMouseDownHandler) {
      this._blocklyDivEl.removeEventListener(
        "mousedown",
        this._blocklyMouseDownHandler,
        true
      );
      this._blocklyDivEl = null;
      this._blocklyMouseDownHandler = null;
    }
    if (this.workspace && this._workspaceUIHandler) {
      try {
        this.workspace.removeChangeListener(this._workspaceUIHandler);
      } catch (_) {}
      this._workspaceUIHandler = null;
    }

    if (this._syncHeadersTimer) {
      clearTimeout(this._syncHeadersTimer);
      this._syncHeadersTimer = null;
    }
    if (this._workspaceSyncTimer) {
      clearTimeout(this._workspaceSyncTimer);
      this._workspaceSyncTimer = null;
    }
    if (this._previewSyncTimer) {
      clearTimeout(this._previewSyncTimer);
      this._previewSyncTimer = null;
    }
    if (this._categoryColorTimer) {
      clearTimeout(this._categoryColorTimer);
      this._categoryColorTimer = null;
    }
    if (this._categoryColorRaf) {
      try {
        window.cancelAnimationFrame(this._categoryColorRaf);
      } catch (_) {}
      this._categoryColorRaf = null;
    }
    this._autoDisableQueued = false;
    this._skipCategoryColorUntil = 0;
    this._mutatorOpen = false;
    this._pendingWorkspaceSyncAfterMutator = false;
    this._suppressHeavyUntil = 0;
    this._programmaticEditorUpdate = 0;

    const ipc = electron.ipcRenderer;
    if (this._ipcHandlers) {
      Object.entries(this._ipcHandlers).forEach(([ch, fn]) =>
        ipc.removeListener(ch, fn)
      );
      this._ipcHandlers = null;
    }

    if (this._onOpenCodeFile)
      ipc.removeListener("open-code-file", this._onOpenCodeFile);
    if (this._onTabsOpenFiles)
      this.$global.$off("text-tabs-open-files", this._onTabsOpenFiles);
  },

  methods: {
    _beginBulkWorkspaceLoad() {
      this._bulkWorkspaceLoad = true;
      this._suppressHeavyUntil = Date.now() + 2000;
    },
    _endBulkWorkspaceLoad() {
      this._bulkWorkspaceLoad = false;
      this._queueAutoDisable();
      this._queueWorkspaceSync(60);
      this.scheduleApplyCategoryColors();
    },
    _isHeaderTab(file) {
      return !!(file && /\.h(?:pp|xx)?$/i.test(String(file.name || "")));
    },
    syncHeadersSoon(reason = "edit") {
      clearTimeout(this._syncHeadersTimer);
      const hasDirtyHeader = (this.files || []).some(
        (f) => this._isHeaderTab(f) && f.dirty
      );
      if (!hasDirtyHeader) return;

      const delay = reason === "edit" ? 1200 : 300;
      this._syncHeadersTimer = setTimeout(() => {
        const run = () => this._syncHeaderTabsIntoBoardInclude();
        if (
          typeof window !== "undefined" &&
          typeof window.requestIdleCallback === "function"
        ) {
          window.requestIdleCallback(run, { timeout: 300 });
        } else {
          setTimeout(run, 0);
        }
      }, delay);
    },
    // NOTE: comment cleaned (garbled encoding).
    _tokenRangeAt(model, lineNumber, column) {
      const line = model.getLineContent(lineNumber) || "";
      const isWord = (c) => /[A-Za-z0-9_./-]/.test(c);
      let s = Math.max(1, column),
        e = Math.max(1, column);
      while (s > 1 && isWord(line[s - 2])) s--;
      while (e - 1 < line.length && isWord(line[e - 1])) e++;
      return { start: s, end: e };
    },

    // NOTE: comment cleaned (garbled encoding).
    _rangeFromMessage(model, lineNumber, msg) {
      try {
        const line = model.getLineContent(lineNumber) || "";
        const m = /['"`]([^'"`]+)['"`]/.exec(String(msg || ""));
        if (m && m[1]) {
          const token = m[1];
          const idx = line.indexOf(token);
          if (idx >= 0) return { start: idx + 1, end: idx + 1 + token.length };
        }
      } catch (_) {}
      return null;
    },
    goMode1() {
      try {
        // NOTE: comment cleaned (garbled encoding).
        this.$global.editor.mode = 1;

        // NOTE: comment cleaned (garbled encoding).
        // NOTE: comment cleaned (garbled encoding).
        this.$global.$emit("editor-mode-change", 1, false);

        // NOTE: comment cleaned (garbled encoding).
        this.$nextTick(() => {
          const ed = this.getCm && this.getCm();
          if (ed && ed.layout) ed.layout();
          this.onResizePanel && this.onResizePanel();
        });
      } catch (e) {
        console.warn("goMode1 error:", e);
      }
    },

    _rangeForInclude(line) {
      try {
        const text = String(line || "");
        const m = /^\s*#\s*include\s*(?:<([^>]+)>|"([^"]+)")/.exec(text);
        if (!m) return null;
        const token = m[1] || m[2]; // NOTE: comment cleaned (garbled encoding).
        const idx = text.indexOf(token);
        if (idx < 0) return null;
        // NOTE: comment cleaned (garbled encoding).
        return { start: idx + 1, end: idx + 1 + token.length };
      } catch (_) {
        return null;
      }
    },

    _findIncludeLineForHeader(model, headerPathOrName) {
      if (!model) return null;
      var header = String(headerPathOrName || "").replace(/\\/g, "/");
      var base = header.split("/").pop(); // NOTE: comment cleaned (garbled encoding).
      // NOTE: comment cleaned (garbled encoding).
      var esc = function (s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      };
      var re = new RegExp(
        '^\\s*#\\s*include\\s*(?:<|")(?:lib/)?(?:.+/)?' +
          esc(base) +
          '(?:>|")\\s*$',
        "i"
      );

      var lineCount = model.getLineCount();
      for (var ln = 1; ln <= lineCount; ln++) {
        var line = model.getLineContent(ln) || "";
        if (re.test(line)) return ln;
      }
      return null;
    },

    _getAllBoardDirs(anchorBoardInfo = null) {
      const dirs = new Set();
      const bi =
        anchorBoardInfo && anchorBoardInfo.dir
          ? anchorBoardInfo
          : (this.$global &&
              this.$global.board &&
              this.$global.board.board_info) ||
            null;

      if (bi && bi.dir) dirs.add(path.resolve(String(bi.dir)));

      // NOTE: comment cleaned (garbled encoding).
      try {
        const gb = this.$global && this.$global.board;
        const keys = [
          "boards",
          "board_list",
          "allBoards",
          "all_board_info",
          "installedBoards",
        ];
        keys.forEach((k) => {
          const arr = gb && gb[k];
          if (Array.isArray(arr)) {
            arr.forEach((b) => {
              const d =
                (b && (b.dir || (b.board_info && b.board_info.dir))) || null;
              if (d) dirs.add(path.resolve(String(d)));
            });
          }
        });
      } catch (_) {}

      // NOTE: comment cleaned (garbled encoding).
      try {
        if (bi && bi.dir) {
          const parent = path.dirname(bi.dir);
          fs.readdirSync(parent, { withFileTypes: true })
            .filter((ent) => ent && ent.isDirectory && ent.isDirectory())
            .forEach((ent) =>
              dirs.add(path.resolve(path.join(parent, ent.name)))
            );
        }
      } catch (_) {}

      // NOTE: comment cleaned (garbled encoding).
      const list = [];
      dirs.forEach((d) => {
        try {
          if (
            fs.existsSync(path.join(d, "include")) ||
            fs.existsSync(path.join(d, "block"))
          ) {
            list.push(d);
          }
        } catch (_) {}
      });
      return list;
    },
    // NOTE: comment cleaned (garbled encoding).
    _calcErrorRange(model, d) {
      const line = d.line || d.startLineNumber || 1;
      const col = d.column || d.col || d.startColumn || 1;
      const lineText = model.getLineContent(line) || "";
      const inc = this._rangeForInclude(lineText);
      if (inc) return { line, start: inc.start, end: inc.end };
      const r1 = this._rangeFromMessage(model, line, d.message || d.msg);
      if (r1) return { line, start: r1.start, end: r1.end };
      const r2 = this._tokenRangeAt(model, line, col);
      return { line, start: r2.start, end: r2.end };
    },
    onEditorDiagnostics(payload) {
      var ed = this.getCm && this.getCm();
      if (!window.monaco || !ed || !ed.getModel()) return;

      var model = ed.getModel();
      var activeName = (this.activeFile && this.activeFile.name) || "";
      var current = activeName.toLowerCase();

      // NOTE: comment cleaned (garbled encoding).
      var hasDiagArray =
        payload &&
        typeof payload === "object" &&
        Array.isArray(payload.diagnostics);
      var rawList = hasDiagArray
        ? payload.diagnostics
        : Array.isArray(payload)
        ? payload
        : typeof payload === "string"
        ? [payload]
        : payload && typeof payload.message === "string"
        ? [payload.message]
        : [];

      var markers = [];

      // NOTE: comment cleaned (garbled encoding).
      var parseLine = function (s) {
        var str = String(s || "").trim();
        if (
          !str ||
          /^In file included from /i.test(str) ||
          /\bnote:\b/i.test(str)
        )
          return null;

        var m =
          /((?:[A-Za-z]:)?[^:\n]*\.(?:ino|cpp|c|h|hpp|hxx)):(\d+):(\d+):/.exec(
            str
          );
        if (m) return { file: m[1], line: +m[2], column: +m[3], message: str };

        m = /((?:[A-Za-z]:)?[^:\n]*\.(?:ino|cpp|c|h|hpp|hxx)):(\d+):/.exec(str);
        if (m) return { file: m[1], line: +m[2], column: 1, message: str };

        m = /:(\d+):(\d+):/.exec(str);
        if (m) return { file: null, line: +m[1], column: +m[2], message: str };

        m = /(?:^|\s)(\d+):\s*error:/i.exec(str);
        if (m) return { file: null, line: +m[1], column: 1, message: str };

        return { file: null, line: 1, column: 1, message: str };
      };

      // NOTE: comment cleaned (garbled encoding).
      for (var i = 0; i < rawList.length; i++) {
        var item = rawList[i];
        var d = typeof item === "string" ? parseLine(item) : item;
        if (!d) continue;

        // NOTE: comment cleaned (garbled encoding).
        if (d.file) {
          var base = String(d.file).split(/[\\/]/).pop().toLowerCase();
          if (/\.(h|hpp|hxx)$/i.test(base) && current === "main.ino") {
            var ln = this._findIncludeLineForHeader(model, base);
            if (ln != null) {
              var lt = model.getLineContent(ln) || "";
              var inc = this._rangeForInclude(lt) || {
                start: 1,
                end: (lt || "").length + 1,
              };
              markers.push({
                startLineNumber: ln,
                startColumn: inc.start,
                endLineNumber: ln,
                endColumn: Math.max(inc.start + 1, inc.end),
                message: d.message || "",
                severity: monaco.MarkerSeverity.Error,
              });
              continue;
            }
          }
        }

        // NOTE: comment cleaned (garbled encoding).
        var showThisTab = (function () {
          if (!d.file) return current === "main.ino";
          var base = String(d.file).split(/[\\/]/).pop().toLowerCase();
          if (base === current) return true;
          return /^sketch.*\.cpp$/.test(base) && current === "main.ino";
        })();
        if (!showThisTab) continue;

        var r = this._calcErrorRange(model, d);
        markers.push({
          startLineNumber: r.line,
          startColumn: r.start,
          endLineNumber: r.line,
          endColumn: Math.max(r.start + 1, r.end),
          message: d.message || "",
          severity: monaco.MarkerSeverity.Error,
        });
      }

      monaco.editor.setModelMarkers(model, "kbide-compile", markers);

      if (markers.length) {
        var first = markers[0];
        var msgOnly = String(first.message || "").replace(/^\s*error:\s*/i, "");
        this.$global &&
          this.$global.$emit(
            "compile-error-banner",
            first.startLineNumber +
              ":" +
              first.startColumn +
              ": error: " +
              msgOnly
          );
      }
    },
    async chooseAndDeleteFileFromBoardLib() {
      try {
        const bi =
          (this.$global &&
            this.$global.board &&
            this.$global.board.board_info) ||
          null;
        if (!bi || !bi.dir) {
          alert(
            "Board directory is not available. Please select a board first."
          );
          return;
        }

        // NOTE: comment cleaned (garbled encoding).
        const includeLib = path.join(bi.dir, "include", "lib");

        // NOTE: comment cleaned (garbled encoding).
        const chosen = await this._showOpenDialogCompat(includeLib, {
          force: true,
        });
        const filePath = chosen || null;
        if (!filePath) {
          this._snackbar && this._snackbar("Canceled");
          return;
        }

        // NOTE: comment cleaned (garbled encoding).
        if (!this._isSubPath(includeLib, filePath)) {
          alert(
            'Please choose a file inside the board include/lib directory.'
          );
          return;
        }

        const ok = window.confirm(
          `Delete this file?\n${filePath}`
        );
        if (!ok) return;

        // NOTE: comment cleaned (garbled encoding).
        fs.unlinkSync(filePath);
        this._snackbar && this._snackbar(`Deleted ${path.basename(filePath)}`);

        // NOTE: comment cleaned (garbled encoding).
        const i = this.files.findIndex(
          (f) =>
            f.filePath && path.resolve(f.filePath) === path.resolve(filePath)
        );
        if (i >= 0) this.closeTab(this.files[i].id, { allowCloseMain: false });
      } catch (e) {
        alert(
          "Delete failed:\n" +
            (e && e.message ? e.message : e)
        );
      }
    },
    // NOTE: comment cleaned (garbled encoding).
    async _showOpenDialogCompat(defaultPath, opts = {}) {
      const ipc = electron.ipcRenderer;
      const options = {
        title: "Choose a file to delete",
        defaultPath,
        filters: [
          {
            name: "Headers/C++",
            extensions: ["h", "hpp", "hxx", "ino", "cpp", "c"],
          },
          { name: "All Files", extensions: ["*"] },
        ],
        properties: ["openFile"], // NOTE: comment cleaned (garbled encoding).
        forceUserInteraction: !!opts.force, // NOTE: comment cleaned (garbled encoding).
      };

      // NOTE: comment cleaned (garbled encoding).
      if (ipc && typeof ipc.invoke === "function") {
        try {
          const res = await ipc.invoke("kbide:show-open-dialog", options);
          if (!res) return null;
          if (typeof res === "string") return res || null;
          if (Array.isArray(res)) return res[0] || null;
          if (typeof res === "object")
            return res.canceled
              ? null
              : (res.filePaths && res.filePaths[0]) || null;
        } catch (_) {
          /* fallthrough */
        }
      }

      // NOTE: comment cleaned (garbled encoding).
      try {
        const rd = electron.remote && electron.remote.dialog;
        if (rd && typeof rd.showOpenDialog === "function") {
          const win = electron.remote.getCurrentWindow
            ? electron.remote.getCurrentWindow()
            : undefined;
          return await new Promise((resolve) => {
            try {
              rd.showOpenDialog(win, options, (filePaths) => {
                resolve((filePaths && filePaths[0]) || null);
              });
            } catch (e) {
              resolve(null);
            }
          });
        }
      } catch (_) {
        /* fallthrough */
      }

      // NOTE: comment cleaned (garbled encoding).
      if (ipc && typeof ipc.send === "function") {
        const reqId = `open-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`;
        const replyCh = `kbide:show-open-dialog:result:${reqId}`;
        return await new Promise((resolve) => {
          ipc.once(replyCh, (_e, res) => {
            if (!res) return resolve(null);
            if (typeof res === "string") return resolve(res || null);
            if (Array.isArray(res)) return resolve(res[0] || null);
            if (typeof res === "object")
              return resolve(
                res.canceled
                  ? null
                  : (res.filePaths && res.filePaths[0]) || null
              );
            resolve(null);
          });
          ipc.send("kbide:show-open-dialog", { options, reqId });
        });
      }

      return null;
    },

    _isSketchCpp(name) {
      const n = String(name || "").toLowerCase();
      // NOTE: comment cleaned (garbled encoding).
      return /^sketch.*\.cpp$/.test(n);
    },

    onBeforeUnloadHandler() {
      try {
        // NOTE: comment cleaned (garbled encoding).
        const ed = this.getCm && this.getCm();
        if (ed && this.activeFile && typeof ed.getValue === "function") {
          this.activeFile.content = ed.getValue();
        }
        // NOTE: comment cleaned (garbled encoding).
        this._syncHeaderTabsIntoBoardInclude();
        // NOTE: comment cleaned (garbled encoding).
        this._autoSaveMainIntoBoardLib({ force: true });
      } catch (e) {
        console.log("[beforeunload] autosave failed:", e);
      }
      // NOTE: comment cleaned (garbled encoding).
      this._saveSessionNow();
    },

    _getLastMainStorePath() {
      const ud = this._getUserDataDir();
      const boardName =
        (this.$global &&
          this.$global.board &&
          this.$global.board.board_info &&
          this.$global.board.board_info.name) ||
        "global";
      const dir = path.join(ud, "kbproide", "session");
      this.ensureDirSync(dir);
      return path.join(dir, `last-main-${boardName}.json`);
    },

    // NOTE: comment cleaned (garbled encoding).
    _rememberLastMainPath(p) {
      try {
        if (!p) return;
        const meta = { path: String(p), ts: Date.now() };
        fs.writeFileSync(
          this._getLastMainStorePath(),
          JSON.stringify(meta),
          "utf8"
        );
      } catch (_) {}
    },

    // NOTE: comment cleaned (garbled encoding).
    _openLastMainIfAny() {
      try {
        const metaPath = this._getLastMainStorePath();
        if (!fs.existsSync(metaPath)) return false;

        const data = JSON.parse(fs.readFileSync(metaPath, "utf8") || "{}");
        const fp = data && data.path;
        if (!fp || !fs.existsSync(fp)) return false;

        // NOTE: comment cleaned (garbled encoding).
        if (!this.files || this.files.length === 0) this.initTextTabs();

        const mainIdx = this.files.findIndex((f) => f.isMain);

        // NOTE: comment cleaned (garbled encoding).
        if (mainIdx >= 0) {
          const main = this.files[mainIdx];
          main.name = path.basename(fp);
          main.language = this.guessLanguageByExt(path.extname(fp));
          main.filePath = fp;
          main.content = "";
          main.__contentLoaded = false;
          main.__loadingContentPromise = null;
          main.dirty = false;
          this.switchTab(main.id, mainIdx);
        } else {
          // NOTE: comment cleaned (garbled encoding).
          this.addTabFromOpenedFile(
            { filePath: fp },
            { activate: true, syncHeader: false, saveSession: true }
          );
          const f = this.files.find(
            (x) => x.filePath && path.resolve(x.filePath) === path.resolve(fp)
          );
          if (f) f.isMain = true;
        }
        return true;
      } catch (_) {
        return false;
      }
    },

    _getMainTab() {
      // NOTE: comment cleaned (garbled encoding).
      var list = this.files || [];
      var main = list.find(function (f) {
        return f && f.isMain;
      });
      if (main) return main;

      // NOTE: comment cleaned (garbled encoding).
      main = list.find(function (f) {
        var n = f && f.name ? String(f.name).toLowerCase() : "";
        return n === "main.ino";
      });
      if (main) {
        main.isMain = true;
        return main;
      }

      // NOTE: comment cleaned (garbled encoding).
      if (!list || list.length === 0) {
        var id = "f_" + Math.random().toString(36).slice(2);
        var start =
          this.$global && this.$global.editor && this.$global.editor.sourceCode
            ? this.$global.editor.sourceCode
            : DEFAULT_ARDUINO_TEMPLATE;
        this.files = [
          {
            id: id,
            name: "main.ino",
            language: "cpp",
            content: start,
            dirty: false,
            isMain: true,
            filePath: null,
          },
        ];
        this.activeFileId = id;
        return this.files[0];
      }

      // NOTE: comment cleaned (garbled encoding).
      var candidate = this.activeFile || this.files[0];
      if (candidate) {
        candidate.isMain = true;
        if (!candidate.name) candidate.name = "main.ino";
        return candidate;
      }
      return null;
    },

    // NOTE: comment cleaned (garbled encoding).
    ensureDirSync(dir) {
      try {
        // NOTE: comment cleaned (garbled encoding).
        fs.mkdirSync(dir, { recursive: true });
        return true;
      } catch (_) {
        // NOTE: comment cleaned (garbled encoding).
        try {
          const full = path.resolve(dir);
          const { root } = path.parse(full); // e.g. 'C:\\'
          let acc = root;
          const parts = full.slice(root.length).split(path.sep).filter(Boolean);
          for (const p of parts) {
            acc = path.join(acc, p);
            if (!fs.existsSync(acc)) fs.mkdirSync(acc);
          }
          return true;
        } catch (e2) {
          console.error("[ensureDirSync] failed:", e2);
          return false;
        }
      }
    },

    // NOTE: comment cleaned (garbled encoding).
    isDirWritable(dir) {
      try {
        if (!this.ensureDirSync(dir)) return false;
        const probe = path.join(dir, ".__kbide_write_check");
        fs.writeFileSync(probe, "ok");
        fs.unlinkSync(probe);
        return true;
      } catch (_) {
        return false;
      }
    },
    closeTabWithConfirm(f) {
      if (!f) return;
      if (f.isMain) {
        const ok = window.confirm(
          "You are about to close main.ino. Continue?\nA new main file will be selected automatically if available."
        );
        if (!ok) return;
        this.closeTab(f.id, { allowCloseMain: true });
      } else {
        this.closeTab(f.id, { allowCloseMain: false });
      }
    },

    // NOTE: comment cleaned (garbled encoding).
    closeTab(id, opts = {}) {
      const { allowCloseMain = false } = opts;
      const idx = this.files.findIndex((f) => f.id === id);
      if (idx < 0) return;

      const closing = this.files[idx];

      // NOTE: comment cleaned (garbled encoding).
      if (closing.isMain && !allowCloseMain) return;

      if (closing.isMain && allowCloseMain) {
        // NOTE: comment cleaned (garbled encoding).
        const candidate =
          this.files.find((ff, i) => i !== idx && /\.ino$/i.test(ff.name)) ||
          this.files.find((ff, i) => i !== idx);

        // NOTE: comment cleaned (garbled encoding).
        this.files.splice(idx, 1);

        if (!candidate) {
          // NOTE: comment cleaned (garbled encoding).
          const idNew = "f_" + Math.random().toString(36).slice(2);
          const newMain = {
            id: idNew,
            name: "main.ino",
            language: "cpp",
            content:
              typeof DEFAULT_ARDUINO_TEMPLATE !== "undefined"
                ? DEFAULT_ARDUINO_TEMPLATE
                : `\nvoid setup(){\n}\nvoid loop(){\n}\n`,
            dirty: false,
            isMain: true,
            filePath: null,
          };
          this.files.push(newMain);
          this.switchTab(newMain.id, this.files.length - 1);
        } else {
          // NOTE: comment cleaned (garbled encoding).
          candidate.isMain = true;
          if (!/\.ino$/i.test(candidate.name)) candidate.name = "main.ino";
          this.switchTab(candidate.id);
        }

        // NOTE: comment cleaned (garbled encoding).
        this._syncHeaderTabsIntoBoardInclude();
        this._saveSessionSoon();
        return;
      }

      // NOTE: comment cleaned (garbled encoding).
      this.files.splice(idx, 1);
      const next = this.files[idx] || this.files[idx - 1];
      if (next) this.switchTab(next.id);
      else this.initTextTabs(); // NOTE: comment cleaned (garbled encoding).
      this._saveSessionSoon();
    },

    // NOTE: comment cleaned (garbled encoding).
    _autoSaveMainIntoBoardLib({ force = false } = {}) {
      const bi =
        (this.$global && this.$global.board && this.$global.board.board_info) ||
        null;

      try {
        if (!bi || !bi.dir) throw new Error("board_info.dir not available");

        const includeRoot = path.join(bi.dir, "include");
        const boardIncludeLib = path.join(includeRoot, "lib");
        const main = this._getMainTab();
        if (!main) throw new Error("main tab not found");

        // NOTE: comment cleaned (garbled encoding).
        let content = main.content || "";
        const ed = this.getCm();
        if (
          this.activeFile &&
          this.activeFile.id === main.id &&
          ed &&
          typeof ed.getValue === "function"
        ) {
          content = ed.getValue();
        }

        // NOTE: comment cleaned (garbled encoding).
        if (main.filePath && !this._isSubPath(includeRoot, main.filePath)) {
          if (!force && !main.dirty) return; // NOTE: comment cleaned (garbled encoding).
          try {
            this.ensureDirSync(path.dirname(main.filePath));
            fs.writeFileSync(main.filePath, content, "utf8");
            main.dirty = false;
          } catch (e) {
            console.error("[auto-save] write user path failed:", e);
          }
          return;
        }

        // NOTE: comment cleaned (garbled encoding).
        let targetDir = boardIncludeLib;
        if (!this.isDirWritable(boardIncludeLib)) {
          const boardName = bi.name || path.basename(bi.dir);
          const fallbackDir = path.join(
            this._getUserDataDir(),
            "boards",
            boardName,
            "include",
            "lib"
          );
          if (!this.isDirWritable(fallbackDir)) {
            throw new Error("cannot write fallback dir");
          }
          targetDir = fallbackDir;
        }
        this.ensureDirSync(targetDir);
        const target = path.join(targetDir, "main.ino");

        fs.writeFileSync(target, content, "utf8");

        // NOTE: comment cleaned (garbled encoding).
        if (!main.filePath) {
          this.$set(main, "filePath", target);
          main.name = "main.ino";
        }
        main.dirty = false;

        // NOTE: comment cleaned (garbled encoding).
      } catch (e) {
        this._snackbar &&
          this._snackbar(
            "Auto save main.ino failed: " + (e && e.message ? e.message : e)
          );
        console.error("[auto-save] failed:", e);
      }
    },
    createNewMainTab() {
      const id = "f_" + Math.random().toString(36).slice(2);
      const newMain = {
        id,
        name: "main.ino",
        language: "cpp",
        content:
          typeof DEFAULT_ARDUINO_TEMPLATE !== "undefined"
            ? DEFAULT_ARDUINO_TEMPLATE
            : "\nvoid setup(){}\nvoid loop(){}\n",
        dirty: false,
        isMain: true,
        filePath: null,
      };
      this.files.push(newMain);
      this.activeFileId = id;
      this.$global.editor.sourceCode = newMain.content;

      this.$nextTick(() => {
        const ed = this.getCm && this.getCm();
        if (ed && typeof ed.setValue === "function") {
          this._setEditorValue(ed, newMain.content);
          ed.layout && ed.layout();
        }
        // NOTE: comment cleaned (garbled encoding).
        this._syncHeaderTabsIntoBoardInclude();
        this._saveSessionSoon();
      });
    },

    // NOTE: comment cleaned (garbled encoding).
    closeTabAndSpawnNew(f) {
      if (!f) return;
      const idx = this.files.findIndex((x) => x.id === f.id);
      if (idx < 0) return;

      // NOTE: comment cleaned (garbled encoding).
      const ed = this.getCm && this.getCm();
      if (
        ed &&
        this.activeFile &&
        this.activeFile.id === f.id &&
        typeof ed.getValue === "function"
      ) {
        this.activeFile.content = ed.getValue();
      }

      const wasMain = !!f.isMain;
      const wasIno = /\.ino$/i.test(String(f.name || ""));

      // NOTE: comment cleaned (garbled encoding).
      this.files.splice(idx, 1);

      // NOTE: comment cleaned (garbled encoding).
      const next = this.files[idx] || this.files[idx - 1];
      if (next) this.switchTab(next.id);

      // NOTE: comment cleaned (garbled encoding).
      const inos = (this.files || []).filter((ff) =>
        /\.ino$/i.test(String(ff.name || ""))
      );
      const remainingInoCount = inos.length;

      if (wasMain) {
        if (remainingInoCount >= 1) {
          // NOTE: comment cleaned (garbled encoding).
          const candidate = inos[0];
          candidate.isMain = true; // NOTE: comment cleaned (garbled encoding).
          this._syncHeaderTabsIntoBoardInclude();
          this._saveSessionSoon();
          return;
        }
        // NOTE: comment cleaned (garbled encoding).
        this.createNewMainTab();
        return;
      }

      // NOTE: comment cleaned (garbled encoding).
      if (remainingInoCount >= 1) {
        this._saveSessionSoon();
        return;
      }

      // NOTE: comment cleaned (garbled encoding).
      this.createNewMainTab();
    },

    _makeUniquePath(dir, filename) {
      const ext = path.extname(filename) || ".h";
      const base = path.basename(filename, ext);
      let candidate = path.join(dir, base + ext);
      let n = 1;
      try {
        while (fs.existsSync(candidate)) {
          candidate = path.join(dir, base + "_" + n + ext);
          n++;
        }
      } catch (_) {}
      return candidate;
    },

    _getUserDataDir() {
      try {
        // NOTE: comment cleaned (garbled encoding).
        if (electron.app && electron.app.getPath) {
          return electron.app.getPath("userData");
        }
        if (
          electron.remote &&
          electron.remote.app &&
          electron.remote.app.getPath
        ) {
          return electron.remote.app.getPath("userData");
        }
      } catch (_) {}
      // fallback
      return path.join(os.homedir(), ".kbproide");
    },
    _getSessionFilePath() {
      const ud = this._getUserDataDir();
      const boardName =
        (this.$global &&
          this.$global.board &&
          this.$global.board.board_info &&
          this.$global.board.board_info.name) ||
        "global";
      const dir = path.join(ud, "kbproide", "session");
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch (_) {}
      return path.join(dir, `tabs-${boardName}.json`);
    },
    _saveSessionNow() {
      try {
        const p = this._getSessionFilePath();
        const cm = this.getCm && this.getCm();
        let viewState = null;
        try {
          viewState = cm && cm.saveViewState ? cm.saveViewState() : null;
        } catch (_) {}

        // NOTE: comment cleaned (garbled encoding).
        const files = (this.files || []).map((f) => ({
          name: f.name,
          language: f.language,
          isMain: f.isMain,
          filePath: f.filePath || null,
          // NOTE: comment cleaned (garbled encoding).
          content: f.filePath ? null : f.content || "",
        }));

        const payload = {
          version: 1,
          ts: Date.now(),
          activeIndex: this.activeTabIndex || 0,
          mode:
            this.$global && this.$global.editor ? this.$global.editor.mode : 3,
          files,
          editor: { viewState },
        };
        fs.writeFileSync(p, JSON.stringify(payload, null, 2), "utf8");
        // console.log("[session] saved:", p);
      } catch (e) {
        console.log("[session] save error:", e && e.message ? e.message : e);
      }
    },
    _saveSessionSoon() {
      clearTimeout(this.__sessionTimer);
      this.__sessionTimer = setTimeout(() => this._saveSessionNow(), 300);
    },
    async _restoreSessionIfAny() {
      try {
        const p = this._getSessionFilePath();
        if (!fs.existsSync(p)) return false;
        const data = JSON.parse(fs.readFileSync(p, "utf8"));
        if (!data || !Array.isArray(data.files)) return false;

        // NOTE: comment cleaned (garbled encoding).
        const restored = [];
        for (const f of data.files) {
          // NOTE: comment cleaned (garbled encoding).
          let content = "";
          let contentLoaded = false;
          if (f.filePath) {
            // Defer file existence/read checks until tab activation.
            content = "";
            contentLoaded = false;
          } else {
            content = f.content || ""; // draft/unsaved
            contentLoaded = true;
          }
          restored.push({
            id: "f_" + Math.random().toString(36).slice(2),
            name: f.name,
            language: f.language || "cpp",
            content,
            dirty: false, // NOTE: comment cleaned (garbled encoding).
            isMain: !!f.isMain,
            filePath: f.filePath || null,
            __contentLoaded: contentLoaded,
            __loadingContentPromise: null,
          });
        }

        // NOTE: comment cleaned (garbled encoding).
        if (restored.length === 0) return false;

        // NOTE: comment cleaned (garbled encoding).
        this.files = restored;
        const idx = Math.min(
          Math.max(parseInt(data.activeIndex || 0, 10), 0),
          restored.length - 1
        );
        this.activeFileId = restored[idx].id;
        this.updateActiveTabIndex();

        // NOTE: comment cleaned (garbled encoding).
        this.$nextTick(async () => {
          const ed = this.getCm && this.getCm();
          if (ed && typeof ed.setValue === "function") {
            const active = this.files.find((x) => x.id === this.activeFileId);
            if (active && active.filePath && !active.__contentLoaded) {
              await this._ensureFileContentLoaded(active, false);
            }
            const f = this.files.find((x) => x.id === this.activeFileId);
            this.$global.editor.sourceCode = (f && f.content) || "";
            this._setEditorValue(ed, (f && f.content) || "");
            if (ed.layout) ed.layout();
            try {
              // NOTE: comment cleaned (garbled encoding).
              if (data.editor && data.editor.viewState && ed.restoreViewState) {
                ed.restoreViewState(data.editor.viewState);
              }
            } catch (_) {}
          }
        });
        // console.log("[session] restored from:", p);
        return true;
      } catch (e) {
        console.log("[session] restore error:", e && e.message ? e.message : e);
        return false;
      }
    },
    /* NOTE: comment cleaned (garbled encoding). */
    applyCategoryColorsProxy() {
      try {
        const boardName =
          this.$global &&
          this.$global.board &&
          this.$global.board.board_info &&
          this.$global.board.board_info.name;
        applyCategoryColors(boardName);
      } catch (e) {
        console.log("applyCategoryColorsProxy error:", e);
      }
    },

    scheduleApplyCategoryColors(event = null) {
      try {
        if (this._bulkWorkspaceLoad) return;
        const now = Date.now();
        if (this._mutatorOpen) return;
        if (now < (this._skipCategoryColorUntil || 0)) return;
        let isImmediateToolboxUi = false;

        if (event && event.type === Blockly.Events.UI) {
          const el = event.element || "";
          if (el === "mutatorOpen" || el === "commentOpen") {
            this._skipCategoryColorUntil = now + 250;
            return;
          }
          isImmediateToolboxUi = [
            "category",
            "selected",
            "click",
            "toolbox_item_select",
          ].includes(el);
          // Ignore high-frequency UI events not related to toolbox/category.
          if (
            el &&
            !isImmediateToolboxUi
          ) {
            return;
          }
        }

        if (isImmediateToolboxUi) {
          clearTimeout(this._categoryColorTimer);
          this._categoryColorTimer = null;
          if (this._categoryColorRaf) {
            try {
              window.cancelAnimationFrame(this._categoryColorRaf);
            } catch (_) {}
            this._categoryColorRaf = null;
          }
          const run = () => {
            this._categoryColorRaf = null;
            this.applyCategoryColorsProxy();
          };
          if (
            typeof window !== "undefined" &&
            typeof window.requestAnimationFrame === "function"
          ) {
            this._categoryColorRaf = window.requestAnimationFrame(run);
          } else {
            run();
          }
          return;
        }

        clearTimeout(this._categoryColorTimer);
        this._categoryColorTimer = setTimeout(() => {
          const run = () => this.applyCategoryColorsProxy();
          if (
            typeof window !== "undefined" &&
            typeof window.requestIdleCallback === "function"
          ) {
            window.requestIdleCallback(run, { timeout: 50 });
          } else {
            setTimeout(run, 0);
          }
        }, 80);
      } catch (_) {}
    },

    /* NOTE: comment cleaned (garbled encoding). */
    isArduinoLikeExt(p) {
      const ext = (path.extname(String(p || "")) || "").toLowerCase();
      return [".ino", ".cpp", ".c", ".h", ".hpp", ".hxx"].includes(ext);
    },
    guessLanguageByExt(ext) {
      const e = (ext || "").toLowerCase();
      if (e === ".ino" || e === ".cpp" || e === ".hpp" || e === ".hxx")
        return "cpp";
      if (e === ".c" || e === ".h") return "c";
      return "cpp";
    },

    _readFileUtf8(filePath) {
      return new Promise((resolve) => {
        try {
          fs.readFile(filePath, "utf8", (err, data) => {
            if (err) {
              console.warn("[open-file] read failed, fallback to empty:", err);
              return resolve("");
            }
            resolve(typeof data === "string" ? data : String(data || ""));
          });
        } catch (e) {
          console.warn("[open-file] read throw, fallback to empty:", e);
          resolve("");
        }
      });
    },
    async _ensureFileContentLoaded(file, updateEditorIfActive = false) {
      if (!file || !file.filePath) return file ? file.content || "" : "";
      if (file.__contentLoaded) return file.content || "";
      if (file.__loadingContentPromise) {
        const text = await file.__loadingContentPromise;
        if (updateEditorIfActive && this.activeFileId === file.id) {
          const ed = this.getCm();
          if (ed && typeof ed.setValue === "function")
            this._setEditorValue(ed, text || "");
        }
        return text || "";
      }

      file.__loadingContentPromise = this._readFileUtf8(file.filePath).then(
        (text) => {
          file.content = text || "";
          file.__contentLoaded = true;
          file.__loadingContentPromise = null;
          return file.content;
        },
        () => {
          file.content = file.content || "";
          file.__contentLoaded = true;
          file.__loadingContentPromise = null;
          return file.content;
        }
      );

      const result = await file.__loadingContentPromise;
      if (updateEditorIfActive && this.activeFileId === file.id) {
        const ed = this.getCm();
        if (ed && typeof ed.setValue === "function")
          this._setEditorValue(ed, result || "");
      }
      return result || "";
    },

    _upsertIncludeIntoMain(headerFileName) {
      try {
        if (!/\.h(pp|xx)?$/i.test(headerFileName)) return;
        const main = this.files.find((f) => f.isMain);
        if (!main) return;

        const want = `#include "lib/${headerFileName}"`;
        let text = String(main.content || "");

        if (text.includes(want)) return;

        const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const plainRe = new RegExp(
          `(^|\\s)#\\s*include\\s*(<|")${esc(headerFileName)}(>|")`,
          "gm"
        );
        if (plainRe.test(text)) {
          text = text.replace(
            plainRe,
            (_m, p1, openQ, closeQ) =>
              `${p1}#include ${openQ}lib/${headerFileName}${closeQ}`
          );
        } else {
          const lines = text.split(/\r?\n/);
          let lastIncludeIdx = -1;
          for (let i = 0; i < lines.length; i++) {
            if (/^\s*#\s*include\b/.test(lines[i])) lastIncludeIdx = i;
          }
          if (lastIncludeIdx >= 0) lines.splice(lastIncludeIdx + 1, 0, want);
          else lines.unshift(want, "");
          text = lines.join("\n");
        }

        main.content = text;
        this.$global.editor.sourceCode = text;
        if (this.activeFile && this.activeFile.id === main.id) {
          const ed = this.getCm();
          if (ed && typeof ed.setValue === "function")
            this._setEditorValue(ed, text);
        }
        main.dirty = true;
      } catch (e) {
        console.log("upsert include failed:", e);
      }
    },

    addTabFromOpenedFile(
      { filePath, content },
      {
        activate = true,
        syncHeader = true,
        saveSession = true,
        upsertMainInclude = false,
      } = {}
    ) {
      const name = path.basename(filePath);
      const ext = path.extname(name);
      const lang = this.guessLanguageByExt(ext);

      const hasInlineContent = typeof content === "string";
      let actualContent = hasInlineContent ? content : "";

      // NOTE: comment cleaned (garbled encoding).
      if (name.toLowerCase() === "main.ino") {
        const mainIdx = this.files.findIndex((f) => f.isMain);
        if (mainIdx >= 0) {
          const want = window.confirm(
            'A main.ino already exists. Replace it with this file?\nThe current main.ino content will be overwritten.'
          );
          if (!want) {
            return; // NOTE: comment cleaned (garbled encoding).
          }

          // NOTE: comment cleaned (garbled encoding).
          const main = this.files[mainIdx];
          if (activate) this.switchTab(main.id, mainIdx);

          // NOTE: comment cleaned (garbled encoding).
          main.language = lang;
          main.filePath = filePath;
          this._rememberLastMainPath(filePath);
          main.content = actualContent;
          main.__contentLoaded = hasInlineContent;
          main.__loadingContentPromise = null;
          main.dirty = false;

          if (activate) this.$global.editor.sourceCode = main.content;
          if (this.$global) this.$global.__lastSaveDir = path.dirname(filePath);

          // NOTE: comment cleaned (garbled encoding).
          if (syncHeader) this.syncHeadersSoon();
          if (saveSession) this._saveSessionSoon();
          return; // NOTE: comment cleaned (garbled encoding).
        }
      }

      // NOTE: comment cleaned (garbled encoding).
      const existed = this.files.find(
        (f) => f.filePath && path.resolve(f.filePath) === path.resolve(filePath)
      );
      if (existed) {
        if (hasInlineContent) {
          existed.content = actualContent;
          existed.__contentLoaded = true;
        }
        existed.language = lang;
        if (!hasInlineContent && existed.__contentLoaded !== true) {
          existed.__contentLoaded = false;
        }
        existed.__loadingContentPromise = null;
        if (activate) this.switchTab(existed.id);
        if (this.$global) this.$global.__lastSaveDir = path.dirname(filePath);
        if (syncHeader) this.syncHeadersSoon();
        if (saveSession) this._saveSessionSoon();
        return;
      }

      const id = "f_" + Math.random().toString(36).slice(2);
      this.files.push({
        id,
        name,
        language: lang,
        content: actualContent,
        dirty: false,
        isMain: false,
        filePath,
        __contentLoaded: hasInlineContent,
        __loadingContentPromise: null,
      });

      if (this.$global) this.$global.__lastSaveDir = path.dirname(filePath);

      if (upsertMainInclude) {
        // Optional: only force include when explicitly requested.
        this._upsertIncludeIntoMain(name);
      }

      if (activate) this.switchTab(id, this.files.length - 1);
      if (syncHeader) this.syncHeadersSoon();
      if (saveSession) this._saveSessionSoon();
    },

    /* ===== Validation helpers ===== */
    isAlphaNum(str) {
      return /^[A-Za-z0-9]+$/.test(String(str || ""));
    },
    sanitizeHeaderName(name) {
      const base = String(name || "").trim();
      if (!this.isAlphaNum(base)) return null;
      return base + ".h"; // NOTE: comment cleaned (garbled encoding).
    },

    /* ===== UI Theme ===== */
    applyEditorDark(on) {
      const isOn = !!on;
      document.body.classList.toggle("kbide-dark-page", isOn);
      document.body.classList.toggle("kbide-dark-toolbar", isOn);

      const toolboxEl = document.querySelector(".blocklyToolboxDiv");
      if (toolboxEl) {
        if (isOn) toolboxEl.style.backgroundColor = "";
        else {
          const theme = this.$vuetify.theme.primary;
          try {
            toolboxEl.style.backgroundColor = util.ui.colorLuminance(
              theme,
              0.2
            );
          } catch (e) {
            toolboxEl.style.backgroundColor = "";
          }
        }
      }
    },

    /* ===== Layout/resize ===== */
    onResizePanel() {
      if (this.workspace) Blockly.svgResize(this.workspace);
      const ed = this.getCm();
      if (ed && typeof ed.layout === "function") ed.layout();
      console.log("editor resized");
    },

    /* ===== Monaco helpers ===== */
    getCm() {
      try {
        if ("cm" in this.$refs) {
          if (this.$refs.cm != undefined) return this.$refs.cm.getEditor();
        }
        return false;
      } catch (e) {
        return false;
      }
    },
    _setEditorValue(editor, value, withLayout = false) {
      if (!editor || typeof editor.setValue !== "function") return;
      const nextValue = String(value || "");
      try {
        if (
          typeof editor.getValue === "function" &&
          String(editor.getValue() || "") === nextValue
        ) {
          if (withLayout && typeof editor.layout === "function")
            editor.layout();
          return;
        }
      } catch (_) {}

      this._programmaticEditorUpdate += 1;
      this._programmaticEditorValue = nextValue;
      this._ignoreMonacoUntil = Date.now() + 800;
      try {
        editor.setValue(nextValue);
        if (withLayout && typeof editor.layout === "function") editor.layout();
      } finally {
        setTimeout(() => {
          this._programmaticEditorUpdate = Math.max(
            0,
            this._programmaticEditorUpdate - 1
          );
        }, 0);
      }
    },
    onMonacoChange(code) {
      if (this.$global.editor.mode !== 3) return;
      if (this._programmaticEditorUpdate > 0) return;
      if (
        Date.now() < (this._ignoreMonacoUntil || 0) &&
        String(code || "") === String(this._programmaticEditorValue || "")
      ) {
        return;
      }
      if (
        this.activeFile &&
        String(code || "") === String(this.activeFile.content || "")
      ) {
        return;
      }
      if (this.activeFile) {
        this.activeFile.content = code;
        this.activeFile.dirty = true;
      }
      this.$global.editor.sourceCode = code;
      if (this._isHeaderTab(this.activeFile)) this.syncHeadersSoon("edit");
    },

    onEditorFontsizeChange(value) {
      let cm = this.getCm();
      if (cm) {
        cm.updateOptions({ fontSize: value });
        cm.layout();
      }
    },
    onEditorThemeChange(value) {
      let cm = this.getCm();
      if (cm && window.monaco) {
        if (value === "vs-dark") {
          monaco.editor.setTheme("vs-dark");
        } else {
          import("monaco-themes/themes/" + value + ".json")
            .then((data) => {
              const themeName = "theme-" + String(value).toLowerCase();
              monaco.editor.defineTheme(themeName, data);
              monaco.editor.setTheme(themeName);
            })
            .catch(() => {});
        }
      }
    },

    onEditorModeChange(mode, convert = false, create_new = false) {
      if (mode < 3) {
        // NOTE: comment cleaned (garbled encoding).
        var xmlNode = null;

        // NOTE: comment cleaned (garbled encoding).
        var rawBlockXml =
          (this.$global &&
            this.$global.editor &&
            this.$global.editor.blockCode) ||
          "";

        var isEmptyDefault =
          rawBlockXml ===
          '<xml xmlns="http://www.w3.org/1999/xhtml"><variables></variables></xml>';

        if (rawBlockXml && !isEmptyDefault) {
          try {
            xmlNode = Blockly.Xml.textToDom(rawBlockXml);
          } catch (e) {
            console.warn("[editor] invalid blockCode XML, fallback:", e);
          }
        }

        if (!xmlNode) {
          // NOTE: comment cleaned (garbled encoding).
          var bi =
            (this.$global &&
              this.$global.board &&
              this.$global.board.board_info) ||
            null;
          if (bi && bi.platform && bi.dir) {
            try {
              var blocks = loadBlock(bi);
              if (blocks && blocks.initial_blocks) {
                xmlNode = Blockly.Xml.textToDom(blocks.initial_blocks);
              }
            } catch (e) {
              console.warn("[editor] initial_blocks parse error:", e);
            }
          } else {
            console.warn("[editor] skip initial blocks: board_info missing");
          }
        }

        if (this.workspace) {
          this._beginBulkWorkspaceLoad();
          Blockly.Events.setGroup(true);
          Blockly.Events.disable();
          try {
            this.workspace.clear();
            if (xmlNode && xmlNode.nodeType) {
              Blockly.Xml.domToWorkspace(xmlNode, this.workspace);
            }
          } finally {
            Blockly.Events.enable();
            Blockly.Events.setGroup(false);
          }
          setTimeout(function () {
            try {
              Blockly.svgResize(myself.workspace);
            } catch (_) {
              // Ignore resize errors during heavy block import.
            }
            try {
              myself._endBulkWorkspaceLoad();
            } catch (_) {
              // Ignore post-import hook errors.
            }
          }, 300);
        }
      } else {
        // NOTE: comment cleaned (garbled encoding).
        var bi2 =
          (this.$global &&
            this.$global.board &&
            this.$global.board.board_info) ||
          null;
        if (!(bi2 && bi2.platform && bi2.dir)) {
          console.warn("[editor] skip codegen: board_info missing");
          return; // NOTE: comment cleaned (garbled encoding).
        }

        var boardDirectory = "" + bi2.dir;
        var platformDir = util.platformDir + "/" + bi2.platform;
        this.codegen = util.requireFunc(
          (fs.existsSync(boardDirectory + "/codegen.js")
            ? boardDirectory
            : platformDir) + "/codegen"
        );
        var hasGen =
          this.codegen && typeof this.codegen.generate === "function";

        if (convert) {
          var respCode = hasGen
            ? this.codegen.generate(this.$global.editor.rawCode)
            : { sourceCode: "" };
          this.$global.editor.sourceCode = reformatCode(
            respCode.sourceCode || ""
          );
        } else if (create_new) {
          var codeRes = hasGen ? this.codegen.generate("") : { sourceCode: "" };
          this.$global.editor.sourceCode = reformatCode(
            codeRes.sourceCode || ""
          );
        }

        var f = this.files.find(function (x) {
          return x.id === myself.activeFileId;
        });
        if (f) {
          f.content = this.$global.editor.sourceCode;
          f.dirty = false;
        }
        this.$nextTick(function () {
          myself._autoSaveMainIntoBoardLib();
        });
      }
    },

    onBoardChange(boardInfo, first_init = false) {
      const bi =
        boardInfo ||
        (this.$global && this.$global.board && this.$global.board.board_info) ||
        null;
      if (!bi || !bi.platform || !bi.dir) {
        console.warn("[editor] onBoardChange skipped: invalid board_info", bi);
        return;
      }

      this.$global.plugin.pluginInfo = plug.loadPlugin(bi);
      initBlockly(bi);

      let blocks = loadBlock(bi);
      let stringBlock = "";
      if ("blocks" in blocks) stringBlock += renderBlock(blocks.blocks);
      if ("base_blocks" in blocks)
        stringBlock += renderBlock(blocks.base_blocks);
      stringBlock += loadAndRenderPluginsBlock(
        Blockly,
        bi,
        this.$global.plugin.pluginInfo
      );

      const xmlStr = `<xml id="toolbox" style="display: none">${stringBlock}</xml>`;
      const dom = new DOMParser().parseFromString(
        xmlStr,
        "text/xml"
      ).firstChild;
      this.toolbox = dom;
      this.workspace.updateToolbox(dom);

      const boardDirectory = `${bi.dir}`;
      const platformDir = `${util.platformDir}/${bi.platform}`;
      this.codegen = util.requireFunc(
        `${
          fs.existsSync(`${boardDirectory}/codegen.js`)
            ? boardDirectory
            : platformDir
        }/codegen`
      );

      const codeRes =
        first_init && global.config.file
          ? { sourceCode: this.$global.editor.sourceCode }
          : this.codegen.generate("");

      this.$global.editor.sourceCode = reformatCode(codeRes.sourceCode);
      this.detectTheme();

      this._syncHeaderTabsIntoBoardInclude(bi);
      this.clearError();
    },

    onThemeChange(theme) {
      if (document.body.classList.contains("kbide-dark-page")) return;
      const el = document.body.getElementsByClassName("blocklyToolboxDiv")[0];
      if (el) el.style.backgroundColor = util.ui.colorLuminance(theme, 0.2);
    },

    _isMainWorkspaceEvent(e) {
      if (!e) return false;
      if (!this.workspace || !this.workspace.id) return true;
      if (e.workspaceId != null) return e.workspaceId === this.workspace.id;
      if (e.blockId && this.workspace.getBlockById) {
        return !!this.workspace.getBlockById(e.blockId);
      }
      // Ignore unidentified events to reduce mutator/flyout noise.
      return false;
    },

    _setMutatorOpen(open) {
      const next = !!open;
      if (this._mutatorOpen === next) return;
      this._mutatorOpen = next;

      if (next) {
        this._pendingWorkspaceSyncAfterMutator = true;
        this._skipCategoryColorUntil = Date.now() + 450;
        return;
      }

      if (this._pendingWorkspaceSyncAfterMutator) {
        this._pendingWorkspaceSyncAfterMutator = false;
        this._queueWorkspaceSync(30);
      }
      this._queueAutoDisable();
      this.scheduleApplyCategoryColors();
    },

    _patchMutatorVisibilityHook() {
      try {
        const proto =
          Blockly &&
          Blockly.Mutator &&
          Blockly.Mutator.prototype &&
          Blockly.Mutator.prototype.setVisible
            ? Blockly.Mutator.prototype
            : null;
        if (!proto || typeof proto.setVisible !== "function") return;
        if (proto.__kbideSetVisiblePatched) return;

        const originalSetVisible = proto.setVisible;
        proto.setVisible = function (visible) {
          const next = !!visible;
          try {
            // Mark mutator state early so heavy listeners can bail out
            // before Blockly starts mutator workspace updates.
            if (
              next &&
              myself &&
              typeof myself._setMutatorOpen === "function"
            ) {
              myself._setMutatorOpen(true);
            }
          } catch (_) {}

          const res = originalSetVisible.call(this, visible);

          try {
            if (
              !next &&
              myself &&
              typeof myself._setMutatorOpen === "function"
            ) {
              myself._setMutatorOpen(false);
            }
          } catch (_) {}
          return res;
        };
        proto.__kbideSetVisiblePatched = true;
      } catch (_) {}
    },

    _patchMutatorRuntimeThrottle() {
      try {
        const proto =
          Blockly && Blockly.Mutator && Blockly.Mutator.prototype
            ? Blockly.Mutator.prototype
            : null;
        if (!proto) return;

        if (
          !proto.__kbideWorkspaceChangedPatched &&
          typeof proto.workspaceChanged_ === "function"
        ) {
          const originalWorkspaceChanged = proto.workspaceChanged_;
          proto.workspaceChanged_ = function () {
            if (this.__kbideWorkspaceChangedQueued) return;
            this.__kbideWorkspaceChangedQueued = true;
            requestAnimationFrame(() => {
              this.__kbideWorkspaceChangedQueued = false;
              try {
                originalWorkspaceChanged.call(this);
              } catch (_) {}
            });
          };
          proto.__kbideWorkspaceChangedPatched = true;
        }

        if (
          !proto.__kbideResizeBubblePatched &&
          typeof proto.resizeBubble_ === "function"
        ) {
          const originalResizeBubble = proto.resizeBubble_;
          proto.resizeBubble_ = function () {
            if (this.__kbideResizeQueued) return;
            this.__kbideResizeQueued = true;
            requestAnimationFrame(() => {
              this.__kbideResizeQueued = false;
              try {
                originalResizeBubble.call(this);
              } catch (_) {}
            });
          };
          proto.__kbideResizeBubblePatched = true;
        }
      } catch (_) {}
    },

    _queueAutoDisable() {
      if (this._bulkWorkspaceLoad) return;
      if (this._mutatorOpen) {
        this._pendingWorkspaceSyncAfterMutator = true;
        return;
      }
      if (this._autoDisableQueued) return;
      this._autoDisableQueued = true;
      const run = () => {
        try {
          this.autoDisableBlocksOutsideScope();
        } finally {
          this._autoDisableQueued = false;
        }
      };
      if (
        typeof window !== "undefined" &&
        typeof window.requestIdleCallback === "function"
      ) {
        window.requestIdleCallback(run, { timeout: 30 });
      } else {
        setTimeout(run, 0);
      }
    },

    _queuePreviewSourceRefresh() {
      clearTimeout(this._previewSyncTimer);
      this._previewSyncTimer = setTimeout(() => {
        window.requestIdleCallback(() => {
          const gen = this.codegen
            ? this.codegen.generate(this.$global.editor.rawCode)
            : { sourceCode: "" };
          let prev = reformatCode(gen.sourceCode || "");
          this.$global.editor.previewSourceCode = prev;
        });
      }, 40);
    },

    _queueWorkspaceSync(delay = 0) {
      if (this._bulkWorkspaceLoad) return;
      clearTimeout(this._workspaceSyncTimer);
      this._workspaceSyncTimer = setTimeout(() => {
        window.requestIdleCallback(
          () => {
            if (this._mutatorOpen) {
              this._pendingWorkspaceSyncAfterMutator = true;
              return;
            }
            if (!this.workspace) return;
            this.$global.editor.rawCode = Blockly.JavaScript.workspaceToCode(
              this.workspace
            );
            var xml = Blockly.Xml.domToText(
              Blockly.Xml.workspaceToDom(this.workspace)
            );
            this.$global.editor.blockCode = xml;

            if (
              !this.$global.editor.rawCodeMode &&
              this.$global.editor.mode === 2
            ) {
              this._queuePreviewSourceRefresh();
            }
          },
          { timeout: 80 }
        );
      }, delay);
    },

    updatecode(e) {
      if (!e || !this._isMainWorkspaceEvent(e)) return;
      if (this._bulkWorkspaceLoad) return;
      if (e.type === Blockly.Events.UI) return;
      if (this._mutatorOpen) {
        this._pendingWorkspaceSyncAfterMutator = true;
        return;
      }

      const isMutationBurst =
        e.type === Blockly.Events.BLOCK_CHANGE && e.element === "mutation";
      this._queueWorkspaceSync(isMutationBurst ? 120 : 20);
    },

    clearError() {
      const ed = this.getCm();
      if (window.monaco && ed && ed.getModel()) {
        // NOTE: comment cleaned (garbled encoding).
        monaco.editor.setModelMarkers(ed.getModel(), "kbide-compile", []);
      }
    },
    addError(errors) {
      try {
        var ed = this.getCm && this.getCm();
        if (!window.monaco || !ed || !ed.getModel()) return;

        var model = ed.getModel();
        var activeName = (this.activeFile && this.activeFile.name) || "";
        var current = activeName.toLowerCase();

        // NOTE: comment cleaned (garbled encoding).
        var isSketchCpp = function (f) {
          return /(^|[\\/])sketch.*\.cpp$/i.test(String(f || ""));
        };

        // NOTE: comment cleaned (garbled encoding).
        var toObj = function (raw) {
          var s0 = String(raw || "").trim();
          var s = s0.replace(/^\s*Compile the code\s*/i, "");
          if (!s || /^In file included from /i.test(s) || /\bnote:\b/i.test(s))
            return null;

          var m =
            /((?:[A-Za-z]:)?[^:\n]*\.(?:ino|cpp|c|h|hpp|hxx)):(\d+):(\d+)(?::|\s|-)/.exec(
              s
            );
          if (m) return { file: m[1], line: +m[2], col: +m[3], msg: s };

          m =
            /((?:[A-Za-z]:)?[^:\n]*\.(?:ino|cpp|c|h|hpp|hxx)):(\d+)(?::|\s|-)/.exec(
              s
            );
          if (m) return { file: m[1], line: +m[2], col: 1, msg: s };

          m = /\b(\d+):(\d+):\s*(.+)$/.exec(s);
          if (m) return { file: null, line: +m[1], col: +m[2], msg: s };

          m = /\b(\d+):\s*(.+)$/.exec(s);
          if (m) return { file: null, line: +m[1], col: 1, msg: s };

          return null;
        };

        var lines = Array.isArray(errors) ? errors : [String(errors || "")];
        var markers = [];

        for (var i = 0; i < lines.length; i++) {
          var ln = lines[i];
          var obj = toObj(ln);
          if (!obj) continue;

          // NOTE: comment cleaned (garbled encoding).
          if (obj.file) {
            var base = obj.file.split(/[\\/]/).pop().toLowerCase();
            if (/\.(h|hpp|hxx)$/i.test(base) && current === "main.ino") {
              var lineNo = this._findIncludeLineForHeader(model, base);
              if (lineNo != null) {
                var lineText = model.getLineContent(lineNo) || "";
                var inc = this._rangeForInclude(lineText) || {
                  start: 1,
                  end: (lineText || "").length + 1,
                };
                markers.push({
                  startLineNumber: lineNo,
                  startColumn: inc.start,
                  endLineNumber: lineNo,
                  endColumn: Math.max(inc.start + 1, inc.end),
                  message: String(obj.msg || ln),
                  severity: monaco.MarkerSeverity.Error,
                });
                continue;
              }
            }
          }

          // NOTE: comment cleaned (garbled encoding).
          var showHere = (function (o) {
            if (!o.file) return current === "main.ino"; // NOTE: comment cleaned (garbled encoding).
            var base = o.file.split(/[\\/]/).pop().toLowerCase();
            if (base === current) return true;
            if (isSketchCpp(base) && current === "main.ino") return true;
            return false;
          })(obj);

          if (!showHere) continue;

          // NOTE: comment cleaned (garbled encoding).
          var rng = this._calcErrorRange(model, {
            line: obj.line,
            column: obj.col,
            message: obj.msg,
          });
          markers.push({
            startLineNumber: rng.line,
            startColumn: rng.start,
            endLineNumber: rng.line,
            endColumn: Math.max(rng.start + 1, rng.end),
            message: String(obj.msg || String(ln)),
            severity: monaco.MarkerSeverity.Error,
          });
        }

        monaco.editor.setModelMarkers(model, "kbide-compile", markers);

        // NOTE: comment cleaned (garbled encoding).
        if (markers.length) {
          var first = markers[0];
          var msgOnly = String(first.message || "")
            .replace(/^[^\n]*?:\d+:\d+:\s*/, "")
            .replace(/^\s*error:\s*/i, "");
          var simple = (
            first.startLineNumber +
            ":" +
            first.startColumn +
            ": error: " +
            msgOnly
          ).trim();
          this.$global && this.$global.$emit("compile-error-banner", simple);
        }
      } catch (e) {
        console.log(e);
      }
    },

    /* ===== Tabs ===== */
    initTextTabs(payload = null) {
      const hasPayload = !!(payload && Array.isArray(payload.files));
      const force = !!(payload && payload.force === true);

      if (hasPayload) {
        this.files = payload.files.map((f) => ({
          id: f.id || "f_" + Math.random().toString(36).slice(2),
          name: String(f.name || "main.ino"),
          language: f.language || "cpp",
          content: f.content != null ? f.content : "",
          dirty: !!f.dirty,
          isMain: !!f.isMain,
          filePath: f.filePath || null,
        }));
        this.activeFileId = payload.activeId || this.files[0].id;
      } else if (this.files && this.files.length > 0 && !force) {
        // NOTE: comment cleaned (garbled encoding).
        if (!this.activeFileId) this.activeFileId = this.files[0].id;
      } else {
        // NOTE: comment cleaned (garbled encoding).
        const startCode =
          this.$global.editor.sourceCode &&
          this.$global.editor.sourceCode.trim()
            ? this.$global.editor.sourceCode
            : DEFAULT_ARDUINO_TEMPLATE;
        const id = "f_" + Math.random().toString(36).slice(2);
        this.files = [
          {
            id,
            name: "main.ino",
            language: "cpp",
            content: startCode,
            dirty: false,
            isMain: true,
            filePath: null,
          },
        ];
        this.activeFileId = id;
        this.$global.editor.sourceCode = startCode;
      }

      this.updateActiveTabIndex();
      this.$nextTick(() => {
        const ed = this.getCm();
        if (ed && typeof ed.setValue === "function") {
          this._setEditorValue(
            ed,
            this.activeFile ? this.activeFile.content : ""
          );
          if (ed.layout) ed.layout();
        }
      });
    },

    newTab(name = null, _language = "cpp", isMain = false) {
      const id = "f_" + Math.random().toString(36).slice(2);
      const index = this.files.length + 1;
      const filename = name ? name : `sketch_${index}.h`;
      const ext = (path.extname(filename) || "").toLowerCase();
      const language = this.guessLanguageByExt(ext);
      const content =
        ext === ".h" || ext === ".hpp" || ext === ".hxx"
          ? ""
          : DEFAULT_ARDUINO_TEMPLATE;

      const file = {
        id,
        name: filename,
        language,
        content,
        dirty: false,
        isMain,
        filePath: null,
      };
      this.files.push(file);

      // NOTE: comment cleaned (garbled encoding).
      if (/\.h(pp|xx)?$/i.test(filename)) {
        this._upsertIncludeIntoMain(filename);
      }

      this.switchTab(id, this.files.length - 1);
      this._syncHeaderTabsIntoBoardInclude();
    },
    isInBoardLib(filePath) {
      try {
        const bi =
          this.$global && this.$global.board && this.$global.board.board_info;
        if (!bi || !bi.dir || !filePath) return false;
        const includeLib = path.join(bi.dir, "include", "lib");
        const p = path.resolve(filePath);
        const base = path.resolve(includeLib) + path.sep;
        return p.startsWith(base);
      } catch (_) {
        return false;
      }
    },
    _resolveIncludeDir(boardInfo = null) {
      const bi =
        boardInfo && boardInfo.dir
          ? boardInfo
          : this.$global && this.$global.board && this.$global.board.board_info;

      if (!bi || !bi.dir) return null;
      return path.join(bi.dir, "include", "lib");
    },
    switchTab(id, index = null) {
      const f = this.files.find((x) => x.id === id);
      if (!f) return;
      const ed = this.getCm();
      if (
        ed &&
        this.activeFile &&
        this.activeFile.dirty &&
        typeof ed.getValue === "function"
      ) {
        this.activeFile.content = ed.getValue();
      }

      this.activeFileId = id;
      this.$global.editor.sourceCode = f.content || "";

      if (index == null) this.updateActiveTabIndex();
      else this.activeTabIndex = index;

      this.$nextTick(async () => {
        const ed2 = this.getCm();
        if (ed2 && typeof ed2.setValue === "function") {
          if (f.filePath && !f.__contentLoaded) {
            const loaded = await this._ensureFileContentLoaded(f, false);
            if (this.activeFileId !== id) return;
            this.$global.editor.sourceCode = loaded || "";
            this._setEditorValue(ed2, loaded || "");
            return;
          }
          this._setEditorValue(ed2, f.content || "");
        }
      });
    },

    updateActiveTabIndex() {
      const i = this.files.findIndex((f) => f.id === this.activeFileId);
      this.activeTabIndex = i >= 0 ? i : 0;
    },

    /* ===== New / Rename / Delete ===== */
    doAction(kind) {
      if (kind === "new") this.openNewFileDialog();
      else if (kind === "rename") this.openRenameFileDialog();
      else if (kind === "delete") {
        this.actionsDialog = false; // NOTE: comment cleaned (garbled encoding).
        this.chooseAndDeleteFileFromBoardLib(); // NOTE: comment cleaned (garbled encoding).
        return;
      } else if (kind === "saveAll") {
        this.actionsDialog = false;
        this.saveAllTabs();
        return;
      }
      if (kind !== "new" && kind !== "rename") this.actionsDialog = false;
    },

    /* New .h */
    openNewFileDialog() {
      this.newFileName = "";
      this.actionsDialog = false;
      this.$nextTick(() => {
        this.newFileDialog = true;
      });
    },
    async confirmNewFile() {
      const sanitized = this.sanitizeHeaderName(this.newFileName);
      if (!sanitized) {
        alert(
          "Invalid file name. Use A-Z, a-z, 0-9, and underscore only."
        );
        return;
      }
      // NOTE: comment cleaned (garbled encoding).
      this.newFileDialog = false;

      // NOTE: comment cleaned (garbled encoding).
      const includeLib = this._resolveIncludeDir();
      if (!includeLib) {
        alert(
          "Cannot resolve include/lib for the selected board."
        );
        return;
      }

      try {
        // NOTE: comment cleaned (garbled encoding).
        try {
          this.ensureDirSync(includeLib);
        } catch (_) {}

        // NOTE: comment cleaned (garbled encoding).
        const filePath = this._makeUniquePath(includeLib, sanitized);

        // NOTE: comment cleaned (garbled encoding).
        fs.writeFileSync(filePath, "", "utf8");

        // NOTE: comment cleaned (garbled encoding).
        const id = "f_" + Math.random().toString(36).slice(2);
        const name = path.basename(filePath);
        const lang = this.guessLanguageByExt(path.extname(name));

        this.files.push({
          id,
          name,
          language: lang, // NOTE: comment cleaned (garbled encoding).
          content: "",
          dirty: false,
          isMain: false,
          filePath, // NOTE: comment cleaned (garbled encoding).
        });

        if (this.$global) this.$global.__lastSaveDir = includeLib;

        // NOTE: comment cleaned (garbled encoding).
        if (typeof this._upsertIncludeIntoMain === "function") {
          this._upsertIncludeIntoMain(name);
        }

        // NOTE: comment cleaned (garbled encoding).
        this.switchTab(id, this.files.length - 1);

        // NOTE: comment cleaned (garbled encoding).
        if (typeof this._syncHeaderTabsIntoBoardInclude === "function") {
          this._syncHeaderTabsIntoBoardInclude();
        }

        // NOTE: comment cleaned (garbled encoding).
        this._snackbar && this._snackbar(`Created ${name} (auto-save)`);
      } catch (e) {
        alert(
          "Create file failed:\n" +
            (e && e.message ? e.message : e)
        );
      }
    },

    /* NOTE: comment cleaned (garbled encoding). */
    openRenameFileDialog() {
      const f = this.activeFile;
      if (!f) return;
      this.renameTargetId = f.id;

      const m = /^(.*?)(\.[^.\/\\]+)?$/.exec(f.name);
      const base = m ? m[1] || f.name : f.name;
      const ext = m ? m[2] || "" : "";

      this.renameFileName = base;
      this.renameOldExt = ext;
      this.actionsDialog = false;

      this.$nextTick(() => {
        this.renameFileDialog = true;
      });
    },
    // NOTE: comment cleaned (garbled encoding).
    sanitizeBaseName(name) {
      const base = String(name || "").trim();
      if (!this.isAlphaNum(base)) return "";
      return base;
    },

    confirmRenameFile() {
      const f = this.files.find((x) => x.id === this.renameTargetId);
      if (!f) {
        this.renameFileDialog = false;
        return;
      }

      const base = this.sanitizeBaseName(this.renameFileName);
      if (!base) {
        alert(
          "Invalid new name. Use A-Z, a-z, 0-9, and underscore only."
        );
        return;
      }

      const oldName = f.name; // NOTE: comment cleaned (garbled encoding).
      const newFull = base + (this.renameOldExt || "");
      const dup = this.files.some(
        (x) => x.id !== f.id && x.name.toLowerCase() === newFull.toLowerCase()
      );
      if (dup) {
        alert("A file with this name already exists.");
        return;
      }

      f.name = newFull;

      if (f.filePath && path.basename(f.filePath) !== f.name) {
        this.$set(f, "__pendingRename", true);
      }

      // NOTE: comment cleaned (garbled encoding).
      if (/\.h(pp|xx)?$/i.test(oldName) && /\.h(pp|xx)?$/i.test(newFull)) {
        const main = this.files.find((ff) => ff.isMain);
        if (main && typeof main.content === "string") {
          const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          // NOTE: comment cleaned (garbled encoding).
          const from = new RegExp(
            `(^|\\s)#\\s*include\\s*(<|")(?:lib/)?${esc(oldName)}(>|")`,
            "gm"
          );
          if (from.test(main.content)) {
            main.content = main.content.replace(
              from,
              (_m, p1, openQ, closeQ) =>
                `${p1}#include ${openQ}lib/${newFull}${closeQ}`
            );
            if (this.activeFile && this.activeFile.id === main.id) {
              const ed = this.getCm();
              if (ed && typeof ed.setValue === "function")
                this._setEditorValue(ed, main.content);
            }
            main.dirty = true;
          }
        }
      }

      this.renameFileDialog = false;
      this.renameTargetId = null;

      // NOTE: comment cleaned (garbled encoding).
      this._syncHeaderTabsIntoBoardInclude();

      this.$nextTick(() => {
        const ed = this.getCm();
        if (ed && ed.layout) ed.layout();
      });
    },

    deleteActiveTab() {
      const f = this.activeFile;
      if (!f || f.isMain) return;
      this.closeTab(f.id);

      this._syncHeaderTabsIntoBoardInclude();
    },

    /* NOTE: comment cleaned (garbled encoding). */
    _snackbar(msg) {
      if (
        this.$global &&
        this.$global.ui &&
        typeof this.$global.ui.snackbar === "function"
      ) {
        this.$global.ui.snackbar(msg);
      }
    },
    _trackSave(ext) {
      if (this.$track && typeof this.$track.event === "function") {
        try {
          const payload = { evLabel: ext, evValue: 1 };
          if (this.$track.clientID) payload.clientID = this.$track.clientID;
          const p = this.$track.event("editor", "save", payload);
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (e) {}
      }
    },

    /* ===== Save current tab ===== */
    async saveActiveTab() {
      const f = this.activeFile;
      if (!f) return;

      // NOTE: comment cleaned (garbled encoding).
      const ed = this.getCm();
      if (ed && typeof ed.getValue === "function") {
        f.content = ed.getValue();
      }

      const hasPath = !!(f.filePath && typeof f.filePath === "string");
      const nameChanged = hasPath && path.basename(f.filePath) !== f.name;

      if (hasPath && (nameChanged || f.__pendingRename)) {
        try {
          const dir = path.dirname(f.filePath);
          const newPath = path.join(dir, f.name);

          try {
            fs.renameSync(f.filePath, newPath);
          } catch (e) {
            // cross-device fallback
            fs.writeFileSync(newPath, f.content || "", "utf8");
            try {
              if (
                fs.existsSync(f.filePath) &&
                path.resolve(f.filePath) !== path.resolve(newPath)
              ) {
                fs.unlinkSync(f.filePath);
              }
            } catch (_) {}
          }

          fs.writeFileSync(newPath, f.content || "", "utf8");

          this.$set(f, "filePath", newPath);
          f.dirty = false;
          this.$set(f, "__pendingRename", false);
          if (this.$global) this.$global.__lastSaveDir = dir;

          this._snackbar("Saved");
          this._trackSave(path.extname(newPath));
          this._syncHeaderTabsIntoBoardInclude();
          return;
        } catch (e) {
          // NOTE: comment cleaned (garbled encoding).
          return await this.saveActiveTabAs();
        }
      }

      if (hasPath) {
        try {
          fs.writeFileSync(f.filePath, f.content || "", "utf8");
          f.dirty = false;
          if (this.$global)
            this.$global.__lastSaveDir = path.dirname(f.filePath);
          this._snackbar("Saved");
          this._trackSave(path.extname(f.filePath));
          this._syncHeaderTabsIntoBoardInclude();
        } catch (e) {
          alert(
            "Save failed:\n" +
              (e && e.message ? e.message : e)
          );
        }
        return;
      }

      // NOTE: comment cleaned (garbled encoding).
      await this.saveActiveTabAs();
      this._syncHeaderTabsIntoBoardInclude();
      if (
        (f.isMain || (f.name && f.name.toLowerCase() === "main.ino")) &&
        f.filePath
      ) {
        this._rememberLastMainPath(f.filePath);
      }
    },

    async saveActiveTabAs() {
      const f = this.activeFile;
      if (!f) return;

      // NOTE: comment cleaned (garbled encoding).
      const ed = this.getCm();
      if (ed && typeof ed.getValue === "function") {
        f.content = ed.getValue();
      }

      const includeDir = this._resolveIncludeDir(); // <board>/include/lib
      const baseName = (f.name && f.name.trim()) || "main.ino";

      let defaultDir;
      if (f.filePath && this.isInBoardLib(f.filePath)) {
        defaultDir =
          (this.$global && this.$global.__lastSaveDir) || os.homedir();
      } else if (!f.filePath && /\.h(pp|xx)?$/i.test(baseName) && includeDir) {
        defaultDir = includeDir;
      } else if (f.filePath) {
        defaultDir = path.dirname(f.filePath);
      } else if (this.$global && this.$global.__lastSaveDir) {
        defaultDir = this.$global.__lastSaveDir;
      } else {
        defaultDir = os.homedir();
      }

      const defaultPath = path.join(defaultDir, baseName);

      // NOTE: comment cleaned (garbled encoding).
      let filePath = await this._showSaveDialogCompat(defaultPath, {
        force: true,
      });
      if (!filePath) {
        this._snackbar && this._snackbar("Canceled");
        return;
      }

      // NOTE: comment cleaned (garbled encoding).
      if (!path.extname(filePath)) {
        const currentExt = path.extname(baseName) || ".ino";
        filePath = `${filePath}${currentExt}`;
      }

      try {
        this.ensureDirSync(path.dirname(filePath));
        fs.writeFileSync(filePath, f.content || "", "utf8");

        this.$set(f, "filePath", filePath);
        f.name = path.basename(filePath);
        f.dirty = false;
        this.$set(f, "__pendingRename", false);
        this.$global && (this.$global.__lastSaveDir = path.dirname(filePath));

        // NOTE: comment cleaned (garbled encoding).
        if (
          /\.h(pp|xx)?$/i.test(f.name) &&
          typeof this._upsertIncludeIntoMain === "function"
        ) {
          this._upsertIncludeIntoMain(f.name);
        }

        this._snackbar && this._snackbar("Save As success");
        this._trackSave(path.extname(filePath));
        this._syncHeaderTabsIntoBoardInclude();
      } catch (e) {
        alert(
          "Save As failed:\n" +
            (e && e.message ? e.message : e)
        );
      }
      if (
        (f.isMain || (f.name && f.name.toLowerCase() === "main.ino")) &&
        f.filePath
      ) {
        this._rememberLastMainPath(f.filePath);
      }
    },

    async _showSaveDialogCompat(defaultPath, opts = {}) {
      const ipc = electron.ipcRenderer;
      const options = {
        title: "Save current tab as...",
        defaultPath,
        filters: [
          {
            name: "Arduino/C++",
            extensions: ["ino", "cpp", "c", "h", "hpp", "hxx"],
          },
          { name: "Text/KBIDE", extensions: ["kbp", "txt"] },
        ],
        forceUserInteraction: !!opts.force,
      };

      // NOTE: comment cleaned (garbled encoding).
      if (ipc && typeof ipc.invoke === "function") {
        try {
          const res = await ipc.invoke("kbide:show-save-dialog", options);
          if (!res) return null;
          if (typeof res === "string") return res || null;
          if (typeof res === "object")
            return res.canceled ? null : res.filePath || null;
          return null;
        } catch (_) {
          /* fallthrough */
        }
      }

      // NOTE: comment cleaned (garbled encoding).
      try {
        const rd = electron.remote && electron.remote.dialog;
        if (rd && typeof rd.showSaveDialog === "function") {
          const win = electron.remote.getCurrentWindow
            ? electron.remote.getCurrentWindow()
            : undefined;
          return await new Promise((resolve) => {
            try {
              rd.showSaveDialog(win, options, (filePath) => {
                resolve(filePath || null);
              });
            } catch (e) {
              resolve(null);
            }
          });
        }
      } catch (_) {
        /* fallthrough */
      }

      // NOTE: comment cleaned (garbled encoding).
      if (ipc && typeof ipc.send === "function") {
        const reqId = `save-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`;
        const replyCh = `kbide:show-save-dialog:result:${reqId}`;
        return await new Promise((resolve) => {
          ipc.once(replyCh, (_e, res) => {
            if (!res) return resolve(null);
            if (typeof res === "string") return resolve(res || null);
            if (typeof res === "object")
              return resolve(res.canceled ? null : res.filePath || null);
            resolve(null);
          });
          ipc.send("kbide:show-save-dialog", { options, reqId });
        });
      }

      return null;
    },

    async _saveOneTabSilently(f) {
      if (!f) return;

      const hasPath = !!(f.filePath && typeof f.filePath === "string");
      const nameChanged = hasPath && path.basename(f.filePath) !== f.name;

      if (hasPath && (nameChanged || f.__pendingRename)) {
        const dir = path.dirname(f.filePath);
        const newPath = path.join(dir, f.name);
        try {
          try {
            fs.renameSync(f.filePath, newPath);
          } catch (e) {
            fs.writeFileSync(newPath, f.content || "", "utf8");
            try {
              if (
                fs.existsSync(f.filePath) &&
                path.resolve(f.filePath) !== path.resolve(newPath)
              ) {
                fs.unlinkSync(f.filePath);
              }
            } catch (_) {}
          }
          fs.writeFileSync(newPath, f.content || "", "utf8");

          this.$set(f, "filePath", newPath);
          this.$set(f, "__pendingRename", false);
          f.dirty = false;
          if (this.$global) this.$global.__lastSaveDir = dir;
          this._trackSave(path.extname(newPath));
          return;
        } catch (e) {
          return await this._saveOneTabAsSilently(f);
        }
      }

      if (hasPath) {
        fs.writeFileSync(f.filePath, f.content || "", "utf8");
        f.dirty = false;
        if (this.$global) this.$global.__lastSaveDir = path.dirname(f.filePath);
        this._trackSave(path.extname(f.filePath));
        return;
      }

      await this._saveOneTabAsSilently(f);
    },

    async saveAllTabs() {
      try {
        const bi =
          (this.$global &&
            this.$global.board &&
            this.$global.board.board_info) ||
          null;
        if (!bi || !bi.dir) {
          this._snackbar && this._snackbar("Board not ready");
          return;
        }

        const fs = require("fs");
        const path = require("path");

        // NOTE: comment cleaned (garbled encoding).
        const includeRoot = path.join(bi.dir, "include");
        const includeLibDir = path.join(includeRoot, "lib");
        this.ensureDirSync(includeLibDir);

        // NOTE: comment cleaned (garbled encoding).
        let targetDir = includeLibDir;
        if (!this.isDirWritable(includeLibDir)) {
          const boardName = bi.name || path.basename(bi.dir);
          const fallbackDir = path.join(
            this._getUserDataDir(),
            "boards",
            boardName,
            "include",
            "lib"
          );
          this.ensureDirSync(fallbackDir);
          if (!this.isDirWritable(fallbackDir)) {
            throw new Error("cannot write include/lib nor fallback dir");
          }
          targetDir = fallbackDir;
        }

        // NOTE: comment cleaned (garbled encoding).
        const ed = this.getCm && this.getCm();
        if (ed && this.activeFile && typeof ed.getValue === "function") {
          this.activeFile.content = ed.getValue();
        }

        for (const f of this.files) {
          // NOTE: comment cleaned (garbled encoding).
          let name = (f.name || "").trim();
          if (!name) name = f.isMain ? "main.ino" : "untitled.h";
          if (!path.extname(name))
            name = f.isMain ? name + ".ino" : name + ".h";

          // NOTE: comment cleaned (garbled encoding).
          let dest = null;
          if (
            f.filePath &&
            (this._isSubPath(includeRoot, f.filePath) ||
              this._isSubPath(targetDir, f.filePath))
          ) {
            dest = f.filePath; // NOTE: comment cleaned (garbled encoding).
          } else {
            // NOTE: comment cleaned (garbled encoding).
            dest = path.join(targetDir, name);
          }

          // NOTE: comment cleaned (garbled encoding).
          this.ensureDirSync(path.dirname(dest));
          fs.writeFileSync(dest, f.content || "", "utf8");

          // NOTE: comment cleaned (garbled encoding).
          this.$set(f, "filePath", dest);
          f.name = path.basename(dest);
          f.dirty = false;
          this.$set(f, "__pendingRename", false);
        }

        // NOTE: comment cleaned (garbled encoding).
        this._syncHeaderTabsIntoBoardInclude(bi);

        // NOTE: comment cleaned (garbled encoding).
        if (this.$global) this.$global.__lastSaveDir = targetDir;
        const main = this._getMainTab && this._getMainTab();
        if (main && main.filePath) this._rememberLastMainPath(main.filePath);

        this._snackbar &&
          this._snackbar(`Saved all (overwrote) to ${targetDir}`);
      } catch (e) {
        alert("Save All failed\n" + (e && e.message ? e.message : e));
      }
    },

    async _saveOneTabAsSilently(f) {
      const baseName = f.name && f.name.trim() ? f.name.trim() : "main.ino";

      // NOTE: comment cleaned (garbled encoding).
      const includeDir = this._resolveIncludeDir();
      const defaultDir =
        (/\.h(pp|xx)?$/i.test(baseName) && includeDir) ||
        (f.filePath && path.dirname(f.filePath)) ||
        (this.$global && this.$global.__lastSaveDir) ||
        os.homedir();

      let filePath = await this._showSaveDialogCompat(
        path.join(defaultDir, baseName)
      );
      if (!filePath) throw new Error("User canceled");

      const extChosen = (path.extname(filePath) || "").trim();
      const currentExt = path.extname(baseName) || ".ino";
      if (!extChosen) filePath = `${filePath}${currentExt}`;

      const dir = path.dirname(filePath);
      this.ensureDirSync(dir);
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch (_) {}
      fs.writeFileSync(filePath, f.content || "", "utf8");

      this.$set(f, "filePath", filePath);
      f.name = path.basename(filePath);
      f.dirty = false;
      this.$set(f, "__pendingRename", false);
      if (this.$global) this.$global.__lastSaveDir = dir;

      this._trackSave(path.extname(filePath));
    },

    /* NOTE: comment cleaned (garbled encoding). */
    _isSubPath(parent, child) {
      const p = path.resolve(parent) + path.sep;
      const c = path.resolve(child);
      return c.startsWith(p);
    },

    /* NOTE: comment cleaned (garbled encoding). */
    _syncHeaderTabsIntoBoardInclude(boardInfo = null) {
      try {
        const bi =
          boardInfo && boardInfo.dir
            ? boardInfo
            : this.$global &&
              this.$global.board &&
              this.$global.board.board_info;
        if (!bi || !bi.dir) return;

        const includeRoot = path.join(bi.dir, "include");
        const includeLibDir = path.join(includeRoot, "lib");
        this.ensureDirSync(includeLibDir);

        const headers = (this.files || []).filter((f) =>
          /\.h(?:pp|hxx)?$/i.test(f.name)
        );

        console.log("[header-sync] includeRoot =", includeRoot);
        console.log("[header-sync] includeLibDir =", includeLibDir);
        console.log(
          "[header-sync] headers =",
          headers.map((f) => f.name)
        );

        // NOTE: comment cleaned (garbled encoding).
        for (const f of headers) {
          let content = f.content;
          if (this.activeFile && this.activeFile.id === f.id) {
            const ed = this.getCm();
            if (ed && typeof ed.getValue === "function")
              content = ed.getValue();
          }

          if (f.filePath && path.isAbsolute(f.filePath)) {
            // NOTE: comment cleaned (garbled encoding).
            if (this._isSubPath(includeRoot, f.filePath)) {
              fs.writeFileSync(f.filePath, content || "", "utf8");
              console.log("[header-sync] wrote (same board):", f.filePath);
            } else {
              console.log("[header-sync] skip (different board):", f.filePath);
            }
            continue;
          }

          // NOTE: comment cleaned (garbled encoding).
          const safeName = path.basename(f.name);
          const p = path.join(includeLibDir, safeName);
          fs.writeFileSync(p, content || "", "utf8");
          console.log("[header-sync] wrote (unsaved -> current board lib):", p);
        }

        if (headers.length === 0) {
          const main = (this.files || []).find((f) => f.isMain);
          if (!main || typeof main.content !== "string") return;

          const includeLines =
            main.content.match(/^\s*#\s*include\s*(<[^>]+>|"[^"]+")/gim) || [];

          for (const line of includeLines) {
            const m = /^\s*#\s*include\s*(?:<([^>]+)>|"([^"]+)")/i.exec(line);
            if (!m) continue;

            const fromAngle = !!m[1]; // <...> = system header
            const incRaw = (m[1] || m[2] || "").trim(); // NOTE: comment cleaned (garbled encoding).
            if (fromAngle) continue; // NOTE: comment cleaned (garbled encoding).

            // NOTE: comment cleaned (garbled encoding).
            const incNorm = incRaw.replace(/\\/g, "/");

            // NOTE: comment cleaned (garbled encoding).
            if (!/^lib\/[A-Za-z0-9_\-\/]+\.(?:h|hpp|hxx)$/i.test(incNorm))
              continue;
            if (incNorm.includes("..")) continue; // NOTE: comment cleaned (garbled encoding).

            const target = path.join(includeRoot, incNorm); // include/lib/xxx.h*
            const dir = path.dirname(target);
            try {
              fs.mkdirSync(dir, { recursive: true });
            } catch (_) {}
            if (!fs.existsSync(target)) {
              fs.writeFileSync(target, "", "utf8");
              console.log("[header-sync] created project header:", target);
            }
          }
        }
      } catch (e) {
        console.log("sync headers failed:", e && e.message ? e.message : e);
      }
    },

    /* ===== Block scope helpers ===== */
    batchUpdateBlockStates(blocks, validBlocks, batchSize = 100) {
      let index = 0;
      const process = (deadline) => {
        while (
          index < blocks.length &&
          (deadline.timeRemaining() > 0 || deadline.didTimeout)
        ) {
          const block = blocks[index++];
          const isInsideAllowed = validBlocks.has(block);
          if (isInsideAllowed) {
            if (block.data === "auto-disabled" && block.disabled) {
              block.setDisabled(false);
              block.data = null;
            }
          } else {
            if (!block.disabled && block.data == null) {
              block.setDisabled(true);
              block.data = "auto-disabled";
            }
          }
        }
        if (index < blocks.length) {
          requestIdleCallback(process, { timeout: 5 });
        }
      };
      requestIdleCallback(process, { timeout: 5 });
    },

    registerWorkspaceListener() {
      const ws = this.workspace;
      if (ws.__autoDisableHooked) return;
      ws.__autoDisableHooked = true;

      ws.addChangeListener((e) => {
        if (!e) return;
        if (!this._isMainWorkspaceEvent(e)) return;
        const types = [
          Blockly.Events.END_DRAG,
          Blockly.Events.CREATE,
          Blockly.Events.DELETE,
          Blockly.Events.MOVE,
        ];
        if (types.includes(e.type)) this._queueAutoDisable();
      });
    },

    autoDisableBlocksOutsideScope() {
      const ws = this.workspace;
      if (!ws) return;

      const allowedRoots = new Set([
        "arduino_init",
        "arduino_loop",
        "procedures_defnoreturn",
        "procedures_defreturn",
      ]);
      const topBlocks = ws.getTopBlocks(false);

      Blockly.Events.setGroup(true);
      Blockly.Events.disable();
      try {
        topBlocks.forEach((root) => {
          const type = root.type || "";
          const allowed =
            allowedRoots.has(type) || type.startsWith("procedures_def");

          // NOTE: comment cleaned (garbled encoding).
          const stack = root
            .getDescendants(false)
            .filter((b) => !(b.isShadow && b.isShadow()));

          if (allowed) {
            // NOTE: comment cleaned (garbled encoding).
            stack.forEach((b) => {
              if (b.data === "auto-disabled") {
                b.setDisabled(false);
                b.data = null;
              }
              // NOTE: comment cleaned (garbled encoding).
              (b.inputList || []).forEach((inp) => {
                const t =
                  inp.connection &&
                  inp.connection.targetBlock &&
                  inp.connection.targetBlock();
                if (t && t.isShadow && t.isShadow()) {
                  try {
                    if (t.disabled || (t.isEnabled && !t.isEnabled()))
                      t.setEnabled(true);
                  } catch (_) {
                    // Keep current shadow state if this build cannot toggle it.
                  }
                }
              });
            });
          } else {
            // NOTE: comment cleaned (garbled encoding).
            stack.forEach((b) => {
              if (!b.disabled && b.data == null) {
                b.setDisabled(true);
                b.data = "auto-disabled"; // NOTE: comment cleaned (garbled encoding).
              }
            });
          }
        });
      } finally {
        Blockly.Events.enable();
        Blockly.Events.setGroup(false);
      }
    },

    checkBlockOutOfFunction() {
      const workspace = this.workspace;
      const topBlocks = workspace.getTopBlocks(false);
      for (const block of topBlocks) {
        const type = block.type;
        if (
          type !== "arduino_init" &&
          type !== "arduino_loop" &&
          !type.startsWith("procedures_def")
        ) {
          return true;
        }
      }
      return false;
    },

    detectTheme() {
      const currentThemeColor = this.$vuetify.theme.primary;
      const getThemeName = this.themeColors.find(
        (theme) => theme.color === currentThemeColor
      );
      this.lightThemeArray.find(
        (t) => getThemeName && t === getThemeName.name
      ) && this.cssTextLight();
      this.darkThemeArray.find(
        (t) => getThemeName && t === getThemeName.name
      ) && this.cssTextDark();
      setTimeout(() => {
        this.lightThemeArray.find(
          (t) => getThemeName && t === getThemeName.name
        ) && this.cssTextLight();
        this.darkThemeArray.find(
          (t) => getThemeName && t === getThemeName.name
        ) && this.cssTextDark();
      }, 5000);
    },

    cssTextLight() {
      let elements = document.getElementsByClassName("blocklyTreeLabel");
      for (let i in elements)
        if (elements.hasOwnProperty(i)) elements[i].classList.add("text-white");
    },
    cssTextDark() {
      let elements = document.getElementsByClassName("blocklyTreeLabel");
      for (let i in elements)
        if (elements.hasOwnProperty(i))
          elements[i].classList.remove("text-white");
    },

    /* ===== Clang Format ===== */
    clangFormat() {
      try {
        const cm = this.getCm();
        let code = "";
        if (this.$global.editor.mode < 3) {
          if (this.$global.editor.rawCodeMode) {
            const gen = this.codegen
              ? this.codegen.generate(this.$global.editor.rawCode)
              : { sourceCode: "" };
            code = reformatCode(gen.sourceCode || "");
            this.$global.editor.previewSourceCode = code;
          } else {
            code = reformatCode(this.$global.editor.previewSourceCode || "");
            this.$global.editor.previewSourceCode = code;
          }
          if (cm && typeof cm.setValue === "function")
            this._setEditorValue(cm, code);
        } else {
          if (this.activeFile) {
            code = reformatCode(this.activeFile.content || "");
            this.activeFile.content = code;
            this.$global.editor.sourceCode = code;
            if (cm && typeof cm.setValue === "function")
              this._setEditorValue(cm, code);
            this.activeFile.dirty = false;
          }
        }
      } catch (e) {
        console.log("clangFormat error:", e);
      }
    },
    _refreshDisabledShadowsAll() {
      try {
        const ws = this.workspace;
        if (!ws) return;
        ws.getTopBlocks(false).forEach((b) => this._refreshDisabledShadows(b));
      } catch (_) {}
    },
    _refreshDisabledShadows(root) {
      if (!root) return;
      const stack = [root];
      while (stack.length) {
        const b = stack.pop();
        const parent = b && b.getParent ? b.getParent() : null;
        const thisAutoDisabled =
          !!(b && (b.data === "auto-disabled" || (b.disabled && b.data)));
        const parentAutoDisabled =
          !!(
            parent &&
            (parent.data === "auto-disabled" ||
              (parent.disabled && parent.data === "auto-disabled"))
          );
        const skipShadowFix = thisAutoDisabled || parentAutoDisabled;

        (b.inputList || []).forEach((inp) => {
          const child =
            inp.connection &&
            inp.connection.targetBlock &&
            inp.connection.targetBlock();
          if (child) {
            if (skipShadowFix) {
              stack.push(child);
              return;
            }
            if (
              child.isShadow &&
              child.isShadow() &&
              child.isEnabled &&
              !child.isEnabled()
            ) {
              try {
                child.setEnabled(true);
              } catch (e) {
                // Do not recreate shadow here; recreation can detach and scatter blocks.
              }
            }
            stack.push(child);
          }
        });
      }
    },
    _recreateShadow(inp, oldShadow) {
      try {
        // NOTE: comment cleaned (garbled encoding).
        const xmlShadow = Blockly.utils.xml.createElement("shadow");
        xmlShadow.setAttribute("type", oldShadow.type);
        const dom = Blockly.Xml.blockToDom(oldShadow); // NOTE: comment cleaned (garbled encoding).
        const fields = dom.getElementsByTagName("field");
        for (let i = 0; i < fields.length; i++) {
          xmlShadow.appendChild(fields[i].cloneNode(true));
        }

        Blockly.Events.setGroup(true);
        oldShadow.dispose(false); // NOTE: comment cleaned (garbled encoding).
        const fresh = Blockly.Xml.domToBlock(xmlShadow, this.workspace);
        // NOTE: comment cleaned (garbled encoding).
        let connected = false;
        if (fresh && fresh.outputConnection && inp.connection) {
          try {
            inp.connection.connect(fresh.outputConnection);
            connected = true;
          } catch (_) {
            connected = false;
          }
        }
        if (!connected && fresh && !fresh.isDisposed()) {
          // Prevent orphan shadow blocks from being left on the workspace.
          fresh.dispose(false);
        }
      } catch (e) {
        // Ignore silently.
      } finally {
        try {
          Blockly.Events.setGroup(false);
        } catch (_) {}
      }
    },
  },
};
</script>

<style>
.vertical-panes-editor > .pane {
  position: relative;
  overflow: hidden;
  padding: 0;
}
/* ====== DARK for Blockly workspace ====== */
.kbide-dark-page .blocklyMainBackground {
  fill: #2b2b2b !important;
}
.kbide-dark-page .blocklyGridPattern line {
  stroke: #444 !important;
}
.kbide-dark-page .blocklyToolboxDiv {
  background-color: #1e1e1e !important;
}
.kbide-dark-page .blocklyTreeLabel {
  color: #ffffff !important;
}
.kbide-dark-page .blocklyTreeRow:hover {
  background-color: #333 !important;
}
.kbide-dark-page #blocklyDiv .blocklyZoom g > circle {
  fill: #3a3a3a !important;
  stroke: #666 !important;
}
.kbide-dark-page #blocklyDiv .blocklyZoom g > path {
  fill: #eaeaea !important;
}
.kbide-dark-page #blocklyDiv .blocklyZoom image {
  filter: saturate(0) brightness(0.9) invert(1);
  background: #3a3a3a;
  border-radius: 50%;
}
.kbide-dark-page #blocklyDiv .blocklyScrollbarBackground {
  fill: #212121 !important;
}
.kbide-dark-page #blocklyDiv .blocklyScrollbarHandle {
  fill: #666 !important;
}

/* NOTE: comment cleaned (garbled encoding). */
.kbide-dark-page .vertical-panes-editor > .pane {
  text-align: left;
  overflow: hidden;
  background: #2b2b2b;
}
.kbide-dark-page .vertical-panes-editor > .pane + .pane {
  border-left: 4px solid #444;
}

/* ====== Dark Toolbar ====== */
.kbide-dark-toolbar .v-toolbar,
.kbide-dark-toolbar .v-toolbar__content {
  background-color: #1e1e1e !important;
  color: #ffffff !important;
}
.kbide-dark-toolbar .v-toolbar .v-btn.v-btn--icon {
  width: 40px;
  height: 40px;
  min-width: 40px;
  padding: 0;
  background-color: #333 !important;
  color: #fff !important;
  border-radius: 50% !important;
  overflow: hidden;
}
.kbide-dark-toolbar .v-toolbar .v-btn.v-btn--icon:hover {
  background-color: #555 !important;
}
.kbide-dark-toolbar .v-toolbar .v-btn.v-btn--icon:before {
  border-radius: 50% !important;
}
.kbide-dark-toolbar .v-toolbar .v-btn.v-btn--icon .v-btn__content {
  background: transparent !important;
  border-radius: 0 !important;
}
.kbide-dark-toolbar .v-icon {
  color: #fff !important;
  opacity: 0.95;
}
.kbide-dark-toolbar .v-divider {
  border-color: #444 !important;
}

/* ====== Layout ====== */
.editor {
  width: 100%;
  height: 100%;
}
.line-error {
  background: rgba(251, 0, 26, 0.34) !important;
  color: #fff7fb !important;
}
.vertical-panes-editor {
  width: 100%;
  height: 100%;
  border: 1px solid #333;
}
.vertical-panes-editor .multipane-resizer {
  width: 5px;
  height: 100%;
  margin-left: 0;
  left: 0;
  background-color: #555;
}
.CodeMirror {
  border: 1px solid #444;
  height: 100%;
}

/* toolbox scroll */
.blocklyToolboxDiv {
  overflow: scroll;
}
.blocklyHtmlInput {
  background-color: white !important;
}

/* advanced dialog */
.CodeMirror-advanced-dialog {
  width: 400px;
  display: block;
  position: absolute;
  z-index: 999;
  background-color: #333;
  padding: 6px;
  right: 30px;
  top: 0;
  color: wheat;
  box-shadow: 2px 2px 6px 1px #666;
}
.CodeMirror-advanced-dialog input {
  border: none;
  outline: none;
  background: transparent;
  width: 5em;
  background-color: #555;
  color: wheat;
}
.CodeMirror-advanced-dialog button {
  font-size: 70%;
}
.CodeMirror-advanced-dialog .row {
  display: flex;
  width: 100%;
  align-items: center;
}
.CodeMirror-advanced-dialog input[type="text"] {
  display: inline-block;
  margin: 10px;
  flex: 1 1 auto;
}
.CodeMirror-advanced-dialog input::placeholder {
  color: #999;
  opacity: 1;
}

/* Tabs style */
.editor-tabs {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  position: relative;
}
.v-tabs .v-tab {
  min-width: 0;
}

/* NOTE: comment cleaned (garbled encoding). */
.tabs-actions-right {
  margin-left: auto;
}

/* NOTE: comment cleaned (garbled encoding). */
.kbide-dialog-actions {
  display: flex;
  flex-direction: column;
}

/* NOTE: comment cleaned (garbled encoding). */
.kbide-dialog-actions .v-btn.v-btn--disabled .v-icon {
  color: #bdbdbd !important;
}
/* NOTE: comment cleaned (garbled encoding). */
.editor-tabs .v-tabs .v-tab,
.editor-tabs .v-tabs .v-tab__content,
.editor-tabs .v-tabs .v-tab__content span {
  text-transform: none !important;
  letter-spacing: normal !important;
}
/* NOTE: comment cleaned (garbled encoding). */
.editor-tabs .tabs-actions-right .tab-menu-btn {
  border-radius: 0 !important; /* Keep square edge to match adjacent tab buttons. */
  overflow: hidden; /* Clip ripple/highlight to button bounds. */
}

/* NOTE: comment cleaned (garbled encoding). */
.editor-tabs .tabs-actions-right .tab-menu-btn::before {
  opacity: 0; /* Hide default Vuetify overlay until hover/focus. */
  background: #272727 !important; /* Preserve existing dark action-button style. */
  border-radius: 0 !important; /* Keep geometry consistent with the tab row. */
}

/* NOTE: comment cleaned (garbled encoding). */
.editor-tabs .tabs-actions-right .tab-menu-btn:hover::before,
.editor-tabs .tabs-actions-right .tab-menu-btn:focus::before,
.editor-tabs .tabs-actions-right .tab-menu-btn:active::before {
  opacity: 1 !important;
}

/* NOTE: comment cleaned (garbled encoding). */
.editor-tabs .tabs-actions-right .tab-menu-btn .v-ripple__container {
  display: none !important;
}
/* NOTE: comment cleaned (garbled encoding). */
.pane--code {
  display: flex;
  flex-direction: column;
  min-height: 0; /* Allow child editor pane to shrink inside flex layout. */
}

/* NOTE: comment cleaned (garbled encoding). */
.pane--code .editor {
  flex: 1 1 auto;
  min-height: 0; /* Prevent overflow issues when Monaco enables scroll. */
  height: auto !important; /* Override forced height so flex sizing can control it. */
}
</style>
