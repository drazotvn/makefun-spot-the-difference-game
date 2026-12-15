// render.js — every pixel of Twin Lanterns outside the two pictures:
// the header counter, the twin panel frames, found rings, hint pulse,
// progress pips, buttons and the title / clear / win / lose cards.

import { LEVELS, PANEL_W, PANEL_H, levelByIndex, totalDifferences } from './differences.js';
import { paintScene } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_LEFT = { x: 28, y: 118 };
export const PANEL_RIGHT = { x: 656, y: 118 };

const INK = '#f7efdc';
const GOLD = '#ffd35e';
const TEAL = '#5ee0c9';

function rounded(ctx, x, y, w, h, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

// Buttons depend only on the screen, so input.js and the painter agree.
export function buttonsForScreen(state) {
  if (state.screen === 'title') {
    return [{ id: 'start', x: 490, y: 552, w: 300, h: 62, label: '▶  START THE HUNT' }];
  }
  if (state.screen === 'levelclear') {
    return [
      { id: 'next', x: 490, y: 500, w: 300, h: 60, label: 'NEXT PICTURE  ▶' },
      { id: 'restart', x: 490, y: 574, w: 300, h: 46, label: 'Restart game  (R)' },
    ];
  }
  if (state.screen === 'win') {
    return [{ id: 'again', x: 490, y: 566, w: 300, h: 60, label: 'PLAY AGAIN  (Enter)' }];
  }
  if (state.screen === 'lose') {
    return [
      { id: 'retry', x: 490, y: 500, w: 300, h: 60, label: 'RETRY THIS PICTURE' },
      { id: 'restart', x: 490, y: 574, w: 300, h: 46, label: 'Restart game  (R)' },
    ];
  }
  const hintLabel = state.hintsLeft > 0 ? `💡 HINT  (H)  ·  ${state.hintsLeft} left` : '💡 NO HINTS LEFT';
  return [
    { id: 'hint', x: 28, y: 654, w: 252, h: 52, label: hintLabel, disabled: state.hintsLeft <= 0 },
    { id: 'restart', x: 936, y: 654, w: 172, h: 52, label: '↻ Restart  (R)' },
    { id: 'mute', x: 1122, y: 654, w: 130, h: 52, label: state.muted ? '🔇 Muted' : '🔊 Sound' },
  ];
}

function drawButton(ctx, button, hovered) {
  const fill = button.disabled ? '#3a3f58' : hovered ? '#e8a83e' : '#c97e2c';
  rounded(ctx, button.x, button.y, button.w, button.h, 14, 'rgba(0,0,0,0.35)');
  rounded(ctx, button.x, button.y - 3, button.w, button.h, 14, fill);
  rounded(ctx, button.x + 3, button.y, button.w - 6, button.h / 2 - 4, 11, 'rgba(255,255,255,0.18)');
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 - 2,
    button.h > 54 ? 24 : 19, button.disabled ? '#9aa0b8' : '#fff8e8', 'center', 800);
}

