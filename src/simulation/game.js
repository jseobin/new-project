import {
  buildingDefinitions,
  eventDefinitions,
  initialMapoState,
  policyDefinitions,
  resourceDefinitions,
} from "../data/mapo.js";

export { buildingDefinitions, eventDefinitions, policyDefinitions, resourceDefinitions };

const clone = (value) => structuredClone(value);

function deepMerge(base, patch) {
  const result = clone(base);

  for (const [key, value] of Object.entries(patch ?? {})) {
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      result[key] &&
      typeof result[key] === "object" &&
      !Array.isArray(result[key])
    ) {
      result[key] = deepMerge(result[key], value);
    } else {
      result[key] = clone(value);
    }
  }

  return result;
}

function appendLog(state, type, message) {
  state.log.push({
    day: state.time.day,
    hour: state.time.hour,
    type,
    message,
  });
}

export function createInitialState(overrides = {}) {
  return deepMerge(initialMapoState, overrides);
}

export function setPaused(state, paused, pauseReason = paused ? "manual" : null) {
  const next = clone(state);
  next.time.paused = paused;
  next.time.pauseReason = pauseReason;
  return next;
}

export function setSpeed(state, speed) {
  if (![0, 1, 2, 4].includes(speed)) {
    throw new Error(`Unsupported speed: ${speed}`);
  }

  const next = clone(state);
  next.time.speed = speed;
  return next;
}

export function buildFacility(state, buildingId) {
  const definition = buildingDefinitions[buildingId];
  if (!definition) {
    throw new Error(`Unknown building: ${buildingId}`);
  }

  const next = clone(state);
  for (const [resourceId, amount] of Object.entries(definition.cost ?? {})) {
    if ((next.resources[resourceId]?.stock ?? 0) < amount) {
      throw new Error(`Not enough ${resourceId} to build ${buildingId}`);
    }
  }

  for (const [resourceId, amount] of Object.entries(definition.cost ?? {})) {
    next.resources[resourceId].stock -= amount;
  }

  const sequence = next.facilities.filter((facility) => facility.definitionId === buildingId).length + 1;
  const facility = {
    id: `${buildingId}-${sequence}`,
    definitionId: buildingId,
    districtId: "mapo",
    workers: {},
    powered: definition.powerUse === 0,
    efficiency: 0,
  };

  for (const [groupId, required] of Object.entries(definition.workers ?? {})) {
    const group = next.population[groupId];
    const available = Math.max(0, group.count - group.assigned);
    const assigned = Math.min(required, available);
    group.assigned += assigned;
    facility.workers[groupId] = assigned;
  }

  next.facilities.push(facility);
  applyImmediateFacilityEffects(next, definition);
  appendLog(next, "construction", `Built ${definition.label}.`);
  updateOperations(next);
  return next;
}

export function applyPolicy(state, policyId) {
  const definition = policyDefinitions[policyId];
  if (!definition) {
    throw new Error(`Unknown policy: ${policyId}`);
  }

  const next = clone(state);
  const { domain, effects } = definition;
  next.policies.active[domain] = policyId;
  next.policies.cooldowns[domain] = definition.cooldownDays;

  if (typeof effects.productivity === "number") {
    next.modifiers.productivity = effects.productivity;
  }
  if (typeof effects.security === "number") {
    next.modifiers.security = effects.security;
  }
  if (typeof effects.fear === "number") {
    next.modifiers.fear = effects.fear;
  }
  if (typeof effects.citizenDissatisfaction === "number") {
    next.population.citizens.dissatisfaction = Math.max(
      0,
      next.population.citizens.dissatisfaction + effects.citizenDissatisfaction,
    );
  }
  if (typeof effects.trust === "number") {
    adjustResource(next, "trust", effects.trust);
  }
  if (typeof effects.diseaseRisk === "number") {
    next.risks.disease = Math.max(0, next.risks.disease + effects.diseaseRisk);
  }

  appendLog(next, "policy", `Applied ${definition.label}.`);
  return next;
}

export function advanceHours(state, hours) {
  let next = clone(state);

  for (let i = 0; i < hours; i += 1) {
    if (next.time.paused || next.events.activeEventId) {
      return next;
    }

    next.time.hour += 1;
    updateOperations(next);
    maybeTriggerBlackout(next);

    if (next.events.activeEventId) {
      return next;
    }

    if (next.time.hour >= 24) {
      next.time.hour = 0;
      next.time.day += 1;
      runDailyUpdate(next);
      next.reports.push(generateReport(next));
    }
  }

  return next;
}

