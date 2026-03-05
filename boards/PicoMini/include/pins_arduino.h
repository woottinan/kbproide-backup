#ifndef Pins_Arduino_h
#define Pins_Arduino_h

#include <stdint.h>

#ifdef ARDUINO_BOARD
#undef ARDUINO_BOARD
#endif
#define ARDUINO_BOARD "KBPro_ESP32C3"

#ifdef ARDUINO_VARIANT
#undef ARDUINO_VARIANT
#endif
#define ARDUINO_VARIANT "esp32c3"

static const uint8_t TX = 21;
static const uint8_t RX = 20;

static const uint8_t SDA = 8;
static const uint8_t SCL = 9;

static const uint8_t SS = 7;
static const uint8_t MOSI = 6;
static const uint8_t MISO = 5;
static const uint8_t SCK = 4;

#endif /* Pins_Arduino_h */
