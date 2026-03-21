<template>
  <!-- ใส่ id ให้ root ของคอมโพเนนต์ เพื่อเป็นขอบเขตของตัวแปรและสไตล์ -->
  <div id="mrs" class="app">
    <div class="left"><canvas id="view" width="900" height="600"></canvas></div>

    <div class="right">
      <!-- Run / Program -->
      <div class="controls" id="runPanel">
        <button
          id="backBtn"
          class="btn ghost"
          title="กลับหน้าก่อนหน้า"
          aria-label="กลับ"
          @click="goBack"
        >
          ⬅ กลับ
        </button>
        <button id="runBtn" class="btn">▶ Run</button>
        <button id="stopBtn" class="btn secondary">⏸ Stop</button>
        <button id="resetBtn" class="btn danger">⟲ Reset</button>
        <button id="placeBtn" class="btn secondary">
          📍 วางบนสนาม/จุดปล่อย
        </button>

        <label
          >โปรแกรม
          <select id="program">
            <option value="pid8">PID (N-sensor)</option>
            <option value="arduino">Arduino (custom)</option>
          </select>
        </label>
        <label
          >ความเร็วซิม
          <input
            id="speed"
            type="range"
            min="0.2"
            max="4"
            step="0.1"
            value="1"
          />
          <input
            id="speedNum"
            type="number"
            min="0.2"
            max="4"
            step="0.1"
            value="1"
          />
          <span id="speedVal">1.0x</span>
        </label>
      </div>

      <!-- Tuning -->
      <div class="controls" id="tuning">
        <label class="row"
          >Motor
          <input
            id="motor"
            type="range"
            min="0"
            max="100"
            step="1"
            value="80"
          />
          <input
            id="motorNum"
            type="number"
            min="0"
            max="100"
            step="1"
            value="80"
          />
          <span id="motorVal">80%</span>
        </label>

        <!-- (ซ่อนด้วย JS) -->
        <label class="row"
          >MotorMax
          <input
            id="motorMax"
            type="range"
            min="0"
            max="100"
            step="1"
            value="100"
          />
          <input
            id="motorMaxNum"
            type="number"
            min="0"
            max="100"
            step="1"
            value="100"
          />
          <span id="motorMaxVal">100%</span>
        </label>
        <label class="row"
          >Base
          <input id="base" type="range" min="0" max="100" step="1" value="47" />
          <input
            id="baseNum"
            type="number"
            min="0"
            max="100"
            step="1"
            value="47"
          />
          <span id="baseVal">47%</span>
        </label>
        <label class="row"
          >Turn Power
          <input id="turn" type="range" min="0" max="100" step="1" value="31" />
          <input
            id="turnNum"
            type="number"
            min="0"
            max="100"
            step="1"
            value="31"
          />
          <span id="turnVal">31%</span>
        </label>

        <label class="row"
          >Kp
          <input id="kp" type="range" min="0" max="200" step="1" value="5" />
          <input
            id="kpNum"
            type="number"
            min="0"
            max="200"
            step="1"
            value="5"
          />
          <span id="kpVal">5</span>
        </label>
        <label class="row"
          >Ki
          <input id="ki" type="range" min="0" max="5" step="0.05" value="0" />
          <input
            id="kiNum"
            type="number"
            min="0"
            max="5"
            step="0.05"
            value="0"
          />
          <span id="kiVal">0.00</span>
        </label>
        <label class="row"
          >Kd
          <input id="kd" type="range" min="0" max="300" step="1" value="0" />
          <input
            id="kdNum"
            type="number"
            min="0"
            max="300"
            step="1"
            value="0"
          />
          <span id="kdVal">0</span>
        </label>
        <label class="row"
          >Delay
          <input id="delay" type="range" min="1" max="30" step="1" value="10" />
          <input
            id="delayNum"
            type="number"
            min="1"
            max="30"
            step="1"
            value="10"
          />
          <span id="delayVal">10ms</span>
        </label>
        <label class="row"
          >Threshold
          <input
            id="threshold"
            type="range"
            min="30"
            max="200"
            step="1"
            value="120"
          />
          <input
            id="thresholdNum"
            type="number"
            min="30"
            max="200"
            step="1"
            value="120"
          />
          <span id="thresholdVal">120</span>
        </label>
        <label class="row"
          >Sensor Forward
          <input
            id="sForward"
            type="range"
            min="5"
            max="50"
            step="1"
            value="22"
          />
          <input
            id="sForwardNum"
            type="number"
            min="5"
            max="50"
            step="1"
            value="22"
          />
          <span id="sForwardVal">22px</span>
        </label>
        <label class="row"
          >Sensor Lateral
          <input
            id="sLateral"
            type="range"
            min="5"
            max="50"
            step="1"
            value="25"
          />
          <input
            id="sLateralNum"
            type="number"
            min="5"
            max="50"
            step="1"
            value="25"
          />
          <span id="sLateralVal">25px</span>
        </label>
        <label class="row"
          >Sensor Count
          <input id="sCount" type="range" min="2" max="32" step="1" value="8" />
          <input
            id="sCountNum"
            type="number"
            min="2"
            max="32"
            step="1"
            value="8"
          />
          <span id="sCountVal">8</span>
        </label>
      </div>

      <!-- Track Builder -->
      <div class="controls" id="builderPanel">
        <strong>Track Builder</strong>
        <button id="clearTrackBtn" class="btn danger">🧹 เคลียร์สนาม</button>
        <button id="importImgBtn" class="btn ghost">🖼️ นำเข้าภาพสนาม</button>
        <input id="importImgInput" type="file" accept="image/*" hidden />
        <button id="saveTrackBtn" class="btn ghost">
          💾 บันทึกสนาม (JSON)
        </button>
        <button id="loadTrackBtn" class="btn ghost">📂 โหลดสนาม</button>
        <input
          id="loadTrackInput"
          type="file"
          accept="application/json"
          hidden
        />
        <button id="exportPNGBtn" class="btn ghost">🖨️ ส่งออก PNG</button>
        <button id="templateCircleBtn" class="btn ghost">⚪ วงกลม</button>
        <button id="templateRectBtn" class="btn ghost">▭ สี่เหลี่ยม</button>
        <button id="templateTriBtn" class="btn ghost">▲ สามเหลี่ยม</button>
        <button id="templateLineBtn" class="btn ghost">／ เส้นตรง</button>
        <button id="templateArcBtn" class="btn ghost">◠ โค้ง (Arc)</button>

        <label
          >ชนิดที่เพิ่ม
          <select id="newShapeType">
            <option value="line">Line</option>
            <option value="circle">Circle</option>
            <option value="rect">Rect</option>
            <option value="triangle">Triangle</option>
            <option value="arc">Arc</option>
          </select>
        </label>
        <button id="addShapeBtn" class="btn secondary">➕ เพิ่มชิ้นส่วน</button>
        <label
          >ชิ้นส่วน
          <select id="shapeList" style="min-width: 200px"></select>
        </label>
        <button id="dupShapeBtn" class="btn secondary">⎘ คัดลอก</button>
        <button id="delShapeBtn" class="btn danger">🗑️ ลบ</button>

        <div id="propPanel" class="props" style="width: 100%">
          <label id="prop-width-row" class="row"
            >เส้นหนา
            <input id="prop-width" type="range" min="2" max="40" step="1" />
            <input id="prop-widthNum" type="number" min="2" max="40" step="1" />
            <span id="prop-widthVal"></span>
          </label>
          <!-- Circle -->
          <label data-for="circle" class="row"
            >cx
            <input id="prop-cx" type="range" min="0" max="900" step="1" />
            <input id="prop-cxNum" type="number" min="0" max="900" step="1" />
            <span id="prop-cxVal"></span>
          </label>
          <label data-for="circle" class="row"
            >cy
            <input id="prop-cy" type="range" min="0" max="600" step="1" />
            <input id="prop-cyNum" type="number" min="0" max="600" step="1" />
            <span id="prop-cyVal"></span>
          </label>
          <label data-for="circle" class="row"
            >radius
            <input id="prop-r" type="range" min="10" max="500" step="1" />
            <input id="prop-rNum" type="number" min="10" max="500" step="1" />
            <span id="prop-rVal"></span>
          </label>
          <!-- Line -->
          <label data-for="line" class="row"
            >cx
            <input id="prop-lcx" type="range" min="0" max="900" step="1" />
            <input id="prop-lcxNum" type="number" min="0" max="900" step="1" />
            <span id="prop-lcxVal"></span>
          </label>
          <label data-for="line" class="row"
            >cy
            <input id="prop-lcy" type="range" min="0" max="600" step="1" />
            <input id="prop-lcyNum" type="number" min="0" max="600" step="1" />
            <span id="prop-lcyVal"></span>
          </label>
          <label data-for="line" class="row"
            >length
            <input id="prop-llen" type="range" min="20" max="1200" step="1" />
            <input
              id="prop-llenNum"
              type="number"
              min="20"
              max="1200"
              step="1"
            />
            <span id="prop-llenVal"></span>
          </label>
          <label data-for="line" class="row"
            >angle (°)
            <input
              id="prop-lang"
              type="range"
              min="0"
              max="360"
              step="1"
              data-angle="1"
            />
            <input id="prop-langNum" type="number" min="0" max="360" step="1" />
            <span id="prop-langVal"></span>
          </label>
          <!-- Rect -->
          <label data-for="rect" class="row"
            >cx
            <input id="prop-rcx" type="range" min="0" max="900" step="1" />
            <input id="prop-rcxNum" type="number" min="0" max="900" step="1" />
            <span id="prop-rcxVal"></span>
          </label>
          <label data-for="rect" class="row"
            >cy
            <input id="prop-rcy" type="range" min="0" max="600" step="1" />
            <input id="prop-rcyNum" type="number" min="0" max="600" step="1" />
            <span id="prop-rcyVal"></span>
          </label>
          <label data-for="rect" class="row"
            >width
            <input id="prop-rw" type="range" min="20" max="900" step="1" />
            <input id="prop-rwNum" type="number" min="20" max="900" step="1" />
            <span id="prop-rwVal"></span>
          </label>
          <label data-for="rect" class="row"
            >height
            <input id="prop-rh" type="range" min="20" max="600" step="1" />
            <input id="prop-rhNum" type="number" min="20" max="600" step="1" />
            <span id="prop-rhVal"></span>
          </label>
          <label data-for="rect" class="row"
            >angle (°)
            <input
              id="prop-rang"
              type="range"
              min="0"
              max="360"
              step="1"
              data-angle="1"
            />
            <input id="prop-rangNum" type="number" min="0" max="360" step="1" />
            <span id="prop-rangVal"></span>
          </label>
          <!-- Triangle -->
          <label data-for="triangle" class="row"
            >cx
            <input id="prop-tcx" type="range" min="0" max="900" step="1" />
            <input id="prop-tcxNum" type="number" min="0" max="900" step="1" />
            <span id="prop-tcxVal"></span>
          </label>
          <label data-for="triangle" class="row"
            >cy
            <input id="prop-tcy" type="range" min="0" max="600" step="1" />
            <input id="prop-tcyNum" type="number" min="0" max="600" step="1" />
            <span id="prop-tcyVal"></span>
          </label>
          <label data-for="triangle" class="row"
            >base width
            <input id="prop-tw" type="range" min="20" max="900" step="1" />
            <input id="prop-twNum" type="number" min="20" max="900" step="1" />
            <span id="prop-twVal"></span>
          </label>
          <label data-for="triangle" class="row"
            >height
            <input id="prop-th" type="range" min="20" max="600" step="1" />
            <input id="prop-thNum" type="number" min="20" max="600" step="1" />
            <span id="prop-thVal"></span>
          </label>
          <label data-for="triangle" class="row"
            >angle (°)
            <input
              id="prop-tang"
              type="range"
              min="0"
              max="360"
              step="1"
              data-angle="1"
            />
            <input id="prop-tangNum" type="number" min="0" max="360" step="1" />
            <span id="prop-tangVal"></span>
          </label>
          <!-- Arc -->
          <label data-for="arc" class="row"
            >cx
            <input id="prop-acx" type="range" min="0" max="900" step="1" />
            <input id="prop-acxNum" type="number" min="0" max="900" step="1" />
            <span id="prop-acxVal"></span>
          </label>
          <label data-for="arc" class="row"
            >cy
            <input id="prop-acy" type="range" min="0" max="600" step="1" />
            <input id="prop-acyNum" type="number" min="0" max="600" step="1" />
            <span id="prop-acyVal"></span>
          </label>
          <label data-for="arc" class="row"
            >radius
            <input id="prop-ar" type="range" min="10" max="500" step="1" />
            <input id="prop-arNum" type="number" min="10" max="500" step="1" />
            <span id="prop-arVal"></span>
          </label>
          <label data-for="arc" class="row"
            >start (°)
            <input
              id="prop-aStart"
              type="range"
              min="0"
              max="360"
              step="1"
              data-angle="1"
            />
            <input
              id="prop-aStartNum"
              type="number"
              min="0"
              max="360"
              step="1"
            />
            <span id="prop-aStartVal"></span>
          </label>
          <label data-for="arc" class="row"
            >end (°)
            <input
              id="prop-aEnd"
              type="range"
              min="0"
              max="360"
              step="1"
              data-angle="1"
            />
            <input id="prop-aEndNum" type="number" min="0" max="360" step="1" />
            <span id="prop-aEndVal"></span>
          </label>
        </div>
      </div>

      <!-- Spawn -->
      <div class="controls" id="spawnPanel">
        <button id="addSpawnBtn" class="btn secondary">➕ Add Spawn</button>
        <button id="spawnNowBtn" class="btn">🚀 Spawn</button>
        <button id="delSpawnBtn" class="btn danger">🗑️ Delete</button>
        <label
          >จุดปล่อย
          <select id="spawnList"></select
        ></label>
        <label
          ><input type="checkbox" id="reverseTangent" /> กลับทิศตอนสร้าง</label
        >
        <label
          >ทิศทาง (°)
          <input
            id="spawnAngle"
            type="range"
            min="0"
            max="360"
            step="1"
            value="0"
          />
          <input
            id="spawnAngleNum"
            type="number"
            min="0"
            max="360"
            step="1"
            value="0"
          />
          <span id="spawnAngleVal">0°</span>
        </label>
        <span class="subtle"
          >คลิกบน "เส้น" เพื่อสร้างจุดปล่อย (Shift = กลับทิศชั่วคราว)</span
        >
      </div>

      <!-- Arduino Controller -->
      <div class="controls" id="arduinoPanel">
        <strong>Arduino Controller</strong>
        <button id="compileBtn" class="btn">⚙️ Compile &amp; Load</button>
        <span class="subtle"
          >เลือกโปรแกรมเป็น “Arduino (custom)” แล้วกด ▶ Run</span
        >
        <textarea id="arduinoCode">
