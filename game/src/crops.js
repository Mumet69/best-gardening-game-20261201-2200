// crops.js — the four crops of Sunpatch Garden: their growth times, prices,
// season affinities, and how each growth stage looks on the canvas.
// All names, colours and numbers are original to this game.

export const CROPS = {
  sunberry: {
    id: 'sunberry',
    name: 'Sunberry',
    short: 'Sunberry',
    daysToGrow: 2,
    seedPrice: 3,
    sellPrice: 7,
    // Grows at full speed in every season: the safe, fast crop.
    bonusSeason: null,
    slowSeason: null,
    leaf: '#2f9e44',
    stem: '#2b8a3e',
    fruit: '#e03131',
    fruitDark: '#a61e1e',
    blurb: 'Fast & cheap. Ready in 2 watered days.',
  },
  glowpea: {
    id: 'glowpea',
    name: 'Glowpea',
    short: 'Glowpea',
    daysToGrow: 3,
    seedPrice: 5,
    sellPrice: 12,
    // Spring rain makes glowpeas race; they sulk in winter.
    bonusSeason: 'Spring',
    slowSeason: 'Winter',
    leaf: '#66a80f',
    stem: '#5c940d',
    fruit: '#94d82d',
    fruitDark: '#5c940d',
    blurb: 'Spring favourite. Grows 2x in Spring.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Ember Pumpkin',
    short: 'Pumpkin',
    daysToGrow: 5,
    seedPrice: 10,
    sellPrice: 30,
    // The big payoff: slow, but Autumn sun doubles its growth.
    bonusSeason: 'Autumn',
    slowSeason: null,
    leaf: '#2b8a3e',
    stem: '#1971c2',
    fruit: '#f76707',
    fruitDark: '#d9480f',
    blurb: 'Slow & valuable. Grows 2x in Autumn.',
  },
  turnip: {
    id: 'turnip',
    name: 'Frost Turnip',
    short: 'Turnip',
    daysToGrow: 4,
    seedPrice: 6,
    sellPrice: 15,
    // Loves the cold, hates Summer heat.
    bonusSeason: 'Winter',
    slowSeason: 'Summer',
    leaf: '#1971c2',
    stem: '#1864ab',
    fruit: '#b197fc',
    fruitDark: '#7048e8',
    blurb: 'Winter favourite. Grows 2x in Winter.',
  },
};

export const CROP_ORDER = ['sunberry', 'glowpea', 'pumpkin', 'turnip'];

/** Growth stage of a crop from its progress (0..1): 0 sprout, 1 growing, 2 mature, 3 ready. */
export function growthStage(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

export const STAGE_NAMES = ['Sprout', 'Growing', 'Mature', 'Ready!'];

/** How much one watered day advances a crop, given the current season. */
export function dailyGrowth(crop, seasonName) {
  if (crop.bonusSeason === seasonName) return 2 / crop.daysToGrow;
  if (crop.slowSeason === seasonName) return 0.5 / crop.daysToGrow;
  return 1 / crop.daysToGrow;
}

/** A short hint about why this crop grows fast or slow right now. */
export function seasonNote(crop, seasonName) {
  if (crop.bonusSeason === seasonName) return `Loves ${seasonName}: 2x growth!`;
  if (crop.slowSeason === seasonName) return `Hates ${seasonName}: half growth.`;
  return `Grows normally in ${seasonName}.`;
}

// ---------------------------------------------------------------- drawing

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw one crop at (cx, groundY) with the given growth stage (0..3) and a
 * scale. The plant is drawn from the soil up; `t` is the animation clock
 * (seconds) and only drives a gentle sway and sparkles.
 */
export function drawCrop(ctx, crop, stage, cx, groundY, scale, t) {
  const s = scale;
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 2 * s;
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(s, s);
  if (stage === 0) {
    // Sprout: two small leaves poking out of the soil.
    leaf(ctx, -3, -6, 14, -0.6, crop.leaf);
    leaf(ctx, 3, -6, 14, 0.6, crop.leaf);
    ctx.fillStyle = crop.stem;
    ctx.fillRect(-1, -8, 2, 8);
  } else if (stage === 1) {
    // Growing: a stem with leaves, no fruit yet.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway, -18, sway * 1.4, -30);
    ctx.stroke();
    leaf(ctx, -2, -14, 16, -0.9, crop.leaf);
    leaf(ctx, 2, -20, 16, 0.7, crop.leaf);
    leaf(ctx, sway, -30, 13, -0.2, crop.leaf);
  } else if (stage === 2) {
    // Mature: a full plant with small unripe fruit.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway, -22, sway * 1.4, -42);
    ctx.stroke();
    leaf(ctx, -4, -18, 20, -1.0, crop.leaf);
    leaf(ctx, 4, -26, 20, 0.8, crop.leaf);
    leaf(ctx, sway * 0.8, -42, 16, -0.3, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, sway * 1.2 - 8, -34, 4, 4);
    ellipse(ctx, sway * 1.2 + 8, -30, 4, 4);
  } else {
    // Ready: a full plant heavy with ripe fruit, plus sparkles.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway, -24, sway * 1.4, -46);
    ctx.stroke();
    leaf(ctx, -5, -20, 22, -1.0, crop.leaf);
    leaf(ctx, 5, -28, 22, 0.8, crop.leaf);
    leaf(ctx, sway * 0.8, -46, 18, -0.3, crop.leaf);
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'pumpkin') {
      // One big pumpkin resting on the soil.
      ellipse(ctx, 10, -8, 15, 11);
      ctx.fillStyle = crop.fruitDark;
      ctx.fillRect(8, -22, 3, 7);
      ellipse(ctx, -12, -6, 9, 7);
    } else if (crop.id === 'turnip') {
      ellipse(ctx, 0, -6, 10, 9);
      ctx.fillStyle = crop.fruitDark;
      ellipse(ctx, 0, -9, 6, 4);
    } else if (crop.id === 'glowpea') {
      ctx.save();
      ctx.translate(sway * 1.2 - 10, -36);
      ctx.rotate(-0.5);
      ctx.fillRect(-3, -10, 6, 20);
      ctx.restore();
      ctx.save();
      ctx.translate(sway * 1.2 + 10, -32);
      ctx.rotate(0.5);
      ctx.fillRect(-3, -10, 6, 20);
      ctx.restore();
    } else {
      // Sunberry: a cluster of round red berries.
      ellipse(ctx, sway * 1.2 - 10, -38, 6, 6);
      ellipse(ctx, sway * 1.2 + 2, -44, 6, 6);
      ellipse(ctx, sway * 1.2 + 11, -36, 6, 6);
      ellipse(ctx, sway * 1.2 - 1, -32, 6, 6);
    }
    // Sparkles that say "ready to harvest".
    const tw = 0.5 + 0.5 * Math.sin(t * 3 + cx);
    ctx.fillStyle = `rgba(255, 212, 59, ${0.45 + 0.55 * tw})`;
    star(ctx, -20, -52, 4);
    star(ctx, 22, -56, 3.5);
    star(ctx, 0, -62, 3);
  }
  ctx.restore();
}

/** A tiny four-point star, used for ready-crop sparkles. */
function star(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}
