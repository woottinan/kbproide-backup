module.exports = function (Blockly) {
    'use strict';
    /* ===== generator: abs(x) ===== */
    if (typeof Blockly !== "undefined") {
        Blockly.JavaScript["kb_abs"] = function (block) {
            var x = Blockly.JavaScript.valueToCode(block, "X", Blockly.JavaScript.ORDER_NONE) || "0";
            // ใช้นิพจน์ปลอดภัย ไม่พึ่ง abs() ของไลบรารี
            var code = "((" + x + ") < 0 ? -(" + x + ") : (" + x + "))";
            return [code, Blockly.JavaScript.ORDER_UNARY_MINUS];
        };
    }
}
