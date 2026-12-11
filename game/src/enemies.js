// Enemy behaviour: every foe telegraphs its next move, then acts on that telegraph.
import { ENEMY_TYPES } from "./config.js";
import { G, cur, enemyAt, log, passableFor, tileAt } from "./state.js";
import { hurtPlayer, slideEnemy } from "./combat.js";
import { pickup, slideOnIce } from "./movement.js";

export function dist(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function planIntents() {
  const p = G.S.player;
  for (const e of cur().enemies) {
    e.intent = null;
    e.mark = null;
    if (e.stun > 0) {
      e.intent = "stunned";
      continue;
    }
    if (e.type === "leopard") {
      const aligned = (e.x === p.x || e.y === p.y) && dist(e, p) <= 4 && dist(e, p) > 1;
      if (aligned) {
        e.intent = "lunge";
        e.mark = { x: p.x, y: p.y };
      }
    } else if (e.type === "toad") {
      if (dist(e, p) <= 4) {
        e.intent = "spit";
        e.mark = { x: p.x, y: p.y };
      }
    } else if (e.type === "brute" || e.type === "beast") {
      e.intent = dist(e, p) <= 1 ? "smash" : "advance";
    } else {
      e.intent = dist(e, p) <= 1 ? "bite" : "stalk";
    }
  }
}

export function enemyStep(e) {
  const p = G.S.player;
  const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ x: e.x + dx, y: e.y + dy, dx, dy }))
    .filter((o) => passableFor(o.x, o.y, "enemy") && !enemyAt(o.x, o.y) && !(o.x === p.x && o.y === p.y))
    .sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)));
  if (opts.length) {
    e.x = opts[0].x;
    e.y = opts[0].y;
    if (tileAt(e.x, e.y) === "~") slideEnemy(e, opts[0].dx, opts[0].dy);
  }
}

export function enemyTurn() {
  const p = G.S.player;
  for (const e of [...cur().enemies]) {
    if (G.S.over) return;
    if (e.stun > 0) {
      e.stun--;
      continue;
    }
    if (e.type === "leopard" && e.intent === "lunge" && e.mark) {
      const dx = Math.sign(e.mark.x - e.x);
      const dy = Math.sign(e.mark.y - e.y);
      let hitWall = false;
      for (let i = 0; i < 3; i++) {
        const nx = e.x + dx;
        const ny = e.y + dy;
        if (nx === p.x && ny === p.y) {
          hurtPlayer(2, "The leopard's lunge tears into you.");
          break;
        }
        if (!passableFor(nx, ny, "enemy") || enemyAt(nx, ny)) {
          hitWall = true;
          break;
        }
        e.x = nx;
        e.y = ny;
      }
      if (hitWall) {
        e.stun = 1;
        log("The leopard slams into rock and reels, stunned!", "good");
      }
      continue;
    }
    if (e.type === "toad" && e.intent === "spit" && e.mark) {
      if (e.mark.x === p.x && e.mark.y === p.y) hurtPlayer(1, "Toad spit burns your skin.");
      else log("Spit splashes where you stood a moment ago.");
      continue;
    }
    if (dist(e, p) <= 1) {
      if (e.type === "brute" || e.type === "beast") {
        hurtPlayer(2, `The ${ENEMY_TYPES[e.type].name} smashes you.`);
        const dx = Math.sign(p.x - e.x);
        const dy = Math.sign(p.y - e.y);
        const nx = p.x + dx;
        const ny = p.y + dy;
        if (passableFor(nx, ny, "player") && !enemyAt(nx, ny)) {
          p.x = nx;
          p.y = ny;
          log("You are knocked back!", "warn");
          slideOnIce(dx, dy);
          pickup();
        }
      } else {
        hurtPlayer(1, `The ${ENEMY_TYPES[e.type].name} bites you.`);
      }
      continue;
    }
    if (e.type === "brute" && G.S.turn % 2 === 0) continue; // brutes move every other turn
    if (dist(e, p) <= 7) enemyStep(e);
  }
}
