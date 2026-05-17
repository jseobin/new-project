# Seoul Reconstruction Agency Requirements

Derived from:

- `docs/source/Seoul_Reconstruction_Agency_GDD_FunctionalSpec_v0.1.docx`
- `docs/source/Seoul_Reconstruction_Agency_Backlog_ContentMatrix_v0.1.xlsx`

Both source files were present and parsed successfully. The originals must remain unchanged.

## Product Overview

`Seoul Reconstruction Agency` is a single-player city reconstruction and survival management simulation for Steam PC. The player leads a temporary administrative agency rebuilding a disabled Seoul by restoring power, water, food, housing, security, medical care, logistics, public trust, and faction stability.

The product is not a clean-slate city builder. Its central promise is that a damaged city and society can be read, triaged, and brought back online through constrained decisions. Resource allocation, policies, district recovery order, and faction tradeoffs change survival rates, class tension, resident trust, and the final shape of Seoul.

## Target User Experience

The target player experience is "city-reading administration":

- Observe districts, facilities, cables, pipes, roads, resident movement, and event reports.
- Compare scarce resources, risks, resident needs, and political cost.
- Build or repair facilities and assign the right workers.
- Set policies for rationing, security, medicine, labor, media, and autonomy.
- Watch reports explain why conditions changed.
- Respond to crises such as blackouts, infection, refugee inflows, riots, and environmental storms.
- Stabilize one district, then connect the next.

The intended feeling curve is:

| Stage | Player feeling | Design mechanism |
| --- | --- | --- |
| Early 0-2h | Tension, confusion, small victories | Power, water, housing, first district recovery |
| Mid 3-15h | Expansion, dilemmas, growing control | District links, policies, factions, refugee and infection events |
| Late 15-30h | Responsibility, regime choice, major crisis | Citywide grid, transit, charter, final disaster |
| Endgame | Retry, optimize, alternate endings | Scenarios, sandbox, hard conditions, achievements |

## User Roles

### Player Role

The player is the head of the temporary reconstruction agency. The player makes operational, policy, and ethical decisions rather than directly controlling every resident.

### In-Game Population Roles

- Citizens: baseline population and public trust driver.
- Technicians: power, water, data, and repair work.
- Medical staff: clinics, quarantine, mortality reduction.
- Guards: security, patrol, enforcement, and public fear tradeoffs.
- Refugees: labor potential and immediate resource/health pressure.
- Autonomous groups: local legitimacy, cooperation, and friction.

### Faction Roles

- Citizen self-governance alliance: democratic reconstruction path, slower consensus.
- Military restoration corps: order and defense path, trust/freedom cost.
- Corporate remnants: data, capital, and efficiency pressure.
- Ecological adaptation faction: long-term sustainability and isolation tradeoffs.

### Development And QA Roles

The source spec also calls for an internal developer/balance mode with variable adjustment, forced event triggers, and logs for QA.

## Core Gameplay Loop

1. Scout districts through drones, teams, and survivor reports.
2. Judge resource shortages, risks, resident needs, and political costs.
3. Build or repair facilities and assign workers.
4. Set policies for rationing, security, medical care, labor, media, and autonomy.
5. Observe resource, satisfaction, disease, crime, and faction changes in reports.
6. Resolve crises with constrained choices and delayed consequences.
7. Expand from stabilized districts into newly connected districts.

## Game Modes

| Mode | Description | Release target |
| --- | --- | --- |
| Campaign | Main story with district unlock order | Required |
| Sandbox | Free play with district, resource, crisis, and politics settings | Release target |
| Scenario challenge | Special win/loss constraints such as 30-day survival or no-power city | Release or first update |
| Tutorial | "Mapo Reconstruction Operation" teaching UI, resources, policy, and construction | Required |
| Developer/balance mode | Internal QA controls, forced events, logging | Internal tool |

## Major Features

Priority notation follows the source documents: P0 required, P1 release target, P2 later, P3 expansion/DLC.

### P0 Required

- Time progression with pause, 1x/2x/4x speed, event auto-pause.
- Save/load with manual saves, three autosave slots, safe writes, and value consistency after load.
- Tutorial tasks through first construction, first policy, and first crisis.
- Resource stock, production, consumption, deltas, caps, and shortage penalties.
- Power grid connectivity and outage behavior.
- Population groups, health, death, demands, dissatisfaction, and worker assignment.
- Policy enactment with visible effects, side effects, and cooldowns.
- Crisis events with causes, choices, immediate effects, and delayed effects.
- Faction reputation at least for core campaign systems, even though the XLSX places `FAC-001` in Alpha.
- City map, situation-room report, and policy panel.

### P1 Release Target

- Difficulty presets and custom sliders.
- Food/water quality and contamination.
- Priority-based power allocation.
- Policy conflict and synergy rules.
- Moral/control indicators that shape endings.
- Chained events.
- Faction negotiations and faction endings.
- Achievements, Steam Cloud, demo, and Steam Playtest build.

### P2 Later

- Peak load weather/time demand variation.
- Emergency response cards using finite reserve actions.
- Workshop/modding and trading cards are later than launch stabilization.

## Screen And Page List

