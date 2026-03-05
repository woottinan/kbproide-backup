#include <Arduino.h>
#include <KB_music.h>
#include <puppybot.h>


#ifndef I2C_ADDR
#define I2C_ADDR 0x69
#endif


#include "PuppyBotIMU.h"
#include "PuppyBotTurnPID.h"
#include "KB_PIDFollowHelpers.h"

typedef float Number;
typedef int Boolean;

${EXTINC}
${VARIABLE}
${FUNCTION}

void setup() {
  
  puppybot_setup();
  Serial.begin(115200);
  Serial.print("Runing.....");
  ${SETUP_CODE}
  ${BLOCKSETUP}
  // encoder.begin();
}

void loop() {
  ${LOOP_CODE}
  ${LOOP_EXT_CODE}
  if (status_resetYaw180 == 1) {
    resetGyro();
    status_resetYaw180 = 0;
  }
}
