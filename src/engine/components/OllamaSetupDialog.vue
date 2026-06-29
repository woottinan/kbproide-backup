<template>
  <v-dialog v-model="show" persistent max-width="480" content-class="ollama-setup-dialog">
    <v-card class="ollama-card" :class="{ 'ollama-card--dark': isDark }">

      <!-- Title -->
      <v-card-title class="ollama-card__title">
        <span class="ollama-card__title-text">🤖 ตั้งค่า AI สำหรับ KBIDE</span>
        <v-btn v-if="canSkip" icon flat small class="ollama-card__close" @click="skip">
          <v-icon small>close</v-icon>
        </v-btn>
      </v-card-title>

      <!-- Stepper header -->
      <div class="ollama-steps">
        <div
          v-for="(s, i) in steps"
          :key="i"
          class="ollama-step"
          :class="{
            'ollama-step--active': step === i,
            'ollama-step--done': step > i
          }"
        >
          <div class="ollama-step__circle">
            <v-icon v-if="step > i" x-small color="white">check</v-icon>
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span class="ollama-step__label">{{ s }}</span>
        </div>
      </div>

      <v-card-text class="ollama-card__body">

        <!-- Step 0: Checking -->
        <div v-if="step === 0" class="ollama-section">
          <v-progress-circular indeterminate size="36" width="3" color="primary" />
          <p class="ollama-hint">กำลังตรวจสอบ Ollama...</p>
        </div>

        <!-- Step 1: Install Ollama -->
        <div v-else-if="step === 1" class="ollama-section">
          <div class="ollama-icon-row">🦙</div>
          <p class="ollama-desc">
            <strong>Ollama</strong> คือโปรแกรมรัน AI บนเครื่องตัวเอง ฟรี 100% ออฟไลน์ได้<br>
            ใช้อธิบาย error และช่วยเขียน code Arduino เป็นภาษาไทย
          </p>
          <v-btn block color="primary" class="ollama-btn" @click="openOllamaDownload">
            <v-icon left small>cloud_download</v-icon>
            ดาวน์โหลด Ollama (ollama.com)
          </v-btn>
          <p class="ollama-hint">หลังจากติดตั้งเสร็จ เปิด Ollama ทิ้งไว้แล้วกด "ตรวจสอบอีกครั้ง"</p>
          <v-btn block flat class="ollama-btn-secondary" @click="checkStep1" :loading="checking">
            <v-icon left small>refresh</v-icon>
            ตรวจสอบอีกครั้ง
          </v-btn>
          <p v-if="checkFailed" class="ollama-error">ยังไม่พบ Ollama — ตรวจสอบว่าเปิดโปรแกรมแล้ว</p>
        </div>

        <!-- Step 2: Download Model -->
        <div v-else-if="step === 2" class="ollama-section">
          <div class="ollama-icon-row">🧠</div>
          <p class="ollama-desc">
            Ollama พร้อมแล้ว! ต่อไปต้องดาวน์โหลด <strong>AI Model</strong> สำหรับอธิบาย code Arduino
          </p>

          <!-- Model selector -->
          <div class="ollama-model-list">
            <div
              v-for="m in modelOptions"
              :key="m.id"
              class="ollama-model-item"
              :class="{ 'ollama-model-item--selected': selectedModel === m.id }"
              @click="selectedModel = m.id"
            >
              <div class="ollama-model-item__radio">
                <div v-if="selectedModel === m.id" class="ollama-model-item__radio-dot"></div>
              </div>
              <div class="ollama-model-item__info">
                <strong>{{ m.name }}</strong>
                <span class="ollama-model-item__size">{{ m.size }}</span>
                <span class="ollama-model-item__tag" v-if="m.recommended">แนะนำ</span>
              </div>
              <div class="ollama-model-item__desc">{{ m.desc }}</div>
            </div>
          </div>

          <!-- Already have models -->
          <div v-if="existingModels.length" class="ollama-existing">
            <v-icon x-small color="success">check_circle</v-icon>
            มี model อยู่แล้ว: {{ existingModels.join(', ') }}
            <v-btn small flat color="success" @click="useExisting">ใช้ model ที่มีอยู่</v-btn>
          </div>

          <!-- Pulling progress -->
          <div v-if="pulling" class="ollama-pull-progress">
            <p class="ollama-pull-status">{{ pullStatus }}</p>
            <v-progress-linear
              :value="pullPercent"
              :indeterminate="pullPercent === 0"
              color="primary"
              height="6"
              rounded
            ></v-progress-linear>
            <p class="ollama-pull-pct" v-if="pullPercent > 0">{{ pullPercent }}%</p>
          </div>

          <v-btn
            v-if="!pulling"
            block
            color="primary"
            class="ollama-btn"
            @click="pullModel"
          >
            <v-icon left small>file_download</v-icon>
            ดาวน์โหลด {{ selectedModelName }} (~{{ selectedModelSize }})
          </v-btn>
          <v-btn v-if="pulling" block flat color="error" class="ollama-btn-secondary" @click="cancelPull">
            ยกเลิก
          </v-btn>
        </div>

        <!-- Step 3: Ready -->
        <div v-else-if="step === 3" class="ollama-section ollama-section--ready">
          <div class="ollama-icon-row">✅</div>
          <p class="ollama-ready-title">พร้อมใช้งานแล้ว!</p>
          <p class="ollama-desc">
            AI ใช้ <strong>{{ readyModel }}</strong> บนเครื่องตัวเอง ออฟไลน์ได้ ฟรี 100%
          </p>
          <v-btn block color="success" class="ollama-btn" @click="finish">
            เริ่มใช้งาน AI
          </v-btn>
        </div>

      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
