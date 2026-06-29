
//Block from IKB1 

module.exports = function(Blockly){
  'use strict';



Blockly.Blocks['Run_following_of_line'] = {
  init: function() {
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("speed for line following");
    this.appendDummyInput()
      .appendField("%");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("");
  }
};
Blockly.Blocks['PuppyBot_PID_setPin'] = {
  init: function() {
    this.appendDummyInput('HEADER')
      .appendField("LineSonic SetPIN Front 16 sensors");
    this.appendDummyInput('HEADER_PINS')
      .appendField("Out:44 S0:8 S1:10 S2:12 S3:45");
    for (var i = 0; i < 16; i++) {
      this.appendDummyInput('SENSOR_F' + i)
        .appendField('Sensor ' + i + ' Min:')
        .appendField(new Blockly.FieldNumber(0, 0, 4095), 'MIN_' + i)
        .appendField('Max:')
        .appendField(new Blockly.FieldNumber(1023, 0, 4095), 'MAX_' + i);
    }
    this.appendDummyInput('LINE_COLOR_F')
      .appendField("Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"], ["White", "1"]]), "line_color");
    this.appendDummyInput('CALIBRATE_F')
      .appendField("Calibrate")
      .appendField(new Blockly.FieldCheckbox('FALSE'), "use_calibrate")
      .appendField("round:")
      .appendField(new Blockly.FieldNumber(2000, 0), "calibrate_round");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("ตั้งค่าเซ็นเซอร์หน้า 16 ช่อง ผ่าน MUX CD74HC4067 | กำหนด Min (ค่าบนพื้น) / Max (ค่าบนเส้น) แต่ละช่อง | เลือกสีเส้น Black/White | ติ๊ก Calibrate เพื่อสอบเทียบอัตโนมัติ");
  }
};
Blockly.Blocks['PuppyBot_PID_setline_color_front'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("2.Front Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"],["White", "1"]]), "line_color");

    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("เลือกสีเส้นของ Front sensor | Black=เส้นดำบนพื้นขาว | White=เส้นขาวบนพื้นดำ");
  }
};
Blockly.Blocks['PuppyBot_PID_setmode_sensor'] = {
  init: function() {
    this.appendDummyInput('HEADER_MUX_F')
      .appendField("LineSonic SetPIN Front 8 sensor");
    this.appendDummyInput('HEADER_MUX_F2')
      .appendField("Out:44 S1:8 S2:10 S3:12");
    for (var i = 0; i < 8; i++) {
      this.appendDummyInput('SENSOR_MF' + i)
        .appendField('Sensor ' + i + ' Min:')
        .appendField(new Blockly.FieldNumber(0, 0, 4095), 'MIN_MF' + i)
        .appendField('Max:')
        .appendField(new Blockly.FieldNumber(1023, 0, 4095), 'MAX_MF' + i);
    }
    this.appendDummyInput('LINE_COLOR_MF')
      .appendField("Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"], ["White", "1"]]), "line_color_mf");
    this.appendDummyInput('CALIBRATE_MF')
      .appendField("Calibrate")
      .appendField(new Blockly.FieldCheckbox('FALSE'), "use_calibrate_mf")
      .appendField("round:")
      .appendField(new Blockly.FieldNumber(2000, 0), "calibrate_round_mf");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("ตั้งค่าเซ็นเซอร์หน้า 8 ช่อง ผ่าน MUX | กำหนดค่า Min/Max แต่ละช่อง | เลือกสีเส้น และ Calibrate");
  }
};
Blockly.Blocks['PuppyGathering_print_sensor_normal'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Front Sensor read (Normal) Display");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("แสดงค่าดิบเซ็นเซอร์หน้าบน OLED ใช้ดูค่าเพื่อกำหนด Min/Max ก่อน Calibrate");
  }
};
Blockly.Blocks['PuppyGathering_print_sensor_mux'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("LineSonic 8 Sensor(Front/Back) Display");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("แสดงค่าเซ็นเซอร์หน้าและหลัง (รวม 16 ช่อง) บน OLED สำหรับตรวจสอบ");
  }
};
Blockly.Blocks['PuppyGathering_mux16_display'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("LineSonic 16 Sensor Display")
      .appendField(new Blockly.FieldDropdown([["Front","F"],["Back","B"]]), "side");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("แสดงค่าเซ็นเซอร์ 16 ช่อง (Front หรือ Back) บน OLED | กด SW1 ค้างไว้เพื่อดูค่า ใช้สำหรับตรวจสอบ Calibrate");
  }
};
Blockly.Blocks['PuppyGathering_debug_readline'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Debug PID readline Display")
      .appendField(new Blockly.FieldDropdown([["Front","F"],["Back","B"]]), "Sensor")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "LineColor")
      .appendField("Calibrate:")
      .appendField(new Blockly.FieldNumber(500, 0, 60000), "CalibMs")
      .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("กด SW1 ค้างเพื่อดูกราฟ readline บน OLED | ปัดเซ็นเซอร์ข้ามเส้นหลายครั้งระหว่าง Calibrate เพื่อกำหนดค่า Min/Max");
  }
};
Blockly.Blocks['PID_readLine'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Front_PID_readLine");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(330);
 this.setTooltip("อ่านค่าตำแหน่งเส้น (Front) ค่า 0-700 (8ch) หรือ 0-1500 (16ch) | กึ่งกลาง=อยู่บนเส้นพอดี | ใช้คู่กับ PD control");
 this.setHelpUrl("");
  }
};
Blockly.Blocks['PID_readSumSensor'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Front_PID_readSumSensor");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(330);
 this.setTooltip("อ่านค่าผลรวมเซ็นเซอร์หน้าทั้งหมด | ค่ามาก=เห็นเส้นชัด | ใช้ตรวจสอบตำแหน่งทางแยกหรือเส้นหนา");
 this.setHelpUrl("");
  }
};
Blockly.Blocks['PuppyBot_PID_setMin'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("3.Front_setMin");
    this.appendValueInput("S0")
      .setCheck("Number")
      .appendField("S0");
    this.appendValueInput("S1")
      .setCheck("Number")
      .appendField("S1");
    this.appendValueInput("S2")
      .setCheck("Number")
      .appendField("S2");
    this.appendValueInput("S3")
      .setCheck("Number")
      .appendField("S3");
    this.appendValueInput("S4")
      .setCheck("Number")
      .appendField("S4");
    this.appendValueInput("S5")
      .setCheck("Number")
      .appendField("S5");
    this.appendValueInput("S6")
      .setCheck("Number")
      .appendField("S6");
    this.appendValueInput("S7")
      .setCheck("Number")
      .appendField("S7");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("กำหนดค่า Min ของเซ็นเซอร์หน้า S0-S7 (ค่าที่วัดขณะเซ็นเซอร์อยู่บนพื้น) ใช้คู่กับ setMax");
  }
};
Blockly.Blocks['PuppyBot_PID_setMax'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("3.Front_setMax");
    this.appendValueInput("S0")
      .setCheck("Number")
      .appendField("S0");
    this.appendValueInput("S1")
      .setCheck("Number")
      .appendField("S1");
    this.appendValueInput("S2")
      .setCheck("Number")
      .appendField("S2");
    this.appendValueInput("S3")
      .setCheck("Number")
      .appendField("S3");
    this.appendValueInput("S4")
      .setCheck("Number")
      .appendField("S4");
    this.appendValueInput("S5")
      .setCheck("Number")
      .appendField("S5");
    this.appendValueInput("S6")
      .setCheck("Number")
      .appendField("S6");
    this.appendValueInput("S7")
      .setCheck("Number")
      .appendField("S7");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("กำหนดค่า Max ของเซ็นเซอร์หน้า S0-S7 (ค่าที่วัดขณะเซ็นเซอร์อยู่บนเส้น) ใช้คู่กับ setMin");
  }
};
Blockly.Blocks['PuppyBot_Run_PID'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Front_Run_PD_Speed:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย PD ตลอดเวลา (ใช้ใน loop) | KP=ความไวเลี้ยว KD=ลดการสั่น | เริ่มต้น KP=0.2-0.5 | Black/White=เลือกสีเส้น");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_until_frontSensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Front_Run_PD_Speed:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.appendValueInput("sumSensor")
      .setCheck("Number")
      .appendField("Check sumSensor:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย PD จนกว่า sumSensor ≥ ค่าที่กำหนด (ตรวจพบทางแยก/เส้นหนา) แล้วหยุด");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_ramp'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed_start")
      .setCheck("Number")
      .appendField("Front_Run_PD_Ramp Speed:");
    this.appendValueInput("speed_max")
      .setCheck("Number")
      .appendField("Max:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้า เร่งความเร็วจากค่าต้น→Max ใน Time(ms) แล้วหยุด | เหมาะสำหรับออกตัวนุ่มนวลไม่ให้หลุดเส้น");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_timer'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Front_Run_PD_Timer Speed:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย PD เป็นเวลา Time(ms) แล้วหยุด");
  }
};