export function chooseEventOption(state, eventId, optionId) {
  const event = eventDefinitions[eventId];
  const option = event?.options[optionId];
  if (!option) {
    throw new Error(`Unknown option ${optionId} for event ${eventId}`);
  }

  const next = clone(state);
  next.events.activeEventId = null;
  next.events.choices[eventId] = optionId;

  if (typeof option.effects.trust === "number") {
    adjustResource(next, "trust", option.effects.trust);
  }
  if (typeof option.effects.diseaseRisk === "number") {
    next.risks.disease = Math.max(0, next.risks.disease + option.effects.diseaseRisk);
  }

  appendLog(next, "event", option.log);
  return next;
}

export function generateReport(state) {
  const resourceDeltas = Object.fromEntries(
    Object.entries(state.resources).map(([id, resource]) => [id, resource.lastDelta ?? 0]),
  );
  const topProblems = [];
  const recommendations = [];

  for (const [id, resource] of Object.entries(state.resources)) {
    if (resource.stock <= 0) {
      topProblems.push({
        cause: `${resourceDefinitions[id]?.label ?? id} shortage`,
        severity: 10,
      });
      recommendations.push(`Stabilize ${resourceDefinitions[id]?.label ?? id} supply.`);
    } else if ((resource.lastDelta ?? 0) < 0) {
      topProblems.push({
        cause: `${resourceDefinitions[id]?.label ?? id} is declining`,
        severity: Math.abs(resource.lastDelta),
      });
    }
  }

  if (state.population.citizens.dissatisfaction > 0) {
    topProblems.push({
      cause: "Worker-first rationing increased citizen dissatisfaction",
      severity: 100 + state.population.citizens.dissatisfaction,
    });
    recommendations.push("Review rationing policy before dissatisfaction becomes unrest.");
  }

  if (state.events.activeEventId) {
    topProblems.push({
      cause: `${eventDefinitions[state.events.activeEventId].label} is unresolved`,
      severity: 9,
    });
  }

  const eventEffects = state.log
    .filter((entry) => entry.type === "event")
    .slice(-3)
    .map((entry) => entry.message);

  for (const [eventId, optionId] of Object.entries(state.events.choices)) {
    const event = eventDefinitions[eventId];
    const option = event?.options[optionId];
    if (event && option) {
      topProblems.push({
        cause: `${event.label} resolved with ${option.label}`,
        severity: 90,
      });
    }
  }

  topProblems.sort((a, b) => b.severity - a.severity);

  return {
    day: state.time.day,
    hour: state.time.hour,
    resourceDeltas,
    topProblems: topProblems.slice(0, 3),
    recommendations: recommendations.slice(0, 3),
    eventEffects,
    logCount: state.log.length,
  };
}

export function saveGame(state) {
  const body = stableStringify(state);
  return JSON.stringify({
    schemaVersion: 1,
    checksum: checksum(body),
    state,
  });
}

export function loadGame(serialized) {
  const parsed = JSON.parse(serialized);
  if (parsed.schemaVersion !== 1) {
    throw new Error(`Unsupported save version: ${parsed.schemaVersion}`);
  }

  const body = stableStringify(parsed.state);
  if (parsed.checksum !== checksum(body)) {
    throw new Error("Save checksum mismatch");
  }

  return parsed.state;
}

function runDailyUpdate(state) {
  for (const domain of Object.keys(state.policies.cooldowns)) {
    state.policies.cooldowns[domain] = Math.max(0, state.policies.cooldowns[domain] - 1);
  }

  for (const [resourceId, resource] of Object.entries(state.resources)) {
    const produced = resource.producedPerDay + facilityOutputPerDay(state, resourceId);
    const consumed = resource.consumedPerDay + facilityUpkeepPerDay(state, resourceId);
    const delta = produced - consumed;
    resource.lastDelta = delta;
    resource.stock = clamp(resource.stock + delta, 0, resource.capacity);

    if (resourceId === "water" && resource.stock <= 0 && delta < 0) {
      state.risks.disease += 1;
      appendLog(state, "shortage", "Water shortage increased disease risk.");
    }
  }

  applyDailyFacilityEffects(state);
}

