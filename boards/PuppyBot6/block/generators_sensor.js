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
Blockly.JavaScript['sw1_press_select'] = function(block) {  
  var pin = block.getFieldValue('pin_sw1') || '3';
  var code = `swpin = ${pin}; wait_SW1();\n`;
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
  var code = '';
  if (dropdown_pos_encoder === '0') {
    code = '#SETUP Set_Mode_Gyro = ('+dropdown_Mode+'); #END\n';
  } else {
    code = '#SETUP Set_Mode_Gyro = ('+dropdown_Mode+'); init_encoder('+dropdown_pos_encoder+'); selection_Encoder = ('+dropdown_pos_encoder+');  #END\n';
  }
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
Blockly.JavaScript['IMU_direction_to_angle'] = function(block) {
  var dropdown_direction = block.getFieldValue('direction');

  var code = ``;
  if(dropdown_direction == '0'){code += `normalizeAngle(offset_yaw_loop1)`}
    if(dropdown_direction == '1'){code += `normalizeAngle(offset_yaw_loop1 + 90)`}
      if(dropdown_direction == '2'){code += `normalizeAngle(offset_yaw_loop1 + 180)`}
        if(dropdown_direction == '3'){code += `normalizeAngle(offset_yaw_loop1 - 90)`}
          if(dropdown_direction == '4'){code += `normalizeAngle(offset_yaw_loop1 - 135)`}
            if(dropdown_direction == '5'){code += `normalizeAngle(offset_yaw_loop1 - 45)`}
              if(dropdown_direction == '6'){code += `normalizeAngle(offset_yaw_loop1 + 45)`}
                if(dropdown_direction == '7'){code += `normalizeAngle(offset_yaw_loop1 + 135)`}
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

Blockly.JavaScript['move_Go_Straight_Fix'] = function(block) {
  var dropdown_direction = block.getFieldValue('direction');
  var value_angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || 'Con_yaw_loop1';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var runMode = block.getFieldValue('RUNMODE') || 'ENC';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = ``;
  if (runMode === 'TIME') {
    // วิ่งตามเวลา (ms) เผื่อไม่มี encoder
    code += 'moveStraightPID('+dropdown_direction+', '+value_angle+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  } else { // ENC
    code += 'moveStraightPID_Encoder('+dropdown_direction+', '+value_angle+','+value_s1+','+value_s2+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  }
  return code;
};




Blockly.JavaScript['mecanum_slide_fix'] = function(block) {
  var dropdown_direction = block.getFieldValue('direction');
  var value_angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || 'getClosestAngle(Con_yaw_loop1)';
  var runMode = block.getFieldValue('RUNMODE') || 'ENC';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var checkbox_newline = (block.getFieldValue('Slow') == 'TRUE')? '1' : '0';

  var code = '';
  if (runMode === 'TIME') {
    code += 'mecanumSlidePID_time('+dropdown_direction+','+value_s1+','+value_s2+','+value_angle+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  } else {
    code += 'mecanumSlidePID_Encoder('+dropdown_direction+','+value_s1+','+value_s2+','+value_angle+','+value_s3+','+value_s4+','+value_s5+','+checkbox_newline+');\n';
  }
  return code;
};

Blockly.JavaScript['wantloop_mecanum_slide_fix'] = function(block) {
  var dropdown_direction = block.getFieldValue('direction');
  var value_angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_ATOMIC) || 'getClosestAngle(Con_yaw_loop1)';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';

  var code = '';
  code += 'mecanumSlidePID_step('+dropdown_direction+','+value_s1+','+value_angle+','+value_s3+','+value_s4+','+value_s5+');\n';
  return code;
};

// Math: absolute value
Blockly.JavaScript["kb_abs"] = function (block) {
  var x = Blockly.JavaScript.valueToCode(block, "X", Blockly.JavaScript.ORDER_NONE) || "0";
  var code = "((" + x + ") < 0 ? -(" + x + ") : (" + x + "))";
  return [code, Blockly.JavaScript.ORDER_UNARY_MINUS];
};

// Move straight (loop only, snap heading; log pulses)
Blockly.JavaScript['move_straight_mode'] = function (block) {
  const dir = block.getFieldValue('DIR') || '0';
  const angle = Blockly.JavaScript.valueToCode(block, 'ANGLE', Blockly.JavaScript.ORDER_NONE) || 'getClosestAngle(Con_yaw_loop1)';
  const speed = Blockly.JavaScript.valueToCode(block, 'SPEED', Blockly.JavaScript.ORDER_NONE) || '0';
  const kp   = Blockly.JavaScript.valueToCode(block, 'KP',    Blockly.JavaScript.ORDER_NONE) || '0';
  const kd   = Blockly.JavaScript.valueToCode(block, 'KD',    Blockly.JavaScript.ORDER_NONE) || '0';
  const varName = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);

  let code = '';
  code += `moveStraightPID_step(${dir}, ${angle}, ${speed}, ${kp}, ${kd});\n`;
  code += `${varName} = get_pulse_Encoder(selection_Encoder);\n`;
  return code;
};