Blockly.Blocks['set_calibrate_Front_sensor'] = {
  init: function() {
    this.appendValueInput("Round")
      .setCheck("Number")
      .appendField("3.Calibrate Front Sensor");
    this.appendDummyInput()
      .appendField("round");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Calibrate เซ็นเซอร์หน้าอัตโนมัติ กำหนดจำนวนรอบ | ปัดเซ็นเซอร์ข้ามเส้นหลายครั้งระหว่าง Calibrate เพื่อให้ได้ค่า Min/Max");
  }
};
Blockly.Blocks['set_Sensitive_Front_sensor'] = {
  init: function() {
    this.appendValueInput("Sensitive")
      .setCheck("Number")
      .appendField("5.set Sensitive Front sensor");
    this.appendDummyInput()
      .appendField("%");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("ตั้งความไวเซ็นเซอร์หน้า (%) ค่าน้อย=ไวต่อเส้นมาก ปรับเมื่อสภาพแสงเปลี่ยนหรือค่า Calibrate ไม่สมดุล");
  }
};
Blockly.Blocks['Read_Status_Front_Sensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["S0", "0"],["S1", "1"],["S2", "2"],["S3", "3"],["S4", "4"],["S5", "5"],["S6", "6"],["S7", "7"],["S8", "8"],["S9", "9"]]), "Sensor_Pin");
    this.appendDummyInput()
      .appendField("is detect:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"],["White", "1"]]), "line_color");
    
    this.setInputsInline(true);
    //this.setOutput(true, "Number,boolen");
    this.setOutput(true);
    this.setColour(330);
    this.setTooltip("ตรวจสอบว่าเซ็นเซอร์หน้าช่องที่เลือก (S0-S9) เห็นเส้นหรือไม่ คืนค่า True/False | เลือกสีเส้นให้ตรงกับ setPIN");
  }
};
Blockly.Blocks['Read_Ref_Front_Sensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Ref Front sensor:")
      .appendField(new Blockly.FieldDropdown([["S0", "0"],["S1", "1"],["S2", "2"],["S3", "3"],["S4", "4"],["S5", "5"],["S6", "6"],["S7", "7"],["S8", "8"],["S9", "9"]]), "Sensor_Pin");

    this.setInputsInline(true);
    this.setOutput(true, "Number");
    this.setColour(330);
    this.setTooltip("อ่านค่ากลาง (Min+Max)/2 ของเซ็นเซอร์หน้า ใช้ตรวจสอบว่าค่า Calibrate ถูกต้องหรือไม่");
  }
};



