// Sunroot Acres — everything the player sees, drawn on one canvas.
// One clear job: turn the world state into the picture — beds, crops at every
// stage, the watering can in hand, the seed and harvest inventories, the
// season calendar — plus particles, tooltips and the message bar.
import { VIEW, BEDS, SIDEBAR, TOPBAR, SEASONS, CROPS, CROP_ORDER, STAGE_NAMES, PALETTE, CAN_CAPACITY, SEASON_LENGTH } from './config.js';
import { plotRect, seasonOf, basketTotal, basketCount, harvestValue } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at a growth stage, centred at (x, y) — y is the soil line. */
export function drawCrop(ctx, cropId, stage, x, y, scale, time) {
  const crop = CROPS[cropId];
  const s = scale;
  const sway = Math.sin(time * 1.4 + x * 0.05) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  if (stage === 0) {
    // Seeds: three tiny dots in a row on the soil.
    circle(ctx, -8 * s, -3 * s, 2.4 * s, crop.seed);
    circle(ctx, 0, -4 * s, 2.4 * s, crop.seed);
    circle(ctx, 8 * s, -3 * s, 2.4 * s, crop.seed);
  } else if (stage === 1) {
    // Sprout: two small leaves.
    leaf(ctx, 0, -2 * s, 10 * s, -0.5, crop.leaf);
    leaf(ctx, 0, -2 * s, 10 * s, 0.5, crop.leaf);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -6 * s);
    ctx.stroke();
  } else if (stage === 2) {
    // Young plant: a small fan of leaves.
    for (const a of [-0.9, -0.3, 0.3, 0.9]) leaf(ctx, 0, -2 * s, 16 * s, a, crop.leaf);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12 * s);
    ctx.stroke();
  } else {
    // Growing (3) and mature (4): the crop's own shape, fruit on stage 4.
    drawMaturePlant(ctx, cropId, stage, s, time);
  }
  ctx.restore();
  if (stage === 4) {
    // Sparkle: this bed is ready to harvest.
    const tw = 0.5 + 0.5 * Math.sin(time * 4 + x);
    ctx.fillStyle = `rgba(255, 236, 140, ${0.5 + 0.5 * tw})`;
    drawStar(ctx, x + 26 * s, y - 52 * s, 5 * s, tw);
    drawStar(ctx, x - 28 * s, y - 38 * s, 4 * s, 1 - tw);
  }
}

