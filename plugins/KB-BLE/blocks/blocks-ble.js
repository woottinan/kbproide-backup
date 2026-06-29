// 1. หมวดตั้งค่า (Setup) -> น้ำเงินเข้ม (Navy Blue)
// สุขุม มองเห็นชัดเจนที่สุดบนพื้นขาว
Blockly.Blocks['pb_blegamepad_init'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Start App PB Controller (BLE name)')
            .appendField(new Blockly.FieldTextInput('PB-01'), 'NAME');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#1565C0"); // Dark Blue
        this.setTooltip('Initialise BLE gamepad (ESP32 BLE server).');
        this.setHelpUrl('');
    }
};

// 2. หมวดรับข้อมูล (Read Data) -> ม่วงเปลือกมังคุด (Deep Purple)
// เข้มแต่ยังแยกออกจากสีน้ำเงินได้ชัดเจน
Blockly.Blocks['pb_blegamepad_get_cmd'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read CMD byte from App PB Controller');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A"); // Deep Purple
        this.setTooltip('Get Cmd byte (0-255) from PB Controller.');
        this.setHelpUrl('');
    }
};

Blockly.Blocks['pb_blegamepad_get_drive_speed'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read DRV 0-100');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A"); // Deep Purple
        this.setTooltip('Get Cmd DRV (0-100) from PB Controller.');
        this.setHelpUrl('');
    }
};

Blockly.Blocks['pb_blegamepad_get_turn_speed'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read TRN 0-100');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A"); // Deep Purple
        this.setTooltip('Get Cmd TRN (0-100) from PB Controller.');
        this.setHelpUrl('');
    }
};

Blockly.Blocks['pb_blegamepad_get_speed_level'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read Lo/Med/Hi');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A"); // Deep Purple
        this.setTooltip('Get speed bit: 0=none, 1=Lo, 2=Med, 4=Hi.');
        this.setHelpUrl('');
    }
};

// 3. หมวดจอยสติ๊ก (Joystick) -> ส้มอิฐ/น้ำตาลไหม้ (Burnt Orange)
// สีส้มปกติจะมองไม่เห็นบนโปรเจคเตอร์ ต้องใช้ส้มอมแดงเข้มๆ
Blockly.Blocks['pb_joystick_dual_mode'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("BLE Dual Joystick read axes");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#D84315"); // Dark Burnt Orange
        this.setTooltip("Read joystick packet (binary) from BLE and update LX/LY/RX/RY values.");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['pb_joystick_dual_axis'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("get joystick axis")
            .appendField(new Blockly.FieldDropdown([
                ["LX (left X)", "LX"],
                ["LY (left Y)", "LY"],
                ["RX (right X)", "RX"],
                ["RY (right Y)", "RY"]
            ]), "AXIS")
            .appendField("value (-100..100)");
        this.setOutput(true, "Number");
        this.setColour("#D84315"); // ใช้สีเดียวกับหมวดจอยหลัก
        this.setTooltip("Get joystick axis value scaled to -100..100.");
        this.setHelpUrl("");
    }
};

