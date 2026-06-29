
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
    this.appendDummyInput()
      .appendField("1.Front_setPin:")
      .appendField(new Blockly.FieldDropdown([["1", "1"],["2", "2"],["3", "3"],["4", "4"],["5", "5"],["6", "6"],["7", "7"],["8", "8"]]), "numSensor");
    this.appendDummyInput()
      .appendField("S0_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S0_Pin");
    this.appendDummyInput()
      .appendField("S1_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S1_Pin");
    this.appendDummyInput()
      .appendField("S2_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S2_Pin");
    this.appendDummyInput()
      .appendField("S3_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S3_Pin");
    this.appendDummyInput()
      .appendField("S4_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S4_Pin");
    this.appendDummyInput()
      .appendField("S5_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S5_Pin");
    this.appendDummyInput()
      .appendField("S6_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S6_Pin");
    this.appendDummyInput()
      .appendField("S7_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S7_Pin");
    
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Set pin PID");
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
    this.setTooltip("Set Line color");
  }
};
Blockly.Blocks['PuppyBot_PID_setmode_sensor'] = {
  init: function() {
    this.appendDummyInput('HEADER_MUX_F')
      .appendField("LineSonic SetPIN Front 8 Sensors");
    this.appendDummyInput('HEADER_MUX_F2')
      .appendField("Out:40 S0:41 S1:42 S2:43");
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
    this.setTooltip("ตั้งค่าเซ็นเซอร์หน้า 8 ช่อง | Out:40 S0:41 S1:42 S2:43 | กำหนดค่า Min/Max แต่ละช่อง | เลือกสีเส้น และ Calibrate");
  }
};
Blockly.Blocks['PID_readLine'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Front_PID_readLine");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(330);
 this.setTooltip("PID_readLine");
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
 this.setTooltip("PID_readSumSensor");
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
    this.setTooltip("Set pin PID");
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
    this.setTooltip("Set pin PID");
  }
};
Blockly.Blocks['PuppyBot_Run_PID'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("4.Front_Run_PD_Speed:");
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
    this.setTooltip("Rotate ro spin right a robot.");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_color'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["Front", "FRONT"],["Back", "BACK"]]), "SIDE")
      .appendField("Line color")
      .appendField(new Blockly.FieldDropdown([["Black", "0"],["White", "1"]]), "LINE_COLOR")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Run_PD_Speed:");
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
    this.setTooltip("Run PID with selectable line color (front/back).");
    this.updateColor_();
  },
  updateColor_: function() {
    var side = this.getFieldValue("SIDE");
    this.setColour(side === "BACK" ? 280 : 330);
  },
  onchange: function() {
    if (!this.workspace || this.isInFlyout) return;
    this.updateColor_();
  }
};

Blockly.Blocks['PuppyBot_Run_PID_until_frontSensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("4.Front_Run_PD_Speed:");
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
    this.setTooltip("Rotate ro spin right a robot.");
  }
};

