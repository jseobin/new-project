# Acceptance Criteria

This file consolidates feature acceptance criteria from the GDD and backlog matrix into developer-testable checks.

## Definition Of Done

For any implementation milestone:

- Source documents remain unchanged.
- Existing harness remains intact.
- New behavior has automated tests written before implementation.
- Tests fail for the expected reason before code is added.
- Tests pass after implementation.
- `./scripts/smoke-test.sh` passes.
- `./scripts/verify.sh` passes.
- `./scripts/benchmark.sh` is run and records a result or justified skip.
- Performance-sensitive changes include baseline and candidate benchmark evidence.
- User-facing state changes are explainable through UI reports/logs.

## P0 Feature Acceptance

| ID | Feature | Acceptance criteria |
| --- | --- | --- |
| CORE-001 | Time progression | Supports pause, 1x, 2x, 4x; advances hour/day deterministically; event popup auto-pauses; no hidden tick while paused |
| CORE-002 | Save/load | Manual save works; 3 autosave slots are available; save cannot be interrupted into a corrupt partial state; loaded values match saved values |
| CORE-004 | Tutorial tasks | Tracks first construction, first policy, and first crisis resolution; task state survives save/load |
| RES-001 | Resource storage | Food, water, power, medical supplies, construction materials, fuel, data, and trust can expose stock, production, consumption, net change, and capacity |
| RES-003 | Shortage penalties | Water shortage for 24h increases disease risk; power shortage reduces hospital and water plant efficiency; shortage reason is logged |
| GRID-001 | Power grid connection | Facilities without a valid connection receive 0 power; damaged/disconnected lines black out dependent districts/facilities |
| POP-001 | Population groups | Groups show count, satisfaction/morale, demands, and dissatisfaction causes |
| POP-002 | Health/death | Disease, nutrition, heating, and medical access affect survival; death cause logs and weekly death reports are produced |
| POP-003 | Specialist assignment | Facility efficiency falls when required worker types are missing; auto/manual assignment is supported |
| POL-001 | Policy enactment | Policy effects and side effects are shown before adoption; cooldown prevents immediate churn; active effects alter simulation state |
| EVT-001 | Crisis events | Events have trigger causes, choices, immediate effects, delayed effects, and log entries |
| FAC-001 | Faction reputation | Reputation uses -100 to 100 scale; thresholds change negotiation, trade, or rebellion conditions |
| UI-001 | City map | Districts, facilities, grid, logistics, alerts, and state layers can be inspected |
| UI-002 | Situation-room report | Shows resource deltas, death causes, top 3 dissatisfaction causes, recommendations, and supporting logs |
| UI-003 | Policy panel | Forecasts resource, trust, and dissatisfaction changes before a policy is changed |

## P1 Feature Acceptance

| ID | Feature | Acceptance criteria |
| --- | --- | --- |
| CORE-003 | Difficulty settings | Easy, normal, hard, disaster, and custom sliders affect resource amount, crisis frequency, and resident patience |
| RES-002 | Resource quality | Food/water contamination affects disease probability; purification restores quality |
| GRID-002 | Priority power allocation | Under power shortage, priority facilities receive supply first; UI predicts consequence of priority changes |
| POL-002 | Law combination effects | Conflicting policies are disabled or visibly risky; synergies and side effects are displayed |
| POL-003 | Moral/control indicator | Coercive choices raise control index; democratic ending eligibility weakens as specified |
| EVT-002 | Chained events | Prior choice IDs are saved and used as later event conditions |
| FAC-002 | Negotiation choices | Faction tendency and prior decisions lock/unlock choices |
| FAC-003 | Faction endings | Charter result uses dominant faction support and policy tendency |
| STEAM-001 | Achievements | At least 30 achievements; offline unlocks do not duplicate when synchronized |
| STEAM-002 | Steam Cloud | Save conflicts can choose latest or local save |
| STEAM-003 | Demo/playtest build | Mapo 30-day scenario is separate from full saves and includes wishlist CTA |

## Source Acceptance Test Examples

| Test ID | Procedure | Expected result |
| --- | --- | --- |
| AT-RES-001 | Run one day with water production 100 and water consumption 120 | Water decreases by 20, shortage warning appears, disease risk log is generated |
| AT-GRID-001 | Disconnect hospital power and advance one hour | Hospital efficiency becomes 0 or emergency mode; death risk increases |
| AT-POL-001 | Apply worker-first rationing and advance three days | Productivity increases, general citizen dissatisfaction increases, policy log is recorded |
| AT-EVT-001 | Advance two days with infection rate 8% and no quarantine facility | Infection event candidate probability increases |
| AT-SAVE-001 | Save and load immediately after a policy change | Policy state, cooldown, and forecast values are preserved |
| AT-STEAM-001 | Reach democratic reconstruction ending | Achievement unlock request is made once and duplicate requests are prevented |

## Repository MVP Acceptance

For the Mapo 10-Day Loop:

- A new game starts in Mapo with visible food, water, power, materials, trust, population, and day/hour.
- Player can pause and change speed.
- Player can build a diesel generator, water plant, ration station, clinic, and security post if resources/workers permit.
- Power demand exceeding supply triggers the first blackout event.
- Player can choose hospital priority, water priority, or rolling blackout.
- The choice creates visible downstream effects and logs.
- Player can apply equal rationing or worker-first rationing.
- The situation-room report explains top resource and dissatisfaction causes.
- Save/load restores day/hour, resources, buildings, policy, event, population, and logs.
- The app remains usable with keyboard and mouse basics from the spec: Escape/back, pause, speed controls, layer switching if present.

## UI/UX Acceptance

- Status is never communicated by color alone. Use text, icon, or pattern equivalents.
- UI scale, font sizing, and persistent tooltips are planned even if not fully implemented in the first prototype.
- Most construction and policy review works while paused.
- Complex values expose "why changed" logs.
- Screen text must not overlap or truncate at common desktop widths.
- Report language must distinguish current state, cause, and recommendation.

## Performance Acceptance

Source targets:

- Daily tick under 200 ms for large city state.
- Ordinary save/load under 5 seconds.
- UI panel open/close perceived under 100 ms.
- Long-save corruption target is 0.

Repository benchmark acceptance for first implementation:

- `./scripts/benchmark.sh` writes a JSONL record.
- If no app benchmark exists yet, the skipped record must explicitly say no benchmark command was detected.
- After app benchmark exists, benchmark must include repeated tick/report/save operations.
- Performance PRs include baseline and candidate command/result records.
- Measurement noise and environment are summarized using `docs/performance/pr-summary-template.md`.

## Regression Review Checklist

Before approving performance-sensitive work:

- Baseline and candidate benchmark command are identical.
- Baseline and candidate environment are comparable.
- Benchmark output includes wall-clock duration or a clear domain metric.
- Any skipped benchmark is justified by the absence of application code or benchmark target.
- The change avoids deploy, publish, install, migration, and cleanup commands during verification.
- Startup time, steady-state throughput, memory, I/O, and latency risks are considered.
- Any regression has an investigation note before approval.

## Unresolved Acceptance Questions

- What exact thresholds define Mapo stability for the first prototype?
- Should death and disease be modeled numerically in the first milestone or logged as risk only?
- Should initial resource quantities match a design spreadsheet, or can implementation pick provisional values for testability?
- What is the target browser and minimum desktop viewport for the static prototype?
- Which acceptance checks need manual playtest evidence versus automated tests?
