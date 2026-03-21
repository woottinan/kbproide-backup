<template>
  <div>
    <v-tooltip bottom>
      <v-btn
        color="primary darken-2"
        slot="activator"
        icon
        @click="settingDialog = true"
      >
        <v-icon dark>fa-cogs</v-icon>
      </v-btn>
      <span>Setup board</span>
    </v-tooltip>

    <v-dialog
      v-model="settingDialog"
      max-width="500px"
      content-class="setup-board-dialog"
    >
      <v-card class="setup-board-card">
        <v-card-title class="setup-board-title">
          <span class="headline">Setup board</span>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="setup-board-body">
          <v-container grid-list-md>
            <v-layout wrap>
              <v-flex xs12>
                <v-subheader class="pa-0 mb-2 setup-board-subheader">Board setting</v-subheader>
                <div class="d-flex setup-board-fields">
                  <v-combobox
                    class="mr-3 setup-board-field"
                    v-model="currentPort"
                    :items="comports"
                    item-text="text"
                    item-value="value"
                    label="Select COM port"
                  ></v-combobox>
                  <v-combobox
                    class="setup-board-field"
                    v-model="baudrate"
                    :items="baudrates"
                    label="Serial upload baudrate"
                  ></v-combobox>
                </div>
              </v-flex>
            </v-layout>
          </v-container>
        </v-card-text>
        <v-card-actions class="setup-board-actions">
          <v-spacer></v-spacer>
          <v-btn
            class="setup-board-close-btn"
            flat
            @click.native="settingDialog = false"
          >Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const engine = Vue.prototype.$engine;
const G = Vue.prototype.$global;
const SerialPort = engine.util.requireFunc("serialport");
const PACKAGE_KEY = "arduino-esp32-actionbar";

export default {
  data() {
    return {
      comports: [],
      isFirstLoad: true,
      currentPort: null,
      baudrates: [57600, 115200, 256000, 230400, 512000, 921600],
      baudrate: 921600,
      showPassword: false,
      settingDialog: false,
      listPortRequestId: 0,
    };
  },
  mounted() {
    this.listPort();
    this.$global.$on("board-change", this.listPort);
  },
  methods: {
    ensurePackageState() {
      const board = this.$global && this.$global.board;
      if (!board) return null;
      if (!board.package || typeof board.package !== "object") {
        board.package = {};
      }
      if (
        !board.package[PACKAGE_KEY] ||
        typeof board.package[PACKAGE_KEY] !== "object"
      ) {
        board.package[PACKAGE_KEY] = {};
      }
      return board.package[PACKAGE_KEY];
    },
    getPortName(port) {
      const normalizeRaw = (raw) => {
        if (raw == null) return "";
        if (typeof raw === "object") return this.getPortName(raw);
        let name = String(raw || "").trim();
        if (
          !name ||
          name === "undefined" ||
          name === "null" ||
          name === "[object Object]"
        ) {
          return "";
        }
        name = name.replace(/\s+\(.*\)\s*$/, "");
        return name;
      };

      if (!port) return "";
      if (typeof port === "string") return normalizeRaw(port);
      if (typeof port !== "object") return normalizeRaw(port);

      const candidates = [
        port.comName,
        port.path,
        port.name,
        port.port,
        port.value,
        port.text,
        port.friendlyName,
      ];
      for (let i = 0; i < candidates.length; i++) {
        const name = normalizeRaw(candidates[i]);
        if (name) return name;
      }
      return "";
    },
    listPort() {
      const requestId = ++this.listPortRequestId;
      SerialPort.list()
        .then((ports) => {
          if (requestId !== this.listPortRequestId) return;
          const pkg = this.ensurePackageState();
          if (!pkg) return;

          const excludePorts = ["/dev/tty.Bluetooth-Incoming-Port"];
          const seen = new Set();

          this.comports = (Array.isArray(ports) ? ports : [])
            .map((port) => ({ raw: port, name: this.getPortName(port) }))
            .filter((entry) => entry.name && !excludePorts.includes(entry.name))
            .filter((entry) => {
              if (seen.has(entry.name)) return false;
              seen.add(entry.name);
              return true;
            })
            .map((entry) => {
              const port = entry.raw || {};
              let label = entry.name;
              const description = `${port.pnpId || ""} ${port.manufacturer || ""} ${port.friendlyName || ""}`.toUpperCase();
              const isCH340 =
                description.includes("CH340") ||
                description.includes("USB-SERIAL") ||
                description.includes("WCH") ||
                description.includes("VID_1A86") ||
                description.includes("CH9102") ||
                description.includes("USB SERIAL") ||
                description.includes("USB SERIAL DEVICE") ||
                description.includes("VID_303A") ||
                description.includes("VID_2E8A");

              if (isCH340) label += " (ROBOT)";

              return {
                value: label,
                text: label,
                realPort: entry.name,
                isRobot: isCH340,
              };
            });

          if (
            !this.comports.some(
              (p) => this.getPortName(p && p.realPort ? p.realPort : p.value).toUpperCase() === "COM1"
            )
          ) {
            this.comports.unshift({
              value: "COM1",
              text: "COM1",
              realPort: "COM1",
              isRobot: false,
            });
          }

          const preferredPortObj =
            this.comports.find((p) => p.isRobot || p.text.includes("ROBOT")) ||
            this.comports[0] ||
            null;
          const preferredDisplay = preferredPortObj ? preferredPortObj.value : "";
          const preferredPort =
            this.getPortName(
              preferredPortObj && preferredPortObj.realPort
                ? preferredPortObj.realPort
                : preferredDisplay
            ) || preferredDisplay;

          this.currentPort = preferredDisplay || null;
          this.baudrate = 921600;
          pkg.comport = preferredPort;
          pkg.baudrate = 921600;
        })
        .catch((err) => {
          if (requestId !== this.listPortRequestId) return;
          console.log("Error on list port:", err);
          this.comports = [{ value: "COM1", text: "COM1", realPort: "COM1" }];
          this.currentPort = "COM1";
          const pkg = this.ensurePackageState();
          if (pkg) pkg.comport = "COM1";
        });
    },
  },
  watch: {
    settingDialog(val) {
      if (val) {
        this.listPort();
        this.isFirstLoad = false;
      }
    },
    currentPort(val) {
      console.log("currentPort changed:", val);
      const realPort =
        this.getPortName(
          val && typeof val === "object" && val.realPort
            ? val.realPort
            : val
        ) || null;
      const pkg = this.ensurePackageState();
      if (pkg) pkg.comport = realPort;
    },
    baudrate(val) {
      console.log(`Baudrate changed to: ${val}`);
      const pkg = this.ensurePackageState();
      if (pkg) pkg.baudrate = val;
    },
  },
};
</script>

