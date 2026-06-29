<template>
  <v-card flat class="serial-console">
    <v-layout row fill-height class="serial-layout">
      <!-- LEFT CONTROL PANEL -->
      <v-flex xs3 class="pa-3 serial-left-panel">
        <!-- COM & Baudrate -->
        <div class="d-flex mb-3 serial-select-row">
          <v-combobox
            dense
            class="mr-2 serial-select"
            v-model="currentPort"
            :items="comports"
            label="Select COM port"
          />
          <v-combobox
            dense
            class="serial-select"
            v-model="baudrate"
            :items="baudrates"
            label="Serial upload baudrate"
          />
        </div>

        <!-- OPTIONS -->
        <v-switch
          dense
          hide-details
          class="serial-switch"
          v-model="auto_scroll"
          :label="`Auto Scroll : ${auto_scroll}`"
        ></v-switch>
        <v-switch
          dense
          hide-details
          class="serial-switch"
          v-model="display_raw"
          :label="`Display Hex String : ${display_raw}`"
        ></v-switch>

        <!-- Buttons -->
        <div class="mt-3 d-flex align-center serial-action-row">
          <v-btn
            @click="connect"
            class="mr-2 serial-btn serial-btn-connect"
            :class="{ 'serial-btn-connect--opened': isOpened }"
          >
            {{ isOpened ? "DISCONNECT" : "CONNECT" }}
          </v-btn>

          <v-btn
            @click="pausePlaySerial"
            :disabled="!isOpened"
            class="mr-2 serial-btn serial-btn-secondary"
          >
            <v-icon left>{{ isPause ? "play_arrow" : "pause" }}</v-icon>
            {{ isPause ? "RESUME" : "PAUSE" }}
          </v-btn>

          <v-btn
            @click="reconnect"
            class="serial-btn serial-btn-secondary"
          >
            <v-icon left>refresh</v-icon>
            RECONNECT
          </v-btn>
        </div>
      </v-flex>

      <!-- RIGHT: Monitor -->
      <v-flex xs9 class="pa-3 serial-right-panel">
        <!-- Monitor Output -->
        <v-card outlined class="serial-output-panel" @scroll.passive="handleScroll">
          <ol ref="monitor" class="monitor-line">
            <li
              v-for="(line, inx) in serial_data"
              :key="inx"
              class="serial-line"
            >
              {{ line }}
            </li>
          </ol>
        </v-card>

        <!-- Send Panel -->
        <div class="mt-2 serial-send-row">
          <v-flex style="flex: 1">
            <v-text-field
              dense
              outlined
              v-model="send_string"
              clearable
              class="serial-message-input"
              :disabled="!isOpened"
              label="Message"
            />
          </v-flex>
          <v-btn-toggle v-model="current_postfix" dense class="ml-3 serial-postfix-toggle">
            <v-btn small v-for="(msg, ind) in send_postfix" :key="ind">{{
              msg.label
            }}</v-btn>
          </v-btn-toggle>
          <v-btn
            color="primary"
            class="ml-3 serial-btn serial-btn-primary"
            :disabled="!isOpened"
            @click="sendData(send_string)"
          >
            SEND <v-icon right>send</v-icon>
          </v-btn>
        </div>
      </v-flex>
    </v-layout>
  </v-card>
</template>

<script>
import Vue from "vue";
const util = Vue.prototype.$engine.util;
const SerialPort = util.requireFunc("serialport");
const Readline = util.requireFunc("@serialport/parser-readline");

