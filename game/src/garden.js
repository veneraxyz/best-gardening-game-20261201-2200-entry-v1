// garden.js — the soil beds: a 6x4 grid where each bed holds moisture and at
// most one crop. Water carries between days; soil dries one step per day.
import { cropById, stageOf } from './crops.js';
import { growthFactor } from './seasons.js';

export const COLS = 6;
export const ROWS = 4;
export const MAX_MOISTURE = 3;

export function makeBed() {
  return { moisture: 1, cropId: null, progress: 0 };
}

export function makeGarden() {
  return Array.from({ length: COLS * ROWS }, () => makeBed());
}

export function bedAt(garden, col, row) {
  return garden[row * COLS + col];
}

export function plant(bed, cropId) {
  if (bed.cropId !== null) return false;
  bed.cropId = cropId;
  bed.progress = 0;
  return true;
}

export function water(bed) {
  if (bed.moisture >= MAX_MOISTURE) return false;
  bed.moisture = MAX_MOISTURE;
  return true;
}

export function isHarvestable(bed) {
  return bed.cropId !== null && stageOf(bed.progress) === 4;
}

export function harvest(bed) {
  if (!isHarvestable(bed)) return null;
  const cropId = bed.cropId;
  bed.cropId = null;
  bed.progress = 0;
  return cropId;
}

// One night passes: watered crops grow, then every bed dries by one step.
// A dry bed still creeps forward at quarter speed, so rain-debt is a choice,
// not a death sentence — but watered, in-season crops race ahead.
export function advanceDay(garden, day) {
  for (const bed of garden) {
    if (bed.cropId !== null && bed.progress < 1) {
      const crop = cropById(bed.cropId);
      const waterRate = bed.moisture > 0 ? 1 : 0.25;
      bed.progress = Math.min(1, bed.progress + (waterRate * growthFactor(crop, day)) / crop.days);
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
  }
}
