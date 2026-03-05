// เมนูบล็อกของปลั๊กอิน KB-PS3
module.exports = [
  {
    name: "KB-PS3",
    blocks: [
      // แสดงเฉพาะบล็อก “รวดเดียว”
      { xml: `<block type="ps3_quick_setup"></block>` },
      { xml: `<block type="ps3_print_bt_mac"></block>` },
      { xml: `<block type="ps3_get_axis"><field name="AXIS">LY</field></block>` },
      { xml: `<block type="ps3_btn"><field name="BTN">CROSS</field></block>` },
      { xml: `<block type="ps3_dpad"><field name="DIR">UP</field></block>` },
      { xml: `<block type="ps3_btn_shoulder"><field name="BTN">L1</field></block>` },
      

    ],
  },
];