const { shell } = require('electron');

const OLLAMA_TAGS = 'http://localhost:11434/api/tags';
const OLLAMA_PULL = 'http://localhost:11434/api/pull';

function fetchWithTimeout(url, opts, ms) {
  var ctrl = new AbortController();
  var tid = setTimeout(function() { ctrl.abort(); }, ms);
  return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(function() {
    clearTimeout(tid);
  });
}

export default {
  name: 'OllamaSetupDialog',
  props: {
    value: { type: Boolean, default: false },
  },
  data() {
    return {
      step: 0,
      checking: false,
      checkFailed: false,
      pulling: false,
      pullStatus: '',
      pullPercent: 0,
      pullReader: null,
      existingModels: [],
      selectedModel: 'qwen2.5:7b',
      readyModel: '',
      steps: ['ติดตั้ง Ollama', 'ดาวน์โหลด Model', 'พร้อมใช้งาน'],
      modelOptions: [
        { id: 'qwen2.5:7b', name: 'Qwen 2.5 7B', size: '~4.7 GB', desc: 'ทำตาม instruction ได้แม่นยำ ภาษาไทยดี เหมาะสำหรับ KBIDE (RAM 8GB+)', recommended: true },
        { id: 'qwen2.5-coder:7b', name: 'Qwen 2.5 Coder 7B', size: '~4.7 GB', desc: 'เน้น code มาก เหมาะถ้าต้องการวิเคราะห์โค้ด (RAM 8GB+)', recommended: false },
        { id: 'llama3.2', name: 'Llama 3.2 3B', size: '~2.0 GB', desc: 'เล็ก เบา ใช้ได้กับ RAM 4-8GB แต่แม่นน้อยกว่า', recommended: false },
        { id: 'llama3.2:1b', name: 'Llama 3.2 1B', size: '~0.8 GB', desc: 'เร็วสุด เหมาะกับ RAM 4GB แต่คุณภาพต่ำ', recommended: false },
      ],
    };
  },
  computed: {
    show: {
      get() { return this.value; },
      set(v) { this.$emit('input', v); },
    },
    isDark() {
      return document.body.classList.contains('kbide-dark-page');
    },
    canSkip() {
      return this.step !== 0;
    },
    selectedModelName() {
      var sel = this.modelOptions.find(function(o) { return o.id === this.selectedModel; }.bind(this));
      return sel ? sel.name : this.selectedModel;
    },
    selectedModelSize() {
      var sel = this.modelOptions.find(function(o) { return o.id === this.selectedModel; }.bind(this));
      return sel ? sel.size : '';
    },
  },
  watch: {
    value(v) {
      if (v) this.init();
    },
  },
  methods: {
    async init() {
      this.step = 0;
      this.checkFailed = false;
      this.pulling = false;
      this.pullPercent = 0;
      this.existingModels = [];
      try {
        var r = await fetchWithTimeout(OLLAMA_TAGS, { method: 'GET' }, 2000);
        if (!r.ok) throw new Error('not ok');
        var data = await r.json();
        var models = (data.models || []).map(function(m) { return m.name; });
        this.existingModels = models;
        if (models.length) {
          this.readyModel = models[0];
          this.step = 3;
          this.$emit('ready', models[0]);
        } else {
          this.step = 2;
        }
      } catch (e) {
        this.step = 1;
      }
    },
    openOllamaDownload() {
      shell.openExternal('https://ollama.com/download');
    },
    async checkStep1() {
      this.checking = true;
      this.checkFailed = false;
      try {
        var r = await fetchWithTimeout(OLLAMA_TAGS, { method: 'GET' }, 2000);
        if (!r.ok) throw new Error('not ok');
        var data = await r.json();
        var models = (data.models || []).map(function(m) { return m.name; });
        this.existingModels = models;
        if (models.length) {
          this.readyModel = models[0];
          this.step = 3;
          this.$emit('ready', models[0]);
        } else {
          this.step = 2;
        }
      } catch (e) {
        this.checkFailed = true;
      } finally {
        this.checking = false;
      }
    },
    useExisting() {
      this.readyModel = this.existingModels[0];
      this.step = 3;
      this.$emit('ready', this.readyModel);
    },
    async pullModel() {
      this.pulling = true;
      this.pullPercent = 0;
      this.pullStatus = 'กำลังเชื่อมต่อ Ollama...';
      try {
        var response = await fetch(OLLAMA_PULL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: this.selectedModel, stream: true }),
        });
        var reader = response.body.getReader();
        this.pullReader = reader;
        var decoder = new TextDecoder();
        var buf = '';
        while (true) {
          var result = await reader.read();
          if (result.done) break;
          buf += decoder.decode(result.value, { stream: true });
          var lines = buf.split('\n');
          buf = lines.pop();
          for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line) continue;
            try {
              var data = JSON.parse(line);
              if (data.status) this.pullStatus = data.status;
              if (data.total && data.completed) {
                this.pullPercent = Math.round((data.completed / data.total) * 100);
              }
              if (data.status === 'success') {
                this.pulling = false;
                this.readyModel = this.selectedModel;
                this.step = 3;
                this.$emit('ready', this.selectedModel);
                return;
              }
            } catch (e) {}
          }
        }
        this.pulling = false;
        this.readyModel = this.selectedModel;
        this.step = 3;
        this.$emit('ready', this.selectedModel);
      } catch (e) {
        this.pulling = false;
        this.pullStatus = 'เกิดข้อผิดพลาด: ' + (e.message || e);
      }
    },
    cancelPull() {
      if (this.pullReader) {
        try { this.pullReader.cancel(); } catch (e) {}
      }
      this.pulling = false;
    },
    finish() {
      this.show = false;
    },
    skip() {
      this.show = false;
    },
  },
};
</script>

