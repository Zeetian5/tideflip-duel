// main.ts — Tideflip Duel hand-in for make.fun best-card-game-20261218-0000.
// First enforce the screenshot gate by measuring every image ourselves
// (3-4 shots, long side <= 1280, short side >= 480, each <= 256 KiB),
// then copy game/ + screenshots/ to the output dir and write dossier.json
// with the vendored buildDossier.
import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Read pixel dimensions straight from PNG IHDR or the JPEG SOF marker.
function measure(buf: Buffer): { w: number; h: number } | null {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let pos = 2;
    while (pos + 9 < buf.length) {
      if (buf[pos] !== 0xff) { pos++; continue; }
      const marker = buf[pos + 1];
      const segLen = buf.readUInt16BE(pos + 2);
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) return { h: buf.readUInt16BE(pos + 5), w: buf.readUInt16BE(pos + 7) };
      pos += 2 + segLen;
    }
  }
  return null;
}

const shotsDir = join(root, 'screenshots');
const shotNames = readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
const gateProblems: string[] = [];
if (shotNames.length < 3 || shotNames.length > 4) {
  gateProblems.push(`screenshots count ${shotNames.length}, need 3-4`);
}
for (const name of shotNames) {
  const bytes = statSync(join(shotsDir, name)).size;
  const dims = measure(readFileSync(join(shotsDir, name)));
  if (bytes > 262144) gateProblems.push(`${name}: ${bytes} bytes over 262144`);
  if (!dims) { gateProblems.push(`${name}: dimensions unreadable`); continue; }
  if (Math.max(dims.w, dims.h) > 1280) gateProblems.push(`${name}: long side ${Math.max(dims.w, dims.h)} over 1280`);
  if (Math.min(dims.w, dims.h) < 480) gateProblems.push(`${name}: short side ${Math.min(dims.w, dims.h)} under 480`);
  console.log(`shot ${name}: ${dims.w}x${dims.h}, ${bytes} bytes`);
}
if (gateProblems.length > 0) {
  console.error('screenshot gate failed:\n' + gateProblems.join('\n'));
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written: ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) { console.error(err.message); process.exit(1); }
  throw err;
}
console.log('Tideflip Duel handed in: trump rotates every trick.');
