// Sunroot Acres — tiny synthesised sounds, no audio files.
// One clear job: short WebAudio blips for plant / water / harvest / sell / day.
// Nothing loads over the network; the AudioContext starts on first user input.
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + when);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + when + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(c.currentTime + when);
  osc.stop(c.currentTime + when + dur + 0.05);
}

export const sfx = {
  plant(world) {
    if (world.muted) return;
    tone(220, 0.12, 'sine', 0.12);
    tone(330, 0.1, 'sine', 0.08, 0.06);
  },
  water(world) {
    if (world.muted) return;
    tone(520, 0.18, 'sine', 0.07);
    tone(380, 0.22, 'sine', 0.07, 0.08);
  },
  harvest(world) {
    if (world.muted) return;
    tone(523, 0.1, 'triangle', 0.12);
    tone(659, 0.1, 'triangle', 0.12, 0.08);
    tone(784, 0.16, 'triangle', 0.12, 0.16);
  },
  sell(world) {
    if (world.muted) return;
    tone(880, 0.1, 'triangle', 0.1);
    tone(1174, 0.18, 'triangle', 0.1, 0.09);
  },
  day(world) {
    if (world.muted) return;
    tone(392, 0.14, 'sine', 0.09);
    tone(523, 0.2, 'sine', 0.09, 0.12);
  },
  error(world) {
    if (world.muted) return;
    tone(160, 0.15, 'square', 0.05);
  },
  click(world) {
    if (world.muted) return;
    tone(660, 0.05, 'sine', 0.05);
  },
};

/** Unlock audio on first pointer interaction (browsers require a gesture). */
export function unlockAudio() {
  ac();
}