Blockly.Blocks['Run_following_of_line_B'] = {
  init: function() {
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("speed for line following");
    this.appendDummyInput()
      .appendField("%");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("");
  }
};
Blockly.Blocks['PuppyBot_PID_setPin16_B'] = {
  init: function() {
    this.appendDummyInput('HEADER_B16')
      .appendField("LineSonic SetPIN Back 16 sensors");
    this.appendDummyInput('HEADER_B16_PINS')
      .appendField("Out:46 S0:9 S1:11 S2:13 S3:47");
    for (var i = 0; i < 16; i++) {
      this.appendDummyInput('SENSOR_B' + i)
        .appendField('Sensor ' + i + ' Min:')
        .appendField(new Blockly.FieldNumber(0, 0, 4095), 'MIN_B' + i)
        .appendField('Max:')
        .appendField(new Blockly.FieldNumber(1023, 0, 4095), 'MAX_B' + i);
    }
    this.appendDummyInput('LINE_COLOR_B16')
      .appendField("Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"], ["White", "1"]]), "line_color_b16");
    this.appendDummyInput('CALIBRATE_B16')
      .appendField("Calibrate")
      .appendField(new Blockly.FieldCheckbox('FALSE'), "use_calibrate_b16")
      .appendField("round:")
      .appendField(new Blockly.FieldNumber(2000, 0), "calibrate_round_b16");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("ตั้งค่าเซ็นเซอร์หลัง 16 ช่อง ผ่าน MUX CD74HC4067 | กำหนด Min (ค่าบนพื้น) / Max (ค่าบนเส้น) แต่ละช่อง | เลือกสีเส้น และ Calibrate อัตโนมัติ");
  }
};
Blockly.Blocks['PuppyBot_PID_setPin_B'] = {
  init: function() {
    this.numSensors_ = 0;
    this.appendDummyInput('HEADER_B')
      .appendField("1.Back_setPin:")
      .appendField(new Blockly.FieldDropdown(
        [["8 sensors", "8"], ["16 sensors", "16"]],
        function(value) {
          var block = this.sourceBlock_;
          if (block) block.updateShape_(parseInt(value));
          return value;
        }
      ), "numSensor");
    this.updateShape_(8);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("ตั้งค่าเซ็นเซอร์หลัง (8 หรือ 16 ช่อง) | กำหนดค่า Min/Max แต่ละช่อง | เลือกสีเส้น Black/White | ติ๊ก Calibrate เพื่อสอบเทียบอัตโนมัติ");
  },
  updateShape_: function(count) {
    var hasFooter = !!this.getInput('LINE_COLOR_B');
    var savedColor = '0', savedCheck = 'FALSE', savedRound = '2000';
    if (hasFooter) {
      savedColor = this.getFieldValue('line_color_b') || '0';
      savedCheck = this.getFieldValue('use_calibrate_b') || 'FALSE';
      savedRound = this.getFieldValue('calibrate_round_b') || '2000';
      this.removeInput('LINE_COLOR_B');
      this.removeInput('CALIBRATE_B');
    }
    for (var i = count; i < this.numSensors_; i++) {
      this.removeInput('SENSOR_B' + i);
    }
    for (var i = this.numSensors_; i < count; i++) {
      this.appendDummyInput('SENSOR_B' + i)
        .appendField('Sensor ' + i + ' Min:')
        .appendField(new Blockly.FieldNumber(0, 0, 4095), 'MIN_B' + i)
        .appendField('Max:')
        .appendField(new Blockly.FieldNumber(1023, 0, 4095), 'MAX_B' + i);
    }
    this.numSensors_ = count;
    this.appendDummyInput('LINE_COLOR_B')
      .appendField("2.Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"], ["White", "1"]]), "line_color_b");
    this.appendDummyInput('CALIBRATE_B')
      .appendField("3.Calibrate")
      .appendField(new Blockly.FieldCheckbox('FALSE'), "use_calibrate_b")
      .appendField("round:")
      .appendField(new Blockly.FieldNumber(2000, 0), "calibrate_round_b");
    if (hasFooter) {
      this.setFieldValue(savedColor, 'line_color_b');
      this.setFieldValue(savedCheck, 'use_calibrate_b');
      this.setFieldValue(savedRound, 'calibrate_round_b');
    }
  }
};
Blockly.Blocks['PuppyBot_PID_setline_color_Black'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("2.Black Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"],["White", "1"]]), "line_color");

    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("เลือกสีเส้นของ Back sensor | Black=เส้นดำบนพื้นขาว | White=เส้นขาวบนพื้นดำ");
  }
};
Blockly.Blocks['PuppyBot_PID_setmode_sensor_B'] = {
  init: function() {
    this.appendDummyInput('HEADER_MUX_B')
      .appendField("LineSonic SetPIN Back 8 sensor");
    this.appendDummyInput('HEADER_MUX_B2')
      .appendField("Out:44 S1:8 S2:10 S3:12");
    for (var i = 0; i < 8; i++) {
      this.appendDummyInput('SENSOR_MB' + i)
        .appendField('Sensor ' + i + ' Min:')
        .appendField(new Blockly.FieldNumber(0, 0, 4095), 'MIN_MB' + i)
        .appendField('Max:')
        .appendField(new Blockly.FieldNumber(1023, 0, 4095), 'MAX_MB' + i);
    }
    this.appendDummyInput('LINE_COLOR_MB')
      .appendField("Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"], ["White", "1"]]), "line_color_mb");
    this.appendDummyInput('CALIBRATE_MB')
      .appendField("Calibrate")
      .appendField(new Blockly.FieldCheckbox('FALSE'), "use_calibrate_mb")
      .appendField("round:")
      .appendField(new Blockly.FieldNumber(2000, 0), "calibrate_round_mb");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("ตั้งค่าเซ็นเซอร์หลัง 8 ช่อง ผ่าน MUX | กำหนดค่า Min/Max แต่ละช่อง | เลือกสีเส้น และ Calibrate");
  }
};

