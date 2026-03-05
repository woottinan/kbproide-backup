#pragma once

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

double ledcSetup(uint8_t channel, double freq, uint8_t resolution_bits);
void ledcAttachPin(uint8_t pin, uint8_t channel);
void ledcDetachPin(uint8_t pin);

#ifdef __cplusplus
}
#endif
