// Night Ferry — Dusk Courier entry point (Node 22, standard library only).
// Copies the static game/ folder and screenshots/ beside this file into
// MAKEFUN_OUTPUT_DIR (or /output in the grader) and writes dossier.json
// with the vendored make.fun library, byte-identical on every run.
// The game itself is fully static: numbered rings, a lighthouse parcel
// drop with a wind-drift guide, throttle-linked fuel burn and a crosswind
// night landing, all rendered on Canvas 2D with zero network requests.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps: DossierCaps = {
text_max_bytes: 163840,
screenshots: { max: 4, max_bytes: 262144 },
game_max_files: 993,
game_max_bytes: 50331648,
game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
if (!existsSync(join(here, "game", "index.html"))) {
throw new Error("game/index.html is missing beside main.ts; run from the entry repository root");
}
if (!existsSync(join(here, "vendor", "makefun-game.ts"))) {
throw new Error("vendor/makefun-game.ts is missing beside main.ts; the dossier builder ships with the entry");
}
mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}
}

function writeDossier(): void {
const bytes = buildDossier(out, caps);
writeFileSync(join(out, "dossier.json"), bytes);
console.log("Night Ferry dossier written: " + bytes.length + " bytes -> " + join(out, "dossier.json"));
}

try {
copyEntryTree();
writeDossier();
} catch (err) {
if (err instanceof DossierError) {
console.error("dossier refused: " + err.message);
process.exitCode = 1;
} else {
throw err;
}
}
