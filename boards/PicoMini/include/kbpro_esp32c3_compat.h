#pragma once

#ifndef ARDUINO
  #define ARDUINO 10819
#endif
#ifndef ARDUINO_ARCH_ESP32
  #define ARDUINO_ARCH_ESP32 1
#endif
#ifndef ESP32
  #define ESP32 1
#endif
#ifndef ESP_PLATFORM
  #define ESP_PLATFORM 1
#endif
#ifndef CONFIG_IDF_TARGET_ESP32C3
  #define CONFIG_IDF_TARGET_ESP32C3 1
#endif

#if __has_include("sdkconfig.h")
  #include <sdkconfig.h>
#endif

#if defined(CONFIG_IDF_TARGET_ESP32C3)
  // ให้ Esp.h เห็นตัวนี้ตั้งแต่ต้น
  #if !defined(CONFIG_ESP32_DEFAULT_CPU_FREQ_MHZ)
    #if defined(CONFIG_ESP32C3_DEFAULT_CPU_FREQ_MHZ)
      #define CONFIG_ESP32_DEFAULT_CPU_FREQ_MHZ CONFIG_ESP32C3_DEFAULT_CPU_FREQ_MHZ
    #else
      #define CONFIG_ESP32_DEFAULT_CPU_FREQ_MHZ 160
    #endif
  #endif
  // ไม่ define portNUM_PROCESSORS ตรงนี้แล้ว (ย้ายไปหลัง FreeRTOS.h)
  #ifndef CONFIG_FREERTOS_UNICORE
    #define CONFIG_FREERTOS_UNICORE 1
  #endif
#endif

// ---------- FreeRTOS ----------
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

// define เฉพาะกรณีที่ FreeRTOS ไม่ได้ตั้งค่าไว้ให้
#ifndef portNUM_PROCESSORS
  #define portNUM_PROCESSORS 1
#endif

#ifndef xTaskCreatePinnedToCore
  #define xTaskCreatePinnedToCore(task, name, stack, param, prio, handle, coreid) \
          xTaskCreate(task, name, stack, param, prio, handle)
#endif

#if __has_include("FreeRTOSConfig.h")
  #include "FreeRTOSConfig.h"
#endif
#ifndef configMINIMAL_STACK_SIZE
  #ifdef CONFIG_FREERTOS_IDLE_TASK_STACKSIZE
    #define configMINIMAL_STACK_SIZE ((CONFIG_FREERTOS_IDLE_TASK_STACKSIZE) / sizeof(uint32_t))
  #else
    #define configMINIMAL_STACK_SIZE (2048 / sizeof(uint32_t))
  #endif
#endif

// ---------- ESP-IDF headers ----------
#if __has_include("esp_system.h")
  #include "esp_system.h"
#endif
#if __has_include("esp_timer.h")
  #include "esp_timer.h"
#elif __has_include("esp_timer/esp_timer.h")
  #include "esp_timer/esp_timer.h"
#endif
#if __has_include("esp_log.h")
  #include "esp_log.h"
#elif __has_include("log/esp_log.h")
  #include "log/esp_log.h"
#endif
#if __has_include("driver/gpio.h")
  #include "driver/gpio.h"
#elif __has_include("esp_private/gpio.h")
  #include "esp_private/gpio.h"
#endif
#if __has_include(<pgmspace.h>)
  #include <pgmspace.h>
#endif

#ifndef ARDUINO_BOARD
  #define ARDUINO_BOARD "KBPro_ESP32C3"
#endif
#ifndef ARDUINO_VARIANT
  #define ARDUINO_VARIANT "esp32c3"
#endif
