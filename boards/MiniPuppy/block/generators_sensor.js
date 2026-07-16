module.exports = function(Blockly){
  'use strict';
Blockly.JavaScript['sw1_press'] = function(block) {
  var code = 'wait_SW1();\n';
  return code;
};
Blockly.JavaScript['show_reset_reason'] = function(block) {
  return '#SETUP showResetReason(); #END\n';
};
Blockly.JavaScript['sw1_press_one'] = function(block) {  
  var code = 'wait_SW1_ALL();\n';
  return code;
};
Blockly.JavaScript['button_1_status'] = function(block) {  
  var code = '(digitalRead(6))';  
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['INPUT_digital'] = function(block) { 
  var value_pin = Blockly.JavaScript.valueToCode(block, 'pin', Blockly.JavaScript.ORDER_ATOMIC) || '0'; 
  var code = '(IN('+value_pin+'))';  
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['TCS_color_status'] = function(block) {
  var dropdown_pin = block.getFieldValue('_color');
  var code = `(Read_Color_TCS(${dropdown_pin}))`;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['TCS_color_config'] = function(block) {
  var dropdown_pinSDA = block.getFieldValue('pin_SDA');
  var dropdown_pinSCL = block.getFieldValue('pin_SCL');
  var code = `
    #SETUP Wire1.setSDA(${dropdown_pinSDA});Wire1.setSCL(${dropdown_pinSCL});if (tcsB.begin(0x29,&Wire1)) {Serial.println("Found sensor");} #END
    #LOOP1_CODE TCS_R = Read_Color_TCS_B_Raw(0);TCS_G = Read_Color_TCS_B_Raw(1);TCS_B = Read_Color_TCS_B_Raw(2);TCS_T = Read_Color_TCS_B_Raw(3);TCS_L = Read_Color_TCS_B_Raw(4); #END
  `;
  return code;
};

Blockly.JavaScript['TCS_color_status_B'] = function(block) {
  var dropdown_pin = block.getFieldValue('_color');
  var code = `(Read_Color_TCS_B(${dropdown_pin}))`;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['Light_Sensor'] = function(block) {
  var dropdown_pin = block.getFieldValue('pin');
  var code = `(ADC(${dropdown_pin}))`;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['Light_Sensor_F'] = function(block) {
  var dropdown_pin = block.getFieldValue('pin');
  var code = `(ADC_F(${dropdown_pin}))`;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['Light_Sensor_B'] = function(block) {
  var dropdown_pin = block.getFieldValue('pin');
  var code = `(ADC_B(${dropdown_pin}))`;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};


Blockly.JavaScript['Ultrasonic_sensor'] = function(block) {  
  var dropdown_pin_Echo = block.getFieldValue('pin_Echo');
  var dropdown_pin_Trig = block.getFieldValue('pin_Trig');
  var code = `(ultrasonic(${dropdown_pin_Echo},${dropdown_pin_Trig}))`;
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['IMU_begin'] = function(block) {  
  var dropdown_Mode = block.getFieldValue('Mode');
  var dropdown_pos_encoder = block.getFieldValue('pos_encoder');
  var code = '#SETUP Set_Mode_Gyro = ('+dropdown_Mode+'); init_encoder('+dropdown_pos_encoder+'); selection_Encoder = ('+dropdown_pos_encoder+');  #END\n';
  return code;
};
Blockly.JavaScript['IMU_resetTo180'] = function (block) {
  var code = 'status_resetYaw180=1;\n';
  return code;
};
Blockly.JavaScript['IMU_update'] = function(block) {  
  var code = 'mpu6050.update();\n';
  return code;
};
Blockly.JavaScript['IMU_getData_Yaw'] = function(block) {
  var dropdown_axis = block.getFieldValue('axis');

  var code = ``;
  if(dropdown_axis == '0'){code += `yaw_loop1`}
    if(dropdown_axis == '1'){code += `Con_yaw_loop1`}
      if(dropdown_axis == '2'){code += `offset_yaw_loop1`}
      if(dropdown_axis == '3'){code += `Fix_direction()`}
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['IMU_getData'] = function(block) {
  var dropdown_axis = block.getFieldValue('axis');

  var code = ``;
  // Use loop1-cached IMU values to avoid extra reads in loop().
  if(dropdown_axis == '0'){code += `pitch_loop1`}
    if(dropdown_axis == '1'){code += `roll_loop1`}
      if(dropdown_axis == '2'){code += `yaw_loop1`}
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['IMU_set_dataFor_turnDirection'] = function(block) {
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  //code += 'PID_NumPin = ' + value_numSensor+';\t';
  code += 'set_data_for_turnDirection('+value_s4+','+value_s0+','+value_s1+','+value_s2+','+value_s3+');\n';
  return code;
};

Blockly.JavaScript['IMU_TurnPID'] = function(block) {
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var dropdown_condition = block.getFieldValue('condition');
  var code = '';
  //code += 'PID_NumPin = ' + value_numSensor+';\t';
  code += 'turnPID('+dropdown_condition+','+value_s0+','+value_s1+','+value_s2+','+value_s3+','+value_s4+');\n';
  return code;
};

Blockly.JavaScript['IMU_moveStraightPID'] = function(block) {
  var dropdown_dir = block.getFieldValue('dir');
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = '';
  //code += 'PID_NumPin = ' + value_numSensor+';\t';
  code += 'moveStraightPID('+dropdown_dir+','+value_s0+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  return code;
};


Blockly.JavaScript['IMU_TurnByDirection'] = function(block) {
  var dropdown_condition = block.getFieldValue('condition');
  var dropdown_direction = block.getFieldValue('direction');

  var code = ``;
  if(dropdown_direction == '0'){code += `turn_180(${dropdown_condition});`}
  if(dropdown_direction == '1'){code += `turn_270(${dropdown_condition});`}
  if(dropdown_direction == '2'){code += `turn_360(${dropdown_condition});`}
  if(dropdown_direction == '3'){code += `turn_90(${dropdown_condition});`}
  if(dropdown_direction == '4'){code += `turn_45(${dropdown_condition});`}
  if(dropdown_direction == '5'){code += `turn_135(${dropdown_condition});`}
  if(dropdown_direction == '6'){code += `turn_225(${dropdown_condition});`}
  if(dropdown_direction == '7'){code += `turn_315(${dropdown_condition});`}

  return code;
};

Blockly.JavaScript['IMU_TurnByAngle'] = function(block) {
  var dropdown_angle = block.getFieldValue('angle');
  var dropdown_condition = block.getFieldValue('condition');

  var code = ``;
  if(dropdown_angle == '0'){code += `turnByAngle_fix(90,${dropdown_condition});`}
  if(dropdown_angle == '1'){code += `turnByAngle_fix(-90,${dropdown_condition});`}
  if(dropdown_angle == '2'){code += `turnByAngle_fix(180,${dropdown_condition});`}
  if(dropdown_angle == '3'){code += `turnByAngle_fix(-180,${dropdown_condition});`}
  if(dropdown_angle == '4'){code += `turnByAngle(45,${dropdown_condition});`}
  if(dropdown_angle == '5'){code += `turnByAngle(-45,${dropdown_condition});`}
  return code;
};


Blockly.JavaScript['IMU_moveStraightDirection'] = function(block) {
  var dropdown_direction = block.getFieldValue('dir');
  var dropdown_angle = block.getFieldValue('angle');
  
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = ``;
  code += 'MoveStraightDirection('+dropdown_direction+','+dropdown_angle+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  return code;
};

Blockly.JavaScript['IMU_moveStraightPID_Encoder'] = function(block) {
  var dropdown_dir = block.getFieldValue('dir');
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = '';
  //code += 'PID_NumPin = ' + value_numSensor+';\t';
  code += 'moveStraightPID_Encoder('+dropdown_dir+','+value_s0+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  return code;
};

Blockly.JavaScript['IMU_moveStraightDirection_Encoder'] = function(block) {
  var dropdown_direction = block.getFieldValue('dir');
  var dropdown_angle = block.getFieldValue('angle');
  
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = ``;
  code += 'MoveStraightDirection_Encoder('+dropdown_direction+','+dropdown_angle+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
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
Blockly.JavaScript['IMU_moveStraightPID_step'] = function(block) {
  var dropdown_dir = block.getFieldValue('dir');
  //var dropdown_angle = block.getFieldValue('angle');
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

  var code = '';
  code += 'while(!'+value_s2+'){\n';
  code += 'moveStraightPID_step('+dropdown_dir+','+value_s0+','+value_s1+','+value_s3+','+value_s5+');\n';
  code += '}ao();';
  return code;
};
Blockly.JavaScript['IMU_moveStraightDirection_step'] = function(block) {
  var dropdown_dir = block.getFieldValue('dir');
  var dropdown_angle = block.getFieldValue('angle');
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

  var code = '';
  code += 'while(!'+value_s2+'){\n';
  code += 'MoveStraightDirection_step('+dropdown_dir+','+dropdown_angle+','+value_s1+','+value_s3+','+value_s5+');\n';
  code += '}ao();';
  return code;
};



Blockly.JavaScript['reset_Encoder'] = function(block) {
  var dropdown_Mode = block.getFieldValue('Mode');  
  var code = 'resetEncoder('+dropdown_Mode+');\n';
  return code;
};
Blockly.JavaScript['read_Encoder'] = function(block) {
  var dropdown_Mode = block.getFieldValue('Mode');

  var code = 'get_pulse_Encoder('+dropdown_Mode+')';
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};


Blockly.JavaScript['IMU_moveStraightDirection_noLoop'] = function(block) {
  var dropdown_dir = block.getFieldValue('dir');
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

  var code = '';
  code += 'moveStraightPID_step('+dropdown_dir+','+value_s2+','+value_s1+','+value_s3+','+value_s5+');\n';
  return code;
};


//เพิ่มใหม่ 17/09/2025

Blockly.JavaScript['wantloop_move_straight_fix'] = function (block) {
  const dir = block.getFieldValue('DIR');        // FWD / BWD
  let speed = Blockly.JavaScript.valueToCode(block, 'SPEED', Blockly.JavaScript.ORDER_NONE) || '0';
  const kp   = Blockly.JavaScript.valueToCode(block, 'KP',    Blockly.JavaScript.ORDER_NONE) || '0';
  /* const ki =  */ Blockly.JavaScript.valueToCode(block, 'KI',    Blockly.JavaScript.ORDER_NONE); // not used
  const kd   = Blockly.JavaScript.valueToCode(block, 'KD',    Blockly.JavaScript.ORDER_NONE) || '0';

  // กำหนดทิศทางด้วยสัญลักษณ์ของ speed
  if (dir === 'BWD') speed = `-(${speed})`;

  // เรียกตัวคุมวิ่งตรงที่มีใน puppybot6 (ไม่ผูก pulse/ไม่ slow stop)
  // ถ้าโปรเจกต์ของคุณใช้ชื่ออื่น เช่น PB_RunStraightNoStop(spd,kp,kd) ให้สลับเป็นชื่อนั้น
  const code = `Run_PID(${speed}, ${kp}, ${kd});\n`;
  return code;
};

/* ===== Generator: Encoder Δ < target ? ===== */
if (typeof Blockly !== "undefined") {
  Blockly.JavaScript["encoder_delta_lt_target"] = function (block) {
    var cur    = Blockly.JavaScript.valueToCode(block, "CUR",    Blockly.JavaScript.ORDER_NONE) || "0";
    var base   = Blockly.JavaScript.valueToCode(block, "BASE",   Blockly.JavaScript.ORDER_NONE) || "0";
    var target = Blockly.JavaScript.valueToCode(block, "TARGET", Blockly.JavaScript.ORDER_NONE) || "0";
    var absChk = (block.getFieldValue("ABS") === "TRUE");

    // ใช้ long ป้องกันล้น และค่าสัมบูรณ์แบบ inline (ไม่พึ่ง labs())
    var delta   = "( (long)(" + cur + ") - (long)(" + base + ") )";
    var absExpr = "(" + delta + " >= 0 ? " + delta + " : -(" + delta + "))";

    var expr = absChk
      ? "(" + absExpr + " < (long)(" + target + "))"   // |Δ| < target
      : "(" + delta + "  < (long)(" + target + "))";   // Δ < target (ดูทิศ)

    return [expr, Blockly.JavaScript.ORDER_LOGICAL_OR];
  };
}

/* ===== generator: abs(x) ===== */
if (typeof Blockly !== "undefined") {
  Blockly.JavaScript["kb_abs"] = function (block) {
    var x = Blockly.JavaScript.valueToCode(block, "X", Blockly.JavaScript.ORDER_NONE) || "0";
    // ใช้นิพจน์ปลอดภัย ไม่พึ่ง abs() ของไลบรารี
    var code = "((" + x + ") < 0 ? -(" + x + ") : (" + x + "))";
    return [code, Blockly.JavaScript.ORDER_UNARY_MINUS];
  };
}

Blockly.JavaScript['move_Go_Straight_Fix'] = function(block) {
  var dropdown_direction = block.getFieldValue('direction');
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = ``;
  code += 'moveStraightSnapToNearest('+dropdown_direction+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  return code;
};


// Generator: Set light threshold = (min + max) / 2
Blockly.JavaScript["light_threshold_set_mid"] = function (block) {
  var vname = Blockly.JavaScript.variableDB_.getName(
    block.getFieldValue("VAR"), Blockly.Variables.NAME_TYPE
  );
  var vmin  = Blockly.JavaScript.valueToCode(block, "MIN", Blockly.JavaScript.ORDER_ATOMIC) || "0";
  var vmax  = Blockly.JavaScript.valueToCode(block, "MAX", Blockly.JavaScript.ORDER_ATOMIC) || "0";
  var asInt = (block.getFieldValue("INT") === "TRUE");

  // ถ้าเลือกปัดเป็นจำนวนเต็ม → แบ่ง 2 แบบจำนวนเต็ม
  // ถ้าไม่เลือก → คำนวณแบบทศนิยม (2.0)
  var expr = asInt ? "((" + vmin + ") + (" + vmax + ")) / 2"
                   : "((" + vmin + ") + (" + vmax + ")) / 2.0";

  var code = vname + " = " + expr + ";\n";
  return code;
};


Blockly.JavaScript['knob_menu_n'] = function(block) {
    var pin = block.getFieldValue('pin');
    var n = parseInt(block.getFieldValue('n'));
    var code = '';
    code += '{\n';
    code += '  static int prev = -1;\n';
    code += '  int ADC_MAX = 1023;\n'; // PuppyBot6 = 10-bit
    code += '  int raw = analogRead(' + pin + ');\n';
    code += '  if (raw < 0) raw = 0;\n';
    code += '  if (raw > ADC_MAX) raw = ADC_MAX;\n';
    code += '  int idx = map(raw, 0, ADC_MAX, 0, ' + n + ');\n';
    code += '  if (idx >= ' + n + ') idx = ' + (n-1) + ';\n';
    code += '  if (idx != prev) {\n';
    code += '    prev = idx;\n';
    code += '    switch(idx) {\n';

    for (var i = 1; i <= n; i++) {
      var pname = block.getFieldValue('PNAME' + i) || ('Program ' + i);
      var branch = Blockly.JavaScript.statementToCode(block, 'DO' + i);
      code += '      case ' + (i-1) + ': {\n';
      code += '        // ' + pname + '\n';
      code += branch;
      code += '        break;\n';
      code += '      }\n';
    }

    code += '    }\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };


}
