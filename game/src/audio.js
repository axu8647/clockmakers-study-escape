// Tiny WebAudio synth: clicks, buzzes, unlock chimes, a soft clock tick.
// No audio files, no network — every sound is generated.

let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, when = 0, slide = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

export const sfx = {
  click()  { tone(1200, 0.05, "triangle", 0.05); },
  pickup() { tone(880, 0.12, "sine", 0.07); tone(1320, 0.16, "sine", 0.06, 0.07); },
  buzz()   { tone(140, 0.25, "sawtooth", 0.06, 0, -40); },
  unlock() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, i * 0.09)); },
  creak()  { tone(90, 0.5, "sawtooth", 0.04, 0, 70); },
  tick()   { tone(2000, 0.03, "square", 0.015); },
  win()    { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, "triangle", 0.09, i * 0.13)); },
};
