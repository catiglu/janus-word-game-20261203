// JANUS entry hand-in: copies the game and its screenshots into the dossier
// output directory, then asks make.fun's library to write dossier.json there.
// Runs with `node main.ts` on Node 22 (erasable TypeScript, no build step).
import { mkdirSync, cpSync, existsSync, writeFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const REPO_ROOT = import.meta.dirname ?? ".";
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// The caps the bounty's gate scorer enforces; buildDossier refuses anything looser.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

function place(name: string): void {
  const src = join(REPO_ROOT, name);
  if (!existsSync(src)) throw new Error(`main.ts: ${name}/ is missing from the repository`);
  const dest = join(OUT, name);
  cpSync(src, dest, { recursive: true, force: true });
  const bytes = totalBytes(dest);
  console.log(`main.ts: copied ${name}/ (${bytes} bytes) to ${dest}`);
}

function totalBytes(dir: string): number {
  let sum = 0;
  for (const entry of walk(dir)) sum += entry.size;
  return sum;
}

function* walk(dir: string): Generator<{ path: string; size: number }> {
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p = join(current, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile()) yield { path: p, size: statSync(p).size };
    }
  }
}

import { readdirSync } from "node:fs";

mkdirSync(OUT, { recursive: true });
place("game");
place("screenshots");

const dossier = buildDossier(OUT, CAPS);
writeFileSync(join(OUT, "dossier.json"), dossier);
console.log(`main.ts: wrote ${OUT}/dossier.json (${dossier.byteLength} bytes)`);
