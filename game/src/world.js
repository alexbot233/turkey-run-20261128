// The rules and state of the chase, with no browser, sound or drawing in it. step() advances one
// fixed 1/60 s tick and returns bit flags, so main.js can react (sound, announcements, screens)
// without the world knowing any of that. Every object is allocated once in createWorld().
import { FARMER, FIELD, FLOATER_COUNT, LIVES, PLAYER, SCORE, STAGES } from './config.js';
import { boxesOverlap, clearEntities, createEntityPool, entityRect, extendCourse, KIND_CORN, KIND_FENCE, KIND_FLAME, KIND_HAY, KIND_KNIFE, retireEntities } from './entities.js';
import { createFarmer, FARM_CATCH, FARM_LUNGE, FARM_SEARCH, FARM_SPOT, resetFarmer, updateFarmer } from './farmer.js';

export const EVENT_JUMP = 1;
export const EVENT_LAND = 2;
export const EVENT_CORN = 4;
export const EVENT_HIT = 8;
export const EVENT_SPOT = 16;
export const EVENT_HIDE = 32;
export const EVENT_STAGE = 64;
export const EVENT_OVER_CAUGHT = 128;
export const EVENT_OVER_ESCAPED = 256;
export const EVENT_STEP = 512;
export const EVENT_CATCH_HIT = 1024;
export const EVENT_STUMBLE = 2048;