Blockly.Blocks['PID_readLine_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Back_PID_readLine");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(280);
 this.setTooltip("อ่านค่าตำแหน่งเส้น (Back) ค่า 0-700 (8ch) หรือ 0-1500 (16ch) | กึ่งกลาง=อยู่บนเส้นพอดี | ใช้คู่กับ PD control");
 this.setHelpUrl("");
  }
};


Blockly.Blocks['PuppyBot_PID_setMin_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("3.Back_setMin");
    this.appendValueInput("S0")
      .setCheck("Number")
      .appendField("SB0");
    this.appendValueInput("S1")
      .setCheck("Number")
      .appendField("SB1");
    this.appendValueInput("S2")
      .setCheck("Number")
      .appendField("SB2");
    this.appendValueInput("S3")
      .setCheck("Number")
      .appendField("SB3");
    this.appendValueInput("S4")
      .setCheck("Number")
      .appendField("SB4");
    this.appendValueInput("S5")
      .setCheck("Number")
      .appendField("SB5");
    this.appendValueInput("S6")
      .setCheck("Number")
      .appendField("SB6");
    this.appendValueInput("S7")
      .setCheck("Number")
      .appendField("SB7");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("กำหนดค่า Min ของเซ็นเซอร์หลัง SB0-SB7 (ค่าที่วัดขณะเซ็นเซอร์อยู่บนพื้น) ใช้คู่กับ setMax");
  }
};
Blockly.Blocks['PuppyBot_PID_setMax_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("3.Back_setMax");
    this.appendValueInput("S0")
      .setCheck("Number")
      .appendField("SB0");
    this.appendValueInput("S1")
      .setCheck("Number")
      .appendField("SB1");
    this.appendValueInput("S2")
      .setCheck("Number")
      .appendField("SB2");
    this.appendValueInput("S3")
      .setCheck("Number")
      .appendField("SB3");
    this.appendValueInput("S4")
      .setCheck("Number")
      .appendField("SB4");
    this.appendValueInput("S5")
      .setCheck("Number")
      .appendField("SB5");
    this.appendValueInput("S6")
      .setCheck("Number")
      .appendField("SB6");
    this.appendValueInput("S7")
      .setCheck("Number")
      .appendField("SB7");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("กำหนดค่า Max ของเซ็นเซอร์หลัง SB0-SB7 (ค่าที่วัดขณะเซ็นเซอร์อยู่บนเส้น) ใช้คู่กับ setMin");
  }
};
Blockly.Blocks['PuppyBot_Run_PID_B'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Back_Run_PD_Speed:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลังด้วย PD ตลอดเวลา (ใช้ใน loop) | KP=ความไวเลี้ยว KD=ลดการสั่น | Black/White=เลือกสีเส้น");
  }
};
Blockly.Blocks['PuppyBot_Run_PID_B_until_backSensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Back_Run_PD_Speed:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.appendValueInput("sumSensor")
      .setCheck("Number")
      .appendField("Check sumSensor:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลังด้วย PD จนกว่า sumSensor_B ≥ ค่าที่กำหนด (ตรวจพบทางแยก/เส้นหนา) แล้วหยุด");
  }
};
Blockly.Blocks['PuppyBot_Run_PID_B_ramp'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed_start")
      .setCheck("Number")
      .appendField("Back_Run_PD_Ramp Speed:");
    this.appendValueInput("speed_max")
      .setCheck("Number")
      .appendField("Max:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหลัง เร่งความเร็วจากค่าต้น→Max ใน Time(ms) แล้วหยุด | เหมาะสำหรับออกตัวนุ่มนวล");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_B_timer'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Back_Run_PD_Timer Speed:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหลังด้วย PD เป็นเวลา Time(ms) แล้วหยุด");
  }
};

