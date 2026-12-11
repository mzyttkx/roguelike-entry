// Deterministic screenshot states (?shot=cover|clue|return|outcome&seed=...).
// Each state is reached through the game's own pickup, quest and intent code, then rendered normally.
import { G, cur } from "./state.js";
import { enterRegion, makeEnemy } from "./world.js";
import { pickup } from "./movement.js";
import { planIntents } from "./enemies.js";
import { checkSummitObjective, completeQuest } from "./quest.js";

function takeItem(regionKey, kind) {
  const it = G.S.regions[regionKey].items.find((i) => i.kind === kind);
  if (!it) return;
  enterRegion(regionKey, it.x, it.y);
  pickup();
}

function hearClue() {
  takeItem("0,1", "hermit");
}

function placeFoe(type, x, y) {
  let e = cur().enemies.find((f) => f.type === type);
  if (!e) {
    e = makeEnemy(type, x, y);
    cur().enemies.push(e);
  }
  e.x = x;
  e.y = y;
  e.hp = e.maxhp;
  e.stun = 0;
  e.intent = null;
  e.mark = null;
  return e;
}

function moveFoeAway(type, x, y) {
  const e = cur().enemies.find((f) => f.type === type);
  if (e) {
    e.x = x;
    e.y = y;
  }
}

function finishQuestAtSummit() {
  const gearKind = G.S.quest.gear;
  const gearRegion = { shrineKey: "2,2", wardCharm: "1,1", beastSpear: "2,1" }[gearKind];
  takeItem(gearRegion, gearKind);
  enterRegion("2,0", 19, 7);
  checkSummitObjective();
  if (G.S.quest.id === "beast") completeQuest(); // the beast quest completes by defeating the beast
}

export function applyShot(name) {
  if (name === "cover") {
    takeItem("1,2", "rope");
    takeItem("0,1", "lantern");
    takeItem("0,1", "iceAxe");
    hearClue();
    enterRegion("1,1", 10, 7);
    G.S.turn = 24;
    placeFoe("leopard", 13, 7);
    moveFoeAway("wolf", 21, 3);
    planIntents();
  } else if (name === "clue") {
    takeItem("1,2", "rope");
    takeItem("0,1", "lantern");
    hearClue();
    G.S.player.x = 13;
    G.S.player.y = 5;
    G.S.turn = 11;
    moveFoeAway("wolf", 20, 11);
    planIntents();
  } else if (name === "return") {
    takeItem("1,2", "rope");
    takeItem("0,1", "lantern");
    takeItem("0,1", "iceAxe");
    hearClue();
    finishQuestAtSummit();
    enterRegion("1,1", 12, 7);
    G.S.turn = 96;
    placeFoe("leopard", 15, 7);
    moveFoeAway("wolf", 5, 11);
    planIntents();
  } else if (name === "outcome") {
    takeItem("1,2", "rope");
    hearClue();
    finishQuestAtSummit();
    G.S.turn = 214;
    G.S.kills = 7;
    G.S.player.hp = 5;
    enterRegion("0,2", 2, 7);
    pickup();
  }
}
