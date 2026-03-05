// #include "PuppyBotIMU.h"
// #include <math.h>  // ใช้ fmod()

// enum Direction_turnPID { NORTH = 0,
//                  EAST = 1,
//                  SOUTH = 2,
//                  WEST = 3 };

// int Direction_turnPIDIndex = NORTH;  
// float previousYaw_turnPID = 0;      

// float preverror_turnPID = 0;
// float integral_turn = 0;
// float turnDirection_PID_KP=2,turnDirection_PID_KD=0;
// int speedMin_turnDirection = 15,speedMax_turnDirection = 60;
// int error_for_turnPID = 1;

// void set_data_for_turnDirection(int error_PID,int speedMin,int speedMax,float KP,float KD){
//   turnDirection_PID_KP = KP;
//   turnDirection_PID_KD = KD;
//   speedMin_turnDirection = speedMin;
//   speedMax_turnDirection = speedMax;
//   error_for_turnPID = error_PID;
// }


// float shortestAngle(float currentAngle, float targetAngle) {
//     float error = fmod((targetAngle - currentAngle + 540), 360) - 180;
//     return error;
// }


// void turnPID(float targetYaw_turnPID, int speedTurn_min, int speedTurn_max, float kp_turnPID, float kd_turnPID) {
//   unsigned long startTime = millis();
//   integral_turn = 0;
//   int stableCount = 0;
//   int overshootCount = 0;
//   bool hasOvershoot = false;
  
//   float preverror_turnPID = shortestAngle(getContinuousYaw(), targetYaw_turnPID);

//   while (true) {
//     updateContinuousYaw();
//     float current_Yaw = getContinuousYaw();

//     // เรียกใช้ shortestAngle อย่างถูกต้องเพื่อจัดการ wrap-around
//     float error_turnPID = shortestAngle(current_Yaw, targetYaw_turnPID);

//     if ((preverror_turnPID > 0 && error_turnPID < 0) || (preverror_turnPID < 0 && error_turnPID > 0)) {
//       hasOvershoot = true;
//       overshootCount++;
//     }

//     unsigned long now = millis();
//     float deltaTime = max((now - startTime) / 1000.0, 0.001);
//     startTime = now;

//     integral_turn += error_turnPID * deltaTime;
//     integral_turn = constrain(integral_turn, -50, 50);
//     float derivative = (error_turnPID - preverror_turnPID) / deltaTime;
//     float output = kp_turnPID * error_turnPID + kd_turnPID * derivative;

//     int speed = constrain(abs(output), speedTurn_min, speedTurn_max);

//     if (output < 0) {
//       motor(1, -speed);
//       motor(2, speed);
//       motor(3, -speed);
//       motor(4, speed);
//     } else {
//       motor(1, speed);
//       motor(2, -speed);
//       motor(3, speed);
//       motor(4, -speed);
//     }

//     if (overshootCount > 10) {
//       ao();
//       delay(10);
//       ao();
//       break;
//     }

//     if (abs(error_turnPID) < error_for_turnPID && hasOvershoot && overshootCount >= 1) {
//       stableCount++;
//       if (stableCount > 5) {
//         ao();
//         delay(10);
//         ao();
//         break;
//       }
//     } else {
//       stableCount = 0;
//     }

//     if (millis() - startTime > 5000) {
//       Serial.println("Timeout! Exiting loop...");
//       ao();
//       break;
//     }

//     preverror_turnPID = error_turnPID;
//   }
// }


// void turn_45() {
//   float targetYaw_turnPID = getOffsetYaw() - 135;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_90() {
//   float targetYaw_turnPID = getOffsetYaw() -90 ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_135() {
//   float targetYaw_turnPID = getOffsetYaw() -45 ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_180() {
//   float targetYaw_turnPID = getOffsetYaw() ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_225() {
//   float targetYaw_turnPID = getOffsetYaw() + 45 ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_270() {
//   float targetYaw_turnPID = getOffsetYaw() + 90 ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_315() {
//   float targetYaw_turnPID = getOffsetYaw() +135 ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turn_360() {
//   float targetYaw_turnPID = getOffsetYaw() +180 ;
//   targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
// void turnByAngle(int turnAngle) {
//   updateContinuousYaw();
//   float currentYaw = getContinuousYaw();  
//   float targetYaw = currentYaw + turnAngle;

//   targetYaw = fmod(targetYaw, 360);

//   turnPID(targetYaw, speedMin_turnDirection, speedMax_turnDirection, turnDirection_PID_KP, turnDirection_PID_KD);

//   resetContinuousYaw();
// }



// float normalizeAngle(float angle) {
//     while (angle > 180) angle -= 360;
//     while (angle <= -180) angle += 360;
//     return angle;
// }

