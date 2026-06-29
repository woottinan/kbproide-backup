
module.exports = function(Blockly) {
  Blockly.JavaScript['FunctionTextDef'] = function(block) {
    var funcName = block.getFieldValue('NAME') || 'doSomething';
    var body = block.getFieldValue('CODE') || '';
    return '#FUNCTION\nvoid ' + funcName + '() {\n' + body + '\n}\n#END\n';
  };

  Blockly.JavaScript['FunctionTextCall'] = function(block) {
    var funcName = block.getFieldValue('NAME') || 'doSomething';
    return funcName + '();\n';
  };
};