function drawHeader(ctx, state, level) {
  text(ctx, '🏮 TWIN LANTERNS', 28, 34, 27, GOLD, 'left', 800);
  text(ctx, level.name, 28, 68, 21, INK, 'left', 700);
  text(ctx, level.blurb, 28, 92, 14.5, '#b9bed6', 'left', 400);

  // The counter pill: the one number the whole game is about.
  const remaining = level.differences.length - state.found.size;
  rounded(ctx, 452, 14, 376, 76, 20, '#232845');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(452, 14, 376, 76, 20);
  ctx.stroke();
  const counter = remaining === 1 ? '1 DIFFERENCE LEFT' : `${remaining} DIFFERENCES LEFT`;
  text(ctx, counter, 640, 42, 33, '#ffffff', 'center', 800);
  text(ctx, `found ${state.found.size} of ${level.differences.length}  ·  click either picture`, 640, 72, 16, TEAL, 'center', 700);

  text(ctx, `SCORE  ${state.score}`, 1252, 34, 25, '#ffffff', 'right', 800);
  const clockColour = state.timeLeft <= 20 ? '#ff7a6b' : state.timeLeft <= 45 ? '#ffb35e' : INK;
  text(ctx, `⏱ ${formatClock(state.timeLeft)}`, 1252, 68, 27, clockColour, 'right', 800);
  if (state.combo >= 2 && state.screen === 'playing') {
    text(ctx, `COMBO x${state.combo} 🔥`, 1252, 94, 16, '#ffb35e', 'right', 800);
  }

  // Time bar: drains left to right, green to amber to red.
  const fraction = Math.max(0, Math.min(1, state.timeLeft / level.seconds));
  rounded(ctx, 28, 104, 1224, 9, 5, '#232845');
  const barColour = fraction > 0.45 ? TEAL : fraction > 0.2 ? '#ffb35e' : '#ff7a6b';
  if (fraction > 0) rounded(ctx, 28, 104, 1224 * fraction, 9, 5, barColour);
}

function drawFoundRing(ctx, diff, pulse) {
  const radius = diff.r * 0.94 + pulse;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  // A small tick badge at the ring's shoulder.
  const bx = diff.x + radius * 0.72;
  const by = diff.y - radius * 0.72;
  ctx.fillStyle = '#2e9e6b';
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.stroke();
}