export default {
  name: "SerialMonitor",
  data() {
    return {
      currentPort: "",
      comports: [],
      baudrate: 115200,
      baudrates: [9600, 19200, 57600, 115200, 230400],
      port: null,
      parser: null,
      isOpened: false,
      isPause: false,
      auto_scroll: true,
      userScrolled: false,
      display_raw: false,
      serial_data: [],
      max_line: 1000,
      send_string: "",
      send_time: 1,
      send_delay: 50,
      current_postfix: 3,
      send_postfix: [
        { label: "RAW", value: "" },
        { label: "LF", value: "\n" },
        { label: "CR", value: "\r" },
        { label: "CRLF", value: "\r\n" },
      ],
    };
  },
  mounted() {
    this.listPort();
  },
  methods: {
    async listPort() {
      const ports = await SerialPort.list();
      this.comports = ports.map((p) => p.path || p.comName);
      if (this.comports.length) this.currentPort = this.comports[0];
    },
    connect() {
      if (!this.currentPort) return;
      if (this.port && this.port.isOpen) {
        this.port.close();
        return;
      }
      this.port = new SerialPort(this.currentPort, { baudRate: this.baudrate });
      this.parser = this.port.pipe(new Readline({ delimiter: "\r\n" }));
      this.port.on("open", () => {
        this.isOpened = true;
        this.serial_data = [];
      });
      this.parser.on("data", (data) => this.addData(data));
      this.port.on("close", () => (this.isOpened = false));
    },
    addData(line) {
      const text = this.display_raw ? Buffer.from(line).toString("hex") : line;
      this.serial_data.push(text);
      if (this.serial_data.length > this.max_line) this.serial_data.shift();

      if (!this.userScrolled && this.auto_scroll && this.$refs.monitor) {
        const container = this.$refs.monitor.parentNode;
        this.$nextTick(() => (container.scrollTop = container.scrollHeight));
      }
    },
    handleScroll(e) {
      const c = e.target;
      this.userScrolled = c.scrollTop + c.clientHeight < c.scrollHeight - 5;
    },
    sendData(msg) {
      if (!this.port || !this.port.isOpen) return;
      const message = msg + this.send_postfix[this.current_postfix].value;
      for (let i = 0; i < this.send_time; i++)
        setTimeout(() => this.port.write(message), i * this.send_delay);
    },
    pausePlaySerial() {
      if (!this.port) return;
      this.isPause ? this.port.resume() : this.port.pause();
      this.isPause = !this.isPause;
    },
    reconnect() {
      if (this.port && this.port.isOpen) {
        this.port.close();
        setTimeout(() => this.connect(), 300);
      }
    },
  },
};
</script>

