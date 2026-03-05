#include "PBLineSonic.h"

#include "BLEDevice.h"
#include "BLEServer.h"
#include "BLEUtils.h"
#include "BLE2902.h"
#include <ESP.h>
#include <string>

// Board-provided PID API (must be available in the selected board package)
extern int _NumofSensor;
extern int ReadLightSensor(int analog_CH);
extern int ADC_read(int analog_CH);
extern void motor(int pin, float speed_Motor);
extern void lineFollow_PID(int RUN_PID_speed, float KP, float KI, float KD);
extern void setFrontLineColor(const uint16_t _setFrontLineColor);
extern "C" unsigned int encoderB() __attribute__((weak));
extern "C" void Set_Mode_Sensor(int mode) __attribute__((weak));

namespace {
const char *kServiceUUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const char *kRxUUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
const char *kTxUUID = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

BLECharacteristic *g_rxChar = nullptr;
BLECharacteristic *g_txChar = nullptr;
bool g_started = false;
volatile bool g_sw1Cmd = false;
unsigned long g_sw1IgnoreUntil = 0;

PBLineSonicParams g_params[PB_LINESONIC_MAX_ID + 1];
int g_activeId = 1;
const int PB_LINESONIC_MAX_SEQ = 20;

struct PBLineSonicSeqStep {
  int mode;
  int value;
  float kp;
  float kd;
  int speed;
  int afterMs;
  int afterSpeed;
  int stopMs;
  int lineColor;
  int holdMs;
  int holdThreshold;
  int holdMode; // 0=off, 1=all black, 2=all white
};

PBLineSonicSeqStep g_seq[PB_LINESONIC_MAX_SEQ];
int g_seqCount = 0;

int parseMode(const String &val);

int sumSensors() {
  int sum = 0;
  for (int i = 0; i < _NumofSensor; ++i) {
    sum += ReadLightSensor(i);
  }
  return sum;
}

void sendText(const String &msg) {
  if (!g_txChar) return;
  String line = msg + "\n";
  g_txChar->setValue(line);
  g_txChar->notify();
}

void sendSensorsOnce() {
  int count = _NumofSensor;
  if (count <= 0) count = 8;
  if (count > 8) count = 8;

  String payload = "SENS=";
  for (int i = 0; i < count; ++i) {
    payload += String(ADC_read(i));
    if (i < count - 1) payload += ",";
  }
  sendText(payload);
}

void parseSequence(const String &payload) {
  g_seqCount = 0;
  String s(payload);
  s.trim();
  if (s.length() == 0) return;

  int start = 0;
  while (start < s.length() && g_seqCount < PB_LINESONIC_MAX_SEQ) {
    int semi = s.indexOf(';', start);
    if (semi < 0) semi = s.length();
    String step = s.substring(start, semi);
    step.trim();
    if (step.length() == 0) {
      start = semi + 1;
      continue;
    }

    int comma = 0;
    int last = 0;
    int partIndex = 0;
    int mode = PB_LS_TIME;
    int value = 0;
    float kp = 0;
    float kd = 0;
    int speed = 0;
    int afterMs = 0;
    int afterSpeed = 0;
    int stopMs = 0;
    int lineColor = 0;
    int holdMs = 0;
    int holdThreshold = 0;
    int holdMode = 0;
    while (true) {
      comma = step.indexOf(',', last);
      if (comma < 0) comma = step.length();
      String token = step.substring(last, comma);
      token.trim();
      if (partIndex == 0) mode = parseMode(token);
      if (partIndex == 1) value = token.toInt();
      if (partIndex == 2) kp = token.toFloat();
      if (partIndex == 3) kd = token.toFloat();
      if (partIndex == 4) speed = token.toInt();
      if (partIndex == 5) afterMs = token.toInt();
      if (partIndex == 6) afterSpeed = token.toInt();
      if (partIndex == 7) stopMs = token.toInt();
      if (partIndex == 8) lineColor = token.toInt();
      if (partIndex == 9) holdMs = token.toInt();
      if (partIndex == 10) holdThreshold = token.toInt();
      if (partIndex == 11) holdMode = token.toInt();
      partIndex++;
      if (comma >= step.length()) break;
      last = comma + 1;
    }

    g_seq[g_seqCount++] = {mode, value, kp, kd, speed, afterMs, afterSpeed, stopMs, lineColor, holdMs, holdThreshold, holdMode};
    start = semi + 1;
  }
}

void parseSequencePd(const String &payload) {
  if (g_seqCount <= 0) return;
  String s(payload);
  s.trim();
  if (s.length() == 0) return;

  int start = 0;
  int idx = 0;
  while (start < s.length() && idx < g_seqCount) {
    int semi = s.indexOf(';', start);
    if (semi < 0) semi = s.length();
    String step = s.substring(start, semi);
    step.trim();
    if (step.length() == 0) {
      start = semi + 1;
      continue;
    }

    int comma = 0;
    int last = 0;
    int partIndex = 0;
    float kp = g_seq[idx].kp;
    float kd = g_seq[idx].kd;
    int speed = g_seq[idx].speed;
    while (true) {
      comma = step.indexOf(',', last);
      if (comma < 0) comma = step.length();
      String token = step.substring(last, comma);
      token.trim();
      if (partIndex == 0) kp = token.toFloat();
      if (partIndex == 1) kd = token.toFloat();
      if (partIndex == 2) speed = token.toInt();
      partIndex++;
      if (comma >= step.length()) break;
      last = comma + 1;
    }

    g_seq[idx].kp = kp;
    g_seq[idx].kd = kd;
    g_seq[idx].speed = speed;
    idx++;
    start = semi + 1;
  }
}

int parseMode(const String &val) {
  String v = val;
  v.trim();
  v.toUpperCase();
  if (v == "0" || v == "TIME" || v == "MS") return PB_LS_TIME;
  if (v == "1" || v == "PULSE" || v == "PULSES" || v == "ENC") return PB_LS_PULSE;
  if (v == "2" || v == "CHECKSUM" || v == "SUM" || v == "SENSOR") return PB_LS_CHECKSUM;
  return PB_LS_TIME;
}

void applyToken(const String &key, const String &value) {
  if (key == "ID") {
    int nextId = value.toInt();
    if (nextId < 1) nextId = 1;
    if (nextId > PB_LINESONIC_MAX_ID) nextId = PB_LINESONIC_MAX_ID;
    g_activeId = nextId;
    return;
  }
  if (key == "KP") {
    g_params[g_activeId].kp = value.toFloat();
    g_params[g_activeId].valid = true;
    return;
  }
  if (key == "KD") {
    g_params[g_activeId].kd = value.toFloat();
    g_params[g_activeId].valid = true;
    return;
  }
  if (key == "SPEED") {
    g_params[g_activeId].speed = value.toInt();
    g_params[g_activeId].valid = true;
    return;
  }
  if (key == "MODE") {
    g_params[g_activeId].mode = parseMode(value);
    g_params[g_activeId].valid = true;
    return;
  }
  if (key == "VALUE") {
    g_params[g_activeId].value = value.toInt();
    g_params[g_activeId].valid = true;
    return;
  }
  if (key == "SW1") {
    if (millis() >= g_sw1IgnoreUntil) {
      g_sw1Cmd = value.toInt() != 0;
    }
    return;
  }
  if (key == "RESET") {
    if (value.toInt() != 0) {
      motor(1, 0);
      motor(2, 0);
      g_sw1Cmd = false;
      delay(50);
      ESP.restart();
    }
    return;
  }
  if (key == "SENS") {
    if (value.toInt() != 0) {
      sendSensorsOnce();
    }
    return;
  }
}

void parsePayload(const String &raw) {
  String s(raw);
  s.trim();
  if (s.length() == 0) return;
  if (s.startsWith("SEQPD=") || s.startsWith("seqpd=")) {
    parseSequencePd(s.substring(6));
    return;
  }
  if (s.startsWith("SEQ=") || s.startsWith("seq=")) {
    parseSequence(s.substring(4));
    return;
  }

  int start = 0;
  while (start < s.length()) {
    int comma = s.indexOf(',', start);
    if (comma < 0) comma = s.length();
    String part = s.substring(start, comma);
    part.trim();

    int eq = part.indexOf('=');
    if (eq > 0) {
      String key = part.substring(0, eq);
      String val = part.substring(eq + 1);
      key.trim();
      val.trim();
      key.toUpperCase();
      applyToken(key, val);
    }

    start = comma + 1;
  }
}

void parsePayload(const std::string &raw) {
  parsePayload(String(raw.c_str()));
}

class RxCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *pCharacteristic) override {
    auto value = pCharacteristic->getValue();
    if (value.length() > 0) {
      Serial.println("PBLineSonic RX");
      parsePayload(value);
      sendText("ACK");
    }
  }
};
} // namespace

