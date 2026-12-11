// Rendering: the ASCII board plus panels that keep seed, region, quest, gear and intents legible.
import { ENEMY_TYPES, GEAR_INFO, REGIONS, RH, RW, TILE_COLORS } from "./config.js";
import { G, cur, enemyAt, itemAt, tileAt } from "./state.js";
import { regionLabel } from "./movement.js";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function visible(x, y) {
  const p = G.S.player;
  if (G.S.region !== "2,1") return true;
  const rad = p.gear.lantern ? 5 : 2;
  return Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= rad;
}

export function render() {
  const p = G.S.player;
  const r = cur();
  const marks = {};
  for (const e of r.enemies) if (e.mark) marks[e.mark.x + "," + e.mark.y] = true;

  let html = "";
  for (let y = 0; y < RH; y++) {
    for (let x = 0; x < RW; x++) {
      if (!visible(x, y)) {
        html += '<span style="color:#111"> </span>';
        continue;
      }
      let ch = tileAt(x, y);
      let color = TILE_COLORS[ch] || "#d6deeb";
      const it = itemAt(x, y);
      if (it) {
        if (it.kind === "hermit") {
          ch = "!";
          color = "#e3b341";
        } else if (it.kind === "sign") {
          ch = "i";
          color = "#79c0ff";
        } else if (it.kind === "exit") {
          ch = ">";
          color = G.S.phase === "return" ? "#3fb950" : "#7d8590";
        } else if (it.kind === "berry") {
          ch = "%";
          color = "#3fb950";
        } else if (it.kind === "stones") {
          ch = "o";
          color = "#c9d1d9";
        } else {
          ch = "◆";
          color = "#e3b341";
        }
      }
      if (marks[x + "," + y] && !(x === p.x && y === p.y)) {
        ch = "x";
        color = "#f85149";
      }
      const e = enemyAt(x, y);
      if (e) {
        ch = ENEMY_TYPES[e.type].ch;
        color = ENEMY_TYPES[e.type].color;
      }
      if (x === p.x && y === p.y) {
        ch = "@";
        color = marks[x + "," + y] ? "#f85149" : "#ffffff";
      }
      html += `<span style="color:${color}">${ch}</span>`;
    }
    html += "\n";
  }
  document.getElementById("board").innerHTML = html;

  const hp = "♥".repeat(Math.max(0, p.hp)) + "·".repeat(Math.max(0, p.maxhp - p.hp));
  document.getElementById("status").innerHTML =
    `HP <span class="hpbar" style="color:#f85149">${hp}</span> ${p.hp}/${p.maxhp} · Turn ${G.S.turn} · Kills ${G.S.kills}<br>` +
    `Berries ${p.berries} (Q) · Stones ${p.stones} (T) · Seed <b>${escapeHtml(G.S.seedStr)}</b>`;

  const gear = Object.keys(p.gear)
    .filter((k) => p.gear[k])
    .map((k) => `${GEAR_INFO[k].name} (${GEAR_INFO[k].desc})`);
  document.getElementById("gear").textContent = "Gear: " + (gear.length ? gear.join(" · ") : "none yet — gear gates the dangerous routes");

  const questEl = document.getElementById("quest");
  if (G.S.phase === "return") {
    questEl.innerHTML =
      `<b>${escapeHtml(G.S.quest.label)} — done.</b><br>` +
      `Return to the Trailhead exit <b>&gt;</b>. The pass has changed: rockfalls, cracked ice, dead braziers, fresh foes, ridge wind.`;
  } else if (G.S.clueHeard) {
    questEl.innerHTML =
      `<b>${escapeHtml(G.S.quest.label)}</b><br>` +
      `<span class="clue">Hermit's true clue: “${escapeHtml(G.S.quest.clue)}”</span><br>` +
      `The Summit is region 9, north-east. Gear first, glory second.`;
  } else {
    questEl.innerHTML =
      `<b>${escapeHtml(G.S.quest.label)}</b><br>` +
      `Hear the hermit's true clue on the Hermit Steps (region 4, west middle) before you climb.`;
  }

  let mm = "";
  for (let ry = 0; ry < 3; ry++) {
    for (let rx = 0; rx < 3; rx++) {
      const k = rx + "," + ry;
      mm += k === G.S.region ? "[@]" : G.S.visited[k] ? "[·]" : "[ ]";
    }
    mm += "\n";
  }
  document.getElementById("minimap").textContent = mm;
  document.getElementById("regionName").textContent =
    regionLabel(G.S.region) + (r.changed ? " — changed on the return pass" : "") + (G.S.phase === "return" ? " · RETURN" : " · outbound");

  const ints = r.enemies.map((e) => {
    const n = ENEMY_TYPES[e.type].name + " " + ENEMY_TYPES[e.type].ch;
    if (e.intent === "lunge") return `<span class="intent">${n}: will LUNGE at your tile (red @) — step aside, or shove it onto ice!</span>`;
    if (e.intent === "spit") return `<span class="intent">${n}: spit marked on your tile (red @) — move off the mark!</span>`;
    if (e.intent === "stunned") return `${n}: stunned — strike now (${e.hp} HP)`;
    if (e.intent === "smash") return `<span class="intent">${n}: will smash &amp; knock you back — mind what is behind you</span>`;
    if (e.intent === "bite") return `<span class="intent">${n}: will bite (${e.hp} HP)</span>`;
    if (e.intent === "advance") return `${n}: advancing (${e.hp} HP)${e.type === "brute" ? " — brutes move every other turn" : ""}`;
    return `${n}: stalking (${e.hp} HP)`;
  });
  document.getElementById("intents").innerHTML = ints.length ? ints.join("<br>") : "No foes here.";

  const logEl = document.getElementById("log");
  logEl.innerHTML = G.S.log.map((l) => `<div class="${l.cls}">${escapeHtml(l.msg)}</div>`).join("");
  logEl.scrollTop = logEl.scrollHeight;

  const overlay = document.getElementById("overlay");
  if (G.S.outcome) {
    document.getElementById("ovTitle").textContent = G.S.outcome.title;
    document.getElementById("ovText").textContent = G.S.outcome.text;
    overlay.style.display = "flex";
  } else {
    overlay.style.display = "none";
  }
}
