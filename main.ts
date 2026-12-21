// Harbour Ring Flight hand-in for the flight-game bounty.
//
// The playable game is game/index.html: a chase-view prop
// plane over a harbour city at golden hour. Thread eight
// gold rings in order, then put her down on the lit runway
// before the fuel gauge runs dry. Altitude, airspeed and
// heading stay lit on the HUD as round dials, with a
// compass strip across the top and a ring counter.
//
// This entrypoint does no flying. It stages the hand-in
// for the judge: copy game/ and screenshots/ into the
// output directory, then ask the vendored make.fun helper
// to summarise the tree as dossier.json. Keeping staging
// separate from play means the page a person opens in a
// browser is byte-for-byte the page the judge outlines.
//
// Run it by hand with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Revision pass Dec 21: screenshots re-rendered after the
// HUD dial labels were checked; staging unchanged.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps mirror the dossier limits the bounty publishes:
// four screenshots at most, a bounded text outline, and
// a game tree that stays a static site, not an archive.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stage(source: string, target: string): boolean {
  if (!existsSync(source)) return false;
  cpSync(source, target, { recursive: true });
  return true;
}

mkdirSync(outputDir, { recursive: true });
const stagedGame = stage(join(rootDir, "game"), join(outputDir, "game"));
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
const stagedShots = stage(
  join(rootDir, "screenshots"),
  join(outputDir, "screenshots"),
);

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), JSON.stringify(dossier));
  console.log(
    `Harbour Ring Flight staged: game=${stagedGame} ` +
      `screenshots=${stagedShots} dossier written.`,
  );
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`dossier refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