// void moveStraightPID(int Movedirection, float targetYaw_straight, int speedBase, float duration, float kp_straight, float ki_straight, float kd_straight,int Slow) {
//     unsigned long startTime = millis();
//     unsigned long startTime_reduc = millis();
//     unsigned long endTime = startTime + duration; 
//     float integral_straight = 0, preverror_straight = 0;

//     while (millis() < endTime) {  
//         updateContinuousYaw();  
//         float current_Yaw = getContinuousYaw();
        
//         // 🔥 ใช้ normalizeAngle() เพื่อลดปัญหาการเปลี่ยนทิศทางผิดพลาด
//         float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

//         unsigned long now = millis();
//         float deltaTime = max((now - startTime) / 1000.0, 0.001);
//         startTime = now;

//         integral_straight += error_straight * deltaTime;
//         integral_straight = constrain(integral_straight, -50, 50);  
//         float derivative = (error_straight - preverror_straight) / deltaTime;
//         float output = kp_straight * error_straight + ki_straight * integral_straight + kd_straight * derivative;

//         preverror_straight = error_straight;
//         int rightSpeed;
//         int leftSpeed;

//         if(Slow == 1){
//           unsigned long elapsedTime = now - startTime_reduc;
//           long timeError = endTime - now;
//           float speedReduction;
//           if (timeError <= 500 && timeError > 0) {
//             speedReduction = timeError * 0.01;
//             speedReduction = constrain(speedReduction, 0, speedBase);
//           } else if (timeError <= 0) {
//             speedReduction = 0;  // หยุดเมื่อครบเวลา
//           } else {
//             speedReduction = speedBase; // ก่อนถึงช่วงชะลอ ให้เต็มที่
//           }
//           rightSpeed = constrain(speedReduction - output, 10, 100);
//           leftSpeed = constrain(speedReduction + output, 10, 100);
//         }
//         else{
//           rightSpeed = constrain(speedBase - output, 20, 100);
//           leftSpeed = constrain(speedBase + output, 20, 100);
//         }

    
//         if (Movedirection == 0) {  // เดินหน้า
//             motor(1, leftSpeed);
//             motor(2, rightSpeed);
//             motor(3, leftSpeed);
//             motor(4, rightSpeed);
//         } else {  // ถอยหลัง
//             motor(1, -rightSpeed);
//             motor(2, -leftSpeed);
//             motor(3, -rightSpeed);
//             motor(4, -leftSpeed);
//         }

//         // 🔍 Debug แสดงค่ามุมและค่า PID
//         // Serial.print("Current Yaw: "); Serial.print(current_Yaw);
//         // Serial.print(" Target Yaw: "); Serial.print(targetYaw_straight);
//         // Serial.print(" Error: "); Serial.print(error_straight);
//         // Serial.print(" PID Output: "); Serial.print(output);
//         // Serial.print(" Left Speed: "); Serial.print(leftSpeed);
//         // Serial.print(" Right Speed: "); Serial.println(rightSpeed);
//     }

//     ao(); delay(10);
//     ao(); delay(10);
// }


// 
// 
// void MoveStraightDirection(int Movedirection, int targetYaw_straight, int speedBase, float duration, float kp_straight, float ki_straight, float kd_straight,int Slow) {
//     float targetYaw_MovePID = 0;
//     float currentYaw = getOffsetYaw(); // อ่านค่าปัจจุบัน

//     if (getContinuousYaw() >= 360 || getContinuousYaw() <= 0) {
//         resetContinuousYaw();
//     }

//     // คำนวณเป้าหมายตามทิศทาง
//     switch (targetYaw_straight) {
//         case 0: // N (North)
//             targetYaw_MovePID = currentYaw;
//             break;
//         case 1: // E (East)
//             targetYaw_MovePID = currentYaw + 90;
//             break;
//         case 2: // S (South)
//             targetYaw_MovePID = currentYaw + 180;
//             break;
//         case 3: // W (West)
//             targetYaw_MovePID = currentYaw - 90;
//             break;
//         case 4: // W (West)
//             targetYaw_MovePID = currentYaw - 135;
//             break;
//         case 5: // W (West)
//             targetYaw_MovePID = currentYaw - 45;
//             break;
//         case 6: // W (West)
//             targetYaw_MovePID = currentYaw + 45;
//             break;
//         case 7: // W (West)
//             targetYaw_MovePID = currentYaw +135;
//             break;
//     }

//     // 🔥 ใช้ normalizeAngle() ป้องกันมุมเกิน 360° หรือติดลบ
//     targetYaw_MovePID = normalizeAngle(targetYaw_MovePID);

//     Serial.print("Move Direction: "); Serial.print(Movedirection);
//     Serial.print(" Target Yaw MovePID: "); Serial.println(targetYaw_MovePID);