<style>
.ollama-setup-dialog {
  border-radius: 14px !important;
  overflow: hidden;
}
</style>

<style scoped>
.ollama-card {
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
}
.ollama-card--dark {
  background: #111a2b !important;
  color: #c0d0e8;
}

.ollama-card__title {
  background: #0d3a6e;
  color: #fff !important;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ollama-card__title-text {
  font-size: 15px;
  font-weight: 700;
}
.ollama-card__close {
  color: rgba(255,255,255,0.7) !important;
  margin-left: auto;
}

/* Steps */
.ollama-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 20px 4px;
  gap: 0;
}
.ollama-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}
.ollama-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 13px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: #dde3ec;
}
.ollama-step--done:not(:last-child)::after {
  background: #1d6fbd;
}
.ollama-step__circle {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #dde3ec;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  position: relative;
  z-index: 1;
}
.ollama-step--active .ollama-step__circle {
  background: #1d6fbd;
  color: #fff;
}
.ollama-step--done .ollama-step__circle {
  background: #16a34a;
  color: #fff;
}
.ollama-step__label {
  font-size: 11px;
  color: #64748b;
  margin-top: 4px;
  text-align: center;
}
.ollama-step--active .ollama-step__label {
  color: #1d6fbd;
  font-weight: 600;
}

