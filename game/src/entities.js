// The course's things: fences to jump, a flying carving knife to duck, oven flames to leap,
// hay bales to hide behind and corn to grab. This module owns their shapes and deterministic
// placement; world.js owns collisions and the rules.
import { FIELD, POOL_SIZE, STAGES } from './config.js';

export const KIND_FENCE = 0;
export const KIND_HAY = 1;
export const KIND_KNIFE = 2;
export const KIND_FLAME = 3;
export const KIND_CORN = 4;

const NAMED_KIND = { fence: KIND_FENCE, hay: KIND_HAY, knife: KIND_KNIFE, flame: KIND_FLAME, corn: KIND_CORN };

/** Boxes relative to the ground, shared by drawing and collision. */
const SHAPE = {
  // Collision boxes sit slightly inside the painted art. Missing by a few pixels still feels like
  // a near miss, which keeps a fast chase fair without making the obstacles toothless.
  [KIND_FENCE]: { width: 58, height: 50, top: -50 },
  [KIND_HAY]: { width: 122, height: 74, top: -74 },
  [KIND_KNIFE]: { width: 88, height: 26, top: -86 },
  [KIND_FLAME]: { width: 112, height: 30, top: -30 },
  [KIND_CORN]: { width: 40, height: 44, top: -96 },
};

export function createEntityPool() {
  const pool = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    pool.push({ active: false, kind: KIND_FENCE, worldX: 0, width: 0, height: 0, top: 0, phase: 0, cooldown: 0 });
  }
  return pool;
}

export function clearEntities(pool) {
  for (let index = 0; index < pool.length; index += 1) pool[index].active = false;
}

export function spawnEntity(pool, kindName, worldX, random) {
  const kind = NAMED_KIND[kindName];
  if (kind === undefined) return null;
  for (let index = 0; index < pool.length; index += 1) {
    const entity = pool[index];
    if (entity.active) continue;
    const shape = SHAPE[kind];
    entity.active = true;
    entity.kind = kind;
    entity.worldX = worldX;
    entity.width = shape.width;
    entity.height = shape.height;
    entity.top = shape.top;
    entity.phase = random() * Math.PI * 2;
    entity.cooldown = 0;
    return entity;
  }
  return null;
}

/** Fill `out` with the entity's box in screen coordinates; the camera scrolls, boxes do not. */
export function entityRect(entity, cameraX, out) {
  out.x = entity.worldX - cameraX;
  out.y = FIELD.groundY + entity.top;
  out.width = entity.width;
  out.height = entity.height;
  return out;
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/** A jump hazard followed immediately by a duck hazard needs a longer run-up to be fair. */
function gapAfter(previousKind, nextKind, baseGap) {
  const jump = previousKind === KIND_FENCE || previousKind === KIND_FLAME;
  const duck = nextKind === KIND_KNIFE;
  return jump && duck ? baseGap + 120 : baseGap;
}

/**
 * Extend the seeded course until it is well past the right edge. `state.courseCursor` remembers
 * where the next obstacle goes, so scrolling never spawns a second copy of the same object.
 */
export function extendCourse(state, random) {
  const stage = STAGES[state.stage];
  const limit = state.distance + FIELD.width + 160;
  while (state.courseCursor < limit) {
    const name = stage.kinds[Math.floor(random() * stage.kinds.length)];
    const kind = NAMED_KIND[name];
    const gap = stage.gapMin + random() * stage.gapVar;
    spawnEntity(state.entities, name, state.courseCursor, random);
    if (random() < 0.78 && kind !== KIND_HAY) {
      const cornX = state.courseCursor + Math.min(gap * 0.55, 150);
      spawnEntity(state.entities, 'corn', cornX, random);
    }
    state.courseCursor += gapAfter(state.lastKind, kind, gap);
    state.lastKind = kind;
  }
}

/** Drop what has scrolled away, keeping the pool small and the drawing loop cheap. */
export function retireEntities(state) {
  const behind = state.distance - 200;
  for (let index = 0; index < state.entities.length; index += 1) {
    const entity = state.entities[index];
    if (entity.active && entity.worldX + entity.width < behind) entity.active = false;
  }
}