//     moveStraightPID(Movedirection, targetYaw_MovePID, speedBase, duration, kp_straight, ki_straight, kd_straight,Slow);
// }



// // void moveStraightPID(int Movedirection ,float targetYaw_straight, int speedBase, float duration ,float kp_straight,float ki_straight, float kd_straight) {
// //   unsigned long startTime = millis();
// //   unsigned long endTime = startTime + (duration); 
// //   float integral_straight = 0,preverror_straight=0;
// //   int stableCount = 0;

// //   while (millis() < endTime) {  
// //     updateContinuousYaw();  
// //     float current_Yaw = getContinuousYaw();
// //     float error_straight = targetYaw_straight - current_Yaw;

// //     unsigned long now = millis();
// //     float deltaTime = max((now - startTime) / 1000.0, 0.001);
// //     startTime = now;

// //     integral_straight += error_straight * deltaTime;
// //     integral_straight = constrain(integral_straight, -50, 50);  
// //     float derivative = (error_straight - preverror_straight) / deltaTime;
// //     float output = kp_straight * error_straight + ki_straight * integral_straight + kd_straight * derivative;

// //     preverror_straight = error_straight;
// //     int rightSpeed = constrain(speedBase - output, 20, 100);
// //     int leftSpeed = constrain(speedBase + output, 20, 100);

// //     if(Movedirection == 0){
// //       motor(1, leftSpeed);
// //       motor(2, rightSpeed);
// //       motor(3, leftSpeed);
// //       motor(4, rightSpeed);
// //     }
// //     else{
// //       motor(1, -rightSpeed);
// //       motor(2, -leftSpeed);
// //       motor(3, -rightSpeed);
// //       motor(4, -leftSpeed);
// //     }

    
// //     Serial.print("  current_Yaw: "); Serial.print(current_Yaw);
// //     Serial.print("  error_straight: "); Serial.print(error_straight);
// //     Serial.print("  output: "); Serial.print(output);
// //     Serial.print("  leftSpeed: "); Serial.print(leftSpeed);
// //     Serial.print("  rightSpeed: "); Serial.println(rightSpeed);
// //   }
// //   ao();
// //   delay(20);
// //   ao();
// //   delay(20);
// //   ao();
// // }



// // void MoveStraightDirection(int Movedirection, int targetYaw_straight, int speedBase, float duration, float kp_straight, float ki_straight, float kd_straight) {
// //   float targetYaw_MovePID = 0;

// //   if (getContinuousYaw() > 360 || getContinuousYaw() < 0) {
// //     resetContinuousYaw();
// //   }

// //   // คำนวณ targetYaw ตามทิศทางที่เลือก
// //   if (targetYaw_straight == 0) {   // N (North)
// //     targetYaw_MovePID = getOffsetYaw();
// //   }
// //   else if (targetYaw_straight == 1) {   // E (East)
// //     targetYaw_MovePID = fmod((getOffsetYaw() + 90), 360);
// //   }
// //   else if (targetYaw_straight == 2) {   // S (South)
// //     targetYaw_MovePID = fmod((getOffsetYaw() + 180), 360);
// //   }
// //   else if (targetYaw_straight == 3) {   // W (West)
// //     targetYaw_MovePID = fmod((getOffsetYaw() - 90 + 360), 360);  // แก้ไขตรงนี้
// //   }

// //   moveStraightPID(Movedirection, targetYaw_MovePID, speedBase, duration, kp_straight, ki_straight, kd_straight);
// // }


// void MoveDirection_East() {
//   float targetYaw_turnPID = getOffsetYaw() + 90;
//   //updateContinuousYaw();
//   if (getContinuousYaw() < 100) {
//     targetYaw_turnPID = targetYaw_turnPID - 360;
//   }
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }

// void MoveDirection_South() {
//   float targetYaw_turnPID = getOffsetYaw() + 180;
//   if (getContinuousYaw() < 100) {
//     targetYaw_turnPID = targetYaw_turnPID - 360;
//   }
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }

// void MoveDirection_West() {
//   float targetYaw_turnPID = getOffsetYaw() - 90;
//   if (getContinuousYaw() >= 300) {
//     targetYaw_turnPID = targetYaw_turnPID + 360;
//   }
//   turnPID(targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
//   resetContinuousYaw();
// }
#include "PuppyBotIMU.h"
#include <math.h>  // ใช้ fmod()

enum Direction_turnPID { NORTH = 0,
                 EAST = 1,
                 SOUTH = 2,
                 WEST = 3 };

int Direction_turnPIDIndex = NORTH;  
float previousYaw_turnPID = 0;      

