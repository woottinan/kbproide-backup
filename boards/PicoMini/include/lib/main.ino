#include <Arduino.h>
#include <PicoMini.h>

typedef float Number;
typedef int Boolean;

void setup() {
  pinMode(7, OUTPUT);
  digitalWrite(7, HIGH);
  motor2A = 8;
  motor2B = 10;
  PicoMini();
  Serial.begin(115200);
}
void loop() {
}
