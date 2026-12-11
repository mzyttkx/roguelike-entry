// Quest completion: finishing at the Summit flips the run to the changed return pass.
import { G, log } from "./state.js";
import { changePass } from "./world.js";

export function completeQuest() {
  if (G.S.phase === "return") return;
  G.S.phase = "return";
  log(G.S.quest.done, "good");
  log("Now get back to the Trailhead exit (>). The pass has changed behind you.", "warn");
  changePass();
}

export function checkSummitObjective() {
  if (G.S.region !== "2,0" || G.S.phase !== "out") return;
  const p = G.S.player;
  if (p.x >= 18 && G.S.quest.id === "relic") {
    log("The vault opens to the Shrine Key. The Sun Relic is yours.", "good");
    completeQuest();
  }
  if (p.x >= 18 && G.S.quest.id === "curse") {
    log("The Ward Charm hums; the curse stone splits with a sound like ice on a lake.", "good");
    completeQuest();
  }
}