// 4. หมวดขับเคลื่อน (Drive) -> แดงเลือดหมู (Crimson/Dark Red)
// สีแดงเข้มดึงดูดสายตา แต่อ่าน Text สีขาวง่ายกว่าแดงสด
Blockly.Blocks['pb_ble_tankdrive_calc'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("BLE tank drive (calc only)");
        this.appendValueInput("MINSPEED")
            .setCheck("Number")
            .appendField("min speed (0-100)");
        this.appendValueInput("MAXSPEED")
            .setCheck("Number")
            .appendField("max speed (0-100)");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setInputsInline(true);
        this.setColour("#C62828"); // Dark Red
        this.setTooltip("Update tank drive speeds, then use left/right outputs with your board motor blocks.");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['pb_ble_tankdrive_left_speed'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("tank drive left speed");
        this.setOutput(true, "Number");
        this.setColour("#C62828"); // Dark Red
        this.setTooltip("Left motor speed from BLE tank drive (-100..100).");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['pb_ble_tankdrive_right_speed'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("tank drive right speed");
        this.setOutput(true, "Number");
        this.setColour("#C62828"); // Dark Red
        this.setTooltip("Right motor speed from BLE tank drive (-100..100).");
        this.setHelpUrl("");
    }
};

// 5. หมวดคณิตศาสตร์ (Math) -> เขียวป่า (Forest Green)
// หลีกเลี่ยงเขียวมะนาวเพราะฉายแล้วหายแน่นอน ต้องเขียวแก่ครับ
if (typeof Blockly !== "undefined") {
    Blockly.Blocks["kb_abs"] = {
        init: function () {
            this.appendDummyInput().appendField("abs");
            this.appendValueInput("X").setCheck("Number").appendField("(");
            this.appendDummyInput().appendField(")");
            this.setOutput(true, "Number");
            this.setColour("#2E7D32"); // Dark Green
            this.setTooltip("ค่าสัมบูรณ์ของจำนวน |x|");
            this.setHelpUrl("");
        },
    };
}

Blockly.Blocks["kb_bit_and"] = {
    init: function () {
        this.appendValueInput("A")
            .setCheck("Number")
            .appendField("bit AND");
        this.appendValueInput("B")
            .setCheck("Number")
            .appendField("with");
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setColour("#2E7D32"); // Dark Green
        this.setTooltip("Bitwise AND (A & B)");
        this.setHelpUrl("");
    },
};

// Helper: build servo channel dropdown based on available servo pins (if board defines them).
// Falls back to 1..8 to avoid breaking existing projects.
var PB_BLE_getServoChannelOptions = function () {
    var fallback = [
        ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"],
        ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"]
    ];

    var options = [];

    // Helper to normalize any servo array (pins or channels) into 1..N labels
    var pushFromArray = function (arr) {
        for (var i = 0; i < arr.length; i++) {
            options.push([String(i + 1), String(i + 1)]);
        }
    };

    // Try multiple known profile locations used by KB-IDE board definitions
    try {
        // 1) Classic KB-IDE profile
        if (typeof Blockly !== "undefined" && Blockly.Arduino && Blockly.Arduino.Boards) {
            var sel = Blockly.Arduino.Boards.selected;
            var profiles = Blockly.Arduino.Boards.profiles || {};
            var p = profiles ? profiles[sel] : null;
            if (p) {
                if (Array.isArray(p.servo)) {
                    pushFromArray(p.servo);
                } else if (p.servo && Array.isArray(p.servo.pins)) {
                    pushFromArray(p.servo.pins);
                } else if (Array.isArray(p.servoPins)) {
                    pushFromArray(p.servoPins);
                }
            }
        }

        // 2) Global profile object keyed by board name or default
        if (options.length === 0 && typeof window !== "undefined" && window.profile) {
            var boardKey = (typeof Blockly !== "undefined" && Blockly.Arduino && Blockly.Arduino.Boards && Blockly.Arduino.Boards.selected)
                ? Blockly.Arduino.Boards.selected
                : "default";
            var wp = window.profile[boardKey] || window.profile.default;
            if (wp) {
                if (Array.isArray(wp.servo)) {
                    pushFromArray(wp.servo);
                } else if (wp.servo && Array.isArray(wp.servo.pins)) {
                    pushFromArray(wp.servo.pins);
                } else if (Array.isArray(wp.servoPins)) {
                    pushFromArray(wp.servoPins);
                }
            }
        }
    } catch (e) {
        // ignore and fallback
    }

    return (options.length > 0) ? options : fallback;
};

Blockly.Blocks['pb_ble_singlestick_dual'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("BLE arcade drive (left joystick, calc only)");
        this.appendValueInput("MINSPEED")
            .setCheck("Number")
            .appendField("min speed (0-100)");
        this.appendValueInput("MAXSPEED")
            .setCheck("Number")
            .appendField("max speed (0-100)");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setInputsInline(true); // จัดให้ input เรียงแนวนอน ประหยัดที่
        this.setColour("#C62828");  // สีแดงเข้ม (Drive Category)
        this.setTooltip("Update arcade drive speeds, then use left/right outputs with your board motor blocks.");
        this.setHelpUrl("");
    }
};

