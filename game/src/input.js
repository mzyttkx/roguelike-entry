// Keyboard and button input: WASD/arrows/HJKL move and bump-attack; actions advance the turn.
import { G } from "./state.js";
import { throwStone, tryMove, useBerry } from "./actions.js";
import { advanceTurn } from "./turn.js";

export function bindInput(startRun, render) {
  const freshSeed = () => "mtn-" + Math.floor(Math.random() * 100000);
  document.addEventListener("keydown", (ev) => {
    const k = ev.key.toLowerCase();
    if (k === "r") {
      startRun(G.S.seedStr);
      return;
    }
    if (k === "n") {
      const s = freshSeed();
      document.getElementById("seedInput").value = s;
      startRun(s);
      return;
    }
    if (G.S.over) return;
    const dirs = {
      arrowup: [0, -1], w: [0, -1], k: [0, -1],
      arrowdown: [0, 1], s: [0, 1], j: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0], h: [-1, 0],
      arrowright: [1, 0], d: [1, 0], l: [1, 0],
    };
    let consumed = false;
    if (dirs[k]) {
      ev.preventDefault();
      consumed = tryMove(dirs[k][0], dirs[k][1]);
    } else if (k === ".") {
      consumed = true;
    } else if (k === "q") {
      consumed = useBerry();
    } else if (k === "t") {
      consumed = throwStone();
    } else {
      return;
    }
    if (consumed) advanceTurn();
    render();
  });
  document.getElementById("newRun").onclick = () => startRun(document.getElementById("seedInput").value.trim() || "mtn-1");
  document.getElementById("sameSeed").onclick = () => startRun(G.S.seedStr);
  document.getElementById("ovRetry").onclick = () => startRun(G.S.seedStr);
  document.getElementById("ovNew").onclick = () => {
    const s = freshSeed();
    document.getElementById("seedInput").value = s;
    startRun(s);
  };
}
