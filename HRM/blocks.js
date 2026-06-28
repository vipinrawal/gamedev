const floor = [
    ["0", "0"],
    ["1", "1"],
    ["2", "2"],
    ["3", "3"]
]

// The JMP Block
Blockly.Blocks['jump_to'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("jump to")
        .appendField(new Blockly.FieldTextInput("label_a"), "LABEL_NAME");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
  }
};

// The Destination Label Block
Blockly.Blocks['label'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("label_a"), "LABEL_NAME");
    this.setNextStatement(true, null);
    this.setColour(120);
  }
};

Blockly.Blocks['add_block'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("Add")
            .appendField(
                new Blockly.FieldDropdown(floor),
                "FLOOR"
            );

        // this.setPreviousStatement(true);
        // this.setNextStatement(true);
        this.setColour(230);
        this.setTooltip("Move in a direction");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['copyTo_block'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("copyto")
            .appendField(
                new Blockly.FieldDropdown(floor),
                "FLOOR"
            );

        // this.setPreviousStatement(true);
        // this.setNextStatement(true);
        this.setColour(230);
        this.setTooltip("Move in a direction");
        this.setHelpUrl("");
    }
};

Blockly.common.defineBlocksWithJsonArray([
    {
        "type": "inbox_block",
        "tooltip": "",
        "helpUrl": "",
        "message0": "inbox %1",
        "args0": [
            {
                "type": "field_label",
                "name": "NAME",
                "align": "CENTRE"
            }
        ],
        // "previousStatement": null,
        // "nextStatement": null,
        "colour": 225
    },
    {
        "type": "outbox_block",
        "tooltip": "",
        "helpUrl": "",
        "message0": "outbox %1",
        "args0": [
            {
                "type": "field_label",
                "name": "NAME",
                "align": "CENTRE"
            }
        ],
        // "previousStatement": null,
        // "nextStatement": null,
        "colour": 225
    },
    {
        "type": "jump_block",
        "tooltip": "",
        "helpUrl": "",
        "message0": "jump %1",
        "args0": [
            {
                "type": "field_label",
                "name": "NAME",
                "align": "CENTRE"
            }
        ],
        // "previousStatement": null,
        // "nextStatement": null,
        "colour": 225
    }
])

javascript.javascriptGenerator.forBlock['inbox_block'] = function (block) {
    return 'inbox\n';
};

javascript.javascriptGenerator.forBlock['outbox_block'] = function (block) {
    return 'outbox\n';
};

javascript.javascriptGenerator.forBlock['jump_block'] = function (block) {
    return 'jump\n';
};

javascript.javascriptGenerator.forBlock['add_block'] = function (block) {
    const value = block.getFieldValue('FLOOR');
    return 'addto ' + value + "\n";
};

javascript.javascriptGenerator.forBlock['copyTo_block'] = function (block) {
    const value = block.getFieldValue('FLOOR');
    return 'copyto ' + value + "\n";
};