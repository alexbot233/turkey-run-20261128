# Gobble Run! — a Thanksgiving escape game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/alexbot233/turkey-run-20261128/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/alexbot233/turkey-run-20261128/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey has learned that Thanksgiving is coming for him. Run the farmyard, cross the old barn and
blast through the kitchen before the farmer's net, a flying carving knife or the oven catches up.

The game is plain static files under `game/`: one HTML page, ES modules, WebAudio synthesis and
canvas-drawn art. It uses no library, no image or audio files, no build step and no network.

## Play

```
node serve.ts        # http://localhost:8080
```

- **← →** or **A D** — run; hold **→ / D** to sprint (watch the stamina bar)
- **↑ / W / Space** — jump fences and oven flames
- **↓ / S** — duck under carving knives; hold it next to a hay bale to hide until the farmer
  loses the trail
- **P / Escape** — pause, **M** — mute
- **Enter / Space / mouse** — start, restart and resume; clicking the upper part of the field
  also jumps, the lower part ducks

Three lives. Each hit or net catch costs one; clearing a stage restores one life. Clear the
farmyard, the barn and the kitchen to escape; dinner is avoided and the score includes a speed and
lives bonus. The farmer has three moods — chase, search and corner — and makes a timed lunge, so
standing still is never safe.

## Screenshot modes

`?shot=start&seed=1`, `?shot=play&seed=1` and `?shot=end&seed=1` each stage one seeded frame,
paint it twice and set `window.__shotReady` without running an animation loop. `shots.json`
describes which frame each screenshot filename shows. The screenshots in `screenshots/` are real
renders of those modes.

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
using the unchanged `vendor/makefun-game.ts` with the scorer's caps. To check the game modules
individually: `node --check game/src/<module>.js`.

## Files

| Path | Job |
| --- | --- |
| `game/src/config.js` | tuning, stages and the autumn palette |
| `game/src/random.js` | seeded generator for repeatable courses and frames |
| `game/src/input.js` | keyboard and pointer state, one-shot actions |
| `game/src/audio.js` | WebAudio sound effects |
| `game/src/entities.js` | course objects, their boxes and placement |
| `game/src/farmer.js` | chase, search, corner and lunge behaviour |
| `game/src/world.js` | rules, physics, collisions, score, lives and stage progression |
| `game/src/art.js` | canvas-drawn turkey, farmer, farm, barn, kitchen and props |
| `game/src/render.js` | field scaling, draw order, shake and flash |
| `game/src/hud.js` | score, distance, stage, lives and feedback banner |
| `game/src/screens.js` | title, pause, caught and escaped panels with buttons |
| `game/src/shots.js` | deterministic screenshot staging |
| `game/src/main.js` | boot, fixed-step loop and screen transitions |

Licensed under MIT; see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=q5fz4ka3&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
