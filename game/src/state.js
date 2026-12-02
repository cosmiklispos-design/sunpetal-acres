// Sunpetal Acres — game state and rules.
// One clear job: the garden's data, the day cycle, and the economy.

import {
  BED_COUNT, CROPS, DAYS_PER_SEASON, PLOTS_PER_BED, SEASONS,
  START_COINS, START_SEEDS, TOTAL_DAYS, WATER_TANK, WILT_AFTER_MATURE_DAYS,
} from './config.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function newPlot() {
  return { crop: null, growth: 0, watered: false, matureDays: 0, wilted: false };
}

export function newGame() {
  const beds = [];
  for (let b = 0; b < BED_COUNT; b++) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p++) plots.push(newPlot());
    beds.push(plots);
  }
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { sunpetal: 0, moonberry: 0, starmelon: 0, emberpepper: 0 },
    beds,
    water: WATER_TANK,
    selectedCrop: 'sunpetal',
    tool: 'plant',
    earned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    over: false,
    message: 'Welcome to Sunpetal Acres! Plant a seed, water it, harvest it.',
    log: ['Day 1 — Spring begins. The soil is ready.'],
  };
}

export function plotStage(plot) {
  if (!plot.crop) return 'empty';
  if (plot.wilted) return 'wilted';
  const crop = cropById(plot.crop);
  const ratio = plot.growth / crop.growDays;
  if (ratio >= 1) return 'mature';
  if (ratio >= 0.6) return 'growing';
  if (ratio > 0) return 'sprout';
  return 'seed';
}

export function plantSeed(state, bed, plot) {
  const p = state.beds[bed][plot];
  if (p.crop) return 'That bed is already planted.';
  const crop = cropById(state.selectedCrop);
  if ((state.seeds[crop.id] ?? 0) <= 0) return `No ${crop.name} seeds left — buy some in the shop.`;
  state.seeds[crop.id] -= 1;
  p.crop = crop.id;
  p.growth = 0;
  p.watered = false;
  p.matureDays = 0;
  p.wilted = false;
  state.plantedCount += 1;
  return `Planted a ${crop.name} seed. Water it!`;
}

export function waterPlot(state, bed, plot) {
  const p = state.beds[bed][plot];
  if (!p.crop) return 'Nothing planted here to water.';
  if (p.wilted) return 'That crop wilted — clear it with the shovel.';
  if (p.watered) return 'Already watered today.';
  if (state.water <= 0) return 'The tank is empty — it refills tomorrow morning.';
  state.water -= 1;
  p.watered = true;
  return `Watered the ${cropById(p.crop).name}.`;
}

export function harvestPlot(state, bed, plot) {
  const p = state.beds[bed][plot];
  if (!p.crop) return 'Nothing to harvest here.';
  if (plotStage(p) !== 'mature') return 'Not ripe yet — keep watering it.';
  const crop = cropById(p.crop);
  const bonus = seasonOf(state.day) === crop.season;
  const value = bonus ? crop.sell * 2 : crop.sell;
  state.coins += value;
  state.earned += value;
  state.harvestedCount += 1;
  state.harvest[crop.id] += 1;
  state.beds[bed][plot] = newPlot();
  return bonus
    ? `Harvested ${crop.name} for ${value} coins — in-season bonus!`
    : `Harvested ${crop.name} for ${value} coins.`;
}

export function clearPlot(state, bed, plot) {
  const p = state.beds[bed][plot];
  if (!p.crop) return 'Nothing to clear here.';
  if (!p.wilted) return 'Only wilted crops need the shovel.';
  state.beds[bed][plot] = newPlot();
  return 'Cleared the wilted crop. The bed is ready again.';
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) return `Not enough coins for ${crop.name} seeds (${crop.seedCost}).`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.selectedCrop = cropId;
  return `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
}

export function endDay(state) {
  if (state.over) return 'The season is over — start a new garden!';
  for (const bed of state.beds) {
    for (const p of bed) {
      if (!p.crop || p.wilted) continue;
      const crop = cropById(p.crop);
      if (p.watered && plotStage(p) !== 'mature') {
        p.growth += 1;
      } else if (plotStage(p) === 'mature') {
        p.matureDays += 1;
        if (p.matureDays >= WILT_AFTER_MATURE_DAYS) p.wilted = true;
      }
      p.watered = false;
    }
  }
  state.day += 1;
  state.water = WATER_TANK;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.day = TOTAL_DAYS;
    state.log.push('The year is over — final harvest counted!');
    return 'The year is over! See your final harvest below.';
  }
  const s = SEASONS[seasonOf(state.day)];
  const msg = `Day ${state.day} — ${s.name}. Tank refilled, crops drank yesterday's water.`;
  state.log.push(msg);
  if (state.log.length > 4) state.log.shift();
  return msg;
}
