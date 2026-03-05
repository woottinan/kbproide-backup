<template>
  <div ref="scrollArea" class="smooth-scrollbar">
    <slot />
  </div>
</template>

<script>
import Scrollbar from "smooth-scrollbar";
import OverscrollPlugin from "smooth-scrollbar/plugins/overscroll";
Scrollbar.use(OverscrollPlugin);

export default {
  name: "SmoothScrollbar",
  props: {
    options: { type: Object, default: () => ({}) },
  },
  data() {
    return {
      scrollbar: null,
      _emitScroll: null, // เก็บฟังก์ชัน listener ไว้ถอดตอนทำลาย
      defaultOptions: {
        damping: 0.1,
        thumbMinSize: 20,
        renderByPixels: true,
        alwaysShowTracks: false,
        continuousScrolling: true,
        delegateTo: null,
        plugins: {
          overscroll: {
            enable: true,
            effect: "glow",
            damping: 0.1,
            maxOverscroll: 150,
            glowColor: "#222a2d",
          },
        },
      },
    };
  },
  mounted() {
    try {
      this.scrollbar = Scrollbar.init(this.$refs.scrollArea, {
        ...this.defaultOptions,
        ...this.options,
      });

      // ส่ง instance ให้พาเรนต์ ถ้าต้องใช้ต่อ
      this.$emit("ready", this.scrollbar);

      // 👉 ผูก listener ภายใน แล้ว emit ออกไปให้พาเรนต์ใช้งานง่าย ๆ
      this._emitScroll = (status) => this.$emit("scroll", status);
      if (this.scrollbar && typeof this.scrollbar.addListener === "function") {
        this.scrollbar.addListener(this._emitScroll);
      }
    } catch (e) {
      console.warn("[SmoothScrollbar] init failed:", e);
      this.scrollbar = null;
    }
  },
  beforeDestroy() {
    // ถอด listener อย่างปลอดภัยก่อนทำลาย
    try {
      if (
        this.scrollbar &&
        typeof this.scrollbar.removeListener === "function" &&
        this._emitScroll
      ) {
        this.scrollbar.removeListener(this._emitScroll);
      }
    } catch (e) {
      console.warn("[SmoothScrollbar] removeListener failed:", e);
    } finally {
      this._emitScroll = null;
    }

    // ทำลาย instance อย่างปลอดภัย
    try {
      if (this.scrollbar && typeof this.scrollbar.destroy === "function") {
        this.scrollbar.destroy();
      }
    } catch (e) {
      console.warn("[SmoothScrollbar] destroy failed:", e);
    } finally {
      this.scrollbar = null;
    }
  },
  destroyed() {
    // เว้นว่างไว้ กัน destroy ซ้ำ
  },
  methods: {
    updateScrollbar() {
      try {
        if (this.scrollbar && typeof this.scrollbar.update === "function") {
          this.scrollbar.update();
        }
      } catch (_) {}
    },
    // เผื่อพาเรนต์อยากใช้ตรง ๆ ก็ยังเปิดไว้
    addListener(fn) {
      if (this.scrollbar && typeof this.scrollbar.addListener === "function") {
        this.scrollbar.addListener(fn);
      }
    },
    removeListener(fn) {
      if (
        this.scrollbar &&
        typeof this.scrollbar.removeListener === "function"
      ) {
        this.scrollbar.removeListener(fn);
      }
    },
  },
};
</script>

<style scoped>
.smooth-scrollbar {
  width: 100%;
  height: 100%;
}
</style>