Blockly.Blocks['set_calibrate_Back_sensor'] = {
  init: function() {
    this.appendValueInput("Round")
      .setCheck("Number")
      .appendField("3.Calibrate Back Sensor");
    this.appendDummyInput()
      .appendField("round");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("Calibrate เซ็นเซอร์หลังอัตโนมัติ กำหนดจำนวนรอบ | ปัดเซ็นเซอร์ข้ามเส้นหลายครั้งระหว่าง Calibrate เพื่อให้ได้ค่า Min/Max");
  }
};
Blockly.Blocks['set_Sensitive_Back_sensor'] = {
  init: function() {
    this.appendValueInput("Sensitive")
      .setCheck("Number")
      .appendField("set Sensitive Back sensor");
    this.appendDummyInput()
      .appendField("%");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("ตั้งความไวเซ็นเซอร์หลัง (%) ค่าน้อย=ไวต่อเส้นมาก ปรับเมื่อสภาพแสงเปลี่ยนหรือค่า Calibrate ไม่สมดุล");
  }
};

Blockly.Blocks['Read_Status_Back_Sensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["SB0", "0"],["SB1", "1"],["SB2", "2"],["SB3", "3"],["SB4", "4"],["SB5", "5"],["SB6", "6"],["SB7", "7"],["SB8", "8"],["SB9", "9"]]), "Sensor_Pin");
    this.appendDummyInput()
      .appendField("is detect:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"],["White", "1"]]), "line_color");
    
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(280);
    this.setTooltip("ตรวจสอบว่าเซ็นเซอร์หลังช่องที่เลือก (SB0-SB9) เห็นเส้นหรือไม่ คืนค่า True/False");
  }
};
Blockly.Blocks['Read_Ref_Back_Sensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Ref Back sensor:")
      .appendField(new Blockly.FieldDropdown([["SB0", "0"],["SB1", "1"],["SB2", "2"],["SB3", "3"],["SB4", "4"],["SB5", "5"],["SB6", "6"],["SB7", "7"],["SB8", "8"],["SB9", "9"]]), "Sensor_Pin");

    this.setInputsInline(true);
    this.setOutput(true, "Number");
    this.setColour(280);
    this.setTooltip("อ่านค่ากลาง (Min+Max)/2 ของเซ็นเซอร์หลัง ใช้ตรวจสอบว่าค่า Calibrate ถูกต้องหรือไม่");
  }
};
Blockly.Blocks['PID_readSumSensor_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Back_PID_readSumSensor");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(280);
 this.setTooltip("อ่านค่าผลรวมเซ็นเซอร์หลังทั้งหมด | ค่ามาก=เห็นเส้นชัด | ใช้ตรวจสอบทางแยกหรือเส้นหนา");
 this.setHelpUrl("");
  }
};






