// differences.js — the three hand-placed difference sets of Twin Lanterns.
// Coordinates live in one panel's own space (596 x 520). The left panel is
// painted plain; the right panel is painted with these ids switched on, so
// every entry here is a real, visible change in scenes.js, never a decoy.

export const PANEL_W = 596;
export const PANEL_H = 520;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Level 1 · Dawn Harbor',
    shortName: 'Dawn Harbor',
    seconds: 120,
    hints: 3,
    blurb: 'Fishing boats, a lighthouse and the first light of the day.',
    differences: [
      { id: 'lamp', x: 92, y: 128, r: 34, label: 'the lighthouse lamp has gone dark' },
      { id: 'bird', x: 452, y: 84, r: 32, label: 'one gull is missing from the flock' },
      { id: 'flag', x: 508, y: 196, r: 32, label: 'the harbour flag changed colour' },
      { id: 'window', x: 392, y: 252, r: 30, label: 'a lit cottage window went out' },
      { id: 'sail', x: 278, y: 318, r: 38, label: 'the middle sail lost its red stripe' },
      { id: 'barrel', x: 118, y: 458, r: 34, label: 'a barrel vanished from the dock' },
      { id: 'fish', x: 470, y: 428, r: 34, label: 'the leaping fish never leapt' },
    ],
  },
  {
    id: 'market',
    name: 'Level 2 · Lantern Market',
    shortName: 'Lantern Market',
    seconds: 150,
    hints: 3,
    blurb: 'A night market strung with paper lanterns and steam.',
    differences: [
      { id: 'moon', x: 516, y: 66, r: 34, label: 'the moon lost a crater shadow' },
      { id: 'lantern', x: 145, y: 140, r: 34, label: 'one lantern turned violet' },
      { id: 'bulb', x: 350, y: 172, r: 30, label: 'a string bulb went dark' },
      { id: 'awning', x: 104, y: 228, r: 38, label: 'the left awning stripes flipped' },
      { id: 'sign', x: 452, y: 232, r: 34, label: 'the tea sign lost its steam curl' },
      { id: 'jars', x: 252, y: 356, r: 34, label: 'a spice jar is missing' },
      { id: 'cat', x: 548, y: 380, r: 38, label: 'the market cat lost its tail tip' },
      { id: 'fruit', x: 84, y: 394, r: 36, label: 'the oranges became plums' },
      { id: 'steam', x: 382, y: 404, r: 34, label: 'the dumpling steam curl vanished' },
    ],
  },
  {
    id: 'observatory',
    name: 'Level 3 · Observatory Garden',
    shortName: 'Observatory Garden',
    seconds: 180,
    hints: 2,
    blurb: 'A hilltop dome, fireflies and a sky full of small secrets.',
    differences: [
      { id: 'comet', x: 118, y: 78, r: 36, label: 'the comet tail is shorter' },
      { id: 'planet', x: 462, y: 92, r: 36, label: 'the ringed planet lost its ring' },
      { id: 'star', x: 318, y: 142, r: 28, label: 'one bright star is gone' },
      { id: 'flag', x: 208, y: 156, r: 30, label: 'the dome pennant changed colour' },
      { id: 'scope', x: 408, y: 258, r: 38, label: 'the telescope tilted the other way' },
      { id: 'window', x: 182, y: 386, r: 30, label: 'an observatory window went dark' },
      { id: 'owl', x: 516, y: 308, r: 32, label: 'the owl closed one eye' },
      { id: 'fruit', x: 84, y: 402, r: 32, label: 'a golden apple is missing' },
      { id: 'book', x: 300, y: 442, r: 32, label: 'the bench book changed colour' },
      { id: 'flower', x: 452, y: 462, r: 32, label: 'a tall flower turned blue' },
      { id: 'firefly', x: 548, y: 452, r: 28, label: 'one firefly stopped glowing' },
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}

// The nearest still-unfound difference to a panel-space point, or null when
// the click lands outside every difference's fair radius.
export function differenceAt(level, foundIds, px, py) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of level.differences) {
    if (foundIds.has(diff.id)) continue;
    const distance = Math.hypot(px - diff.x, py - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}
