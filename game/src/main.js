// main.js — Verdant Vale game state and HUD. Owns the day counter, the tool
// in hand and the message line; garden/inventory modules own their own state.
// Screenshot hook: ?demo=spring|summer|autumn|winter starts from a pre-grown
// garden (real game state, really rendered) so every stage shows at once.
import { CROPS, cropById } from './crops.js';
import { SEASONS, DAYS_PER_SEASON, seasonOf, dayInSeason, yearOf, priceFor } from './seasons.js';
import { makeGarden, bedAt, plant, water, harvest, isHarvestable, advanceDay } from './garden.js';
import { makeInventory, seedCount, takeSeed, buySeed, addHarvest, harvestKinds, sellAllHarvest } from './inventory.js';
import { drawGarden, CANVAS_W, CANVAS_H } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('field');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = {
  day: 3,
  garden: makeGarden(),
  inv: makeInventory(),
  tool: 'water',
  seedId: 'radish',
  hover: null,
  waterFx: null,
  message: 'Welcome to your vale. Plant a seed, water it, sleep, harvest.',
};

// ---- demo gardens for screenshots: genuine beds at genuine stages ----
// One garden, one story, told across the year. The SAME 16 beds hold the
// SAME crops in every demo state (beds 7, 11, 13, 15, 17, 18, 20, 22 stay
// empty throughout), so the screenshots read as cause -> payoff: the carrot
// at bed 1 that the cover shows being watered is ripe in summer; the slow
// pumpkin / melon / starvine beds planted in spring pay off in autumn; in
// winter those same non-root beds crawl while the root beds race again.
function demoGarden(seasonName) {
  const g = makeGarden();
  const put = (i, cropId, progress, moisture) => {
    g[i].cropId = cropId; g[i].progress = progress; g[i].moisture = moisture;
  };
  if (seasonName === 'summer') {
    // Day 10: spring's fast beds are ripe, the slow beds are halfway there.
    put(0, 'radish', 1, 2); put(1, 'carrot', 1, 3); put(2, 'radish', 1, 1);
    put(3, 'tomato', 0.65, 2); put(4, 'carrot', 1, 0); put(5, 'pumpkin', 0.35, 3);
    put(6, 'tomato', 1, 2); put(8, 'melon', 0.55, 1); put(9, 'radish', 1, 3);
    put(10, 'carrot', 0.9, 2); put(12, 'starvine', 0.7, 1); put(14, 'tomato', 1, 0);
    put(16, 'pumpkin', 0.6, 2); put(19, 'melon', 1, 3); put(21, 'radish', 0.85, 1);
    put(23, 'carrot', 0.5, 2);
    state.day = 10; state.inv.coins = 112;
    state.inv.harvest = { tomato: 2, radish: 3, carrot: 1 };
    state.inv.seeds = { radish: 2, carrot: 1, tomato: 3, pumpkin: 1, melon: 2, starvine: 0 };
    state.tool = 'harvest';
    state.hover = { col: 1, row: 0 };
    state.message = 'Summer: the carrot you watered back in spring is ripe — harvest it, plus the first tomatoes.';
  } else if (seasonName === 'autumn') {
    // Day 17: the slow spring plantings pay off; root beds carry a young
    // second planting of the very same crops.
    put(0, 'radish', 0.3, 2); put(1, 'carrot', 0.45, 3); put(2, 'radish', 0.6, 1);
    put(3, 'tomato', 1, 2); put(4, 'carrot', 0.25, 0); put(5, 'pumpkin', 1, 3);
    put(6, 'tomato', 0.9, 2); put(8, 'melon', 0.9, 1); put(9, 'radish', 0.15, 3);
    put(10, 'carrot', 0.7, 2); put(12, 'starvine', 1, 2); put(14, 'tomato', 1, 1);
    put(16, 'pumpkin', 1, 3); put(19, 'melon', 1, 0); put(21, 'radish', 0.5, 2);
    put(23, 'carrot', 0.1, 1);
    state.day = 17; state.inv.coins = 176;
    state.inv.harvest = { pumpkin: 2, melon: 1, tomato: 2 };
    state.inv.seeds = { radish: 1, carrot: 2, tomato: 0, pumpkin: 3, melon: 0, starvine: 2 };
    state.tool = 'harvest';
    state.hover = { col: 0, row: 2 };
    state.message = 'Autumn: the Starvine planted in spring is finally ripe — and the pumpkins and melons came with it.';
  } else if (seasonName === 'winter') {
    // Day 24: the same root beds race again; the same fruit beds, replanted
    // with the same crops, crawl in the cold.
    put(0, 'radish', 1, 2); put(1, 'carrot', 0.9, 3); put(2, 'radish', 0.8, 1);
    put(3, 'tomato', 0.2, 0); put(4, 'carrot', 1, 2); put(5, 'pumpkin', 0.12, 3);
    put(6, 'tomato', 0.3, 1); put(8, 'melon', 0.18, 2); put(9, 'radish', 0.6, 3);
    put(10, 'carrot', 0.85, 0); put(12, 'starvine', 0.25, 1); put(14, 'tomato', 0.22, 2);
    put(16, 'pumpkin', 0.15, 0); put(19, 'melon', 0.1, 3); put(21, 'radish', 1, 1);
    put(23, 'carrot', 0.7, 2);
    state.day = 24; state.inv.coins = 214;
    state.inv.harvest = { carrot: 4, radish: 2 };
    state.inv.seeds = { radish: 3, carrot: 2, tomato: 1, pumpkin: 0, melon: 1, starvine: 1 };
    state.tool = 'plant'; state.seedId = 'carrot';
    state.message = 'Winter: only the roots still race in these same beds — the fruit beds crawl until spring.';
  } else {
    // Spring cover garden: every stage on screen at once, can in hand.
    put(0, 'radish', 1, 2); put(1, 'carrot', 0.8, 3); put(2, 'radish', 0.5, 1);
    put(3, 'tomato', 0.2, 2); put(4, 'carrot', 1, 0); put(5, 'pumpkin', 0.1, 3);
    put(6, 'tomato', 0.62, 2); put(8, 'melon', 0.3, 1); put(9, 'radish', 0.05, 3);
    put(10, 'carrot', 0.45, 2); put(12, 'starvine', 0.55, 1); put(14, 'tomato', 1, 2);
    put(16, 'pumpkin', 0.78, 3); put(19, 'melon', 0.92, 0); put(21, 'radish', 0.35, 2);
    put(23, 'carrot', 0.12, 1);
    state.day = 3; state.inv.coins = 64;
    state.inv.harvest = { radish: 2, carrot: 1 };
    state.inv.seeds = { radish: 3, carrot: 2, tomato: 2, pumpkin: 1, melon: 1, starvine: 1 };
    state.tool = 'water';
    state.hover = { col: 1, row: 0 };
    state.waterFx = { col: 1, row: 0 };
    state.message = 'Spring, day 3: watering this carrot bed — watch it come ripe in the summer shot.';
  }
  return g;
}

