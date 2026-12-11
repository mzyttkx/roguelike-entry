// Shared run state and small lookups every other module needs.
import { RH, RW } from "./config.js";

export const G = { S: null };

export function cur() {
  return G.S.regions[G.S.region];
}

export function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= RW || y >= RH) return "#";
  return cur().grid[y][x];
}

export function enemyAt(x, y) {
  return cur().enemies.find((e) => e.x === x && e.y === y);
}

export function itemAt(x, y) {
  return cur().items.find((i) => i.x === x && i.y === y);
}

export function passableFor(x, y, who) {
  const t = tileAt(x, y);
  if (t === "#") return false;
  if (t === "_") return who === "player" && !!G.S.player.gear.rope;
  if (t === "=") return true; // bridge planks over the chasm
  if (t === "D" && G.S.region === "2,0" && x === 17) {
    return G.S.phase === "return" || !!G.S.player.gear[G.S.quest.gear] || G.S.quest.id === "beast";
  }
  return true;
}

export function log(msg, cls) {
  G.S.log.push({ msg, cls: cls || "" });
  if (G.S.log.length > 80) G.S.log.shift();
}

export function setOutcome(title, text, won) {
  G.S.over = true;
  G.S.won = !!won;
  G.S.outcome = { title, text };
}
