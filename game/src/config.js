// Static game data: the nine-region mountain pass, the three quests, gear, foes and tile colours.
export const RW = 26;
export const RH = 15;

export const REGIONS = {
  "0,2": { n: 1, name: "Trailhead", theme: "trail" },
  "1,2": { n: 2, name: "Pine Hollow", theme: "pine" },
  "2,2": { n: 3, name: "Chasm Bridge", theme: "chasm" },
  "0,1": { n: 4, name: "Hermit Steps", theme: "hermit" },
  "1,1": { n: 5, name: "Frozen Creek", theme: "ice" },
  "2,1": { n: 6, name: "Dark Hollow", theme: "dark" },
  "0,0": { n: 7, name: "Scree Slope", theme: "scree" },
  "1,0": { n: 8, name: "Wind Ridge", theme: "wind" },
  "2,0": { n: 9, name: "The Summit", theme: "summit" },
};

export const QUESTS = [
  {
    id: "relic",
    label: "Recover the Sun Relic",
    gear: "shrineKey",
    gearName: "Shrine Key",
    clue: "The Sun Relic sleeps in the Summit vault. Its key crossed the Chasm Bridge years ago — bring a rope, take the key, and open what the mountain locked.",
    done: "You lift the Sun Relic. Behind you, the pass groans and shifts.",
  },
  {
    id: "curse",
    label: "Break the Frost Curse",
    gear: "wardCharm",
    gearName: "Ward Charm",
    clue: "A frost curse stone stands on the Summit. Only a ward charm can touch it — one lies beyond the Frozen Creek ice. Mind your footing; an ice axe helps.",
    done: "The curse stone cracks and sighs out its cold. Behind you, the pass groans and shifts.",
  },
  {
    id: "beast",
    label: "Drive out the Summit Beast",
    gear: "beastSpear",
    gearName: "Beast-Bane Spear",
    clue: "A great beast dens on the Summit, hide like bark. Ordinary blows glance off — a beast-bane spear waits in the Dark Hollow. Take a lantern, or the dark will take you first.",
    done: "The beast flees down the far slope, bellowing. Behind you, the pass groans and shifts.",
  },
];

export const GEAR_INFO = {
  rope: { name: "Rope", desc: "cross chasms _" },
  lantern: { name: "Lantern", desc: "see in Dark Hollow" },
  iceAxe: { name: "Ice Axe", desc: "no sliding on ice ~" },
  shrineKey: { name: "Shrine Key", desc: "opens the Summit vault" },
  wardCharm: { name: "Ward Charm", desc: "touch the curse stone" },
  beastSpear: { name: "Beast-Bane Spear", desc: "pierces the beast's hide" },
};

export const ENEMY_TYPES = {
  wolf: { ch: "w", name: "Wolf", hp: 2, dmg: 1, color: "#c9d1d9" },
  leopard: { ch: "L", name: "Snow Leopard", hp: 3, dmg: 1, color: "#e3b341" },
  toad: { ch: "s", name: "Spitting Toad", hp: 2, dmg: 1, color: "#3fb950" },
  brute: { ch: "B", name: "Yeti Brute", hp: 6, dmg: 2, color: "#f85149" },
  beast: { ch: "M", name: "Summit Beast", hp: 10, dmg: 2, color: "#ff7b72" },
};

export const TILE_COLORS = {
  "#": "#8b949e",
  ".": "#3d444d",
  "~": "#79c0ff",
  "_": "#b083f0",
  "*": "#f0883e",
  ">": "#3fb950",
  "!": "#e3b341",
  "@": "#ffffff",
  "+": "#f85149",
  "%": "#3fb950",
  x: "#f85149",
  D: "#d29922",
  "=": "#a371f7",
};