Blockly.Blocks['PuppyBot_Run_PID_until_sensor_color'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["Front", "FRONT"],["Back", "BACK"]]), "SIDE")
      .appendField("Line color")
      .appendField(new Blockly.FieldDropdown([["Black", "0"],["White", "1"]]), "LINE_COLOR")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("Run_PD_Speed:");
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
    this.setTooltip("Run PID until sensor threshold with selectable line color (front/back).");
    this.updateColor_();
  },
  updateColor_: function() {
    var side = this.getFieldValue("SIDE");
    this.setColour(side === "BACK" ? 280 : 330);
  },
  onchange: function() {
    if (!this.workspace || this.isInFlyout) return;
    this.updateColor_();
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
    this.setTooltip("");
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
    this.setTooltip("");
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
    this.setTooltip("");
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
    this.setTooltip("");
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
Blockly.Blocks['PuppyBot_PID_setPin_B'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("1.Back_setPin:")
      .appendField(new Blockly.FieldDropdown([["1", "1"],["2", "2"],["3", "3"],["4", "4"],["5", "5"],["6", "6"],["7", "7"],["8", "8"]]), "numSensor");
    this.appendDummyInput()
      .appendField("SB0_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S0_Pin");
    this.appendDummyInput()
      .appendField("SB1_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S1_Pin");
    this.appendDummyInput()
      .appendField("SB2_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S2_Pin");
    this.appendDummyInput()
      .appendField("SB3_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S3_Pin");
    this.appendDummyInput()
      .appendField("SB4_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S4_Pin");
    this.appendDummyInput()
      .appendField("SB5_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S5_Pin");
    this.appendDummyInput()
      .appendField("SB6_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S6_Pin");
    this.appendDummyInput()
      .appendField("SB7_Pin")
      .appendField(new Blockly.FieldDropdown([["-", "19"],["A0", "0"],["A1", "1"],["A2", "2"],["A3", "3"],["A4", "4"],["A5", "5"],["A6", "6"],["A7", "7"],["A8", "8"],["A9", "9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "S7_Pin");
    
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(280);
    this.setTooltip("Set pin PID");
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
    this.setTooltip("Set line color");
  }
};
Blockly.Blocks['PuppyBot_PID_setmode_sensor_B'] = {
  init: function() {
    this.appendDummyInput('HEADER_MUX_B')
      .appendField("LineSonic SetPIN Back 8 Sensors");
    this.appendDummyInput('HEADER_MUX_B2')
      .appendField("Out:44 S0:45 S1:46 S2:47");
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
    this.setTooltip("ตั้งค่าเซ็นเซอร์หลัง 8 ช่อง | Out:44 S0:45 S1:46 S2:47 | กำหนดค่า Min/Max แต่ละช่อง | เลือกสีเส้น และ Calibrate");
  }
};

Blockly.Blocks['PID_readLine_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Back_PID_readLine");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(280);
 this.setTooltip("PID_readLine");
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
    this.setTooltip("Set pin PID");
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
    this.setTooltip("Set pin PID");
  }
};
Blockly.Blocks['PuppyBot_Run_PID_B'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("4.Back_Run_PD_Speed:");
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
    this.setTooltip("Rotate ro spin right a robot.");
  }
};
Blockly.Blocks['PuppyBot_Run_PID_B_until_backSensor'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("")
      .appendField(new Blockly.FieldDropdown([["2WD", "0"],["4WD", "1"]]), "Driver");
    this.appendValueInput("speed")
      .setCheck("Number")
      .appendField("4.Back_Run_PD_Speed:");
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
    this.setTooltip("Rotate ro spin right a robot.");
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
    this.setTooltip("");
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
    this.setTooltip("");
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
    this.setTooltip("");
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
    this.setTooltip("");
  }
};
Blockly.Blocks['PID_readSumSensor_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Back_PID_readSumSensor");
    this.setInputsInline(true);
    this.setOutput(true);
    this.setColour(280);
 this.setTooltip("PID_readSumSensor");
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
    this.appendDummyInput("TIMEOUT_ROW")
      .appendField("Timeout(ms 0=off)")
      .appendField(new Blockly.FieldNumber(0, 0), "TIMEOUT");

    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Follow line with PID until encoder reaches target pulses, then stop.");
    this.updateColor_();
  },
  updateColor_: function() {
    var dir = this.getFieldValue("DIR");
    this.setColour(dir === "BWD" ? 280 : 330);
  },
  onchange: function() {
    if (!this.workspace || this.isInFlyout) return;
    this.updateColor_();
  }
};

