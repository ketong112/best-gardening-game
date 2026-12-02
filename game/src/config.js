// Sunroot Acres — configuration: canvas layout, crops, seasons, economy.
// One clear job: every number the rules and the renderer share lives here.
export const VIEW = { width: 1280, height: 800 };

// Garden beds: 3 beds x 4 plots. Plot rects are computed in world.js from these.
export const BEDS = { rows: 3, cols: 4, x: 48, y: 118, plotW: 196, plotH: 168, gapX: 18, gapY: 22 };
export const SIDEBAR = { x: 972, width: 260 };
export const TOPBAR = { height: 96 };

// Watering can: how many plots one morning's can waters before it runs dry.
export const CAN_CAPACITY = 8;
// Moisture a plot loses at the end of each day; watering sets it to 100.
export const MOISTURE_DECAY = 35;
// Rain chance each morning (seeded), and what rain does.
export const RAIN_CHANCE = 0.25;
export const RAIN_REFILL = 4;

// Days in one season; four seasons make a year.
export const SEASON_LENGTH = 10;
export const SEASONS = [
  { name: 'Spring', color: '#7fb069', dark: '#4c7a3f', sky: '#dcefe0', bonusCrop: 'radish', bonusText: 'Radishes sell x2' },
  { name: 'Summer', color: '#e9a13b', dark: '#b97a1e', sky: '#fdeed3', bonusCrop: 'corn', bonusText: 'Corn sells x2, tomatoes x1.5' },
  { name: 'Autumn', color: '#c96f3b', dark: '#96502a', sky: '#f7e3d3', bonusCrop: 'pumpkin', bonusText: 'Pumpkins sell x2' },
  { name: 'Winter', color: '#7fa3c9', dark: '#4d7396', sky: '#e2ecf5', bonusCrop: 'carrot', bonusText: 'Carrots sell x2' },
];

// Crops: days to mature, seed price, base sell price, growth stages, palette.
// Stages: 0 seed, 1 sprout, 2 young, 3 growing, 4 mature (harvestable).
export const CROPS = {
  radish:    { name: 'Ruby Radish',    short: 'Radish',    days: 2, cost: 2,  sell: 7,  leaf: '#3f9e4d', fruit: '#d6455b', seed: '#e8b4bc' },
  carrot:    { name: 'Amber Carrot',   short: 'Carrot',    days: 3, cost: 4,  sell: 13, leaf: '#4caf50', fruit: '#ef7d1a', seed: '#f2c14e' },
  corn:      { name: 'Golden Corn',    short: 'Corn',      days: 4, cost: 6,  sell: 20, leaf: '#5da24a', fruit: '#f2c230', seed: '#e8d27a' },
  tomato:    { name: 'Sun Tomato',     short: 'Tomato',    days: 5, cost: 9,  sell: 30, leaf: '#3e8e41', fruit: '#e23b2e', seed: '#f0a35e' },
  strawberry:{ name: 'Star Strawberry',short: 'Strawb.',   days: 6, cost: 12, sell: 40, leaf: '#2f7d32', fruit: '#e8384f', seed: '#f6d365' },
  pumpkin:   { name: 'Moon Pumpkin',   short: 'Pumpkin',   days: 7, cost: 14, sell: 48, leaf: '#2e7d32', fruit: '#ef8f2a', seed: '#f7e0a3' },
};
export const CROP_ORDER = ['radish', 'carrot', 'corn', 'tomato', 'strawberry', 'pumpkin'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Growing', 'Mature'];

// Season sell multipliers per crop (1 = no bonus).
export function sellMultiplier(cropId, seasonIndex) {
  const season = SEASONS[seasonIndex];
  if (cropId === season.bonusCrop) return 2;
  if (seasonIndex === 1 && cropId === 'tomato') return 1.5;
  return 1;
}

// Coins the player starts with, and the per-season earnings goal.
export const START_COINS = 40;
export const START_SEEDS = { radish: 4, carrot: 3, corn: 2, tomato: 2, strawberry: 1, pumpkin: 1 };
export const START_COMPOST = 3;
export const COMPOST_PRICE = 10;
export const SEASON_GOAL_BASE = 60;
export const SEASON_GOAL_BONUS = 20;

// UI palette (original: warm soil, sage, cream, terracotta).
export const PALETTE = {
  cream: '#f7f1e3', paper: '#fffaf0', ink: '#3a2e22', softInk: '#6b5a48',
  soil: '#6b4a2f', soilDark: '#54371f', soilLight: '#8a6742',
  bedEdge: '#4e3420', grass: '#8fbf6f', grassDark: '#6da352',
  terracotta: '#c96f3b', gold: '#e9a13b', sage: '#7fb069', water: '#4aa8dd',
};
