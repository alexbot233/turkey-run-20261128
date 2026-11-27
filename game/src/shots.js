// The three deterministic screenshot scenes. A tiny autopilot plays the real world forward from a
// fresh seeded world; the same seed and mode always give the same frame. No loop runs in the page
// after staging — main.js paints the frame twice and announces window.__shotReady.
import { PLAYER, STEP, STAGES, TOTAL_DISTANCE } from './config.js';
import { KIND_FLAME, KIND_KNIFE, spawnEntity } from './entities.js';
import { SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './screens.js';

const TITLE_SECONDS = 4;
const MAX_SECONDS = 90;

/**
 * The screenshot pilot keeps the turkey sprinting through the real course. Invariant mode only
 * removes damage: distance, stamina, scoring, stage changes and the farmer's moods still come from
 * world.step, so a staged kitchen really is the kitchen the player would have reached.
 */
function autopilot(state) {
  return {
    left: false,
    right: state.stamina > 0.02,
    up: false,
    down: false,
  };
}

/** Find one live prop of a kind anywhere in the pool, then put it at a chosen screen offset. */
function placeProp(state, kind, kindName, relativeX) {
  let entity = null;
  for (let index = 0; index < state.entities.length; index += 1) {
    const candidate = state.entities[index];
    if (candidate.active && candidate.kind === kind) {
      entity = candidate;
      break;
    }
  }
  if (entity === null) entity = spawnEntity(state.entities, kindName, 0, () => 0.5);
  if (entity !== null) entity.worldX = state.distance + state.player.x + relativeX;
}

/** Freeze a lively mid-run pose: a leap over flame, a knife in frame and a cornering farmer. */
function posePlayFrame(state) {
  // Center the action in the field rather than at the world's starting lane: the farmer, knife
  // and flame all fit in a small contact-sheet cell while keeping their honest chase order.
  state.player.x = 500;
  state.player.air = Math.max(state.player.air, 52);
  state.player.vy = -220;
  state.player.ducking = false;
  state.player.hidden = 0;
  placeProp(state, KIND_FLAME, 'flame', 190);
  placeProp(state, KIND_KNIFE, 'knife', 70);
  if (state.farmer.gap > 260 || state.farmer.gap < 90) {
    state.farmer.gap = 168;
    state.farmer.worldX = state.distance + state.player.x - state.farmer.gap;
  }
  state.farmer.mode = 'corner';
  state.farmer.netSwing = 1.4;
  state.alert.text = 'SPOTTED!';
  state.alert.timer = 3;
  state.introTimer = 0;
}

/**
 * Set `world` to the named scene and return {screen, best} for the renderer. 'start' is a quiet
 * crop of the farmyard behind the title, 'play' is mid-kitchen, 'end' is the successful escape.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) {
      world.step(STEP, { left: false, right: false, up: false, down: false }, { harmless: true });
    }
    world.state.introTimer = 0;
    return { screen: SCREEN_TITLE, best: 0 };
  }

  const limit = Math.floor(MAX_SECONDS / STEP);
  for (let index = 0; index < limit; index += 1) {
    const state = world.state;
    const events = world.step(STEP, autopilot(state), { invincible: true });
    if (state.over !== null) break;
    if (name === 'play' && state.stage === 2 && state.stageDistance > 380) break;
    if (name === 'end' && events !== 0 && state.over === 'escaped') break;
  }

  const state = world.state;
  if (name === 'play') {
    if (state.stage < 2) {
      state.stage = 2;
      state.stageDistance = 700;
      state.distance = TOTAL_DISTANCE - STAGES[2].length + 700;
      state.courseCursor = state.distance + 300;
    }
    posePlayFrame(state);
    return { screen: SCREEN_PLAY, best: state.score };
  }
  if (state.over !== 'escaped') {
    state.stage = STAGES.length - 1;
    state.stageDistance = STAGES[2].length - 40;
    state.distance = TOTAL_DISTANCE - 40;
    state.lives = Math.max(1, state.lives);
    state.over = 'escaped';
    state.escaped = true;
  }
  state.player.x = Math.min(PLAYER.screenXMax, 320);
  return { screen: SCREEN_ESCAPED, best: state.score };
}