Blockly.Blocks['EditTextCode'] = {
  init: function() {
    this.appendValueInput("Text")
      .appendField("custom code:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("");
  }
};
Blockly.Blocks['BlockComment'] = {
  init: function() {
    this.appendValueInput("Text")
      .appendField("Comment:");
    this.setInputsInline(false);
    this.setPreviousStatement(false, null);
    this.setNextStatement(false, null);
    this.setColour(180);
    this.setTooltip("");
  }
};

Blockly.Blocks["basic_forever_timeout"] = {
  init: function() {
    // this.appendDummyInput()
    //   .appendField('Forever');
    this.appendValueInput("timer")
      .appendField("Forever timeout:");
    this.appendDummyInput()
        .appendField("ms  do");
      
    // this.appendDummyInput()
    //   .appendField("do");
    this.appendStatementInput('HANDLER');
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour('#1DC020');
    this.setTooltip("");
    this.setHelpUrl("");
  }
};
Blockly.Blocks["basic_forever_count"] = {
  init: function() {
    // this.appendDummyInput()
    //   .appendField('Forever');
    this.appendValueInput("timer")
      .appendField("Repeat :");
    this.appendDummyInput()
        .appendField("time");
      
    // this.appendDummyInput()
    //   .appendField("do");
    this.appendStatementInput('HANDLER');
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour('#1DC020');
    this.setTooltip("");
    this.setHelpUrl("");
  }
};

// Blockly.Blocks[''] = {
//   init: function() {
//     this.appendValueInput("Text")
//       .appendField("Comment:");
//     this.setInputsInline(false);
//     this.setPreviousStatement(false, null);
//     this.setNextStatement(false, null);
//     this.setColour(180);
//     this.setTooltip("");
//   }
// };

//เพิ่มใหม่ 17/09/2025

Blockly.Blocks['PuppyBot_Run_PID_gap'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Front_Run_PD_Gap Speed:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("gap_time")
      .setCheck("Number")
      .appendField("GapTime(ms):");
    this.appendValueInput("sum_threshold")
      .setCheck("Number")
      .appendField("SumMin:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้า ข้ามช่องว่างอัตโนมัติ | ถ้า sumSensor < SumMin เกิน GapTime(ms) ถือว่าหมดเส้น แล้วหยุด | Time(ms)=เวลารวมทั้งหมด");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_B_gap'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Back_Run_PD_Gap Speed:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("gap_time")
      .setCheck("Number")
      .appendField("GapTime(ms):");
    this.appendValueInput("sum_threshold")
      .setCheck("Number")
      .appendField("SumMin:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลัง ข้ามช่องว่างอัตโนมัติ | ถ้า sumSensor_B < SumMin เกิน GapTime(ms) ถือว่าหมดเส้น แล้วหยุด | Time(ms)=เวลารวม");
  }
};

Blockly.Blocks['PuppyBot_spin_find_line'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("SpinFindLine:")
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Left", "L"],["Right", "R"]]), "Dir")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Speed:");
    this.appendValueInput("sum_min")
      .setCheck("Number")
      .appendField("SumMin:");
    this.appendValueInput("timeout")
      .setCheck("Number")
      .appendField("Timeout(ms):");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("หมุนหาเส้น (Front) ซ้ายหรือขวา จนกว่า sumSensor ≥ SumMin หรือหมดเวลา Timeout(ms) แล้วหยุด | ใช้หลังหุ่นหลุดเส้น");
  }
};

