/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from 'blockly';
import {blocks} from './blocks/text';
import {forBlock} from './generators/javascript';
import {javascriptGenerator} from 'blockly/javascript';
import {save, load} from './serialization';
import {toolbox} from './toolbox';
import './index.css';

// Register the blocks and generator with Blockly
Blockly.common.defineBlocks(blocks);
Object.assign(javascriptGenerator.forBlock, forBlock);

// Set up UI elements and inject Blockly
const codeDiv = document.getElementById('generatedCode').firstChild;
const outputDiv = document.getElementById('output');
const blocklyDiv = document.getElementById('blocklyDiv');
class HRMRenderer extends Blockly.zelos.Renderer {
  makeConstants_() {
    return new HRMConstantProvider();
  }
}

Blockly.blockRendering.register('hrm', HRMRenderer);

class HRMConstantProvider extends Blockly.zelos.ConstantProvider {
  constructor() {
    super();

    // Square corners
    this.CORNER_RADIUS = 5;

    // Remove puzzle tabs
    this.NOTCH_WIDTH = 50;
    this.NOTCH_HEIGHT = 0;

    // Smaller spacing
    this.MIN_BLOCK_HEIGHT = 100;
  }
}

function updateWorkspaceHeight(workspace, containerDiv) {
  const blocks = workspace.getTopBlocks(false);
  
  if (blocks.length === 0) return;

  let maxBottom = 0;

  blocks.forEach((block) => {
    const xy = block.getRelativeToSurfaceXY();
    const hw = block.getHeightWidth();
    const bottom = xy.y + hw.height;
    if (bottom > maxBottom) maxBottom = bottom;
  });

  const PADDING = 40;
  const minHeight = 300; // minimum height in px
  const newHeight = Math.max(minHeight, maxBottom + PADDING);

  containerDiv.style.height = newHeight + 'px';

  // Tell Blockly to re-render to new size
  Blockly.svgResize(workspace);
}

const ws = Blockly.inject(blocklyDiv,{
  toolbox: toolbox,
  renderer: 'hrm',
  scrollbars: false
},);
ws.addChangeListener((event) => {
  if (
    event.type === Blockly.Events.BLOCK_CREATE ||
    event.type === Blockly.Events.BLOCK_DELETE
  ) {
    updateWorkspaceHeight(ws, blocklyDiv);
  }
});
// This function resets the code and output divs, shows the
// generated code from the workspace, and evals the code.
// In a real application, you probably shouldn't use `eval`.
const runCode = () => {
  const code = javascriptGenerator.workspaceToCode(ws);
  codeDiv.innerText = code;

  outputDiv.innerHTML = '';

  eval(code);
};

// Load the initial state from storage and run the code.
load(ws);
runCode();

// Every time the workspace changes state, save the changes to storage.
ws.addChangeListener((e) => {
  // UI events are things like scrolling, zooming, etc.
  // No need to save after one of these.
  if (e.isUiEvent) return;
  save(ws);
});

// Whenever the workspace changes meaningfully, run the code again.
ws.addChangeListener((e) => {
  // Don't run the code when the workspace finishes loading; we're
  // already running it once when the application starts.
  // Don't run the code during drags; we might have invalid state.
  if (
    e.isUiEvent ||
    e.type == Blockly.Events.FINISHED_LOADING ||
    ws.isDragging()
  ) {
    return;
  }
  runCode();
});
