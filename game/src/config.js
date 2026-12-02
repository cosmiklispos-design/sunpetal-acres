// Sunpetal Acres — tuning: crops, seasons, economy.
// One clear job: every number the game balances lives here.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', color: '#8fd694', dark: '#3e7d44', sky: '#bfe8c9' },
  { name: 'Summer', color: '#ffd94d', dark: '#8a6d00', sky: '#ffe9a8' },
  { name: 'Autumn', color: '#ff9e57', dark: '#8a4b12', sky: '#ffd9b0' },
  { name: 'Winter', color: '#a8c8e8', dark: '#33506e', sky: '#d6e6f5' },
];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 28

// Crops: cost to buy one seed, days watered to mature, base sell price,
// and the season that doubles its price.
export const CROPS = [
  {
    id: 'sunpetal', name: 'Sunpetal', seedCost: 5, growDays: 2, sell: 12,
    season: 0, petal: '#ffd94d', center: '#e08a00', leaf: '#3e9b4f',
    blurb: 'Quick and cheerful. Loves Spring.',
  },
  {
    id: 'moonberry', name: 'Moonberry', seedCost: 12, growDays: 3, sell: 30,
    season: 1, petal: '#7a5cff', center: '#e8e4ff', leaf: '#2f7d5b',
    blurb: 'Sweet night berries. Loves Summer.',
  },
  {
    id: 'starmelon', name: 'Star Melon', seedCost: 25, growDays: 4, sell: 65,
    season: 2, petal: '#2fae5f', center: '#ffe9a8', leaf: '#1f7a44',
    blurb: 'Heavy and golden. Loves Autumn.',
  },
  {
    id: 'emberpepper', name: 'Ember Pepper', seedCost: 40, growDays: 5, sell: 110,
    season: 3, petal: '#e84a2f', center: '#ffd23e', leaf: '#3e7d44',
    blurb: 'Slow, hot, precious. Loves Winter.',
  },
];

export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 3, moonberry: 1, starmelon: 0, emberpepper: 0 };
export const WATER_TANK = 10; // waterings per day; refills each morning
export const WILT_AFTER_MATURE_DAYS = 2; // unharvested mature crops wilt
export const PLOTS_PER_BED = 3;
export const BED_COUNT = 4;

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: 'q', hint: 'Click a bed to plant the selected seed' },
  { id: 'water', name: 'Water', key: 'w', hint: 'Click a bed to water it (uses 1 tank)' },
  { id: 'harvest', name: 'Harvest', key: 'e', hint: 'Click a ripe crop to harvest it' },
  { id: 'shovel', name: 'Shovel', key: 'r', hint: 'Click a wilted crop to clear it' },
];
