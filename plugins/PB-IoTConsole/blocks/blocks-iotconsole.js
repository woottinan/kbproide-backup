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
      tooltip: 'เชื่อมต่อ WiFi และ MQTT broker ของ IoTConsole\n• ใส่ชื่อ WiFi, รหัสผ่าน และ Token จาก dashboard\n• ต้องวางใน Setup เสมอ\n• Token หาได้จากหน้า IoTConsole dashboard',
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
      tooltip: 'รักษาการเชื่อมต่อ MQTT ให้คงอยู่\n• ต้องวางใน Loop เสมอ\n• ถ้าขาดบล็อกนี้ บอร์ดจะขาดการเชื่อมต่อจาก dashboard',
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
      tooltip: 'ส่งค่าขึ้น dashboard ในรูปแบบ key-value\n• key คือชื่อ field ใน dashboard เช่น "temp", "humidity"\n• value คือค่าตัวเลขหรือข้อความที่ต้องการส่ง\n• ใช้ใน Loop พร้อม delay เพื่อควบคุมความถี่การส่ง',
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
      tooltip: 'ส่งค่าไปแสดงบน dashboard ผ่าน Virtual Pin\n• V0-V31 ตรงกับ Widget บน dashboard\n• ใช้ใน Loop พร้อม delay เพื่อควบคุมความถี่การส่ง\n• เหมาะสำหรับส่งค่าเซนเซอร์ เช่น อุณหภูมิ, ความชื้น',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_get_vpin'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole get virtual pin V %1 value',
      args0: [
        { type: 'field_number', name: 'pin', value: 0, min: 0, max: 31, precision: 1 }
      ],
      output: 'Number',
      colour: '#23c08c',
      tooltip: 'อ่านค่าล่าสุดที่รับมาจาก dashboard บน Virtual Pin นี้ (Polling)\n• คืนค่าล่าสุดที่ dashboard ส่งมา แม้ไม่มีการส่งใหม่\n• ใช้ใน Loop เพื่ออ่านค่าซ้ำๆ\n• ต่างจากบล็อก event — บล็อกนี้ทำงานทุก loop ไม่ว่าจะมีข้อมูลใหม่หรือไม่',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_received_number'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole get received number data',
      output: 'Number',
      colour: '#23c08c',
      tooltip: 'ดึงค่าตัวเลขที่เพิ่งได้รับมาจาก dashboard\n• ใช้ได้เฉพาะภายในบล็อก "on Virtual Pin received" เท่านั้น\n• คืนค่าเป็น float/double\n• ถ้าใช้นอกบล็อก event จะได้ค่า 0',
      helpUrl: ''
    });
  }
};

Blockly.Blocks['sfmqtt_received_text'] = {
  init: function() {
    this.jsonInit({
      message0: 'IoTConsole get received text data',
      output: 'String',
      colour: '#23c08c',
      tooltip: 'ดึงค่าข้อความที่เพิ่งได้รับมาจาก dashboard\n• ใช้ได้เฉพาะภายในบล็อก "on Virtual Pin received" หรือ "on command received"\n• คืนค่าเป็น String\n• เหมาะสำหรับรับคำสั่งข้อความ เช่น "ON", "OFF"',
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
      colour: '#23c08c',
      tooltip: 'ทำงานทันทีเมื่อได้รับคำสั่งใดๆ จาก dashboard (Event)\n• วางบน workspace โดยตรง ไม่ต้องอยู่ใน Setup/Loop\n• ใช้ "get received text" ภายในบล็อกนี้เพื่ออ่านคำสั่ง\n• ทำงานแบบ event — ตอบสนองทันทีที่ได้รับข้อมูล',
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
      colour: '#23c08c',
      tooltip: 'ทำงานทันทีเมื่อ dashboard ส่งค่ามาที่ Virtual Pin นี้ (Event)\n• วางบน workspace โดยตรง ไม่ต้องอยู่ใน Setup/Loop\n• ใช้ "get received number" ภายในบล็อกนี้เพื่ออ่านค่า\n• ต่างจาก get V pin — บล็อกนี้ทำงานเฉพาะตอนมีข้อมูลใหม่เท่านั้น',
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
      tooltip: 'ตรวจสอบสถานะการเชื่อมต่อ MQTT\n• คืนค่า 1 (true) เมื่อเชื่อมต่อ dashboard สำเร็จ\n• คืนค่า 0 (false) เมื่อยังไม่ได้เชื่อมต่อหรือขาดการเชื่อมต่อ\n• ใช้ใน if เพื่อตรวจสอบก่อนส่งข้อมูล',
      helpUrl: ''
    });
  }
};