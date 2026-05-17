import test from "node:test";
import assert from "node:assert/strict";

import { createAppState, dispatch } from "../../src/app/app-state.js";
import { renderApp } from "../../src/app/render.js";

test("app state supports a 10-day Mapo loop through public actions", () => {
  let app = createAppState();

  app = dispatch(app, { type: "start" });
  app = dispatch(app, { type: "build", buildingId: "diesel-generator" });
  app = dispatch(app, { type: "build", buildingId: "water-plant" });
  app = dispatch(app, { type: "build", buildingId: "emergency-clinic" });
  app = dispatch(app, { type: "policy", policyId: "equal-rationing" });
  app = dispatch(app, { type: "speed", speed: 4 });
  app = dispatch(app, { type: "pause", paused: false });

  for (let i = 0; i < 240; i += 1) {
    app = dispatch(app, { type: "advance", hours: 1 });
    if (app.game.events.activeEventId === "first-blackout") {
      app = dispatch(app, {
        type: "eventChoice",
        eventId: "first-blackout",
        optionId: "rolling-blackout",
      });
      app = dispatch(app, { type: "pause", paused: false });
    }
  }

  assert.equal(app.game.time.day, 11);
  assert.ok(app.game.reports.length >= 10);
  assert.equal(app.view, "city");
});

test("rendered app exposes resources, Mapo, policy, event, and report context", () => {
  let app = createAppState();
  app = dispatch(app, { type: "start" });
  app = dispatch(app, { type: "build", buildingId: "water-plant" });
  app = dispatch(app, { type: "build", buildingId: "emergency-clinic" });
  app = dispatch(app, { type: "policy", policyId: "worker-first-rationing" });
  app = dispatch(app, { type: "pause", paused: false });
  app = dispatch(app, { type: "advance", hours: 1 });

  const html = renderApp(app);

  assert.match(html, /Mapo Temporary Base/);
  assert.match(html, /Food/);
  assert.match(html, /Water/);
  assert.match(html, /Power/);
  assert.match(html, /Worker-first rationing/);
  assert.match(html, /First blackout/);
  assert.match(html, /Situation Room/);
});

test("run tick action advances time by selected speed while unpaused", () => {
  let app = createAppState();
  app = dispatch(app, { type: "start" });
  app = dispatch(app, { type: "speed", speed: 4 });
  app = dispatch(app, { type: "pause", paused: false });

  app = dispatch(app, { type: "runTick" });

  assert.equal(app.game.time.hour, 12);
});

test("invalid build actions are reported instead of crashing the app", () => {
  let app = createAppState();
  app = dispatch(app, { type: "start" });
  app.game.resources.materials.stock = 0;

  assert.doesNotThrow(() => {
    app = dispatch(app, { type: "build", buildingId: "water-plant" });
  });
  assert.match(app.error, /not enough materials/i);
});
