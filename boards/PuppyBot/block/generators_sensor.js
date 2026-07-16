module.exports = function (Blockly) {
  'use strict';
  Blockly.JavaScript['sw1_press'] = function (block) {
    var code = 'wait_SW1();\n';
    return code;
  };
  Blockly.JavaScript['sw1_press_one'] = function (block) {
    var code = 'wait_SW1_one();\n';
    return code;
  };
  Blockly.JavaScript['button_1_status'] = function (block) {
    var code = '(digitalRead(6))';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['INPUT_digital'] = function (block) {
    var value_pin = Blockly.JavaScript.valueToCode(block, 'pin', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '(IN(' + value_pin + '))';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['TCS_color_status'] = function (block) {
    var dropdown_pin = block.getFieldValue('_color');
    var code = `(Read_Color_TCS(${dropdown_pin}))`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };

  Blockly.JavaScript['TCS_color_config'] = function (block) {
    var dropdown_pinSDA = block.getFieldValue('pin_SDA');
    var dropdown_pinSCL = block.getFieldValue('pin_SCL');
    var code = `
              #SETUP  Wire1.setSDA(${dropdown_pinSDA});Wire1.setSCL(${dropdown_pinSCL});if (tcsB.begin(0x29,&Wire1)) {Serial.println("Found sensor");} #END `;
    // (Read_Color_TCS(${dropdown_pin}))`;
    return code;
  };

  Blockly.JavaScript['TCS_color_status_B'] = function (block) {
    var dropdown_pin = block.getFieldValue('_color');
    var code = `#SETUP  Wire1.setSDA(14);Wire1.setSCL(15);if (tcsB.begin(0x29,&Wire1)) {Serial.println("Found sensor");} #END
              (Read_Color_TCS_B(${dropdown_pin}))`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['Light_Sensor'] = function (block) {
    var dropdown_pin = block.getFieldValue('pin');
    var code = `(ADC(${dropdown_pin}))`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };

  Blockly.JavaScript['Ultrasonic_sensor'] = function (block) {
    var dropdown_pin_Echo = block.getFieldValue('pin_Echo');
    var dropdown_pin_Trig = block.getFieldValue('pin_Trig');
    var code = `(ultrasonic(${dropdown_pin_Echo},${dropdown_pin_Trig}))`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };

  Blockly.JavaScript['IMU_begin'] = function (block) {
    var dropdown_Mode = block.getFieldValue('Mode');
    var dropdown_Enc = block.getFieldValue('ENC');
    var code = '#SETUP initIMU();\n';
    if (dropdown_Enc === '1') {
      code += 'init_encoder();\n';
    }
    code += 'updateIMU_fine_offset_Yaw(200);Set_Mode_Gyro = (' + dropdown_Mode + ');  #END\n';
    return code;
  };
  Blockly.JavaScript['IMU_resetTo180'] = function (block) {
    var code = 'status_resetYaw180=1;\n';
    return code;
  };
  Blockly.JavaScript['IMU_update'] = function (block) {
    var code = 'mpu6050.update();\n';
    return code;
  };
  Blockly.JavaScript['IMU_getData_Yaw'] = function (block) {
    var dropdown_axis = block.getFieldValue('axis');

    var code = ``;
    if (dropdown_axis == '0') { code += `getYaw()` }
    if (dropdown_axis == '1') { code += `getContinuousYaw()` }
    if (dropdown_axis == '2') { code += `getOffsetYaw()` }
    if (dropdown_axis == '3') { code += `getFixDirection()` }
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['IMU_getData'] = function (block) {
    var dropdown_axis = block.getFieldValue('axis');

    var code = ``;
    if (dropdown_axis == '0') { code += `getPitch()` }
    if (dropdown_axis == '1') { code += `getRoll()` }
    if (dropdown_axis == '2') { code += `getYaw()` }
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['IMU_selectDirection'] = function (block) {
    var dropdown_angle = block.getFieldValue('angle');
    var code = 'getYawFromDirection(' + dropdown_angle + ')';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['IMU_set_dataFor_turnDirection'] = function (block) {
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'set_data_for_turnDirection(' + value_s4 + ',' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ');\n';
    return code;
  };

  Blockly.JavaScript['IMU_TurnPID'] = function (block) {
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var dropdown_condition = block.getFieldValue('condition');
    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'turnPID(' + dropdown_condition + ',' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ');\n';
    return code;
  };

  Blockly.JavaScript['IMU_moveStraightPID'] = function (block) {
    var dropdown_dir = block.getFieldValue('dir');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE') ? '1' : '0';

    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'moveStraightPID(' + dropdown_dir + ',' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_newline + ');\n';
    return code;
  };


  Blockly.JavaScript['IMU_TurnByDirection'] = function (block) {
    var dropdown_condition = block.getFieldValue('condition');
    var dropdown_direction = block.getFieldValue('direction');

    var code = ``;
    if (dropdown_direction == '0') { code += `turn_180(${dropdown_condition});` }
    if (dropdown_direction == '1') { code += `turn_270(${dropdown_condition});` }
    if (dropdown_direction == '2') { code += `turn_360(${dropdown_condition});` }
    if (dropdown_direction == '3') { code += `turn_90(${dropdown_condition});` }
    if (dropdown_direction == '4') { code += `turn_45(${dropdown_condition});` }
    if (dropdown_direction == '5') { code += `turn_135(${dropdown_condition});` }
    if (dropdown_direction == '6') { code += `turn_225(${dropdown_condition});` }
    if (dropdown_direction == '7') { code += `turn_315(${dropdown_condition});` }

    return code;
  };

  Blockly.JavaScript['IMU_TurnByAngle'] = function (block) {
    var dropdown_angle = block.getFieldValue('angle');
    var dropdown_condition = block.getFieldValue('condition');

    var code = ``;
    if (dropdown_angle == '0') { code += `turnByAngle(90,${dropdown_condition});` }
    if (dropdown_angle == '1') { code += `turnByAngle(-90,${dropdown_condition});` }
    if (dropdown_angle == '2') { code += `turnByAngle(180,${dropdown_condition});` }
    if (dropdown_angle == '3') { code += `turnByAngle(-180,${dropdown_condition});` }
    if (dropdown_angle == '4') { code += `turnByAngle(45,${dropdown_condition});` }
    if (dropdown_angle == '5') { code += `turnByAngle(-45,${dropdown_condition});` }
    return code;
  };


  Blockly.JavaScript['IMU_moveStraightDirection'] = function (block) {
    var dropdown_direction = block.getFieldValue('dir');
    var dropdown_angle = block.getFieldValue('angle');

    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE') ? '1' : '0';

    var code = ``;
    code += 'MoveStraightDirection(' + dropdown_direction + ',' + dropdown_angle + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_newline + ');\n';
    return code;
  };

  Blockly.JavaScript['IMU_moveStraightPID_Encoder'] = function (block) {
    var dropdown_dir = block.getFieldValue('dir');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE') ? '1' : '0';

    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'moveStraightPID_Encoder(' + dropdown_dir + ',' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_newline + ');\n';
    return code;
  };

  Blockly.JavaScript['IMU_moveStraightDirection_Encoder'] = function (block) {
    var dropdown_direction = block.getFieldValue('dir');
    var dropdown_angle = block.getFieldValue('angle');

    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE') ? '1' : '0';

    var code = ``;
    code += 'MoveStraightDirection_Encoder(' + dropdown_direction + ',' + dropdown_angle + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_newline + ');\n';
    return code;
  };

  // Blockly.JavaScript['IMU_moveStraightPID_condition'] = function(block) {
  //   var dropdown_dir = block.getFieldValue('dir');
  //   var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  //   var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  //   var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  //   var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  //   var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

  //   var code = '';
  //   //code += 'PID_NumPin = ' + value_numSensor+';\t';
  //   code += 'moveStraightPID_condition('+dropdown_dir+','+value_s0+','+value_s1+','+value_s2+','+value_s3+','+value_s5+');\n';
  //   return code;
  // };
  Blockly.JavaScript['IMU_moveStraightPID_step'] = function (block) {
    var dropdown_dir = block.getFieldValue('dir');
    //var dropdown_angle = block.getFieldValue('angle');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

    var code = '';
    code += 'while(!' + value_s2 + '){\n';
    code += 'moveStraightPID_step(' + dropdown_dir + ',' + value_s0 + ',' + value_s1 + ',' + value_s3 + ',' + value_s5 + ');\n';
    code += '}ao();';
    return code;
  };
  Blockly.JavaScript['IMU_moveStraightDirection_step'] = function (block) {
    var dropdown_dir = block.getFieldValue('dir');
    var dropdown_angle = block.getFieldValue('angle');
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

    var code = '';
    code += 'while(!' + value_s2 + '){\n';
    code += 'MoveStraightDirection_step(' + dropdown_dir + ',' + dropdown_angle + ',' + value_s1 + ',' + value_s3 + ',' + value_s5 + ');\n';
    code += '}ao();';
    return code;
  };
  Blockly.JavaScript['IMU_moveStraightDirection_noLoop'] = function (block) {
    var dropdown_dir = block.getFieldValue('dir');
    var dropdown_angle = block.getFieldValue('angle');
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

    var code = '';
    code += 'MoveStraightDirection_step(' + dropdown_dir + ',' + dropdown_angle + ',' + value_s1 + ',' + value_s3 + ',' + value_s5 + ');\n';
    return code;
  };



  Blockly.JavaScript['reset_Encoder'] = function (block) {
    var code = '#SETUP init_encoder();\n#END\n resetEncoder();\n';
    return code;
  };
  Blockly.JavaScript['read_Encoder'] = function (block) {


    var code = `#SETUP init_encoder();\n#END\n get_pulse_Encoder()`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  //ตัว Version 1
  Blockly.JavaScript['move_Go_Straight_Fix'] = function (block) {
    var dropdown_direction = block.getFieldValue('direction');
    var value_angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runMode = block.getFieldValue('RUNMODE') || 'ENC';
    var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE') ? '1' : '0';

    var code = ``;
    if (runMode === 'TIME') {
      code += 'moveStraightPID(' + dropdown_direction + ',' + value_angle + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_newline + ');\n';
    } else {
      code += 'moveStraightPID_Encoder(' + dropdown_direction + ',' + value_angle + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_newline + ');\n';
    }
    return code;
  };

  Blockly.JavaScript['move_Slide_Fix'] = function (block) {
    var dropdown_direction = block.getFieldValue('direction');
    var value_angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runMode = block.getFieldValue('RUNMODE') || 'ENC';
    var checkbox_slow = (block.getFieldValue('Slow') == 'TRUE') ? '1' : '0';

    var code = '';
    if (runMode === 'TIME') {
      code += 'mecanumSlidePID_time(' + dropdown_direction + ',' + value_s1 + ',' + value_s2 + ',' + value_angle + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_slow + ');\n';
    } else {
      code += 'mecanumSlidePID_Encoder(' + dropdown_direction + ',' + value_s1 + ',' + value_s2 + ',' + value_angle + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + checkbox_slow + ');\n';
    }
    return code;
  };


  Blockly.JavaScript["move_Slide_Fix_LoopOnly"] = function (block) {
    var dropdown_direction = block.getFieldValue("direction");
    var value_angle = Blockly.JavaScript.valueToCode(block, "ANGLE", Blockly.JavaScript.ORDER_ATOMIC) || "0";
    var value_s1 = Blockly.JavaScript.valueToCode(block, "S1", Blockly.JavaScript.ORDER_ATOMIC) || "0";
    var value_s3 = Blockly.JavaScript.valueToCode(block, "S3", Blockly.JavaScript.ORDER_ATOMIC) || "0";
    var value_s4 = Blockly.JavaScript.valueToCode(block, "S4", Blockly.JavaScript.ORDER_ATOMIC) || "0";
    var value_s5 = Blockly.JavaScript.valueToCode(block, "S5", Blockly.JavaScript.ORDER_ATOMIC) || "0";

    var code = "mecanumSlidePID_step(" + dropdown_direction + "," + value_s1 + "," + value_angle + ","
      + value_s3 + "," + value_s4 + "," + value_s5 + ");\n";
    return code;
  };

  // (Want loop) Move Straight_Fix — สร้างโค้ดแบบ step เพื่อเรียกทุกครั้งในลูป
  Blockly.JavaScript['move_Go_Straight_Fix_LoopOnly'] = function (block) {
    var dropdown_direction = block.getFieldValue('direction');
    var value_angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

    var code = 'moveStraightPID_step('
      + dropdown_direction + ',' + value_angle + ',' + value_s1 + ','
      + value_s3 + ',' + value_s5 + ');\n';
    return code;
  };

  // (Want loop) Move straight; save encoder pulses to variable
  Blockly.JavaScript['move_straight_mode'] = function (block) {
    const dir = block.getFieldValue('DIR') || '0';
    const angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_NONE) || '0';
    const speed = Blockly.JavaScript.valueToCode(block, 'SPEED', Blockly.JavaScript.ORDER_NONE) || '0';
    const kp = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_NONE) || '0';
    const kd = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_NONE) || '0';
    const varName = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);

    let code = '';
    code += `moveStraightPID_step(${dir}, ${angle}, ${speed}, ${kp}, ${kd});\n`;
    code += `${varName} = get_pulse_Encoder();\n`;
    return code;
  };

  /* ===== Generator: Encoder Δ < target ? ===== */
  if (typeof Blockly !== "undefined") {
    Blockly.JavaScript["encoder_delta_lt_target"] = function (block) {
      var cur = Blockly.JavaScript.valueToCode(block, "CUR", Blockly.JavaScript.ORDER_NONE) || "0";
      var base = Blockly.JavaScript.valueToCode(block, "BASE", Blockly.JavaScript.ORDER_NONE) || "0";
      var target = Blockly.JavaScript.valueToCode(block, "TARGET", Blockly.JavaScript.ORDER_NONE) || "0";
      var absChk = (block.getFieldValue("ABS") === "TRUE");

      // ใช้ long ป้องกันล้น และค่าสัมบูรณ์แบบ inline (ไม่พึ่ง labs())
      var delta = "( (long)(" + cur + ") - (long)(" + base + ") )";
      var absExpr = "(" + delta + " >= 0 ? " + delta + " : -(" + delta + "))";

      var expr = absChk
        ? "(" + absExpr + " < (long)(" + target + "))"   // |Δ| < target
        : "(" + delta + "  < (long)(" + target + "))";   // Δ < target (ดูทิศ)

      return [expr, Blockly.JavaScript.ORDER_LOGICAL_OR];
    };
  }


  // === Generator: Knob Menu (N programs, names as text fields) ===
  Blockly.JavaScript['knob_menu_n'] = function (block) {
    var pinADC = block.getFieldValue('pin') || '0';
    var N = Math.max(1, Math.min(12, Number(block.getFieldValue('N') || 1)));

    var names = [];
    var branches = [];
    for (var i = 1; i <= 12; i++) {
      names[i] = JSON.stringify(block.getFieldValue("NAME" + i) || ("Program " + i));
      branches[i] = Blockly.JavaScript.statementToCode(block, 'DO' + i) || '';
    }

    var vPrev = Blockly.JavaScript.variableDB_.getDistinctName("_menu_prev", Blockly.Variables.NAME_TYPE);
    var vIdx = Blockly.JavaScript.variableDB_.getDistinctName("_menu_idx", Blockly.Variables.NAME_TYPE);
    var vVal = Blockly.JavaScript.variableDB_.getDistinctName("_menu_val", Blockly.Variables.NAME_TYPE);
    var vState = Blockly.JavaScript.variableDB_.getDistinctName("_menu_state", Blockly.Variables.NAME_TYPE);
    var vLatch = Blockly.JavaScript.variableDB_.getDistinctName("_menu_latch", Blockly.Variables.NAME_TYPE);

    var code = "";
    code += "{\n";
    code += "  static int " + vPrev + " = -1;\n";
    code += "  static int " + vState + " = 0; // 0=menu,1=program\n";
    code += "  static int " + vLatch + " = 0;\n";
    code += "  int " + vVal + " = (ADC(" + pinADC + "));\n";
    code += "  int " + vIdx + " = ((" + vVal + " * " + N + ") / 1024) + 1;\n";
    code += "  if (" + vIdx + " < 1) " + vIdx + " = 1; if (" + vIdx + " > " + N + ") " + vIdx + " = " + N + ";\n";
    code += "  if (" + vState + " == 0) {\n";
    code += "    if (" + vIdx + " != " + vPrev + ") {\n";
    code += "      switch (" + vIdx + ") {\n";
    for (var i = 1; i <= 12; i++) {
      var borderColorMenu = block.getFieldValue("BORDER_COLOR" + i) || "#00bcd4";
      var bgColorMenu = block.getFieldValue("BG_COLOR" + i) || "#1e2b37";
      code += "        case " + i + ": menu_show(" + names[i] + ", \"" + borderColorMenu + "\", \"" + bgColorMenu + "\"); break;\n";
    }
    code += "      }\n";
    code += "      " + vPrev + " = " + vIdx + ";\n";
    code += "    }\n";
    code += "    if (!digitalRead(6) && " + vLatch + " == 0) {\n";
    code += "      " + vLatch + " = 1;\n";
    code += "      tft_.fillScreen(ST77XX_BLACK);\n";
    code += "      switch (" + vIdx + ") {\n";
    for (var i = 1; i <= 12; i++) {
      var runMode = block.getFieldValue("RUN_MODE" + i) || "ONCE";
      var borderColor = block.getFieldValue("BORDER_COLOR" + i) || "#00bcd4";
      var bgColor = block.getFieldValue("BG_COLOR" + i) || "#1e2b37";
      code += "        case " + i + ":\n";
      if (runMode === "LOOP") {
        code += "          while (1) {\n";
        code += branches[i];
        code += "            if (!digitalRead(6)) { while (!digitalRead(6)) {} break; }\n";
        code += "          }\n";
      } else {
        code += branches[i];
      }
      code += "          program_done_show(\"" + borderColor + "\", \"" + bgColor + "\");\n";
      code += "          break;\n";
    }
    code += "      }\n";
    code += "      " + vState + " = 1;\n";
    code += "    }\n";
    code += "  } else {\n";
    code += "    if (!digitalRead(6) && " + vLatch + " == 0) {\n";
    code += "      " + vLatch + " = 1;\n";
    code += "      " + vState + " = 0;\n";
    code += "      " + vPrev + " = -1;\n";
    code += "    }\n";
    code += "  }\n";
    code += "  if (digitalRead(6)) " + vLatch + " = 0;\n";
    code += "}\n";
    return code;
  };

  Blockly.JavaScript['show_reset_reason'] = function(block) {
    return '#SETUP showResetReason(); #END\n';
  };

}
