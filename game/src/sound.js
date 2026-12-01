// sound.js — tiny WebAudio sound effects, synthesised only: no audio files,
// no network. Every effect is a few oscillators; the game stays silent
// until the player first interacts (browsers require a gesture).

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Create (or reuse) the audio context. Call from a user gesture. */
export function ensureAudio() {
  if (audioCtx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, startAt, duration, type, volume) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + duration + 0.05);
}

/** A soft pop when a seed goes into the soil. */
export function playPlant() {
  tone(220, 0, 0.12, 'sine', 0.18);
  tone(330, 0.06, 0.12, 'sine', 0.12);
}

/** A descending splash when the watering can pours. */
export function playWater() {
  tone(520, 0, 0.18, 'sine', 0.1);
  tone(420, 0.08, 0.18, 'sine', 0.1);
  tone(320, 0.16, 0.22, 'sine', 0.1);
}

/** A happy two-note chime when a crop is harvested. */
export function playHarvest() {
  tone(523, 0, 0.14, 'triangle', 0.2);
  tone(784, 0.09, 0.2, 'triangle', 0.2);
}

/** A coin ding when the harvest is sold. */
export function playCoins() {
  tone(988, 0, 0.1, 'square', 0.06);
  tone(1319, 0.08, 0.22, 'square', 0.06);
}

/** A short arpeggio when the day ends. */
export function playEndDay() {
  tone(392, 0, 0.12, 'triangle', 0.14);
  tone(494, 0.1, 0.12, 'triangle', 0.14);
  tone(587, 0.2, 0.2, 'triangle', 0.14);
}

/** A dull thud for an action that cannot be done. */
export function playError() {
  tone(140, 0, 0.15, 'sawtooth', 0.07);
}
