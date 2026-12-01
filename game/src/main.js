// main.js — boots Sunpatch Garden: reads the optional ?scene= URL param
// (cover | planting | harvest | autumn — a fixed staged garden for
// screenshots; no param means a fresh game), wires input to the game state,
// and runs the animation loop. No network, no storage, no cookies.

import { newGameState, useToolOnPlot, buySeed, sellHarvest, endDay } from './game.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyScene } from './scenes.js';
import { setMuted, ensureAudio } from './sound.js';
import { CANVAS_W, CANVAS_H } from './layout.js';

const canvas = document.getElementById('garden');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = newGameState();

// Deterministic staged scenes, only when the URL asks for one:
//   ?scene=cover     Spring day 4, mixed stages, can in hand (the cover shot)
//   ?scene=planting  Spring day 1, fresh beds and sprouts
//   ?scene=harvest   Summer day 7, ripe beds, basket in hand
//   ?scene=autumn    Autumn day 6, pumpkins at their best
// With no ?scene the game starts fresh on Spring day 1.
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
if (scene) applyScene(state, scene);

const handlers = {
  selectSeed(id) {
    state.selectedSeed = id;
    state.selectedTool = 'trowel';
    ensureAudio();
  },
  selectTool(id) {
    state.selectedTool = id;
    ensureAudio();
  },
  buySeed(id) {
    buySeed(state, id);
  },
  sellHarvest() {
    sellHarvest(state);
  },
  useToolOnPlot(index) {
    ensureAudio();
    useToolOnPlot(state, index);
  },
  endDay() {
    if (state.summary) return;
    ensureAudio();
    endDay(state);
  },
  closeSummary() {
    state.summary = null;
  },
  restart() {
    const fresh = newGameState();
    fresh.started = true;
    Object.assign(state, fresh);
  },
  toggleMute() {
    state.muted = !state.muted;
    setMuted(state.muted);
  },
  toggleHelp() {
    state.showHelp = !state.showHelp;
  },
  start() {
    state.started = true;
    ensureAudio();
  },
  setHover(index) {
    state.hoverPlot = index;
  },
};

attachInput(canvas, state, handlers);

// A read-only handle for automated play-testing (never used by the game).
window.sunpatchGame = state;

// Animation loop: the clock only drives sway and sparkles, never game state.
const startedAt = performance.now();
function frame(now) {
  const t = (now - startedAt) / 1000;
  drawGame(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
