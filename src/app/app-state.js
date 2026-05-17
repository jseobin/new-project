import {
  applyPolicy,
  advanceHours,
  buildFacility,
  chooseEventOption,
  createInitialState,
  loadGame,
  saveGame,
  setPaused,
  setSpeed,
} from "../simulation/game.js";

export function createAppState() {
  return {
    view: "main-menu",
    selectedDistrictId: "mapo",
    game: null,
    savedGame: null,
    error: null,
  };
}

export function dispatch(app, action) {
  try {
    switch (action.type) {
      case "start":
        return { ...app, view: "city", game: createInitialState(), error: null };
      case "pause":
        return { ...app, game: setPaused(app.game, action.paused), error: null };
      case "speed":
        return { ...app, game: setSpeed(app.game, action.speed), error: null };
      case "advance":
        return { ...app, game: advanceHours(app.game, action.hours), error: null };
      case "runTick": {
        const speed = app.game?.time.speed > 0 ? app.game.time.speed : 1;
        return { ...app, game: advanceHours(app.game, speed), error: null };
      }
      case "build":
        return { ...app, game: buildFacility(app.game, action.buildingId), view: "city", error: null };
      case "policy":
        return { ...app, game: applyPolicy(app.game, action.policyId), view: "city", error: null };
      case "eventChoice":
        return {
          ...app,
          game: chooseEventOption(app.game, action.eventId, action.optionId),
          view: "city",
          error: null,
        };
      case "save": {
        const savedGame = saveGame(app.game);
        return { ...app, savedGame, error: null };
      }
      case "load":
        return app.savedGame ? { ...app, view: "city", game: loadGame(app.savedGame), error: null } : app;
      case "view":
        return { ...app, view: action.view, error: null };
      default:
        return app;
    }
  } catch (error) {
    return { ...app, error: error.message };
  }
}
