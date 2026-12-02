// crops.js — crop definitions for Verdant Vale.
// Every crop pays off on a different schedule: fast cheap roots, mid-season
// fruit, and slow luxury crops that only shine in their favourite season.

export const STAGES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Harvestable'];

export const CROPS = [
  {
    id: 'radish', name: 'Ember Radish', days: 2, seedCost: 4, sellPrice: 11,
    season: 'Spring', leaf: '#e2483d', fruit: '#ff6b5e', shape: 'round',
    blurb: 'Ready in 2 days. Small but instant.',
  },
  {
    id: 'carrot', name: 'Amber Carrot', days: 3, seedCost: 6, sellPrice: 19,
    season: 'Spring', leaf: '#3f9e4d', fruit: '#f08a24', shape: 'cone',
    blurb: '3 days. A steady spring earner.',
  },
  {
    id: 'tomato', name: 'Sunburst Tomato', days: 4, seedCost: 10, sellPrice: 34,
    season: 'Summer', leaf: '#2e7d46', fruit: '#e5322d', shape: 'vine',
    blurb: '4 days. Loves summer heat.',
  },
  {
    id: 'pumpkin', name: 'Moon Pumpkin', days: 6, seedCost: 14, sellPrice: 58,
    season: 'Autumn', leaf: '#5b8c3e', fruit: '#e07b28', shape: 'gourd',
    blurb: '6 days. Autumn heavyweight.',
  },
  {
    id: 'melon', name: 'Crystal Melon', days: 7, seedCost: 22, sellPrice: 96,
    season: 'Summer', leaf: '#2f8f6e', fruit: '#7fd8a4', shape: 'melon',
    blurb: '7 days. Cool, sweet, pricey.',
  },
  {
    id: 'starvine', name: 'Starvine Fruit', days: 9, seedCost: 30, sellPrice: 155,
    season: 'Autumn', leaf: '#6a5fb0', fruit: '#ffd94d', shape: 'star',
    blurb: '9 days. Slow luxury — plan a season ahead.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// Growth stage 0..4 from fractional progress (0 = just planted, 1 = ready).
export function stageOf(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.75) return 3;
  if (progress >= 0.45) return 2;
  if (progress >= 0.18) return 1;
  return 0;
}
