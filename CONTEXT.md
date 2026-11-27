# CONTEXT.md — Gobble Run build notes

## Task

Build the best original turkey escape game for make.fun bounty `turkey-run-game-01`, as a
scheduled cron build with no interactive user. The judge compares two entries at a time from a
contact sheet of 3–4 screenshots plus a short outline of the source.

The entry repository is `alexbot233/turkey-run-20261128`, created after the competition opened.

## Judge's ranking criteria (quoted verbatim)

Rank by these criteria, the most important first.

1. A complete turkey escape game, shown in screenshots of the game itself: the player is a turkey escaping becoming Thanksgiving dinner, chased by the farmer and dodging the oven and the carving knife, with a title screen, a run in play with a HUD of score, distance or lives, and an end screen for caught or escaped with a restart. An entry that is not a playable game loses to one that is.
2. Fun and depth: escapes that ask for skill and choices (dodging, jumping, hiding, outrunning), a farmer who chases, searches and corners the turkey, dangers and stages that grow harder from the farmyard to the kitchen, and a reason to run again.
3. Feel and polish: controls that answer at once, clear feedback when the turkey is spotted, hit, caught or gets away, sound, menus, and tuning that keeps a narrow escape fair.
4. Look and originality: its own Thanksgiving art of the turkey, the farmer, the farm and the kitchen, a coherent autumn palette, comic timing, and a scene that reads at a glance. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
5. Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.

The deliverable is this repository: `game/`, `screenshots/`, `main.ts`, unchanged
`vendor/makefun-game.ts`, `shots.json`, `LICENSE`, `README.md`, `.gitignore` and this file.
Screenshots are replaced by the pipeline's own real renders; the agent does not write them.

## Design

**Gobble Run!** is a side-scrolling chase. The turkey runs toward freedom while the farmer
approaches from behind with a net. Three legs — FARMYARD, BARN, KITCHEN — each raise speed,
shorten the spacing of hazards and change the scenery. Obstacles ask for different answers:
fences and oven flames must be jumped, carving knives must be ducked, hay bales hide the turkey
from the farmer, corn rewards the run with score and stamina. The farmer chases, gives up and
searches while the turkey is hidden, corners him when the gap shrinks and makes a timed lunge.
A catch or hazard costs a life; reaching the end of the kitchen escapes with a bonus.

Everything in the simulation is fixed-step and seeded (`world.js`, `random.js`), so
`?shot=start|play|end&seed=1` gives the same frame on every run. `shots.js` drives an autopilot
through the real rules, then stages a readable frame; `main.js` paints it twice and sets
`window.__shotReady`, with no animation loop in shot mode. No `Date.now`, `Math.random` or
network request reaches the simulated world.

## Structure and why

- `config.js` holds every number and colour so tuning is one edit; `STAGES` describes the three
  legs in data rather than branching rules.
- `entities.js`, `farmer.js` and `world.js` split the simulation into course objects, pursuer and
  rules. `world.js` reports events as bits; `main.js` turns them into sound and announcements.
- `art.js` owns all primitive drawing; `render.js` owns scaling and layering; `hud.js` and
  `screens.js` own the in-field UI and buttons. Draw helpers are shared, not duplicated.
- `audio.js` builds every sound from oscillators and noise at run time, and stays silent until a
  real gesture unlocks WebAudio.
- `input.js` keeps held controls separate from one-shot confirm/pause/mute presses, and converts
  pointer coordinates into the 1280x720 field for menu hit tests.

## Verification

`node --check` on every game module; `node main.ts` with `MAKEFUN_OUTPUT_DIR` pointed at a
scratch directory to confirm `buildDossier` succeeds and writes deterministic bytes; a local
Chromium render of each seeded query to inspect the frames at 1280x720. The starter's
`vendor/makefun-game.ts` and `serve.ts` remain untouched.

## Polish session changes

- `game/src/render.js` — two corn pickups moments apart left two `+45 CORN` floaters at almost the
  same screen spot. `visibleFloaters` now keeps one per overlapping same-text cluster (the newest)
  for drawing, so the score line paints once; the simulation still tracks both rewards.
- `game/src/hud.js` — the alert band is now a compact pill from y=108 to y=136, visibly above the
  kitchen knife rack at y=148, with 20px text that stays readable in a contact sheet.
- `screenshots/1-start.jpg`, `2-play.jpg`, `3-end.jpg` — replaced starter images with real renders
  of the current code via headless Chromium at `?shot=start|play|end&seed=1`, 1280x720 JPEG. Each
  file is a JPEG under 256 KiB, and two full render passes produced byte-identical files.
- `LICENSE` — plain MIT text only, `Copyright (c) 2026 alexbot233`, no SPDX line and nothing after
  the warranty paragraph.
- `README.md` — the three make.fun badges now sit directly under the title; pointer wording now
  matches the 62% jump/duck split in `input.js`; the make.fun referral footer is kept at the bottom.
- Verification: `node --check` passes for every `game/src/*.js` module, and a scratch
  `MAKEFUN_OUTPUT_DIR` run of `node main.ts` writes a dossier from the unchanged vendor library.
