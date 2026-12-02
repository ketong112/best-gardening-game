// Sunroot Acres — the screenshot scenes behind ?shot=plant|cover|rain|harvest.
// One clear job: set a fresh world to a named moment of a real game — planting
// the seeds through the real rules, then staging each bed at the growth stage
// the shot needs — so every frame is what a short game really looks like, and
// the same seed always gives the same frame. Never edited, never composited.
import { plotRect, plantSeed, waterPlot, harvestValue } from './world.js';
import { CROPS } from './config.js';

function setPlot(world, index, cropId, progress, moisture, fertility) {
  const plot = world.plots[index];
  // Plant through the real rule (spends a packet), then stage it.
  if (world.seeds[cropId] <= 0) world.seeds[cropId] = 4;
  plantSeed(world, index, cropId);
  plot.progress = progress;
  const days = CROPS[cropId].days;
  plot.stage = progress >= days ? 4 : Math.floor((progress / days) * 4);
  plot.moisture = moisture;
  plot.fertility = fertility;
}

function setBasket(world, entries) {
  world.basket = {};
  for (const [id, count] of entries) {
    let value = 0;
    for (let i = 0; i < count; i += 1) value += harvestValue(world, id, 2);
    world.basket[id] = { count, value };
  }
}

function setCalendar(world, seasonIndex, seasonDay, weather) {
  world.seasonIndex = seasonIndex;
  world.seasonDay = seasonDay;
  world.day = seasonIndex * 10 + seasonDay;
  world.weather = weather;
  world.forecast = weather === 'rain' ? 'sun' : 'rain';
}

function mouseOverPlot(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/**
 * Stage `world` (fresh) to the named scene and return the tool + cursor to show.
 * Names: plant, cover, rain, harvest. Any other name is the cover.
 */
export function stageShot(name, world) {
  if (name === 'plant') {
    setCalendar(world, 0, 1, 'sun');
    setPlot(world, 0, 'radish', 0, 100, 2);
    setPlot(world, 1, 'radish', 0, 100, 2);
    setPlot(world, 2, 'radish', 0, 40, 2);
    setPlot(world, 3, 'radish', 0, 40, 2);
    setPlot(world, 4, 'carrot', 0, 100, 2);
    setPlot(world, 5, 'carrot', 0, 100, 2);
    setPlot(world, 6, 'carrot', 0, 40, 2);
    setPlot(world, 7, 'carrot', 0, 40, 2);
    setPlot(world, 8, 'corn', 0, 100, 2);
    setPlot(world, 9, 'corn', 0, 100, 2);
    setPlot(world, 10, 'corn', 0, 40, 2);
    setPlot(world, 11, 'corn', 0, 40, 2);
    world.tool = 'plant';
    world.selectedSeed = 'tomato';
    world.coins = 40;
    world.message = 'Spring, Day 1 — three beds sown. Pick a seed, then click a bed to plant.';
    return { mouse: mouseOverPlot(2) };
  }
  if (name === 'rain') {
    setCalendar(world, 1, 4, 'rain');
    setPlot(world, 0, 'corn', 2, 100, 2);
    setPlot(world, 1, 'corn', 3, 100, 3);
    setPlot(world, 2, 'tomato', 2, 100, 2);
    setPlot(world, 3, 'tomato', 3, 100, 2);
    setPlot(world, 4, 'strawberry', 1, 100, 2);
    setPlot(world, 5, 'strawberry', 2, 100, 2);
    setPlot(world, 6, 'radish', 1, 100, 2);
    setPlot(world, 7, 'carrot', 2, 100, 3);
    setPlot(world, 8, 'corn', 1, 100, 2);
    setPlot(world, 9, 'pumpkin', 2, 100, 2);
    setPlot(world, 10, 'tomato', 1, 100, 2);
    setPlot(world, 11, 'radish', 2, 100, 2);
    world.tool = 'water';
    world.canLeft = 8;
    world.coins = 54;
    setBasket(world, [['radish', 2], ['carrot', 1]]);
    world.message = 'Rain! Every bed is watered and the can is topped up.';
    return { mouse: mouseOverPlot(1) };
  }
  if (name === 'harvest') {
    setCalendar(world, 2, 9, 'sun');
    setPlot(world, 0, 'pumpkin', 7, 30, 3);
    setPlot(world, 1, 'pumpkin', 7, 30, 2);
    setPlot(world, 2, 'tomato', 5, 20, 2);
    setPlot(world, 3, 'strawberry', 6, 40, 2);
    setPlot(world, 4, 'corn', 4, 30, 2);
    setPlot(world, 5, 'radish', 2, 30, 2);
    setPlot(world, 6, 'carrot', 3, 30, 3);
    setPlot(world, 7, 'pumpkin', 5, 60, 2);
    setPlot(world, 8, 'tomato', 4, 60, 2);
    setPlot(world, 9, 'corn', 3, 60, 2);
    setPlot(world, 10, 'strawberry', 4, 60, 2);
    setPlot(world, 11, 'radish', 1, 60, 2);
    world.tool = 'harvest';
    world.coins = 132;
    world.earnedThisSeason = 148;
    world.seasonGoal = 80;
    world.goalDone = true;
    setBasket(world, [['pumpkin', 4], ['tomato', 3], ['carrot', 2], ['radish', 5]]);
    world.message = 'Autumn, Day 9 — the pumpkins are ripe! Season goal complete. Sell the basket!';
    return { mouse: mouseOverPlot(0) };
  }
  // Cover: Summer Day 6 — beds at every stage, can in hand, full shelves.
  setCalendar(world, 1, 6, 'sun');
  setPlot(world, 0, 'radish', 2, 100, 3);
  setPlot(world, 1, 'radish', 1, 100, 2);
  setPlot(world, 2, 'carrot', 3, 30, 2);
  setPlot(world, 3, 'carrot', 1, 30, 2);
  setPlot(world, 4, 'corn', 4, 100, 2);
  setPlot(world, 5, 'corn', 2, 100, 3);
  setPlot(world, 6, 'tomato', 3, 100, 2);
  setPlot(world, 7, 'tomato', 1, 30, 2);
  setPlot(world, 8, 'strawberry', 6, 30, 2);
  setPlot(world, 9, 'strawberry', 2, 100, 2);
  setPlot(world, 10, 'pumpkin', 4, 100, 2);
  setPlot(world, 11, 'pumpkin', 1, 30, 2);
  world.tool = 'water';
  world.canLeft = 5;
  world.coins = 87;
  world.earnedThisSeason = 64;
  world.seasonGoal = 70;
  setBasket(world, [['radish', 3], ['carrot', 2], ['corn', 1]]);
  world.message = 'Summer, Day 6 — corn sells x2! Water the thirsty beds, then harvest the ripe ones.';
  return { mouse: mouseOverPlot(0) };
}
