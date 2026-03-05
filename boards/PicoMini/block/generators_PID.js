
//Block from IKB1 


module.exports = function(Blockly) {
  const ORDER = Blockly.JavaScript.ORDER_ATOMIC;

  function buildPinArrayLiteral(rawPins, declaredCount) {
    const filtered = rawPins.filter((pin) => pin !== undefined && pin !== null && pin !== '10');
    if (!filtered.length) {
      filtered.push('0');
    }
    let count = parseInt(declaredCount, 10);
    if (isNaN(count) || count <= 0 || count > filtered.length) {
      count = filtered.length;
    }
    return {
      literal: '{' + filtered.slice(0, count).join(', ') + '}',
      count: count || 1,
    };
  }

  function buildValueArrayLiteral(values) {
    return '{' + values.map((v) => v || '0').join(', ') + '}';
  }

  function sumSensorsExpr() {
    return '([&]() { int __pm_sum = 0; for (int __pm_i = 0; __pm_i < _NumofSensor; ++__pm_i) { __pm_sum += ReadLightSensor(__pm_i); } return __pm_sum; })()';
  }

  function unsupportedComment(feature) {
    return '// ' + feature + ' is not supported on PicoMini.\n';
  }

Blockly.JavaScript['Run_following_of_line'] = function(block) {
  var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += 'lineFollow_PID(' + value_speed + ', 0.5, 0.0, 0.2);\n';
  return code;
};
Blockly.JavaScript['NKP_ONE_PID_setPin'] = function(block) {
  var value_numSensor = block.getFieldValue('numSensor');
  var value_s0 = block.getFieldValue('S0_Pin');
  var value_s1 = block.getFieldValue('S1_Pin');
  var value_s2 = block.getFieldValue('S2_Pin');
  var value_s3 = block.getFieldValue('S3_Pin');
  var value_s4 = block.getFieldValue('S4_Pin');
  var value_s5 = block.getFieldValue('S5_Pin');
  var value_s6 = block.getFieldValue('S6_Pin');
  var value_s7 = block.getFieldValue('S7_Pin');

  var pinInfo = buildPinArrayLiteral([value_s0, value_s1, value_s2, value_s3, value_s4, value_s5, value_s6, value_s7], value_numSensor);
  return 'setSensorPins((const int[])' + pinInfo.literal + ', ' + pinInfo.count + ');\n';
};

Blockly.JavaScript['NKP_ONE_PID_setline_color_front'] = function(block) {
 
  var value_line_color = block.getFieldValue('line_color');
  
  var code = '';
  code += 'setFrontLineColor(' + value_line_color+');\n';
  return code;
};

Blockly.JavaScript['PID_readLine'] = function(block) {
    //var value_pin = block.getFieldValue('pin');
    //var code = `readline(${value_pin})`;  
    var code = `readline()`;
    return [code, Blockly.JavaScript.ORDER_ATOMIC];
};
Blockly.JavaScript['NKP_ONE_PID_setMin'] = function(block) {
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var literal = buildValueArrayLiteral([value_s0, value_s1, value_s2, value_s3, value_s4, value_s5, value_s6, value_s7]);
  return 'setSensorMin((const int[])' + literal + ');\n';
};
Blockly.JavaScript['NKP_ONE_PID_setMax'] = function(block) {
  var value_s0 = Blockly.JavaScript.valueToCode(block, 'S0', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s1 = Blockly.JavaScript.valueToCode(block, 'S1', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s2 = Blockly.JavaScript.valueToCode(block, 'S2', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s3 = Blockly.JavaScript.valueToCode(block, 'S3', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s4 = Blockly.JavaScript.valueToCode(block, 'S4', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s5 = Blockly.JavaScript.valueToCode(block, 'S5', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s6 = Blockly.JavaScript.valueToCode(block, 'S6', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_s7 = Blockly.JavaScript.valueToCode(block, 'S7', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var literal = buildValueArrayLiteral([value_s0, value_s1, value_s2, value_s3, value_s4, value_s5, value_s6, value_s7]);
  return 'setSensorMax((const int[])' + literal + ');\n';
};

Blockly.JavaScript['NKP_ONE_Run_PID'] = function(block) {
  var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  return 'lineFollow_PID(' + value_speed + ',' + value_KP + ', 0, ' + value_KD + ');\n';
};
Blockly.JavaScript['NKP_ONE_Run_PID_readSum'] = function(block) {
  var value_speed = Blockly.JavaScript.valueToCode(block, 'speed', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_KP = Blockly.JavaScript.valueToCode(block, 'KP', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_KD = Blockly.JavaScript.valueToCode(block, 'KD', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var value_readSum = Blockly.JavaScript.valueToCode(block, 'readSum', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += 'do {\n';
  code += '  lineFollow_PID(' + value_speed + ',' + value_KP + ', 0, ' + value_KD + ');\n';
  code += '} while (' + sumSensorsExpr() + ' < (' + value_readSum + '));\n';
  return code;
};

Blockly.JavaScript['set_calibrate_Front_sensor'] = function(block) {
  var value_Round = Blockly.JavaScript.valueToCode(block, 'Round', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += 'setCalibrate(' + value_Round  + ');\n';
  return code;
};
Blockly.JavaScript['set_Sensitive_Front_sensor'] = function(block) {
  var value_Round = Blockly.JavaScript.valueToCode(block, 'Sensitive', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += 'setSensitive(' + value_Round  + ');\n';
  return code;
};
Blockly.JavaScript['Read_Ref_Front_Sensor'] = function(block) {
 
  var value_Sensor_Pin = block.getFieldValue('Sensor_Pin');
  
  var code = 'refSensor(' + value_Sensor_Pin + ')';
  return [code, ORDER];
};

Blockly.JavaScript['Read_Status_Front_Sensor'] = function(block) {
 
  var value_Sensor_Pin = block.getFieldValue('Sensor_Pin');
  var value_line_color = block.getFieldValue('line_color');
  
  var comparator = (value_line_color === '0') ? '>' : '<';
  var code = '(ReadLightSensor(' + value_Sensor_Pin + ') ' + comparator + ' _Sensitive)';
  return [code, ORDER];
};






Blockly.JavaScript['Run_following_of_line_B'] = function(block) {
  return unsupportedComment('Back line following');
};
Blockly.JavaScript['NKP_ONE_PID_setPin_B'] = function(block) {
  return unsupportedComment('Back sensor pin assignment');
};
Blockly.JavaScript['NKP_ONE_PID_setline_color_Back'] = function(block) {
  return unsupportedComment('Back line color setup');
};
Blockly.JavaScript['PID_readLine_B'] = function(block) {
    var code = '0 /* Back PID is not available on PicoMini */';
    return [code, ORDER];
};
Blockly.JavaScript['NKP_ONE_PID_setMin_B'] = function(block) {
  return unsupportedComment('Back sensor min calibration');
};
Blockly.JavaScript['NKP_ONE_PID_setMax_B'] = function(block) {
  return unsupportedComment('Back sensor max calibration');
};

Blockly.JavaScript['NKP_ONE_Run_PID_B'] = function(block) {
  return unsupportedComment('Back PID control');
};
Blockly.JavaScript['set_calibrate_Back_sensor'] = function(block) {
  return unsupportedComment('Back sensor calibration');
};
Blockly.JavaScript['set_Sensitive_Back_sensor'] = function(block) {
  return unsupportedComment('Back sensor sensitivity');
};

Blockly.JavaScript['EditTextCode'] = function(block) {
  //var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC);
  var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += ''+value_text+'\n';
  code = code.substring(8,code.length - 3);
  return code;
};

Blockly.JavaScript['BlockComment'] = function(block) {
  //var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC);
  var value_text = Blockly.JavaScript.valueToCode(block, 'Text', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  return code;
};

Blockly.JavaScript['Back_readSum'] = function(block) {
    var code = '0 /* Back PID is not available on PicoMini */';
    return [code, ORDER];
};
Blockly.JavaScript['Front_readSum'] = function(block) {
    var code = sumSensorsExpr();
    return [code, ORDER];
};




}
