// The play HUD: score, distance to freedom, stage, lives, sprint stamina and the loud feedback
// banner. It reads state only and paints in the logical field; no game rules live here.
import { FIELD, FONT, LIVES, PALETTE, STAGES, TOTAL_DISTANCE } from './config.js';
import { rounded, line, ellipse, polygon } from './art.js';

function label(ctx, text, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

function smallTurkey(ctx, x, y, alive) {
  ellipse(ctx, x + 9, y + 10, 9, 10, alive ? PALETTE.turkey : '#5b3a30', PALETTE.ink, 2);
  if (!alive) return;
  ellipse(ctx, x + 9, y + 2, 8, 9, alive ? PALETTE.turkey : '#5b3a30', PALETTE.ink, 2);
  ellipse(ctx, x + 17, y + 5, 5, 7, PALETTE.tailAmber, PALETTE.ink, 1.5);
  polygon(ctx, [[x + 20, y + 5], [x + 27, y + 7], [x + 20, y + 10]], PALETTE.beak);
  ellipse(ctx, x + 11, y, 2, 2, PALETTE.ink);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(48, 29, 34, 0.9)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudBottom);
  line(ctx, 0, FIELD.hudBottom, FIELD.width, FIELD.hudBottom, PALETTE.panelEdge, 5);

  label(ctx, 'SCORE', 28, 33, 16, PALETTE.muted);
  label(ctx, String(state.score).padStart(4, '0'), 28, 76, 42, PALETTE.cream);

  const stage = STAGES[state.stage];
  rounded(ctx, 500, 20, 278, 52, 13, '#57332a', PALETTE.panelEdge, 3);
  label(ctx, `${state.stage + 1}/3  ${stage.name}`, 639, 55, 27, PALETTE.cream, 'center');

  const barX = 360;
  const barY = 86;
  const barW = 560;
  rounded(ctx, barX, barY, barW, 11, 5, '#1f1317', PALETTE.panelEdge, 2);
  const progress = Math.max(0, Math.min(1, state.stageDistance / stage.length));
  ctx.fillStyle = PALETTE.straw;
  ctx.fillRect(barX + 2, barY + 2, Math.max(0, (barW - 4) * progress), 7);
  const runnerX = barX + (barW - 4) * progress;
  ellipse(ctx, runnerX, barY + 5, 7, 7, PALETTE.red, PALETTE.cream, 2);
  const metres = Math.max(0, Math.ceil((TOTAL_DISTANCE - state.distance) / 10));
  label(ctx, `${metres} m TO FREEDOM`, 1252, 43, 22, PALETTE.cream, 'right');
  label(ctx, 'DISTANCE', 1252, 19, 14, PALETTE.muted, 'right');

  for (let i = 0; i < LIVES; i += 1) smallTurkey(ctx, 1010 + i * 52, 62, i < state.lives);
  rounded(ctx, 1010, 88, 150, 10, 5, '#1f1317', PALETTE.panelEdge, 2);
  ctx.fillStyle = state.stamina < 0.25 ? PALETTE.red : PALETTE.green;
  ctx.fillRect(1012, 90, Math.max(0, 146 * state.stamina), 6);
  label(ctx, 'RUN', 1172, 98, 13, PALETTE.muted);

  if (state.alert.timer > 0) {
    const text = state.alert.text;
    // The kitchen's knife rack starts at y=148; this compact band ends at 136, well clear of it.
    const bandY = FIELD.hudBottom + 4;
    const bandHeight = 28;
    const size = 20;
    ctx.font = `bold ${size}px ${FONT}`;
    const width = ctx.measureText(text).width + 32;
    rounded(ctx, (FIELD.width - width) / 2, bandY, width, bandHeight, 9,
      'rgba(48, 29, 34, 0.92)', state.alert.color, 3);
    label(ctx, text, FIELD.width / 2, bandY + bandHeight - 7, size, state.alert.color, 'center');
  }
}

/** A short stage card at the start of each leg: readable, then gone before the hazards begin. */
export function drawStageBanner(ctx, state) {
  if (state.introTimer <= 0) return;
  const stage = STAGES[state.stage];
  const alpha = Math.min(1, state.introTimer * 2.2);
  ctx.globalAlpha = alpha;
  rounded(ctx, 290, 236, 700, 150, 18, 'rgba(48, 29, 34, 0.9)', PALETTE.straw, 5);
  label(ctx, stage.banner, FIELD.width / 2, 285, 22, PALETTE.straw, 'center');
  label(ctx, stage.name, FIELD.width / 2, 345, 60, PALETTE.cream, 'center');
  ctx.globalAlpha = 1;
}
