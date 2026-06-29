const OLLAMA_GENERATE = 'http://localhost:11434/api/generate';
const OLLAMA_TAGS = 'http://localhost:11434/api/tags';
const GEMINI_URL = (key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;

const LS_GEMINI_KEY = 'kbide_ai_gemini_key';
const LS_OLLAMA_MODEL = 'kbide_ai_ollama_model';

function fetchWithTimeout(url, opts, ms) {
  var ctrl = new AbortController();
  var tid = setTimeout(function() { ctrl.abort(); }, ms);
  return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(function() {
    clearTimeout(tid);
  });
}

var MAX_BLOCKS_PER_CAT = 20;

// Core robot categories shown first; communication/utility pushed to end
var CAT_PRIORITY = ['Motor', 'PID', 'Time', 'Display', 'Music',
                    'Loops', 'Logic', 'Math', 'Variables', 'Text',
                    'Advanced', 'Serial'];

function _sortedCatKeys(keys, boardName) {
  var sorted = [];
  // 1. board-named category first
  for (var i = 0; i < keys.length; i++) {
    if (boardName && keys[i] === boardName) { sorted.push(keys[i]); break; }
  }
  // 2. core categories in fixed order
  for (var p = 0; p < CAT_PRIORITY.length; p++) {
    if (keys.indexOf(CAT_PRIORITY[p]) !== -1 && sorted.indexOf(CAT_PRIORITY[p]) === -1) {
      sorted.push(CAT_PRIORITY[p]);
    }
  }
  // 3. everything else (BLE, Serial extras, custom)
  for (var j = 0; j < keys.length; j++) {
    if (sorted.indexOf(keys[j]) === -1) sorted.push(keys[j]);
  }
  return sorted;
}

function _buildCategoryList(context) {
  var cats = context && context.categories;
  var catNames = context && context.categoryNames;
  var boardName = context && context.boardName;
  var hasBlocks = cats && Object.keys(cats).length > 0;
  if (!hasBlocks && (!catNames || !catNames.length)) return '';

  var lines = 'AVAILABLE BLOCKS (category → block names):\n';
  if (hasBlocks) {
    var keys = _sortedCatKeys(Object.keys(cats), boardName);
    for (var i = 0; i < keys.length; i++) {
      var blocks = cats[keys[i]].slice(0, MAX_BLOCKS_PER_CAT);
      lines += keys[i] + ': ' + blocks.join(', ') + '\n';
    }
    if (catNames) {
      for (var j = 0; j < catNames.length; j++) {
        if (!cats[catNames[j]]) lines += catNames[j] + '\n';
      }
    }
  } else {
    lines += catNames.join(', ') + '\n';
  }
  return lines + '\n';
}

// Prompt: อธิบาย error ในมุมบล็อก + แนะนำวิธีแก้ด้วยชื่อบล็อกจริง
function buildErrorPrompt(errors, context) {
  var txt = Array.isArray(errors) ? errors.filter(Boolean).join('\n') : String(errors || '');
  var blockList = (context && context.blockNames && context.blockNames.length)
    ? 'บล็อกที่ใช้อยู่ใน workspace:\n' + context.blockNames.join(', ') + '\n\n'
    : '';
  return (
    'คุณเป็นผู้ช่วยสอนนักเรียนที่โปรแกรมหุ่นยนต์ด้วยบล็อกโค้ด (Blockly drag-and-drop)\n' +
    'นักเรียนกด Compile แล้วเกิด error\n\n' +
    blockList +
    _buildCategoryList(context) +
    'กฎ:\n' +
    '- อธิบายว่าน่าจะเกิดจากบล็อกไหน หรือลืมวางบล็อกอะไร\n' +
    '- แนะนำวิธีแก้โดยระบุ Block "ชื่อ" ในหมวดหมู่ "ชื่อหมวด" ใช้ชื่อจากรายการด้านบนเท่านั้น ห้ามแปลเป็นภาษาไทยหรือสร้างชื่อหมวดใหม่\n' +
    '- ห้ามแนะนำให้แก้ไขไฟล์ .h .cpp หรือโค้ด C++ โดยตรง\n' +
    '- ห้ามใช้คำศัพท์ C++ เช่น declaration, scope, header, syntax\n' +
    '- ตอบภาษาไทย ไม่เกิน 3 ประโยค เหมือนอธิบายให้เด็ก ม.ต้น\n\n' +
    'Error:\n' + txt
  );
}

// Prompt: แนะนำ block จาก intent ของ user + context ปัจจุบัน
function buildSuggestPrompt(intent, context) {
  var boardName = (context && context.boardName) || 'หุ่นยนต์';
  var currentCode = (context && context.code) || '';
  var codeSnippet = currentCode.length > 400
    ? currentCode.slice(0, 400) + '\n...'
    : currentCode;
  return (
    'You are a KBIDE robot block-coding assistant for beginners. Answer in Thai.\n' +
    'Board: ' + boardName + '\n' +
    (codeSnippet ? 'Current code:\n' + codeSnippet + '\n\n' : '') +
    _buildCategoryList(context) +
    'USER WANTS: ' + intent + '\n\n' +

    '=== KEY CONCEPTS ===\n' +
    'Setup = runs ONCE when robot powers on. Use for: sensor init, wait SW1, one-shot timed moves.\n' +
    'Loop  = runs FOREVER repeatedly. Use for: continuous movement, continuous PID following.\n' +
    'SW1_press = waits until user presses SW1 button. ALWAYS put this before any movement.\n' +
    '\n' +

    '=== RULES ===\n' +
    'R1. Use ONLY exact block names from AVAILABLE BLOCKS. Never invent or translate names.\n' +
    'R2. ONE approach only. Do not mix sensor types.\n' +
    'R3. Order in Setup: sensor/SetPIN blocks FIRST → SW1_press LAST (before movement begins).\n' +
    '    SW1_press must come AFTER all SetPIN/sensor init, BEFORE any movement block.\n' +
    'R4. SetPIN/sensor blocks → PID tasks ONLY. Never use for plain Motor movement.\n' +
    'R5. Duration given (X วินาที/seconds) → ALL blocks in [setup], runs once.\n' +
    'R6. No duration → movement block in [loop], runs continuously.\n' +
    'R7. Every movement block MUST be followed immediately by a stop block.\n' +
    '    Duration given → "Stop Moving with Time"  |  No duration → "Stop Moving"\n' +
    'R8. No extra sensor-read or display blocks unless user explicitly asks.\n' +
    'R9. Self-terminating PID blocks ("Front_Run_PD_Speed", "Front_Run_PD_Cross Speed") ALWAYS go in [setup]. NEVER [loop].\n' +
    '    These blocks stop by themselves when condition is met — they do NOT repeat.\n' +
    '\n' +

    '=== OUTPUT FORMAT ===\n' +
    '① "EXACT_BLOCK_NAME"  [CATEGORY/setup|loop]\n' +
    '   ↓\n' +
    '② "EXACT_BLOCK_NAME"  [CATEGORY/setup|loop]\n' +
    '(then 1-2 sentences Thai explaining what happens)\n' +
    '\n' +

    '=== MOTOR BLOCK REFERENCE ===\n' +
    'Move Forward at speed   — เดินหน้า\n' +
    'Move Backward at speed  — ถอยหลัง\n' +
    'Turn Left at speed      — เลี้ยวซ้าย (หนึ่งล้อหยุด)\n' +
    'Turn Right at speed     — เลี้ยวขวา (หนึ่งล้อหยุด)\n' +
    'Spin Left at speed      — หมุนซ้าย (ทั้งสองล้อหมุนสวนกัน)\n' +
    'Spin Right at speed     — หมุนขวา (ทั้งสองล้อหมุนสวนกัน)\n' +
    'Stop Moving             — หยุดทันที\n' +
    'Stop Moving with Time   — หยุดหลัง delay (มี field เวลา ms)\n' +
    '\n' +

    '=== PATTERNS ===\n' +

    'PATTERN A — วิ่งตามเส้น / PID line-following:\n' +
    '① "LineSonic SetPIN Front 8 sensor"  [PID/setup]   ← ตั้งค่าเซ็นเซอร์\n' +
    '   ↓\n' +
    '② "SW1_press"  [PuppyGathering/setup]               ← รอกด SW1\n' +
    '   ↓\n' +
    '③ "Run_PID_timer"  [PID/loop]                       ← วิ่งตามเส้น (ปรับ KP,KD,Speed ใน block นี้)\n' +
    '   ↓\n' +
    '④ "Stop Moving"  [PID/loop]                         ← หยุด\n' +
    'หุ่นยนต์ตั้งค่าเซ็นเซอร์ รอกด SW1 แล้ววิ่งตามเส้นด้วย PID จนครบเวลา แล้วหยุด\n\n' +

    'PATTERN B — เลี้ยว/เดิน/หมุน กี่วินาที (มีเวลา → ใส่ Setup):\n' +
    '① "SW1_press"  [PuppyGathering/setup]               ← รอกด SW1\n' +
    '   ↓\n' +
    '② "Turn Left at speed"  [Motor/setup]               ← เลี้ยวซ้าย (แทนด้วย block ที่ต้องการ)\n' +
    '   ↓\n' +
    '③ "Stop Moving with Time"  [Motor/setup]            ← หยุดหลัง X ms (ตั้งเวลาใน block นี้)\n' +
    'หุ่นยนต์รอกด SW1 เลี้ยวซ้ายใน Setup ครั้งเดียว หยุดหลังครบเวลา\n\n' +

    'PATTERN C — เดิน/เลี้ยว ต่อเนื่อง (ไม่มีเวลา → ใส่ Loop):\n' +
    '① "SW1_press"  [PuppyGathering/setup]               ← รอกด SW1\n' +
    '   ↓\n' +
    '② "Move Forward at speed"  [Motor/loop]             ← เดินหน้าตลอด (วนซ้ำใน Loop)\n' +
    'หุ่นยนต์รอกด SW1 แล้วเดินหน้าตลอดไป\n\n' +

    'PATTERN D — หลายขั้นตอนต่อกัน (เดินหน้า → เลี้ยว → เดินหน้า):\n' +
    '① "SW1_press"  [PuppyGathering/setup]\n' +
    '   ↓\n' +
    '② "Move Forward at speed"  [Motor/setup]            ← ขั้นตอนที่ 1\n' +
    '   ↓\n' +
    '③ "Stop Moving with Time"  [Motor/setup]            ← หยุดหลัง X ms\n' +
    '   ↓\n' +
    '④ "Turn Right at speed"  [Motor/setup]              ← ขั้นตอนที่ 2\n' +
    '   ↓\n' +
    '⑤ "Stop Moving with Time"  [Motor/setup]            ← หยุดหลัง X ms\n' +
    'หุ่นยนต์รอกด SW1 เดินหน้า หยุด เลี้ยวขวา หยุด (ทำครั้งเดียวใน Setup)\n\n' +

    'PATTERN E — Calibrate เซ็นเซอร์ก่อนวิ่งตามเส้น:\n' +
    '① "LineSonic SetPIN Front 8 sensor"  [PID/setup]   ← ตั้งค่าเซ็นเซอร์\n' +
    '   ↓\n' +
    '② "Calibrate&Print"  [PID/setup]                   ← สอบเทียบค่าเซ็นเซอร์ พิมพ์ผล\n' +
    '   ↓\n' +
    '③ "SW1_press"  [PuppyGathering/setup]               ← รอกด SW1 เพื่อเริ่มวิ่ง\n' +
    '   ↓\n' +
    '④ "Run_PID_timer"  [PID/loop]                       ← วิ่งตามเส้น\n' +
    'หุ่นยนต์ตั้งค่าและ calibrate เซ็นเซอร์ก่อน รอกด SW1 แล้ววิ่งตามเส้น\n\n' +

    'PATTERN F — ปรับ KP KD (ไม่ต้องเพิ่ม block ใหม่ แก้ค่าใน block เดิม):\n' +
    'ไม่ต้องเพิ่ม block ใหม่ — เปิด block "Run_PID_timer" ที่มีอยู่แล้ว\n' +
    'แล้วแก้ค่าใน field เหล่านี้:\n' +
    '  KP  = ความไวต่อตำแหน่ง (ค่ามาก=เลี้ยวเร็ว, ค่าน้อย=เลี้ยวช้า)\n' +
    '  KD  = ความหน่วง (ค่ามาก=ลดการสั่น, ค่าน้อย=ตอบสนองเร็วแต่อาจสั่น)\n' +
    '  Speed = ความเร็วฐาน\n\n' +

    'PATTERN G — หมุนตัว 360 องศา (Spin ทั้งสองล้อ):\n' +
    '① "SW1_press"  [PuppyGathering/setup]\n' +
    '   ↓\n' +
    '② "Spin Left at speed"  [Motor/setup]               ← หมุนซ้าย (สองล้อสวนกัน)\n' +
    '   ↓\n' +
    '③ "Stop Moving with Time"  [Motor/setup]            ← หยุดหลัง X ms (ปรับจนได้ 360°)\n' +
    'หุ่นยนต์รอกด SW1 หมุนตัวซ้ายในที่อยู่กับที่ แล้วหยุด\n\n' +

    'PATTERN H — วิ่งตามเส้นจนถึงเส้นตัด/ทางแยกแล้วหยุด:\n' +
    'NOTE: "Front_Run_PD_Speed" = วิ่ง PID จนตรวจพบเส้นตัด (sumSensor ≥ threshold) แล้วหยุดอัตโนมัติ\n' +
    'NOTE: "Front_Run_PD_Cross Speed" = วิ่ง PID นับทางแยก N ครั้ง แล้วหยุด\n' +
    'BOTH blocks are self-terminating → place in [setup] not [loop]\n' +
    '① "LineSonic SetPIN Front 8 sensor"  [PID/setup]   ← ตั้งค่าเซ็นเซอร์\n' +
    '   ↓\n' +
    '② "SW1_press"  [PuppyGathering/setup]               ← รอกด SW1\n' +
    '   ↓\n' +
    '③ "Front_Run_PD_Speed"  [PID/setup]                 ← วิ่งตามเส้นจนตรวจพบเส้นตัด แล้วหยุดอัตโนมัติ\n' +
    'หุ่นยนต์ตั้งค่าเซ็นเซอร์ รอกด SW1 วิ่งตามเส้นจนตรวจพบเส้นตัดหรือทางแยก แล้วหยุดอัตโนมัติ\n\n' +

    'PATTERN I — วิ่งตามเส้น นับทางแยก N ครั้ง แล้วหยุด:\n' +
    '① "LineSonic SetPIN Front 8 sensor"  [PID/setup]   ← ตั้งค่าเซ็นเซอร์\n' +
    '   ↓\n' +
    '② "SW1_press"  [PuppyGathering/setup]               ← รอกด SW1\n' +
    '   ↓\n' +
    '③ "Front_Run_PD_Cross Speed"  [PID/setup]           ← วิ่งตามเส้น นับทางแยก Crosses ครั้ง แล้วหยุด\n' +
    'หุ่นยนต์ตั้งค่าเซ็นเซอร์ รอกด SW1 วิ่งตามเส้นนับทางแยก แล้วหยุดเมื่อครบจำนวนที่กำหนด\n\n' +

    'ANSWER:\n'
  );
}

async function checkOllama() {
  try {
    var r = await fetchWithTimeout(OLLAMA_TAGS, { method: 'GET' }, 2000);
    if (!r.ok) return { available: false };
    var data = await r.json();
    var models = (data.models || []).map(function(m) { return m.name; });
    return { available: true, models: models };
  } catch (e) {
    return { available: false };
  }
}

async function askOllama(prompt, model) {
  var r = await fetchWithTimeout(
    OLLAMA_GENERATE,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: model, prompt: prompt, stream: false }),
    },
    120000
  );
  if (!r.ok) throw new Error('Ollama HTTP ' + r.status);
  var data = await r.json();
  return data.response || '';
}

