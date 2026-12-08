// Hand in SOL Y SOMBRA: copy game + screenshots, write the dossier.
import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
const root = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(output, { recursive: true });
function copyTree(name: string): void {
  cpSync(join(root, name), join(output, name), { recursive: true });
}
function makeReadable(path: string): void {
  const info = statSync(path);
  if (info.isDirectory()) {
    chmodSync(path, 0o755);
    for (const entry of readdirSync(path).sort()) makeReadable(join(path, entry));
  } else {
    chmodSync(path, 0o644);
  }
}
copyTree("game");
copyTree("screenshots");
const dossier = buildDossier(root, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(output, "dossier.json"), dossier);
for (const entry of readdirSync(output).sort()) makeReadable(join(output, entry));
console.log("SOL Y SOMBRA 11v11 dossier bytes: " + dossier.length);
