import { createAppState, dispatch } from "./app/app-state.js";
import { renderApp } from "./app/render.js";

let app = createAppState();
const root = document.querySelector("#app");

function render() {
  root.innerHTML = renderApp(app);
}

function apply(action) {
  app = dispatch(app, action);
  render();
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) {
    return;
  }

  const { action } = target.dataset;
  if (action === "start") {
    apply({ type: "start" });
  } else if (action === "build") {
    apply({ type: "build", buildingId: target.dataset.buildingId });
  } else if (action === "policy") {
    apply({ type: "policy", policyId: target.dataset.policyId });
  } else if (action === "eventChoice") {
    apply({
      type: "eventChoice",
      eventId: target.dataset.eventId,
      optionId: target.dataset.optionId,
    });
  } else if (action === "pause") {
    apply({ type: "pause", paused: app.game ? !app.game.time.paused : true });
  } else if (action === "advance") {
    apply({ type: "advance", hours: Number(target.dataset.hours) });
  } else if (action === "speed") {
    apply({ type: "speed", speed: Number(target.dataset.speed) });
  } else if (action === "save") {
    apply({ type: "save" });
  } else if (action === "load") {
    apply({ type: "load" });
  }
});

document.addEventListener("keydown", (event) => {
  if (!app.game) {
    return;
  }

  if (event.key === " ") {
    event.preventDefault();
    apply({ type: "pause", paused: !app.game.time.paused });
  } else if (["1", "2", "4"].includes(event.key)) {
    apply({ type: "speed", speed: Number(event.key) });
  } else if (event.key === "Escape") {
    apply({ type: "view", view: "city" });
  }
});

setInterval(() => {
  if (!app.game || app.game.time.paused || app.game.time.speed <= 0) {
    return;
  }

  app = dispatch(app, { type: "runTick" });
  render();
}, 1000);

render();
