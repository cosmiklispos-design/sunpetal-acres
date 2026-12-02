// Sunpetal Acres — entry point and game loop.
// One clear job: wire state, input and rendering together, and run the frame loop.

import { CANVAS_H, CANVAS_W } from './config.js';
import { createInput } from './input.js';
import { hitTest, pickPlot, render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import {
  buySeed, clearPlot, endDay, harvestPlot, newGame, plantSeed, waterPlot,
} from './state.js';
import { freshShotState } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

let state;
let ui;
if (shot) {
  const s = freshShotState(shot, seed);
  state = s.state;
  ui = { ...s.ui, hover: null, paused: false };
} else {
  state = newGame();
  ui = { started: false, hover: null, paused: false, mouse: { x: -100, y: -100, down: false } };
}
ui.mouse = ui.mouse ?? { x: -100, y: -100, down: false };

function announce() {
  if (!statusEl) return;
  statusEl.textContent = `${state.message} Day ${state.day} of 28, ${state.coins} coins.`;
}

function say(message, sound) {
  state.message = message;
  if (sound) sound();
  announce();
}

function applyPlotAction(bed, plot) {
  if (state.tool === 'plant') say(plantSeed(state, bed, plot), sfx.plant);
  else if (state.tool === 'water') say(waterPlot(state, bed, plot), sfx.water);
  else if (state.tool === 'harvest') say(harvestPlot(state, bed, plot), sfx.harvest);
  else if (state.tool === 'shovel') say(clearPlot(state, bed, plot), sfx.click);
  if (state.message.startsWith('No ') || state.message.startsWith('Not ')) sfx.error();
}

const input = createInput(canvas, {
  pickPlot: (x, y) => pickPlot(x, y),
  click(x, y) {
    const hit = hitTest(x, y, state, ui);
    if (!hit) return;
    if (hit.type === 'start') {
      ui.started = true;
      say('Welcome to Sunpetal Acres! Plant a seed, water it, harvest it.', sfx.day);
      return;
    }
    if (hit.type === 'restart') {
      state = newGame();
      ui.started = true;
      ui.paused = false;
      say('A fresh year begins — plant your first seed!', sfx.day);
      return;
    }
    if (hit.type === 'tool') {
      state.tool = hit.id;
      say(`Tool: ${hit.id}.`, sfx.click);
      return;
    }
    if (hit.type === 'shop') {
      say(buySeed(state, hit.id), sfx.coin);
      return;
    }
    if (hit.type === 'endday') {
      say(endDay(state), sfx.day);
      return;
    }
    if (hit.type === 'plot') applyPlotAction(hit.bed, hit.plot);
  },
  selectCrop(id) {
    state.selectedCrop = id;
    state.tool = 'plant';
    say(`Selected ${id} seeds — click a bed to plant.`, sfx.click);
  },
  selectTool(id) {
    state.tool = id;
    say(`Tool: ${id}.`, sfx.click);
  },
  endDay() {
    if (ui.started && !state.over) say(endDay(state), sfx.day);
  },
  togglePause() {
    if (ui.started && !state.over) {
      ui.paused = !ui.paused;
      say(ui.paused ? 'Paused.' : 'Back to the garden!', sfx.click);
    }
  },
  toggleMute() {
    setMuted(!isMuted());
    say(isMuted() ? 'Sound off.' : 'Sound on.', sfx.click);
  },
});

if (!ui.mouse) ui.mouse = input.mouse;
ui.hover = input.hover;

function frame(t) {
  ui.hover = input.hover;
  if (!ui.paused) render(ctx, state, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();

if (shot) {
  // Let one frame paint, then tell the screenshot tool the scene is ready.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