const demo = new URLSearchParams(location.search).get('demo');
if (demo !== null) state.garden = demoGarden(demo === '' ? 'spring' : demo);

// ---- actions ----
function say(text) { state.message = text; }

function useBed(col, row) {
  const bed = bedAt(state.garden, col, row);
  if (state.tool === 'plant') {
    if (bed.cropId !== null) { say('That bed is already planted.'); return; }
    if (!takeSeed(state.inv, state.seedId)) { say(`No ${cropById(state.seedId).name} seeds left — buy more (B).`); return; }
    plant(bed, state.seedId);
    say(`Planted ${cropById(state.seedId).name}. Water it so it grows fast.`);
  } else if (state.tool === 'water') {
    if (water(bed)) {
      state.waterFx = { col, row };
      say('Watered — soil is soaked to 3 drops.');
    } else say('Soil is already fully soaked.');
  } else if (state.tool === 'harvest') {
    const got = harvest(bed);
    if (got) { addHarvest(state.inv, got); say(`Harvested a ${cropById(got).name}! Sell it from the basket.`); }
    else say(bed.cropId ? 'Not ripe yet — give it more days.' : 'Nothing grows in that bed.');
  }
  refresh();
}

function endDay() {
  advanceDay(state.garden, state.day);
  state.day += 1;
  state.waterFx = null;
  const ready = state.garden.filter((b) => isHarvestable(b)).length;
  const season = seasonOf(state.day);
  say(`A new day dawns — ${season.name}, day ${dayInSeason(state.day)}. ${ready} crop(s) ready to harvest.`);
  refresh();
}

// ---- HUD ----
const $ = (id) => document.getElementById(id);

