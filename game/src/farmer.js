// The farmer: a pursuer with three moods. He chases, slows and searches when the turkey hides in
// hay, and corners (with a faster net swing) when the gap gets small. A timed lunge keeps the
// chase from ever feeling safe. He never draws himself and never touches the lives count directly:
// he reports what happened and world.js applies the rules.
import { FARMER, STAGES } from './config.js';

export const FARM_SPOT = 1;
export const FARM_LUNGE = 2;
export const FARM_CATCH = 4;
export const FARM_SEARCH = 8;

export function createFarmer() {
  return {
    worldX: 0, gap: FARMER.startGap, mode: 'chase', modeTime: 0,
    lungeTimer: FARMER.lungeEvery, alert: 0, caughtCount: 0, netSwing: 0,
  };
}

export function resetFarmer(farmer, playerWorldX, gap = FARMER.resetGap) {
  farmer.worldX = playerWorldX - gap;
  farmer.gap = gap;
  farmer.mode = 'chase';
  farmer.modeTime = 0;
  farmer.lungeTimer = FARMER.lungeEvery;
  farmer.alert = 0;
  farmer.netSwing = 0;
}

/**
 * Advance the farmer one fixed step. `state` supplies the player's world position, hiding state,
 * sprint state and stage; `random` varies the delay before his next lunge.
 */
export function updateFarmer(farmer, state, control, dt, random) {
  let events = 0;
  const hiding = state.player.hidden > 0 && state.player.air === 0;
  const stage = STAGES[state.stage];
  const playerWorldX = state.distance + state.player.x;

  farmer.modeTime += dt;
  farmer.alert = Math.max(0, farmer.alert - dt);
  farmer.lungeTimer -= dt;
  if (farmer.lungeTimer <= 0 && !hiding) {
    farmer.lungeTimer = FARMER.lungeEvery + random() * 1.7;
    farmer.mode = 'lunge';
    farmer.modeTime = 0;
    farmer.alert = 1.5;
    events |= FARM_LUNGE | FARM_SPOT;
  }
  if (farmer.mode === 'lunge' && farmer.modeTime >= FARMER.lungeTime) {
    farmer.mode = 'chase';
    farmer.modeTime = 0;
  }
  if (hiding) {
    if (farmer.mode !== 'search') {
      farmer.mode = 'search';
      farmer.modeTime = 0;
      farmer.alert = 0.7;
      events |= FARM_SEARCH;
    }
  } else if (farmer.mode === 'search') {
    farmer.mode = 'chase';
    farmer.modeTime = 0;
    farmer.alert = FARMER.spotTime;
    events |= FARM_SPOT;
  }
  if (!hiding && farmer.mode !== 'lunge' && farmer.gap < FARMER.cornerGap) {
    if (farmer.mode !== 'corner') {
      farmer.mode = 'corner';
      farmer.modeTime = 0;
      farmer.alert = FARMER.spotTime;
      events |= FARM_SPOT;
    }
  } else if (!hiding && farmer.mode === 'corner' && farmer.gap > FARMER.cornerGap + 80) {
    farmer.mode = 'chase';
    farmer.modeTime = 0;
  }

  let speed = stage.farmerSpeed + FARMER.chaseSpeed;
  if (farmer.mode === 'corner') speed += FARMER.cornerSpeed + (control.left ? 30 : 0);
  if (farmer.mode === 'lunge') speed += FARMER.lungeSpeed;
  if (state.sprinting) speed -= 26;
  if (hiding) {
    speed -= FARMER.searchSlow;
    if (farmer.gap < 190) speed = Math.min(speed, 0);
  }
  farmer.worldX += Math.max(24, speed) * dt;
  farmer.gap = playerWorldX - farmer.worldX;
  farmer.netSwing += dt * (farmer.mode === 'lunge' || farmer.mode === 'corner' ? 11 : 6);

  if (farmer.gap < FARMER.catchGap && !hiding && state.player.invulnerable <= 0) events |= FARM_CATCH;
  return events;
}