function drawPanel(ctx, state, level, origin, isTwin, t) {
  ctx.save();
  const shake = state.clock < state.shakeUntil ? Math.sin(state.clock * 90) * 3 : 0;
  ctx.translate(origin.x + (isTwin ? 0 : shake), origin.y);
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 16);
  ctx.clip();
  paintScene(ctx, level.id, isTwin ? new Set(level.differences.map((d) => d.id)) : new Set(), t);

  if (isTwin && state.hintDiffId && state.clock < state.hintUntil) {
    const diff = level.differences.find((d) => d.id === state.hintDiffId);
    if (diff && !state.found.has(diff.id)) {
      const radius = 84 + Math.sin(t * 4) * 9;
      ctx.strokeStyle = 'rgba(94,224,201,0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      rounded(ctx, diff.x - 34, diff.y - radius - 30, 68, 26, 13, 'rgba(20,60,56,0.88)');
      text(ctx, 'HINT', diff.x, diff.y - radius - 16, 15, TEAL, 'center', 800);
    }
  }

  for (const diff of level.differences) {
    if (!state.found.has(diff.id)) continue;
    const bornAt = state.foundAt.get(diff.id) ?? -10;
    const age = state.clock - bornAt;
    const pulse = age < 0.45 ? Math.sin(age / 0.45 * Math.PI) * 9 : 0;
    drawFoundRing(ctx, diff, pulse);
  }

  for (const mark of state.wrongMarks) {
    if ((mark.panel === 1) !== isTwin) continue;
    const age = state.clock - mark.at;
    if (age > 0.8) continue;
    ctx.globalAlpha = 1 - age / 0.8;
    ctx.strokeStyle = '#ff5a4e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13);
    ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13);
    ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Sparkles where a find just landed.
  for (const particle of state.particles) {
    if ((particle.panel === 1) !== isTwin) continue;
    const age = state.clock - particle.bornAt;
    if (age < 0 || age > particle.life) continue;
    const f = age / particle.life;
    ctx.globalAlpha = 1 - f;
    ctx.fillStyle = particle.colour;
    ctx.beginPath();
    ctx.arc(particle.x + particle.vx * age, particle.y + particle.vy * age + 60 * age * age,
      particle.size * (1 - f * 0.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Frame and corner tag, drawn outside the clip.
  ctx.strokeStyle = isTwin ? '#8a6ae8' : '#e8a83e';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 16);
  ctx.stroke();
  const tag = isTwin ? 'TWIN' : 'ORIGINAL';
  const tagW = isTwin ? 74 : 112;
  rounded(ctx, origin.x + PANEL_W / 2 - tagW / 2, origin.y + PANEL_H - 14, tagW, 27, 13, 'rgba(18,20,38,0.92)');
  text(ctx, tag, origin.x + PANEL_W / 2, origin.y + PANEL_H, 15,
    isTwin ? '#c9b8ff' : GOLD, 'center', 800);
}

function drawBottomBar(ctx, state, level) {
  // Progress pips, one per difference, lit as they are found.
  const total = level.differences.length;
  const pipGap = 34;
  const startX = 640 - ((total - 1) * pipGap) / 2;
  level.differences.forEach((diff, i) => {
    const x = startX + i * pipGap;
    const found = state.found.has(diff.id);
    ctx.fillStyle = found ? '#ffb703' : '#343a5e';
    ctx.beginPath();
    ctx.arc(x, 680, found ? 11 : 9, 0, Math.PI * 2);
    ctx.fill();
    if (found) text(ctx, '✓', x, 681, 13, '#5a3d00', 'center', 800);
  });
  text(ctx, state.message, 640, 656, 17, '#d8dcf2', 'center', 600);
}

function drawFloaters(ctx, state) {
  for (const floater of state.floaters) {
    const age = state.clock - floater.bornAt;
    if (age < 0 || age > 1.5) continue;
    const origin = floater.panel === 1 ? PANEL_RIGHT : PANEL_LEFT;
    const x = origin.x + floater.x;
    const y = origin.y + floater.y - age * 44;
    ctx.globalAlpha = age > 1.1 ? 1 - (age - 1.1) / 0.4 : 1;
    text(ctx, floater.text, x + 2, y + 2, 27, 'rgba(20,16,40,0.85)', 'center', 800);
    text(ctx, floater.text, x, y, 27, GOLD, 'center', 800);
    ctx.globalAlpha = 1;
  }
}

function drawCard(ctx, x, y, w, h) {
  rounded(ctx, x + 6, y + 10, w, h, 26, 'rgba(0,0,0,0.45)');
  rounded(ctx, x, y, w, h, 26, 'rgba(26,30,56,0.96)');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.stroke();
}

function drawTitleCard(ctx, state) {
  ctx.fillStyle = 'rgba(10,12,28,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawCard(ctx, 320, 64, 640, 580);
  text(ctx, '🏮 TWIN LANTERNS 🏮', 640, 128, 52, GOLD, 'center', 800);
  text(ctx, 'a spot-the-difference hunt in three pictures', 640, 170, 20, TEAL, 'center', 700);
  const lines = [
    'Two pictures hang side by side. They look the same —',
    'they are not. Click a difference in either picture to ring it.',
    '',
    '🖱  Click  ·  ring a difference in the ORIGINAL or the TWIN',
    '💡  H  ·  spend a hint (a pale ring, never the exact spot)',
    '⏱  Wrong clicks cost 3 seconds. Fast finds build a combo.',
    '🔊  M mute  ·  R restart  ·  Enter continue',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 222 + i * 31, 19, INK, 'center', 600));
  LEVELS.forEach((level, i) => {
    const y = 440 + i * 30;
    text(ctx, `${level.name}`, 405, y, 19, '#ffffff', 'left', 700);
    text(ctx, `${level.differences.length} differences · ${formatClock(level.seconds)}`, 878, y, 18, '#b9bed6', 'right', 600);
  });
  text(ctx, `${totalDifferences()} differences in all — can you light every lantern?`, 640, 568 - 34, 17, GOLD, 'center', 700);
}

function statRow(ctx, label, value, y) {
  text(ctx, label, 470, y, 21, '#b9bed6', 'left', 600);
  text(ctx, value, 810, y, 23, '#ffffff', 'right', 800);
}