<style scoped>
.serial-console {
  display: flex;
  width: 100%;
  height: 100%;
  position: absolute;
  background: #ffffff;
  border: 1px solid rgba(126, 168, 220, 0.34);
  border-radius: 12px;
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.serial-layout {
  width: 100%;
  height: 100%;
}

.serial-left-panel {
  display: flex;
  flex-direction: column;
  min-width: 360px;
  border-right: 1px solid rgba(153, 188, 230, 0.28);
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
}

.serial-right-panel {
  display: flex;
  flex-direction: column;
}

.serial-select-row {
  gap: 8px;
}

.serial-send-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.serial-output-panel {
  flex: 1;
  overflow-y: auto;
  font-size: 14px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid rgba(153, 188, 230, 0.28) !important;
  background: linear-gradient(180deg, #f8fbff 0%, #f2f7ff 100%);
}

.serial-btn {
  border-radius: 8px !important;
  font-weight: 800 !important;
  letter-spacing: 0.35px !important;
}

.serial-action-row .serial-btn {
  width: 128px !important;
  min-width: 128px !important;
  height: 40px !important;
  color: #234170 !important;
}

.serial-btn.serial-btn-connect {
  min-width: 120px !important;
  color: #ffffff !important;
  border: 1px solid #2f9a5f !important;
  background: linear-gradient(180deg, #44c56f 0%, #35ac5d 100%) !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.2) inset,
    0 3px 10px rgba(40, 135, 80, 0.25) !important;
}

.serial-btn.serial-btn-connect:hover {
  background: linear-gradient(180deg, #4fcd78 0%, #3ab465 100%) !important;
}

.serial-btn.serial-btn-connect.serial-btn-connect--opened {
  border-color: #c54d58 !important;
  color: #ffffff !important;
  background: linear-gradient(180deg, #ef6b76 0%, #de4f5a 100%) !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 3px 10px rgba(180, 55, 66, 0.28) !important;
}

.serial-btn.serial-btn-primary {
  min-width: 110px !important;
  background: #0c2246 !important;
  border: 1px solid #234170 !important;
  color: #ffffff !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.12) inset,
    0 2px 6px rgba(8, 27, 58, 0.2) !important;
}

.serial-btn.serial-btn-primary:hover {
  background: #15315f !important;
}

.serial-btn.serial-btn-primary.v-btn--disabled {
  background: #d7dfec !important;
  border-color: #bccce3 !important;
  color: #7c8ea8 !important;
  box-shadow: none !important;
}

.serial-btn.serial-btn-secondary {
  background: #f2f6fc !important;
  border: 1px solid rgba(167, 196, 236, 0.7) !important;
  color: #234170 !important;
}

.serial-btn.serial-btn-secondary.v-btn--disabled {
  color: #7c8ea8 !important;
}

.serial-btn.serial-btn-secondary:hover {
  background: #f7faff !important;
}

::v-deep .serial-switch .v-label {
  color: #37507a !important;
  font-weight: 600;
}

::v-deep .serial-select .v-input__slot,
::v-deep .serial-message-input .v-input__slot {
  background: #f2f6fc !important;
  border: 1px solid rgba(167, 196, 236, 0.6) !important;
  border-radius: 10px !important;
}

::v-deep .serial-select .v-input__slot {
  padding: 0 10px !important;
}

::v-deep .serial-select .v-select__slot {
  margin-left: 2px !important;
}

::v-deep .serial-message-input .v-input__slot {
  padding: 0 10px !important;
}

::v-deep .serial-message-input .v-text-field__slot {
  margin-left: 2px !important;
}

::v-deep .serial-select .v-label {
  top: -5px !important;
  left: 4px !important;
  padding: 0 4px !important;
  background: transparent !important;
  border-radius: 4px !important;
  font-size: 14px !important;
  color: #6f7f98 !important;
  font-weight: 600 !important;
}

::v-deep .serial-select .v-input__slot::before,
::v-deep .serial-select .v-input__slot::after,
::v-deep .serial-message-input .v-input__slot::before,
::v-deep .serial-message-input .v-input__slot::after {
  display: none !important;
}

::v-deep .serial-select.v-input--is-focused .v-input__slot,
::v-deep .serial-message-input.v-input--is-focused .v-input__slot {
  background: #ffffff !important;
  border-color: #9dc9ff !important;
  box-shadow: 0 0 0 2px rgba(123, 177, 245, 0.22) !important;
}

::v-deep .serial-postfix-toggle .v-btn {
  min-width: 46px !important;
  height: 34px !important;
  border-radius: 8px !important;
  background: #eef4fb !important;
  color: #234170 !important;
  border: 1px solid rgba(167, 196, 236, 0.5) !important;
  box-shadow: none !important;
  text-transform: none !important;
}

::v-deep .serial-postfix-toggle .v-btn--active {
  background: #0c2246 !important;
  color: #ffffff !important;
  border-color: #234170 !important;
  box-shadow: 0 2px 6px rgba(12, 34, 70, 0.22) !important;
}

::v-deep .serial-postfix-toggle .v-btn .v-btn__content {
  color: inherit !important;
}

::v-deep .serial-postfix-toggle .v-btn::before {
  display: none !important;
}

::v-deep .serial-postfix-toggle.v-btn-toggle--selected {
  box-shadow: none !important;
}

ol.monitor-line {
  padding-left: 5px;
  list-style: none;
  margin: 0;
}

.serial-line {
  border-left: 2px solid rgba(53, 90, 140, 0.45);
  padding-left: 0.5em;
  color: #223a62;
}
</style>

<style>
/* ===== Dark mode overrides for Serial Monitor ===== */
.kbide-dark-page .serial-console {
  background: #101721 !important;
  border: 1px solid rgba(87, 117, 161, 0.32) !important;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5) !important;
}

.kbide-dark-page .serial-console .serial-left-panel {
  background: linear-gradient(180deg, #111927 0%, #0f1720 100%) !important;
  border-right: 1px solid rgba(87, 117, 161, 0.25) !important;
}

.kbide-dark-page .serial-console .serial-output-panel {
  background: #0b1120 !important;
  border: 1px solid rgba(87, 117, 161, 0.22) !important;
  color: #c8daf4 !important;
}

/* Serial line output text */
.kbide-dark-page .serial-console .serial-line {
  color: #a8c4e8 !important;
  border-left-color: rgba(87, 117, 161, 0.5) !important;
}

/* Switch label */
.kbide-dark-page .serial-console .serial-switch .v-label {
  color: #94b3d6 !important;
}

/* Select / input slots */
.kbide-dark-page .serial-console .serial-select .v-input__slot,
.kbide-dark-page .serial-console .serial-message-input .v-input__slot {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.4) !important;
}

.kbide-dark-page .serial-console .serial-select .v-label {
  color: #6b8ab0 !important;
}

.kbide-dark-page .serial-console .serial-select input,
.kbide-dark-page .serial-console .serial-message-input input {
  color: #d8e3f4 !important;
}

.kbide-dark-page .serial-console .serial-select .v-select__selection {
  color: #d8e3f4 !important;
}

.kbide-dark-page .serial-console .serial-select.v-input--is-focused .v-input__slot,
.kbide-dark-page .serial-console .serial-message-input.v-input--is-focused .v-input__slot {
  background: #1a2840 !important;
  border-color: #4d8fd6 !important;
  box-shadow: 0 0 0 2px rgba(77, 143, 214, 0.25) !important;
}

/* Dropdown menu from combobox */
.kbide-dark-page .serial-console .v-menu__content {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.35) !important;
}

.kbide-dark-page .serial-console .v-menu__content .v-list {
  background: transparent !important;
}

.kbide-dark-page .serial-console .v-menu__content .v-list__tile__title {
  color: #d8e3f4 !important;
}

.kbide-dark-page .serial-console .v-menu__content .v-list__tile:hover {
  background: rgba(87, 117, 161, 0.15) !important;
}

/* Secondary buttons (PAUSE, RECONNECT) */
.kbide-dark-page .serial-console .serial-btn.serial-btn-secondary {
  background: #182032 !important;
  border: 1px solid rgba(87, 117, 161, 0.4) !important;
  color: #94b3d6 !important;
}

.kbide-dark-page .serial-console .serial-btn.serial-btn-secondary:hover {
  background: #1e2d45 !important;
}

.kbide-dark-page .serial-console .serial-btn.serial-btn-secondary.v-btn--disabled {
  background: #131e30 !important;
  border-color: rgba(87, 117, 161, 0.2) !important;
  color: #3d5470 !important;
}

/* Primary buttons (SEND) disabled */
.kbide-dark-page .serial-console .serial-btn.serial-btn-primary.v-btn--disabled {
  background: #182032 !important;
  border-color: rgba(87, 117, 161, 0.25) !important;
  color: #3d5470 !important;
}

/* RAW/LF/CR/CRLF toggle buttons */
.kbide-dark-page .serial-console .serial-postfix-toggle .v-btn {
  background: #182032 !important;
  color: #94b3d6 !important;
  border: 1px solid rgba(87, 117, 161, 0.4) !important;
}

.kbide-dark-page .serial-console .serial-postfix-toggle .v-btn--active {
  background: #1a3a6e !important;
  color: #e8f0ff !important;
  border-color: #3468b0 !important;
}

/* Send button arrow icon */
.kbide-dark-page .serial-console .serial-btn.serial-btn-primary .v-icon {
  color: #ffffff !important;
}

/* Dividers */
.kbide-dark-page .serial-console .v-divider {
  border-color: rgba(87, 117, 161, 0.25) !important;
}
</style>
