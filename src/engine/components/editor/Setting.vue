<template>
  <div>
    <v-flex>
      <v-subheader class="settings-subheader px-1 my-2"
        >Editor Dark Mode</v-subheader
      >
      <div class="settings-switch-wrap my-3">
        <v-switch
          class="settings-switch"
          v-model="$global.setting.editorDark"
          :label="`Enabled : ${$global.setting.editorDark ? 'ON' : 'OFF'}`"
        />
      </div>
    </v-flex>
  </div>
</template>

<script>
export default {
  name: "editor-dark-toggle",
  mounted() {
    // ให้แน่ใจว่ามี key สำหรับ v-model
    if (typeof this.$global.setting.editorDark === "undefined") {
      this.$set(this.$global.setting, "editorDark", true);
    }
    // โหลดค่าที่เคยบันทึกไว้
    const saved = localStorage.getItem("editorDark");
    if (saved !== null) {
      this.$global.setting.editorDark = saved === "true";
    }
    // sync ไปหน้า Editor ทันทีตอนเปิดหน้านี้
    this.$global.$emit("editor-set-dark", !!this.$global.setting.editorDark);
  },
  watch: {
    "$global.setting.editorDark": {
      handler(val) {
        // ให้หน้า Editor.vue จัดการเพิ่ม/ลบคลาส dark
        this.$global.$emit("editor-set-dark", !!val);
        // จำค่าไว้ใช้ครั้งถัดไป
        localStorage.setItem("editorDark", String(!!val));
      },
    },
  },
};
</script>
