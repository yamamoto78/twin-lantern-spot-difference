// Twin Lanterns — a spot-the-difference game.
//
// Two near-identical lantern-lit scenes sit side by side. Each of the six
// scenes hides exactly eight differences: a colour that changed, a prop that
// vanished, a light that moved. Click a spot where the pair disagrees to
// mark it; find all eight to clear the scene and move on to the next pair.
// Wrong clicks cost time, so look carefully before you tap.
//
// Playing it locally:
//   Serve the game/ folder with any static file server and open index.html
//   in a browser, for example:
//       npx serve game
//   The game itself is plain HTML/CSS/JavaScript with no build step and no
//   network dependencies, so it also runs from a file:// URL in most
//   browsers.
//
// Building the submission bundle:
//   node main.ts
// This copies game/ and screenshots/ into the output directory (the
// MAKEFUN_OUTPUT_DIR environment variable, or /output when that is unset)
// and writes a dossier.json describing the entry next to them. Node 22 or
// newer is required; only the standard library and the vendored dossier
// builder in vendor/ are used.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The caps this bounty grades entries under. Anything larger is refused by
// the dossier builder rather than silently trimmed, so they live in one
// place here where they are easy to audit against the bounty page.
const CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

// Folders that travel with the entry, copied verbatim into the output.
const PAYLOAD_DIRS = ['game', 'screenshots'] as const;

function main(): void {
  // Everything this entry ships sits beside this file, wherever the grader
  // happens to run it from.
  const entryDir = fileURLToPath(new URL('.', import.meta.url));
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

  mkdirSync(outputDir, { recursive: true });
  for (const name of PAYLOAD_DIRS) {
    cpSync(join(entryDir, name), join(outputDir, name), { recursive: true });
  }

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(entryDir, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      // A refusal is an expected outcome (entry over a cap, missing
      // screenshots, ...), not a crash: say so plainly and exit nonzero.
      console.error(`Twin Lanterns: dossier refused — ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(
    `Twin Lanterns: copied ${PAYLOAD_DIRS.join(' and ')} to ${outputDir} ` +
      `and wrote ${dossierPath} (${dossier.byteLength} bytes).`,
  );
}

main();
