#include <Arduino.h>
#include "NKP_ONE.h"

#ifndef I2C_ADDR
#define I2C_ADDR 0x69
#endif

#include "PuppyBotIMU.h"
#include "PuppyBotTurnPID.h"

typedef float Number;
typedef int Boolean;

#include <Ps3Controller.h>
int isconected = 0;
float posS1 = 90;
float posS2 = 90;
void notify() {
  if (Ps3.data.button.cross) {
    int timer = millis();
    posS1 -= 1;
  }
  if (Ps3.data.button.triangle) {
    posS1 += 1;
  }
  if (Ps3.data.button.square) {
    posS2 -= 1;
  }
  if (Ps3.data.button.circle) {
    posS2 += 1;
  }
  if (posS1 > 90) posS1 = 90;
  if (posS1 < 5) posS1 = 5;
  if (posS2 > 90) posS2 = 90;
  if (posS2 < 10) posS2 = 10;
  servo(1, (int)posS1);
  servo(2, (int)posS2);
}
void onConnect() {
  isconected = 1;
}
void onDisConnect() {
  isconected = 0;
}
#include <Ps3Controller.h>
#include <esp_system.h>
#include <esp_bt_device.h>
#include <Ps3Controller.h>

void setup() {
  NKP_ONE();
  Serial.begin(115200);
  Wire.begin();

  Ps3.attach(notify);
  Ps3.attachOnConnect(onConnect);
  Ps3.attachOnDisconnect(onDisConnect);
  Ps3.begin();
  Serial.println("Ready.");
  wait();
}
void loop() {
  {
    String address = Ps3.getAddress();
    if (address.length() == 0) {
      // อ่านแบบปลอดภัย: ไม่ต้องสตาร์ต BT stack
      uint8_t mac_bt[6];
      if (esp_read_mac(mac_bt, ESP_MAC_BT) == ESP_OK) {
        char buf[18];
        sprintf(buf, "%02X:%02X:%02X:%02X:%02X:%02X", mac_bt[0], mac_bt[1],
                mac_bt[2], mac_bt[3], mac_bt[4], mac_bt[5]);
        address = String(buf);
      } else {
        // เผื่อกรณีพิเศษ ลองอ่านจาก BT stack ถ้ามี
        const uint8_t *bdaddr = esp_bt_dev_get_address();
        if (bdaddr) {
          char buf[18];
          sprintf(buf, "%02X:%02X:%02X:%02X:%02X:%02X", bdaddr[0], bdaddr[1],
                  bdaddr[2], bdaddr[3], bdaddr[4], bdaddr[5]);
          address = String(buf);
        } else {
          address = String("");
        }
      }
    }
    Serial.print("The ESP32's Bluetooth MAC address is: ");
    Serial.println(address);
  }
  if ((Ps3.isConnected() ? Ps3.data.analog.stick.ry : 0) < 0) {
    motor(1, 1, 50);
    motor(2, 1, 50);
  } else if ((Ps3.isConnected() ? Ps3.data.analog.stick.ry : 0) > 0) {
    motor(1, 2, 50);
    motor(2, 2, 50);
  } else if ((Ps3.isConnected() ? Ps3.data.analog.stick.rx : 0) < 0) {
    motor(1, 2, 30);
    motor(2, 1, 30);
  } else if ((Ps3.isConnected() ? Ps3.data.analog.stick.rx : 0) > 0) {
    motor(1, 1, 30);
    motor(2, 2, 30);
  } else {
    ao();
  }

  if (status_resetYaw180 == 1) {
    resetGyro();
    status_resetYaw180 = 0;
  }
}
