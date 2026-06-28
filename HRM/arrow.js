// let workspace = Blockly.getMainWorkspace();

const arrowLayer = Blockly.utils.dom.createSvgElement(
  'g',
  { class: 'jump-arrows' },
  workspace.getCanvas()
);

function getBlockCenter(block) {
  const xy = block.getRelativeToSurfaceXY();

  return {
    x: xy.x + block.width / 2,
    y: xy.y + block.height / 2
  };
}

function drawArrow(fromBlock, toBlock) {
  const start = getBlockCenter(fromBlock);
  const end = getBlockCenter(toBlock);

  const path = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'path'
  );

  const d = `
    M ${start.x} ${start.y}
    C ${start.x + 80} ${start.y},
      ${end.x - 80} ${end.y},
      ${end.x} ${end.y}
  `;

  path.setAttribute('d', d);
  path.setAttribute('stroke', '#ff9800');
  path.setAttribute('stroke-width', '4');
  path.setAttribute('fill', 'none');
  path.setAttribute('marker-end', 'url(#arrowhead)');

  arrowLayer.appendChild(path);
}

const defs = workspace.getParentSvg().querySelector('defs');

const marker = document.createElementNS(
  'http://www.w3.org/2000/svg',
  'marker'
);

marker.setAttribute('id', 'arrowhead');
marker.setAttribute('viewBox', '0 0 10 10');
marker.setAttribute('refX', '8');
marker.setAttribute('refY', '5');
marker.setAttribute('markerWidth', '6');
marker.setAttribute('markerHeight', '6');
marker.setAttribute('orient', 'auto');

const polygon = document.createElementNS(
  'http://www.w3.org/2000/svg',
  'polygon'
);

polygon.setAttribute('points', '0 0, 10 5, 0 10');
polygon.setAttribute('fill', '#ff9800');

marker.appendChild(polygon);
defs.appendChild(marker);

function updateArrows() {
  arrowLayer.innerHTML = '';

  workspace.getBlocksByType('jump', false)
    .forEach(jumpBlock => {

      const target =
        jumpBlock.getFieldValue('TARGET');

      const label =
        workspace.getBlocksByType('label', false)
          .find(
            b =>
              b.getFieldValue('LABEL') === target
          );

      if (label) {
        drawArrow(jumpBlock, label);
      }
    });
}

workspace.addChangeListener(() => {
  updateArrows();
});