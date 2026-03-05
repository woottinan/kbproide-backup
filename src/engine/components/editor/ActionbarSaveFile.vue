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

    // ===== Electron 4 compatible Save Dialog =====
    async _showSaveDialogCompat(options) {
      // 1) Electron 4: ใช้ remote.dialog (callback style)
      try {
        const rd = electron.remote && electron.remote.dialog;
        if (rd && typeof rd.showSaveDialog === "function") {
          const win =
            electron.remote &&
            electron.remote.getCurrentWindow &&
            electron.remote.getCurrentWindow();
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
      } catch (_) {}

      // 2) Fallback: IPC send/once (ต้องมี handler ฝั่ง main – ดูด้านล่าง)
      const ipc = electron.ipcRenderer;
      if (ipc && typeof ipc.send === "function") {
        const reqId =
          "save-" + Date.now() + "-" + Math.random().toString(36).slice(2);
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

      // 3) ไม่มีทางเลือก
      return null;
    },

    async onSaveClick() {
      const mode =
        this.$global && this.$global.editor ? this.$global.editor.mode : 3;

      // โหมด Block/Dual: Save As ทุกครั้ง (บันทึก XML ของ workspace)
      if (mode < 3) {
        try {
          const Blockly = this.$global.editor.Blockly;
          const bCode = Blockly.Xml.domToText(
            Blockly.Xml.workspaceToDom(Blockly.mainWorkspace)
          );
          const lastDir =
            (this.$global && this.$global.__lastSaveDir) || undefined;

          const filePath = await this._showSaveDialogCompat({
            title: "Save block file",
            defaultPath: lastDir,
            filters: [{ name: "Blockly file", extensions: ["bly", "txt"] }],
          });

          if (!filePath) {
            this.safeSnackbar("Canceled");
            return;
          }

          // เก็บเป็น base64 (ตามรูปแบบเดิมที่ใช้ในโปรเจกต์)
          fs.writeFileSync(filePath, util.b64EncodeUnicode(bCode), "utf8");

          if (this.$global) this.$global.__lastSaveDir = path.dirname(filePath);
          this.safeSnackbar("Save file success");
          this.safeTrackSave(path.extname(filePath));
        } catch (e) {
          alert("บันทึกไฟล์ไม่สำเร็จ\n" + (e && e.message ? e.message : e));
        }
        return;
      }

      // โหมด Text: ใช้ระบบ Save As ของ editor เดิม
      if (this.$global && this.$global.$emit) {
        this.$global.$emit("save-active-tab-as");
      }
    },
  },
};
</script>
