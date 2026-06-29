<template>
  <v-tooltip bottom>
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        color="primary darken-2"
        icon
        v-bind="attrs"
        v-on="on"
        @click="onSaveClick"
      >
        <v-icon dark>fa-floppy-o</v-icon>
      </v-btn>
    </template>
    <span>Save As</span>
  </v-tooltip>
</template>

<script>
const electron = require("electron");
const fs = require("fs");
import util from "@/engine/utils";
const path = require("path");

export default {
  name: "SaveAsButton",
  created() {
    // ให้คีย์ลัด/เมนู 'Save' ทำงานแบบเดียวกับปุ่มนี้
    electron.ipcRenderer.on("file-save", this.onSaveClick);
  },
  beforeDestroy() {
    electron.ipcRenderer.removeListener("file-save", this.onSaveClick);
  },
  methods: {
    safeSnackbar(msg) {
      try {
        if (
          this.$global &&
          this.$global.ui &&
          typeof this.$global.ui.snackbar === "function"
        ) {
          this.$global.ui.snackbar(msg);
        }
      } catch (_) {}
    },
    safeTrackSave(ext) {
      try {
        if (this.$track && typeof this.$track.event === "function") {
          const p = this.$track.event("editor", "save", {
            evLabel: ext,
            evValue: 1,
          });
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      } catch (_) {}
    },

    _showSaveDialogViaIpc(options) {
      return new Promise((resolve) => {
        const ipc = electron && electron.ipcRenderer;
        if (!ipc || typeof ipc.send !== "function") {
          resolve(null);
          return;
        }
        const requestId = `${Date.now()}-${Math.random()
          .toString(16)
          .slice(2)}`;
        const responseChannel = `save-file-dialog-response:${requestId}`;
        const timer = setTimeout(() => {
          resolve(null);
        }, 15000);
        ipc.once(responseChannel, (_e, result) => {
          clearTimeout(timer);
          if (typeof result === "string") return resolve(result || null);
          if (result && typeof result === "object") {
            return resolve(result.canceled ? null : result.filePath || null);
          }
          resolve(null);
        });
        ipc.send("save-file-dialog", { requestId, options });
      });
    },
    // ===== Save Dialog via main process =====
    async _showSaveDialogCompat(options) {
      return this._showSaveDialogViaIpc(options);
    },

    async onSaveClick() {
      if (this._saving) return;
      this._saving = true;
      try {
        const mode =
          this.$global && this.$global.editor ? this.$global.editor.mode : 3;

        // โหมด Block/Dual: Save As ทุกครั้ง (บันทึก XML ของ workspace)
        if (mode < 3) {
          const lastDir =
            (this.$global && this.$global.__lastSaveDir) || undefined;

          const filePath = await this._showSaveDialogCompat({
            title: "Save block file",
            defaultPath: lastDir,
            filters: [{ name: "Blockly file", extensions: ["bly", "txt"] }],
          });

          if (!filePath) {
            return;
          }

          // อ่าน workspace หลัง dialog ตอบกลับ เพื่อได้สถานะล่าสุดเสมอ
          const Blockly = this.$global.editor.Blockly;
          const workspace =
            this.$global.editor.workspace ||
            (Blockly && Blockly.mainWorkspace);
          if (!Blockly || !workspace) {
            throw new Error("Workspace not ready");
          }
          const bCode = Blockly.Xml.domToText(
            Blockly.Xml.workspaceToDom(workspace)
          );

          // เก็บเป็น base64 (ตามรูปแบบเดิมที่ใช้ในโปรเจกต์)
          fs.writeFileSync(filePath, util.b64EncodeUnicode(bCode), "utf8");

          if (this.$global) {
            this.$global.__lastSaveDir = path.dirname(filePath);
            // notify Page.vue to update activeFile state (tab title, dirty flag, path)
            this.$global.$emit("_block-file-saved-as", filePath);
          }
          this.safeSnackbar("Save file success");
          this.safeTrackSave(path.extname(filePath));
          return;
        }

        // โหมด Text: ใช้ระบบ Save As ของ editor เดิม
        if (this.$global && this.$global.$emit) {
          this.$global.$emit("save-active-tab-as");
        }
      } catch (e) {
        alert("บันทึกไฟล์ไม่สำเร็จ\n" + (e && e.message ? e.message : e));
      } finally {
        this._saving = false;
      }
    },
  },
};
</script>
