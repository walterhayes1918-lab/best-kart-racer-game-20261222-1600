// BOOST OR FIX entry: hand game/ + screenshots/ to the output directory
// and let the vendored kit library write the dossier the judge reads.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(out, { recursive: true });
// Clear only the entries inside the output dir, never the dir itself.
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
for (const part of ['game', 'screenshots']) {
  if (!existsSync(part)) throw new Error(`missing ${part}/ next to main.ts`);
  cpSync(part, join(out, part), { recursive: true });
}
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`BOOST OR FIX dossier.json ${dossier.length} bytes -> ${out}`);
