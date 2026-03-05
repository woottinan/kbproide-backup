Blockly.JavaScript['pb_linesonic_ble_init'] = function (block) {
  var name = block.getFieldValue('NAME') || 'PB-LineSonic';
  var code = '';
  code += '#EXTINC#include "PBLineSonic.h"#END\n';
  code += 'PBLineSonic_begin("' + name + '");\n';
  return code;
};


Blockly.JavaScript['pb_linesonic_ble_sequence'] = function (block) {
  var runMode = block.getFieldValue('RUNMODE') || 'ONCE';
  var runEnum = (runMode === 'LOOP') ? '1' : '0';
  var code = '';
  code += '#EXTINC#include "PBLineSonic.h"#END\n';
  code += 'PBLineSonic_runSequence(' + runEnum + ');\n';
  return code;
};

Blockly.JavaScript['pb_linesonic_sw1_wait'] = function (block) {
  var code = '';
  code += '#EXTINC#include "PBLineSonic.h"#END\n';
  code += 'PBLineSonic_waitSW1Command();\n';
  return code;
};

Blockly.JavaScript['pb_linesonic_sw1_pressed'] = function (block) {
  var code = '';
  code += '#EXTINC#include "PBLineSonic.h"#END\n';
  code += 'PBLineSonic_takeSW1()';
  return [code, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['pb_linesonic_adc_read_all'] = function (block) {
  var code = '';
  code += '#EXTINC#include "PBLineSonic.h"#END\n';
  code += 'PBLineSonic_sendAdcAll();\n';
  return code;
};