// PID follow line by encoder + save pulses
Blockly.Blocks['PID_follow_line_by_encoder_store'] = {
  init: function() {
    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "DRIVE")
      .appendField("PID Line by Encoder + save pulses");

    this.appendDummyInput()
      .appendField("Dir")
      .appendField(new Blockly.FieldDropdown([["Forward","FWD"],["Backward","BWD"]]), "DIR");

    this.appendValueInput("SPEED").setCheck("Number").appendField("Speed");
    this.appendValueInput("KP").setCheck("Number").appendField("KP");
    this.appendValueInput("KD").setCheck("Number").appendField("KD");

    this.appendValueInput("ENC_CUR").setCheck("Number").appendField("Encoder");
    this.appendValueInput("PULSES").setCheck("Number").appendField("Pulses");
    this.appendDummyInput()
      .appendField("Reset encoder before start")
      .appendField(new Blockly.FieldCheckbox("FALSE"), "RESET_ENC");
    this.appendDummyInput("TIMEOUT_ROW_STORE")
      .appendField("Timeout(ms 0=off)")
      .appendField(new Blockly.FieldNumber(0, 0), "TIMEOUT");
    this.appendDummyInput()
      .appendField("Store pulses to")
      .appendField(new Blockly.FieldVariable("pulses_log"), "VAR");

    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Follow line with PID until encoder reaches target pulses, then stop, save traveled pulses to a variable. Optional encoder reset and timeout.");
    this.updateColor_();
  },
  updateColor_: function() {
    var dir = this.getFieldValue("DIR");
    this.setColour(dir === "BWD" ? 280 : 330);
  },
  onchange: function() {
    if (!this.workspace || this.isInFlyout) return;
    this.updateColor_();
  }
};

// PID follow line until cross (+)
Blockly.Blocks['PID_follow_line_cross'] = {
  init: function() {
    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([["2WD","0"],["4WD","1"]]), "DRIVE")
      .appendField("PIDlineCross+");

    this.appendDummyInput()
      .appendField("Dir")
      .appendField(new Blockly.FieldDropdown([["Forward","FWD"],["Backward","BWD"]]), "DIR");

    this.appendValueInput("SPEED").setCheck("Number").appendField("Speed");
    this.appendValueInput("KP").setCheck("Number").appendField("KP");
    this.appendValueInput("KD").setCheck("Number").appendField("KD");

    this.appendValueInput("ENC_CUR").setCheck("Number").appendField("Read Encoder");
    this.appendValueInput("SUM_THRESHOLD").setCheck("Number").appendField("Sum >=");

    this.appendValueInput("CROSS_COUNT").setCheck("Number").appendField("Crosses");
    this.appendDummyInput()
      .appendField("Mode")
      .appendField(new Blockly.FieldDropdown([["Encoder pulses","ENC"],["Time (ms)","TIME"]]), "EXTRA_MODE");
    this.appendValueInput("EXTRA_PULSES").setCheck("Number").appendField("Move more after line (pulses/ms)");
    this.appendDummyInput()
      .appendField("Reset encoder before start")
      .appendField(new Blockly.FieldCheckbox("FALSE"), "RESET_ENC");

    this.appendDummyInput().appendField("Stop");
    this.appendValueInput("STOP_DELAY").setCheck("Number").appendField("Delay(ms)");
    this.appendDummyInput("TIMEOUT_ROW")
      .appendField("Timeout(ms 0=off)")
      .appendField(new Blockly.FieldNumber(0, 0), "TIMEOUT");

    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Follow line with PID until N crosses (+), then extra pulses, stop and delay. Optional encoder reset and timeout.");
    this.updateColor_();
  },
  updateColor_: function() {
    var dir = this.getFieldValue("DIR");
    this.setColour(dir === "BWD" ? 280 : 330);
  },
  onchange: function() {
    if (!this.workspace || this.isInFlyout) return;
    this.updateColor_();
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
    this.setTooltip("แสดงค่าเซ็นเซอร์ 16 ช่อง (Front หรือ Back) บน OLED | กด SW1 ค้างไว้เพื่อดูค่า");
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
    this.setTooltip("กด SW1 ค้างเพื่อดูกราฟ readline บน OLED | ปัดเซ็นเซอร์ข้ามเส้นหลายครั้งระหว่าง Calibrate");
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
    this.setTooltip("คาลิเบทเซ็นเซอร์แล้ว Print ค่า Min/Max ออก Serial");
  }
};

