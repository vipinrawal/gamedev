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

const toolbox = {
  kind: 'flyoutToolbox',
  contents: [
    // { kind: 'block', type: 'controls_if' },
    // { kind: 'block', type: 'controls_repeat_ext' },
    // { kind: 'block', type: 'logic_compare' },
    // { kind: 'block', type: 'math_number' },
    // { kind: 'block', type: 'math_arithmetic' },
    // { kind: 'block', type: 'text_print' },
    { kind: 'block', type: 'inbox_block' },
    { kind: 'block', type: 'outbox_block' },
    { kind: 'block', type: 'add_block' },
    { kind: 'block', type: 'copyTo_block' },
    { kind: 'block', type: 'jump_to' },
    { kind: 'block', type: 'label' },
  ]
};

const workspace = Blockly.inject('blocklyDiv', {
  renderer: 'hrm',
  toolbox: toolbox,
  trashcan: false,
  move: {
    drag: true,
    wheel: false,
    scrollbars: false
  }

});

function arrangeBlocks() {
  const blocks = workspace.getTopBlocks(true);

  let y = 20;

  blocks.forEach(block => {
    block.moveTo(new Blockly.utils.Coordinate(20, y));

    y += block.getHeightWidth().height + 10;
  });
}

function updateWorkspaceHeight(workspace, containerDiv) {
  const blocks = workspace.getTopBlocks(false);
  const minHeight = 300;
  const minWidth = 300;
  const PADDING = 40;
  let newWidth = 0
  let newHeight = 0

  if (blocks.length === 0) return;

  blocks.forEach((block) => {
    const xy = block.getRelativeToSurfaceXY();
    const hw = block.getHeightWidth();
    if (hw.width > newWidth) newWidth = hw.width
    newHeight += hw.height
  });

  containerDiv.style.height = minHeight + newHeight + 'px';
  containerDiv.style.width = minWidth + newWidth + 'px';

  Blockly.svgResize(workspace);
}

workspace.addChangeListener((event) => {
  if (
    event.type === Blockly.Events.BLOCK_CREATE ||
    event.type === Blockly.Events.BLOCK_DELETE ||
    event.type === Blockly.Events.BLOCK_MOVE
  ) {
    updateWorkspaceHeight(workspace, blocklyDiv);
    arrangeBlocks()
  }
});

function createArrowLayer(workspace) {
  // Get Blockly's native block canvas layer
  const canvas = workspace.getCanvas();

  // Create a group for our paths if it doesn't exist
  let arrowGroup = canvas.querySelector('.blocklyJumpArrows');
  if (!arrowGroup) {
    arrowGroup = Blockly.utils.dom.createSvgElement('g', {
      'class': 'blocklyJumpArrows'
    }, canvas);

    // Send it to the back so it draws beneath blocks, or leave it on top if preferred
    canvas.insertBefore(arrowGroup, canvas.firstChild);
  }
  return arrowGroup;
}

function drawArrow(arrowGroup, startX, startY, endX, endY) {
  const path = Blockly.utils.dom.createSvgElement('path', {
    'fill': 'none',
    'stroke': '#ff4d4d', // HRM Red-orange style
    'stroke-width': '4',
    'stroke-dasharray': '5,5', // Gives it a nice programmatic track feel
    'opacity': '0.7'
  }, arrowGroup);

  // Offset to the left of the blocks so it doesn't overlap text
  const offset = 350;
  const controlX = Math.min(startX, endX) + offset;

  // Draw a smooth bezier curve / broken line layout
  // M = Move to, C = Cubic Bezier curve
  const d = `M ${startX} ${startY} 
             C ${controlX} ${startY}, ${controlX} ${endY}, ${endX} ${endY}`;

  path.setAttribute('d', d);
}
function drawRightArrow(arrowGroup, startX, startY, endX, endY) {
  const path = Blockly.utils.dom.createSvgElement('path', {
    'fill': 'none',
    'stroke': '#ff4d4d',
    'stroke-width': '4',
    'stroke-dasharray': '5,5',
    'opacity': '0.7'
  }, arrowGroup);

  // Positive offset to push the curve out to the right side
  const offset = 40; 
  const controlX = Math.max(startX, endX) + offset;

  // Render smooth cubic bezier curve looping to the right
  const d = `M ${startX} ${startY} 
             C ${controlX} ${startY}, ${controlX} ${endY}, ${endX} ${endY}`;
  
  path.setAttribute('d', d);
}
function updateJumpArrows(workspace) {
  const arrowGroup = createArrowLayer(workspace);
  arrowGroup.innerHTML = ''; // Clear previous frame's arrows

  const blocks = workspace.getAllBlocks(false);
  const jmpBlocks = blocks.filter(b => b.type === 'jump_to');
  const labelBlocks = blocks.filter(b => b.type === 'label');

  jmpBlocks.forEach(jmp => {
    const targetName = jmp.getFieldValue('LABEL_NAME');
    // Find matching label block
    const targetLabel = labelBlocks.find(l => l.getFieldValue('LABEL_NAME') === targetName);

    // ... inside your updateJumpArrows loop ...
    if (targetLabel) {
      const startCoord = jmp.getRelativeToSurfaceXY();
      const endCoord = targetLabel.getRelativeToSurfaceXY();

      // Get both height and width dimensions
      const jmpDimensions = jmp.getHeightWidth();
      const lblDimensions = targetLabel.getHeightWidth();

      // Anchor points to the RIGHT-middle edge of the blocks
      const startX = startCoord.x + jmpDimensions.width;
      const startY = startCoord.y + (jmpDimensions.height / 2);

      const endX = endCoord.x + lblDimensions.width;
      const endY = endCoord.y + (lblDimensions.height / 2);

      drawRightArrow(arrowGroup, startX, startY, endX, endY);
    }
  });
}

// Bind the function to the workspace
workspace.addChangeListener((event) => {
  // Only trigger on events that change positioning or block values
  if (event.type === Blockly.Events.BLOCK_MOVE ||
    event.type === Blockly.Events.BLOCK_CHANGE ||
    event.type === Blockly.Events.VIEWPORT_CHANGE) {
    updateJumpArrows(workspace);
  }
});