// render.js — draws the whole game on one canvas: the top bar with the
// season calendar, the sidebar with seed + harvest inventories and the tool
// belt, the garden beds with crops at every stage, the gardener holding the
// selected tool, and the title / help / end-of-day overlays.

import { CROPS, CROP_ORDER, drawCrop, growthStage, STAGE_NAMES } from './crops.js';
import { BED_COUNT, PLOTS_PER_BED, MOISTURE_NEEDED } from './soil.js';
import { currentSeason, daysLeftInSeason, SEASONS } from './seasons.js';
import { GOAL_COINS, TOOLS, harvestValue, gardenCounts } from './game.js';
import {
  CANVAS_W, CANVAS_H, TOP_BAR, SEEDS_CARD, HARVEST_CARD, TOOLS_CARD, GOAL_CARD,
  BOTTOM_BAR, END_DAY_BUTTON, SOUND_BUTTON, HELP_BUTTON, seedRowRect, buyButtonRect,
  harvestRowRect, toolRowRect, SELL_BUTTON, plotRect, bedRect, gardenerSpot,
} from './layout.js';

const INK = '#2d2a1e';
const CREAM = '#fff6e0';
const PANEL = '#fffdf5';
const GREEN_DARK = '#2b6a3f';
const GOLD = '#e9a319';

// ---------------------------------------------------------------- helpers

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, colour, weight, align) {
  ctx.fillStyle = colour || INK;
  ctx.font = `${weight || 'bold'} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function card(ctx, r, title) {
  ctx.fillStyle = PANEL;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(45,42,30,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, title, r.x + 12, r.y + 22, 14, GREEN_DARK, 'bold');
}

// ---------------------------------------------------------------- top bar

function drawTopBar(ctx, state) {
  const season = currentSeason(state.calendar);
  ctx.fillStyle = CREAM;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = season.accent;
  ctx.fillRect(0, TOP_BAR.h - 4, CANVAS_W, 4);

  // Title + a little sun.
  ctx.fillStyle = '#f59f00';
  ctx.beginPath();
  ctx.arc(34, 30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f59f00';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(34 + Math.cos(a) * 17, 30 + Math.sin(a) * 17);
    ctx.lineTo(34 + Math.cos(a) * 22, 30 + Math.sin(a) * 22);
    ctx.stroke();
  }
  text(ctx, 'Sunpatch Garden', 58, 38, 26, GREEN_DARK, 'bold');

  // Coins.
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath();
  ctx.arc(330, 30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e9a319';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'C', 330, 35, 15, '#8a6d00', 'bold', 'center');
  text(ctx, `${state.coins} coins`, 350, 38, 20, INK, 'bold');

  // Season calendar: season name, day, and a 10-day strip.
  const calX = 560;
  text(ctx, `${season.name}  •  Day ${state.calendar.dayInSeason} of ${season.days}  •  ${daysLeftInSeason(state.calendar)} left`, calX, 26, 17, INK, 'bold');
  const nextSeason = SEASONS[(state.calendar.seasonIndex + 1) % SEASONS.length];
  text(ctx, `Next: ${nextSeason.name} — ${CROPS[nextSeason.bonus].name} grows 2x`, calX, 48, 12, '#6b6252', 'normal');
  const stripX = 1010;
  for (let d = 1; d <= season.days; d++) {
    const x = stripX + (d - 1) * 25;
    const isToday = d === state.calendar.dayInSeason;
    const isPast = d < state.calendar.dayInSeason;
    ctx.fillStyle = isToday ? season.accent : isPast ? '#d8cfc0' : '#ffffff';
    rr(ctx, x, 14, 21, 36, 5);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#00000055' : 'rgba(45,42,30,0.25)';
    ctx.lineWidth = isToday ? 2.5 : 1;
    ctx.stroke();
    text(ctx, String(d), x + 10.5, 39, 13, isToday ? '#ffffff' : INK, 'bold', 'center');
  }
}

// ---------------------------------------------------------------- sidebar

function drawSeedsCard(ctx, state) {
  card(ctx, SEEDS_CARD, 'SEEDS — click a seed, then a bed');
  const season = currentSeason(state.calendar).name;
  for (let i = 0; i < 4; i++) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = state.selectedSeed === id;
    ctx.fillStyle = selected ? '#d3f9d8' : '#f4efe2';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = GREEN_DARK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Crop colour dot + tiny sprout.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}  ×${state.seeds[id]}`, r.x + 34, r.y + 19, 15, INK, 'bold');
    const boost = crop.bonusSeason === season ? ' • 2x now!' : crop.slowSeason === season ? ' • slow now' : '';
    text(ctx, `${crop.daysToGrow}d • sell ${crop.sellPrice}c${boost}`, r.x + 34, r.y + 37, 11, '#6b6252', 'normal');
    // Buy button.
    const b = buyButtonRect(i);
    ctx.fillStyle = state.coins >= crop.seedPrice ? GOLD : '#c9c2b2';
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, `+ ${crop.seedPrice}c`, b.x + b.w / 2, b.y + 20, 13, '#ffffff', 'bold', 'center');
  }
}