Blockly.JavaScript['knob_menu_n'] = function(block) {
    var pin = block.getFieldValue('pin');
    var n = parseInt(block.getFieldValue('n'));
    var swpin = block.getFieldValue('SWPIN') || '3';
    // helper convert #RRGGBB to 565
    function hexTo565(hex) {
      var r = parseInt(hex.substr(1, 2), 16);
      var g = parseInt(hex.substr(3, 2), 16);
      var b = parseInt(hex.substr(5, 2), 16);
      return ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);
    }

    var code = '';
    code += '{\n';
    code += '  static int prevIdx = -1;\n';
    code += '  static int currentIdx = -1;\n';
    code += '  static bool inProgram = false;\n';
    code += '  static bool btnLast = false;\n';
    code += '  static bool initPin = false;\n';
    code += '  static bool exitMsgShown = false;\n';
    code += '  static bool ranOnce[10] = {false};\n';
    code += '  if (!initPin) { pinMode(' + swpin + ', INPUT_PULLUP); initPin = true; }\n';
    code += '  int ADC_MAX = 1023;\n'; // PuppyBot6 ADC via MCP3008 wrapper
    code += '  int raw = ADC(' + pin + ');\n'; // use board ADC wrapper (works with A0..A15 mapping)
    code += '  raw = constrain(raw, 0, ADC_MAX);\n';
    code += '  int idx = map(raw, 0, ADC_MAX, 0, ' + n + ');\n';
    code += '  if (idx >= ' + n + ') idx = ' + (n-1) + ';\n';
    code += '  bool btn = (digitalRead(' + swpin + ') == 0);\n';
    code += '  bool pressed = btn && !btnLast;\n';
    code += '  btnLast = btn;\n';
    code += '  static const char* names[' + n + '] = {';
    var nameParts = [];
    for (var i = 1; i <= n; i++) {
      var pname = block.getFieldValue('PNAME' + i) || ('Program ' + i);
      nameParts.push('"' + pname + '"');
    }
    code += nameParts.join(', ') + '};\n';

    code += '  static const uint16_t txtColors[' + n + '] = {';
    var txtParts = [];
    var bgParts = [];
    for (var i = 1; i <= n; i++) {
      var txtColor = hexTo565(block.getFieldValue('TCOLOR' + i) || '#FFFFFF');
      var bgColor  = hexTo565(block.getFieldValue('BGCOLOR' + i) || '#1A1A3A');
      txtParts.push('0x' + txtColor.toString(16));
      bgParts.push('0x' + bgColor.toString(16));
    }
    code += txtParts.join(', ') + '};\n';

    code += '  static const uint16_t bgColors[' + n + '] = {' + bgParts.join(', ') + '};\n';
    code += '  static const bool runOnceFlags[' + n + '] = {' + (function(){let arr=[]; for(var i=1;i<=n;i++){arr.push((block.getFieldValue("RUNONCE"+i)==="TRUE")?"true":"false");} return arr.join(", ");})() + '};\n';

    code += '  auto showLabel = [&](int i) {\n';
    code += '    const char* name = names[i];\n';
    code += '    uint16_t txt = txtColors[i];\n';
    code += '    uint16_t bg = bgColors[i];\n';
    code += '    tft_.fillScreen(ST77XX_BLACK);\n';
    code += '    int W = tft_.width(); int H = tft_.height(); int size = 2;\n';
    code += '    int tw = textWidth(name, size); int th = textHeight(size);\n';
    code += '    int x = (W - tw) / 2; int y = (H - th) / 2; int pad = 8;\n';
    code += '    tft_.fillRoundRect(x - pad, y - pad, tw + pad * 2, th + pad * 2, 6, bg);\n';
    code += '    tft_.drawRoundRect(x - pad, y - pad, tw + pad * 2, th + pad * 2, 6, txt);\n';
    code += '    printText(x, y, name, size, txt);\n';
    code += '    const char* hint = "Press SW1 to run";\n';
    code += '    int hw = textWidth(hint, 1);\n';
    code += '    int hx = (W - hw) / 2;\n';
    code += '    int hy = y + th + pad + 6;\n';
    code += '    printText(hx, hy, hint, 1, ST77XX_YELLOW);\n';
    code += '  };\n';

    code += '  if (!inProgram) {\n';
    code += '    if (idx != prevIdx) { prevIdx = idx; showLabel(idx); }\n';
    code += '    if (pressed) { inProgram = true; currentIdx = idx; exitMsgShown = false; tft_.fillScreen(ST77XX_BLACK); if(currentIdx>=0 && currentIdx<10) ranOnce[currentIdx] = false; }\n';
    code += '  } else {\n';
    code += '    if (pressed) { inProgram = false; exitMsgShown = false; showLabel(currentIdx); return; }\n';
    code += '    switch(currentIdx) {\n';

    for (var i = 1; i <= n; i++) {
      var pname = block.getFieldValue('PNAME' + i) || ('Program ' + i);
      var branch = Blockly.JavaScript.statementToCode(block, 'DO' + i);
      code += '      case ' + (i-1) + ': {\n';
      code += '        if (runOnceFlags[' + (i-1) + ']) { if (ranOnce[' + (i-1) + ']) break; }\n';
      code += '        // ' + pname + '\n';
      code += branch;
      code += '        if (runOnceFlags[' + (i-1) + ']) { ranOnce[' + (i-1) + '] = true; }\n';
      code += '        break;\n';
      code += '      }\n';
    }

    code += '    }\n';
    code += '    bool showMsgAllowed = true;\n';
    code += '    if (currentIdx >= 0 && currentIdx < ' + n + ') {\n';
    code += '      if (runOnceFlags[currentIdx] && !ranOnce[currentIdx]) showMsgAllowed = false; // wait until run-once job finishes\n';
    code += '    }\n';
    code += '    if (!showMsgAllowed) { exitMsgShown = false; }\n';
    code += '    if (showMsgAllowed && !exitMsgShown) {\n';
    code += '      tft_.fillScreen(ST77XX_BLACK);\n';
    code += '      const char* line1 = "Press SW1";\n';
    code += '      const char* line2 = "to return to menu";\n';
    code += '      int W = tft_.width(); int H = tft_.height();\n';
    code += '      int size = 1;\n';
    code += '      int tw1 = textWidth(line1, size);\n';
    code += '      int tw2 = textWidth(line2, size);\n';
    code += '      int th = textHeight(size);\n';
    code += '      int x1 = (W - tw1) / 2;\n';
    code += '      int x2 = (W - tw2) / 2;\n';
    code += '      int yMid = H / 2;\n';
    code += '      printText(x1, yMid - th / 2, line1, size, ST77XX_YELLOW);\n';
    code += '      printText(x2, yMid + th, line2, size, ST77XX_YELLOW);\n';
    code += '      exitMsgShown = true;\n';
    code += '    }\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };


}