<style scoped>
/deep/ .setup-board-dialog {
  border-radius: 12px !important;
  overflow: hidden !important;
}

/deep/ .setup-board-dialog .setup-board-card {
  background: #ffffff !important;
  border: 1px solid rgba(126, 168, 220, 0.34) !important;
  border-radius: 12px !important;
  box-shadow:
    0 14px 34px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  color: #1f2937 !important;
}

/deep/ .setup-board-dialog .setup-board-title {
  min-height: 58px;
  padding: 16px 20px 12px 20px;
}

/deep/ .setup-board-dialog .setup-board-title .headline {
  color: #162d54 !important;
  font-size: 24px !important;
  line-height: 32px !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px !important;
}

/deep/ .setup-board-dialog .v-divider {
  border-color: rgba(153, 188, 230, 0.28) !important;
}

/deep/ .setup-board-dialog .setup-board-body {
  color: #223a62 !important;
  padding-top: 18px !important;
  padding-bottom: 14px !important;
}

/deep/ .setup-board-dialog .setup-board-subheader {
  color: #37507a !important;
  font-weight: 700 !important;
}

/deep/ .setup-board-dialog .setup-board-field .v-input__slot {
  background: #f2f6fc !important;
  border: 1px solid rgba(167, 196, 236, 0.7) !important;
  border-radius: 10px !important;
  min-height: 42px !important;
  padding: 0 10px !important;
}

/deep/ .setup-board-dialog .setup-board-field .v-input__slot::before,
/deep/ .setup-board-dialog .setup-board-field .v-input__slot::after {
  display: none !important;
}

/deep/ .setup-board-dialog .setup-board-field .v-label {
  color: #4b628a !important;
}

/deep/ .setup-board-dialog .setup-board-field.v-input--is-focused .v-input__slot {
  background: #ffffff !important;
  border-color: #9dc9ff !important;
  box-shadow: 0 0 0 2px rgba(123, 177, 245, 0.24) !important;
}

/deep/ .setup-board-dialog .setup-board-actions {
  padding: 10px 12px 12px !important;
}

/deep/ .setup-board-dialog .setup-board-close-btn {
  min-width: 96px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(8, 27, 58, 0.28) !important;
  color: #ffffff !important;
  font-weight: 800 !important;
  letter-spacing: 0.4px !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35) !important;
  text-transform: uppercase !important;
  opacity: 1 !important;
}

/deep/ .setup-board-dialog .setup-board-close-btn:hover {
  background: #15315f !important;
  border-color: #2e548d !important;
}
</style>