extern "C" void PBLineSonic_begin(const char *name) {
  if (g_started) return;
  g_started = true;
  g_sw1Cmd = false;
  g_sw1IgnoreUntil = millis() + 1500;

  BLEDevice::init(name);
  BLEServer *server = BLEDevice::createServer();
  BLEService *service = server->createService(kServiceUUID);

  g_rxChar = service->createCharacteristic(
      kRxUUID, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  g_rxChar->setCallbacks(new RxCallbacks());

  g_txChar = service->createCharacteristic(
      kTxUUID, BLECharacteristic::PROPERTY_NOTIFY | BLECharacteristic::PROPERTY_READ);
  g_txChar->setNotifyProperty(true);
  g_txChar->addDescriptor(new BLE2902());
  service->start();
  BLEAdvertising *advertising = BLEDevice::getAdvertising();
  advertising->addServiceUUID(kServiceUUID);
  advertising->start();
}


extern "C" void PBLineSonic_runSequence(int runMode) {
  if (g_seqCount <= 0) return;
  bool stopOnFinish = (runMode == 0);
  for (int i = 0; i < g_seqCount; i++) {
    // Invert to match UI expectation: 0=Black, 1=White
    const uint16_t lineColor = (g_seq[i].lineColor == 0) ? 1 : 0;
    setFrontLineColor(lineColor);
    // Read the step live so PD+Speed updates can take effect during run.
    auto shouldHoldStraight = [&](int sum) -> bool {
      if (g_seq[i].holdMode == 1) return sum >= g_seq[i].holdThreshold; // all black
      if (g_seq[i].holdMode == 2) return sum <= g_seq[i].holdThreshold; // all white
      return false;
    };

    if (g_seq[i].mode == PB_LS_TIME) {
      unsigned long start = millis();
      int value = g_seq[i].value;
      while (millis() - start < (unsigned long)value) {
        if (g_seq[i].holdMode != 0 && g_seq[i].holdMs > 0 && shouldHoldStraight(sumSensors())) {
          unsigned long holdStart = millis();
          while (millis() - holdStart < (unsigned long)g_seq[i].holdMs) {
            motor(1, g_seq[i].speed);
            motor(2, g_seq[i].speed);
          }
          continue;
        }
        lineFollow_PID(g_seq[i].speed, g_seq[i].kp, 0, g_seq[i].kd);
      }
      if (g_seq[i].afterMs > 0) {
          unsigned long afterStart = millis();
          int afterSpeed = g_seq[i].afterSpeed > 0 ? g_seq[i].afterSpeed : g_seq[i].speed;
          while (millis() - afterStart < (unsigned long)g_seq[i].afterMs) {
            lineFollow_PID(afterSpeed, g_seq[i].kp, 0, g_seq[i].kd);
          }
        }
    } else if (g_seq[i].mode == PB_LS_PULSE) {
      if (encoderB != nullptr) {
        long start = (long)encoderB();
        int value = g_seq[i].value;
        while (labs((long)encoderB() - start) < value) {
          if (g_seq[i].holdMode != 0 && g_seq[i].holdMs > 0 && shouldHoldStraight(sumSensors())) {
            unsigned long holdStart = millis();
            while (millis() - holdStart < (unsigned long)g_seq[i].holdMs) {
              motor(1, g_seq[i].speed);
              motor(2, g_seq[i].speed);
            }
            continue;
          }
          lineFollow_PID(g_seq[i].speed, g_seq[i].kp, 0, g_seq[i].kd);
        }
        if (g_seq[i].afterMs > 0) {
          unsigned long afterStart = millis();
          int afterSpeed = g_seq[i].afterSpeed > 0 ? g_seq[i].afterSpeed : g_seq[i].speed;
          while (millis() - afterStart < (unsigned long)g_seq[i].afterMs) {
            lineFollow_PID(afterSpeed, g_seq[i].kp, 0, g_seq[i].kd);
          }
        }
      } else {
        if (g_seq[i].holdMode != 0 && g_seq[i].holdMs > 0 && shouldHoldStraight(sumSensors())) {
          unsigned long holdStart = millis();
          while (millis() - holdStart < (unsigned long)g_seq[i].holdMs) {
            motor(1, g_seq[i].speed);
            motor(2, g_seq[i].speed);
          }
        } else {
          lineFollow_PID(g_seq[i].speed, g_seq[i].kp, 0, g_seq[i].kd);
        }
        if (g_seq[i].afterMs > 0) {
          unsigned long afterStart = millis();
          int afterSpeed = g_seq[i].afterSpeed > 0 ? g_seq[i].afterSpeed : g_seq[i].speed;
          while (millis() - afterStart < (unsigned long)g_seq[i].afterMs) {
            lineFollow_PID(afterSpeed, g_seq[i].kp, 0, g_seq[i].kd);
          }
        }
      }
    } else if (g_seq[i].mode == PB_LS_CHECKSUM) {
      int value = g_seq[i].value;
      while (sumSensors() < value) {
        if (g_seq[i].holdMode != 0 && g_seq[i].holdMs > 0 && shouldHoldStraight(sumSensors())) {
          unsigned long holdStart = millis();
          while (millis() - holdStart < (unsigned long)g_seq[i].holdMs) {
            motor(1, g_seq[i].speed);
            motor(2, g_seq[i].speed);
          }
          continue;
        }
        lineFollow_PID(g_seq[i].speed, g_seq[i].kp, 0, g_seq[i].kd);
      }
      if (g_seq[i].afterMs > 0) {
          unsigned long afterStart = millis();
          int afterSpeed = g_seq[i].afterSpeed > 0 ? g_seq[i].afterSpeed : g_seq[i].speed;
          while (millis() - afterStart < (unsigned long)g_seq[i].afterMs) {
            lineFollow_PID(afterSpeed, g_seq[i].kp, 0, g_seq[i].kd);
          }
        }
    }
    if (g_seq[i].stopMs > 0) {
      motor(1, 0);
      motor(2, 0);
      delay(g_seq[i].stopMs);
    }
  }
  if (stopOnFinish) {
    motor(1, 0);
    motor(2, 0);
  }
}

extern "C" void PBLineSonic_setModeSensor(int mode) {
  if (Set_Mode_Sensor != nullptr) {
    Set_Mode_Sensor(mode);
  }
}

extern "C" void PBLineSonic_sendAdcAll() {
  int sum = 0;
  for (int i = 0; i < _NumofSensor; ++i) {
    sum += ReadLightSensor(i);
  }

  String payload = "SENS=";
  for (int i = 0; i < _NumofSensor; ++i) {
    payload += String(ReadLightSensor(i));
    if (i < _NumofSensor - 1) payload += ",";
  }
  payload += ",SUM=" + String(sum);
  sendText(payload);
}

extern "C" bool PBLineSonic_takeSW1() {
  if (!g_sw1Cmd) return false;
  g_sw1Cmd = false;
  return true;
}

extern "C" void PBLineSonic_waitSW1Command() {
  while (!PBLineSonic_takeSW1()) {
    delay(1);
  }
}
