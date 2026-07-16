const dirIcon = Vue.prototype.$global.board.board_info.dir;
module.exports = function(Blockly){
  'use strict';

Blockly.Blocks['sw1_press'] = {
  init: function() {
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
  init: function() {
    this.appendDummyInput()
        .appendField("Show Reset Reason on Display");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
    this.setTooltip("แสดงสาเหตุของการ Reset ครั้งล่าสุดบนจอ Display");
    this.setHelpUrl("");
  }
};
Blockly.Blocks['sw1_press_one'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("SW1_press All sensor ");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
 this.setTooltip("Buzzer beep");
 this.setHelpUrl("");
  }
};
Blockly.Blocks['button_1_status'] = {
  init: function() {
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
  init: function() {
    this.appendDummyInput()
        .appendField("Light sensor(ADC):")
        .appendField(new Blockly.FieldDropdown([["A0","0"],["A1","1"], ["A2","2"], ["A3","3"],
        										["A4","4"],["A5","5"], ["A6","6"], ["A7","7"], ["A8","8"], ["A9","9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "pin");
    this.setOutput(true);
    this.setColour(65);
    this.setTooltip("read pos EncoderA Pin 26");
    this.setHelpUrl("");
  }
};
Blockly.Blocks['Light_Sensor_F'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Front sensor(ADC):")
        .appendField(new Blockly.FieldDropdown([["A0","0"],["A1","1"], ["A2","2"], ["A3","3"],
                            ["A4","4"],["A5","5"], ["A6","6"], ["A7","7"], ["A8","8"], ["A9","9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "pin");
    this.setOutput(true);
    this.setColour(300);
    this.setTooltip("read pos EncoderA Pin 26");
    this.setHelpUrl("");
  }
};
Blockly.Blocks['Light_Sensor_B'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Back Light sensor(ADC):")
        .appendField(new Blockly.FieldDropdown([["A0","0"],["A1","1"], ["A2","2"], ["A3","3"],
                            ["A4","4"],["A5","5"], ["A6","6"], ["A7","7"], ["A8","8"], ["A9","9"],["A10", "10"],["A11", "11"],["A12", "12"],["A13", "13"],["A14", "14"],["A15", "15"]]), "pin");
    this.setOutput(true);
    this.setColour(280);
    this.setTooltip("read pos EncoderA Pin 26");
    this.setHelpUrl("");
  }
};
Blockly.Blocks['INPUT_digital'] = {
  init: function() {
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
  init: function() {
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
    init: function() {
      this.appendDummyInput()
          .appendField("TCS_color at")
          .appendField(new Blockly.FieldDropdown([["R","0"],["G","1"], ["B","2"], ["colorTemp","3"], ["lux","4"]]), "_color");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
   this.setTooltip("color");
   this.setHelpUrl("");
    }
  };

Blockly.Blocks['Ultrasonic_sensor'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Ulrasonic Config Pin Echo")
        .appendField(new Blockly.FieldDropdown([["A8","40"],["A9","41"], ["A10","42"], ["A11","43"],
                            ["A12","44"],["A13","45"], ["A14","46"], ["A15","47"], ["IO15","15"], ["IO16","16"]]), "pin_Echo");
    this.appendDummyInput()
        .appendField("Pin Trig")
        .appendField(new Blockly.FieldDropdown([["A8","40"],["A9","41"], ["A10","42"], ["A11","43"],
                            ["A12","44"],["A13","45"], ["A14","46"], ["A15","47"], ["IO15","15"], ["IO16","16"]]), "pin_Trig");
    this.setInputsInline(true);
    this.setOutput(true, "Number");
    this.setColour(65);
    this.setTooltip("config pin for Ultrasonic");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['TCS_color_status_B'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("TCS_color_2 at")
          .appendField(new Blockly.FieldDropdown([["R","0"],["G","1"], ["B","2"], ["colorTemp","3"], ["lux","4"]]), "_color");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
   this.setTooltip("color");
   this.setHelpUrl("");
    }
  };
Blockly.Blocks['IMU_begin'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("setMode move IMU")
        .appendField(new Blockly.FieldDropdown([["2WD","1"]]), "Mode");
    this.appendDummyInput()
        .appendField("Select Encoder At")
        .appendField(new Blockly.FieldDropdown([["Motor 1","1"],["Motor 2","2"]]), "pos_encoder");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
 this.setTooltip("IMU Init");
 this.setHelpUrl("");
  }
};
Blockly.Blocks['IMU_resetTo180'] = {
  init: function() {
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
  init: function() {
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
    init: function() {
      this.appendDummyInput()
          .appendField("getYawData")
          .appendField(new Blockly.FieldDropdown([["Fix_diretion","3"],["getCurrentYaw","0"],["getContinuousYaw","1"], ["getOffsetYaw","2"]]), "axis");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
   this.setTooltip("Get Data from IMU");
   this.setHelpUrl("");
    }
  };
Blockly.Blocks['IMU_getData'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("getData")
          .appendField(new Blockly.FieldDropdown([["getPitch","0"],["getRoll","1"], ["getYaw","2"]]), "axis");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
   this.setTooltip("Get Data from IMU");
   this.setHelpUrl("");
    }
  };
Blockly.Blocks['IMU_TurnPID'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("")
        .appendField(new Blockly.FieldDropdown([["Spin","0"],["Turn","1"]]), "condition")
        .appendField("PID angle=")
        .appendField(new Blockly.FieldNumber(90, 0), "S0");
    this.appendDummyInput()
        .appendField("Min speed=")
        .appendField(new Blockly.FieldNumber(15, 0), "S1")
        .appendField("Max speed=")
        .appendField(new Blockly.FieldNumber(60, 0), "S2")
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(5, 0), "S3")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(5, 0), "S4");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
    this.setTooltip("");
  }
};
Blockly.Blocks['IMU_TurnByDirection'] = {
  init: function() {
  	
    this.appendDummyInput()
    	  .appendField("")
    	  .appendField(new Blockly.FieldDropdown([["Spin","0"],["Turn","1"]]), "condition")
          .appendField("to Direction=")
          .appendField(new Blockly.FieldDropdown([["⬆ turn_180","0"],["➡ turn_270","1"], ["⬇ turn_390","2"], ["⬅ turn_90","3"],
                                                  ["⬋ turn_45","4"],["⬉ turn_135","5"], ["⬈ turn_225","6"], ["⬊ turn_315","7"]]), "direction");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
 this.setTooltip("Gyro update");
 this.setHelpUrl("");
  }
};
Blockly.Blocks['IMU_TurnByAngle'] = {
  init: function() {
    this.appendDummyInput()
    	  .appendField("")
    	  .appendField(new Blockly.FieldDropdown([["Spin","0"],["Turn","1"],["Turn (Back)","2"]]), "condition")
          .appendField("By angle =")
          .appendField(new Blockly.FieldDropdown([["90","0"],["-90","1"], ["180","2"], ["-180","3"], ["45","4"], ["-45","5"]]), "angle");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
 this.setTooltip("");
 this.setHelpUrl("");
  }
};

Blockly.Blocks['IMU_moveStraightPID'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Move")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir")
        .appendField("Angle=")
        .appendField(new Blockly.FieldNumber(180, 0), "S0")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1")
        .appendField("time=")
        .appendField(new Blockly.FieldNumber(1000, 0), "S2");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KI=")
        .appendField(new Blockly.FieldNumber(0, 0), "S4")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5")
        .appendField("Slow")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
    this.setTooltip("");
  }
};
Blockly.Blocks['IMU_set_dataFor_turnDirection'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Set Data for TurnDirection Angle Error=")
        .appendField(new Blockly.FieldNumber(1, 0), "S4")
        .appendField("speed Min=")
        .appendField(new Blockly.FieldNumber(15, 0), "S0")
        .appendField("Max=")
        .appendField(new Blockly.FieldNumber(60, 0), "S1");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(4, 0), "S2")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(5, 0), "S3");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
    this.setTooltip("");
  }
};

Blockly.Blocks['IMU_moveStraightDirection'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Move")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir")
        .appendField("At")
        .appendField(new Blockly.FieldDropdown([["⬆ North","0"],["➡ East","1"],["⬇ South","2"],["⬅ West","3"],
                                               ["⬋ SW","4"],["⬉ NW","5"],["⬈ NE","6"],["⬊ SE","7"]]), "angle")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1")
        .appendField("time=")
        .appendField(new Blockly.FieldNumber(2000, 0), "S2");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KI=")
        .appendField(new Blockly.FieldNumber(0, 0), "S4")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5")
        .appendField("Slow")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
    this.setTooltip("");
  }
};




