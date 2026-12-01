// scenes.js — deterministic staged garden states for screenshots.
// ?scene=cover|planting|harvest|autumn sets up a fixed, attractive garden
// (beds at mixed stages, watering can in hand, full inventories, calendar
// visible) WITHOUT changing normal play: with no ?scene param the game
// starts fresh and every value comes from the player's own actions.
// Scene names are read from the URL by main.js; nothing here is random.

import { CROPS } from './crops.js';

function setPlot(state, index, cropId, progress, moisture) {
  const plot = state.plots[index];
  plot.crop = cropId === null ? null : { type: cropId, progress };
  plot.moisture = moisture;
}

/** The cover: Spring day 4, every growth stage on show, can in hand. */
function applyCover(state) {
  state.calendar.seasonIndex = 0; // Spring
  state.calendar.dayInSeason = 4;
  state.calendar.totalDay = 4;
  state.coins = 87;
  state.earnedTotal = 63;
  state.seeds = { sunberry: 8, glowpea: 6, pumpkin: 4, turnip: 5 };
  state.harvest = { sunberry: 5, glowpea: 3, pumpkin: 2, turnip: 1 };
  state.selectedSeed = 'glowpea';
  state.selectedTool = 'can';
  state.hoverPlot = 5;
  setPlot(state, 0, 'sunberry', 1, 85); // ready
  setPlot(state, 1, 'sunberry', 0.55, 70); // growing
  setPlot(state, 2, 'glowpea', 0.15, 60); // sprout
  setPlot(state, 3, null, 0, 25); // empty, dry
  setPlot(state, 4, 'pumpkin', 0.8, 90); // mature
  setPlot(state, 5, 'pumpkin', 0.45, 75); // growing
  setPlot(state, 6, 'turnip', 1, 65); // ready
  setPlot(state, 7, 'turnip', 0.3, 55); // sprout
  setPlot(state, 8, 'glowpea', 1, 80); // ready
  setPlot(state, 9, 'sunberry', 0.7, 70); // mature
  setPlot(state, 10, 'pumpkin', 0.2, 50); // sprout
  setPlot(state, 11, null, 0, 30); // empty
}

/** Planting day: Spring day 1, fresh beds, seeds everywhere, sprouts up. */
function applyPlanting(state) {
  state.calendar.seasonIndex = 0;
  state.calendar.dayInSeason = 1;
  state.calendar.totalDay = 1;
  state.coins = 40;
  state.earnedTotal = 0;
  state.seeds = { sunberry: 9, glowpea: 8, pumpkin: 5, turnip: 6 };
  state.harvest = { sunberry: 0, glowpea: 0, pumpkin: 0, turnip: 0 };
  state.selectedSeed = 'sunberry';
  state.selectedTool = 'trowel';
  state.hoverPlot = 2;
  setPlot(state, 0, 'sunberry', 0.12, 80);
  setPlot(state, 1, 'sunberry', 0.1, 80);
  setPlot(state, 2, 'glowpea', 0.05, 85);
  setPlot(state, 3, null, 0, 20);
  setPlot(state, 4, 'glowpea', 0.15, 75);
  setPlot(state, 5, null, 0, 20);
  setPlot(state, 6, 'pumpkin', 0.08, 80);
  setPlot(state, 7, null, 0, 20);
  setPlot(state, 8, null, 0, 20);
  setPlot(state, 9, 'turnip', 0.12, 75);
  setPlot(state, 10, null, 0, 20);
  setPlot(state, 11, null, 0, 20);
}

/** Harvest day: Summer day 7, beds full of ripe crops, basket in hand. */
function applyHarvest(state) {
  state.calendar.seasonIndex = 1; // Summer
  state.calendar.dayInSeason = 7;
  state.calendar.totalDay = 17;
  state.coins = 142;
  state.earnedTotal = 128;
  state.seeds = { sunberry: 4, glowpea: 3, pumpkin: 2, turnip: 2 };
  state.harvest = { sunberry: 9, glowpea: 6, pumpkin: 3, turnip: 4 };
  state.selectedSeed = 'pumpkin';
  state.selectedTool = 'basket';
  state.hoverPlot = 8;
  setPlot(state, 0, 'sunberry', 1, 60);
  setPlot(state, 1, 'sunberry', 1, 55);
  setPlot(state, 2, 'glowpea', 1, 70);
  setPlot(state, 3, 'glowpea', 0.75, 65);
  setPlot(state, 4, 'pumpkin', 1, 80);
  setPlot(state, 5, 'pumpkin', 0.6, 70);
  setPlot(state, 6, 'turnip', 1, 50);
  setPlot(state, 7, 'turnip', 0.5, 60);
  setPlot(state, 8, 'sunberry', 1, 65);
  setPlot(state, 9, 'glowpea', 1, 60);
  setPlot(state, 10, 'pumpkin', 1, 75);
  setPlot(state, 11, 'turnip', 0.85, 55);
}

/** Autumn: pumpkins at their best, orange light, the season bonus on show. */
function applyAutumn(state) {
  state.calendar.seasonIndex = 2; // Autumn
  state.calendar.dayInSeason = 6;
  state.calendar.totalDay = 26;
  state.coins = 96;
  state.earnedTotal = 174;
  state.seeds = { sunberry: 5, glowpea: 2, pumpkin: 6, turnip: 4 };
  state.harvest = { sunberry: 4, glowpea: 2, pumpkin: 5, turnip: 3 };
  state.selectedSeed = 'pumpkin';
  state.selectedTool = 'can';
  state.hoverPlot = 4;
  setPlot(state, 0, 'pumpkin', 1, 85);
  setPlot(state, 1, 'pumpkin', 0.9, 80);
  setPlot(state, 2, 'pumpkin', 0.55, 70);
  setPlot(state, 3, 'sunberry', 1, 60);
  setPlot(state, 4, 'pumpkin', 1, 90);
  setPlot(state, 5, 'turnip', 0.7, 65);
  setPlot(state, 6, 'turnip', 1, 60);
  setPlot(state, 7, 'glowpea', 0.4, 55);
  setPlot(state, 8, 'pumpkin', 0.75, 75);
  setPlot(state, 9, 'sunberry', 0.5, 60);
  setPlot(state, 10, 'turnip', 0.3, 50);
  setPlot(state, 11, null, 0, 25);
}

const SCENES = { cover: applyCover, planting: applyPlanting, harvest: applyHarvest, autumn: applyAutumn };

/**
 * Apply a named scene to a fresh state. Returns true when the scene exists.
 * Scenes also skip the title screen (main.js sets started = true).
 */
export function applyScene(state, name) {
  const fn = SCENES[name];
  if (!fn) return false;
  fn(state);
  state.started = true;
  state.log = [`Welcome to Sunpatch Garden — ${name} scene.`];
  return true;
}

/** The crop table, re-exported for scenes that need prices. */
export { CROPS };
