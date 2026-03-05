#pragma once
#include <sdkconfig.h>

// ดึงของจริงจาก ESP-IDF ถ้ามี (อยู่ใต้ sdk/include/freertos/config/include/freertos)
#if __has_include("freertos/FreeRTOSConfig.h")
  #include "freertos/FreeRTOSConfig.h"
#endif

// ถ้ายังไม่มี ให้กำหนดค่าเริ่มต้น (หน่วยเป็น words ไม่ใช่ bytes)
#ifndef configMINIMAL_STACK_SIZE
  #ifdef CONFIG_FREERTOS_IDLE_TASK_STACKSIZE
    // ค่าที่ได้จาก sdkconfig.h จะเป็น bytes แปลงเป็น words (สมมติ 32-bit word)
    #define configMINIMAL_STACK_SIZE ((CONFIG_FREERTOS_IDLE_TASK_STACKSIZE) / sizeof(uint32_t))
  #else
    // fallback ปลอดภัยสำหรับ ESP32-C3: 2048 bytes -> 512 words
    #define configMINIMAL_STACK_SIZE (2048 / sizeof(uint32_t))
  #endif
#endif
