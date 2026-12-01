// soil.js — the garden beds: plots, soil moisture, planting, watering and
// harvesting. Moisture carries between days, so watering today still helps
// tomorrow; a dry plot grows nothing.

export const BED_COUNT = 3;
export const PLOTS_PER_BED = 4;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

export const MOISTURE_NEEDED = 40; // a crop only grows on a day this wet
export const WATER_AMOUNT = 55; // one watering-can pour
export const DAILY_DRYING = 25; // moisture lost each night

/** A fresh empty plot. */
export function newPlot() {
  return { crop: null, moisture: 20 };
}

/** A fresh garden: three beds of four plots. */
export function newGarden() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
  return plots;
}

/** Plant a seed in an empty plot. Returns a message for the log, or null. */
export function plantSeed(plot, cropId) {
  if (plot.crop !== null) return 'That plot is already planted.';
  plot.crop = { type: cropId, progress: 0 };
  plot.moisture = Math.max(plot.moisture, 35);
  return null;
}

/** Water a plot. Returns true when the moisture actually rose. */
export function waterPlot(plot) {
  const before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
  return plot.moisture > before;
}

/** Harvest a ready crop. Returns its crop id, or null when not ready. */
export function harvestPlot(plot) {
  if (plot.crop === null || plot.crop.progress < 1) return null;
  const type = plot.crop.type;
  plot.crop = null;
  return type;
}

/** Clear a plot entirely (shovel): crop gone, soil left dry-ish. */
export function clearPlot(plot) {
  plot.crop = null;
  plot.moisture = 20;
}

/**
 * Overnight growth for one plot. Returns a short event string when something
 * worth reporting happened ('grew', 'ready', 'thirsty', or null).
 */
export function overnight(plot, seasonName, dailyGrowthFor) {
  if (plot.crop === null) {
    plot.moisture = Math.max(0, plot.moisture - DAILY_DRYING);
    return null;
  }
  const wasReady = plot.crop.progress >= 1;
  if (plot.moisture >= MOISTURE_NEEDED) {
    plot.crop.progress = Math.min(1, plot.crop.progress + dailyGrowthFor(plot.crop.type, seasonName));
  }
  plot.moisture = Math.max(0, plot.moisture - DAILY_DRYING);
  if (!wasReady && plot.crop.progress >= 1) return 'ready';
  if (plot.moisture < MOISTURE_NEEDED && plot.crop.progress < 1) return 'thirsty';
  if (plot.crop.progress > 0 && !wasReady) return 'grew';
  return null;
}

/** How many plots currently hold a ready crop. */
export function readyCount(plots) {
  let n = 0;
  for (const p of plots) if (p.crop !== null && p.crop.progress >= 1) n++;
  return n;
}

/** How many plots hold any crop. */
export function plantedCount(plots) {
  let n = 0;
  for (const p of plots) if (p.crop !== null) n++;
  return n;
}