function drawHarvestCard(ctx, state) {
  card(ctx, HARVEST_CARD, 'HARVEST — what you picked');
  for (let i = 0; i < 4; i++) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const r = harvestRowRect(i);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 8, r.y + 9, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, r.x + 22, r.y + 14, 13, INK, 'bold');
    text(ctx, `× ${state.harvest[id]}`, r.x + 130, r.y + 14, 13, INK, 'bold');
    text(ctx, `${crop.sellPrice}c each`, r.x + 190, r.y + 14, 12, '#6b6252', 'normal');
  }
  const value = harvestValue(state);
  ctx.fillStyle = value > 0 ? GREEN_DARK : '#c9c2b2';
  rr(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 6);
  ctx.fill();
  text(ctx, value > 0 ? `Sell all harvest (+${value} coins)` : 'Sell all harvest (empty)', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 18, 13, '#ffffff', 'bold', 'center');
}

function drawToolsCard(ctx, state) {
  card(ctx, TOOLS_CARD, 'TOOLS — in hand');
  for (let i = 0; i < 4; i++) {
    const tool = TOOLS[i];
    const r = toolRowRect(i);
    const selected = state.selectedTool === tool.id;
    ctx.fillStyle = selected ? '#ffe8cc' : '#f4efe2';
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e8590c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawToolIcon(ctx, tool.id, r.x + 12, r.y + 12, 1);
    text(ctx, `${tool.name}  [${tool.key}]`, r.x + 34, r.y + 17, 13, INK, 'bold');
    if (selected) text(ctx, 'IN HAND', r.x + r.w - 8, r.y + 17, 11, '#e8590c', 'bold', 'right');
  }
}

function drawGoalCard(ctx, state) {
  card(ctx, GOAL_CARD, state.goalReached ? 'GOAL REACHED!' : `GOAL — earn ${GOAL_COINS} coins`);
  const frac = Math.min(1, state.earnedTotal / GOAL_COINS);
  const barX = GOAL_CARD.x + 12;
  const barY = GOAL_CARD.y + 26;
  const barW = GOAL_CARD.w - 24;
  ctx.fillStyle = '#e9e2d0';
  rr(ctx, barX, barY, barW, 12, 6);
  ctx.fill();
  ctx.fillStyle = state.goalReached ? '#2f9e44' : GOLD;
  if (frac > 0) {
    rr(ctx, barX, barY, Math.max(12, barW * frac), 12, 6);
    ctx.fill();
  }
  text(ctx, `${state.earnedTotal} / ${GOAL_COINS}`, GOAL_CARD.x + GOAL_CARD.w - 12, GOAL_CARD.y + 22, 12, INK, 'bold', 'right');
}