// Math helper: apply deadzone
Blockly.Blocks['pb_ble_deadzone'] = {
    init: function () {
        this.appendValueInput("VALUE")
            .setCheck("Number")
            .appendField("apply deadzone to");
        this.appendValueInput("THRESH")
            .setCheck("Number")
            .appendField("threshold");
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setColour("#2E7D32"); // เขียวเข้ม หมวด Math helper
        this.setTooltip("ถ้า |value| < threshold จะคืนค่า 0, ถ้าไม่ใช่จะคืนค่าเดิม");
        this.setHelpUrl("");
    }
};

// Arcade mix: รวม forward + turn เป็นคำสั่งล้อซ้าย/ขวา
Blockly.Blocks['pb_ble_arcade_mix'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("arcade mix")
            .appendField(new Blockly.FieldDropdown([
                ["LEFT", "LEFT"],
                ["RIGHT", "RIGHT"]
            ]), "SIDE")
            .appendField("from");
        this.appendValueInput("FORWARD")
            .setCheck("Number")
            .appendField("forward");
        this.appendValueInput("TURN")
            .setCheck("Number")
            .appendField("turn");
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setColour("#C62828"); // ใช้สีเดียวกับหมวด Drive
        this.setTooltip("ผสมค่า forward/turn เป็นคำสั่งล้อซ้ายหรือขวาแบบ arcade drive");
        this.setHelpUrl("");
    }
};

// Limit speed helper: บีบค่าให้อยู่ในช่วง min/max (-max..-min,0,min..max)
Blockly.Blocks['pb_ble_limit_speed'] = {
    init: function () {
        this.appendValueInput("VALUE")
            .setCheck("Number")
            .appendField("limit speed");
        this.appendValueInput("MINSPEED")
            .setCheck("Number")
            .appendField("min");
        this.appendValueInput("MAXSPEED")
            .setCheck("Number")
            .appendField("max");
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setColour("#2E7D32"); // เขียวหมวด Math helper
        this.setTooltip("จำกัดค่าให้อยู่ในช่วง [-max..-min], 0, [min..max]");
        this.setHelpUrl("");
    }
};

