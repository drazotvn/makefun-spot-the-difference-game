// input.js — mouse and keyboard for Twin Lanterns.
// It translates raw browser events into game-space intentions and hands
// them to callbacks from main.js; it owns no game rules itself.

import { VIEW_W, VIEW_H, PANEL_LEFT, PANEL_RIGHT, buttonsForScreen } from './render.js';
import { PANEL_W, PANEL_H } from './differences.js';

// Converts a pointer event to the game's fixed 1280 x 720 space, whatever
// size the canvas is displayed at.
export function pointerToGameSpace(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW_W,
    y: (event.clientY - rect.top) / rect.height * VIEW_H,
  };
}

// Which panel a game-space point falls in, and where inside it.
export function panelHitAt(x, y) {
  const origins = [PANEL_LEFT, PANEL_RIGHT];
  for (let panel = 0; panel < 2; panel++) {
    const origin = origins[panel];
    const localX = x - origin.x;
    const localY = y - origin.y;
    if (localX >= 0 && localX <= PANEL_W && localY >= 0 && localY <= PANEL_H) {
      return { panel, x: localX, y: localY };
    }
  }
  return null;
}

export function buttonAt(state, x, y) {
  for (const button of buttonsForScreen(state)) {
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      return button;
    }
  }
  return null;
}

// Wires pointer and keyboard events to the game's action callbacks:
// onPanelClick(panel, x, y), onButton(id), onKey(action).
export function attachInput(canvas, state, actions) {
  canvas.addEventListener('pointerdown', (event) => {
    const point = pointerToGameSpace(canvas, event);
    const button = buttonAt(state, point.x, point.y);
    if (button && !button.disabled) {
      actions.onButton(button.id);
      return;
    }
    const hit = panelHitAt(point.x, point.y);
    if (hit) actions.onPanelClick(hit.panel, hit.x, hit.y);
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = pointerToGameSpace(canvas, event);
    const button = buttonAt(state, point.x, point.y);
    state.hoverButtonId = button ? button.id : null;
    canvas.style.cursor = button || panelHitAt(point.x, point.y) ? 'pointer' : 'default';
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') actions.onKey('hint');
    else if (key === 'r') actions.onKey('restart');
    else if (key === 'm') actions.onKey('mute');
    else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      actions.onKey('continue');
    }
  });
}
