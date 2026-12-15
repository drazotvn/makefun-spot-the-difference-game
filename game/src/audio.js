// audio.js — procedural WebAudio chimes for Twin Lanterns.
// No sound files: every note is a short oscillator envelope, created lazily
// on the first user gesture so the browser never blocks it.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  if (!audioContext) {
    const Constructor = window.AudioContext || window.webkitAudioContext;
    if (!Constructor) return null;
    audioContext = new Constructor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(frequency, startOffset, duration, type, volume) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

// A bright two-note chime; higher combos ring a little higher.
export function playFindChime(combo) {
  const base = 660 + Math.min(combo, 6) * 55;
  tone(base, 0, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
  tone(base * 2, 0.14, 0.24, 'triangle', 0.07);
}

// A soft low buzz for a wrong click — a nudge, never a punishment siren.
export function playWrongBuzz() {
  tone(150, 0, 0.2, 'square', 0.05);
  tone(112, 0.02, 0.24, 'square', 0.045);
}

// A gentle shimmer when a hint ring opens.
export function playHintShimmer() {
  tone(880, 0, 0.35, 'sine', 0.08);
  tone(1174, 0.09, 0.4, 'sine', 0.07);
  tone(1568, 0.18, 0.45, 'sine', 0.05);
}

// The level-clear arpeggio.
export function playLevelClear() {
  [523, 659, 784, 1046].forEach((note, i) => tone(note, i * 0.11, 0.42, 'triangle', 0.13));
}

// The full-game win fanfare, a longer lantern-lit climb.
export function playGameWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((note, i) =>
    tone(note, i * 0.13, 0.55, 'triangle', 0.14));
}

// A descending sigh when the clock runs out.
export function playTimeUp() {
  [392, 330, 262].forEach((note, i) => tone(note, i * 0.16, 0.4, 'sine', 0.11));
}

// A tiny click for buttons.
export function playButtonClick() {
  tone(520, 0, 0.08, 'triangle', 0.08);
}
