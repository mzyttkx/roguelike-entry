// Entry point: start a seeded run, apply an optional screenshot state, bind input, render.
import { newGame } from "./world.js";
import { planIntents } from "./enemies.js";
import { render } from "./render.js";
import { bindInput } from "./input.js";
import { applyShot } from "./shots.js";

function startRun(seedStr, shot) {
  newGame(seedStr);
  if (shot) applyShot(shot);
  planIntents();
  render();
}

const params = new URLSearchParams(location.search);
const seed = params.get("seed") || "mtn-1";
const shot = params.get("shot");
document.getElementById("seedInput").value = seed;
bindInput((s) => startRun(s), render);
startRun(seed, shot);
