// game.js — the game state and its rules: planting, watering, harvesting,
// selling, buying seeds, and ending the day. No rendering here; render.js
// draws whatever this state holds.

import { CROPS, CROP_ORDER, dailyGrowth, growthStage } from './crops.js';
import { newGarden, plantSeed, waterPlot, harvestPlot, clearPlot, overnight, readyCount, plantedCount } from './soil.js';
import { newCalendar, currentSeason, advanceDay, nextSeasonName } from './seasons.js';
import { playPlant, playWater, playHarvest, playCoins, playEndDay, playError } from './sound.js';

export const GOAL_COINS = 200;
export const STARTING_COINS = 40;

export const TOOLS = [
  { id: 'can', name: 'Watering Can', key: 'W', hint: 'Click a plot to water it' },
  { id: 'trowel', name: 'Trowel', key: 'T', hint: 'Click a plot to plant the selected seed' },
  { id: 'basket', name: 'Harvest Basket', key: 'H', hint: 'Click a ready crop to harvest it' },
  { id: 'shovel', name: 'Shovel', key: 'S', hint: 'Click a plot to clear it' },
];

/** A brand-new game: Spring day 1, a few starter seeds, 40 coins. */
export function newGameState() {
  return {
    coins: STARTING_COINS,
    earnedTotal: 0,
    calendar: newCalendar(),
    plots: newGarden(),
    seeds: { sunberry: 6, glowpea: 4, pumpkin: 2, turnip: 3 },
    harvest: { sunberry: 0, glowpea: 0, pumpkin: 0, turnip: 0 },
    selectedSeed: 'sunberry',
    selectedTool: 'can',
    hoverPlot: -1,
    started: false,
    showHelp: false,
    summary: null,
    log: ['Welcome to Sunpatch Garden! Pick a seed, plant it, water it.'],
    goalReached: false,
    muted: false,
  };
}

/** Push a line to the message log (newest first, kept short). */
export function addLog(state, line) {
  state.log.unshift(line);
  if (state.log.length > 4) state.log.length = 4;
}

/** Use the selected tool on a plot. Returns true when something happened. */
export function useToolOnPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  const season = currentSeason(state.calendar).name;
  if (state.selectedTool === 'can') {
    if (plot.crop === null && plot.moisture >= 100) {
      addLog(state, 'That soil is already soaked.');
      playError();
      return false;
    }
    waterPlot(plot);
    addLog(state, plot.crop ? `Watered the ${CROPS[plot.crop.type].name}.` : 'Watered the soil.');
    playWater();
    return true;
  }
  if (state.selectedTool === 'trowel') {
    if (plot.crop !== null) {
      addLog(state, 'That plot is already planted.');
      playError();
      return false;
    }
    if (state.seeds[state.selectedSeed] <= 0) {
      addLog(state, `No ${CROPS[state.selectedSeed].name} seeds left — buy more!`);
      playError();
      return false;
    }
    const err = plantSeed(plot, state.selectedSeed);
    if (err) {
      addLog(state, err);
      playError();
      return false;
    }
    state.seeds[state.selectedSeed] -= 1;
    addLog(state, `Planted a ${CROPS[state.selectedSeed].name} seed. Water it!`);
    playPlant();
    return true;
  }
  if (state.selectedTool === 'basket') {
    if (plot.crop === null) {
      addLog(state, 'Nothing to harvest here.');
      playError();
      return false;
    }
    if (plot.crop.progress < 1) {
      addLog(state, `The ${CROPS[plot.crop.type].name} is still ${growthStage(plot.crop.progress) === 0 ? 'a sprout' : 'growing'} — not ready yet.`);
      playError();
      return false;
    }
    const type = harvestPlot(plot);
    state.harvest[type] += 1;
    addLog(state, `Harvested a ${CROPS[type].name}! Sell it from the Harvest box.`);
    playHarvest();
    return true;
  }
  // Shovel.
  if (plot.crop === null && plot.moisture <= 20) {
    addLog(state, 'That plot is already empty.');
    playError();
    return false;
  }
  clearPlot(plot);
  addLog(state, 'Cleared the plot.');
  playPlant();
  return true;
}

/** Buy one seed of a crop, if the player can afford it. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    addLog(state, `Not enough coins for a ${crop.name} seed (${crop.seedPrice}).`);
    playError();
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  addLog(state, `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`);
  playCoins();
  return true;
}

/** Sell everything in the harvest box. Returns the coins earned. */
export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    earned += state.harvest[id] * CROPS[id].sellPrice;
    count += state.harvest[id];
    state.harvest[id] = 0;
  }
  if (count === 0) {
    addLog(state, 'Nothing to sell — harvest something first!');
    playError();
    return 0;
  }
  state.coins += earned;
  state.earnedTotal += earned;
  addLog(state, `Sold ${count} crops for ${earned} coins!`);
  playCoins();
  checkGoal(state);
  return earned;
}

/** Mark the goal reached (once) when the player earns 200 coins in total. */
function checkGoal(state) {
  if (!state.goalReached && state.earnedTotal >= GOAL_COINS) {
    state.goalReached = true;
    addLog(state, `GOAL! You earned ${GOAL_COINS} coins — master gardener!`);
  }
}

/**
 * End the day: every plot grows or dries overnight, the calendar advances,
 * and a summary of the night is shown. Returns the summary lines.
 */
export function endDay(state) {
  const season = currentSeason(state.calendar);
  let grew = 0;
  let ready = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    const event = overnight(plot, season.name, (type) => dailyGrowth(CROPS[type], season.name));
    if (event === 'grew') grew++;
    else if (event === 'ready') ready++;
    else if (event === 'thirsty') thirsty++;
  }
  const newSeason = advanceDay(state.calendar);
  const seasonChanged = newSeason.name !== season.name;
  const lines = [];
  lines.push(`Day ${state.calendar.totalDay} — ${newSeason.name}, day ${state.calendar.dayInSeason} of ${newSeason.days}.`);
  if (ready > 0) lines.push(`${ready} crop${ready > 1 ? 's' : ''} ripened overnight — harvest them!`);
  if (grew > 0) lines.push(`${grew} crop${grew > 1 ? 's' : ''} grew.`);
  if (thirsty > 0) lines.push(`${thirsty} crop${thirsty > 1 ? 's are' : ' is'} thirsty — water them or they stall.`);
  if (seasonChanged) lines.push(`The season turned to ${newSeason.name}! ${CROPS[newSeason.bonus].name} grows 2x now.`);
  if (readyCount(state.plots) > 0) lines.push(`${readyCount(state.plots)} crop${readyCount(state.plots) > 1 ? 's are' : ' is'} ready to harvest.`);
  if (lines.length === 1) lines.push('A quiet night in the garden.');
  state.summary = { title: `Night ${state.calendar.totalDay - 1} passes…`, lines };
  addLog(state, `Day ${state.calendar.totalDay} begins.`);
  playEndDay();
  return state.summary;
}

/** Total value of the harvest box right now, in coins. */
export function harvestValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += state.harvest[id] * CROPS[id].sellPrice;
  return total;
}

/** Counts used by the HUD. */
export function gardenCounts(state) {
  return { planted: plantedCount(state.plots), ready: readyCount(state.plots) };
}
