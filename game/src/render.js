// Painting only: the world state, the current screen and the hovered button go in, pixels come out.
// The 1280x720 field is letterboxed into the canvas; every shape is drawn in field coordinates.
import { FIELD, PALETTE } from './config.js';
import { drawBackdrop, drawEntity, drawFarmer, drawFloaters, drawTurkey } from './art.js';
import { drawHud, drawStageBanner } from './hud.js';
import { drawEnd, drawPaused, drawTitle, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './screens.js';
import { KIND_HAY } from './entities.js';

export { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './screens.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(window.innerWidth * ratio));
    const height = Math.max(1, Math.round(window.innerHeight * ratio));
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function drawEntities(state, onlyHay) {
    for (let index = 0; index < state.entities.length; index += 1) {
      const entity = state.entities[index];
      if (!entity.active || (entity.kind === KIND_HAY) !== onlyHay) continue;
      if (entity.worldX - state.distance < -160 || entity.worldX - state.distance > FIELD.width + 140) continue;
      drawEntity(ctx, entity, entity.worldX - state.distance, state.time);
    }
  }

  /** Two pickups moments apart can leave score text at the same screen spot: draw one, not a blur. */
  function visibleFloaters(state) {
    const kept = [];
    for (let index = 0; index < state.floaters.length; index += 1) {
      const floater = state.floaters[index];
      if (!floater.active) continue;
      let match = -1;
      for (let other = 0; other < kept.length; other += 1) {
        const drawn = kept[other];
        if (drawn.text === floater.text
          && Math.abs(drawn.x - floater.x) < 120 && Math.abs(drawn.y - floater.y) < 40) {
          match = other;
          break;
        }
      }
      if (match < 0) kept.push(floater);
      else if (floater.age < kept[match].age) kept[match] = floater;
    }
    return kept;
  }

  function drawScene(state) {
    drawBackdrop(ctx, state);
    // Hay sits behind the turkey: a hiding bird really is covered by it.
    drawEntities(state, true);
    drawFarmer(ctx, state.farmer, state.farmer.worldX - state.distance, state.time, state);
    drawTurkey(ctx, state.player, state.time, state);
    drawEntities(state, false);
    // Read-only view: the simulation keeps both pickups, but the same score line paints once.
    drawFloaters(ctx, { floaters: visibleFloaters(state) });
  }

  /** Paint one complete frame, including letterbox margins, shake and the current menu. */
  function draw(state, screen, best = 0, ui = {}) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const shakeX = state.shake > 0 ? Math.sin(state.time * 97) * state.shake * 10 : 0;
    const shakeY = state.shake > 0 ? Math.cos(state.time * 131) * state.shake * 7 : 0;
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x + shakeX * view.scale, view.y + shakeY * view.scale);

    drawScene(state);
    if (screen !== SCREEN_TITLE) {
      drawHud(ctx, state);
      if (screen === SCREEN_PLAY) drawStageBanner(ctx, state);
    }
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, best, ui);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx, state, ui);
    else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) drawEnd(ctx, state, best, ui, screen);

    if (state.flash > 0) {
      ctx.globalAlpha = Math.min(0.6, state.flash * 2);
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.globalAlpha = 1;
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize, view };
}
