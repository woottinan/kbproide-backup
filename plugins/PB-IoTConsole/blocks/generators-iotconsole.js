function sfmqttEscapeCppString(input) {
  return String(input || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
}

function sfmqttSafeSuffix(block) {
  return String((block && block.id) || 'sfmqtt')
    .replace(/[^A-Za-z0-9_]/g, '_')
    .slice(-24);
}

var _sfMQTTClientHeader = (function() {
  try {
    var nodeFs = require('fs');
    var candidates = [];
    var localAppData = process && process.env && process.env.LOCALAPPDATA;
    if (localAppData) {
      var base = localAppData.replace(/\\/g, '/');
      candidates.push(base + '/Programs/KBProIDE/plugins/PB-IoTConsole/src/SFMQTTClient.h');
      candidates.push(base + '/Programs/kbide/plugins/PB-IoTConsole/src/SFMQTTClient.h');
    }
    for (var i = 0; i < candidates.length; i++) {
      if (nodeFs.existsSync(candidates[i])) return candidates[i];
    }
  } catch(e) {}
  return null;
})();

Blockly.JavaScript['sfmqtt_setup'] = function(block) {
  var host = 'mqtt.princebot.co.th';
  var port = '1883';
  var ssid = sfmqttEscapeCppString(block.getFieldValue('ssid'));
  var password = sfmqttEscapeCppString(block.getFieldValue('password'));
  var token = sfmqttEscapeCppString(block.getFieldValue('token'));
  var mqttUser = '';
  var mqttPass = '';
  var topicPrefix = 'smartfarm';

  var code = '';
  code += '#EXTINC#include <WiFi.h>#END\n';
  code += '#EXTINC#include <WiFiClient.h>#END\n';
  if (_sfMQTTClientHeader) {
    code += '#EXTINC#include "' + _sfMQTTClientHeader + '"#END\n';
  } else {
    code += '#EXTINC#include <PubSubClient.h>#END\n';
  }
  var clientClass = _sfMQTTClientHeader ? 'SFMQTTClient' : 'PubSubClient';
  code += '#VARIABLE WiFiClient sf_mqtt_wifi_client;#END\n';
  code += '#VARIABLE ' + clientClass + ' sf_mqtt_client(sf_mqtt_wifi_client);#END\n';
  code += '#VARIABLE String sf_mqtt_token = "' + token + '";#END\n';
  code += '#VARIABLE String sf_mqtt_username = "' + mqttUser + '";#END\n';
  code += '#VARIABLE String sf_mqtt_password = "' + mqttPass + '";#END\n';
  code += '#VARIABLE String sf_mqtt_topic_prefix = "' + topicPrefix + '";#END\n';
  code += '#VARIABLE String sf_mqtt_topic_telemetry = "";#END\n';
  code += '#VARIABLE String sf_mqtt_topic_command = "";#END\n';
  code += '#VARIABLE String sf_mqtt_topic_status = "";#END\n';
  code += '#VARIABLE String sf_mqtt_last_topic = "";#END\n';
  code += '#VARIABLE String sf_mqtt_last_payload = "";#END\n';
  code += '#VARIABLE unsigned long sf_mqtt_last_reconnect = 0;#END\n';
  code += '#VARIABLE void (*sf_mqtt_user_handler)(String, String) = nullptr;#END\n';
  code += '#VARIABLE double sf_vpin_vals[32] = {0};#END\n';

  code += '#FUNCTION\n';
  code += 'String sf_mqtt_json_text(const String& payload, const String& key, const String& defaultValue) {\n';
  code += '  String pattern = "\\\"" + key + "\\\"";\n';
  code += '  int keyPos = payload.indexOf(pattern);\n';
  code += '  if (keyPos < 0) return defaultValue;\n';
  code += '  int colonPos = payload.indexOf(":", keyPos + pattern.length());\n';
  code += '  if (colonPos < 0) return defaultValue;\n';
  code += '  int start = colonPos + 1;\n';
  code += '  while (start < payload.length() && (payload[start] == 32 || payload[start] == 9)) start++;\n';
  code += '  if (start >= payload.length()) return defaultValue;\n';
  code += '  if (payload[start] == 34) {\n';
  code += '    start++;\n';
  code += '    int endQuote = payload.indexOf("\\\"", start);\n';
  code += '    if (endQuote < 0) return defaultValue;\n';
  code += '    return payload.substring(start, endQuote);\n';
  code += '  }\n';
  code += '  int end = start;\n';
  code += '  while (end < payload.length()) {\n';
  code += '    char c = payload[end];\n';
  code += '    if (c == 44 || c == 125 || c == 93) break;\n';
  code += '    end++;\n';
  code += '  }\n';
  code += '  String raw = payload.substring(start, end);\n';
  code += '  raw.trim();\n';
  code += '  if (raw.length() == 0) return defaultValue;\n';
  code += '  if (raw == "true") return String("1");\n';
  code += '  if (raw == "false") return String("0");\n';
  code += '  return raw;\n';
  code += '}\n';
  code += '#END\n';

  code += '#FUNCTION\n';
  code += 'bool sf_mqtt_json_has_key(const String& payload, const String& key) {\n';
  code += '  String pattern = "\\\"" + key + "\\\"";\n';
  code += '  return payload.indexOf(pattern) >= 0;\n';
  code += '}\n';
  code += '#END\n';

  code += '#FUNCTION\n';
  code += 'double sf_mqtt_json_number(const String& payload, const String& key, double defaultValue) {\n';
  code += '  String raw = sf_mqtt_json_text(payload, key, "");\n';
  code += '  if (raw.length() == 0) return defaultValue;\n';
  code += '  return raw.toFloat();\n';
  code += '}\n';
  code += '#END\n';

  code += '#FUNCTION\n';
  code += 'void sf_mqtt_callback(char* topic, uint8_t* payload, unsigned int length) {\n';
  code += '  String t = String(topic);\n';
  code += '  String p = String("");\n';
  code += '  for (unsigned int i = 0; i < length; i++) { p += (char)payload[i]; }\n';
  code += '  sf_mqtt_last_topic = t;\n';
  code += '  sf_mqtt_last_payload = p;\n';
  code += '  if (sf_mqtt_user_handler != nullptr) { sf_mqtt_user_handler(t, p); }\n';
  code += '}\n';
  code += '#END\n';

  code += '#FUNCTION\n';
  code += 'void sf_mqtt_vpin_store(String topic, String payload) {\n';
  code += '  for (int i = 0; i < 32; i++) {\n';
  code += '    String key = "V" + String(i);\n';
  code += '    if (sf_mqtt_json_has_key(payload, key)) {\n';
  code += '      sf_vpin_vals[i] = sf_mqtt_json_number(payload, key, sf_vpin_vals[i]);\n';
  code += '    }\n';
  code += '  }\n';
  code += '}\n';
  code += '#END\n';

  code += '#FUNCTION\n';
  code += 'void sf_mqtt_connect_if_needed() {\n';
  code += '  if (WiFi.status() != WL_CONNECTED) { Serial.println("[MQTT] WiFi not connected"); return; }\n';
  code += '  if (sf_mqtt_client.connected()) return;\n';
  code += '  unsigned long now = millis();\n';
  code += '  if ((now - sf_mqtt_last_reconnect) < 3000) return;\n';
  code += '  sf_mqtt_last_reconnect = now;\n';
  code += '  uint32_t chipA = (uint32_t)(ESP.getEfuseMac() >> 32);\n';
  code += '  String clientId = String("nkp_") + sf_mqtt_token.substring(0, 12) + String("_") + String(chipA, HEX);\n';
  code += '  Serial.print("[MQTT] Connecting as "); Serial.println(clientId);\n';
  code += '  bool sf_mqtt_ok = sf_mqtt_client.connect(clientId.c_str(),\n';
  code += '    sf_mqtt_username.c_str(), sf_mqtt_password.c_str(),\n';
  code += '    sf_mqtt_topic_status.c_str(), 0, true, "{\\"online\\":false}");\n';
  code += '  if (sf_mqtt_ok) {\n';
  code += '    Serial.println("[MQTT] Connected!");\n';
  code += '    sf_mqtt_client.publish(sf_mqtt_topic_status.c_str(), "{\\"online\\":true}", true);\n';
  code += '    sf_mqtt_client.subscribe(sf_mqtt_topic_command.c_str());\n';
  code += '  } else {\n';
  code += '    Serial.print("[MQTT] Connect failed, state="); Serial.println(sf_mqtt_client.state());\n';
  code += '  }\n';
  code += '}\n';
  code += '#END\n';

  code += 'Serial.begin(115200);\n';
  code += 'delay(2000);\n';
  code += 'Serial.println("[IoT] Setup start");\n';
  code += 'WiFi.mode(WIFI_STA);\n';
  code += 'WiFi.begin("' + ssid + '", "' + password + '");\n';
  code += 'Serial.print("[IoT] Connecting WiFi");\n';
  code += 'unsigned long sf_wifi_start = millis();\n';
  code += 'while (WiFi.status() != WL_CONNECTED && (millis() - sf_wifi_start) < 30000) { delay(300); Serial.print("."); }\n';
  code += 'Serial.println();\n';
  code += 'if (WiFi.status() == WL_CONNECTED) { Serial.print("[IoT] WiFi OK IP="); Serial.println(WiFi.localIP()); }\n';
  code += 'else { Serial.println("[IoT] WiFi TIMEOUT"); }\n';
  code += 'sf_mqtt_topic_telemetry = sf_mqtt_topic_prefix + "/" + sf_mqtt_token + "/telemetry";\n';
  code += 'sf_mqtt_topic_command = sf_mqtt_topic_prefix + "/" + sf_mqtt_token + "/command";\n';
  code += 'sf_mqtt_topic_status = sf_mqtt_topic_prefix + "/" + sf_mqtt_token + "/status";\n';
  code += 'Serial.print("[IoT] Topic="); Serial.println(sf_mqtt_topic_telemetry);\n';
  code += 'sf_mqtt_user_handler = sf_mqtt_vpin_store;\n';
  code += 'sf_mqtt_client.setServer("' + host + '", ' + port + ');\n';
  code += 'sf_mqtt_client.setCallback(sf_mqtt_callback);\n';
  code += 'sf_mqtt_connect_if_needed();\n';

  return code;
};

Blockly.JavaScript['sfmqtt_run'] = function(block) {
  var code = '';
  code += 'if (WiFi.status() != WL_CONNECTED) {\n';
  code += '  static unsigned long sf_wifi_retry_at = 0;\n';
  code += '  unsigned long sf_wifi_now = millis();\n';
  code += '  if ((sf_wifi_now - sf_wifi_retry_at) > 5000) {\n';
  code += '    sf_wifi_retry_at = sf_wifi_now;\n';
  code += '    WiFi.reconnect();\n';
  code += '  }\n';
  code += '} else {\n';
  code += '  sf_mqtt_connect_if_needed();\n';
  code += '  sf_mqtt_client.loop();\n';
  code += '  if (sf_mqtt_client.connected()) {\n';
  code += '    static unsigned long sf_mqtt_heartbeat_at = 0;\n';
  code += '    if ((millis() - sf_mqtt_heartbeat_at) >= 30000) {\n';
  code += '      sf_mqtt_client.publish(sf_mqtt_topic_status.c_str(), "{\\"online\\":true}", true);\n';
  code += '      sf_mqtt_heartbeat_at = millis();\n';
  code += '    }\n';
  code += '  }\n';
  code += '}\n';
  return code;
};

Blockly.JavaScript['sfmqtt_publish_kv'] = function(block) {
  var key = sfmqttEscapeCppString(block.getFieldValue('key'));
  var value = block.getFieldValue('value') || '0';

  var code = '';
  code += 'if (sf_mqtt_client.connected()) {\n';
  code += '  String payload = String("{\\\"' + key + '\\\":") + String(' + value + ') + String("}");\n';
  code += '  sf_mqtt_client.publish(sf_mqtt_topic_telemetry.c_str(), payload.c_str());\n';
  code += '}\n';
  return code;
};

Blockly.JavaScript['sfmqtt_publish_vpin'] = function(block) {
  var pin = Number(block.getFieldValue('pin'));
  var key = 'V' + pin;
  var value = block.getFieldValue('value') || '0';

  var code = '';
  code += 'if (sf_mqtt_client.connected()) {\n';
  code += '  String payload = String("{\\\"' + key + '\\\":") + String(' + value + ') + String("}");\n';
  code += '  sf_mqtt_client.publish(sf_mqtt_topic_telemetry.c_str(), payload.c_str());\n';
  code += '}\n';
  return code;
};


Blockly.JavaScript['sfmqtt_publish_kv_stmt'] = function(block) {
  var key = sfmqttEscapeCppString(block.getFieldValue('key'));
  var value = Blockly.JavaScript.valueToCode(block, 'value', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += 'if (sf_mqtt_client.connected()) {\n';
  code += '  String payload = String("{\\\"' + key + '\\\":") + String(' + value + ') + String("}");\n';
  code += '  sf_mqtt_client.publish(sf_mqtt_topic_telemetry.c_str(), payload.c_str());\n';
  code += '}\n';
  return code;
};

Blockly.JavaScript['sfmqtt_publish_vpin_stmt'] = function(block) {
  var pin = Number(block.getFieldValue('pin'));
  var key = 'V' + pin;
  var value = Blockly.JavaScript.valueToCode(block, 'value', Blockly.JavaScript.ORDER_ATOMIC) || '0';
  var code = '';
  code += 'if (sf_mqtt_client.connected()) {\n';
  code += '  String payload = String("{\\\"' + key + '\\\":") + String(' + value + ') + String("}");\n';
  code += '  sf_mqtt_client.publish(sf_mqtt_topic_telemetry.c_str(), payload.c_str());\n';
  code += '}\n';
  return code;
};

Blockly.JavaScript['sfmqtt_on_command'] = function(block) {
  var suffix = sfmqttSafeSuffix(block);
  var prevFn = 'sf_mqtt_prev_handler_' + suffix;
  var handlerFn = 'sf_mqtt_user_handler_impl_' + suffix;
  var registeredFlag = 'sf_mqtt_registered_' + suffix;
  var statements = Blockly.JavaScript.statementToCode(block, 'callback');

  var code = '';
  code += '#VARIABLE void (*' + prevFn + ')(String, String) = nullptr;#END\n';
  code += '#VARIABLE bool ' + registeredFlag + ' = false;#END\n';
  code += '#FUNCTION\n';
  code += 'void ' + handlerFn + '(String topic, String payload) {\n';
  code += '  if (' + prevFn + ' != nullptr && ' + prevFn + ' != ' + handlerFn + ') { ' + prevFn + '(topic, payload); }\n';
  code += statements;
  code += '}\n';
  code += '#END\n';
  code += 'if (!' + registeredFlag + ') {\n';
  code += '  ' + prevFn + ' = sf_mqtt_user_handler;\n';
  code += '  sf_mqtt_user_handler = ' + handlerFn + ';\n';
  code += '  ' + registeredFlag + ' = true;\n';
  code += '}\n';
  return code;
};

Blockly.JavaScript['sfmqtt_on_vpin_received'] = function(block) {
  var pin = Number(block.getFieldValue('pin'));
  var key = 'V' + pin;
  var suffix = sfmqttSafeSuffix(block);
  var prevFn = 'sf_mqtt_prev_vpin_handler_' + suffix;
  var handlerFn = 'sf_mqtt_vpin_handler_impl_' + suffix;
  var registeredFlag = 'sf_mqtt_vpin_registered_' + suffix;
  var statements = Blockly.JavaScript.statementToCode(block, 'callback');

  var code = '';
  code += '#VARIABLE void (*' + prevFn + ')(String, String) = nullptr;#END\n';
  code += '#VARIABLE bool ' + registeredFlag + ' = false;#END\n';
  code += '#FUNCTION\n';
  code += 'void ' + handlerFn + '(String topic, String payload) {\n';
  code += '  if (' + prevFn + ' != nullptr && ' + prevFn + ' != ' + handlerFn + ') { ' + prevFn + '(topic, payload); }\n';
  code += '  String sf_vpin_key = String("' + key + '");\n';
  code += '  String sf_virtual_pin = sf_mqtt_json_text(payload, String("virtualPin"), String(""));\n';
  code += '  if (sf_virtual_pin == sf_vpin_key || sf_mqtt_json_has_key(payload, sf_vpin_key)) {\n';
  code += '    double sf_received_value = sf_mqtt_json_number(payload, sf_vpin_key, 0);\n';
  code += '    String sf_received_text = sf_mqtt_json_text(payload, sf_vpin_key, String(""));\n';
  code += statements;
  code += '  }\n';
  code += '}\n';
  code += '#END\n';
  code += 'if (!' + registeredFlag + ') {\n';
  code += '  ' + prevFn + ' = sf_mqtt_user_handler;\n';
  code += '  sf_mqtt_user_handler = ' + handlerFn + ';\n';
  code += '  ' + registeredFlag + ' = true;\n';
  code += '}\n';
  return code;
};


Blockly.JavaScript['sfmqtt_connected'] = function(block) {
  var code = 'sf_mqtt_client.connected()';
  return [code, Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript['sfmqtt_received_number'] = function(block) {
  return ['sf_received_value', Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript['sfmqtt_received_text'] = function(block) {
  return ['sf_received_text', Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript['sfmqtt_received_integer'] = function(block) {
  return ['(int)sf_received_value', Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript['sfmqtt_get_vpin'] = function(block) {
  var pin = Number(block.getFieldValue('pin'));
  return ['sf_vpin_vals[' + pin + ']', Blockly.JavaScript.ORDER_NONE];
};

