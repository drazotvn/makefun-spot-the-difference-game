# Twin Lanterns — a spot-the-difference hunt

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/drazotvn/makefun-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/drazotvn/makefun-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Two pictures hang side by side — an ORIGINAL and its TWIN. They look the
same. They are not. **Twin Lanterns** is a complete spot-the-difference
game in three hand-painted procedural scenes with **27 hidden differences**
in total:

| Picture | Differences | Clock | Hints |
| --- | ---: | ---: | ---: |
| Level 1 · Dawn Harbor | 7 | 2:00 | 3 |
| Level 2 · Lantern Market | 9 | 2:30 | 3 |
| Level 3 · Observatory Garden | 11 | 3:00 | 2 |

## How it plays

- **Click either picture** to ring a difference: a gold ring with a tick
  badge lands on **both** panels, sparkles burst, the big
  “N DIFFERENCES LEFT” counter drops and a progress pip lights.
- **Combos**: finds within 6 seconds of each other chain for
  100 / 125 / 150 … points, with a floating score label each time.
- **Wrong clicks** flash a red ✕, shake the picture, cost 40 points and
  3 seconds — fair pressure, never a dead end.
- **Hints** (`H` or the button) open a pale dashed ring around the
  neighbourhood of one remaining difference — never the exact spot — for
  75 points, with a per-level limit and an 8-second recharge.
- **The clock** is a draining bar that turns amber, then red, beside a
  countdown; finishing early banks a 5-points-per-second time bonus.
- Title, picture-complete, win and time-up screens carry full statistics:
  score, hunt time, mistakes and hints used.
- **Sound** is procedural WebAudio (find chimes that rise with your combo,
  a soft wrong buzz, hint shimmer, win arpeggio); `M` mutes, `R` restarts,
  `Enter`/`Space` continues.

Every difference is a real change painted into the twin picture — a lamp
gone dark, a lantern turned violet, a planet that lost its ring — hidden
by design among gulls, spice jars, fireflies and steam, fair to spot when
you compare carefully and easy to walk past when you don't.

## Run it

Static files, no build step, no network. With Node 22:

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Or serve the `game/` folder with any static HTTP server and open
`game/index.html`.

Screenshot states (deterministic renders of the real game):
`?shot=cover`, `?shot=play`, `?shot=level3`, `?shot=win`.

## Layout

- `game/index.html`, `game/style.css` — the page and its frame.
- `game/src/differences.js` — the 27 hand-placed differences (7 + 9 + 11).
- `game/src/scenes.js` — the three procedural paintings; the twin panel is
  the same painting with its differences switched on.
- `game/src/render.js` — counter pill, panel frames, rings, hint pulse,
  pips, buttons and the title / clear / win / lose cards.
- `game/src/main.js` — game state, scoring, combo, clock and screens.
- `game/src/input.js` — mouse and keyboard translation.
- `game/src/audio.js` — procedural WebAudio chimes, no sound files.
- `game/src/shots.js` — frozen screenshot states of the real game.
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit library, copied unchanged.

## License

MIT — see [LICENSE](LICENSE).