function buildCalendar() {
  const cal = $('calendar');
  cal.innerHTML = '';
  SEASONS.forEach((season, si) => {
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cell = document.createElement('div');
      cell.className = 'calDay';
      cell.style.background = season.color;
      const absDay = ((state.day - 1) % 28) + 1;
      const thisAbs = si * DAYS_PER_SEASON + d;
      if (thisAbs === absDay) cell.classList.add('today');
      if (thisAbs < absDay) cell.classList.add('past');
      cell.textContent = d === 1 ? `${season.name} ${d}` : `${d}`;
      cal.appendChild(cell);
    }
  });
}

function refresh() {
  $('coins').textContent = String(state.inv.coins);
  const season = seasonOf(state.day);
  $('dayLabel').textContent = `Day ${state.day} · Year ${yearOf(state.day)}`;
  $('seasonLabel').textContent = `${season.name} — day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`;
  const fav = season.favours.map((id) => cropById(id).name).join(' & ');
  $('seasonTip').textContent = fav
    ? `${season.name} favours ${fav}: +60% growth, +30% sell price. Winter favours roots only — everything else crawls.`
    : 'Winter: only roots grow near full speed. Hoard coins, plan spring.';
  buildCalendar();
  $('message').textContent = state.message;
  const handNames = {
    plant: `🌱 ${cropById(state.seedId).name} seeds`,
    water: '🚿 Watering Can',
    harvest: '🧺 Harvest Basket',
  };
  $('handItem').textContent = handNames[state.tool];
  document.querySelectorAll('button.tool').forEach((b) => {
    b.classList.toggle('active', b.dataset.tool === state.tool);
  });
  const seedList = $('seedList');
  seedList.innerHTML = '';
  const favouredToday = seasonOf(state.day).favours;
  for (const crop of CROPS) {
    const isFav = favouredToday.includes(crop.id);
    const row = document.createElement('div');
    row.className = 'seedRow' + (state.seedId === crop.id && state.tool === 'plant' ? ' active' : '') + (isFav ? ' favoured' : '');
    row.title = crop.blurb;
    row.innerHTML = `<span class="dot" style="background:${crop.fruit}"></span>
      <b>${crop.name}</b> ×${seedCount(state.inv, crop.id)}${isFav ? ' <span class="favTag">★ +30%</span>' : ''}
      <span class="grow">${crop.days}d · sells ${priceFor(crop, state.day)}c</span>`;
    const pick = document.createElement('button');
    pick.textContent = 'Pick';
    pick.addEventListener('click', () => { state.seedId = crop.id; state.tool = 'plant'; refresh(); });
    const buy = document.createElement('button');
    buy.textContent = `Buy ${crop.seedCost}c`;
    buy.disabled = state.inv.coins < crop.seedCost;
    buy.addEventListener('click', () => {
      if (buySeed(state.inv, crop.id)) say(`Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
      refresh();
    });
    row.append(pick, buy);
    seedList.appendChild(row);
  }
  const basket = $('basketList');
  const kinds = harvestKinds(state.inv);
  basket.innerHTML = kinds.length === 0 ? '<div class="empty">Basket is empty — harvest something ripe.</div>' : '';
  for (const crop of kinds) {
    const row = document.createElement('div');
    row.className = 'basketRow';
    row.innerHTML = `<span class="dot" style="background:${crop.fruit};width:14px;height:14px;border-radius:50%"></span>
      <b>${crop.name}</b> ×${state.inv.harvest[crop.id]} <span style="margin-left:auto">${priceFor(crop, state.day)}c each${favouredToday.includes(crop.id) ? ' ★' : ''}</span>`;
    basket.appendChild(row);
  }
  drawGarden(ctx, state);
}

document.querySelectorAll('button.tool').forEach((b) => {
  b.addEventListener('click', () => { state.tool = b.dataset.tool; refresh(); });
});
$('endDay').addEventListener('click', endDay);
$('sellAll').addEventListener('click', () => {
  const gained = sellAllHarvest(state.inv, state.day);
  say(gained > 0 ? `Sold the whole basket for ${gained} coins.` : 'The basket is empty.');
  refresh();
});

attachInput(canvas, {
  onHover: (bed) => { state.hover = bed; if (!demo) state.waterFx = null; drawGarden(ctx, state); },
  onBedClick: useBed,
  onTool: (tool) => { state.tool = tool; refresh(); },
  onSeed: (id) => { state.seedId = id; state.tool = 'plant'; refresh(); },
  onBuySelected: () => {
    if (buySeed(state.inv, state.seedId)) say(`Bought a ${cropById(state.seedId).name} seed.`);
    else say('Not enough coins for that seed.');
    refresh();
  },
  onEndDay: endDay,
});

refresh();
