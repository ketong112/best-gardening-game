// Sunroot Acres — mouse and keyboard input.
// One clear job: turn pointer and key events into world actions (plant, water,
// harvest, compost, buy seed, sell, end day) and track hover / cursor state.
// Hit-testing reuses the button rects render.js records on the world each frame.
import { BEDS, CROP_ORDER } from './config.js';
import { plotRect, plantSeed, waterPlot, harvestPlot, compostPlot, buySeed, sellBasket, endDay } from './world.js';
import { sfx, unlockAudio } from './audio.js';

function inside(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function plotAt(world, x, y) {
  for (let i = 0; i < world.plots.length; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function applyTool(world, index) {
  if (index < 0) return;
  let result = 'none';
  if (world.tool === 'plant') {
    result = plantSeed(world, index, world.selectedSeed);
    if (result === 'ok') sfx.plant(world);
  } else if (world.tool === 'water') {
    result = waterPlot(world, index);
    if (result === 'ok') sfx.water(world);
  } else if (world.tool === 'harvest') {
    result = harvestPlot(world, index);
    if (result === 'ok') sfx.harvest(world);
  } else if (world.tool === 'compost') {
    result = compostPlot(world, index);
    if (result === 'ok') sfx.plant(world);
  }
  if (result === 'noseed') {
    world.message = `No ${world.selectedSeed} packets left — buy one in the sidebar (+buy).`;
    sfx.error(world);
  } else if (result === 'drycan') {
    world.message = 'The can is empty! It refills tomorrow morning — or when it rains.';
    sfx.error(world);
  } else if (result === 'unripe') {
    world.message = 'Not ripe yet — keep it watered and come back after a day or two.';
    sfx.error(world);
  } else if (result === 'nocompost') {
    world.message = 'Out of compost. You get one bag each new season.';
    sfx.error(world);
  } else if (result === 'occupied') {
    world.message = 'Something already grows here. Water it, or harvest it when ripe.';
    sfx.error(world);
  } else if (result === 'rich') {
    world.message = 'This bed is already at full fertility.';
    sfx.error(world);
  }
}

function clickAt(world, x, y) {
  // Sidebar buttons first (they sit above the garden).
  if (world.toolButtons) {
    for (const b of world.toolButtons) {
      if (inside(x, y, b)) {
        world.tool = b.id;
        sfx.click(world);
        return;
      }
    }
  }
  if (world.seedRows) {
    for (const row of world.seedRows) {
      if (inside(x, y, { x: row.x, y: row.y, w: row.w, h: row.h })) {
        const result = buySeed(world, row.id);
        if (result === 'ok') sfx.sell(world);
        else {
          world.message = 'Not enough coins for that packet — sell some harvest first.';
          sfx.error(world);
        }
        return;
      }
      if (inside(x, y, { x: row.rowX, y: row.rowY, w: row.rowW, h: row.rowH })) {
        world.tool = 'plant';
        world.selectedSeed = row.id;
        sfx.click(world);
        return;
      }
    }
  }
  if (inside(x, y, world.sellButton)) {
    const result = sellBasket(world);
    if (result === 'ok') sfx.sell(world);
    else {
      world.message = 'The basket is empty — harvest a ripe crop first.';
      sfx.error(world);
    }
    return;
  }
  if (inside(x, y, world.endDayButton)) {
    endDay(world);
    sfx.day(world);
    return;
  }
  // Otherwise: a garden plot.
  applyTool(world, plotAt(world, x, y));
}

/** Wire the canvas up. `toGame` converts client coords to canvas coords. */
export function attachInput(canvas, world, ui, toGame) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    ui.mouse = { x: p.x, y: p.y, down: ui.mouse ? ui.mouse.down : false };
    ui.hover = plotAt(world, p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const p = toGame(event);
    ui.mouse = { x: p.x, y: p.y, down: true };
    clickAt(world, p.x, p.y);
  });
  window.addEventListener('pointerup', () => {
    if (ui.mouse) ui.mouse.down = false;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const seedIndex = ['1', '2', '3', '4', '5', '6'].indexOf(key);
    if (seedIndex >= 0) {
      world.tool = 'plant';
      world.selectedSeed = CROP_ORDER[seedIndex];
      sfx.click(world);
      return;
    }
    if (key === 'w') { world.tool = 'water'; sfx.click(world); }
    else if (key === 'h') { world.tool = 'harvest'; sfx.click(world); }
    else if (key === 'c') { world.tool = 'compost'; sfx.click(world); }
    else if (key === 'p') { world.tool = 'plant'; sfx.click(world); }
    else if (key === 's') {
      const result = sellBasket(world);
      if (result === 'ok') sfx.sell(world);
    } else if (key === ' ') {
      event.preventDefault();
      endDay(world);
      sfx.day(world);
    } else if (key === 'm') {
      world.muted = !world.muted;
    }
  });
}