float preverror_turnPID = 0;
float integral_turn = 0;
float turnDirection_PID_KP=2,turnDirection_PID_KD=0;
int speedMin_turnDirection = 15,speedMax_turnDirection = 60;
int error_for_turnPID = 1;

void set_data_for_turnDirection(int error_PID,int speedMin,int speedMax,float KP,float KD){
  turnDirection_PID_KP = KP;
  turnDirection_PID_KD = KD;
  speedMin_turnDirection = speedMin;
  speedMax_turnDirection = speedMax;
  error_for_turnPID = error_PID;
}


float shortestAngle(float currentAngle, float targetAngle) {
    float error = fmod((targetAngle - currentAngle + 540), 360) - 180;
    return error;
}

void turnPID(int condition,float targetYaw_turnPID, int speedTurn_min, int speedTurn_max, float kp_turnPID, float kd_turnPID) {
  unsigned long startTime = millis();
  integral_turn = 0;
  int stableCount = 0;
  int overshootCount = 0;
  bool hasOvershoot = false;
  for(int i = 0;i<5;i++){updateContinuousYaw();}  
  float preverror_turnPID = shortestAngle(getContinuousYaw(), targetYaw_turnPID);

  while (true) {
    for(int i = 0;i<5;i++){updateContinuousYaw();}  
    float current_Yaw = getContinuousYaw();

    // เรียกใช้ shortestAngle อย่างถูกต้องเพื่อจัดการ wrap-around
    float error_turnPID = shortestAngle(current_Yaw, targetYaw_turnPID);

    if ((preverror_turnPID > 0 && error_turnPID < 0) || (preverror_turnPID < 0 && error_turnPID > 0)) {
      hasOvershoot = true;
      overshootCount++;
    }

    unsigned long now = millis();
    float deltaTime = max((now - startTime) / 1000.0, 0.001);
    startTime = now;

    integral_turn += error_turnPID * deltaTime;
    integral_turn = constrain(integral_turn, -50, 50);
    float derivative = (error_turnPID - preverror_turnPID) / deltaTime;
    float output = kp_turnPID * error_turnPID + kd_turnPID * derivative;

    int speed = constrain(abs(output), speedTurn_min, speedTurn_max);

    if (output < 0) {
      // เลี้ยวซ้าย
      if (condition == 1) {
        // 2 ล้อ (ซ้ายหยุด ขวาหมุนหน้า)
        motor(1, 0);
        motor(2, abs(speed));
        if(Set_Mode_Gyro == 0){
          motor(3, 0);
          motor(4, abs(speed));
        }
      } else if (condition == 0) {
        // 4 ล้อ (เลี้ยวรถถัง)
        motor(1, -abs(speed));
        motor(2, abs(speed));
        if(Set_Mode_Gyro == 0){
          motor(3, -abs(speed));
          motor(4, abs(speed));
        }
      }
      else if (condition == 2) {
        // 4 ล้อ (เลี้ยวรถถัง)
        motor(1, -abs(speed));
        motor(2, 0);
        if(Set_Mode_Gyro == 0){
          motor(3, -abs(speed));
          motor(4, 0);
        }
      }
    } else {
      // เลี้ยวขวา
      if (condition == 1) {
        // 2 ล้อ (ขวาหยุด ซ้ายหมุนหน้า)
        motor(1, abs(speed));
        motor(2, 0);
        if(Set_Mode_Gyro == 0){
          motor(3, abs(speed));
          motor(4, 0);
        }
      } else if (condition == 0) {
        // 4 ล้อ (เลี้ยวรถถัง)
        motor(1, abs(speed));
        motor(2, -abs(speed));
        if(Set_Mode_Gyro == 0){
          motor(3, abs(speed));
          motor(4, -abs(speed));
        }
      }
      else if (condition == 2) {
        // 4 ล้อ (เลี้ยวรถถัง)
        motor(1, 0);
        motor(2, -abs(speed));
        if(Set_Mode_Gyro == 0){
          motor(3, 0);
          motor(4, -abs(speed));
        }
      }
    }

    if (overshootCount > 10) {
      ao();
      delay(10);
      ao();
      break;
    }

    if (abs(error_turnPID) < error_for_turnPID /*&& hasOvershoot && overshootCount >= 1*/) {
      
        ao(); 
        delay(10);
        ao();
        break;
      
    } else {
      stableCount = 0;
    }

    if (millis() - startTime > 5000) {
      Serial.println("Timeout! Exiting loop...");
      ao();
      break;
    }

    preverror_turnPID = error_turnPID;
    delay(1);
  }

}


