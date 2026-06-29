<template>
  <div>
  <!-- Ollama setup wizard -->
  <ollama-setup-dialog v-model="showWizard" @ready="onWizardReady" />

  <!-- trigger button (always visible) -->
  <button v-if="!visible" class="ai-trigger-btn" @click="openForTest" title="AI อธิบาย Error">
    <span class="ai-trigger-btn__icon">🤖</span>
  </button>

  <div v-if="visible" class="ai-panel" :class="{ 'ai-panel--dark': isDark }">
    <!-- Header -->
    <div class="ai-panel__header">
      <div class="ai-panel__tabs">
        <button
          class="ai-panel__tab"
          :class="{ 'ai-panel__tab--active': activeTab === 'error' }"
          @click="activeTab = 'error'"
        >อธิบาย Error</button>
        <button
          class="ai-panel__tab"
          :class="{ 'ai-panel__tab--active': activeTab === 'suggest' }"
          @click="activeTab = 'suggest'"
        >แนะนำ Block</button>
      </div>
      <div class="ai-panel__actions">
        <v-btn icon small flat @click="showSettings = !showSettings" title="ตั้งค่า AI">
          <v-icon small>settings</v-icon>
        </v-btn>
        <v-btn icon small flat @click="dismiss" title="ปิด">
          <v-icon small>close</v-icon>
        </v-btn>
      </div>
    </div>

    <!-- Settings panel -->
    <div v-if="showSettings" class="ai-panel__settings">
      <div class="ai-panel__settings-row">
        <label class="ai-panel__label">Ollama Model</label>
        <input class="ai-panel__input" v-model="ollamaModel" placeholder="llama3.2" @change="saveOllamaModel" />
      </div>
      <div class="ai-panel__settings-row">
        <label class="ai-panel__label">Gemini API Key <small>(fallback)</small></label>
        <input class="ai-panel__input" v-model="geminiKey" type="password" placeholder="AIza..." @change="saveGeminiKey" />
      </div>
      <div class="ai-panel__settings-hint">
        ติดตั้ง <strong>Ollama</strong> และ pull model เพื่อใช้งานออฟไลน์ฟรี<br>
        หรือใส่ <strong>Gemini API Key</strong> (ฟรี 1,500 req/วัน)
      </div>
      <v-btn small flat block class="ai-panel__test-btn" @click="runTest">
        <v-icon small left>bug_report</v-icon>ทดสอบ AI (จำลอง error)
      </v-btn>
      <v-btn small flat block class="ai-panel__test-btn" @click="openWizard">
        <v-icon small left>settings</v-icon>ตั้งค่า Ollama (Wizard)
      </v-btn>
    </div>

    <!-- Body: Error tab -->
    <div v-if="activeTab === 'error'" class="ai-panel__body">
      <div v-if="loading" class="ai-panel__loading">
        <v-progress-circular indeterminate size="20" width="2" color="primary" />
        <span class="ai-panel__loading-text">กำลังวิเคราะห์...<br><small>รอบแรกอาจช้า 30–60 วิ</small></span>
      </div>
      <div v-else-if="noAI" class="ai-panel__no-ai">
        <v-icon small color="warning">warning</v-icon>
        ยังไม่ได้ตั้งค่า AI<br>
        <a class="ai-panel__link" @click="openWizard">ตั้งค่า Ollama →</a>
        <span style="color:#94a3b8;font-size:11px;margin:0 4px">หรือ</span>
        <a class="ai-panel__link" @click="showSettings = true">ใส่ Gemini Key →</a>
      </div>
      <div v-else-if="aiError" class="ai-panel__error-msg">
        <v-icon small color="error">error_outline</v-icon>
        วิเคราะห์ไม่สำเร็จ: {{ aiError }}
      </div>
      <div v-else-if="result" class="ai-panel__result">
        <div class="ai-panel__result-text">{{ result.text }}</div>
        <div class="ai-panel__source">
          <v-icon x-small>check_circle</v-icon>
          {{ result.source }} · {{ result.model }}
        </div>
      </div>
      <div v-else class="ai-panel__idle">
        <v-icon small color="#64748b">info_outline</v-icon>
        จะแสดงคำอธิบายเมื่อ compile ไม่ผ่าน
      </div>
    </div>

    <!-- Body: Block Suggest tab -->
    <div v-if="activeTab === 'suggest'" class="ai-panel__body">
      <div class="ai-panel__suggest-input-wrap">
        <textarea
          class="ai-panel__suggest-input"
          v-model="suggestIntent"
          placeholder="อยากทำอะไร? เช่น อยากให้หุ่นยนต์หลบสิ่งกีดขวาง"
          rows="3"
          @keydown.enter.ctrl="askSuggest"
        ></textarea>
        <v-btn small color="primary" class="ai-panel__suggest-btn" @click="askSuggest" :disabled="suggestLoading || !suggestIntent.trim()">
          <v-icon small left>send</v-icon>ถาม AI
        </v-btn>
      </div>
      <div v-if="suggestLoading" class="ai-panel__loading">
        <v-progress-circular indeterminate size="20" width="2" color="primary" />
        <span class="ai-panel__loading-text">กำลังคิด...</span>
      </div>
      <div v-else-if="suggestNoAI" class="ai-panel__no-ai">
        <v-icon small color="warning">warning</v-icon>
        ยังไม่ได้ตั้งค่า AI<br>
        <a class="ai-panel__link" @click="openWizard">ตั้งค่า Ollama →</a>
      </div>
      <div v-else-if="suggestError" class="ai-panel__error-msg">
        <v-icon small color="error">error_outline</v-icon>
        {{ suggestError }}
      </div>
      <div v-else-if="suggestResult" class="ai-panel__result">
        <!-- Block visualization: Setup + Loop containers -->
        <div v-if="suggestSteps" class="ai-vis">
          <div v-if="suggestSteps.setup.length" class="ai-vis__container">
            <div class="ai-vis__header ai-vis__header--setup">⚙ Setup</div>
            <div class="ai-vis__inner">
              <div v-for="(step, i) in suggestSteps.setup" :key="'s'+i"
                   class="ai-vis__block"
                   :style="{ background: getCatColor(step.cat) }">
                <span class="ai-vis__block-name">{{ step.name }}</span>
                <span class="ai-vis__block-cat">{{ step.cat }}</span>
              </div>
            </div>
          </div>
          <div v-if="suggestSteps.loop.length" class="ai-vis__container">
            <div class="ai-vis__header ai-vis__header--loop">↺ Loop</div>
            <div class="ai-vis__inner">
              <div v-for="(step, i) in suggestSteps.loop" :key="'l'+i"
                   class="ai-vis__block"
                   :style="{ background: getCatColor(step.cat) }">
                <span class="ai-vis__block-name">{{ step.name }}</span>
                <span class="ai-vis__block-cat">{{ step.cat }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="ai-panel__suggest-explain">{{ suggestResult.text }}</div>
        <div class="ai-panel__source">
          <v-icon x-small>check_circle</v-icon>
          {{ suggestResult.source }} · {{ suggestResult.model }}
        </div>
      </div>
    </div>
  </div>
  </div>
</template>

<script>
import aiExplain from '@/engine/utils/ai-explain';
import OllamaSetupDialog from '@/engine/components/OllamaSetupDialog';

export default {
  name: 'AiExplainPanel',
  components: { OllamaSetupDialog },
  data() {
    return {
      visible: false,
      activeTab: 'suggest',
      // error tab
      loading: false,
      noAI: false,
      aiError: null,
      result: null,
      // suggest tab
      suggestIntent: '',
      suggestLoading: false,
      suggestNoAI: false,
      suggestError: null,
      suggestResult: null,
      // shared
      showSettings: false,
      showWizard: false,
      geminiKey: aiExplain.getGeminiKey(),
      ollamaModel: aiExplain.getOllamaModel(),
    };
  },
  computed: {
    isDark() {
      return document.body.classList.contains('kbide-dark-page');
    },
    suggestSteps() {
      if (!this.suggestResult) return null;
      var lines = this.parseSuggestLines(this.suggestResult.text);
      var setup = lines.filter(function(l) { return l.type === 'step' && l.section === 'setup'; });
      var loop  = lines.filter(function(l) { return l.type === 'step' && l.section === 'loop'; });
      return (setup.length || loop.length) ? { setup: setup, loop: loop } : null;
    },
  },
  mounted() {
    Vue.prototype.$global.$on('compiler-error', this.onCompilerError);
    Vue.prototype.$global.$on('compile-begin', this.onCompileBegin);
  },
  beforeDestroy() {
    Vue.prototype.$global.$off('compiler-error', this.onCompilerError);
    Vue.prototype.$global.$off('compile-begin', this.onCompileBegin);
  },
  methods: {
    onCompileBegin() {
      this.result = null;
      this.aiError = null;
      this.noAI = false;
    },
    _getBlockDisplayName(block) {
      var parts = [];
      try {
        for (var i = 0; i < block.inputList.length; i++) {
          var row = block.inputList[i].fieldRow;
          for (var j = 0; j < row.length; j++) {
            var f = row[j];
            // FieldLabel: EDITABLE===false, has getText, is NOT a FieldImage
            // Note: do NOT require !f.name — named label fields must be included too
            if (f.EDITABLE === false && typeof f.getText === 'function' &&
                !f.getSrc && !f.src_) {
              var t = f.getText().trim();
              // guard against empty or suspiciously long values (not a label)
              if (t && t.length < 80) parts.push(t);
            }
          }
          if (parts.length) break;
        }
      } catch (e) {}
      var name = parts.join(' ').trim().replace(/[+:\s]+$/, '').trim();
      return name || block.type;
    },
    // Extract block display name by calling init() on a mock object — no real Workspace needed
    _getBlockDisplayNameFromType(type, Blk) {
      try {
        var def = Blk.Blocks && Blk.Blocks[type];
        if (!def || typeof def.init !== 'function') return null;
        var labels = [];
        var captured = false;
        function makeInput() {
          return {
            appendField: function(field) {
              if (captured) return this;
              if (typeof field === 'string') {
                var t = field.trim();
                if (t && t.length < 80) { labels.push(t); captured = true; }
              } else if (field && field.EDITABLE === false &&
                         typeof field.getText === 'function' &&
                         !field.getSrc && !field.src_) {
                var t = field.getText();
                if (t) t = String(t).trim();
                if (t && t.length < 80) { labels.push(t); captured = true; }
              }
              return this;
            },
            setAlign: function() { return this; },
            setCheck: function() { return this; },
            setShadowState: function() { return this; },
          };
        }
        var mock = {
          inputList: [],
          appendDummyInput:    function() { var i = makeInput(); this.inputList.push(i); return i; },
          appendValueInput:    function() { var i = makeInput(); this.inputList.push(i); return i; },
          appendStatementInput:function() { var i = makeInput(); this.inputList.push(i); return i; },
          setColour:           function() { return this; },
          setStyle:            function() { return this; },
          setTooltip:          function() { return this; },
          setHelpUrl:          function() { return this; },
          setOutput:           function() { return this; },
          setNextStatement:    function() { return this; },
          setPreviousStatement:function() { return this; },
          setInputsInline:     function() { return this; },
          setMutator:          function() { return this; },
          setOnChange:         function() { return this; },
          setEnabled:          function() { return this; },
          setEditable:         function() { return this; },
          setMovable:          function() { return this; },
          setDeletable:        function() { return this; },
          setShadow:           function() { return this; },
          getField:            function() { return null; },
          getFieldValue:       function() { return null; },
          setFieldValue:       function() { return this; },
          getInput:            function() { return makeInput(); },
          interpolateMsg:      function() { return this; },
          jsonInit: function(json) {
            if (json.message0 && !captured) {
              var parts = String(json.message0).split(/%\d+/);
              for (var pi = 0; pi < parts.length; pi++) {
                var p = parts[pi].trim();
                if (p && p.length < 80) { labels.push(p); captured = true; break; }
              }
            }
            return this;
          },
        };
        def.init.call(mock);
        if (!labels.length) return null;
        return labels[0].replace(/[+:\s]+$/, '').trim() || null;
      } catch (e) {
        return null;
      }
    },

    _getBlockContext() {
      try {
        var G = Vue.prototype.$global;
        var ws = G.editor && G.editor.workspace;
        if (!ws) return {};
        var self = this;
        var placed = ws.getAllBlocks(false)
          .map(function(b) { return self._getBlockDisplayName(b); })
          .filter(function(n, i, a) { return n && a.indexOf(n) === i; });

        var catNames = [];
        var typeToCat = {};
        var categories = {};
        var toolboxXml = ws.options && ws.options.languageTree;

        if (toolboxXml) {
          // Step 1: category names + type→category from XML (always reliable)
          var catEls = toolboxXml.querySelectorAll('category');
          for (var ci = 0; ci < catEls.length; ci++) {
            var cat = catEls[ci];
            var catName = cat.getAttribute('name');
            if (!catName) continue;
            if (catNames.indexOf(catName) === -1) catNames.push(catName);
            for (var k = 0; k < cat.childNodes.length; k++) {
              var node = cat.childNodes[k];
              if (node.nodeType !== 1 || (node.tagName || '').toLowerCase() !== 'block') continue;
              var bt = node.getAttribute('type');
              if (bt) typeToCat[bt] = catName;
            }
          }

          // Step 2: mock-init each block type to extract its display name label
          // G.editor.Blockly is the instance where board blocks are registered (Page.vue:2374)
          var Blk = G.editor && G.editor.Blockly;
          if (Blk) {
            var types = Object.keys(typeToCat);
            for (var ti = 0; ti < types.length; ti++) {
              var dname = self._getBlockDisplayNameFromType(types[ti], Blk);
              if (dname) {
                var cn = typeToCat[types[ti]];
                if (!categories[cn]) categories[cn] = [];
                if (categories[cn].indexOf(dname) === -1) categories[cn].push(dname);
              }
            }
            console.log('[AI] categories:', Object.keys(categories).map(function(k) {
              return k + '(' + (categories[k] ? categories[k].length : 0) + ')';
            }).join(', ') || '(empty)');
          }

          // Step 3: supplement from placed workspace blocks (real instances)
          try {
            var wsBlocks = ws.getAllBlocks(false);
            for (var wi = 0; wi < wsBlocks.length; wi++) {
              var wb = wsBlocks[wi];
              var wCat = typeToCat[wb.type];
              if (!wCat) continue;
              var wName = self._getBlockDisplayName(wb);
              if (!wName) continue;
              if (!categories[wCat]) categories[wCat] = [];
              if (categories[wCat].indexOf(wName) === -1) categories[wCat].push(wName);
            }
          } catch (we2) {}
        }

        return { blockNames: placed, categories: categories, categoryNames: catNames };
      } catch (e) {
        return {};
      }
    },
    async onCompilerError(errors) {
      if (!errors || (Array.isArray(errors) && !errors.length)) return;
      this.visible = true;
      this.activeTab = 'error';
      this.loading = true;
      this.noAI = false;
      this.aiError = null;
      this.result = null;
      this.showSettings = false;
      try {
        const res = await aiExplain.explain(errors, this._getBlockContext());
        if (!res) {
          this.noAI = true;
        } else {
          this.result = res;
        }
      } catch (e) {
        var msg = e.message || '';
        if (msg.toLowerCase().includes('abort') || msg.toLowerCase().includes('aborted')) {
          this.aiError = 'Ollama ใช้เวลานานเกินไป — ลองอีกครั้ง (รอบแรกต้องโหลด model เข้า RAM)';
        } else {
          this.aiError = msg || 'ไม่ทราบสาเหตุ';
        }
      } finally {
        this.loading = false;
      }
    },
    dismiss() {
      this.visible = false;
    },
    openForTest() {
      this.visible = true;
      this.showSettings = true;
      this.result = null;
      this.aiError = null;
      this.noAI = false;
      this.loading = false;
    },
    saveGeminiKey() {
      aiExplain.setGeminiKey(this.geminiKey);
    },
    saveOllamaModel() {
      aiExplain.setOllamaModel(this.ollamaModel);
    },
    openWizard() {
      this.showWizard = true;
    },
    onWizardReady(model) {
      aiExplain.setOllamaModel(model);
      this.ollamaModel = model;
      this.noAI = false;
    },
    runTest() {
      this.showSettings = false;
      this.onCompilerError([
        "user_app.cpp:12:5: error: 'motor' was not declared in this scope",
        "user_app.cpp:15:3: error: expected ';' before '}' token",
      ]);
    },
    getCatColor(cat) {
      var map = {
        'PID': '#8e24aa', 'Motor': '#388e3c', 'Time': '#e65100',
        'Display': '#1565c0', 'Music': '#c62828', 'Loops': '#e65100',
        'Logic': '#1976d2', 'Math': '#1565c0', 'Variables': '#e65100',
        'Text': '#2e7d32', 'Advanced': '#546e7a', 'Serial': '#6d4c41',
        'LineSonic': '#6a1b9a', 'BLE': '#1565c0',
      };
      return (cat && map[cat.trim()]) || '#546e7a';
    },
    parseSuggestLines(text) {
      if (!text) return [];
      var lines = text.split('\n');
      var result = [];
      var stepRe = /^([①②③④⑤⑥⑦⑧⑨])\s*"([^"]+)"\s*\[([^\]]+)\]/;
      var arrowRe = /^\s*↓\s*$/;
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var sm = line.match(stepRe);
        if (sm) {
          var parts = sm[3].split('/');
          var cat = parts[0].trim();
          var section = parts[1] ? parts[1].trim().toLowerCase() : '';
          result.push({ type: 'step', num: sm[1], name: sm[2], cat: cat, section: section });
        } else if (arrowRe.test(line)) {
          result.push({ type: 'arrow' });
        } else if (line.trim()) {
          result.push({ type: 'text', text: line.trim() });
        }
      }
      return result;
    },
    async askSuggest() {
      if (!this.suggestIntent.trim()) return;
      this.suggestLoading = true;
      this.suggestNoAI = false;
      this.suggestError = null;
      this.suggestResult = null;
      try {
        var G = Vue.prototype.$global;
        var context = Object.assign(this._getBlockContext(), {
          boardName: G.board && G.board.board_info && G.board.board_info.name,
          code: G.editor && G.editor.rawCode,
        });
        var res = await aiExplain.suggestBlocks(this.suggestIntent, context);
        if (!res) {
          this.suggestNoAI = true;
        } else {
          this.suggestResult = res;
        }
      } catch (e) {
        var msg = e.message || '';
        this.suggestError = msg.toLowerCase().includes('abort')
          ? 'Ollama ใช้เวลานานเกินไป — ลองอีกครั้ง'
          : (msg || 'ไม่ทราบสาเหตุ');
      } finally {
        this.suggestLoading = false;
      }
    },
  },
};
</script>

