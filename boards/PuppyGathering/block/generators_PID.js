
//Block from IKB1 


module.exports = function (Blockly) {

  Blockly.JavaScript['Run_following_of_line'] = function (block) {
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = '';
    code += 'Run_following_of_line( ' + value_speed + ');\n';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setPin'] = function (block) {
    var code = '';
    code += 'PID_NumPin = 16;\t';
    code += 'Sensor_mode_F = 1;\n';
    code += 'PID_set_Pin16(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15);\n';
    var mins = [], maxs = [];
    for (var j = 0; j < 16; j++) {
      mins.push(block.getFieldValue('MIN_' + j) || '0');
      maxs.push(block.getFieldValue('MAX_' + j) || '1023');
    }
    code += 'PID_set_Min16(' + mins.join(',') + ');\n';
    code += 'PID_set_Max16(' + maxs.join(',') + ');\n';
    code += 'Front_color = ' + (block.getFieldValue('line_color') || '0') + ';\n';
    if (block.getFieldValue('use_calibrate') === 'TRUE') {
      code += 'setCalibrate(' + (block.getFieldValue('calibrate_round') || '2000') + ');\n';
    }
    return code;
  };

  Blockly.JavaScript['PuppyBot_PID_setPin16_B'] = function (block) {
    var code = '';
    code += 'PID_NumPin_B = 16;\t';
    code += 'Sensor_mode_B = 1;\n';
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

  Blockly.JavaScript['PuppyBot_PID_setline_color_front'] = function (block) {
    var value_line_color = block.getFieldValue('line_color');
    var code = '';
    code += 'Front_color = ' + value_line_color + ';';
    return code;
  };
  Blockly.JavaScript['PuppyBot_PID_setmode_sensor'] = function (block) {
    var code = '';
    code += 'PID_NumPin = 8;\t';
    code += 'PID_set_Pin(7,6,5,4,3,2,1,0);\n';
    code += 'Sensor_mode_F = 1;\n';
    var mins = [], maxs = [];
    for (var j = 0; j < 8; j++) {
      mins.push(block.getFieldValue('MIN_MF' + j) || '0');
      maxs.push(block.getFieldValue('MAX_MF' + j) || '1023');
    }
    code += 'PID_set_Min(' + mins.join(',') + ');\n';
    code += 'PID_set_Max(' + maxs.join(',') + ');\n';
    code += 'Front_color = ' + (block.getFieldValue('line_color_mf') || '0') + ';\n';
    if (block.getFieldValue('use_calibrate_mf') === 'TRUE') {
      code += 'setCalibrate(' + (block.getFieldValue('calibrate_round_mf') || '2000') + ');\n';
    }
    return code;
  };

  Blockly.JavaScript['PuppyGathering_print_sensor_normal'] = function (block) {
    var code = '';
    code += 'if(!oled.begin(SSD1306_SWITCHCAPVCC,0x3C)) oled.begin(SSD1306_SWITCHCAPVCC,0x3D);\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  oled.clearDisplay();\n';
    code += '  oled.setTextSize(1);\n';
    code += '  oled.setTextColor(SSD1306_WHITE, SSD1306_BLACK);\n';
    code += '  oled.setCursor(0,0); oled.print("Normal:");\n';
    code += '  int _nfx[4]={0,32,64,96};\n';
    code += '  for(int _si=0;_si<4;_si++){ oled.setCursor(_nfx[_si],8); oled.print(ADC_F(_si)); }\n';
    code += '  for(int _si=4;_si<8;_si++){ oled.setCursor(_nfx[_si-4],20); oled.print(ADC_F(_si)); }\n';
    code += '  oled.display();\n';
    code += '  delay(300);\n';
    code += '}\n';
    code += 'pinMode(27, OUTPUT);\n';
    code += 'buzzer(2000, 100);\n';
    return code;
  };
  Blockly.JavaScript['PuppyGathering_print_sensor_mux'] = function (block) {
    var code = '';
    code += 'Sensor_mode_F = 1;\n';
    code += 'Sensor_mode_B = 1;\n';
    code += 'if(!oled.begin(SSD1306_SWITCHCAPVCC,0x3C)) oled.begin(SSD1306_SWITCHCAPVCC,0x3D);\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  oled.clearDisplay();\n';
    code += '  oled.setTextSize(1);\n';
    code += '  oled.setTextColor(SSD1306_WHITE, SSD1306_BLACK);\n';
    // Front row label
    code += '  oled.setCursor(0,0);  oled.print("F:");\n';
    // Front sensors 0-3 (row 0)
    code += '  int _fx[4]={0,32,64,96};\n';
    code += '  for(int _i=0;_i<4;_i++){ oled.setCursor(_fx[_i],0); oled.print(ADC_F(7-_i)); }\n';
    // Front sensors 4-7 (row 1)
    code += '  for(int _i=4;_i<8;_i++){ oled.setCursor(_fx[_i-4],8); oled.print(ADC_F(7-_i)); }\n';
    // Divider line between Front and Back
    code += '  oled.drawLine(0,15,127,15,SSD1306_WHITE);\n';
    // Back row label
    code += '  oled.setCursor(0,17); oled.print("B:");\n';
    // Back sensors reversed: ch7=left, ch0=right
    code += '  for(int _i=0;_i<4;_i++){ oled.setCursor(_fx[_i],17); oled.print(ADC_B(7-_i)); }\n';
    code += '  for(int _i=4;_i<8;_i++){ oled.setCursor(_fx[_i-4],25); oled.print(ADC_B(7-_i)); }\n';
    code += '  oled.display();\n';
    code += '  delay(300);\n';
    code += '}\n';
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
    // 128x32 OLED: 4 rows (y=0,8,16,24), 4 cols (x=0,32,64,96)
    // col=0: ch0-3, col=1: ch4-7, col=2: ch8-11, col=3: ch12-15
    code += modeVar + ' = 1;\n';
    code += 'if(!oled.begin(SSD1306_SWITCHCAPVCC,0x3C)) oled.begin(SSD1306_SWITCHCAPVCC,0x3D);\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  oled.clearDisplay();\n';
    code += '  oled.setTextSize(1);\n';
    code += '  oled.setTextColor(SSD1306_WHITE, SSD1306_BLACK);\n';
    code += '  for(int _r=0;_r<4;_r++){\n';
    code += '    for(int _c=0;_c<4;_c++){\n';
    code += '      oled.setCursor(_c*32, _r*8);\n';
    code += '      oled.print(' + adcFunc + '(_c*4+_r));\n';
    code += '    }\n';
    code += '  }\n';
    code += '  oled.display();\n';
    code += '  delay(200);\n';
    code += '}\n';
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
    code += 'if(!oled.begin(SSD1306_SWITCHCAPVCC,0x3C)) oled.begin(SSD1306_SWITCHCAPVCC,0x3D);\n';
    code += 'oled.clearDisplay();\n';
    code += 'oled.setTextSize(1);\n';
    code += 'oled.setTextColor(SSD1306_WHITE, SSD1306_BLACK);\n';
    code += 'oled.setCursor(0,0); oled.print("Calibrating...");\n';
    code += 'oled.setCursor(0,12); oled.print("Sweep B+W ' + calibMs + 'ms");\n';
    code += 'oled.display();\n';
    code += calibFunc + '(' + calibMs + ');\n';
    code += 'pinMode(27, INPUT_PULLUP);\n';
    code += 'while(digitalRead(27) == 1){\n';
    code += '  int _rl = ' + readLineFunc + ';\n';
    code += '  int _sum = ' + readSumFunc + ';\n';
    code += '  oled.clearDisplay();\n';
    code += '  oled.setTextSize(1);\n';
    code += '  oled.setTextColor(SSD1306_WHITE, SSD1306_BLACK);\n';
    code += '  oled.setCursor(0,0); oled.print("' + label + '");\n';
    code += '  oled.drawLine(4,13,123,13,SSD1306_WHITE);\n';
    code += '  oled.drawLine(63,10,63,16,SSD1306_WHITE);\n';
    code += '  int _bx = map(constrain(_rl,0,' + rlMax + '),0,' + rlMax + ',4,123);\n';
    code += '  oled.fillRect(_bx-2,10,4,7,SSD1306_WHITE);\n';
    code += '  oled.setCursor(0,22); oled.print("L:"); oled.print(_rl);\n';
    code += '  oled.setCursor(64,22); oled.print("S:"); oled.print(_sum);\n';
    code += '  oled.display();\n';
    code += '  delay(50);\n';
    code += '}\n';
    code += 'pinMode(27, OUTPUT);\n';
    code += 'buzzer(2000, 100);\n';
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
    var line_color = block.getFieldValue('line_color') || '0';
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = 'Front_color = ' + line_color + ';\n';
    if (value_Driver == '0') { code += 'Run_PID(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID4DW(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }

    return code;
  };
  Blockly.JavaScript['PuppyBot_Run_PID_until_frontSensor'] = function (block) {
    var value_Driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_sum = Blockly.JavaScript.valueToCode(block, 'sumSensor', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = 'Front_color = ' + line_color + ';\n';
    code += 'previous_error = 0;\n';
    if (value_Driver == '0') { code += 'Run_PID_until_frontSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID4DW_until_frontSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }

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
    var count = parseInt(block.getFieldValue('numSensor')) || 8;
    var code = '';
    if (count === 8) {
      code += 'PID_NumPin_B = 8;\t';
      code += 'PID_set_Pin_B(0,1,2,3,4,5,6,7);\n';
    } else {
      code += 'PID_NumPin_B = 16;\t';
      code += 'PID_set_Pin_B(0,1,2,3,4,5,6,7);\n';
      code += 'Sensor_mode_B = 1;\n';
    }
    var mins = [], maxs = [];
    for (var j = 0; j < Math.min(count, 8); j++) {
      mins.push(block.getFieldValue('MIN_B' + j) || '0');
      maxs.push(block.getFieldValue('MAX_B' + j) || '1023');
    }
    while (mins.length < 8) { mins.push('0'); maxs.push('1023'); }
    code += 'PID_set_Min_B(' + mins.join(',') + ');\n';
    code += 'PID_set_Max_B(' + maxs.join(',') + ');\n';
    if (count === 16) {
      var mins2 = [], maxs2 = [];
      for (var j = 8; j < 16; j++) {
        mins2.push(block.getFieldValue('MIN_B' + j) || '0');
        maxs2.push(block.getFieldValue('MAX_B' + j) || '1023');
      }
      code += 'PID_set_Min_B_ext(' + mins2.join(',') + ');\n';
      code += 'PID_set_Max_B_ext(' + maxs2.join(',') + ');\n';
    }
    code += 'Back_color = ' + (block.getFieldValue('line_color_b') || '0') + ';\n';
    if (block.getFieldValue('use_calibrate_b') === 'TRUE') {
      code += 'setCalibrate_B(' + (block.getFieldValue('calibrate_round_b') || '2000') + ');\n';
    }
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
    code += 'PID_set_Pin_B(7,6,5,4,3,2,1,0);\n';
    code += 'Sensor_mode_B = 1;\n';
    var mins = [], maxs = [];
    for (var j = 0; j < 8; j++) {
      mins.push(block.getFieldValue('MIN_MB' + j) || '0');
      maxs.push(block.getFieldValue('MAX_MB' + j) || '1023');
    }
    code += 'PID_set_Min_B(' + mins.join(',') + ');\n';
    code += 'PID_set_Max_B(' + maxs.join(',') + ');\n';
    code += 'Back_color = ' + (block.getFieldValue('line_color_mb') || '0') + ';\n';
    if (block.getFieldValue('use_calibrate_mb') === 'TRUE') {
      code += 'setCalibrate_B(' + (block.getFieldValue('calibrate_round_mb') || '2000') + ');\n';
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
    var line_color = block.getFieldValue('line_color') || '0';
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = 'Back_color = ' + line_color + ';\n';
    if (value_Driver == '0') { code += 'Run_PID_B(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID_B4DW(' + value_speed + ',' + value_KP + ',' + value_KD + ');\n'; }
    return code;
  };
  Blockly.JavaScript['PuppyBot_Run_PID_B_until_backSensor'] = function (block) {
    var value_Driver = block.getFieldValue('Driver');
    var line_color = block.getFieldValue('line_color') || '0';
    var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var value_sum = Blockly.JavaScript.valueToCode(block, 'sumSensor', Blockly.JavaScript.ORDER_ATOMIC) || '0';
    var code = 'Back_color = ' + line_color + ';\n';
    code += 'previous_error_B = 0;\n';
    if (value_Driver == '0') { code += 'Run_PID_B_until_backSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }
    if (value_Driver == '1') { code += 'Run_PID_B4DW_until_backSensor(' + value_speed + ',' + value_KP + ',' + value_KD + ',' + value_sum + ');\n'; }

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

  // ถ้า user ไม่เสียบ encoder → default selection_Encoder
  var baseRead = encCur ? encCur : 'get_pulse_Encoder(selection_Encoder)';

  var runPID = (drive === '1') ? 'Run_PID4DW' : 'Run_PID';
  var signedSpeed = (dir === 'BWD') ? ('-(' + speed + ')') : (speed);

  var code = '';
  code += '{\n';
  code += '  previous_error = 0;\n';
  code += '  long __base = ' + baseRead + ';\n';
  code += '  long __target = labs(' + pulses + ');\n';
  code += '  while ( labs((' + (encCur ? encCur : 'get_pulse_Encoder(selection_Encoder)') + ') - __base) < __target ) {\n';
  code += '    ' + runPID + '(' + signedSpeed + ',' + KP + ',' + KD + ');\n';
  code += '  }\n';
  code += '}\n';

  return code;
};


  Blockly.JavaScript['PuppyBot_Run_MPC'] = function(block) {
    var driver     = block.getFieldValue('Driver');
    var numSensor  = block.getFieldValue('NumSensor') || '8';
    var mode       = block.getFieldValue('Mode') || 'general';
    var N          = (mode === 'straight') ? 10 : (mode === 'curve') ? 3 : 5;
    var ema_alpha  = (mode === 'straight') ? 0.7 : (mode === 'curve') ? 0.3 : 0.5;
    var correction = parseFloat(block.getFieldValue('Correction'))|| 5;
    var damping    = parseFloat(block.getFieldValue('Damping'))   || 5;
    var speed      = Blockly.JavaScript.valueToCode(block, 'speed',    Blockly.JavaScript.ORDER_ATOMIC) || '50';
    var duration   = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var u_max      = speed;
    var dt_val     = 0.01;
    var setpt      = (numSensor === '16') ? 750 : 350;
    var is4wd      = (driver === '1');
    var u_max_num  = parseFloat(speed) || 50;

    // Auto-compute b from physical setup (no user input needed)
    var b_val  = setpt / (u_max_num * dt_val * N);
    // Map Correction(1-10) and Damping(1-10) to Q, R
    var Qe_val = correction * correction;        // 1→1  5→25  10→100
    var Qd_val = damping;                        // 1→1  5→5   10→10
    var R_val  = (11 - correction) * 0.2;       // 1→2.0  5→1.2  10→0.2

    // --- Matrix helpers (flat row-major arrays) ---
    function mm(A, rA, cA, B, cB) {
      var C = new Array(rA * cB).fill(0);
      for (var i = 0; i < rA; i++)
        for (var j = 0; j < cB; j++)
          for (var k = 0; k < cA; k++)
            C[i*cB+j] += A[i*cA+k] * B[k*cB+j];
      return C;
    }
    function mt(A, r, c) {
      var T = new Array(c * r).fill(0);
      for (var i = 0; i < r; i++)
        for (var j = 0; j < c; j++)
          T[j*r+i] = A[i*c+j];
      return T;
    }
    function minv(A, n) {
      var M = [];
      for (var i = 0; i < n; i++) {
        M[i] = [];
        for (var j = 0; j < n; j++) M[i][j] = A[i*n+j];
        for (var j = 0; j < n; j++) M[i][n+j] = (i===j) ? 1.0 : 0.0;
      }
      for (var col = 0; col < n; col++) {
        var mx = col;
        for (var row = col+1; row < n; row++)
          if (Math.abs(M[row][col]) > Math.abs(M[mx][col])) mx = row;
        var tmp = M[col]; M[col] = M[mx]; M[mx] = tmp;
        var pv = M[col][col];
        if (Math.abs(pv) < 1e-14) continue;
        for (var j = 0; j < 2*n; j++) M[col][j] /= pv;
        for (var row = 0; row < n; row++) {
          if (row === col) continue;
          var f = M[row][col];
          for (var j = 0; j < 2*n; j++) M[row][j] -= f * M[col][j];
        }
      }
      var inv = new Array(n*n).fill(0);
      for (var i = 0; i < n; i++)
        for (var j = 0; j < n; j++)
          inv[i*n+j] = M[i][n+j];
      return inv;
    }

    // System: x=[e,de] A=[[1,dt],[0,1]] B=[[0],[b*dt]]
    var Am = [1.0, dt_val, 0.0, 1.0];
    var Bm = [0.0, b_val * dt_val];

    // Precompute A^k k=0..N
    var Ap = [null]; // 1-indexed for clarity; Ap[k] = A^k
    Ap[0] = [1.0,0.0,0.0,1.0];
    Ap[1] = Am.slice();
    for (var k = 2; k <= N; k++) Ap[k] = mm(Ap[k-1],2,2,Am,2);

    // Phi (2N×2): Phi[i] = A^(i+1)
    var Phi = new Array(N*2*2).fill(0);
    for (var i = 0; i < N; i++)
      for (var r = 0; r < 2; r++)
        for (var c = 0; c < 2; c++)
          Phi[(i*2+r)*2+c] = Ap[i+1][r*2+c];

    // Gamma (2N×N): Gamma[i,j] = A^(i-j)*B for j<=i
    var Gm = new Array(N*2*N).fill(0);
    for (var i = 0; i < N; i++)
      for (var j = 0; j <= i; j++) {
        var AB = mm(Ap[i-j],2,2,Bm,1);
        Gm[(i*2+0)*N+j] = AB[0];
        Gm[(i*2+1)*N+j] = AB[1];
      }

    // Qbar (2N×2N) block-diag(Qe,Qd)
    var Qb = new Array(N*2*N*2).fill(0);
    for (var i = 0; i < N; i++) {
      Qb[(i*2+0)*(N*2)+(i*2+0)] = Qe_val;
      Qb[(i*2+1)*(N*2)+(i*2+1)] = Qd_val;
    }

    // H = Gm'*Qb*Gm + R*I  (N×N)
    var GmT   = mt(Gm, N*2, N);
    var GtQb  = mm(GmT,N,N*2,Qb,N*2);
    var H     = mm(GtQb,N,N*2,Gm,N);
    for (var i = 0; i < N; i++) H[i*N+i] += R_val;

    // F = Gm'*Qb*Phi  (N×2)
    var F = mm(GtQb,N,N*2,Phi,2);

    // K_mpc = first row of -inv(H)*F  (1×2)
    var Hi  = minv(H, N);
    var HiF = mm(Hi,N,N,F,2);
    var K0  = -HiF[0]; // gain on e
    var K1  = -HiF[1]; // gain on de

    // Generate C code
    var alpha     = ema_alpha.toFixed(2);
    var alpha_inv = (1.0 - ema_alpha).toFixed(2);
    var code = '';
    code += '// MPC: Mode=' + mode + ' N=' + N + ' EMA=' + alpha + ' Correction=' + correction + ' Damping=' + damping + ' [' + numSensor + ' sensors]\n';
    code += '// K=[' + K0.toFixed(4) + ', ' + K1.toFixed(4) + ']\n';
    code += '{\n';
    code += '  const float _mK0 = ' + K0.toFixed(6) + 'f;\n';
    code += '  const float _mK1 = ' + K1.toFixed(6) + 'f;\n';
    code += '  float _mpe  = 0.0f;\n';
    code += '  float _mEMA = 0.0f;\n';
    code += '  long  _mt0  = millis();\n';
    code += '  while(millis() - _mt0 < ' + duration + '){\n';
    code += '    float _me  = (float)readline() - ' + setpt + '.0f;\n';
    code += '    float _mde = _me - _mpe;\n';
    code += '    float _mraw = _mK0*_me + _mK1*_mde;\n';
    code += '    _mEMA = ' + alpha + 'f * _mEMA + ' + alpha_inv + 'f * _mraw;\n';
    code += '    int   _mu  = (int)constrain(_mEMA, -(float)(' + u_max + '), (float)(' + u_max + '));\n';
    code += '    int   _ms  = ' + speed + ';\n';
    code += '    motor(1, _ms - _mu);\n';
    code += '    motor(2, _ms + _mu);\n';
    if (is4wd) {
      code += '    motor(3, _ms - _mu);\n';
      code += '    motor(4, _ms + _mu);\n';
    }
    code += '    _mpe = _me;\n';
    code += '    delay(10);\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_MPC_Gap'] = function(block) {
    var driver      = block.getFieldValue('Driver');
    var numSensor   = block.getFieldValue('NumSensor') || '8';
    var mode        = block.getFieldValue('Mode') || 'general';
    var N           = (mode === 'straight') ? 10 : (mode === 'curve') ? 3 : 5;
    var ema_alpha   = (mode === 'straight') ? 0.7 : (mode === 'curve') ? 0.3 : 0.5;
    var correction  = parseFloat(block.getFieldValue('Correction')) || 7;
    var damping     = parseFloat(block.getFieldValue('Damping'))    || 5;
    var speed       = Blockly.JavaScript.valueToCode(block, 'speed',      Blockly.JavaScript.ORDER_ATOMIC) || '40';
    var spin_speed  = Blockly.JavaScript.valueToCode(block, 'spin_speed', Blockly.JavaScript.ORDER_ATOMIC) || '40';
    var duration    = Blockly.JavaScript.valueToCode(block, 'duration',   Blockly.JavaScript.ORDER_ATOMIC) || '5000';
    var u_max       = speed;
    var sum_min     = (numSensor === '16') ? '200' : '100';
    var spin_timeout= '2000';

    var dt_val    = 0.01;
    var setpt     = (numSensor === '16') ? 750 : 350;
    var is4wd     = (driver === '1');
    var u_max_num = parseFloat(speed) || 40;

    var b_val  = setpt / (u_max_num * dt_val * N);
    var Qe_val = correction * correction;
    var Qd_val = damping;
    var R_val  = (11 - correction) * 0.2;

    function mm(A, rA, cA, B, cB) {
      var C = new Array(rA * cB).fill(0);
      for (var i = 0; i < rA; i++)
        for (var j = 0; j < cB; j++)
          for (var k = 0; k < cA; k++)
            C[i*cB+j] += A[i*cA+k] * B[k*cB+j];
      return C;
    }
    function mt(A, r, c) {
      var T = new Array(c * r).fill(0);
      for (var i = 0; i < r; i++)
        for (var j = 0; j < c; j++)
          T[j*r+i] = A[i*c+j];
      return T;
    }
    function minv(A, n) {
      var M = [];
      for (var i = 0; i < n; i++) {
        M[i] = [];
        for (var j = 0; j < n; j++) M[i][j] = A[i*n+j];
        for (var j = 0; j < n; j++) M[i][n+j] = (i===j) ? 1.0 : 0.0;
      }
      for (var col = 0; col < n; col++) {
        var mx = col;
        for (var row = col+1; row < n; row++)
          if (Math.abs(M[row][col]) > Math.abs(M[mx][col])) mx = row;
        var tmp = M[col]; M[col] = M[mx]; M[mx] = tmp;
        var pv = M[col][col];
        if (Math.abs(pv) < 1e-14) continue;
        for (var j = 0; j < 2*n; j++) M[col][j] /= pv;
        for (var row = 0; row < n; row++) {
          if (row === col) continue;
          var f = M[row][col];
          for (var j = 0; j < 2*n; j++) M[row][j] -= f * M[col][j];
        }
      }
      var inv = new Array(n*n).fill(0);
      for (var i = 0; i < n; i++)
        for (var j = 0; j < n; j++)
          inv[i*n+j] = M[i][n+j];
      return inv;
    }

    var Am = [1.0, dt_val, 0.0, 1.0];
    var Bm = [0.0, b_val * dt_val];
    var Ap = [null];
    Ap[0] = [1.0,0.0,0.0,1.0];
    Ap[1] = Am.slice();
    for (var k = 2; k <= N; k++) Ap[k] = mm(Ap[k-1],2,2,Am,2);

    var Phi = new Array(N*2*2).fill(0);
    for (var i = 0; i < N; i++)
      for (var r = 0; r < 2; r++)
        for (var c = 0; c < 2; c++)
          Phi[(i*2+r)*2+c] = Ap[i+1][r*2+c];

    var Gm = new Array(N*2*N).fill(0);
    for (var i = 0; i < N; i++)
      for (var j = 0; j <= i; j++) {
        var AB = mm(Ap[i-j],2,2,Bm,1);
        Gm[(i*2+0)*N+j] = AB[0];
        Gm[(i*2+1)*N+j] = AB[1];
      }

    var Qb = new Array(N*2*N*2).fill(0);
    for (var i = 0; i < N; i++) {
      Qb[(i*2+0)*(N*2)+(i*2+0)] = Qe_val;
      Qb[(i*2+1)*(N*2)+(i*2+1)] = Qd_val;
    }

    var GmT  = mt(Gm, N*2, N);
    var GtQb = mm(GmT,N,N*2,Qb,N*2);
    var H    = mm(GtQb,N,N*2,Gm,N);
    for (var i = 0; i < N; i++) H[i*N+i] += R_val;

    var F   = mm(GtQb,N,N*2,Phi,2);
    var Hi  = minv(H, N);
    var HiF = mm(Hi,N,N,F,2);
    var K0  = -HiF[0];
    var K1  = -HiF[1];

    var alpha_g     = ema_alpha.toFixed(2);
    var alpha_inv_g = (1.0 - ema_alpha).toFixed(2);
    var code = '';
    code += '// MPC+AutoSpin: Mode=' + mode + ' N=' + N + ' EMA=' + alpha_g + ' Correction=' + correction + ' Damping=' + damping + ' [' + numSensor + ' sensors]\n';
    code += '// K=[' + K0.toFixed(4) + ', ' + K1.toFixed(4) + ']\n';
    code += '{\n';
    code += '  const float _mK0 = ' + K0.toFixed(6) + 'f;\n';
    code += '  const float _mK1 = ' + K1.toFixed(6) + 'f;\n';
    code += '  float _mpe  = 0.0f;\n';
    code += '  float _mEMA = 0.0f;\n';
    code += '  int   _mdir = 1;\n';
    code += '  long  _mt0  = millis();\n';
    code += '  while(millis() - _mt0 < ' + duration + '){\n';
    code += '    if(Read_sumValue_sensor() > ' + sum_min + '){\n';
    code += '      float _me = (float)readline() - ' + setpt + '.0f;\n';
    code += '      float _mde = _me - _mpe;\n';
    code += '      float _mraw = _mK0*_me + _mK1*_mde;\n';
    code += '      _mEMA = ' + alpha_g + 'f * _mEMA + ' + alpha_inv_g + 'f * _mraw;\n';
    code += '      int _mu = (int)constrain(_mEMA, -(float)(' + u_max + '), (float)(' + u_max + '));\n';
    code += '      int _ms = ' + speed + ';\n';
    code += '      motor(1, _ms - _mu);\n';
    code += '      motor(2, _ms + _mu);\n';
    if (is4wd) {
      code += '      motor(3, _ms - _mu);\n';
      code += '      motor(4, _ms + _mu);\n';
    }
    code += '      if(_me > 10.0f) _mdir = 1;\n';
    code += '      else if(_me < -10.0f) _mdir = -1;\n';
    code += '      _mpe = _me;\n';
    code += '      delay(10);\n';
    code += '    } else {\n';
    code += '      _mpe = 0.0f; _mEMA = 0.0f;\n';
    code += '      long _gs = millis();\n';
    code += '      while(millis() - _gs < ' + spin_timeout + ' && Read_sumValue_sensor() <= ' + sum_min + '){\n';
    code += '        if(_mdir > 0){ motor(1,' + spin_speed + '); motor(2,-(' + spin_speed + ')); }\n';
    code += '        else         { motor(1,-(' + spin_speed + ')); motor(2,' + spin_speed + '); }\n';
    code += '      }\n';
    code += '      ao(); delay(30);\n';
    code += '    }\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

  Blockly.JavaScript['PuppyBot_Run_Fuzzy'] = function(block) {
    var driver     = block.getFieldValue('Driver');
    var numSensor  = block.getFieldValue('NumSensor') || '8';
    var dir        = block.getFieldValue('Dir') || '1';
    var aggression = parseFloat(block.getFieldValue('Aggression')) || 5;
    var speed      = Blockly.JavaScript.valueToCode(block, 'speed',    Blockly.JavaScript.ORDER_ATOMIC) || '50';
    var duration   = Blockly.JavaScript.valueToCode(block, 'duration', Blockly.JavaScript.ORDER_ATOMIC) || '5000';

    var setpt  = (numSensor === '16') ? 750 : 350;
    var is4wd  = (driver === '1');
    // aggression(1-10) → u_max scale (÷5 so aggression>5 allows motor to go negative)
    var aggF   = (aggression / 5.0).toFixed(2);
    // dscale: normalized delta range that saturates membership (smaller = more sensitive)
    var dscale = ((11 - aggression) / 20.0).toFixed(3);

    var code = '';
    code += '// Fuzzy: Aggression=' + aggression + ' dscale=' + dscale + ' [' + numSensor + ' sensors]\n';
    code += '{\n';
    code += '  static const float _fR[5][5] = {\n';
    code += '    { 1.0f, 1.0f, 0.8f, 0.4f, 0.0f},\n';
    code += '    { 1.0f, 0.8f, 0.4f, 0.0f,-0.4f},\n';
    code += '    { 0.8f, 0.4f, 0.0f,-0.4f,-0.8f},\n';
    code += '    { 0.4f, 0.0f,-0.4f,-0.8f,-1.0f},\n';
    code += '    { 0.0f,-0.4f,-0.8f,-1.0f,-1.0f}\n';
    code += '  };\n';
    code += '  const int   _fMs   = ' + speed + ';\n';
    code += '  const int   _fUmax = (int)constrain((float)_fMs * ' + aggF + 'f, 1.0f, 255.0f);\n';
    code += '  const float _fDsc  = ' + dscale + 'f;\n';
    code += '  float _fpe = 0.0f;\n';
    code += '  long  _ft0 = millis();\n';
    code += '  while(millis() - _ft0 < ' + duration + '){\n';
    code += '    float _fe = constrain(((float)readline() - ' + setpt + '.0f) / ' + setpt + '.0f, -1.0f, 1.0f);\n';
    code += '    float _fd = constrain((_fe - _fpe) / _fDsc, -1.0f, 1.0f);\n';
    code += '    int _ei = (int)((_fe + 1.0f) * 2.0f); if(_ei > 3) _ei = 3;\n';
    code += '    int _di = (int)((_fd + 1.0f) * 2.0f); if(_di > 3) _di = 3;\n';
    code += '    float _ew = (_fe + 1.0f - _ei * 0.5f) * 2.0f;\n';
    code += '    float _dw = (_fd + 1.0f - _di * 0.5f) * 2.0f;\n';
    code += '    float _fo = (1.0f-_ew)*(1.0f-_dw)*_fR[_ei  ][_di  ]\n';
    code += '              + (1.0f-_ew)*      _dw  *_fR[_ei  ][_di+1]\n';
    code += '              +       _ew *(1.0f-_dw) *_fR[_ei+1][_di  ]\n';
    code += '              +       _ew *      _dw  *_fR[_ei+1][_di+1];\n';
    code += '    int _mu = (int)constrain(' + dir + '.0f * _fo * (float)_fUmax, -(float)_fUmax, (float)_fUmax);\n';
    code += '    motor(1, _fMs - _mu);\n';
    code += '    motor(2, _fMs + _mu);\n';
    if (is4wd) {
      code += '    motor(3, _fMs - _mu);\n';
      code += '    motor(4, _fMs + _mu);\n';
    }
    code += '    _fpe = _fe;\n';
    code += '    delay(10);\n';
    code += '  }\n';
    code += '}\n';
    return code;
  };

// PID follow line until cross (+)
Blockly.JavaScript['PID_follow_line_cross'] = function(block) {
  var drive = block.getFieldValue('DRIVE');
  var dir = block.getFieldValue('DIR');
  var speed = block.getFieldValue('SPEED') || '40';
  var KP = block.getFieldValue('KP') || '3';
  var KD = block.getFieldValue('KD') || '0.25';
  var sumSensor = block.getFieldValue('SUMSENSOR') || '300';
  var crosses = block.getFieldValue('CROSS_COUNT') || '1';
  var extra = block.getFieldValue('EXTRA_PULSES') || '100';
  var stopDelay = block.getFieldValue('STOP_DELAY') || '200';

  var baseRead = 'get_pulse_Encoder(selection_Encoder)';
  var runPID = (drive === '1') ? 'Run_PID4DW' : 'Run_PID';
  var signedSpeed = (dir === 'BWD') ? ('-(' + speed + ')') : (speed);

  var code = '{\n';
  code += '  previous_error = 0;\n';
  code += '  int __count = 0;\n';
  code += '  long __base = ' + baseRead + ';\n';
  code += '  while (__count < ' + crosses + ') {\n';
  code += '    ' + runPID + '(' + signedSpeed + ',' + KP + ',' + KD + ');\n';
  code += '    if(Read_sumValue_sensor() > ' + sumSensor + ') {\n';
  code += '      __count++;\n';
  code += '      delay(50);\n';
  code += '    }\n';
  code += '  }\n';
  code += '  long __base2 = ' + baseRead + ';\n';
  code += '  while (labs(' + baseRead + ' - __base2) < ' + extra + ') {\n';
  code += '    ' + runPID + '(' + signedSpeed + ',' + KP + ',' + KD + ');\n';
  code += '  }\n';
  code += '}\n';

  return code;
};

Blockly.JavaScript['PuppyBot_PID_stop'] = function (block) {
    return 'ao();\n';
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


}