function drawStar(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffec8c';
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.4;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The full plant of each crop, drawn differently so every crop reads at a glance. */
function drawMaturePlant(ctx, cropId, stage, s, time) {
  const crop = CROPS[cropId];
  const big = stage === 4 ? 1.15 : 1;
  if (cropId === 'radish') {
    for (const a of [-0.8, -0.25, 0.25, 0.8]) leaf(ctx, 0, -14 * s, 20 * s * big, a, crop.leaf);
    circle(ctx, 0, -6 * s, 11 * s * big, crop.fruit);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-4 * s, -10 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'carrot') {
    for (const a of [-0.7, 0, 0.7]) leaf(ctx, 0, -16 * s, 22 * s * big, a, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-7 * s, -14 * s);
    ctx.lineTo(7 * s, -14 * s);
    ctx.lineTo(0, 8 * s);
    ctx.closePath();
    ctx.fill();
  } else if (cropId === 'corn') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -46 * s * big);
    ctx.stroke();
    leaf(ctx, 0, -26 * s, 26 * s, -0.9, crop.leaf);
    leaf(ctx, 0, -34 * s, 26 * s, 0.9, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(6 * s, -30 * s, 6 * s * big, 12 * s * big, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'tomato') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-12 * s, -22 * s, -4 * s, -40 * s * big);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(12 * s, -20 * s, 6 * s, -38 * s * big);
    ctx.stroke();
    for (const a of [-0.6, 0.6]) leaf(ctx, 0, -20 * s, 14 * s, a, crop.leaf);
    circle(ctx, -6 * s, -34 * s, 8 * s * big, crop.fruit);
    circle(ctx, 8 * s, -26 * s, 7 * s * big, crop.fruit);
    circle(ctx, 0, -42 * s, 6 * s * big, crop.fruit);
  } else if (cropId === 'strawberry') {
    for (const a of [-1, -0.4, 0.4, 1]) leaf(ctx, 0, -8 * s, 16 * s * big, a, crop.leaf);
    circle(ctx, -10 * s, -6 * s, 5 * s * big, crop.fruit);
    circle(ctx, 10 * s, -8 * s, 5 * s * big, crop.fruit);
    circle(ctx, 0, -14 * s, 5.5 * s * big, crop.fruit);
    ctx.fillStyle = '#fff';
    circle(ctx, -11 * s, -8 * s, 1.2 * s, '#fff');
    circle(ctx, 9 * s, -10 * s, 1.2 * s, '#fff');
  } else if (cropId === 'pumpkin') {
    for (const a of [-0.8, 0.8]) leaf(ctx, 0, -12 * s, 18 * s * big, a, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -8 * s, 18 * s * big, 13 * s * big, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d96f16';
    ctx.lineWidth = 1.5 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, -8 * s, 4 * s * big, 12 * s * big, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

/** The watering can, drawn at the cursor while the water tool is in hand. */
export function drawWateringCan(ctx, x, y, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#4a7fb5';
  rr(ctx, -16, -12, 30, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#3a6a99';
  ctx.fillRect(-18, -14, 6, 24);
  ctx.strokeStyle = '#3a6a99';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(30, 4);
  ctx.stroke();
  circle(ctx, 32, 5, 4, '#7fb069');
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-2, -12, 9, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = 'rgba(74, 168, 221, 0.85)';
    for (const [dx, dy, r] of [[26, 16, 2.5], [32, 22, 2], [22, 26, 2], [38, 14, 2.2]]) {
      circle(ctx, x + dx, y + dy, r, 'rgba(74,168,221,0.85)');
    }
  }
}

function drawPlot(ctx, world, index, time, hover) {
  const plot = world.plots[index];
  const r = plotRect(index);
  const cx = r.x + r.w / 2;
  const soilY = r.y + r.h - 42;
  // Bed: wooden edge, soil, moisture tint.
  ctx.fillStyle = PALETTE.bedEdge;
  rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
  ctx.fill();
  ctx.fillStyle = plot.moisture > 50 ? '#5d3d24' : PALETTE.soil;
  rr(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (const fy of [r.y + 34, r.y + 62, r.y + 90]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, fy);
    ctx.lineTo(r.x + r.w - 12, fy);
    ctx.stroke();
  }
  if (plot.moisture > 50) {
    // A thin water line at the bed's base: this soil is wet.
    ctx.fillStyle = 'rgba(74,168,221,0.5)';
    rr(ctx, r.x + 4, r.y + r.h - 12, r.w - 8, 8, 4);
    ctx.fill();
  }
  if (plot.crop) {
    drawCrop(ctx, plot.crop, plot.stage, cx, soilY, 1.35, time);
  }
  // Fertility: small leaves at the plot's corner.
  for (let i = 0; i < plot.fertility; i += 1) {
    leaf(ctx, r.x + 16 + i * 12, r.y + 14, 9, -0.4, '#8fbf6f');
  }
  // Moisture droplet when thirsty and planted.
  if (plot.crop && plot.stage < 4 && plot.moisture <= 50) {
    ctx.fillStyle = '#4aa8dd';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 16, r.y + 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', r.x + r.w - 16, r.y + 19);
  }
  // Mature label.
  if (plot.crop && plot.stage === 4) {
    ctx.fillStyle = 'rgba(58,46,34,0.85)';
    rr(ctx, cx - 42, r.y + 6, 84, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#ffec8c';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', cx, r.y + 20);
  }
  if (hover === index) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 11);
    ctx.stroke();
  }
}

function drawTopBar(ctx, world) {
  const season = seasonOf(world);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, VIEW.width, TOPBAR.height);
  ctx.fillStyle = season.color;
  ctx.fillRect(0, TOPBAR.height - 6, VIEW.width, 6);
  // Title.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunroot Acres', 24, 40);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('a pocket garden · plant · water · harvest', 24, 62);
  // Season calendar: name, day dots, forecast.
  const calX = 420;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${season.name} · Day ${world.seasonDay}/${SEASON_LENGTH}`, calX, 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.softInk;
  ctx.fillText(`Year ${world.year} · ${season.bonusText}`, calX, 56);
  for (let d = 0; d < SEASON_LENGTH; d += 1) {
    const dx = calX + d * 24;
    ctx.fillStyle = d < world.seasonDay ? season.dark : '#e3d9c4';
    ctx.beginPath();
    ctx.arc(dx + 8, 76, 7, 0, Math.PI * 2);
    ctx.fill();
    if (d === world.seasonDay - 1) {
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx + 8, 76, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Weather now + forecast.
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  const weatherText = world.weather === 'rain' ? '☔ Rain today' : '☀️ Sunny today';
  const foreText = world.forecast === 'rain' ? 'tomorrow: rain' : 'tomorrow: sun';
  ctx.fillText(weatherText, 700, 34);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(foreText, 700, 56);
  // Coins + goal.
  ctx.fillStyle = '#f7e3b0';
  rr(ctx, 880, 16, 150, 30, 15);
  ctx.fill();
  circle(ctx, 898, 31, 9, '#e9a13b');
  ctx.fillStyle = '#7a5a12';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`${world.coins} coins`, 914, 37);
  const goalW = 150;
  const goalPct = Math.min(1, world.earnedThisSeason / world.seasonGoal);
  ctx.fillStyle = '#e3d9c4';
  rr(ctx, 880, 54, goalW, 12, 6);
  ctx.fill();
  ctx.fillStyle = world.goalDone ? '#7fb069' : '#e9a13b';
  rr(ctx, 880, 54, goalW * goalPct, 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(world.goalDone ? 'Goal done! ✓' : `Goal: ${world.earnedThisSeason}/${world.seasonGoal} coins`, 880, 82);
  // Mute + help.
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(world.muted ? '🔇 muted (M)' : '🔊 sound (M)', VIEW.width - 24, 34);
  ctx.fillText('Space: end day', VIEW.width - 24, 56);
  ctx.textAlign = 'left';
}

function button(ctx, x, y, w, h, label, active, disabled, sub) {
  ctx.fillStyle = disabled ? '#d8cfbc' : active ? '#c96f3b' : '#f0e6d2';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  if (active) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    rr(ctx, x + 1, y + 1, w - 2, h - 2, 7);
    ctx.stroke();
  }
  ctx.fillStyle = disabled ? '#9a8a72' : PALETTE.ink;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + (sub ? 20 : 24));
  if (sub) {
    ctx.fillStyle = PALETTE.softInk;
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(sub, x + w / 2, y + 36);
  }
  ctx.textAlign = 'left';
}

function drawSidebar(ctx, world, hover) {
  const x = SIDEBAR.x;
  const w = SIDEBAR.width;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, TOPBAR.height, w, VIEW.height - TOPBAR.height);
  ctx.fillStyle = '#e3d9c4';
  ctx.fillRect(x, TOPBAR.height, 2, VIEW.height - TOPBAR.height);
  let y = TOPBAR.height + 12;
  // Tools.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Tools', x + 16, y + 10);
  y += 22;
  const tools = [
    { id: 'plant', label: '🌱 Plant', sub: 'keys 1–6 pick seed' },
    { id: 'water', label: `💧 Water (${world.canLeft}/${CAN_CAPACITY})`, sub: 'W · can refills each morning' },
    { id: 'harvest', label: '✋ Harvest', sub: 'H · only ripe crops' },
    { id: 'compost', label: `🍂 Compost (${world.compost})`, sub: 'C · +1 fertility, +25% value' },
  ];
  world.toolButtons = [];
  for (const t of tools) {
    button(ctx, x + 12, y, w - 24, 44, t.label, world.tool === t.id, false, t.sub);
    world.toolButtons.push({ id: t.id, x: x + 12, y, w: w - 24, h: 44 });
    y += 50;
  }
  y += 4;
  // Seeds.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Seed packets', x + 16, y + 10);
  y += 22;
  world.seedRows = [];
  CROP_ORDER.forEach((id, i) => {
    const c = CROPS[id];
    const rowY = y + i * 34;
    const selected = world.tool === 'plant' && world.selectedSeed === id;
    if (selected) {
      ctx.fillStyle = '#f7e3b0';
      rr(ctx, x + 8, rowY - 4, w - 16, 30, 7);
      ctx.fill();
    }
    circle(ctx, x + 26, rowY + 11, 7, c.fruit);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `${selected ? 'bold ' : ''}13px system-ui, sans-serif`;
    ctx.fillText(`${i + 1} ${c.short} · ${c.days}d`, x + 40, rowY + 15);
    ctx.fillStyle = PALETTE.softInk;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`×${world.seeds[id] ?? 0}`, x + 158, rowY + 15);
    // Buy button, labelled with its price.
    ctx.fillStyle = world.coins >= c.cost ? '#7fb069' : '#d8cfbc';
    rr(ctx, x + w - 48, rowY - 2, 36, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${c.cost}c`, x + w - 30, rowY + 13);
    ctx.textAlign = 'left';
    world.seedRows.push({ id, x: x + w - 48, y: rowY - 2, w: 36, h: 22, rowX: x + 8, rowY: rowY - 4, rowW: w - 16, rowH: 30 });
  });
  y += CROP_ORDER.length * 34 + 8;
  // Harvest basket.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Harvest basket', x + 16, y + 10);
  y += 24;
  const ids = Object.keys(world.basket);
  if (ids.length === 0) {
    ctx.fillStyle = PALETTE.softInk;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Empty — harvest a ripe crop.', x + 16, y + 8);
    y += 22;
  } else {
    for (const id of ids) {
      const slot = world.basket[id];
      circle(ctx, x + 26, y + 6, 6, CROPS[id].fruit);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(`${CROPS[id].short} × ${slot.count}`, x + 40, y + 10);
      ctx.fillStyle = PALETTE.softInk;
      ctx.fillText(`${slot.value}c`, x + 180, y + 10);
      y += 22;
    }
  }
  const total = basketTotal(world);
  button(ctx, x + 12, y, w - 24, 40, total > 0 ? `Sell all · ${total} coins (S)` : 'Sell all (S)', false, total <= 0);
  world.sellButton = { x: x + 12, y, w: w - 24, h: 40 };
  y += 50;
  button(ctx, x + 12, y, w - 24, 46, '🌙 End day (Space)', false, false, 'crops grow if watered');
  world.endDayButton = { x: x + 12, y, w: w - 24, h: 46 };
}

