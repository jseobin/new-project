# Seoul Reconstruction Agency Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking after approval.

**Goal:** Build a minimal, testable Mapo vertical-slice prototype from the GDD and backlog without weakening the existing performance harness.

**Architecture:** Use dependency-free Node ESM modules for simulation logic and a static browser UI for the first playable surface. Keep content data separate from simulation rules, and keep the UI as a thin renderer over tested state transitions.

**Tech Stack:** Node ESM, browser HTML/CSS/JS, Node built-in `node:test`, existing POSIX harness scripts, JSON/JS fixture data, no runtime dependencies for the first milestone.

---

## Current Repository Context

The checked repository currently contains the performance harness and source documents only:

- `AGENTS.md`
- `scripts/smoke-test.sh`
- `scripts/verify.sh`
- `scripts/benchmark.sh`
- `docs/performance/*`
- `docs/source/*`

No application files or package manifest are tracked yet. The user context says to prefer a minimal Node ESM path with no dependencies, so the implementation should start there.

## Recommended Approach

Use a static single-page app plus pure ESM simulation modules.

Why this approach:

- It matches the current minimal repository state.
- It avoids dependency installation and keeps verification simple.
- It lets core gameplay be tested in Node without a browser.
- It supports a visible prototype without committing to Unity/Unreal too early.
- It can later export data and formulas to a game engine if production moves outside this repo.

Do not start with Unity, Unreal, React, Vite, Canvas-heavy rendering, or Steam SDK integration unless the user approves a wider scope.

## Proposed Folder Structure

Create these files only after approval to implement features:

```text
package.json
index.html
src/
  main.js
  app/
    app-state.js
    actions.js
    render.js
    navigation.js
  data/
    buildings.js
    districts.js
    events.js
    policies.js
    populations.js
    resources.js
    scenario-mapo.js
  simulation/
    buildings.js
    events.js
    grid.js
    policies.js
    population.js
    reports.js
    resources.js
    save-load.js
    time.js
    tick.js
  ui/
    city-map.js
    construction-panel.js
    district-detail.js
    event-modal.js
    hud.js
    policy-panel.js
    report-panel.js
styles/
  base.css
  layout.css
  components.css
test/
  fixtures/
    mapo-state.js
  simulation/
    events.test.js
    grid.test.js
    policies.test.js
    population.test.js
    reports.test.js
    resources.test.js
    save-load.test.js
    time.test.js
scripts/
  benchmark-simulation.mjs
```

The existing harness files stay in place and must not be removed or weakened.

## Main Modules

| Module | Responsibility | Depends on |
| --- | --- | --- |
| `simulation/time.js` | Pause, speed, hour/day advancement, day boundary | None |
| `simulation/resources.js` | Stock, capacity, production, consumption, shortage logs | Resource definitions |
| `simulation/grid.js` | Facility power demand/supply and connected/unpowered state | Buildings, district connections |
| `simulation/buildings.js` | Build/repair, worker slots, upkeep, outputs, efficiency | Building definitions, population, grid |
| `simulation/population.js` | Group counts, health, morale, death causes, worker assignment | Population definitions, resource status |
| `simulation/policies.js` | Activate policies, cooldowns, modifiers, forecast effects | Policy definitions, state |
| `simulation/events.js` | Trigger checks, choices, delayed effects, event auto-pause | Event definitions, state |
| `simulation/reports.js` | Daily/weekly summaries, top problems, recommendations | Logs and current state |
| `simulation/save-load.js` | Versioned serialize/deserialize and checksum | Whole game state |
| `simulation/tick.js` | Orchestrates an hour/day update in deterministic order | All simulation modules |
| `app/actions.js` | Converts UI actions into simulation updates | Simulation API |
| `app/render.js` | Renders current state into panels | UI components |

## Data Model

Use JS objects exported from ESM files for the first milestone. They should be serializable to JSON.

Core state shape:

```js
{
  version: 1,
  campaignId: "mapo-prototype",
  difficulty: "normal",
  time: { day: 1, hour: 8, speed: 0, paused: true, pauseReason: "start" },
  resources: {
    food: { stock: 300, capacity: 500, quality: 1, producedPerDay: 0, consumedPerDay: 0 },
    water: { stock: 180, capacity: 400, quality: 1, producedPerDay: 0, consumedPerDay: 0 },
    power: { stock: 0, capacity: 0, quality: 1, producedPerDay: 0, consumedPerDay: 0 },
    materials: { stock: 160, capacity: 300, quality: 1, producedPerDay: 0, consumedPerDay: 0 },
    trust: { stock: 50, capacity: 100, quality: 1, producedPerDay: 0, consumedPerDay: 0 }
  },
  districts: {
    mapo: { unlocked: true, stability: 35, pollution: 20, buildings: [], connections: [] }
  },
  population: {
    citizens: { count: 420, morale: 45, health: 70, assigned: 0 },
    technicians: { count: 18, morale: 50, health: 75, assigned: 0 },
    medics: { count: 8, morale: 50, health: 80, assigned: 0 },
    guards: { count: 12, morale: 50, health: 75, assigned: 0 },
    refugees: { count: 0, morale: 40, health: 60, assigned: 0 }
  },
  policies: { active: [], cooldowns: {}, tendency: { democratic: 0, control: 0, ecological: 0, technocratic: 0 } },
  events: { seen: [], pending: [], activeEventId: null, choices: {} },
  reports: [],
  log: []
}
```

The exact initial numbers can be adjusted during implementation, but the shape should stay explicit and versioned.

## Routing And Navigation Plan

Use a single-page state-driven UI, not a router.