async function askGemini(prompt, apiKey) {
  var r = await fetchWithTimeout(
    GEMINI_URL(apiKey),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
    15000
  );
  if (!r.ok) throw new Error('Gemini HTTP ' + r.status);
  var data = await r.json();
  var c = data.candidates && data.candidates[0];
  return (c && c.content && c.content.parts && c.content.parts[0] && c.content.parts[0].text) || '';
}

var service = {
  getGeminiKey: function() { return localStorage.getItem(LS_GEMINI_KEY) || ''; },
  setGeminiKey: function(k) { localStorage.setItem(LS_GEMINI_KEY, k); },
  getOllamaModel: function() { return localStorage.getItem(LS_OLLAMA_MODEL) || 'qwen2.5:7b'; },
  setOllamaModel: function(m) { localStorage.setItem(LS_OLLAMA_MODEL, m); },
  checkOllama: checkOllama,

  async _ask(prompt) {
    var ollama = await checkOllama();
    if (ollama.available) {
      var model = this.getOllamaModel();
      if (ollama.models.length && !ollama.models.some(function(m) {
        return m.startsWith(model.split(':')[0]);
      })) {
        model = ollama.models[0];
      }
      var text = await askOllama(prompt, model);
      return { text: text, source: 'Ollama', model: model };
    }
    var geminiKey = this.getGeminiKey();
    if (geminiKey) {
      var text2 = await askGemini(prompt, geminiKey);
      return { text: text2, source: 'Gemini', model: 'gemini-2.0-flash' };
    }
    return null;
  },

  // อธิบาย error ในมุมบล็อก พร้อม context ชื่อบล็อกจริง
  async explain(errors, context) {
    return this._ask(buildErrorPrompt(errors, context));
  },

  // แนะนำ block จาก intent + context ของ workspace ปัจจุบัน
  async suggestBlocks(intent, context) {
    return this._ask(buildSuggestPrompt(intent, context));
  },
};

export default service;
