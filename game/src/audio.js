// Sunpetal Acres — tiny synthesised sounds.
// One clear job: WebAudio blips for plant, water, harvest and coins. No assets.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  g.gain.setValueAtTime(0.0001, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export const sfx = {
  plant() { tone(320, 0, 0.12, 'triangle'); tone(480, 0.06, 0.1, 'triangle', 0.05); },
  water() { tone(900, 0, 0.08, 'sine', 0.04); tone(700, 0.07, 0.08, 'sine', 0.04); tone(520, 0.14, 0.1, 'sine', 0.04); },
  harvest() { tone(523, 0, 0.1, 'triangle'); tone(659, 0.07, 0.1, 'triangle'); tone(784, 0.14, 0.16, 'triangle'); },
  coin() { tone(988, 0, 0.09, 'square', 0.04); tone(1319, 0.08, 0.14, 'square', 0.04); },
  error() { tone(160, 0, 0.15, 'sawtooth', 0.05); },
  day() { tone(392, 0, 0.12, 'triangle'); tone(523, 0.1, 0.18, 'triangle'); },
  click() { tone(600, 0, 0.05, 'sine', 0.03); },
};
