#include <Arduino.h>
#include <PicoMini.h>

typedef float Number;
typedef int Boolean;

${EXTINC}

${VARIABLE}

${FUNCTION}

void setup()
{
  pinMode(7,OUTPUT);
  digitalWrite(7, HIGH);
  ${BOARD_CONFIG}
  PicoMini();
  Serial.begin(115200);

  ${SETUP_CODE}
  ${BLOCKSETUP}
}
void loop()
{

  ${LOOP_CODE}
  ${LOOP_EXT_CODE}

}