function drawEndCard(ctx, state, level) {
  ctx.fillStyle = 'rgba(10,12,28,0.52)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'levelclear') {
    drawCard(ctx, 370, 150, 540, 490);
    text(ctx, '🏮 PICTURE COMPLETE!', 640, 212, 40, GOLD, 'center', 800);
    text(ctx, `${level.shortName} — all ${level.differences.length} differences found`, 640, 256, 20, TEAL, 'center', 700);
    statRow(ctx, 'Score', `${state.score}`, 316);
    statRow(ctx, 'Time to spare', formatClock(state.timeLeft), 358);
    statRow(ctx, 'Time bonus', `+${state.lastTimeBonus}`, 400);
    statRow(ctx, 'Mistakes so far', `${state.stats.mistakes}`, 442);
    const next = LEVELS[state.levelIndex + 1];
    if (next) text(ctx, `Next: ${next.name} · ${next.differences.length} differences`, 640, 478, 18, INK, 'center', 700);
  } else if (state.screen === 'win') {
    drawCard(ctx, 340, 96, 600, 556);
    text(ctx, '🏆 EVERY LANTERN LIT!', 640, 162, 44, GOLD, 'center', 800);
    text(ctx, `All ${totalDifferences()} differences found across 3 pictures`, 640, 206, 21, TEAL, 'center', 700);
    statRow(ctx, 'Final score', `${state.score}`, 268);
    statRow(ctx, 'Differences found', `${state.stats.foundTotal} / ${totalDifferences()}`, 312);
    statRow(ctx, 'Hunt time', formatClock(state.stats.elapsed), 356);
    statRow(ctx, 'Mistakes', `${state.stats.mistakes}`, 400);
    statRow(ctx, 'Hints used', `${state.stats.hintsUsed}`, 444);
    const grade = state.stats.mistakes === 0 ? 'Flawless eyes — a master lantern keeper!'
      : state.stats.mistakes <= 4 ? 'Sharp eyes — the market would hire you.'
      : 'Every lantern lit, however winding the path.';
    text(ctx, grade, 640, 500, 19, INK, 'center', 700);
    text(ctx, 'Press Enter to hunt again', 640, 534, 16, '#b9bed6', 'center', 600);
  } else if (state.screen === 'lose') {
    drawCard(ctx, 370, 150, 540, 490);
    text(ctx, '🌙 THE LANTERNS DIM…', 640, 212, 38, '#ffb35e', 'center', 800);
    text(ctx, `Time ran out in ${level.shortName}`, 640, 256, 20, TEAL, 'center', 700);
    statRow(ctx, 'Found', `${state.found.size} / ${level.differences.length}`, 316);
    statRow(ctx, 'Still hiding', `${level.differences.length - state.found.size}`, 358);
    statRow(ctx, 'Score', `${state.score}`, 400);
    text(ctx, 'The twin picture keeps its secrets — for now.', 640, 452, 18, INK, 'center', 600);
  }
}

export function drawGame(ctx, state) {
  const level = levelByIndex(state.levelIndex);
  const t = state.clock;
  const background = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  background.addColorStop(0, '#171b36');
  background.addColorStop(1, '#241d42');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint hanging lanterns in the page background.
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 145;
    const y = 16 + (i % 3) * 7;
    ctx.strokeStyle = 'rgba(255,211,94,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,183,71,0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y + 11, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHeader(ctx, state, level);
  drawPanel(ctx, state, level, PANEL_LEFT, false, t);
  drawPanel(ctx, state, level, PANEL_RIGHT, true, t);
  drawFloaters(ctx, state);

  if (state.screen === 'playing') drawBottomBar(ctx, state, level);
  if (state.screen === 'title') drawTitleCard(ctx, state);
  if (state.screen === 'levelclear' || state.screen === 'win' || state.screen === 'lose') {
    drawEndCard(ctx, state, level);
  }
  for (const button of buttonsForScreen(state)) {
    const hovered = state.hoverButtonId === button.id;
    drawButton(ctx, button, hovered);
  }
}
