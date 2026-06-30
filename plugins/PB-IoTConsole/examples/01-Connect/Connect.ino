#include <WiFi.h>
#include <WiFiClient.h>
#include <PubSubClient.h>

// ---- ตั้งค่า WiFi และ IoTConsole Token ----
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* IOTCONSOLE_TOKEN = "sf_your_token_here";

// ---- MQTT Server (PrinceBot IoTConsole) ----
const char* MQTT_HOST = "mqtt.princebot.co.th";
const int   MQTT_PORT = 1883;

WiFiClient   wifiClient;
PubSubClient mqttClient(wifiClient);

String topicTelemetry;
String topicCommand;
String topicStatus;
unsigned long lastReconnect = 0;

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  // รับข้อมูลจาก dashboard ที่นี่
}

void connectMQTT() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (mqttClient.connected()) return;
  unsigned long now = millis();
  if (now - lastReconnect < 3000) return;
  lastReconnect = now;
  String clientId = "nkp_" + String(IOTCONSOLE_TOKEN).substring(0, 12);
  if (mqttClient.connect(clientId.c_str(), "", "",
      topicStatus.c_str(), 0, true, "{\"online\":false}")) {
    Serial.println("[MQTT] Connected!");
    mqttClient.publish(topicStatus.c_str(), "{\"online\":true}", true);
    mqttClient.subscribe(topicCommand.c_str());
  }
}

void setup() {
  Serial.begin(115200);
  delay(2000);

  // เชื่อมต่อ WiFi
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("[IoT] Connecting WiFi");
  unsigned long t = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t < 30000) {
    delay(300); Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED)
    Serial.println("[IoT] WiFi OK: " + WiFi.localIP().toString());

  // ตั้งค่า MQTT topics
  String prefix = "smartfarm";
  topicTelemetry = prefix + "/" + IOTCONSOLE_TOKEN + "/telemetry";
  topicCommand   = prefix + "/" + IOTCONSOLE_TOKEN + "/command";
  topicStatus    = prefix + "/" + IOTCONSOLE_TOKEN + "/status";

  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
  connectMQTT();
}

void loop() {
  // reconnect WiFi ถ้าหลุด
  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long wifiRetry = 0;
    if (millis() - wifiRetry > 5000) { wifiRetry = millis(); WiFi.reconnect(); }
  } else {
    connectMQTT();
    mqttClient.loop();
  }
}