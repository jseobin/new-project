import {
  buildingDefinitions,
  eventDefinitions,
  generateReport,
  policyDefinitions,
  resourceDefinitions,
} from "../simulation/game.js";

export function renderApp(app) {
  if (!app.game) {
    return `
      <section class="main-menu">
        <h1>Seoul Reconstruction Agency</h1>
        <button data-action="start">New Game</button>
      </section>
    `;
  }

  const { game } = app;
  const report = generateReport(game);

  return `
    <main class="app-shell">
      ${renderError(app)}
      ${renderHud(game)}
      ${renderDistrict(game)}
      ${renderFacilities(game)}
      ${renderConstruction()}
      ${renderPolicies(game)}
      ${renderEvent(game)}
      ${renderReport(report, game)}
      ${renderLog(game)}
    </main>
  `;
}

function renderError(app) {
  if (!app.error) {
    return "";
  }

  return `
    <section class="error" role="alert">
      <h2>Action Blocked</h2>
      <p>${escapeHtml(app.error)}</p>
    </section>
  `;
}

function renderHud(game) {
  const resources = Object.entries(resourceDefinitions)
    .map(([id, definition]) => {
      const resource = game.resources[id];
      return `<li><strong>${escapeHtml(definition.label)}</strong> ${formatNumber(resource.stock)} / ${formatNumber(resource.capacity)} <span>Delta ${formatNumber(resource.lastDelta)}</span></li>`;
    })
    .join("");

  return `
    <section class="hud" aria-label="Resource status">
      <h2>Day ${game.time.day}, Hour ${game.time.hour}</h2>
      <p>Speed ${game.time.speed}x. ${game.time.paused ? `Paused: ${game.time.pauseReason ?? "manual"}` : "Running"}</p>
      <ul>${resources}</ul>
    </section>
  `;
}

function renderDistrict(game) {
  const district = game.districts.mapo;
  return `
    <section class="district">
      <h2>${escapeHtml(district.name)}</h2>
      <dl>
        <dt>Stability</dt><dd>${district.stability}</dd>
        <dt>Pollution</dt><dd>${district.pollution}</dd>
        <dt>Disease risk</dt><dd>${game.risks.disease}</dd>
        <dt>Citizen dissatisfaction</dt><dd>${game.population.citizens.dissatisfaction}</dd>
      </dl>
    </section>
  `;
}

function renderFacilities(game) {
  const facilities = game.facilities
    .map((facility) => {
      const definition = buildingDefinitions[facility.definitionId];
      return `<li>${escapeHtml(definition.label)} - ${facility.powered ? "Powered" : "Unpowered"} - Efficiency ${Math.round(facility.efficiency * 100)}%</li>`;
    })
    .join("");

  return `
    <section>
      <h2>Facilities</h2>
      <ul>${facilities || "<li>No facilities built.</li>"}</ul>
    </section>
  `;
}

function renderConstruction() {
  const buttons = Object.entries(buildingDefinitions)
    .map(([id, definition]) => `<button data-action="build" data-building-id="${id}">${escapeHtml(definition.label)}</button>`)
    .join("");

  return `
    <section>
      <h2>Construction</h2>
      <div class="button-row">${buttons}</div>
    </section>
  `;
}

function renderPolicies(game) {
  const activePolicyIds = new Set(Object.values(game.policies.active));
  const policies = Object.entries(policyDefinitions)
    .map(([id, definition]) => {
      const active = activePolicyIds.has(id) ? " active" : "";
      return `<button class="${active}" data-action="policy" data-policy-id="${id}">${escapeHtml(definition.label)}</button>`;
    })
    .join("");

  return `
    <section>
      <h2>Policies</h2>
      <div class="button-row">${policies}</div>
    </section>
  `;
}

function renderEvent(game) {
  if (!game.events.activeEventId) {
    return "";
  }

  const event = eventDefinitions[game.events.activeEventId];
  const options = Object.entries(event.options)
    .map(([id, option]) => `<button data-action="eventChoice" data-event-id="${game.events.activeEventId}" data-option-id="${id}">${escapeHtml(option.label)}</button>`)
    .join("");

  return `
    <section class="event">
      <h2>${escapeHtml(event.label)}</h2>
      <p>Power demand exceeds available supply. Choose a constrained response.</p>
      <div class="button-row">${options}</div>
    </section>
  `;
}

function renderReport(report, game) {
  const problems = report.topProblems.map((problem) => `<li>${escapeHtml(problem.cause)}</li>`).join("");
  const recommendations = report.recommendations
    .map((recommendation) => `<li>${escapeHtml(recommendation)}</li>`)
    .join("");
  const eventEffects = report.eventEffects.map((effect) => `<li>${escapeHtml(effect)}</li>`).join("");

  return `
    <section>
      <h2>Situation Room</h2>
      <p>Reports recorded: ${game.reports.length}</p>
      <h3>Top Problems</h3>
      <ul>${problems || "<li>No major problems detected.</li>"}</ul>
      <h3>Event Effects</h3>
      <ul>${eventEffects || "<li>No event effects recorded.</li>"}</ul>
      <h3>Recommendations</h3>
      <ul>${recommendations || "<li>Keep monitoring resource deltas.</li>"}</ul>
    </section>
  `;
}

function renderLog(game) {
  const entries = game.log
    .slice(-6)
    .map((entry) => `<li>Day ${entry.day} ${entry.type}: ${escapeHtml(entry.message)}</li>`)
    .join("");

  return `
    <section>
      <h2>Why It Changed</h2>
      <ul>${entries || "<li>No changes logged yet.</li>"}</ul>
    </section>
  `;
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