Blockly.Blocks['PuppyBot_spin_find_line_B'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("SpinFindLine_B:")
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["Left", "L"],["Right", "R"]]), "Dir")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Speed:");
    this.appendValueInput("sum_min")
      .setCheck("Number")
      .appendField("SumMin:");
    this.appendValueInput("timeout")
      .setCheck("Number")
      .appendField("Timeout(ms):");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("หมุนหาเส้น (Back) ซ้ายหรือขวา จนกว่า sumSensor_B ≥ SumMin หรือหมดเวลา Timeout(ms) แล้วหยุด | ใช้หลังหุ่นหลุดเส้น");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_cross'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Front_Run_PD_Cross Speed:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.appendValueInput("sum_min")
      .setCheck("Number")
      .appendField("SumMin:");
    this.appendValueInput("cross_count")
      .setCheck("Number")
      .appendField("Crosses:");
    this.appendValueInput("stop_delay")
      .setCheck("Number")
      .appendField("StopDelay(ms):");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้า นับทางแยก Crosses ครั้ง (sumSensor ≥ SumMin) แล้วหยุด StopDelay(ms) | ใช้นับทางแยกในสนาม");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_B_cross'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Back_Run_PD_Cross Speed:");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.appendValueInput("sum_min")
      .setCheck("Number")
      .appendField("SumMin:");
    this.appendValueInput("cross_count")
      .setCheck("Number")
      .appendField("Crosses:");
    this.appendValueInput("stop_delay")
      .setCheck("Number")
      .appendField("StopDelay(ms):");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลัง นับทางแยก Crosses ครั้ง (sumSensor_B ≥ SumMin) แล้วหยุด StopDelay(ms)");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_adaptive'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed_min")
      .setCheck("Number")
      .appendField("Front_Run_PD_Adaptive Min:");
    this.appendValueInput("speed_max")
      .setCheck("Number")
      .appendField("Max:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้าแบบ Adaptive ปรับความเร็วอัตโนมัติ | เร็วเมื่อเส้นตรง (readline≈0), ช้าเมื่อโค้ง | Min-Max=ช่วงความเร็ว | Time(ms)=เวลา");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_B_adaptive'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField(new Blockly.FieldDropdown([["Black","0"],["White","1"]]), "line_color");
    this.appendValueInput("speed_min")
      .setCheck("Number")
      .appendField("Back_Run_PD_Adaptive Min:");
    this.appendValueInput("speed_max")
      .setCheck("Number")
      .appendField("Max:");
    this.appendValueInput("duration")
      .setCheck("Number")
      .appendField("Time(ms):");
    this.appendValueInput("KP")
      .setCheck("Number")
      .appendField("KP:");
    this.appendValueInput("KD")
      .setCheck("Number")
      .appendField("KD:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลังแบบ Adaptive ปรับความเร็วอัตโนมัติ | เร็วเมื่อเส้นตรง (readline_B≈0), ช้าเมื่อโค้ง | Min-Max=ช่วงความเร็ว | Time(ms)=เวลา");
  }
};

Blockly.Blocks['PuppyBot_Run_MPC'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("MPC Line Follow (Front)")
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor");
    this.appendDummyInput()
      .appendField("Mode:")
      .appendField(new Blockly.FieldDropdown([
        ["เส้นตรง","straight"],
        ["ทั่วไป","general"],
        ["โค้ง","curve"]
      ]), "Mode");
    this.appendDummyInput()
      .appendField("Correction:")
      .appendField(new Blockly.FieldNumber(5, 0.1, 10, 0.1), "Correction")
      .appendField("  Damping:")
      .appendField(new Blockly.FieldNumber(5, 0.1, 10, 0.1), "Damping");
    this.appendValueInput("speed").setCheck("Number").appendField("Speed:");
    this.appendValueInput("duration").setCheck("Number").appendField("Duration(ms):");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย MPC (ควบคุมล่วงหน้า) | Mode: เส้นตรง=นุ่มนวล, ทั่วไป=สมดุล, โค้ง=ตอบสนองเร็ว | Correction=แรงแก้ไข, Damping=ลดการสั่น");
  }
};

Blockly.Blocks['PuppyBot_Run_MPC_Gap'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("MPC+AutoSpin (Front)")
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor");
    this.appendDummyInput()
      .appendField("Mode:")
      .appendField(new Blockly.FieldDropdown([
        ["เส้นตรง","straight"],
        ["ทั่วไป","general"],
        ["โค้ง","curve"]
      ]), "Mode");
    this.appendDummyInput()
      .appendField("Correction:")
      .appendField(new Blockly.FieldNumber(7, 0.1, 10, 0.1), "Correction")
      .appendField("  Damping:")
      .appendField(new Blockly.FieldNumber(5, 0.1, 10, 0.1), "Damping");
    this.appendValueInput("speed").setCheck("Number").appendField("Speed:");
    this.appendValueInput("spin_speed").setCheck("Number").appendField("SpinSpeed:");
    this.appendValueInput("duration").setCheck("Number").appendField("Duration(ms):");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย MPC + หาเส้นใหม่อัตโนมัติ (AutoSpin) เมื่อหลุดเส้น | SpinSpeed=ความเร็วหมุนหาเส้น | Mode: เส้นตรง=นุ่มนวล, โค้ง=ตอบสนองเร็ว");
  }
};

