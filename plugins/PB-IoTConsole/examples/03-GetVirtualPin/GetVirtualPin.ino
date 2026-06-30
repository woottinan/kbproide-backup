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

String topicTelemetry, topicCommand, topicStatus;
unsigned long lastReconnect = 0;

// ---- เก็บค่า Virtual Pin ล่าสุด ----
double sf_vpin_vals[32] = {0};

void parseVPins(const String& payload) {
  for (int i = 0; i < 32; i++) {
    String key = "V" + String(i);
    String pat = "\"" + key + "\"";
    int pos = payload.indexOf(pat);
    if (pos < 0) continue;
    int col = payload.indexOf(":", pos + pat.length());
    if (col < 0) continue;
    sf_vpin_vals[i] = payload.substring(col + 1).toFloat();
  }
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String p = "";
  for (unsigned int i = 0; i < length; i++) p += (char)payload[i];
  parseVPins(p);
}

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

  String prefix  = "smartfarm";
  topicTelemetry = prefix + "/" + IOTCONSOLE_TOKEN + "/telemetry";
  topicCommand   = prefix + "/" + IOTCONSOLE_TOKEN + "/command";
  topicStatus    = prefix + "/" + IOTCONSOLE_TOKEN + "/status";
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

  // อ่านค่าล่าสุดของ Virtual Pin V0 (ส่งมาจาก dashboard)
  double vpin_value = sf_vpin_vals[0];
  Serial.println("[IoT] V0 = " + String(vpin_value));
  delay(500);
}