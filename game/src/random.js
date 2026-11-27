// A tiny seeded generator (mulberry32). A seed names one exact course and one exact screenshot
// frame: no Date.now, no Math.random and no network state ever reach the simulation.
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Repeatable pseudo-noise from a pair of numbers, for scenery that wobbles without being random. */
export function wave(a, b) {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