int BASE = 50;   // ความเร็วฐาน (%)
int KP   = 30;
int KD   = 10;
int lastSeen = 1; // -1 = left, +1 = right
int prevE = 0;

void setup(){ setMotorMax(100); } // หน่วย % (0..100)

void loop(){
  int n = getSensor().count;   // ใช้กับ 2..32 ตัว
  long sum = 0, sumW = 0;
  for (int i=0; i<n; i++) {
    int s = digitalRead(i);    // 0/1 จาก threshold
    sum  += s;
    sumW += s * (2*i - (n-1)); // น้ำหนักซ้ายติดลบ ขวาติดบวก
  }
  int e;
  if (sum > 0) {
    e = (sumW) | 0;
    if (e != 0) lastSeen = (e > 0) ? +1 : -1;
  } else {
    e = 4 * lastSeen;          // ไม่เห็นเส้น → หมุนกลับทิศล่าสุด
  }
  int dE = e - prevE; prevE = e;
  int turn  = KP*e + KD*dE;    // หน่วยเป็น %
  int left  = BASE + turn;
  int right = BASE - turn;
  setMotors(constrain(left,-100,100), constrain(right,-100,100));
}
        </textarea>
        <div class="testlog" id="compileLog">
          (เขียนโค้ดแล้วกด ⚙️ Compile &amp; Load)
        </div>
      </div>

      <div class="testlog" id="testlog">
        (ระบบจะแสดงข้อความ/คำเตือนต่างๆ ที่นี่)
      </div>
      <div class="hint">
        โหมด Arduino จะคอมไพล์เป็น JS และรันในสcopeจำกัด (ปิดการเข้าถึง
        window/document) — เลือก <span class="kbd">PID (N-sensor)</span> หรือ
        <span class="kbd">Arduino</span> แล้วจูนจากสไลเดอร์/ตัวเลขได้เลย
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "MiniRobotSimulator",
  methods: {
    goBack() {
      // มีหน้าเดิมให้ย้อน → ย้อนแล้ว "รีโหลด" หน้าที่ไปถึง
      if (window.history.length > 1) {
        const onPop = () => {
          window.removeEventListener("popstate", onPop);
          //window.location.reload();
        };
        window.addEventListener("popstate", onPop, { once: true });
        if (this.$router && this.$router.back) this.$router.back();
        else window.history.back();
        return;
      }

      // ไม่มีหน้าให้ย้อน: ไปหน้าเป้าหมายแล้วรีโหลดให้ชัวร์
      if (this.$router) {
        this.$router
          .push({ name: "Editor" })
          .then(() => window.location.reload())
          .catch(() => {
            this.$router.push("/").finally(() => window.location.reload());
          });
        return;
      }

      // โหมดไม่มี Router
      if (location.hash) {
        location.hash = "#/editor";
        window.location.reload();
      } else {
        window.location.replace("/");
      }
    },
  },

  mounted() {
    // ===== Canvas layers =====
    const canvas = document.getElementById("view");
    const ctx = canvas.getContext("2d");
    const trackCanvas = document.createElement("canvas");
    trackCanvas.width = canvas.width;
    trackCanvas.height = canvas.height;
    const trackCtx = trackCanvas.getContext("2d");

    // helper: CSS var → color (จำกัดให้อยู่ในคอมโพเนนต์ #mrs)
    function cssVar(name) {
      const host =
        document.getElementById("mrs") /* โหนดครอบคอมโพเนนต์ */ ||
        document.documentElement;
      return getComputedStyle(host).getPropertyValue(name).trim();
    }

    // ===== Track objects =====
    const shapes = [];
    const TRACK_BG = "#ffffff";
    const TRACK_COLOR = "#000000";
    const DEFAULT_LINE_WIDTH = 5;

    const ANGLE_SNAPS = [0, 90, 180, 270, 360];
    const SNAP_TOL = 4;
    const byId = (id) => document.getElementById(id);

    // ===== NEW: UI mode switcher (Arduino vs Normal) =====
    function setUIMode(mode) {
      const runPanel = byId("runPanel"),
        tuning = byId("tuning"),
        builder = byId("builderPanel"),
        spawn = byId("spawnPanel"),
        arduino = byId("arduinoPanel");
      if (mode === "arduino") {
        runPanel.classList.remove("hidden");
        arduino.classList.remove("hidden");
        tuning.classList.add("hidden");
        builder.classList.add("hidden");
        spawn.classList.add("hidden");
        if (typeof addSpawnMode !== "undefined") {
          addSpawnMode = false;
          canvas.classList.remove("crosshair");
        }
      } else {
        runPanel.classList.remove("hidden");
        tuning.classList.remove("hidden");
        builder.classList.remove("hidden");
        spawn.classList.remove("hidden");
        arduino.classList.add("hidden");
      }
    }

    // ===== Utils =====
    function deg2rad(d) {
      return (d * Math.PI) / 180;
    }
    function rad2deg(r) {
      return ((r * 180) / Math.PI + 360) % 360;
    }
    function normalizeDeg(d) {
      d %= 360;
      if (d < 0) d += 360;
      return d;
    }
    function applyAngleSnap(d) {
      d = normalizeDeg(d);
      for (const s of ANGLE_SNAPS) {
        if (Math.abs(d - s) <= SNAP_TOL || Math.abs(d + 360 - s) <= SNAP_TOL)
          return s === 360 ? 0 : s;
      }
      return d;
    }
    function normalizeAngle(a) {
      return Math.atan2(Math.sin(a), Math.cos(a));
    }
    function clamp(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }
    function norm2pi(a) {
      a %= Math.PI * 2;
      return a < 0 ? a + Math.PI * 2 : a;
    }

    // ===== Track draw + pixel cache =====
    let trackData = null,
      trackW = trackCanvas.width,
      trackH = trackCanvas.height;
    function drawTrackFromShapes() {
      trackCtx.clearRect(0, 0, trackCanvas.width, trackCanvas.height);
      trackCtx.fillStyle = TRACK_BG;
      trackCtx.fillRect(0, 0, trackCanvas.width, trackCanvas.height);
      trackCtx.strokeStyle = TRACK_COLOR;
      trackCtx.lineCap = "round";
      trackCtx.lineJoin = "round";
      for (const s of shapes) {
        trackCtx.save();
        if (s.type === "image") {
          const iw = s.img.width,
            ih = s.img.height,
            cw = trackCanvas.width,
            ch = trackCanvas.height;
          const scale = Math.min(cw / iw, ch / ih);
          const w = iw * scale,
            h = ih * scale,
            x = (cw - w) / 2,
            y = (ch - h) / 2;
          trackCtx.drawImage(s.img, x, y, w, h);
        } else {
          trackCtx.lineWidth = s.width || DEFAULT_LINE_WIDTH;
          if (s.type === "circle") {
            trackCtx.beginPath();
            trackCtx.arc(s.cx, s.cy, s.r, 0, Math.PI * 2);
            trackCtx.stroke();
          } else if (s.type === "line") {
            trackCtx.translate(s.cx, s.cy);
            trackCtx.rotate(s.ang || 0);
            trackCtx.beginPath();
            trackCtx.moveTo(-s.len / 2, 0);
            trackCtx.lineTo(s.len / 2, 0);
            trackCtx.stroke();
          } else if (s.type === "rect") {
            trackCtx.translate(s.cx, s.cy);
            trackCtx.rotate(s.ang || 0);
            trackCtx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
          } else if (s.type === "triangle") {
            const v = triangleVertsWorld(s);
            trackCtx.beginPath();
            trackCtx.moveTo(v[0].x, v[0].y);
            trackCtx.lineTo(v[1].x, v[1].y);
            trackCtx.lineTo(v[2].x, v[2].y);
            trackCtx.closePath();
            trackCtx.stroke();
          } else if (s.type === "arc") {
            const a0 = s.a0 || 0,
              a1 = s.a1 || 0;
            trackCtx.beginPath();
            trackCtx.arc(s.cx, s.cy, s.r, a0, a1, false);
            trackCtx.stroke();
          }
        }
        trackCtx.restore();
      }
    }
    function triangleVertsWorld(s) {
      const a = s.ang || 0,
        c = Math.cos(a),
        sn = Math.sin(a);
      const pts = [
        { x: 0, y: -s.h / 2 },
        { x: -s.w / 2, y: s.h / 2 },
        { x: s.w / 2, y: s.h / 2 },
      ];
      return pts.map((p) => ({
        x: s.cx + c * p.x - sn * p.y,
        y: s.cy + sn * p.x + c * p.y,
      }));
    }
    function rebuildTrack() {
      drawTrackFromShapes();
      trackW = trackCanvas.width;
      trackH = trackCanvas.height;
      trackData = trackCtx.getImageData(0, 0, trackW, trackH).data;
      draw();
    }
    function lumAt(x, y) {
      x = x | 0;
      y = y | 0;
      if (x < 0 || y < 0 || x >= trackW || y >= trackH) return 255;
      const i = (y * trackW + x) * 4;
      const r = trackData[i],
        g = trackData[i + 1],
        b = trackData[i + 2];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    // ===== Global tuning params =====
    const params = {
      motorMax: 100,
      base: 47,
      turn: 31,
      kp: 5,
      ki: 0,
      kd: 0,
      delay: 10,
      threshold: 120,
    };

    // ===== เพิ่มโมเดลความสมจริงของระบบ =====
    const model = {
      realism: true, // ปิด/เปิดความสมจริงอย่างไว
      motorTau: 0.12, // s  หน่วงของมอเตอร์ (PWM -> ความเร็วจริง)
      maxAccel: 450, // px/s^2 จำกัดความเร่ง
      staticFricPWM: 6, // %  เดดโซน (เสียดทานนิ่ง)
      slipJitter: 0.015, // สุ่มลื่นไถลเล็กน้อย (0..0.03)
      sensorTau: 0.02, // s  low-pass filter สัญญาณเซนเซอร์
      sensorLag: 0.02, // s  ดีเลย์สัญญาณเซนเซอร์
    };

    // ===== Robot model =====
    const robot = {
      x: 650,
      y: 300,
      theta: -Math.PI / 2,
      vL: 0,
      vR: 0,
      encL: 0,
      encR: 0,
      radius: 16,
      motorMax: 100,
    };
    let sensor = { forward: 22, lateral: 25, count: 8 };
    const wheelBase = 60,
      maxSpeed = 100; // px/s
    let simRunning = false,
      lastTs = performance.now(),
      simTime = 0,
      speedScale = 1;

    // NEW: ตำแหน่งที่ผู้ใช้ลากไว้
    let userPlacedPose = null;

    function setMotorMax(m) {
      robot.motorMax = clamp(m | 0, 0, 100);
    }

    // ===== ปรับมอเตอร์ให้มี Lag/Accel limit/Dead-zone =====
    let motorCmd = { left: 0, right: 0 }; // คำสั่ง PWM ปัจจุบัน (-100..100)

    function motorL(s) {
      motorCmd.left = clamp(s, -robot.motorMax, robot.motorMax);
    }
    function motorR(s) {
      motorCmd.right = clamp(s, -robot.motorMax, robot.motorMax);
    }
    const lastCmd = { left: 0, right: 0 };
    function setMotors(l, r) {
      const cl = clamp(l, -robot.motorMax, robot.motorMax);
      const cr = clamp(r, -robot.motorMax, robot.motorMax);
      lastCmd.left = cl;
      lastCmd.right = cr;
      motorCmd.left = cl;
      motorCmd.right = cr;
    }

    // === Sensor placement for N sensors ===
    function sensorLocalPos(i) {
      const n = Math.max(1, sensor.count | 0);
      const t = n === 1 ? 0.5 : i / (n - 1);
      const lat = (t * 2 - 1) * sensor.lateral;
      return { x: sensor.forward, y: lat };
    }
    function sensorWorldPos(i) {
      const p = sensorLocalPos(i);
      const c = Math.cos(robot.theta),
        s = Math.sin(robot.theta);
      return { x: robot.x + c * p.x - s * p.y, y: robot.y + s * p.x + c * p.y };
    }

    // ===== Sampling =====
    function sampleTrack(x, y) {
      const lum = lumAt(Math.round(x), Math.round(y));
      return lum < params.threshold ? 1 : 0;
    }
    function sampleTrackAnalog3x3(x, y) {
      let sum = 0;
      const xx = Math.round(x),
        yy = Math.round(y);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          sum += (255 - lumAt(xx + dx, yy + dy)) / 255;
        }
      }
      return sum / 9;
    }
    function readLine(i) {
      const p = sensorWorldPos(i);
      return sampleTrack(p.x, p.y);
    }
    function readAllSensors() {
      const n = Math.max(1, sensor.count | 0),
        arr = new Array(n);
      for (let i = 0; i < n; i++) {
        const p = sensorWorldPos(i);
        arr[i] = sampleTrack(p.x, p.y) ? 1 : 0;
      }
      return arr;
    }
    function readAllSensorsAnalog() {
      const n = Math.max(1, sensor.count | 0),
        arr = new Array(n);
      for (let i = 0; i < n; i++) {
        const p = sensorWorldPos(i);
        arr[i] = sampleTrackAnalog3x3(p.x, p.y);
      }
      return arr;
    }
    function millis() {
      return simTime | 0;
    }

    function resetRobot() {
      robot.x = 650;
      robot.y = 300;
      robot.theta = -Math.PI / 2;
      robot.vL = robot.vR = 0;
      robot.encL = robot.encR = 0;
      simTime = 0;
      setMotorMax(params.motorMax);
    }
    resetRobot();

    // ===== Rendering =====
    let S = [],
      Ls = 0,
      Rs = 0;
    let debugPID = { pos: "-", err: "-", u: "-" };
    function draw() {
      ctx.drawImage(trackCanvas, 0, 0);
      drawSelectionOverlay();
      drawSpawns();
      // robot
      ctx.save();
      ctx.translate(robot.x, robot.y);
      ctx.rotate(robot.theta);
      ctx.fillStyle = "#4f46e5";
      ctx.beginPath();
      ctx.arc(0, 0, robot.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(robot.radius, 0);
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.fillRect(-robot.radius, -robot.radius - 4, 12, 8);
      ctx.fillRect(-robot.radius, robot.radius - 4, 12, 8);
      for (let i = 0; i < sensor.count; i++) {
        const p = sensorLocalPos(i);
        const val = S[i] ? 1 : 0;
        ctx.fillStyle = val ? "#16a34a" : "#dc2626";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      // HUD
      ctx.fillStyle = "#0008";
      ctx.fillRect(10, 10, 180, 224);
      ctx.fillStyle = "#fff";
      ctx.font = "12px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(`vL: ${robot.vL.toFixed(1)} px/s`, 20, 28);
      ctx.fillText(`vR: ${robot.vR.toFixed(1)} px/s`, 20, 44);
      ctx.fillText(`L: ${Ls}  R: ${Rs}`, 20, 60);
      ctx.fillText(
        `S(${sensor.count}): ${S.map((v) => (v ? 1 : 0)).join("")}`,
        20,
        76
      );
      ctx.fillText(`t: ${millis()} ms`, 20, 92);
      ctx.fillText(`thresh: ${params.threshold}`, 20, 108);
      ctx.fillText(
        `sensor fwd=${sensor.forward}px lat=${sensor.lateral}px`,
        20,
        124
      );
      ctx.fillText(
        `#shapes: ${shapes.length}  #spawns: ${spawnPoints.length}`,
        20,
        140
      );
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(`posIdx≈ ${debugPID.pos}`, 20, 164);
      ctx.fillText(`err= ${debugPID.err}`, 20, 180);
      ctx.fillText(`u= ${debugPID.u}`, 20, 196);
      ctx.fillText(
        `lastCmd L=${Math.round(lastCmd.left)}% R=${Math.round(
          lastCmd.right
        )}%`,
        20,
        212
      );
    }

    function drawSelectionOverlay() {
      if (selectedIndex < 0 || selectedIndex >= shapes.length) return;
      const s = shapes[selectedIndex];
      if (s.type === "image") return;
      const accent = cssVar("--accent") || "#f59e0b";
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = (s.width || DEFAULT_LINE_WIDTH) + 2;
      ctx.setLineDash([6, 6]);
      if (s.type === "circle") {
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, s.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.type === "line") {
        ctx.translate(s.cx, s.cy);
        ctx.rotate(s.ang || 0);
        ctx.beginPath();
        ctx.moveTo(-s.len / 2, 0);
        ctx.lineTo(s.len / 2, 0);
        ctx.stroke();
      } else if (s.type === "rect") {
        ctx.translate(s.cx, s.cy);
        ctx.rotate(s.ang || 0);
        ctx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
      } else if (s.type === "triangle") {
        const v = triangleVertsWorld(s);
        ctx.beginPath();
        ctx.moveTo(v[0].x, v[0].y);
        ctx.lineTo(v[1].x, v[1].y);
        ctx.lineTo(v[2].x, v[2].y);
        ctx.closePath();
        ctx.stroke();
      } else if (s.type === "arc") {
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, s.r, s.a0 || 0, s.a1 || 0, false);
        ctx.stroke();
      }
      ctx.restore();
    }

    // ===== Physics (ปรับให้มี motor lag/accel/dead-zone) =====
    function physics(dt) {
      const pwmL = motorCmd.left,
        pwmR = motorCmd.right;
      const tgtL = (pwmL / 100) * maxSpeed;
      const tgtR = (pwmR / 100) * maxSpeed;

      if (model.realism) {
        const tau = Math.max(model.motorTau, 1e-3);
        const aL = (tgtL - robot.vL) / tau;
        const aR = (tgtR - robot.vR) / tau;
        const aLim = model.maxAccel;
        const dvL = clamp(aL, -aLim, aLim) * dt;
        const dvR = clamp(aR, -aLim, aLim) * dt;
        let vL = robot.vL + dvL;
        let vR = robot.vR + dvR;

        const dead = (model.staticFricPWM / 100) * maxSpeed;
        if (Math.abs(tgtL) < dead) vL = 0;
        if (Math.abs(tgtR) < dead) vR = 0;

        if (model.slipJitter > 0) {
          vL *= 1 + (Math.random() * 2 - 1) * model.slipJitter;
          vR *= 1 + (Math.random() * 2 - 1) * model.slipJitter;
        }
        robot.vL = vL;
        robot.vR = vR;
      } else {
        robot.vL = tgtL;
        robot.vR = tgtR;
      }

      const vL = robot.vL,
        vR = robot.vR;
      const v = (vR + vL) / 2,
        omega = (vR - vL) / wheelBase;
      robot.theta = normalizeAngle(robot.theta + omega * dt);
      robot.x += v * Math.cos(robot.theta) * dt;
      robot.y += v * Math.sin(robot.theta) * dt;
      robot.encL += Math.abs(vL) * dt;
      robot.encR += Math.abs(vR) * dt;
      simTime += dt * 1000;
    }

    // ===== Controllers =====
    let I = 0,
      prevE = 0,
      lastSeen = 1,
      lastPosIdx = null;
    const I_MAX = 3;
    let Df = 0; // derivative filtered

    // PID weighted (N-sensor) + sensor lag + derivative filter
    function ctrlPID_weighted(dt) {
      const raw = readAllSensorsAnalog(); // 0..1

      // --- Sensor low-pass + lag queue ---
      if (
        !ctrlPID_weighted._lp ||
        ctrlPID_weighted._lp.length !== sensor.count
      ) {
        ctrlPID_weighted._lp = new Array(sensor.count).fill(0);
        ctrlPID_weighted._q = [];
      }
      const lp = ctrlPID_weighted._lp;
      const q = ctrlPID_weighted._q;

      const alphaS = model.realism
        ? Math.exp(-dt / Math.max(model.sensorTau, 1e-3))
        : 0;
      for (let i = 0; i < raw.length; i++) {
        lp[i] = alphaS ? alphaS * lp[i] + (1 - alphaS) * raw[i] : raw[i];
      }
      q.push(lp.slice());
      const lagSteps = model.realism
        ? Math.max(0, Math.round(model.sensorLag / Math.max(dt, 1e-3)))
        : 0;
      while (q.length > lagSteps + 1) q.shift();
      const vals = lagSteps > 0 && q.length > lagSteps ? q[0] : lp;

      // --- Weighted position index ---
      const n = vals.length;
      const center = (n - 1) / 2;
      let s = 0,
        sw = 0;
      for (let i = 0; i < n; i++) {
        s += vals[i];
        sw += vals[i] * i;
      }
      let posIdx;
      if (s > 1e-6) {
        posIdx = sw / s;
        lastPosIdx = posIdx;
      } else {
        posIdx = lastPosIdx != null ? lastPosIdx : center;
      }
      let e = center - posIdx;
      if (s <= 1e-6) {
        e = 1.6 * (lastSeen >= 0 ? +1 : -1); // ไม่เห็นเส้น → เด้งตามทิศล่าสุด
        I *= 0.9; // ลดลมอินทิเกรตเตอร์เล็กน้อย
      } else {
        lastSeen = e > 0 ? +1 : -1;
      }

      // --- PID ---
      I = clamp(I + e * dt, -I_MAX, I_MAX);

      // derivative + low-pass
      const Draw = (e - prevE) / Math.max(dt, 1e-3);
      prevE = e;
      const alphaD = 0.7; // 0..1 ยิ่งสูงยิ่งหน่วง (กันส่าย)
      Df = alphaD * Df + (1 - alphaD) * Draw;

      let u = params.kp * e + params.ki * I + params.kd * Df;

      // ลด base เมื่อเลี้ยวหนัก แต่ไม่ให้ติดลบ
      let base = params.base - Math.min(Math.abs(u) * 0.2, 0.9 * params.base);
      base = Math.max(0, base);

      const sat = robot.motorMax;
      let l = base + u,
        r = base - u;

      // saturate + anti-windup (ถ้าดันชนเพดานและทิศเดียวกับ error ให้ดึง I กลับ)
      const lSat = clamp(l, -sat, sat);
      const rSat = clamp(r, -sat, sat);
      if ((l !== lSat || r !== rSat) && Math.sign(e) === Math.sign(u)) {
        I -= e * dt * 0.5;
      }

      setMotors(lSat, rSat);
      debugPID = { pos: posIdx.toFixed(2), err: e.toFixed(2), u: u.toFixed(2) };
    }

    // ===== Arduino =====
    let userProgram = { setup: () => {}, loop: () => {} };
    function preprocessArduinoToJS(src) {
      return src
        .replace(/\bstatic\s+/g, "")
        .replace(
          /\(\s*(?:unsigned\s+)?(?:long|int|float|double|boolean)\s*\)\s*/g,
          ""
        )
        .replace(/\bvoid\s+setup\s*\(\s*\)/g, "function setup()")
        .replace(/\bvoid\s+loop\s*\(\s*\)/g, "function loop()")
        .replace(/\blong\b/g, "let")
        .replace(/\bint\b/g, "let")
        .replace(/\bfloat\b/g, "let")
        .replace(/\bdouble\b/g, "let")
        .replace(/\bboolean\b/g, "let");
    }
    const arduinoAPI = {
      digitalRead: (pin) =>
        pin >= 0 && pin < sensor.count ? (readLine(pin) ? 1 : 0) : 0,
      millis: () => millis(),
      constrain: (x, a, b) => clamp(x, a, b),
      setMotors: (l, r) => setMotors(l, r),
      motorL: (v) => motorL(v),
      motorR: (v) => motorR(v),
      setMotorMax: (m) => setMotorMax(m),
      getParams: () => ({ ...params }),
      getSensor: () => ({ ...sensor }),
      getLastCmd: () => ({ ...lastCmd }),
    };
    function compileUserCode(src) {
      const logEl = byId("compileLog");
      try {
        const js = preprocessArduinoToJS(src);
        const wrapped = `"use strict";
return (api)=>{
  const { digitalRead, millis, constrain, setMotors, motorL, motorR, setMotorMax, getParams, getSensor, getLastCmd } = api;
  const window=undefined, document=undefined, globalThis=undefined, Function=undefined, eval=undefined;
  ${js}
  return { setup:(typeof setup==='function')?setup:()=>{}, loop:(typeof loop==='function')?loop:()=>{} };
}`;
        const factory = new Function(wrapped)();
        userProgram = factory(arduinoAPI);
        try {
          userProgram.setup();
        } catch (_) {}
        logEl.textContent = "✅ Compiled & Loaded (พร้อมใช้งานในโหมด Arduino)";
      } catch (e) {
        logEl.textContent =
          "❌ Compile error: " + (e && e.message ? e.message : e);
        userProgram = { setup: () => {}, loop: () => {} };
      }
    }

    let controller = "pid8",
      controlAccum = 0;
    let lastWarnTs = 0;
    function controlOnce(dtCtrl) {
      S = readAllSensors();
      Ls = S[0] | 0;
      Rs = S[sensor.count - 1] | 0;
      if (controller === "pid8") ctrlPID_weighted(dtCtrl);
      else if (controller === "arduino") {
        const t0 = performance.now();
        try {
          userProgram.loop();
        } catch (_) {}
        const dt = performance.now() - t0;
        if (dt > 8 && performance.now() - lastWarnTs > 500) {
          byId("testlog").textContent =
            "⚠️ Arduino loop ใช้เวลามาก (>8ms) อาจทำให้ซิมหน่วง";
          lastWarnTs = performance.now();
        }
      } else setMotors(0, 0);
    }

    function step(ts) {
      if (!simRunning) return;
      let dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      dt *= speedScale;
      const dtCtrlTarget = params.delay / 1000;
      controlAccum += dt;
      while (controlAccum >= dtCtrlTarget) {
        controlOnce(dtCtrlTarget);
        controlAccum -= dtCtrlTarget;
      }
      physics(dt);
      draw();
      requestAnimationFrame(step);
    }
    function startSim() {
      if (simRunning) return;
      simRunning = true;
      lastTs = performance.now();
      requestAnimationFrame(step);
    }
    function stopSim() {
      simRunning = false;
    }
    function resetSim() {
      stopSim();
      resetRobot();
      I = 0;
      prevE = 0;
      lastSeen = 1;
      lastPosIdx = null;
      Df = 0;
      controlAccum = 0;
      S = readAllSensors();
      Ls = S[0] | 0;
      Rs = S[sensor.count - 1] | 0;
      debugPID = { pos: "-", err: "-", u: "-" };
      draw();
    }

    // ===== Builder helpers =====
    function addShape(obj) {
      shapes.push(obj);
      refreshShapeList(shapes.length - 1);
      rebuildTrack();
    }
    function addImageShape(img, name) {
      shapes.unshift({ type: "image", img, name: name || "Image" });
      refreshShapeList(0);
      rebuildTrack();
    }
    function duplicateShape(idx) {
      if (idx < 0 || idx >= shapes.length) return;
      const s = shapes[idx];
      let copy;
      if (s.type === "image")
        copy = { type: "image", img: s.img, name: s.name + " (copy)" };
      else copy = JSON.parse(JSON.stringify(s));
      shapes.splice(idx + 1, 0, copy);
      refreshShapeList(idx + 1);
      rebuildTrack();
    }
    function deleteShape(idx) {
      if (idx < 0 || idx >= shapes.length) return;
      shapes.splice(idx, 1);
      refreshShapeList(Math.max(0, idx - 1));
      rebuildTrack();
    }
    function clearTrack() {
      shapes.length = 0;
      refreshShapeList(-1);
      rebuildTrack();
    }

    function tplCircle() {
      clearTrack();
      addShape({
        type: "circle",
        cx: 450,
        cy: 300,
        r: 200,
        width: DEFAULT_LINE_WIDTH,
      });
    }
    function tplRect() {
      clearTrack();
      addShape({
        type: "rect",
        cx: 450,
        cy: 300,
        w: 600,
        h: 360,
        ang: 0,
        width: DEFAULT_LINE_WIDTH,
      });
    }
    function tplLine() {
      clearTrack();
      addShape({
        type: "line",
        cx: 450,
        cy: 300,
        len: 700,
        ang: deg2rad(10),
        width: DEFAULT_LINE_WIDTH,
      });
    }
    function tplTri() {
      clearTrack();
      addShape({
        type: "triangle",
        cx: 450,
        cy: 300,
        w: 500,
        h: 350,
        ang: 0,
        width: DEFAULT_LINE_WIDTH,
      });
    }
    function tplArc() {
      clearTrack();
      addShape({
        type: "arc",
        cx: 450,
        cy: 300,
        r: 220,
        a0: deg2rad(300),
        a1: deg2rad(60),
        width: DEFAULT_LINE_WIDTH,
      });
    }

    const shapeList = byId("shapeList");
    function refreshShapeList(selectIndex = 0) {
      shapeList.innerHTML = "";
      shapes.forEach((s, i) => {
        const opt = document.createElement("option");
        let name =
          s.type === "image"
            ? "Image" + (s.name ? `: ${s.name}` : "")
            : s.type[0].toUpperCase() + s.type.slice(1);
        opt.value = String(i);
        opt.textContent = `${i + 1}. ${name}`;
        shapeList.appendChild(opt);
      });
      if (shapes.length && selectIndex >= 0) {
        shapeList.value = String(Math.min(selectIndex, shapes.length - 1));
        selectedIndex = parseInt(shapeList.value, 10);
        loadProps();
      } else {
        selectedIndex = -1;
        loadProps(true);
      }
      draw();
    }

    // ===== Property panel =====
    function setVal(id, v) {
      const el = byId(id);
      if (el) {
        el.value = v;
        const out = byId(id + "Val");
        if (out) out.textContent = String(v);
      }
    }
    function bindPair(rangeId, numId, setFn) {
      const r = byId(rangeId),
        n = byId(numId),
        out = byId(rangeId + "Val");
      if (!r || !n) return;
      const clampToRange = (v) =>
        clamp(v, parseFloat(r.min), parseFloat(r.max));
      const apply = (v, doSnap = false) => {
        if (doSnap && r.dataset.angle === "1") {
          v = applyAngleSnap(v);
          v = Math.round(v);
        }
        v = clampToRange(v);
        r.value = v;
        n.value = v;
        if (out) out.textContent = v;
        setFn(v);
        rebuildTrack();
      };
      r.oninput = () => apply(parseFloat(r.value), true);
      n.onchange = () => apply(parseFloat(n.value), false);
    }
    function showFor(type) {
      document.querySelectorAll("#propPanel [data-for]").forEach((n) => {
        n.style.display = n.getAttribute("data-for") === type ? "flex" : "none";
      });
    }
    function loadProps(empty = false) {
      const widthRow = byId("prop-width-row");
      if (empty || !shapes.length) {
        showFor("none");
        widthRow.style.display = "flex";
        setVal("prop-width", DEFAULT_LINE_WIDTH);
        setVal("prop-widthNum", DEFAULT_LINE_WIDTH);
        return;
      }
      const s = shapes[parseInt(shapeList.value, 10)];
      function resetNode(id) {
        const old = byId(id);
        if (!old) return;
        const nu = old.cloneNode(true);
        old.parentNode.replaceChild(nu, old);
      }
      [
        "prop-width",
        "prop-widthNum",
        "prop-cx",
        "prop-cxNum",
        "prop-cy",
        "prop-cyNum",
        "prop-r",
        "prop-rNum",
        "prop-lcx",
        "prop-lcxNum",
        "prop-lcy",
        "prop-lcyNum",
        "prop-llen",
        "prop-llenNum",
        "prop-lang",
        "prop-langNum",
        "prop-rcx",
        "prop-rcxNum",
        "prop-rcy",
        "prop-rcyNum",
        "prop-rw",
        "prop-rwNum",
        "prop-rh",
        "prop-rhNum",
        "prop-rang",
        "prop-rangNum",
        "prop-tcx",
        "prop-tcxNum",
        "prop-tcy",
        "prop-tcyNum",
        "prop-tw",
        "prop-twNum",
        "prop-th",
        "prop-thNum",
        "prop-tang",
        "prop-tangNum",
        "prop-acx",
        "prop-acxNum",
        "prop-acy",
        "prop-acyNum",
        "prop-ar",
        "prop-arNum",
        "prop-aStart",
        "prop-aStartNum",
        "prop-aEnd",
        "prop-aEndNum",
      ].forEach(resetNode);
      if (s.type === "image") {
        widthRow.style.display = "none";
        showFor("none");
        return;
      } else {
        widthRow.style.display = "flex";
      }
      setVal("prop-width", s.width || DEFAULT_LINE_WIDTH);
      setVal("prop-widthNum", s.width || DEFAULT_LINE_WIDTH);
      bindPair("prop-width", "prop-widthNum", (v) => {
        s.width = v;
      });
      if (s.type === "circle") {
        showFor("circle");
        setVal("prop-cx", s.cx);
        setVal("prop-cxNum", s.cx);
        setVal("prop-cy", s.cy);
        setVal("prop-cyNum", s.cy);
        setVal("prop-r", s.r);
        setVal("prop-rNum", s.r);
        bindPair("prop-cx", "prop-cxNum", (v) => (s.cx = v));
        bindPair("prop-cy", "prop-cyNum", (v) => (s.cy = v));
        bindPair("prop-r", "prop-rNum", (v) => (s.r = v));
      } else if (s.type === "line") {
        showFor("line");
        setVal("prop-lcx", s.cx);
        setVal("prop-lcxNum", s.cx);
        setVal("prop-lcy", s.cy);
        setVal("prop-lcyNum", s.cy);
        setVal("prop-llen", s.len);
        setVal("prop-llenNum", s.len);
        const angDeg = Math.round(rad2deg(s.ang || 0));
        setVal("prop-lang", angDeg);
        setVal("prop-langNum", angDeg);
        bindPair("prop-lcx", "prop-lcxNum", (v) => (s.cx = v));
        bindPair("prop-lcy", "prop-lcyNum", (v) => (s.cy = v));
        bindPair("prop-llen", "prop-llenNum", (v) => (s.len = v));
        bindPair("prop-lang", "prop-langNum", (v) => (s.ang = deg2rad(v)));
      } else if (s.type === "rect") {
        showFor("rect");
        setVal("prop-rcx", s.cx);
        setVal("prop-rcxNum", s.cx);
        setVal("prop-rcy", s.cy);
        setVal("prop-rcyNum", s.cy);
        setVal("prop-rw", s.w);
        setVal("prop-rwNum", s.w);
        setVal("prop-rh", s.h);
        setVal("prop-rhNum", s.h);
        const angDeg = Math.round(rad2deg(s.ang || 0));
        setVal("prop-rang", angDeg);
        setVal("prop-rangNum", angDeg);
        bindPair("prop-rcx", "prop-rcxNum", (v) => (s.cx = v));
        bindPair("prop-rcy", "prop-rcyNum", (v) => (s.cy = v));
        bindPair("prop-rw", "prop-rwNum", (v) => (s.w = v));
        bindPair("prop-rh", "prop-rhNum", (v) => (s.h = v));
        bindPair("prop-rang", "prop-rangNum", (v) => (s.ang = deg2rad(v)));
      } else if (s.type === "triangle") {
        showFor("triangle");
        setVal("prop-tcx", s.cx);
        setVal("prop-tcxNum", s.cx);
        setVal("prop-tcy", s.cy);
        setVal("prop-tcyNum", s.cy);
        setVal("prop-tw", s.w);
        setVal("prop-twNum", s.w);
        setVal("prop-th", s.h);
        setVal("prop-thNum", s.h);
        const angDeg = Math.round(rad2deg(s.ang || 0));
        setVal("prop-tang", angDeg);
        setVal("prop-tangNum", angDeg);
        bindPair("prop-tcx", "prop-tcxNum", (v) => (s.cx = v));
        bindPair("prop-tcy", "prop-tcyNum", (v) => (s.cy = v));
        bindPair("prop-tw", "prop-twNum", (v) => (s.w = v));
        bindPair("prop-th", "prop-thNum", (v) => (s.h = v));
        bindPair("prop-tang", "prop-tangNum", (v) => (s.ang = deg2rad(v)));
      } else if (s.type === "arc") {
        showFor("arc");
        setVal("prop-acx", s.cx);
        setVal("prop-acxNum", s.cx);
        setVal("prop-acy", s.cy);
        setVal("prop-acyNum", s.cy);
        setVal("prop-ar", s.r);
        const a0 = Math.round(rad2deg(s.a0 || 0)),
          a1 = Math.round(rad2deg(s.a1 || 0));
        setVal("prop-arNum", s.r);
        setVal("prop-aStart", a0);
        setVal("prop-aStartNum", a0);
        setVal("prop-aEnd", a1);
        setVal("prop-aEndNum", a1);
        bindPair("prop-acx", "prop-acxNum", (v) => (s.cx = v));
        bindPair("prop-acy", "prop-acyNum", (v) => (s.cy = v));
        bindPair("prop-ar", "prop-arNum", (v) => (s.r = v));
        bindPair("prop-aStart", "prop-aStartNum", (v) => (s.a0 = deg2rad(v)));
        bindPair("prop-aEnd", "prop-aEndNum", (v) => (s.a1 = deg2rad(v)));
      }
    }

    // ===== Spawn points =====
    const spawnPoints = [];
    let addSpawnMode = false;
    function addSpawn(x, y, theta) {
      const label = `S${spawnPoints.length + 1}`;
      spawnPoints.push({ x, y, theta, label });
      refreshSpawnList();
      const last = spawnPoints.length - 1;
      byId("spawnList").value = String(last);
      loadSpawnProps();
      draw();
    }
    function deleteSpawn(index) {
      if (index < 0 || index >= spawnPoints.length) return;
      spawnPoints.splice(index, 1);
      refreshSpawnList();
      loadSpawnProps();
      draw();
    }
    function loadSpawnProps() {
      const r = byId("spawnAngle"),
        n = byId("spawnAngleNum"),
        out = byId("spawnAngleVal"),
        list = byId("spawnList");
      if (!r || !n || !out || !list) return;
      const idx = parseInt(list.value || "-1", 10);
      const has = !isNaN(idx) && idx >= 0 && idx < spawnPoints.length;
      r.disabled = n.disabled = !has;
      if (has) {
        const deg = Math.round(rad2deg(spawnPoints[idx].theta));
        r.value = n.value = String(deg);
        out.textContent = `${deg}°`;
      } else {
        r.value = n.value = "0";
        out.textContent = `0°`;
      }
    }
    function refreshSpawnList() {
      const list = byId("spawnList");
      list.innerHTML = "";
      spawnPoints.forEach((s, i) => {
        const opt = document.createElement("option");
        opt.value = String(i);
        opt.textContent = `${s.label} (x:${s.x | 0}, y:${s.y | 0})`;
        list.appendChild(opt);
      });
      if (spawnPoints.length > 0) list.value = String(spawnPoints.length - 1);
      loadSpawnProps();
    }
    function spawnRobotAt(index) {
      if (index < 0 || index >= spawnPoints.length) return;
      const s = spawnPoints[index];
      robot.x = s.x;
      robot.y = s.y;
      robot.theta = s.theta;
      S = readAllSensors();
      Ls = S[0] | 0;
      Rs = S[sensor.count - 1] | 0;
      draw();
    }
    function drawSpawns() {
      ctx.save();
      spawnPoints.forEach((s) => {
        ctx.translate(s.x, s.y);
        ctx.rotate(s.theta);
        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-10, -7);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-10, 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#0369a1";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "#0b1220aa";
        ctx.fillRect(s.x - 18, s.y - 26, 36, 14);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(s.label, s.x, s.y - 15);
      });
      ctx.restore();
    }

    // ===== Nearest shape =====
    function closestOnSeg(x, y, x1, y1, x2, y2) {
      const vx = x2 - x1,
        vy = y2 - y1,
        wx = x - x1,
        wy = y - y1;
      const c1 = vx * wx + vy * wy,
        c2 = vx * vx + vy * vy;
      let t = c2 > 0 ? c1 / c2 : 0;
      t = clamp(t, 0, 1);
      const px = x1 + t * vx,
        py = y1 + t * vy,
        dist = Math.hypot(x - px, y - py),
        edgeAng = Math.atan2(vy, vx);
      return { dist, px, py, edgeAng };
    }
    function betweenCCW(start, end, t) {
      start = norm2pi(start);
      end = norm2pi(end);
      t = norm2pi(t);
      if (end < start) end += Math.PI * 2;
      if (t < start) t += Math.PI * 2;
      return t >= start && t <= end;
    }
    function triangleEdgeMinDist(s, x, y) {
      const v = triangleVertsWorld(s),
        segs = [
          [v[0], v[1]],
          [v[1], v[2]],
          [v[2], v[0]],
        ];
      let best = { dist: 1e9, edgeAng: 0 };
      for (const [p1, p2] of segs) {
        const c = closestOnSeg(x, y, p1.x, p1.y, p2.x, p2.y);
        if (c.dist < best.dist) best = c;
      }
      return best;
    }
    function nearestShapeIndex(x, y) {
      let bestIndex = -1,
        bestDist = 1e9,
        tangent = 0;
      shapes.forEach((s, i) => {
        if (s.type === "image") return;
        if (s.type === "circle") {
          const d = Math.hypot(x - s.cx, y - s.cy),
            dist = Math.abs(d - s.r);
          if (dist < bestDist) {
            bestDist = dist;
            const ang = Math.atan2(y - s.cy, x - s.cx);
            tangent = normalizeAngle(ang + Math.PI / 2);
            bestIndex = i;
          }
        } else if (s.type === "line") {
          const dx = x - s.cx,
            dy = y - s.cy,
            c = Math.cos(-(s.ang || 0)),
            sn = Math.sin(-(s.ang || 0));
          const lx = c * dx - sn * dy,
            ly = sn * dx + c * dy,
            t = clamp((lx + s.len / 2) / s.len, 0, 1);
          const nx = -s.len / 2 + t * s.len,
            ny = 0,
            dist = Math.hypot(lx - nx, ly - ny);
          if (dist < bestDist) {
            bestDist = dist;
            tangent = normalizeAngle(s.ang || 0);
            bestIndex = i;
          }
        } else if (s.type === "rect") {
          const dx = x - s.cx,
            dy = y - s.cy,
            c = Math.cos(-(s.ang || 0)),
            sn = Math.sin(-(s.ang || 0));
          const rx = c * dx - sn * dy,
            ry = sn * dx + c * dy;
          const dxL = Math.abs(rx + s.w / 2),
            dxR = Math.abs(rx - s.w / 2),
            dyT = Math.abs(ry + s.h / 2),
            dyB = Math.abs(ry - s.h / 2);
          let dist = Math.min(dxL, dxR, dyT, dyB);
          if (
            Math.abs(rx) > s.w / 2 + (s.width || DEFAULT_LINE_WIDTH) ||
            Math.abs(ry) > s.h / 2 + (s.width || DEFAULT_LINE_WIDTH)
          )
            dist += 999;
          if (dist < bestDist) {
            bestDist = dist;
            tangent = normalizeAngle(
              dist === dyT || dist === dyB
                ? s.ang || 0
                : (s.ang || 0) + Math.PI / 2
            );
            bestIndex = i;
          }
        } else if (s.type === "triangle") {
          const c = triangleEdgeMinDist(s, x, y);
          if (c.dist < bestDist) {
            bestDist = c.dist;
            tangent = normalizeAngle(c.edgeAng);
            bestIndex = i;
          }
        } else if (s.type === "arc") {
          const a0 = s.a0 || 0,
            a1 = s.a1 || 0,
            angP = Math.atan2(y - s.cy, x - s.cx);
          let nearAng = angP;
          if (!betweenCCW(a0, a1, angP)) {
            const d0 = Math.min(
              Math.abs(norm2pi(angP - a0)),
              Math.PI * 2 - Math.abs(norm2pi(angP - a0))
            );
            const d1 = Math.min(
              Math.abs(norm2pi(angP - a1)),
              Math.PI * 2 - Math.abs(norm2pi(angP - a1))
            );
            nearAng = d0 <= d1 ? a0 : a1;
          }
          const px = s.cx + s.r * Math.cos(nearAng),
            py = s.cy + s.r * Math.sin(nearAng);
          const dist = Math.hypot(x - px, y - py);
          if (dist < bestDist) {
            bestDist = dist;
            tangent = normalizeAngle(nearAng + Math.PI / 2);
            bestIndex = i;
          }
        }
      });
      return { index: bestIndex, dist: bestDist, tangent };
    }

    function isOnTrack(x, y) {
      return sampleTrack(x, y) === 1;
    }
    function defaultPlace() {
      if (!shapes.length) {
        robot.x = 650;
        robot.y = 300;
        robot.theta = -Math.PI / 2;
        draw();
        return;
      }
      const s = shapes[0];
      if (s.type === "circle") {
        robot.x = s.cx + s.r;
        robot.y = s.cy;
        robot.theta = Math.PI / 2;
      } else if (s.type === "rect") {
        robot.x = s.cx;
        robot.y = s.cy - s.h / 2;
        robot.theta = s.ang || 0;
      } else if (s.type === "line") {
        robot.x = s.cx;
        robot.y = s.cy;
        robot.theta = s.ang || 0;
      } else if (s.type === "triangle") {
        const v = triangleVertsWorld(s);
        robot.x = v[0].x;
        robot.y = v[0].y;
        robot.theta = s.ang || 0;
      } else if (s.type === "arc") {
        const a0 = s.a0 || 0;
        robot.x = s.cx + s.r * Math.cos(a0);
        robot.y = s.cy + s.r * Math.sin(a0);
        robot.theta = normalizeAngle(a0 + Math.PI / 2);
      } else if (s.type === "image") {
        robot.x = canvas.width * 0.72;
        robot.y = canvas.height / 2;
        robot.theta = -Math.PI / 2;
      }
      S = readAllSensors();
      Ls = S[0] | 0;
      Rs = S[sensor.count - 1] | 0;
      draw();
    }

    // ====== UI wiring ======
    byId("runBtn").addEventListener("click", () => {
      resetSim();
      controller = byId("program").value;
      setUIMode(controller === "arduino" ? "arduino" : "normal");

      if (userPlacedPose) {
        robot.x = userPlacedPose.x;
        robot.y = userPlacedPose.y;
        robot.theta = userPlacedPose.theta;
        S = readAllSensors();
        Ls = S[0] | 0;
        Rs = S[sensor.count - 1] | 0;
        draw();
      } else if (spawnPoints.length) {
        const list = byId("spawnList");
        let idx = parseInt(list.value || "-1", 10);
        if (isNaN(idx) || idx < 0 || idx >= spawnPoints.length)
          idx = spawnPoints.length - 1;
        spawnRobotAt(idx);
      } else {
        defaultPlace();
      }

      startSim();
    });
    byId("stopBtn").addEventListener("click", stopSim);
    byId("resetBtn").addEventListener("click", resetSim);
    byId("placeBtn").addEventListener("click", () => {
      const list = byId("spawnList");
      if (spawnPoints.length && list.value !== "")
        spawnRobotAt(parseInt(list.value, 10));
      else defaultPlace();
    });
    byId("program").addEventListener("change", (e) => {
      controller = e.target.value;
      setUIMode(controller === "arduino" ? "arduino" : "normal");
    });

    byId("compileBtn").addEventListener("click", () => {
      const src = byId("arduinoCode").value || "";
      compileUserCode(src);
    });

    function bindTunePair(rangeId, numId, apply, fmt) {
      const r = byId(rangeId),
        n = byId(numId),
        out = byId(rangeId + "Val");
      if (!r || !n) return;
      const clampToRange = (v) =>
        clamp(v, parseFloat(r.min), parseFloat(r.max));
      const render = (v) => {
        if (out) out.textContent = fmt ? fmt(v) : String(v);
      };
      const setAll = (v) => {
        v = clampToRange(v);
        r.value = v;
        n.value = v;
        render(v);
        apply(v);
        S = readAllSensors();
        Ls = S[0] | 0;
        Rs = S[sensor.count - 1] | 0;
        draw();
      };
      r.oninput = () => setAll(parseFloat(r.value));
      n.onchange = () => setAll(parseFloat(n.value));
      render(parseFloat(r.value));
    }
    (function () {
      const r = byId("speed"),
        n = byId("speedNum"),
        out = byId("speedVal");
      const setAll = (v) => {
        v = clamp(v, parseFloat(r.min), parseFloat(r.max));
        r.value = v;
        n.value = v;
        if (out) out.textContent = v.toFixed(1) + "x";
        speedScale = v;
      };
      r.oninput = () => setAll(parseFloat(r.value));
      n.onchange = () => setAll(parseFloat(n.value));
    })();

    // bind tuning
    bindTunePair(
      "motorMax",
      "motorMaxNum",
      (v) => {
        params.motorMax = v;
        setMotorMax(v);
      },
      (v) => `${v | 0}%`
    );
    bindTunePair(
      "base",
      "baseNum",
      (v) => {
        params.base = v;
      },
      (v) => `${v | 0}%`
    );
    bindTunePair(
      "turn",
      "turnNum",
      (v) => {
        params.turn = v;
      },
      (v) => `${v | 0}%`
    );
    bindTunePair(
      "kp",
      "kpNum",
      (v) => {
        params.kp = v;
      },
      (v) => String(v | 0)
    );
    bindTunePair(
      "ki",
      "kiNum",
      (v) => {
        params.ki = v;
      },
      (v) => (+v).toFixed(2)
    );
    bindTunePair(
      "kd",
      "kdNum",
      (v) => {
        params.kd = v;
      },
      (v) => String(v | 0)
    );
    bindTunePair(
      "delay",
      "delayNum",
      (v) => {
        params.delay = v;
      },
      (v) => `${v | 0}ms`
    );
    bindTunePair("threshold", "thresholdNum", (v) => {
      params.threshold = v;
    });
    bindTunePair(
      "sForward",
      "sForwardNum",
      (v) => {
        sensor.forward = v;
      },
      (v) => `${v | 0}px`
    );
    bindTunePair(
      "sLateral",
      "sLateralNum",
      (v) => {
        sensor.lateral = v;
      },
      (v) => `${v | 0}px`
    );
    bindTunePair(
      "sCount",
      "sCountNum",
      (v) => {
        sensor.count = v | 0;
      },
      (v) => String(v | 0)
    );

    byId("speed").dispatchEvent(new Event("input"));

    // Track builder UI
    byId("templateCircleBtn").addEventListener("click", () =>
      addShape({
        type: "circle",
        cx: 450,
        cy: 300,
        r: 200,
        width: DEFAULT_LINE_WIDTH,
      })
    );
    byId("templateRectBtn").addEventListener("click", () =>
      addShape({
        type: "rect",
        cx: 450,
        cy: 300,
        w: 600,
        h: 360,
        ang: 0,
        width: DEFAULT_LINE_WIDTH,
      })
    );
    byId("templateLineBtn").addEventListener("click", () =>
      addShape({
        type: "line",
        cx: 450,
        cy: 300,
        len: 700,
        ang: deg2rad(10),
        width: DEFAULT_LINE_WIDTH,
      })
    );
    byId("templateTriBtn").addEventListener("click", () =>
      addShape({
        type: "triangle",
        cx: 450,
        cy: 300,
        w: 500,
        h: 350,
        ang: 0,
        width: DEFAULT_LINE_WIDTH,
      })
    );
    byId("templateArcBtn").addEventListener("click", () =>
      addShape({
        type: "arc",
        cx: 450,
        cy: 300,
        r: 220,
        a0: deg2rad(300),
        a1: deg2rad(60),
        width: DEFAULT_LINE_WIDTH,
      })
    );
    byId("clearTrackBtn").addEventListener("click", clearTrack);
    byId("addShapeBtn").addEventListener("click", () => {
      const t = byId("newShapeType").value;
      if (t === "circle")
        addShape({
          type: "circle",
          cx: 450,
          cy: 300,
          r: 200,
          width: DEFAULT_LINE_WIDTH,
        });
      else if (t === "line")
        addShape({
          type: "line",
          cx: 450,
          cy: 300,
          len: 600,
          ang: 0,
          width: DEFAULT_LINE_WIDTH,
        });
      else if (t === "rect")
        addShape({
          type: "rect",
          cx: 450,
          cy: 300,
          w: 500,
          h: 300,
          ang: 0,
          width: DEFAULT_LINE_WIDTH,
        });
      else if (t === "triangle")
        addShape({
          type: "triangle",
          cx: 450,
          cy: 300,
          w: 400,
          h: 260,
          ang: 0,
          width: DEFAULT_LINE_WIDTH,
        });
      else if (t === "arc")
        addShape({
          type: "arc",
          cx: 450,
          cy: 300,
          r: 200,
          a0: deg2rad(330),
          a1: deg2rad(30),
          width: DEFAULT_LINE_WIDTH,
        });
    });
    const shapeListEl = byId("shapeList");
    byId("dupShapeBtn").addEventListener("click", () => {
      const idx = +shapeListEl.value || 0;
      duplicateShape(idx);
    });
    byId("delShapeBtn").addEventListener("click", () => {
      const idx = +shapeListEl.value || 0;
      deleteShape(idx);
    });
    shapeListEl.addEventListener("change", () => {
      selectedIndex = parseInt(shapeListEl.value, 10);
      loadProps();
      draw();
    });

    // Import image
    const importImgBtn = byId("importImgBtn"),
      importImgInput = byId("importImgInput");
    importImgBtn.addEventListener("click", () => importImgInput.click());
    importImgInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        byId("testlog").textContent = "❌ กรุณาเลือกไฟล์รูปภาพ";
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        addImageShape(img, file.name || "Image");
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        byId("testlog").textContent = "❌ โหลดรูปไม่สำเร็จ";
        URL.revokeObjectURL(url);
      };
      img.src = url;
      e.target.value = "";
    });

    // Save / Load JSON
    byId("saveTrackBtn").addEventListener("click", () => {
      const data = {
        meta: { v: 1, note: "image shapes are not saved" },
        canvas: { w: canvas.width, h: canvas.height },
        shapes: shapes.filter((s) => s.type !== "image"),
        spawns: spawnPoints,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "track.json";
      a.click();
      URL.revokeObjectURL(a.href);
      byId("testlog").textContent = "✅ บันทึกสนามเป็น track.json แล้ว";
    });
    byId("loadTrackBtn").addEventListener("click", () =>
      byId("loadTrackInput").click()
    );
    byId("loadTrackInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!Array.isArray(data.shapes)) throw new Error("invalid shapes");
        shapes.length = 0;
        data.shapes.forEach((o) => {
          if (o && o.type) shapes.push(o);
        });
        spawnPoints.length = 0;
        if (Array.isArray(data.spawns))
          data.spawns.forEach((s) => spawnPoints.push(s));
        refreshSpawnList();
        refreshShapeList(Math.min(shapes.length - 1, 0));
        rebuildTrack();
        byId("testlog").textContent = "✅ โหลดสนามสำเร็จ";
      } catch (err) {
        byId("testlog").textContent = "❌ โหลดสนามล้มเหลว: " + err.message;
      }
    });

    // ---- spawn UI ----
    const addSpawnBtn = byId("addSpawnBtn"),
      spawnList = byId("spawnList"),
      spawnNowBtn = byId("spawnNowBtn"),
      delSpawnBtn = byId("delSpawnBtn"),
      reverseTangent = byId("reverseTangent");
    (function bindSpawnAngle() {
      const r = byId("spawnAngle"),
        n = byId("spawnAngleNum"),
        out = byId("spawnAngleVal");
      if (!r || !n || !out) return;
      const apply = (vDeg) => {
        const idx = parseInt(spawnList.value || "-1", 10);
        if (isNaN(idx) || idx < 0 || idx >= spawnPoints.length) return;
        const v = clamp(vDeg, 0, 360);
        r.value = n.value = String(v);
        out.textContent = `${v | 0}°`;
        spawnPoints[idx].theta = deg2rad(v);
        draw();
      };
      r.oninput = () => apply(parseFloat(r.value));
      n.onchange = () => apply(parseFloat(n.value));
    })();
    addSpawnBtn.addEventListener("click", () => {
      addSpawnMode = !addSpawnMode;
      addSpawnBtn.textContent = addSpawnMode
        ? "✅ คลิกบนเส้นเพื่อสร้าง (กดอีกครั้งเพื่อยกเลิก)"
        : "➕ Add Spawn";
      canvas.classList.toggle("crosshair", addSpawnMode);
    });
    spawnNowBtn.addEventListener("click", () => {
      const idx = parseInt(spawnList.value || "-1", 10);
      if (!isNaN(idx) && idx >= 0) spawnRobotAt(idx);
      else defaultPlace();
    });
    delSpawnBtn.addEventListener("click", () => {
      const idx = parseInt(spawnList.value || "-1", 10);
      if (!isNaN(idx) && idx >= 0) deleteSpawn(idx);
    });
    spawnList.addEventListener("change", loadSpawnProps);

    // ===== Canvas pick/drag =====
    let selectedIndex = -1;
    let dragging = false;
    let lastMouse = { x: 0, y: 0 };
    let draggingRobot = false;
    const ROBOT_PICK_PAD = 10;

    function clientToCanvas(ev) {
      const rect = canvas.getBoundingClientRect();
      const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
      return { x, y };
    }

    canvas.addEventListener("mousedown", (ev) => {
      if (addSpawnMode) return;
      const { x, y } = clientToCanvas(ev);

      // จับหุ่นยนต์
      const d = Math.hypot(x - robot.x, y - robot.y);
      if (d <= robot.radius + ROBOT_PICK_PAD) {
        draggingRobot = true;
        lastMouse = { x, y };
        canvas.style.cursor = ev.shiftKey ? "crosshair" : "grabbing";
        ev.preventDefault();
        return;
      }

      // จับชิ้นส่วนสนาม
      const pick = nearestShapeIndex(x, y);
      if (pick.index >= 0 && pick.dist <= 12) {
        selectedIndex = pick.index;
        shapeListEl.value = String(selectedIndex);
        loadProps();
        dragging = true;
        lastMouse = { x, y };
        ev.preventDefault();
      } else {
        selectedIndex = -1;
        draw();
      }
    });

    canvas.addEventListener("mousemove", (ev) => {
      const { x, y } = clientToCanvas(ev);

      if (draggingRobot) {
        if (ev.shiftKey) {
          const ang = Math.atan2(y - robot.y, x - robot.x);
          robot.theta = normalizeAngle(ang);
          canvas.style.cursor = "crosshair";
          lastMouse = { x, y };
        } else {
          const dx = x - lastMouse.x,
            dy = y - lastMouse.y;
          robot.x = clamp(robot.x + dx, 0, canvas.width);
          robot.y = clamp(robot.y + dy, 0, canvas.height);
          lastMouse = { x, y };
          canvas.style.cursor = "grabbing";
        }
        userPlacedPose = { x: robot.x, y: robot.y, theta: robot.theta };
        S = readAllSensors();
        Ls = S[0] | 0;
        Rs = S[sensor.count - 1] | 0;
        draw();
        return;
      }

      if (!dragging) return;
      const s = shapes[selectedIndex];
      if (!s || s.type === "image") return;
      const dx = x - lastMouse.x,
        dy = y - lastMouse.y;
      if (ev.shiftKey) {
        if (s.type === "line" || s.type === "rect" || s.type === "triangle") {
          const ang = Math.atan2(y - s.cy, x - s.cx);
          s.ang = normalizeAngle(ang);
        } else if (s.type === "arc") {
          const dAng =
            Math.atan2(y - s.cy, x - s.cx) -
            Math.atan2(lastMouse.y - s.cy, lastMouse.x - s.cx);
          s.a0 = normalizeAngle((s.a0 || 0) + dAng);
          s.a1 = normalizeAngle((s.a1 || 0) + dAng);
        }
      } else {
        if ("cx" in s) s.cx += dx;
        if ("cy" in s) s.cy += dy;
      }
      lastMouse = { x, y };
      rebuildTrack();
    });

    const onWindowMouseUp = () => {
      if (draggingRobot) {
        draggingRobot = false;
        canvas.style.cursor = "";
        robot.x = Math.round(robot.x);
        robot.y = Math.round(robot.y);
        userPlacedPose = { x: robot.x, y: robot.y, theta: robot.theta };
        draw();
      }
      if (dragging) {
        dragging = false;
        const s = shapes[selectedIndex];
        if (s && s.type !== "image") {
          if ("cx" in s) s.cx = Math.round(s.cx);
          if ("cy" in s) s.cy = Math.round(s.cy);
        }
        loadProps();
      }
    };
    window.addEventListener("mouseup", onWindowMouseUp);

    canvas.addEventListener("click", (ev) => {
      if (!addSpawnMode) return;
      const rect = canvas.getBoundingClientRect();
      const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
      if (!isOnTrack(x, y)) {
        const tl = byId("testlog");
        tl.textContent = "❌ ต้องคลิกบนเส้นสีดำของสนามเท่านั้น";
        setTimeout(() => {
          if (tl.textContent.startsWith("❌")) tl.textContent = "";
        }, 1200);
        return;
      }
      const near = nearestShapeIndex(x, y);
      let theta = near.tangent;
      const reverse = ev.shiftKey
        ? !reverseTangent.checked
        : reverseTangent.checked;
      if (reverse) theta = normalizeAngle(theta + Math.PI);
      addSpawn(x, y, theta);
    });

    // ===== Boot =====
    clearTrack();
    addShape({
      type: "circle",
      cx: 450,
      cy: 300,
      r: 200,
      width: DEFAULT_LINE_WIDTH,
    });
    S = readAllSensors();
    Ls = S[0] | 0;
    Rs = S[sensor.count - 1] | 0;
    draw();
    setUIMode(byId("program").value === "arduino" ? "arduino" : "normal");

    // (legacy helpers)
    function startLoop() {
      if (!simRunning) {
        simRunning = true;
        lastTs = performance.now();
        requestAnimationFrame(step);
      }
    }
    function stopLoop() {
      simRunning = false;
    }

    /* === ซ่อนสไลเดอร์เดิม และผูก Motor → MotorMax === */
    (function motorOneKnob() {
      byId("motorMax").closest("label").classList.add("hidden");
      byId("base").closest("label").classList.add("hidden");
      byId("turn").closest("label").classList.add("hidden");

      const r = byId("motor"),
        n = byId("motorNum"),
        out = byId("motorVal");
      if (!r || !n || !out) return;
      const setAll = (v) => {
        v = clamp(v, +r.min, +r.max);
        r.value = n.value = String(v);
        out.textContent = `${v | 0}%`;
        params.motorMax = v | 0;
        setMotorMax(v | 0);
        S = readAllSensors();
        Ls = S[0] | 0;
        Rs = S[sensor.count - 1] | 0;
        draw();
      };
      r.oninput = () => setAll(+r.value);
      n.onchange = () => setAll(+n.value);
      setAll(+r.value);
    })();

    // Cleanup on unmount
    this.$once("hook:beforeDestroy", () => {
      window.removeEventListener("mouseup", onWindowMouseUp);
      simRunning = false;
    });
  },
};
</script>

