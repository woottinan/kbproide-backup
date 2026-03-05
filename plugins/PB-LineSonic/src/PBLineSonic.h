#pragma once

#include <Arduino.h>

enum PBLineSonicMode {
  PB_LS_TIME = 0,
  PB_LS_PULSE = 1,
  PB_LS_CHECKSUM = 2,
};

const int PB_LINESONIC_MAX_ID = 20;

struct PBLineSonicParams {
  float kp;
  float kd;
  int speed;
  int mode;
  int value;
  bool valid;
};

extern "C" void PBLineSonic_begin(const char *name);
extern "C" void PBLineSonic_runSequence(int runMode);
extern "C" void PBLineSonic_setModeSensor(int mode);
extern "C" bool PBLineSonic_takeSW1();
extern "C" void PBLineSonic_waitSW1Command();
extern "C" void PBLineSonic_sendAdcAll();
