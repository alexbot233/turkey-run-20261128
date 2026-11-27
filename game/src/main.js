// Boot and the single game loop. Input is sampled every step, the world advances in fixed 1/60 s
// ticks (several in a slow frame, none in a fast one) and the renderer paints the result. Screens:
// title -> play -> paused -> caught/escaped -> play again. ?shot=start|play|end stages one static,
// seeded frame instead and never starts the loop.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CATCH_HIT, EVENT_CORN, EVENT_HIDE, EVENT_HIT, EVENT_JUMP, EVENT_LAND, EVENT_OVER_CAUGHT, EVENT_OVER_ESCAPED, EVENT_SPOT, EVENT_STAGE, EVENT_STEP } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { hitButton } from './screens.js';
import { stageShot } from './shots.js';

/** A stall longer than a quarter second (a hidden tab) is dropped rather than replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(performance.now() * 1000) >>> 0;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const ui = { hover: null };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be disabled; the score then lasts for this visit only.
  }
}

/** Draw exactly one staged frame, twice, so web fonts and the canvas are settled for Chromium. */
function runShot(mode) {
  const scene = stageShot(mode, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, ui);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    input.clear();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.play('start');
    announce('Running. Dodge the knife, jump the flames, hide in hay. The farmer is behind you.');
  }

  function endGame(outcome) {
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    screen = outcome === 'escaped' ? SCREEN_ESCAPED : SCREEN_CAUGHT;
    audio.play(outcome === 'escaped' ? 'escape' : 'caught');
    announce(outcome === 'escaped'
      ? `Escaped! Score ${world.state.score}. Press Space to run again.`
      : `Caught by the farmer. Score ${world.state.score}. Press Space to try again.`);
  }

  function handleControls() {
    const actions = input.takeActions();
    const click = input.takeClick();
    const pointer = input.pointer();
    ui.hover = hitButton(screen, pointer.x, pointer.y);

    if (actions & ACTION_MUTE) {
      audio.setMuted(!audio.isMuted());
      announce(audio.isMuted() ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused. Press P or Escape to resume.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Running again.');
      }
    }
    const deciding = Boolean(actions & ACTION_CONFIRM) || click !== null;
    if (!deciding) return;
    if (screen === SCREEN_TITLE || screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
      audio.play('click');
      startGame();
    } else if (screen === SCREEN_PAUSED) {
      audio.play('click');
      screen = SCREEN_PLAY;
      announce('Running again.');
    }
  }

  function control() {
    return {
      left: input.left(),
      right: input.right(),
      up: input.up(),
      down: input.down(),
    };
  }

  function react(events) {
    if (events & EVENT_JUMP) audio.play('jump');
    if (events & EVENT_LAND) audio.play('land');
    if (events & EVENT_CORN) audio.play('corn');
    if (events & EVENT_STEP) audio.play('step');
    if (events & EVENT_HIDE) {
      audio.play('hide');
      announce('Hidden in the hay. The farmer is searching.');
    }
    if (events & EVENT_SPOT) {
      audio.play('spot');
      announce('Spotted! The farmer is closing in.');
    }
    if (events & EVENT_HIT) {
      audio.play('hit');
      announce(`Hit! ${world.state.lives} lives left.`);
    }
    if (events & EVENT_CATCH_HIT) audio.play('swish');
    if (events & EVENT_STAGE) {
      audio.play('stage');
      announce(`Stage clear. Now in the ${world.state.stage === 1 ? 'barn' : 'kitchen'}.`);
    }
    if (events & EVENT_OVER_CAUGHT) endGame('caught');
    else if (events & EVENT_OVER_ESCAPED) endGame('escaped');
  }

  function step() {
    const events = world.step(STEP, control());
    react(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleControls();
    if (screen === SCREEN_TITLE) {
      while (accumulator >= STEP) {
        world.step(STEP, { left: false, right: false, up: false, down: false }, { harmless: true });
        accumulator -= STEP;
      }
    } else if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
      if (screen !== SCREEN_PLAY) accumulator = 0;
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, ui);
  }

  // A pointer or key is the gesture browsers require before WebAudio will make a sound.
  window.addEventListener('keydown', () => audio.unlock());
  canvas.addEventListener('pointerdown', () => audio.unlock());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused while the tab was hidden.');
    }
  });

  announce('Gobble Run. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shotMode) runShot(shotMode);
else runGame();
