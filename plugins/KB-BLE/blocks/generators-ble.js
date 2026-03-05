Blockly.JavaScript['pb_blegamepad_init'] = function (block) {
    var text_name = block.getFieldValue('NAME') || 'PB-01';

    var code = `
#EXTINC#include "PBGamepad.h"#END
PBGamepad_init("${text_name}");
`;
    return code;
};

Blockly.JavaScript['pb_blegamepad_get_cmd'] = function (block) {
    var code = `
#EXTINC#include "PBGamepad.h"#END
PB_GetButtonsLow()
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_blegamepad_get_drive_speed'] = function (block) {
    var code = `
#EXTINC#include "PBGamepad.h"#END
PB_GetDriveSpeed()
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_blegamepad_get_turn_speed'] = function (block) {
    var code = `
#EXTINC#include "PBGamepad.h"#END
PB_GetTurnSpeed()
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_blegamepad_get_speed_level'] = function (block) {
    var code = `
#EXTINC#include "PBGamepad.h"#END
PB_GetSpeedLevel()
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_joystick_dual_mode'] = function (block) {
    var code = `
#EXTINC#include "PBGamepad.h"#END
#EXTINC#include "PBJoystick.h"#END

PB_JoystickDual_updateAxes();
`;
    return code;
};

Blockly.JavaScript['pb_joystick_dual_axis'] = function (block) {
    var axis = block.getFieldValue('AXIS') || 'LX';
    var expr = 'PB_JoystickDual_getLX100()';

    if (axis === 'LX') {
        expr = 'PB_JoystickDual_getLX100()';
    } else if (axis === 'LY') {
        expr = 'PB_JoystickDual_getLY100()';
    } else if (axis === 'RX') {
        expr = 'PB_JoystickDual_getRX100()';
    } else if (axis === 'RY') {
        expr = 'PB_JoystickDual_getRY100()';
    }

    var code = `
#EXTINC#include "PBJoystick.h"#END
${expr}
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

if (typeof Blockly !== "undefined") {
    Blockly.JavaScript["kb_abs"] = function (block) {
        var x = Blockly.JavaScript.valueToCode(block, "X", Blockly.JavaScript.ORDER_NONE) || "0";
        var code = "((" + x + ") < 0 ? -(" + x + ") : (" + x + "))";
        return [code, Blockly.JavaScript.ORDER_UNARY_MINUS];
    };
};

  Blockly.JavaScript["kb_bit_and"] = function (block) {
      var a = Blockly.JavaScript.valueToCode(block, "A", Blockly.JavaScript.ORDER_NONE) || "0";
      var b = Blockly.JavaScript.valueToCode(block, "B", Blockly.JavaScript.ORDER_NONE) || "0";
      var code = "(((int)(" + a + ")) & ((int)(" + b + ")))";
      return [code, Blockly.JavaScript.ORDER_BITWISE_AND];
  };

Blockly.JavaScript['pb_ble_tankdrive_calc'] = function (block) {
    var minSpeed = Blockly.JavaScript.valueToCode(block, 'MINSPEED', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var maxSpeed = Blockly.JavaScript.valueToCode(block, 'MAXSPEED', Blockly.JavaScript.ORDER_ATOMIC) || '100';

    var code = `
#EXTINC#include "PBJoystick.h"#END
PB_BLE_TankDrive_calc(${minSpeed}, ${maxSpeed});
`;
    return code;
};

Blockly.JavaScript['pb_ble_tankdrive_left_speed'] = function (block) {
    var code = `
#EXTINC#include "PBJoystick.h"#END
PB_BLE_TankDrive_left()
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_ble_tankdrive_right_speed'] = function (block) {
    var code = `
#EXTINC#include "PBJoystick.h"#END
PB_BLE_TankDrive_right()
`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_ble_singlestick_dual'] = function (block) {
    var minSpeed = Blockly.JavaScript.valueToCode(block, 'MINSPEED', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var maxSpeed = Blockly.JavaScript.valueToCode(block, 'MAXSPEED', Blockly.JavaScript.ORDER_ATOMIC) || '100';

    var code = `
#EXTINC#include "PBGamepad.h"#END
#EXTINC#include "PBJoystick.h"#END
PB_BLE_SingleStick_calc(${minSpeed}, ${maxSpeed});
`;
    return code;
};

Blockly.JavaScript['pb_ble_deadzone'] = function (block) {
    var value = Blockly.JavaScript.valueToCode(block, 'VALUE', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var thresh = Blockly.JavaScript.valueToCode(block, 'THRESH', Blockly.JavaScript.ORDER_ATOMIC) || '0';

    var code = `
#EXTINC#include "PBJoystick.h"#END
PB_BLE_ApplyDeadzone(${value}, ${thresh})
`;
    return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['pb_ble_arcade_mix'] = function (block) {
    var side = block.getFieldValue('SIDE'); // "LEFT" หรือ "RIGHT"
    var forward = Blockly.JavaScript.valueToCode(block, 'FORWARD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var turn = Blockly.JavaScript.valueToCode(block, 'TURN', Blockly.JavaScript.ORDER_ATOMIC) || '0';

    var funcName = (side === 'LEFT') ? 'PB_BLE_ArcadeMixLeft' : 'PB_BLE_ArcadeMixRight';

    var code = `
#EXTINC#include "PBJoystick.h"#END
${funcName}(${forward}, ${turn})
`;
    return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['pb_ble_limit_speed'] = function (block) {
    var value = Blockly.JavaScript.valueToCode(block, 'VALUE', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var minSpeed = Blockly.JavaScript.valueToCode(block, 'MINSPEED', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var maxSpeed = Blockly.JavaScript.valueToCode(block, 'MAXSPEED', Blockly.JavaScript.ORDER_ATOMIC) || '100';

    var code = `
#EXTINC#include "PBJoystick.h"#END
PB_BLE_LimitSpeed(${value}, ${minSpeed}, ${maxSpeed})
`;
    return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['pb_ble_ramp_linear'] = function (block) {
    var value_prev = Blockly.JavaScript.valueToCode(block, 'PREV', Blockly.JavaScript.ORDER_NONE) || '0';
    var value_target = Blockly.JavaScript.valueToCode(block, 'TARGET', Blockly.JavaScript.ORDER_NONE) || '0';
    var value_num = Blockly.JavaScript.valueToCode(block, 'ALPHA_NUM', Blockly.JavaScript.ORDER_NONE) || '3';
    var value_den = Blockly.JavaScript.valueToCode(block, 'ALPHA_DEN', Blockly.JavaScript.ORDER_NONE) || '10';

    var code = '((' + value_prev + ' * (' + value_den + ' - ' + value_num + ') + ' +
        value_target + ' * ' + value_num + ') / ' + value_den + ')';
    return [code, Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript['pb_ble_dynamic_note'] = function (block) {
    // อ่านค่าว่าตอนนี้เลือกไว้กี่บรรทัด
    var lines = block.getFieldValue('LINES') || '1';
    lines = parseInt(lines, 10);

    var code = '';

    // วนลูปดึงข้อความตามจำนวนบรรทัด
    for (var i = 1; i <= lines; i++) {
        var text = block.getFieldValue('L' + i);
        code += '// ' + text + '\n'; // สร้างเป็นคอมเมนต์ในโค้ด C++
    }

    return code;
};

Blockly.JavaScript['pb_ble_servo_step'] = function (block) {
    var ch = block.getFieldValue('CH');
    var dir = block.getFieldValue('DIR'); // 'INC' หรือ 'DEC'
    var step = Blockly.JavaScript.valueToCode(block, 'STEP', Blockly.JavaScript.ORDER_ATOMIC) || '1';
    var delay_ms = block.getFieldValue('DELAY');
    var min = Blockly.JavaScript.valueToCode(block, 'MIN', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var max = Blockly.JavaScript.valueToCode(block, 'MAX', Blockly.JavaScript.ORDER_ATOMIC) || '180';
    var incFlag = (dir === 'INC') ? 'true' : 'false';

    var code = `
#EXTINC#include "pb_ble_servo_step.h"#END
PB_BLE_ServoStep(${ch}, ${incFlag}, ${step}, ${min}, ${max}, ${delay_ms});
`;
    return code;
};

// ========================================
// Generator สำหรับบล็อก Puppybot Receiver
// ========================================

// Generator สำหรับบล็อก Puppybot_Receiver (Setup) - แก้ไขให้รับค่า RX, TX, Baud
Blockly.JavaScript['puppybot_receiver'] = function (block) {
    var rx_pin = Blockly.JavaScript.valueToCode(block, 'RX_PIN', Blockly.JavaScript.ORDER_ATOMIC) || '13';
    var tx_pin = Blockly.JavaScript.valueToCode(block, 'TX_PIN', Blockly.JavaScript.ORDER_ATOMIC) || '12';


    var code = `
Serial1.setRX(${rx_pin});
Serial1.setTX(${tx_pin});
Serial1.begin(115200);
`;
    return code;
};

// Generator สำหรับบล็อก Read_Puppybot_Receiver (Read Data)
Blockly.JavaScript['read_puppybot_receiver'] = function (block) {
    var code = 'Serial1.available()';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['read_puppybot_receiver_low'] = function (block) {
    var code = '(Serial1.available() ? (int)Serial1.read() : -1)';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['read_puppybot_receiver_high'] = function (block) {
    var code = '(Serial1.available() ? (int)Serial1.read() : -1)';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['read_puppybot_packet'] = function (block) {
    var lowVar = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('LOW'), Blockly.Variables.NAME_TYPE);
    var highVar = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('LEVEL'), Blockly.Variables.NAME_TYPE);
    var drvVar = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('DRV'), Blockly.Variables.NAME_TYPE);
    var trnVar = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('TRN'), Blockly.Variables.NAME_TYPE);

    var code = `
#EXTINC#include "PBGamepad.h"#END
  PB_ReadPuppybotPacket(${lowVar}, ${highVar}, ${drvVar}, ${trnVar});
  `;
    return code;
};


// ========================================
// Generator สำหรับบล็อก Pico Mini Transmitter
// ========================================

// Generator สำหรับบล็อก Pico_Mini_Transmitter_Setup
Blockly.JavaScript['pico_mini_transmitter_setup'] = function (block) {
    // สำหรับ ESP32-C3 ต้องระบุขาใน .begin() เลย
    var code = `
Serial1.begin(115200, SERIAL_8N1, 5, 6);
`;
    return code;
};


// Generator สำหรับบล็อก Pico_Mini_Transmitter_Write
Blockly.JavaScript['pico_mini_transmitter_write'] = function (block) {
    var value = Blockly.JavaScript.valueToCode(block, 'VALUE', Blockly.JavaScript.ORDER_ATOMIC) || '""';
    var mode = block.getFieldValue('MODE') || 'TEXT_NL';

    if (mode === 'RAW') {
        return `Serial1.write((uint8_t)(${value}));\n`;
    } else if (mode === 'TEXT') {
        return `Serial1.print(${value});\n`;
    } else {
        return `Serial1.println(${value});\n`;
    }
};