<style scoped>
/* ====== กำหนดตัวแปรและธีมอยู่ภายในคอมโพเนนต์เท่านั้น ====== */
#mrs {
  /* ตัวแปรธีม */
  --bg: #0f172a;
  --panel: #111827;
  --edge: #1f2937;
  --text: #e5e7eb;
  --muted: #94a3b8;
  --accent: #f59e0b;

  /* layout/typography พื้นฐานของคอมโพเนนต์ */
  background: var(--bg);
  color: var(--text);
  font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto,
    Ubuntu, Cantarell, Noto Sans, "Helvetica Neue", Arial;

  /* ให้คอมโพเนนต์สูงอย่างน้อยเต็ม viewport โดยไม่ไปแตะ html/body */
  min-height: 100vh;

  /* จำกัด box-sizing ให้อยู่ในคอมโพเนนต์ */
  box-sizing: border-box;
}
#mrs * {
  box-sizing: inherit;
}

/* โครงหน้าจอ */
.app {
  display: flex;
  gap: 12px;
  height: 100%;
  padding: 12px;
}
.left {
  flex: 3 1 60%;
  background: var(--panel);
  border: 1px solid var(--edge);
  border-radius: 12px;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.right {
  flex: 2 1 40%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

canvas {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 0 0 1px #0003 inset;
  user-select: none;
  cursor: default;
}

/* ==== กล่องคอนโทรล + ระยะห่างรวม ==== */
.controls {
  background: var(--panel);
  border: 1px solid var(--edge);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
}
.controls > strong {
  display: block;
  width: 100%;
  margin: 2px 0 10px;
  font-size: 13px;
  letter-spacing: 0.2px;
}

/* ==== ปุ่ม ==== */
.btn {
  background: #3b82f6;
  color: #fff;
  border: none;
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
}
.btn.secondary {
  background: #334155;
}
.btn.danger {
  background: #ef4444;
}
.btn.ghost {
  background: transparent;
  border: 1px dashed var(--edge);
  color: #cbd5e1;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.controls .btn + .btn {
  margin-left: 0;
}

label {
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 8px;
}
select {
  background: #0b1220;
  color: #e2e8f0;
  border: 1px solid var(--edge);
  border-radius: 10px;
  padding: 6px 8px;
}
input[type="range"] {
  width: 160px;
}
input[type="number"] {
  width: 82px;
  background: #0b1220;
  color: #e2e8f0;
  border: 1px solid var(--edge);
  border-radius: 8px;
  padding: 4px 6px;
}
textarea {
  width: 100%;
  min-height: 180px;
  border-radius: 10px;
  background: #0b1220;
  color: #e2e8f0;
  border: 1px solid var(--edge);
  padding: 8px;
  font-family: ui-monospace, Menlo, Consolas, monospace;
}
.hint {
  color: var(--muted);
}
.kbd {
  padding: 0.1rem 0.35rem;
  border: 1px solid var(--edge);
  border-bottom-width: 2px;
  border-radius: 6px;
  background: #0b1220;
  color: #e2e8f0;
}
.subtle {
  font-size: 12px;
  color: #9ca3af;
}
.testlog {
  white-space: pre-wrap;
  background: #0b1220;
  color: #e2e8f0;
  border: 1px solid var(--edge);
  border-radius: 10px;
  padding: 8px;
  max-height: 140px;
  overflow: auto;
}
.crosshair {
  cursor: crosshair;
}

/* ===== propPanel: ใช้ Grid ===== */
.props {
  display: grid;
  grid-template-columns: repeat(2, minmax(280px, 1fr));
  gap: 10px 14px;
}
.props label {
  width: auto;
}
#propPanel input[type="range"] {
  width: 100%;
}
#propPanel input[type="number"] {
  width: 88px;
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.row > span {
  min-width: 32px;
  text-align: right;
  color: #9ca3af;
}
.hidden {
  display: none !important;
}
#arduinoPanel {
  align-items: stretch;
}
#arduinoPanel #arduinoCode {
  height: calc(70vh);
  min-height: 420px;
  resize: vertical;
}

/* --- Tuning layout --- */
#tuning {
  display: grid;
  grid-template-columns: repeat(2, minmax(260px, 1fr));
  column-gap: 16px;
  row-gap: 12px;
  align-items: start;
}
#tuning .row {
  width: auto;
  margin: 0;
  line-height: 1.6;
  padding-block: 2px;
}
@media (max-width: 1280px) {
  #tuning {
    grid-template-columns: 1fr;
  }
}

/* --- Run panel --- */
#runPanel {
  column-gap: 12px;
  row-gap: 10px;
}
#runPanel label:first-of-type {
  margin-left: auto;
}
#runPanel label {
  gap: 8px;
}

/* Builder / Spawn / Arduino */
#builderPanel {
  row-gap: 10px;
}
#builderPanel > strong {
  margin-bottom: 6px;
}
#spawnPanel .btn {
  min-width: 96px;
}
#arduinoPanel {
  row-gap: 10px;
}
#arduinoPanel > strong {
  margin-bottom: 6px;
}

/* Mobile: แนวตั้ง */
@media (max-width: 900px) {
  #runPanel {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  #runPanel label:first-of-type {
    margin-left: 0;
  }
  #runPanel label {
    justify-content: space-between;
  }
}
</style>
