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
      <div
        v-show="flyoutHScrollVisible"
        class="kb-flyout-hscroll"
        :style="{
          top: `${flyoutHScrollTop}px`,
          left: `${flyoutHScrollLeft}px`,
          width: `${flyoutHScrollWidth}px`,
        }"
      >
        <input
          type="range"
          min="0"
          :max="flyoutHScrollMax"
          step="1"
          v-model.number="flyoutHScrollValue"
          :disabled="flyoutHScrollMax <= 0"
          @input="onFlyoutHScrollInput"
        />
      </div>
      <div
        v-show="flyoutResizeHandleVisible"
        class="kb-flyout-resize-handle"
        :class="{ 'kb-flyout-resize-handle--active': _flyoutResizeActive }"
        :style="{
          left: `${flyoutPanelLeft + flyoutPanelWidth}px`,
          top: `${flyoutPanelTop}px`,
          height: `${flyoutPanelHeight}px`,
        }"
        title="Drag to resize block panel"
        @mousedown.stop.prevent="onFlyoutResizeHandleDown"
        @dblclick.stop.prevent="resetFlyoutPanelWidth"
      ></div>
      <div
        v-show="mutatorColorPanelVisible"
        :class="`mutator-color-panel mutator-color-panel--${mutatorColorPanelDock}`"
        :style="{
          left: `${mutatorColorPanelLeft}px`,
          top: `${mutatorColorPanelTop}px`,
          width: `${mutatorColorPanelWidth}px`,
        }"
      >
        <div class="mutator-color-panel__card">
          <div class="mutator-color-panel__row">
            <button
              type="button"
              class="mutator-color-panel__wheel"
              title="Open color wheel"
              @mousedown.stop.prevent
              @click.stop="openMutatorColorWheel($event)"
            >
              <span class="mutator-color-panel__wheel-icon">W</span>
            </button>
            <span
              class="mutator-color-panel__current"
              :style="{ backgroundColor: mutatorColorPanelValue }"
              title="Current color"
            ></span>
            <button
              type="button"
              class="mutator-color-panel__auto"
              title="Reset to default color"
              @mousedown.stop.prevent
              @click="clearMutatorColorFromPanel"
            >
              <span class="mutator-color-panel__auto-icon" aria-hidden="true"
                >R</span
              >
            </button>
          </div>
        </div>
      </div>
      <div
        v-show="mutatorColorWheelVisible"
        class="mutator-color-wheel"
        :style="{
          left: `${mutatorColorWheelLeft}px`,
          top: `${mutatorColorWheelTop}px`,
        }"
      >
        <div class="mutator-color-wheel__header">
          <button
            class="mutator-color-wheel__close"
            title="ปิด"
            @click.stop="closeMutatorColorWheel"
          >
            ×
          </button>
        </div>
        <div
          ref="mutatorColorWheelDisc"
          class="mutator-color-wheel__disc"
          @mousedown.stop.prevent="onMutatorColorWheelDown"
          @touchstart.stop.prevent="onMutatorColorWheelDown"
        >
          <div
            class="mutator-color-wheel__thumb"
            :style="mutatorColorWheelThumbStyle"
          ></div>
        </div>
        <div class="mutator-color-wheel__lightness">
          <span>L</span>
          <input
            type="range"
            min="25"
            max="75"
            step="1"
            v-model.number="mutatorColorWheelLightness"
            @input="onMutatorColorWheelTune"
          />
        </div>
      </div>
      <input
        ref="inlineMutatorColorPicker"
        class="inline-mutator-color-picker"
        type="color"
        @input="onInlineMutatorColorPick($event.target.value)"
        @change="onInlineMutatorColorPick($event.target.value)"
      />

      <xml id="toolbox" ref="toolbox" style="display: none">
        <category name="Basic" colour="160" icon="/static/icons/SVG/c1.svg">
          <block type="basic_led16x8"></block>
        </category>
      </xml>

      <!-- Variable Dialog -->
      <v-dialog
        v-model="variableDialog"
        persistent
        max-width="600px"
        content-class="kbide-theme-dialog"
      >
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
              @click="_onVariableDialogClose"
            >
              Close
            </v-btn>

            <v-btn
              color="blue darken-1"
              flat
              :disabled="!validated"
              @click="_onVariableDialogSave"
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

      <v-btn
        icon
        small
        class="block-search-btn"
        title="Search box code (Ctrl+F)"
        @click="openBlockSearchDialog"
      >
        <v-icon small>fa-search</v-icon>
      </v-btn>
      <div
        v-show="trashOverlayVisible"
        class="blockly-trash-icon-overlay"
        :style="{
          left: `${trashOverlayLeft}px`,
          top: `${trashOverlayTop}px`,
        }"
      >
        <v-icon small>fa-trash</v-icon>
      </div>

      <div class="blockly-control-buttons">
        <button
          type="button"
          class="blockly-control-btn"
          title="Center view"
          aria-label="Center view"
          @click="onBlocklyCenterView"
        >
          <v-icon small>fa-crosshairs</v-icon>
        </button>
        <button
          type="button"
          class="blockly-control-btn"
          title="Zoom in"
          aria-label="Zoom in"
          @click="onBlocklyZoomIn"
        >
          <v-icon small>fa-search-plus</v-icon>
        </button>
        <button
          type="button"
          class="blockly-control-btn"
          title="Zoom out"
          aria-label="Zoom out"
          @click="onBlocklyZoomOut"
        >
          <v-icon small>fa-search-minus</v-icon>
        </button>
      </div>

      <v-dialog
        v-model="blockSearchDialog"
        persistent
        max-width="680px"
        content-class="block-search-dialog"
      >
        <v-card>
          <v-card-title class="headline py-2 px-3">
            Search Box Code
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pb-2">
            <v-text-field
              ref="blockSearchInput"
              v-model="blockSearchQuery"
              class="block-search-input"
              placeholder="Search by block name, type, or category"
              clearable
              autofocus
              prepend-icon="fa-search"
            />

            <v-list
              v-show="hasBlockSearchQuery"
              dense
              class="block-search-results"
              :class="{
                'block-search-results-empty':
                  !hasBlockSearchQuery || filteredBlockSearchItems.length === 0,
              }"
            >
              <v-list-tile
                v-for="(item, index) in filteredBlockSearchItems"
                :key="`${item.type}:${item.category}`"
                @click="onSelectBlockSearchItem(item)"
              >
                <v-list-tile-content>
                  <v-list-tile-title>
                    {{
                      item.displayName ||
                      item.legacyLabel ||
                      item.label ||
                      item.type
                    }}
                  </v-list-tile-title>
                  <v-list-tile-sub-title class="block-search-preview-row">
                    <span
                      class="block-search-preview-svg"
                      v-html="getBlockSearchPreviewHtml(item, index)"
                    ></span>
                  </v-list-tile-sub-title>
                  <v-list-tile-sub-title>
                    {{ item.category }}
                    |
                    {{ item.type }}
                  </v-list-tile-sub-title>
                </v-list-tile-content>
              </v-list-tile>

              <v-list-tile
                v-if="!hasBlockSearchQuery"
                class="block-search-empty-tile"
              >
                <v-list-tile-content>
                  <v-list-tile-title>
                    Type a keyword to search box code
                  </v-list-tile-title>
                </v-list-tile-content>
              </v-list-tile>

              <v-list-tile
                v-else-if="filteredBlockSearchItems.length === 0"
                class="block-search-no-results-tile"
              >
                <v-list-tile-content>
                  <v-list-tile-title>No box code found</v-list-tile-title>
                </v-list-tile-content>
              </v-list-tile>
            </v-list>
          </v-card-text>
          <v-card-actions class="justify-end">
            <v-btn
              class="block-search-close-btn"
              flat
              small
              @click="closeBlockSearchDialog"
              >Close</v-btn
            >
          </v-card-actions>
        </v-card>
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

          <v-dialog
            v-model="actionsDialog"
            max-width="360px"
            content-class="kbide-theme-dialog"
          >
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
          <v-dialog
            v-model="newFileDialog"
            max-width="420px"
            content-class="kbide-theme-dialog"
          >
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
          <v-dialog
            v-model="renameFileDialog"
            max-width="420px"
            content-class="kbide-theme-dialog"
          >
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
                      ? 'Current extension: ' + renameOldExt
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

// Fix: procedure call block shows parameters on separate rows with no default value.
// Patch updateShape_ to set inline layout and attach a math_number shadow to each ARG input.
(function patchProceduresCallShape() {
  ["procedures_callnoreturn", "procedures_callreturn"].forEach(function(type) {
    var proto = Blockly.Blocks[type];
    if (!proto || !proto.updateShape_) return;
    var origUpdateShape = proto.updateShape_;
    proto.updateShape_ = function() {
      origUpdateShape.call(this);
      var argCount = this.arguments_.length;
      if (argCount === 0) return;
      for (var i = 0; i < argCount; i++) {
        var input = this.getInput("ARG" + i);
        if (!input) continue;
        input.setAlign(Blockly.ALIGN_LEFT);
        if (!input.connection || input.connection.isConnected()) continue;
        if (!input.connection.getShadowDom || !input.connection.getShadowDom()) {
          var shadow = document.createElement("shadow");
          shadow.setAttribute("type", "math_number");
          var f = document.createElement("field");
          f.setAttribute("name", "NUM");
          f.textContent = "0";
          shadow.appendChild(f);
          input.connection.setShadowDom(shadow);
        }
        if (input.connection.respawnShadow_) {
          var prev = Blockly.Events.recordUndo;
          Blockly.Events.recordUndo = true;
          try { input.connection.respawnShadow_(); } catch(e) {}
          Blockly.Events.recordUndo = prev;
        }
      }
      this.setInputsInline(false);
    };
  });
})();

// Fix: procedure parameter variables are not deleted when a function block is deleted.
// Patch Block.prototype.dispose to clean up parameter variables after the block is gone.
(function patchBlockDispose() {
  if (!Blockly.Block || !Blockly.Block.prototype) return;
  var origDispose = Blockly.Block.prototype.dispose;
  Blockly.Block.prototype.dispose = function(healStack) {
    var isProcDef = this.type === "procedures_defnoreturn" || this.type === "procedures_defreturn";
    var savedArgs = isProcDef && Array.isArray(this.arguments_) ? this.arguments_.slice() : [];
    var savedWs = this.workspace;
    origDispose.call(this, healStack);
    if (!savedArgs.length || !savedWs || typeof savedWs.getAllBlocks !== "function") return;
    if (savedWs.isClearing) return;
    var allBlocks = savedWs.getAllBlocks();
    savedArgs.forEach(function(argName) {
      var v = savedWs.getVariable(argName, "");
      if (!v) return;
      var stillUsed = allBlocks.some(function(b) {
        return (b.type === "procedures_defnoreturn" || b.type === "procedures_defreturn") &&
               Array.isArray(b.arguments_) && b.arguments_.indexOf(argName) !== -1;
      });
      if (!stillUsed) {
        try { savedWs.deleteVariableById(v.getId()); } catch(e) {}
      }
    });
  };
})();

// Fix: procedure mutator leaks stale variable when renaming a parameter.
// Patch compose() on both procedure block types — compose is called on every
// mutator change, so we compare oldArgs vs newArgs and delete orphaned variables
// that are no longer referenced by any procedure in the workspace.
(function patchProceduresCompose() {
  ["procedures_defnoreturn", "procedures_defreturn"].forEach(function(type) {
    var proto = Blockly.Blocks[type];
    if (!proto || !proto.compose) return;
    var origCompose = proto.compose;
    proto.compose = function(a) {
      var oldArgs = Array.isArray(this.arguments_) ? this.arguments_.slice() : [];
      origCompose.call(this, a);
      var newArgs = this.arguments_ || [];
      var ws = this.workspace;
      if (!ws || typeof ws.getAllBlocks !== "function") return;
      var self = this;
      var allBlocks = ws.getAllBlocks();
      oldArgs.forEach(function(oldArg) {
        if (newArgs.indexOf(oldArg) !== -1) return;
        var v = ws.getVariable(oldArg, "");
        if (!v) return;
        var stillUsed = allBlocks.some(function(b) {
          return b !== self &&
                 (b.type === "procedures_defnoreturn" || b.type === "procedures_defreturn") &&
                 Array.isArray(b.arguments_) && b.arguments_.indexOf(oldArg) !== -1;
        });
        if (!stillUsed) {
          try { ws.deleteVariableById(v.getId()); } catch(e) { /* variable protected, skip */ }
        }
      });
    };
  });
})();
import util from "@/engine/utils";
const fs = require("fs");
import plug from "@/engine/PluginManager";
import {
  applyCategoryColors,
  resolveCategoryColor,
} from "@/engine/components/editor/utils/categoryColors";
// NOTE:
// Toolbox colors come from the shared category color utility.
// Block colors are centrally patched from toolbox/category metadata here,
// so boards do not need one-by-one setColour(...) edits for theme alignment.

/* Polyfill: requestIdleCallback */
if (!window.requestIdleCallback) {
  window.requestIdleCallback = (cb) =>
    setTimeout(() => cb({ timeRemaining: () => 0, didTimeout: true }), 1);
}

const WORKSPACE_SYNC_EVENT_TYPES = new Set(
  [
    Blockly.Events.CREATE,
    Blockly.Events.DELETE,
    Blockly.Events.CHANGE,
    Blockly.Events.MOVE,
    Blockly.Events.VAR_CREATE,
    Blockly.Events.VAR_DELETE,
    Blockly.Events.VAR_RENAME,
  ].filter((t) => t != null)
);
const ENABLE_WORKSPACE_STRUCTURE_HINT = false;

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
        let subColour = element.color ? `colour="${element.color}" ` : "";
        res += `<category name="${element.name}" ${subColour}${custom}icon="${element.icon}">${insideBlock}</category>`;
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

const getTopLevelBlockTypeFromXml = function (xml) {
  if (!xml) return null;
  try {
    const wrapped = xmlParser.parseFromString(`<xml>${xml}</xml>`, "text/xml");
    const root = wrapped && wrapped.documentElement;
    if (!root || !root.childNodes) return null;
    for (let i = 0; i < root.childNodes.length; i++) {
      const node = root.childNodes[i];
      if (!node || node.nodeType !== 1) continue;
      if (String(node.nodeName || "").toLowerCase() !== "block") continue;
      return node.getAttribute("type") || null;
    }
  } catch (_) {}
  return null;
};

const appendBlockTypeCategoryColorMap = function (targetMap, entries, ctx) {
  if (!Array.isArray(entries)) return;
  entries.forEach((entry) => {
    if (entry == null) return;

    if (typeof entry === "string") {
      if (ctx.currentColor && !targetMap[entry]) {
        targetMap[entry] = ctx.currentColor;
      }
      return;
    }

    if (typeof entry !== "object") return;

    const isTopLevelCategory = ctx.level === 0;
    const isNestedCategory = entry.type === "category";
    if (isTopLevelCategory || isNestedCategory) {
      const categoryColor =
        isTopLevelCategory || !ctx.currentColor
          ? resolveCategoryColor(
              ctx.boardName,
              entry.name || null,
              ctx.state.categoryIndex++,
              ctx.doc,
              ctx.options
            )
          : ctx.currentColor;
      appendBlockTypeCategoryColorMap(targetMap, entry.blocks, {
        ...ctx,
        level: ctx.level + 1,
        currentColor: categoryColor,
      });
      return;
    }

    if ("mutation" in entry) return;

    if (entry.xml) {
      const type = getTopLevelBlockTypeFromXml(entry.xml);
      if (type && ctx.currentColor && !targetMap[type]) {
        targetMap[type] = ctx.currentColor;
      }
      return;
    }

    if (typeof entry.name === "string") {
      if (ctx.currentColor && !targetMap[entry.name]) {
        targetMap[entry.name] = ctx.currentColor;
      }
    }
  });
};

const buildBlockTypeCategoryColorMap = function (
  blockConfig,
  boardName,
  doc = document,
  options = {}
) {
  const targetMap = {};
  const ctx = {
    boardName,
    doc,
    options,
    level: 0,
    currentColor: null,
    state: { categoryIndex: 0 },
  };

  if (blockConfig && Array.isArray(blockConfig.blocks)) {
    appendBlockTypeCategoryColorMap(targetMap, blockConfig.blocks, ctx);
  }
  if (blockConfig && Array.isArray(blockConfig.base_blocks)) {
    appendBlockTypeCategoryColorMap(targetMap, blockConfig.base_blocks, ctx);
  }

  return targetMap;
};

const BLOCK_TYPE_COLOR_OVERRIDES = Object.freeze({
  // Keep setup/loop in the same navy theme but with higher contrast on dark workspace.
  arduino_init: "#1b4f99",
  arduino_loop: "#1b4f99",
});
const MUTATOR_COLOR_STATE_ATTR = "data-kbide-mutator-colors";

const normalizeHexColor = function (value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const hex = raw.startsWith("#") ? raw : `#${raw}`;
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : "";
};

const applyBlockTypeColorOverrides = function (baseMap = {}, options = {}) {
  const merged = {
    ...baseMap,
    ...BLOCK_TYPE_COLOR_OVERRIDES,
  };

  const pickFirstColor = (types = []) => {
    for (let i = 0; i < types.length; i += 1) {
      const t = String(types[i] || "");
      if (!t) continue;
      const c = merged[t];
      if (c) return c;
    }
    return "";
  };

  // Custom mutator colors:
  // - Logic IF/DO (gear): controls_if + mutator helper blocks
  // - Functions (gear): procedures_def* + mutator helper blocks
  const userLogicMutatorColor = normalizeHexColor(options.logicMutatorColor);
  const logicMutatorColor =
    userLogicMutatorColor ||
    pickFirstColor([
      "controls_if",
      "logic_compare",
      "logic_operation",
      "logic_boolean",
    ]) ||
    "#9c3f7d";
  [
    "controls_if",
    "controls_if_if",
    "controls_if_elseif",
    "controls_if_else",
  ].forEach((type) => {
    merged[type] = logicMutatorColor;
  });

  const userFunctionMutatorColor = normalizeHexColor(
    options.functionMutatorColor
  );
  const functionMutatorColor =
    userFunctionMutatorColor ||
    pickFirstColor([
      "procedures_defnoreturn",
      "procedures_defreturn",
      "procedures_callnoreturn",
      "procedures_callreturn",
    ]) ||
    "#e03131";
  [
    "procedures_defnoreturn",
    "procedures_defreturn",
    "procedures_callnoreturn",
    "procedures_callreturn",
    "procedures_ifreturn",
    "procedures_mutatorcontainer",
    "procedures_mutatorarg",
  ].forEach((type) => {
    merged[type] = functionMutatorColor;
  });

  return merged;
};

const appendToolboxCategoryColorMap = function (targetMap, entries, ctx) {
  if (!Array.isArray(entries)) return;
  entries.forEach((entry) => {
    if (!entry || typeof entry !== "object") return;

    const isTopLevelCategory = ctx.level === 0;
    const isNestedCategory = entry.type === "category";
    if (!isTopLevelCategory && !isNestedCategory) return;

    const categoryColor =
      isTopLevelCategory || !ctx.currentColor
        ? resolveCategoryColor(
            ctx.boardName,
            entry.name || null,
            ctx.state.categoryIndex++,
            ctx.doc,
            ctx.options
          )
        : ctx.currentColor;

    if (entry.name && !targetMap[entry.name]) {
      targetMap[entry.name] = categoryColor;
    }

    appendToolboxCategoryColorMap(targetMap, entry.blocks, {
      ...ctx,
      level: ctx.level + 1,
      currentColor: categoryColor,
    });
  });
};

const buildToolboxCategoryColorMap = function (
  blockConfig,
  boardName,
  doc = document,
  options = {}
) {
  const targetMap = {};
  const ctx = {
    boardName,
    doc,
    options,
    level: 0,
    currentColor: null,
    state: { categoryIndex: 0 },
  };

  if (blockConfig && Array.isArray(blockConfig.blocks)) {
    appendToolboxCategoryColorMap(targetMap, blockConfig.blocks, ctx);
  }
  if (blockConfig && Array.isArray(blockConfig.base_blocks)) {
    appendToolboxCategoryColorMap(targetMap, blockConfig.base_blocks, ctx);
  }

  return targetMap;
};

const toBlockTypeLabel = function (type) {
  const raw = String(type || "").trim();
  if (!raw) return "Unknown block";
  // Keep underscore style (real type name), but uppercase the leading alpha prefix.
  // Example: sw1_press -> SW1_press
  return raw.replace(/^([a-z]+)/, (m) => m.toUpperCase());
};

const toLegacyBlockLabel = function (type) {
  const raw = String(type || "")
    .replace(/^[^:]+:/, "")
    .trim();
  if (!raw) return "Unknown block";
  return raw
    .split(/[_-]+/)
    .filter((s) => s)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
};

const appendBlockSearchIndex = function (targetList, dedupSet, entries, ctx) {
  if (!Array.isArray(entries)) return;
  const pushType = (type, blockXml = "") => {
    const safeType = String(type || "").trim();
    if (!safeType || dedupSet.has(safeType)) return;
    dedupSet.add(safeType);
    targetList.push({
      type: safeType,
      label: toBlockTypeLabel(safeType),
      displayName: toLegacyBlockLabel(safeType),
      legacyLabel: toLegacyBlockLabel(safeType),
      category: ctx.currentCategoryName || "General",
      xml: String(blockXml || ""),
    });
  };

  entries.forEach((entry) => {
    if (entry == null) return;

    if (typeof entry === "string") {
      pushType(entry);
      return;
    }

    if (typeof entry !== "object") return;

    const isTopLevelCategory = ctx.level === 0;
    const isNestedCategory = entry.type === "category";
    if (isTopLevelCategory || isNestedCategory) {
      appendBlockSearchIndex(targetList, dedupSet, entry.blocks, {
        ...ctx,
        level: ctx.level + 1,
        currentCategoryName: entry.name || ctx.currentCategoryName || "General",
      });
      return;
    }

    if ("mutation" in entry) return;

    if (entry.xml) {
      const type = getTopLevelBlockTypeFromXml(entry.xml);
      if (type) pushType(type, entry.xml);
      return;
    }

    if (typeof entry.name === "string") {
      pushType(entry.name);
    }
  });
};

const buildBlockSearchIndex = function (blockConfig) {
  const targetList = [];
  const dedupSet = new Set();
  const baseCtx = { level: 0, currentCategoryName: "General" };

  if (blockConfig && Array.isArray(blockConfig.blocks)) {
    appendBlockSearchIndex(targetList, dedupSet, blockConfig.blocks, baseCtx);
  }
  if (blockConfig && Array.isArray(blockConfig.base_blocks)) {
    appendBlockSearchIndex(
      targetList,
      dedupSet,
      blockConfig.base_blocks,
      baseCtx
    );
  }

  return targetList;
};

const buildBlockSearchIndexFromToolboxDom = function (toolboxDom) {
  if (!toolboxDom) return [];
  const targetList = [];
  const dedupSet = new Set();

  const pushType = function (type, categoryName, blockXml = "") {
    const safeType = String(type || "").trim();
    if (!safeType || dedupSet.has(safeType)) return;
    dedupSet.add(safeType);
    targetList.push({
      type: safeType,
      label: toBlockTypeLabel(safeType),
      displayName: toLegacyBlockLabel(safeType),
      legacyLabel: toLegacyBlockLabel(safeType),
      category: String(categoryName || "General"),
      xml: String(blockXml || ""),
    });
  };

  const walkCategory = function (categoryNode, categoryName) {
    if (!categoryNode || !categoryNode.childNodes) return;
    for (let i = 0; i < categoryNode.childNodes.length; i++) {
      const child = categoryNode.childNodes[i];
      if (!child || child.nodeType !== 1) continue;
      const tag = String(child.nodeName || "").toLowerCase();
      if (tag === "block") {
        let blockXml = "";
        try {
          if (typeof XMLSerializer !== "undefined") {
            blockXml = new XMLSerializer().serializeToString(child);
          } else {
            blockXml = child.outerHTML || "";
          }
        } catch (_) {}
        pushType(child.getAttribute("type"), categoryName, blockXml);
      } else if (tag === "category") {
        walkCategory(child, child.getAttribute("name") || categoryName);
      }
    }
  };

  const rootNodes = toolboxDom.childNodes || [];
  for (let i = 0; i < rootNodes.length; i++) {
    const node = rootNodes[i];
    if (!node || node.nodeType !== 1) continue;
    const tag = String(node.nodeName || "").toLowerCase();
    if (tag !== "category") continue;
    const categoryName = node.getAttribute("name") || "General";
    walkCategory(node, categoryName);
  }

  return targetList;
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
      var _pluginCfgPath = `${pluginBlockDirectory}/config.js`;
      Object.keys(util.requireFunc.cache || {}).forEach(function(k) {
        if (k === _pluginCfgPath || k.replace(/\\/g, '/') === _pluginCfgPath.replace(/\\/g, '/')) {
          delete util.requireFunc.cache[k];
        }
      });
      let blockConfig = util.requireFunc(_pluginCfgPath);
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
  blockConfig.base_blocks = blockConfig.base_blocks || [];
  blockConfig.blocks = blockConfig.blocks || [];
  blockConfig.base_blocks.sort((a, b) => (a.index > b.index ? 1 : -1));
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
  let platformBlockFile = `${util.resolvePlatformDir(boardInfo.platform)}/block/config.js`;
  Object.keys(util.requireFunc.cache).map((file) => {
    if (file.endsWith("block\\config.js") || file.endsWith("block/config.js")) {
      delete util.requireFunc.cache[file];
    }
  });
  let platformBlocks = util.fs.existsSync(platformBlockFile)
    ? util.requireFunc(platformBlockFile)
    : {};
  let boardBlocks = util.fs.existsSync(boardBlockFile)
    ? util.requireFunc(boardBlockFile)
    : {};
  let blockConfig = Object.assign(platformBlocks, boardBlocks);
  return mergeBlockConfig(blockConfig);
};

const initBlockly = function (boardInfo) {
  let platformName = boardInfo.platform;
  let blockyDir = `${boardInfo.dir}/block`;
  let platformBlockDir = `${util.resolvePlatformDir(platformName)}/block`;
  const normalizePath = (p) => String(p || "").replace(/\\/g, "/");
  const boardBlockDirNorm = normalizePath(blockyDir) + "/";
  const platformBlockDirNorm = normalizePath(platformBlockDir) + "/";

  // Clear require cache for board/platform block modules so edited block files
  // are reloaded immediately without restarting the whole app.
  Object.keys(util.requireFunc.cache || {}).forEach((file) => {
    const norm = normalizePath(file);
    if (
      norm.startsWith(boardBlockDirNorm) ||
      norm.startsWith(platformBlockDirNorm)
    ) {
      delete util.requireFunc.cache[file];
    }
  });

  let platformBlockFile = util.fs.existsSync(platformBlockDir)
    ? util.fs.readdirSync(platformBlockDir).map((obj) => `${platformBlockDir}/${obj}`)
    : [];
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
      // Ignore editor backup/duplicate files such as "xxx - Copy.js".
      if (/\s-\sCopy\.js$/i.test(name)) return;
      if (name.startsWith("block") && name.endsWith("js")) {
        const generatorFile = name.replace("block", "generator");
        const generatorPath = `${path.dirname(element)}/${generatorFile}`;
        util.requireFunc(element)(Blockly);
        if (util.fs.existsSync(generatorPath)) {
          util.requireFunc(generatorPath)(Blockly);
        } else {
          console.warn(
            `[blockly] generator not found for ${name}: expected ${generatorFile}`
          );
        }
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
      _variableCallback: null,
      variable_name_validator: (value) => {
        const pattern =
          /^([A-Za-z_\u0E00-\u0E7F])([A-Za-z0-9_\u0E00-\u0E7F]*)$/;
        this.validated = pattern.test(String(value || ""));
        if (value == null || value === "") this.validated = false;
        return this.validated || "Invalid variable name";
      },

      musicDialog: false,
      ttsDialog: false,
      blockSearchDialog: false,
      blockSearchQuery: "",
      blockSearchItems: [],
      _blockSearchDisplayNameCache: {},
      _blockSearchPreviewSvgCache: {},
      _blockSearchPreviewWorkspace: null,
      _blockSearchPreviewHost: null,

      actionsDialog: false,
      newFileDialog: false,
      newFileName: "",

      renameFileDialog: false,
      renameFileName: "",
      renameOldExt: "",
      renameTargetId: null,

      themeColors: [
        { name: "kbideNavy", color: "#041634" },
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
      darkThemeArray: [
        "kbideNavy",
        "blue",
        "lightBlue",
        "teal",
        "orange",
        "cyan",
        "green",
      ],

      /* Tabs state */
      files: [], // [{id,name,language,content,dirty,isMain,filePath?}]
      activeFileId: null,
      activeTabIndex: 0,
      _syncHeadersTimer: null,
      _workspaceSyncTimer: null,
      _blockXmlSyncTimer: null,
      _previewSyncTimer: null,
      _workspaceSyncSeq: 0,
      _blockXmlSyncSeq: 0,
      _previewSyncSeq: 0,
      _resizeRaf: null,
      _toolboxMutationRaf: null,
      _toolboxDragColorTimer: null,
      _brokenFieldFixTimer: null,
      _lastBrokenFieldFixAt: 0,
      _dragDisableRaf: null,
      _dragDisableWatch: false,
      _autoDisableQueued: false,
      _autoDisableAfterDrag: false,
      _legacyAutoDisabledDirty: true,
      _pendingCreatedBlockIds: new Set(),
      _scopeWarnLastAt: 0,
      _categoryColorTimer: null,
      _categoryColorRaf: null,
      _lastCategoryColorApplyAt: 0,
      _adaptivePerfEnabled: true,
      _adaptivePerfMode: "normal",
      _adaptivePerfSyncTimer: null,
      _lastAdaptivePerfModeSyncAt: 0,
      _perfSettingWatchStop: null,
      _flyoutHScrollTimer: null,
      _baseBlockCategoryColorMap: {},
      _blockCategoryColorMap: {},
      _toolboxCategoryColorMap: {},
      _lastFlyoutCategoryColorKey: "",
      _skipCategoryColorUntil: 0,
      _mutatorOpen: false,
      _pendingWorkspaceSyncAfterMutator: false,
      _suppressHeavyUntil: 0,
      _workspaceBlockCountCache: 0,
      _workspaceBlockCountAt: 0,
      _lastWorkspaceCodeSyncAt: 0,
      _lastBlockXmlSyncAt: 0,
      _lastPreviewSourceRefreshAt: 0,
      _lastPreviewSourceRawCode: "",
      _previewFormatWorker: null,
      _previewFormatPending: new Map(),
      _previewFormatReqSeq: 0,
      _previewFormatRefreshSeq: 0,
      _previewCodegenPath: "",
      _previewWorkerContext: null,
      _programmaticEditorUpdate: 0,
      _programmaticEditorValue: "",
      _ignoreMonacoUntil: 0,
      _bulkWorkspaceLoad: false,
      flyoutHScrollVisible: false,
      flyoutHScrollMax: 0,
      flyoutHScrollValue: 0,
      flyoutHScrollTop: 0,
      flyoutHScrollLeft: 0,
      flyoutHScrollWidth: 0,
      flyoutResizeHandleVisible: false,
      flyoutPanelTop: 0,
      flyoutPanelLeft: 0,
      flyoutPanelWidth: 0,
      flyoutPanelHeight: 0,
      flyoutUserWidth: 0,
      flyoutUserWidthMin: 260,
      flyoutUserWidthMax: 1500,
      _flyoutResizeActive: false,
      _flyoutResizeStartX: 0,
      _flyoutResizeStartWidth: 0,
      _flyoutResizeMoveHandler: null,
      _flyoutResizeUpHandler: null,
      _flyoutResizeRaf: null,
      mutatorColorPanelVisible: false,
      mutatorColorPanelGroup: "",
      mutatorColorPanelTitle: "",
      mutatorColorPanelValue: "#9c3f7d",
      mutatorColorSourceBlockId: "",
      mutatorBlockColorMap: {},
      mutatorProcedureColorMap: {},
      mutatorColorPanelDock: "gear-side",
      mutatorColorPanelWidth: 52,
      mutatorColorPanelTop: 12,
      mutatorColorPanelLeft: 12,
      mutatorColorWheelVisible: false,
      mutatorColorWheelLeft: 12,
      mutatorColorWheelTop: 12,
      mutatorColorWheelHue: 320,
      mutatorColorWheelSaturation: 60,
      mutatorColorWheelLightness: 50,
      _mutatorColorPanelTimer: null,
      _inlineMutatorColorGroup: "",
      _inlineMutatorColorBlockId: "",
      _inlineMutatorPanelLockUntil: 0,
      _mutatorColorWheelMoveHandler: null,
      _mutatorColorWheelUpHandler: null,
      _inlineMutatorIconsTimer: null,
      _inlineMutatorIconsRefreshTimer: null,
      _inlineMutatorIconsPendingMainIds: new Set(),
      _inlineMutatorIconsPendingFlyoutIds: new Set(),
      _inlineMutatorIconsForceMainFull: false,
      _inlineMutatorIconsForceFlyoutFull: false,
      _workspacePanActive: false,
      _blockDragArmed: false,
      _blockDragActive: false,
      _interactionFreezeActive: false,
      _interactionFreezeUntil: 0,
      _interactionFreezeTimer: null,
      _interactionPerfClassApplied: false,
      _pendingSyncAfterInteraction: false,
      _flyoutInlineMutatorRefreshTimer: null,
      trashOverlayVisible: false,
      trashOverlayLeft: 0,
      trashOverlayTop: 0,
      _trashOverlayRetryTimer: null,
      _viewportCullTimer: null,
      _viewportCullRaf: null,
      _pendingViewportCull: false,
      _viewportCulledBlockIds: new Set(),
      _lastViewportCullAt: 0,
      _workspaceStructureHintTimer: null,
      _lastWorkspaceStructureHintAt: 0,
      _workspaceBgImageApplied: "",
      _lowSpecDeviceCache: null,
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
    hasBlockSearchQuery() {
      const queryNorm = this._normalizeBlockSearchText(this.blockSearchQuery);
      const queryCompact = this._compactBlockSearchText(this.blockSearchQuery);
      return !!(queryNorm || queryCompact);
    },
    filteredBlockSearchItems() {
      const source = Array.isArray(this.blockSearchItems)
        ? this.blockSearchItems
        : [];
      const perf = this._getWorkspacePerfProfile();
      const maxResults = perf.adaptiveEnabled
        ? perf.isExtreme
          ? 30
          : perf.isHuge
          ? 56
          : 80
        : 80;
      const queryNorm = this._normalizeBlockSearchText(this.blockSearchQuery);
      const queryCompact = this._compactBlockSearchText(this.blockSearchQuery);
      const queryTokens = this._tokenizeBlockSearchText(this.blockSearchQuery);
      if (!queryNorm && !queryCompact) return [];
      return source
        .map((item) => {
          const score = this._scoreBlockSearchItem(
            item,
            queryNorm,
            queryCompact,
            queryTokens
          );
          return { item, score };
        })
        .filter((entry) => entry.score > 0)
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          const aLabel = this._normalizeBlockSearchText(
            a.item.displayName ||
              a.item.legacyLabel ||
              a.item.label ||
              a.item.type
          );
          const bLabel = this._normalizeBlockSearchText(
            b.item.displayName ||
              b.item.legacyLabel ||
              b.item.label ||
              b.item.type
          );
          return aLabel.localeCompare(bLabel);
        })
        .slice(0, maxResults)
        .map((entry) => entry.item);
    },
    mutatorColorWheelThumbStyle() {
      const h = Number(this.mutatorColorWheelHue || 0);
      const s = Math.max(
        0,
        Math.min(100, Number(this.mutatorColorWheelSaturation || 0))
      );
      const radiusPercent = (s / 100) * 50;
      // Hue is true HSL (0°=RED=top of wheel). Convert back to atan2 coords (0°=right).
      const rad = ((h - 90) * Math.PI) / 180;
      const x = 50 + Math.cos(rad) * radiusPercent;
      const y = 50 + Math.sin(rad) * radiusPercent;
      return {
        left: `calc(${x}% - 6px)`,
        top: `calc(${y}% - 6px)`,
      };
    },
  },
  watch: {
    "$global.setting.blocklyBrightness"(value) {
      this._applyBlocklyBrightness(value);
    },
    "$global.setting.workspaceBgImage"(value) {
      const normalized = this._normalizeWorkspaceBgImage(value || "");
      if (
        this.$global &&
        this.$global.setting &&
        this.$global.setting.workspaceBgImage !== normalized
      ) {
        this.$set(this.$global.setting, "workspaceBgImage", normalized);
        return;
      }
      this._applyWorkspaceBackgroundImage(normalized);
      const darkOn = !!(
        this.$global &&
        this.$global.setting &&
        this.$global.setting.editorDark
      );
      this.applyEditorDark(darkOn);
    },
    "$global.editor.rawCodeMode"(enabled) {
      const isRawMode = !!enabled;
      if (isRawMode) {
        this._syncDualModeEditorContent();
        return;
      }
      if (!this.$global || !this.$global.editor) return;
      if (this.$global.editor.mode < 3 && this.workspace) {
        try {
          this.$global.editor.rawCode = Blockly.JavaScript.workspaceToCode(
            this.workspace
          );
          this._lastWorkspaceCodeSyncAt = Date.now();
        } catch (_) {}
      }
      this._refreshPreviewFromCurrentRawCode("raw-mode-toggle");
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
    this.$global.$on("_block-file-saved-as", this._onBlockFileSavedAs);

    // NOTE: comment cleaned (garbled encoding).
    this.$global.$on("compile-begin", this._syncHeaderTabsIntoBoardInclude);
    this.$global.$on("compile-begin", this._onCompileBeginScopeGuard);
    this.$global.$on("mutator-colors-change", this._onMutatorColorsChange);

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
    this._blockSearchHotkeyHandler = (ev) => {
      if (!ev) return;
      const key = String(ev.key || "").toLowerCase();
      if (this.blockSearchDialog && key === "escape") {
        ev.preventDefault();
        ev.stopPropagation();
        this.closeBlockSearchDialog();
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && key === "f") {
        ev.preventDefault();
        this.openBlockSearchDialog();
      }
    };
    document.addEventListener("keydown", this._blockSearchHotkeyHandler, true);

    // sync dark state
    this.applyEditorDark(!!this.$global.setting.editorDark);
    if (this.$global && this.$global.setting) {
      this.$delete(this.$global.setting, "performanceMode");
      this.$delete(this.$global.setting, "lowSpecAggressive");
      const normalizedWorkspaceBg = this._normalizeWorkspaceBgImage(
        this.$global.setting.workspaceBgImage || ""
      );
      if (this.$global.setting.workspaceBgImage !== normalizedWorkspaceBg) {
        this.$set(
          this.$global.setting,
          "workspaceBgImage",
          normalizedWorkspaceBg
        );
      }
    }
    this._adaptivePerfEnabled = true;
    this._syncAdaptivePerfModeClass(true);
    this._syncInteractionPerfClass(true);

    Blockly.Msg = Object.assign(en, Blockly.Msg);
    Blockly.Msg = Blockly.Msg();
    Blockly.utils.getMessageArray_ = function () {
      return Blockly.Msg;
    };
    this._patchFlyoutHorizontalScrollbarSupport();
    this._patchWorkspaceDragRafThrottle();
    this._patchBlockDragRenderFix();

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
    try {
      this.workspace.__kbideOwner = this;
    } catch (_) {}
    this.$nextTick(() => this._tagSubcategoryRows());
    // NOTE: comment cleaned (garbled encoding).
    this._shadowUndoFixer = (e) => {
      if (!e) return;
      if (!this._isMainWorkspaceEvent(e)) return;
      if (this._mutatorOpen) return;
      const types = [Blockly.Events.UNDO, Blockly.Events.REDO];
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
      this._toolboxClickHandler = () => {
        this.scheduleApplyCategoryColors({
          type: Blockly.Events.UI,
          element: "click",
        });
        this._scheduleSyncFlyoutHScrollBurst();
        this._scheduleRefreshInlineMutatorIconsBurst();
        this.$nextTick(() =>
          this._syncFlyoutBackgroundWithSelectedCategory(true)
        );
        this.$nextTick(() => this._installFlyoutInlineMutatorIconsHandler());
        // recolor flyout blocks after Blockly populates them (catches cached instances)
        setTimeout(() => {
          this._recolorRenderedBlocksByCategory({ workspace: false, flyout: true });
        }, 60);
      };
      toolboxEl.addEventListener("click", this._toolboxClickHandler);

      this.toolboxObserver = new MutationObserver((mutations) => {
        const list = Array.isArray(mutations) ? mutations : [];
        const shouldRefresh = list.some((m) => {
          if (!m) return false;
          if (m.type === "childList") return true;
          return m.type === "attributes" && m.attributeName === "class";
        });
        if (!shouldRefresh) return;
        if (this._toolboxMutationRaf) return;
        this._toolboxMutationRaf = setTimeout(() => {
          this._toolboxMutationRaf = null;
        }, 16);
        this._scheduleSyncFlyoutHScrollBurst();
        this._scheduleRefreshInlineMutatorIconsBurst();
        this.applyCategoryColorsProxy({ recolorWorkspace: false });
        this.$nextTick(() =>
          this._syncFlyoutBackgroundWithSelectedCategory(true)
        );
        this.$nextTick(() => this._installFlyoutInlineMutatorIconsHandler());
        this.$nextTick(() => this._tagSubcategoryRows());
        // recolor flyout blocks to fix blocks whose init colour bypasses the patch
        setTimeout(() => {
          this._recolorRenderedBlocksByCategory({ workspace: false, flyout: true });
        }, 60);
      });
      this.toolboxObserver.observe(toolboxEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
    }

    this._workspaceUIHandler = (event) => {
      if (!event) return;
      if (event.type !== Blockly.Events.UI) return;
      const isMutatorToggle = event.element === "mutatorOpen";
      const isSelectionChange = event.element === "selected";
      const isToolboxUi = ["category", "click", "toolbox_item_select"].includes(
        String(event.element || "")
      );
      if (
        !isMutatorToggle &&
        !isSelectionChange &&
        this._isHeavyWorkSuppressed()
      ) {
        return;
      }
      if (
        !isMutatorToggle &&
        !isSelectionChange &&
        !this._isMainWorkspaceEvent(event)
      )
        return;
      if (
        (this._workspacePanActive || this._isHeavyWorkSuppressed()) &&
        !isMutatorToggle &&
        !isSelectionChange
      ) {
        return;
      }

      if (isSelectionChange || this._isMainWorkspaceEvent(event)) {
        this.$nextTick(() => this._refreshMutatorColorPanelForSelection());
      }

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
          this.$nextTick(() => this._refreshMutatorColorPanelForSelection());
        } else if (isClose) {
          this._setMutatorOpen(false);
          this.$nextTick(() => this._refreshMutatorColorPanelForSelection());
        }
      }
      if (isMutatorToggle || isSelectionChange || isToolboxUi) {
        this._applyBlocklyTrashcanTheme();
        this._syncTrashOverlayPosition();
      }
      this.scheduleApplyCategoryColors(event);
    };
    this.workspace.addChangeListener(this._workspaceUIHandler);
    this._inlineMutatorIconsHandler = (event) => {
      if (
        !event ||
        (event.type !== Blockly.Events.UI &&
          this._isPerformanceModeEnabled() &&
          (this._workspacePanActive ||
            this._blockDragArmed ||
            this._blockDragActive ||
            this._isHeavyWorkSuppressed()))
      ) {
        return;
      }
      if (!this._isMainWorkspaceEvent(event)) return;
      if (
        event.type !== Blockly.Events.UI &&
        (this._workspacePanActive ||
          this._blockDragArmed ||
          this._blockDragActive ||
          this._isHeavyWorkSuppressed())
      ) {
        return;
      }
      if (event.type === Blockly.Events.UI) {
        const uiElement = String(event.element || "");
        if (
          uiElement &&
          !["selected", "click", "toolbox_item_select", "category"].includes(
            uiElement
          )
        ) {
          return;
        }
      }
      const touchedBlockIds = this._collectWorkspaceEventBlockIds(
        event,
        this.workspace
      );
      // On block drop (MOVE event, not mid-drag), Blockly calls render() immediately
      // after firing the event, which resets text x attributes and causes a visible
      // flicker before the scheduled timer re-applies the shift. Use queueMicrotask
      // to re-apply the shift synchronously after render() but before the next paint.
      if (
        event.type === Blockly.Events.MOVE &&
        touchedBlockIds.length > 0 &&
        !this._blockDragArmed &&
        !this._blockDragActive
      ) {
        const ids = touchedBlockIds.slice();
        queueMicrotask(() => {
          try {
            if (!this || this._isDestroyed || this._isBeingDestroyed) return;
            const ws = this.workspace;
            if (!ws || typeof ws.getBlockById !== "function") return;
            ids.forEach((id) => {
              const block = ws.getBlockById(id);
              if (block) this._ensureInlineMutatorColorIcons(block);
            });
          } catch (_) {}
        });
      }
      this._scheduleInlineMutatorIconRefresh({
        mainBlockIds: touchedBlockIds,
        delay: this._isLargeWorkspace() ? 120 : 40,
        full: touchedBlockIds.length === 0,
      });
    };
    this.workspace.addChangeListener(this._inlineMutatorIconsHandler);
    this._installFlyoutInlineMutatorIconsHandler();

    this._blocklyMouseDownHandler = (ev) => {
      try {
        const target = ev && ev.target;
        if (!target || !target.closest) return;
        const inlinePaletteTarget = target.closest(
          ".kbide-mutator-inline-color__palette"
        );
        if (inlinePaletteTarget) {
          this._onInlineMutatorPalettePointerDown({
            currentTarget: inlinePaletteTarget,
            clientX: ev.clientX,
            clientY: ev.clientY,
            preventDefault: () =>
              ev && typeof ev.preventDefault === "function"
                ? ev.preventDefault()
                : null,
            stopPropagation: () =>
              ev && typeof ev.stopPropagation === "function"
                ? ev.stopPropagation()
                : null,
          });
          return;
        }
        const isWorkspacePanTarget = !!target.closest(
          ".blocklyMainBackground, .blocklyWorkspace, .blocklyScrollbarHandle, .blocklyScrollbarBackground"
        );
        const isBlockTarget = !!target.closest(".blocklyDraggable");
        const isFlyoutTarget = !!target.closest(".blocklyFlyout");
        if (isWorkspacePanTarget && !isBlockTarget && !isFlyoutTarget) {
          this._workspacePanActive = true;
          this._blockDragArmed = false;
          this._blockDragActive = false;
          this._startInteractionFreeze();
          this._scheduleViewportCulling(0);
          this._suppressHeavyUntil = Date.now() + 900;
          this._syncInteractionPerfClass();
          return;
        }
        if (target.closest(".blocklyFlyout")) {
          this._startToolboxDragColorWatch();
        }
        if (target.closest(".blocklyDraggable")) {
          this._blockDragArmed = true;
          this._startInteractionFreeze();
          this._scheduleViewportCulling(0);
          this._suppressHeavyUntil = Date.now() + 300;
          this._syncInteractionPerfClass();
          try {
            const clickedBlock = this._getClickedWorkspaceBlock(target);
            if (clickedBlock) {
              this._openMutatorColorPanelByBlockType(
                String(clickedBlock.type || ""),
                String(clickedBlock.id || "")
              );
            }
          } catch (_) {}
          setTimeout(() => {
            try {
              this._refreshMutatorColorPanelForSelection();
            } catch (_) {}
          }, 0);
          setTimeout(() => {
            try {
              this._refreshMutatorColorPanelForSelection();
            } catch (_) {}
          }, 80);
        }
        if (target.closest(".blocklyIconGroup")) {
          this._startInteractionFreeze();
          this._scheduleViewportCulling(0);
          try {
            const clickedBlock = this._getClickedWorkspaceBlock(target);
            if (clickedBlock) {
              this._openMutatorColorPanelByBlockType(
                String(clickedBlock.type || ""),
                String(clickedBlock.id || "")
              );
            }
          } catch (_) {}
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
      this._applyWorkspaceBackgroundImage();
      this._applyBlocklyBrightness(
        this.$global && this.$global.setting
          ? this.$global.setting.blocklyBrightness
          : 100
      );
      blocklyDiv.addEventListener(
        "mousedown",
        this._blocklyMouseDownHandler,
        true
      );
      this._scheduleAdaptivePerfModeSync(0);
      this._syncInteractionPerfClass(true);
    }
    this._docMouseUpHandler = () => {
      this._stopFlyoutResizeDrag();
      this._stopToolboxDragColorWatch();
      const hadWorkspacePan = !!this._workspacePanActive;
      const hadBlockDrag = !!this._blockDragActive;
      const hadInteraction =
        hadWorkspacePan ||
        hadBlockDrag ||
        !!this._interactionFreezeActive ||
        Date.now() < Number(this._interactionFreezeUntil || 0);
      this._workspacePanActive = false;
      this._blockDragArmed = false;
      this._blockDragActive = false;
      this._syncInteractionPerfClass();
      if (!hadInteraction) return;
      this._suppressHeavyUntil = Date.now() + 60;
      // After a block drag, Blockly's handleUp (bubble phase) runs AFTER this capture
      // handler and calls render() on connected parent blocks (e.g. the if-block when
      // a condition block is connected/disconnected), resetting their text x attributes.
      // Schedule a microtask that runs after handleUp completes but before the browser
      // paints — this refreshes all inline-icon blocks and eliminates the visible flicker.
      if (hadBlockDrag) {
        queueMicrotask(() => {
          try {
            if (!this || this._isDestroyed || this._isBeingDestroyed) return;
            this._refreshInlineMutatorColorIconsInWorkspace(this.workspace, null);
          } catch (_) {}
        });
      }
      this._endInteractionFreeze({
        didBlockDrag: hadBlockDrag,
      });
      this._scheduleViewportCulling(40);
    };
    document.addEventListener("mouseup", this._docMouseUpHandler, true);
    this._windowResizeHandler = () => {
      this.onResizePanel();
      this._applyBlocklyTrashcanTheme();
      this._syncTrashOverlayPosition();
      this._scheduleViewportCulling(80);
    };
    window.addEventListener("resize", this._windowResizeHandler, true);
    this.workspace.addChangeListener(this.updatecode);
    this._patchScopedWorkspaceToCode();
    this._patchMutatorVisibilityHook();
    this._patchMutatorFlyoutReflow();
    this._patchMutatorBubbleColorHook();
    this._patchMutatorRuntimeThrottle();
    this._patchContextMenuCallbackFactory();
    this._patchWorkspaceToDom();
    this._patchGestureSetTargetBlock();
    this._patchProcedureCallerRemoveInput();
    Blockly.svgResize(this.workspace);
    this.workspace.scrollCenter();
    this._scheduleViewportCulling(120);
    this.$nextTick(() => {
      this._applyBlocklyTrashcanTheme();
      this._syncTrashOverlayPosition();
      setTimeout(() => this._applyBlocklyTrashcanTheme(), 150);
      setTimeout(() => this._syncTrashOverlayPosition(), 180);
    });
    this.registerWorkspaceListener();
    this._clearAutoDisabledBlocks();
    this.$nextTick(() =>
      this._scheduleInlineMutatorIconRefresh({
        delay: 0,
        full: true,
        flyoutFull: true,
      })
    );
    this.$nextTick(() => this._installFlyoutInlineMutatorIconsHandler());
    this._inlineMutatorIconsTimer = setInterval(() => {
      // Low-frequency watchdog to recover icon alignment after rare Blockly UI skips.
      if (
        this._mutatorOpen ||
        this._blockDragArmed ||
        this._blockDragActive ||
        this._workspacePanActive ||
        this._isHeavyWorkSuppressed() ||
        this._isInteractionFreezePending()
      ) {
        return;
      }
      this._scheduleInlineMutatorIconRefresh({
        delay: this._isLargeWorkspace() ? 180 : 90,
        full: true,
        flyoutFull: true,
      });
    }, 1800);
    setTimeout(() => {
      if (!this || this._isDestroyed || this._isBeingDestroyed) return;
      this._ensurePreviewFormatWorker();
    }, 600);

    /* blockly prompts/music/tts */
    const self = this;
    Blockly.prompt = function (message, defaultValue, callback) {
      self.variable_name = defaultValue || "";
      self.variableMessage = message || "Variable Name";
      self.validated = false;
      self._variableCallback = callback;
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
    this.$global.$on("workspace-bg-change", this._onWorkspaceBgChange);
    this.$global.$on("panel-resize", this.onResizePanel);
    this.$global.$on("board-change", this.onBoardChange);
    this.$global.$on("editor-force-sync", this._syncBlockXmlNow);

    // NOTE: comment cleaned (garbled encoding).
    this.workspace.updateToolbox(this.toolbox);
    this.$global.$on("editor-mode-change", this.onEditorModeChange);
    this.$global.$on("editor-theme-change", this.onEditorThemeChange);
    this.$global.$on("editor-fontsize-change", this.onEditorFontsizeChange);
    this.$global.$on("compile-begin", this.clearError);
    this.$global.$on("compile-error", this.addError);

    if (Vue.prototype.$vuetify.theme.primary === "") {
      Vue.prototype.$vuetify.theme.primary = "#041634";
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

    this._blockCodeAutoSaveTimer = setInterval(() => {
      try {
        if (
          this.$global &&
          this.$global.editor &&
          this.$global.editor.mode < 3 &&
          this.$global.editor.blockCode
        ) {
          localStorage.setItem(
            "editor.blockCode",
            JSON.stringify(this.$global.editor.blockCode)
          );
        }
      } catch (e) {
        if (e && e.name === "QuotaExceededError") {
          if (this.$global && this.$global.ui && this.$global.ui.snackbar) {
            this.$global.ui.snackbar(
              "พื้นที่จัดเก็บเต็ม — บันทึกอัตโนมัติล้มเหลว กรุณาบันทึกไฟล์เพื่อป้องกันข้อมูลสูญหาย",
              "error"
            );
          }
          console.error("[autoSaveTimer] QuotaExceededError:", e);
        }
      }
    }, 30000);
  },

  beforeDestroy() {
    try {
      if (this._blockCodeAutoSaveTimer) {
        clearInterval(this._blockCodeAutoSaveTimer);
        this._blockCodeAutoSaveTimer = null;
      }
    } catch (_) {}
    try {
      if (this.__sessionTimer) {
        clearTimeout(this.__sessionTimer);
        this.__sessionTimer = null;
      }
      this._saveSessionNow();
    } catch (_) {}
    if (this._blockSearchHotkeyHandler) {
      document.removeEventListener(
        "keydown",
        this._blockSearchHotkeyHandler,
        true
      );
      this._blockSearchHotkeyHandler = null;
    }
    this._disposeBlockSearchPreviewWorkspace();
    if (typeof this._perfSettingWatchStop === "function") {
      try {
        this._perfSettingWatchStop();
      } catch (_) {}
      this._perfSettingWatchStop = null;
    }
    // NOTE: comment cleaned (garbled encoding).
    if (this._boundBeforeUnload) {
      window.removeEventListener("beforeunload", this._boundBeforeUnload);
      this._boundBeforeUnload = null;
    }

    this.$global.$off("editor-force-sync", this._syncBlockXmlNow);
    this.$global.$off("editor-set-dark", this.applyEditorDark);
    this.$global.$off("text-tabs-init", this.initTextTabs);
    this.$global.$off("monaco-relayout", this._monacoRelayout);
    this.$global.$off("save-active-tab", this.saveActiveTab);
    this.$global.$off("save-active-tab-as", this.saveActiveTabAs);
    this.$global.$off("save-all-tabs", this.saveAllTabs);
    this.$global.$off("_block-file-saved-as", this._onBlockFileSavedAs);
    this.$global.$off("compile-begin", this._syncHeaderTabsIntoBoardInclude);
    this.$global.$off("compile-begin", this._onCompileBeginScopeGuard);
    this.$global.$off("mutator-colors-change", this._onMutatorColorsChange);
    this.$global.$off("theme-change", this.onThemeChange);
    this.$global.$off("workspace-bg-change", this._onWorkspaceBgChange);
    this.$global.$off("panel-resize", this.onResizePanel);
    this.$global.$off("board-change", this.onBoardChange);
    this.$global.$off("editor-mode-change", this.onEditorModeChange);
    this.$global.$off("editor-theme-change", this.onEditorThemeChange);
    this.$global.$off("editor-fontsize-change", this.onEditorFontsizeChange);
    this.$global.$off("compile-error", this.addError);
    document.body.classList.remove("kbide-dark-page", "kbide-dark-toolbar");
    if (this._blocklyDivEl && this._blocklyDivEl.classList) {
      this._blocklyDivEl.classList.remove("kbide-interacting");
      this._blocklyDivEl.classList.remove("kbide-workspace-bg-image");
      this._blocklyDivEl.style.removeProperty("background-image");
      this._blocklyDivEl.style.removeProperty("background-size");
      this._blocklyDivEl.style.removeProperty("background-position");
      this._blocklyDivEl.style.removeProperty("background-repeat");
    }
    this._interactionPerfClassApplied = false;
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
    if (this._docMouseUpHandler) {
      document.removeEventListener("mouseup", this._docMouseUpHandler, true);
      this._docMouseUpHandler = null;
    }
    if (this._windowResizeHandler) {
      window.removeEventListener("resize", this._windowResizeHandler, true);
      this._windowResizeHandler = null;
    }
    this._stopFlyoutResizeDrag(true);
    if (this._flyoutResizeRaf) {
      try {
        if (
          typeof window !== "undefined" &&
          typeof window.cancelAnimationFrame === "function"
        ) {
          window.cancelAnimationFrame(this._flyoutResizeRaf);
        } else {
          clearTimeout(this._flyoutResizeRaf);
        }
      } catch (_) {}
      this._flyoutResizeRaf = null;
    }
    if (this.workspace && this._workspaceUIHandler) {
      try {
        this.workspace.removeChangeListener(this._workspaceUIHandler);
      } catch (_) {}
      this._workspaceUIHandler = null;
    }
    if (this.workspace && this._inlineMutatorIconsHandler) {
      try {
        this.workspace.removeChangeListener(this._inlineMutatorIconsHandler);
      } catch (_) {}
      this._inlineMutatorIconsHandler = null;
    }
    if (this._inlineMutatorIconsTimer) {
      clearInterval(this._inlineMutatorIconsTimer);
      this._inlineMutatorIconsTimer = null;
    }
    if (this._inlineMutatorIconsRefreshTimer) {
      clearTimeout(this._inlineMutatorIconsRefreshTimer);
      this._inlineMutatorIconsRefreshTimer = null;
    }
    this._inlineMutatorIconsPendingMainIds = new Set();
    this._inlineMutatorIconsPendingFlyoutIds = new Set();
    this._inlineMutatorIconsForceMainFull = false;
    this._inlineMutatorIconsForceFlyoutFull = false;
    if (this._flyoutInlineMutatorRefreshTimer) {
      clearTimeout(this._flyoutInlineMutatorRefreshTimer);
      this._flyoutInlineMutatorRefreshTimer = null;
    }
    this._stopMutatorColorWheelDrag();
    this.mutatorColorWheelVisible = false;
    if (
      this._flyoutInlineMutatorWorkspace &&
      this._flyoutInlineMutatorIconsHandler
    ) {
      try {
        this._flyoutInlineMutatorWorkspace.removeChangeListener(
          this._flyoutInlineMutatorIconsHandler
        );
      } catch (_) {}
      this._flyoutInlineMutatorWorkspace = null;
      this._flyoutInlineMutatorIconsHandler = null;
    }

    if (this._syncHeadersTimer) {
      clearTimeout(this._syncHeadersTimer);
      this._syncHeadersTimer = null;
    }
    if (this._workspaceSyncTimer) {
      clearTimeout(this._workspaceSyncTimer);
      this._workspaceSyncTimer = null;
    }
    if (this._blockXmlSyncTimer) {
      clearTimeout(this._blockXmlSyncTimer);
      this._blockXmlSyncTimer = null;
    }
    if (this._previewSyncTimer) {
      clearTimeout(this._previewSyncTimer);
      this._previewSyncTimer = null;
    }
    if (this._adaptivePerfSyncTimer) {
      clearTimeout(this._adaptivePerfSyncTimer);
      this._adaptivePerfSyncTimer = null;
    }
    if (this._interactionFreezeTimer) {
      clearTimeout(this._interactionFreezeTimer);
      this._interactionFreezeTimer = null;
    }
    this._disposePreviewFormatWorker();
    if (this._resizeRaf) {
      try {
        if (
          typeof window !== "undefined" &&
          typeof window.cancelAnimationFrame === "function"
        ) {
          window.cancelAnimationFrame(this._resizeRaf);
        } else {
          clearTimeout(this._resizeRaf);
        }
      } catch (_) {}
      this._resizeRaf = null;
    }
    if (this._toolboxMutationRaf) {
      try {
        if (
          typeof window !== "undefined" &&
          typeof window.cancelAnimationFrame === "function"
        ) {
          window.cancelAnimationFrame(this._toolboxMutationRaf);
        }
      } catch (_) {}
      try {
        clearTimeout(this._toolboxMutationRaf);
      } catch (_) {}
      this._toolboxMutationRaf = null;
    }
    this._stopToolboxDragColorWatch();
    this._workspacePanActive = false;
    this._blockDragArmed = false;
    this._blockDragActive = false;
    this._interactionFreezeActive = false;
    this._interactionFreezeUntil = 0;
    this._pendingSyncAfterInteraction = false;
    if (this._dragDisableRaf) {
      try {
        if (
          typeof window !== "undefined" &&
          typeof window.cancelAnimationFrame === "function"
        ) {
          window.cancelAnimationFrame(this._dragDisableRaf);
        } else {
          clearTimeout(this._dragDisableRaf);
        }
      } catch (_) {}
      this._dragDisableRaf = null;
    }
    this._dragDisableWatch = false;
    if (this._brokenFieldFixTimer) {
      clearTimeout(this._brokenFieldFixTimer);
      this._brokenFieldFixTimer = null;
    }
    if (this._categoryColorTimer) {
      clearTimeout(this._categoryColorTimer);
      this._categoryColorTimer = null;
    }
    if (this._flyoutHScrollTimer) {
      clearTimeout(this._flyoutHScrollTimer);
      this._flyoutHScrollTimer = null;
    }
    if (this._viewportCullTimer) {
      clearTimeout(this._viewportCullTimer);
      this._viewportCullTimer = null;
    }
    if (this._viewportCullRaf) {
      try {
        if (
          typeof window !== "undefined" &&
          typeof window.cancelAnimationFrame === "function"
        ) {
          window.cancelAnimationFrame(this._viewportCullRaf);
        } else {
          clearTimeout(this._viewportCullRaf);
        }
      } catch (_) {}
      this._viewportCullRaf = null;
    }
    if (this._workspaceStructureHintTimer) {
      clearTimeout(this._workspaceStructureHintTimer);
      this._workspaceStructureHintTimer = null;
    }
    this._clearViewportCulling(true);
    this._stopMutatorColorPanelWatch();
    this.mutatorColorPanelVisible = false;
    if (this._trashOverlayRetryTimer) {
      clearTimeout(this._trashOverlayRetryTimer);
      this._trashOverlayRetryTimer = null;
    }
    if (this._categoryColorRaf) {
      try {
        window.cancelAnimationFrame(this._categoryColorRaf);
      } catch (_) {}
      this._categoryColorRaf = null;
    }
    this._autoDisableQueued = false;
    this._autoDisableAfterDrag = false;
    if (this._pendingCreatedBlockIds && this._pendingCreatedBlockIds.clear) {
      this._pendingCreatedBlockIds.clear();
    }
    this._skipCategoryColorUntil = 0;
    this._mutatorOpen = false;
    this._pendingWorkspaceSyncAfterMutator = false;
    this._suppressHeavyUntil = 0;
    this._programmaticEditorUpdate = 0;
    this._scopeWarnLastAt = 0;
    this._restoreScopedWorkspaceToCode();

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
    _applyBlocklyTrashcanTheme() {
      try {
        // Hide built-in sprite icon but keep trashcan hit area/behavior.
        const group = document.querySelector("#blocklyDiv .blocklyTrash");
        if (!group) {
          this.trashOverlayVisible = false;
          return;
        }
        const images = group.querySelectorAll("image");
        images.forEach((img) => {
          try {
            img.style.opacity = "0";
          } catch (_) {}
        });
      } catch (_) {}
    },
    _syncTrashOverlayPosition() {
      try {
        const blocklyDiv = document.getElementById("blocklyDiv");
        const trash = blocklyDiv
          ? blocklyDiv.querySelector(".blocklyTrash")
          : null;
        if (!blocklyDiv || !trash) {
          if (this._trashOverlayRetryTimer) {
            clearTimeout(this._trashOverlayRetryTimer);
            this._trashOverlayRetryTimer = null;
          }
          this.trashOverlayVisible = false;
          return;
        }
        const hostRect = blocklyDiv.getBoundingClientRect();
        const trashRect = trash.getBoundingClientRect();
        if (
          !trashRect ||
          !hostRect ||
          trashRect.width <= 0 ||
          trashRect.height <= 0
        ) {
          // During zoom/resize Blockly may report 0-size briefly.
          // Retry shortly and keep previous overlay state to avoid flicker/disappear.
          if (!this._trashOverlayRetryTimer) {
            this._trashOverlayRetryTimer = setTimeout(() => {
              this._trashOverlayRetryTimer = null;
              this._syncTrashOverlayPosition();
            }, 120);
          }
          return;
        }
        if (this._trashOverlayRetryTimer) {
          clearTimeout(this._trashOverlayRetryTimer);
          this._trashOverlayRetryTimer = null;
        }
        const size = 52;
        const x = trashRect.left - hostRect.left + (trashRect.width - size) / 2;
        const y = trashRect.top - hostRect.top + (trashRect.height - size) / 2;
        this.trashOverlayLeft = Math.max(0, Math.round(x));
        this.trashOverlayTop = Math.max(0, Math.round(y));
        this.trashOverlayVisible = true;
      } catch (_) {
        this.trashOverlayVisible = false;
      }
    },
    _zoomWorkspaceBy(direction = 1) {
      try {
        if (!this.workspace) return;
        if (typeof this.workspace.zoomCenter === "function") {
          this.workspace.zoomCenter(direction);
          return;
        }
        const current = Number(this.workspace.scale || 1);
        const speed =
          this.workspace &&
          this.workspace.options &&
          this.workspace.options.zoomOptions &&
          Number(this.workspace.options.zoomOptions.scaleSpeed || 1.07);
        const next = direction > 0 ? current * speed : current / speed;
        if (typeof this.workspace.setScale === "function") {
          this.workspace.setScale(next);
        }
      } catch (_) {}
      this.$nextTick(() => {
        this._applyBlocklyTrashcanTheme();
        this._syncTrashOverlayPosition();
        setTimeout(() => this._syncTrashOverlayPosition(), 120);
      });
    },
    onBlocklyZoomIn() {
      this._zoomWorkspaceBy(1);
    },
    onBlocklyZoomOut() {
      this._zoomWorkspaceBy(-1);
    },
    onBlocklyCenterView() {
      try {
        if (!this.workspace) return;
        const startScale =
          this.workspace &&
          this.workspace.options &&
          this.workspace.options.zoomOptions &&
          Number(this.workspace.options.zoomOptions.startScale || 1);
        if (typeof this.workspace.setScale === "function") {
          this.workspace.setScale(startScale);
        }
        if (typeof this.workspace.scrollCenter === "function") {
          this.workspace.scrollCenter();
        }
      } catch (_) {}
      this.$nextTick(() => {
        this._applyBlocklyTrashcanTheme();
        this._syncTrashOverlayPosition();
        setTimeout(() => this._syncTrashOverlayPosition(), 120);
      });
    },
    _beginBulkWorkspaceLoad() {
      this._bulkWorkspaceLoad = true;
      this._legacyAutoDisabledDirty = true;
      this._suppressHeavyUntil = Date.now() + 2000;
      this._scheduleAdaptivePerfModeSync(20);
    },
    _endBulkWorkspaceLoad() {
      this._bulkWorkspaceLoad = false;
      this._suppressHeavyUntil = 0;
      this._clearAutoDisabledBlocks();
      this._recolorRenderedBlocksByCategory();
      this._forceDualModeSyncFromWorkspace("bulk-load-end");
      this._queueWorkspaceSync(0);
      setTimeout(() => {
        if (this._bulkWorkspaceLoad) return;
        this._forceDualModeSyncFromWorkspace("bulk-load-end-retry");
        this._queueWorkspaceSync(40);
      }, 180);
      this.scheduleApplyCategoryColors();
      this._scheduleAdaptivePerfModeSync(20);
    },
    _buildWorkspaceRawCode() {
      try {
        if (!this.workspace) return "";
        return String(Blockly.JavaScript.workspaceToCode(this.workspace) || "");
      } catch (_) {
        try {
          return String(Blockly.JavaScript.workspaceToCode(this.workspace) || "");
        } catch (_) {
          return "";
        }
      }
    },
    _getFlyoutWorkspace() {
      try {
        if (!this.workspace) return null;
        const flyout = this._getMainFlyout
          ? this._getMainFlyout()
          : typeof this.workspace.getFlyout === "function"
          ? this.workspace.getFlyout()
          : this.workspace.flyout_;
        if (!flyout) return null;
        if (typeof flyout.getWorkspace === "function") {
          return flyout.getWorkspace();
        }
        return flyout.workspace_ || null;
      } catch (_) {
        return null;
      }
    },
    _recolorBlockByCategory(block) {
      try {
        if (!block || typeof block.setColour !== "function") return;
        const customColor = this._getMutatorCustomColorByBlock(block);
        if (customColor) {
          const currentCustom =
            typeof block.getColour === "function" ? block.getColour() : null;
          if (
            !currentCustom ||
            String(currentCustom).trim().toLowerCase() !==
              String(customColor).trim().toLowerCase()
          ) {
            block.setColour(customColor);
          }
          return;
        }
        const blockType = String(block.type || "");
        if (!blockType) return;
        const color =
          this._blockCategoryColorMap && this._blockCategoryColorMap[blockType];
        if (!color) return;
        const currentColor =
          typeof block.getColour === "function" ? block.getColour() : null;
        if (
          currentColor &&
          String(currentColor).trim().toLowerCase() ===
            String(color).trim().toLowerCase()
        ) {
          return;
        }
        block.setColour(color);
      } catch (_) {}
    },
    _recolorWorkspaceByCategory(workspace) {
      if (!workspace || typeof workspace.getAllBlocks !== "function") return;
      workspace.getAllBlocks(false).forEach((block) => {
        this._recolorBlockByCategory(block);
      });
      if (workspace === this.workspace) {
        this._cleanupMutatorCustomColorMap();
        this._applyMutatorCustomColors(workspace);
      }
    },
    _patchBlockDefinitionCategoryColor(type, color) {
      const blockDef = Blockly.Blocks && Blockly.Blocks[type];
      if (!blockDef || typeof blockDef.init !== "function") return;

      if (!blockDef.__kbideCategoryColorWrapped) {
        const originalInit = blockDef.init;
        blockDef.init = function (...args) {
          const result = originalInit.apply(this, args);
          const forcedColor = blockDef.__kbideForcedCategoryColor;
          if (forcedColor && typeof this.setColour === "function") {
            try {
              this.setColour(forcedColor);
            } catch (_) {}
          }
          return result;
        };
        blockDef.__kbideCategoryColorWrapped = true;
        blockDef.__kbideCategoryColorOriginal = originalInit;
      }

      blockDef.__kbideForcedCategoryColor = color;
    },
    _applyBlockCategoryColorMap(blockTypeColorMap = null) {
      const nextMap = blockTypeColorMap || this._blockCategoryColorMap || {};
      this._blockCategoryColorMap = nextMap;

      Object.keys(nextMap).forEach((type) => {
        this._patchBlockDefinitionCategoryColor(type, nextMap[type]);
      });

      this._recolorRenderedBlocksByCategory();
    },
    _getMutatorColorOverrides() {
      return {
        logicMutatorColor: "",
        functionMutatorColor: "",
      };
    },
    _getPersistableMutatorColorState() {
      const block = {};
      const proc = {};
      const blockMap = this.mutatorBlockColorMap || {};
      Object.keys(blockMap).forEach((id) => {
        const key = String(id || "").trim();
        const color = normalizeHexColor(blockMap[id] || "");
        if (!key || !color) return;
        block[key] = color;
      });
      const procMap = this.mutatorProcedureColorMap || {};
      Object.keys(procMap).forEach((name) => {
        const key = this._normalizeMutatorProcedureName(name);
        const color = normalizeHexColor(procMap[name] || "");
        if (!key || !color) return;
        proc[key] = color;
      });
      return { version: 1, block, proc };
    },
    _resetMutatorColorState() {
      this.mutatorBlockColorMap = {};
      this.mutatorProcedureColorMap = {};
    },
    _applyPersistedMutatorColorState(state = null) {
      const block = {};
      const proc = {};
      const src = state && typeof state === "object" ? state : {};
      const srcBlock =
        src.block && typeof src.block === "object" ? src.block : {};
      const srcProc = src.proc && typeof src.proc === "object" ? src.proc : {};
      Object.keys(srcBlock).forEach((id) => {
        const key = String(id || "").trim();
        const color = normalizeHexColor(srcBlock[id] || "");
        if (!key || !color) return;
        block[key] = color;
      });
      Object.keys(srcProc).forEach((name) => {
        const key = this._normalizeMutatorProcedureName(name);
        const color = normalizeHexColor(srcProc[name] || "");
        if (!key || !color) return;
        proc[key] = color;
      });
      this.mutatorBlockColorMap = block;
      this.mutatorProcedureColorMap = proc;
    },
    _attachMutatorColorStateToXmlDom(xmlDom = null) {
      try {
        if (!xmlDom || typeof xmlDom.setAttribute !== "function") return;
        const state = this._getPersistableMutatorColorState();
        const hasBlock = Object.keys(state.block || {}).length > 0;
        const hasProc = Object.keys(state.proc || {}).length > 0;
        if (!hasBlock && !hasProc) {
          if (typeof xmlDom.removeAttribute === "function") {
            xmlDom.removeAttribute(MUTATOR_COLOR_STATE_ATTR);
          }
          return;
        }
        const encoded = encodeURIComponent(JSON.stringify(state));
        xmlDom.setAttribute(MUTATOR_COLOR_STATE_ATTR, encoded);
      } catch (_) {}
    },
    _extractMutatorColorStateFromXmlDom(xmlDom = null) {
      try {
        if (!xmlDom || typeof xmlDom.getAttribute !== "function") return null;
        const raw = String(
          xmlDom.getAttribute(MUTATOR_COLOR_STATE_ATTR) || ""
        ).trim();
        if (!raw) return null;
        const decoded = decodeURIComponent(raw);
        const parsed = JSON.parse(decoded);
        return parsed && typeof parsed === "object" ? parsed : null;
      } catch (_) {
        return null;
      }
    },
    _getMutatorCustomColorByBlockId(blockId) {
      const id = String(blockId || "").trim();
      if (!id) return "";
      const map = this.mutatorBlockColorMap || {};
      return normalizeHexColor(map[id] || "");
    },
    _getMutatorCustomColorByBlock(block) {
      try {
        if (!block) return "";
        const isMainWorkspace = block.workspace === this.workspace;
        const type = String((block && block.type) || "").toLowerCase();
        if (!isMainWorkspace) {
          // Flyout/layout: keep normal colors for most blocks, but allow
          // generated procedure-call blocks (e.g. "do something") to follow
          // the custom color of their source function.
          const isProcedureCall =
            type === "procedures_callnoreturn" ||
            type === "procedures_callreturn";
          if (!isProcedureCall) return "";
          const flyoutProcName = this._getMutatorProcedureNameByBlock(block);
          return this._getMutatorProcedureColorByName(flyoutProcName);
        }
        const byBlockId = block.id
          ? this._getMutatorCustomColorByBlockId(block.id)
          : "";
        if (byBlockId) return byBlockId;
        if (!type.startsWith("procedures_")) return "";
        const procName = this._getMutatorProcedureNameByBlock(block);
        return this._getMutatorProcedureColorByName(procName);
      } catch (_) {
        return "";
      }
    },
    _setMutatorCustomColor(blockId, hex) {
      const id = String(blockId || "").trim();
      const color = normalizeHexColor(hex || "");
      if (!id || !color) return;
      if (
        !this.mutatorBlockColorMap ||
        typeof this.mutatorBlockColorMap !== "object"
      ) {
        this.mutatorBlockColorMap = {};
      }
      this.$set(this.mutatorBlockColorMap, id, color);
    },
    _clearMutatorCustomColor(blockId) {
      const id = String(blockId || "").trim();
      if (!id || !this.mutatorBlockColorMap) return;
      this.$delete(this.mutatorBlockColorMap, id);
    },
    _normalizeMutatorProcedureName(name) {
      return String(name || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();
    },
    _getMutatorProcedureNameFromMutationDom(block) {
      try {
        if (!block || typeof block.mutationToDom !== "function") return "";
        const mutation = block.mutationToDom(true) || block.mutationToDom();
        if (!mutation || typeof mutation.getAttribute !== "function") return "";
        const raw =
          mutation.getAttribute("name") ||
          mutation.getAttribute("procname") ||
          mutation.getAttribute("procName") ||
          mutation.getAttribute("NAME") ||
          "";
        return this._normalizeMutatorProcedureName(raw);
      } catch (_) {
        return "";
      }
    },
    _getMutatorProcedureNameByBlock(block) {
      try {
        if (!block) return "";
        const type = String(block.type || "").toLowerCase();
        if (!type.startsWith("procedures_")) return "";
        if (typeof block.getProcedureDef === "function") {
          const def = block.getProcedureDef();
          if (Array.isArray(def) && def.length > 0) {
            return this._normalizeMutatorProcedureName(def[0]);
          }
        }
        if (typeof block.getProcedureCall === "function") {
          const callName = block.getProcedureCall();
          if (callName != null) {
            return this._normalizeMutatorProcedureName(callName);
          }
        }
        if (typeof block.getFieldValue === "function") {
          const byNameField = this._normalizeMutatorProcedureName(
            block.getFieldValue("NAME")
          );
          if (byNameField) return byNameField;
          const byProcField = this._normalizeMutatorProcedureName(
            block.getFieldValue("PROCNAME")
          );
          if (byProcField) return byProcField;
        }
        if (typeof block.getField === "function") {
          const nameField = block.getField("NAME");
          if (nameField && typeof nameField.getText === "function") {
            const byNameText = this._normalizeMutatorProcedureName(
              nameField.getText()
            );
            if (byNameText) return byNameText;
          }
          const procField = block.getField("PROCNAME");
          if (procField && typeof procField.getText === "function") {
            const byProcText = this._normalizeMutatorProcedureName(
              procField.getText()
            );
            if (byProcText) return byProcText;
          }
        }
        const byMutation = this._getMutatorProcedureNameFromMutationDom(block);
        if (byMutation) return byMutation;
      } catch (_) {}
      return "";
    },
    _getMutatorProcedureColorByName(name) {
      const key = this._normalizeMutatorProcedureName(name);
      if (!key) return "";
      const map = this.mutatorProcedureColorMap || {};
      return normalizeHexColor(map[key] || "");
    },
    _setMutatorProcedureColor(name, hex) {
      const key = this._normalizeMutatorProcedureName(name);
      const color = normalizeHexColor(hex || "");
      if (!key || !color) return;
      if (
        !this.mutatorProcedureColorMap ||
        typeof this.mutatorProcedureColorMap !== "object"
      ) {
        this.mutatorProcedureColorMap = {};
      }
      this.$set(this.mutatorProcedureColorMap, key, color);
    },
    _clearMutatorProcedureColor(name) {
      const key = this._normalizeMutatorProcedureName(name);
      if (!key || !this.mutatorProcedureColorMap) return;
      this.$delete(this.mutatorProcedureColorMap, key);
    },
    _getRelatedMutatorProcedureBlocks(name) {
      const targetName = this._normalizeMutatorProcedureName(name);
      if (
        !targetName ||
        !this.workspace ||
        typeof this.workspace.getAllBlocks !== "function"
      )
        return [];
      const matched = new Map();
      (this.workspace.getAllBlocks(false) || []).forEach((block) => {
        const type = String((block && block.type) || "").toLowerCase();
        if (!type.startsWith("procedures_")) return;
        if (this._getMutatorProcedureNameByBlock(block) === targetName) {
          matched.set(String(block.id || ""), block);
        }
      });
      try {
        const proceduresApi =
          typeof Blockly !== "undefined" && Blockly ? Blockly.Procedures : null;
        if (proceduresApi && typeof proceduresApi.getCallers === "function") {
          const callers = proceduresApi.getCallers(name, this.workspace) || [];
          callers.forEach((b) => {
            if (!b) return;
            matched.set(String(b.id || ""), b);
          });
        }
        if (
          proceduresApi &&
          typeof proceduresApi.getDefinition === "function"
        ) {
          const def = proceduresApi.getDefinition(name, this.workspace);
          if (def) matched.set(String(def.id || ""), def);
        }
      } catch (_) {}
      return Array.from(matched.values());
    },
    _collectMutatorCustomUsedColors(
      excludeBlockId = "",
      excludeProcedureName = ""
    ) {
      const exclude = String(excludeBlockId || "").trim();
      const excludeProc =
        this._normalizeMutatorProcedureName(excludeProcedureName);
      const used = new Set();
      const map = this.mutatorBlockColorMap || {};
      Object.keys(map).forEach((id) => {
        if (id === exclude) return;
        const hex = normalizeHexColor(map[id] || "");
        if (hex) used.add(hex);
      });
      const procMap = this.mutatorProcedureColorMap || {};
      Object.keys(procMap).forEach((key) => {
        if (this._normalizeMutatorProcedureName(key) === excludeProc) return;
        const hex = normalizeHexColor(procMap[key] || "");
        if (hex) used.add(hex);
      });
      return used;
    },
    _pickUniqueMutatorColor(
      hex,
      excludeBlockId = "",
      excludeProcedureName = ""
    ) {
      const base = normalizeHexColor(hex || "");
      if (!base) return "";
      const used = this._collectMutatorCustomUsedColors(
        excludeBlockId,
        excludeProcedureName
      );
      if (!used.has(base)) return base;
      const rgb = this._parseCssColorToRgb(base);
      if (!rgb) return base;
      const hsl = this._rgbToHsl(rgb.r, rgb.g, rgb.b);
      if (!hsl) return base;
      for (let step = 1; step <= 30; step += 1) {
        const nextHue = (Number(hsl.h || 0) + step * 12) % 360;
        const candidate = this._hslToHex(
          nextHue,
          Number(hsl.s || 60),
          Number(hsl.l || 50)
        );
        if (candidate && !used.has(candidate)) return candidate;
      }
      return base;
    },
    _applyMutatorCustomColors(workspace = null) {
      try {
        const ws = workspace || this.workspace;
        if (!ws || typeof ws.getAllBlocks !== "function") return;
        const blocks = ws.getAllBlocks(false) || [];
        blocks.forEach((block) => {
          const color = this._getMutatorCustomColorByBlock(block);
          if (!color || typeof block.setColour !== "function") return;
          block.setColour(color);
        });
      } catch (_) {}
    },
    _cleanupMutatorCustomColorMap() {
      try {
        const ws = this.workspace;
        if (!ws || typeof ws.getAllBlocks !== "function") return;
        const allBlocks = ws.getAllBlocks(false) || [];
        const existing = new Set(
          allBlocks.map((b) => String((b && b.id) || "").trim()).filter(Boolean)
        );
        const map = this.mutatorBlockColorMap || {};
        Object.keys(map).forEach((id) => {
          if (!existing.has(id)) {
            this.$delete(map, id);
          }
        });
        const procExisting = new Set(
          allBlocks
            .map((b) => this._getMutatorProcedureNameByBlock(b))
            .filter(Boolean)
        );
        const procMap = this.mutatorProcedureColorMap || {};
        Object.keys(procMap).forEach((name) => {
          const key = this._normalizeMutatorProcedureName(name);
          if (!procExisting.has(key)) {
            this.$delete(procMap, name);
          }
        });
      } catch (_) {}
    },
    _resolveMutatorColorTargetBlock() {
      try {
        const ws = this.workspace;
        if (!ws || typeof ws.getBlockById !== "function") return null;
        const sourceId = String(this.mutatorColorSourceBlockId || "").trim();
        if (sourceId) {
          const byId = ws.getBlockById(sourceId);
          if (byId) return byId;
        }
        const inlineId = String(this._inlineMutatorColorBlockId || "").trim();
        if (inlineId) {
          const byInline = ws.getBlockById(inlineId);
          if (byInline) return byInline;
        }
        return this._getSelectedMutatorColorBlock();
      } catch (_) {
        return null;
      }
    },
    _onMutatorColorsChange() {
      try {
        this._cleanupMutatorCustomColorMap();
        this._recolorRenderedBlocksByCategory({
          workspace: true,
          flyout: true,
        });
        this._applyMutatorCustomColors(this.workspace);
        this.$nextTick(() => this._refreshInlineMutatorColorIcons());
        this._queueBlockXmlSync(90);
      } catch (_) {}
    },
    _getMutatorColorGroupByBlockType(type) {
      const t = String(type || "")
        .trim()
        .toLowerCase();
      if (!t) return "";
      if (
        t.startsWith("controls_if") ||
        t.startsWith("logic_") ||
        t === "if" ||
        t.includes("_if")
      ) {
        return "logic";
      }
      if (
        t.startsWith("procedures_") ||
        t.startsWith("function_") ||
        t.includes("procedure") ||
        t.includes("function") ||
        t.includes("func")
      ) {
        return "function";
      }
      return "";
    },
    _getSelectedMutatorColorBlock() {
      const ws = this.workspace;
      if (!ws) return null;

      // Newer Blockly builds.
      if (typeof ws.getSelected === "function") {
        try {
          const selected = ws.getSelected();
          if (selected && selected.type) return selected;
        } catch (_) {}
      }

      // Older Blockly builds (global selected reference).
      try {
        const globalSelected =
          typeof Blockly !== "undefined" ? Blockly.selected : null;
        if (!globalSelected || !globalSelected.type) return null;
        const selectedId = String(globalSelected.id || "");
        if (!selectedId || typeof ws.getBlockById !== "function") return null;
        return ws.getBlockById(selectedId) || null;
      } catch (_) {
        return null;
      }
    },
    _getClickedWorkspaceBlock(target) {
      try {
        const ws = this.workspace;
        if (
          !ws ||
          typeof ws.getBlockById !== "function" ||
          !target ||
          !target.closest
        ) {
          return null;
        }
        const host = target.closest(
          "g.blocklyDraggable[data-id], g[data-id].blocklyDraggable, g[data-id]"
        );
        if (host && host.getAttribute) {
          const blockId = String(
            host.getAttribute("data-id") || host.getAttribute("id") || ""
          ).trim();
          if (blockId) {
            const byId = ws.getBlockById(blockId);
            if (byId) return byId;
          }
        }

        // Fallback: resolve by SVG group match when data-id is unavailable.
        const draggableHost = target.closest("g.blocklyDraggable");
        if (!draggableHost || typeof ws.getAllBlocks !== "function")
          return null;
        const blocks = ws.getAllBlocks(false) || [];
        for (let i = 0; i < blocks.length; i += 1) {
          const b = blocks[i];
          const g = b && b.svgGroup_ ? b.svgGroup_ : null;
          if (!g) continue;
          if (g === draggableHost) return b;
          if (typeof g.contains === "function" && g.contains(target)) return b;
        }
        return null;
      } catch (_) {
        return null;
      }
    },
    _getMutatorColorGroupByBlock(block) {
      if (!block) return "";
      const type = String(block.type || "");
      let group = this._getMutatorColorGroupByBlockType(type);
      if (!group && block.mutator) {
        const typeText = type.toLowerCase();
        group =
          typeText.includes("procedure") ||
          typeText.includes("function") ||
          typeText.includes("func")
            ? "function"
            : "logic";
      }
      if (!group) return "";
      if (block.mutator) return group;
      // Some Blockly builds do not expose block.mutator on function/if blocks
      // even when gear icon is present. Keep inline UI enabled for known targets.
      if (this._isInlineMutatorTargetType(type)) return group;
      return "";
    },
    _isInlineMutatorTargetType(type) {
      try {
        const t = String(type || "")
          .trim()
          .toLowerCase();
        return (
          t === "controls_if" ||
          t === "procedures_defnoreturn" ||
          t === "procedures_defreturn"
        );
      } catch (_) {
        return false;
      }
    },
    _getCurrentMutatorColorByGroup(group, block = null) {
      const custom = this._getMutatorCustomColorByBlock(block);
      if (custom) return custom;
      const blockType = String((block && block.type) || "");
      const byCategory =
        blockType &&
        this._blockCategoryColorMap &&
        this._blockCategoryColorMap[blockType]
          ? normalizeHexColor(this._blockCategoryColorMap[blockType])
          : "";
      if (byCategory) return byCategory;
      if (group === "function") return "#e03131";
      if (group === "logic") return "#9c3f7d";
      return "#9c3f7d";
    },
    _parseSvgTranslate(transformText) {
      const raw = String(transformText || "");
      const m = raw.match(
        /translate\(\s*([-0-9.]+)(?:[\s,]+([-0-9.]+))?\s*\)/i
      );
      if (!m) return { x: 0, y: 0 };
      const x = Number(m[1]);
      const y = m[2] != null ? Number(m[2]) : 0;
      return {
        x: Number.isFinite(x) ? x : 0,
        y: Number.isFinite(y) ? y : 0,
      };
    },
    _createSvgNode(tagName, attrs = {}) {
      const node = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tagName
      );
      Object.keys(attrs || {}).forEach((key) => {
        if (attrs[key] == null) return;
        node.setAttribute(key, String(attrs[key]));
      });
      return node;
    },
    _isInlineMutatorQuestionIconGroup(iconNode) {
      try {
        if (!iconNode || !iconNode.querySelectorAll) return false;
        const marks = iconNode.querySelectorAll(
          "text, tspan, .blocklyIconMark"
        );
        for (let i = 0; i < marks.length; i += 1) {
          const txt = String(marks[i].textContent || "").trim();
          if (txt === "?") return true;
        }
      } catch (_) {}
      return false;
    },
    _isInlineMutatorCommentIconGroup(iconNode) {
      try {
        if (!iconNode) return false;
        const className = String(
          (iconNode.getAttribute && iconNode.getAttribute("class")) || ""
        ).toLowerCase();
        if (className.includes("comment")) return true;
        if (
          iconNode.querySelector &&
          iconNode.querySelector("[class*='comment']")
        ) {
          return true;
        }
      } catch (_) {}
      return false;
    },
    _isInlineMutatorWarningIconGroup(iconNode) {
      try {
        if (!iconNode || !iconNode.querySelectorAll) return false;
        const className = String(
          (iconNode.getAttribute && iconNode.getAttribute("class")) || ""
        ).toLowerCase();
        if (className.includes("warning")) return true;
        const marks = iconNode.querySelectorAll(
          "text, tspan, .blocklyIconMark"
        );
        for (let i = 0; i < marks.length; i += 1) {
          const txt = String(marks[i].textContent || "").trim();
          if (txt === "!") return true;
        }
      } catch (_) {}
      return false;
    },
    _shouldHideInlineMutatorQuestionComment(block) {
      try {
        const t = String((block && block.type) || "")
          .trim()
          .toLowerCase();
        return t === "controls_if" || t.startsWith("procedures_");
      } catch (_) {
        return false;
      }
    },
    _disableInlineMutatorHelpUrl(block) {
      try {
        if (!this._shouldHideInlineMutatorQuestionComment(block)) return;
        if (block && typeof block.setHelpUrl === "function") {
          block.setHelpUrl(null);
        }
        if (block) block.helpUrl = null;
      } catch (_) {}
    },
    _removeInlineMutatorColorIcons(block) {
      try {
        this._resetInlineMutatorTextShift(block);
        const sourceSvg = block && block.svgGroup_ ? block.svgGroup_ : null;
        if (!sourceSvg || !sourceSvg.querySelector) return;
        const iconGroup = sourceSvg.querySelector(
          ".kbide-mutator-inline-color"
        );
        if (iconGroup && iconGroup.parentNode) {
          iconGroup.parentNode.removeChild(iconGroup);
        }
        this._disableInlineMutatorHelpUrl(block);
        const hideQuestionAndComment =
          this._shouldHideInlineMutatorQuestionComment(block);
        const nativeIconNodes = Array.from(
          sourceSvg.querySelectorAll(".blocklyIconGroup") || []
        );
        const isFunctionMutator = this._isInlineMutatorFunctionBlock(block);
        const sortedNativeIcons = nativeIconNodes.slice().sort((a, b) => {
          const ax = this._parseSvgTranslate(
            a && a.getAttribute ? a.getAttribute("transform") : ""
          ).x;
          const bx = this._parseSvgTranslate(
            b && b.getAttribute ? b.getAttribute("transform") : ""
          ).x;
          return ax - bx;
        });
        nativeIconNodes.forEach((node) => {
          if (!node || !node.style) return;
          if (
            isFunctionMutator &&
            !this._isInlineMutatorWarningIconGroup(node) &&
            sortedNativeIcons.indexOf(node) > 0
          ) {
            node.style.display = "none";
            return;
          }
          if (
            hideQuestionAndComment &&
            (this._isInlineMutatorQuestionIconGroup(node) ||
              this._isInlineMutatorCommentIconGroup(node))
          ) {
            node.style.display = "none";
            return;
          }
          node.style.display = "";
        });
      } catch (_) {}
    },
    // Cascade render(false) bottom-up through the block subtree starting from `block`.
    // Called after a stack is dropped from container to workspace; Blockly only runs
    // render() on the TOP block, leaving if-else C-shapes and all lower blocks with
    // stale heights. Bottom-up order (children before parent) ensures each block's
    // getHeightWidth() uses freshly computed child heights when the parent renders.
    _renderBlockDownward(block, visited = new Set()) {
      try {
        if (!block || !block.rendered || typeof block.render !== "function") return;
        const bid = block.id;
        if (!bid || visited.has(bid)) return;
        visited.add(bid);
        // Recurse into value inputs (their heights affect the parent's inline row height)
        if (Array.isArray(block.inputList)) {
          for (let i = 0; i < block.inputList.length; i++) {
            const inp = block.inputList[i];
            if (!inp || !inp.connection) continue;
            const target =
              inp.connection.isConnected && inp.connection.isConnected()
                ? inp.connection.targetBlock()
                : null;
            if (!target) continue;
            // NEXT_STATEMENT (3): recurse entire chain inside statement input
            if (inp.type === 3) {
              let inner = target;
              while (inner) {
                this._renderBlockDownward(inner, visited);
                const nc = inner.nextConnection;
                inner =
                  nc && nc.isConnected && nc.isConnected()
                    ? nc.targetBlock()
                    : null;
              }
            } else {
              // INPUT_VALUE (1): render value block so its height is up to date
              this._renderBlockDownward(target, visited);
            }
          }
        }
        // Recurse into the next block in the chain (child before this block)
        const nc = block.nextConnection;
        const next =
          nc && nc.isConnected && nc.isConnected() ? nc.targetBlock() : null;
        if (next) this._renderBlockDownward(next, visited);
        // NOW render this block (all children already rendered → correct heights)
        block.render(false);
      } catch (_) {}
    },
    _applyShiftToSvgTextElement(el, shiftX = 0) {
      try {
        if (!el || !el.setAttribute) return;
        // Use SVG `dx` attribute — Blockly never modifies dx (only x), so this
        // shift survives block render() calls without needing timing hacks.
        el.setAttribute("dx", String(Number(shiftX || 0)));
      } catch (_) {}
    },
    _resetShiftToSvgTextElement(el) {
      try {
        if (!el || !el.removeAttribute) return;
        el.removeAttribute("dx");
      } catch (_) {}
    },
    _applyInlineMutatorSvgTextShift(
      block,
      shiftX = 0,
      targetLabels = ["if", "to"]
    ) {
      try {
        if (!Number(shiftX || 0)) {
          this._resetInlineMutatorSvgTextShift(block);
          return;
        }
        const sourceSvg = block && block.svgGroup_ ? block.svgGroup_ : null;
        if (!sourceSvg || !sourceSvg.querySelectorAll) return;
        const labels = Array.isArray(targetLabels)
          ? targetLabels.map((x) =>
              String(x || "")
                .trim()
                .toLowerCase()
            )
          : ["if", "to"];
        const textNodes = sourceSvg.querySelectorAll("text");
        textNodes.forEach((textEl) => {
          const raw = String((textEl.textContent || "").trim()).toLowerCase();
          if (!labels.includes(raw)) return;
          const tspans = textEl.querySelectorAll("tspan");
          if (tspans && tspans.length > 0) {
            tspans.forEach((tspan) =>
              this._applyShiftToSvgTextElement(tspan, shiftX)
            );
          } else {
            this._applyShiftToSvgTextElement(textEl, shiftX);
          }
        });
      } catch (_) {}
    },
    _resetInlineMutatorSvgTextShift(block) {
      try {
        const sourceSvg = block && block.svgGroup_ ? block.svgGroup_ : null;
        if (!sourceSvg || !sourceSvg.querySelectorAll) return;
        const textNodes = sourceSvg.querySelectorAll("text");
        textNodes.forEach((textEl) => {
          const tspans = textEl.querySelectorAll("tspan");
          if (tspans && tspans.length > 0) {
            tspans.forEach((tspan) => this._resetShiftToSvgTextElement(tspan));
          } else {
            this._resetShiftToSvgTextElement(textEl);
          }
        });
      } catch (_) {}
    },
    _parseTranslateFromTransform(transformText) {
      const raw = String(transformText || "");
      const m = raw.match(
        /translate\(\s*([-0-9.]+)(?:[\s,]+([-0-9.]+))?\s*\)/i
      );
      if (!m) return { x: 0, y: 0 };
      const x = Number(m[1]);
      const y = m[2] != null ? Number(m[2]) : 0;
      return {
        x: Number.isFinite(x) ? x : 0,
        y: Number.isFinite(y) ? y : 0,
      };
    },
    _applyInlineMutatorTextShift(block, shiftX = 14) {
      try {
        if (
          !block ||
          !Array.isArray(block.inputList) ||
          !block.inputList.length
        ) {
          return;
        }
        const isFunctionMutator = this._isInlineMutatorFunctionBlock(block);
        // Apply the full combined shift (field-group + text) as a single dx value on the
        // text/tspan elements. dx survives Blockly render() calls (Blockly only resets x,
        // never dx). We cannot use CSS style.transform on the field <g> because in
        // Chromium 94 / Electron 15 it overrides (rather than compounds with) the SVG
        // transform attribute, displacing the entire field group to a wrong position.
        this._applyInlineMutatorSvgTextShift(
          block,
          isFunctionMutator ? -10 : shiftX * 2,
          isFunctionMutator ? ["to"] : ["if", "to"]
        );
        if (!isFunctionMutator) {
          this._applyInlineMutatorSvgTextShift(block, Number(shiftX || 0) * 2 - 1, [
            "if",
          ]);
        }
      } catch (_) {}
    },
    _getInlineMutatorFieldTransformNode(field) {
      try {
        if (!field) return null;
        if (typeof field.getSvgRoot === "function") {
          const root = field.getSvgRoot();
          if (root && root.getAttribute && root.setAttribute) return root;
        }
        const fieldGroup =
          field && field.fieldGroup_ ? field.fieldGroup_ : null;
        if (fieldGroup && fieldGroup.getAttribute && fieldGroup.setAttribute) {
          return fieldGroup;
        }
      } catch (_) {}
      return null;
    },
    _getInlineMutatorFieldShiftX(block, field, shiftX = 0) {
      try {
        if (!field) return 0;
        const isFunctionMutator = this._isInlineMutatorFunctionBlock(block);
        if (this._shouldShiftInlineMutatorField(field)) {
          if (isFunctionMutator) return 0;
          return Number(shiftX || 0);
        }
        // Do not shift editable function name field (do something).
        // Shifting this field causes text editor overlay position drift on click.
        if (this._shouldShiftInlineMutatorFunctionNameField(block, field))
          return 0;
      } catch (_) {}
      return 0;
    },
    _isInlineMutatorFunctionBlock(block) {
      try {
        if (!block) return false;
        const type = String(block.type || "");
        return (
          type === "procedures_defnoreturn" || type === "procedures_defreturn"
        );
      } catch (_) {
        return false;
      }
    },
    _shouldShiftInlineMutatorFunctionNameField(block, field) {
      try {
        if (!block || !field) return false;
        if (!this._isInlineMutatorFunctionBlock(block)) {
          return false;
        }
        const fieldName = String(field.name || field.name_ || "").toUpperCase();
        if (fieldName === "NAME") return true;
        const ctorName = String(
          (field.constructor && field.constructor.name) || ""
        ).toLowerCase();
        if (ctorName.includes("fieldtextinput")) return true;
        return false;
      } catch (_) {
        return false;
      }
    },
    _shouldShiftInlineMutatorField(field) {
      try {
        if (!field) return false;
        const rawText =
          typeof field.getText === "function"
            ? field.getText()
            : field.text_ != null
            ? field.text_
            : "";
        const text = String(rawText || "")
          .trim()
          .toLowerCase();
        if (!text) return false;
        return text === "if" || text === "to";
      } catch (_) {
        return false;
      }
    },
    _resetInlineMutatorTextShift(block) {
      try {
        if (
          !block ||
          !Array.isArray(block.inputList) ||
          !block.inputList.length
        ) {
          return;
        }
        const transformedNodes = new Set();
        block.inputList.forEach((input) => {
          const fieldRow =
            input && Array.isArray(input.fieldRow) ? input.fieldRow : [];
          fieldRow.forEach((field) => {
            const fieldNode = this._getInlineMutatorFieldTransformNode(field);
            if (
              !fieldNode ||
              !fieldNode.getAttribute ||
              !fieldNode.setAttribute ||
              transformedNodes.has(fieldNode)
            ) {
              return;
            }
            transformedNodes.add(fieldNode);
            if (fieldNode.style) {
              fieldNode.style.transform = "";
            }
            fieldNode.removeAttribute("data-kbide-base-transform");
          });
        });
        this._resetInlineMutatorSvgTextShift(block);
      } catch (_) {}
    },
    _openInlineMutatorColorPicker(block, group, anchorEvent = null) {
      try {
        const picker = this.$refs.inlineMutatorColorPicker;
        if (!group) return;
        this._inlineMutatorColorGroup = group;
        this._inlineMutatorColorBlockId = block ? String(block.id || "") : "";
        const color = this._getCurrentMutatorColorByGroup(group, block);
        let opened = false;
        if (picker) {
          picker.value = color;
          opened = this._triggerNativeColorPicker(picker);
        }
        if (!opened && typeof document !== "undefined" && document.body) {
          const clientX = Number(anchorEvent && anchorEvent.clientX);
          const clientY = Number(anchorEvent && anchorEvent.clientY);
          const safeX = Number.isFinite(clientX) ? clientX : 12;
          const safeY = Number.isFinite(clientY) ? clientY : 12;
          const temp = document.createElement("input");
          temp.type = "color";
          temp.value = color;
          temp.className = "inline-mutator-color-picker--temp";
          temp.style.position = "fixed";
          temp.style.left = `${Math.max(0, safeX - 8)}px`;
          temp.style.top = `${Math.max(0, safeY - 8)}px`;
          temp.style.width = "18px";
          temp.style.height = "18px";
          temp.style.opacity = "0.01";
          temp.style.zIndex = "2147483647";
          temp.style.pointerEvents = "auto";
          temp.style.border = "0";
          temp.style.padding = "0";
          temp.style.margin = "0";
          document.body.appendChild(temp);
          let cleaned = false;
          const cleanup = () => {
            if (cleaned) return;
            cleaned = true;
            try {
              if (temp && temp.parentNode) temp.parentNode.removeChild(temp);
            } catch (_) {}
          };
          const onPick = (e) => {
            try {
              const val = e && e.target ? e.target.value : "";
              if (val) this.onInlineMutatorColorPick(val);
            } catch (_) {}
          };
          temp.addEventListener("input", onPick, true);
          temp.addEventListener("change", onPick, true);
          temp.addEventListener("blur", cleanup, true);
          try {
            temp.focus();
          } catch (_) {}
          this._triggerNativeColorPicker(temp);
          setTimeout(cleanup, 1500);
        }
      } catch (_) {}
    },
    _onInlineMutatorPalettePointerDown(e) {
      try {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        if (e && typeof e.stopPropagation === "function") e.stopPropagation();
        const target = e && e.currentTarget ? e.currentTarget : null;
        const iconGroup =
          target && target.parentNode ? target.parentNode : null;
        const group = String(
          (iconGroup &&
            iconGroup.getAttribute &&
            iconGroup.getAttribute("data-group")) ||
            ""
        );
        const blockId = String(
          (iconGroup &&
            iconGroup.getAttribute &&
            iconGroup.getAttribute("data-block-id")) ||
            ""
        );
        let block = null;
        if (
          blockId &&
          this.workspace &&
          typeof this.workspace.getBlockById === "function"
        ) {
          block = this.workspace.getBlockById(blockId);
        }
        if (!block && blockId) {
          const flyoutWs = this._getFlyoutWorkspace();
          if (flyoutWs && typeof flyoutWs.getBlockById === "function") {
            block = flyoutWs.getBlockById(blockId);
          }
        }
        if (!block || block.workspace !== this.workspace) return;
        this._openInlineMutatorColorPanelAtPointer(group, block, e || null);
      } catch (_) {}
    },
    _openInlineMutatorColorPanelAtPointer(group, block, anchorEvent = null) {
      try {
        const targetGroup = String(group || "");
        if (!targetGroup) return;
        const blockId = block ? String(block.id || "") : "";
        this._inlineMutatorColorGroup = targetGroup;
        this._inlineMutatorColorBlockId = blockId;
        this.mutatorColorPanelGroup = targetGroup;
        this.mutatorColorSourceBlockId = blockId;
        this.mutatorColorPanelValue = this._getCurrentMutatorColorByGroup(
          targetGroup,
          block
        );
        this.mutatorColorPanelVisible = false;
        this.openMutatorColorWheel(anchorEvent || null);
      } catch (_) {}
    },
    _triggerNativeColorPicker(inputEl) {
      try {
        if (!inputEl) return false;
        if (typeof inputEl.showPicker === "function") {
          try {
            inputEl.showPicker();
            return true;
          } catch (_) {}
        }
        if (typeof inputEl.focus === "function") {
          try {
            inputEl.focus();
          } catch (_) {}
        }
        if (typeof inputEl.click === "function") {
          inputEl.click();
          return true;
        }
      } catch (_) {}
      return false;
    },
    onInlineMutatorColorPick(color) {
      try {
        const group = String(this._inlineMutatorColorGroup || "");
        if (!group) return;
        this.mutatorColorPanelGroup = group;
        this.onMutatorColorPanelPick(color);
        this.$nextTick(() => this._refreshInlineMutatorColorIcons());
      } catch (_) {}
    },
    onInlineMutatorColorReset(group = "") {
      try {
        const targetGroup = String(
          group || this._inlineMutatorColorGroup || ""
        );
        if (!targetGroup) return;
        this.mutatorColorPanelGroup = targetGroup;
        this.clearMutatorColorFromPanel();
        this.$nextTick(() => this._refreshInlineMutatorColorIcons());
      } catch (_) {}
    },
    _ensureInlineMutatorColorIcons(block) {
      try {
        if (!block) return;
        const group = this._getMutatorColorGroupByBlock(block);
        if (!group) {
          this._removeInlineMutatorColorIcons(block);
          return;
        }
        const sourceSvg = block && block.svgGroup_ ? block.svgGroup_ : null;
        if (!sourceSvg) return;
        const flyoutWs = this._getFlyoutWorkspace();
        const isMainWorkspaceBlock = block.workspace === this.workspace;
        const isFlyoutWorkspaceBlock = flyoutWs && block.workspace === flyoutWs;
        let isInFlyoutBlock = false;
        try {
          isInFlyoutBlock =
            (typeof block.isInFlyout === "function" && block.isInFlyout()) ||
            block.isInFlyout === true ||
            (block.workspace && block.workspace.isFlyout === true);
        } catch (_) {
          isInFlyoutBlock = false;
        }
        if (
          !isMainWorkspaceBlock &&
          !isFlyoutWorkspaceBlock &&
          !isInFlyoutBlock
        ) {
          this._removeInlineMutatorColorIcons(block);
          return;
        }
        this._disableInlineMutatorHelpUrl(block);

        let iconGroup = sourceSvg.querySelector(".kbide-mutator-inline-color");
        const hasV3 =
          iconGroup &&
          iconGroup.getAttribute("data-kbide-inline-color") === "v3";

        if (!iconGroup || !hasV3) {
          if (iconGroup && iconGroup.parentNode) {
            iconGroup.parentNode.removeChild(iconGroup);
          }
          iconGroup = this._createSvgNode("g", {
            class: "kbide-mutator-inline-color",
            "data-kbide-inline-color": "v3",
          });

          const paletteBtn = this._createSvgNode("rect", {
            class: "kbide-mutator-inline-color__palette",
            x: 0,
            y: 0,
            width: 12,
            height: 12,
            rx: 3,
            ry: 3,
          });

          iconGroup.appendChild(paletteBtn);
          sourceSvg.appendChild(iconGroup);
        }

        iconGroup.setAttribute("data-group", group);
        iconGroup.setAttribute("data-block-id", String(block.id || ""));

        const paletteChip = iconGroup.querySelector(
          ".kbide-mutator-inline-color__palette"
        );
        if (paletteChip) {
          paletteChip.setAttribute(
            "fill",
            this._getCurrentMutatorColorByGroup(group, block)
          );
          paletteChip.setAttribute("pointer-events", "all");
          paletteChip.style.pointerEvents = "all";
          if (paletteChip.getAttribute("data-kbide-bound") !== "1") {
            const onPalettePointerDown = (e) =>
              this._onInlineMutatorPalettePointerDown(e);
            paletteChip.addEventListener(
              "pointerdown",
              onPalettePointerDown,
              true
            );
            paletteChip.addEventListener(
              "mousedown",
              onPalettePointerDown,
              true
            );
            paletteChip.addEventListener("click", onPalettePointerDown, true);
            paletteChip.addEventListener("touchstart", onPalettePointerDown, {
              capture: true,
              passive: false,
            });
            paletteChip.setAttribute("data-kbide-bound", "1");
          }
        }
        iconGroup.setAttribute("pointer-events", "all");
        iconGroup.style.pointerEvents = "all";

        const nativeIconNodes = Array.from(
          sourceSvg.querySelectorAll(".blocklyIconGroup") || []
        ).filter((node) => node && node !== iconGroup);

        const sortedNativeIcons = nativeIconNodes.slice().sort((a, b) => {
          const ax = this._parseSvgTranslate(
            a && a.getAttribute ? a.getAttribute("transform") : ""
          ).x;
          const bx = this._parseSvgTranslate(
            b && b.getAttribute ? b.getAttribute("transform") : ""
          ).x;
          return ax - bx;
        });

        // Keep gear + warning ("!") icons, hide only help "?" and comment icon.
        const visibleNativeIcons = sortedNativeIcons.filter((node) => {
          if (!node) return false;
          if (this._isInlineMutatorQuestionIconGroup(node)) return false;
          if (this._isInlineMutatorCommentIconGroup(node)) return false;
          return true;
        });
        if (this._isInlineMutatorFunctionBlock(block)) {
          const narrowed = sortedNativeIcons.filter((node, idx) => {
            if (!node) return false;
            if (idx === 0) return true;
            return this._isInlineMutatorWarningIconGroup(node);
          });
          if (narrowed.length > 0) {
            visibleNativeIcons.length = 0;
            narrowed.forEach((node) => visibleNativeIcons.push(node));
          }
        }

        nativeIconNodes.forEach((node) => {
          if (!node || !node.style) return;
          node.style.display = visibleNativeIcons.includes(node) ? "" : "none";
        });
        const iconNodes =
          visibleNativeIcons.length > 0
            ? visibleNativeIcons
            : sortedNativeIcons.length > 0
            ? [sortedNativeIcons[0]]
            : [];
        let posX = 4;
        let posY = 0;
        if (iconNodes.length > 0) {
          const firstNode = iconNodes[0];
          const firstXY = this._parseSvgTranslate(
            firstNode && firstNode.getAttribute
              ? firstNode.getAttribute("transform")
              : ""
          );
          let firstLeft = firstXY.x;
          let maxRight = firstXY.x + 16;
          let rowY = firstXY.y;
          try {
            if (firstNode && typeof firstNode.getBBox === "function") {
              const b0 = firstNode.getBBox();
              firstLeft = firstXY.x + Number(b0.x || 0);
              maxRight = firstXY.x + Number(b0.x || 0) + Number(b0.width || 16);
              rowY = firstXY.y + Number(b0.y || 0);
            }
          } catch (_) {}
          for (let i = 1; i < iconNodes.length; i += 1) {
            const node = iconNodes[i];
            const xy = this._parseSvgTranslate(
              node && node.getAttribute ? node.getAttribute("transform") : ""
            );
            let right = xy.x + 16;
            try {
              if (node && typeof node.getBBox === "function") {
                const b = node.getBBox();
                right = xy.x + Number(b.x || 0) + Number(b.width || 16);
              }
            } catch (_) {}
            maxRight = Math.max(maxRight, right);
          }
          posX = Math.round(maxRight + 4);
          posY = Math.round(rowY + 2);
        }
        iconGroup.setAttribute("transform", `translate(${posX}, ${posY})`);
        this._applyInlineMutatorTextShift(block, 6);
      } catch (_) {}
    },
    _refreshInlineMutatorColorIconsInWorkspace(ws, blockIds = null) {
      try {
        if (!ws || typeof ws.getAllBlocks !== "function") return;
        if (Array.isArray(blockIds)) {
          if (blockIds.length === 0) return;
          if (typeof ws.getBlockById !== "function") return;
          blockIds.forEach((id) => {
            const block = ws.getBlockById(id);
            if (!block) return;
            this._ensureInlineMutatorColorIcons(block);
          });
          return;
        }
        const blocks = ws.getAllBlocks(false) || [];
        blocks.forEach((block) => this._ensureInlineMutatorColorIcons(block));
      } catch (_) {}
    },
    _installFlyoutInlineMutatorIconsHandler() {
      try {
        const flyoutWs = this._getFlyoutWorkspace();
        if (!flyoutWs || typeof flyoutWs.addChangeListener !== "function")
          return;
        if (
          this._flyoutInlineMutatorWorkspace &&
          this._flyoutInlineMutatorWorkspace !== flyoutWs &&
          this._flyoutInlineMutatorIconsHandler
        ) {
          try {
            this._flyoutInlineMutatorWorkspace.removeChangeListener(
              this._flyoutInlineMutatorIconsHandler
            );
          } catch (_) {}
          this._flyoutInlineMutatorWorkspace = null;
        }
        if (
          this._flyoutInlineMutatorWorkspace === flyoutWs &&
          this._flyoutInlineMutatorIconsHandler
        ) {
          return;
        }
        this._flyoutInlineMutatorIconsHandler = (event) => {
          const touchedBlockIds = this._collectWorkspaceEventBlockIds(
            event,
            flyoutWs
          );
          this._recolorWorkspaceByCategory(flyoutWs);
          this._scheduleInlineMutatorIconRefresh({
            flyoutBlockIds: touchedBlockIds,
            delay: this._isLargeWorkspace() ? 120 : 30,
            flyoutFull: touchedBlockIds.length === 0,
          });
          if (this._flyoutInlineMutatorRefreshTimer) {
            clearTimeout(this._flyoutInlineMutatorRefreshTimer);
          }
          this._flyoutInlineMutatorRefreshTimer = setTimeout(
            () => {
              this._recolorWorkspaceByCategory(flyoutWs);
              this._scheduleInlineMutatorIconRefresh({
                flyoutBlockIds: [],
                delay: this._isLargeWorkspace() ? 120 : 40,
                flyoutFull: true,
              });
              this._flyoutInlineMutatorRefreshTimer = null;
            },
            this._isLargeWorkspace() ? 140 : 40
          );
        };
        flyoutWs.addChangeListener(this._flyoutInlineMutatorIconsHandler);
        this._flyoutInlineMutatorWorkspace = flyoutWs;
        this.$nextTick(() => {
          this._recolorWorkspaceByCategory(flyoutWs);
          this._scheduleInlineMutatorIconRefresh({
            flyoutFull: true,
            delay: this._isLargeWorkspace() ? 120 : 30,
          });
        });
      } catch (_) {}
    },
    _refreshInlineMutatorColorIcons(options = {}) {
      try {
        const opts = options || {};
        const mainIds = Array.isArray(opts.mainBlockIds)
          ? opts.mainBlockIds
          : null;
        const flyoutIds = Array.isArray(opts.flyoutBlockIds)
          ? opts.flyoutBlockIds
          : null;
        this._installFlyoutInlineMutatorIconsHandler();
        this._refreshInlineMutatorColorIconsInWorkspace(
          this.workspace,
          mainIds
        );
        this._refreshInlineMutatorColorIconsInWorkspace(
          this._getFlyoutWorkspace(),
          flyoutIds
        );
      } catch (_) {}
    },
    _collectWorkspaceEventBlockIds(event, ws = null) {
      const ids = new Set();
      try {
        if (!event) return [];
        const raw = [];
        if (event.blockId != null) raw.push(event.blockId);
        if (Array.isArray(event.ids)) raw.push(...event.ids);
        raw.forEach((id) => {
          const next = String(id || "").trim();
          if (!next) return;
          if (
            ws &&
            typeof ws.getBlockById === "function" &&
            !ws.getBlockById(next)
          ) {
            return;
          }
          ids.add(next);
        });
      } catch (_) {}
      return Array.from(ids);
    },
    _scheduleInlineMutatorIconRefresh(options = {}) {
      try {
        const opts = options || {};
        const mainIds = Array.isArray(opts.mainBlockIds)
          ? opts.mainBlockIds
          : [];
        const flyoutIds = Array.isArray(opts.flyoutBlockIds)
          ? opts.flyoutBlockIds
          : [];
        const perf =
          typeof this._getWorkspacePerfProfile === "function"
            ? this._getWorkspacePerfProfile()
            : { isLarge: false, isHuge: false, isExtreme: false };
        const delay = Number.isFinite(opts.delay)
          ? Math.max(0, Number(opts.delay))
          : perf.isExtreme
          ? 320
          : perf.isHuge
          ? 200
          : perf.isLarge
          ? 120
          : 50;

        if (!(this._inlineMutatorIconsPendingMainIds instanceof Set)) {
          this._inlineMutatorIconsPendingMainIds = new Set();
        }
        if (!(this._inlineMutatorIconsPendingFlyoutIds instanceof Set)) {
          this._inlineMutatorIconsPendingFlyoutIds = new Set();
        }
        mainIds.forEach((id) => {
          const next = String(id || "").trim();
          if (next) this._inlineMutatorIconsPendingMainIds.add(next);
        });
        flyoutIds.forEach((id) => {
          const next = String(id || "").trim();
          if (next) this._inlineMutatorIconsPendingFlyoutIds.add(next);
        });

        if (opts.full === true) this._inlineMutatorIconsForceMainFull = true;
        if (opts.flyoutFull === true)
          this._inlineMutatorIconsForceFlyoutFull = true;
        if (
          this._blockDragArmed ||
          this._blockDragActive ||
          this._workspacePanActive ||
          (this._isPerformanceModeEnabled() &&
            (this._isHeavyWorkSuppressed() || this._isInteractionFreezePending()))
        ) {
          return;
        }

        clearTimeout(this._inlineMutatorIconsRefreshTimer);
        this._inlineMutatorIconsRefreshTimer = setTimeout(() => {
          this._inlineMutatorIconsRefreshTimer = null;
          if (
            this._blockDragArmed ||
            this._blockDragActive ||
            this._workspacePanActive
          ) {
            this._inlineMutatorIconsForceMainFull = true;
            this._inlineMutatorIconsForceFlyoutFull = true;
            return;
          }
          const refreshMainIds = this._inlineMutatorIconsForceMainFull
            ? null
            : Array.from(this._inlineMutatorIconsPendingMainIds || []);
          const refreshFlyoutIds = this._inlineMutatorIconsForceFlyoutFull
            ? null
            : Array.from(this._inlineMutatorIconsPendingFlyoutIds || []);
          this._inlineMutatorIconsPendingMainIds = new Set();
          this._inlineMutatorIconsPendingFlyoutIds = new Set();
          this._inlineMutatorIconsForceMainFull = false;
          this._inlineMutatorIconsForceFlyoutFull = false;
          this._refreshInlineMutatorColorIcons({
            mainBlockIds: refreshMainIds,
            flyoutBlockIds: refreshFlyoutIds,
          });
        }, delay);
      } catch (_) {}
    },
    _scheduleRefreshInlineMutatorIconsBurst() {
      try {
        if (
          this._isPerformanceModeEnabled() &&
          (this._isHeavyWorkSuppressed() || this._isInteractionFreezePending())
        ) {
          this._inlineMutatorIconsForceMainFull = true;
          this._inlineMutatorIconsForceFlyoutFull = true;
          return;
        }
        const perf = this._getWorkspacePerfProfile();
        this._scheduleInlineMutatorIconRefresh({
          delay: perf.isExtreme
            ? 260
            : perf.isHuge
            ? 160
            : perf.isLarge
            ? 120
            : 20,
          full: true,
          flyoutFull: true,
        });
        const settleDelay = perf.isExtreme
          ? 560
          : perf.isHuge
          ? 400
          : perf.isLarge
          ? 320
          : 140;
        setTimeout(() => {
          if (!this || this._isDestroyed || this._isBeingDestroyed) return;
          this._scheduleInlineMutatorIconRefresh({
            delay: perf.isExtreme
              ? 320
              : perf.isHuge
              ? 220
              : perf.isLarge
              ? 160
              : 60,
            full: true,
            flyoutFull: true,
          });
        }, settleDelay);
      } catch (_) {}
    },
    _syncMutatorColorPanelPosition() {
      try {
        const root = document.getElementById("blocklyDiv");
        if (!root) return;
        this._applyMutatorBubbleTheme();
        const rootRect = root.getBoundingClientRect();
        const bubble = root.querySelector(
          ".blocklyBubbleCanvas .blocklyMutatorBackground, .blocklyBubbleCanvas .blocklyBubbleRect"
        );
        let left = 12;
        let top = 12;
        let dock = "gear-side";
        let panelWidth = Number(this.mutatorColorPanelWidth || 52);
        const panelHeight = 24;
        const margin = 8;

        let mutatorIconGroup = null;
        let nextIconGroup = null;
        let sourceSvg = null;
        const sourceBlockId = String(this.mutatorColorSourceBlockId || "");
        if (
          sourceBlockId &&
          this.workspace &&
          typeof this.workspace.getBlockById === "function"
        ) {
          const sourceBlock = this.workspace.getBlockById(sourceBlockId);
          sourceSvg =
            sourceBlock && sourceBlock.svgGroup_ ? sourceBlock.svgGroup_ : null;
          if (sourceSvg && sourceSvg.querySelector) {
            const iconNodes = sourceSvg.querySelectorAll(".blocklyIconGroup");
            if (iconNodes && iconNodes.length > 0) {
              mutatorIconGroup = iconNodes[0];
              nextIconGroup = iconNodes.length > 1 ? iconNodes[1] : null;
            }
          }
        }

        if (
          mutatorIconGroup &&
          typeof mutatorIconGroup.getBoundingClientRect === "function"
        ) {
          const iconRect = mutatorIconGroup.getBoundingClientRect();
          const iconLeft = iconRect.left - rootRect.left;
          const iconRight = iconRect.right - rootRect.left;
          const iconTop = iconRect.top - rootRect.top;
          let anchorRight = iconRight;
          if (
            nextIconGroup &&
            typeof nextIconGroup.getBoundingClientRect === "function"
          ) {
            const nextRect = nextIconGroup.getBoundingClientRect();
            anchorRight = Math.max(anchorRight, nextRect.right - rootRect.left);
          }
          const iconMidTop = Math.round(
            iconTop + (iconRect.height - panelHeight) / 2
          );
          const rightLeft = Math.round(anchorRight + 4);
          const canPlaceRight =
            rightLeft + panelWidth <= root.clientWidth - margin;
          const leftLeft = Math.round(iconLeft - panelWidth - 6);
          const canPlaceLeft = leftLeft >= margin;

          top = iconMidTop;
          if (canPlaceRight) {
            left = rightLeft;
            dock = "gear-side";
          } else if (canPlaceLeft) {
            left = leftLeft;
            dock = "gear-side-left";
          } else {
            left = Math.round(anchorRight + 4);
            top = Math.round(iconRect.bottom - rootRect.top + 6);
            dock = "gear-side";
          }
        } else if (
          sourceSvg &&
          typeof sourceSvg.getBoundingClientRect === "function"
        ) {
          // Fallback when icon groups are not yet rendered.
          const blockRect = sourceSvg.getBoundingClientRect();
          const blockRight = Math.round(blockRect.right - rootRect.left);
          const blockTop = Math.round(blockRect.top - rootRect.top);
          left = blockRight + 4;
          top = blockTop + 2;
          dock = "gear-side";
        } else if (bubble && bubble.getBoundingClientRect) {
          const rect = bubble.getBoundingClientRect();
          const bubbleLeft = rect.left - rootRect.left;
          const bubbleTop = rect.top - rootRect.top;
          const bubbleWidth = rect.width || 0;
          const bubbleRight = bubbleLeft + bubbleWidth;
          panelWidth = 52;
          left = Math.round(bubbleLeft + 1);
          top = Math.round(bubbleTop - panelHeight + 1);
          dock = "header-top";
          if (top < margin) {
            top = Math.round(bubbleTop + 1);
            dock = "inside";
          }
        }
        const maxLeft = Math.max(
          margin,
          root.clientWidth - panelWidth - margin
        );
        const maxTop = Math.max(
          margin,
          root.clientHeight - panelHeight - margin
        );
        this.mutatorColorPanelLeft = Math.max(margin, Math.min(maxLeft, left));
        this.mutatorColorPanelTop = Math.max(margin, Math.min(maxTop, top));
        this.mutatorColorPanelWidth = panelWidth;
        this.mutatorColorPanelDock = dock;
      } catch (_) {}
    },
    _applyMutatorBubbleTheme() {
      try {
        if (!this._mutatorOpen) return;
        const root = document.getElementById("blocklyDiv");
        if (!root) return;
        const bubbleCanvas = root.querySelector(".blocklyBubbleCanvas");
        if (!bubbleCanvas) return;

        const dark = document.body.classList.contains("kbide-dark-page");
        const colors = dark
          ? {
              bubbleFill: "#1e2535",
              bubbleStroke: "rgba(72, 108, 172, 0.7)",
              bubbleStrokeWidth: "1.5px",
              arrowStrokeWidth: "1.2px",
              flyoutFill: "#161c2b",  /* left palette — deepest dark */
              mainFill: "#202b40",    /* right workspace — slightly lighter */
              scrollbarBg: "rgba(255,255,255,0.07)",
              scrollbarHandle: "rgba(130,155,205,0.38)",
            }
          : {
              bubbleFill: "#f8fbff",
              bubbleStroke: "rgba(126, 168, 220, 0.9)",
              bubbleStrokeWidth: "2px",
              arrowStrokeWidth: "1.6px",
              flyoutFill: "#edf4ff",
              mainFill: "#ffffff",
              scrollbarBg: "rgba(106, 133, 171, 0.18)",
              scrollbarHandle: "rgba(68, 92, 132, 0.42)",
            };

        const mutatorRoots = bubbleCanvas.querySelectorAll(
          ".blocklyMutatorBackground"
        );
        mutatorRoots.forEach((mutatorRoot) => {
          try {
            if (!mutatorRoot || !mutatorRoot.style) return;
            mutatorRoot.style.setProperty("filter", "none", "important");

            const bubbleGroup =
              mutatorRoot.closest && mutatorRoot.closest("g[data-block-id]")
                ? mutatorRoot.closest("g[data-block-id]")
                : mutatorRoot.parentNode && mutatorRoot.parentNode.querySelector
                ? mutatorRoot.parentNode
                : null;
            if (!bubbleGroup || !bubbleGroup.querySelectorAll) return;

            bubbleGroup
              .querySelectorAll("rect.blocklyDraggable")
              .forEach((el) => {
                if (!el || !el.style) return;
                el.style.setProperty("fill", colors.bubbleFill, "important");
                el.style.setProperty("stroke", colors.bubbleStroke, "important");
                el.style.setProperty("stroke-width", colors.bubbleStrokeWidth, "important");
                el.setAttribute("rx", "8");
                el.setAttribute("ry", "8");
              });

            bubbleGroup.querySelectorAll("g[filter] > path").forEach((el) => {
              if (!el || !el.style) return;
              el.style.setProperty("fill", colors.bubbleFill, "important");
              el.style.setProperty("stroke", colors.bubbleStroke, "important");
              el.style.setProperty("stroke-width", colors.arrowStrokeWidth, "important");
            });

            mutatorRoot
              .querySelectorAll(".blocklyFlyoutBackground")
              .forEach((el) => {
                if (!el || !el.style) return;
                el.style.setProperty("fill", colors.flyoutFill, "important");
                el.style.setProperty("fill-opacity", "1", "important");
              });

            mutatorRoot
              .querySelectorAll(".blocklyMainBackground")
              .forEach((el) => {
                if (!el || !el.style) return;
                el.style.setProperty("fill", colors.mainFill, "important");
                el.style.setProperty("fill-opacity", "1", "important");
              });

            mutatorRoot
              .querySelectorAll(".blocklyScrollbarBackground")
              .forEach((el) => {
                if (!el || !el.style) return;
                el.style.setProperty("fill", colors.scrollbarBg, "important");
              });

            mutatorRoot
              .querySelectorAll(".blocklyScrollbarHandle")
              .forEach((el) => {
                if (!el || !el.style) return;
                el.style.setProperty("fill", colors.scrollbarHandle, "important");
              });
          } catch (_) {}
        });
      } catch (_) {}
    },
    _compactMutatorPopup(mutatorRef) {
      try {
        if (!this._mutatorOpen) return;
        let mutator = mutatorRef || null;
        if (!mutator) {
          const ws = this.workspace;
          if (ws && typeof ws.getAllBlocks === "function") {
            for (const b of ws.getAllBlocks(false)) {
              if (b.mutator && b.mutator.isVisible && b.mutator.isVisible()) {
                mutator = b.mutator;
                break;
              }
            }
          }
        }
        if (!mutator) return;
        if (!mutator.isVisible() || !mutator.workspace_ || !mutator.rootBlock_) return;

        const flyout = mutator.workspace_.flyout_;
        if (!flyout) return;
        const flyoutWidth = flyout.width_ || 0;
        if (flyoutWidth <= 0) return;

        // Move workspace root block close to flyout edge (safe — doesn't break coordinate system)
        const rootBlock = mutator.rootBlock_;
        const currentXY = rootBlock.getRelativeToSurfaceXY();
        const desiredX = flyoutWidth + 4;
        const deltaX = desiredX - currentXY.x;
        if (Math.abs(deltaX) >= 2) {
          rootBlock.moveBy(deltaX, 0);
        }
      } catch (_) {}
    },
    _startMutatorColorPanelWatch() {
      this._stopMutatorColorPanelWatch();
      const perf = this._getWorkspacePerfProfile();
      const watchMs = perf.isExtreme
        ? 320
        : perf.isHuge
        ? 240
        : perf.isLarge
        ? 180
        : 140;
      this._mutatorColorPanelTimer = setInterval(() => {
        if (!this.mutatorColorPanelVisible) {
          this._stopMutatorColorPanelWatch();
          return;
        }
        if (
          this._isPerformanceModeEnabled() &&
          (this._isHeavyWorkSuppressed() || this._isInteractionFreezePending())
        ) {
          return;
        }
        this._syncMutatorColorPanelPosition();
      }, watchMs);
    },
    _stopMutatorColorPanelWatch() {
      if (this._mutatorColorPanelTimer) {
        clearInterval(this._mutatorColorPanelTimer);
        this._mutatorColorPanelTimer = null;
      }
    },
    _hideMutatorColorPanel() {
      this.mutatorColorPanelVisible = false;
      this.closeMutatorColorWheel();
      this.mutatorColorPanelGroup = "";
      this.mutatorColorPanelTitle = "";
      this.mutatorColorSourceBlockId = "";
      this.mutatorColorPanelDock = "gear-side";
      this.mutatorColorPanelWidth = 52;
      this._stopMutatorColorPanelWatch();
    },
    _refreshMutatorColorPanelForSelection() {
      try {
        if (Date.now() < Number(this._inlineMutatorPanelLockUntil || 0)) return;
        const selected = this._getSelectedMutatorColorBlock();
        if (!selected) {
          this._hideMutatorColorPanel();
          return;
        }
        const type = String(selected.type || "");
        const id = String(selected.id || "");
        this._openMutatorColorPanelByBlockType(type, id);
      } catch (_) {
        this._hideMutatorColorPanel();
      }
    },
    _openMutatorColorPanelByBlockType(type, sourceBlockId = "") {
      const blockId = String(sourceBlockId || "");
      let sourceBlock = null;
      if (
        blockId &&
        this.workspace &&
        typeof this.workspace.getBlockById === "function"
      ) {
        sourceBlock = this.workspace.getBlockById(blockId);
      }

      // Guard: this panel is intended for mutator-enabled blocks.
      if (sourceBlock && !sourceBlock.mutator) {
        this._hideMutatorColorPanel();
        return;
      }

      let group = this._getMutatorColorGroupByBlockType(type);
      if (!group && sourceBlock && sourceBlock.mutator) {
        const typeText = String(type || "").toLowerCase();
        group =
          typeText.includes("procedure") ||
          typeText.includes("function") ||
          typeText.includes("func")
            ? "function"
            : "logic";
      }
      if (!group) {
        this._hideMutatorColorPanel();
        return;
      }
      this.mutatorColorPanelGroup = group;
      this.mutatorColorPanelTitle =
        group === "logic" ? "Logic IF/DO" : "Functions";
      this.mutatorColorPanelValue = this._getCurrentMutatorColorByGroup(
        group,
        sourceBlock
      );
      this.mutatorColorSourceBlockId = blockId;
      this.mutatorColorPanelVisible = false;
      this.closeMutatorColorWheel();
      this._stopMutatorColorPanelWatch();
      this.$nextTick(() => this._refreshInlineMutatorColorIcons());
    },
    onMutatorColorPanelPick(color) {
      const hex =
        typeof normalizeHexColor === "function" ? normalizeHexColor(color) : "";
      if (!hex) return;
      const target = this._resolveMutatorColorTargetBlock();
      if (!target) return;
      const targetId = String(target.id || "");
      if (!targetId) return;
      const group = this._getMutatorColorGroupByBlock(target);
      const targetProcName =
        group === "function"
          ? this._getMutatorProcedureNameByBlock(target)
          : "";
      const uniqueHex =
        this._pickUniqueMutatorColor(hex, targetId, targetProcName) || hex;
      this._setMutatorCustomColor(targetId, uniqueHex);
      if (group === "function") {
        const procName = targetProcName;
        if (procName) {
          this._setMutatorProcedureColor(procName, uniqueHex);
          const relatedBlocks =
            this._getRelatedMutatorProcedureBlocks(procName);
          relatedBlocks.forEach((b) => {
            if (!b || !b.id) return;
            this._setMutatorCustomColor(b.id, uniqueHex);
            if (typeof b.setColour === "function") {
              try {
                b.setColour(uniqueHex);
              } catch (_) {}
            }
          });
        }
      }
      if (typeof target.setColour === "function") {
        try {
          target.setColour(uniqueHex);
        } catch (_) {}
      }
      this.mutatorColorPanelValue = uniqueHex;
      this._syncMutatorColorWheelFromHex(uniqueHex);
      this._onMutatorColorsChange();
      this._inlineMutatorPanelLockUntil = Date.now() + 250;
    },
    openMutatorColorWheel(e = null) {
      try {
        this.mutatorColorPanelVisible = false;
        const current = String(this.mutatorColorPanelValue || "#9c3f7d");
        this._syncMutatorColorWheelFromHex(current);
        const root = document.getElementById("blocklyDiv");
        if (root && root.getBoundingClientRect) {
          const rootRect = root.getBoundingClientRect();
          const panelW = 154;
          const panelH = 196;
          const margin = 8;
          const clientX = Number(e && e.clientX);
          const clientY = Number(e && e.clientY);
          const rawLeft = Number.isFinite(clientX)
            ? clientX - rootRect.left + 10
            : Number(this.mutatorColorPanelLeft || 12) + 12;
          const rawTop = Number.isFinite(clientY)
            ? clientY - rootRect.top + 10
            : Number(this.mutatorColorPanelTop || 12) + 10;
          const maxLeft = Math.max(margin, root.clientWidth - panelW - margin);
          const maxTop = Math.max(margin, root.clientHeight - panelH - margin);
          this.mutatorColorWheelLeft = Math.max(
            margin,
            Math.min(maxLeft, rawLeft)
          );
          this.mutatorColorWheelTop = Math.max(
            margin,
            Math.min(maxTop, rawTop)
          );
        } else {
          this.mutatorColorWheelLeft = 12;
          this.mutatorColorWheelTop = 12;
        }
        this.mutatorColorWheelVisible = true;
        this._inlineMutatorPanelLockUntil = Date.now() + 500;
      } catch (_) {}
    },
    closeMutatorColorWheel() {
      this.mutatorColorWheelVisible = false;
      this._stopMutatorColorWheelDrag();
    },
    onMutatorColorWheelTune() {
      this._applyMutatorColorWheelToCurrent();
    },
    onMutatorColorWheelDown(e) {
      try {
        this._applyMutatorColorWheelFromEvent(e);
        this._startMutatorColorWheelDrag();
      } catch (_) {}
    },
    _startMutatorColorWheelDrag() {
      if (
        this._mutatorColorWheelMoveHandler ||
        this._mutatorColorWheelUpHandler
      ) {
        return;
      }
      this._mutatorColorWheelMoveHandler = (ev) => {
        this._applyMutatorColorWheelFromEvent(ev);
      };
      this._mutatorColorWheelUpHandler = () => {
        this._stopMutatorColorWheelDrag();
      };
      document.addEventListener(
        "mousemove",
        this._mutatorColorWheelMoveHandler,
        true
      );
      document.addEventListener(
        "mouseup",
        this._mutatorColorWheelUpHandler,
        true
      );
      document.addEventListener(
        "touchmove",
        this._mutatorColorWheelMoveHandler,
        {
          capture: true,
          passive: false,
        }
      );
      document.addEventListener(
        "touchend",
        this._mutatorColorWheelUpHandler,
        true
      );
    },
    _stopMutatorColorWheelDrag() {
      if (this._mutatorColorWheelMoveHandler) {
        document.removeEventListener(
          "mousemove",
          this._mutatorColorWheelMoveHandler,
          true
        );
        document.removeEventListener(
          "touchmove",
          this._mutatorColorWheelMoveHandler,
          true
        );
        this._mutatorColorWheelMoveHandler = null;
      }
      if (this._mutatorColorWheelUpHandler) {
        document.removeEventListener(
          "mouseup",
          this._mutatorColorWheelUpHandler,
          true
        );
        document.removeEventListener(
          "touchend",
          this._mutatorColorWheelUpHandler,
          true
        );
        this._mutatorColorWheelUpHandler = null;
      }
    },
    _getClientXYFromPointerEvent(e) {
      try {
        if (!e) return { x: NaN, y: NaN };
        const touch =
          (e.touches && e.touches[0]) ||
          (e.changedTouches && e.changedTouches[0]) ||
          null;
        const x = touch ? Number(touch.clientX) : Number(e.clientX);
        const y = touch ? Number(touch.clientY) : Number(e.clientY);
        return { x, y };
      } catch (_) {
        return { x: NaN, y: NaN };
      }
    },
    _applyMutatorColorWheelFromEvent(e) {
      try {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        const disc = this.$refs.mutatorColorWheelDisc;
        if (!disc || !disc.getBoundingClientRect) return;
        const rect = disc.getBoundingClientRect();
        const { x, y } = this._getClientXYFromPointerEvent(e);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = x - cx;
        const dy = y - cy;
        const radius = Math.min(rect.width, rect.height) / 2;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const sat = Math.max(0, Math.min(100, (dist / radius) * 100));
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (deg < 0) deg += 360;
        // atan2: 0°=right. CSS conic-gradient: 0°=top (RED). Offset +90° to align.
        deg = (deg + 90) % 360;
        this.mutatorColorWheelHue = Math.round(deg);
        this.mutatorColorWheelSaturation = Math.round(sat);
        this._applyMutatorColorWheelToCurrent();
      } catch (_) {}
    },
    _applyMutatorColorWheelToCurrent() {
      try {
        const hex = this._hslToHex(
          Number(this.mutatorColorWheelHue || 0),
          Number(this.mutatorColorWheelSaturation || 0),
          Number(this.mutatorColorWheelLightness || 50)
        );
        if (!hex) return;
        this.onMutatorColorPanelPick(hex);
      } catch (_) {}
    },
    _syncMutatorColorWheelFromHex(hexColor) {
      try {
        const rgb = this._parseCssColorToRgb(String(hexColor || ""));
        if (!rgb) return;
        const hsl = this._rgbToHsl(rgb.r, rgb.g, rgb.b);
        if (!hsl) return;
        this.mutatorColorWheelHue = Math.round(hsl.h);
        this.mutatorColorWheelSaturation = Math.round(hsl.s);
        this.mutatorColorWheelLightness = Math.round(hsl.l);
      } catch (_) {}
    },
    _rgbToHsl(r, g, b) {
      try {
        let rr = Number(r) / 255;
        let gg = Number(g) / 255;
        let bb = Number(b) / 255;
        const max = Math.max(rr, gg, bb);
        const min = Math.min(rr, gg, bb);
        let h = 0;
        let s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
            case rr:
              h = (gg - bb) / d + (gg < bb ? 6 : 0);
              break;
            case gg:
              h = (bb - rr) / d + 2;
              break;
            default:
              h = (rr - gg) / d + 4;
              break;
          }
          h /= 6;
        }
        return { h: h * 360, s: s * 100, l: l * 100 };
      } catch (_) {
        return null;
      }
    },
    _hslToHex(h, s, l) {
      try {
        const hh = (((Number(h) % 360) + 360) % 360) / 360;
        const ss = Math.max(0, Math.min(100, Number(s))) / 100;
        const ll = Math.max(0, Math.min(100, Number(l))) / 100;
        let r;
        let g;
        let b;
        if (ss === 0) {
          r = g = b = ll;
        } else {
          const hue2rgb = (p, q, t) => {
            let tt = t;
            if (tt < 0) tt += 1;
            if (tt > 1) tt -= 1;
            if (tt < 1 / 6) return p + (q - p) * 6 * tt;
            if (tt < 1 / 2) return q;
            if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
            return p;
          };
          const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
          const p = 2 * ll - q;
          r = hue2rgb(p, q, hh + 1 / 3);
          g = hue2rgb(p, q, hh);
          b = hue2rgb(p, q, hh - 1 / 3);
        }
        const toHex = (v) => {
          const n = Math.round(v * 255);
          return n.toString(16).padStart(2, "0");
        };
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
      } catch (_) {
        return "";
      }
    },
    clearMutatorColorFromPanel() {
      const target = this._resolveMutatorColorTargetBlock();
      if (!target || !target.id) return;
      this._clearMutatorCustomColor(target.id);
      const group = this._getMutatorColorGroupByBlock(target);
      if (group === "function") {
        const procName = this._getMutatorProcedureNameByBlock(target);
        if (procName) {
          this._clearMutatorProcedureColor(procName);
          const relatedBlocks =
            this._getRelatedMutatorProcedureBlocks(procName);
          relatedBlocks.forEach((b) => {
            if (!b || !b.id) return;
            this._clearMutatorCustomColor(b.id);
            this._recolorBlockByCategory(b);
          });
        }
      }
      this._recolorBlockByCategory(target);
      this.mutatorColorPanelValue = this._getCurrentMutatorColorByGroup(
        group,
        target
      );
      this._onMutatorColorsChange();
      this._inlineMutatorPanelLockUntil = Date.now() + 250;
    },
    _recolorRenderedBlocksByCategory(opts = {}) {
      const options = opts || {};
      const recolorWorkspace = options.workspace !== false;
      const recolorFlyout = options.flyout !== false;
      if (recolorWorkspace) this._recolorWorkspaceByCategory(this.workspace);
      if (recolorFlyout)
        this._recolorWorkspaceByCategory(this._getFlyoutWorkspace());
    },
    _parseCssColorToRgb(input) {
      const raw = String(input || "").trim();
      if (!raw) return null;

      if (raw.startsWith("#")) {
        const hex = raw.slice(1);
        if (hex.length === 3) {
          const r = parseInt(hex[0] + hex[0], 16);
          const g = parseInt(hex[1] + hex[1], 16);
          const b = parseInt(hex[2] + hex[2], 16);
          if ([r, g, b].every((v) => Number.isFinite(v))) return { r, g, b };
        }
        if (hex.length >= 6) {
          const r = parseInt(hex.slice(0, 2), 16);
          const g = parseInt(hex.slice(2, 4), 16);
          const b = parseInt(hex.slice(4, 6), 16);
          if ([r, g, b].every((v) => Number.isFinite(v))) return { r, g, b };
        }
        return null;
      }

      const m = raw.match(
        /^rgba?\s*\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*[0-9.]+\s*)?\)$/i
      );
      if (!m) return null;
      const r = Math.max(0, Math.min(255, Math.round(Number(m[1]))));
      const g = Math.max(0, Math.min(255, Math.round(Number(m[2]))));
      const b = Math.max(0, Math.min(255, Math.round(Number(m[3]))));
      return { r, g, b };
    },
    _mixRgb(from, to, ratio = 0.5) {
      const t = Math.max(0, Math.min(1, Number(ratio)));
      const a = from || { r: 255, g: 255, b: 255 };
      const b = to || { r: 255, g: 255, b: 255 };
      return {
        r: Math.round(a.r + (b.r - a.r) * t),
        g: Math.round(a.g + (b.g - a.g) * t),
        b: Math.round(a.b + (b.b - a.b) * t),
      };
    },
    _startToolboxDragColorWatch() {
      if (this._toolboxDragColorTimer) return;
      this.applyCategoryColorsProxy({ recolorWorkspace: false });
      this.$nextTick(() =>
        this._syncFlyoutBackgroundWithSelectedCategory(true)
      );
      const perf = this._getWorkspacePerfProfile();
      const dragRefreshMs = perf.isExtreme
        ? 520
        : perf.isHuge
        ? 420
        : perf.isLarge
        ? 300
        : 160;
      this._toolboxDragColorTimer = setInterval(() => {
        if (this._isHeavyWorkSuppressed()) return;
        this.applyCategoryColorsProxy({ recolorWorkspace: false });
        this._syncFlyoutBackgroundWithSelectedCategory(true);
      }, dragRefreshMs);
    },
    _stopToolboxDragColorWatch() {
      if (!this._toolboxDragColorTimer) return;
      clearInterval(this._toolboxDragColorTimer);
      this._toolboxDragColorTimer = null;
      this.applyCategoryColorsProxy({ recolorWorkspace: false });
      this.$nextTick(() =>
        this._syncFlyoutBackgroundWithSelectedCategory(true)
      );
    },
    _patchFlyoutHorizontalScrollbarSupport() {
      try {
        const vProto =
          Blockly && Blockly.VerticalFlyout && Blockly.VerticalFlyout.prototype
            ? Blockly.VerticalFlyout.prototype
            : null;
        if (vProto && !vProto.__kbideHorizontalSetMetricsPatched) {
          const originalSetMetrics = vProto.setMetrics_;
          vProto.setMetrics_ = function (xy) {
            const next = xy || {};
            const hasX = Number.isFinite(next.x);
            const hasY = Number.isFinite(next.y);

            // Keep Blockly native vertical behavior (wheel/drag) intact.
            if (typeof originalSetMetrics === "function") {
              if (hasY) {
                originalSetMetrics.call(this, {
                  y: Math.max(0, Math.min(1, Number(next.y))),
                });
              } else if (!hasX) {
                return originalSetMetrics.call(this, xy);
              }
            } else if (!hasX) {
              return;
            }

            // Only patch horizontal scrolling for custom flyout h-scroll UI.
            if (!hasX) return;
            const metrics =
              typeof this.getMetrics_ === "function"
                ? this.getMetrics_()
                : null;
            if (!metrics || !this.workspace_) return;
            const maxScrollX = Math.max(
              0,
              Number(metrics.contentWidth || 0) - Number(metrics.viewWidth || 0)
            );
            const xRatio = Math.max(0, Math.min(1, Number(next.x)));
            this.workspace_.scrollX = -maxScrollX * xRatio;
            if (typeof this.workspace_.translate === "function") {
              this.workspace_.translate(
                this.workspace_.scrollX + Number(metrics.absoluteLeft || 0),
                this.workspace_.scrollY + Number(metrics.absoluteTop || 0)
              );
            }
          };
          vProto.__kbideHorizontalSetMetricsPatched = true;
        }
        if (vProto && !vProto.__kbideMetricsBottomPaddingPatched) {
          const KB_FLYOUT_VERTICAL_SCROLL_BOTTOM_PADDING = 30;
          const originalGetMetrics = vProto.getMetrics_;
          vProto.getMetrics_ = function () {
            const metrics =
              typeof originalGetMetrics === "function"
                ? originalGetMetrics.call(this)
                : null;
            if (!metrics) return metrics;
            try {
              const targetWs = this.targetWorkspace_ || null;
              const isMainToolboxFlyout = Boolean(
                targetWs &&
                  !targetWs.isMutator &&
                  !(targetWs.options && targetWs.options.parentWorkspace) &&
                  targetWs.toolbox_
              );
              if (isMainToolboxFlyout) {
                metrics.contentHeight =
                  Number(metrics.contentHeight || 0) +
                  KB_FLYOUT_VERTICAL_SCROLL_BOTTOM_PADDING;
              }
            } catch (_) {}
            return metrics;
          };
          vProto.__kbideMetricsBottomPaddingPatched = true;
        }
        if (vProto && !vProto.__kbideMaxWidthPatched) {
          const originalReflowInternal = vProto.reflowInternal_;
          vProto.reflowInternal_ = function () {
            originalReflowInternal.call(this);
            try {
              const targetMetrics =
                this.targetWorkspace_ &&
                typeof this.targetWorkspace_.getMetrics === "function"
                  ? this.targetWorkspace_.getMetrics()
                  : null;
              const viewWidth = Number(
                (targetMetrics && targetMetrics.viewWidth) || 0
              );
              const blocklyRoot = document.querySelector("#blocklyDiv");
              const rootWidth = Number(
                (blocklyRoot && blocklyRoot.clientWidth) || 0
              );
              const toolboxEl = document.querySelector(".blocklyToolboxDiv");
              const toolboxWidth = Number(
                (toolboxEl && toolboxEl.offsetWidth) || 0
              );
              const availableAfterToolbox =
                rootWidth > 0
                  ? Math.max(320, rootWidth - Math.max(0, toolboxWidth) - 12)
                  : 0;
              let contentWidthFromBlocks = 0;
              const flyoutWs = this.workspace_ || null;
              if (flyoutWs && typeof flyoutWs.getTopBlocks === "function") {
                let maxRightUnits = 0;
                flyoutWs.getTopBlocks(false).forEach((block) => {
                  if (
                    !block ||
                    typeof block.getRelativeToSurfaceXY !== "function" ||
                    typeof block.getHeightWidth !== "function"
                  ) {
                    return;
                  }
                  const xy = block.getRelativeToSurfaceXY();
                  const hw = block.getHeightWidth();
                  const right =
                    Number((xy && xy.x) || 0) + Number((hw && hw.width) || 0);
                  if (right > maxRightUnits) maxRightUnits = right;
                });
                const wsScale = Number((flyoutWs && flyoutWs.scale) || 1) || 1;
                contentWidthFromBlocks = Math.ceil(maxRightUnits * wsScale + 56);
              }
              const dynamicCap =
                availableAfterToolbox > 0
                  ? Math.min(1400, availableAfterToolbox)
                  : viewWidth > 0
                    ? Math.max(420, Math.min(1200, Math.floor(viewWidth * 0.9)))
                    : 900;
              const prevWidth = Number(this.width_ || 0);
              const owner =
                this.targetWorkspace_ && this.targetWorkspace_.__kbideOwner
                  ? this.targetWorkspace_.__kbideOwner
                  : null;
              const requestedUserWidth = Number(
                (owner && owner.flyoutUserWidth) || 0
              );
              const persistedUserWidth = Number(this.__kbideUserWidth || 0);
              const manualWidth = Math.max(
                0,
                requestedUserWidth,
                persistedUserWidth
              );
              let nextWidth = 0;
              if (manualWidth > 0) {
                nextWidth = Math.max(
                  260,
                  Math.min(Math.round(manualWidth), dynamicCap)
                );
                this.__kbideUserWidth = nextWidth;
              } else {
                const preferredWidth = Math.max(
                  prevWidth,
                  Number(contentWidthFromBlocks || 0)
                );
                nextWidth = Math.max(
                  320,
                  Math.min(preferredWidth, dynamicCap)
                );
              }
              if (
                Number.isFinite(nextWidth) &&
                nextWidth > 0 &&
                Math.abs(nextWidth - prevWidth) > 0.5
              ) {
                this.width_ = nextWidth;
                if (
                  this.targetWorkspace_ &&
                  typeof this.targetWorkspace_.resize === "function"
                ) {
                  this.targetWorkspace_.resize();
                }
              }
            } catch (_) {}
          };
          vProto.__kbideMaxWidthPatched = true;
        }

        const fProto =
          Blockly && Blockly.Flyout && Blockly.Flyout.prototype
            ? Blockly.Flyout.prototype
            : null;
        if (fProto && !fProto.__kbideHorizontalScrollbarPatched) {
          const KB_FLYOUT_X_OFFSET = -5;
          const KB_FLYOUT_BOTTOM_GUTTER = 0;
          const originalPositionAt = fProto.positionAt_;
          fProto.positionAt_ = function (width, height, x, y) {
            let nextX = Number(x) || 0;
            const nextY = Number(y) || 0;
            let nextHeight = Number(height) || 0;
            try {
              const targetWs = this.targetWorkspace_ || null;
              const isMainToolboxFlyout = Boolean(
                targetWs &&
                  !targetWs.isMutator &&
                  !(targetWs.options && targetWs.options.parentWorkspace) &&
                  targetWs.toolbox_
              );
              if (isMainToolboxFlyout) {
                let anchorRight = 0;
                const toolboxEl = document.querySelector(".blocklyToolboxDiv");
                const toolboxWidth = Number(
                  (toolboxEl && toolboxEl.offsetWidth) || 0
                );
                if (toolboxWidth > 0) {
                  anchorRight = toolboxWidth;
                }

                const blocklyRoot = document.querySelector("#blocklyDiv");
                const selectedRow = document.querySelector(
                  ".blocklyToolboxDiv .blocklyTreeRow.blocklyTreeSelected, .blocklyToolboxDiv .blocklyTreeSelected"
                );
                if (blocklyRoot && selectedRow) {
                  const rootRect = blocklyRoot.getBoundingClientRect();
                  const rowRect = selectedRow.getBoundingClientRect();
                  const selectedRight = Math.max(
                    0,
                    Math.round(rowRect.right - rootRect.left)
                  );
                  if (selectedRight > 0) {
                    anchorRight = Math.max(anchorRight, selectedRight);
                  }
                }

                // Keep flyout exactly at the selected category right edge.
                if (anchorRight > 0 && nextX < anchorRight) {
                  nextX = anchorRight;
                }

                nextX += KB_FLYOUT_X_OFFSET;
                if (nextHeight > KB_FLYOUT_BOTTOM_GUTTER + 40) {
                  nextHeight -= KB_FLYOUT_BOTTOM_GUTTER;
                  this.__kbideBottomGutter = KB_FLYOUT_BOTTOM_GUTTER;
                } else {
                  this.__kbideBottomGutter = 0;
                }
              } else {
                this.__kbideBottomGutter = 0;
              }
            } catch (_) {}

            const result = originalPositionAt.call(
              this,
              width,
              nextHeight > 0 ? nextHeight : height,
              nextX,
              nextY
            );
            this.__kbideLastOrigin = { x: nextX, y: nextY };
            if (
              this.__kbideHScroll &&
              typeof this.__kbideHScroll.setOrigin === "function"
            ) {
              this.__kbideHScroll.setOrigin(nextX, nextY);
              this.__kbideHScroll.resize();
            }
            return result;
          };

          const originalUpdateDisplay = fProto.updateDisplay_;
          fProto.updateDisplay_ = function () {
            const result = originalUpdateDisplay.call(this);
            if (this.__kbideHScroll) {
              const visible = this.containerVisible_ ? this.isVisible() : false;
              this.__kbideHScroll.setContainerVisible(visible);
              if (visible) this.__kbideHScroll.resize();
            }
            return result;
          };

          const originalDispose = fProto.dispose;
          fProto.dispose = function () {
            if (this.__kbideHScroll) {
              this.__kbideHScroll.dispose();
              this.__kbideHScroll = null;
            }
            this.__kbideLastOrigin = null;
            return originalDispose.call(this);
          };
          fProto.__kbideHorizontalScrollbarPatched = true;
        }
      } catch (_) {}
    },
    _enableFlyoutHorizontalScrollbar() {
      try {
        if (
          !this.workspace ||
          !Blockly ||
          typeof Blockly.Scrollbar !== "function"
        )
          return;
        const flyout =
          typeof this.workspace.getFlyout === "function"
            ? this.workspace.getFlyout()
            : this.workspace.flyout_ || null;
        if (!flyout || flyout.horizontalLayout_) return;
        if (!flyout.__kbideHScroll) {
          const flyoutWs =
            typeof flyout.getWorkspace === "function"
              ? flyout.getWorkspace()
              : flyout.workspace_ || null;
          if (!flyoutWs) return;
          flyout.__kbideHScroll = new Blockly.Scrollbar(
            flyoutWs,
            true,
            false,
            "blocklyFlyoutScrollbar"
          );
        }

        if (
          flyout.__kbideLastOrigin &&
          typeof flyout.__kbideHScroll.setOrigin === "function"
        ) {
          flyout.__kbideHScroll.setOrigin(
            flyout.__kbideLastOrigin.x,
            flyout.__kbideLastOrigin.y
          );
        }

        const visible = flyout.containerVisible_ ? flyout.isVisible() : false;
        flyout.__kbideHScroll.setContainerVisible(visible);
        if (visible) {
          if (typeof flyout.reflow === "function") {
            flyout.reflow();
          }
          if (
            flyout.scrollbar_ &&
            typeof flyout.scrollbar_.resize === "function"
          ) {
            flyout.scrollbar_.resize();
          }
          flyout.__kbideHScroll.resize();
          if (
            flyout.scrollbar_ &&
            typeof flyout.scrollbar_.setVisible === "function"
          ) {
            flyout.scrollbar_.setVisible(true);
          }
          if (typeof flyout.__kbideHScroll.setVisible === "function") {
            flyout.__kbideHScroll.setVisible(true);
          }
        }
        this._scheduleSyncFlyoutHScrollBurst();
      } catch (_) {}
    },
    _getMainFlyout() {
      try {
        if (!this.workspace) return null;
        if (typeof this.workspace.getFlyout === "function") {
          const f = this.workspace.getFlyout();
          if (f) return f;
        }
        if (this.workspace.flyout_) return this.workspace.flyout_;
        if (this.workspace.toolbox_ && this.workspace.toolbox_.flyout_) {
          return this.workspace.toolbox_.flyout_;
        }
      } catch (_) {}
      return null;
    },
    _scheduleSyncFlyoutHScrollUi(delay = 0) {
      clearTimeout(this._flyoutHScrollTimer);
      this._flyoutHScrollTimer = setTimeout(() => {
        this._flyoutHScrollTimer = null;
        this._syncFlyoutHScrollUi();
      }, Math.max(0, Number(delay) || 0));
    },
    _scheduleSyncFlyoutHScrollBurst() {
      this._scheduleSyncFlyoutHScrollUi(0);
      [90, 220].forEach((delay) => {
        setTimeout(() => {
          if (!this || this._isDestroyed || this._isBeingDestroyed) return;
          this._syncFlyoutHScrollUi();
        }, delay);
      });
    },
    _syncFlyoutHScrollUi() {
      try {
        const flyout = this._getMainFlyout();
        if (!flyout) {
          this.flyoutHScrollVisible = false;
          this.flyoutResizeHandleVisible = false;
          return;
        }
        const metrics =
          typeof flyout.getMetrics_ === "function"
            ? flyout.getMetrics_()
            : null;
        if (!metrics) {
          this.flyoutHScrollVisible = false;
          this.flyoutResizeHandleVisible = false;
          return;
        }
        const flyoutWs =
          typeof flyout.getWorkspace === "function"
            ? flyout.getWorkspace()
            : flyout.workspace_ || null;
        let maxRightUnits = 0;
        const perf = this._getWorkspacePerfProfile();
        const skipExpensiveFlyoutMeasure =
          this._isHeavyWorkSuppressed() ||
          this._isInteractionFreezePending() ||
          (perf && (perf.isHuge || perf.isExtreme));
        if (
          !skipExpensiveFlyoutMeasure &&
          flyoutWs &&
          typeof flyoutWs.getTopBlocks === "function"
        ) {
          flyoutWs.getTopBlocks(false).forEach((block) => {
            if (
              !block ||
              typeof block.getRelativeToSurfaceXY !== "function" ||
              typeof block.getHeightWidth !== "function"
            ) {
              return;
            }
            const xy = block.getRelativeToSurfaceXY();
            const hw = block.getHeightWidth();
            const right =
              Number((xy && xy.x) || 0) + Number((hw && hw.width) || 0);
            if (right > maxRightUnits) maxRightUnits = right;
          });
        }
        const wsScale = Number((flyoutWs && flyoutWs.scale) || 1) || 1;
        let contentWidthFromBlocks = Math.ceil(maxRightUnits * wsScale + 24);
        if (
          !skipExpensiveFlyoutMeasure &&
          flyoutWs &&
          typeof flyoutWs.getCanvas === "function" &&
          flyoutWs.getCanvas()
        ) {
          try {
            const bbox = flyoutWs.getCanvas().getBBox();
            const bboxWidth = Math.ceil(
              Number((bbox && bbox.width) || 0) * wsScale
            );
            if (bboxWidth > contentWidthFromBlocks) {
              contentWidthFromBlocks = bboxWidth;
            }
          } catch (_) {}
        }
        const contentWidth = Math.max(
          Number(metrics.contentWidth || 0),
          contentWidthFromBlocks
        );
        const viewWidth = Math.max(0, Number(metrics.viewWidth || 0));
        const flyoutWidth = Math.max(
          0,
          Number(flyout.width_ || viewWidth || 0)
        );
        const visibleWidth = Math.max(0, flyoutWidth - 16);
        const metricsOverflow = Math.max(
          0,
          Math.ceil(contentWidth - viewWidth)
        );
        const blockOverflow = Math.max(
          0,
          Math.ceil(contentWidthFromBlocks - visibleWidth)
        );
        const max = Math.max(metricsOverflow, blockOverflow);
        const root = document.getElementById("blocklyDiv");
        const rootRect =
          root && root.getBoundingClientRect
            ? root.getBoundingClientRect()
            : null;
        const originX = Number(
          (flyout.__kbideLastOrigin && flyout.__kbideLastOrigin.x) || 0
        );
        const originY = Number(
          (flyout.__kbideLastOrigin && flyout.__kbideLastOrigin.y) || 0
        );
        const flyoutHeight = Math.max(
          0,
          Number(flyout.height_ || Number(metrics.viewHeight || 0) || 0)
        );
        const rootW = Math.max(
          0,
          Number(
            (root && root.clientWidth) || (rootRect && rootRect.width) || 0
          )
        );
        const rootH = Math.max(
          0,
          Number(
            (root && root.clientHeight) || (rootRect && rootRect.height) || 0
          )
        );
        const bottomGap = 8;
        const hScrollHeight = 16;
        const hScrollLift = 5;
        const leftGap = 6;
        const rightGap = 20;
        const bottomGutter = Math.max(
          0,
          Number((flyout && flyout.__kbideBottomGutter) || 0)
        );
        const topRawBase =
          bottomGutter > 0
            ? Math.max(
                0,
                Math.round(
                  originY +
                    flyoutHeight +
                    Math.max(2, (bottomGutter - hScrollHeight) / 2)
                )
              )
            : Math.max(
                0,
                Math.round(originY + flyoutHeight - (hScrollHeight + bottomGap))
              );
        const topRaw = Math.max(0, topRawBase - hScrollLift);
        const leftRaw = Math.max(0, Math.round(originX + leftGap));
        const widthRaw = Math.max(
          140,
          Math.round(flyoutWidth - leftGap - rightGap)
        );
        this.flyoutPanelTop = Math.max(0, Math.round(originY));
        this.flyoutPanelLeft = Math.max(0, Math.round(originX));
        this.flyoutPanelWidth = Math.max(0, Math.round(flyoutWidth));
        this.flyoutPanelHeight = Math.max(0, Math.round(flyoutHeight));
        const topMax = Math.max(4, rootH - 22 - hScrollLift);
        this.flyoutHScrollTop = Math.max(4, Math.min(topMax, topRaw));
        this.flyoutHScrollLeft = Math.max(4, Math.min(rootW - 124, leftRaw));
        this.flyoutHScrollWidth = Math.max(
          140,
          Math.min(rootW - this.flyoutHScrollLeft - 4, widthRaw)
        );
        this.flyoutHScrollMax = max;
        this.flyoutHScrollValue = Math.max(
          0,
          Math.min(
            max,
            Math.round(
              -Number((flyout.workspace_ && flyout.workspace_.scrollX) || 0)
            )
          )
        );
        this.flyoutHScrollVisible = this.flyoutHScrollWidth > 80;
        this.flyoutResizeHandleVisible =
          this.$global &&
          this.$global.editor &&
          Number(this.$global.editor.mode || 1) <= 2 &&
          this.flyoutPanelWidth > 120 &&
          this.flyoutPanelHeight > 56;
      } catch (_) {
        this.flyoutHScrollVisible = false;
        this.flyoutResizeHandleVisible = false;
      }
    },
    _getEventClientX(event) {
      if (!event) return 0;
      if (
        event.touches &&
        event.touches[0] &&
        Number.isFinite(Number(event.touches[0].clientX))
      ) {
        return Number(event.touches[0].clientX);
      }
      if (
        event.changedTouches &&
        event.changedTouches[0] &&
        Number.isFinite(Number(event.changedTouches[0].clientX))
      ) {
        return Number(event.changedTouches[0].clientX);
      }
      return Number(event.clientX || 0);
    },
    _scheduleApplyFlyoutUserWidth() {
      if (this._flyoutResizeRaf) return;
      const schedule =
        typeof window !== "undefined" &&
        typeof window.requestAnimationFrame === "function"
          ? window.requestAnimationFrame.bind(window)
          : (cb) => setTimeout(cb, 16);
      this._flyoutResizeRaf = schedule(() => {
        this._flyoutResizeRaf = null;
        this._applyFlyoutUserWidthNow();
      });
    },
    _applyFlyoutUserWidthNow() {
      try {
        if (this._flyoutResizePendingWidth != null) {
          this.flyoutUserWidth = this._flyoutResizePendingWidth;
          this._flyoutResizePendingWidth = null;
        }
        const flyout = this._getMainFlyout();
        if (!flyout) return;
        const root = document.getElementById("blocklyDiv");
        const rootW = Number((root && root.clientWidth) || 0);
        const left = Math.max(0, Number(this.flyoutPanelLeft || 0));
        let maxWidth = Number(this.flyoutUserWidthMax || 1500);
        if (rootW > 0) {
          maxWidth = Math.max(
            Number(this.flyoutUserWidthMin || 260),
            Math.min(maxWidth, rootW - left - 10)
          );
        }
        this.flyoutUserWidth = Math.max(
          Number(this.flyoutUserWidthMin || 260),
          Math.min(maxWidth, Math.round(Number(this.flyoutUserWidth || 0)))
        );
        flyout.__kbideUserWidth = Number(this.flyoutUserWidth || 0);
        if (typeof flyout.reflow === "function") flyout.reflow();
        if (flyout.scrollbar_ && typeof flyout.scrollbar_.resize === "function")
          flyout.scrollbar_.resize();
        if (flyout.__kbideHScroll && typeof flyout.__kbideHScroll.resize === "function")
          flyout.__kbideHScroll.resize();
        this._syncFlyoutHScrollUi();
      } catch (_) {}
    },
    onFlyoutResizeHandleDown(event) {
      try {
        if (event && event.button != null && Number(event.button) !== 0) return;
        const startWidth = Math.max(
          Number(this.flyoutPanelWidth || 0),
          Number(this.flyoutUserWidth || 0),
          Number(this.flyoutUserWidthMin || 260)
        );
        this._flyoutResizeActive = true;
        this._flyoutResizeStartX = this._getEventClientX(event);
        this._flyoutResizeStartWidth = startWidth;
        if (!this._flyoutResizeMoveHandler) {
          this._flyoutResizeMoveHandler = (ev) => this.onFlyoutResizeHandleMove(ev);
        }
        if (!this._flyoutResizeUpHandler) {
          this._flyoutResizeUpHandler = () => this._stopFlyoutResizeDrag();
        }
        document.addEventListener("mousemove", this._flyoutResizeMoveHandler, true);
        document.addEventListener("mouseup", this._flyoutResizeUpHandler, true);
        document.body.classList.add("kbide-flyout-resizing");
      } catch (_) {}
    },
    onFlyoutResizeHandleMove(event) {
      try {
        if (!this._flyoutResizeActive) return;
        const clientX = this._getEventClientX(event);
        const dx = clientX - Number(this._flyoutResizeStartX || 0);
        const minWidth = Number(this.flyoutUserWidthMin || 260);
        let maxWidth = Number(this.flyoutUserWidthMax || 1500);
        const root = document.getElementById("blocklyDiv");
        const rootW = Number((root && root.clientWidth) || 0);
        const left = Math.max(0, Number(this.flyoutPanelLeft || 0));
        if (rootW > 0) {
          maxWidth = Math.max(minWidth, Math.min(maxWidth, rootW - left - 10));
        }
        const nextWidth = Math.max(
          minWidth,
          Math.min(maxWidth, Number(this._flyoutResizeStartWidth || 0) + dx)
        );
        this._flyoutResizePendingWidth = Math.round(nextWidth);
        this._scheduleApplyFlyoutUserWidth();
      } catch (_) {}
    },
    _stopFlyoutResizeDrag(force = false) {
      if (!this._flyoutResizeActive && !force) return;
      this._flyoutResizeActive = false;
      if (this._flyoutResizeMoveHandler) {
        document.removeEventListener(
          "mousemove",
          this._flyoutResizeMoveHandler,
          true
        );
      }
      if (this._flyoutResizeUpHandler) {
        document.removeEventListener("mouseup", this._flyoutResizeUpHandler, true);
      }
      document.body.classList.remove("kbide-flyout-resizing");
      this._syncFlyoutHScrollUi();
    },
    resetFlyoutPanelWidth() {
      this.flyoutUserWidth = 0;
      try {
        const flyout = this._getMainFlyout();
        if (flyout) {
          flyout.__kbideUserWidth = 0;
          if (typeof flyout.reflow === "function") flyout.reflow();
        }
      } catch (_) {}
      this._scheduleSyncFlyoutHScrollBurst();
    },
    onFlyoutHScrollInput() {
      try {
        const flyout = this._getMainFlyout();
        if (!flyout) return;
        const metrics =
          typeof flyout.getMetrics_ === "function"
            ? flyout.getMetrics_()
            : null;
        if (!metrics) return;

        const max = Math.max(0, Number(this.flyoutHScrollMax) || 0);
        const xVal = Math.max(
          0,
          Math.min(max, Number(this.flyoutHScrollValue) || 0)
        );
        this.flyoutHScrollValue = Math.round(xVal);
        if (
          flyout.workspace_ &&
          typeof flyout.workspace_.translate === "function"
        ) {
          const y = Number(flyout.workspace_.scrollY || 0);
          flyout.workspace_.scrollX = -xVal;
          flyout.workspace_.translate(
            flyout.workspace_.scrollX + Number(metrics.absoluteLeft || 0),
            y + Number(metrics.absoluteTop || 0)
          );
        } else if (typeof flyout.setMetrics_ === "function") {
          const xRatio = max > 0 ? xVal / max : 0;
          flyout.setMetrics_({ x: xRatio });
        }
      } catch (_) {}
    },
    _syncFlyoutBackgroundWithSelectedCategory(force = false) {
      try {
        this._enableFlyoutHorizontalScrollbar();
        const root = document.getElementById("blocklyDiv");
        if (!root) return;

        const selectedRow = root.querySelector(
          ".blocklyToolboxDiv .blocklyTreeRow.blocklyTreeSelected, .blocklyToolboxDiv .blocklyTreeSelected"
        );
        if (!selectedRow) return;
        const selectedLabel = selectedRow.querySelector(".blocklyTreeLabel");
        const selectedCategoryName = String(
          (selectedLabel && selectedLabel.textContent) || ""
        ).trim();
        const selectedColor =
          selectedRow && typeof window !== "undefined"
            ? window.getComputedStyle(selectedRow).backgroundColor
            : "";
        const mappedColor =
          selectedCategoryName &&
          this._toolboxCategoryColorMap &&
          this._toolboxCategoryColorMap[selectedCategoryName]
            ? this._toolboxCategoryColorMap[selectedCategoryName]
            : "";
        const sourceColor = mappedColor || selectedColor;
        const base = this._parseCssColorToRgb(sourceColor);
        if (!base) return;
        // During drag Blockly may briefly return white selection colors.
        // Keep previous palette in that transient state.
        if (base.r > 245 && base.g > 245 && base.b > 245) {
          return;
        }

        const nextKey = `${selectedCategoryName}|${String(
          sourceColor || ""
        ).trim()}`;
        if (!force && nextKey && nextKey === this._lastFlyoutCategoryColorKey) {
          return;
        }
        this._lastFlyoutCategoryColorKey = nextKey;
        this.flyoutHScrollValue = 0;
        this.$nextTick(() => this.onFlyoutHScrollInput());

        // Keep flyout readable while making panel less opaque.
        const neutral = { r: 240, g: 245, b: 252 };
        const light = this._mixRgb(base, { r: 255, g: 255, b: 255 }, 0.62);
        const toned = this._mixRgb(neutral, light, 0.22);
        const alpha = 0.84;
        const flyoutFillOpacity = 0.86;
        const panelColor = `rgba(${toned.r}, ${toned.g}, ${toned.b}, ${alpha})`;
        const activeBg = `rgb(${base.r}, ${base.g}, ${base.b})`;
        const ring = `rgba(${light.r}, ${light.g}, ${light.b}, 1)`;
        const glow = `rgba(${light.r}, ${light.g}, ${light.b}, 0.58)`;

        root.style.setProperty("--kb-toolbox-active-bg", activeBg);
        root.style.setProperty("--kb-flyout-panel-color", panelColor);
        root.style.setProperty("--kb-toolbox-active-ring", ring);
        root.style.setProperty("--kb-toolbox-active-glow", glow);

        root.querySelectorAll(".blocklyFlyoutBackground").forEach((el) => {
          try {
            if (el && typeof el.closest === "function") {
              const inBubble = el.closest(".blocklyBubbleCanvas");
              if (inBubble) return;
            }
            el.style.setProperty("fill", panelColor, "important");
            el.style.setProperty(
              "fill-opacity",
              String(flyoutFillOpacity),
              "important"
            );
          } catch (_) {}
        });
        this._enableFlyoutHorizontalScrollbar();
        this.$nextTick(() => {
          this._recolorWorkspaceByCategory(this._getFlyoutWorkspace());
          this._installFlyoutInlineMutatorIconsHandler();
          this._refreshInlineMutatorColorIcons();
        });
      } catch (_) {}
    },
    _normalizeBlockSearchText(text) {
      return String(text || "")
        .toLowerCase()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    },
    _compactBlockSearchText(text) {
      return String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    },
    _resolveBlockDisplayNameFromType(type, blockXml = "") {
      const safeType = String(type || "").trim();
      if (!safeType) return "";
      const safeXml = String(blockXml || "").trim();
      const cacheKey = safeXml
        ? `${safeType}|${safeXml.length}|${safeXml.slice(0, 80)}`
        : safeType;

      const cache = this._blockSearchDisplayNameCache || {};
      if (Object.prototype.hasOwnProperty.call(cache, cacheKey)) {
        return cache[cacheKey];
      }

      let displayName = "";
      try {
        if (
          Blockly &&
          typeof Blockly.Workspace === "function" &&
          Blockly.Blocks &&
          Blockly.Blocks[safeType]
        ) {
          const tempWorkspace = new Blockly.Workspace();
          let tempBlock = null;
          try {
            if (
              safeXml &&
              Blockly.Xml &&
              typeof Blockly.Xml.domToBlock === "function"
            ) {
              try {
                const wrappedXml = /^<xml[\s>]/i.test(safeXml)
                  ? safeXml
                  : `<xml xmlns="https://developers.google.com/blockly/xml">${safeXml}</xml>`;
                let xmlNode = null;
                if (typeof Blockly.Xml.textToDom === "function") {
                  xmlNode = Blockly.Xml.textToDom(wrappedXml);
                } else if (typeof DOMParser !== "undefined") {
                  xmlNode = new DOMParser().parseFromString(
                    wrappedXml,
                    "text/xml"
                  );
                }
                if (
                  xmlNode &&
                  typeof xmlNode.getElementsByTagName === "function"
                ) {
                  const blockNode =
                    xmlNode.getElementsByTagName("block")[0] ||
                    xmlNode.getElementsByTagName("shadow")[0] ||
                    null;
                  if (blockNode) {
                    tempBlock = Blockly.Xml.domToBlock(
                      blockNode,
                      tempWorkspace
                    );
                  }
                }
              } catch (_) {}
            }
            if (!tempBlock) {
              tempBlock = tempWorkspace.newBlock(safeType);
            }
            if (tempBlock && typeof tempBlock.toString === "function") {
              displayName = String(tempBlock.toString(999) || "")
                .replace(/\s+/g, " ")
                .trim();
            }
          } finally {
            if (tempBlock && typeof tempBlock.dispose === "function") {
              try {
                tempBlock.dispose(false, true);
              } catch (_) {}
            }
            if (tempWorkspace && typeof tempWorkspace.dispose === "function") {
              try {
                tempWorkspace.dispose();
              } catch (_) {}
            }
          }
        }
      } catch (_) {}

      if (!displayName) {
        displayName = toLegacyBlockLabel(safeType);
      }

      this.$set(this._blockSearchDisplayNameCache, cacheKey, displayName);
      return displayName;
    },
    _withResolvedBlockDisplayNames(items) {
      const list = Array.isArray(items) ? items : [];
      return list.map((item) => ({
        ...item,
        displayName: this._resolveBlockDisplayNameFromType(
          item && item.type,
          item && item.xml
        ),
      }));
    },
    _tokenizeBlockSearchText(text) {
      const normalized = this._normalizeBlockSearchText(text);
      if (!normalized) return [];
      return normalized.split(" ").filter((s) => s);
    },
    _containsAllBlockSearchTokens(tokens, queryTokens) {
      if (!Array.isArray(queryTokens) || queryTokens.length === 0) return false;
      const tokenSet = new Set(Array.isArray(tokens) ? tokens : []);
      return queryTokens.every((token) => tokenSet.has(token));
    },
    _scoreBlockSearchField(text, queryNorm, queryCompact, queryTokens, weight) {
      const source = String(text || "");
      if (!source) return 0;

      let score = 0;
      const norm = this._normalizeBlockSearchText(source);
      const compact = this._compactBlockSearchText(source);

      if (queryNorm) {
        if (norm === queryNorm) score += weight * 120;
        else if (norm.startsWith(queryNorm)) score += weight * 90;
        else if (norm.includes(queryNorm)) score += weight * 70;
      }

      if (queryCompact) {
        if (compact === queryCompact) score += weight * 80;
        else if (compact.startsWith(queryCompact)) score += weight * 60;
        else if (compact.includes(queryCompact)) score += weight * 45;
      }

      if (queryTokens && queryTokens.length > 0) {
        const tokens = this._tokenizeBlockSearchText(source);
        if (this._containsAllBlockSearchTokens(tokens, queryTokens)) {
          score += weight * 55;
        }
      }

      return score;
    },
    _scoreBlockSearchItem(item, queryNorm, queryCompact, queryTokens) {
      if (!item) return 0;
      const displayName = item.displayName || "";
      const legacyLabel = item.legacyLabel || "";
      const label = item.label || "";
      const type = item.type || "";
      const category = item.category || "";

      let score = 0;
      score += this._scoreBlockSearchField(
        displayName,
        queryNorm,
        queryCompact,
        queryTokens,
        12
      );
      score += this._scoreBlockSearchField(
        legacyLabel,
        queryNorm,
        queryCompact,
        queryTokens,
        9
      );
      score += this._scoreBlockSearchField(
        label,
        queryNorm,
        queryCompact,
        queryTokens,
        5
      );
      score += this._scoreBlockSearchField(
        type,
        queryNorm,
        queryCompact,
        queryTokens,
        5
      );
      score += this._scoreBlockSearchField(
        category,
        queryNorm,
        queryCompact,
        queryTokens,
        2
      );
      return score;
    },
    _escapeHtml(text) {
      return String(text || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },
    _disposeBlockSearchPreviewWorkspace() {
      try {
        if (
          this._blockSearchPreviewWorkspace &&
          typeof this._blockSearchPreviewWorkspace.dispose === "function"
        ) {
          this._blockSearchPreviewWorkspace.dispose();
        }
      } catch (_) {}
      this._blockSearchPreviewWorkspace = null;

      try {
        if (
          this._blockSearchPreviewHost &&
          this._blockSearchPreviewHost.parentNode
        ) {
          this._blockSearchPreviewHost.parentNode.removeChild(
            this._blockSearchPreviewHost
          );
        }
      } catch (_) {}
      this._blockSearchPreviewHost = null;
    },
    _ensureBlockSearchPreviewWorkspace() {
      if (this._blockSearchPreviewWorkspace)
        return this._blockSearchPreviewWorkspace;
      if (
        typeof document === "undefined" ||
        !Blockly ||
        typeof Blockly.inject !== "function"
      ) {
        return null;
      }

      try {
        const host = document.createElement("div");
        host.className = "block-search-preview-host";
        host.style.position = "fixed";
        host.style.left = "-10000px";
        host.style.top = "-10000px";
        host.style.width = "1400px";
        host.style.height = "260px";
        host.style.opacity = "0";
        host.style.pointerEvents = "none";
        host.style.overflow = "hidden";
        document.body.appendChild(host);

        const renderer =
          this.workspace &&
          this.workspace.options &&
          this.workspace.options.renderer
            ? this.workspace.options.renderer
            : "geras";
        const ws = Blockly.inject(host, {
          readOnly: true,
          renderer,
          scrollbars: false,
          trashcan: false,
          sounds: false,
          comments: false,
          collapse: false,
          disable: false,
          media: "static/blockly/media/",
          move: {
            scrollbars: false,
            drag: false,
            wheel: false,
          },
          zoom: {
            controls: false,
            wheel: false,
            pinch: false,
            startScale: 1,
            minScale: 1,
            maxScale: 1,
            scaleSpeed: 1,
          },
        });
        this._blockSearchPreviewHost = host;
        this._blockSearchPreviewWorkspace = ws;
        return ws;
      } catch (_) {
        this._disposeBlockSearchPreviewWorkspace();
        return null;
      }
    },
    _buildBlockSearchPreviewSvg(blockType, blockXml = "") {
      const safeType = String(blockType || "").trim();
      if (!safeType) return "";
      const ws = this._ensureBlockSearchPreviewWorkspace();
      if (!ws || typeof ws.newBlock !== "function") return "";

      let block = null;
      try {
        if (typeof ws.clear === "function") ws.clear();
        const safeXml = String(blockXml || "").trim();
        if (
          safeXml &&
          Blockly.Xml &&
          typeof Blockly.Xml.domToBlock === "function"
        ) {
          try {
            const wrappedXml = /^<xml[\s>]/i.test(safeXml)
              ? safeXml
              : `<xml xmlns="https://developers.google.com/blockly/xml">${safeXml}</xml>`;
            let xmlNode = null;
            if (typeof Blockly.Xml.textToDom === "function") {
              xmlNode = Blockly.Xml.textToDom(wrappedXml);
            } else if (typeof DOMParser !== "undefined") {
              xmlNode = new DOMParser().parseFromString(wrappedXml, "text/xml");
            }
            if (xmlNode && typeof xmlNode.getElementsByTagName === "function") {
              const blockNode =
                xmlNode.getElementsByTagName("block")[0] ||
                xmlNode.getElementsByTagName("shadow")[0] ||
                null;
              if (blockNode) {
                block = Blockly.Xml.domToBlock(blockNode, ws);
              }
            }
          } catch (_) {}
        }
        if (!block) {
          block = ws.newBlock(safeType);
        }
        if (!block) return "";
        if (typeof block.initSvg === "function") block.initSvg();
        if (typeof block.render === "function") block.render();

        const root =
          typeof block.getSvgRoot === "function" ? block.getSvgRoot() : null;
        if (!root || typeof root.getBBox !== "function") return "";

        const bbox = root.getBBox();
        const padX = 14;
        const padY = 12;
        const width = Math.max(
          48,
          Math.ceil(Number(bbox.width || 0) + padX * 2)
        );
        const height = Math.max(
          24,
          Math.ceil(Number(bbox.height || 0) + padY * 2)
        );
        const tx = Math.round(padX - Number(bbox.x || 0));
        const ty = Math.round(padY - Number(bbox.y || 0));
        const cloned = root.cloneNode(true);
        const inner = cloned && cloned.innerHTML ? cloned.innerHTML : "";
        if (!inner) return "";

        return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMinYMin meet"><g transform="translate(${tx},${ty})">${inner}</g></svg>`;
      } catch (_) {
        return "";
      } finally {
        try {
          if (block && typeof block.dispose === "function") {
            block.dispose(false, true);
          }
        } catch (_) {}
        try {
          if (ws && typeof ws.clear === "function") ws.clear();
        } catch (_) {}
      }
    },
    _shouldRenderBlockSearchSvgPreview(resultIndex = 0) {
      try {
        const perf = this._getWorkspacePerfProfile();
        if (!perf.adaptiveEnabled) return true;
        if (!perf.isExtreme) return true;
        return Number(resultIndex) < 40;
      } catch (_) {
        return true;
      }
    },
    getBlockSearchPreviewHtml(item, resultIndex = 0) {
      const type = String((item && item.type) || "").trim();
      if (!type) return "";
      const xml = String((item && item.xml) || "").trim();
      const cache = this._blockSearchPreviewSvgCache || {};
      const previewMode = this._shouldRenderBlockSearchSvgPreview(resultIndex)
        ? Number(resultIndex) < 40
          ? "svg"
          : "fallback"
        : "fallback";
      const indexKey = Number(resultIndex) < 40 ? "top" : "rest";
      const cacheKey = xml
        ? `${previewMode}|${indexKey}|${type}|${xml.length}|${xml.slice(0, 80)}`
        : `${previewMode}|${indexKey}|${type}`;
      if (Object.prototype.hasOwnProperty.call(cache, cacheKey)) {
        return cache[cacheKey];
      }

      let html = "";
      if (previewMode === "svg") {
        html = this._buildBlockSearchPreviewSvg(type, xml);
      } else if (
        this._blockSearchPreviewWorkspace ||
        this._blockSearchPreviewHost
      ) {
        this._disposeBlockSearchPreviewWorkspace();
      }
      if (!html) {
        const fallbackText = this._escapeHtml(
          item.displayName || item.label || type
        );
        html = `<span class="block-search-preview-fallback">${fallbackText}</span>`;
      }
      this.$set(this._blockSearchPreviewSvgCache, cacheKey, html);
      return html;
    },
    openBlockSearchDialog() {
      this._rebuildBlockSearchItems();
      this.blockSearchDialog = true;
      this.$nextTick(() => {
        const input = this.$refs.blockSearchInput;
        if (input && typeof input.focus === "function") input.focus();
      });
    },
    closeBlockSearchDialog() {
      this.blockSearchDialog = false;
      this.blockSearchQuery = "";
    },
    onSelectBlockSearchItem(item) {
      if (!item) return;
      this._selectToolboxCategoryByName(item.category);
      const tryFocus = (remaining = 5) => {
        const focused = this._focusFlyoutBlockType(item.type);
        if (focused) {
          return;
        }
        if (remaining > 0) {
          setTimeout(() => tryFocus(remaining - 1), 120);
          return;
        }
        const spawned = this._spawnWorkspaceBlockByType(item.type);
        if (spawned) {
          return;
        }
      };
      this.$nextTick(() => {
        setTimeout(() => {
          tryFocus(5);
        }, 80);
      });
      this.closeBlockSearchDialog();
    },
    _tagSubcategoryRows() {
      try {
        const toolbox = this.workspace && (
          typeof this.workspace.getToolbox === "function"
            ? this.workspace.getToolbox()
            : this.workspace.toolbox_
        );
        if (!toolbox || !toolbox.tree_) return;
        function tagNode(node, depth) {
          const row = typeof node.getRowElement === "function"
            ? node.getRowElement()
            : (node.rowElement_ || null);
          if (row) {
            if (depth > 0) {
              row.classList.add("kbide-subcategory-row");
            } else {
              row.classList.remove("kbide-subcategory-row");
            }
          }
          const children = Array.isArray(node.children_) ? node.children_ : [];
          children.forEach(function(child) { tagNode(child, depth + 1); });
        }
        const topLevel = Array.isArray(toolbox.tree_.children_) ? toolbox.tree_.children_ : [];
        topLevel.forEach(function(node) { tagNode(node, 0); });
      } catch (_) {}
    },
    _selectToolboxCategoryByName(categoryName) {
      try {
        if (!this.workspace || !categoryName) return false;
        const toolbox =
          typeof this.workspace.getToolbox === "function"
            ? this.workspace.getToolbox()
            : this.workspace.toolbox_;
        if (!toolbox || typeof toolbox.setSelectedItem !== "function")
          return false;

        const tree = toolbox.tree_;
        if (!tree) return false;
        const wanted = String(categoryName || "")
          .trim()
          .toLowerCase();
        const queue = [tree];
        let found = null;
        while (queue.length > 0 && !found) {
          const node = queue.shift();
          if (!node) continue;

          const row =
            typeof node.getRowElement === "function"
              ? node.getRowElement()
              : node.rowElement_;
          let label = "";
          if (row && row.querySelector) {
            const el = row.querySelector(".blocklyTreeLabel");
            label = el ? el.textContent || "" : "";
          }
          if (!label && typeof node.getText === "function") {
            label = node.getText() || "";
          }
          if (String(label).trim().toLowerCase() === wanted) {
            found = node;
            break;
          }

          const children = Array.isArray(node.children_) ? node.children_ : [];
          children.forEach((child) => queue.push(child));
        }

        if (!found) return false;
        toolbox.setSelectedItem(found);
        return true;
      } catch (_) {
        return false;
      }
    },
    _focusFlyoutBlockType(blockType) {
      try {
        const wanted = String(blockType || "").trim();
        if (!wanted) return false;
        const flyoutWs = this._getFlyoutWorkspace();
        if (!flyoutWs || typeof flyoutWs.getAllBlocks !== "function")
          return false;

        const target = flyoutWs
          .getAllBlocks(false)
          .find((b) => String((b && b.type) || "") === wanted);
        if (!target) return false;

        const root =
          typeof target.getSvgRoot === "function" ? target.getSvgRoot() : null;
        if (root && root.style) {
          const prevTransition = root.style.transition || "";
          const prevFilter = root.style.filter || "";
          root.style.transition = "filter 120ms ease";
          root.style.filter = "drop-shadow(0 0 6px #ffd54f)";
          setTimeout(() => {
            try {
              root.style.filter = prevFilter;
              root.style.transition = prevTransition;
            } catch (_) {}
          }, 900);
        }

        return true;
      } catch (_) {
        return false;
      }
    },
    _spawnWorkspaceBlockByType(blockType) {
      try {
        const wanted = String(blockType || "").trim();
        if (
          !wanted ||
          !this.workspace ||
          typeof this.workspace.newBlock !== "function"
        )
          return false;
        if (!Blockly.Blocks || !Blockly.Blocks[wanted]) return false;

        const block = this.workspace.newBlock(wanted);
        if (!block) return false;
        if (typeof block.initSvg === "function") block.initSvg();
        if (typeof block.render === "function") block.render();

        let x = 80;
        let y = 80;
        const metrics =
          typeof this.workspace.getMetrics === "function"
            ? this.workspace.getMetrics()
            : null;
        if (metrics) {
          const viewLeft = Number(metrics.viewLeft || 0);
          const viewTop = Number(metrics.viewTop || 0);
          const viewWidth = Number(metrics.viewWidth || 0);
          const viewHeight = Number(metrics.viewHeight || 0);
          x = viewLeft + Math.max(16, Math.floor(viewWidth / 2) - 90);
          y = viewTop + Math.max(16, Math.floor(viewHeight / 2) - 28);
        }
        if (typeof block.moveBy === "function") block.moveBy(x, y);
        return true;
      } catch (_) {
        return false;
      }
    },
    _rebuildBlockSearchItems(blockConfig = null) {
      let items = [];
      if (this.toolbox) {
        items = buildBlockSearchIndexFromToolboxDom(this.toolbox);
      } else {
        items = buildBlockSearchIndex(blockConfig || {});
      }
      if (!this._shouldRenderBlockSearchSvgPreview()) {
        this._disposeBlockSearchPreviewWorkspace();
      }
      this._blockSearchDisplayNameCache = {};
      this._blockSearchPreviewSvgCache = {};
      this.blockSearchItems = this._withResolvedBlockDisplayNames(items);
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
          return;
        }

        // NOTE: comment cleaned (garbled encoding).
        if (!this._isSubPath(includeLib, filePath)) {
          alert("Please choose a file inside the board include/lib directory.");
          return;
        }

        const ok = window.confirm(`Delete this file?\n${filePath}`);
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
        alert("Delete failed:\n" + (e && e.message ? e.message : e));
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

      if (ipc && typeof ipc.send === "function") {
        const reqId = `open-${Date.now()}-${Math.random()
          .toString(16)
          .slice(2)}`;
        const replyCh = `open-file-dialog-response:${reqId}`;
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
          ipc.send("open-file-dialog", { requestId: reqId, options });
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
        this._syncBlockXmlNow();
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
        const ipc = electron && electron.ipcRenderer;
        if (ipc && typeof ipc.sendSync === "function") {
          const userDataPath = ipc.sendSync("app-get-path", "userData");
          if (userDataPath && typeof userDataPath === "string") {
            return userDataPath;
          }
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
    _onVariableDialogSave() {
      const cb = this._variableCallback;
      this._variableCallback = null;
      this.variableDialog = false;
      if (cb) {
        const val = this.variable_name;
        if (val && val !== "" && this.validated) cb(val);
        else cb(null);
      }
      this.$nextTick(() => this.applyCategoryColorsProxy());
    },
    _onVariableDialogClose() {
      const cb = this._variableCallback;
      this._variableCallback = null;
      this.variableDialog = false;
      if (cb) cb(null);
      this.$nextTick(() => this.applyCategoryColorsProxy());
    },

    /* NOTE: comment cleaned (garbled encoding). */
    applyCategoryColorsProxy(options = {}) {
      try {
        const opts = options || {};
        const recolorWorkspace =
          opts.recolorWorkspace != null
            ? !!opts.recolorWorkspace
            : !this._isLargeWorkspace();
        const recolorFlyout =
          opts.recolorFlyout != null ? !!opts.recolorFlyout : true;
        const boardName =
          this.$global &&
          this.$global.board &&
          this.$global.board.board_info &&
          this.$global.board.board_info.name;
        const themeColor =
          this.$vuetify && this.$vuetify.theme && this.$vuetify.theme.primary
            ? this.$vuetify.theme.primary
            : "#041634";
        applyCategoryColors(boardName, document, {
          themeColor,
          // Keep old per-board map disabled by default to avoid
          // board-by-board maintenance.
          categoryColorMap: this._toolboxCategoryColorMap,
          useLegacyBoardMap: false,
        });
        this._syncFlyoutBackgroundWithSelectedCategory();
        this._recolorRenderedBlocksByCategory({
          workspace: recolorWorkspace,
          flyout: recolorFlyout,
        });
      } catch (e) {
        console.log("applyCategoryColorsProxy error:", e);
      }
    },

    scheduleApplyCategoryColors(event = null) {
      try {
        if (this._bulkWorkspaceLoad) return;
        if (this._isHeavyWorkSuppressed()) return;
        const perf = this._getWorkspacePerfProfile();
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
            "click",
            "toolbox_item_select",
          ].includes(el);
          // Ignore high-frequency UI events not related to toolbox/category.
          if (el && !isImmediateToolboxUi) {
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
          const minGapMs = perf.isExtreme ? 240 : perf.isHuge ? 140 : 0;
          const elapsed = now - Number(this._lastCategoryColorApplyAt || 0);
          if (minGapMs > 0 && elapsed < minGapMs) {
            const waitMs = minGapMs - elapsed;
            this._categoryColorTimer = setTimeout(() => {
              this._categoryColorTimer = null;
              this.applyCategoryColorsProxy({ recolorWorkspace: false });
              this._lastCategoryColorApplyAt = Date.now();
            }, waitMs);
            return;
          }
          this.applyCategoryColorsProxy({ recolorWorkspace: false });
          this._lastCategoryColorApplyAt = Date.now();
          return;
        }

        clearTimeout(this._categoryColorTimer);
        const scheduleDelay = perf.isExtreme ? 170 : perf.isHuge ? 110 : 80;
        this._categoryColorTimer = setTimeout(() => {
          const run = () => {
            this.applyCategoryColorsProxy({ recolorWorkspace: false });
            this._lastCategoryColorApplyAt = Date.now();
          };
          if (
            typeof window !== "undefined" &&
            typeof window.requestIdleCallback === "function"
          ) {
            window.requestIdleCallback(run, {
              timeout: perf.isExtreme ? 90 : 50,
            });
          } else {
            setTimeout(run, 0);
          }
        }, scheduleDelay);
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
            "A main.ino already exists. Replace it with this file?\nThe current main.ino content will be overwritten."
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

      // Enforce workspace surface colors immediately to avoid stale light fills.
      const applySurface = () => {
        try {
          const root = document.getElementById("blocklyDiv");
          if (!root) return;
          const hasWorkspaceBg = !!this._getWorkspaceBgImageFromSetting();
          const mainBg = root.querySelector(".blocklyMainBackground");
          if (mainBg && mainBg.style) {
            if (hasWorkspaceBg) {
              mainBg.style.setProperty("fill", "transparent", "important");
              if (typeof mainBg.setAttribute === "function") {
                mainBg.setAttribute("fill", "transparent");
              }
            } else if (isOn) {
              mainBg.style.setProperty("fill", "#1f2430", "important");
              if (typeof mainBg.setAttribute === "function") {
                mainBg.setAttribute("fill", "#1f2430");
              }
            } else {
              mainBg.style.removeProperty("fill");
              if (typeof mainBg.removeAttribute === "function") {
                mainBg.removeAttribute("fill");
              }
            }
          }
          root.querySelectorAll(".blocklyGridPattern circle").forEach((el) => {
            if (!el || !el.style) return;
            if (isOn) el.style.setProperty("fill", "#5a647b", "important");
            else el.style.removeProperty("fill");
          });
          this._applyWorkspaceBackgroundImage();
        } catch (_) {}
      };
      this.$nextTick(applySurface);
      setTimeout(applySurface, 60);
    },

    /* ===== Layout/resize ===== */
    onResizePanel() {
      if (this._resizeRaf) return;
      const schedule =
        typeof window !== "undefined" &&
        typeof window.requestAnimationFrame === "function"
          ? window.requestAnimationFrame.bind(window)
          : (fn) => setTimeout(fn, 16);
      this._resizeRaf = schedule(() => {
        this._resizeRaf = null;
        if (this.workspace) Blockly.svgResize(this.workspace);
        this._applyBlocklyTrashcanTheme();
        this._syncTrashOverlayPosition();
        this._enableFlyoutHorizontalScrollbar();
        const ed = this.getCm();
        if (ed && typeof ed.layout === "function") ed.layout();
      });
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
        var hasRestoredMutatorColors = false;

        if (rawBlockXml && !isEmptyDefault) {
          try {
            xmlNode = Blockly.Xml.textToDom(rawBlockXml);
            if (xmlNode) {
              const persisted =
                this._extractMutatorColorStateFromXmlDom(xmlNode);
              this._applyPersistedMutatorColorState(persisted);
              hasRestoredMutatorColors = true;
            }
          } catch (e) {
            console.warn("[editor] invalid blockCode XML, fallback:", e);
          }
        }

        if (!hasRestoredMutatorColors) {
          this._resetMutatorColorState();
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
              var safeXml = xmlNode;
              var strippedBlockTypes = [];
              // Reset preserve flag each time we attempt a workspace load.
              // Will be set to true below only if blocks are actually stripped.
              this._preserveBlockCode = false;
              try {
                var cloned = xmlNode.cloneNode(true);
                var allBlocks = cloned.querySelectorAll('block');
                Array.prototype.forEach.call(allBlocks, function(el) {
                  var type = el.getAttribute('type');
                  if (type && !Blockly.Blocks[type] && el.parentNode) {
                    strippedBlockTypes.push(type);
                    el.parentNode.removeChild(el);
                  }
                });
                safeXml = cloned;
              } catch (_) {}
              // If blocks were stripped (unknown types), preserve the ORIGINAL xml in
              // localStorage so the next _syncBlockXmlNow doesn't permanently erase them.
              if (strippedBlockTypes.length > 0) {
                var originalXmlStr = (function() {
                  try { return Blockly.Xml.domToText(xmlNode); } catch(_) { return null; }
                })();
                if (originalXmlStr) {
                  try {
                    localStorage.setItem("editor.blockCode", JSON.stringify(originalXmlStr));
                    if (this.$global && this.$global.editor) {
                      this.$global.editor.blockCode = originalXmlStr;
                    }
                  } catch(_) {}
                  // Suppress _syncBlockXmlNow until the user intentionally edits the workspace.
                  // Using a semantic flag (not time-based) so deferred sync callbacks after the
                  // 300ms _endBulkWorkspaceLoad cannot permanently overwrite the preserved XML.
                  this._preserveBlockCode = true;
                }
                var uniqueTypes = strippedBlockTypes.filter(function(v, i, a) { return a.indexOf(v) === i; });
                console.warn("[editor] safeXml stripped " + strippedBlockTypes.length + " block(s) with unknown types:", uniqueTypes);
              }
              Blockly.Xml.domToWorkspace(safeXml, this.workspace);
            }
            this._scheduleHideBrokenFieldImages(80);
          } catch (xmlErr) {
            console.warn("[editor] domToWorkspace error:", xmlErr && xmlErr.message || xmlErr);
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
        var codegenModulePath =
          (fs.existsSync(boardDirectory + "/codegen.js")
            ? boardDirectory
            : platformDir) + "/codegen";
        this.codegen = util.requireFunc(codegenModulePath);
        this._previewCodegenPath = String(codegenModulePath || "");
        this._refreshPreviewWorkerContext(bi2);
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
      const themeColor =
        this.$vuetify && this.$vuetify.theme && this.$vuetify.theme.primary
          ? this.$vuetify.theme.primary
          : "#041634";
      const boardName = bi.name || path.basename(String(bi.dir || ""));
      this._toolboxCategoryColorMap = buildToolboxCategoryColorMap(
        blocks,
        boardName,
        document,
        {
          themeColor,
          useLegacyBoardMap: false,
        }
      );
      this._baseBlockCategoryColorMap = buildBlockTypeCategoryColorMap(
        blocks,
        boardName,
        document,
        {
          themeColor,
          useLegacyBoardMap: false,
        }
      );
      this._applyBlockCategoryColorMap(
        applyBlockTypeColorOverrides(
          this._baseBlockCategoryColorMap,
          this._getMutatorColorOverrides()
        )
      );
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
      this.$nextTick(() => this._tagSubcategoryRows());
      this._rebuildBlockSearchItems(blocks);

      const boardDirectory = `${bi.dir}`;
      const platformDir = util.resolvePlatformDir(bi.platform);
      const codegenModulePath = `${
        fs.existsSync(`${boardDirectory}/codegen.js`)
          ? boardDirectory
          : platformDir
      }/codegen`;
      if (!fs.existsSync(`${codegenModulePath}.js`)) {
        console.error(`[editor] codegen.js missing for platform "${bi.platform}" at ${codegenModulePath}.js`);
        return;
      }
      this.codegen = util.requireFunc(codegenModulePath);
      this._previewCodegenPath = String(codegenModulePath || "");
      this._refreshPreviewWorkerContext(bi);

      const codeRes =
        first_init && global.config.file
          ? { sourceCode: this.$global.editor.sourceCode }
          : this.codegen.generate("");

      this.$global.editor.sourceCode = reformatCode(codeRes.sourceCode);
      this.detectTheme();

      this._syncHeaderTabsIntoBoardInclude(bi);
      this.clearError();
      this.$nextTick(() => {
        this._enableFlyoutHorizontalScrollbar();
        this._syncFlyoutBackgroundWithSelectedCategory(true);
        this._recolorRenderedBlocksByCategory();
        this._scheduleHideBrokenFieldImages(80);
        this._applyBlocklyTrashcanTheme();
        this._syncTrashOverlayPosition();
      });
    },

    _scheduleHideBrokenFieldImages(delay = 160) {
      clearTimeout(this._brokenFieldFixTimer);
      const perf =
        typeof this._getWorkspacePerfProfile === "function"
          ? this._getWorkspacePerfProfile()
          : { isLarge: false, isHuge: false };
      const minGapMs = perf.isHuge ? 15000 : perf.isLarge ? 8000 : 3000;
      const now = Date.now();
      const elapsed = now - Number(this._lastBrokenFieldFixAt || 0);
      const cooldownWait = elapsed >= minGapMs ? 0 : minGapMs - elapsed;
      this._brokenFieldFixTimer = setTimeout(() => {
        this._brokenFieldFixTimer = null;
        this._lastBrokenFieldFixAt = Date.now();
        if (
          typeof window !== "undefined" &&
          typeof window.requestIdleCallback === "function"
        ) {
          window.requestIdleCallback(() => this._hideBrokenFieldImages(), {
            timeout: 120,
          });
        } else {
          this._hideBrokenFieldImages();
        }
      }, Math.max(delay, cooldownWait));
    },

    _hideBrokenFieldImages() {
      try {
        if (
          !this.workspace ||
          typeof this.workspace.getAllBlocks !== "function"
        )
          return;
        const fixedDataUrl =
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAABmJLR0QA/wD/AP+gvaeTAAAGwklEQVRYCe1ZW2xUVRRdd15tqTVpwqMoRKORhCCJj/ArP77iC/3TbxKI/6KJCQkfJsRoJES+SOBXP01AAf9MmmhQoDxSCM+AiKVUAQcK7dyZ615TJh3uzO05t3POzJDu5py59+yz9r73rDX37Du7gP4pA8qAMqAMKAPKgDKgDCgDyoAyoAwoA8qAMqAMKAPKgDKwEBgI0i6yuBVrgggbxfF18V0mfbH0hdwmZPFjUYCfoxB7BrZjVMbWTXi0w0abkJ9cgm8Q4GPxyErX1shAOQJ29Y9jS7AbpcbpRouVANE2FCZD7BN3fuvloM3AwMFF43jPRoSMIVB1erKEnXKi5AsJlu3NyaXYYYM1PgHc8zMRjksw3XaEhBStXAHWDnyB03P5GJ8AIX+zBFDyhYSULRsE2GTyMQogAV6Vrm0eDMjbopE7GwFWzuPa6iIMyP7+lBzmbDYCPDZnBJ1MZCACBhInH0zYCPAAqgcfDKgAPlhNEVMFSEGWD2jOR9BHMmY2j9wLb0t/B8Hgk9UlRDevIhzZL/1HoBxWba4/VABhNBhYgp4Pv0RmaJWMZlvQtxqFJ1Yj9+IGTH3/KaI7E7OTjs50C8oV0PPR1w3k1/ObWb5KMF8BuXy92cn5ghcg9/IHyCx71khmZug55F5634hLC1ABnn/NmrNcCqxt0AUvQGbx07D9C1JgbWN2tQCXr2XBbruYRxHXtW9Bd+8FGD6Sr3K6eLCC/j75YV8duf2oTFxCRt50bKJGNy7ZwFJhuvYJGD5awHQpqHaep1pVCnB4/IA1Ojx50BprC+xKAc5czOHa9dlb4zlttotKgwtH9qFy/YLRpTJ2DuGx/UZcWsDsKtN6esLfvhPgj5MzW0/9JWjjXL3NyXlYwtR3n6AydjYxXOXvs4LZIr+GS4mY+U50VQ6IIsi+X0Cp3Lgc2oaPFPDWK1OQ/zQ1AlqwRMUbuL93s5QhZkoRmaUzvwsq4+elDLGAShGnzuUw/k/yQ8k5Ytau8lCXKZcQHvmh2lvQMrVr8mpTh2rN4d/bGRwbbdx64lGJITZuf1THXSFAWbacXw4XUK6YaSSmihUfM7r7EV0hwLHTedwqyn9QLfkilj6W8K6GdVyAsYkMuK+nZYk+9E3r1234jgoQSi7lmw3fftISQx/6MkZa327Cd1SA30/lUbxrv/XEiaMvY8TtpvHEX3lMXOuON/CO3cXVsSxc/LpljJVDFawYssvKxZtZXBrtqWrU03cPA4N2flUHDx8deQKmpqXQdtT8ymm73mGJxZgm/PRUgPMnesHti53ntJn8fM53RIDfjudx7/78t544IYzFmHF7/bgir7jnR3pREhFqdp7Txrmard3Htgtw8c8s2F0vlDHZk+JeOdODO7ezDdO0ca5hok2GtgrAGv+vI+62njhHjM1rxO3jV/Ngj9trY86x18btPLZVANb1WeP3tUDG5jXq4zPpXj49k3Tr7fFzYoiN232P2yYA31ZY1/e9IF6D1+J1mGCZaJlwOZ6rE0MsfebCuZ5riwCs47Oe7/rmk+LxWrf+kzeeWNJNwtfsnUjK3gXgN4u/WFnPry3U95HXOnG4r2nSNV273UnZuwCs2bCOb1q4y/nBfIDeyvyXxoTM7vKekmLN/y6TItbZWbdn/b7O5P20PxtgeU/ry2pXUm79ThMoTVPjTwiR2pyT1azozcDFTzxune1IynLLqddp5cB6Pev2VmAHIJK+Ur75OZ44iMcQ7UjKXgRgnZ57PxfRrs5tZ5FsP66v5zspOxeA9Xm+9fARdk1GUjwmXfak+VbtTMjsrcZp5u9cANbnWadvdjEfNldJ13RvvpKyUwFc1fhNZNTmXSbdWsykI59oH0nZmQCsx7Mun7QA13bmWtdJ13SPPpKyMwFYj2dd3rQIV/O+kq7p/lwnZWf/kly/bhrr15luX+fjDDh7AuKBdWzHgApgx5M3lArgjVq7wCqAHU/eUCqAN2rtAqsAdjx5Q6kA3qi1C6wC2PHkDaUCeKPWLrCNAHftQikqzoDUq4pxW3xsI8CVuJOO7RiIACN3GVOoKMABE0bnmzMgT8BPzWdmrWYBQuwReChdWzoGwrCMvSYXowAD2zEqj9K3pkA6/zAD8u3f8fh2nHnY2jgyCkCX/nF8hgiHeK7dgoEIB/py+NwCCSsBgt0oLbqBd0WEXRK0LF1bcwbKslvsFK42BNtgtW3Lk9I8UpK1uBVrgggbgwBviCDPCK5X+kJu92XxF+Rl5VAk+ZJbtoy1KQPKgDKgDCgDyoAyoAwoA8qAMqAMKAPKgDKgDCgDyoAyoAw8xMD/68v8y1hhQ6AAAAAASUVORK5CYII=";
        const brokenIconSig = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAQAAAC1+jfq";
        const targetTypes = new Set([
          "i2c128x64_create_image",
          "webcam_capture_to_file",
        ]);
        const targetBlocks = [];
        if (typeof this.workspace.getBlocksByType === "function") {
          targetTypes.forEach((type) => {
            const matches = this.workspace.getBlocksByType(type, false) || [];
            matches.forEach((b) => targetBlocks.push(b));
          });
        } else {
          (this.workspace.getAllBlocks(false) || []).forEach((block) => {
            if (!block || !targetTypes.has(block.type)) return;
            targetBlocks.push(block);
          });
        }
        targetBlocks.forEach((block) => {
          if (!block || !targetTypes.has(block.type)) return;
          const inputs = Array.isArray(block.inputList) ? block.inputList : [];
          inputs.forEach((input) => {
            const fields =
              input && Array.isArray(input.fieldRow) ? input.fieldRow : [];
            fields.forEach((field) => {
              if (
                !field ||
                typeof field.setValue !== "function" ||
                typeof field.src_ !== "string"
              ) {
                return;
              }
              try {
                const src = String(field.src_ || "");
                const needsIconReset =
                  !src ||
                  src === "undefined" ||
                  src === "null" ||
                  src !== fixedDataUrl ||
                  src.indexOf(brokenIconSig) >= 0 ||
                  (src.indexOf("data:image/") === 0 && src.length < 256);
                if (needsIconReset) {
                  field.setValue(fixedDataUrl);
                  if (typeof field.init === "function") field.init();
                }
                const hasValidDataUrl =
                  typeof block.dataURL === "string" &&
                  block.dataURL.indexOf("data:image/") === 0 &&
                  block.dataURL.length > 256;
                if (!hasValidDataUrl) {
                  block.dataURL = fixedDataUrl;
                }
              } catch (_) {}
            });
          });
        });
      } catch (_) {}
    },

    _normalizeWorkspaceBgImage(value) {
      const raw = String(value || "").trim();
      if (!raw) return "";
      if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(raw)) return raw;
      if (/^(https?:\/\/|file:\/\/|\/|\.\/|\.\.\/)/.test(raw)) return raw;
      return "";
    },
    _getWorkspaceBgImageFromSetting() {
      if (!this.$global || !this.$global.setting) return "";
      const normalized = this._normalizeWorkspaceBgImage(
        this.$global.setting.workspaceBgImage || ""
      );
      if (this.$global.setting.workspaceBgImage !== normalized) {
        this.$set(this.$global.setting, "workspaceBgImage", normalized);
      }
      return normalized;
    },
    _applyBlocklyBrightness(value) {
      const pct = Math.min(200, Math.max(10, Number(value) || 100));
      // reduce saturation above 130% brightness to avoid neon look at high values
      const sat = pct > 130 ? Math.round(Math.max(40, 200 - pct)) : 85;
      const id = "kbide-blockly-brightness";
      let style = document.getElementById(id);
      if (!style) {
        style = document.createElement("style");
        style.id = id;
        document.head.appendChild(style);
      }
      const f = `brightness(${pct}%) saturate(${sat}%)`;
      // target SVG path shapes (not containers) so text nodes stay crisp
      style.textContent = [
        `#blocklyDiv .blocklyToolboxDiv { filter: ${f} !important; }`,
        `#blocklyDiv .blocklyFlyout .blocklyPath { filter: ${f} !important; }`,
        `#blocklyDiv .blocklyFlyout .blocklyPathDark { filter: ${f} !important; }`,
        `#blocklyDiv .blocklyFlyout .blocklyPathLight { filter: ${f} !important; }`,
        `#blocklyDiv .blocklyBlockCanvas .blocklyPath { filter: ${f} !important; }`,
        `#blocklyDiv .blocklyBlockCanvas .blocklyPathDark { filter: ${f} !important; }`,
        `#blocklyDiv .blocklyBlockCanvas .blocklyPathLight { filter: ${f} !important; }`,
      ].join("\n");
    },
    _applyWorkspaceBackgroundImage(image = null) {
      try {
        const host =
          this._blocklyDivEl ||
          (typeof document !== "undefined"
            ? document.getElementById("blocklyDiv")
            : null);
        if (!host) return;
        const nextImage = this._normalizeWorkspaceBgImage(
          image == null ? this._getWorkspaceBgImageFromSetting() : image
        );
        const hasImage = !!nextImage;
        const mainBg = host.querySelector(".blocklyMainBackground");
        const svgRoot = host.querySelector(".blocklySvg");
        if (hasImage) {
          host.style.setProperty(
            "background-image",
            `url("${nextImage}")`,
            "important"
          );
          host.style.setProperty("background-size", "contain", "important");
          host.style.setProperty(
            "background-position",
            "center center",
            "important"
          );
          host.style.setProperty("background-repeat", "no-repeat", "important");
          host.classList.add("kbide-workspace-bg-image");
          if (svgRoot && svgRoot.style) {
            svgRoot.style.setProperty(
              "background-color",
              "transparent",
              "important"
            );
          }
          if (mainBg && mainBg.style) {
            mainBg.style.setProperty("fill", "transparent", "important");
            if (typeof mainBg.setAttribute === "function") {
              mainBg.setAttribute("fill", "transparent");
            }
          }
        } else {
          host.style.removeProperty("background-image");
          host.style.removeProperty("background-size");
          host.style.removeProperty("background-position");
          host.style.removeProperty("background-repeat");
          host.classList.remove("kbide-workspace-bg-image");
          if (svgRoot && svgRoot.style) {
            svgRoot.style.removeProperty("background-color");
          }
          if (mainBg && mainBg.style) {
            mainBg.style.removeProperty("fill");
            if (typeof mainBg.removeAttribute === "function") {
              mainBg.removeAttribute("fill");
            }
          }
        }
        this._workspaceBgImageApplied = nextImage;
      } catch (_) {}
    },
    _onWorkspaceBgChange(payload) {
      const raw =
        payload && typeof payload === "object" && "image" in payload
          ? payload.image
          : payload;
      const normalized = this._normalizeWorkspaceBgImage(raw || "");
      if (this.$global && this.$global.setting) {
        this.$set(this.$global.setting, "workspaceBgImage", normalized);
      }
      this._applyWorkspaceBackgroundImage(normalized);
      const darkOn = !!(
        this.$global &&
        this.$global.setting &&
        this.$global.setting.editorDark
      );
      this.applyEditorDark(darkOn);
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
    _isPerformanceModeEnabled() {
      return true;
    },
    _isLowSpecDevice() {
      if (this._lowSpecDeviceCache != null) return !!this._lowSpecDeviceCache;
      let lowSpec = false;
      try {
        const hc =
          typeof navigator !== "undefined"
            ? Number(navigator.hardwareConcurrency || 0)
            : 0;
        const mem =
          typeof navigator !== "undefined"
            ? Number(navigator.deviceMemory || 0)
            : 0;
        lowSpec =
          (Number.isFinite(hc) && hc > 0 && hc <= 4) ||
          (Number.isFinite(mem) && mem > 0 && mem <= 4);
      } catch (_) {
        lowSpec = false;
      }
      this._lowSpecDeviceCache = lowSpec;
      return lowSpec;
    },
    _getAdaptivePerfThresholds() {
      if (this._isLowSpecDevice()) {
        return { large: 120, huge: 260, extreme: 420 };
      }
      return { large: 220, huge: 420, extreme: 700 };
    },
    _getAdaptivePerfMode(blockCount = 0) {
      const count = Number(blockCount || 0);
      const t = this._getAdaptivePerfThresholds();
      if (count >= t.extreme) return "extreme";
      if (count >= t.huge) return "huge";
      if (count >= t.large) return "large";
      return "normal";
    },
    _syncAdaptivePerfModeClass(force = false) {
      try {
        const adaptiveEnabled =
          this._isPerformanceModeEnabled() &&
          this._adaptivePerfEnabled !== false;
        const perf = this._getWorkspacePerfProfile();
        const mode = adaptiveEnabled ? String(perf.mode || "normal") : "normal";
        const now = Date.now();
        if (
          !force &&
          mode === String(this._adaptivePerfMode || "normal") &&
          now - Number(this._lastAdaptivePerfModeSyncAt || 0) < 200
        ) {
          return;
        }
        this._adaptivePerfMode = mode;
        this._lastAdaptivePerfModeSyncAt = now;
        const host =
          this._blocklyDivEl ||
          (typeof document !== "undefined"
            ? document.getElementById("blocklyDiv")
            : null);
        if (!host || !host.classList) return;
        if (!adaptiveEnabled) {
          host.classList.remove("kbide-perf-large");
          host.classList.remove("kbide-perf-huge");
          host.classList.remove("kbide-perf-extreme");
          this._clearViewportCulling();
          return;
        }
        host.classList.toggle("kbide-perf-large", !!perf.isLarge);
        host.classList.toggle("kbide-perf-huge", !!perf.isHuge);
        host.classList.toggle("kbide-perf-extreme", !!perf.isExtreme);
        const shouldCull =
          !!perf.isHuge || !!perf.isExtreme || (this._isLowSpecDevice() && !!perf.isLarge);
        if (shouldCull) {
          this._scheduleViewportCulling(80);
        } else {
          this._clearViewportCulling();
        }
      } catch (_) {}
    },
    _scheduleAdaptivePerfModeSync(delay = 0) {
      try {
        if (this._adaptivePerfSyncTimer) {
          clearTimeout(this._adaptivePerfSyncTimer);
          this._adaptivePerfSyncTimer = null;
        }
        this._adaptivePerfSyncTimer = setTimeout(() => {
          this._adaptivePerfSyncTimer = null;
          this._syncAdaptivePerfModeClass();
        }, Math.max(0, Number(delay) || 0));
      } catch (_) {}
    },
    _startInteractionFreeze() {
      try {
        if (!this._isPerformanceModeEnabled()) return;
        let hadPendingCodeSync = false;
        if (this._workspaceSyncTimer) {
          clearTimeout(this._workspaceSyncTimer);
          this._workspaceSyncTimer = null;
          hadPendingCodeSync = true;
        }
        if (this._blockXmlSyncTimer) {
          clearTimeout(this._blockXmlSyncTimer);
          this._blockXmlSyncTimer = null;
          hadPendingCodeSync = true;
        }
        if (this._previewSyncTimer) {
          clearTimeout(this._previewSyncTimer);
          this._previewSyncTimer = null;
          hadPendingCodeSync = true;
        }
        // Invalidate already-queued idle callbacks and keep only latest tasks.
        this._workspaceSyncSeq = Number(this._workspaceSyncSeq || 0) + 1;
        this._blockXmlSyncSeq = Number(this._blockXmlSyncSeq || 0) + 1;
        this._previewSyncSeq = Number(this._previewSyncSeq || 0) + 1;
        // Keep the worker alive while user is dragging to avoid start/stop jitter.
        // We already invalidate queued sync tasks by seq guards above.
        this._dropPreviewBacklog({
          terminateWorker: false,
        });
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
        if (this._inlineMutatorIconsRefreshTimer) {
          clearTimeout(this._inlineMutatorIconsRefreshTimer);
          this._inlineMutatorIconsRefreshTimer = null;
          this._inlineMutatorIconsForceMainFull = true;
          this._inlineMutatorIconsForceFlyoutFull = true;
        }
        if (hadPendingCodeSync) {
          this._pendingWorkspaceSyncAfterMutator = true;
          this._pendingSyncAfterInteraction = true;
        }
        this._interactionFreezeActive = true;
        this._interactionFreezeUntil = Date.now() + 10000;
        this._scheduleViewportCulling(0);
        if (this._interactionFreezeTimer) {
          clearTimeout(this._interactionFreezeTimer);
          this._interactionFreezeTimer = null;
        }
        this._syncInteractionPerfClass();
      } catch (_) {}
    },
    _isInteractionFreezePending() {
      return (
        !!this._interactionFreezeActive ||
        !!this._workspacePanActive ||
        !!this._blockDragArmed ||
        !!this._blockDragActive ||
        Date.now() < Number(this._interactionFreezeUntil || 0)
      );
    },
    _endInteractionFreeze() {
      try {
        if (!this._isPerformanceModeEnabled()) {
          this._interactionFreezeActive = false;
          this._interactionFreezeUntil = 0;
          const shouldSyncCode = !!this._pendingSyncAfterInteraction;
          this._pendingSyncAfterInteraction = false;
          if (this._interactionFreezeTimer) {
            clearTimeout(this._interactionFreezeTimer);
            this._interactionFreezeTimer = null;
          }
          this._syncInteractionPerfClass(true);
          if (shouldSyncCode) {
            this._queueWorkspaceSync(this._isLargeWorkspace() ? 220 : 80);
          }
          this._scheduleInlineMutatorIconRefresh({
            delay: this._isLargeWorkspace() ? 140 : 60,
            full: true,
            flyoutFull: true,
          });
          this._clearViewportCulling();
          this.$nextTick(() => {
            this._applyBlocklyTrashcanTheme();
            this._syncTrashOverlayPosition();
          });
          this.scheduleApplyCategoryColors();
          this._applyMutatorCustomColors(this.workspace);
          return;
        }
        const perf = this._getWorkspacePerfProfile();
        const settleMs = perf.isExtreme
          ? 620
          : perf.isHuge
          ? 480
          : perf.isLarge
          ? 340
          : 220;
        this._interactionFreezeActive = false;
        this._interactionFreezeUntil = Date.now() + settleMs;
        this._syncInteractionPerfClass();
        if (this._interactionFreezeTimer) {
          clearTimeout(this._interactionFreezeTimer);
          this._interactionFreezeTimer = null;
        }
        this._interactionFreezeTimer = setTimeout(() => {
          this._interactionFreezeTimer = null;
          this._interactionFreezeUntil = 0;
          this._syncInteractionPerfClass(true);
          const shouldSyncCode = !!this._pendingSyncAfterInteraction;
          this._pendingSyncAfterInteraction = false;
          if (shouldSyncCode) {
            this._pendingWorkspaceSyncAfterMutator = false;
            this._queueWorkspaceSync(
              perf.isExtreme ? 360 : perf.isHuge ? 260 : perf.isLarge ? 140 : 60
            );
          }
          this._scheduleInlineMutatorIconRefresh({
            delay: perf.isExtreme
              ? 260
              : perf.isHuge
              ? 180
              : perf.isLarge
              ? 110
              : 50,
            full: true,
            flyoutFull: true,
          });
          this.$nextTick(() => {
            this._applyBlocklyTrashcanTheme();
            this._syncTrashOverlayPosition();
          });
          this._scheduleViewportCulling(40);
          this.scheduleApplyCategoryColors();
          this._applyMutatorCustomColors(this.workspace);
        }, settleMs + 10);
      } catch (_) {}
    },
    _syncInteractionPerfClass(force = false) {
      try {
        const host =
          this._blocklyDivEl ||
          (typeof document !== "undefined"
            ? document.getElementById("blocklyDiv")
            : null);
        if (!host || !host.classList) return;
        const shouldEnable =
          this._isPerformanceModeEnabled() &&
          this._isInteractionFreezePending();
        if (!force && shouldEnable === !!this._interactionPerfClassApplied) {
          return;
        }
        this._interactionPerfClassApplied = shouldEnable;
        host.classList.toggle("kbide-interacting", shouldEnable);
        if (shouldEnable) {
          this._scheduleViewportCulling(0);
        } else if (!this._shouldEnableViewportCulling()) {
          this._clearViewportCulling();
        }
      } catch (_) {}
    },
    _isHeavyWorkSuppressed() {
      return (
        !!this._workspacePanActive ||
        !!this._blockDragActive ||
        !!this._interactionFreezeActive ||
        Date.now() < Number(this._interactionFreezeUntil || 0) ||
        Date.now() < Number(this._suppressHeavyUntil || 0)
      );
    },
    _getWorkspaceBlockCountCached(ttlMs = 240) {
      const now = Date.now();
      if (now - Number(this._workspaceBlockCountAt || 0) < ttlMs) {
        return Number(this._workspaceBlockCountCache || 0);
      }
      let next = 0;
      try {
        if (
          this.workspace &&
          typeof this.workspace.getAllBlocks === "function"
        ) {
          next = this.workspace.getAllBlocks(false).length || 0;
        }
      } catch (_) {
        next = 0;
      }
      this._workspaceBlockCountCache = next;
      this._workspaceBlockCountAt = now;
      return next;
    },
    _isLargeWorkspace() {
      const t = this._getAdaptivePerfThresholds();
      return (
        this._isPerformanceModeEnabled() &&
        this._getWorkspaceBlockCountCached() >= t.large
      );
    },
    _getWorkspacePerfProfile() {
      const blockCount = this._getWorkspaceBlockCountCached();
      const adaptiveEnabled =
        this._isPerformanceModeEnabled() && this._adaptivePerfEnabled !== false;
      const mode = adaptiveEnabled
        ? this._getAdaptivePerfMode(blockCount)
        : "normal";
      const t = this._getAdaptivePerfThresholds();
      return {
        blockCount,
        adaptiveEnabled,
        mode,
        isLarge: adaptiveEnabled && blockCount >= t.large,
        isHuge: adaptiveEnabled && blockCount >= t.huge,
        isExtreme: adaptiveEnabled && blockCount >= t.extreme,
      };
    },
    _getBatchDebounceProfile(perf = null) {
      const p = perf || this._getWorkspacePerfProfile();
      const lowSpec = this._isLowSpecDevice();
      if (!p || !p.adaptiveEnabled) {
        if (lowSpec) {
          return {
            workspaceMinGapMs: 180,
            blockXmlMinGapMs: 180,
            previewMinGapMs: 260,
            workspaceQueueMs: 150,
            blockXmlQueueMs: 200,
            previewQueueMs: 240,
          };
        }
        return {
          workspaceMinGapMs: 120,
          blockXmlMinGapMs: 120,
          previewMinGapMs: 200,
          workspaceQueueMs: 100,
          blockXmlQueueMs: 140,
          previewQueueMs: 180,
        };
      }
      if (lowSpec && p.isExtreme) {
        return {
          workspaceMinGapMs: 340,
          blockXmlMinGapMs: 340,
          previewMinGapMs: 360,
          workspaceQueueMs: 320,
          blockXmlQueueMs: 340,
          previewQueueMs: 360,
        };
      }
      if (lowSpec && p.isHuge) {
        return {
          workspaceMinGapMs: 300,
          blockXmlMinGapMs: 280,
          previewMinGapMs: 320,
          workspaceQueueMs: 260,
          blockXmlQueueMs: 280,
          previewQueueMs: 300,
        };
      }
      if (lowSpec && p.isLarge) {
        return {
          workspaceMinGapMs: 240,
          blockXmlMinGapMs: 220,
          previewMinGapMs: 280,
          workspaceQueueMs: 210,
          blockXmlQueueMs: 220,
          previewQueueMs: 260,
        };
      }
      if (lowSpec) {
        return {
          workspaceMinGapMs: 180,
          blockXmlMinGapMs: 180,
          previewMinGapMs: 260,
          workspaceQueueMs: 150,
          blockXmlQueueMs: 200,
          previewQueueMs: 240,
        };
      }
      if (p.isExtreme) {
        return {
          workspaceMinGapMs: 300,
          blockXmlMinGapMs: 300,
          previewMinGapMs: 300,
          workspaceQueueMs: 280,
          blockXmlQueueMs: 300,
          previewQueueMs: 300,
        };
      }
      if (p.isHuge) {
        return {
          workspaceMinGapMs: 260,
          blockXmlMinGapMs: 240,
          previewMinGapMs: 280,
          workspaceQueueMs: 220,
          blockXmlQueueMs: 240,
          previewQueueMs: 260,
        };
      }
      if (p.isLarge) {
        return {
          workspaceMinGapMs: 200,
          blockXmlMinGapMs: 180,
          previewMinGapMs: 220,
          workspaceQueueMs: 160,
          blockXmlQueueMs: 180,
          previewQueueMs: 210,
        };
      }
      return {
        workspaceMinGapMs: 120,
        blockXmlMinGapMs: 120,
        previewMinGapMs: 200,
        workspaceQueueMs: 100,
        blockXmlQueueMs: 140,
        previewQueueMs: 180,
      };
    },
    _shouldEnableViewportCulling(perf = null) {
      if (!this._isPerformanceModeEnabled()) return false;
      if (
        !this.workspace ||
        typeof this.workspace.getTopBlocks !== "function"
      ) {
        return false;
      }
      const p = perf || this._getWorkspacePerfProfile();
      const activeDragging =
        !!this._workspacePanActive ||
        !!this._blockDragArmed ||
        !!this._blockDragActive;
      return !!(
        p &&
        p.adaptiveEnabled &&
        (p.isHuge || p.isExtreme) &&
        !activeDragging &&
        (this._isInteractionFreezePending() || this._isHeavyWorkSuppressed())
      );
    },
    _clearViewportCulling(force = false) {
      try {
        const ws = this.workspace;
        const hidden = this._viewportCulledBlockIds;
        if (!(hidden instanceof Set) || hidden.size === 0) {
          if (force) this._viewportCulledBlockIds = new Set();
        } else {
          if (!ws || typeof ws.getBlockById !== "function") {
            this._viewportCulledBlockIds = new Set();
          } else {
            hidden.forEach((id) => {
              try {
                const block = ws.getBlockById(id);
                const root =
                  block && typeof block.getSvgRoot === "function"
                    ? block.getSvgRoot()
                    : null;
                if (root && root.classList) {
                  root.classList.remove("kbide-cull-hidden");
                }
              } catch (_) {}
            });
            this._viewportCulledBlockIds = new Set();
          }
        }
        // Fallback sweep: remove any stray kbide-cull-hidden not captured in tracked set.
        try {
          const blocklyDiv = document.getElementById("blocklyDiv");
          if (blocklyDiv) {
            blocklyDiv
              .querySelectorAll(".kbide-cull-hidden")
              .forEach((el) => el.classList.remove("kbide-cull-hidden"));
          }
        } catch (_) {}
      } catch (_) {}
    },
    _applyViewportCulling() {
      try {
        if (
          !this.workspace ||
          typeof this.workspace.getTopBlocks !== "function"
        ) {
          return;
        }
        const perf = this._getWorkspacePerfProfile();
        if (!this._shouldEnableViewportCulling(perf)) {
          this._clearViewportCulling();
          return;
        }
        const now = Date.now();
        const minFrameMs = perf.isExtreme
          ? this._isLowSpecDevice()
            ? 84
            : 68
          : perf.isHuge
          ? this._isLowSpecDevice()
            ? 72
            : 58
          : 52;
        const elapsed = now - Number(this._lastViewportCullAt || 0);
        if (elapsed < minFrameMs && this._pendingViewportCull) {
          this._scheduleViewportCulling(Math.max(10, minFrameMs - elapsed));
          return;
        }
        this._lastViewportCullAt = now;
        this._pendingViewportCull = false;

        const ws = this.workspace;
        const metrics =
          ws && typeof ws.getMetrics === "function" ? ws.getMetrics() : null;
        if (!metrics) {
          this._clearViewportCulling();
          return;
        }
        const viewLeft = Number(metrics.viewLeft || 0);
        const viewTop = Number(metrics.viewTop || 0);
        const viewWidth = Number(metrics.viewWidth || 0);
        const viewHeight = Number(metrics.viewHeight || 0);
        if (viewWidth <= 0 || viewHeight <= 0) {
          this._clearViewportCulling();
          return;
        }
        const scale = Number(ws.scale || 1) || 1;
        const pad = perf.isExtreme ? 90 / scale : 140 / scale;
        const minX = viewLeft - pad;
        const minY = viewTop - pad;
        const maxX = viewLeft + viewWidth + pad;
        const maxY = viewTop + viewHeight + pad;

        const selected =
          ws && typeof ws.getSelected === "function" ? ws.getSelected() : null;
        let selectedRoot = selected || null;
        while (
          selectedRoot &&
          typeof selectedRoot.getParent === "function" &&
          selectedRoot.getParent()
        ) {
          selectedRoot = selectedRoot.getParent();
        }
        const selectedRootId = selectedRoot
          ? String(selectedRoot.id || "")
          : "";

        const hiddenIds = new Set();
        const topBlocks = ws.getTopBlocks(false) || [];
        topBlocks.forEach((block) => {
          if (!block || !block.id) return;
          const blockId = String(block.id || "");
          if (blockId && blockId === selectedRootId) return;
          const root =
            typeof block.getSvgRoot === "function" ? block.getSvgRoot() : null;
          if (!root || !root.classList) return;

          let isVisible = true;
          try {
            const xy =
              typeof block.getRelativeToSurfaceXY === "function"
                ? block.getRelativeToSurfaceXY()
                : null;
            const hw =
              typeof block.getHeightWidth === "function"
                ? block.getHeightWidth()
                : null;
            const x = Number((xy && xy.x) || 0);
            const y = Number((xy && xy.y) || 0);
            const w = Math.max(32, Number((hw && hw.width) || 32));
            const h = Math.max(24, Number((hw && hw.height) || 24));
            isVisible = !(x + w < minX || y + h < minY || x > maxX || y > maxY);
          } catch (_) {
            isVisible = true;
          }

          if (isVisible) {
            root.classList.remove("kbide-cull-hidden");
          } else {
            root.classList.add("kbide-cull-hidden");
            hiddenIds.add(blockId);
          }
        });

        const prevHidden = this._viewportCulledBlockIds;
        if (prevHidden instanceof Set && prevHidden.size > 0) {
          prevHidden.forEach((id) => {
            if (hiddenIds.has(id)) return;
            try {
              const block = ws.getBlockById(id);
              const root =
                block && typeof block.getSvgRoot === "function"
                  ? block.getSvgRoot()
                  : null;
              if (root && root.classList) {
                root.classList.remove("kbide-cull-hidden");
              }
            } catch (_) {}
          });
        }
        this._viewportCulledBlockIds = hiddenIds;
      } catch (_) {}
    },
    _scheduleViewportCulling(delay = 0) {
      try {
        const activeDragging =
          !!this._workspacePanActive ||
          !!this._blockDragArmed ||
          !!this._blockDragActive;
        if (activeDragging) {
          if (this._viewportCullTimer) {
            clearTimeout(this._viewportCullTimer);
            this._viewportCullTimer = null;
          }
          if (this._viewportCullRaf) {
            try { window.cancelAnimationFrame(this._viewportCullRaf); } catch (_) {}
            this._viewportCullRaf = null;
          }
          return;
        }
        if (this._viewportCullTimer) {
          clearTimeout(this._viewportCullTimer);
          this._viewportCullTimer = null;
        }
        const wait = Math.max(0, Number(delay) || 0);
        this._viewportCullTimer = setTimeout(() => {
          this._viewportCullTimer = null;
          this._pendingViewportCull = true;
          if (this._viewportCullRaf) return;
          const run = () => {
            this._viewportCullRaf = null;
            this._applyViewportCulling();
          };
          if (
            typeof window !== "undefined" &&
            typeof window.requestAnimationFrame === "function"
          ) {
            this._viewportCullRaf = window.requestAnimationFrame(run);
          } else {
            run();
          }
        }, wait);
      } catch (_) {}
    },
    _scheduleWorkspaceStructureHint(delay = 320) {
      if (!ENABLE_WORKSPACE_STRUCTURE_HINT) return;
      try {
        if (this._workspaceStructureHintTimer) {
          clearTimeout(this._workspaceStructureHintTimer);
          this._workspaceStructureHintTimer = null;
        }
        this._workspaceStructureHintTimer = setTimeout(() => {
          this._workspaceStructureHintTimer = null;
          const perf = this._getWorkspacePerfProfile();
          if (!perf || !perf.adaptiveEnabled || !perf.isLarge) return;
          if (
            !this.workspace ||
            typeof this.workspace.getTopBlocks !== "function"
          )
            return;
          const roots = this.workspace.getTopBlocks(false) || [];
          const rootCount = roots.length;
          const outOfScope = this._getOutOfScopeTopBlocks(
            this.workspace
          ).length;
          const now = Date.now();
          if (now - Number(this._lastWorkspaceStructureHintAt || 0) < 12000) {
            return;
          }
          if (rootCount >= 14 || outOfScope >= 4) {
            this._lastWorkspaceStructureHintAt = now;
            this._snackbar(
              `Workspace is heavy (${rootCount} root stacks). Split logic into functions/pages to keep editor smooth.`
            );
          }
        }, Math.max(120, Number(delay) || 0));
      } catch (_) {}
    },
    _invalidateWorkspaceBlockCountCache() {
      this._workspaceBlockCountAt = 0;
      this._scheduleAdaptivePerfModeSync(30);
      this._scheduleViewportCulling(120);
    },

    _setMutatorOpen(open) {
      const next = !!open;
      if (this._mutatorOpen === next) return;
      this._mutatorOpen = next;

      if (next) {
        this._pendingWorkspaceSyncAfterMutator = true;
        this._skipCategoryColorUntil = Date.now() + 450;
        this.$nextTick(() => this._applyMutatorBubbleTheme());
        setTimeout(() => this._applyMutatorBubbleTheme(), 60);
        return;
      }

      if (this._pendingWorkspaceSyncAfterMutator) {
        this._pendingWorkspaceSyncAfterMutator = false;
        this._queueWorkspaceSync(30);
      }
      this._clearAutoDisabledBlocks();
      this.scheduleApplyCategoryColors();
      this.$nextTick(() => this._refreshMutatorColorPanelForSelection());
    },

    _patchMutatorFlyoutReflow() {
      try {
        const proto =
          Blockly &&
          Blockly.VerticalFlyout &&
          Blockly.VerticalFlyout.prototype &&
          typeof Blockly.VerticalFlyout.prototype.reflowInternal_ === "function"
            ? Blockly.VerticalFlyout.prototype
            : null;
        if (!proto || proto.__kbideFlyoutReflowPatched) return;

        const origReflow = proto.reflowInternal_;
        proto.reflowInternal_ = function () {
          origReflow.call(this);
          try {
            // Only compact mutator flyouts (not the main toolbox flyout)
            if (
              !this.targetWorkspace_ ||
              !this.targetWorkspace_.isMutator
            )
              return;
            if (
              !this.workspace_ ||
              typeof this.workspace_.getTopBlocks !== "function"
            )
              return;

            // Re-measure using getBBox — accurate after render(), unlike getHeightWidth()
            let maxW = 0;
            this.workspace_.getTopBlocks(false).forEach((b) => {
              const svg = b.getSvgRoot ? b.getSvgRoot() : null;
              if (svg) {
                const bb = svg.getBBox();
                if (bb && bb.width > 0) maxW = Math.max(maxW, bb.width);
              }
            });

            if (maxW <= 0) return;
            // Compact: block width + 16px gap (vs Blockly default ~35px+scrollbar)
            const compact = Math.ceil(maxW) + 16;
            if (compact < this.width_ - 4) {
              this.width_ = compact;
              // Must use targetWorkspace_.resize() not position_() directly —
              // resize() also calls updateScreenCalculations_() which rebuilds
              // the screen→workspace CTM needed for correct drag coordinates.
              if (
                this.targetWorkspace_ &&
                typeof this.targetWorkspace_.resize === "function"
              ) {
                this.targetWorkspace_.resize();
              }
            }
          } catch (_) {
            // noop
          }
        };
        proto.__kbideFlyoutReflowPatched = true;
      } catch (_) {}
    },

    _patchMutatorBubbleColorHook() {
      try {
        const proto =
          Blockly &&
          Blockly.Bubble &&
          Blockly.Bubble.prototype &&
          typeof Blockly.Bubble.prototype.setColour === "function"
            ? Blockly.Bubble.prototype
            : null;
        if (!proto || proto.__kbideMutatorBubbleColorPatched) return;

        const originalSetColour = proto.setColour;
        proto.setColour = function (colour) {
          try {
            const root =
              this && this.getSvgRoot && typeof this.getSvgRoot === "function"
                ? this.getSvgRoot()
                : this && this.bubbleGroup_
                ? this.bubbleGroup_
                : null;
            const isMutatorBubble = !!(
              root &&
              root.querySelector &&
              root.querySelector(".blocklyMutatorBackground")
            );
            if (isMutatorBubble) {
              if (this.bubbleBack_) {
                this.bubbleBack_.setAttribute("fill", "#f8fbff");
                this.bubbleBack_.setAttribute(
                  "stroke",
                  "rgba(126, 168, 220, 0.9)"
                );
                this.bubbleBack_.setAttribute("stroke-width", "2");
              }
              if (this.bubbleArrow_) {
                this.bubbleArrow_.setAttribute("fill", "#f8fbff");
                this.bubbleArrow_.setAttribute(
                  "stroke",
                  "rgba(126, 168, 220, 0.9)"
                );
                this.bubbleArrow_.setAttribute("stroke-width", "1.4");
              }
              return;
            }
          } catch (_) {}
          return originalSetColour.call(this, colour);
        };

        proto.__kbideMutatorBubbleColorPatched = true;
      } catch (_) {}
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
          let sourceBlockType = "";
          let sourceBlockId = "";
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
            const sourceBlock =
              this && this.block_ && this.block_.type ? this.block_ : null;
            sourceBlockType = sourceBlock ? String(sourceBlock.type || "") : "";
            sourceBlockId = sourceBlock ? String(sourceBlock.id || "") : "";
          } catch (_) {}

          const res = originalSetVisible.call(this, visible);

          try {
            if (next && myself) {
              const mutatorRef = this;
              if (typeof myself._compactMutatorPopup === "function") {
                // Run synchronously — JS blocks paint, so user never sees the wide state
                myself._compactMutatorPopup(mutatorRef);
                // Safety async pass in case getBBox wasn't ready yet on first call
                setTimeout(() => {
                  try { myself._compactMutatorPopup(mutatorRef); } catch (_) {}
                }, 0);
              }
            }
            if (
              next &&
              myself &&
              typeof myself._openMutatorColorPanelByBlockType === "function"
            ) {
              setTimeout(() => {
                try {
                  myself._openMutatorColorPanelByBlockType(
                    sourceBlockType,
                    sourceBlockId
                  );
                  if (typeof myself._applyMutatorBubbleTheme === "function") {
                    myself._applyMutatorBubbleTheme();
                  }
                } catch (_) {}
              }, 0);
            }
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
    _patchWorkspaceDragRafThrottle() {
      try {
        const proto =
          Blockly &&
          Blockly.WorkspaceDragger &&
          Blockly.WorkspaceDragger.prototype
            ? Blockly.WorkspaceDragger.prototype
            : null;
        if (!proto) return;
        if (proto.__kbideWorkspaceDragRafPatched) return;
        if (
          typeof proto.drag !== "function" ||
          typeof proto.endDrag !== "function"
        ) {
          return;
        }

        const originalStartDrag =
          typeof proto.startDrag === "function" ? proto.startDrag : null;
        const originalDrag = proto.drag;
        const originalEndDrag = proto.endDrag;
        const originalDispose =
          typeof proto.dispose === "function" ? proto.dispose : null;

        const raf =
          typeof window !== "undefined" &&
          typeof window.requestAnimationFrame === "function"
            ? window.requestAnimationFrame.bind(window)
            : (fn) => setTimeout(fn, 16);
        const caf =
          typeof window !== "undefined" &&
          typeof window.cancelAnimationFrame === "function"
            ? window.cancelAnimationFrame.bind(window)
            : (id) => clearTimeout(id);

        if (originalStartDrag) {
          proto.startDrag = function () {
            const res = originalStartDrag.call(this);
            this.__kbideDragMinFrameMs = 16;
            this.__kbideLastDragAt = 0;
            this.__kbideLastDragDelta = null;
            this.__kbideDragDelayTimer = null;
            try {
              const ws = this.workspace_;
              const owner = ws && ws.__kbideOwner ? ws.__kbideOwner : null;
              const blockCount =
                ws && typeof ws.getAllBlocks === "function"
                  ? (ws.getAllBlocks(false) || []).length
                  : 0;
              this.__kbideDragMinFrameMs =
                blockCount >= 1200
                  ? 24
                  : blockCount >= 900
                  ? 22
                  : blockCount >= 700
                  ? 20
                  : blockCount >= 420
                  ? 18
                  : blockCount >= 220
                  ? 17
                  : 16;
              if (
                owner &&
                typeof owner._getWorkspacePerfProfile === "function"
              ) {
                const perf = owner._getWorkspacePerfProfile();
                if (perf && perf.isExtreme) {
                  this.__kbideDragMinFrameMs = Math.max(
                    20,
                    this.__kbideDragMinFrameMs
                  );
                } else if (perf && perf.isHuge) {
                  this.__kbideDragMinFrameMs = Math.max(
                    18,
                    this.__kbideDragMinFrameMs
                  );
                }
                if (
                  owner &&
                  typeof owner._isLowSpecDevice === "function" &&
                  owner._isLowSpecDevice()
                ) {
                  this.__kbideDragMinFrameMs = Math.max(
                    perf && perf.isExtreme ? 24 : perf && perf.isHuge ? 22 : 18,
                    this.__kbideDragMinFrameMs
                  );
                }
              }
            } catch (_) {
              this.__kbideDragMinFrameMs = 16;
            }
            return res;
          };
        }

        proto.drag = function (deltaXY) {
          if (this.__kbideImmediateDragFlush) {
            return originalDrag.call(this, deltaXY);
          }
          this.__kbideLastDragDelta = deltaXY;
          if (this.__kbideDragRafId) return;
          this.__kbideDragRafId = raf(() => {
            this.__kbideDragRafId = null;
            const nextDelta = this.__kbideLastDragDelta;
            if (nextDelta == null) return;
            this.__kbideLastDragDelta = null;
            this.__kbideLastDragAt = Date.now();
            try {
              originalDrag.call(this, nextDelta);
            } catch (_) {}
          });
        };

        proto.endDrag = function (deltaXY) {
          const pending =
            this.__kbideLastDragDelta != null
              ? this.__kbideLastDragDelta
              : deltaXY;
          this.__kbideLastDragDelta = null;
          if (this.__kbideDragRafId) {
            try {
              caf(this.__kbideDragRafId);
            } catch (_) {}
            this.__kbideDragRafId = null;
          }
          this.__kbideImmediateDragFlush = true;
          try {
            return originalEndDrag.call(this, pending);
          } finally {
            this.__kbideImmediateDragFlush = false;
            this.__kbideLastDragAt = 0;
          }
        };

        if (originalDispose) {
          proto.dispose = function () {
            if (this.__kbideDragRafId) {
              try {
                caf(this.__kbideDragRafId);
              } catch (_) {}
              this.__kbideDragRafId = null;
            }
            if (this.__kbideDragDelayTimer) {
              try {
                clearTimeout(this.__kbideDragDelayTimer);
              } catch (_) {}
              this.__kbideDragDelayTimer = null;
            }
            this.__kbideLastDragDelta = null;
            this.__kbideImmediateDragFlush = false;
            this.__kbideLastDragAt = 0;
            return originalDispose.call(this);
          };
        }

        proto.__kbideWorkspaceDragRafPatched = true;
      } catch (_) {}
    },

    // Before drag, some child block SVG groups can end up at canvas level instead
    // of nested inside their logical parent's SVG group (triggered by rapid
    // clicking). Fix: patch Gesture.prototype.startDraggingBlock_ to re-nest any
    // detached child SVGs before moveToDragSurface_() is called.
    // Also patch endBlockDrag for a bottom-up re-render after drop.
    _patchBlockDragRenderFix() {
      try {
        const blockDraggerProto =
          Blockly &&
          Blockly.BlockDragger &&
          Blockly.BlockDragger.prototype
            ? Blockly.BlockDragger.prototype
            : null;
        if (!blockDraggerProto || blockDraggerProto.__kbideBlockDragRenderPatched) return;
        if (typeof blockDraggerProto.endBlockDrag !== "function") return;

        // Recursively re-nest detached child SVGs using childBlocks_ (includes shadow blocks).
        // getDescendants() in this Blockly version may exclude shadow blocks, so we walk
        // childBlocks_ directly which is maintained by setParent() for all block types.
        const fixSvgNesting = (block) => {
          if (!block) return;
          const parentSvg =
            typeof block.getSvgRoot === "function" ? block.getSvgRoot() : null;
          if (!parentSvg) return;
          const children = block.childBlocks_ || [];
          children.forEach((child) => {
            try {
              const childSvg =
                typeof child.getSvgRoot === "function" ? child.getSvgRoot() : null;
              if (childSvg && childSvg.parentNode !== parentSvg) {
                parentSvg.appendChild(childSvg);
              }
              fixSvgNesting(child);
            } catch (_) {}
          });
        };

        // Patch 1: Gesture.startDraggingBlock_ — fix SVG nesting before drag chain starts.
        try {
          const gestureProto =
            Blockly &&
            Blockly.Gesture &&
            Blockly.Gesture.prototype
              ? Blockly.Gesture.prototype
              : null;
          if (
            gestureProto &&
            !gestureProto.__kbideStartDraggingPatched &&
            typeof gestureProto.startDraggingBlock_ === "function"
          ) {
            const originalStartDragging = gestureProto.startDraggingBlock_;
            gestureProto.startDraggingBlock_ = function () {
              try {
                if (this.targetBlock_) {
                  fixSvgNesting(this.targetBlock_);
                  // Tag SVG roots with block type for disconnect animation logging
                  const tagSvgTypes = (block) => {
                    const root = block.getSvgRoot ? block.getSvgRoot() : null;
                    if (root) root.__kbideBlockType = block.type;
                    (block.childBlocks_ || []).forEach(tagSvgTypes);
                  };
                  tagSvgTypes(this.targetBlock_);
                  // Tag disconnectGroup_ (last animated SVG) so we know what it is
                  const dg = Blockly.BlockAnimations && Blockly.BlockAnimations.disconnectGroup_;
                }
              } catch (_) {}
              return originalStartDragging.call(this);
            };
            gestureProto.__kbideStartDraggingPatched = true;
          }
        } catch (_) {}

        // Patch 2a: BlockSvg.prototype.translate — set translate_ so disconnectUiEffect can
        // reconstruct "translate(x,y)skewX(…)" instead of just "skewX(…)".
        // BlockSvg.translate() sets the SVG attribute but not the translate_ property.
        // disconnectUiStep_ uses a.translate_ + a.skew_ to write the transform attribute,
        // so if translate_ is "" (cleared by setDragging and never restored), it overwrites
        // the correct translate(cx,cy) with just skewX(…), making getRelativeToSurfaceXY()
        // return {0,0} inside moveToDragSurface_.
        try {
          const blockSvgProto =
            Blockly && Blockly.BlockSvg && Blockly.BlockSvg.prototype
              ? Blockly.BlockSvg.prototype
              : null;
          if (
            blockSvgProto &&
            !blockSvgProto.__kbideTranslatePatched &&
            typeof blockSvgProto.translate === "function"
          ) {
            const _origTranslate = blockSvgProto.translate;
            blockSvgProto.translate = function (a, b) {
              const root = this.getSvgRoot ? this.getSvgRoot() : null;
              if (root) root.translate_ = "translate(" + a + "," + b + ")";
              return _origTranslate.call(this, a, b);
            };
            blockSvgProto.__kbideTranslatePatched = true;
          }
        } catch (_) {}

        // Patch 2b: BlockSvg.prototype.moveToDragSurface_ — fix child block transforms
        // right before setBlocksAndShow() hands the SVG tree to the drag surface.
        // Bug: disconnectUiStop() at the start of startBlockDrag fires on disconnectGroup_,
        // which may be a child's SVG from a previous independent drag. setDragging(true)
        // clears translate_ to "" on all blocks recursively; setDragging(false) never
        // restores it. So disconnectUiStop sets child.transform = translate_ = "", placing
        // it at (0,0) within the parent. tighten_() in render() is a no-op because
        // connection positions haven't changed (delta=0 — block moved to exact same spot).
        // Fix: recompute local child positions from connection offsets, which are set
        // reliably by render() inside unplug() before disconnectUiEffect corrupts the
        // parent's transform attribute.
        try {
          const blockSvgProto =
            Blockly && Blockly.BlockSvg && Blockly.BlockSvg.prototype
              ? Blockly.BlockSvg.prototype
              : null;
          if (
            blockSvgProto &&
            !blockSvgProto.__kbideMoveToDragSurfacePatched &&
            typeof blockSvgProto.moveToDragSurface_ === "function"
          ) {
            const _origMoveToDragSurface = blockSvgProto.moveToDragSurface_;

            const _fixChildren = (block, absX, absY) => {
              const blockSvg = block.getSvgRoot ? block.getSvgRoot() : null;
              (block.inputList || []).forEach((input) => {
                const conn = input.connection;
                if (!conn || !conn.isConnected()) return;
                try {
                  const child = conn.targetBlock();
                  if (!child) return;
                  const childSvg = child.getSvgRoot ? child.getSvgRoot() : null;
                  if (!childSvg) return;
                  // Re-nest if SVG was detached from parent
                  if (blockSvg && childSvg.parentNode !== blockSvg) {
                    blockSvg.appendChild(childSvg);
                  }
                  // Always recompute correct local position from connection offsets.
                  // VALUE blocks use outputConnection offset; STATEMENT blocks use
                  // previousConnection offset (≈ notch width, typically 30px).
                  const childConnForOffset =
                    child.outputConnection || child.previousConnection;
                  const off =
                    childConnForOffset && childConnForOffset.offsetInBlock_
                      ? childConnForOffset.offsetInBlock_
                      : { x: 0, y: 0 };
                  const lx = conn.x_ - absX - off.x;
                  const ly = conn.y_ - absY - off.y;
                  const prevT = childSvg.getAttribute("transform");
                  childSvg.setAttribute(
                    "transform",
                    "translate(" + lx + "," + ly + ")"
                  );
                  // Recurse into child using its corrected local position
                  _fixChildren(child, absX + lx, absY + ly);
                } catch (_) {}
              });
            };

            blockSvgProto.moveToDragSurface_ = function () {
              try {
                // Prefer connection-based parent absolute position — more reliable than
                // getRelativeToSurfaceXY() when the parent transform was overwritten by
                // disconnectUiStep_ (leaves only "skewX(…)", no translate component).
                let absX = null,
                  absY = null;
                for (const inp of this.inputList || []) {
                  const c = inp.connection;
                  if (c && c.x_ !== undefined && c.offsetInBlock_) {
                    absX = c.x_ - c.offsetInBlock_.x;
                    absY = c.y_ - c.offsetInBlock_.y;
                    break;
                  }
                }
                if (absX === null) {
                  const p = this.getRelativeToSurfaceXY
                    ? this.getRelativeToSurfaceXY()
                    : null;
                  if (p) {
                    absX = p.x;
                    absY = p.y;
                  }
                }
                if (absX !== null) _fixChildren(this, absX, absY);
              } catch (_) {}
              const result = _origMoveToDragSurface.call(this);
              // Patch setAttribute on child SVGs to catch any transform corruption during drag.
              // Gives synchronous stack traces so we know exactly what caller changes transforms.
              try {
                const cleanupFns = [];
                const watchBlock = (block) => {
                  const root = block.getSvgRoot ? block.getSvgRoot() : null;
                  if (!root || root.__kbideWatchPatched) return;
                  root.__kbideBlockType = block.type;
                  const _origSetAttr = root.setAttribute.bind(root);
                  root.setAttribute = function (name, value) {
                    if (name === "transform") {
                      // debug hook disabled: keep patched setAttribute behavior silent.
                    }
                    return _origSetAttr(name, value);
                  };
                  root.__kbideWatchPatched = true;
                  cleanupFns.push(() => {
                    root.setAttribute = _origSetAttr;
                    root.__kbideWatchPatched = false;
                  });
                  (block.childBlocks_ || []).forEach(watchBlock);
                };
                (this.childBlocks_ || []).forEach(watchBlock);
                this.__kbideWatchCleanup = () => {
                  cleanupFns.forEach((f) => { try { f(); } catch (_) {} });
                  this.__kbideWatchCleanup = null;
                };
              } catch (_) {}
              return result;
            };
            blockSvgProto.__kbideMoveToDragSurfacePatched = true;
          }
        } catch (_) {}

        // Patch 2c: Blockly.BlockAnimations.disconnectUiStep_ — log what element the
        // animation modifies, to see if it ever fires on child blocks.
        try {
          if (Blockly.BlockAnimations && !Blockly.BlockAnimations.__kbideDisconnectStepPatched &&
              typeof Blockly.BlockAnimations.disconnectUiStep_ === "function") {
            const _origStep = Blockly.BlockAnimations.disconnectUiStep_;
            Blockly.BlockAnimations.disconnectUiStep_ = function (a, b, c) {
              const d = (new Date() - c) / 200;
              const angle = d < 1 ? Math.round(Math.sin(d * Math.PI * 3) * (1 - d) * b) : 0;
              return _origStep.call(this, a, b, c);
            };
            Blockly.BlockAnimations.__kbideDisconnectStepPatched = true;
          }
        } catch (_) {}

        // Patch 2d: BlockSvg.prototype.renderMoveConnections_ — skip when block is in drag surface.
        // Two bugs occur when render() fires on a block that is on the drag surface (triggered
        // by child block renders propagating upward via parentBlock.render(false)):
        //
        // Bug 1 — visual scatter: renderMoveConnections_ updates the PARENT's connection
        // positions to the current drag position, then tighten_() computes child SVG offset as
        // (parent_conn_new - child_conn_stale) → large delta → translate(438,-57) etc.
        //
        // Bug 2 — snap-to-connect broken: searchForClosest uses (conn.x_ + dragDelta) to find
        // nearby connections. After renderMoveConnections_ has already moved conn.x_ to the
        // current drag position, adding dragDelta again doubles the movement → search target is
        // far from the actual block → no snap found → blocks can't be connected during drag.
        //
        // Fix: skip renderMoveConnections_ for any block whose SVG is inside the drag surface
        // group (at any nesting depth). Connection positions stay at pre-drag values, and
        // searchForClosest correctly uses (pre-drag conn.x_ + totalDelta) = current position.
        try {
          const blockSvgProto =
            Blockly && Blockly.BlockSvg && Blockly.BlockSvg.prototype
              ? Blockly.BlockSvg.prototype
              : null;
          if (
            blockSvgProto &&
            !blockSvgProto.__kbideRenderMoveConnPatched &&
            typeof blockSvgProto.renderMoveConnections_ === "function"
          ) {
            const _origRMC = blockSvgProto.renderMoveConnections_;
            blockSvgProto.renderMoveConnections_ = function () {
              try {
                if (this.workspace && this.workspace.blockDragSurface_) {
                  const dragGroup =
                    this.workspace.blockDragSurface_.getGroup &&
                    this.workspace.blockDragSurface_.getGroup();
                  const svgRoot = this.getSvgRoot && this.getSvgRoot();
                  if (dragGroup && svgRoot && dragGroup.contains(svgRoot)) {
                    return;
                  }
                }
              } catch (_) {}
              return _origRMC.call(this);
            };
            blockSvgProto.__kbideRenderMoveConnPatched = true;
          }
        } catch (_) {}

        // Patch 3: endBlockDrag — stop transform watcher, re-render block tree after drop.
        const originalEndBlockDrag = blockDraggerProto.endBlockDrag;
        const self = this;
        blockDraggerProto.endBlockDrag = function (a, b) {
          const block = this.draggingBlock_;
          try { if (block && block.__kbideWatchCleanup) block.__kbideWatchCleanup(); } catch (_) {}
          originalEndBlockDrag.call(this, a, b);
          try {
            if (block && !self._isDestroyed && !self._isBeingDestroyed) {
              self._renderBlockDownward(block, new Set());
            }
          } catch (_) {}
        };
        blockDraggerProto.__kbideBlockDragRenderPatched = true;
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
            console.log("[KBIDE-ProcFix] workspaceChanged_ called, block_=", this.block_ && this.block_.type, "queued=", this.__kbideWorkspaceChangedQueued);
            if (this.__kbideWorkspaceChangedQueued) return;
            this.__kbideWorkspaceChangedQueued = true;
            requestAnimationFrame(() => {
              this.__kbideWorkspaceChangedQueued = false;

              // ── Snapshot proc caller ARG blocks before compose fires ───────────
              const defBlock = this.block_;
              const ws = defBlock && defBlock.workspace;
              const _snapshots = [];
              const _callerIds = [];
              let _procName = null;
              try {
                if (
                  defBlock &&
                  ws &&
                  typeof defBlock.getFieldValue === "function" &&
                  Blockly.Procedures
                ) {
                  _procName = defBlock.getFieldValue("NAME");
                  if (_procName) {
                    const callers = Blockly.Procedures.getCallers(_procName, ws);
                    console.log("[KBIDE-ProcFix] rAF fired, proc=", _procName, "callers=", callers.length);
                    for (const caller of callers) {
                      _callerIds.push(caller.id);
                      const blks = [];
                      for (let e = 0; ; e++) {
                        const inp = caller.getInput("ARG" + e);
                        if (!inp) break;
                        const t =
                          inp.connection && inp.connection.targetBlock();
                        console.log("[KBIDE-ProcFix]   ARG" + e + " targetBlock=", t, "isShadow=", t && t.isShadow());
                        if (t) blks.push({ block: t, isShadow: t.isShadow() });
                      }
                      if (blks.length) _snapshots.push(blks);
                    }
                  }
                }
              } catch (err) {
                console.warn("[KBIDE-ProcFix] snapshot error:", err);
              }

              try {
                originalWorkspaceChanged.call(this);
              } catch (err) {
                console.warn("[KBIDE-ProcFix] originalWorkspaceChanged error:", err);
              }

              // ── Dispose orphaned ARG blocks ────────────────────────────────────
              try {
                // Path A+B: blocks that were in slots (including shadows)
                for (const blks of _snapshots) {
                  for (const { block: blk, isShadow } of blks) {
                    const parent = !blk.disposed && blk.getParent();
                    console.log("[KBIDE-ProcFix] checking snapshotted block", blk.type, "isShadow=", isShadow, "disposed=", blk.disposed, "parent=", parent);
                    if (!blk.disposed && !parent) {
                      console.log("[KBIDE-ProcFix] disposing block", blk.type, blk.id);
                      blk.dispose(false);
                    }
                  }
                }
                // Path C: blocks pre-evicted from slots
                const orphanMap = ws && ws.__kbideProcArgOrphans;
                if (orphanMap) {
                  for (const callerId of _callerIds) {
                    const orphanSet = orphanMap.get(callerId);
                    if (!orphanSet) continue;
                    for (const blk of orphanSet) {
                      if (!blk.disposed && !blk.getParent()) {
                        console.log("[KBIDE-ProcFix] disposing Path-C orphan", blk.type, blk.id);
                        blk.dispose(false);
                      }
                    }
                    orphanSet.clear();
                  }
                }
              } catch (err) {
                console.warn("[KBIDE-ProcFix] dispose error:", err);
              }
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

    _patchContextMenuCallbackFactory() {
      try {
        if (
          !Blockly ||
          !Blockly.ContextMenu ||
          typeof Blockly.ContextMenu.callbackFactory !== "function" ||
          Blockly.ContextMenu.__kbideCallbackFactoryPatched
        )
          return;
        const origFactory = Blockly.ContextMenu.callbackFactory;
        Blockly.ContextMenu.callbackFactory = function (sourceBlock, xmlBlock) {
          return function () {
            let created = null;
            Blockly.Events.disable();
            try {
              created = Blockly.Xml.domToBlock(xmlBlock, sourceBlock.workspace);
              const origin = sourceBlock.getRelativeToSurfaceXY();
              let x = sourceBlock.RTL
                ? origin.x - Blockly.SNAP_RADIUS
                : origin.x + Blockly.SNAP_RADIUS;
              let y = origin.y + 2 * Blockly.SNAP_RADIUS;
              // Collision-avoidance: keep shifting until no block occupies the spot
              let collision;
              let guard = 0;
              do {
                collision = false;
                const all = sourceBlock.workspace.getAllBlocks();
                for (let i = 0; i < all.length; i++) {
                  const bxy = all[i].getRelativeToSurfaceXY();
                  if (Math.abs(x - bxy.x) <= 1 && Math.abs(y - bxy.y) <= 1) {
                    collision = true;
                    break;
                  }
                }
                if (collision) {
                  x = sourceBlock.RTL
                    ? x - Blockly.SNAP_RADIUS
                    : x + Blockly.SNAP_RADIUS;
                  y += 2 * Blockly.SNAP_RADIUS;
                }
              } while (collision && ++guard < 20);
              created.moveBy(x, y);
            } finally {
              Blockly.Events.enable();
            }
            if (
              created &&
              Blockly.Events.isEnabled() &&
              !created.isShadow()
            ) {
              Blockly.Events.fire(new Blockly.Events.BlockCreate(created));
            }
            if (created) created.select();
          };
        };
        Blockly.ContextMenu.__kbideCallbackFactoryPatched = true;
      } catch (_) {}
    },

    _patchWorkspaceToDom() {
      // Blockly.Xml.workspaceToDom uses allUsedVarModels() which only serializes
      // variables that are referenced by at least one block. Variables created but
      // not yet placed on the workspace are silently dropped from the saved XML.
      // Patch to use workspace.getAllVariables() so every declared variable persists.
      try {
        if (
          !Blockly ||
          !Blockly.Xml ||
          typeof Blockly.Xml.workspaceToDom !== "function" ||
          Blockly.Xml.__kbideWorkspaceToDomPatched
        )
          return;
        const origWorkspaceToDom = Blockly.Xml.workspaceToDom;
        Blockly.Xml.workspaceToDom = function(workspace, opt_noId) {
          // Call original to get correctly-formatted XML (preserves xmlns, goog.dom elements, etc.)
          const xml = origWorkspaceToDom.call(this, workspace, opt_noId);
          try {
            if (typeof workspace.getAllVariables !== "function") return xml;
            const allVars = workspace.getAllVariables();
            const usedVars = Blockly.Variables.allUsedVarModels
              ? Blockly.Variables.allUsedVarModels(workspace) : [];
            // Only replace <variables> section when there are unused variables to add
            if (allVars.length <= usedVars.length) return xml;
            const newVarsEl = Blockly.Xml.variablesToDom(allVars);
            // variablesToDom result is always the first child of the xml element
            const firstChild = xml.firstChild;
            if (
              firstChild &&
              firstChild.nodeName &&
              firstChild.nodeName.toLowerCase() === "variables"
            ) {
              xml.replaceChild(newVarsEl, firstChild);
            } else {
              xml.insertBefore(newVarsEl, xml.firstChild);
            }
          } catch (e) {
            console.warn("[_patchWorkspaceToDom] variables patch failed:", e);
          }
          return xml;
        };
        Blockly.Xml.__kbideWorkspaceToDomPatched = true;
      } catch (_) {}
    },

    _patchGestureSetTargetBlock() {
      // Blockly.Gesture.setTargetBlock_ crashes when a shadow block's parent is null:
      //   a.isShadow() ? this.setTargetBlock_(a.getParent()) : ...
      // If getParent() returns null, the recursive call hits null.isShadow() → TypeError.
      // Guard against null so clicking an orphaned shadow block doesn't crash the app.
      try {
        if (
          !Blockly ||
          !Blockly.Gesture ||
          typeof Blockly.Gesture.prototype.setTargetBlock_ !== "function" ||
          Blockly.Gesture.__kbideSetTargetBlockPatched
        )
          return;
        const orig = Blockly.Gesture.prototype.setTargetBlock_;
        Blockly.Gesture.prototype.setTargetBlock_ = function(block) {
          if (!block) return;
          orig.call(this, block);
        };
        Blockly.Gesture.__kbideSetTargetBlockPatched = true;
      } catch (_) {}
    },

    _patchProcedureCallerRemoveInput() {
      // Three paths cause floating blocks when procedure params change:
      //   Path A (mutator open):  block is IN the ARG slot when param removed
      //                           → setProcedureParameters_ disconnect()+bumpNeighbours_()
      //   Path B (mutator closed): block is IN the ARG slot when param removed
      //                           → removeInput() → unplug()
      //   Path C (pre-evicted):   user drags block OUT of ARG slot first,
      //                           then removes the param → slot is already empty
      //                           → snapshot misses the floating block
      //
      // Fix:
      //   • Paths A+B: wrap compose() (Patch 1) + wrap mutateCallers() (Patch 2 fallback)
      //     — snapshot blocks IN slots before mutation, dispose orphans after.
      //   • Path C:    workspace change listener tracks blocks that LEAVE proc ARG slots.
      //     When compose() later removes the param, also dispose those tracked orphans.
      try {
        if (!Blockly || !Blockly.Blocks || !Blockly.Procedures) return;

        const mainWs = this.workspace; // Vue component workspace (main workspace)

        // ── Path C: track blocks that leave procedure caller ARG slots ───────────
        if (mainWs && !mainWs.__kbideProcOrphansTracked) {
          mainWs.__kbideProcOrphansTracked = true;
          mainWs.__kbideProcArgOrphans = new Map(); // callerId → Set<block>
          mainWs.addChangeListener((event) => {
            try {
              if (event.type !== Blockly.Events.BLOCK_MOVE) return;
              const blk = mainWs.getBlockById(event.blockId);
              if (!blk || blk.disposed || blk.isShadow()) return;

              if (
                !event.newParentId &&
                event.oldParentId &&
                event.oldInputName &&
                /^ARG\d+$/.test(event.oldInputName)
              ) {
                // Block just left a proc caller ARG slot — track it
                const oldParent = mainWs.getBlockById(event.oldParentId);
                if (
                  oldParent &&
                  (oldParent.type === "procedures_callnoreturn" ||
                    oldParent.type === "procedures_callreturn")
                ) {
                  if (!mainWs.__kbideProcArgOrphans.has(event.oldParentId)) {
                    mainWs.__kbideProcArgOrphans.set(
                      event.oldParentId,
                      new Set()
                    );
                  }
                  mainWs.__kbideProcArgOrphans
                    .get(event.oldParentId)
                    .add(blk);
                }
              } else if (event.newParentId) {
                // Block reconnected somewhere — no longer an orphan
                for (const blkSet of mainWs.__kbideProcArgOrphans.values()) {
                  blkSet.delete(blk);
                }
              }
            } catch (_) {}
          });
        }

        // ── Shared helpers ────────────────────────────────────────────────────────
        const snapshotCallers = (getCallersFn) => {
          const snapshots = [];
          const callerIds = [];
          try {
            for (const caller of getCallersFn()) {
              callerIds.push(caller.id);
              const blocks = [];
              for (let e = 0; ; e++) {
                const inp = caller.getInput("ARG" + e);
                if (!inp) break;
                const target =
                  inp.connection && inp.connection.targetBlock();
                if (target) blocks.push(target); // include shadows too
              }
              if (blocks.length) snapshots.push(blocks);
            }
          } catch (_) {}
          return { snapshots, callerIds };
        };

        const disposeOrphans = (snapshots, callerIds) => {
          try {
            // Paths A+B: blocks that were in slots (real or shadow)
            for (const blocks of snapshots) {
              for (const blk of blocks) {
                const parent = !blk.disposed && blk.getParent();
                console.log("[KBIDE-ProcFix] disposeOrphans check", blk.type, "shadow=", blk.isShadow(), "disposed=", blk.disposed, "parent=", parent);
                if (!blk.disposed && !parent) {
                  console.log("[KBIDE-ProcFix] disposeOrphans DISPOSING", blk.type, blk.id);
                  blk.dispose(false);
                }
              }
            }
            // Path C: blocks that were previously evicted from slots
            if (mainWs && mainWs.__kbideProcArgOrphans && callerIds) {
              for (const callerId of callerIds) {
                const orphanSet =
                  mainWs.__kbideProcArgOrphans.get(callerId);
                if (!orphanSet) continue;
                for (const blk of orphanSet) {
                  if (!blk.disposed && !blk.getParent()) {
                    console.log("[KBIDE-ProcFix] disposeOrphans DISPOSING Path-C", blk.type, blk.id);
                    blk.dispose(false);
                  }
                }
                orphanSet.clear();
              }
            }
          } catch (err) {
            console.warn("[KBIDE-ProcFix] disposeOrphans error:", err);
          }
        };

        // ── Patch 1: wrap compose() on the definition object ─────────────────────
        // Applies to all future block instances (created after mounted() via goog.mixin).
        if (!Blockly.Blocks.__kbideProcComposePatched) {
          const wrapCompose = (orig) => {
            if (typeof orig !== "function") return orig;
            return function kbideProcCompose(containerBlock) {
              const ws = this.workspace;
              const { snapshots, callerIds } = snapshotCallers(() => {
                const name =
                  this.getFieldValue && this.getFieldValue("NAME");
                return name && ws
                  ? Blockly.Procedures.getCallers(name, ws)
                  : [];
              });
              orig.call(this, containerBlock);
              disposeOrphans(snapshots, callerIds);
            };
          };
          if (Blockly.Blocks.procedures_defnoreturn) {
            Blockly.Blocks.procedures_defnoreturn.compose = wrapCompose(
              Blockly.Blocks.procedures_defnoreturn.compose
            );
          }
          if (Blockly.Blocks.procedures_defreturn) {
            Blockly.Blocks.procedures_defreturn.compose = wrapCompose(
              Blockly.Blocks.procedures_defreturn.compose
            );
          }
          Blockly.Blocks.__kbideProcComposePatched = true;
        }

        // ── Patch 2: wrap mutateCallers() as fallback ─────────────────────────────
        // Covers block instances whose compose() was mixed in before Patch 1 applied.
        if (
          !Blockly.Procedures.__kbideMutateCallersPatched &&
          typeof Blockly.Procedures.mutateCallers === "function"
        ) {
          const origMC = Blockly.Procedures.mutateCallers;
          Blockly.Procedures.mutateCallers = function(defBlock) {
            const name = defBlock.getProcedureDef && defBlock.getProcedureDef()[0];
            console.log("[KBIDE-ProcFix] mutateCallers called, proc=", name);
            const { snapshots, callerIds } = snapshotCallers(() => {
              return name
                ? Blockly.Procedures.getCallers(name, defBlock.workspace)
                : [];
            });
            console.log("[KBIDE-ProcFix] mutateCallers snapshot:", snapshots.map(b => b.map(x => x.type + (x.isShadow() ? "[shadow]" : ""))));
            origMC.call(this, defBlock);
            console.log("[KBIDE-ProcFix] mutateCallers after origMC, checking orphans");
            disposeOrphans(snapshots, callerIds);
          };
          Blockly.Procedures.__kbideMutateCallersPatched = true;
        }
      } catch (_) {}
    },

    _queueAutoDisable() {
      // Auto-disable behavior removed by request.
      this._autoDisableQueued = false;
      this._autoDisableAfterDrag = false;
      this._clearAutoDisabledBlocks();
    },

    _startDragDisableWatch() {
      // Auto-disable behavior removed by request.
      this._dragDisableWatch = false;
    },

    _stopDragDisableWatch() {
      // Auto-disable behavior removed by request.
      this._dragDisableWatch = false;
      this._dragDisableRaf = null;
    },

    _toWorkerSafeValue(value, depth = 0, seen = null) {
      if (depth > 8) return null;
      if (
        value == null ||
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      ) {
        return value;
      }
      if (Array.isArray(value)) {
        return value
          .map((item) => this._toWorkerSafeValue(item, depth + 1, seen))
          .filter((item) => item !== undefined);
      }
      if (typeof value !== "object") return undefined;
      const tracked = seen || new WeakSet();
      if (tracked.has(value)) return null;
      tracked.add(value);
      const output = {};
      Object.keys(value).forEach((key) => {
        const next = value[key];
        if (typeof next === "function" || typeof next === "symbol") return;
        const safe = this._toWorkerSafeValue(next, depth + 1, tracked);
        if (safe !== undefined) output[key] = safe;
      });
      return output;
    },
    _resolvePreviewCodegenPath(boardInfo = null) {
      const bi =
        boardInfo ||
        (this.$global && this.$global.board && this.$global.board.board_info) ||
        null;
      if (!bi || !bi.platform || !bi.dir) return "";
      const boardDirectory = String(bi.dir || "");
      const platformDir = `${util.platformDir}/${bi.platform}`;
      return `${
        fs.existsSync(`${boardDirectory}/codegen.js`)
          ? boardDirectory
          : platformDir
      }/codegen`;
    },
    _refreshPreviewWorkerContext(boardInfo = null) {
      try {
        const bi =
          boardInfo ||
          (this.$global &&
            this.$global.board &&
            this.$global.board.board_info) ||
          null;
        const codegenPath =
          this._previewCodegenPath || this._resolvePreviewCodegenPath(bi);
        this._previewCodegenPath = String(codegenPath || "");
        if (!this._previewCodegenPath) {
          this._previewWorkerContext = null;
          return null;
        }
        const globalPayload = this._toWorkerSafeValue({
          board: {
            board:
              (this.$global &&
                this.$global.board &&
                this.$global.board.board) ||
              "",
            board_info: bi || {},
            package:
              (this.$global &&
                this.$global.board &&
                this.$global.board.package) ||
              {},
          },
          plugin: {
            pluginInfo:
              (this.$global &&
                this.$global.plugin &&
                this.$global.plugin.pluginInfo) ||
              {},
          },
        });
        this._previewWorkerContext = {
          codegenPath: this._previewCodegenPath,
          globalData: globalPayload || {},
          utilDirs: {
            boardDir: String((util && util.boardDir) || ""),
            platformDir: String((util && util.platformDir) || ""),
            pluginDir: String((util && util.pluginDir) || ""),
            packageDir: String((util && util.packageDir) || ""),
          },
        };
      } catch (_) {
        this._previewWorkerContext = null;
      }
      return this._previewWorkerContext;
    },
    _runPreviewPipelineMain(rawCode = "") {
      const input = String(rawCode || "");
      let generatedSource = "";
      try {
        let gen = this.codegen;
        if (
          (!gen || typeof gen.generate !== "function") &&
          this._previewCodegenPath
        ) {
          try {
            gen = util.requireFunc(this._previewCodegenPath);
          } catch (_) {
            gen = null;
          }
        }
        const res =
          gen && typeof gen.generate === "function"
            ? gen.generate(input)
            : { sourceCode: "" };
        generatedSource =
          res && res.sourceCode != null ? String(res.sourceCode) : "";
      } catch (_) {
        generatedSource = "";
      }
      try {
        return String(reformatCode(generatedSource || ""));
      } catch (_) {
        return String(generatedSource || "");
      }
    },
    _flushPreviewFormatPending(forceFallback = undefined) {
      const pendingMap = this._previewFormatPending;
      if (!(pendingMap instanceof Map) || pendingMap.size === 0) return;
      pendingMap.forEach((pending) => {
        if (!pending) return;
        try {
          clearTimeout(pending.timer);
        } catch (_) {}
        try {
          let fallback = "";
          if (forceFallback !== undefined) {
            fallback = String(forceFallback != null ? forceFallback : "");
          } else if (typeof pending.fallbackFn === "function") {
            fallback = String(pending.fallbackFn() || "");
          } else {
            fallback = String(pending.fallback != null ? pending.fallback : "");
          }
          pending.resolve(fallback);
        } catch (_) {}
      });
      pendingMap.clear();
    },
    _dropPreviewBacklog({ terminateWorker = false } = {}) {
      const pendingCount =
        this._previewFormatPending instanceof Map
          ? this._previewFormatPending.size
          : 0;
      try {
        this._previewFormatRefreshSeq += 1;
      } catch (_) {}
      try {
        this._flushPreviewFormatPending("");
      } catch (_) {}
      if (!terminateWorker || pendingCount <= 0) return;
      const worker = this._previewFormatWorker;
      this._previewFormatWorker = null;
      if (!worker || typeof worker.terminate !== "function") return;
      try {
        worker.terminate();
      } catch (_) {}
    },
    _disposePreviewFormatWorker() {
      try {
        this._previewFormatRefreshSeq += 1;
      } catch (_) {}
      try {
        // Do not execute fallbackFn for stale tasks; drop them immediately.
        this._flushPreviewFormatPending("");
      } catch (_) {}
      const worker = this._previewFormatWorker;
      this._previewFormatWorker = null;
      if (!worker || typeof worker.terminate !== "function") return;
      try {
        worker.terminate();
      } catch (_) {}
    },
    _ensurePreviewFormatWorker() {
      if (this._previewFormatWorker) return this._previewFormatWorker;
      try {
        const workerThreads = util.requireFunc("worker_threads");
        if (!workerThreads || typeof workerThreads.Worker !== "function") {
          return null;
        }
        const workerSource = [
          'const { parentPort, workerData } = require("worker_threads");',
          'const { execSync } = require("child_process");',
          'const os = require("os");',
          'const path = require("path");',
          'const fs = require("fs");',
          'const packageDir = workerData && workerData.packageDir ? String(workerData.packageDir) : "";',
          "function getNativeBinary() {",
          '  if (!packageDir) throw new Error("missing_package_dir");',
          '  if (os.platform() === "win32") {',
          '    return path.join(packageDir, "kbide-package-clang-format", "bin", "win32", "clang-format.exe");',
          "  }",
          '  return path.join(packageDir, "kbide-package-clang-format", "bin", `${os.platform()}_${os.arch()}`, "clang-format");',
          "}",
          "function formatSource(source) {",
          "  const exe = getNativeBinary();",
          '  const cwd = path.join(packageDir, "kbide-package-clang-format");',
          '  if (!fs.existsSync(exe)) throw new Error("clang_format_binary_missing");',
          '  const cmd = `"${exe}" -style="file" -sort-includes="false"`;',
          '  const out = execSync(cmd, { input: String(source || ""), cwd });',
          '  return String(out != null ? out : "");',
          "}",
          "function runPreviewPipeline(payload) {",
          "  const p = payload || {};",
          '  const codegenPath = String(p.codegenPath || "");',
          '  if (!codegenPath) throw new Error("missing_codegen_path");',
          "  const utilDirs = p.utilDirs || {};",
          "  const globalData = p.globalData || {};",
          "  global.Vue = {",
          "    prototype: {",
          "      $engine: {",
          "        util: {",
          '          boardDir: String(utilDirs.boardDir || ""),',
          '          platformDir: String(utilDirs.platformDir || ""),',
          '          pluginDir: String(utilDirs.pluginDir || ""),',
          '          packageDir: String(utilDirs.packageDir || packageDir || ""),',
          "          requireFunc: require,",
          "        },",
          "      },",
          "      $global: globalData,",
          "    },",
          "  };",
          "  const codegen = require(codegenPath);",
          "  const generated =",
          '    codegen && typeof codegen.generate === "function"',
          '      ? codegen.generate(String(p.rawCode || ""))',
          '      : { sourceCode: "" };',
          '  const source = generated && generated.sourceCode != null ? String(generated.sourceCode) : "";',
          "  return formatSource(source);",
          "}",
          'parentPort.on("message", (msg) => {',
          "  if (!msg) return;",
          "  const id = msg.id;",
          '  const type = String(msg.type || "");',
          "  try {",
          "    const output =",
          '      type === "preview"',
          "        ? runPreviewPipeline(msg.payload || {})",
          '        : formatSource(msg.source || "");',
          "    parentPort.postMessage({ id, ok: true, output });",
          "  } catch (err) {",
          '    parentPort.postMessage({ id, ok: false, error: err && err.message ? err.message : String(err || "format_failed") });',
          "  }",
          "});",
        ].join("\n");
        const worker = new workerThreads.Worker(workerSource, {
          eval: true,
          workerData: {
            packageDir: String((util && util.packageDir) || ""),
          },
        });
        worker.on("message", (msg) => {
          const id = msg && msg.id ? String(msg.id) : "";
          if (!id) return;
          const pending = this._previewFormatPending.get(id);
          if (!pending) return;
          this._previewFormatPending.delete(id);
          try {
            clearTimeout(pending.timer);
          } catch (_) {}
          const ok = !!(msg && msg.ok);
          if (ok) {
            pending.resolve(String(msg.output != null ? msg.output : ""));
          } else {
            try {
              if (typeof pending.fallbackFn === "function") {
                pending.resolve(String(pending.fallbackFn() || ""));
              } else {
                pending.resolve(String(pending.fallback || ""));
              }
            } catch (_) {
              pending.resolve(String(pending.fallback || ""));
            }
          }
        });
        worker.on("error", () => {
          this._previewFormatWorker = null;
          this._flushPreviewFormatPending();
        });
        worker.on("exit", () => {
          this._previewFormatWorker = null;
          this._flushPreviewFormatPending();
        });
        this._previewFormatWorker = worker;
      } catch (_) {
        this._previewFormatWorker = null;
      }
      return this._previewFormatWorker;
    },
    _requestPreviewFormatWorker(source, timeoutMs = 7000) {
      const input = String(source || "");
      const worker = this._ensurePreviewFormatWorker();
      if (!worker || typeof worker.postMessage !== "function") {
        try {
          return Promise.resolve(String(reformatCode(input)));
        } catch (_) {
          return Promise.resolve(input);
        }
      }
      return new Promise((resolve) => {
        const id = `preview_fmt_${Date.now()}_${(this._previewFormatReqSeq += 1)}`;
        const timer = setTimeout(() => {
          this._previewFormatPending.delete(id);
          resolve(input);
        }, Math.max(1200, Number(timeoutMs) || 0));
        this._previewFormatPending.set(id, {
          resolve,
          timer,
          fallback: input,
          fallbackFn: null,
        });
        try {
          worker.postMessage({
            type: "format",
            id,
            source: input,
          });
        } catch (_) {
          clearTimeout(timer);
          this._previewFormatPending.delete(id);
          resolve(input);
        }
      });
    },
    _requestPreviewPipelineWorker(rawCode = "", timeoutMs = 8000) {
      const input = String(rawCode || "");
      const context =
        this._previewWorkerContext || this._refreshPreviewWorkerContext();
      const worker = this._ensurePreviewFormatWorker();
      if (
        !context ||
        !context.codegenPath ||
        !worker ||
        typeof worker.postMessage !== "function"
      ) {
        return Promise.resolve(this._runPreviewPipelineMain(input));
      }
      return new Promise((resolve) => {
        const id = `preview_pipe_${Date.now()}_${(this._previewFormatReqSeq += 1)}`;
        const timer = setTimeout(() => {
          this._previewFormatPending.delete(id);
          resolve(this._runPreviewPipelineMain(input));
        }, Math.max(1800, Number(timeoutMs) || 0));
        this._previewFormatPending.set(id, {
          resolve,
          timer,
          fallback: "",
          fallbackFn: () => this._runPreviewPipelineMain(input),
        });
        try {
          worker.postMessage({
            type: "preview",
            id,
            payload: {
              rawCode: input,
              codegenPath: context.codegenPath,
              utilDirs: context.utilDirs,
              globalData: context.globalData,
            },
          });
        } catch (_) {
          clearTimeout(timer);
          this._previewFormatPending.delete(id);
          resolve(this._runPreviewPipelineMain(input));
        }
      });
    },
    _syncDualModeEditorContent() {
      try {
        if (!this.$global || !this.$global.editor) return;
        if (this.$global.editor.mode !== 2) return;
        const cm = this.getCm();
        if (!cm || typeof cm.setValue !== "function") return;
        const next = this.$global.editor.rawCodeMode
          ? String(this.$global.editor.rawCode || "")
          : String(this.$global.editor.previewSourceCode || "");
        this._setEditorValue(cm, next, true);
      } catch (_) {}
    },
    _forceDualModeSyncFromWorkspace(reason = "") {
      try {
        if (!this.$global || !this.$global.editor) return;
        if (this.$global.editor.mode !== 2) return;
        if (!this.workspace) return;
        const raw = String(this._buildWorkspaceRawCode() || "");
        this.$global.editor.rawCode = raw;
        this._lastWorkspaceCodeSyncAt = Date.now();
        this._syncBlockXmlNow();
        if (this.$global.editor.rawCodeMode) {
          this._syncDualModeEditorContent();
        } else {
          this._refreshPreviewFromCurrentRawCode(reason || "force-sync");
        }
      } catch (_) {}
    },
    _refreshPreviewFromCurrentRawCode(reason = "") {
      try {
        if (!this.$global || !this.$global.editor) return;
        const rawCode = String(this.$global.editor.rawCode || "");
        const perf = this._getWorkspacePerfProfile();
        const timeoutMs = perf.isExtreme
          ? 14000
          : perf.isHuge
          ? 11000
          : perf.isLarge
          ? 8000
          : 5000;
        const token = `refresh_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2)}`;
        this._previewManualRefreshToken = token;
        this._dropPreviewBacklog({
          terminateWorker:
            this._isLowSpecDevice() || perf.isHuge || perf.isExtreme,
        });
        this._requestPreviewPipelineWorker(rawCode, timeoutMs).then((prev) => {
          if (this._previewManualRefreshToken !== token) return;
          if (!this.$global || !this.$global.editor) return;
          if (this.$global.editor.rawCodeMode === true) return;
          const next = String(prev || "");
          this.$global.editor.previewSourceCode = next;
          this.$global.editor.sourceCode = next;
          this._syncDualModeEditorContent();
          this._lastPreviewSourceRawCode = `${String(
            (this.$global &&
              this.$global.board &&
              this.$global.board.board_info &&
              this.$global.board.board_info.name) ||
              ""
          )}\n${rawCode}`;
          this._lastPreviewSourceRefreshAt = Date.now();
        });
      } catch (_) {
        if (!this.$global || !this.$global.editor) return;
        const fallback = String(this.$global.editor.previewSourceCode || "");
        this.$global.editor.sourceCode = fallback;
        this._syncDualModeEditorContent();
      }
      if (reason) {
        // reason reserved for future diagnostics hooks.
      }
    },
    _queuePreviewSourceRefresh(delay = 40) {
      const seq = (this._previewSyncSeq = Number(this._previewSyncSeq || 0) + 1);
      clearTimeout(this._previewSyncTimer);
      const perf = this._getWorkspacePerfProfile();
      const debounce = this._getBatchDebounceProfile(perf);
      const minGapMs = debounce.previewMinGapMs;
      const now = Date.now();
      const elapsed = now - Number(this._lastPreviewSourceRefreshAt || 0);
      const cooldownWait = elapsed >= minGapMs ? 0 : minGapMs - elapsed;
      this._previewSyncTimer = setTimeout(() => {
        if (seq !== Number(this._previewSyncSeq || 0)) return;
        window.requestIdleCallback(() => {
          if (seq !== Number(this._previewSyncSeq || 0)) return;
          if (this._mutatorOpen || this._isHeavyWorkSuppressed()) {
            this._pendingWorkspaceSyncAfterMutator = true;
            if (this._isInteractionFreezePending()) {
              this._pendingSyncAfterInteraction = true;
            }
            return;
          }
          const rawCode = String(
            (this.$global &&
              this.$global.editor &&
              this.$global.editor.rawCode) ||
              ""
          );
          const boardKey = String(
            (this.$global &&
              this.$global.board &&
              this.$global.board.board_info &&
              this.$global.board.board_info.name) ||
              ""
          );
          const previewKey = `${boardKey}\n${rawCode}`;
          if (previewKey === String(this._lastPreviewSourceRawCode || "")) {
            return;
          }
          const resolvedCodegenPath = this._resolvePreviewCodegenPath();
          if (
            !this._previewWorkerContext ||
            String(resolvedCodegenPath || "") !==
              String(this._previewCodegenPath || "")
          ) {
            this._previewCodegenPath = String(resolvedCodegenPath || "");
            this._refreshPreviewWorkerContext();
          }
          this._lastPreviewSourceRawCode = previewKey;
          this._lastPreviewSourceRefreshAt = Date.now();
          this._dropPreviewBacklog({
            terminateWorker:
              this._isLowSpecDevice() || perf.isHuge || perf.isExtreme,
          });
          const refreshSeq = (this._previewFormatRefreshSeq += 1);
          const timeoutMs = perf.isExtreme
            ? 14000
            : perf.isHuge
            ? 11000
            : perf.isLarge
            ? 8000
            : 5000;
          this._requestPreviewPipelineWorker(rawCode, timeoutMs).then(
            (prev) => {
              if (seq !== Number(this._previewSyncSeq || 0)) return;
              if (refreshSeq !== this._previewFormatRefreshSeq) return;
              const next = String(prev || "");
              this.$global.editor.previewSourceCode = next;
              if (
                this.$global &&
                this.$global.editor &&
                this.$global.editor.mode === 2 &&
                !this.$global.editor.rawCodeMode
              ) {
                this.$global.editor.sourceCode = next;
              }
              this._syncDualModeEditorContent();
            }
          );
        });
      }, Math.max(Number(delay || 0), debounce.previewQueueMs, cooldownWait));
    },

    _queueBlockXmlSync(delay = 260) {
      if (this._bulkWorkspaceLoad) return;
      const seq = (this._blockXmlSyncSeq = Number(this._blockXmlSyncSeq || 0) + 1);
      clearTimeout(this._blockXmlSyncTimer);
      const perf = this._getWorkspacePerfProfile();
      const debounce = this._getBatchDebounceProfile(perf);
      const minGapMs = debounce.blockXmlMinGapMs;
      const now = Date.now();
      const elapsed = now - Number(this._lastBlockXmlSyncAt || 0);
      const cooldownWait = elapsed >= minGapMs ? 0 : minGapMs - elapsed;
      this._blockXmlSyncTimer = setTimeout(() => {
        if (seq !== Number(this._blockXmlSyncSeq || 0)) return;
        window.requestIdleCallback(
          () => {
            if (seq !== Number(this._blockXmlSyncSeq || 0)) return;
            if (this._mutatorOpen || this._isHeavyWorkSuppressed()) {
              this._pendingWorkspaceSyncAfterMutator = true;
              if (this._isInteractionFreezePending()) {
                this._pendingSyncAfterInteraction = true;
              }
              const retryDelay = perf.isExtreme
                ? 180
                : perf.isHuge
                ? 140
                : perf.isLarge
                ? 100
                : 70;
              this._queueWorkspaceSync(retryDelay);
              return;
            }
            this._syncBlockXmlNow();
          },
          { timeout: perf.isExtreme ? 200 : 120 }
        );
      }, Math.max(Number(delay || 0), debounce.blockXmlQueueMs, cooldownWait));
    },
    _syncBlockXmlNow() {
      try {
        if (!this.workspace || !this.$global || !this.$global.editor) return;

        // Guard: if safeXml stripping preserved the original XML, suppress all writes
        // until the user intentionally edits the workspace (updatecode clears this flag).
        // This prevents _endBulkWorkspaceLoad callbacks and deferred sync timers from
        // permanently overwriting the preserved XML with a partial stripped snapshot.
        if (this._preserveBlockCode) {
          console.warn("[_syncBlockXmlNow] skipped: preserving original blockCode after safeXml strip");
          return;
        }

        const xmlDom = Blockly.Xml.workspaceToDom(this.workspace);
        this._attachMutatorColorStateToXmlDom(xmlDom);
        const xmlStr = Blockly.Xml.domToText(xmlDom);

        // Guard: don't overwrite a non-empty saved blockCode with an empty/minimal workspace.
        // An empty workspace produces '<xml xmlns="https://developers.google.com/blockly/xml"></xml>'
        // which is ~70 chars. If the new XML has no <block elements but the stored one does, skip.
        const isNewEmpty = !/<block[\s>]/.test(xmlStr);
        if (isNewEmpty) {
          const stored = this.$global.editor.blockCode || "";
          const storedHasBlocks = /<block[\s>]/.test(stored);
          if (storedHasBlocks) {
            console.warn("[_syncBlockXmlNow] skipped: workspace appears empty but stored blockCode has blocks — preserving stored XML");
            return;
          }
        }

        this.$global.editor.blockCode = xmlStr;
        localStorage.setItem("editor.blockCode", JSON.stringify(xmlStr));
        this._lastBlockXmlSyncAt = Date.now();
      } catch (e) {
        if (e && e.name === "QuotaExceededError") {
          if (this.$global && this.$global.ui && this.$global.ui.snackbar) {
            this.$global.ui.snackbar(
              "พื้นที่จัดเก็บเต็ม — บันทึกโปรเจกต์ล้มเหลว กรุณาบันทึกไฟล์เพื่อป้องกันข้อมูลสูญหาย",
              "error"
            );
          }
          console.error("[_syncBlockXmlNow] QuotaExceededError:", e);
        }
      }
    },

    _isCodeAffectingEvent(e) {
      if (!e) return false;
      const T = Blockly.Events || {};
      const type = e.type;
      if (
        type === T.CREATE ||
        type === T.DELETE ||
        type === T.VAR_CREATE ||
        type === T.VAR_DELETE ||
        type === T.VAR_RENAME
      ) {
        return true;
      }
      if (type === T.MOVE) {
        const oldParent = e.oldParentId || null;
        const newParent = e.newParentId || null;
        const oldInput = e.oldInputName || null;
        const newInput = e.newInputName || null;
        return oldParent !== newParent || oldInput !== newInput;
      }
      if (type === T.CHANGE || type === T.BLOCK_CHANGE) {
        const element = String(e.element || "");
        if (!element) return true;
        return [
          "field",
          "mutation",
          "disabled",
          "collapsed",
          "inline",
        ].includes(element);
      }
      return false;
    },
    _recolorMutatorBlocksFromWorkspaceEvent(e) {
      try {
        if (
          !e ||
          !this.workspace ||
          typeof this.workspace.getBlockById !== "function"
        )
          return;
        const T = Blockly.Events || {};
        if (e.type === T.UI || e.type === T.MOVE) return;
        if (e.type === T.CHANGE || e.type === T.BLOCK_CHANGE) {
          const element = String(e.element || "");
          if (element && !["field", "mutation"].includes(element)) return;
        }
        const rawIds = Array.isArray(e.ids)
          ? e.ids
          : [e.blockId].filter((id) => id != null);
        const ids = rawIds.map((id) => String(id || "").trim()).filter(Boolean);
        if (!ids.length) return;

        const touchedProcNames = new Set();
        ids.forEach((id) => {
          const block = this.workspace.getBlockById(id);
          if (!block) return;
          this._recolorBlockByCategory(block);
          const type = String((block && block.type) || "").toLowerCase();
          if (!type.startsWith("procedures_")) return;
          const procName = this._getMutatorProcedureNameByBlock(block);
          if (procName) touchedProcNames.add(procName);
        });

        if (touchedProcNames.size > 0) {
          touchedProcNames.forEach((procName) => {
            this._getRelatedMutatorProcedureBlocks(procName).forEach((b) => {
              this._recolorBlockByCategory(b);
            });
          });
        }
      } catch (_) {}
    },
    _syncProcedureMutatorColorAfterRename(e) {
      try {
        if (
          !e ||
          !this.workspace ||
          typeof this.workspace.getBlockById !== "function"
        )
          return;
        const T = Blockly.Events || {};
        const type = e.type;
        if (type !== T.CHANGE && type !== T.BLOCK_CHANGE) return;
        if (String(e.element || "").toLowerCase() !== "field") return;

        const fieldName = String(
          e.name || e.field || e.fieldName || ""
        ).toUpperCase();
        if (fieldName !== "NAME" && fieldName !== "PROCNAME") return;

        const blockId = String(e.blockId || "").trim();
        if (!blockId) return;
        const block = this.workspace.getBlockById(blockId);
        if (!block) return;

        const blockType = String(block.type || "").toLowerCase();
        const isProcedureDef =
          blockType === "procedures_defnoreturn" ||
          blockType === "procedures_defreturn";
        if (!isProcedureDef) return;

        const oldName = this._normalizeMutatorProcedureName(e.oldValue || "");
        const newName = this._normalizeMutatorProcedureName(
          e.newValue || this._getMutatorProcedureNameByBlock(block)
        );
        if (!newName || oldName === newName) return;

        const oldProcColor = this._getMutatorProcedureColorByName(oldName);
        const blockColor = this._getMutatorCustomColorByBlockId(blockId);
        const nextColor = normalizeHexColor(oldProcColor || blockColor || "");

        if (nextColor) {
          this._setMutatorProcedureColor(newName, nextColor);
        }
        if (oldName) {
          this._clearMutatorProcedureColor(oldName);
        }

        if (!nextColor) return;
        const relatedBlocks = this._getRelatedMutatorProcedureBlocks(newName);
        relatedBlocks.forEach((b) => {
          if (!b || !b.id) return;
          this._setMutatorCustomColor(b.id, nextColor);
          if (typeof b.setColour === "function") {
            try {
              b.setColour(nextColor);
            } catch (_) {}
          }
        });
        const flyoutWs = this._getFlyoutWorkspace();
        if (flyoutWs) {
          this._recolorWorkspaceByCategory(flyoutWs);
          this._applyMutatorCustomColors(flyoutWs);
        }
        this.$nextTick(() => this._refreshInlineMutatorColorIcons());
      } catch (_) {}
    },

    _queueWorkspaceSync(delay = 0) {
      if (this._bulkWorkspaceLoad) return;
      const seq = (this._workspaceSyncSeq = Number(this._workspaceSyncSeq || 0) + 1);
      const perf = this._getWorkspacePerfProfile();
      const debounce = this._getBatchDebounceProfile(perf);
      const minGapMs = debounce.workspaceMinGapMs;
      const now = Date.now();
      const elapsed = now - Number(this._lastWorkspaceCodeSyncAt || 0);
      const cooldownWait = elapsed >= minGapMs ? 0 : minGapMs - elapsed;
      clearTimeout(this._workspaceSyncTimer);
      this._workspaceSyncTimer = setTimeout(() => {
        if (seq !== Number(this._workspaceSyncSeq || 0)) return;
        const activePerf = this._getWorkspacePerfProfile();
        const idleTimeout = activePerf.isExtreme
          ? 520
          : activePerf.isHuge
          ? 380
          : activePerf.isLarge
          ? 260
          : 80;
        window.requestIdleCallback(
          () => {
            if (seq !== Number(this._workspaceSyncSeq || 0)) return;
            if (this._mutatorOpen || this._isHeavyWorkSuppressed()) {
              this._pendingWorkspaceSyncAfterMutator = true;
              if (this._isInteractionFreezePending()) {
                this._pendingSyncAfterInteraction = true;
              }
              return;
            }
            if (!this.workspace) return;
            this._scheduleHideBrokenFieldImages(180);
            this._forceDualModeSyncFromWorkspace("queue-sync");
            if (this.$global.editor.mode !== 2) {
              this.$global.editor.rawCode = this._buildWorkspaceRawCode();
              this._lastWorkspaceCodeSyncAt = Date.now();
            }
            if (
              this.$global.editor.rawCodeMode &&
              this.$global.editor.mode === 2
            ) {
              this._syncDualModeEditorContent();
            }
            const activeDebounce = this._getBatchDebounceProfile(activePerf);
            const xmlSyncFloor = activeDebounce.blockXmlQueueMs;
            this._queueBlockXmlSync(
              Math.max(xmlSyncFloor, Number(delay || 0) + 80)
            );

            if (this.$global.editor.mode === 2) {
              const previewDelay = activeDebounce.previewQueueMs;
              this._queuePreviewSourceRefresh(previewDelay);
            }
          },
          { timeout: idleTimeout }
        );
      }, Math.max(debounce.workspaceQueueMs, Number(delay || 0), cooldownWait));
    },

    updatecode(e) {
      if (!e) return;
      if (this._bulkWorkspaceLoad) return;
      if (e.type === Blockly.Events.UI) return;
      // User made a real edit — allow _syncBlockXmlNow to write normally again
      if (this._preserveBlockCode) this._preserveBlockCode = false;
      if (
        this._isPerformanceModeEnabled() &&
        this._isHeavyWorkSuppressed() &&
        e.type === Blockly.Events.MOVE
      ) {
        const moveChangedStructure =
          (e.oldParentId || null) !== (e.newParentId || null) ||
          (e.oldInputName || null) !== (e.newInputName || null);
        if (
          this._isInteractionFreezePending() &&
          !this._workspacePanActive &&
          moveChangedStructure
        ) {
          this._pendingSyncAfterInteraction = true;
        }
        return;
      }
      if (!this._isMainWorkspaceEvent(e)) return;
      if (e.type === Blockly.Events.MOVE && this._blockDragArmed) {
        this._blockDragActive = true;
      }
      if (
        WORKSPACE_SYNC_EVENT_TYPES.size > 0 &&
        !WORKSPACE_SYNC_EVENT_TYPES.has(e.type)
      ) {
        return;
      }
      const codeAffecting = this._isCodeAffectingEvent(e);
      if (this._mutatorOpen || this._isHeavyWorkSuppressed()) {
        this._pendingWorkspaceSyncAfterMutator = true;
        if (codeAffecting && this._isInteractionFreezePending()) {
          this._pendingSyncAfterInteraction = true;
        }
        return;
      }

      this._syncProcedureMutatorColorAfterRename(e);
      this._recolorMutatorBlocksFromWorkspaceEvent(e);
      if (!codeAffecting) {
        if (e.type === Blockly.Events.CHANGE) {
          this._queueBlockXmlSync(360);
        }
        return;
      }

      const isMutationBurst =
        (e.type === Blockly.Events.BLOCK_CHANGE ||
          e.type === Blockly.Events.CHANGE) &&
        e.element === "mutation";
      const isMove = e.type === Blockly.Events.MOVE;
      const perf = this._getWorkspacePerfProfile();
      const debounce = this._getBatchDebounceProfile(perf);
      this._queueWorkspaceSync(
        isMutationBurst
          ? Math.min(300, debounce.workspaceQueueMs + 80)
          : isMove
          ? Math.min(280, debounce.workspaceQueueMs + 40)
          : Math.min(220, debounce.workspaceQueueMs)
      );
      this._scheduleWorkspaceStructureHint(320);
      if (isMove || this._isHeavyWorkSuppressed()) {
        this._scheduleViewportCulling(40);
      }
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
        alert("Invalid file name. Use A-Z, a-z, 0-9, and underscore only.");
        return;
      }
      // NOTE: comment cleaned (garbled encoding).
      this.newFileDialog = false;

      // NOTE: comment cleaned (garbled encoding).
      const includeLib = this._resolveIncludeDir();
      if (!includeLib) {
        alert("Cannot resolve include/lib for the selected board.");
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
        alert("Create file failed:\n" + (e && e.message ? e.message : e));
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
        alert("Invalid new name. Use A-Z, a-z, 0-9, and underscore only.");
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

    /* ===== Block file saved-as callback from ActionbarSaveFile ===== */
    _onBlockFileSavedAs(filePath) {
      const f = this.activeFile;
      if (!f || !filePath) return;
      this.$set(f, "filePath", filePath);
      f.name = path.basename(filePath);
      f.dirty = false;
      this.$set(f, "__pendingRename", false);
      this.$global && (this.$global.__lastSaveDir = path.dirname(filePath));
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
          alert("Save failed:\n" + (e && e.message ? e.message : e));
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
        alert("Save As failed:\n" + (e && e.message ? e.message : e));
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

      if (ipc && typeof ipc.send === "function") {
        const reqId = `save-${Date.now()}-${Math.random()
          .toString(16)
          .slice(2)}`;
        const replyCh = `save-file-dialog-response:${reqId}`;
        return await new Promise((resolve) => {
          ipc.once(replyCh, (_e, res) => {
            if (!res) return resolve(null);
            if (typeof res === "string") return resolve(res || null);
            if (typeof res === "object")
              return resolve(res.canceled ? null : res.filePath || null);
            resolve(null);
          });
          ipc.send("save-file-dialog", { requestId: reqId, options });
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
      // Auto-disable behavior removed by request.
      this._clearAutoDisabledBlocks();
    },

    registerWorkspaceListener() {
      const ws = this.workspace;
      if (ws.__autoDisableHooked) return;
      ws.__autoDisableHooked = true;

      ws.addChangeListener((e) => {
        if (!e) return;
        const types = [
          Blockly.Events.END_DRAG,
          Blockly.Events.CREATE,
          Blockly.Events.DELETE,
        ];
        if (!types.includes(e.type)) return;
        if (!this._isMainWorkspaceEvent(e)) return;
        const perf = this._getWorkspacePerfProfile();
        const xmlDelay = perf.isExtreme ? 620 : perf.isHuge ? 520 : 420;
        this._invalidateWorkspaceBlockCountCache();
        this._scheduleAdaptivePerfModeSync(40);
        this._scheduleHideBrokenFieldImages(220);
        this._scheduleWorkspaceStructureHint(260);
        this._scheduleViewportCulling(90);
        if (e.type === Blockly.Events.END_DRAG) {
          this._queueBlockXmlSync(xmlDelay);
        }
      });
    },

    _rememberCreatedBlockIds(e) {
      if (!this._pendingCreatedBlockIds)
        this._pendingCreatedBlockIds = new Set();
      const ids = [];
      if (e && Array.isArray(e.ids)) ids.push(...e.ids);
      if (e && e.blockId) ids.push(e.blockId);
      ids.forEach((id) => {
        if (id != null) this._pendingCreatedBlockIds.add(String(id));
      });
    },

    _isAllowedRootType(type) {
      const t = String(type || "");
      const lower = t.toLowerCase();
      // Board packages can name setup/loop roots differently
      // (e.g. loop, main_loop, xxx_setup). Keep them in compile scope.
      if (/(^|_)(setup|loop)(_|$)/.test(lower)) {
        return true;
      }
      return (
        t === "arduino_init" ||
        t === "arduino_loop" ||
        t.startsWith("procedures_def") ||
        t === "FunctionTextDef"
      );
    },

    _isAllowedRootBlock(block) {
      if (!block) return false;
      if (this._isAllowedRootType(block.type || "")) return true;
      try {
        const label =
          typeof block.toString === "function"
            ? String(block.toString() || "").toLowerCase()
            : "";
        if (/^\s*(setup|loop)\b/.test(label)) return true;
      } catch (_) {}

      // Generic event/hat root support:
      // - no previous connection (cannot be chained from another statement)
      // - no output connection (not a value block)
      // - has execution body/flow (next or statement input)
      const hasOutput = !!block.outputConnection;
      const hasPrevious = !!block.previousConnection;
      const hasNext = !!block.nextConnection;
      const hasStatementInput =
        Array.isArray(block.inputList) &&
        block.inputList.some(
          (input) =>
            input && (input.type === Blockly.NEXT_STATEMENT || input.type === 3)
        );

      return !hasOutput && !hasPrevious && (hasNext || hasStatementInput);
    },

    _getOutOfScopeTopBlocks(ws = null) {
      const workspace = ws || this.workspace;
      if (!workspace || typeof workspace.getTopBlocks !== "function") return [];
      return workspace
        .getTopBlocks(false)
        .filter((b) => !this._isAllowedRootBlock(b));
    },

    _workspaceToCodeScoped(workspace, generatorCtx, originalWorkspaceToCode) {
      const ws = workspace || this.workspace;
      if (!ws || !this.workspace || ws !== this.workspace) {
        return originalWorkspaceToCode.call(generatorCtx, workspace);
      }

      const g = generatorCtx || Blockly.JavaScript;
      if (
        !g ||
        typeof g.init !== "function" ||
        typeof g.blockToCode !== "function" ||
        typeof g.finish !== "function"
      ) {
        return originalWorkspaceToCode.call(generatorCtx, workspace);
      }

      const code = [];
      g.init(ws);
      const blocks = ws.getTopBlocks(true);
      for (let i = 0; i < blocks.length; i += 1) {
        const block = blocks[i];
        if (!this._isAllowedRootBlock(block)) continue;
        let line = g.blockToCode(block);
        if (Array.isArray(line)) line = line[0];
        if (line) {
          if (
            block.outputConnection &&
            typeof g.scrubNakedValue === "function"
          ) {
            line = g.scrubNakedValue(line);
          }
          code.push(line);
        }
      }
      let joined = code.join("\n");
      joined = g.finish(joined);
      if (typeof joined === "string") {
        joined = joined.replace(/^\s+\n/, "");
      }
      return joined;
    },

    _patchScopedWorkspaceToCode() {
      try {
        const gen = Blockly && Blockly.JavaScript;
        if (!gen || typeof gen.workspaceToCode !== "function") return;

        if (gen.__kbideScopedWorkspaceToCodePatched) {
          gen.__kbideScopedWorkspaceToCodeOwner = this;
          return;
        }

        const original = gen.workspaceToCode;
        gen.workspaceToCode = function (workspace) {
          const owner = gen.__kbideScopedWorkspaceToCodeOwner;
          if (!owner || typeof owner._workspaceToCodeScoped !== "function") {
            return original.call(this, workspace);
          }
          try {
            return owner._workspaceToCodeScoped(workspace, this, original);
          } catch (_) {
            return original.call(this, workspace);
          }
        };
        gen.__kbideScopedWorkspaceToCodePatched = true;
        gen.__kbideScopedWorkspaceToCodeOriginal = original;
        gen.__kbideScopedWorkspaceToCodeOwner = this;
      } catch (_) {}
    },

    _restoreScopedWorkspaceToCode() {
      try {
        const gen = Blockly && Blockly.JavaScript;
        if (!gen || !gen.__kbideScopedWorkspaceToCodePatched) return;
        if (gen.__kbideScopedWorkspaceToCodeOwner !== this) return;

        const original = gen.__kbideScopedWorkspaceToCodeOriginal;
        if (typeof original === "function") {
          gen.workspaceToCode = original;
        }
        delete gen.__kbideScopedWorkspaceToCodePatched;
        delete gen.__kbideScopedWorkspaceToCodeOriginal;
        delete gen.__kbideScopedWorkspaceToCodeOwner;
      } catch (_) {}
    },

    _onCompileBeginScopeGuard() {
      try {
        if (this.$global.editor.mode >= 3) return;
        const outOfScope = this._getOutOfScopeTopBlocks();
        if (!outOfScope || outOfScope.length === 0) return;
        // UX request: keep scope filtering behavior but suppress the toast warning.
      } catch (_) {}
    },

    _isBlockInsideAllowedScope(block) {
      if (!block) return false;
      let root = block;
      while (root && typeof root.getParent === "function" && root.getParent()) {
        root = root.getParent();
      }
      return this._isAllowedRootBlock(root);
    },

    _applyAutoDisableStateForBlock(b) {
      // Auto-disable behavior removed by request.
      if (!b) return;
    },

    _disableSelectedBlockOutsideScope() {
      // Auto-disable behavior removed by request.
    },

    _disablePendingCreatedBlocksOutsideScope() {
      // Auto-disable behavior removed by request.
    },

    autoDisableBlocksOutsideScope() {
      // Auto-disable behavior removed by request.
    },

    _clearAutoDisabledBlocks() {
      const ws = this.workspace;
      if (!ws) return;
      if (!this._legacyAutoDisabledDirty) return;
      const blocks =
        typeof ws.getAllBlocks === "function" ? ws.getAllBlocks(false) : [];
      if (!Array.isArray(blocks) || blocks.length === 0) {
        this._legacyAutoDisabledDirty = false;
        return;
      }
      const hasLegacyAutoDisabled = blocks.some(
        (b) => !!(b && b.data === "auto-disabled")
      );
      if (!hasLegacyAutoDisabled) {
        this._legacyAutoDisabledDirty = false;
        return;
      }
      Blockly.Events.setGroup(true);
      Blockly.Events.disable();
      try {
        blocks.forEach((b) => {
          if (!b) return;
          if (b.data === "auto-disabled") {
            if (b.disabled) b.setDisabled(false);
            b.data = null;
          }
        });
      } finally {
        Blockly.Events.enable();
        Blockly.Events.setGroup(false);
      }
      this._legacyAutoDisabledDirty = false;
    },

    checkBlockOutOfFunction() {
      return this._getOutOfScopeTopBlocks().length > 0;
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
          (t) => getThemeName && t === getThemeName.name99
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
        const thisAutoDisabled = !!(
          b &&
          (b.data === "auto-disabled" || (b.disabled && b.data))
        );
        const parentAutoDisabled = !!(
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

#blocklyDiv .blocklyMainBackground {
  fill: #ffffff !important;
}

#blocklyDiv.kbide-workspace-bg-image {
  background-size: contain !important;
  background-position: center center !important;
  background-repeat: no-repeat !important;
}

#blocklyDiv.kbide-workspace-bg-image .blocklySvg {
  background-color: transparent !important;
}

#blocklyDiv.kbide-workspace-bg-image .blocklyMainBackground {
  fill: transparent !important;
}

#blocklyDiv .blocklyGrid {
  display: block !important;
  opacity: 1 !important;
}

#blocklyDiv .blocklyGridPattern {
  stroke: #cccccc !important;
  stroke-width: 1 !important;
  stroke-opacity: 1 !important;
  fill: none !important;
}

#blocklyDiv .blocklyGridPattern line {
  stroke: #cccccc !important;
}

#blocklyDiv .blocklyGridPattern path {
  stroke: #cccccc !important;
}

#blocklyDiv .blocklyGridPattern circle {
  fill: #c7c7c7 !important;
}

#blocklyDiv .blocklyBlockCanvas,
#blocklyDiv .blocklyBubbleCanvas {
  will-change: transform;
}

#blocklyDiv.kbide-interacting .blocklyGrid {
  opacity: 0.35 !important;
}

#blocklyDiv.kbide-interacting .blocklyGridPattern {
  stroke-opacity: 0.35 !important;
}

#blocklyDiv.kbide-perf-large.kbide-interacting .blocklyGrid,
#blocklyDiv.kbide-perf-huge.kbide-interacting .blocklyGrid,
#blocklyDiv.kbide-perf-extreme.kbide-interacting .blocklyGrid,
#blocklyDiv.kbide-perf-large.kbide-interacting .blocklyGridPattern,
#blocklyDiv.kbide-perf-huge.kbide-interacting .blocklyGridPattern,
#blocklyDiv.kbide-perf-extreme.kbide-interacting .blocklyGridPattern {
  display: none !important;
}

#blocklyDiv.kbide-interacting .blocklyConnectionIndicator {
  display: none !important;
}

#blocklyDiv .kbide-cull-hidden {
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

#blocklyDiv.kbide-perf-large.kbide-interacting .kbide-mutator-inline-color,
#blocklyDiv.kbide-perf-huge.kbide-interacting .kbide-mutator-inline-color,
#blocklyDiv.kbide-perf-extreme.kbide-interacting .kbide-mutator-inline-color {
  opacity: 0 !important;
  pointer-events: none !important;
}

/* Persistent low-complexity rendering on heavy workspace. */
#blocklyDiv.kbide-perf-large {
  --kb-toolbox-shell-glow: transparent;
  --kb-toolbox-active-glow: transparent;
  --kb-toolbox-icon-circle-end: var(--kb-toolbox-icon-circle-start);
}

#blocklyDiv.kbide-perf-large .blocklyPath,
#blocklyDiv.kbide-perf-huge .blocklyPath,
#blocklyDiv.kbide-perf-extreme .blocklyPath {
  filter: none !important;
  shape-rendering: geometricPrecision;
}

#blocklyDiv.kbide-perf-extreme .blocklyPathLight,
#blocklyDiv.kbide-perf-extreme .blocklyPathDark {
  display: none !important;
  opacity: 0 !important;
}

#blocklyDiv.kbide-perf-huge .blocklyDraggable,
#blocklyDiv.kbide-perf-extreme .blocklyDraggable {
  transition: none !important;
}

#blocklyDiv.kbide-perf-large .blocklySelected > .blocklyPath,
#blocklyDiv.kbide-perf-huge .blocklySelected > .blocklyPath,
#blocklyDiv.kbide-perf-extreme .blocklySelected > .blocklyPath,
#blocklyDiv.kbide-perf-large .blocklyDragging > .blocklyPath,
#blocklyDiv.kbide-perf-huge .blocklyDragging > .blocklyPath,
#blocklyDiv.kbide-perf-extreme .blocklyDragging > .blocklyPath {
  filter: none !important;
}

#blocklyDiv.kbide-perf-large .blocklyTreeRow,
#blocklyDiv.kbide-perf-huge .blocklyTreeRow,
#blocklyDiv.kbide-perf-extreme .blocklyTreeRow {
  box-shadow: none !important;
  filter: none !important;
  background-image: none !important;
}

#blocklyDiv.kbide-perf-large .blocklyTreeRow:hover,
#blocklyDiv.kbide-perf-huge .blocklyTreeRow:hover,
#blocklyDiv.kbide-perf-extreme .blocklyTreeRow:hover {
  filter: none !important;
}

#blocklyDiv.kbide-perf-large [class*="blocklyTreeIcon"],
#blocklyDiv.kbide-perf-huge [class*="blocklyTreeIcon"],
#blocklyDiv.kbide-perf-extreme [class*="blocklyTreeIcon"] {
  display: none !important;
}

#blocklyDiv.kbide-perf-large .blocklyTreeLabel,
#blocklyDiv.kbide-perf-huge .blocklyTreeLabel,
#blocklyDiv.kbide-perf-extreme .blocklyTreeLabel {
  text-shadow: none !important;
}

#blocklyDiv.kbide-perf-huge .blocklyText {
  text-rendering: optimizeSpeed;
}

#blocklyDiv.kbide-perf-extreme .blocklyText {
  text-rendering: optimizeSpeed;
}

/* ====== DARK for Blockly workspace ====== */
.kbide-dark-page #blocklyDiv .blocklyMainBackground {
  fill: #1f2430 !important;
}
.kbide-dark-page #blocklyDiv.kbide-workspace-bg-image .blocklyMainBackground {
  fill: transparent !important;
}
.kbide-dark-page #blocklyDiv .blocklyGrid {
  display: block !important;
  opacity: 0.85 !important;
}
.kbide-dark-page #blocklyDiv .blocklyGridPattern {
  stroke: #485267 !important;
  stroke-width: 1 !important;
  stroke-opacity: 0.75 !important;
  fill: none !important;
}
.kbide-dark-page #blocklyDiv .blocklyGridPattern line {
  stroke: #485267 !important;
}
.kbide-dark-page #blocklyDiv .blocklyGridPattern path {
  stroke: #485267 !important;
}
.kbide-dark-page #blocklyDiv .blocklyGridPattern circle {
  fill: #5a647b !important;
}
.kbide-dark-page #blocklyDiv .blocklyFlyoutBackground {
  fill: rgba(31, 36, 48, 0.96) !important;
}
.kbide-dark-page #blocklyDiv .blocklyToolboxDiv {
  background-color: transparent !important;
}
.kbide-dark-page #blocklyDiv .blocklyTreeRow:hover {
  filter: brightness(1.03) saturate(1.05);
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

.kbide-dark-page #blocklyDiv {
  background-color: #1f2430 !important;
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

/* ====== DARK for Settings drawer ====== */
.kbide-dark-page #themeSetting.settings-shell {
  background: linear-gradient(
    180deg,
    #101721 0%,
    #121b28 50%,
    #121a26 100%
  ) !important;
  color: #d8e3f4 !important;
}

.kbide-dark-page #themeSetting .settings-toolbar {
  background: linear-gradient(135deg, #0a1220 0%, #14233a 100%) !important;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.38) !important;
}

.kbide-dark-page #themeSetting .settings-toolbar-title {
  color: #e8f0ff !important;
}

.kbide-dark-page #themeSetting .settings-card {
  background: rgba(22, 31, 46, 0.88) !important;
  border: 1px solid rgba(87, 117, 161, 0.28) !important;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.32) !important;
}

.kbide-dark-page #themeSetting .settings-subheader,
.kbide-dark-page #themeSetting .mutator-color-item__label,
.kbide-dark-page #themeSetting .mutator-color-value,
.kbide-dark-page #themeSetting .v-label {
  color: #c2d4f0 !important;
}

.kbide-dark-page #themeSetting .settings-divider {
  border-color: rgba(111, 143, 190, 0.34) !important;
}

.kbide-dark-page #themeSetting .color-option--item.bg {
  background-color: rgba(31, 42, 61, 0.9) !important;
  border-color: rgba(95, 127, 174, 0.3) !important;
}

.kbide-dark-page #themeSetting .workspace-bg-preview {
  background-color: rgba(25, 35, 52, 0.92) !important;
  border-color: rgba(95, 127, 174, 0.34) !important;
  color: #b6c7e4 !important;
}

.kbide-dark-page #themeSetting .workspace-bg-preview--empty {
  background-image: linear-gradient(
    135deg,
    #1a273a 0%,
    #1d2f45 100%
  ) !important;
}

.kbide-dark-page #themeSetting .workspace-bg-status,
.kbide-dark-page #themeSetting .workspace-bg-hint {
  color: #9eb6dc !important;
}

/* ====== Toolbox redesign ====== */
:root {
  --kb-toolbox-shell-top: transparent;
  --kb-toolbox-shell-bottom: transparent;
  --kb-toolbox-shell-border: rgba(100, 186, 255, 0.22);
  --kb-toolbox-shell-glow: rgba(8, 32, 74, 0.28);
  --kb-toolbox-icon-column-bg: transparent;
  --kb-toolbox-icon-bg: transparent;
  --kb-toolbox-icon-border: transparent;
  --kb-toolbox-icon-circle-start: #041634;
  --kb-toolbox-icon-circle-end: #041634;
  --kb-toolbox-icon-circle-border: rgba(191, 219, 254, 0.55);
  --kb-toolbox-selected-ring: rgba(255, 255, 255, 0.86);
  --kb-toolbox-active-bg: transparent;
  --kb-toolbox-active-ring: rgba(255, 255, 255, 0.86);
  --kb-toolbox-active-glow: rgba(255, 255, 255, 0.22);
  --kb-flyout-panel-color: rgba(255, 255, 255, 0.72);
}

#blocklyDiv .blocklyToolboxDiv {
  overflow-x: hidden !important;
  overflow-y: auto !important;
  background: transparent !important;
  border-right: 0 !important;
  box-sizing: border-box;
  padding: 8px 6px 12px;
  border-radius: 12px !important;
  box-shadow: none !important;
  scrollbar-width: thin;
  scrollbar-color: #bdbdbd transparent;
}

#blocklyDiv .blocklyToolboxDiv::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

#blocklyDiv .blocklyToolboxDiv::-webkit-scrollbar-track {
  background: transparent;
}

#blocklyDiv .blocklyToolboxDiv::-webkit-scrollbar-thumb {
  background: #bdbdbd;
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}

#blocklyDiv .blocklyToolboxDiv::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}

#blocklyDiv .blocklyTreeRoot {
  margin: 0 !important;
  padding: 0 !important;
}

#blocklyDiv .blocklyFlyout,
#blocklyDiv .blocklyFlyout svg {
  filter: none !important;
  box-shadow: none !important;
  background-color: transparent !important;
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0 !important;
  overflow: hidden !important;
}

#blocklyDiv
  .blocklyFlyoutScrollbar.blocklyScrollbarHorizontal
  .blocklyScrollbarBackground {
  fill: rgba(0, 0, 0, 0.08) !important;
  opacity: 1 !important;
}

#blocklyDiv
  .blocklyFlyoutScrollbar.blocklyScrollbarHorizontal
  .blocklyScrollbarHandle {
  fill: #bfbfbf !important;
  fill-opacity: 1 !important;
}

#blocklyDiv
  .blocklyFlyoutScrollbar.blocklyScrollbarVertical
  .blocklyScrollbarBackground {
  fill: rgba(0, 0, 0, 0.12) !important;
  opacity: 1 !important;
}

#blocklyDiv
  .blocklyFlyoutScrollbar.blocklyScrollbarVertical
  .blocklyScrollbarHandle {
  fill: #a9a9a9 !important;
  fill-opacity: 1 !important;
  stroke: rgba(255, 255, 255, 0.28) !important;
  stroke-width: 1px !important;
}

#blocklyDiv .blocklyFlyoutScrollbar {
  z-index: 120 !important;
  opacity: 1 !important;
}

#blocklyDiv .blocklyFlyoutScrollbar.blocklyScrollbarVertical {
  transform: translate(1px, 8px) scale(1.18, 0.88);
  transform-origin: right top;
}

#blocklyDiv .blocklyFlyoutBackground {
  fill: var(--kb-flyout-panel-color) !important;
  fill-opacity: 0.74 !important;
  stroke: none !important;
  stroke-width: 0 !important;
  transform: none !important;
  filter: none !important;
  box-shadow: none !important;
}

#blocklyDiv .blocklyTreeSeparator {
  height: 8px !important;
  border: 0 !important;
  background: transparent !important;
  margin: 0 !important;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeSeparator {
  display: none !important;
  height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
}

/* vue-blockly injects .divImg with inline backgroundColor:#00324C; override it here. */
#blocklyDiv .blocklyToolboxDiv .divImg {
  background-color: var(--kb-toolbox-icon-column-bg) !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  box-shadow: none !important;
  filter: none !important;
}

#blocklyDiv .blocklyToolboxDiv .divImg1 {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  border-radius: 50% !important;
  background: linear-gradient(
    145deg,
    var(--kb-toolbox-icon-circle-start) 0%,
    var(--kb-toolbox-icon-circle-end) 100%
  ) !important;
  border: 1px solid var(--kb-toolbox-icon-circle-border) !important;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.18),
    0 2px 4px rgba(0, 0, 0, 0.34);
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  overflow: hidden !important;
}

#blocklyDiv .blocklyToolboxDiv .divImg1 img {
  width: 24px !important;
  height: 24px !important;
  max-width: 24px !important;
  max-height: 24px !important;
  margin: 0 !important;
  object-fit: contain !important;
}

#blocklyDiv .blocklyToolboxDiv .divLabel {
  display: inline-flex !important;
  align-items: center !important;
  width: calc(100% - 50px) !important;
  padding-left: 8px !important;
  padding-right: 8px !important;
  box-sizing: border-box !important;
  background-color: transparent !important;
}

#blocklyDiv .blocklyToolboxDiv .divLabel1 {
  height: 44px !important;
  min-height: 44px !important;
  display: inline-flex !important;
  align-items: center !important;
  background-color: transparent !important;
}

#blocklyDiv .blocklyToolboxDiv .divImg .blocklyTreeSeparator {
  display: none !important;
  border: 0 !important;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow {
  display: flex !important;
  align-items: center !important;
  box-sizing: border-box !important;
  height: 44px !important;
  min-height: 44px !important;
  max-height: 44px !important;
  margin: 0 0 6px 0 !important;
  padding: 0 !important;
  border-radius: 9px !important;
  border: 1px solid rgba(4, 22, 52, 0.28) !important;
  box-shadow: 0 1px 0 rgba(2, 14, 32, 0.36), 0 4px 10px rgba(1, 10, 24, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  background-image: none !important;
  background-color: var(--kb-row-color, transparent) !important;
  transition: box-shadow 120ms ease, filter 120ms ease, transform 120ms ease;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow.kb-toolbox-row-plugins {
  margin-left: 0 !important;
  width: 100% !important;
}

/* Subcategory rows — indented under parent category (class added via JS _tagSubcategoryRows) */
#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow.kbide-subcategory-row {
  margin-left: 20px !important;
  width: calc(100% - 20px) !important;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 0 rgba(2, 14, 32, 0.42), 0 6px 14px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeSelected,
#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow.blocklyTreeSelected {
  border-radius: 9px !important;
  overflow: hidden !important;
  background-clip: padding-box !important;
  background-color: var(
    --kb-toolbox-active-bg,
    var(--kb-row-color, transparent)
  ) !important;
  border: 1px solid
    var(--kb-toolbox-active-ring, var(--kb-toolbox-selected-ring)) !important;
  outline: none !important;
  box-shadow: 0 0 0 2px
      var(--kb-toolbox-active-ring, var(--kb-toolbox-selected-ring)),
    0 0 0 4px var(--kb-toolbox-active-glow, rgba(255, 255, 255, 0.24)),
    0 2px 0 rgba(2, 14, 32, 0.42), 0 6px 14px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeLabel {
  position: static !important;
  display: flex !important;
  align-items: center !important;
  flex: 1 1 auto;
  min-width: 0;
  height: 44px !important;
  margin: 0 !important;
  padding: 0 10px !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  line-height: 1.05 !important;
  letter-spacing: 0.1px;
  color: var(--kb-row-text-color, inherit) !important;
  white-space: nowrap !important;
  overflow: visible !important;
  text-overflow: clip !important;
  transform: translateY(3px) !important;
}

#blocklyDiv
  .blocklyToolboxDiv
  .blocklyTreeRow.kb-toolbox-row-plugins
  .blocklyTreeLabel {
  padding-left: 18px !important;
}

#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow > .blocklyTreeIcon,
#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow > .blocklyTreeIconOpen,
#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow > .blocklyTreeIconClosed,
#blocklyDiv .blocklyToolboxDiv .blocklyTreeRow > .blocklyTreeIconNone {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  min-width: 0 !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  flex: 0 0 0 !important;
  overflow: hidden !important;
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
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  background: linear-gradient(
    180deg,
    rgba(8, 28, 62, 0.94) 0%,
    rgba(4, 22, 52, 0.94) 100%
  ) !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.12) inset,
    0 4px 10px rgba(0, 0, 0, 0.28) !important;
  color: #fff !important;
  border-radius: 50% !important;
  overflow: hidden;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}
.kbide-dark-toolbar .v-toolbar .v-btn.v-btn--icon:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 6px 14px rgba(0, 0, 0, 0.32) !important;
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

.blocklyHtmlInput {
  background-color: white !important;
}

.block-search-btn {
  position: absolute !important;
  top: 10px;
  right: 12px;
  z-index: 16;
  min-width: 34px !important;
  width: 34px !important;
  height: 34px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.24) !important;
  background: linear-gradient(
    180deg,
    rgba(8, 28, 62, 0.92) 0%,
    rgba(4, 22, 52, 0.92) 100%
  ) !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.12) inset,
    0 4px 10px rgba(0, 0, 0, 0.26) !important;
  backdrop-filter: blur(2px);
  color: #ffffff !important;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.block-search-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 6px 14px rgba(0, 0, 0, 0.3) !important;
}

.block-search-btn .v-icon {
  font-size: 14px !important;
}

.blockly-control-buttons {
  position: absolute;
  right: 16px;
  bottom: 96px;
  z-index: 17;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.blockly-control-btn {
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid #2d4b7f;
  background: #0c2246;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 1.1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  cursor: pointer;
  transition: filter 120ms ease, transform 120ms ease, box-shadow 120ms ease;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.12) inset,
    0 3px 8px rgba(8, 27, 58, 0.24);
}

.blockly-control-btn:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.blockly-control-btn:active {
  transform: translateY(0);
  filter: brightness(0.98);
}

.blockly-control-btn .v-icon {
  color: #ffffff !important;
  font-size: 18px !important;
  line-height: 1 !important;
}

/* Redesign Blockly trashcan visuals while keeping native drag-to-delete behavior. */
#blocklyDiv .blocklyTrash {
  opacity: 1 !important;
  filter: none !important;
}

#blocklyDiv .blocklyTrash .kb-trash-bg {
  display: none !important;
}

#blocklyDiv .blocklyTrash .kb-trash-bg-inner {
  display: none !important;
}

#blocklyDiv .blocklyTrash .kb-trash-bg-shine {
  display: none !important;
}

#blocklyDiv .blocklyTrash image {
  opacity: 0 !important;
}

.blockly-trash-icon-overlay {
  position: absolute;
  z-index: 16;
  width: 52px;
  height: 52px;
  border-radius: 999px;
  border: 1px solid rgba(244, 114, 114, 0.45);
  background: linear-gradient(
    180deg,
    rgba(190, 24, 93, 0.96),
    rgba(220, 38, 38, 0.96)
  );
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.22) inset,
    0 4px 10px rgba(127, 29, 29, 0.26);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.blockly-trash-icon-overlay .v-icon {
  color: #ffffff !important;
  font-size: 28px !important;
  line-height: 1;
}

/* Hide Blockly default zoom sprites only; keep trashcan for drag-to-delete. */
#blocklyDiv .blocklyZoom {
  display: none !important;
}

.kb-flyout-hscroll {
  position: absolute;
  height: 16px;
  z-index: 300;
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.07);
  border: 1px solid rgba(0, 0, 0, 0.04);
  border-radius: 999px;
  padding: 2px 3px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.kb-flyout-hscroll input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 10px;
  margin: 0;
  opacity: 0.98;
  background: transparent;
  cursor: pointer;
}

.kb-flyout-hscroll input[type="range"]::-webkit-slider-runnable-track {
  height: 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.08);
}

.kb-flyout-hscroll input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 120px;
  height: 10px;
  border-radius: 999px;
  background: #bfbfbf;
  border: 0;
}

.kb-flyout-resize-handle {
  position: absolute;
  z-index: 320;
  width: 10px;
  min-height: 56px;
  transform: translateX(-50%);
  border-radius: 999px;
  border: 1px solid rgba(108, 153, 219, 0.38);
  background: linear-gradient(
    180deg,
    rgba(236, 245, 255, 0.78) 0%,
    rgba(195, 216, 247, 0.74) 100%
  );
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.38), 0 4px 12px rgba(4, 22, 52, 0.22);
  cursor: col-resize;
  opacity: 0.74;
  transition: opacity 120ms ease, box-shadow 120ms ease, background 120ms ease;
}

.kb-flyout-resize-handle:hover,
.kb-flyout-resize-handle--active {
  opacity: 1;
  background: linear-gradient(
    180deg,
    rgba(246, 251, 255, 0.92) 0%,
    rgba(207, 226, 251, 0.9) 100%
  );
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.52), 0 6px 16px rgba(3, 16, 40, 0.28);
}

body.kbide-flyout-resizing {
  cursor: col-resize !important;
}

body.kbide-flyout-resizing * {
  cursor: col-resize !important;
}

.mutator-color-panel {
  position: absolute;
  z-index: 1200;
  width: 52px;
  pointer-events: auto;
}

.mutator-color-panel__card {
  width: 100%;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
}

.mutator-color-panel__row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 4px;
  flex-wrap: nowrap;
}

.mutator-color-panel__wheel {
  width: 24px;
  min-width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px solid #234170;
  background: #0c2246;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.14) inset,
    0 2px 6px rgba(8, 27, 58, 0.24);
  cursor: pointer;
  padding: 0;
}

.mutator-color-panel__wheel:hover {
  filter: brightness(1.08);
}

.mutator-color-panel__wheel-icon {
  font-size: 13px;
  line-height: 1;
}

.mutator-color-panel__current {
  display: block;
  width: 24px;
  min-width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px solid rgba(17, 24, 39, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.88), 0 2px 6px rgba(3, 16, 40, 0.22);
  background: #9c3f7d;
}

.mutator-color-wheel {
  position: absolute;
  z-index: 1260;
  width: 150px;
  box-sizing: border-box;
  padding: 8px;
  overflow: hidden;
  border-radius: 10px;
  border: 1px solid rgba(126, 168, 220, 0.8);
  background: rgba(248, 251, 255, 0.97);
  box-shadow: 0 10px 24px rgba(8, 27, 58, 0.28);
}

.mutator-color-wheel__header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.mutator-color-wheel__close {
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
  color: rgba(21, 49, 95, 0.6);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mutator-color-wheel__close:hover {
  color: #15315f;
  background: rgba(0, 0, 0, 0.08);
}

.mutator-color-wheel__disc {
  position: relative;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  cursor: crosshair;
  border: 1px solid rgba(11, 32, 66, 0.32);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.65) inset;
  background: radial-gradient(
      circle at center,
      #ffffff 0%,
      rgba(255, 255, 255, 0) 58%
    ),
    conic-gradient(
      #ff0000 0deg,
      #ffff00 60deg,
      #00ff00 120deg,
      #00ffff 180deg,
      #0000ff 240deg,
      #ff00ff 300deg,
      #ff0000 360deg
    );
}

.mutator-color-wheel__thumb {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.38), 0 2px 4px rgba(0, 0, 0, 0.28);
  pointer-events: none;
}

.mutator-color-wheel__lightness {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.mutator-color-wheel__lightness span {
  min-width: 10px;
  font-size: 11px;
  font-weight: 700;
  color: #15315f;
}

.mutator-color-wheel__lightness input[type="range"] {
  flex: 1 1 0;
  min-width: 0;
  width: 0;
  box-sizing: border-box;
}

.mutator-color-panel__auto {
  width: 24px;
  min-width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 6px;
  background: #0c2246;
  border: 1px solid #234170;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.24);
  cursor: pointer;
}

.mutator-color-panel__auto-icon {
  line-height: 1;
  font-size: 14px;
  transform: translateY(-0.5px);
}

.inline-mutator-color-picker {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
  border: 0;
  padding: 0;
}

.inline-mutator-color-picker--temp {
  z-index: 2147483647;
  -webkit-appearance: none;
  appearance: none;
}

#blocklyDiv .kbide-mutator-inline-color {
  pointer-events: all;
}

#blocklyDiv .kbide-mutator-inline-color__palette {
  stroke: rgba(255, 255, 255, 0.9);
  stroke-width: 1;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25));
  cursor: pointer;
}

#blocklyDiv .kbide-mutator-inline-color__reset {
  fill: #0c2246;
  stroke: rgba(255, 255, 255, 0.9);
  stroke-width: 1;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25));
  cursor: pointer;
}

#blocklyDiv .kbide-mutator-inline-color__reset-glyph {
  fill: none;
  stroke: #ffffff;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}

.mutator-color-panel__auto:hover {
  background: #15315f;
  border-color: #2e548d;
}

.mutator-color-panel__auto:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(109, 168, 245, 0.44),
    0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28);
}

.mutator-color-panel--inside .mutator-color-panel__card {
  border-radius: 8px;
  border-color: rgba(126, 168, 220, 0.42);
  box-shadow: 0 4px 10px rgba(8, 27, 58, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
}

.mutator-color-panel--gear-side .mutator-color-panel__card,
.mutator-color-panel--gear-side-left .mutator-color-panel__card {
  border-radius: 8px;
}

.mutator-color-panel--header-top .mutator-color-panel__card {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom-width: 0;
  background: #f6faff;
  box-shadow: 0 3px 8px rgba(8, 27, 58, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.94);
}

.mutator-color-panel--floating .mutator-color-panel__card {
  border-radius: 9px;
}

/* Mutator popup (opened from gear icon) — light theme */
#blocklyDiv .blocklyBubbleCanvas .blocklyMutatorBackground {
  fill: #f8fbff !important;
  stroke: rgba(126, 168, 220, 0.88) !important;
  stroke-width: 2px !important;
  filter: drop-shadow(0 8px 18px rgba(8, 27, 58, 0.2));
}
#blocklyDiv
  .blocklyBubbleCanvas
  .blocklyMutatorBackground
  ~ .blocklyBubbleArrow {
  fill: #f8fbff !important;
  stroke: rgba(126, 168, 220, 0.88) !important;
  stroke-width: 1.4px !important;
}
/* Left palette panel */
#blocklyDiv .blocklyBubbleCanvas .blocklyFlyoutBackground {
  fill: #edf4ff !important;
  fill-opacity: 1 !important;
}
/* Right workspace panel */
#blocklyDiv .blocklyBubbleCanvas .blocklyMainBackground {
  fill: #ffffff !important;
  fill-opacity: 1 !important;
}
#blocklyDiv .blocklyBubbleCanvas .blocklyScrollbarBackground {
  fill: rgba(106, 133, 171, 0.18) !important;
}
#blocklyDiv .blocklyBubbleCanvas .blocklyScrollbarHandle {
  fill: rgba(68, 92, 132, 0.42) !important;
}

/* Mutator popup — dark theme */
.kbide-dark-page #blocklyDiv .blocklyBubbleCanvas .blocklyMutatorBackground {
  fill: #1e2535 !important;
  stroke: rgba(72, 108, 172, 0.7) !important;
  stroke-width: 1.5px !important;
  filter: drop-shadow(0 8px 24px rgba(0, 0, 0, 0.55));
}
.kbide-dark-page
  #blocklyDiv
  .blocklyBubbleCanvas
  .blocklyMutatorBackground
  ~ .blocklyBubbleArrow {
  fill: #1e2535 !important;
  stroke: rgba(72, 108, 172, 0.7) !important;
  stroke-width: 1.2px !important;
}
/* Left palette panel — deepest dark */
.kbide-dark-page #blocklyDiv .blocklyBubbleCanvas .blocklyFlyoutBackground {
  fill: #161c2b !important;
  fill-opacity: 1 !important;
}
/* Right workspace panel — slightly lighter */
.kbide-dark-page #blocklyDiv .blocklyBubbleCanvas .blocklyMainBackground {
  fill: #202b40 !important;
  fill-opacity: 1 !important;
}
.kbide-dark-page #blocklyDiv .blocklyBubbleCanvas .blocklyScrollbarBackground {
  fill: rgba(255, 255, 255, 0.07) !important;
}
.kbide-dark-page #blocklyDiv .blocklyBubbleCanvas .blocklyScrollbarHandle {
  fill: rgba(130, 155, 205, 0.38) !important;
}

/* Hide horizontal scrollbar of main workspace (user requested). */
#blocklyDiv .blocklyMainWorkspaceScrollbar.blocklyScrollbarHorizontal {
  display: none !important;
}

/* Hide vertical scrollbar of main workspace (user requested). */
#blocklyDiv .blocklyMainWorkspaceScrollbar.blocklyScrollbarVertical {
  display: none !important;
}

.block-search-results {
  max-height: 360px;
  overflow-y: auto;
  overflow-x: auto;
  border: 1px solid rgba(126, 166, 214, 0.42);
  border-radius: 10px;
  background: linear-gradient(180deg, #edf4ff 0%, #e6eefc 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72),
    0 6px 14px rgba(3, 16, 40, 0.18);
  scrollbar-width: thin;
  scrollbar-color: #a7b8d3 rgba(255, 255, 255, 0.34);
}

.block-search-results.block-search-results-empty {
  border: 1px solid rgba(167, 196, 236, 0.68) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 4px 10px rgba(12, 34, 70, 0.12) !important;
  background: #ffffff !important;
  padding: 0 !important;
  margin: 0 !important;
}

.block-search-results.block-search-results-empty .v-list__tile {
  margin: 0 !important;
  border: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
}

.block-search-results::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.block-search-results::-webkit-scrollbar-track {
  background: transparent;
}

.block-search-results::-webkit-scrollbar-thumb {
  background: #bdbdbd;
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}

.block-search-results::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}

.block-search-results .v-list__tile {
  height: auto !important;
  min-height: 52px !important;
  align-items: flex-start !important;
  margin: 6px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(162, 189, 228, 0.52);
  box-shadow: 0 1px 2px rgba(10, 30, 64, 0.08);
  padding-top: 8px;
  padding-bottom: 8px;
  transition: background-color 120ms ease, box-shadow 120ms ease,
    border-color 120ms ease;
}

.block-search-results .v-list__tile:hover {
  background: rgba(255, 255, 255, 0.97);
  border-color: rgba(128, 171, 226, 0.82);
  box-shadow: 0 4px 10px rgba(26, 62, 110, 0.14),
    inset 0 0 0 1px rgba(184, 211, 247, 0.45);
}

.block-search-results .block-search-empty-tile {
  min-height: 64px !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 8px 12px !important;
  margin: 6px 8px !important;
  border-radius: 8px !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

.block-search-results .block-search-empty-tile:hover {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

.block-search-results .block-search-empty-tile .v-list__tile__content {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  margin: 0 !important;
}

.block-search-results .block-search-empty-tile .v-list__tile__title {
  text-align: center !important;
  width: 100% !important;
  line-height: 1.35 !important;
  transform: translateY(2px);
}

.block-search-results .block-search-no-results-tile {
  min-height: 64px !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 8px 12px !important;
  margin: 6px 8px !important;
  border-radius: 8px !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

.block-search-results .block-search-no-results-tile .v-list__tile__content {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  margin: 0 !important;
}

.block-search-results .block-search-no-results-tile .v-list__tile__title {
  text-align: center !important;
  width: 100% !important;
  line-height: 1.35 !important;
}

.block-search-results .block-search-no-results-tile:hover {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

.block-search-results .v-list__tile__content {
  height: auto !important;
  overflow: visible !important;
}

.block-search-results .v-list__tile__title {
  color: #162d54 !important;
  font-weight: 600;
}

.block-search-results .v-list__tile__sub-title {
  color: #3f5a84 !important;
  overflow: visible !important;
  text-overflow: clip !important;
  white-space: normal !important;
}

.block-search-preview-row {
  display: block;
  width: 100%;
  margin-top: 2px;
  margin-bottom: 2px;
  line-height: 1;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  padding-bottom: 2px;
  scrollbar-width: thin;
  scrollbar-color: #bdbdbd transparent;
}

.block-search-preview-row::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.block-search-preview-row::-webkit-scrollbar-track {
  background: transparent;
}

.block-search-preview-row::-webkit-scrollbar-thumb {
  background: #bdbdbd;
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}

.block-search-preview-row::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}

.block-search-preview-svg {
  display: block;
  max-width: 100%;
  overflow: hidden;
  vertical-align: top;
}

.block-search-preview-svg svg {
  display: block;
  max-width: 100%;
  height: auto;
}

.block-search-preview-fallback {
  display: inline-block;
  font-size: 12px;
  line-height: 1.2;
  color: #374151;
}

.kbide-theme-dialog .v-card {
  background: #ffffff !important;
  border: 1px solid rgba(126, 168, 220, 0.34);
  border-radius: 12px !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  color: #1f2937 !important;
}

.kbide-theme-dialog .v-card__title,
.kbide-theme-dialog .v-card__text,
.kbide-theme-dialog .v-card__actions {
  background: transparent !important;
}

.kbide-theme-dialog .v-card .headline {
  color: #162d54 !important;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.kbide-theme-dialog .v-divider {
  border-color: rgba(153, 188, 230, 0.28) !important;
}

.block-search-dialog .v-card {
  background: linear-gradient(180deg, #111b2c 0%, #0f1826 100%) !important;
  border: 1px solid rgba(95, 127, 174, 0.42);
  border-radius: 12px !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  color: #d9e7ff !important;
}

.block-search-dialog .v-card__title,
.block-search-dialog .v-card__text,
.block-search-dialog .v-card__actions {
  background: transparent !important;
}

.block-search-dialog .v-card .headline {
  color: #e8f1ff !important;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.block-search-dialog .v-divider {
  border-color: rgba(95, 127, 174, 0.38) !important;
}

.block-search-dialog .v-text-field .v-label {
  display: none !important;
}

.block-search-dialog .block-search-input {
  margin-top: -4px !important;
}

.block-search-dialog .v-text-field input {
  color: #e8f1ff !important;
  caret-color: #e8f1ff !important;
}

.block-search-dialog .v-text-field input::placeholder {
  color: #9eb6dc !important;
  opacity: 1 !important;
}

.block-search-dialog .v-text-field .v-input__slot {
  background: #16243a !important;
  border: 1px solid rgba(95, 127, 174, 0.5) !important;
  border-radius: 10px !important;
  min-height: 42px !important;
  padding: 0 10px !important;
  transition: background-color 120ms ease, border-color 120ms ease,
    box-shadow 120ms ease;
}

.block-search-dialog .v-text-field .v-input__slot::before,
.block-search-dialog .v-text-field .v-input__slot::after {
  display: none !important;
}

.block-search-dialog .v-text-field:hover .v-input__slot {
  background: #1b2d46 !important;
  border-color: rgba(126, 160, 212, 0.75) !important;
}

.block-search-dialog .v-text-field.v-input--is-focused .v-input__slot {
  background: #1b2d46 !important;
  border-color: #6ba8ff !important;
  box-shadow: 0 0 0 2px rgba(107, 168, 255, 0.24) !important;
}

.block-search-dialog .block-search-input .v-input__prepend-outer,
.block-search-dialog .block-search-input .v-input__append-outer,
.block-search-dialog .block-search-input .v-input__prepend-inner,
.block-search-dialog .block-search-input .v-input__append-inner {
  margin-top: 0 !important;
  align-self: center !important;
  display: flex !important;
  align-items: center !important;
}

.block-search-dialog .v-text-field .v-input__prepend-inner .v-icon,
.block-search-dialog .v-text-field .v-input__append-inner .v-icon,
.block-search-dialog .v-text-field .v-input__prepend-outer .v-icon,
.block-search-dialog .v-text-field .v-input__append-outer .v-icon {
  color: #9eb6dc !important;
  margin-top: 0 !important;
  opacity: 1 !important;
}

.block-search-dialog .block-search-input .v-input__prepend-outer .v-icon,
.block-search-dialog .block-search-input .v-input__prepend-inner .v-icon {
  transform: translateY(-7px);
}

.block-search-dialog .v-card__actions .v-btn {
  color: #e8f1ff !important;
}

.block-search-dialog .v-card__actions .block-search-close-btn {
  min-width: 96px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.28);
  color: #ffffff !important;
  font-weight: 800 !important;
  letter-spacing: 0.4px !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35) !important;
  opacity: 1 !important;
}

.block-search-dialog .v-card__actions .block-search-close-btn:hover {
  background: #1a457b !important;
  border-color: #3c72b3 !important;
}

.block-search-dialog .v-card__actions .block-search-close-btn:focus {
  box-shadow: 0 0 0 2px rgba(107, 168, 255, 0.3),
    0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28) !important;
}

.block-search-dialog .block-search-results {
  border: 1px solid rgba(95, 127, 174, 0.42) !important;
  background: linear-gradient(180deg, #121f33 0%, #101a2b 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 6px 14px rgba(3, 16, 40, 0.26) !important;
  scrollbar-color: #4f668d rgba(8, 18, 34, 0.35) !important;
}

.block-search-dialog .block-search-results.block-search-results-empty {
  border: 1px solid rgba(95, 127, 174, 0.42) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 4px 10px rgba(3, 12, 26, 0.35) !important;
  background: #121f33 !important;
}

.block-search-dialog .block-search-results .v-list__tile {
  background: rgba(24, 39, 62, 0.92) !important;
  border: 1px solid rgba(91, 121, 167, 0.5) !important;
  box-shadow: 0 1px 2px rgba(3, 12, 26, 0.32) !important;
}

.block-search-dialog .block-search-results .v-list__tile:hover {
  background: rgba(30, 50, 79, 0.97) !important;
  border-color: rgba(107, 168, 255, 0.5) !important;
  box-shadow: 0 4px 12px rgba(3, 12, 26, 0.42),
    inset 0 0 0 1px rgba(107, 168, 255, 0.24) !important;
}

.block-search-dialog .block-search-results .v-list__tile__title {
  color: #e8f1ff !important;
}

.block-search-dialog .block-search-results .v-list__tile__sub-title {
  color: #9eb6dc !important;
}

.block-search-dialog .block-search-preview-fallback {
  color: #c7d9f4 !important;
}

.block-search-dialog .block-search-results::-webkit-scrollbar-thumb,
.block-search-dialog .block-search-preview-row::-webkit-scrollbar-thumb {
  background: #4f668d !important;
}

/* Setup board dialog style (same tone as Search Box Code / Mode dialog). */
.setup-board-dialog {
  border-radius: 12px !important;
  overflow: hidden !important;
}

.setup-board-dialog .setup-board-card {
  background: #ffffff !important;
  border: 1px solid rgba(126, 168, 220, 0.34) !important;
  border-radius: 12px !important;
  min-height: 0 !important;
  height: auto !important;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  color: #1f2937 !important;
}

.setup-board-dialog .setup-board-title {
  min-height: 58px;
  padding: 16px 20px 12px 20px;
}

.setup-board-dialog .setup-board-title .headline {
  color: #162d54 !important;
  font-size: 24px !important;
  line-height: 32px !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px !important;
}

.setup-board-dialog .v-divider {
  border-color: rgba(153, 188, 230, 0.28) !important;
}

.setup-board-dialog .setup-board-body {
  color: #223a62 !important;
  padding-top: 10px !important;
  padding-bottom: 4px !important;
}

.setup-board-dialog .v-card__text {
  padding: 10px 16px 4px !important;
}

.setup-board-dialog .v-card__text .container,
.setup-board-dialog .v-card__text .container.grid-list-md {
  padding: 0 !important;
}

.setup-board-dialog .v-card__text .layout {
  margin: 0 !important;
}

.setup-board-dialog .v-card__text .v-subheader {
  min-height: 20px !important;
  height: auto !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}

.setup-board-dialog .setup-board-subheader {
  color: #37507a !important;
  font-weight: 700 !important;
}

.setup-board-dialog .setup-board-field .v-input__slot,
.setup-board-dialog .v-combobox .v-input__slot {
  background: #f2f6fc !important;
  border: 1px solid rgba(167, 196, 236, 0.7) !important;
  border-radius: 10px !important;
  min-height: 42px !important;
  padding: 0 10px !important;
  margin-top: 12px !important;
}

.setup-board-dialog .setup-board-field .v-input__slot::before,
.setup-board-dialog .setup-board-field .v-input__slot::after,
.setup-board-dialog .v-combobox .v-input__slot::before,
.setup-board-dialog .v-combobox .v-input__slot::after {
  display: none !important;
}

.setup-board-dialog .setup-board-field .v-label,
.setup-board-dialog .v-combobox .v-label {
  color: #4b628a !important;
  top: -22px !important;
  left: 0 !important;
  transform: none !important;
  transform-origin: left top !important;
  font-size: 13px !important;
  line-height: 1.2 !important;
  opacity: 1 !important;
  pointer-events: none !important;
}

/* Fallback to force both inputs (including baudrate field) into the same layout/style. */
.setup-board-dialog .v-card__text .v-input {
  flex: 1 1 0 !important;
}

.setup-board-dialog .v-card__text .v-input .v-input__slot {
  background: #f2f6fc !important;
  border: 1px solid rgba(167, 196, 236, 0.7) !important;
  border-radius: 10px !important;
  min-height: 42px !important;
  padding: 0 10px !important;
  margin-top: 12px !important;
}

.setup-board-dialog .v-card__text .v-input .v-input__slot::before,
.setup-board-dialog .v-card__text .v-input .v-input__slot::after {
  display: none !important;
}

.setup-board-dialog .v-card__text .v-input .v-label {
  color: #4b628a !important;
  top: -22px !important;
  left: 0 !important;
  transform: none !important;
  transform-origin: left top !important;
  font-size: 13px !important;
  line-height: 1.2 !important;
  opacity: 1 !important;
  pointer-events: none !important;
}

.setup-board-dialog .setup-board-field.v-input--is-focused .v-input__slot,
.setup-board-dialog .v-combobox.v-input--is-focused .v-input__slot {
  background: #ffffff !important;
  border-color: #9dc9ff !important;
  box-shadow: 0 0 0 2px rgba(123, 177, 245, 0.24) !important;
}

/* Fine alignment: nudge right-side baudrate field slightly down. */
.setup-board-dialog .setup-board-fields > .v-input:last-child,
.setup-board-dialog .v-card__text .d-flex > .v-input:last-child {
  transform: translateY(2px);
}

/* Keep the right-side label visually centered after nudging the field. */
.setup-board-dialog .setup-board-fields > .v-input:last-child .v-label,
.setup-board-dialog .v-card__text .d-flex > .v-input:last-child .v-label {
  top: -22px !important;
}

.setup-board-dialog .setup-board-actions,
.setup-board-dialog .v-card__actions {
  padding: 6px 12px 10px !important;
  margin-top: 0 !important;
}

.setup-board-dialog .setup-board-close-btn,
.setup-board-dialog .v-card__actions .v-btn {
  min-width: 96px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.28) !important;
  color: #ffffff !important;
  font-weight: 800 !important;
  letter-spacing: 0.4px !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35) !important;
  text-transform: uppercase !important;
  opacity: 1 !important;
}

.setup-board-dialog .setup-board-close-btn:hover,
.setup-board-dialog .v-card__actions .v-btn:hover {
  background: #15315f !important;
  border-color: #2e548d !important;
}

/* Compile dialog action buttons: force same tone as Search Box Code close button. */
.v-dialog .compile-dialog-btn.v-btn {
  min-width: 122px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.28) !important;
  color: #ffffff !important;
  font-weight: 800 !important;
  letter-spacing: 0.4px !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35) !important;
  text-transform: uppercase !important;
  opacity: 1 !important;
}

/* RECOMPILE button (primary) should use green theme. */
.v-dialog .compile-dialog-btn.compile-dialog-btn--primary.v-btn {
  background: #22a652 !important;
  border-color: #1b8a44 !important;
}

/* Compile dialog typography: align with Select programming mode title style. */
.v-dialog .compile-dialog-card .compile-dialog-title .headline {
  color: #162d54 !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px !important;
  font-size: 24px !important;
  line-height: 32px !important;
  margin: 0 !important;
}

.v-dialog .compile-dialog-card .compile-dialog-body {
  color: #223a62 !important;
  font-family: inherit !important;
}

.v-dialog .compile-dialog-card .compile-dialog-body .v-stepper__label {
  color: #223a62 !important;
  font-weight: 600 !important;
  letter-spacing: 0.1px !important;
  font-family: inherit !important;
}

.v-dialog .compile-dialog-card .compile-dialog-body .v-stepper__content,
.v-dialog .compile-dialog-card .compile-dialog-body .caption {
  color: #6b7280 !important;
  font-weight: 500 !important;
  font-family: inherit !important;
}

.v-dialog .compile-dialog-card .compile-dialog-btn .v-btn__content {
  font-family: inherit !important;
}

.v-dialog .compile-dialog-btn.v-btn:hover {
  background: #15315f !important;
  border-color: #2e548d !important;
}

.v-dialog .compile-dialog-btn.compile-dialog-btn--primary.v-btn:hover {
  background: #1f964a !important;
  border-color: #18793c !important;
}

.v-dialog .compile-dialog-btn.v-btn:focus {
  box-shadow: 0 0 0 2px rgba(109, 168, 245, 0.44),
    0 1px 0 rgba(255, 255, 255, 0.12) inset, 0 3px 10px rgba(8, 27, 58, 0.28) !important;
}

.v-dialog .compile-dialog-btn.v-btn.v-btn--disabled {
  background: #c7d0dd !important;
  border: 1px solid #b8c2cf !important;
  color: #7a8799 !important;
  box-shadow: none !important;
  text-shadow: none !important;
  opacity: 1 !important;
}

.v-dialog .compile-dialog-btn.v-btn.v-btn--disabled .v-btn__content {
  color: #7a8799 !important;
  opacity: 1 !important;
  text-shadow: none !important;
}

/* Compile dialog container/card corner radius */
.v-dialog:has(.compile-dialog-card) {
  border-radius: 14px !important;
  overflow: hidden !important;
}

.v-dialog:has(.compile-dialog-card) .compile-dialog-card,
.v-dialog:has(.compile-dialog-card) .v-card {
  border-radius: 14px !important;
  overflow: hidden !important;
}

.v-dialog .compile-dialog-card {
  border-radius: 14px !important;
  overflow: hidden !important;
}

/* Compile success check icon color */
.v-dialog .compile-dialog-success-icon {
  color: #0c2246 !important;
  filter: drop-shadow(0 2px 6px rgba(12, 34, 70, 0.28)) !important;
}

.kbide-dark-page .block-search-dialog .v-card {
  background: linear-gradient(180deg, #111b2c 0%, #0f1826 100%) !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card {
  background: #ffffff !important;
}

.kbide-dark-page .block-search-dialog .block-search-results {
  background: linear-gradient(180deg, #121f33 0%, #101a2b 100%) !important;
}

.kbide-dark-page .block-search-results .v-list__tile__title {
  color: #e8f1ff !important;
}

.kbide-dark-page .block-search-results .v-list__tile__sub-title {
  color: #9eb6dc !important;
}

.kbide-dark-page .block-search-preview-fallback {
  color: #c7d9f4 !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-card,
.kbide-dark-page .setup-board-dialog .v-card {
  background: linear-gradient(180deg, #111b2c 0%, #0f1826 100%) !important;
  border: 1px solid rgba(95, 127, 174, 0.42) !important;
  color: #d9e7ff !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-title .headline,
.kbide-dark-page .setup-board-dialog .v-card__title {
  color: #e8f1ff !important;
}

.kbide-dark-page .setup-board-dialog .v-divider {
  border-color: rgba(95, 127, 174, 0.38) !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-body,
.kbide-dark-page .setup-board-dialog .v-card__text,
.kbide-dark-page .setup-board-dialog .setup-board-subheader {
  color: #b8cdee !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-field .v-input__slot,
.kbide-dark-page .setup-board-dialog .v-combobox .v-input__slot,
.kbide-dark-page .setup-board-dialog .v-card__text .v-input .v-input__slot {
  background: #16243a !important;
  border: 1px solid rgba(95, 127, 174, 0.5) !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-field .v-input__slot input,
.kbide-dark-page .setup-board-dialog .v-combobox .v-input__slot input,
.kbide-dark-page .setup-board-dialog .v-card__text .v-input .v-input__slot input,
.kbide-dark-page .setup-board-dialog .v-select__selection {
  color: #e8f1ff !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-field .v-label,
.kbide-dark-page .setup-board-dialog .v-combobox .v-label,
.kbide-dark-page .setup-board-dialog .v-card__text .v-input .v-label {
  color: #9eb6dc !important;
}

.kbide-dark-page .setup-board-dialog .v-input__icon .v-icon {
  color: #9eb6dc !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-field.v-input--is-focused .v-input__slot,
.kbide-dark-page .setup-board-dialog .v-combobox.v-input--is-focused .v-input__slot,
.kbide-dark-page .setup-board-dialog .v-card__text .v-input.v-input--is-focused .v-input__slot {
  background: #1b2d46 !important;
  border-color: #6ba8ff !important;
  box-shadow: 0 0 0 2px rgba(107, 168, 255, 0.24) !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-close-btn,
.kbide-dark-page .setup-board-dialog .v-card__actions .v-btn {
  background: #113360 !important;
  border-color: #2b5d97 !important;
}

.kbide-dark-page .setup-board-dialog .setup-board-close-btn:hover,
.kbide-dark-page .setup-board-dialog .v-card__actions .v-btn:hover {
  background: #1a457b !important;
  border-color: #3c72b3 !important;
}

/* Setup board dropdown menu (COM port / baudrate) in dark mode. */
body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active {
  background: #121f33 !important;
  border: 1px solid rgba(95, 127, 174, 0.46) !important;
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.58) !important;
}

body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list {
  background: #121f33 !important;
  color: #e8f1ff !important;
  padding: 4px !important;
}

body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile {
  border-radius: 8px !important;
}

body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile__title,
body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile__sub-title {
  color: #e8f1ff !important;
}

body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile:hover {
  background: rgba(107, 168, 255, 0.18) !important;
}

body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile--active,
body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile.v-list__tile--link.theme--light.primary--text {
  background: rgba(107, 168, 255, 0.24) !important;
}

body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .v-list__tile--active
  .v-list__tile__title,
body.kbide-dark-page:has(.setup-board-dialog.v-dialog__content--active)
  .v-menu__content.menuable__content__active
  .primary--text {
  color: #b9d6ff !important;
}

/* Fallback for runtimes where :has() is not supported. */
.kbide-dark-page .v-menu__content.menuable__content__active {
  background: #121f33 !important;
  border: 1px solid rgba(95, 127, 174, 0.46) !important;
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.58) !important;
}

.kbide-dark-page .v-menu__content.menuable__content__active .v-list,
.kbide-dark-page .v-menu__content.menuable__content__active .theme--light.v-list {
  background: #121f33 !important;
  color: #e8f1ff !important;
}

.kbide-dark-page .v-menu__content.menuable__content__active .v-list__tile,
.kbide-dark-page .v-menu__content.menuable__content__active .theme--light.v-list .v-list__tile {
  border-radius: 8px !important;
}

.kbide-dark-page .v-menu__content.menuable__content__active .v-list__tile__title,
.kbide-dark-page .v-menu__content.menuable__content__active .v-list__tile__sub-title,
.kbide-dark-page .v-menu__content.menuable__content__active .theme--light.v-list .v-list__tile__title,
.kbide-dark-page .v-menu__content.menuable__content__active .theme--light.v-list .v-list__tile__sub-title {
  color: #e8f1ff !important;
}

.kbide-dark-page .v-menu__content.menuable__content__active .v-list__tile:hover,
.kbide-dark-page .v-menu__content.menuable__content__active .theme--light.v-list .v-list__tile:hover {
  background: rgba(107, 168, 255, 0.18) !important;
}

.kbide-dark-page .v-menu__content.menuable__content__active .v-list__tile--active,
.kbide-dark-page .v-menu__content.menuable__content__active .primary--text {
  color: #b9d6ff !important;
}

.kbide-dark-page
  .block-search-dialog
  .v-text-field
  .v-input__prepend-inner
  .v-icon,
.kbide-dark-page
  .block-search-dialog
  .v-text-field
  .v-input__append-inner
  .v-icon,
.kbide-dark-page
  .block-search-dialog
  .v-text-field
  .v-input__prepend-outer
  .v-icon,
.kbide-dark-page
  .block-search-dialog
  .v-text-field
  .v-input__append-outer
  .v-icon {
  color: #9eb6dc !important;
  opacity: 1 !important;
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

/* ===== Dark mode: Compile Program dialog ===== */
.kbide-dark-page .v-dialog:has(.compile-dialog-card),
.kbide-dark-page .v-dialog .compile-dialog-card,
.kbide-dark-page .v-dialog:has(.compile-dialog-card) .v-card {
  background: #101721 !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  color: #d8e3f4 !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .compile-dialog-title .headline {
  color: #e8f0ff !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .compile-dialog-body {
  color: #c0d0e8 !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .compile-dialog-body .v-stepper__label {
  color: #c0d0e8 !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .compile-dialog-body .v-stepper__content,
.kbide-dark-page .v-dialog .compile-dialog-card .compile-dialog-body .caption {
  color: #8aafd4 !important;
}

/* Stepper line/step background */
.kbide-dark-page .v-dialog .compile-dialog-card .v-stepper {
  background: transparent !important;
  box-shadow: none !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .v-stepper__step__step {
  background: #1e50a0 !important;
  border-color: #2563c8 !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .v-stepper__step--complete .v-stepper__step__step {
  background: #1a7a42 !important;
  border-color: #1f964a !important;
}

.kbide-dark-page .v-dialog .compile-dialog-card .v-divider {
  border-color: rgba(87, 117, 161, 0.25) !important;
}

/* Success icon */
.kbide-dark-page .v-dialog .compile-dialog-success-icon {
  color: #7ab2e8 !important;
  filter: drop-shadow(0 2px 8px rgba(100, 160, 240, 0.35)) !important;
}

/* RECOMPILE button (green) */
.kbide-dark-page .v-dialog .compile-dialog-btn.compile-dialog-btn--primary.v-btn {
  background: #1a7a42 !important;
  background-color: #1a7a42 !important;
  border-color: #22a652 !important;
}

.kbide-dark-page .v-dialog .compile-dialog-btn.compile-dialog-btn--primary.v-btn:hover {
  background: #1f964a !important;
  background-color: #1f964a !important;
}

/* CLOSE button */
.kbide-dark-page .v-dialog .compile-dialog-btn.v-btn:not(.compile-dialog-btn--primary) {
  background: #1a2845 !important;
  background-color: #1a2845 !important;
  border-color: rgba(87, 117, 161, 0.4) !important;
  color: #c8daf4 !important;
}

.kbide-dark-page .v-dialog .compile-dialog-btn.v-btn:not(.compile-dialog-btn--primary):hover {
  background: #243252 !important;
  background-color: #243252 !important;
}

/* Disabled button */
.kbide-dark-page .v-dialog .compile-dialog-btn.v-btn.v-btn--disabled {
  background: #1a2033 !important;
  background-color: #1a2033 !important;
  border-color: rgba(87, 117, 161, 0.2) !important;
  color: #4a6080 !important;
}

/* =====================================================
   Dark mode — kbide-theme-dialog (variable, file, actions dialogs)
   ===================================================== */
.kbide-dark-page .kbide-theme-dialog .v-card {
  background: #1e2d4a !important;
  background-color: #1e2d4a !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-card__title,
.kbide-dark-page .kbide-theme-dialog .v-card .headline {
  color: #e8f0ff !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-card__text {
  color: #c8daf4 !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-divider {
  border-color: rgba(87, 117, 161, 0.3) !important;
}

/* Text field — input, label, underline, counter, hint */
.kbide-dark-page .kbide-theme-dialog .v-card .v-text-field input {
  color: #e8f0ff !important;
  caret-color: #7ab2e8 !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-label {
  color: #8aafd4 !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-input__slot::before {
  border-color: rgba(100, 140, 200, 0.45) !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-input__slot::after {
  border-color: #7ab2e8 !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-counter,
.kbide-dark-page .kbide-theme-dialog .v-card .v-messages__message {
  color: #8aafd4 !important;
}

/* Clear icon inside text field */
.kbide-dark-page .kbide-theme-dialog .v-card .v-input__icon--clear .v-icon {
  color: #8aafd4 !important;
}

/* Flat action buttons (Close / Save) */
.kbide-dark-page .kbide-theme-dialog .v-card .v-btn.v-btn--flat {
  color: #7ab2e8 !important;
}

.kbide-dark-page .kbide-theme-dialog .v-card .v-btn.v-btn--flat.v-btn--disabled {
  color: #3d5575 !important;
}
</style>