- `main-menu`: new game, load, and an options entry that opens disabled settings with a "not available in this prototype" state.
- `city`: primary city map/dashboard.
- `district`: Mapo detail panel.
- `construction`: construction panel modal/side panel.
- `policy`: policy panel modal/side panel.
- `report`: situation-room report panel.
- `event`: event modal that pauses time.

Navigation can be represented by `appState.view` and `appState.selectedDistrictId`.

## Implementation Phases

### Phase 0: Approval Gate

- [x] Inspect source documents.
- [x] Create derived product docs.
- [ ] Wait for approval before feature implementation.

### Phase 1: Scaffold And Harness Integration

- [ ] Create `package.json` with ESM mode and scripts: `test`, `benchmark`, and a local static serve command only if needed.
- [ ] Add `index.html`, CSS, and source/test folders.
- [ ] Run `./scripts/smoke-test.sh`.
- [ ] Run `VERIFY_CMD="npm test" ./scripts/verify.sh` or let `./scripts/verify.sh` auto-detect once `package.json` exists.
- [ ] Run `BENCHMARK_CMD="npm run benchmark" ./scripts/benchmark.sh` after benchmark script exists.

### Phase 2: TDD Simulation Core

- [ ] Write failing tests for time progression.
- [ ] Implement `simulation/time.js`.
- [ ] Write failing tests for resource deltas and capacity.
- [ ] Implement `simulation/resources.js`.
- [ ] Write failing tests for shortage penalties.
- [ ] Implement shortage logs and disease/trust hooks.
- [ ] Write failing tests for grid connection and facility power.
- [ ] Implement `simulation/grid.js` and building efficiency hooks.

### Phase 3: TDD Decisions And Consequences

- [ ] Write failing tests for population groups, worker assignment, health, and death logs.
- [ ] Implement `simulation/population.js`.
- [ ] Write failing tests for policy activation, cooldowns, and forecasts.
- [ ] Implement `simulation/policies.js`.
- [ ] Write failing tests for first blackout trigger and choice effects.
- [ ] Implement `simulation/events.js`.
- [ ] Write failing tests for daily report top problems and recommendations.
- [ ] Implement `simulation/reports.js`.

### Phase 4: Save/Load

- [ ] Write failing tests for full-state serialization round trip.
- [ ] Implement `simulation/save-load.js` with version and checksum.
- [ ] Add browser storage adapter after core round-trip tests pass.

### Phase 5: Minimal UI

- [ ] Render HUD with food, water, power, trust, and deltas.
- [ ] Render Mapo district card and status layers.
- [ ] Render district detail with facilities, workers, and risks.
- [ ] Render construction panel for P0 facilities.
- [ ] Render policy panel with forecast effects.
- [ ] Render event modal with pause and choices.
- [ ] Render situation-room report with top problems and recommendations.

### Phase 6: Benchmark And Review

- [ ] Add `scripts/benchmark-simulation.mjs` for repeated ticks, reports, and save round trips.
- [ ] Capture baseline benchmark JSONL.
- [ ] Run smoke, verify, and benchmark.
- [ ] Review against `docs/performance/regression-review-checklist.md`.
- [ ] Request code review before merging implementation work.

## Testing Plan

Use `node:test` and `assert/strict`.

Test files:

- `test/simulation/time.test.js`: pause/speed/day boundary/event pause.
- `test/simulation/resources.test.js`: production, consumption, capacity, shortage.
- `test/simulation/grid.test.js`: disconnected facility, generator supply, clinic/water plant demand.
- `test/simulation/population.test.js`: worker assignment, morale/health changes, death causes.
- `test/simulation/policies.test.js`: equal rationing, worker-first rationing, cooldowns, forecasts.
- `test/simulation/events.test.js`: first blackout, refugee event, delayed effects.
- `test/simulation/reports.test.js`: top three problems, resource deltas, recommendations.
- `test/simulation/save-load.test.js`: round trip and checksum/version validation.

Every production behavior should follow red-green-refactor:

1. Write the failing test.
2. Run the exact test and confirm it fails for the expected missing behavior.
3. Implement the minimal code.
4. Run the exact test and confirm it passes.
5. Run the full test suite.

## Benchmark Plan

Before performance work:

```sh
./scripts/smoke-test.sh
./scripts/verify.sh
./scripts/benchmark.sh
```

After simulation benchmark exists:

```sh
BENCHMARK_CMD="npm run benchmark" ./scripts/benchmark.sh
```

Benchmark scenarios:

- Mapo 1,000 hourly ticks.
- Synthetic 10-district 365 daily summaries.
- 100 save/load round trips.

Record both baseline and candidate JSONL files for performance-sensitive changes.

## Acceptance Gate For First Milestone

The first implementation milestone is not complete until:

- All Node tests pass.
- The static UI can run locally.
- The player can advance 10 days in Mapo and resolve at least one crisis.
- The report explains value changes.
- Save/load restores full state.
- `./scripts/smoke-test.sh` passes.
- `./scripts/verify.sh` passes.
- `./scripts/benchmark.sh` writes either an app benchmark record or a justified skipped record before the benchmark script exists.

## Unresolved Architecture Questions

- Should implementation create a browser-only static prototype, or should a CLI simulation mode also be included?
- Should first benchmark target Mapo only, or include a synthetic large-city state from the start?
- Should application data be JS modules for simplicity or JSON files for easier content editing?
- Should save/load use `localStorage` first, then import/export JSON, or implement both in the first milestone?
- Should UI text begin bilingual, or should localization wait until after the Mapo loop is stable?
