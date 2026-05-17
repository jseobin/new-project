import { readFile } from "node:fs/promises";

const requiredFiles = [
  "index.html",
  "src/main.js",
  "src/app/app-state.js",
  "src/app/render.js",
  "src/simulation/game.js",
  "scripts/benchmark-simulation.mjs",
];

for (const file of requiredFiles) {
  await readFile(file, "utf8");
}

console.log(`Build check read ${requiredFiles.length} required files.`);
