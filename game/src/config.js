// One place for every tuning number, stage definition and colour. Coordinates are a fixed
// 1280x720 logical field; render.js scales that field to the browser window, so no rule here
// depends on the window's size. The course always advances left to right: FARMYARD -> BARN ->
// KITCHEN, then the turkey is free.
export const FIELD = { width: 1280, height: 720, groundY: 602, hudBottom: 104 };

/** The simulation's fixed step: 60 identical updates a second, whatever the display's refresh rate. */
export const STEP = 1 / 60;

export const LIVES = 3;

export const PLAYER = {
  width: 96,
  standHeight: 94,
  duckHeight: 48,
  screenXMin: 116,
  screenXMax: 780,
  steerSpeed: 310,
  sprintBonus: 100,
  slowPenalty: 96,
  jumpVelocity: -660,
  gravity: 2000,
  invulnerable: 1.35,
  stumbleTime: 0.5,
  hideTime: 1.15,
  staminaDrain: 0.29,
  staminaRecover: 0.22,
  cornStamina: 0.2,
};

export const FARMER = {
  startGap: 440,
  resetGap: 460,
  cornerGap: 132,
  catchGap: 66,
  lungeEvery: 4.3,
  lungeTime: 0.8,
  lungeSpeed: 82,
  chaseSpeed: 18,
  cornerSpeed: 34,
  searchSlow: 150,
  spotTime: 1.1,
};

/**
 * Each stage is a complete little chase with its own scenery, speed, spacing and hazards.
 * `kinds` is drawn from with a seeded random generator, so every seed gives a new but repeatable
 * course. Distances are logicial pixels; the HUD divides them by 10 to show metres.
 */
export const STAGES = [
  {
    key: 'farmyard', name: 'FARMYARD', banner: 'THE GREAT ESCAPE BEGINS',
    length: 1500, speed: 208, farmerSpeed: 220, gapMin: 250, gapVar: 130,
    kinds: ['fence', 'hay', 'fence', 'hay', 'fence'],
  },
  {
    key: 'barn', name: 'BARN', banner: 'THROUGH THE OLD BARN',
    length: 1700, speed: 232, farmerSpeed: 246, gapMin: 218, gapVar: 110,
    kinds: ['fence', 'knife', 'hay', 'knife', 'fence'],
  },
  {
    key: 'kitchen', name: 'KITCHEN', banner: 'DINNER IS SERVED — RUN!',
    length: 1900, speed: 254, farmerSpeed: 272, gapMin: 182, gapVar: 96,
    kinds: ['flame', 'knife', 'flame', 'knife', 'fence'],
  },
];

export const TOTAL_DISTANCE = STAGES.reduce((sum, stage) => sum + stage.length, 0);

export const SCORE = {
  distanceUnit: 10,
  corn: 45,
  stageClear: 250,
  escape: 600,
  lifeBonus: 300,
};

/** Fixed-size pools: the game allocates no objects during play. */
export const POOL_SIZE = 72;
export const FLOATER_COUNT = 18;

/** The coherent Thanksgiving palette: harvest gold, leaves, brown earth, warm kitchen light. */
export const PALETTE = {
  backdrop: '#241525',
  ink: '#2d1a14',
  skyTop: '#e98a52',
  skyMid: '#f6b866',
  skyLow: '#ffe1a0',
  sun: '#fff5cf',
  hillFar: '#d48658',
  hillMid: '#b96648',
  hillNear: '#8f603c',
  grass: '#8a9a4c',
  grassDark: '#657636',
  earth: '#a2653e',
  earthDark: '#76452d',
  wood: '#9c5b34',
  woodDark: '#60371f',
  woodLight: '#c5854b',
  straw: '#f2c65d',
  strawDark: '#c9943f',
  corn: '#ffd75e',
  cornDark: '#e0a63a',
  turkey: '#b9693d',
  turkeyDark: '#7c4027',
  tailAmber: '#d98a41',
  tailGold: '#f0bc67',
  tailRust: '#a45632',
  wattle: '#df4c43',
  beak: '#f4a541',
  sneaker: '#fbf1df',
  sneakerTrim: '#d84a40',
  headband: '#c8423b',
  farmerShirt: '#c75b3f',
  farmerCheck: '#f0d8b3',
  denim: '#42678a',
  denimDark: '#2b4765',
  skin: '#f1c59a',
  hat: '#e2b45e',
  hatBand: '#7b4a2c',
  steel: '#e3e9e8',
  steelDark: '#8fa2a6',
  flameGold: '#ffe17a',
  flameOrange: '#f48632',
  flameRed: '#d93e30',
  panel: '#301d22',
  panelEdge: '#c98b4c',
  cream: '#fff3d9',
  muted: '#e8c9a1',
  red: '#e85449',
  green: '#8bc473',
  shadow: 'rgba(45, 26, 20, 0.24)',
};

/** System fonts only: no file, no download. */
export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const HEADLINE_FONT = '"Arial Black", "Trebuchet MS", system-ui, sans-serif';

/** Where this browser keeps the best escape; private windows simply lose it. */
export const BEST_KEY = 'gobble-run.best.v1';
