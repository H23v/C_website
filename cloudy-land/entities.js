export const ENTITY_LIBRARY = {
  birds: {
    id: "birds",
    label: "uccelli",
    appearancesPerHour: 24,
    layer: "air",
    direction: "rightToLeft",
    duration: [14, 22],
    topRange: [8, 72],
    minDistance: 5,
    glyphs: ["𓅮", "𓅯"],
    animationIntervalMs: 850,
    spawnModes: [
      { type: "single", label: "singolo", weight: 68 },
      { type: "group", label: "stormo", weight: 32, count: [4, 11], spacingMs: [120, 380] }
    ],
    onClick: "explode",
    rarityMultiplierBySky: {
      sereno: 1.35,
      "nuvoloso-chiaro": 0.95,
      "pre-tempesta": 0.28,
      tempesta: 0
    }
  },

  butterflies: {
    id: "butterflies",
    label: "farfalle",
    appearancesPerHour: 8,
    layer: "low",
    direction: "leftToRight",
    duration: [18, 27],
    // Posizione in px dal bordo basso, non in percentuale:
    // così restano davvero basse anche su schermi diversi.
    bottomRangePx: [14, 54],
    minDistance: 18,
    glyphs: ["ƸӜƷ", "𓆩𓆪"],
    animationIntervalMs: 760,
    spawnModes: [
      { type: "single", label: "singola", weight: 82 },
      { type: "group", label: "piccolo gruppo", weight: 18, count: [2, 5], spacingMs: [260, 720] }
    ],
    // Al click non esplodono: fanno un piccolo scatto verso l'alto
    // come se evitassero il puntatore, poi tornano basse.
    onClick: "avoid-up",
    rarityMultiplierBySky: {
      sereno: 1.55,
      "nuvoloso-chiaro": 0.7,
      "pre-tempesta": 0.08,
      tempesta: 0
    }
  },

  planes: {
    id: "planes",
    label: "aerei",
    appearancesPerHour: 9,
    layer: "high",
    direction: "leftToRight",
    duration: [11, 17],
    topRange: [6, 18],
    minDistance: 8,
    glyphs: ["ᯓ ✈︎"],
    spawnModes: [{ type: "single", label: "singolo", weight: 100 }],
    onClick: null,
    onHover: "flight-flag",
    flightFlagSource: "weighted-live-ready",
    rarityMultiplierBySky: {
      sereno: 1.25,
      "nuvoloso-chiaro": 0.95,
      "pre-tempesta": 0.22,
      tempesta: 0
    }
  },

  groundSigns: {
    id: "groundSigns",
    label: "segni bassi",
    appearancesPerHour: 2,
    layer: "ground",
    direction: "leftToRight",
    duration: [22, 32],
    topRange: [82, 93],
    minDistance: 9,
    glyphs: ["𓂃 ࣪˖ ִֶָ𐀔", "𓂃 ࣪˖ ִֶཐི༏ཋྀ"],
    animationIntervalMs: 1200,
    spawnModes: [{ type: "single", label: "singolo", weight: 100 }],
    onClick: null,
    rarityMultiplierBySky: {
      sereno: 0.65,
      "nuvoloso-chiaro": 1,
      "pre-tempesta": 1.75,
      tempesta: 0.2
    }
  },

  stormEcho: {
    id: "stormEcho",
    label: "evento raro di tempesta",
    appearancesPerHour: 0.7,
    layer: "omen",
    direction: "rightToLeft",
    duration: [26, 38],
    topRange: [36, 70],
    minDistance: 15,
    glyphs: ["༄", "༆", "༄"],
    animationIntervalMs: 520,
    spawnModes: [{ type: "single", label: "singolo", weight: 100 }],
    onClick: "vanish",
    rarityMultiplierBySky: {
      sereno: 0,
      "nuvoloso-chiaro": 0.05,
      "pre-tempesta": 0.9,
      tempesta: 2.4
    }
  },

  impossibleBird: {
    id: "impossibleBird",
    label: "apparizione quasi mitologica",
    appearancesPerHour: 0.16,
    layer: "myth",
    direction: "leftToRight",
    duration: [32, 46],
    topRange: [18, 48],
    minDistance: 18,
    glyphs: ["𓆃", "𓆄"],
    animationIntervalMs: 1000,
    spawnModes: [{ type: "single", label: "singolo", weight: 100 }],
    onClick: "pulse",
    rarityMultiplierBySky: {
      sereno: 0.55,
      "nuvoloso-chiaro": 0.85,
      "pre-tempesta": 1.45,
      tempesta: 0.35
    }
  }
};

