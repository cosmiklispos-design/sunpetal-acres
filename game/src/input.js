// Sunpetal Acres — keyboard and mouse input.
// One clear job: turn pointer and key events into game actions.

import { CROPS, TOOLS } from './config.js';

export function createInput(canvas, handlers) {
  const input = {
    mouse: { x: -100, y: -100, down: false },
    hover: null, // { bed, plot } under the cursor, or null
  };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPos(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.hover = handlers.pickPlot(p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPos(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    handlers.click(p.x, p.y);
  });

  window.addEventListener('pointerup', () => {
    input.mouse.down = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const cropIndex = ['1', '2', '3', '4'].indexOf(key);
    if (cropIndex >= 0 && CROPS[cropIndex]) {
      handlers.selectCrop(CROPS[cropIndex].id);
      return;
    }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) {
      handlers.selectTool(tool.id);
      return;
    }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      handlers.endDay();
    } else if (key === 'p' || key === 'escape') {
      handlers.togglePause();
    } else if (key === 'm') {
      handlers.toggleMute();
    }
  });

  return input;
}
