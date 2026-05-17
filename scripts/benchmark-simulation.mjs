import { performance } from "node:perf_hooks";

import {
  advanceHours,
  buildFacility,
  createInitialState,
  generateReport,
  loadGame,
  saveGame,
  setPaused,
} from "../src/simulation/game.js";

let state = createInitialState();
state = buildFacility(state, "diesel-generator");
state = buildFacility(state, "water-plant");
state = buildFacility(state, "emergency-clinic");
state = setPaused(state, false);

const start = performance.now();

for (let i = 0; i < 1_000; i += 1) {
  state = advanceHours(state, 1);
  if (state.events.activeEventId) {
    break;
  }
}

for (let i = 0; i < 365; i += 1) {
  generateReport(state);
}

for (let i = 0; i < 100; i += 1) {
  state = loadGame(saveGame(state));
}

const durationMs = performance.now() - start;
console.log(JSON.stringify({
  benchmark: "mapo-simulation-loop",
  durationMs: Math.round(durationMs * 1000) / 1000,
  day: state.time.day,
  reports: state.reports.length,
}));
