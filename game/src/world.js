// Sunroot Acres — the garden's state and its rules.
// One clear job: what a plot holds, what planting / watering / harvesting / compost
// / selling / ending the day does, and how seasons, rain and goals move the game.
// Drawing lives in render.js, input in input.js, sound in audio.js.
import {
  BEDS, CAN_CAPACITY, MOISTURE_DECAY, RAIN_CHANCE, RAIN_REFILL,
  SEASON_LENGTH, SEASONS, CROPS, START_COINS, START_SEEDS, START_COMPOST,
  COMPOST_PRICE, SEASON_GOAL_BASE, SEASON_GOAL_BONUS, sellMultiplier,
} from './config.js';
import { makeRng } from './random.js';

export const PLOT_COUNT = BEDS.rows * BEDS.cols;

export function plotRect(index) {
  const row = Math.floor(index / BEDS.cols);
  const col = index % BEDS.cols;
  return {
    x: BEDS.x + col * (BEDS.plotW + BEDS.gapX),
    y: BEDS.y + row * (BEDS.plotH + BEDS.gapY),
    w: BEDS.plotW,
    h: BEDS.plotH,
  };
}

/** A fresh garden: 12 tilled plots, starter seeds, a full watering can. */
export function createWorld(seed = 1) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ crop: null, progress: 0, stage: 0, moisture: 40, fertility: 2, wet: false });
  }
  const world = {
    seed, rng,
    year: 1, seasonIndex: 0, seasonDay: 1, day: 1,
    coins: START_COINS,
    compost: START_COMPOST,
    seeds: { ...START_SEEDS },
    basket: {}, // cropId -> { count, value }
    canLeft: CAN_CAPACITY,
    plots,
    weather: 'sun',
    forecast: rng() < RAIN_CHANCE ? 'rain' : 'sun',
    earnedThisSeason: 0,
    seasonGoal: SEASON_GOAL_BASE,
    goalDone: false,
    tool: 'plant',
    selectedSeed: 'radish',
    muted: false,
    message: 'Welcome to Sunroot Acres! Pick a seed, then click a bed to plant.',
    messageAge: 0,
    particles: [],
    floaters: [],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0 },
    over: false,
    // Decorative flowers: fixed positions, drawn from the same seed every frame.
    decor: (() => {
      const dr = makeRng(seed + 999);
      const spots = [];
      for (let i = 0; i < 14; i += 1) {
        spots.push({ x: 12 + dr() * 60, y: 118 + dr() * 620 });
      }
      return spots;
    })(),
  };
  return world;
}

export function seasonOf(world) {
  return SEASONS[world.seasonIndex];
}

/** What one harvested crop is worth, with the season bonus and the plot's fertility. */
export function harvestValue(world, cropId, fertility) {
  const base = CROPS[cropId].sell;
  const mult = sellMultiplier(cropId, world.seasonIndex);
  const fertile = 1 + 0.25 * Math.max(0, fertility - 1);
  return Math.round(base * mult * fertile);
}

export function basketTotal(world) {
  let total = 0;
  for (const id of Object.keys(world.basket)) total += world.basket[id].value;
  return total;
}

export function basketCount(world) {
  let n = 0;
  for (const id of Object.keys(world.basket)) n += world.basket[id].count;
  return n;
}

function say(world, text) {
  world.message = text;
  world.messageAge = 0;
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, age: 0, life: 1.4 });
}

function burst(world, x, y, color, n = 10) {
  for (let i = 0; i < n; i += 1) {
    const angle = world.rng() * Math.PI * 2;
    const speed = 30 + world.rng() * 70;
    world.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 30,
      age: 0, life: 0.6 + world.rng() * 0.4, color, size: 2 + world.rng() * 3,
    });
  }
}

/** Plant the selected seed packet in an empty plot. */
export function plantSeed(world, index, cropId) {
  const plot = world.plots[index];
  if (!plot || plot.crop) return 'occupied';
  if ((world.seeds[cropId] ?? 0) <= 0) return 'noseed';
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.stage = 0;
  world.stats.planted += 1;
  const r = plotRect(index);
  burst(world, r.x + r.w / 2, r.y + r.h / 2, '#7fb069', 8);
  say(world, `${CROPS[cropId].name} planted. Keep it watered and it will grow.`);
  return 'ok';
}

/** Water a plot: moisture to full, one pour from the can. */
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return 'none';
  if (world.canLeft <= 0) return 'drycan';
  world.canLeft -= 1;
  plot.moisture = 100;
  plot.wet = true;
  world.stats.watered += 1;
  const r = plotRect(index);
  burst(world, r.x + r.w / 2, r.y + 30, '#4aa8dd', 12);
  say(world, plot.crop ? `Watered the ${CROPS[plot.crop].short.toLowerCase()}. It will grow tonight.` : 'Soil watered. Plant a seed here and it will thrive.');
  return 'ok';
}

