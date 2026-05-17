# Derived Backlog And Content Matrix

This backlog is derived from `Seoul_Reconstruction_Agency_Backlog_ContentMatrix_v0.1.xlsx`, with GDD-only gaps noted where they affect implementation planning.

## Workbook Summary

Parsed sheets:

- `Dashboard`
- `Feature_Backlog`
- `Content_Matrix`
- `Steam_Checklist`
- `Milestones`
- `References`

Feature backlog counts from parsed rows:

| Priority | Count | Notes |
| --- | ---: | --- |
| P0 | 12 | Required MVP features in workbook |
| P1 | 9 | Release/Alpha/Beta/RC targets |
| P2 | 0 | P2 items are present in the DOCX, not in the workbook backlog |
| P3 | 0 | Expansion/DLC items are not listed in workbook backlog |

All workbook backlog statuses are `Not Started`.

## Priority Backlog

| ID | Category | Feature | Priority | Milestone | Complexity | Dependency | Acceptance criteria |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CORE-001 | Core | Time progression | P0 | MVP | High | TimeManager | 1x/2x/4x/pause, event auto-pause |
| CORE-002 | Core | Save/load | P0 | MVP | High | SaveSystem | Manual save, 3 autosaves, safe save, loaded values match |
| RES-001 | Resource | Resource storage | P0 | MVP | High | ResourceManager | Production, consumption, net delta, capacity display |
| GRID-001 | Grid | Power grid connection | P0 | MVP | High | BuildingManager | Unconnected facilities get 0 power, damaged lines black out downstream |
| POP-001 | Population | Population groups | P0 | MVP | High | PopulationManager | Per-group population, satisfaction, demands, dissatisfaction causes |
| POP-002 | Population | Health/death | P0 | MVP | High | POP-001 | Death cause logs and weekly death report |
| POL-001 | Policy | Policy enactment | P0 | MVP | High | PolicyManager | Policy effects and side effects previewed, cooldown applied |
| EVT-001 | Event | Crisis events | P0 | MVP | High | EventManager | Cause, choices, immediate effects, delayed effects |
| FAC-001 | Faction | Faction reputation | P0 | Alpha | High | FactionManager | -100 to 100 reputation, thresholds alter negotiations/trades/riots |
| UI-001 | UI | City map | P0 | MVP | High | UI Framework | Pollution/power/water/security/disease/dissatisfaction layers |
| UI-002 | UI | Situation-room report | P0 | MVP | High | ReportManager | Resource deltas, death causes, top dissatisfaction, recommendations |
| UI-003 | UI | Policy panel | P0 | MVP | Medium | POL-001 | Forecast resource/trust/dissatisfaction changes before policy change |
| CORE-003 | Core | Difficulty settings | P1 | Beta | Medium | GameConfig | Easy/normal/hard/disaster and custom sliders |
| RES-002 | Resource | Resource quality | P1 | Alpha | Medium | RES-001 | Contamination raises disease, purification restores quality |
| GRID-002 | Grid | Priority power allocation | P1 | Alpha | Medium | GRID-001 | Shortage allocation by priority, UI impact forecast |
| POL-002 | Policy | Law combination effects | P1 | Alpha | Medium | POL-001 | Conflicting policies disabled or side effects displayed |
| EVT-002 | Event | Chained events | P1 | Alpha | Medium | EVT-001 | Choice ID saved and used in later event conditions |
| FAC-002 | Faction | Negotiation choices | P1 | Beta | Medium | FAC-001 | Choices lock/unlock by faction tendency and prior decisions |
| STEAM-001 | Steam | Achievements | P1 | Release Candidate | Medium | Steam SDK | At least 30 achievements, offline unlock sync considered |
| STEAM-002 | Steam | Steam Cloud | P1 | Release Candidate | Medium | SaveSystem | Save conflict UI for latest/local versions |
| STEAM-003 | Steam | Demo/playtest build | P1 | Beta | High | BuildPipeline | Mapo 30-day scenario, wishlist CTA, full-save separation |

## GDD-Only Backlog Additions

These appear in the DOCX feature tables and should be added to the workbook backlog before implementation tracking is considered complete.

| ID | Feature | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| CORE-004 | Tutorial tasks | P0 | Quest tracking through first construction, policy, and crisis |
| RES-003 | Shortage penalties | P0 | 24h water shortage raises disease, power shortage reduces hospital/water efficiency |
| GRID-003 | Peak load | P2 | Weather/time changes power demand and logs the reason |
| POP-003 | Specialist worker assignment | P0 | Missing required workers lowers facility efficiency, auto/manual assignment supported |
| POL-003 | Moral/control indicator | P1 | Coercive policy accumulation raises control index and weakens democratic ending conditions |
| EVT-003 | Emergency response cards | P2 | Emergency food, medical teams, and backup power can mitigate crises |
| FAC-003 | Faction endings | P1 | Final charter uses dominant faction support and policy tendency |

## Recommended Implementation Order

This order preserves the source dependencies while keeping the first milestone small enough for a minimal no-dependency Node ESM project.

