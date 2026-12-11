// Player actions. Each returns true when it consumes a turn.
import { ENEMY_TYPES, RH, RW } from "./config.js";
import { G, cur, enemyAt, log, passableFor, tileAt } from "./state.js";
import { attack, hurtPlayer, killEnemy } from "./combat.js";
import { crossDoor, pickup, slideOnIce } from "./movement.js";

export function tryMove(dx, dy) {
  if (G.S.over) return false;
  const p = G.S.player;
  const nx = p.x + dx;
  const ny = p.y + dy;
  const foe = enemyAt(nx, ny);
  if (foe) {
    attack(foe, dx, dy);
    return true;
  }
  const t = tileAt(nx, ny);
  if (t === "D" && (nx === 0 || nx === RW - 1 || ny === 0 || ny === RH - 1)) {
    crossDoor(nx, ny);
    return true;
  }
  if (!passableFor(nx, ny, "player")) {
    if (t === "_") log("A chasm. You need a rope to cross here.", "warn");
    else if (t === "D") log(`Locked. You need the ${G.S.quest.gearName} first.`, "warn");
    return false;
  }
  p.x = nx;
  p.y = ny;
  if (tileAt(p.x, p.y) === "*") hurtPlayer(1, "You step too close to the brazier.");
  slideOnIce(dx, dy);
  pickup();
  return true;
}

export function useBerry() {
  if (G.S.over) return false;
  const p = G.S.player;
  if (p.berries <= 0) {
    log("No berries left.", "warn");
    return false;
  }
  p.berries--;
  p.hp = Math.min(p.maxhp, p.hp + 2);
  log("You eat a berry (+2 HP).", "good");
  return true;
}

export function throwStone() {
  if (G.S.over) return false;
  const p = G.S.player;
  if (p.stones <= 0) {
    log("No stones left.", "warn");
    return false;
  }
  let best = null;
  let bd = 99;
  for (const e of cur().enemies) {
    const d = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
    const aligned = e.x === p.x || e.y === p.y;
    if ((aligned && d <= 5) || d <= 3) {
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
  }
  if (!best) {
    log("No foe in stone's reach.", "warn");
    return false;
  }
  p.stones--;
  best.hp -= 1;
  log(`Your stone cracks the ${ENEMY_TYPES[best.type].name} (-1 HP).`);
  const dx = Math.sign(best.x - p.x);
  const dy = Math.sign(best.y - p.y);
  const px = best.x + dx;
  const py = best.y + dy;
  if (best.hp > 0) {
    if (tileAt(px, py) === "_" && !enemyAt(px, py)) {
      best.hp = 0;
      log("Knocked into the chasm!", "good");
    } else if (passableFor(px, py, "enemy") && !enemyAt(px, py)) {
      best.x = px;
      best.y = py;
    }
  }
  if (best.hp <= 0) killEnemy(best);
  return true;
}
