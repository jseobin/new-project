import test from "node:test";
import assert from "node:assert/strict";

import {
  applyPolicy,
  advanceHours,
  buildFacility,
  chooseEventOption,
  createInitialState,
  generateReport,
  loadGame,
  saveGame,
  setPaused,
  setSpeed,
} from "../../src/simulation/game.js";

test("time controls advance day and hour while respecting pause", () => {
  let state = createInitialState();

  assert.equal(state.time.day, 1);
  assert.equal(state.time.hour, 8);

  state = advanceHours(state, 3);
  assert.equal(state.time.hour, 8);
  assert.equal(state.time.day, 1);

  state = setPaused(state, false);
  state = setSpeed(state, 2);
  state = advanceHours(state, 20);

  assert.equal(state.time.day, 2);
  assert.equal(state.time.hour, 4);
  assert.equal(state.time.speed, 2);
});

test("resource tick records daily deltas and water shortage risk", () => {
  let state = createInitialState({
    resources: {
      water: { stock: 5, capacity: 400, producedPerDay: 100, consumedPerDay: 120 },
    },
  });

  state = setPaused(state, false);
  state = advanceHours(state, 24);

  assert.equal(state.resources.water.stock, 0);
  assert.equal(state.resources.water.lastDelta, -20);
  assert.equal(state.risks.disease, 1);
  assert.match(state.log.at(-1).message, /water shortage/i);
});

test("building facilities updates workers, power, and facility efficiency", () => {
  let state = createInitialState();

  state = buildFacility(state, "emergency-clinic");
  state = buildFacility(state, "water-plant");
  state = setPaused(state, false);
  state = advanceHours(state, 1);

  assert.equal(state.facilities.find((facility) => facility.id === "emergency-clinic-1").powered, false);
  assert.equal(state.facilities.find((facility) => facility.id === "emergency-clinic-1").efficiency, 0);

  state = buildFacility(state, "diesel-generator");
  state = advanceHours(state, 1);

  assert.equal(state.facilities.find((facility) => facility.id === "emergency-clinic-1").powered, true);
  assert.equal(state.facilities.find((facility) => facility.id === "emergency-clinic-1").efficiency, 1);
  assert.equal(state.population.medics.assigned, 2);
  assert.equal(state.population.technicians.assigned, 3);
});

test("worker-first rationing changes productivity, dissatisfaction, cooldown, and report causes", () => {
  let state = createInitialState();

  state = applyPolicy(state, "worker-first-rationing");
  state = setPaused(state, false);
  state = advanceHours(state, 72);
  const report = generateReport(state);

  assert.equal(state.policies.active.rationing, "worker-first-rationing");
  assert.equal(state.modifiers.productivity, 1.15);
  assert.equal(state.population.citizens.dissatisfaction, 8);
  assert.equal(state.policies.cooldowns.rationing, 0);
  assert.ok(report.topProblems.some((problem) => /rationing/i.test(problem.cause)));
});

test("first blackout event pauses time and applies visible choice effects", () => {
  let state = createInitialState();
  state = buildFacility(state, "water-plant");
  state = buildFacility(state, "emergency-clinic");
  state = setPaused(state, false);
  state = advanceHours(state, 1);

  assert.equal(state.events.activeEventId, "first-blackout");
  assert.equal(state.time.paused, true);

  state = chooseEventOption(state, "first-blackout", "water-priority");

  assert.equal(state.events.activeEventId, null);
  assert.equal(state.events.choices["first-blackout"], "water-priority");
  assert.ok(state.log.some((entry) => /water priority/i.test(entry.message)));
  assert.ok(state.resources.trust.stock < 50);
});

test("reports retain resolved event effects after the event choice", () => {
  let state = createInitialState();
  state = buildFacility(state, "water-plant");
  state = buildFacility(state, "emergency-clinic");
  state = setPaused(state, false);
  state = advanceHours(state, 1);
  state = chooseEventOption(state, "first-blackout", "water-priority");

  const report = generateReport(state);

  assert.ok(report.eventEffects.some((effect) => /water priority/i.test(effect)));
  assert.ok(report.topProblems.some((problem) => /first blackout/i.test(problem.cause)));
});

test("core facility effects apply to capacity, disease, and crime risk", () => {
  let state = createInitialState({
    populationCapacity: 420,
    risks: { disease: 3, crime: 2, death: 0 },
  });

  state = buildFacility(state, "temporary-housing");
  assert.equal(state.populationCapacity, 500);

  state = buildFacility(state, "diesel-generator");
  state = buildFacility(state, "emergency-clinic");
  state = buildFacility(state, "security-post");
  state = setPaused(state, false);
  state = advanceHours(state, 24);

  assert.equal(state.risks.disease, 2);
  assert.equal(state.risks.crime, 1);
  assert.equal(state.modifiers.fear, 1);
});

test("save and load round trips the full Mapo state", () => {
  let state = createInitialState();
  state = buildFacility(state, "diesel-generator");
  state = applyPolicy(state, "equal-rationing");
  state = setPaused(state, false);
  state = advanceHours(state, 26);

  const saved = saveGame(state);
  const loaded = loadGame(saved);

  assert.deepEqual(loaded, state);
  assert.equal(loaded.time.day, 2);
  assert.equal(loaded.policies.active.rationing, "equal-rationing");
  assert.equal(loaded.facilities.length, 1);
});
