#pragma once

/* Route legacy esp_event_loop definitions to the ESP-IDF v5 layout. */

#if __has_include("esp_event_loop.h")
#include "esp_event_loop.h"
#elif __has_include("esp_event/include/esp_event_loop.h")
#include "esp_event/include/esp_event_loop.h"
#else
#error "Unable to locate esp_event_loop.h for ESP32-C3 toolchain"
#endif
