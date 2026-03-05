module.exports = function (Blockly) {
    'use strict';
    /* ===== abs(x) block ===== */
    if (typeof Blockly !== "undefined") {
        Blockly.Blocks["kb_abs"] = {
            init: function () {
                this.appendDummyInput().appendField("Absolute");
                this.appendValueInput("X").setCheck("Number").appendField("(");
                this.appendDummyInput().appendField(")");
                this.setOutput(true, "Number");
                this.setColour(230); // โทนคณิตศาสตร์
                this.setTooltip("ค่าสัมบูรณ์ของจำนวน |x|");
                this.setHelpUrl("");
            },
        };
    }
}