Blockly.Blocks['PuppyBot_Run_Fuzzy'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Fuzzy Line Follow (Front)")
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "Driver")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor");
    this.appendDummyInput()
      .appendField("Dir:")
      .appendField(new Blockly.FieldDropdown([["ปกติ","1"],["กลับด้าน","-1"]]), "Dir");
    this.appendDummyInput()
      .appendField("Aggression:")
      .appendField(new Blockly.FieldNumber(5, 1, 10, 0.1), "Aggression");
    this.appendValueInput("speed").setCheck("Number").appendField("Speed:");
    this.appendValueInput("duration").setCheck("Number").appendField("Duration(ms):");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย Fuzzy Logic ควบคุมโค้งได้นุ่มนวล | Aggression=ความเด็ดขาดเลี้ยว (1-10) | Dir=กลับด้าน ถ้าหุ่นเลี้ยวออกผิดทาง | Time(ms)=เวลา");
  }
};

// PID follow line by encoder (2WD/4WD, Forward/Backward, Speed, KP, KD, Encoder input, Pulses)
Blockly.Blocks['PID_follow_line_by_encoder'] = {
  init: function() {
    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "DRIVE")
      .appendField("PID Line by Encoder");

    this.appendDummyInput()
      .appendField("Dir")
      .appendField(new Blockly.FieldDropdown([["Forward","FWD"],["Backward","BWD"]]), "DIR");

    this.appendValueInput("SPEED").setCheck("Number").appendField("Speed");
    this.appendValueInput("KP").setCheck("Number").appendField("KP");
    this.appendValueInput("KD").setCheck("Number").appendField("KD");

    // ผู้ใช้ต้องเสียบบล็อก Read Pulse Encoder At …
    this.appendValueInput("ENC_CUR").setCheck("Number").appendField("Encoder");

    this.appendValueInput("PULSES").setCheck("Number").appendField("Pulses");

    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้าด้วย PD นับ Encoder ถึงจำนวน Pulses ที่กำหนด แล้วหยุด | ใช้ควบคุมระยะทางได้แม่นยำ");
  }
};

// PID follow line until cross (+)
Blockly.Blocks['PID_follow_line_cross'] = {
  init: function() {
    // แถวที่ 1
    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "DRIVE")
      .appendField("PIDlineCross+")
      .appendField("Dir")
      .appendField(new Blockly.FieldDropdown([["Forward","FWD"],["Backward","BWD"]]), "DIR")
      .appendField("Speed")
      .appendField(new Blockly.FieldNumber(40, 0), "SPEED")
      .appendField("KP")
      .appendField(new Blockly.FieldNumber(3, 0), "KP")
      .appendField("KD")
      .appendField(new Blockly.FieldNumber(0.25, 0), "KD");
    // แถวที่ 2
    this.appendDummyInput()
      .appendField("Check SumSensor")
      .appendField(new Blockly.FieldNumber(300, 0), "SUMSENSOR")
      .appendField("Crosses")
      .appendField(new Blockly.FieldNumber(1, 1), "CROSS_COUNT")
      .appendField("Extra pulses")
      .appendField(new Blockly.FieldNumber(100, 0), "EXTRA_PULSES")
      .appendField("Stop Delay(ms)")
      .appendField(new Blockly.FieldNumber(200, 0), "STOP_DELAY");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("วิ่งตามเส้นหน้า นับทางแยก (+) Crosses ครั้ง → วิ่งต่อ Extra pulses → หยุด และรอ Delay(ms) | ใช้หยุดหลังผ่านทางแยกได้แม่นยำ");
  }
};

Blockly.Blocks['PuppyBot_Calibrate_Print'] = {
  init: function() {
    this.appendValueInput("rounds")
      .setCheck("Number")
      .appendField("Calibrate & Print")
      .appendField(new Blockly.FieldDropdown([["Front","F"],["Back","B"],["Front&Back","FB"]]), "Side")
      .appendField(new Blockly.FieldDropdown([["8 sensors","8"],["16 sensors","16"]]), "NumSensor")
      .appendField("Rounds:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("คาลิเบทเซ็นเซอร์แล้ว Print ค่า Min/Max ออก Serial เพื่อให้ IDE อ่านและใส่ค่าในบล็อก SetPIN อัตโนมัติ\n⚠️ ต้องวางบล็อก SetPIN ไว้ก่อนบล็อกนี้เสมอ\n✅ ถูก: SetPIN Front → SetPIN Back → Calibrate&Print (FB)\n✅ สลับได้: SetPIN Back → SetPIN Front → Calibrate&Print (FB)");
  }
};

Blockly.Blocks['PuppyBot_PID_stop'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Stop Moving");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("หยุดมอเตอร์ทั้งหมด ao()");
  }
};

}
