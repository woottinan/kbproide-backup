

#include "NKP_V2.h"
#ifndef I2C_ADDR
#define I2C_ADDR 0x69
#endif

#include "PuppyBotIMU.h"
#include "PuppyBotTurnPID.h"
#include "KB_PIDFollowHelpers.h"

void setup() {
  Serial.begin(115200);

  NKP_V2();
  beep();
  display.clearDisplay();
  /* setup code */

  /* block setup */
}

void loop() {
  if (status_resetYaw180 == 1) {
    resetGyro();
    status_resetYaw180 = 0;
  }
}
