// shots.js — deterministic screenshot states for Twin Lanterns.
// Opening the game with ?shot=cover (or play, level3, win) puts the real
// game state into a frozen, photogenic moment: the same render code, the
// same markers and counters a player would see, with the clock held still
// so the frame is identical on every load.

const SHOT_RECIPES = {
  // The cover: the lantern market mid-hunt, four rings found, five to go.
  cover: {
    levelIndex: 1,
    foundIds: ['lantern', 'awning', 'jars', 'cat'],
    score: 1450,
    combo: 3,
    timeLeft: 68,
    hintsLeft: 2,
    message: 'Four lanterns lit — five differences still hide.',
    floater: { text: '+175  COMBO x3', panel: 1, x: 252, y: 300 },
  },
  // Dawn harbor with a hint ring open and the clock turning amber-red.
  play: {
    levelIndex: 0,
    foundIds: ['lamp', 'sail', 'barrel'],
    score: 820,
    combo: 2,
    timeLeft: 34,
    hintsLeft: 2,
    hintDiffId: 'fish',
    message: 'Hint: one difference hides inside the pale ring.',
  },
  // The observatory garden, the hardest set, half found.
  level3: {
    levelIndex: 2,
    foundIds: ['comet', 'star', 'window', 'book', 'flower'],
    score: 2680,
    combo: 4,
    timeLeft: 92,
    hintsLeft: 1,
    message: 'Five stars charted — six small secrets remain.',
    floater: { text: '+200  COMBO x4', panel: 0, x: 318, y: 104 },
  },
  // The win screen over the completed observatory, every ring in place.
  win: {
    levelIndex: 2,
    foundIds: ['comet', 'planet', 'star', 'flag', 'scope', 'window', 'owl', 'fruit', 'book', 'flower', 'firefly'],
    score: 4125,
    combo: 6,
    timeLeft: 47,
    hintsLeft: 1,
    screen: 'win',
    message: 'Every twin lantern is lit.',
  },
};

export function shotNameFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  return name && Object.hasOwn(SHOT_RECIPES, name) ? name : null;
}

// Applies a recipe to a fresh game state (see main.js for the state shape).
export function applyShotState(state, name, startLevel) {
  const recipe = SHOT_RECIPES[name];
  if (!recipe) return false;
  startLevel(recipe.levelIndex, { keepScore: true });
  state.score = recipe.score;
  state.combo = recipe.combo;
  state.timeLeft = recipe.timeLeft;
  state.hintsLeft = recipe.hintsLeft;
  state.found = new Set(recipe.foundIds);
  state.message = recipe.message;
  state.screen = recipe.screen || 'playing';
  state.shotFreeze = true;
  state.clock = 12.5;
  state.stats.foundTotal = recipe.levelIndex === 2 && recipe.screen === 'win' ? 27 : recipe.foundIds.length + recipe.levelIndex * 7;
  state.stats.mistakes = recipe.screen === 'win' ? 4 : 1;
  state.stats.hintsUsed = recipe.screen === 'win' ? 3 : 1;
  state.stats.elapsed = recipe.screen === 'win' ? 386 : 74;
  if (recipe.hintDiffId) {
    state.hintDiffId = recipe.hintDiffId;
    state.hintUntil = state.clock + 999;
  }
  if (recipe.floater) {
    state.floaters.push({
      text: recipe.floater.text,
      panel: recipe.floater.panel,
      x: recipe.floater.x,
      y: recipe.floater.y,
      bornAt: state.clock - 0.25,
    });
  }
  return true;
}
