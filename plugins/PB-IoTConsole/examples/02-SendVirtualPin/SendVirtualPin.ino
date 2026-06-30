#include <WiFi.h>
#include <WiFiClient.h>
#include <PubSubClient.h>

const char* WIFI_SSID        = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD    = "YOUR_WIFI_PASSWORD";
const char* IOTCONSOLE_TOKEN = "sf_your_token_here";
const char* MQTT_HOST        = "mqtt.princebot.co.th";
const int   MQTT_PORT        = 1883;

WiFiClient   wifiClient;
PubSubClient mqttClient(wifiClient);

String topicTelemetry;
String topicCommand;
String topicStatus;
unsigned long lastReconnect = 0;

void mqttCallback(char* topic, byte* payload, unsigned int length) {}

void connectMQTT() {
  if (WiFi.status() != WL_CONNECTED || mqttClient.connected()) return;
  if (millis() - lastReconnect < 3000) return;
  lastReconnect = millis();
  String clientId = "nkp_" + String(IOTCONSOLE_TOKEN).substring(0, 12);
  if (mqttClient.connect(clientId.c_str(), "", "",
      topicStatus.c_str(), 0, true, "{\"online\":false}")) {
    mqttClient.publish(topicStatus.c_str(), "{\"online\":true}", true);
    mqttClient.subscribe(topicCommand.c_str());
  }
}

void setup() {
  Serial.begin(115200);
  delay(2000);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long t = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t < 30000) delay(300);

  String prefix   = "smartfarm";
  topicTelemetry  = prefix + "/" + IOTCONSOLE_TOKEN + "/telemetry";
  topicCommand    = prefix + "/" + IOTCONSOLE_TOKEN + "/command";
  topicStatus     = prefix + "/" + IOTCONSOLE_TOKEN + "/status";
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
  connectMQTT();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long r = 0;
    if (millis() - r > 5000) { r = millis(); WiFi.reconnect(); }
    return;
  }
  connectMQTT();
  mqttClient.loop();

  // ส่งค่าไปยัง Virtual Pin V0 ทุก 5 วินาที
  if (mqttClient.connected()) {
    static unsigned long lastSend = 0;
    if (millis() - lastSend >= 5000) {
      lastSend = millis();
      float sensorValue = 42.0;  // เปลี่ยนเป็นค่าเซนเซอร์จริง
      String payload = String("{\"V0\":") + String(sensorValue) + String("}");
      mqttClient.publish(topicTelemetry.c_str(), payload.c_str());
      Serial.println("[IoT] Sent V0 = " + String(sensorValue));
    }
  }
}