export const SKY_STATES = [
  {
    id: "sereno",
    label: "sereno con poche nuvole",
    weight: 34,
    cycleDurationMs: [32000, 52000],
    cloudSpawnEveryMs: [8500, 13500],
    cloudBurstCount: [1, 2],
    cloudSpeed: [68, 105],
    cloudOpacity: [0.48, 0.78],
    heavyCloudChance: 0.04,
    lightningChance: 0,
    lightningClickableChance: 0,
    globalEntityMultiplier: 1.18,
    atmosphereGlyph: ["°.", ". ݁˖  . ݁"]
  },
  {
    id: "nuvoloso-chiaro",
    label: "nuvoloso ma chiaro",
    weight: 31,
    cycleDurationMs: [36000, 58000],
    cloudSpawnEveryMs: [4200, 7600],
    cloudBurstCount: [1, 3],
    cloudSpeed: [74, 116],
    cloudOpacity: [0.62, 0.92],
    heavyCloudChance: 0.16,
    lightningChance: 0,
    lightningClickableChance: 0,
    globalEntityMultiplier: 0.9,
    atmosphereGlyph: ["｡ .°• ｡", "⊹ ࣪ ˖"]
  },
  {
    id: "pre-tempesta",
    label: "procinto di tempesta",
    weight: 22,
    cycleDurationMs: [28000, 44000],
    cloudSpawnEveryMs: [2300, 4600],
    cloudBurstCount: [2, 5],
    cloudSpeed: [82, 128],
    cloudOpacity: [0.78, 1],
    heavyCloudChance: 0.48,
    lightningChance: 0.04,
    lightningClickableChance: 0.15,
    globalEntityMultiplier: 0.54,
    atmosphereGlyph: "˳࿐༉꠶"
  },
  {
    id: "tempesta",
    label: "tempesta con fulmini",
    weight: 13,
    cycleDurationMs: [22000, 38000],
    cloudSpawnEveryMs: [1200, 2800],
    cloudBurstCount: [3, 7],
    cloudSpeed: [86, 138],
    cloudOpacity: [0.88, 1],
    heavyCloudChance: 0.68,
    lightningChance: 0.38,
    lightningClickableChance: 0.5,
    globalEntityMultiplier: 0.18,
    atmosphereGlyph: ["࿐ ࿔*:･ﾟ", "༄˖°.", "🍃.ೃ࿔*:･"]
  }
];

export const CLOUD_TEMPLATES = [
`╭◜◝  ͡  ◜  ͡  ╮         ╭◜◝  ͡  ◜◝  ͡  ◝╮
(                       )  ㅤ (    ㅤㅤㅤㅤ       )
╰◟◞  ͜  ╭◜◝  ͡ ◜◝  ͡  ◝  ͡  ╮◞◟◞ ╯
ㅤㅤ ㅤ (           ㅤ             )
　　    ╰◟◞  ͜  ◟◞  ͜  ◟◞ ╯`,
`╭◜◝  ͡  ◜    ͡  ╮
(    ㅤㅤㅤㅤ        )
╰ ◟    ◞  ͜  ╮◞◟`,
`     ╭◜◝  ͡  ◜  ͡  ╮
  ╭◜◝               ◝╮
 (                       )
  ╰◟◞  ͜  ◟◞  ͜  ◟◞╯`,
`   ╭◜◝  ͡   ◜◝  ͡  ╮
 (       ㅤㅤㅤ        )
   ╰◟◞  ͜  ◟◞  ͜  ╯`
];


// Tabella locale pronta per essere sostituita da dati real-time.
// weight = probabilità relativa del fumetto bandiera quando passi sopra un aereo.
// In futuro questa lista può essere aggiornata via API voli / ADS-B.
export const FLIGHT_DIRECTION_STATS = [
  { flag: "🇮🇹", label: "Italia", direction: "locale / nazionale", weight: 28 },
  { flag: "🇩🇪", label: "Germania", direction: "nord", weight: 18 },
  { flag: "🇫🇷", label: "Francia", direction: "ovest", weight: 14 },
  { flag: "🇪🇸", label: "Spagna", direction: "sud-ovest", weight: 10 },
  { flag: "🇬🇧", label: "Regno Unito", direction: "nord-ovest", weight: 8 },
  { flag: "🇳🇱", label: "Paesi Bassi", direction: "nord", weight: 7 },
  { flag: "🇨🇭", label: "Svizzera", direction: "nord-ovest", weight: 6 },
  { flag: "🇦🇹", label: "Austria", direction: "nord-est", weight: 5 },
  { flag: "🇬🇷", label: "Grecia", direction: "sud-est", weight: 4 }
];
