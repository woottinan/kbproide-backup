<template>
  <div class="sim-page">
    <!-- แถบหัวเรื่องเล็ก -->
    <header class="sim-header">
      <button class="sim-btn" @click="goBack">กลับ</button>
      <div class="title">Mini Robot Simulator</div>
      <div class="spacer"></div>
      <button class="sim-btn" @click="reload">รีโหลด</button>
      <button class="sim-btn" @click="popout">เปิดหน้าต่างใหม่</button>
    </header>

    <iframe
      ref="frame"
      class="sim-frame"
      :style="{ height: viewportH - headerH + 'px' }"
      :src="iframeSrcWithKey"
      title="Mini Robot Simulator"
      frameborder="0"
    ></iframe>
  </div>
</template>

<script>
export default {
  name: "SimulatorIframe",
  data() {
    return {
      cacheKey: Date.now(),
      viewportH: typeof window !== "undefined" ? window.innerHeight : 0,
      headerH: 44, // px ต้องตรงกับ CSS --header-h
      _iframeOrigin: "*",
      _key: null,
      _onResize: null,
    };
  },
  computed: {
    iframeSrc() {
      // ใช้ hash-mode (#/simulator) ให้แน่ใจว่าไม่พึ่ง BASE_URL/Vite
      const { origin, pathname } = window.location;
      return `${origin}${pathname}#/simulator`;
      // ถ้าโปรเจกต์ของคุณใช้ history mode ให้เปลี่ยนเป็น:
      // return `${origin}${pathname.replace(/\/$/, "")}/simulator`;
    },
    iframeSrcWithKey() {
      // cache-busting ให้ iframe โหลดเวอร์ชันล่าสุด
      return `${this.iframeSrc}?v=${this.cacheKey}`;
    },
  },
  mounted() {
    // คำนวณ targetOrigin สำหรับ postMessage (same-origin)
    try {
      this._iframeOrigin = new URL(this.iframeSrc, window.location.origin).origin;
    } catch (e) {
      this._iframeOrigin = "*";
    }

    // ปุ่มลัด
    this._key = (e) => {
      if (e.key === "Escape") this.goBack();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r") {
        e.preventDefault();
        this.reload();
      }
    };
    window.addEventListener("keydown", this._key);

    // sync ความสูงจริงของ viewport (กันบางเครื่อง 100vh เพี้ยน)
    this._onResize = () => {
      this.viewportH =
        window.innerHeight || document.documentElement.clientHeight || 0;
      // แจ้งไปใน iframe (ถ้าซิมรองรับ) ให้จัดเลย์เอาต์ใหม่ เช่น resizeCanvas()
      try {
        const f = this.$refs.frame;
        if (f && f.contentWindow) {
          f.contentWindow.postMessage({ type: "kbide-resize" }, this._iframeOrigin);
        }
      } catch (_) {}
    };
    window.addEventListener("resize", this._onResize, { passive: true });
    this._onResize();
  },

  // รองรับทั้ง Vue 2 และ Vue 3: เคลียร์ listener ให้ครบ
  beforeUnmount() {
    window.removeEventListener("keydown", this._key);
    window.removeEventListener("resize", this._onResize);
  },
  beforeDestroy() {
    window.removeEventListener("keydown", this._key);
    window.removeEventListener("resize", this._onResize);
  },

  methods: {
    goBack() {
      // ต้องการ: กลับหน้า Editor แล้วรีโหลดทั้งหน้า (ให้สถานะทุกอย่างสดใหม่แน่นอน)
      const toEditorHash = "#/editor";

      // นำทางไป Editor ก่อน (เพื่อให้รีโหลดแล้วเปิดที่ Editor)
      if (this.$router) {
        this.$router.push({ name: "Editor" }).catch(() => {});
      } else if ("pushState" in history) {
        history.pushState(null, "", toEditorHash);
      } else {
        // fallback แค่เปลี่ยน hash (ยังไม่ reload)
        window.location.hash = toEditorHash;
      }

      // รอ 1 tick ให้ router เปลี่ยนหน้า แล้วค่อยรีโหลดทั้งหน้า
      this.$nextTick(() => {
        setTimeout(() => {
          try {
            if (location.hash !== toEditorHash) location.hash = toEditorHash;
          } catch (_) {}
          window.location.reload();
        }, 0);
      });
    },

    reload() {
      // รีโหลดเฉพาะซิมใน iframe (ยังใช้ได้จากปุ่ม "รีโหลด")
      try {
        const f = this.$refs.frame;
        if (f && f.contentWindow) {
          f.contentWindow.location.reload();
          return;
        }
      } catch (_) {}
      this.cacheKey = Date.now(); // fallback cache-bust ทั้ง src
    },

    popout() {
      // ใช้ URL ที่แนบ cacheKey ปัจจุบัน จะได้เวอร์ชันล่าสุด
      window.open(this.iframeSrcWithKey, "kbide-simulator", "noopener,noreferrer");
    },
  },
};
</script>

<style>
/* ปิด padding/margin ของ Vuetify ให้กินเต็มจริง */
html,
body,
#app,
.application,
.application--wrap {
  height: 100%;
}
.v-content,
.v-main {
  padding: 0 !important;
}

/* หน้า simulator แบบ overlay เต็มจอ */
.sim-page {
  --header-h: 44px;
  position: fixed;
  inset: 0; /* เท่ากับ top/right/bottom/left:0 */
  background: #0f172a;
  padding-top: var(--header-h);
  z-index: 9999;
  overflow: hidden; /* กันเกิดสก롤จาก 100vh เพี้ยน */
}

/* แถบหัวเรื่อง */
.sim-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--header-h);
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(15, 23, 42, 0.92);
  border-bottom: 1px solid #1f2937;
  padding: 6px 10px;
  backdrop-filter: blur(6px);
  -webkit-app-region: no-drag;
}
.sim-header .title {
  color: #e5e7eb;
  font-weight: 600;
}
.sim-header .spacer {
  flex: 1;
}
.sim-btn {
  background: #334155;
  color: #e5e7eb;
  border: 1px solid #1f2937;
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}
.sim-btn:hover {
  filter: brightness(1.1);
}

/* กรอบ iframe ให้สูงตาม viewportH ที่คำนวณได้จริง */
.sim-frame {
  display: block;
  width: 100vw;
  border: 0;
}
</style>