Blockly.Blocks['IMU_moveStraightPID_Encoder'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Move Encoder")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir")
        .appendField("Angle=")
        .appendField(new Blockly.FieldNumber(180, 0), "S0")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1")
        .appendField("Pulse=")
        .appendField(new Blockly.FieldNumber(1000, 0), "S2");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KI=")
        .appendField(new Blockly.FieldNumber(0, 0), "S4")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5")
        .appendField("Slow")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(67);
    this.setTooltip("");
  }
};
Blockly.Blocks['IMU_moveStraightDirection_Encoder'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Move Encoder")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir")
        .appendField("At")
        .appendField(new Blockly.FieldDropdown([["⬆ North","0"],["➡ East","1"],["⬇ South","2"],["⬅ West","3"],
                                               ["⬋ SW","4"],["⬉ NW","5"],["⬈ NE","6"],["⬊ SE","7"]]), "angle")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1")
        .appendField("Pulse=")
        .appendField(new Blockly.FieldNumber(1000, 0), "S2");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KI=")
        .appendField(new Blockly.FieldNumber(0, 0), "S4")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5")
        .appendField("Slow")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(67);
    this.setTooltip("");
  }
};

Blockly.Blocks['IMU_moveStraightPID_step'] = {
  init: function() {
    this.appendValueInput("S2")
        .setCheck("Boolean")
        .appendField("Move")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir")
        .appendField("Angle=")
        .appendField(new Blockly.FieldNumber(180, 0), "S0")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1")
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5")
        .appendField("until=");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(67);
    this.setTooltip("");
  }
};
Blockly.Blocks['IMU_moveStraightDirection_step'] = {
  init: function() {
    
    this.appendDummyInput()
          .appendField("Move  ")
          .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir");
    this.appendDummyInput()
          .appendField("At ")
          .appendField(new Blockly.FieldDropdown([["⬆ North","0"],["➡ East","1"], ["⬇ South","2"], ["⬅ West","3"],
                                                ["⬋ SW","4"],["⬉ NW","5"], ["⬈ NE","6"], ["⬊ SE","7"]]), "angle");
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
  init: function() {
    this.appendDummyInput()
        .appendField("Set 0 Pulse Encoder At")
        .appendField(new Blockly.FieldDropdown([["Motor1","1"],["Motor2","2"]]), "Mode");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(65);
    this.setTooltip("");
  }
};
Blockly.Blocks['read_Encoder'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Read Pulse Encoder At")
        .appendField(new Blockly.FieldDropdown([["Motor1","1"],["Motor2","2"]]), "Mode");
      this.setInputsInline(true);
      this.setOutput(true, "Number");
      this.setColour(65);
   this.setTooltip("read_Encoder");
   this.setHelpUrl("");
    }
  };