1. Preserve harness and add baseline records.
2. Add app scaffold only after approval: `package.json`, static HTML shell, ESM source folders, test folder, benchmark script.
3. Define data contracts and Mapo fixture content: resources, buildings, population groups, policies, events, district state.
4. Implement `CORE-001` time progression with tests.
5. Implement `RES-001` resource storage and `RES-003` shortage penalties with tests.
6. Implement P0 buildings and `GRID-001` power dependency with tests.
7. Implement `POP-001`, `POP-002`, and `POP-003` population/workforce effects with tests.
8. Implement `POL-001` policy enactment and cooldown with tests.
9. Implement `EVT-001` first crisis events and auto-pause with tests.
10. Implement `UI-001`, `UI-002`, and `UI-003` as a minimal browser UI backed by the tested simulation model.
11. Implement `CORE-002` save/load once state shape stabilizes.
12. Expand to P1 systems: resource quality, priority power allocation, policy combinations, chained events.
13. Add simplified `FAC-001` reputation when Mapo loop needs political consequences.
14. Add `CORE-003` difficulty settings and Beta/Steam tasks after the vertical slice is testable.

## Content Matrix

| Type | Name | Purpose | Input/trigger | Output/risk | Priority |
| --- | --- | --- | --- | --- | --- |
| Resource | Food | Resident survival and labor efficiency | Ration station, vertical farm, scouting | Malnutrition, dissatisfaction, death | P0 |
| Resource | Water | Survival, medicine, agriculture | Water plant, rain collection, groundwater | Disease increase, riot risk | P0 |
| Resource | Power | Facility operation, heating, communication | Diesel generator, solar, substation | Facility stop, crime increase | P0 |
| Building | Water plant | Water production | Materials 60, power 15, technicians 3 | Water +120/day | P0 |
| Building | Diesel generator | Power production | Materials 40, fuel 10/day | Power +50, pollution/noise | P0 |
| Building | Emergency clinic | Medical care | Materials 35, medics 2, power 5 | Lower disease mortality | P0 |
| Building | Vertical farm | Food production | Materials 80, power 25, water 20 | Fresh food +70/day | P1 |
| District | Mapo temporary base | Tutorial and early stabilization | Basic housing, ration station | Water shortage, refugee inflow | P0 |
| District | Seongsu industrial zone | Production unlock | Factory, repair shop, material warehouse | Labor strike, fire | P1 |
| District | Yeouido data zone | Policy forecast and admin efficiency | Server, communication tower | Corporate faction, data damage | P1 |
| Policy | Equal rationing | Trust stabilization | Same ratio for all residents | Lower efficiency | P0 |
| Policy | Worker-first rationing | Productivity boost | Essential workers first | Citizen dissatisfaction | P0 |
| Event | 200 refugees arrive | Labor/resource dilemma | Mapo stability >= 50 | Food pressure, infection risk | P1 |
| Event | First blackout | Teach power priority | Demand exceeds supply | Hospital/water priority choice | P0 |
| Faction | Citizen self-governance alliance | Democratic reconstruction route | Autonomy and fairness demands | Slower decision-making | P0 |
| Faction | Military restoration corps | Order/security route | Armed defense and control demands | Trust/freedom reduction | P0 |

## Steam Checklist

| Stage | Status | Done criteria |
| --- | --- | --- |
| Steamworks signup | Not Started | AppID can be created |
| Coming Soon page | Not Started | Valve review approved after store copy, tags, capsules, screenshots, trailer |
| Store Presence Review | Not Started | Feature/image/copy match |
| Build Review | Not Started | Runs on supported OS and implements claimed store features |
| Steam Playtest | Not Started | Mapo 30-day test is available |
| Demo | Not Started | Wishlist CTA included |
| Steamworks SDK | Not Started | ContentBuilder upload possible |
| Release button | Not Started | Manual launch after price, discount, branch, and permissions confirmed |

## Milestone Plan From Source

| Milestone | Duration | Deliverables | Exit criteria |
| --- | --- | --- | --- |
| Pre-production | 2-3 months | Core loop prototype, art direction, data structure | Mapo 10-day loop is fun and causes are understandable |
| Vertical Slice | 4-6 months | Mapo 30-day scenario, major UI, first 5 crises | At least 10 external testers complete and provide feedback |
| Alpha | 6-9 months | 5 districts, campaign chapters 1-3, basic policy/faction systems | Temporary end-to-end campaign clear is possible |
| Beta | 4-6 months | Most content, Steam demo/playtest | Critical bugs 0, balancing can proceed |
| Release Candidate | 1-2 months | Store/build review, optimization, localization QA | Launch build approved, save stability secured |
| Post-launch | 3+ months | Hotfixes, balance patches, DLC planning | Review issues prioritized, roadmap published |

## Dependencies

- `UI-003` depends on `POL-001`.
- `UI-002` depends on resource, population, policy, and event logs.
- `RES-002` depends on `RES-001`.
- `GRID-002` depends on `GRID-001`.
- `POP-002` depends on `POP-001`.
- `POL-002` depends on `POL-001`.
- `EVT-002` depends on `EVT-001`.
- `FAC-002` depends on `FAC-001`.
- `STEAM-002` depends on a stable save system.
- `STEAM-003` depends on build packaging and a complete Mapo scenario.

## Review Notes

- Treat P0 Alpha mismatch on `FAC-001` as a scope decision: simple reputation state can be P0 data, while full negotiation UI remains Alpha/Beta.
- Do not implement Steam SDK features in the browser/Node prototype. Represent achievements/cloud as deferred integration boundaries until an engine or Steam build exists.
- Keep content data separated from simulation logic from the first implementation milestone.
