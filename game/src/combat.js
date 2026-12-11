// Combat: bump strikes that shove foes into terrain, enemy slides, deaths and player damage.
import { ENEMY_TYPES, REGIONS } from "./config.js";
import { G, cur, enemyAt, log, passableFor, setOutcome, tileAt } from "./state.js";
import { completeQuest } from "./quest.js";

export function attack(foe, dx, dy) {
  let dmg = 1;
  if (foe.type === "beast" && G.S.player.gear.beastSpear) dmg = 3;
  if (foe.type === "beast" && !G.S.player.gear.beastSpear) {
    log("Your blow glances off the beast's hide. You need the Beast-Bane Spear!", "bad");
    return;
  }
  foe.hp -= dmg;
  log(`You strike the ${ENEMY_TYPES[foe.type].name} for ${dmg}.`);
  const px = foe.x + dx;
  const py = foe.y + dy;
  if (foe.hp > 0) {
    const pt = tileAt(px, py);
    if (pt === "_" && !enemyAt(px, py)) {
      foe.hp = 0;
      log(`The ${ENEMY_TYPES[foe.type].name} is shoved into the chasm!`, "good");
    } else if (pt === "*" && !enemyAt(px, py)) {
      foe.x = px;
      foe.y = py;
      foe.hp -= 3;
      log(`The ${ENEMY_TYPES[foe.type].name} stumbles into the brazier!`, "good");
    } else if (passableFor(px, py, "enemy") && !enemyAt(px, py)) {
      foe.x = px;
      foe.y = py;
      if (tileAt(foe.x, foe.y) === "~") slideEnemy(foe, dx, dy);
    }
  }
  if (foe.hp <= 0) killEnemy(foe);
}

export function slideEnemy(e, dx, dy) {
  let g = 0;
  while (tileAt(e.x, e.y) === "~" && g++ < 30) {
    const nx = e.x + dx;
    const ny = e.y + dy;
    if (tileAt(nx, ny) === "_" && !enemyAt(nx, ny)) {
      e.hp = 0;
      log(`The ${ENEMY_TYPES[e.type].name} slides into the chasm!`, "good");
      killEnemy(e);
      return;
    }
    if (!passableFor(nx, ny, "enemy") || enemyAt(nx, ny) || (nx === G.S.player.x && ny === G.S.player.y)) break;
    e.x = nx;
    e.y = ny;
    if (tileAt(e.x, e.y) !== "~") break;
  }
}

export function killEnemy(e) {
  const r = cur();
  r.enemies = r.enemies.filter((x) => x !== e);
  G.S.kills++;
  log(`The ${ENEMY_TYPES[e.type].name} falls.`, "good");
  if (e.type === "beast") completeQuest();
}

export function hurtPlayer(d, why) {
  G.S.player.hp -= d;
  log(`${why} (-${d} HP)`, "bad");
  if (G.S.player.hp <= 0) {
    setOutcome(
      "The mountain keeps you",
      `You fell in ${REGIONS[G.S.region].name} on turn ${G.S.turn}, with ${G.S.kills} victories. Death ends the run — but the seed remembers. Try again, and use the terrain.`,
      false,
    );
  }
}