void turn_45(int condition) {
  float targetYaw_turnPID = getOffsetYaw() - 135;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_90(int condition) {
  float targetYaw_turnPID = getOffsetYaw() -90 ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_135(int condition) {
  float targetYaw_turnPID = getOffsetYaw() -45 ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_180(int condition) {
  float targetYaw_turnPID = getOffsetYaw() ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_225(int condition) {
  float targetYaw_turnPID = getOffsetYaw() + 45 ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_270(int condition) {
  float targetYaw_turnPID = getOffsetYaw() + 90 ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_315(int condition) {
  float targetYaw_turnPID = getOffsetYaw() +135 ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turn_360(int condition) {
  float targetYaw_turnPID = getOffsetYaw() +180 ;
  targetYaw_turnPID = fmod(targetYaw_turnPID, 360);  //รักษาให้อยู่ใน 0-359°
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void turnByAngle(int condition,int turnAngle) {
  updateContinuousYaw();
  float currentYaw = getContinuousYaw();  
  float targetYaw = currentYaw + turnAngle;

  targetYaw = fmod(targetYaw, 360);

  turnPID(condition,targetYaw, speedMin_turnDirection, speedMax_turnDirection, turnDirection_PID_KP, turnDirection_PID_KD);

  resetContinuousYaw();
}





float normalizeAngle(float angle) {
    while (angle > 180) angle -= 360;
    while (angle <= -180) angle += 360;
    return angle;
}

float getMoveStraightDirectionAngle(int targetYaw_straight) {
    float targetYaw_MovePID = 0;
    float currentYaw = getOffsetYaw();

    if (getContinuousYaw() >= 360 || getContinuousYaw() <= 0) {
        resetContinuousYaw();
    }

    switch (targetYaw_straight) {
        case 0:
            targetYaw_MovePID = currentYaw;
            break;
        case 1:
            targetYaw_MovePID = currentYaw + 90;
            break;
        case 2:
            targetYaw_MovePID = currentYaw + 180;
            break;
        case 3:
            targetYaw_MovePID = currentYaw - 90;
            break;
        case 4:
            targetYaw_MovePID = currentYaw - 135;
            break;
        case 5:
            targetYaw_MovePID = currentYaw - 45;
            break;
        case 6:
            targetYaw_MovePID = currentYaw + 45;
            break;
        case 7:
            targetYaw_MovePID = currentYaw + 135;
            break;
    }

    return normalizeAngle(targetYaw_MovePID);
}

void moveStraightPID(int Movedirection, float targetYaw_straight, int speedBase, float duration, float kp_straight, float ki_straight, float kd_straight,int Slow) {
    unsigned long startTime = millis();
    unsigned long startTime_reduc = millis();
    unsigned long endTime = startTime + duration; 
    float integral_straight = 0, preverror_straight = 0;

    while (millis() < endTime) {  
        for(int i = 0;i<5;i++){updateContinuousYaw();}   
        float current_Yaw = getContinuousYaw();
        
        // 🔥 ใช้ normalizeAngle() เพื่อลดปัญหาการเปลี่ยนทิศทางผิดพลาด
        float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

        unsigned long now = millis();
        float deltaTime = max((now - startTime) / 1000.0, 0.001);
        startTime = now;

        integral_straight += error_straight * deltaTime;
        integral_straight = constrain(integral_straight, -50, 50);  
        float derivative = (error_straight - preverror_straight) / deltaTime;
        float output = kp_straight * error_straight + ki_straight * integral_straight + kd_straight * derivative;

        preverror_straight = error_straight;
        int rightSpeed;
        int leftSpeed;

        if(Slow == 1){
          unsigned long elapsedTime = now - startTime_reduc;
          long timeError = endTime - now;
          float speedReduction;
          if (timeError <= 500 && timeError > 0) {
            speedReduction = timeError * 0.01;
            speedReduction = constrain(speedReduction, 0, speedBase);
          } else if (timeError <= 0) {
            speedReduction = 0;  // หยุดเมื่อครบเวลา
          } else {
            speedReduction = speedBase; // ก่อนถึงช่วงชะลอ ให้เต็มที่
          }
          rightSpeed = constrain(speedReduction - output, 10, 100);
          leftSpeed = constrain(speedReduction + output, 10, 100);
        }
        else{
          rightSpeed = constrain(speedBase - output, 20, 100);
          leftSpeed = constrain(speedBase + output, 20, 100);
        }

    
        if (Movedirection == 0) {  // เดินหน้า
            motor(1, leftSpeed);
            motor(2, rightSpeed);
            motor(3, leftSpeed);
            motor(4, rightSpeed);
        } else {  // ถอยหลัง
            motor(1, -rightSpeed);
            motor(2, -leftSpeed);
            motor(3, -rightSpeed);
            motor(4, -leftSpeed);
        }

        // 🔍 Debug แสดงค่ามุมและค่า PID
        // Serial.print("Current Yaw: "); Serial.print(current_Yaw);
        // Serial.print(" Target Yaw: "); Serial.print(targetYaw_straight);
        // Serial.print(" Error: "); Serial.print(error_straight);
        // Serial.print(" PID Output: "); Serial.print(output);
        // Serial.print(" Left Speed: "); Serial.print(leftSpeed);
        // Serial.print(" Right Speed: "); Serial.println(rightSpeed);
    }

    ao(); delay(10);
    ao(); delay(10);
}

void moveMecanumSlidePID(int slideDir, float targetYaw_straight, int speedBase, float duration, float kp_straight, float ki_straight, float kd_straight,int Slow) {
    unsigned long startTime = millis();
    unsigned long startTime_reduc = millis();
    unsigned long endTime = startTime + duration;
    float integral_straight = 0, preverror_straight = 0;

    while (millis() < endTime) {
        for(int i = 0;i<5;i++){updateContinuousYaw();}
        float current_Yaw = getContinuousYaw();

        float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

        unsigned long now = millis();
        float deltaTime = max((now - startTime) / 1000.0, 0.001);
        startTime = now;

        integral_straight += error_straight * deltaTime;
        integral_straight = constrain(integral_straight, -50, 50);
        float derivative = (error_straight - preverror_straight) / deltaTime;
        float output = kp_straight * error_straight + ki_straight * integral_straight + kd_straight * derivative;

        preverror_straight = error_straight;
        int rightSpeed;
        int leftSpeed;

        if(Slow == 1){
          long timeError = endTime - now;
          float speedReduction;
          if (timeError <= 500 && timeError > 0) {
            speedReduction = timeError * 0.01;
            speedReduction = constrain(speedReduction, 0, speedBase);
          } else if (timeError <= 0) {
            speedReduction = 0;
          } else {
            speedReduction = speedBase;
          }
          rightSpeed = constrain(speedReduction - output, 10, 100);
          leftSpeed = constrain(speedReduction + output, 10, 100);
        }
        else{
          rightSpeed = constrain(speedBase - output, 20, 100);
          leftSpeed = constrain(speedBase + output, 20, 100);
        }

        if (Set_Mode_Gyro == 0) {
            if (slideDir == 0) {  // left
                motor_control(20, leftSpeed);
                motor_control(21, rightSpeed);
            } else {  // right
                motor_control(19, leftSpeed);
                motor_control(22, rightSpeed);
            }
        } else {
            motor(1, leftSpeed);
            motor(2, rightSpeed);
        }
    }

    ao(); delay(10);
    ao(); delay(10);
}


void moveMecanumSlidePID_step(int slideDir, float targetYaw_straight, int speedBase, float kp_straight, float kd_straight) {
    static float preverror_straight = 0;
    static unsigned long lastTime = millis();

    for(int i = 0;i<5;i++){updateContinuousYaw();}
    float current_Yaw = getContinuousYaw();
    float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

    unsigned long now = millis();
    float deltaTime = max((now - lastTime) / 1000.0, 0.001);
    lastTime = now;

    float derivative = (error_straight - preverror_straight) / deltaTime;
    preverror_straight = error_straight;

    float output = kp_straight * error_straight + kd_straight * derivative;

    int rightSpeed = constrain(speedBase - output, 0, 100);
    int leftSpeed  = constrain(speedBase + output, 0, 100);

    if (Set_Mode_Gyro == 0) {
        if (slideDir == 0) {  // left
            motor_control(20, leftSpeed);
            motor_control(21, rightSpeed);
        } else {  // right
            motor_control(19, leftSpeed);
            motor_control(22, rightSpeed);
        }
    } else {
        motor(1, leftSpeed);
        motor(2, rightSpeed);
    }
}

void moveMecanumSlidePID_Encoder(int slideDir, float targetYaw_straight, int speedBase, int target_encoder, float kp_straight, float ki_straight, float kd_straight,int Slow) {
    long initialEncoderCount = encoderActive();
    unsigned long startTime = millis();
    float integral_straight = 0, preverror_straight = 0;

    while (abs(encoderActive() - initialEncoderCount) < target_encoder) {
        for(int i = 0;i<5;i++){updateContinuousYaw();}
        float current_Yaw = getContinuousYaw();
        float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

        unsigned long now = millis();
        float deltaTime = max((now - startTime) / 1000.0, 0.001);
        startTime = now;

        integral_straight += error_straight * deltaTime;
        integral_straight = constrain(integral_straight, -50, 50);
        float derivative = (error_straight - preverror_straight) / deltaTime;
        float output = kp_straight * error_straight + ki_straight * integral_straight + kd_straight * derivative;

        preverror_straight = error_straight;

        int rightSpeed;
        int leftSpeed;

        if(Slow == 1){
          float kp_encoder = 0.1;
          long encoderMoved = abs(encoderActive() - initialEncoderCount);
          long encoderError = target_encoder - encoderMoved;
          float speedReduction = encoderError * kp_encoder;
          speedReduction = constrain(speedReduction, 10, speedBase);

          rightSpeed = constrain(speedReduction - output, 0, 100);
          leftSpeed = constrain(speedReduction + output, 0, 100);
        }
        else{
          rightSpeed = constrain(speedBase - output, 0, 100);
          leftSpeed = constrain(speedBase + output, 0, 100);
        }

        if (Set_Mode_Gyro == 0) {
            if (slideDir == 0) {  // left
                motor_control(20, leftSpeed);
                motor_control(21, rightSpeed);
            } else {  // right
                motor_control(19, leftSpeed);
                motor_control(22, rightSpeed);
            }
        } else {
            motor(1, leftSpeed);
            motor(2, rightSpeed);
        }

        delay(1);
    }

    ao(); delay(10);
    ao();
}



void MoveStraightDirection(int Movedirection, int targetYaw_straight, int speedBase, float duration, float kp_straight, float ki_straight, float kd_straight,int Slow) {
    float targetYaw_MovePID = 0;
    float currentYaw = getOffsetYaw(); // อ่านค่าปัจจุบัน

    if (getContinuousYaw() >= 360 || getContinuousYaw() <= 0) {
        resetContinuousYaw();
    }

    // คำนวณเป้าหมายตามทิศทาง
    switch (targetYaw_straight) {
        case 0: // N (North)
            targetYaw_MovePID = currentYaw;
            break;
        case 1: // E (East)
            targetYaw_MovePID = currentYaw + 90;
            break;
        case 2: // S (South)
            targetYaw_MovePID = currentYaw + 180;
            break;
        case 3: // W (West)
            targetYaw_MovePID = currentYaw - 90;
            break;
        case 4: // W (West)
            targetYaw_MovePID = currentYaw - 135;
            break;
        case 5: // W (West)
            targetYaw_MovePID = currentYaw - 45;
            break;
        case 6: // W (West)
            targetYaw_MovePID = currentYaw + 45;
            break;
        case 7: // W (West)
            targetYaw_MovePID = currentYaw +135;
            break;
    }

    // 🔥 ใช้ normalizeAngle() ป้องกันมุมเกิน 360° หรือติดลบ
    targetYaw_MovePID = normalizeAngle(targetYaw_MovePID);

    Serial.print("Move Direction: "); Serial.print(Movedirection);
    Serial.print(" Target Yaw MovePID: "); Serial.println(targetYaw_MovePID);

    moveStraightPID(Movedirection, targetYaw_MovePID, speedBase, duration, kp_straight, ki_straight, kd_straight,Slow);
}




void MoveDirection_East(int condition) {
  float targetYaw_turnPID = getOffsetYaw() + 90;
  //updateContinuousYaw();
  if (getContinuousYaw() < 100) {
    targetYaw_turnPID = targetYaw_turnPID - 360;
  }
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}

void MoveDirection_South(int condition) {
  float targetYaw_turnPID = getOffsetYaw() + 180;
  if (getContinuousYaw() < 100) {
    targetYaw_turnPID = targetYaw_turnPID - 360;
  }
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}

void MoveDirection_West(int condition) {
  float targetYaw_turnPID = getOffsetYaw() - 90;
  if (getContinuousYaw() >= 300) {
    targetYaw_turnPID = targetYaw_turnPID + 360;
  }
  turnPID(condition,targetYaw_turnPID,speedMin_turnDirection,speedMax_turnDirection,turnDirection_PID_KP,turnDirection_PID_KD);
  resetContinuousYaw();
}
void moveStraightPID_step(int Movedirection, float targetYaw_straight, int speedBase, float kp_straight, float kd_straight) {
    static float integral_straight = 0;
    static float preverror_straight = 0;
    static unsigned long lastTime = millis();

    for(int i = 0;i<5;i++){updateContinuousYaw();}    
    float current_Yaw = getContinuousYaw();
    float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

    unsigned long now = millis();
    float deltaTime = max((now - lastTime) / 1000.0, 0.001);
    lastTime = now;  // สำคัญ! ต้องใช้ static

    integral_straight += error_straight * deltaTime;
    integral_straight = constrain(integral_straight, -50, 50);
    float derivative = (error_straight - preverror_straight) / deltaTime;
    preverror_straight = error_straight;

    float output = kp_straight * error_straight + kd_straight * derivative;

    int rightSpeed = constrain(speedBase - output, 0, 100);
    int leftSpeed  = constrain(speedBase + output, 0, 100);

    if (Movedirection == 0) {
        motor(1, leftSpeed);
        motor(2, rightSpeed);
        if (Set_Mode_Gyro == 0) {
            motor(3, leftSpeed);
            motor(4, rightSpeed);
        }
    } else {
        motor(1, -rightSpeed);
        motor(2, -leftSpeed);
        if (Set_Mode_Gyro == 0) {
            motor(3, -rightSpeed);
            motor(4, -leftSpeed);
        }
    }
}
void MoveStraightDirection_step(int Movedirection, int targetYaw_straight, int speedBase, float kp_straight, float kd_straight) {
    float targetYaw_MovePID = 0;
    float currentYaw = getOffsetYaw(); // อ่านค่าปัจจุบัน
    for(int i = 0;i<5;i++){updateContinuousYaw();}  
    if (getContinuousYaw() >= 360 || getContinuousYaw() <= 0) {
        resetContinuousYaw();
    }
    switch (targetYaw_straight) {
        case 0: // N (North)
            targetYaw_MovePID = currentYaw;
            break;
        case 1: // E (East)
            targetYaw_MovePID = currentYaw + 90;
            break;
        case 2: // S (South)
            targetYaw_MovePID = currentYaw + 180;
            break;
        case 3: // W (West)
            targetYaw_MovePID = currentYaw - 90;
            break;
        case 4: // W (West)
            targetYaw_MovePID = currentYaw - 135;
            break;
        case 5: // W (West)
            targetYaw_MovePID = currentYaw - 45;
            break;
        case 6: // W (West)
            targetYaw_MovePID = currentYaw + 45;
            break;
        case 7: // W (West)
            targetYaw_MovePID = currentYaw + 135;
            break;
    }
    targetYaw_MovePID = normalizeAngle(targetYaw_MovePID);
    moveStraightPID_step(Movedirection, targetYaw_MovePID, speedBase, kp_straight, kd_straight);
}
void moveStraightPID_Encoder(int Movedirection, float targetYaw_straight, int speedBase, int target_encoder, float kp_straight, float ki_straight, float kd_straight,int Slow) {
    long initialEncoderCount = encoderB();
    unsigned long startTime = millis();
    float integral_straight = 0, preverror_straight = 0;

    while (abs(encoderB() - initialEncoderCount) < target_encoder) { 
        
        for(int i = 0;i<5;i++){updateContinuousYaw();}  
        float current_Yaw = getContinuousYaw();
        float error_straight = normalizeAngle(targetYaw_straight - current_Yaw);

        unsigned long now = millis();
        float deltaTime = max((now - startTime) / 1000.0, 0.001);
        startTime = now;

        integral_straight += error_straight * deltaTime;
        integral_straight = constrain(integral_straight, -50, 50);  
        float derivative = (error_straight - preverror_straight) / deltaTime;
        float output = kp_straight * error_straight + ki_straight * integral_straight + kd_straight * derivative;

        preverror_straight = error_straight;

        int rightSpeed;
        int leftSpeed;

        if(Slow == 1){
          float kp_encoder = 0.1;  
          long encoderMoved = abs(encoderB() - initialEncoderCount);
          long encoderError = target_encoder - encoderMoved;
          float speedReduction = encoderError * kp_encoder;
          speedReduction = constrain(speedReduction, 10, speedBase);

          rightSpeed = constrain(speedReduction - output, 0, 100);
          leftSpeed = constrain(speedReduction + output, 0, 100);
        }
        else{
          rightSpeed = constrain(speedBase - output, 0, 100);
          leftSpeed = constrain(speedBase + output, 0, 100);

        }

        if (Movedirection == 0) {
          motor(1, leftSpeed);
          motor(2, rightSpeed);
          if(Set_Mode_Gyro == 0){
              motor(3, leftSpeed);
              motor(4, rightSpeed);
          }
        } else {
            motor(1, -rightSpeed);
            motor(2, -leftSpeed);
            if(Set_Mode_Gyro == 0){
                motor(3, -rightSpeed);
                motor(4, -leftSpeed);
            } 
        }


        delay(1);
    }

    ao(); delay(10);
    ao(); 
}
int Fix_direction(){
  for(int i = 0;i<5;i++){updateContinuousYaw();} 
  int currentAngle = getContinuousYaw();
  while (currentAngle < 0) currentAngle += 360;
  while (currentAngle >= 360) currentAngle -= 360;
  int angles[] = { 0, 90, 180, 270, 360 };
  int closest = angles[0];
  float minDiff = fabs(currentAngle - angles[0]);
  for (int i = 1; i < 5; i++) {
    float diff = fabs(currentAngle - angles[i]);
    if (diff < minDiff) {
      minDiff = diff;
      closest = angles[i];
    }
  }
  if (closest == 360) closest = 0;
  return closest + (getOffsetYaw() - 180);

}
