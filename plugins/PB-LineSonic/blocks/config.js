module.exports = [
  {
    name: "PB-LineSonic",
    blocks: [
      {
        xml:
          `<block type="pb_linesonic_ble_init">
            <field name="NAME">PB-LineSonic</field>
          </block>`
      },
      'pb_linesonic_ble_sequence',
      'pb_linesonic_adc_read_all',
      'pb_linesonic_sw1_pressed',
      'pb_linesonic_sw1_wait'
    ]
  }
];
