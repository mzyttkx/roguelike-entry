// World building: a seeded 3x3 mountain pass, its items and foes, and the changed return pass.
import { ENEMY_TYPES, QUESTS, REGIONS, RH, RW } from "./config.js";
import { hashSeed, mulberry32 } from "./random.js";
import { G, log } from "./state.js";

export function newGame(seedStr) {
  const seedNum = hashSeed(seedStr);
  const rng = mulberry32(seedNum);
  const quest = QUESTS[Math.floor(rng() * 3)];
  G.S = {
    seedStr,
    seedNum,
    quest,
    turn: 0,
    phase: "out",
    over: false,
    won: false,
    outcome: null,
    player: { x: 3, y: 7, hp: 8, maxhp: 8, berries: 1, stones: 2, gear: {} },
    region: "0,2",
    regions: {},
    visited: {},
    log: [],
    kills: 0,
    clueHeard: false,
    windDir: rng() < 0.5 ? -1 : 1,
  };
  for (const key of Object.keys(REGIONS)) G.S.regions[key] = genRegion(key);
  placeWorldItems();
  enterRegion("0,2", 3, 7, true);
  log(`The mountain calls. Quest: ${quest.label}.`, "warn");
  log("Find the hermit on the Hermit Steps (west, middle) — his clue is true.");
}

export function regionRng(key, extra) {
  return mulberry32(hashSeed(G.S.seedStr + "|" + key + "|" + (extra || "")));
}

export function genRegion(key) {
  const rng = regionRng(key);
  const theme = REGIONS[key].theme;
  const g = [];
  for (let y = 0; y < RH; y++) {
    const row = [];
    for (let x = 0; x < RW; x++) row.push(x === 0 || y === 0 || x === RW - 1 || y === RH - 1 ? "#" : ".");
    g.push(row);
  }
  const rocks = theme === "scree" ? 26 : 14;
  for (let i = 0; i < rocks; i++) {
    const x = 1 + Math.floor(rng() * (RW - 2));
    const y = 1 + Math.floor(rng() * (RH - 2));
    g[y][x] = "#";
  }
  if (theme === "ice") {
    for (let y = 3; y < RH - 3; y++) for (let x = 8; x < RW - 6; x++) if (rng() < 0.75) g[y][x] = "~";
  }
  if (theme === "chasm") {
    for (let y = 1; y < RH - 1; y++) {
      g[y][13] = "_";
      g[y][14] = "_";
    }
    g[7][13] = "=";
    g[7][14] = "=";
  }
  if (theme === "dark") {
    for (let i = 0; i < 6; i++) {
      const x = 2 + Math.floor(rng() * (RW - 4));
      const y = 2 + Math.floor(rng() * (RH - 4));
      g[y][x] = "*";
    }
  }
  if (theme === "pine" || theme === "trail") {
    for (let i = 0; i < 4; i++) {
      const x = 2 + Math.floor(rng() * (RW - 4));
      const y = 2 + Math.floor(rng() * (RH - 4));
      g[y][x] = "*";
    }
  }
  if (theme === "summit") {
    for (let y = 4; y < 11; y++) for (let x = 17; x < 24; x++) g[y][x] = "#";
    g[7][17] = "D";
  }
  const [rx, ry] = key.split(",").map(Number);
  const doors = {};
  if (rx > 0) {
    g[7][0] = "D";
    doors.W = { x: 0, y: 7 };
  }
  if (rx < 2) {
    g[7][RW - 1] = "D";
    doors.E = { x: RW - 1, y: 7 };
  }
  if (ry > 0) {
    g[0][13] = "D";
    doors.N = { x: 13, y: 0 };
  }
  if (ry < 2) {
    g[RH - 1][13] = "D";
    doors.S = { x: 13, y: RH - 1 };
  }
  // Carve a guaranteed path: clear row 7 and column 13, then restore theme features.
  for (let x = 1; x < RW - 1; x++) if (g[7][x] === "#") g[7][x] = ".";
  for (let y = 1; y < RH - 1; y++) if (g[y][13] === "#") g[y][13] = ".";
  if (theme === "chasm") {
    for (let y = 1; y < RH - 1; y++) {
      if (y !== 7) {
        g[y][13] = "_";
        g[y][14] = "_";
      }
    }
    g[7][13] = "=";
    g[7][14] = "=";
  }
  if (theme === "summit") {
    for (let y = 4; y < 11; y++) for (let x = 18; x < 24; x++) g[y][x] = "#";
    g[7][17] = "D";
    for (let y = 5; y < 10; y++) for (let x = 19; x < 23; x++) g[y][x] = ".";
    g[7][18] = ".";
    g[7][19] = ".";
  }
  return { grid: g, doors, enemies: [], items: [], changed: false };
}

