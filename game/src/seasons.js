// seasons.js — the season calendar: four seasons of ten days each, the day
// counter, season colours, and which crop each season rewards.

export const SEASONS = [
  { name: 'Spring', days: 10, sky: '#b7e4c7', grass: '#74c69d', accent: '#ff8fa3', bonus: 'glowpea' },
  { name: 'Summer', days: 10, sky: '#ffe066', grass: '#80b918', accent: '#f48c06', bonus: 'sunberry' },
  { name: 'Autumn', days: 10, sky: '#ffd8a8', grass: '#a98467', accent: '#e8590c', bonus: 'pumpkin' },
  { name: 'Winter', days: 10, sky: '#dbe4ff', grass: '#adb5bd', accent: '#748ffc', bonus: 'turnip' },
];

/** A fresh calendar: Spring, day 1. */
export function newCalendar() {
  return { seasonIndex: 0, dayInSeason: 1, totalDay: 1 };
}

/** The current season's record. */
export function currentSeason(cal) {
  return SEASONS[cal.seasonIndex % SEASONS.length];
}

/** Advance one day; rolls the season over when its ten days are done. */
export function advanceDay(cal) {
  cal.totalDay += 1;
  cal.dayInSeason += 1;
  const season = currentSeason(cal);
  if (cal.dayInSeason > season.days) {
    cal.dayInSeason = 1;
    cal.seasonIndex += 1;
  }
  return currentSeason(cal);
}

/** The name of the season after the current one. */
export function nextSeasonName(cal) {
  return SEASONS[(cal.seasonIndex + 1) % SEASONS.length].name;
}

/** Days left in the current season, including today. */
export function daysLeftInSeason(cal) {
  return currentSeason(cal).days - cal.dayInSeason + 1;
}
