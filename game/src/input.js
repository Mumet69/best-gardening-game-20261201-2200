// input.js — mouse and keyboard controls. Clicks are hit-tested against the
// rectangles layout.js defines; keys are 1-4 seeds, W/T/H/S tools,
// Space/Enter end the day, R restart, M mute, ? help.

import { CANVAS_W, CANVAS_H, END_DAY_BUTTON, SOUND_BUTTON, HELP_BUTTON, seedRowRect, buyButtonRect, harvestRowRect, toolRowRect, SELL_BUTTON, plotRect, inside } from './layout.js';
import { CROP_ORDER } from './crops.js';
import { TOOLS } from './game.js';

/** Convert a mouse event to canvas coordinates (the canvas is 1280x720). */
function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

/**
 * Wire up the canvas. `h` is the set of handlers main.js provides:
 * selectSeed(id), selectTool(id), buySeed(id), sellHarvest(), useToolOnPlot(i),
 * endDay(), restart(), toggleMute(), toggleHelp(), start(), closeSummary(),
 * setHover(i). Returns a function that removes the listeners.
 */
export function attachInput(canvas, state, h) {
  function onMove(event) {
    const { x, y } = toCanvas(canvas, event);
    let hover = -1;
    for (let bed = 0; bed < 3; bed++) {
      for (let p = 0; p < 4; p++) {
        if (inside(x, y, plotRect(bed, p))) hover = bed * 4 + p;
      }
    }
    h.setHover(hover);
  }

  function onClick(event) {
    const { x, y } = toCanvas(canvas, event);
    // Overlays eat the click first.
    if (!state.started) {
      h.start();
      return;
    }
    if (state.summary) {
      h.closeSummary();
      return;
    }
    if (state.showHelp) {
      h.toggleHelp();
      return;
    }
    // Bottom bar buttons.
    if (inside(x, y, END_DAY_BUTTON)) return h.endDay();
    if (inside(x, y, SOUND_BUTTON)) return h.toggleMute();
    if (inside(x, y, HELP_BUTTON)) return h.toggleHelp();
    // Sidebar: seed rows (buy button first, then the row itself).
    for (let i = 0; i < 4; i++) {
      if (inside(x, y, buyButtonRect(i))) return h.buySeed(CROP_ORDER[i]);
      if (inside(x, y, seedRowRect(i))) return h.selectSeed(CROP_ORDER[i]);
    }
    if (inside(x, y, SELL_BUTTON)) return h.sellHarvest();
    for (let i = 0; i < 4; i++) {
      if (inside(x, y, toolRowRect(i))) return h.selectTool(TOOLS[i].id);
    }
    // Garden plots.
    for (let bed = 0; bed < 3; bed++) {
      for (let p = 0; p < 4; p++) {
        if (inside(x, y, plotRect(bed, p))) return h.useToolOnPlot(bed * 4 + p);
      }
    }
  }

  function onKey(event) {
    const key = event.key.toLowerCase();
    if (!state.started) {
      h.start();
      return;
    }
    if (state.summary) {
      if (key === ' ' || key === 'enter') h.closeSummary();
      return;
    }
    if (key >= '1' && key <= '4') {
      h.selectSeed(CROP_ORDER[Number(key) - 1]);
      return;
    }
    if (key === 'w') return h.selectTool('can');
    if (key === 't') return h.selectTool('trowel');
    if (key === 'h') return h.selectTool('basket');
    if (key === 's') return h.selectTool('shovel');
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      return h.endDay();
    }
    if (key === 'r') return h.restart();
    if (key === 'm') return h.toggleMute();
    if (key === '?') return h.toggleHelp();
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('mousemove', onMove);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKey);
  };
}