export function createWorld(random) {
  const entities = createEntityPool();
  const farmer = createFarmer();
  const floaters = [];
  for (let index = 0; index < FLOATER_COUNT; index += 1) {
    floaters.push({ active: false, text: '', x: 0, y: 0, age: 0, color: '#fff3d9' });
  }

  const player = {
    x: 190, air: 0, vy: 0, height: PLAYER.standHeight,
    ducking: false, hidden: 0, invulnerable: 0, upWasDown: false,
    stumble: 0, runPhase: 0,
  };
  const alert = { text: '', timer: 0, color: '#e85449' };

  const state = {
    player, farmer, entities, floaters, alert,
    distance: 0, stageDistance: 0, stage: 0, elapsed: 0, time: 0,
    score: 0, bonus: 0, lives: LIVES, stamina: 1, sprinting: false,
    speed: 0, courseCursor: 0, lastKind: -1, stepTimer: 0,
    shake: 0, flash: 0, flashColor: '#fff3d9', introTimer: 0,
    over: null, escaped: false, goodHide: 0,
  };

  const playerBox = { x: 0, y: 0, width: 0, height: 0 };
  const entityBox = { x: 0, y: 0, width: 0, height: 0 };

  function addFloater(text, x, y, color) {
    for (let index = 0; index < floaters.length; index += 1) {
      const floater = floaters[index];
      if (floater.active) continue;
      floater.active = true;
      floater.text = text;
      floater.x = x;
      floater.y = y;
      floater.age = 0;
      floater.color = color;
      return;
    }
  }

  function setAlert(text, seconds, color = '#e85449') {
    alert.text = text;
    alert.timer = seconds;
    alert.color = color;
  }

  function reset() {
    player.x = 190;
    player.air = 0;
    player.vy = 0;
    player.height = PLAYER.standHeight;
    player.ducking = false;
    player.hidden = 0;
    player.invulnerable = 0;
    player.upWasDown = false;
    player.stumble = 0;
    player.runPhase = 0;
    state.distance = 0;
    state.stageDistance = 0;
    state.stage = 0;
    state.elapsed = 0;
    state.time = 0;
    state.score = 0;
    state.bonus = 0;
    state.lives = LIVES;
    state.stamina = 1;
    state.sprinting = false;
    state.speed = STAGES[0].speed;
    state.courseCursor = 320;
    state.lastKind = -1;
    state.stepTimer = 0;
    state.shake = 0;
    state.flash = 0;
    state.introTimer = 2.2;
    state.over = null;
    state.escaped = false;
    state.goodHide = 0;
    alert.text = '';
    alert.timer = 0;
    for (const floater of floaters) floater.active = false;
    clearEntities(entities);
    resetFarmer(farmer, player.x, FARMER.startGap);
    extendCourse(state, random);
  }

  /** The hay check shares the same box the renderer paints, so hiding always looks honest. */
  function nearHay() {
    for (let index = 0; index < entities.length; index += 1) {
      const entity = entities[index];
      if (!entity.active || entity.kind !== KIND_HAY) continue;
      entityRect(entity, state.distance, entityBox);
      if (player.x + PLAYER.width * 0.6 > entityBox.x && player.x + PLAYER.width * 0.2 < entityBox.x + entityBox.width) return true;
    }
    return false;
  }

  function playerHurt(kind, x) {
    state.lives -= 1;
    player.invulnerable = PLAYER.invulnerable;
    player.stumble = PLAYER.stumbleTime;
    state.shake = 0.42;
    state.flash = 0.22;
    state.flashColor = '#e85449';
    addFloater(kind === 'farmer' ? 'GOTCHA!' : 'OUCH!', x, FIELD.groundY - 150, '#fff3d9');
    resetFarmer(farmer, state.distance + player.x, FARMER.resetGap);
    if (state.lives <= 0) {
      state.lives = 0;
      state.over = 'caught';
      setAlert('CAUGHT!', 3, '#e85449');
    }
  }

  /**
   * One simulation tick. `control` is {left,right,up,down}; options.harmless paints a title-screen
   * backdrop with no scoring, and options.invincible lets the screenshot pilot stage a late frame.
   */
  function step(dt, control, options = {}) {
    if (state.over !== null) return 0;
    const harmless = Boolean(options.harmless);
    const invincible = Boolean(options.invincible);
    let events = 0;
    state.time += dt;
    state.elapsed += dt;
    state.introTimer = Math.max(0, state.introTimer - dt);
    state.shake = Math.max(0, state.shake - dt);
    state.flash = Math.max(0, state.flash - dt);
    alert.timer = Math.max(0, alert.timer - dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.stumble = Math.max(0, player.stumble - dt);

    const ducking = control.down && player.air === 0;
    player.ducking = ducking;
    if (control.up && !player.upWasDown && player.air === 0 && !ducking) {
      player.vy = PLAYER.jumpVelocity;
      events |= EVENT_JUMP;
      addFloater('GOBBLE!', player.x + 20, FIELD.groundY - 130, '#ffd75e');
    }
    player.upWasDown = Boolean(control.up);
    if (player.air > 0 || player.vy < 0) {
      player.air -= player.vy * dt;
      player.vy += PLAYER.gravity * dt;
      if (player.air <= 0) {
        player.air = 0;
        player.vy = 0;
        events |= EVENT_LAND;
      }
    }
    player.height = ducking ? PLAYER.duckHeight : PLAYER.standHeight;
    if (ducking && nearHay()) {
      if (player.hidden <= 0) {
        addFloater('...shhh', player.x + 20, FIELD.groundY - 120, '#8bc473');
        state.goodHide += 1;
      }
      player.hidden = PLAYER.hideTime;
    } else {
      player.hidden = Math.max(0, player.hidden - dt);
    }

    const steer = (control.right ? 1 : 0) - (control.left ? 1 : 0);
    player.x = Math.min(PLAYER.screenXMax, Math.max(PLAYER.screenXMin, player.x + steer * PLAYER.steerSpeed * dt));
    state.sprinting = control.right && state.stamina > 0.01 && !ducking;
    if (state.sprinting) state.stamina = Math.max(0, state.stamina - PLAYER.staminaDrain * dt);
    else state.stamina = Math.min(1, state.stamina + PLAYER.staminaRecover * dt);

    const stage = STAGES[state.stage];
    state.speed = Math.max(60, stage.speed + (state.sprinting ? PLAYER.sprintBonus : 0)
      - (control.left ? PLAYER.slowPenalty : 0) - (player.stumble > 0 ? 120 : 0));
    state.distance += state.speed * dt;
    state.stageDistance += state.speed * dt;
    state.score = state.bonus + Math.floor(state.distance / SCORE.distanceUnit);
    player.runPhase += dt * (state.speed / 26);
    state.stepTimer += dt;
    if (state.stepTimer > 0.29 && player.air === 0 && !ducking) {
      state.stepTimer = 0;
      events |= EVENT_STEP;
    }

    extendCourse(state, random);
    playerBox.x = player.x + 10;
    playerBox.y = FIELD.groundY - player.height - player.air + 6;
    playerBox.width = PLAYER.width - 20;
    playerBox.height = player.height - 10;

    for (let index = 0; index < entities.length; index += 1) {
      const entity = entities[index];
      if (!entity.active) continue;
      entity.cooldown = Math.max(0, entity.cooldown - dt);
      if (entity.cooldown > 0) continue;
      entityRect(entity, state.distance, entityBox);
      if (entityBox.x > FIELD.width + 60) continue;
      if (!boxesOverlap(playerBox, entityBox)) continue;
      // Hay is cover, never a hazard; a raised bird clears low obstacles and a duck slips under a
      // knife. Checking the action first makes the generous arcade window feel fair at any speed.
      if (entity.kind === KIND_HAY) continue;
      if ((entity.kind === KIND_FENCE || entity.kind === KIND_FLAME) && player.air > 0) continue;
      if (entity.kind === KIND_KNIFE && player.ducking) continue;
      if (entity.kind === KIND_CORN) {
        entity.active = false;
        state.bonus += SCORE.corn;
        state.score = state.bonus + Math.floor(state.distance / SCORE.distanceUnit);
        state.stamina = Math.min(1, state.stamina + PLAYER.cornStamina);
        addFloater('+45 CORN', entityBox.x, entityBox.y - 16, '#ffd75e');
        events |= EVENT_CORN;
      } else if (!harmless && !invincible && player.hidden <= 0 && player.invulnerable <= 0) {
        entity.cooldown = 1.2;
        if (!harmless) playerHurt('hazard', player.x + 20);
        events |= EVENT_HIT;
        if (state.over !== null) break;
      }
    }

    if (!harmless && !invincible && state.over === null) {
      const farmEvents = updateFarmer(farmer, state, control, dt, random);
      if (farmEvents & FARM_SEARCH) {
        setAlert('HIDING! HE LOST YOU', 1.3, '#8bc473');
        events |= EVENT_HIDE;
      }
      if (farmEvents & FARM_SPOT) {
        setAlert(farmer.mode === 'corner' ? 'CORNERED! RUN!' : 'SPOTTED!', 1.4, '#e85449');
        events |= EVENT_SPOT;
      }
      if (farmEvents & FARM_LUNGE) {
        setAlert('NET SWING!', 0.8, '#f48632');
        events |= EVENT_SPOT;
      }
      if (farmEvents & FARM_CATCH) {
        playerHurt('farmer', player.x + 20);
        events |= EVENT_CATCH_HIT;
      }
    } else if (harmless) {
      // The title screen still has a farmer trotting along behind, but nothing can touch it.
      farmer.worldX = state.distance + player.x - (FARMER.startGap + Math.sin(state.time * 0.7) * 30);
      farmer.gap = state.distance + player.x - farmer.worldX;
      farmer.netSwing += dt * 5;
    }

    retireEntities(state);
    if (state.over === null && state.stageDistance >= stage.length) {
      if (state.stage < STAGES.length - 1) {
        state.stage += 1;
        state.stageDistance -= stage.length;
        state.bonus += SCORE.stageClear;
        state.lives = Math.min(LIVES, state.lives + 1);
        state.introTimer = 2;
        setAlert('STAGE CLEAR! +250 +1 LIFE', 2, '#8bc473');
        clearEntities(entities);
        state.courseCursor = state.distance + 280;
        state.lastKind = -1;
        resetFarmer(farmer, state.distance + player.x, FARMER.resetGap + 170);
        events |= EVENT_STAGE;
      } else {
        state.escaped = true;
        state.over = 'escaped';
        state.bonus += SCORE.escape + state.lives * SCORE.lifeBonus + Math.floor(farmer.gap / 8);
        state.score = state.bonus + Math.floor(state.distance / SCORE.distanceUnit);
        setAlert('FREE AT LAST!', 4, '#ffd75e');
        events |= EVENT_OVER_ESCAPED;
      }
    }

    for (let index = 0; index < floaters.length; index += 1) {
      const floater = floaters[index];
      if (!floater.active) continue;
      floater.age += dt;
      floater.y -= 40 * dt;
      if (floater.age > 1.15) floater.active = false;
    }
    return events;
  }

  reset();
  return { state, reset, step, setAlert, addFloater };
}
