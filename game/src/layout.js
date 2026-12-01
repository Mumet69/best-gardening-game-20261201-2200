// layout.js — every rectangle on the 1280x720 canvas, in one place, so the
// renderer and the mouse handling always agree about where things are.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Top bar.
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 64 };

// Left sidebar cards.
export const SEEDS_CARD = { x: 8, y: 72, w: 304, h: 228 };
export const HARVEST_CARD = { x: 8, y: 308, w: 304, h: 140 };
export const TOOLS_CARD = { x: 8, y: 456, w: 304, h: 140 };
export const GOAL_CARD = { x: 8, y: 604, w: 304, h: 48 };

// Garden beds: 3 beds x 4 plots.
export const BED_X = 336;
export const BED_Y = [96, 268, 440];
export const BED_W = 896;
export const BED_H = 150;
export const PLOT_W = 215;
export const PLOT_H = 140;
export const PLOT_GAP = 12;

/** The rectangle of one plot (bed 0..2, plot 0..3). */
export function plotRect(bed, plot) {
  return {
    x: BED_X + 6 + plot * (PLOT_W + PLOT_GAP),
    y: BED_Y[bed] + 5,
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** The rectangle of one bed's wooden frame. */
export function bedRect(bed) {
  return { x: BED_X, y: BED_Y[bed], w: BED_W, h: BED_H };
}

// Bottom bar.
export const BOTTOM_BAR = { x: 0, y: 664, w: 1280, h: 56 };
export const END_DAY_BUTTON = { x: 1080, y: 672, w: 184, h: 40 };
export const SOUND_BUTTON = { x: 1016, y: 672, w: 52, h: 40 };
export const HELP_BUTTON = { x: 952, y: 672, w: 52, h: 40 };

// Seed rows inside the seeds card (4 rows).
export function seedRowRect(i) {
  return { x: SEEDS_CARD.x + 8, y: SEEDS_CARD.y + 34 + i * 48, w: SEEDS_CARD.w - 16, h: 44 };
}

// Buy button at the right end of a seed row.
export function buyButtonRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 62, y: r.y + 7, w: 56, h: 30 };
}

// Harvest rows inside the harvest card (4 rows).
export function harvestRowRect(i) {
  return { x: HARVEST_CARD.x + 8, y: HARVEST_CARD.y + 30 + i * 21, w: HARVEST_CARD.w - 16, h: 19 };
}

export const SELL_BUTTON = { x: HARVEST_CARD.x + 8, y: HARVEST_CARD.y + 116, w: HARVEST_CARD.w - 16, h: 22 };

// Tool rows inside the tools card (4 rows).
export function toolRowRect(i) {
  return { x: TOOLS_CARD.x + 8, y: TOOLS_CARD.y + 30 + i * 26, w: TOOLS_CARD.w - 16, h: 24 };
}

/** Whether a point (canvas coords) lies inside a rect. */
export function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** The gardener stands on the path strip under the beds, by the hovered plot. */
export function gardenerSpot(hoverPlot) {
  const col = hoverPlot >= 0 ? hoverPlot % 4 : 1;
  const x = BED_X + 6 + col * (PLOT_W + PLOT_GAP) + PLOT_W / 2;
  return { x, y: 652 };
}
