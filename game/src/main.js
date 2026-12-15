// main.js — the rules and heartbeat of Twin Lanterns.
// It owns the game state (screen, level, found set, clock, score, combo),
// applies clicks and keys to it, and drives the render loop. Painting lives
// in render.js and scenes.js; this file only decides what is true.

import { LEVELS, levelByIndex, differenceAt } from './differences.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import {
  setMuted, playFindChime, playWrongBuzz, playHintShimmer,
  playLevelClear, playGameWin, playTimeUp, playButtonClick,
} from './audio.js';
import { shotNameFromLocation, applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'title',
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 0,
  lastFindAt: -100,
  timeLeft: LEVELS[0].seconds,
  hintsLeft: LEVELS[0].hints,
  hintDiffId: null,
  hintUntil: 0,
  hintReadyAt: 0,
  message: 'Click a difference in either picture.',
  wrongMarks: [],
  particles: [],
  floaters: [],
  clock: 0,
  shakeUntil: 0,
  hoverButtonId: null,
  muted: false,
  shotFreeze: false,
  lastTimeBonus: 0,
  stats: { foundTotal: 0, mistakes: 0, hintsUsed: 0, elapsed: 0 },
};

function startLevel(index, options = {}) {
  const level = levelByIndex(index);
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 0;
  state.lastFindAt = -100;
  state.timeLeft = level.seconds;
  state.hintsLeft = level.hints;
  state.hintDiffId = null;
  state.hintUntil = 0;
  state.hintReadyAt = 0;
  state.wrongMarks = [];
  state.particles = [];
  state.floaters = [];
  state.message = `${level.shortName}: ${level.differences.length} differences hide in the twin.`;
  state.screen = 'playing';
  if (!options.keepScore) state.score = 0;
}

function startGame() {
  state.stats = { foundTotal: 0, mistakes: 0, hintsUsed: 0, elapsed: 0 };
  startLevel(0);
}

function spawnSparkles(panel, x, y) {
  const colours = ['#ffd35e', '#5ee0c9', '#ff9ecb', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 55 + Math.random() * 95;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      size: 2.5 + Math.random() * 3.5,
      colour: colours[i % colours.length],
      bornAt: state.clock,
      life: 0.75 + Math.random() * 0.35,
    });
  }
}

function completeLevel() {
  const level = levelByIndex(state.levelIndex);
  state.lastTimeBonus = Math.round(state.timeLeft) * 5;
  state.score += state.lastTimeBonus;
  state.hintDiffId = null;
  if (state.levelIndex >= LEVELS.length - 1) {
    state.screen = 'win';
    state.message = 'Every twin lantern is lit.';
    playGameWin();
  } else {
    state.screen = 'levelclear';
    state.message = `${level.shortName} complete.`;
    playLevelClear();
  }
}

function registerFind(panel, diff) {
  const level = levelByIndex(state.levelIndex);
  state.found.add(diff.id);
  state.foundAt.set(diff.id, state.clock);
  state.stats.foundTotal += 1;
  state.combo = state.clock - state.lastFindAt <= 6 ? state.combo + 1 : 1;
  state.lastFindAt = state.clock;
  const points = 100 + (state.combo - 1) * 25;
  state.score += points;
  if (state.hintDiffId === diff.id) state.hintDiffId = null;
  spawnSparkles(panel, diff.x, diff.y);
  state.floaters.push({
    text: state.combo >= 2 ? `+${points}  COMBO x${state.combo}` : `+${points}`,
    panel, x: diff.x, y: diff.y - diff.r - 8, bornAt: state.clock,
  });
  const remaining = level.differences.length - state.found.size;
  state.message = remaining > 0
    ? `Found: ${diff.label}. ${remaining} still hide.`
    : `Found: ${diff.label}. That was the last one!`;
  playFindChime(state.combo);
  if (remaining === 0) completeLevel();
}

function registerWrongClick(panel, x, y) {
  state.stats.mistakes += 1;
  state.combo = 0;
  state.score = Math.max(0, state.score - 40);
  state.timeLeft -= 3;
  state.shakeUntil = state.clock + 0.35;
  state.wrongMarks.push({ panel, x, y, at: state.clock });
  state.message = 'Not there — that spot matches. −3 seconds.';
  playWrongBuzz();
  if (state.timeLeft <= 0) loseLevel();
}

function loseLevel() {
  state.timeLeft = 0;
  state.screen = 'lose';
  state.hintDiffId = null;
  playTimeUp();
}

function onPanelClick(panel, x, y) {
  if (state.screen !== 'playing' || state.shotFreeze) return;
  const level = levelByIndex(state.levelIndex);
  const diff = differenceAt(level, state.found, x, y);
  if (diff) registerFind(panel, diff);
  else registerWrongClick(panel, x, y);
}

function useHint() {
  if (state.screen !== 'playing' || state.shotFreeze) return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left in this picture — trust your eyes.';
    return;
  }
  if (state.clock < state.hintReadyAt) {
    state.message = 'The hint lantern is still recharging…';
    return;
  }
  const level = levelByIndex(state.levelIndex);
  const unfound = level.differences.filter((diff) => !state.found.has(diff.id));
  if (unfound.length === 0) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.stats.hintsUsed += 1;
  state.score = Math.max(0, state.score - 75);
  state.hintDiffId = pick.id;
  state.hintUntil = state.clock + 4;
  state.hintReadyAt = state.clock + 8;
  state.message = 'Hint: one difference hides inside the pale ring.';
  playHintShimmer();
}

function toggleMute() {
  state.muted = !state.muted;
  setMuted(state.muted);
  state.message = state.muted ? 'Sound off.' : 'Sound on.';
}

function onButton(id) {
  playButtonClick();
  if (id === 'start' || id === 'again') startGame();
  else if (id === 'next') startLevel(state.levelIndex + 1, { keepScore: true });
  else if (id === 'retry') startLevel(state.levelIndex, { keepScore: true });
  else if (id === 'restart') startGame();
  else if (id === 'hint') useHint();
  else if (id === 'mute') toggleMute();
}

function onKey(action) {
  if (action === 'hint') useHint();
  else if (action === 'mute') toggleMute();
  else if (action === 'restart' && state.screen !== 'title') startGame();
  else if (action === 'continue') {
    if (state.screen === 'title' || state.screen === 'win') startGame();
    else if (state.screen === 'levelclear') startLevel(state.levelIndex + 1, { keepScore: true });
    else if (state.screen === 'lose') startLevel(state.levelIndex, { keepScore: true });
  }
}

function tick(dt) {
  if (state.shotFreeze) return;
  state.clock += dt;
  if (state.screen === 'playing') {
    state.timeLeft -= dt;
    state.stats.elapsed += dt;
    if (state.timeLeft <= 0) loseLevel();
  }
  state.wrongMarks = state.wrongMarks.filter((mark) => state.clock - mark.at < 0.9);
  state.particles = state.particles.filter((p) => state.clock - p.bornAt < p.life + 0.1);
  state.floaters = state.floaters.filter((f) => state.clock - f.bornAt < 1.6);
}

attachInput(canvas, state, { onPanelClick, onButton, onKey });

const shot = shotNameFromLocation();
if (shot) applyShotState(state, shot, startLevel);

// A small handle so play-tests can read the true state instead of guessing
// from pixels. It changes nothing about the game itself.
window.twinLanterns = { state, LEVELS, startGame, startLevel };

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  tick(dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
