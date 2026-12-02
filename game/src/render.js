// Sunpetal Acres — all canvas drawing.
// One clear job: paint the garden, HUD, calendar, inventory and overlays.

import {
  BED_COUNT, CANVAS_H, CANVAS_W, CROPS, DAYS_PER_SEASON, PLOTS_PER_BED,
  SEASONS, TOOLS, TOTAL_DAYS, WATER_TANK,
} from './config.js';
import { cropById, plotStage, seasonDay, seasonOf } from './state.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_W, h: 64 },
  side: { x: 0, y: 64, w: 216, h: CANVAS_H - 64 },
  garden: { x: 216, y: 64, w: CANVAS_W - 216, h: 672 },
  bottom: { x: 0, y: 736, w: CANVAS_W, h: 64 },
};

function bedRect(bed) {
  const g = LAYOUT.garden;
  const cols = 2;
  const gap = 18;
  const bw = (g.w - gap * (cols + 1)) / cols;
  const bh = (g.h - gap * 3) / 2;
  const col = bed % cols;
  const row = Math.floor(bed / cols);
  return {
    x: g.x + gap + col * (bw + gap),
    y: g.y + gap + row * (bh + gap),
    w: bw,
    h: bh,
  };
}

function plotRect(bed, plot) {
  const b = bedRect(bed);
  const gap = 12;
  const pw = (b.w - gap * (PLOTS_PER_BED + 1)) / PLOTS_PER_BED;
  const ph = b.h - 64;
  return {
    x: b.x + gap + plot * (pw + gap),
    y: b.y + 44,
    w: pw,
    h: ph,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- plants, drawn procedurally so every stage reads at a glance ----

function drawSeed(ctx, cx, soilY) {
  ctx.fillStyle = '#8a6b3d';
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.arc(cx + dx, soilY - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSprout(ctx, cx, soilY, leaf) {
  ctx.strokeStyle = '#2f7d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.lineTo(cx, soilY - 26);
  ctx.stroke();
  ctx.fillStyle = leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 11, soilY - 24, 11, 6, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGrowing(ctx, cx, soilY, crop, t) {
  const sway = Math.sin(t / 500 + cx) * 3;
  ctx.strokeStyle = '#2f7d3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.quadraticCurveTo(cx + sway, soilY - 34, cx + sway * 2, soilY - 62);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (let i = 0; i < 3; i++) {
    const ly = soilY - 22 - i * 18;
    const dir = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(cx + dir * 14 + sway, ly, 15, 7, dir * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  // small bud
  ctx.fillStyle = crop.petal;
  ctx.beginPath();
  ctx.arc(cx + sway * 2, soilY - 68, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawMature(ctx, cx, soilY, crop, t) {
  const bob = Math.sin(t / 400 + cx) * 2;
  if (crop.id === 'sunpetal') {
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.lineTo(cx, soilY - 70);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 15, soilY - 34, 16, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 15, soilY - 46, 16, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    const fy = soilY - 82 + bob;
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 17, fy + Math.sin(a) * 17, 12, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.center;
    ctx.beginPath();
    ctx.arc(cx, fy, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'moonberry') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, soilY - 46, 34, 0, Math.PI * 2);
    ctx.arc(cx - 24, soilY - 26, 22, 0, Math.PI * 2);
    ctx.arc(cx + 24, soilY - 26, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    for (const [dx, dy] of [[-18, -58], [6, -66], [20, -44], [-4, -40], [0, -78]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, soilY + dy + bob, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + dx - 2, soilY + dy - 2 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.petal;
    }
  } else if (crop.id === 'starmelon') {
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.lineTo(cx, soilY - 44);
    ctx.stroke();
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.ellipse(cx, soilY - 26 + bob, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f7a44';
    ctx.lineWidth = 3;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, soilY - 50 + bob);
      ctx.quadraticCurveTo(cx + dx * 1.4, soilY - 26 + bob, cx + dx, soilY - 2 + bob);
      ctx.stroke();
    }
    ctx.fillStyle = crop.center;
    ctx.beginPath();
    ctx.moveTo(cx, soilY - 66 + bob);
    ctx.lineTo(cx + 5, soilY - 54 + bob);
    ctx.lineTo(cx + 13, soilY - 56 + bob);
    ctx.lineTo(cx + 7, soilY - 48 + bob);
    ctx.lineTo(cx + 9, soilY - 40 + bob);
    ctx.lineTo(cx, soilY - 45 + bob);
    ctx.lineTo(cx - 9, soilY - 40 + bob);
    ctx.lineTo(cx - 7, soilY - 48 + bob);
    ctx.lineTo(cx - 13, soilY - 56 + bob);
    ctx.lineTo(cx - 5, soilY - 54 + bob);
    ctx.closePath();
    ctx.fill();
  } else {
    // ember pepper
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.lineTo(cx, soilY - 56);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 16, soilY - 30, 17, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 16, soilY - 42, 17, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    for (const [dx, dy, rot] of [[-14, -62, -0.5], [10, -70, 0.4], [2, -50, 0.1]]) {
      ctx.save();
      ctx.translate(cx + dx, soilY + dy + bob);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = crop.center;
    ctx.beginPath();
    ctx.arc(cx - 14, soilY - 78 + bob, 3, 0, Math.PI * 2);
    ctx.arc(cx + 10, soilY - 86 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWilted(ctx, cx, soilY) {
  ctx.strokeStyle = '#7a5a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.quadraticCurveTo(cx - 12, soilY - 20, cx - 22, soilY - 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.quadraticCurveTo(cx + 10, soilY - 26, cx + 20, soilY - 18);
  ctx.stroke();
  ctx.fillStyle = '#a8845a';
  ctx.beginPath();
  ctx.ellipse(cx - 22, soilY - 12, 10, 5, -0.6, 0, Math.PI * 2);
  ctx.ellipse(cx + 20, soilY - 18, 10, 5, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlot(ctx, state, bed, plot, t, hover) {
  const r = plotRect(bed, plot);
  const p = state.beds[bed][plot];
  const stage = plotStage(p);
  const isHover = hover && hover.bed === bed && hover.plot === plot;
  const soilY = r.y + r.h - 26;
  const cx = r.x + r.w / 2;

  // soil mound
  ctx.fillStyle = p.watered ? '#5a3d22' : '#7a5230';
  roundRect(ctx, r.x + 4, soilY - 14, r.w - 8, 34, 10);
  ctx.fill();
  ctx.fillStyle = p.watered ? '#6e4a2c' : '#8f653c';
  ctx.beginPath();
  ctx.ellipse(cx, soilY - 12, (r.w - 8) / 2, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (const dx of [-r.w / 4, 0, r.w / 4]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx - 8, soilY - 4);
    ctx.lineTo(cx + dx + 8, soilY - 4);
    ctx.stroke();
  }

  if (p.crop) {
    const crop = cropById(p.crop);
    if (stage === 'seed') drawSeed(ctx, cx, soilY - 12);
    else if (stage === 'sprout') drawSprout(ctx, cx, soilY - 12, crop.leaf);
    else if (stage === 'growing') drawGrowing(ctx, cx, soilY - 12, crop, t);
    else if (stage === 'mature') drawMature(ctx, cx, soilY - 12, crop, t);
    else if (stage === 'wilted') drawWilted(ctx, cx, soilY - 12);
    if (stage === 'mature') {
      text(ctx, 'READY!', cx, r.y + 16, 13, '#1d6b2f', 'center', '800');
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(cx + 34, soilY - 88, 3, 0, Math.PI * 2);
      ctx.arc(cx - 38, soilY - 60, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.watered && stage !== 'mature') {
      ctx.fillStyle = '#5db8e8';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 18, r.y + 16, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 18, r.y + 12);
      ctx.lineTo(r.x + r.w - 13, r.y + 20);
      ctx.lineTo(r.x + r.w - 23, r.y + 20);
      ctx.closePath();
      ctx.fill();
    }
    // growth pips
    const total = crop.growDays;
    for (let i = 0; i < total; i++) {
      ctx.fillStyle = i < p.growth ? '#2f9e44' : 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.arc(r.x + 16 + i * 14, r.y + r.h - 12, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    text(ctx, '+ plant', cx, soilY - 30, 14, 'rgba(255,255,255,0.55)', 'center');
  }

  if (isHover) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
  }
}

function drawBed(ctx, state, bed, t, hover) {
  const r = bedRect(bed);
  ctx.fillStyle = 'rgba(46, 90, 44, 0.55)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.fill();
  ctx.fillStyle = '#d9c49a';
  roundRect(ctx, r.x, r.y, r.w, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(r.x, r.y + 16, r.w, 16);
  text(ctx, `Bed ${bed + 1}`, r.x + 14, r.y + 17, 15, '#5a3d22', 'left', '800');
  text(ctx, `${state.beds[bed].filter((p) => p.crop).length}/${PLOTS_PER_BED} planted`, r.x + r.w - 14, r.y + 17, 13, '#7a5a2e', 'right');
  for (let p = 0; p < PLOTS_PER_BED; p++) drawPlot(ctx, state, bed, p, t, hover);
}

function drawWateringCan(ctx, x, y, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#3f7fb8';
  roundRect(ctx, -26, -16, 52, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6394';
  ctx.beginPath();
  ctx.moveTo(24, -8);
  ctx.lineTo(52, -26);
  ctx.lineTo(56, -18);
  ctx.lineTo(26, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6394';
  ctx.beginPath();
  ctx.arc(56, -22, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6394';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-26, 2, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(0, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = '#7cc8f0';
    for (let i = 0; i < 6; i++) {
      const dx = 34 + i * 5;
      const dy = 4 + i * 12 + ((Date.now() / 90 + i * 37) % 24);
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---- HUD ----

function drawTopBar(ctx, state) {
  const season = SEASONS[seasonOf(state.day)];
  ctx.fillStyle = '#2c4a2e';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  text(ctx, '🌻 Sunpetal Acres', 18, 32, 24, '#ffe9a8', 'left', '800');
  // coins
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(268, 32, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '¢', 268, 33, 15, '#8a6d00', 'center', '800');
  text(ctx, `${state.coins}`, 288, 32, 22, '#ffffff', 'left', '800');
  // water tank
  text(ctx, '💧 Tank', 380, 32, 15, '#bfe3ff', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 448, 22, 110, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#5db8e8';
  const wfrac = state.water / WATER_TANK;
  if (wfrac > 0) {
    roundRect(ctx, 448, 22, 110 * wfrac, 20, 10);
    ctx.fill();
  }
  text(ctx, `${state.water}/${WATER_TANK}`, 503, 32, 13, '#ffffff', 'center', '800');
  // season calendar: 28 day cells in 4 season groups
  const calX = 600;
  const cellW = 21;
  const cellH = 34;
  text(ctx, `${season.name} · Day ${seasonDay(state.day)}/${DAYS_PER_SEASON} · Year ${state.day}/${TOTAL_DAYS}`, calX, 14, 12, '#cfe8c9', 'left', '700');
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOf(d);
    const x = calX + (d - 1) * cellW;
    const y = 22;
    ctx.fillStyle = d === state.day ? '#ffffff' : SEASONS[s].color;
    ctx.globalAlpha = d < state.day ? 0.35 : 1;
    roundRect(ctx, x + 1, y, cellW - 2, cellH, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (d === state.day) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2;
      roundRect(ctx, x + 1, y, cellW - 2, cellH, 4);
      ctx.stroke();
    }
    text(ctx, `${d}`, x + cellW / 2, y + cellH / 2 + 1, 11, d === state.day ? '#1d4a22' : '#3a2f12', 'center', '700');
  }
}

function drawSidebar(ctx, state, ui) {
  const s = LAYOUT.side;
  ctx.fillStyle = '#f3ead3';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = '#e2d3ac';
  ctx.fillRect(s.x + s.w - 2, s.y, 2, s.h);

  let y = s.y + 18;
  text(ctx, 'TOOLS', s.x + 16, y, 13, '#7a5a2e', 'left', '800');
  y += 26;
  ui.toolRects = {};
  for (const tool of TOOLS) {
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#2f7d3a' : '#ffffff';
    roundRect(ctx, s.x + 12, y, s.w - 24, 40, 9);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2;
      roundRect(ctx, s.x + 12, y, s.w - 24, 40, 9);
      ctx.stroke();
    }
    const icon = { plant: '🌱', water: '🚿', harvest: '🧺', shovel: '🪏' }[tool.id];
    text(ctx, `${icon} ${tool.name}`, s.x + 24, y + 21, 15, active ? '#ffffff' : '#3a2f12', 'left', '700');
    text(ctx, `[${tool.key}]`, s.x + s.w - 24, y + 21, 12, active ? '#d6f5d6' : '#9a8a6a', 'right');
    ui.toolRects[tool.id] = { x: s.x + 12, y, w: s.w - 24, h: 40 };
    y += 48;
  }

  y += 6;
  text(ctx, 'SEED SHOP — click to buy', s.x + 16, y, 13, '#7a5a2e', 'left', '800');
  y += 24;
  ui.shopRects = {};
  for (const crop of CROPS) {
    const owned = state.seeds[crop.id] ?? 0;
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    roundRect(ctx, s.x + 12, y, s.w - 24, 52, 9);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e08a00';
      ctx.lineWidth = 2;
      roundRect(ctx, s.x + 12, y, s.w - 24, 52, 9);
      ctx.stroke();
    }
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(s.x + 32, y + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.center;
    ctx.beginPath();
    ctx.arc(s.x + 32, y + 20, 4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, s.x + 48, y + 15, 14, '#3a2f12', 'left', '700');
    text(ctx, `${crop.seedCost}¢ · ${crop.growDays}d · sells ${crop.sell}¢`, s.x + 48, y + 34, 11, '#7a6a4a', 'left');
    text(ctx, `×${owned}`, s.x + s.w - 24, y + 26, 16, '#2f7d3a', 'right', '800');
    if (seasonOf(state.day) === crop.season) {
      text(ctx, '★ in season ×2', s.x + s.w - 24, y + 44, 10, '#c47f00', 'right', '700');
    }
    ui.shopRects[crop.id] = { x: s.x + 12, y, w: s.w - 24, h: 52 };
    y += 60;
  }

  y += 4;
  text(ctx, 'HARVEST BASKET', s.x + 16, y, 13, '#7a5a2e', 'left', '800');
  y += 24;
  for (const crop of CROPS) {
    text(ctx, `● ${crop.name}`, s.x + 18, y, 13, '#3a2f12', 'left');
    text(ctx, `×${state.harvest[crop.id] ?? 0}`, s.x + s.w - 18, y, 13, '#2f7d3a', 'right', '700');
    y += 20;
  }
  y += 8;
  text(ctx, `Earned this year: ${state.earned}¢`, s.x + 16, y, 13, '#3a2f12', 'left', '700');
  y += 20;
  text(ctx, `Harvested: ${state.harvestedCount}  ·  Planted: ${state.plantedCount}`, s.x + 16, y, 12, '#7a6a4a', 'left');
}

function drawBottomBar(ctx, state, ui) {
  const b = LAYOUT.bottom;
  ctx.fillStyle = '#2c4a2e';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  text(ctx, state.message, 18, b.y + 20, 14, '#ffe9a8', 'left');
  const last = state.log[state.log.length - 1] ?? '';
  text(ctx, last, 18, b.y + 44, 12, '#bcd8b4', 'left');
  // End Day button
  const btn = { x: CANVAS_W - 218, y: b.y + 10, w: 200, h: 44 };
  ctx.fillStyle = state.over ? '#6a7a6a' : '#e08a00';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  text(ctx, state.over ? 'Year Over' : '☀ End Day  [Space]', btn.x + btn.w / 2, btn.y + 23, 16, '#ffffff', 'center', '800');
  ui.endDayRect = btn;
  text(ctx, 'P pause · M mute · 1-4 seeds · Q/W/E/R tools', CANVAS_W - 240, b.y + 44, 12, '#bcd8b4', 'right');
}

function drawOverlays(ctx, state, ui, t) {
  if (!ui.started) {
    ctx.fillStyle = 'rgba(20, 40, 22, 0.72)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff8e0';
    roundRect(ctx, 290, 170, 700, 400, 20);
    ctx.fill();
    text(ctx, '🌻 Sunpetal Acres', 640, 240, 44, '#2f7d3a', 'center', '800');
    text(ctx, 'A year in the garden: plant, water, harvest —', 640, 300, 19, '#3a2f12', 'center');
    text(ctx, 'and chase the season bonus on every crop.', 640, 328, 19, '#3a2f12', 'center');
    text(ctx, '🪴 4 crops · 12 plots · 4 seasons · 28 days', 640, 380, 17, '#7a5a2e', 'center', '700');
    text(ctx, 'Click a seed, click a bed, water it, end the day.', 640, 412, 16, '#5a4a2a', 'center');
    text(ctx, 'Ripe crops pay double in their own season!', 640, 440, 16, '#c47f00', 'center', '700');
    ctx.fillStyle = '#2f7d3a';
    roundRect(ctx, 490, 470, 300, 56, 12);
    ctx.fill();
    text(ctx, '▶ Start Gardening', 640, 499, 21, '#ffffff', 'center', '800');
    ui.startRect = { x: 490, y: 470, w: 300, h: 56 };
    text(ctx, 'Mouse + keyboard · no network · original art in code', 640, 556, 12, '#9a8a6a', 'center');
    return;
  }
  if (ui.paused && !state.over) {
    ctx.fillStyle = 'rgba(20, 40, 22, 0.6)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    text(ctx, '⏸ Paused — press P to keep gardening', 640, 400, 30, '#ffffff', 'center', '800');
    return;
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(20, 40, 22, 0.72)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff8e0';
    roundRect(ctx, 340, 180, 600, 400, 20);
    ctx.fill();
    text(ctx, '🎉 The Year Is Over!', 640, 240, 36, '#2f7d3a', 'center', '800');
    text(ctx, `Final coins: ${state.coins}¢`, 640, 300, 26, '#3a2f12', 'center', '800');
    text(ctx, `Harvested ${state.harvestedCount} crops · earned ${state.earned}¢`, 640, 340, 18, '#5a4a2a', 'center');
    let y = 380;
    for (const crop of CROPS) {
      text(ctx, `${crop.name}: ×${state.harvest[crop.id] ?? 0}`, 640, y, 16, '#3a2f12', 'center');
      y += 26;
    }
    ctx.fillStyle = '#2f7d3a';
    roundRect(ctx, 490, 500, 300, 52, 12);
    ctx.fill();
    text(ctx, '↻ Play Again', 640, 527, 20, '#ffffff', 'center', '800');
    ui.restartRect = { x: 490, y: 500, w: 300, h: 52 };
  }
}

export function render(ctx, state, ui, t) {
  const season = SEASONS[seasonOf(state.day)];
  // sky + grass
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#79b264';
  ctx.fillRect(LAYOUT.garden.x, LAYOUT.garden.y, LAYOUT.garden.w, LAYOUT.garden.h);
  // soft sun
  ctx.fillStyle = 'rgba(255, 236, 150, 0.85)';
  ctx.beginPath();
  ctx.arc(CANVAS_W - 90, 130, 34, 0, Math.PI * 2);
  ctx.fill();
  drawTopBar(ctx, state);
  drawSidebar(ctx, state, ui);
  for (let b = 0; b < BED_COUNT; b++) drawBed(ctx, state, b, t, ui.hover);
  drawBottomBar(ctx, state, ui);
  // watering can follows the hand when the water tool is out
  if (ui.started && !state.over && state.tool === 'water' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 10, ui.mouse.down);
  }
  drawOverlays(ctx, state, ui, t);
}

// ---- hit testing: one place that knows every clickable rect ----

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hitTest(x, y, state, ui) {
  if (!ui.started && inRect(x, y, ui.startRect)) return { type: 'start' };
  if (state.over && inRect(x, y, ui.restartRect)) return { type: 'restart' };
  if (ui.started && !state.over) {
    for (const tool of TOOLS) {
      if (inRect(x, y, ui.toolRects?.[tool.id])) return { type: 'tool', id: tool.id };
    }
    for (const crop of CROPS) {
      if (inRect(x, y, ui.shopRects?.[crop.id])) return { type: 'shop', id: crop.id };
    }
    if (inRect(x, y, ui.endDayRect)) return { type: 'endday' };
    for (let b = 0; b < BED_COUNT; b++) {
      for (let p = 0; p < PLOTS_PER_BED; p++) {
        if (inRect(x, y, plotRect(b, p))) return { type: 'plot', bed: b, plot: p };
      }
    }
  }
  return null;
}

export function pickPlot(x, y) {
  for (let b = 0; b < BED_COUNT; b++) {
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      if (inRect(x, y, plotRect(b, p))) return { bed: b, plot: p };
    }
  }
  return null;
}
