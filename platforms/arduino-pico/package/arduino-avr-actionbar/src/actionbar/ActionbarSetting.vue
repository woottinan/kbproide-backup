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

    <v-dialog v-model="settingDialog" max-width="500px">
      <v-card>
        <v-card-title>
          <span class="headline">Setup board</span>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <v-container grid-list-md>
            <v-layout wrap>
              <v-flex xs12>
                <v-subheader class="pa-0 mb-2">Board setting</v-subheader>
                <div class="d-flex">
                  <v-combobox
                    class="mr-3"
                    v-model="currentPort"
                    :items="comports"
                    item-text="text"
                    item-value="value"
                    label="Select COM port"
                  ></v-combobox>
                  <v-combobox
                    v-model="baudrate"
                    :items="baudrates"
                    label="Serial upload baudrate"
                  ></v-combobox>
                </div>
              </v-flex>
            </v-layout>
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="blue darken-1"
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
const PACKAGE_KEY = "arduino-avr-actionbar";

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

          const mappedPorts = (Array.isArray(ports) ? ports : [])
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
              const pnpId = String(port.pnpId || "").toUpperCase();
              const description = `${port.pnpId || ""} ${port.manufacturer || ""} ${port.friendlyName || ""}`.toUpperCase();
              const isCH340 =
                description.includes("CH340") ||
                description.includes("USB-SERIAL") ||
                description.includes("WCH") ||
                description.includes("VID_1A86") ||
                description.includes("CH9102") ||
                description.includes("USB SERIAL") ||
                description.includes("USB SERIAL DEVICE") ||
                description.includes("VID_2E8A");
              const isLikelyUsb =
                /VID_|PID_|USB|CH340|CP210|FTDI|CH9102|2E8A/i.test(pnpId) ||
                /USB|VID_|PID_|CH340|CP210|FTDI|CH9102|USB SERIAL|ROBOT|RP2040/i.test(
                  description
                );

              if (isCH340) label += " (ROBOT)";

              return {
                value: label,
                text: label,
                isRobot: isCH340,
                isLikelyUsb,
              };
            });

          if (!mappedPorts.some((p) => String(p.value).toUpperCase() === "COM1")) {
            mappedPorts.unshift({
              value: "COM1",
              text: "COM1",
              isRobot: false,
              isLikelyUsb: true,
            });
          }

          this.comports = mappedPorts;
          const preferredPortObj =
            mappedPorts.find((p) => /\(ROBOT\)\s*$/i.test(p.text) || p.isRobot) ||
            mappedPorts.find((p) => String(p.value || "").toUpperCase() === "COM1") ||
            mappedPorts.find((p) => p.isLikelyUsb) ||
            mappedPorts[0] ||
            null;

          const preferredPort = preferredPortObj ? preferredPortObj.value : "";
          this.currentPort = preferredPort || null;
          this.baudrate = 921600;
          pkg.comport = this.getPortName(preferredPort) || preferredPort;
          pkg.baudrate = 921600;
        })
        .catch((err) => {
          if (requestId !== this.listPortRequestId) return;
          console.log("Error on list port:", err);
          this.comports = [{ value: "COM1", text: "COM1" }];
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
      const realPort = this.getPortName(val) || null;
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

<style></style>

