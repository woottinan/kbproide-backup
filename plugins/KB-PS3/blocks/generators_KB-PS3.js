// PS3 Quick Setup — include + prototype + weak alias + default bodies + attach + begin + println
Blockly.JavaScript["ps3_quick_setup"] = function (block) {
  var mac = (block.getFieldValue("MAC") || "").trim().replace(/"/g, "");
  var beginCall = mac ? 'Ps3.begin("' + mac + '");' : "Ps3.begin();";

  var code =
    "" +
    "#EXTINC #include <Ps3Controller.h>\n" +
    "int isconected = 0;\n" +
    "float posS1 = 90;\n" +
    "float posS2 = 90;\n" +
    "void notify() {\n" +
    "if (Ps3.data.button.cross) {\n" +
    "int timer = millis();\n" +
    "posS1 -= 1;\n" +
    "}\n" +
    "if (Ps3.data.button.triangle) {\n" +
    "posS1 += 1;\n" +
    "}\n" +
    "if (Ps3.data.button.square) {\n" +
    "posS2 -= 1;\n" +
    "}\n" +
    "if (Ps3.data.button.circle) {\n" +
    "posS2 += 1;\n" +
    "}\n" +
    "if (posS1 > 90) posS1 = 90;\n" +
    "if (posS1 < 5) posS1 = 5;\n" +
    "if (posS2 > 90) posS2 = 90;\n" +
    "if (posS2 < 10) posS2 = 10;\n" +
    "servo(1, (int)posS1);\n" +
    "servo(2, (int)posS2);\n" +
    "}\n" +
    "void onConnect() {\n" +
    "isconected = 1;\n" +
    "}\n" +
    "void onDisConnect() {\n" +
    "isconected = 0;\n" +
    "}\n" +
    " #END\n" +
    "#BLOCKSETUP Ps3.attach(notify); #END\n" +
    "#BLOCKSETUP Ps3.attachOnConnect(onConnect); #END\n" +
    "#BLOCKSETUP Ps3.attachOnDisconnect(onDisConnect); #END\n" +
    "#BLOCKSETUP " +
    beginCall +
    " #END\n" +
    '#BLOCKSETUP Serial.println("Ready."); #END\n';

  return code;
};

// Generator: อ่านแกนอนาล็อก/กดสติ๊ก (อยู่ในบล็อกเดียว)
Blockly.JavaScript["ps3_get_axis"] = function (block) {
  var axis = block.getFieldValue("AXIS");
  var code;
  switch (axis) {
    case "LX":
      code = "(Ps3.isConnected() ? Ps3.data.analog.stick.lx : 0)";
      break;
    case "LY":
      code = "(Ps3.isConnected() ? Ps3.data.analog.stick.ly : 0)";
      break;
    case "RX":
      code = "(Ps3.isConnected() ? Ps3.data.analog.stick.rx : 0)";
      break;
    case "RY":
      code = "(Ps3.isConnected() ? Ps3.data.analog.stick.ry : 0)";
      break;

    // รวมกดสติ๊ก L3/R3 ไว้ในบล็อกเดียว (คืนค่า 0/1)
    case "L3_CLICK":
      code = "(Ps3.data.button.l3 ? 1 : 0)";
      break;
    case "R3_CLICK":
      code = "(Ps3.data.button.r3 ? 1 : 0)";
      break;

    default:
      code = "0";
  }

  code = "#EXTINC #include <Ps3Controller.h> #END\n" + code;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

// ปุ่มไหล่ L1/R1/L2/R2 (digital)
Blockly.JavaScript["ps3_btn_shoulder"] = function (block) {
  var btn = block.getFieldValue("BTN");
  var map = {
    L1: "Ps3.data.button.l1",
    R1: "Ps3.data.button.r1",
    L2: "Ps3.data.button.l2",
    R2: "Ps3.data.button.r2",
  };
  var expr = map[btn] || "Ps3.data.button.l1";
  var code =
    "#EXTINC #include <Ps3Controller.h> #END\n" +
    expr;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

// ตัวสร้างโค้ดของบล็อกอ่านปุ่ม (คืนค่าเป็น Boolean expression)
Blockly.JavaScript["ps3_btn"] = function (block) {
  var btn = block.getFieldValue("BTN");
  var map = {
    CROSS: "cross",
    TRIANGLE: "triangle",
    SQUARE: "square",
    CIRCLE: "circle",
  };
  var code = "Ps3.data.button." + (map[btn] || "cross");
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
// Generator: PS3 D-pad dropdown => คืนค่า Boolean expression
Blockly.JavaScript["ps3_dpad"] = function (block) {
  var dir = block.getFieldValue("DIR");
  var map = { LEFT: "left", RIGHT: "right", UP: "up", DOWN: "down" };
  var code = "Ps3.data.button." + (map[dir] || "left");
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
// PS3: พิมพ์ Bluetooth MAC ของ ESP32 ออกทาง Serial (เวอร์ชันปลอดภัย)
Blockly.JavaScript["ps3_print_bt_mac"] = function (block) {
  var code =
    "" +
    "#EXTINC #include <Ps3Controller.h>\n#include <esp_system.h>\n#include <esp_bt_device.h> #END\n" +
    "{\n" +
    "  String address = Ps3.getAddress();\n" +
    "  if (address.length() == 0) {\n" +
    "    // อ่านแบบปลอดภัย: ไม่ต้องสตาร์ต BT stack\n" +
    "    uint8_t mac_bt[6];\n" +
    "    if (esp_read_mac(mac_bt, ESP_MAC_BT) == ESP_OK) {\n" +
    "      char buf[18];\n" +
    '      sprintf(buf, "%02X:%02X:%02X:%02X:%02X:%02X",\n' +
    "              mac_bt[0], mac_bt[1], mac_bt[2], mac_bt[3], mac_bt[4], mac_bt[5]);\n" +
    "      address = String(buf);\n" +
    "    } else {\n" +
    "      // เผื่อกรณีพิเศษ ลองอ่านจาก BT stack ถ้ามี\n" +
    "      const uint8_t *bdaddr = esp_bt_dev_get_address();\n" +
    "      if (bdaddr) {\n" +
    "        char buf[18];\n" +
    '        sprintf(buf, "%02X:%02X:%02X:%02X:%02X:%02X",\n' +
    "                bdaddr[0], bdaddr[1], bdaddr[2], bdaddr[3], bdaddr[4], bdaddr[5]);\n" +
    "        address = String(buf);\n" +
    "      } else {\n" +
    '        address = String("");\n' +
    "      }\n" +
    "    }\n" +
    "  }\n" +
    '  Serial.print("The ESP32\'s Bluetooth MAC address is: ");\n' +
    "  Serial.println(address);\n" +
    "}\n";
  return code;
};
