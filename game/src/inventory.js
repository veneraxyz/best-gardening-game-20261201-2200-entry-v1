// inventory.js — coins, the seed pouch and the harvest basket.
import { CROPS, cropById } from './crops.js';
import { priceFor } from './seasons.js';

export function makeInventory() {
  return {
    coins: 40,
    seeds: { radish: 3, carrot: 2, tomato: 1, pumpkin: 0, melon: 0, starvine: 0 },
    harvest: {},
  };
}

export function seedCount(inv, cropId) {
  return inv.seeds[cropId] ?? 0;
}

export function takeSeed(inv, cropId) {
  if (seedCount(inv, cropId) <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

export function buySeed(inv, cropId) {
  const crop = cropById(cropId);
  if (inv.coins < crop.seedCost) return false;
  inv.coins -= crop.seedCost;
  inv.seeds[cropId] = seedCount(inv, cropId) + 1;
  return true;
}

export function addHarvest(inv, cropId) {
  inv.harvest[cropId] = (inv.harvest[cropId] ?? 0) + 1;
}

export function harvestKinds(inv) {
  return CROPS.filter((c) => (inv.harvest[c.id] ?? 0) > 0);
}

// Sell the whole basket at today's prices (season bonus included).
export function sellAllHarvest(inv, day) {
  let gained = 0;
  for (const crop of CROPS) {
    const n = inv.harvest[crop.id] ?? 0;
    gained += n * priceFor(crop, day);
    inv.harvest[crop.id] = 0;
  }
  inv.coins += gained;
  return gained;
}
