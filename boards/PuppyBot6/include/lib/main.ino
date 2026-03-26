#include <Arduino.h>
#include <PicoMini.h>

typedef float Number;
typedef int Boolean;

void setup() {
  pinMode(7, OUTPUT);
  digitalWrite(7, HIGH);
  PicoMini();
  Serial.begin(115200);

  wait_SW1();
}
void loop() {
}