// ---------------------------------------------------------------- garden

function drawBeds(ctx, state, t) {
  for (let bed = 0; bed < BED_COUNT; bed++) {
    const r = bedRect(bed);
    // Wooden frame.
    ctx.fillStyle = '#8b5a2b';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
    ctx.fill();
    text(ctx, `Bed ${'ABC'[bed]}`, r.x + 12, r.y + 18, 11, '#f8f0dc', 'bold');
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const idx = bed * PLOTS_PER_BED + p;
      const plot = state.plots[idx];
      const pr = plotRect(bed, p);
      // Soil: darker when moist.
      const wet = plot.moisture / 100;
      const soil = wet > 0.5 ? '#4e3421' : wet > 0.25 ? '#5d4030' : '#79553a';
      ctx.fillStyle = soil;
      rr(ctx, pr.x, pr.y, pr.w, pr.h, 8);
      ctx.fill();
      // Moisture bar along the plot's bottom edge.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      rr(ctx, pr.x + 10, pr.y + pr.h - 16, pr.w - 20, 8, 4);
      ctx.fill();
      ctx.fillStyle = wet >= MOISTURE_NEEDED / 100 ? '#4dabf7' : '#ffa94d';
      if (wet > 0) {
        rr(ctx, pr.x + 10, pr.y + pr.h - 16, Math.max(8, (pr.w - 20) * wet), 8, 4);
        ctx.fill();
      }
      // Hover outline.
      if (state.hoverPlot === idx) {
        ctx.strokeStyle = '#ffd43b';
        ctx.lineWidth = 3;
        rr(ctx, pr.x - 2, pr.y - 2, pr.w + 4, pr.h + 4, 10);
        ctx.stroke();
      }
      if (plot.crop) {
        const crop = CROPS[plot.crop.type];
        const stage = growthStage(plot.crop.progress);
        drawCrop(ctx, crop, stage, pr.x + pr.w / 2, pr.y + pr.h - 22, 1.15, t);
        // Stage label + progress bar.
        text(ctx, STAGE_NAMES[stage], pr.x + pr.w / 2, pr.y + 20, 12, '#ffffff', 'bold', 'center');
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        rr(ctx, pr.x + 10, pr.y + 26, pr.w - 20, 5, 2.5);
        ctx.fill();
        ctx.fillStyle = '#94d82d';
        rr(ctx, pr.x + 10, pr.y + 26, Math.max(5, (pr.w - 20) * plot.crop.progress), 5, 2.5);
        ctx.fill();
        if (stage === 3) {
          ctx.fillStyle = '#ffd43b';
          rr(ctx, pr.x + pr.w / 2 - 34, pr.y + pr.h - 44, 68, 18, 9);
          ctx.fill();
          text(ctx, 'READY', pr.x + pr.w / 2, pr.y + pr.h - 31, 11, '#7a4a00', 'bold', 'center');
        }
      } else {
        text(ctx, 'empty', pr.x + pr.w / 2, pr.y + pr.h / 2 - 6, 14, 'rgba(255,255,255,0.55)', 'bold', 'center');
        text(ctx, 'plant a seed', pr.x + pr.w / 2, pr.y + pr.h / 2 + 14, 11, 'rgba(255,255,255,0.45)', 'normal', 'center');
      }
    }
  }
}

// ---------------------------------------------------------------- tools + gardener

