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
  Blockly.Blocks['show_reset_reason'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Show Reset Reason on Display");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("แสดงสาเหตุของการ Reset ครั้งล่าสุด (BROWNOUT/WATCHDOG/GLITCH/SOFTWARE) บนจอ TFT 3 วินาที");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['sw1_press_one'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("SW1_press All sensor ");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Buzzer beep");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['sw1_press_select'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("SW1_press Ver")
        .appendField(new Blockly.FieldDropdown([["Old", "3"], ["New", "27"]]), "pin_sw1");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("Wait SW1 press at selected pin");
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
        .appendField(new Blockly.FieldDropdown([["A0", "0"], ["A1", "1"], ["A2", "2"], ["A3", "3"],
        ["A4", "4"], ["A5", "5"], ["A6", "6"], ["A7", "7"], ["A8", "8"], ["A9", "9"], ["A10", "10"], ["A11", "11"], ["A12", "12"], ["A13", "13"], ["A14", "14"], ["A15", "15"]]), "pin");
      this.setOutput(true);
      this.setColour(65);
      this.setTooltip("read pos EncoderA Pin 26");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['Light_Sensor_F'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Front sensor(ADC):")
        .appendField(new Blockly.FieldDropdown([["A0", "0"], ["A1", "1"], ["A2", "2"], ["A3", "3"],
        ["A4", "4"], ["A5", "5"], ["A6", "6"], ["A7", "7"], ["A8", "8"], ["A9", "9"], ["A10", "10"], ["A11", "11"], ["A12", "12"], ["A13", "13"], ["A14", "14"], ["A15", "15"]]), "pin");
      this.setOutput(true);
      this.setColour(300);
      this.setTooltip("read pos EncoderA Pin 26");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['Light_Sensor_B'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Back Light sensor(ADC):")
        .appendField(new Blockly.FieldDropdown([["A0", "0"], ["A1", "1"], ["A2", "2"], ["A3", "3"],
        ["A4", "4"], ["A5", "5"], ["A6", "6"], ["A7", "7"], ["A8", "8"], ["A9", "9"], ["A10", "10"], ["A11", "11"], ["A12", "12"], ["A13", "13"], ["A14", "14"], ["A15", "15"]]), "pin");
      this.setOutput(true);
      this.setColour(280);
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
        .appendField(new Blockly.FieldDropdown([["A8", "40"], ["A9", "41"], ["A10", "42"], ["A11", "43"],
        ["A12", "44"], ["A13", "45"], ["A14", "46"], ["A15", "47"], ["IO15", "15"], ["IO16", "16"]]), "pin_Echo");
      this.appendDummyInput()
        .appendField("Pin Trig")
        .appendField(new Blockly.FieldDropdown([["A8", "40"], ["A9", "41"], ["A10", "42"], ["A11", "43"],
        ["A12", "44"], ["A13", "45"], ["A14", "46"], ["A15", "47"], ["IO15", "15"], ["IO16", "16"]]), "pin_Trig");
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
        .appendField("setMode move IMU")
        .appendField(new Blockly.FieldDropdown([["4WD", "0"], ["2WD", "1"]]), "Mode");
      this.appendDummyInput()
        .appendField("Select Encoder At")
        .appendField(new Blockly.FieldDropdown([["Not use encoder", "0"], ["Motor 1", "1"], ["Motor 2", "2"]]), "pos_encoder");
      this.setFieldValue("0", "pos_encoder");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(65);
      this.setTooltip("IMU Init");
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
        .appendField(new Blockly.FieldDropdown([["Fix_diretion", "3"], ["getCurrentYaw", "0"], ["getContinuousYaw", "1"], ["getOffsetYaw", "2"]]), "axis");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Get Data from IMU");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_direction_to_angle'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Direction")
        .appendField(new Blockly.FieldDropdown([["⬆ North", "0"], ["➡ East", "1"], ["⬇ South", "2"], ["⬅ West", "3"],
        ["⬋ SW", "4"], ["⬉ NW", "5"], ["⬈ NE", "6"], ["⬊ SE", "7"]]), "direction");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Map direction code to target angle (relative to offset_yaw_loop1).");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_getData'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("getData")
        // Swapped Pitch/Roll values to match legacy behavior while keeping Pitch on top.
        .appendField(new Blockly.FieldDropdown([["getPitch", "0"], ["getRoll", "1"], ["getYaw", "2"]]), "axis");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("Get Data from IMU");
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
        .appendField(new Blockly.FieldDropdown([["Spin", "0"], ["Turn", "1"], ["Turn (Back)", "2"]]), "condition")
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



  Blockly.Blocks['reset_Encoder'] = {
    init: function () {
      this.appendDummyInput()
        .appendField("Set 0 Pulse Encoder At")
        .appendField(new Blockly.FieldDropdown([["Motor1", "1"], ["Motor2", "2"]]), "Mode");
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
        .appendField("Read Pulse Encoder At")
        .appendField(new Blockly.FieldDropdown([["Motor1", "1"], ["Motor2", "2"]]), "Mode");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
      this.setTooltip("read_Encoder");
      this.setHelpUrl("");
    }
  };
  Blockly.Blocks['IMU_moveStraightDirection_noLoop'] = {
    init: function () {

      this.appendDummyInput()
        .appendField("(Want loop) Move  ")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward", "0"], ["⬇ Backward", "1"]]), "dir");
      this.appendValueInput("S2")
        .setCheck("Number")
        .appendField("At angle=");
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


  //เพิ่มใหม่ 17/09/2025 


  /* ===== Encoder Δ < target ?  (Boolean for loop conditions) ===== */
  if (typeof Blockly !== "undefined") {
    Blockly.Blocks["encoder_delta_lt_target"] = {
      init: function () {
        this.appendDummyInput().appendField("Encoder Δ < target?");
        this.appendValueInput("CUR").setCheck("Number")
          .appendField("Current");
        this.appendValueInput("BASE").setCheck("Number")
          .appendField("Offset Encoder");
        this.appendValueInput("TARGET").setCheck("Number")
          .appendField("Target pulses");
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




  // Slide left/right with mecanum wheels (snap heading to nearest 0/90/180/270)
  Blockly.Blocks["mecanum_slide_fix"] = {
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

  // (Want loop) Mecanum slide fix (no pulses/time)
  Blockly.Blocks["wantloop_mecanum_slide_fix"] = {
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

  /* Math: absolute value */
  Blockly.Blocks["kb_abs"] = {
    init: function () {
      this.appendDummyInput().appendField("abs");
      this.appendValueInput("X").setCheck("Number").appendField("(");
      this.appendDummyInput().appendField(")");
      this.setOutput(true, "Number");
      this.setColour(200); // math tone
      this.setTooltip("Absolute value |x|");
      this.setHelpUrl("");
    },
  };

  // Move straight with mode (setup once with pulses or loop without pulses)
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

  Blockly.Blocks['knob_menu_n'] = {
    init: function () {
      this.appendDummyInput('WARN_SW1')
        .appendField("(Want loop) ห้ามใช้บล็อกคำสั่ง SW1");
        this.appendDummyInput('WARN_SETUP1')
        .appendField("เพราะ knob_menu จะเลือกโปรแกรมไม่ได้");
      this.appendDummyInput()
        .appendField("SW1 pin")
        .appendField(new Blockly.FieldDropdown([["SW1 Old (IO3)", "3"], ["SW1 New (IO27)", "27"]]), "SWPIN");
      this.appendDummyInput()
        .appendField("Knob menu on ADC")
        .appendField(new Blockly.FieldDropdown([
          ["A0", "0"], ["A1", "1"], ["A2", "2"], ["A3", "3"],
          ["A4", "4"], ["A5", "5"], ["A6", "6"], ["A7", "7"],
          ["A8", "8"], ["A9", "9"], ["A10", "10"], ["A11", "11"],
          ["A12", "12"], ["A13", "13"], ["A14", "14"], ["A15", "15"]
        ]), "pin")
        .appendField("Programs N")
        .appendField(new Blockly.FieldNumber(1, 1, 10, 1), "n");

      this.setColour(30);
      this.setTooltip(
        "Knob menu (ADC) with SW1 confirm/exit. Press SW1 to enter/exit program; shows centered program name with custom colors. "
        + "Don't use blocking SW1 wait blocks inside program; SW1 is reserved for menu navigation. "
        + "Place this block in loop, not in setup.");
      this.setHelpUrl("");

      this.itemCount_ = 1; // จำนวนเมนูเริ่มต้น
      this.updateShape_();

      // ✅ ให้เป็น statement block (ต่อกับ setup/loop ได้)
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
    },

    mutationToDom: function () {
      var container = document.createElement('mutation');
      container.setAttribute('items', this.itemCount_);
      return container;
    },

    domToMutation: function (xmlElement) {
      this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
      this.updateShape_();
    },

    updateShape_: function () {
      // ลบอินพุตเก่าก่อนสร้างใหม่
      for (var i = 1; this.getInput('P' + i); i++) {
        this.removeInput('P' + i);
        this.removeInput('DO' + i);
        if (this.getInput('C' + i)) this.removeInput('C' + i);
        if (this.getInput('R' + i)) this.removeInput('R' + i);
      }
      // สร้างอินพุตใหม่ตามจำนวนโปรแกรม
      for (var i = 1; i <= this.itemCount_; i++) {
        this.appendDummyInput('P' + i)
          .appendField("Program " + i + " name")
          .appendField(new Blockly.FieldTextInput("Program " + i), "PNAME" + i);
        this.appendDummyInput('C' + i)
          .appendField("Text")
          .appendField(new Blockly.FieldColour("#FFFFFF"), "TCOLOR" + i)
          .appendField("Box BG")
          .appendField(new Blockly.FieldColour("#1A1A3A"), "BGCOLOR" + i);
        this.appendDummyInput('R' + i)
          .appendField("Run once?")
          .appendField(new Blockly.FieldCheckbox("FALSE"), "RUNONCE" + i);
        this.appendStatementInput('DO' + i)
          .appendField("Do when Program " + i);
      }
    },

    onchange: function (e) {
      var n = this.getFieldValue('n');
      if (n != this.itemCount_) {
        this.itemCount_ = n;
        this.updateShape_();
      }
    }
  };


}

