// The four screens around the run: title, pause, caught and escaped. Each owns its own copy,
// buttons and hit boxes so the mouse and the keyboard can drive exactly the same choices.
import { FIELD, FONT, HEADLINE_FONT, PALETTE, SCORE, STAGES, TOTAL_DISTANCE } from './config.js';
import { drawBubble, drawButton, drawConfetti, rounded, line } from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const MAIN_BUTTON = { id: 'start', x: 490, y: 514, width: 300, height: 64, label: 'START RUNNING' };
const AGAIN_BUTTON = { id: 'again', x: 490, y: 520, width: 300, height: 64, label: 'RUN AGAIN' };
const RESUME_BUTTON = { id: 'resume', x: 490, y: 410, width: 300, height: 64, label: 'RESUME' };

export function buttonsFor(screen) {
  if (screen === SCREEN_TITLE) return [MAIN_BUTTON];
  if (screen === SCREEN_PAUSED) return [RESUME_BUTTON];
  if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) return [AGAIN_BUTTON];
  return [];
}

export function hitButton(screen, x, y) {
  for (const button of buttonsFor(screen)) {
    if (x >= button.x && x <= button.x + button.width && y >= button.y && y <= button.y + button.height) return button.id;
  }
  return null;
}

function text(ctx, value, x, y, size, color, align = 'center', font = FONT) {
  ctx.font = `bold ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}

function keycap(ctx, x, y, width, value) {
  rounded(ctx, x, y - 27, width, 36, 7, PALETTE.cream, PALETTE.ink, 3);
  text(ctx, value, x + width / 2, y - 3, 19, PALETTE.ink);
}

function panel(ctx, x, y, width, height, accent) {
  rounded(ctx, x + 8, y + 10, width, height, 22, 'rgba(45,26,20,0.42)');
  rounded(ctx, x, y, width, height, 22, 'rgba(48, 29, 34, 0.94)', accent, 5);
}

function shadowText(ctx, value, x, y, size, color) {
  ctx.font = `bold ${size}px ${HEADLINE_FONT}`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}

function instruction(ctx, y, keys, value) {
  let x = 338;
  for (const key of keys) {
    keycap(ctx, x, y, key.length > 2 ? 72 : 44, key);
    x += key.length > 2 ? 82 : 54;
  }
  text(ctx, value, 700, y - 3, 21, PALETTE.cream, 'left');
}

export function drawTitle(ctx, state, best, ui) {
  panel(ctx, 246, 74, 788, 570, PALETTE.straw);
  shadowText(ctx, 'GOBBLE RUN!', FIELD.width / 2, 178, 76, PALETTE.straw);
  text(ctx, 'A THANKSGIVING ESCAPE', FIELD.width / 2, 212, 22, PALETTE.muted);
  line(ctx, 336, 232, 944, 232, PALETTE.panelEdge, 3);
  text(ctx, 'Dinner is at six. YOU are the main course.', FIELD.width / 2, 276, 25, PALETTE.cream);

  instruction(ctx, 332, ['←', '→'], 'RUN  ·  HOLD → TO SPRINT');
  instruction(ctx, 386, ['↑', 'W'], 'JUMP FENCES & OVEN FLAMES');
  instruction(ctx, 440, ['↓', 'S'], 'DUCK KNIVES  ·  HIDE IN HAY');
  instruction(ctx, 494, ['P', 'M'], 'PAUSE  ·  SOUND ON / OFF');

  drawButton(ctx, MAIN_BUTTON, MAIN_BUTTON.label, ui.hover === MAIN_BUTTON.id, PALETTE.straw);
  text(ctx, 'SPACE or ENTER also works  ·  mouse clicks too', FIELD.width / 2, 611, 16, PALETTE.muted);
  if (best > 0) text(ctx, `BEST ESCAPE  ${best}`, FIELD.width / 2, 118, 18, PALETTE.green);
}

export function drawPaused(ctx, state, ui) {
  ctx.fillStyle = 'rgba(48, 29, 34, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 370, 210, 540, 300, PALETTE.straw);
  shadowText(ctx, 'PAUSED', FIELD.width / 2, 300, 60, PALETTE.cream);
  text(ctx, 'The farmer is waiting. Take a breath.', FIELD.width / 2, 342, 22, PALETTE.muted);
  text(ctx, 'P or ESC to resume  ·  M toggles sound', FIELD.width / 2, 376, 18, PALETTE.muted);
  drawButton(ctx, RESUME_BUTTON, RESUME_BUTTON.label, ui.hover === RESUME_BUTTON.id, PALETTE.straw);
}

function statRow(ctx, y, left, right) {
  text(ctx, left, 420, y, 22, PALETTE.muted, 'left');
  text(ctx, right, 860, y, 24, PALETTE.cream, 'right');
  line(ctx, 420, y + 12, 860, y + 12, 'rgba(255,243,217,0.16)', 2);
}

export function drawEnd(ctx, state, best, ui, screen) {
  const escaped = screen === SCREEN_ESCAPED;
  ctx.fillStyle = escaped ? 'rgba(48, 29, 34, 0.62)' : 'rgba(38, 18, 24, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (escaped) drawConfetti(ctx, state.time);

  panel(ctx, 300, 68, 680, 606, escaped ? PALETTE.straw : PALETTE.red);
  shadowText(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 166, 84, escaped ? PALETTE.straw : PALETTE.red);
  text(ctx, escaped ? 'You made it to the wild. The farmer got the pie instead.'
    : 'The farmer got you. Dinner is served... with gravy.',
  FIELD.width / 2, 206, 22, PALETTE.cream);

  if (escaped) drawBubble(ctx, 994, 278, 'NOOOO!', PALETTE.cream, 22);
  else drawBubble(ctx, 990, 278, 'GOTCHA!', PALETTE.red, 24);

  const metres = Math.floor(state.distance / 10);
  statRow(ctx, 300, 'SCORE', String(state.score));
  statRow(ctx, 348, 'DISTANCE RUN', `${metres} m of ${TOTAL_DISTANCE / 10} m`);
  statRow(ctx, 396, 'LIVES LEFT', `${state.lives} of 3`);
  statRow(ctx, 444, 'BEST ESCAPE', String(Math.max(best, state.score)));
  statRow(ctx, 492, 'LAST STAGE', STAGES[state.stage].name);

  drawButton(ctx, AGAIN_BUTTON, AGAIN_BUTTON.label, ui.hover === AGAIN_BUTTON.id, escaped ? PALETTE.straw : PALETTE.corn);
  text(ctx, 'SPACE or ENTER to run again', FIELD.width / 2, 622, 17, PALETTE.muted);
  if (escaped && state.bonus > SCORE.escape) text(ctx, 'SPEED BONUS INCLUDED', FIELD.width / 2, 244, 16, PALETTE.green);
}
