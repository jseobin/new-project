# Seoul Reconstruction Agency Feature Map

Derived from the GDD/functional spec and backlog matrix.

## Feature Domains

| Domain | Source IDs | Role in the game | Primary modules | Primary screens |
| --- | --- | --- | --- | --- |
| Core | `CORE-001` to `CORE-004` | Time, persistence, difficulty, tutorial guidance | `TimeManager`, `SaveSystem`, `GameConfig`, `TutorialManager` | Main menu, city map, situation report |
| Resources | `RES-001` to `RES-003` | Stock, flow, quality, shortage consequences | `ResourceManager` | HUD, situation report, district detail |
| Grid | `GRID-001` to `GRID-003` | Power network, priority allocation, peak load | `GridManager`, `BuildingManager` | City map, district detail |
| Population | `POP-001` to `POP-003` | Resident groups, health, death, worker assignment | `PopulationManager`, `BuildingManager` | District detail, situation report |
| Policy | `POL-001` to `POL-003` | Policy choices, conflicts, moral/control direction | `PolicyManager` | Policy panel, ending/charter |
| Events | `EVT-001` to `EVT-003` | Crises, delayed chains, emergency response | `EventManager` | Alert stack, event modal, situation report |
| Factions | `FAC-001` to `FAC-003` | Reputation, negotiation, ending influence | `FactionManager` | Faction negotiation, ending/charter |
| UI | `UI-001` to `UI-003`, `SCR-001` to `SCR-009` | Map, reports, policy interaction, data readability | `ViewState`, render components | All screens |
| Steam | `STEAM-001` to `STEAM-003` | Achievements, cloud saves, demo/playtest build | `SteamService`, build pipeline | Main menu, ending, save/load |

## Functional Feature List

| ID | Feature | Priority | Source milestone | Acceptance signal |
| --- | --- | --- | --- | --- |
| CORE-001 | Time progression | P0 | MVP | Pause, 1x/2x/4x speed, event auto-pause |
| CORE-002 | Save/load | P0 | MVP | Manual save, 3 autosaves, safe save, loaded values match |
| CORE-003 | Difficulty settings | P1 | Beta | Easy/normal/hard/disaster plus custom sliders |
| CORE-004 | Tutorial tasks | P0 | GDD only | Quest tracking through first build, policy, crisis |
| RES-001 | Resource storage | P0 | MVP | Production, consumption, net delta, storage cap display |
| RES-002 | Resource quality | P1 | Alpha | Contamination affects disease, purification restores quality |
| RES-003 | Shortage penalties | P0 | GDD only | 24h water shortage raises disease, power shortage reduces hospital/water efficiency |
| GRID-001 | Power grid connection | P0 | MVP | Unconnected facilities receive zero power, damaged lines black out downstream districts |
| GRID-002 | Priority power allocation | P1 | Alpha | Under shortage, high priority facilities receive power first and UI forecasts impact |
| GRID-003 | Peak load | P2 | Later | Weather/time changes demand and logs the reason |
| POP-001 | Population groups | P0 | MVP | Per-group count, satisfaction, demands, dissatisfaction causes |
| POP-002 | Health/death | P0 | MVP | Death cause logs and weekly death report |
| POP-003 | Specialist assignment | P0 | GDD only | Facility efficiency drops without required workers, auto/manual assignment supported |
| POL-001 | Policy enactment | P0 | MVP | Effects, side effects, and cooldown are visible before adoption |
| POL-002 | Law combination effects | P1 | Alpha | Conflicts disable choices or expose side effects |
| POL-003 | Moral/control indicators | P1 | GDD only | Coercive policy accumulation changes control index and ending eligibility |
| EVT-001 | Crisis events | P0 | MVP | Events have causes, choices, immediate effects, delayed effects |
| EVT-002 | Chained events | P1 | Alpha | Choice IDs persist and unlock later event conditions |
| EVT-003 | Emergency response cards | P2 | Later | Reserve actions consume emergency food, medical teams, or backup power |
| FAC-001 | Faction reputation | P0 | Alpha in XLSX | Reputation ranges -100 to 100 and thresholds alter negotiations/trades/riots |
| FAC-002 | Negotiation choices | P1 | Beta | Choices lock/unlock from faction tendency and prior decisions |
| FAC-003 | Faction endings | P1 | GDD only | Charter, dominant faction support, and policy tendency determine ending |
| UI-001 | City map | P0 | MVP | Layers for pollution, power, water, security, disease, dissatisfaction |
| UI-002 | Situation-room report | P0 | MVP | Resource deltas, death causes, top dissatisfaction causes, recommendations |
| UI-003 | Policy panel | P0 | MVP | Forecast resource/trust/dissatisfaction changes before policy switch |
| STEAM-001 | Achievements | P1 | Release Candidate | At least 30 achievements, offline unlock sync considered |
| STEAM-002 | Steam Cloud | P1 | Release Candidate | Save conflict UI for latest/local versions |
| STEAM-003 | Demo/playtest build | P1 | Beta | Mapo 30-day scenario and wishlist CTA, separate from full saves |

## Screen Map

