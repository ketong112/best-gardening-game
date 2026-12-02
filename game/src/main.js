// Sunroot Acres — bootstrap and game loop.
// One clear job: size the canvas, build the world (or stage a screenshot
// scene from ?shot=), run the frame loop, and hand input the canvas coords.
import { VIEW } from './config.js';
import { createWorld, tickFx } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

// Surface any runtime error in the page title (and on the canvas, below),
// so a broken frame never fails silently.
window.addEventListener('error', (event) => {
  document.title = `ERR: ${event.message}`;
});

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');
const world = createWorld(seed);
const ui = { mouse: null, hover: -1 };

if (shot) {
  const staged = stageShot(shot, world);
  // Staging plants through the real rules fires their particle bursts; clear
  // them so the shot shows the settled garden, not mid-flight particles.
  world.particles = [];
  world.floaters = [];
  if (staged && staged.mouse) ui.mouse = { ...staged.mouse, down: true };
  document.title = `Sunroot Acres — ${shot}`;
} else {
  ui.mouse = null;
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

attachInput(canvas, world, ui, toGame);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tickFx(world, dt);
  try {
    render(ctx, world, ui, now / 1000);
  } catch (err) {
    document.title = `RENDER ERR: ${err.message}`;
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`render error: ${err.message}`, 24, 130);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screen-reader status line: the game's state in words.
const status = document.getElementById('status');
setInterval(() => {
  if (!status) return;
  const ripe = world.plots.filter((p) => p.crop && p.stage === 4).length;
  status.textContent = `${world.message} ${world.coins} coins. ${ripe} crop${ripe === 1 ? '' : 's'} ready to harvest.`;
}, 1000);
