// main.ts — Sunpatch Garden's hand-in program (Node 22, stdlib only).
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with buildDossier from
// vendor/makefun-game.ts. Every path is resolved from import.meta.url, never
// from the working directory: the grader runs this with cwd /, not the repo
// root. The output directory itself is never removed; files inside it are
// written deterministically, so two runs write the same bytes.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });

// Copy in a fixed order so the bytes are deterministic run to run.
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true, dereference: false });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true, dereference: false });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