Blockly.Blocks['IMU_moveStraightDirection_noLoop'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("(Want loop) Move")
        .appendField(new Blockly.FieldDropdown([["⬆ Forward","0"],["⬇ Backward","1"]]), "dir")
        .appendField("At angle=")
        .appendField(new Blockly.FieldNumber(90, 0), "S2")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("");
  }
};


 //เพิ่มใหม่ 17/09/2025 

  Blockly.Blocks['wantloop_move_straight_fix'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("(Want loop) Move Straight_Fix")
        .appendField(new Blockly.FieldDropdown([["Forward","FWD"],["Backward","BWD"]]), "DIR")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(30, 0), "SPEED");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(3, 0), "KP")
        .appendField("KI=")
        .appendField(new Blockly.FieldNumber(0, 0), "KI")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.25, 0), "KD");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("สั่งวิ่งตรงแบบ PID (ไม่มีพัลส์/ไม่หน่วงหยุด) สำหรับเรียกซ้ำใน while-loop");
    this.setHelpUrl("");
  }
};


/* ===== Encoder Δ < target ?  (Boolean for loop conditions) ===== */
if (typeof Blockly !== "undefined") {
  Blockly.Blocks["encoder_delta_lt_target"] = {
    init: function () {
      this.appendDummyInput()
          .appendField("Encoder Δ < target?");
      this.appendValueInput("CUR").setCheck("Number")
          .appendField("cur=");
      this.appendValueInput("BASE").setCheck("Number")
          .appendField("base=");
      this.appendValueInput("TARGET").setCheck("Number")
          .appendField("target=");
      this.appendDummyInput()
          .appendField("Abs")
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
}


Blockly.Blocks["move_Go_Straight_Fix"] = {
  init: function () {
    this.appendDummyInput()
        .appendField("Move Straight_Fix")
        .appendField(new Blockly.FieldDropdown([["Forward","0"],["Backward","1"]]), "direction")
        .appendField("speed=")
        .appendField(new Blockly.FieldNumber(50, 0), "S1")
        .appendField("Pulse=")
        .appendField(new Blockly.FieldNumber(1000, 0), "S2");
    this.appendDummyInput()
        .appendField("KP=")
        .appendField(new Blockly.FieldNumber(1, 0), "S3")
        .appendField("KI=")
        .appendField(new Blockly.FieldNumber(0, 0), "S4")
        .appendField("KD=")
        .appendField(new Blockly.FieldNumber(0.5, 0), "S5")
        .appendField("Slow")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "Slow");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(200);
    this.setTooltip("เดินออกจากจุดเริ่มต้น");
    this.setHelpUrl("");
  }
};

// Set light threshold = (min + max) / 2
Blockly.Blocks["light_threshold_set_mid"] = {
  init: function () {
    this.appendDummyInput()
        .appendField("Set light threshold")
        .appendField(new Blockly.FieldVariable("RefA0"), "VAR")  // ชื่อตัวแปรปลายทาง
        .appendField(" = (min+max)/2");

    this.appendValueInput("MIN").setCheck("Number")
        .appendField("min(ดำ)=");

    this.appendValueInput("MAX").setCheck("Number")
        .appendField("max(ขาว)=");

    this.appendDummyInput()
        .appendField("round to int")
        .appendField(new Blockly.FieldCheckbox("TRUE"), "INT");  // ปัดเป็นจำนวนเต็ม

    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    var varHue = (Blockly.Msg && Blockly.Msg.VARIABLES_HUE) ? Blockly.Msg.VARIABLES_HUE
           : (Blockly.Colours && Blockly.Colours.variables && Blockly.Colours.variables.primary) ? Blockly.Colours.variables.primary
           : 330; // fallback เป็นสีม่วงของตัวแปร
this.setColour(varHue);
// หรือใน Blockly รุ่นใหม่: this.setStyle && this.setStyle('variable_blocks');
    this.setTooltip(
      "คำนวณค่ากลางของ Light sensor: threshold = (min + max) / 2\n" +
      "• เลือกตัวแปรที่จะเก็บค่าได้จากช่องแรก\n" +
      "• กำหนด min(ดำ) และ max(ขาว)\n" +
      "• เลือกปัดเป็นจำนวนเต็ม (แนะนำเปิด)"
    );
    this.setHelpUrl("");
  }
};


Blockly.Blocks['knob_menu_n'] = {
  init: function() {
    this.appendDummyInput()
      .appendField("Knob menu on ADC")
      .appendField(new Blockly.FieldDropdown([
        ["A0","0"], ["A1","1"], ["A2","2"], ["A3","3"],
        ["A4","4"], ["A5","5"], ["A6","6"], ["A7","7"],
        ["A8","8"], ["A9","9"], ["A10","10"], ["A11","11"],
        ["A12","12"], ["A13","13"], ["A14","14"], ["A15","15"]
      ]), "pin")
      .appendField("Programs N")
      .appendField(new Blockly.FieldNumber(3, 1, 10, 1), "n");

    this.setColour(30);
    this.setTooltip("สร้างเมนูเลือกโปรแกรมด้วย knob (ADC A0..A15)");
    this.setHelpUrl("");

    this.itemCount_ = 3; // จำนวนเมนูเริ่มต้น
    this.updateShape_();

    // ✅ ให้เป็น statement block (ต่อกับ setup/loop ได้)
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },

  mutationToDom: function() {
    var container = document.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },

  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
    this.updateShape_();
  },

  updateShape_: function() {
    // ลบอินพุตเก่าก่อนสร้างใหม่
    for (var i = 1; this.getInput('P' + i); i++) {
      this.removeInput('P' + i);
      this.removeInput('DO' + i);
    }
    // สร้างอินพุตใหม่ตามจำนวนโปรแกรม
    for (var i = 1; i <= this.itemCount_; i++) {
      this.appendDummyInput('P' + i)
        .appendField("Program " + i + " name")
        .appendField(new Blockly.FieldTextInput("Program " + i), "PNAME" + i);
      this.appendStatementInput('DO' + i)
        .appendField("Do when Program " + i);
    }
  },

  onchange: function(e) {
    var n = this.getFieldValue('n');
    if (n != this.itemCount_) {
      this.itemCount_ = n;
      this.updateShape_();
    }
  }
};


}
