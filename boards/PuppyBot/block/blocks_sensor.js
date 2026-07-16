const dirIcon = Vue.prototype.$global.board.board_info.dir;
module.exports = function (Blockly) {
  'use strict';

  Blockly.Blocks['sw1_press'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("SW1_press");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Buzzer beep");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['sw1_press_one'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("SW1_press one sensor ");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Buzzer beep");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['button_1_status'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(new Blockly.FieldImage("/static/icons/sw12x12.png", 20, 20, "*"))
        .appendField("SW1(IO6) Status ");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("get SW1 pressed or not");
      this.setHelpUrl("");
    }
  };

  // Blockly.Blocks['Ultrasinoc_sensor'] = {
  //   init: function() {
  //     this.appendDummyInput()
  //         //.appendField(new Blockly.FieldImage("/static/icons/bmx055.png", 20, 20, "*"))
  //         .appendField("Read Distance");
  //     this.setInputsInline(true);
  //     this.setOutput(true, "Number");
  //     this.setColour(65);
  //  this.setTooltip("Read Distance");
  //  this.setHelpUrl("");
  //   }
  // };
  Blockly.Blocks['Light_Sensor'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Light sensor(ADC):")
        .appendField(new Blockly.FieldDropdown([["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"],
        ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]]), "pin");
      this.setOutput(true);
      this.setColour(65);
      this.setTooltip("read pos EncoderA Pin 26");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['INPUT_digital'] = {
    init: function () {
      // this.appendDummyInput()
      //     //.appendField(new Blockly.FieldImage("/static/icons/bmx055.png", 20, 20, "*"))
      //     .appendField("Read digital status");
      this.appendValueInput("pin")
        .appendField("Read digital status at");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Read digital status at");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks['Puppy_beep'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Buzzer beep");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Buzzer beep");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks['TCS_color_status'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("TCS_color at")
        .appendField(new Blockly.FieldDropdown([["R", "0"], ["G", "1"], ["B", "2"], ["colorTemp", "3"], ["lux", "4"]]), "_color");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("color");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks['Ultrasonic_sensor'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Ulrasonic Config Pin Echo")
        .appendField(new Blockly.FieldDropdown([["S1", "12"], ["S2", "13"], ["S3", "14"], ["S4", "15"],
        ["D1", "25"], ["D2", "27"], ["D3", "28"], ["D4", "29"]]), "pin_Echo");
      this.appendDummyInput()
        .appendField("Pin Trig")
        .appendField(new Blockly.FieldDropdown([["S2", "13"], ["S1", "12"], ["S3", "14"], ["S4", "15"],
        ["D1", "25"], ["D2", "27"], ["D3", "28"], ["D4", "29"]]), "pin_Trig");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("config pin for Ultrasonic");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks['TCS_color_status_B'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("TCS_color_2 at")
        .appendField(new Blockly.FieldDropdown([["R", "0"], ["G", "1"], ["B", "2"], ["colorTemp", "3"], ["lux", "4"]]), "_color");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("color");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_begin'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("IMU begin , calcGyroOffsets and setmode ")
        .appendField(new Blockly.FieldDropdown([["4WD", "0"], ["2WD", "1"]]), "Mode")
        .appendField("Encoder")
        .appendField(new Blockly.FieldDropdown([["Use", "1"], ["No", "0"]]), "ENC");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("IMU Init (optional encoder)");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_resetTo180'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Reset IMU To 180");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Reset IMU To 180");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_update'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Gyro update");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("IMU update");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_getData_Yaw'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("getYawData")
        .appendField(new Blockly.FieldDropdown([["getFixDirection", "3"], ["getCurrentYaw", "0"], ["getContinuousYaw", "1"], ["getOffsetYaw", "2"]]), "axis");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Get Data from IMU");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_getData'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("getData")
        .appendField(new Blockly.FieldDropdown([["getPitch", "0"], ["getRoll", "1"], ["getYaw", "2"]]), "axis");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Get Data from IMU");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_selectDirection'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("selectDirection")
        .appendField(new Blockly.FieldDropdown([["⬆ North", "0"], ["➡ East", "1"], ["⬇ South", "2"], ["⬅ West", "3"],
        ["⬋ SW", "4"], ["⬉ NW", "5"], ["⬈ NE", "6"], ["⬊ SE", "7"]]), "angle");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Select direction");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_TurnPID'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("")
        .appendField(new Blockly.FieldDropdown([["Spin", "0"], ["Turn", "1"]]), "condition");
      this.appendDummyInput()
        .appendField(" PID angle=");
      this.appendValueInput("S0")
        .setCheck("Number")
        .appendField("");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("Min speed=");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("Max speed=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("KD=");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("");
    }
  };
  Blockly.Blocks['IMU_TurnByDirection'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("")
        .appendField(new Blockly.FieldDropdown([["Spin", "0"], ["Turn", "1"]]), "condition")
        .appendField("to Direction=")
        .appendField(new Blockly.FieldDropdown([["⬆ turn_180", "0"], ["➡ turn_270", "1"], ["⬇ turn_390", "2"], ["⬅ turn_90", "3"],
        ["⬋ turn_45", "4"], ["⬉ turn_135", "5"], ["⬈ turn_225", "6"], ["⬊ turn_315", "7"]]), "direction");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Gyro update");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_TurnByAngle'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("")
        .appendField(new Blockly.FieldDropdown([["Spin", "0"], ["Turn", "1"]]), "condition")
        .appendField("By angle =")
        .appendField(new Blockly.FieldDropdown([["90", "0"], ["-90", "1"], ["180", "2"], ["-180", "3"], ["45", "4"], ["-45", "5"]]), "angle");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks['IMU_moveStraightPID'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("Move ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendValueInput("S0")
        .setCheck("Number")
        .appendField("Straight At Angle=");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("time=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("KI=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.appendDummyInput()
        .appendField("Slow before Stop")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("");
    }
  };
  Blockly.Blocks['IMU_set_dataFor_turnDirection'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Set Data for TurnDirection=");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("Angle Error = ");
      this.appendValueInput("S0")
        .setCheck("Number")
        .appendField("speed Min=");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("Max=");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KD=");

      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("");
    }
  };

  Blockly.Blocks['IMU_moveStraightDirection'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("Move ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendDummyInput()
        .appendField("At ")
        .appendField(new Blockly.FieldDropdown([["⬆ North", "0"], ["➡ East", "1"], ["⬇ South", "2"], ["⬅ West", "3"],
        ["⬋ SW", "4"], ["⬉ NW", "5"], ["⬈ NE", "6"], ["⬊ SE", "7"]]), "angle");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("time=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("KI=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.appendDummyInput()
        .appendField("Slow before Stop")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("");
    }
  };




  Blockly.Blocks['IMU_moveStraightPID_Encoder'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("Move Encoder ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendValueInput("S0")
        .setCheck("Number")
        .appendField("Straight At Angle=");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("Pulse=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("KI=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.appendDummyInput()
        .appendField("Slow before Stop")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(67);
      this.setTooltip("");
    }
  };
  Blockly.Blocks['IMU_moveStraightDirection_Encoder'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("Move Encoder ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendDummyInput()
        .appendField("At ")
        .appendField(new Blockly.FieldDropdown([["⬆ North", "0"], ["➡ East", "1"], ["⬇ South", "2"], ["⬅ West", "3"],
        ["⬋ SW", "4"], ["⬉ NW", "5"], ["⬈ NE", "6"], ["⬊ SE", "7"]]), "angle");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("Pulse=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("KI=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.appendDummyInput()
        .appendField("Slow before Stop")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(67);
      this.setTooltip("");
    }
  };

  Blockly.Blocks['IMU_moveStraightPID_step'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("Move  ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendValueInput("S0")
        .setCheck("Number")
        .appendField("At Angle=");

      this.appendValueInput("S2")
        .setCheck("Boolean")
        .appendField("until logic=");


      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(67);
      this.setTooltip("");
    }
  };
  Blockly.Blocks['IMU_moveStraightDirection_step'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("Move  ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendDummyInput()
        .appendField("At ")
        .appendField(new Blockly.FieldDropdown([["⬆ North", "0"], ["➡ East", "1"], ["⬇ South", "2"], ["⬅ West", "3"],
        ["⬋ SW", "4"], ["⬉ NW", "5"], ["⬈ NE", "6"], ["⬊ SE", "7"]]), "angle");
      this.appendValueInput("S2")
        .appendField("until logic=");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(67);
      this.setTooltip("");
    }
  };
  Blockly.Blocks['IMU_moveStraightDirection_noLoop'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("(Want loop) Move  ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendDummyInput()
        .appendField("At ")
        .appendField(new Blockly.FieldDropdown([["⬆ North", "0"], ["➡ East", "1"], ["⬇ South", "2"], ["⬅ West", "3"],
        ["⬋ SW", "4"], ["⬉ NW", "5"], ["⬈ NE", "6"], ["⬊ SE", "7"]]), "angle");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("speed=");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("KP=");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("KD=");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(200);
      this.setTooltip("");
    }
  };



  Blockly.Blocks['reset_Encoder'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("reset_Encoder to 0");
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("");
    }
  };
  Blockly.Blocks['read_Encoder'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("read_Encoder Pin D2 and D3");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("read_Encoder");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks["move_Go_Straight_Fix"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Move straight")
        .appendField(new Blockly.FieldDropdown([["Forward", "0"], ["Backward", "1"]]), "direction");
      this.appendDummyInput()
        .appendField("Angle =");
      this.appendValueInput("ANGLE")
        .setCheck("Number")
        .appendField("");
      this.appendDummyInput()
        .appendField("Distance source")
        .appendField(new Blockly.FieldDropdown([["Encoder pulses", "ENC"], ["Time (ms)", "TIME"]]), "RUNMODE");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("Speed (%) =");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("Target (pulses) =", "S2_LABEL");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("Kp =");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("Ki =");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("Kd =");
      this.appendDummyInput()
        .appendField("Slow before Stop")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(200);
      this.setTooltip(
        "วิ่งตรงด้วย PID ใช้ encoder + Gyro\n" +
        "• ใช้ Angle ที่ป้อนเป็นมุมเป้าหมาย\n" +
        "• Distance source: encoder pulses หรือเวลา (ms) ถ้าไม่มี encoder\n" +
        "• ต้องตั้ง encoder ผ่าน IMU_begin และอัปเดต Con_yaw_loop1 ในลูป"
      );
      this.setHelpUrl("");
      this.updateTargetLabel_();
    },
    updateTargetLabel_: function () {
      var runMode = this.getFieldValue("RUNMODE") || "ENC";
      var label = (runMode === "TIME") ? "Target (ms) =" : "Target (pulses) =";
      var field = this.getField("S2_LABEL");
      if (field) field.setValue(label);
      var color = (runMode === "TIME") ? 30 : 200;
      if (this.getColour() !== color) this.setColour(color);
    },
    onchange: function () {
      if (!this.workspace || this.isInFlyout) return;
      this.updateTargetLabel_();
    }
  };

  // Slide left/right for mecanum wheels (pulse or time)
  Blockly.Blocks["move_Slide_Fix"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Mecanum slide")
        .appendField(new Blockly.FieldDropdown([["Left", "0"], ["Right", "1"]]), "direction");
      this.appendValueInput("ANGLE")
        .setCheck("Number")
        .appendField("At angle =");
      this.appendDummyInput()
        .appendField("Distance source")
        .appendField(new Blockly.FieldDropdown([["Encoder pulses", "ENC"], ["Time (ms)", "TIME"]]), "RUNMODE");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("Speed (%) =");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("Target (pulses) =", "S2_LABEL");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("Kp =");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("Ki =");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("Kd =");
      this.appendDummyInput()
        .appendField("Slow before Stop")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(200);
      this.setTooltip("Mecanum slide with gyro PID; use target angle input.");
      this.setHelpUrl("");

      this.updateTargetLabel_();
    },
    updateTargetLabel_: function () {
      var runMode = this.getFieldValue("RUNMODE") || "ENC";
      var label = (runMode === "TIME") ? "Target (ms) =" : "Target (pulses) =";
      var field = this.getField("S2_LABEL");
      if (field) field.setValue(label);
      var color = (runMode === "TIME") ? 30 : 200;
      if (this.getColour() !== color) this.setColour(color);
    },
    onchange: function () {
      if (!this.workspace || this.isInFlyout) return;
      this.updateTargetLabel_();
    }
  };

  // (Want loop) Mecanum Slide Fix (loop only)
  Blockly.Blocks["move_Slide_Fix_LoopOnly"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("(Want loop) Mecanum slide (snap)")
        .appendField(new Blockly.FieldDropdown([["Left", "0"], ["Right", "1"]]), "direction");
      this.appendValueInput("ANGLE")
        .setCheck("Number")
        .appendField("At angle =");
      this.appendValueInput("S1")
        .setCheck("Number")
        .appendField("Speed (%) =");
      this.appendValueInput("S3")
        .setCheck("Number")
        .appendField("Kp =");
      this.appendValueInput("S4")
        .setCheck("Number")
        .appendField("Ki =");
      this.appendValueInput("S5")
        .setCheck("Number")
        .appendField("Kd =");
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(200);
      this.setTooltip("Loop-only mecanum slide PID; use target angle input.");
      this.setHelpUrl("");
    }
  };

  // (Want loop) Move Straight_Fix (no pulse / no slow stop) — ใช้ในลูปเท่านั้น
  Blockly.Blocks["move_Go_Straight_Fix_LoopOnly"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("(Want loop) Move")
        .appendField(new Blockly.FieldDropdown([["Forward", "0"], ["Backward", "1"]]), "direction");
      this.appendValueInput("ANGLE")
        .setCheck("Number")
        .appendField("Angle=");
      this.appendValueInput("S1").setCheck("Number").appendField("speed=");
      this.appendValueInput("S3").setCheck("Number").appendField("KP=");
      this.appendValueInput("S4").setCheck("Number").appendField("KI=");
      this.appendValueInput("S5").setCheck("Number").appendField("KD=");
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(200);
      this.setTooltip("ใช้ในลูปเท่านั้น (no pulse / no slow-stop)");
      this.setHelpUrl("");
    }
  };

  // Move straight with mode (loop only, log pulses)
  Blockly.Blocks['move_straight_mode'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("(Want loop) save enc");
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([["Forward", "0"], ["Backward", "1"]]), "DIR");
      this.appendValueInput("ANGLE").setCheck("Number")
        .appendField("At angle =");
      this.appendValueInput("SPEED").setCheck("Number")
        .appendField("Speed (%) =");
      this.appendValueInput("KP").setCheck("Number")
        .appendField("Kp =");
      this.appendValueInput("KD").setCheck("Number")
        .appendField("Kd =");
      this.appendDummyInput()
        .appendField("Store pulses to")
        .appendField(new Blockly.FieldVariable("enc_FWD"), "VAR");

      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(200);
      this.setTooltip("Loop-only straight PID (no pulses target). Use angle input; log encoder pulses to a variable.");
      this.setHelpUrl("");
    },
  };

  /* ===== Encoder Δ < target ?  (Boolean for loop conditions) ===== */
  if (typeof Blockly !== "undefined") {
    Blockly.Blocks["encoder_delta_lt_target"] = {
      init: function () {
        this.appendDummyInput().appendField("Encoder Δ < target ?");
        this.appendValueInput("CUR").setCheck("Number")
          .appendField("Current=")
        this.appendValueInput("BASE").setCheck("Number")
          .appendField("Offset Encoder=")
        this.appendValueInput("TARGET").setCheck("Number")
          .appendField("target pulses");
        this.appendDummyInput()
          .appendField("Absolute")
          .appendField(new Blockly.FieldCheckbox("TRUE"), "ABS");

        this.setInputsInline(true);
        this.setOutput(true, "Boolean");
        // โทนเหลือง (sensor-like); ปรับได้ตามธีม IDE ของคุณ
        this.setColour(120);
        this.setTooltip(
          "ให้ TRUE จนกว่า |current - base| จะถึง/เกิน target\n" +
          "• Absolute ✓ : ใช้ |Δ| (ครอบคลุมทั้งเดินหน้า/ถอยหลัง)\n" +
          "• Absolute ✗ : ใช้ Δ ทิศทางตามสัญญาณเอ็นโค้ดเดอร์"
        );
        this.setHelpUrl("");
      }
    };
  }



  /* ===== abs(x) block ===== */
  if (typeof Blockly !== "undefined") {
    Blockly.Blocks["kb_abs"] = {
      init: function () {
        this.appendDummyInput().appendField("abs");
        this.appendValueInput("X").setCheck("Number").appendField("(");
        this.appendDummyInput().appendField(")");
        this.setOutput(true, "Number");
        this.setColour(230); // โทนคณิตศาสตร์
        this.setTooltip("ค่าสัมบูรณ์ของจำนวน |x|");
        this.setHelpUrl("");
      },
    };
  };


  // === Knob Menu (N programs, dynamic inputs) ===
  Blockly.Blocks['knob_menu_n'] = {
    init: function () {
      // เก็บค่า N ไว้ในบล็อก (ใช้ใน mutation)
      this.programCount_ = 1;

      this.appendDummyInput()
        .appendField("Knob menu on ADC")
        .appendField(new Blockly.FieldDropdown([
          ["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"],
          ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]
        ]), "pin")
        .appendField("Programs N")
        .appendField(
          // validator: พอเปลี่ยนค่า → อัปเดตจำนวนอินพุตทันที
          new Blockly.FieldNumber(1, 1, 12, 1, (newVal) => {
            const n = Math.max(1, Math.min(12, Number(newVal || 1)));
            this.updateProgramCount_(n);
            return n; // ต้อง return เพื่อให้ฟิลด์อัปเดต
          }),
          "N"
        );

      // สร้างอินพุตตามค่าเริ่มต้น (3)
      this.updateProgramCount_(this.programCount_);

      this.setInputsInline(false);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip("หมุนลูกบิดเลือกโปรแกรม 1..N แล้วกด SW1 เพื่อรันโปรแกรมนั้น");
      this.setHelpUrl("");
    },

    // ====== Utility: เพิ่ม/ลบอินพุตให้ตรงกับ N ปัจจุบัน ======
    updateProgramCount_: function (n) {
      // เพิ่มช่องจนถึง n
      for (let i = 1; i <= n; i++) {
        if (!this.getInput('NAME_ROW' + i)) {
          // แถวชื่อ (FieldTextInput) — ไม่ใช้ value/shadow เพื่อตัดปัญหา toolbox error
          this.appendDummyInput('NAME_ROW' + i)
            .appendField("Program " + i + " name")
            .appendField(new Blockly.FieldTextInput("Program " + i), 'NAME' + i)
            .appendField("Run")
            .appendField(new Blockly.FieldDropdown([["Once", "ONCE"], ["Loop", "LOOP"]]), "RUN_MODE" + i)
            .appendField("Color")
            .appendField(new Blockly.FieldColour("#00bcd4"), "BORDER_COLOR" + i)
            .appendField("BG")
            .appendField(new Blockly.FieldColour("#1e2b37"), "BG_COLOR" + i);
        }
        if (!this.getInput('DO' + i)) {
          this.appendStatementInput('DO' + i).appendField("Do");
        }
      }
      // ลบช่องที่เกิน n ออก
      for (let i = 12; i > n; i--) {
        if (this.getInput('DO' + i)) this.removeInput('DO' + i);
        if (this.getInput('NAME_ROW' + i)) this.removeInput('NAME_ROW' + i);
      }
      this.programCount_ = n;
    },

    // ====== Persist state เข้า/ออก XML (ให้จำจำนวน N เวลาเซฟ/โหลดโปรเจกต์) ======
    mutationToDom: function () {
      const container = document.createElement('mutation');
      container.setAttribute('count', String(this.programCount_));
      return container;
    },
    domToMutation: function (xml) {
      const n = Number(xml.getAttribute('count') || 1);
      this.updateProgramCount_(Math.max(1, Math.min(12, n)));
      // อัปเดตฟิลด์ N ให้ตรงกับ mutation ด้วย
      if (this.getField('N')) this.setFieldValue(String(this.programCount_), 'N');
    }
  };

  Blockly.Blocks['show_reset_reason'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Show Reset Reason on Display");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Show reset reason on TFT display");
      this.setHelpUrl("");
    }
  };

}
