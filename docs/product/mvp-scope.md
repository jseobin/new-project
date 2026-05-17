# MVP Scope

The source documents describe a full commercial MVP for Steam. This repository should start with a smaller software MVP that validates the loop before expanding toward the commercial target.

## Source Commercial MVP

The GDD minimum launch scope is:

- Campaign with 4 chapters and at least 4 endings.
- 7 districts.
- 30+ facilities.
- 35+ policies.
- 8 resources.
- 7 resident groups.
- 4 factions.
- 120+ events, including 30+ chained events.
- 30+ achievements.
- Steam Cloud.
- Korean and English text.
- Demo with the Mapo 30-day scenario and wishlist CTA.

This is not a reasonable first implementation slice for the current repository.

## Proposed Repository MVP

Build a Mapo-focused vertical-slice prototype with a deterministic simulation and a minimal static UI.

### Player Promise For Repository MVP

The player can recover Mapo for the first 10-30 days by reading resource shortages, building essential facilities, choosing basic policies, responding to the first blackout/refugee crises, and saving/loading progress.

### Included Scope

- One district: Mapo temporary base.
- Core time loop: pause, 1x/2x/4x, day/hour tick, event auto-pause.
- Core resources: food, water, power, construction materials, trust.
- Optional tracked resources if cheap in data model: medical supplies and fuel.
- Core facilities: temporary housing, water plant, diesel generator, ration station, emergency clinic, security post.
- Basic worker groups: citizens, technicians, medical staff, guards, refugees.
- Basic policies: equal rationing, worker-first rationing, citizen patrol, armed guards, voluntary screening.
- First crisis event: blackout.
- Second crisis event if first loop is stable: 200 refugees arrive.
- Situation-room report with resource deltas, top problems, and recommendations.
- Minimal city map/dashboard with layer-like filters for power, water, health, dissatisfaction.
- Save/load for the complete prototype state.
- Harness-aware verification and benchmark records.

### Excluded From Repository MVP

- Full 7-district campaign.
- Full 30+ facilities and 35+ policies.
- Full faction negotiation UI.
- Research tree.
- Ending/charter screen.
- Steam SDK, achievements, Steam Cloud, build branches, and Store review.
- Localization pipeline beyond making strings data-driven.
- High-fidelity isometric art, 3D rendering, audio, and animation.
- Workshop/modding.

## Non-MVP Later Scope

### Alpha Expansion

- Seongsu and Yeouido districts.
- Resource quality for food/water.
- Priority power allocation.
- Policy conflict/synergy rules.
- Chained events.
- Faction reputation and simplified negotiation.

### Beta Expansion

- Difficulty presets and custom sliders.
- More districts, policies, buildings, and crisis chains.
- Demo and playtest packaging.
- Content review and balance tooling.

### Release Candidate Expansion

- Achievements.
- Steam Cloud.
- Store/build review readiness.
- Localization QA.
- Long-save stability and migration.

## First Implementation Milestone

Milestone name: Mapo 10-Day Loop.

Goal: prove that the player can run 10 in-game days, understand why values changed, recover from at least one shortage, and save/load without state loss.

Included:

- Static app shell.
- Deterministic simulation model.
- Mapo initial state fixture.
- Time tick, resources, facilities, workers, policies, first event, report generation.
- Minimal UI for observing and taking actions.
- Node built-in tests for all simulation modules.
- Benchmark script for repeated tick/report/save operations.

Exit criteria:

- `./scripts/smoke-test.sh` passes.
- `./scripts/verify.sh` runs smoke plus application tests after app scaffold exists.
- `./scripts/benchmark.sh` writes a benchmark record, not only a skipped record, after benchmark script exists.
- A user can complete 10 days without terminal interaction.
- Reports explain at least water shortage, power shortage, policy dissatisfaction, and event effects.
- Save/load restores day/hour, resources, buildings, policies, population, event state, and report history.

## Testing Strategy For MVP

- Use TDD for every simulation behavior.
- Keep first tests independent of the browser UI.
- Use `node:test` and `assert/strict` to avoid dependencies.
- Add browser-level checks only after the static UI exists.
- Treat each source acceptance criterion as a testable behavior, not a manual checklist only.

Initial test areas:

- Time tick advances hour/day and respects pause.
- Resource deltas apply per day and respect capacity.
- Water shortage over threshold produces disease risk log.
- Unpowered clinic has zero or emergency-mode efficiency.
- Worker-first rationing increases productivity and dissatisfaction.
- First blackout triggers when demand exceeds supply.
- Save/load round-trips full state.

## Benchmark Strategy For MVP

- Baseline before app implementation can be a skipped benchmark record because no app benchmark exists.
- Once simulation exists, benchmark repeated deterministic operations:
  - 1,000 hourly ticks on a Mapo state.
  - 365 daily summaries on a larger synthetic state.
  - 100 save serialize/deserialize cycles.
- Use the same `BENCHMARK_CMD` for baseline and candidate in performance PRs.
- Record benchmark JSONL output under the existing `benchmark-results` directory.

## Scope Guardrails

- Do not add a UI framework unless the first static UI proves insufficient.
- Do not add install-time dependencies before an approved architecture decision.
- Do not start Steam SDK integration before local save/load and achievements are stable as domain concepts.
- Do not expand content volume until the report system explains causes clearly.
- Keep application optimizations separate from harness-only changes unless a PR explicitly scopes both.

## Unresolved MVP Questions

- Should the first repository MVP run entirely in the browser, entirely in Node CLI, or both?
- Should Mapo target 10 days first, then 30 days, or go directly to 30 days?
- Should the UI be English, Korean, or bilingual for the first prototype?
- Should save/load be browser-local only for the prototype, or include export/import JSON files?
- What level of district map fidelity is acceptable for stakeholder review?