/* Body */
.ollama-card__body {
  padding: 16px 20px 8px !important;
}
.ollama-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.ollama-section--ready {
  padding: 10px 0;
}
.ollama-icon-row {
  font-size: 40px;
  line-height: 1;
  margin-bottom: 4px;
}
.ollama-desc {
  font-size: 13px;
  line-height: 1.6;
  text-align: center;
  color: #334155;
  margin: 0;
}
.ollama-card--dark .ollama-desc {
  color: #94a3b8;
}
.ollama-hint {
  font-size: 12px;
  color: #64748b;
  text-align: center;
  margin: 0;
}
.ollama-error {
  font-size: 12px;
  color: #dc2626;
  text-align: center;
  margin: 0;
}
.ollama-btn {
  margin: 2px 0 !important;
  border-radius: 8px !important;
}
.ollama-btn-secondary {
  color: #64748b !important;
  font-size: 12px !important;
}
.ollama-ready-title {
  font-size: 20px;
  font-weight: 700;
  color: #16a34a;
  margin: 0;
}

/* Model list */
.ollama-model-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ollama-model-item {
  border: 1px solid #dde3ec;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  transition: border-color 0.15s;
}
.ollama-model-item--selected {
  border-color: #1d6fbd;
  background: rgba(29,111,189,0.05);
}
.ollama-card--dark .ollama-model-item {
  border-color: rgba(87,117,161,0.35);
}
.ollama-card--dark .ollama-model-item--selected {
  border-color: #3b82f6;
  background: rgba(59,130,246,0.08);
}
.ollama-model-item__radio {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}
.ollama-model-item--selected .ollama-model-item__radio {
  border-color: #1d6fbd;
}
.ollama-model-item__radio-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1d6fbd;
}
.ollama-model-item__info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  flex-wrap: wrap;
}
.ollama-model-item__size {
  font-size: 11px;
  color: #64748b;
}
.ollama-model-item__tag {
  font-size: 10px;
  background: #1d6fbd;
  color: #fff;
  border-radius: 4px;
  padding: 1px 5px;
}
.ollama-model-item__desc {
  font-size: 11px;
  color: #64748b;
  width: 100%;
  margin-left: 26px;
  margin-top: 2px;
}

/* Pull progress */
.ollama-pull-progress {
  width: 100%;
}
.ollama-pull-status {
  font-size: 12px;
  color: #475569;
  margin: 0 0 6px;
}
.ollama-card--dark .ollama-pull-status {
  color: #8aafd4;
}
.ollama-pull-pct {
  font-size: 12px;
  color: #1d6fbd;
  text-align: right;
  margin: 4px 0 0;
}

/* Existing models */
.ollama-existing {
  font-size: 12px;
  color: #16a34a;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
</style>
