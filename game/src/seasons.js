// seasons.js — the year calendar: 4 seasons of 7 days each (28-day year).
// Each season speeds up its favourite crops and pays a price bonus for them,
// so what you plant now is a bet on the calendar.

export const DAYS_PER_SEASON = 7;

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', dark: '#4c8a2e', favours: ['radish', 'carrot'] },
  { name: 'Summer', color: '#f2b134', dark: '#c07f14', favours: ['tomato', 'melon'] },
  { name: 'Autumn', color: '#e07b39', dark: '#a34d1c', favours: ['pumpkin', 'starvine'] },
  { name: 'Winter', color: '#7fb6d9', dark: '#4a7ea3', favours: [] },
];

export function seasonIndexForDay(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}

export function seasonOf(day) {
  return SEASONS[seasonIndexForDay(day)];
}

// Favoured crops grow 60% faster; winter slows everything except roots.
export function growthFactor(crop, day) {
  const season = seasonOf(day);
  if (season.favours.includes(crop.id)) return 1.6;
  if (season.name === 'Winter') return crop.id === 'carrot' || crop.id === 'radish' ? 0.9 : 0.55;
  return 1;
}

// Favoured crops sell for 30% more in their season.
export function priceFor(crop, day) {
  const season = seasonOf(day);
  return season.favours.includes(crop.id) ? Math.round(crop.sellPrice * 1.3) : crop.sellPrice;
}
