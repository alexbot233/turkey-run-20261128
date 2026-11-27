// Keyboard and mouse input. Held keys are read by the simulation every step; one-shot presses
// are queued as bit flags so a tap between two frames is never lost or handled twice. Clicks keep
// their position in logical field coordinates for the menus' hit tests.
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_JUMP = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW', 'Space']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Space', 'Enter', 'NumpadEnter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  const downKeys = new Set();
  const pointer = { x: FIELD.width / 2, y: FIELD.height / 2, down: false };
  let actions = 0;
  let click = null;
  let mouseJumpUntil = 0;

  /** Convert a browser pointer event into the 1280x720 field used by every rule and drawing call. */
  function toField(event) {
    const rect = target.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (target.width / Math.max(1, rect.width));
    const py = (event.clientY - rect.top) * (target.height / Math.max(1, rect.height));
    const scale = Math.min(target.width / FIELD.width, target.height / FIELD.height);
    return {
      x: (px - (target.width - FIELD.width * scale) / 2) / scale,
      y: (py - (target.height - FIELD.height * scale) / 2) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (!LEFT.has(event.code) && !RIGHT.has(event.code) && !UP.has(event.code) && !DOWN.has(event.code)
      && !CONFIRM.has(event.code) && !PAUSE.has(event.code) && !MUTE.has(event.code)) return;
    event.preventDefault();
    if (event.repeat) return;
    downKeys.add(event.code);
    if (CONFIRM.has(event.code)) actions |= ACTION_CONFIRM;
    if (UP.has(event.code)) actions |= ACTION_JUMP;
    if (PAUSE.has(event.code)) actions |= ACTION_PAUSE;
    if (MUTE.has(event.code)) actions |= ACTION_MUTE;
  });

  window.addEventListener('keyup', (event) => {
    downKeys.delete(event.code);
  });

  window.addEventListener('blur', () => {
    downKeys.clear();
    pointer.down = false;
  });

  target.addEventListener('pointerdown', (event) => {
    const at = toField(event);
    pointer.x = at.x;
    pointer.y = at.y;
    pointer.down = true;
    click = { x: at.x, y: at.y };
    actions |= ACTION_CONFIRM;
    if (at.y < FIELD.height * 0.62) {
      actions |= ACTION_JUMP;
      mouseJumpUntil = performance.now() + 140;
    }
    event.preventDefault();
  });

  target.addEventListener('pointermove', (event) => {
    const at = toField(event);
    pointer.x = at.x;
    pointer.y = at.y;
  });

  window.addEventListener('pointerup', () => {
    pointer.down = false;
  });

  const any = (set) => {
    for (const code of set) if (downKeys.has(code)) return true;
    return false;
  };

  return {
    left() { return any(LEFT); },
    right() { return any(RIGHT); },
    up() { return any(UP) || performance.now() < mouseJumpUntil; },
    down() { return any(DOWN) || (pointer.down && pointer.y >= FIELD.height * 0.62); },
    pointer() { return pointer; },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    clear() {
      downKeys.clear();
      actions = 0;
      click = null;
      pointer.down = false;
    },
  };
}
