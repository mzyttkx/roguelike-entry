// Movement primitives: ice slides, pickups (gear, hermit clue, exit) and crossing region doors.
import { GEAR_INFO, REGIONS, RH, RW } from "./config.js";
import { G, cur, enemyAt, itemAt, log, passableFor, setOutcome, tileAt } from "./state.js";
import { enterRegion } from "./world.js";

export function slideOnIce(dx, dy) {
  const p = G.S.player;
  if (p.gear.iceAxe) return;
  let guard = 0;
  while (tileAt(p.x, p.y) === "~" && guard++ < 30) {
    const nx = p.x + dx;
    const ny = p.y + dy;
    if (enemyAt(nx, ny) || !passableFor(nx, ny, "player")) break;
    p.x = nx;
    p.y = ny;
    if (tileAt(p.x, p.y) !== "~") break;
  }
  if (guard > 1) log("You slide across the ice!");
}

export function pickup() {
  const p = G.S.player;
  const it = itemAt(p.x, p.y);
  if (!it) return;
  const r = cur();
  if (it.kind === "hermit") {
    if (!G.S.clueHeard) {
      G.S.clueHeard = true;
      log("The hermit speaks:", "warn");
      log("“" + G.S.quest.clue + "”", "warn");
      log("He also warns: leopards lunge in straight lines, toads spit where they mark. Step aside, and shove foes into fire and chasms.", "warn");
    }
    return;
  }
  if (it.kind === "sign") {
    log("A weathered sign: “Hermit Steps lie west. His clue is always true. Gear first, glory second.”");
    return;
  }
  if (it.kind === "exit") {
    if (G.S.phase === "return") {
      setOutcome(
        "You came back down",
        `Quest complete: ${G.S.quest.label}. You crossed the changed pass and reached the Trailhead in ${G.S.turn} turns with ${G.S.kills} victories and ${G.S.player.hp} HP to spare. The mountain nods, and lets you go.`,
        true,
      );
    } else {
      log("The way home. Not yet — the quest is unfinished.");
    }
    return;
  }
  r.items = r.items.filter((i) => i !== it);
  if (it.kind === "berry") {
    if (p.berries < 3) {
      p.berries++;
      log("Picked up a berry (Q to eat, +2 HP).", "good");
    } else {
      p.berries = 3;
      p.hp = Math.min(p.maxhp, p.hp + 2);
      log("You eat a berry on the spot (+2 HP).", "good");
    }
  } else if (it.kind === "stones") {
    p.stones += 2;
    log("Picked up 2 throwing stones (T).", "good");
  } else {
    p.gear[it.kind] = true;
    log(`Got the ${GEAR_INFO[it.kind].name}! (${GEAR_INFO[it.kind].desc})`, "good");
  }
}

export function crossDoor(nx, ny) {
  const [rx, ry] = G.S.region.split(",").map(Number);
  let nrx = rx;
  let nry = ry;
  let ex, ey;
  if (nx === 0) {
    nrx = rx - 1;
    ex = RW - 2;
    ey = 7;
  } else if (nx === RW - 1) {
    nrx = rx + 1;
    ex = 1;
    ey = 7;
  } else if (ny === 0) {
    nry = ry - 1;
    ex = 13;
    ey = RH - 2;
  } else {
    nry = ry + 1;
    ex = 13;
    ey = 1;
  }
  enterRegion(nrx + "," + nry, ex, ey);
  pickup();
}

export function regionLabel(key) {
  const r = REGIONS[key];
  return `Region ${r.n} of 9 — ${r.name}`;
}