function drawBottomBar(ctx, world) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, VIEW.height - 40, VIEW.width, 40);
  ctx.fillStyle = '#e3d9c4';
  ctx.fillRect(0, VIEW.height - 40, VIEW.width, 2);
  ctx.fillStyle = world.messageAge < 0.1 ? PALETTE.ink : PALETTE.softInk;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const hint = world.tool === 'plant'
    ? `Planting ${CROPS[world.selectedSeed].name} — click a bed.`
    : world.tool === 'water'
      ? `Watering can in hand (${world.canLeft} pours left) — click a bed.`
      : world.tool === 'harvest'
        ? 'Harvest tool — click a glowing READY! crop.'
        : 'Compost — click a bed to feed its soil.';
  ctx.fillText(`💬 ${world.message}`, 24, VIEW.height - 15);
  ctx.fillStyle = PALETTE.softInk;
  ctx.textAlign = 'right';
  ctx.fillText(hint, VIEW.width - 24, VIEW.height - 15);
  ctx.textAlign = 'left';
}

function drawTooltip(ctx, world, hover) {
  if (hover === null || hover === undefined || hover < 0) return;
  const plot = world.plots[hover];
  const r = plotRect(hover);
  const lines = [];
  if (!plot.crop) {
    lines.push('Empty bed');
    lines.push(`Moisture ${plot.moisture}% · fertility ${'🍂'.repeat(plot.fertility) || '—'}`);
    lines.push('Click to plant a seed.');
  } else {
    const c = CROPS[plot.crop];
    lines.push(`${c.name} — ${STAGE_NAMES[plot.stage]}`);
    lines.push(plot.stage === 4
      ? `Ripe! Worth ${harvestValue(world, plot.crop, plot.fertility)} coins. Click to harvest.`
      : `Grows in ${c.days - plot.progress} more watered day(s).`);
    lines.push(`Moisture ${plot.moisture}% · fertility ${plot.fertility}/3`);
  }
  const w = 250;
  const h = 22 + lines.length * 18;
  let x = Math.min(r.x + 20, VIEW.width - w - 12);
  let y = Math.min(r.y + 10, VIEW.height - h - 48);
  ctx.fillStyle = 'rgba(58,46,34,0.94)';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(lines[0], x + 12, y + 20);
  ctx.font = '12px system-ui, sans-serif';
  for (let i = 1; i < lines.length; i += 1) ctx.fillText(lines[i], x + 12, y + 20 + i * 18);
}

/** Draw one whole frame. `ui` carries the mouse position and hover state. */
export function render(ctx, world, ui, time) {
  const season = seasonOf(world);
  // Ground: season-tinted sky grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, TOPBAR.height, SIDEBAR.x, VIEW.height - TOPBAR.height - 40);
  // Decorative flowers on the grass edges (positions fixed at world creation).
  if (world.decor) {
    for (const f of world.decor) circle(ctx, f.x, f.y, 3, 'rgba(255,255,255,0.55)');
  }
  // Rain streaks.
  if (world.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,160,200,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const rx = ((i * 97 + time * 300) % (SIDEBAR.x + 40)) - 20;
      const ry = (i * 61 + time * 420) % (VIEW.height - 120) + TOPBAR.height;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 14);
      ctx.stroke();
    }
  }
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i, time, ui.hover);
  drawTopBar(ctx, world);
  drawSidebar(ctx, world, ui.hover);
  drawBottomBar(ctx, world);
  // Particles and floaters.
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    circle(ctx, p.x, p.y, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  drawTooltip(ctx, world, ui.hover);
  // Watering can follows the cursor while the water tool is in hand.
  if (world.tool === 'water' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y, ui.mouse.down);
  }
}
