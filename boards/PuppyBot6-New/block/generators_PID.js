
//Block from IKB1 


module.exports = function (Blockly) {

  Blockly.JavaScript['Run_following_of_line'] = function (block) {
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'Run_following_of_line( ' + value_speed + ');\n';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setPin'] = function (block) {
    var value_numSensor = block.getFieldValue('numSensor');
    var value_s0 = block.getFieldValue('S0_Pin');
    var value_s1 = block.getFieldValue('S1_Pin');
    var value_s2 = block.getFieldValue('S2_Pin');
    var value_s3 = block.getFieldValue('S3_Pin');
    var value_s4 = block.getFieldValue('S4_Pin');
    var value_s5 = block.getFieldValue('S5_Pin');
    var value_s6 = block.getFieldValue('S6_Pin');
    var value_s7 = block.getFieldValue('S7_Pin');
    // var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'PID_NumPin = ' + value_numSensor + ';\t';
    code += 'PID_set_Pin(' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + value_s6 + ',' + value_s7 + ');\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_PID_setline_color_front'] = function (block) {
    var value_line_color = block.getFieldValue('line_color');
    var code = '';
    code += 'Front_color = ' + value_line_color + ';';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setmode_sensor'] = function (block) {
    var code = '';
    code += 'PID_NumPin = 8;\t';
    code += 'PID_set_Pin(0,1,2,3,4,5,6,7);\n';
    code += 'Sensor_mode_F = 1;\n';
    var mins = [], maxs = [];
    for (var i = 0; i < 8; i++) {
      mins.push(block.getFieldValue('MIN_MF' + i));
      maxs.push(block.getFieldValue('MAX_MF' + i));
    }
    code += 'PID_set_Min(' + mins.join(',') + ');\n';
    code += 'PID_set_Max(' + maxs.join(',') + ');\n';
    code += 'Front_color = ' + block.getFieldValue('line_color_mf') + ';\n';
    if (block.getFieldValue('use_calibrate_mf') === 'TRUE') {
      code += 'setCalibrate(' + block.getFieldValue('calibrate_round_mf') + ');\n';
    }
    return code;
  };

  Blockly.JavaScript['PID_readLine'] = function (block) {
    //var value_pin = block.getFieldValue('pin');
    //var code = `readline(${value_pin})`;  
    var code = `readline()`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['PID_readSumSensor'] = function (block) {
    //var value_pin = block.getFieldValue('pin');
    //var code = `readline(${value_pin})`;  
    var code = `Read_sumValue_sensor()`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['PuppyBot_PID_setMin'] = function (block) {
    var value_numSensor = block.getFieldValue('numSensor');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'PID_set_Min(' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + value_s6 + ',' + value_s7 + ');\n';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setMax'] = function (block) {
    var value_numSensor = block.getFieldValue('numSensor');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'PID_set_Max(' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + value_s6 + ',' + value_s7 + ');\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID'] = function (block) {
    var value_Driver = block.getFieldValue('Driver');
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    if (value_Driver == '0') { code += 'Run_PID(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID4DW(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_color'] = function (block) {
    var value_side = block.getFieldValue('SIDE');
    var value_line_color = block.getFieldValue('LINE_COLOR');
    var value_Driver = block.getFieldValue('Driver');
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    if (value_side === 'FRONT') {
      code += 'Front_color = ' + value_line_color + ';\n';
      if (value_Driver == '0') { code += 'Run_PID(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
      if (value_Driver == '1') { code += 'Run_PID4DW(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    } else {
      code += 'Back_color = ' + value_line_color + ';\n';
      if (value_Driver == '0') { code += 'Run_PID_B(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
      if (value_Driver == '1') { code += 'Run_PID_B4DW(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    }
    return code;
  };
  
  Blockly.JavaScript['PuppyBot_Run_PID_until_frontSensor'] = function (block) {
    var value_Driver = block.getFieldValue('Driver');
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_sum = Blockly.JavaScript.valueToCode(block, 'sumSensor', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = 'previous_error = 0;\n';
    if (value_Driver == '0') { code += 'Run_PID_until_frontSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID4DW_until_frontSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_until_sensor_color'] = function (block) {
    var value_side = block.getFieldValue('SIDE');
    var value_line_color = block.getFieldValue('LINE_COLOR');
    var value_Driver = block.getFieldValue('Driver');
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_sum = Blockly.JavaScript.valueToCode(block, 'sumSensor', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    if (value_side === 'FRONT') {
      code += 'Front_color = ' + value_line_color + ';\n';
      code += 'previous_error = 0;\n';
      if (value_Driver == '0') { code += 'Run_PID_until_frontSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
      if (value_Driver == '1') { code += 'Run_PID4DW_until_frontSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    } else {
      code += 'Back_color = ' + value_line_color + ';\n';
      code += 'previous_error_B = 0;\n';
      if (value_Driver == '0') { code += 'Run_PID_B_until_backSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
      if (value_Driver == '1') { code += 'Run_PID_B4DW_until_backSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    }
    return code;
  };

  Blockly.JavaScript['set_calibrate_Front_sensor'] = function (block) {
    var value_Round = Blockly.JavaScript.valueToCode(block, 'Round', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'setCalibrate(' + value_Round + ');\n';
    return code;
  };
  Blockly.JavaScript['set_Sensitive_Front_sensor'] = function (block) {
    var value_Round = Blockly.JavaScript.valueToCode(block, 'Sensitive', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'setSensitive_F(' + value_Round + ');\n';
    return code;
  };
  Blockly.JavaScript['Read_Ref_Front_Sensor'] = function (block) {

    var value_Sensor_Pin = block.getFieldValue('Sensor_Pin');

    var code = '';
    code += '(ReadSensorMinValue(' + value_Sensor_Pin + ')+ReadSensorMaxValue(' + value_Sensor_Pin + '))/2';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };

  Blockly.JavaScript['Read_Status_Front_Sensor'] = function (block) {

    var value_Sensor_Pin = block.getFieldValue('Sensor_Pin');
    var value_line_color = block.getFieldValue('line_color');

    var code = '';
    if (value_line_color == '0') {
      code += 'Read_status_sensor(' + value_Sensor_Pin + ')';
    }
    else {
      code += '!Read_status_sensor(' + value_Sensor_Pin + ')';
    }

    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };






  Blockly.JavaScript['Run_following_of_line_B'] = function (block) {
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'Run_following_of_line_B( ' + value_speed + ');\n';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setPin_B'] = function (block) {
    var value_numSensor = block.getFieldValue('numSensor');
    var value_s0 = block.getFieldValue('S0_Pin');
    var value_s1 = block.getFieldValue('S1_Pin');
    var value_s2 = block.getFieldValue('S2_Pin');
    var value_s3 = block.getFieldValue('S3_Pin');
    var value_s4 = block.getFieldValue('S4_Pin');
    var value_s5 = block.getFieldValue('S5_Pin');
    var value_s6 = block.getFieldValue('S6_Pin');
    var value_s7 = block.getFieldValue('S7_Pin');
    // var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    // var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'PID_NumPin_B = ' + value_numSensor + ';\t';
    code += 'PID_set_Pin_B(' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + value_s6 + ',' + value_s7 + ');\n';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setline_color_Black'] = function (block) {

    var value_line_color = block.getFieldValue('line_color');

    var code = '';
    code += 'Back_color = ' + value_line_color + ';';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setmode_sensor_B'] = function (block) {
    var code = '';
    code += 'PID_NumPin_B = 8;\t';
    code += 'PID_set_Pin_B(0,1,2,3,4,5,6,7);\n';
    code += 'Sensor_mode_B = 1;\n';
    var mins = [], maxs = [];
    for (var i = 0; i < 8; i++) {
      mins.push(block.getFieldValue('MIN_MB' + i));
      maxs.push(block.getFieldValue('MAX_MB' + i));
    }
    code += 'PID_set_Min_B(' + mins.join(',') + ');\n';
    code += 'PID_set_Max_B(' + maxs.join(',') + ');\n';
    code += 'Back_color = ' + block.getFieldValue('line_color_mb') + ';\n';
    if (block.getFieldValue('use_calibrate_mb') === 'TRUE') {
      code += 'setCalibrate_B(' + block.getFieldValue('calibrate_round_mb') + ');\n';
    }
    return code;
  };
  Blockly.JavaScript['PID_readLine_B'] = function (block) {
    //var value_pin = block.getFieldValue('pin');
    //var code = `readline(${value_pin})`;  
    var code = `readline_B()`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['PuppyBot_PID_setMin_B'] = function (block) {
    var value_numSensor = block.getFieldValue('numSensor');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'PID_set_Min_B(' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + value_s6 + ',' + value_s7 + ');\n';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setMax_B'] = function (block) {
    var value_numSensor = block.getFieldValue('numSensor');
    var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    //code += 'PID_NumPin = ' + value_numSensor+';\t';
    code += 'PID_set_Max_B(' + value_s0 + ',' + value_s1 + ',' + value_s2 + ',' + value_s3 + ',' + value_s4 + ',' + value_s5 + ',' + value_s6 + ',' + value_s7 + ');\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_B'] = function (block) {
    var value_Driver = block.getFieldValue('Driver');
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    if (value_Driver == '0') { code += 'Run_PID_B(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID_B4DW(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    return code;
  };
  Blockly.JavaScript['PuppyBot_Run_PID_B_until_backSensor'] = function (block) {
    var value_Driver = block.getFieldValue('Driver');
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_sum = Blockly.JavaScript.valueToCode(block, 'sumSensor', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = 'previous_error_B = 0;\n';
    if (value_Driver == '0') { code += 'Run_PID_B_until_backSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID_B4DW_until_backSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }

    return code;
  };

  Blockly.JavaScript['set_calibrate_Back_sensor'] = function (block) {
    var value_Round = Blockly.JavaScript.valueToCode(block, 'Round', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'setCalibrate_B(' + value_Round + ');\n';
    return code;
  };
  Blockly.JavaScript['set_Sensitive_Back_sensor'] = function (block) {
    var value_Round = Blockly.JavaScript.valueToCode(block, 'Sensitive', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'setSensitive_B(' + value_Round + ');\n';
    return code;
  };


  Blockly.JavaScript['Read_Status_Back_Sensor'] = function (block) {

    var value_Sensor_Pin = block.getFieldValue('Sensor_Pin');
    var value_line_color = block.getFieldValue('line_color');

    var code = '';
    if (value_line_color == '0') {
      code += 'Read_status_sensor_B(' + value_Sensor_Pin + ')';
    }
    else {
      code += '!Read_status_sensor_B(' + value_Sensor_Pin + ')';
    }

    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };

  Blockly.JavaScript['Read_Ref_Back_Sensor'] = function (block) {

    var value_Sensor_Pin = block.getFieldValue('Sensor_Pin');

    var code = '';
    code += '(ReadSensorMinValue_B(' + value_Sensor_Pin + ')+ReadSensorMaxValue_B(' + value_Sensor_Pin + '))/2';
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };
  Blockly.JavaScript['PID_readSumSensor_B'] = function (block) {
    //var value_pin = block.getFieldValue('pin');
    //var code = `readline(${value_pin})`;  
    var code = `Read_sumValue_sensor_B()`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
  };


















  Blockly.JavaScript['EditTextCode'] = function (block) {
    //var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC);
    var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += '' + value_text + '\n';
    code = code.substring(8, code.length - 3);
    return code;
  };

  Blockly.JavaScript['BlockComment'] = function (block) {
    //var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC);
    var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    return code;
  };

  Blockly.JavaScript['basic_forever_timeout'] = function (block) {
    var value_timer = Blockly.JavaScript.valueToCode(block, 'timer', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var statements_code = Blockly.JavaScript.statementToCode(block, 'HANDLER');
    var code = `loop_timer = millis();
    while(millis() - loop_timer < ${value_timer}) \n{${statements_code}\n}\n`;
    // var code = `
    //   if(${variable_instance}.decode(&results)) \n{${statements_code}\n${variable_instance}.resume();}\n`;
    return code;
  };
  Blockly.JavaScript['basic_forever_count'] = function (block) {
    var value_timer = Blockly.JavaScript.valueToCode(block, 'timer', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var statements_code = Blockly.JavaScript.statementToCode(block, 'HANDLER');
    var code = `for(int _loop_count_time=0;_loop_count_time < ${value_timer};_loop_count_time++) \n{${statements_code}\n}\n`;
    // var code = `
    //   if(${variable_instance}.decode(&results)) \n{${statements_code}\n${variable_instance}.resume();}\n`;
    return code;
  };

  //เพิ่มใหม่ 17/09/2025
 // PID follow line by encoder
Blockly.JavaScript['PID_follow_line_by_encoder'] = function(block) {
  var drive = block.getFieldValue('DRIVE');    
  var dir = block.getFieldValue('DIR');        
  var speed = Blockly.JavaScript.valueToCode(block, 'SPEED', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var encCur = Blockly.JavaScript.valueToCode(block, 'ENC_CUR', Blockly.JavaScript.ORDER_ATOMIC) || null;
  var pulses = Blockly.JavaScript.valueToCode(block, 'PULSES', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var timeoutMs = block.getFieldValue('TIMEOUT') || '0';

  // ถ้า user ไม่เสียบ encoder → default selection_Encoder
  var baseRead = encCur ? encCur : 'get_pulse_Encoder(selection_Encoder)';

  var runPID = (drive === '1') ? 'Run_PID4DW' : 'Run_PID';
  var signedSpeed = (dir === 'BWD') ? ('-(' + speed + ')') : (speed);

  var code = '';
  code += '{\n';
  code += '  long (*read_enc_pid_follow_fn)() = []()->long { return ' + baseRead + '; };\n';
  code += '  follow_line_by_encoder_safe(' + drive + ',' + signedSpeed + ',' + KP + ',' + KD + ',' + pulses + ',' + timeoutMs + ', read_enc_pid_follow_fn);\n';
  code += '}\n';

  return code;
};

// PID follow line by encoder + save pulses, optional reset + timeout
Blockly.JavaScript['PID_follow_line_by_encoder_store'] = function(block) {
  var drive = block.getFieldValue('DRIVE');    
  var dir = block.getFieldValue('DIR');        
  var speed = Blockly.JavaScript.valueToCode(block, 'SPEED', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var encCur = Blockly.JavaScript.valueToCode(block, 'ENC_CUR', Blockly.JavaScript.ORDER_ATOMIC) || null;
  var pulses = Blockly.JavaScript.valueToCode(block, 'PULSES', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var timeoutMs = block.getFieldValue('TIMEOUT') || '0';
  var resetEnc = (block.getFieldValue('RESET_ENC') === 'TRUE');
  var varName = Blockly.JavaScript.variableDB_.getName(block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);

  var baseRead = encCur ? encCur : 'get_pulse_Encoder(selection_Encoder)';

  var runPID = (drive === '1') ? 'Run_PID4DW' : 'Run_PID';
  var signedSpeed = (dir === 'BWD') ? ('-(' + speed + ')') : (speed);

  var code = '';
  code += '{\n';
  code += '  long (*read_enc_pid_follow_store_fn)() = []()->long { return ' + baseRead + '; };\n';
  code += '  follow_line_by_encoder_store_safe(' + drive + ',' + signedSpeed + ',' + KP + ',' + KD + ',' + pulses + ',' + timeoutMs + ',' + (resetEnc ? 'true' : 'false') + ', read_enc_pid_follow_store_fn, (long*)&' + varName + ');\n';
  code += '}\n';

  return code;
};


  Blockly.JavaScript['PuppyBot_Run_PID_ramp'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var speed_start = Blockly.JavaScript.valueToCode(block, 'speed_start', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var speed_max = Blockly.JavaScript.valueToCode(block, 'speed_max', Blockly.JavaScript.ORDER_ATOMIC) || '50';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID4DW' : 'Run_PID';
    var code = 'Front_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  long _dur = ' + duration + ';\n';
    code += '  while(millis() - _t0 < _dur){\n';
    code += '    int _spd = map(millis()-_t0, 0, _dur, ' + speed_start + ', ' + speed_max + ');\n';
    code += '    ' + runFunc + '(_spd,' + KP + ',' + KD + ');\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_timer'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID4DW' : 'Run_PID';
    var code = 'Front_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + duration + '){\n';
    code += '    ' + runFunc + '(' + speed + ',' + KP + ',' + KD + ');\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_gap'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var numSensor = block.getFieldValue('NumSensor') || '8';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var gap_time = Blockly.JavaScript.valueToCode(block, 'gap_time', Blockly.JavaScript.ORDER_ATOMIC) || '300';
    var defaultThreshold = (numSensor === '16') ? '200' : '100';
    var sum_threshold = Blockly.JavaScript.valueToCode(block, 'sum_threshold', Blockly.JavaScript.ORDER_ATOMIC) || defaultThreshold;
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID4DW' : 'Run_PID';
    var code = 'Front_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + duration + '){\n';
    code += '    if(Read_sumValue_sensor() > ' + sum_threshold + '){\n';
    code += '      ' + runFunc + '(' + speed + ',' + KP + ',' + KD + ');\n';
    code += '    } else {\n';
    code += '      long _gt = millis();\n';
    code += '      while(millis() - _gt < ' + gap_time + ' && Read_sumValue_sensor() <= ' + sum_threshold + '){\n';
    code += '        ' + runFunc + '(' + speed + ',0,0);\n';
    code += '      }\n';
    code += '      if(Read_sumValue_sensor() <= ' + sum_threshold + ') break;\n';
    code += '    }\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_cross'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var numSensor = block.getFieldValue('NumSensor') || '8';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var defaultSumMin = (numSensor === '16') ? '600' : '300';
    var sum_min = Blockly.JavaScript.valueToCode(block, 'sum_min', Blockly.JavaScript.ORDER_ATOMIC) || defaultSumMin;
    var cross_count = Blockly.JavaScript.valueToCode(block, 'cross_count', Blockly.JavaScript.ORDER_ATOMIC) || '1';
    var stop_delay = Blockly.JavaScript.valueToCode(block, 'stop_delay', Blockly.JavaScript.ORDER_ATOMIC) || '100';
    var runFunc = (driver == '1') ? 'Run_PID4DW' : 'Run_PID';
    var code = 'Front_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error = 0;\n';
    code += '  int __count = 0;\n';
    code += '  bool __was_cross = false;\n';
    code += '  while(__count < ' + cross_count + '){\n';
    code += '    ' + runFunc + '(' + speed + ',' + KP + ',' + KD + ');\n';
    code += '    bool __is_cross = (Read_sumValue_sensor() >= ' + sum_min + ');\n';
    code += '    if(__is_cross && !__was_cross){ __count++; delay(30); }\n';
    code += '    __was_cross = __is_cross;\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_adaptive'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var numSensor = block.getFieldValue('NumSensor') || '8';
    var speed_min = Blockly.JavaScript.valueToCode(block, 'speed_min', Blockly.JavaScript.ORDER_ATOMIC) || '20';
    var speed_max = Blockly.JavaScript.valueToCode(block, 'speed_max', Blockly.JavaScript.ORDER_ATOMIC) || '50';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID4DW' : 'Run_PID';
    var setpt = (numSensor === '16') ? '750' : '350';
    var code = 'Front_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + duration + '){\n';
    code += '    int _line = readline();\n';
    code += '    int _spd = map(abs(_line - ' + setpt + '), 0, ' + setpt + ', ' + speed_max + ', ' + speed_min + ');\n';
    code += '    ' + runFunc + '(_spd,' + KP + ',' + KD + ');\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_spin_find_line'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var dir = block.getFieldValue('Dir');
    var line_color = block.getFieldValue('line_color') || '0';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var sum_min = Blockly.JavaScript.valueToCode(block, 'sum_min', Blockly.JavaScript.ORDER_ATOMIC) || '100';
    var timeout = Blockly.JavaScript.valueToCode(block, 'timeout', Blockly.JavaScript.ORDER_ATOMIC) || '2000';
    var motorL = (dir === 'L') ? ('-(' + speed + ')') : (speed);
    var motorR = (dir === 'L') ? (speed) : ('-(' + speed + ')');
    var code = 'Front_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + timeout + ' && Read_sumValue_sensor() <= ' + sum_min + '){\n';
    if (driver === '1') {
      code += '    motor(1,' + motorL + '); motor(2,' + motorR + '); motor(3,' + motorL + '); motor(4,' + motorR + ');\n';
    } else {
      code += '    motor(1,' + motorL + '); motor(2,' + motorR + ');\n';
    }
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_B_ramp'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var speed_start = Blockly.JavaScript.valueToCode(block, 'speed_start', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var speed_max = Blockly.JavaScript.valueToCode(block, 'speed_max', Blockly.JavaScript.ORDER_ATOMIC) || '50';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID_B4DW' : 'Run_PID_B';
    var code = 'Back_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error_B = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  long _dur = ' + duration + ';\n';
    code += '  while(millis() - _t0 < _dur){\n';
    code += '    int _spd = map(millis()-_t0, 0, _dur, ' + speed_start + ', ' + speed_max + ');\n';
    code += '    ' + runFunc + '(_spd,' + KP + ',' + KD + ');\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_B_timer'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID_B4DW' : 'Run_PID_B';
    var code = 'Back_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error_B = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + duration + '){\n';
    code += '    ' + runFunc + '(' + speed + ',' + KP + ',' + KD + ');\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_B_gap'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var numSensor = block.getFieldValue('NumSensor') || '8';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var gap_time = Blockly.JavaScript.valueToCode(block, 'gap_time', Blockly.JavaScript.ORDER_ATOMIC) || '300';
    var defaultThreshold = (numSensor === '16') ? '200' : '100';
    var sum_threshold = Blockly.JavaScript.valueToCode(block, 'sum_threshold', Blockly.JavaScript.ORDER_ATOMIC) || defaultThreshold;
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID_B4DW' : 'Run_PID_B';
    var code = 'Back_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error_B = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + duration + '){\n';
    code += '    if(Read_sumValue_sensor_B() > ' + sum_threshold + '){\n';
    code += '      ' + runFunc + '(' + speed + ',' + KP + ',' + KD + ');\n';
    code += '    } else {\n';
    code += '      long _gt = millis();\n';
    code += '      while(millis() - _gt < ' + gap_time + ' && Read_sumValue_sensor_B() <= ' + sum_threshold + '){\n';
    code += '        ' + runFunc + '(' + speed + ',0,0);\n';
    code += '      }\n';
    code += '      if(Read_sumValue_sensor_B() <= ' + sum_threshold + ') break;\n';
    code += '    }\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_B_cross'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var numSensor = block.getFieldValue('NumSensor') || '8';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var defaultSumMin = (numSensor === '16') ? '600' : '300';
    var sum_min = Blockly.JavaScript.valueToCode(block, 'sum_min', Blockly.JavaScript.ORDER_ATOMIC) || defaultSumMin;
    var cross_count = Blockly.JavaScript.valueToCode(block, 'cross_count', Blockly.JavaScript.ORDER_ATOMIC) || '1';
    var stop_delay = Blockly.JavaScript.valueToCode(block, 'stop_delay', Blockly.JavaScript.ORDER_ATOMIC) || '100';
    var runFunc = (driver == '1') ? 'Run_PID_B4DW' : 'Run_PID_B';
    var code = 'Back_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error_B = 0;\n';
    code += '  int __count = 0;\n';
    code += '  bool __was_cross = false;\n';
    code += '  while(__count < ' + cross_count + '){\n';
    code += '    ' + runFunc + '(' + speed + ',' + KP + ',' + KD + ');\n';
    code += '    bool __is_cross = (Read_sumValue_sensor_B() >= ' + sum_min + ');\n';
    code += '    if(__is_cross && !__was_cross){ __count++; delay(30); }\n';
    code += '    __was_cross = __is_cross;\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_PID_B_adaptive'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var numSensor = block.getFieldValue('NumSensor') || '8';
    var speed_min = Blockly.JavaScript.valueToCode(block, 'speed_min', Blockly.JavaScript.ORDER_ATOMIC) || '20';
    var speed_max = Blockly.JavaScript.valueToCode(block, 'speed_max', Blockly.JavaScript.ORDER_ATOMIC) || '50';
    var duration = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var runFunc = (driver == '1') ? 'Run_PID_B4DW' : 'Run_PID_B';
    var setpt = (numSensor === '16') ? '750' : '350';
    var code = 'Back_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  previous_error_B = 0;\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + duration + '){\n';
    code += '    int _line = readline_B();\n';
    code += '    int _spd = map(abs(_line - ' + setpt + '), 0, ' + setpt + ', ' + speed_max + ', ' + speed_min + ');\n';
    code += '    ' + runFunc + '(_spd,' + KP + ',' + KD + ');\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_spin_find_line_B'] = function (block) {
    var driver = block.getFieldValue('Driver');
    var dir = block.getFieldValue('Dir');
    var line_color = block.getFieldValue('line_color') || '0';
    var speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '30';
    var sum_min = Blockly.JavaScript.valueToCode(block, 'sum_min', Blockly.JavaScript.ORDER_ATOMIC) || '100';
    var timeout = Blockly.JavaScript.valueToCode(block, 'timeout', Blockly.JavaScript.ORDER_ATOMIC) || '2000';
    var motorL = (dir === 'L') ? ('-(' + speed + ')') : (speed);
    var motorR = (dir === 'L') ? (speed) : ('-(' + speed + ')');
    var code = 'Back_color = ' + line_color + ';\n';
    code += '{\n';
    code += '  long _t0 = millis();\n';
    code += '  while(millis() - _t0 < ' + timeout + ' && Read_sumValue_sensor_B() <= ' + sum_min + '){\n';
    if (driver === '1') {
      code += '    motor(1,' + motorL + '); motor(2,' + motorR + '); motor(3,' + motorL + '); motor(4,' + motorR + ');\n';
    } else {
      code += '    motor(1,' + motorL + '); motor(2,' + motorR + ');\n';
    }
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_PID_stop'] = function (block) {
    return 'ao();\n';
  };

  Blockly.JavaScript['PuppyGathering_print_sensor_mux'] = function (block) {
    var code = '';
    code += 'Sensor_mode_F = 1;\n';
    code += 'Sensor_mode_B = 1;\n';
    code += 'tft_.setRotation(3);\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  tft_.fillScreen(ST77XX_BLACK);\n';
    code += '  tft_.setTextSize(1);\n';
    code += '  tft_.setTextColor(ST77XX_WHITE, ST77XX_BLACK);\n';
    code += '  int _fx[4]={0,40,80,120};\n';
    code += '  tft_.setCursor(0,0); tft_.print("F:");\n';
    code += '  for(int _i=0;_i<4;_i++){ tft_.setCursor(_fx[_i],0); tft_.print(ADC_F(_i)); }\n';
    code += '  for(int _i=4;_i<8;_i++){ tft_.setCursor(_fx[_i-4],12); tft_.print(ADC_F(_i)); }\n';
    code += '  tft_.drawFastHLine(0,24,159,ST77XX_WHITE);\n';
    code += '  tft_.setCursor(0,28); tft_.print("B:");\n';
    code += '  for(int _i=0;_i<4;_i++){ tft_.setCursor(_fx[_i],28); tft_.print(ADC_B(_i)); }\n';
    code += '  for(int _i=4;_i<8;_i++){ tft_.setCursor(_fx[_i-4],40); tft_.print(ADC_B(_i)); }\n';
    code += '}\n';
    code += 'tft_.setRotation(1);\n';
    code += 'tft_.fillScreen(ST77XX_BLACK);\n';
    code += 'pinMode(27, OUTPUT);\n';
    code += 'buzzer(2000, 100);\n';
    return code;
  };

  Blockly.JavaScript['PuppyGathering_mux16_display'] = function (block) {
    var side = block.getFieldValue('side') || 'F';
    var isFront = (side === 'F');
    var adcFunc = isFront ? 'ADC_F' : 'ADC_B';
    var modeVar = isFront ? 'Sensor_mode_F' : 'Sensor_mode_B';
    var code = '';
    code += modeVar + ' = 1;\n';
    code += 'tft_.setRotation(3);\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  tft_.fillScreen(ST77XX_BLACK);\n';
    code += '  tft_.setTextSize(1);\n';
    code += '  tft_.setTextColor(ST77XX_WHITE, ST77XX_BLACK);\n';
    code += '  for(int _r=0;_r<4;_r++){\n';
    code += '    for(int _c=0;_c<4;_c++){\n';
    code += '      tft_.setCursor(_c*40, _r*12);\n';
    code += '      tft_.print(' + adcFunc + '(_c*4+_r));\n';
    code += '    }\n';
    code += '  }\n';
    code += '  delay(200);\n';
    code += '}\n';
    code += 'tft_.setRotation(1);\n';
    code += 'tft_.fillScreen(ST77XX_BLACK);\n';
    code += 'pinMode(27, OUTPUT);\n';
    code += 'buzzer(2000, 100);\n';
    return code;
  };

  Blockly.JavaScript['PuppyGathering_debug_readline'] = function (block) {
    var sensor    = block.getFieldValue('Sensor') || 'F';
    var num       = block.getFieldValue('NumSensor') || '8';
    var lineColor = block.getFieldValue('LineColor') || '0';
    var calibMs   = block.getFieldValue('CalibMs') || '500';
    var isFront = (sensor === 'F');
    var is8     = (num === '8');
    var readLineFunc = isFront ? 'readline()' : 'readline_B()';
    var readSumFunc  = isFront ? 'Read_sumValue_sensor()' : 'Read_sumValue_sensor_B()';
    var colorVar  = isFront ? 'Front_color' : 'Back_color';
    var calibFunc = isFront ? 'setCalibrate' : 'setCalibrate_B';
    var rlMax  = is8 ? '700' : '1500';
    var label  = (isFront ? 'F' : 'B') + num + (lineColor === '1' ? 'W' : 'B');
    var code = '';
    if (isFront) {
      code += 'PID_NumPin = ' + num + ';\t';
      code += 'Sensor_mode_F = 1;\n';
      if (is8) {
        code += 'PID_set_Pin(7,6,5,4,3,2,1,0);\n';
      } else {
        code += 'PID_set_Pin16(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15);\n';
      }
    } else {
      code += 'PID_NumPin_B = ' + num + ';\t';
      code += 'Sensor_mode_B = 1;\n';
      if (is8) {
        code += 'PID_set_Pin_B(7,6,5,4,3,2,1,0);\n';
      } else {
        code += 'PID_set_Pin16_B(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15);\n';
      }
    }
    code += colorVar + ' = ' + lineColor + ';\n';
    code += 'tft_.setRotation(3);\n';
    code += 'tft_.fillScreen(ST77XX_BLACK);\n';
    code += 'tft_.setTextSize(2);\n';
    code += 'tft_.setTextColor(ST77XX_WHITE, ST77XX_BLACK);\n';
    code += 'tft_.setCursor(0,0); tft_.print("Calibrating...");\n';
    code += 'tft_.setTextSize(1);\n';
    code += 'tft_.setCursor(0,20); tft_.print("Sweep B+W ' + calibMs + 'ms");\n';
    code += calibFunc + '(' + calibMs + ');\n';
    code += 'tft_.fillScreen(ST77XX_BLACK);\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  int _rl = ' + readLineFunc + ';\n';
    code += '  int _sum = ' + readSumFunc + ';\n';
    code += '  tft_.fillRect(0,0,160,80,ST77XX_BLACK);\n';
    code += '  tft_.setTextSize(2);\n';
    code += '  tft_.setTextColor(ST77XX_WHITE, ST77XX_BLACK);\n';
    code += '  tft_.setCursor(0,0); tft_.print("' + label + '");\n';
    code += '  tft_.drawFastHLine(4,36,151,ST77XX_WHITE);\n';
    code += '  tft_.drawFastVLine(79,30,12,ST77XX_WHITE);\n';
    code += '  int _bx = map(constrain(_rl,0,' + rlMax + '),0,' + rlMax + ',155,4);\n';
    code += '  tft_.fillRect(_bx-3,30,6,12,ST77XX_WHITE);\n';
    code += '  tft_.setCursor(0,50); tft_.print("L:"); tft_.print(_rl);\n';
    code += '  tft_.setCursor(0,70); tft_.print("S:"); tft_.print(_sum);\n';
    code += '  delay(50);\n';
    code += '}\n';
    code += 'tft_.setRotation(1);\n';
    code += 'tft_.fillScreen(ST77XX_BLACK);\n';
    code += 'pinMode(27, OUTPUT);\n';
    code += 'buzzer(2000, 100);\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Calibrate_Print'] = function(block) {
    var side = block.getFieldValue('Side') || 'F';
    var numSensor = parseInt(block.getFieldValue('NumSensor') || '8', 10);
    var rounds = Blockly.JavaScript.valueToCode(block, 'rounds', Blockly.JavaScript.ORDER_ATOMIC) || '2000';
    var code = '';
    if (side === 'F' || side === 'FB') {
      code += 'setCalibrate(' + rounds + ');\n';
      code += 'Serial.print("CAL_F:");\n';
      code += 'for(int _ci=0;_ci<' + numSensor + ';_ci++){\n';
      code += '  if(_ci>0) Serial.print(",");\n';
      code += '  Serial.print(PID_Min[_ci]);\n';
      code += '  Serial.print(",");\n';
      code += '  Serial.print(PID_Max[_ci]);\n';
      code += '}\n';
      code += 'Serial.println();\n';
    }
    if (side === 'B' || side === 'FB') {
      code += 'setCalibrate_B(' + rounds + ');\n';
      code += 'Serial.print("CAL_B:");\n';
      code += 'for(int _ci=0;_ci<' + numSensor + ';_ci++){\n';
      code += '  if(_ci>0) Serial.print(",");\n';
      code += '  Serial.print(PID_Min_B[_ci]);\n';
      code += '  Serial.print(",");\n';
      code += '  Serial.print(PID_Max_B[_ci]);\n';
      code += '}\n';
      code += 'Serial.println();\n';
    }
    return code;
  };

  Blockly.JavaScript['PuppyBot_PID_setPin16'] = function (block) {
    var code = '';
    code += 'PID_NumPin = 16;\t';
    code += 'Sensor_mode_F = 1;\n';
    code += 'PID_set_Pin16(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15);\n';
    var mins = [], maxs = [];
    for (var j = 0; j < 16; j++) {
      mins.push(block.getFieldValue('MIN_F' + j) || '0');
      maxs.push(block.getFieldValue('MAX_F' + j) || '1023');
    }
    code += 'PID_set_Min16(' + mins.join(',') + ');\n';
    code += 'PID_set_Max16(' + maxs.join(',') + ');\n';
    code += 'Front_color = ' + (block.getFieldValue('line_color_f16') || '0') + ';\n';
    if (block.getFieldValue('use_calibrate_f16') === 'TRUE') {
      code += 'setCalibrate(' + (block.getFieldValue('calibrate_round_f16') || '2000') + ');\n';
    }
    return code;
  };

  Blockly.JavaScript['PuppyBot_PID_setPin16_B'] = function (block) {
    var code = '';
    code += 'PID_NumPin_B = 16;\t';
    code += 'Sensor_mode_B = 2;\n';
    code += 'PID_set_Pin16_B(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15);\n';
    var mins = [], maxs = [];
    for (var j = 0; j < 16; j++) {
      mins.push(block.getFieldValue('MIN_B' + j) || '0');
      maxs.push(block.getFieldValue('MAX_B' + j) || '1023');
    }
    code += 'PID_set_Min16_B(' + mins.join(',') + ');\n';
    code += 'PID_set_Max16_B(' + maxs.join(',') + ');\n';
    code += 'Back_color = ' + (block.getFieldValue('line_color_b16') || '0') + ';\n';
    if (block.getFieldValue('use_calibrate_b16') === 'TRUE') {
      code += 'setCalibrate_B(' + (block.getFieldValue('calibrate_round_b16') || '2000') + ');\n';
    }
    return code;
  };

// PID follow line until cross (+)
Blockly.JavaScript['PID_follow_line_cross'] = function(block) {
  var drive = block.getFieldValue('DRIVE');    
  var dir = block.getFieldValue('DIR');        
  var speed = Blockly.JavaScript.valueToCode(block, 'SPEED', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var encCur = Blockly.JavaScript.valueToCode(block, 'ENC_CUR', Blockly.JavaScript.ORDER_ATOMIC) || null;
  var sumThreshold = Blockly.JavaScript.valueToCode(block, 'SUM_THRESHOLD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var crosses = Blockly.JavaScript.valueToCode(block, 'CROSS_COUNT', Blockly.JavaScript.ORDER_ATOMIC) || '1';
  var extra = Blockly.JavaScript.valueToCode(block, 'EXTRA_PULSES', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var extraMode = block.getFieldValue('EXTRA_MODE') || 'ENC';
  var stopDelay = Blockly.JavaScript.valueToCode(block, 'STOP_DELAY', Blockly.JavaScript.ORDER_ATOMIC) || '100';
  var timeoutMs = block.getFieldValue('TIMEOUT') || '0';
  var resetEnc = (block.getFieldValue('RESET_ENC') === 'TRUE');

  var baseRead = encCur ? encCur : 'get_pulse_Encoder(selection_Encoder)';
  var runPID = (drive === '1') ? 'Run_PID4DW' : 'Run_PID';
  var signedSpeed = (dir === 'BWD') ? ('-(' + speed + ')') : (speed);

  var extraModeEnum = (extraMode === 'TIME') ? '1' : '0'; // 0=ENC, 1=TIME (int based)

  var code = '';
  code += '{\n';
  code += '  long (*read_enc_pid_cross_fn)() = []()->long { return ' + baseRead + '; };\n';
  code += '  follow_line_cross_safe(' + drive + ',' + signedSpeed + ',' + KP + ',' + KD + ',' + sumThreshold + ',' + crosses + ',' + extra + ',' + extraModeEnum + ',' + stopDelay + ',' + timeoutMs + ',' + (resetEnc ? 'true' : 'false') + ', read_enc_pid_cross_fn);\n';
  code += '}\n';

  return code;
};


}
