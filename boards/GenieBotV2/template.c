#include <Arduino.h>

float yaw_loop1 = 0;
float Con_yaw_loop1 = 0;
float offset_yaw_loop1 = 0;
uint8_t status_resetYaw = 0;
uint8_t status_resetYaw180 = 0;
int offset_setpoint = 0;

#include <GenieBot.h>
#include <pio_encoder.h>



#ifndef I2C_ADDR
#define I2C_ADDR 0x69
#endif

#include "PuppyBotIMU.h"
#include "PuppyBotTurnPID.h"
#include "DFRobot_VL53L0X.h"
DFRobot_VL53L0X sensor;
#include "function_GenieBot.h"





typedef int Number;
typedef int Boolean;

${EXTINC}
${VARIABLE}
${FUNCTION}


void setup() {
  	

  GenieBot_setup();
  adc.begin(10, 11, 12, 13);
  set_data_for_turnDirection(1, 12, 40, 1, 0.01);
  PID_NumPin = 7;
  PID_set_Pin(1, 2, 3, 4, 5, 6, 7, 8, 9); 
  sensor.begin(0x50);
  sensor.setMode(sensor.eContinuous,sensor.eHigh);
  sensor.start();

  wait_SW1();
  ${SETUP_CODE}
  ${BLOCKSETUP}

}

void loop() {
	 
  ${LOOP_CODE}
  ${LOOP_EXT_CODE}
  
}
void setup1(){
  delay(1000);
  initIMU();
  updateIMU_fine_offset_Yaw(300);
  offset_yaw_loop1 = getOffsetYaw();

}
void loop1(){
  if(status_resetYaw == 1){
    status_resetYaw = 0;
    resetContinuousYaw();
  }
  if(status_resetYaw180 == 1){
    resetGyro();
    status_resetYaw180 = 0;
    
  }
  yaw_loop1 = getYaw();
  Con_yaw_loop1 = getContinuousYaw();
  
}