Blockly.Blocks['PuppyBot_PID_setPin16'] = {
  init: function() {
    this.appendDummyInput('HEADER_F16')
      .appendField("LineSonic SetPIN Front 16 sensors");
    this.appendDummyInput('HEADER_F16_PINS')
      .appendField("Out:40 S0:41 S1:42 S2:43 S3:44");
    for (var i = 0; i < 16; i++) {
      this.appendDummyInput('SENSOR_F' + i)
        .appendField('Sensor ' + i + ' Min:')
        .appendField(new Blockly.FieldNumber(0, 0, 4095), 'MIN_F' + i)
        .appendField('Max:')
        .appendField(new Blockly.FieldNumber(1023, 0, 4095), 'MAX_F' + i);
    }
    this.appendDummyInput('LINE_COLOR_F16')
      .appendField("Set line color:")
      .appendField(new Blockly.FieldDropdown([["Black", "0"], ["White", "1"]]), "line_color_f16");
    this.appendDummyInput('CALIBRATE_F16')
      .appendField("Calibrate")
      .appendField(new Blockly.FieldCheckbox('FALSE'), "use_calibrate_f16")
      .appendField("round:")
      .appendField(new Blockly.FieldNumber(2000, 0), "calibrate_round_f16");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("ตั้งค่าเซ็นเซอร์หน้า 16 ช่อง ผ่าน MUX CD74HC4067 | กำหนด Min/Max แต่ละช่อง");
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
    this.setTooltip("ตั้งค่าเซ็นเซอร์หลัง 16 ช่อง ผ่าน MUX CD74HC4067 | กำหนด Min/Max แต่ละช่อง");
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
    this.setTooltip("วิ่งตามเส้นหน้า เร่งความเร็วจากค่าต้น→Max ใน Time(ms) แล้วหยุด");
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
    this.setTooltip("วิ่งตามเส้นหน้า ข้ามช่องว่างอัตโนมัติ | ถ้า sumSensor < SumMin เกิน GapTime(ms) ถือว่าหมดเส้น แล้วหยุด");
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
    this.setTooltip("วิ่งตามเส้นหน้า นับทางแยก Crosses ครั้ง (sumSensor ≥ SumMin) แล้วหยุด StopDelay(ms)");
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
    this.setTooltip("วิ่งตามเส้นหน้าแบบ Adaptive ปรับความเร็วอัตโนมัติ | Min-Max=ช่วงความเร็ว | Time(ms)=เวลา");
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
    this.setTooltip("หมุนหาเส้น (Front) ซ้ายหรือขวา จนกว่า sumSensor ≥ SumMin หรือหมดเวลา Timeout(ms)");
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
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลัง เร่งความเร็วจากค่าต้น→Max ใน Time(ms) แล้วหยุด");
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
    this.setColour(280);
    this.setTooltip("วิ่งตามเส้นหลังด้วย PD เป็นเวลา Time(ms) แล้วหยุด");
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
    this.setTooltip("วิ่งตามเส้นหลัง ข้ามช่องว่างอัตโนมัติ | ถ้า sumSensor_B < SumMin เกิน GapTime(ms) ถือว่าหมดเส้น แล้วหยุด");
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
    this.setTooltip("วิ่งตามเส้นหลังแบบ Adaptive ปรับความเร็วอัตโนมัติ | Min-Max=ช่วงความเร็ว | Time(ms)=เวลา");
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
    this.setTooltip("หมุนหาเส้น (Back) ซ้ายหรือขวา จนกว่า sumSensor_B ≥ SumMin หรือหมดเวลา Timeout(ms)");
  }
};

}
