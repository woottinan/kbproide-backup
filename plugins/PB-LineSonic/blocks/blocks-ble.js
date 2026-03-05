Blockly.Blocks['pb_linesonic_ble_init'] = {
  init: function () {
    this.appendDummyInput()
      .appendField('LineSonic BLE init')
      .appendField('name')
      .appendField(new Blockly.FieldTextInput('PB-LineSonic'), 'NAME');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#1565C0');
    this.setTooltip('Start BLE server for LineSonic.');
    this.setHelpUrl('');
  }
};


Blockly.Blocks['pb_linesonic_ble_sequence'] = {
  init: function () {
    this.appendDummyInput()
      .appendField('LineSonic Run Sequence')
      .appendField(new Blockly.FieldDropdown([
        ['Run once', 'ONCE'],
        ['Run loop', 'LOOP']
      ]), 'RUNMODE');

    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#1E88E5');
    this.setTooltip('Run the sequence sent from the app (SEQ=...).');
    this.setHelpUrl('');
  }
};

Blockly.Blocks['pb_linesonic_sw1_wait'] = {
  init: function () {
    this.appendDummyInput()
      .appendField('LineSonic wait SW1 from app');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#00897B');
    this.setTooltip('Wait until SW1 command is received from the app.');
    this.setHelpUrl('');
  }
};

Blockly.Blocks['pb_linesonic_sw1_pressed'] = {
  init: function () {
    this.appendDummyInput()
      .appendField('LineSonic SW1 pressed?');
    this.setOutput(true, 'Boolean');
    this.setColour('#00897B');
    this.setTooltip('Return true once when SW1 command is received.');
    this.setHelpUrl('');
  }
};

Blockly.Blocks['pb_linesonic_adc_read_all'] = {
  init: function () {
    this.appendDummyInput()
      .appendField('LineSonic read ADC all (send to app)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#EF6C00');
    this.setTooltip('Read ADC 0-7 and send as SENS=... to the app.');
    this.setHelpUrl('');
  }
};