// Ramp helper: ค่อย ๆ ขยับค่าจาก prev → target ด้วยอัตราส่วน (เช่น 0.3)
Blockly.Blocks['pb_ble_ramp_linear'] = {
    init: function () {
        this.appendValueInput("PREV")
            .setCheck("Number")
            .appendField("ramp from");
        this.appendValueInput("TARGET")
            .setCheck("Number")
            .appendField("to");
        this.appendValueInput("ALPHA_NUM")
            .setCheck("Number")
            .appendField("alpha num");
        this.appendValueInput("ALPHA_DEN")
            .setCheck("Number")
            .appendField("alpha den");
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setColour("#2E7D32"); // เขียวหมวด Math helper
        this.setTooltip("คืนค่าใหม่ = (prev*(den-num) + target*num) / den  ใช้ทำ ramp นุ่ม ๆ");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['pb_ble_dynamic_note'] = {
    init: function () {
        var self = this;
        var colorOptions = [
            ["Yellow", "#FFA000"],
            ["Blue Gray", "#607D8B"],
            ["Red", "#C62828"],
            ["Purple", "#6A1B9A"],
            ["Blue", "#1565C0"],
            ["Green", "#2E7D32"],
            ["Orange", "#F57C00"],
            ["Gray", "#9E9E9E"],
            ["Black", "#212121"],
            ["Custom", "CUSTOM"]
        ];

        var colorField = new Blockly.FieldColour('#607D8B', function (newColor) {
            self.setColour(newColor, '#000000', '#000000');
            var matched = false;
            for (var i = 0; i < colorOptions.length; i++) {
                if (colorOptions[i][1] === newColor) {
                    matched = true;
                    break;
                }
            }
            self.setFieldValue(matched ? newColor : "CUSTOM", "COLOR_PRESET");
            return newColor;
        });

        var presetField = new Blockly.FieldDropdown(colorOptions, function (option) {
            if (option === "CUSTOM") {
                return option;
            }
            colorField.setValue(option);
            self.setColour(option, '#000000', '#000000');
            return option;
        });

        // 1. สร้าง Dropdown ให้เลือกจำนวนบรรทัด (1-5)
        var dropdown = new Blockly.FieldDropdown(
            [
                ["1 บรรทัด", "1"],
                ["2 บรรทัด", "2"],
                ["3 บรรทัด", "3"],
                ["4 บรรทัด", "4"],
                ["5 บรรทัด", "5"]
            ],
            function (option) {
                // เมื่อมีการเลือกค่าใหม่ ให้เรียกฟังก์ชัน updateShape
                self.updateShape(option);
            }
        );

        // 2. ส่วนหัวของบล็อก
        this.appendDummyInput("HEADER")
            .appendField("Note ✎")
            .appendField(dropdown, "LINES");
        this.appendDummyInput("COLOR_ROW")
            .appendField("Color")
            .appendField(presetField, "COLOR_PRESET")
            .appendField(colorField, "COLOR");

        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(colorField.getValue(), '#000000', '#000000'); // สีเริ่มต้นเทาอมฟ้า + เส้นขอบดำ
        this.setTooltip("เลือกจำนวนบรรทัดที่ต้องการเขียน");
        this.setHelpUrl("");

        // กำหนดค่าเริ่มต้นเป็น 1 บรรทัด
        this.lineCount_ = 0;
        this.updateShape(1);
    },

    // --- ส่วนสำคัญ: ฟังก์ชันเซฟสถานะบล็อก (เพื่อให้เปิดโปรเจกต์มาแล้วหน้าตาเหมือนเดิม) ---
    mutationToDom: function () {
        var container = document.createElement('mutation');
        // เซฟค่าจำนวนบรรทัดปัจจุบันลงไปใน XML
        container.setAttribute('lines', this.getFieldValue('LINES') || 1);
        return container;
    },

    domToMutation: function (xmlElement) {
        // อ่านค่าจาก XML แล้วสั่งให้บล็อกเปลี่ยนรูปร่างตาม
        var lines = parseInt(xmlElement.getAttribute('lines'), 10) || 1;
        this.updateShape(lines);
    },

    // --- ส่วนสำคัญ: ฟังก์ชันเปลี่ยนรูปร่าง (ยืด/หด) ---
    updateShape: function (count) {
        count = parseInt(count, 10);

        // 1. ถ้าต้องการเพิ่มบรรทัด
        if (count > this.lineCount_) {
            for (var i = this.lineCount_ + 1; i <= count; i++) {
                // เพิ่ม input ใหม่ถ้ายังไม่มี
                if (!this.getInput("LINE" + i)) {
                    this.appendDummyInput("LINE" + i)
                        .appendField("  L" + i + ":")
                        .appendField(new Blockly.FieldTextInput("-"), "L" + i);
                }
            }
        }
        // 2. ถ้าต้องการลดบรรทัด
        else if (count < this.lineCount_) {
            for (var i = this.lineCount_; i > count; i--) {
                // ลบ input ทิ้ง
                this.removeInput("LINE" + i);
            }
        }

        // อัปเดตตัวแปรจำจำนวนบรรทัด
        this.lineCount_ = count;
    }
};

Blockly.Blocks['pb_ble_servo_step'] = {
    init: function () {
        var channelOptions = PB_BLE_getServoChannelOptions();

        this.appendDummyInput()
            .appendField("Servo Step Channel")
            .appendField(new Blockly.FieldDropdown(channelOptions), "CH");
        this.appendDummyInput()
            .appendField("Action")
            .appendField(new Blockly.FieldDropdown([
                ["Increase (+)", "INC"],
                ["Decrease (-)", "DEC"]
            ]), "DIR");
        this.appendValueInput("STEP")
            .setCheck("Number")
            .appendField("Step Angle");

        // --- จุดที่แก้ไข ---
        this.appendDummyInput()  // แก้ his -> this
            .appendField("Delay (ms)")
            .appendField(new Blockly.FieldNumber(50), "DELAY"); // ใส่ ; ปิดท้าย

        this.appendValueInput("MIN")
            .setCheck("Number")
            .appendField("Limit Min");
        this.appendValueInput("MAX")
            .setCheck("Number")
            .appendField("Max");

        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#D35400");
        this.setTooltip("Delay น้อย = หมุนเร็ว, Delay มาก = หมุนช้า");
        this.setHelpUrl("");
    }
};

// ========================================
// บล็อกใหม่สำหรับ Puppybot Receiver
// ========================================

// บล็อกที่ 1: Puppybot_Receiver (Setup Block) - แก้ไขให้กำหนดขา RX TX ได้
// สีเขียว #00897B (Serial Category)
Blockly.Blocks['puppybot_receiver'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Puppybot_Receiver');
        this.appendValueInput("RX_PIN")
            .setCheck("Number")
            .appendField("RX pin");
        this.appendValueInput("TX_PIN")
            .setCheck("Number")
            .appendField("TX pin");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#00897B"); // Teal Green (Serial Category)
        this.setTooltip('Initialize Puppybot Receiver with Serial1 (configurable RX, TX, baud rate)');
        this.setHelpUrl('');
    }
};

// บล็อกที่ 2: Read_Puppybot_Receiver (Read Data Block)
// สีม่วง #6A1B9A เหมือนบล็อก get_cmd เดิม
// Wrapper: if (Serial1.available()) { int inByte = Serial1.read(); Serial.write(inByte); ... }
Blockly.Blocks['read_puppybot_receiver'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read_Puppybot_Receiver');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A");
        this.setTooltip('Get number of bytes available in Serial1 buffer.');
        this.setHelpUrl('');
    }
};

