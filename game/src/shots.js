// Sunpetal Acres — fixed screenshot scenes.
// One clear job: set up a deterministic garden for each ?shot= scene so the
// screenshots show the game at its best, then flag window.__shotReady.

import { newGame } from './state.js';

function fillPlot(state, bed, plot, cropId, growth, watered) {
  const p = state.beds[bed][plot];
  p.crop = cropId;
  p.growth = growth;
  p.watered = watered;
  p.matureDays = 0;
  p.wilted = false;
}

export function applyShot(state, shot, seed) {
  void seed; // scenes are fixed layouts; the seed keeps the URL shape stable
  if (shot === 'start') {
    // Title screen over a fresh, lightly planted garden.
    fillPlot(state, 0, 0, 'sunpetal', 1, true);
    fillPlot(state, 0, 1, 'sunpetal', 0, false);
    fillPlot(state, 1, 1, 'moonberry', 2, true);
    fillPlot(state, 2, 0, 'sunpetal', 2, true);
    state.coins = 40;
    state.message = 'Welcome to Sunpetal Acres! Plant a seed, water it, harvest it.';
    return { started: false };
  }
  if (shot === 'play') {
    // Mid-game, Summer day 9: beds at several growth stages, can in hand.
    state.day = 9;
    state.coins = 128;
    state.earned = 96;
    state.harvestedCount = 6;
    state.harvest = { sunpetal: 4, moonberry: 2, starmelon: 0, emberpepper: 0 };
    state.seeds = { sunpetal: 5, moonberry: 3, starmelon: 2, emberpepper: 1 };
    state.water = 6;
    state.tool = 'water';
    state.selectedCrop = 'moonberry';
    state.plantedCount = 11;
    state.log = ['Day 9 — Summer. Moonberries are in season!'];
    fillPlot(state, 0, 0, 'sunpetal', 2, true);   // mature
    fillPlot(state, 0, 1, 'sunpetal', 1, true);   // sprout
    fillPlot(state, 0, 2, 'moonberry', 1, false); // sprout, dry
    fillPlot(state, 1, 0, 'moonberry', 3, true);  // mature
    fillPlot(state, 1, 1, 'moonberry', 2, true);  // growing
    fillPlot(state, 1, 2, 'starmelon', 2, true);  // growing
    fillPlot(state, 2, 0, 'starmelon', 4, true);  // mature
    fillPlot(state, 2, 1, 'starmelon', 1, false); // sprout
    fillPlot(state, 2, 2, 'emberpepper', 2, true);// growing
    fillPlot(state, 3, 0, 'emberpepper', 1, true);
    fillPlot(state, 3, 2, 'sunpetal', 2, false);  // mature, dry
    state.message = 'Summer Day 9 — Moonberries are in season! Water the dry beds.';
    return { started: true, mouse: { x: 690, y: 300, down: false } };
  }
  if (shot === 'action') {
    // Watering in progress: can tilted over a bed, droplets falling.
    state.day = 4;
    state.coins = 61;
    state.earned = 24;
    state.harvestedCount = 2;
    state.harvest = { sunpetal: 2, moonberry: 0, starmelon: 0, emberpepper: 0 };
    state.seeds = { sunpetal: 4, moonberry: 2, starmelon: 1, emberpepper: 0 };
    state.water = 8;
    state.tool = 'water';
    state.plantedCount = 6;
    state.log = ['Day 4 — Spring. The soil is ready.'];
    fillPlot(state, 0, 0, 'sunpetal', 1, true);
    fillPlot(state, 0, 1, 'sunpetal', 2, true);
    fillPlot(state, 0, 2, 'sunpetal', 0, false);
    fillPlot(state, 1, 0, 'moonberry', 1, true);
    fillPlot(state, 1, 1, 'moonberry', 0, false);
    fillPlot(state, 2, 1, 'sunpetal', 1, true);
    state.message = 'Watering the Sunpetals — one tank per bed.';
    return { started: true, mouse: { x: 640, y: 260, down: true } };
  }
  if (shot === 'end') {
    // Final screen: year over, harvest counted.
    state.day = 28;
    state.coins = 412;
    state.earned = 372;
    state.harvestedCount = 21;
    state.harvest = { sunpetal: 9, moonberry: 6, starmelon: 4, emberpepper: 2 };
    state.over = true;
    state.plantedCount = 21;
    state.log = ['The year is over — final harvest counted!'];
    state.message = 'The year is over! See your final harvest below.';
    return { started: true };
  }
  return { started: true };
}

export function freshShotState(shot, seed) {
  const state = newGame();
  const ui = applyShot(state, shot, seed);
  return { state, ui };
}
