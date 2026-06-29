<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        color="primary darken-2"
        slot="activator"
        icon
        @click.native="openFilePopUp"
      >
        <v-icon dark>fa-folder-open</v-icon>
      </v-btn>
      <span>Open file</span>
    </v-tooltip>
  </div>
</template>

<script>
import util from "@/engine/utils";
const electron = require("electron");
const fs = require("fs");
const path = require("path");

export default {
  data() {
    return { openDialog: false };
  },
  created() {
    electron.ipcRenderer.on("file-open", this.openFilePopUp);
  },
  beforeDestroy() {
    electron.ipcRenderer.removeListener("file-open", this.openFilePopUp);
  },
  methods: {
    _readFileUtf8(filePath) {
      return new Promise((resolve, reject) => {
        fs.readFile(filePath, "utf8", (err, data) => {
          if (err) return reject(err);
          resolve(typeof data === "string" ? data : String(data || ""));
        });
      });
    },
    _normalizeDialogPaths(result) {
      if (!result) return [];
      if (Array.isArray(result)) return result.filter(Boolean);
      if (typeof result === "string") return result ? [result] : [];
      if (typeof result === "object" && Array.isArray(result.filePaths)) {
        return result.filePaths.filter(Boolean);
      }
      return [];
    },
    _openDialogViaIpc(options) {
      return new Promise((resolve) => {
        if (!electron || !electron.ipcRenderer) {
          resolve([]);
          return;
        }
        const requestId = `${Date.now()}-${Math.random()
          .toString(16)
          .slice(2)}`;
        const responseChannel = `open-file-dialog-response:${requestId}`;
        const timer = setTimeout(() => {
          resolve([]);
        }, 15000);
        electron.ipcRenderer.once(responseChannel, (_event, result) => {
          clearTimeout(timer);
          resolve(this._normalizeDialogPaths(result));
        });
        electron.ipcRenderer.send("open-file-dialog", { requestId, options });
      });
    },
    openFilePopUp: async function () {
      const mode = this.$global.editor.mode;

      // Blockly mode: keep previous behavior.
      if (mode < 3) {
        const userDec = await this.$dialog.confirm({
          title: "Warning",
          text: "Open new file will overwrite workspace, what do you want to do?",
          actions: [
            { text: "Confirm", key: "confirm" },
            { text: "Cancel", key: "cancel", color: "red darken-1" },
          ],
        });
        if (userDec !== "confirm") return;

        const blyOption = {
          title: "Open Blockly File",
          filters: [{ name: "Blockly file", extensions: ["bly", "txt"] }],
        };
        const filePaths = await this._openDialogViaIpc(blyOption);
        if (filePaths.length) {
          const file = filePaths[0];
          try {
            const encoded = await this._readFileUtf8(file);
            await new Promise((resolve) => setTimeout(resolve, 0));
            let text = util.b64DecodeUnicode(encoded || "");
            this.$global.editor.blockCode = text;
            this.$global.$emit("editor-mode-change", this.$global.editor.mode);
          } catch (e) {
            alert(
              "Open block file failed\n" + (e && e.message ? e.message : e)
            );
            return;
          }

          if (this.$track && typeof this.$track.event === "function") {
            const payload = {
              evLabel: path.extname(file),
              evValue: 1,
            };
            if (this.$track.clientID) payload.clientID = this.$track.clientID;
            const p = this.$track.event("editor", "open", payload);
            if (p && typeof p.catch === "function") p.catch(() => {});
          }
        }
        return;
      }

      // Text mode: open as tabs, content lazy-loaded in Page.vue.
      const userDec = await this.$dialog.confirm({
        title: "Save you code first?",
        text: "Open new file will overwrite your code, what do you want to do?",
        actions: [
          { text: "Cancel", key: false },
          { text: "Clear & Open", key: true },
        ],
      });
      if (userDec !== true) return;

      const codeOption = {
        title: "Open Code File",
        filters: [
          {
            name: "Source code file",
            extensions: ["kbp", "ino", "c", "cpp", "h", "hpp"],
          },
        ],
        properties: ["openFile", "multiSelections"],
      };
      const filePaths = await this._openDialogViaIpc(codeOption);
      if (!filePaths.length) return;

      const payloads = filePaths.map((fp) => ({
        filePath: fp,
      }));
      this.$global.$emit("text-tabs-open-files", payloads);

      if (this.$track && typeof this.$track.event === "function") {
        const p = this.$track.event("editor", "open", {
          evLabel: path.extname(filePaths[0]),
          evValue: 1,
        });
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    },
  },
};
</script>
