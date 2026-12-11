// Turn order: summit objective, enemy turns on their telegraphs, return-pass wind, fresh telegraphs.
import { G, enemyAt, log, passableFor } from "./state.js";
import { enemyTurn, planIntents } from "./enemies.js";
import { pickup, slideOnIce } from "./movement.js";
import { checkSummitObjective } from "./quest.js";

export function windGust() {
  if (G.S.phase !== "return") return;
  if (G.S.region !== "1,0" && G.S.region !== "1,1") return;
  if (G.S.turn % 3 !== 0) return;
  const p = G.S.player;
  const dx = G.S.windDir;
  const nx = p.x + dx;
  if (passableFor(nx, p.y, "player") && !enemyAt(nx, p.y)) {
    p.x = nx;
    log("A gust shoves you sideways!", "warn");
    slideOnIce(dx, 0);
    pickup();
  }
}

export function advanceTurn() {
  if (G.S.over) return;
  G.S.turn++;
  checkSummitObjective();
  enemyTurn();
  windGust();
  planIntents();
}
