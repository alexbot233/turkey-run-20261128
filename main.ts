// Gobble Run's hand-in program (Node 22, standard library only). The playable entry is game/:
// static HTML and ES modules that open offline in a desktop browser. This program copies game/
// and screenshots/ to the output directory, then writes dossier.json exactly as the scorer's own
// copy of vendor/makefun-game.ts writes it. No build step, no dependency install, no network.
// Locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts && node serve.ts
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameSource = join(here, 'game');
const shotSource = join(here, 'screenshots');

if (!existsSync(join(gameSource, 'index.html'))) {
  throw new Error('game/index.html is missing: a browser game needs its page at the root of game/');
}
// shots.json describes the seeded frames the screenshot pipeline renders; it travels with the
// repository rather than with game/, but checking it here catches a broken hand-in early.
const shotPlan = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
if (!Array.isArray(shotPlan) || shotPlan.length === 0 || shotPlan.length > 4) {
  throw new Error('shots.json must list three or four screenshot modes');
}

mkdirSync(out, { recursive: true });
cpSync(gameSource, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotSource)) cpSync(shotSource, join(out, 'screenshots'), { recursive: true });

// The scorer's reference/gate.json caps. Only text_max_bytes changes dossier bytes; the others
// make this program refuse what the scorer would refuse. game/ shares /output's 1000-entry cap
// with screenshots/ and dossier.json, hence 993 rather than 1000 game entries.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Gobble Run handed in: ${shotPlan.length} shot modes, ${dossier.byteLength} dossier bytes -> ${out}`);