| Screen | Included in first repository MVP | Notes |
| --- | --- | --- |
| Main menu | Yes | New game, load, options can be minimal. Credits can wait. |
| City map | Yes | Should start as a district map/dashboard rather than full isometric rendering. |
| District detail | Yes | Needed for Mapo resources, facilities, workers, and risk. |
| Construction panel | Yes | Only P0 buildings for first milestone. |
| Policy panel | Yes | Only rationing, patrol/security, and medical policies for first milestone. |
| Situation-room report | Yes | Must explain top problems and value changes. |
| Faction negotiation | Later | Needed when `FAC-002` begins. |
| Research/data | Later | Needed after data resource and tech unlocks matter. |
| Ending/charter | Later | Needed when campaign chapters and endings exist. |

## Content Map

### Resources

| Resource | Purpose | Production/acquisition | Shortage impact | Priority |
| --- | --- | --- | --- | --- |
| Food | Survival and labor efficiency | Ration station, vertical farm, scouting | Malnutrition, dissatisfaction, death | P0 |
| Water | Survival, medicine, agriculture | Water plant, rain collection, groundwater | Disease increase, riot risk | P0 |
| Power | Facility operation, heating, communication | Diesel generator, solar, substation | Facility shutdown, crime increase | P0 |
| Medical supplies | Disease and injury response | Clinic, storage, research | Mortality increase, medical staff dissatisfaction | P1+ |
| Construction materials | Building and repair | Seongsu factory, salvage | Recovery delays | P0 |
| Fuel | Generators, scouting, emergency logistics | Storage, trade, scouting | Grid fragility | P1+ |
| Data | Administration, research, forecasts | Yeouido data center, surveys | Forecast accuracy decreases | P1+ |
| Trust | Policy acceptance and social stability | Fair policy, crisis resolution, transparency | Strike, rebellion, departure | P0 |

### First-Slice Districts

| District | Role | Initial problems | Implementation timing |
| --- | --- | --- | --- |
| Mapo temporary base | Tutorial and early stabilization | Water shortage, refugee inflow | First |
| Seongsu industrial zone | Production unlock | Labor strike, fire | After core Mapo loop |
| Yeouido data zone | Policy forecast/admin efficiency | Corporate remnants, data damage | After policy/report loop |

### First-Slice Buildings

| Building | Cost | Effect | Priority |
| --- | --- | --- | --- |
| Temporary housing | Construction materials 20, workers 5 | Population capacity +80, cold vulnerable | P0 |
| Water plant | Construction materials 60, power 15, technicians 3 | Water +120/day, purifies contaminated water | P0 |
| Diesel generator | Construction materials 40, fuel 10/day | Power +50, noise/pollution | P0 |
| Ration station | Construction materials 25, citizens 4 | Better ration efficiency, lower dissatisfaction | P0 |
| Emergency clinic | Construction materials 35, medics 2, power 5 | Lower disease mortality | P0 |
| Security post | Construction materials 25, guards 3 | Lower crime, can increase fear | P0 |

### First-Slice Policies

| Policy | Domain | Effect/tradeoff | Priority |
| --- | --- | --- | --- |
| Equal rationing | Rationing | Trust up, normal productivity | P0 |
| Worker-first rationing | Rationing | Productivity up, citizen dissatisfaction up | P0 |
| Citizen patrol | Security | Trust up, moderate security effect | P0 |
| Armed guards | Security | Crime down, fear up | P0 |
| Voluntary screening | Medical | Trust up, weaker infection control | P0 |

### Representative Events

| Event | Trigger | Choices | Result direction |
| --- | --- | --- | --- |
| First blackout | Power demand exceeds supply | Hospital first, water plant first, rolling blackout | Chains into disease or water shortage |
| 200 refugees arrive | Mapo stability >= 50 and food under 3 days | Accept, reject, isolate, transfer to faction | Labor, trust, infection risk changes |
| Hidden infection case | Low quarantine trust and rising disease | Forced search, reward report, ignore | Control index or disease spike |
| Seongsu factory strike | Labor assignment and high worker dissatisfaction | Negotiate, improve rations, send guards | Production stop or rebellion seed |

## Dependencies And Critical Path

The smallest coherent implementation path is:

1. Content data contracts and fixtures for Mapo, P0 resources, P0 buildings, P0 policies, and first crisis events.
2. Deterministic time tick.
3. Resource flow and shortage penalties.
4. Building operation and power connectivity.
5. Population health, satisfaction, and worker assignment.
6. Policy effects and cooldowns.
7. Event triggers, choices, delayed effects, and auto-pause.
8. Situation-room report explaining deltas and top problems.
9. Save/load.
10. Minimal UI that exposes the above without hiding causes.

## Source Discrepancies To Resolve

- `CORE-004`, `RES-003`, `POP-003`, `POL-003`, `FAC-003`, `GRID-003`, and `EVT-003` appear in the DOCX but not all appear in the XLSX backlog.
- The DOCX marks `FAC-001` as P0, while the XLSX places it in Alpha. For the repository MVP, faction reputation can be represented as a simplified state but full negotiation can wait.
- The DOCX commercial MVP is much larger than a reasonable first repository milestone. A Mapo vertical slice should come first.