<style scoped>
.ai-panel {
  position: fixed;
  top: calc(var(--kb-toolbar-height, 64px) + 10px + 34px + 6px + 34px + 8px);
  right: 12px;
  width: 340px;
  max-width: calc(100vw - 32px);
  background: #fff;
  border: 1px solid rgba(126, 168, 220, 0.4);
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(8, 27, 58, 0.18);
  z-index: 9999;
  font-size: 13px;
  overflow: hidden;
}

.ai-panel--dark {
  background: #111a2b;
  border-color: rgba(87, 117, 161, 0.35);
  color: #c0d0e8;
}

.ai-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 8px 8px 12px;
  background: #0d3a6e;
  color: #fff;
  border-radius: 11px 11px 0 0;
}

.ai-panel__title {
  font-weight: 600;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.ai-panel__icon {
  color: #7dd3fc !important;
}

.ai-panel__actions {
  display: flex;
  align-items: center;
}

.ai-panel__actions .v-btn {
  color: rgba(255,255,255,0.7) !important;
}

.ai-panel__actions .v-btn:hover {
  color: #fff !important;
}

.ai-panel__body {
  padding: 12px;
  min-height: 60px;
}

.ai-panel__loading {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #666;
  padding: 4px 0;
}

.ai-panel--dark .ai-panel__loading {
  color: #8aafd4;
}

.ai-panel__loading-text {
  font-size: 13px;
}

.ai-panel__no-ai {
  color: #b45309;
  font-size: 13px;
  line-height: 1.6;
}

.ai-panel--dark .ai-panel__no-ai {
  color: #fbbf24;
}

.ai-panel__link {
  color: #1d6fbd;
  cursor: pointer;
  text-decoration: underline;
}

.ai-panel--dark .ai-panel__link {
  color: #60a5fa;
}

.ai-panel__error-msg {
  color: #dc2626;
  font-size: 13px;
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.ai-panel--dark .ai-panel__error-msg {
  color: #f87171;
}

.ai-panel__result-text {
  line-height: 1.7;
  white-space: pre-wrap;
  color: #1e293b;
  font-size: 13px;
}

.ai-panel--dark .ai-panel__result-text {
  color: #c0d0e8;
}

.ai-panel__source {
  margin-top: 8px;
  font-size: 11px;
  color: #16a34a;
  display: flex;
  align-items: center;
  gap: 4px;
}

.ai-panel--dark .ai-panel__source {
  color: #4ade80;
}

/* Tabs */
.ai-panel__tabs {
  display: flex;
  gap: 4px;
  flex: 1;
}
.ai-panel__tab {
  background: rgba(255,255,255,0.12);
  border: none;
  color: rgba(255,255,255,0.6);
  border-radius: 6px;
  padding: 3px 10px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.ai-panel__tab--active {
  background: rgba(255,255,255,0.22);
  color: #fff;
  font-weight: 600;
}
.ai-panel__tab:hover:not(.ai-panel__tab--active) {
  background: rgba(255,255,255,0.18);
  color: rgba(255,255,255,0.85);
}

/* Suggest input */
.ai-panel__suggest-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 8px;
}
.ai-panel__suggest-input {
  width: 100%;
  padding: 7px 10px;
  border: 1px solid rgba(126,168,220,0.4);
  border-radius: 8px;
  font-size: 12px;
  background: #f8fbff;
  color: #1e293b;
  outline: none;
  resize: none;
  box-sizing: border-box;
  font-family: inherit;
  line-height: 1.5;
}
.ai-panel--dark .ai-panel__suggest-input {
  background: #1a2845;
  border-color: rgba(87,117,161,0.4);
  color: #c0d0e8;
}
.ai-panel__suggest-input:focus {
  border-color: #3b82f6;
}
.ai-panel__suggest-btn {
  align-self: flex-end;
}

/* Idle state */
.ai-panel__idle {
  color: #64748b;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
}

/* Settings */
.ai-panel__settings {
  padding: 10px 12px 4px;
  border-bottom: 1px solid rgba(126, 168, 220, 0.25);
  background: #f8fbff;
}

.ai-panel--dark .ai-panel__settings {
  background: #0e1624;
  border-bottom-color: rgba(87, 117, 161, 0.2);
}

.ai-panel__settings-row {
  margin-bottom: 8px;
}

.ai-panel__label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 3px;
}

.ai-panel--dark .ai-panel__label {
  color: #8aafd4;
}

.ai-panel__input {
  width: 100%;
  padding: 5px 8px;
  border: 1px solid rgba(126, 168, 220, 0.5);
  border-radius: 6px;
  font-size: 12px;
  background: #fff;
  color: #1e293b;
  outline: none;
  box-sizing: border-box;
}

.ai-panel--dark .ai-panel__input {
  background: #1a2845;
  border-color: rgba(87, 117, 161, 0.4);
  color: #c0d0e8;
}

.ai-panel__input:focus {
  border-color: #3b82f6;
}

.ai-panel__test-btn {
  margin-top: 4px;
  margin-bottom: 4px;
  color: #3b82f6 !important;
  border: 1px dashed rgba(59, 130, 246, 0.4) !important;
  border-radius: 6px !important;
  font-size: 12px !important;
}

.ai-panel--dark .ai-panel__test-btn {
  color: #60a5fa !important;
  border-color: rgba(96, 165, 250, 0.35) !important;
}

.ai-panel__settings-hint {
  font-size: 11px;
  color: #64748b;
  line-height: 1.5;
  margin-bottom: 8px;
}

.ai-panel--dark .ai-panel__settings-hint {
  color: #64748b;
}

/* CSS Block Visualization */
.ai-vis {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}
.ai-vis__container {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0,0,0,0.13);
}
.ai-vis__header {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.5px;
}
.ai-vis__header--setup { background: #c4791a; }
.ai-vis__header--loop  { background: #4a9b8c; }
.ai-vis__inner {
  background: rgba(0,0,0,0.04);
  border-left: 5px solid rgba(0,0,0,0.08);
  padding: 6px 8px 8px 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ai-panel--dark .ai-vis__inner {
  background: rgba(255,255,255,0.03);
  border-left-color: rgba(255,255,255,0.06);
}
.ai-vis__block {
  border-radius: 5px;
  padding: 5px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-shadow: 0 2px 0 rgba(0,0,0,0.28);
  min-height: 28px;
}
.ai-vis__block-name {
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  flex: 1;
  text-shadow: 0 1px 1px rgba(0,0,0,0.3);
  word-break: break-word;
}
.ai-vis__block-cat {
  font-size: 10px;
  color: rgba(255,255,255,0.9);
  background: rgba(0,0,0,0.22);
  border-radius: 3px;
  padding: 1px 6px;
  flex-shrink: 0;
  font-weight: 600;
}

/* Block sequence (fallback / unused) */
.ai-panel__sequence {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 8px;
}
.ai-panel__seq-step {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #e8f1fb;
  border: 1px solid rgba(59,130,246,0.25);
  border-radius: 8px;
  padding: 5px 10px;
}
.ai-panel--dark .ai-panel__seq-step {
  background: #1a2e4a;
  border-color: rgba(96,165,250,0.25);
}
.ai-panel__seq-num {
  font-size: 15px;
  line-height: 1;
  flex-shrink: 0;
}
.ai-panel__seq-name {
  font-weight: 600;
  font-size: 12px;
  color: #1e3a5f;
  flex: 1;
}
.ai-panel--dark .ai-panel__seq-name {
  color: #93c5fd;
}
.ai-panel__seq-cat {
  font-size: 10px;
  color: #fff;
  background: #3b82f6;
  border-radius: 4px;
  padding: 1px 6px;
  flex-shrink: 0;
}
.ai-panel__seq-section {
  font-size: 10px;
  font-weight: 600;
  border-radius: 4px;
  padding: 1px 6px;
  flex-shrink: 0;
}
.ai-panel__seq-section--setup {
  color: #fff;
  background: #16a34a;
}
.ai-panel__seq-section--loop {
  color: #fff;
  background: #7c3aed;
}
.ai-panel__seq-arrow {
  text-align: center;
  color: #64748b;
  font-size: 14px;
  line-height: 1.2;
  padding: 0 0 0 16px;
}
.ai-panel__seq-text {
  font-size: 12px;
  color: #475569;
  line-height: 1.6;
  margin-top: 4px;
  white-space: pre-wrap;
}
.ai-panel--dark .ai-panel__seq-text {
  color: #94a3b8;
}
.ai-panel__suggest-explain {
  font-size: 12px;
  color: #374151;
  line-height: 1.7;
  margin-top: 8px;
  white-space: pre-wrap;
  border-top: 1px solid rgba(126,168,220,0.2);
  padding-top: 8px;
}
.ai-panel--dark .ai-panel__suggest-explain {
  color: #94a3b8;
  border-top-color: rgba(87,117,161,0.2);
}

/* Trigger button — sits just below the block-search-btn (top:10px right:12px h:34px) */
.ai-trigger-btn {
  position: fixed;
  top: calc(var(--kb-toolbar-height, 64px) + 10px + 34px + 6px);
  right: 12px;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: rgba(30, 60, 114, 0.72);
  border: none;
  cursor: pointer;
  box-shadow: 0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px rgba(0,0,0,0.26);
  backdrop-filter: blur(2px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.ai-trigger-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
  box-shadow: 0 1px 0 rgba(255,255,255,0.16) inset, 0 6px 14px rgba(0,0,0,0.3);
}

.ai-trigger-btn__icon {
  font-size: 16px;
  line-height: 1;
}
</style>
