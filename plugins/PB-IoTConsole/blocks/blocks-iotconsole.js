Blockly.Blocks['sfmqtt_setup'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole setup ssid %1 password %2 token %3',
      args0: [
        { type: 'field_input', name: 'ssid', text: 'YOUR_WIFI_SSID' },
        { type: 'field_input', name: 'password', text: 'YOUR_WIFI_PASSWORD' },
        { type: 'field_input', name: 'token', text: 'sf_your_token_here' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#23c08c',
      tooltip: 'Connect WiFi and MQTT — place in Setup',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_run'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole MQTT run',
      previousStatement: null,
      nextStatement: null,
      colour: '#23c08c',
      tooltip: 'Keep MQTT connection alive — place in Loop',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_publish_kv'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole publish key %1 value %2',
      args0: [
        { type: 'field_input', name: 'key', text: 'value1' },
        { type: 'field_number', name: 'value', value: 0 }
      ],
      output: null,
      colour: '#23c08c',
      tooltip: 'Send a key-value pair to the dashboard',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_publish_vpin'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole publish virtual pin V %1 value %2',
      args0: [
        { type: 'field_number', name: 'pin', value: 0, min: 0, max: 255, precision: 1 },
        { type: 'field_number', name: 'value', value: 0 }
      ],
      output: null,
      colour: '#23c08c',
      tooltip: 'Send a value to the dashboard',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_publish_kv_stmt'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole publish key %1 value %2',
      args0: [
        { type: 'field_input', name: 'key', text: 'value1' },
        { type: 'input_value', name: 'value' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#23c08c',
      tooltip: 'Send a key-value pair to the dashboard',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_publish_vpin_stmt'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole publish virtual pin V %1 value %2',
      args0: [
        { type: 'field_number', name: 'pin', value: 0, min: 0, max: 255, precision: 1 },
        { type: 'input_value', name: 'value' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#23c08c',
      tooltip: 'Send a value to the dashboard',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_on_command'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole on command received',
      message1: '%1',
      args1: [
        { type: 'input_statement', name: 'callback' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#23c08c',
      tooltip: 'Runs when any command is received from the dashboard',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_on_vpin_received'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole on Virtual Pin V %1 data received',
      args0: [
        { type: 'field_number', name: 'pin', value: 0, min: 0, max: 31, precision: 1 }
      ],
      message1: '%1',
      args1: [
        { type: 'input_statement', name: 'callback' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#23c08c',
      tooltip: 'Runs when data is received on this V pin from the dashboard',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_received_integer'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole get received integer data',
      output: 'Number',
      colour: '#23c08c',
      tooltip: 'The received value as integer (use inside on Virtual Pin block)',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_connected'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole MQTT connected',
      output: ['Number', 'Boolean'],
      colour: '#23c08c',
      tooltip: 'Returns 1 when MQTT is connected',
      helpUrl: ''
    });
  }
};
