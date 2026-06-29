
module.exports = function(Blockly) {
  'use strict';

  (function() {
    if (Blockly.FieldMultilineInput) return;
    function FieldMultilineInput(value, opt_validator) {
      Blockly.FieldTextInput.call(this, value, opt_validator);
    }
    if (Blockly.utils && Blockly.utils.object && Blockly.utils.object.inherits) {
      Blockly.utils.object.inherits(FieldMultilineInput, Blockly.FieldTextInput);
    } else {
      FieldMultilineInput.prototype = Object.create(Blockly.FieldTextInput.prototype);
      FieldMultilineInput.prototype.constructor = FieldMultilineInput;
      FieldMultilineInput.superClass_ = Blockly.FieldTextInput.prototype;
    }
    FieldMultilineInput.prototype.showEditor_ = function() {
      var self = this;
      var ta;
      this.onKeyDownWrapper_ = [];
      this.onKeyUpWrapper_ = [];
      this.onKeyPressWrapper_ = [];
      Blockly.WidgetDiv.show(this, this.sourceBlock_ && this.sourceBlock_.RTL, function() {
        if (ta) self.setValue(ta.value);
        self.onKeyDownWrapper_ = [];
        self.onKeyUpWrapper_ = [];
        self.onKeyPressWrapper_ = [];
        Blockly.FieldTextInput.htmlInput_ = null;
      });
      var div = Blockly.WidgetDiv.DIV;
      if (!div) return;
      ta = document.createElement('textarea');
      ta.value = self.getValue() || '';
      ta.style.background = '#1e1e1e';
      ta.style.color = '#d4d4d4';
      ta.style.fontFamily = 'monospace';
      ta.style.fontSize = '13px';
      ta.style.border = '1px solid #555';
      ta.style.borderRadius = '2px';
      ta.style.padding = '4px';
      ta.style.width = '320px';
      ta.style.height = '140px';
      ta.style.resize = 'both';
      ta.style.overflow = 'auto';
      ta.style.display = 'block';
      ta.style.boxSizing = 'border-box';
      ta.style.margin = '0';
      ta.spellcheck = false;
      div.appendChild(ta);
      Blockly.FieldTextInput.htmlInput_ = ta;
      try {
        var xy = self.getAbsoluteXY_ ? self.getAbsoluteXY_() : {x: 50, y: 50};
        div.style.left = xy.x + 'px';
        div.style.top = (xy.y + 20) + 'px';
      } catch(e) {}
      ta.focus();
      try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch(e) {}
      ta.addEventListener('keydown', function(e) {
        e.stopPropagation();
        if (e.key === 'Escape' || e.keyCode === 27) Blockly.WidgetDiv.hide();
      });
    };
    FieldMultilineInput.prototype.unbindEvents_ = function() {
      this.onKeyDownWrapper_ = [];
      this.onKeyUpWrapper_ = [];
      this.onKeyPressWrapper_ = [];
    };
    Blockly.FieldMultilineInput = FieldMultilineInput;
  })();

  Blockly.Blocks['FunctionTextDef'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('to ')
        .appendField(new Blockly.FieldTextInput('doSomething'), 'NAME');
      this.appendDummyInput()
        .appendField('code: ')
        .appendField(new Blockly.FieldMultilineInput('// code here'), 'CODE');
      this.setInputsInline(false);
      this.setPreviousStatement(false, null);
      this.setNextStatement(false, null);
      this.setColour(290);
      this.setTooltip('Define a custom function with text code body.');
    }
  };

  Blockly.Blocks['FunctionTextCall'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('call ')
        .appendField(new Blockly.FieldDropdown(function() {
          var ws = Blockly.getMainWorkspace && Blockly.getMainWorkspace();
          var names = [];
          if (ws) {
            var defs = ws.getAllBlocks(false).filter(function(b) { return b.type === 'FunctionTextDef'; });
            defs.forEach(function(b) {
              var n = b.getFieldValue('NAME');
              if (n) names.push([n, n]);
            });
          }
          return names.length ? names : [['doSomething', 'doSomething']];
        }), 'NAME');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip('Call a custom function defined with the "to" block.');
    }
  };
};