/** A small icon of a tool, centred at (x, y) with the given scale. */
export function drawToolIcon(ctx, toolId, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (toolId === 'can') {
    // Watering can: blue body, spout, handle.
    ctx.fillStyle = '#1971c2';
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(10, 8);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1971c2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(16, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.quadraticCurveTo(-16, -6, -14, 4);
    ctx.stroke();
    ctx.fillStyle = '#4dabf7';
    ctx.fillRect(14, -11, 4, 4);
  } else if (toolId === 'trowel') {
    ctx.fillStyle = '#868e96';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 2);
    ctx.lineTo(0, 8);
    ctx.lineTo(-7, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-2, 6, 4, 8);
  } else if (toolId === 'basket') {
    ctx.fillStyle = '#a98467';
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(10, -2);
    ctx.lineTo(8, 9);
    ctx.lineTo(-8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -2, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e03131';
    ctx.beginPath();
    ctx.arc(-4, -4, 3, 0, Math.PI * 2);
    ctx.arc(4, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Shovel.
    ctx.fillStyle = '#868e96';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(6, -2);
    ctx.lineTo(4, 6);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-6, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-1.5, 4, 3, 10);
  }
  ctx.restore();
}

/** The gardener, standing on the path holding the selected tool. */
function drawGardener(ctx, state, t) {
  const spot = gardenerSpot(state.hoverPlot);
  const x = spot.x;
  const y = spot.y;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green overalls.
  ctx.fillStyle = '#2b8a3e';
  rr(ctx, x - 14, y - 34, 28, 34, 8);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#ffd6a5';
  ctx.beginPath();
  ctx.arc(x, y - 44, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.ellipse(x, y - 52, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 52, 9, Math.PI, 0);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - 4, y - 45, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 45, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Arm holding the tool out to the right.
  ctx.strokeStyle = '#2b8a3e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 26);
  ctx.lineTo(x + 26, y - 18);
  ctx.stroke();
  drawToolIcon(ctx, state.selectedTool, x + 34, y - 14, 1.6);
  // Water drops when the can is in hand.
  if (state.selectedTool === 'can') {
    const dropY = ((t * 60) % 26);
    ctx.fillStyle = '#4dabf7';
    ctx.beginPath();
    ctx.arc(x + 52, y - 4 + dropY, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 58, y - 10 + ((t * 60 + 13) % 26), 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Label: who this is and what is in hand, to the gardener's right so it
  // never covers the beds.
  const tool = TOOLS.find((toolItem) => toolItem.id === state.selectedTool);
  ctx.fillStyle = 'rgba(255,253,245,0.92)';
  const label = `You — holding: ${tool.name}`;
  ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(label).width + 16;
  const lx = Math.min(x + 48, CANVAS_W - w - 8);
  rr(ctx, lx, y - 44, w, 20, 10);
  ctx.fill();
  text(ctx, label, lx + 8, y - 30, 13, INK, 'bold', 'left');
}

// ---------------------------------------------------------------- bottom bar

function drawBottomBar(ctx, state) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, BOTTOM_BAR.h);
  const tool = TOOLS.find((toolItem) => toolItem.id === state.selectedTool);
  const counts = gardenCounts(state);
  const hint = state.showHelp
    ? '1-4 seeds • W/T/H/S tools • Space end day • R restart • M sound'
    : `${tool.hint}  •  ${counts.planted} planted, ${counts.ready} ready  •  ${state.log[0] || ''}`;
  text(ctx, hint, 16, BOTTOM_BAR.y + 34, 14, '#4a4438', 'normal');
  // Help + sound buttons.
  ctx.fillStyle = '#e9e2d0';
  rr(ctx, HELP_BUTTON.x, HELP_BUTTON.y, HELP_BUTTON.w, HELP_BUTTON.h, 8);
  ctx.fill();
  text(ctx, '?', HELP_BUTTON.x + HELP_BUTTON.w / 2, HELP_BUTTON.y + 28, 20, INK, 'bold', 'center');
  ctx.fillStyle = '#e9e2d0';
  rr(ctx, SOUND_BUTTON.x, SOUND_BUTTON.y, SOUND_BUTTON.w, SOUND_BUTTON.h, 8);
  ctx.fill();
  text(ctx, state.muted ? '✕' : '♪', SOUND_BUTTON.x + SOUND_BUTTON.w / 2, SOUND_BUTTON.y + 28, 18, INK, 'bold', 'center');
  // End Day button.
  ctx.fillStyle = GREEN_DARK;
  rr(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 8);
  ctx.fill();
  text(ctx, 'End Day  [Space]', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 27, 16, '#ffffff', 'bold', 'center');
}

// ---------------------------------------------------------------- overlays

function dim(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(45,42,30,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx) {
  dim(ctx);
  panel(ctx, 340, 110, 600, 440);
  text(ctx, 'Sunpatch Garden', 640, 180, 40, GREEN_DARK, 'bold', 'center');
  text(ctx, 'A tiny gardening game — plant, water, harvest, sell.', 640, 216, 16, '#4a4438', 'normal', 'center');
  const lines = [
    '1. Click a seed in the SEEDS box, then click a bed to plant it.',
    '2. Water with the watering can — crops only grow on wet soil.',
    '3. Harvest ripe crops with the basket, sell them for coins.',
    '4. Each season rewards one crop with 2x growth — plant for the season!',
    '5. Goal: earn 200 coins. Press Space (or End Day) to sleep.',
    '',
    'Keys: 1-4 seeds • W can • T trowel • H basket • S shovel',
    'Space end day • R restart • M sound • ? help',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 258 + i * 26, 15, INK, 'normal', 'center'));
  ctx.fillStyle = GREEN_DARK;
  rr(ctx, 520, 486, 240, 44, 10);
  ctx.fill();
  text(ctx, 'Click to start', 640, 514, 18, '#ffffff', 'bold', 'center');
}

function drawHelp(ctx) {
  dim(ctx);
  panel(ctx, 340, 130, 600, 380);
  text(ctx, 'How to play', 640, 180, 28, GREEN_DARK, 'bold', 'center');
  const lines = [
    'Seeds: click a seed row to pick it, click + to buy one.',
    'Trowel: plant the picked seed in an empty plot.',
    'Watering Can: pour water — soil stays wet into the next day.',
    'Basket: harvest a crop when it says READY.',
    'Shovel: clear a plot to start over.',
    'Sell: the HARVEST box sells everything for coins.',
    'Seasons: Spring loves Glowpea, Summer loves Sunberry,',
    'Autumn loves Ember Pumpkin, Winter loves Frost Turnip.',
    'A crop on dry soil does not grow. Water before you sleep!',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 224 + i * 26, 15, INK, 'normal', 'center'));
  text(ctx, 'Click anywhere to close', 640, 478, 14, '#6b6252', 'normal', 'center');
}

function drawSummary(ctx, state) {
  dim(ctx);
  panel(ctx, 390, 170, 500, 330);
  text(ctx, state.summary.title, 640, 220, 26, GREEN_DARK, 'bold', 'center');
  state.summary.lines.forEach((line, i) => {
    text(ctx, line, 640, 262 + i * 30, 15, INK, 'normal', 'center');
  });
  ctx.fillStyle = GREEN_DARK;
  rr(ctx, 520, 452, 240, 40, 10);
  ctx.fill();
  text(ctx, 'Start the day', 640, 478, 17, '#ffffff', 'bold', 'center');
}

// ---------------------------------------------------------------- main draw

/** Draw one frame of the game. `t` is seconds since the page loaded. */
export function drawGame(ctx, state, t) {
  const season = currentSeason(state.calendar);
  // Grass with mow stripes.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) ctx.fillRect(0, i * 90, CANVAS_W, 90);
  }
  drawTopBar(ctx, state);
  drawSeedsCard(ctx, state);
  drawHarvestCard(ctx, state);
  drawToolsCard(ctx, state);
  drawGoalCard(ctx, state);
  drawBeds(ctx, state, t);
  drawGardener(ctx, state, t);
  drawBottomBar(ctx, state);
  if (!state.started) drawTitle(ctx);
  else if (state.summary) drawSummary(ctx, state);
  else if (state.showHelp) drawHelp(ctx);
}
