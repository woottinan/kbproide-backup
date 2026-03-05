// KB-PS3: Blocks
// หมายเหตุ: ไม่มี generator ในไฟล์นี้ เพื่อลดปัญหาซ้ำซ้อน
(function () {
  if (typeof Blockly === "undefined") return;

  // บล็อกเดียว: ตั้งค่า PS3 แบบรวดเดียว (attach + begin + println)
  Blockly.Blocks["ps3_quick_setup"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("PS3 quick setup  MAC")
        // .appendField(new Blockly.FieldTextInput(""), "MAC"); // เว้นว่างได้
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour("#8E6CFF");
      this.setTooltip(
        'Ps3.attach + onConnect + onDisconnect + begin + Serial.println("Ready.")'
      );
      this.setHelpUrl("");
    },
  };

  // (ถ้าต้องการคงบล็อกเดิมไว้) Ps3.begin("<MAC>")
  Blockly.Blocks["ps3_begin"] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Ps3.begin("')
        .appendField(new Blockly.FieldTextInput(""), "MAC")
        .appendField('");');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour("#8E6CFF");
      this.setTooltip(
        "เริ่มเชื่อมต่อจอย PS3: กรอก MAC (เว้นว่างเพื่อใช้ Ps3.begin(); ได้)"
      );
      this.setHelpUrl("");
    },
  };

  // === KB-PS3: Blocks ===
  (function () {
    if (typeof Blockly === "undefined") return;

    // บล็อก: อ่านแกนอนาล็อกของจอย PS3 + รวมกดสติ๊ก (L3/R3) ไว้ในบล็อกเดียว
    Blockly.Blocks["ps3_get_axis"] = {
      init: function () {
        this.appendDummyInput()
          .appendField("PS3 analog / stick")
          .appendField(
            new Blockly.FieldDropdown([
              ["L ⇄  (lx)", "LX"],
              ["L ⇅  (ly)", "LY"],
              ["R ⇄  (rx)", "RX"],
              ["R ⇅  (ry)", "RY"],
              ["L click", "L3_CLICK"],
              ["R click", "R3_CLICK"],
            ]),
            "AXIS"
          );
          // this.setOutput(true, "Boolean");
        this.setOutput(true); // แกน = -128..127, click = 0/1
        this.setColour("#8E6CFF");
        this.setTooltip(function () {
          const th = {
            LX: "แกนซ้ายแนวนอน (lx) ช่วงประมาณ -128 ถึง 127",
            LY: "แกนซ้ายแนวตั้ง (ly) ช่วงประมาณ -128 ถึง 127",
            RX: "แกนขวาแนวนอน (rx) ช่วงประมาณ -128 ถึง 127",
            RY: "แกนขวาแนวตั้ง (ry) ช่วงประมาณ -128 ถึง 127",
            L3_CLICK: "กดสติ๊กซ้าย L3 (คืนค่า 1 เมื่อกด, 0 เมื่อปล่อย)",
            R3_CLICK: "กดสติ๊กขวา R3 (คืนค่า 1 เมื่อกด, 0 เมื่อปล่อย)",
          };
          return th[this.getFieldValue("AXIS")] || "อ่านแกน/กดสติ๊กของจอย PS3";
        });
        this.setHelpUrl("");
      },
    };

    // บล็อก: อ่านสถานะปุ่ม PS3 (เลือก cross/triangle/square/circle)
    Blockly.Blocks["ps3_btn"] = {
      init: function () {
        this.appendDummyInput()
          .appendField("PS3 button")
          .appendField(
            new Blockly.FieldDropdown([
              ["✖  cross", "CROSS"],
              ["▲  triangle", "TRIANGLE"],
              ["■  square", "SQUARE"],
              ["●  circle", "CIRCLE"],
            ]),
            "BTN"
          );
        // this.setOutput(true, "Boolean","Number");
        this.setOutput(true);
        this.setColour("#8E6CFF");
        this.setTooltip(function () {
          const mapTh = {
            CROSS: "cross (X)",
            TRIANGLE: "triangle (△)",
            SQUARE: "square (▢)",
            CIRCLE: "circle (○)",
          };
          return (
            "อ่านสถานะปุ่ม " +
            mapTh[this.getFieldValue("BTN")] +
            " (true เมื่อกด)"
          );
        });
        this.setHelpUrl("");
      },
    };
    // PS3 D-pad (left/right/up/down) เป็นบล็อกเดียวแบบ dropdown
    Blockly.Blocks["ps3_dpad"] = {
      init: function () {
        this.appendDummyInput()
          .appendField("PS3 D-pad")
          .appendField(
            new Blockly.FieldDropdown([
              ["◀  left", "LEFT"],
              ["▶  right", "RIGHT"],
              ["▲  up", "UP"],
              ["▼  down", "DOWN"],
            ]),
            "DIR"
          );
          // this.setOutput(true, "Boolean");
        this.setOutput(true);
        this.setColour("#8E6CFF");
        this.setTooltip(function () {
          const th = { LEFT: "ซ้าย", RIGHT: "ขวา", UP: "ขึ้น", DOWN: "ลง" };
          return (
            "อ่านสถานะปุ่มทิศทาง " +
            th[this.getFieldValue("DIR")] +
            " (true เมื่อกด)"
          );
        });
        this.setHelpUrl("");
      },
    };
    // --- PS3: ปุ่มไหล่ L1 / R1 / L2 / R2 (โหมดปุ่มกดแบบดิจิทัล) ---
    Blockly.Blocks["ps3_btn_shoulder"] = {
      init: function () {
        this.appendDummyInput()
          .appendField("PS3 shoulder")
          .appendField(
            new Blockly.FieldDropdown([
              ["Ⓛ1  L1", "L1"],
              ["Ⓡ1  R1", "R1"],
              ["Ⓛ2  L2 (digital)", "L2"],
              ["Ⓡ2  R2 (digital)", "R2"],
            ]),
            "BTN"
          );
          // this.setOutput(true, "Boolean");
        this.setOutput(true);
        this.setColour("#8E6CFF");
        this.setTooltip(function () {
          const tip = {
            L1: "ปุ่มไหล่ซ้ายด้านบน (L1) — true เมื่อกด",
            R1: "ปุ่มไหล่ขวาด้านบน (R1) — true เมื่อกด",
            L2: "ไกซ้าย L2 (โหมดปุ่มกด/digital) — true เมื่อกด",
            R2: "ไกขวา R2 (โหมดปุ่มกด/digital) — true เมื่อกด",
          };
          return tip[this.getFieldValue("BTN")] || "อ่านปุ่มไหล่ L1/R1/L2/R2";
        });
        this.setHelpUrl("");
      },
    };
    // PS3: พิมพ์ Bluetooth MAC ของ ESP32 ออกทาง Serial
    Blockly.Blocks["ps3_print_bt_mac"] = {
      init: function () {
        this.appendDummyInput().appendField(
          "PS3: print Bluetooth MAC to Serial"
        );
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#8E6CFF");
        this.setTooltip("อ่าน MAC ด้วย Ps3.getAddress() แล้วพิมพ์ทาง Serial");
        this.setHelpUrl("");
      },
    };
  })();
})();