Blockly.Blocks['read_puppybot_receiver_low'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read_Puppybot_Receiver Low');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A");
        this.setTooltip('Read low byte from Serial1. Returns -1 if no data.');
        this.setHelpUrl('');
    }
};

Blockly.Blocks['read_puppybot_receiver_high'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read_Puppybot_Receiver High');
        this.setOutput(true, 'Number');
        this.setColour("#6A1B9A");
        this.setTooltip('Read high byte from Serial1. Returns -1 if no data.');
        this.setHelpUrl('');
    }
};

Blockly.Blocks['read_puppybot_packet'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Read_Puppybot_Packet')
            .appendField(new Blockly.FieldVariable('low'), 'LOW')
            .appendField(new Blockly.FieldVariable('level'), 'LEVEL')
            .appendField(new Blockly.FieldVariable('drv'), 'DRV')
            .appendField(new Blockly.FieldVariable('trn'), 'TRN');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#6A1B9A");
        this.setTooltip('Read 0xAA 0x55 header then low/high/drv/trn bytes into variables.');
        this.setHelpUrl('');
    }
};



// ========================================
// บล็อกใหม่สำหรับ Pico Mini Transmitter
// ========================================

// บล็อกที่ 3: Pico_Mini_Transmitter_Setup (Setup Block)
// สีเขียว #00897B (Serial Category)
Blockly.Blocks['pico_mini_transmitter_setup'] = {
    init: function () {
        this.appendDummyInput()
            .appendField('Initial Serial1 baud 115200 RX pin 5 TX pin 6');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#00897B");
        this.setTooltip('Initialize Serial1 with fixed parameters: RX=5, TX=6, Baud=115200');
        this.setHelpUrl('');
    }
};



// บล็อกที่ 4: Pico_Mini_Transmitter_Write (Write Block)
// สีเขียว #00897B (Serial Category)
Blockly.Blocks['pico_mini_transmitter_write'] = {
    init: function () {
        this.appendValueInput("VALUE")
            .appendField('Serial1 write');
        this.appendDummyInput()
            .appendField('mode')
            .appendField(new Blockly.FieldDropdown([
                ["text + newline", "TEXT_NL"],
                ["text", "TEXT"],
                ["raw byte", "RAW"]
            ]), "MODE");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour("#00897B");
        this.setTooltip('Write data to Serial1 as text or raw byte');
        this.setHelpUrl('');
    }
};