/** Harvest a mature crop into the basket; the soil loses one fertility. */
export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) return 'empty';
  if (plot.stage < 4) return 'unripe';
  const cropId = plot.crop;
  const value = harvestValue(world, cropId, plot.fertility);
  const slot = world.basket[cropId] ?? { count: 0, value: 0 };
  slot.count += 1;
  slot.value += value;
  world.basket[cropId] = slot;
  plot.crop = null;
  plot.progress = 0;
  plot.stage = 0;
  plot.fertility = Math.max(0, plot.fertility - 1);
  world.stats.harvested += 1;
  const r = plotRect(index);
  addFloater(world, r.x + r.w / 2, r.y + 24, `+${value} in basket`, '#e9a13b');
  burst(world, r.x + r.w / 2, r.y + r.h / 2, CROPS[cropId].fruit, 12);
  say(world, `${CROPS[cropId].name} harvested — worth ${value} coins at the market.`);
  return 'ok';
}

/** Spread compost: +1 fertility on one plot (max 3). */
export function compostPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return 'none';
  if (world.compost <= 0) return 'nocompost';
  if (plot.fertility >= 3) return 'rich';
  world.compost -= 1;
  plot.fertility += 1;
  const r = plotRect(index);
  burst(world, r.x + r.w / 2, r.y + r.h / 2, '#8a6742', 10);
  say(world, 'Compost worked in. This bed will pay 25% more per harvest.');
  return 'ok';
}

/** Buy one seed packet of a crop with coins. */
export function buySeed(world, cropId) {
  const cost = CROPS[cropId].cost;
  if (world.coins < cost) return 'poor';
  world.coins -= cost;
  world.seeds[cropId] = (world.seeds[cropId] ?? 0) + 1;
  say(world, `Bought a ${CROPS[cropId].name} packet for ${cost} coins.`);
  return 'ok';
}

/** Sell everything in the harvest basket at market prices. */
export function sellBasket(world) {
  const total = basketTotal(world);
  if (total <= 0) return 'empty';
  world.coins += total;
  world.earnedThisSeason += total;
  world.stats.earned += total;
  world.basket = {};
  say(world, `Sold the harvest for ${total} coins!`);
  checkGoal(world);
  return 'ok';
}

function checkGoal(world) {
  if (!world.goalDone && world.earnedThisSeason >= world.seasonGoal) {
    world.goalDone = true;
    world.coins += SEASON_GOAL_BONUS;
    world.compost += 1;
    say(world, `Season goal complete! +${SEASON_GOAL_BONUS} coins and a bag of compost.`);
  }
}

function seasonGoalFor(year, seasonIndex) {
  return SEASON_GOAL_BASE + (year - 1) * 40 + seasonIndex * 10;
}

/** End the day: watered crops grow, moisture falls, the calendar turns. */
export function endDay(world) {
  // Growth: a crop grows one step only on a day its soil stayed moist.
  for (const plot of world.plots) {
    if (plot.crop && plot.moisture > 0) {
      plot.progress += 1;
      const days = CROPS[plot.crop].days;
      plot.stage = plot.progress >= days ? 4 : Math.floor((plot.progress / days) * 4);
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
    plot.wet = false;
  }
  world.day += 1;
  world.seasonDay += 1;
  world.canLeft = CAN_CAPACITY;
  if (world.seasonDay > SEASON_LENGTH) {
    world.seasonDay = 1;
    world.seasonIndex = (world.seasonIndex + 1) % SEASONS.length;
    if (world.seasonIndex === 0) world.year += 1;
    world.earnedThisSeason = 0;
    world.goalDone = false;
    world.seasonGoal = seasonGoalFor(world.year, world.seasonIndex);
    world.compost += 1;
    const season = seasonOf(world);
    say(world, `${season.name} arrives — ${season.bonusText}. A bag of compost, too.`);
  } else {
    say(world, `Day ${world.seasonDay} of ${seasonOf(world).name}. The garden wakes up.`);
  }
  // Weather for the new day: rain waters every bed and tops the can up.
  world.weather = world.forecast;
  world.forecast = world.rng() < RAIN_CHANCE ? 'rain' : 'sun';
  if (world.weather === 'rain') {
    for (const plot of world.plots) {
      plot.moisture = 100;
      plot.wet = true;
    }
    world.canLeft = Math.min(CAN_CAPACITY, world.canLeft + RAIN_REFILL);
    say(world, 'Rain! Every bed is watered and the can is topped up.');
  }
  return 'ok';
}

/** Advance particles and floating texts by dt seconds. */
export function tickFx(world, dt) {
  world.messageAge += dt;
  for (const p of world.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 140 * dt;
  }
  world.particles = world.particles.filter((p) => p.age < p.life);
  for (const f of world.floaters) {
    f.age += dt;
    f.y -= 34 * dt;
  }
  world.floaters = world.floaters.filter((f) => f.age < f.life);
}