function updateOperations(state) {
  const supply = state.facilities.reduce((total, facility) => {
    const definition = buildingDefinitions[facility.definitionId];
    return total + (definition.outputs?.power ?? 0);
  }, 0);
  let remainingPower = supply;

  for (const facility of state.facilities) {
    const definition = buildingDefinitions[facility.definitionId];
    if (definition.powerUse <= 0) {
      facility.powered = true;
    } else if (remainingPower >= definition.powerUse) {
      remainingPower -= definition.powerUse;
      facility.powered = true;
    } else {
      facility.powered = false;
    }

    const workerRatio = workerCoverage(facility, definition);
    facility.efficiency = facility.powered ? workerRatio : 0;
  }

  const power = state.resources.power;
  power.stock = supply;
  power.capacity = supply;
  power.producedPerDay = supply;
  power.consumedPerDay = state.facilities.reduce(
    (total, facility) => total + (buildingDefinitions[facility.definitionId].powerUse ?? 0),
    0,
  );
  power.lastDelta = supply - power.consumedPerDay;
}

function maybeTriggerBlackout(state) {
  if (state.events.seen.includes("first-blackout") || state.events.activeEventId) {
    return;
  }

  const power = state.resources.power;
  if (power.consumedPerDay > power.producedPerDay) {
    state.events.activeEventId = "first-blackout";
    state.events.seen.push("first-blackout");
    state.time.paused = true;
    state.time.pauseReason = "event";
    appendLog(state, "event", "First blackout triggered because power demand exceeded supply.");
  }
}

function facilityOutputPerDay(state, resourceId) {
  return state.facilities.reduce((total, facility) => {
    const definition = buildingDefinitions[facility.definitionId];
    if (resourceId === "power") {
      return total;
    }

    return total + ((definition.outputs?.[resourceId] ?? 0) * facility.efficiency);
  }, 0);
}

function facilityUpkeepPerDay(state, resourceId) {
  return state.facilities.reduce((total, facility) => {
    const definition = buildingDefinitions[facility.definitionId];
    return total + ((definition.upkeep?.[resourceId] ?? 0) * Math.max(facility.efficiency, 1));
  }, 0);
}

function applyImmediateFacilityEffects(state, definition) {
  if (typeof definition.effects?.capacity === "number") {
    state.populationCapacity = (state.populationCapacity ?? 0) + definition.effects.capacity;
  }
}

function applyDailyFacilityEffects(state) {
  for (const facility of state.facilities) {
    const definition = buildingDefinitions[facility.definitionId];
    if (facility.efficiency <= 0) {
      continue;
    }

    if (typeof definition.effects?.diseaseRisk === "number") {
      state.risks.disease = Math.max(0, state.risks.disease + definition.effects.diseaseRisk);
    }
    if (typeof definition.effects?.crimeRisk === "number") {
      state.risks.crime = Math.max(0, state.risks.crime + definition.effects.crimeRisk);
    }
    if (typeof definition.effects?.fear === "number") {
      state.modifiers.fear += definition.effects.fear;
    }
  }
}

function workerCoverage(facility, definition) {
  const requiredEntries = Object.entries(definition.workers ?? {});
  if (requiredEntries.length === 0) {
    return 1;
  }

  const ratios = requiredEntries.map(([groupId, required]) => {
    if (required === 0) {
      return 1;
    }
    return Math.min(1, (facility.workers[groupId] ?? 0) / required);
  });

  return Math.min(...ratios);
}

function adjustResource(state, resourceId, amount) {
  const resource = state.resources[resourceId];
  resource.stock = clamp(resource.stock + amount, 0, resource.capacity);
  resource.lastDelta = amount;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function stableStringify(value) {
  return JSON.stringify(value, Object.keys(flattenKeys(value)).sort());
}

function flattenKeys(value, keys = {}) {
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      keys[key] = true;
      flattenKeys(nested, keys);
    }
  }
  return keys;
}

function checksum(value) {
  let total = 0;
  for (let i = 0; i < value.length; i += 1) {
    total = (total + value.charCodeAt(i) * (i + 1)) % 1_000_000_007;
  }
  return String(total);
}