export function makeEnemy(type, x, y) {
  const t = ENEMY_TYPES[type];
  return { type, x, y, hp: t.hp, maxhp: t.hp, stun: 0, intent: null, mark: null, slow: 0 };
}

export function placeWorldItems() {
  const put = (key, x, y, kind) => {
    G.S.regions[key].items.push({ x, y, kind });
  };
  put("1,2", 5, 4, "rope");
  put("1,2", 20, 10, "berry");
  put("0,1", 6, 5, "lantern");
  put("0,1", 19, 9, "iceAxe");
  put("0,1", 13, 4, "hermit");
  put("0,2", 4, 4, "sign");
  put("0,2", 2, 7, "exit");
  put("2,2", 21, 7, "shrineKey");
  put("2,2", 20, 4, "berry");
  put("1,1", 21, 7, "wardCharm");
  put("1,1", 5, 11, "stones");
  put("2,1", 21, 7, "beastSpear");
  put("2,1", 6, 4, "berry");
  put("0,0", 7, 7, "stones");
  put("0,0", 19, 5, "berry");
  put("1,0", 8, 10, "berry");
  put("1,0", 20, 4, "stones");

  const spawn = (key, list) => {
    const rng = regionRng(key, "foes");
    const r = G.S.regions[key];
    for (const t of list) {
      let x, y, tries = 0;
      do {
        x = 3 + Math.floor(rng() * (RW - 6));
        y = 2 + Math.floor(rng() * (RH - 4));
        tries++;
      } while (tries < 40 && r.grid[y][x] !== "." && r.grid[y][x] !== "~");
      r.enemies.push(makeEnemy(t, x, y));
    }
  };
  spawn("1,2", ["wolf", "wolf"]);
  spawn("0,1", ["wolf"]);
  spawn("1,1", ["leopard", "wolf"]);
  spawn("2,2", ["toad", "wolf"]);
  spawn("2,1", ["toad", "leopard"]);
  spawn("0,0", ["brute", "wolf"]);
  spawn("1,0", ["leopard", "brute"]);
  spawn("2,0", G.S.quest.id === "beast" ? ["beast"] : ["brute", "leopard"]);
}

export function enterRegion(key, x, y, first) {
  G.S.region = key;
  G.S.visited[key] = true;
  G.S.player.x = x;
  G.S.player.y = y;
  if (!first) log(`— ${REGIONS[key].name} —`);
  if (key === "2,1" && !G.S.player.gear.lantern) log("It is pitch dark. You can barely see your hands.", "warn");
  if (key === "2,0") {
    log(
      G.S.quest.id === "beast"
        ? "Something huge breathes in the dark of the summit den."
        : "The Summit. Whatever you came for is behind that door.",
      "warn",
    );
  }
}

export function changePass() {
  // Rockfalls block shortcuts, ice cracks into chasms, braziers die, fresh foes move in, wind rises.
  const rng = regionRng("return");
  for (const key of ["1,1", "0,0", "2,1", "1,0"]) {
    const r = G.S.regions[key];
    for (let i = 0; i < 5; i++) {
      const x = 3 + Math.floor(rng() * (RW - 6));
      const y = 2 + Math.floor(rng() * (RH - 4));
      if (r.grid[y][x] === "." && !(x === 13 || y === 7)) r.grid[y][x] = "#";
    }
    if (key === "1,1") {
      for (let y = 1; y < RH - 1; y++) {
        for (let x = 1; x < RW - 1; x++) if (r.grid[y][x] === "~" && rng() < 0.25) r.grid[y][x] = "_";
      }
    }
    if (key === "2,1") {
      for (let y = 1; y < RH - 1; y++) {
        for (let x = 1; x < RW - 1; x++) if (r.grid[y][x] === "*") r.grid[y][x] = ".";
      }
    }
    r.changed = true;
  }
  const add = (key, type) => {
    G.S.regions[key].enemies.push(makeEnemy(type, 5, 5));
  };
  add("1,2", "wolf");
  add("0,1", "leopard");
  add("1,0", "brute");
  add("0,0", "wolf");
  log("Rockfalls echo across the pass. Ice cracks. The wind rises on the ridge.", "warn");
}