| Screen ID | Screen | Purpose | Key elements |
| --- | --- | --- | --- |
| SCR-001 | Main menu | New game, load, options, credits | Campaign, sandbox, demo, settings |
| SCR-002 | City map | Primary play surface | District cards, layers, facilities, power lines, alerts |
| SCR-003 | District detail | Manage a district | Resources, build slots, workers, risk |
| SCR-004 | Construction panel | Build, demolish, upgrade | Filters, cost, effect, prerequisites |
| SCR-005 | Policy panel | Select laws and policies | Forecasts, side effects, cooldowns, faction reactions |
| SCR-006 | Situation-room report | Daily/weekly summary | Graphs, top problems, recommendations, logs |
| SCR-007 | Faction negotiation | Relationship and negotiation choices | Reputation, demands, trades, threats, autonomy |
| SCR-008 | Research/data | Tech unlocks and administration efficiency | Tree, data cost, expected effect |
| SCR-009 | Ending/charter | Choose final Seoul regime | Indicator summary, faction support, policy tendency |

## Data Model Assumptions

The source documents distinguish reusable content definitions from saved game state.

### Content Definitions

- `BuildingDefinition`: id, name, category, build cost, upkeep, worker slots, power use, outputs, unlock condition.
- `PolicyDefinition`: id, category, effects, side effects, cooldown days, requirements, conflicts.
- `EventDefinition`: id, trigger conditions, options, immediate effects, delayed effects, narrative text.
- `DistrictDefinition`: id, name, identity, available facilities, initial problems, campaign role.
- `ResourceDefinition`: id, display name, purpose, production sources, shortage effects.
- `FactionDefinition`: id, name, ideology, demands, positive/negative thresholds.

### Runtime State

- `TimeState`: current day, current hour, speed, pause reason.
- `ResourceState`: stock, capacity, quality, daily produced, daily consumed.
- `DistrictState`: unlocked, stability, pollution, population, buildings, connections.
- `BuildingState`: district id, definition id, level, workers, power state, operational efficiency.
- `PopulationState`: group id, count, morale, health, demands, death causes.
- `PolicyState`: active policy ids, cooldowns, modifiers, accumulated moral/control tendency.
- `EventState`: seen event ids, pending delayed effects, prior choice ids.
- `FactionState`: reputation, treaties, hostility, negotiation locks.
- `SaveMetadata`: version, campaign id, day, difficulty, playtime, checksum.

## Content Requirements

Full source MVP targets:

- Campaign with 4 chapters and at least 4 endings.
- 7 districts: Mapo, Seongsu, Yeouido, Yongsan, Gangnam, Jamsil, Jongno.
- At least 30 facilities, 35 policies, 8 resources, 7 resident groups, 4 factions.
- At least 120 events, including at least 30 chained events.
- At least 30 achievements and Steam Cloud support.
- Korean and English text support. Voice is not required.
- Demo scope: Mapo 30-day scenario plus wishlist call to action.

For this repository, the implementation should begin with a smaller vertical-slice MVP before attempting the full commercial MVP. See `docs/product/mvp-scope.md`.

## Acceptance Criteria Summary

Feature-level acceptance criteria are consolidated in `docs/product/acceptance-criteria.md`. High-level release acceptance requires:

- The player can understand why major values changed.
- P0 systems produce deterministic, testable state transitions.
- A Mapo scenario can run through a recoverable early loop.
- Save/load restores all meaningful simulation state.
- UI surfaces shortage causes, policy side effects, and urgent events.
- The performance harness remains intact and is run before and after performance-sensitive work.

## Testing Strategy

- Use test-driven development for simulation behavior. Each new behavior needs a failing test first, then minimal implementation.
- Prefer deterministic pure functions for tick calculations, policy effects, event triggers, and report generation.
- Use fixture data for Mapo, initial resources, facilities, policies, and events.
- Use acceptance tests for source examples: water deficit, broken hospital power, worker-first rationing, infection trigger, save/load after policy change.
- Keep UI tests focused on state rendering and basic navigation until a browser automation layer is introduced.
- Run the repository harness before finalizing each milestone:
  - `./scripts/smoke-test.sh`
  - `./scripts/verify.sh`
  - `./scripts/benchmark.sh`

## Benchmark And Performance Considerations

Source performance targets:

- 60 FPS target at 1920x1080 on mid-range PC, minimum 30 FPS.
- Daily tick calculation under 200 ms even with large city state.
- Save/load under 5 seconds for ordinary saves.
- Zero save corruption over 100+ hour saves.
- UI panel open/close perceived latency under 100 ms.
- Steam Deck readability requires separate 1280x800 testing if pursued.

Repository benchmark plan:

- Preserve the existing stack-agnostic benchmark harness.
- Until application code exists, benchmark may write a skipped record.
- Once the simulation core exists, add a deterministic benchmark command for repeated day ticks, report generation, and save serialization.
- Record baseline and candidate JSONL files for any performance PR.
- Use `docs/performance/regression-review-checklist.md` and `docs/performance/pr-summary-template.md` for performance review notes.

## Unresolved Questions

- Is the first playable target a browser-based prototype, a Node-only simulation prototype, or an engine prototype outside this repository?
- Should the repository MVP model the source's commercial MVP, or only the Mapo 10/30-day vertical slice?
- Should real Seoul place names remain in the prototype, or should they be virtualized early for legal/brand review?
- What is the minimum acceptable visual fidelity for the first UI: text dashboard, 2D district map, or isometric map?
- Should save/load use browser `localStorage`, local JSON file import/export, or both for the first milestone?
- Which English terminology should be canonical for Korean concepts such as "신뢰", "통제 지수", and "서울 헌장"?
