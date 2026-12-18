/* Nordheim — speldata: skills, items, recepten, bronnen, vijanden, kaart */

/* ---------- XP-tabel (OSRS-curver) ---------- */
const XP_TABLE = (() => {
  const table = [0, 0];
  let pts = 0;
  for (let lvl = 2; lvl <= 99; lvl++) {
    pts += Math.floor((lvl - 1) + 300 * Math.pow(2, (lvl - 1) / 7));
    table[lvl] = Math.floor(pts / 4);
  }
  return table;
})();

/* ---------- Skills ---------- */
const SKILL_CATEGORIES = {
  gather:  'Verzamelen',
  artisan: 'Ambachten',
  combat:  'Strijd'
};

const SKILLS = [
  { id: 'houthakken',   name: 'Houthakken',    icon: '🪓', cat: 'gather'  },
  { id: 'mijnbouw',     name: 'Mijnbouw',      icon: '⛏️', cat: 'gather'  },
  { id: 'vissen',       name: 'Vissen',        icon: '🎣', cat: 'gather'  },
  { id: 'jacht',        name: 'Jacht',         icon: '🦌', cat: 'gather'  },
  { id: 'kruidenier',   name: 'Kruidenier',    icon: '🌿', cat: 'gather'  },
  { id: 'akkerbouw',    name: 'Akkerbouw',     icon: '🌾', cat: 'gather'  },
  { id: 'strandschatten', name: 'Strandschatten', icon: '🐚', cat: 'gather' },
  { id: 'smeden',       name: 'Smeden',        icon: '🔨', cat: 'artisan' },
  { id: 'houtbewerking', name: 'Houtbewerking', icon: '🪚', cat: 'artisan' },
  { id: 'leder',        name: 'Lederen',       icon: '🧤', cat: 'artisan' },
  { id: 'weven',        name: 'Weven',         icon: '🧶', cat: 'artisan' },
  { id: 'brouwen',      name: 'Brouwen',       icon: '🍺', cat: 'artisan' },
  { id: 'koken',        name: 'Koken',         icon: '🍲', cat: 'artisan' },
  { id: 'runesnijden',  name: 'Runesnijden',   icon: 'ᚱ', cat: 'artisan' },
  { id: 'scheepsbouw',  name: 'Scheepsbouw',   icon: '⛵', cat: 'artisan' },
  { id: 'wapenkunde',   name: 'Wapenkunde',    icon: '⚔️', cat: 'combat' },
  { id: 'boogschieten', name: 'Boogschieten',  icon: '🏹', cat: 'combat' },
  { id: 'schildkunst',  name: 'Schildkunst',   icon: '🛡️', cat: 'combat' },
  { id: 'seidr',        name: 'Seiðr',         icon: '✨', cat: 'combat' },
  { id: 'sluipkunst',   name: 'Sluipkunst',    icon: '🌒', cat: 'combat' }
];

/* ---------- Items ---------- */
const ITEMS = {
  /* grondstoffen */
  dennenhout:   { name: 'Dennenhout',    icon: '🌲' },
  eikenhout:    { name: 'Eikenhout',     icon: '🌳' },
  ijshout:      { name: 'Ijshout',       icon: '🧊' },
  drijfhout:    { name: 'Drijfhout',     icon: '🪵' },
  kopererts:    { name: 'Kopererts',     icon: '🟠' },
  tinerts:      { name: 'Tinerts',       icon: '⚪' },
  ijzererts:    { name: 'Ijzererts',     icon: '🪨' },
  zilvererts:   { name: 'Zilvererts',    icon: '💎' },
  runeerts:     { name: 'Runeerts',      icon: '🔮' },
  haring:       { name: 'Rauwe haring',  icon: '🐟' },
  kabeljauw:    { name: 'Rauwe kabeljauw', icon: '🐠' },
  zalm:         { name: 'Rauwe zalm',    icon: '🐡' },
  walvisvlees:  { name: 'Walvisvlees',   icon: '🐋' },
  konijn:       { name: 'Konijn',        icon: '🐇' },
  hertenvlees:  { name: 'Hertenvlees',   icon: '🦌' },
  berenvlees:   { name: 'Berenvlees',    icon: '🐻' },
  huid:         { name: 'Huid',          icon: '📄' },
  bont:         { name: 'Bont',          icon: '🧥' },
  bergamille:   { name: 'Bergamille',    icon: '🌿' },
  moerasalrune: { name: 'Moerasalrune',  icon: '☘️' },
  ijsbloem:     { name: 'Ijsbloem',      icon: '❄️' },
  honingraat:   { name: 'Honingraat',    icon: '🍯' },
  gerst:        { name: 'Gerst',         icon: '🌾' },
  vlas:         { name: 'Vlas',          icon: '🌱' },
  wol:          { name: 'Wol',           icon: '🐑' },
  amber:        { name: 'Amber',         icon: '🟡' },
  schelpen:     { name: 'Schelpen',      icon: '🐚' },

  /* tussenproducten */
  bronzenstaaf: { name: 'Bronzen staaf', icon: '🟤' },
  ijzerenstaaf: { name: 'Ijzeren staaf', icon: '⬛' },
  zilverenstaaf:{ name: 'Zilveren staaf', icon: '⬜' },
  runestaaf:    { name: 'Runestaaf',     icon: '🟪' },
  spijkers:     { name: 'Ijzeren spijkers', icon: '🔩' },
  planken:      { name: 'Eiken planken', icon: '🪵' },
  leder:        { name: 'Leder',         icon: '🟫' },
  linnen:       { name: 'Linnen',        icon: '🧵' },
  zeil:         { name: 'Zeil',          icon: '🏳️' },
  deken:        { name: 'Wollen deken',  icon: '🛏️' },

  /* eten */
  geroosterdeharing: { name: 'Geroosterde haring', icon: '🍢', kind: 'food', heal: 4 },
  brood:             { name: 'Platbrood',          icon: '🍞', kind: 'food', heal: 5 },
  gebakkenkabeljauw: { name: 'Gebakken kabeljauw', icon: '🍤', kind: 'food', heal: 7 },
  stoofpot:          { name: 'Stoofpot',           icon: '🍲', kind: 'food', heal: 15 },
  gezoutenzalm:      { name: 'Gezouten zalm',      icon: '🍣', kind: 'food', heal: 12 },
  walvisgebraad:     { name: 'Walvisgebraad',      icon: '🍖', kind: 'food', heal: 20 },
  bier:              { name: 'Gerstebier',         icon: '🍺', kind: 'food', heal: 3 },
  mede:              { name: 'Mede',               icon: '🍯', kind: 'food', heal: 10 },

  /* runen */
  moordrune: { name: 'Moordrune', icon: 'ᛗ', kind: 'rune' },
  helerune:  { name: 'Helerune',  icon: 'ᚺ', kind: 'rune' },
  stormrune: { name: 'Stormrune', icon: 'ᛊ', kind: 'rune' },

  /* wapens */
  vuurstenenbijl: { name: 'Vuurstenen bijl', icon: '🪓', kind: 'weapon', style: 'wapenkunde', dmg: 4, level: 1 },
  ijzerenbijl:    { name: 'Ijzeren bijl',    icon: '🪓', kind: 'weapon', style: 'wapenkunde', dmg: 8, level: 10 },
  jachtboog:      { name: 'Jachtboog',       icon: '🏹', kind: 'weapon', style: 'boogschieten', dmg: 6, level: 5 },
  langboog:       { name: 'Langboog',        icon: '🏹', kind: 'weapon', style: 'boogschieten', dmg: 11, level: 25 },
  runegesmedebijl:{ name: 'Runegesmede bijl',icon: '🪓', kind: 'weapon', style: 'wapenkunde', dmg: 15, level: 40 },

  /* schilden */
  rondschild:   { name: 'Rond schild',    icon: '🛡️', kind: 'shield', block: 0.15, level: 1 },
  bikschild:    { name: 'Bikschild',      icon: '🛡️', kind: 'shield', block: 0.28, level: 15 },
  runebikschild:{ name: 'Runebikschild',  icon: '🛡️', kind: 'shield', block: 0.40, level: 40 },

  /* mijlpaal */
  drakkar: { name: 'Drakkar', icon: '🚢', kind: 'milestone' }
};

/* ---------- Recepten ---------- */
const RECIPES = [
  /* Smeden */
  { id: 'smelt-brons',  skill: 'smeden', level: 1,  ticks: 2, xp: 6,
    inputs: { kopererts: 1, tinerts: 1 }, output: { bronzenstaaf: 1 } },
  { id: 'smelt-ijzer',  skill: 'smeden', level: 10, ticks: 2, xp: 13,
    inputs: { ijzererts: 1 }, output: { ijzerenstaaf: 1 } },
  { id: 'smelt-zilver', skill: 'smeden', level: 25, ticks: 3, xp: 26,
    inputs: { zilvererts: 2 }, output: { zilverenstaaf: 1 } },
  { id: 'smelt-rune',   skill: 'smeden', level: 55, ticks: 4, xp: 60,
    inputs: { runeerts: 1, ijzerenstaaf: 1 }, output: { runestaaf: 1 } },
  { id: 'spijkers',     skill: 'smeden', level: 8,  ticks: 2, xp: 10,
    inputs: { ijzerenstaaf: 1 }, output: { spijkers: 5 } },
  { id: 'maak-ijzerenbijl', skill: 'smeden', level: 15, ticks: 3, xp: 45,
    inputs: { ijzerenstaaf: 2, eikenhout: 1 }, output: { ijzerenbijl: 1 } },
  { id: 'maak-bikschild', skill: 'smeden', level: 20, ticks: 3, xp: 55,
    inputs: { ijzerenstaaf: 2, planken: 1, leder: 1 }, output: { bikschild: 1 } },

  /* Houtbewerking */
  { id: 'zaag-planken', skill: 'houtbewerking', level: 1,  ticks: 2, xp: 8,
    inputs: { eikenhout: 1 }, output: { planken: 2 } },
  { id: 'maak-jachtboog', skill: 'houtbewerking', level: 10, ticks: 3, xp: 30,
    inputs: { dennenhout: 3 }, output: { jachtboog: 1 } },
  { id: 'maak-rondschild', skill: 'houtbewerking', level: 5, ticks: 2, xp: 20,
    inputs: { planken: 2 }, output: { rondschild: 1 } },
  { id: 'maak-langboog', skill: 'houtbewerking', level: 30, ticks: 4, xp: 75,
    inputs: { eikenhout: 5 }, output: { langboog: 1 } },

  /* Lederen */
  { id: 'looien', skill: 'leder', level: 1, ticks: 2, xp: 6,
    inputs: { huid: 1 }, output: { leder: 1 } },
  { id: 'bere-leder', skill: 'leder', level: 30, ticks: 3, xp: 30,
    inputs: { bont: 2, huid: 2 }, output: { leder: 3 } },

  /* Weven */
  { id: 'weef-linnen', skill: 'weven', level: 1,  ticks: 2, xp: 8,
    inputs: { vlas: 2 }, output: { linnen: 1 } },
  { id: 'weef-deken',  skill: 'weven', level: 5,  ticks: 2, xp: 12,
    inputs: { wol: 3 }, output: { deken: 1 } },
  { id: 'naai-zeil',   skill: 'weven', level: 15, ticks: 3, xp: 30,
    inputs: { linnen: 3 }, output: { zeil: 1 } },

  /* Brouwen */
  { id: 'brouw-bier', skill: 'brouwen', level: 1,  ticks: 4, xp: 18,
    inputs: { gerst: 2 }, output: { bier: 2 } },
  { id: 'brouw-mede', skill: 'brouwen', level: 20, ticks: 5, xp: 40,
    inputs: { honingraat: 2 }, output: { mede: 2 } },

  /* Koken */
  { id: 'kook-haring',   skill: 'koken', level: 1,  ticks: 2, xp: 12,
    inputs: { haring: 1 }, output: { geroosterdeharing: 1 } },
  { id: 'bak-brood',     skill: 'koken', level: 5,  ticks: 2, xp: 15,
    inputs: { gerst: 2 }, output: { brood: 1 } },
  { id: 'kook-kabeljauw', skill: 'koken', level: 10, ticks: 2, xp: 25,
    inputs: { kabeljauw: 1 }, output: { gebakkenkabeljauw: 1 } },
  { id: 'maak-stoofpot', skill: 'koken', level: 15, ticks: 3, xp: 40,
    inputs: { hertenvlees: 1, bergamille: 1 }, output: { stoofpot: 2 } },
  { id: 'zout-zalm',     skill: 'koken', level: 25, ticks: 2, xp: 45,
    inputs: { zalm: 1 }, output: { gezoutenzalm: 1 } },
  { id: 'braad-walvis',  skill: 'koken', level: 40, ticks: 4, xp: 90,
    inputs: { walvisvlees: 1, ijsbloem: 1 }, output: { walvisgebraad: 1 } },

  /* Runesnijden */
  { id: 'snij-moordrune', skill: 'runesnijden', level: 50, ticks: 3, xp: 30,
    inputs: { runestaaf: 1 }, output: { moordrune: 1 } },
  { id: 'snij-helerune',  skill: 'runesnijden', level: 55, ticks: 3, xp: 32,
    inputs: { runestaaf: 1 }, output: { helerune: 1 } },
  { id: 'snij-stormrune', skill: 'runesnijden', level: 60, ticks: 3, xp: 35,
    inputs: { runestaaf: 1 }, output: { stormrune: 1 } },
  { id: 'smeed-runebijl', skill: 'runesnijden', level: 60, ticks: 5, xp: 130,
    inputs: { ijzerenbijl: 1, runestaaf: 2, moordrune: 1, zilverenstaaf: 1 },
    output: { runegesmedebijl: 1 } },
  { id: 'smeed-runeschild', skill: 'runesnijden', level: 60, ticks: 5, xp: 130,
    inputs: { bikschild: 1, runestaaf: 2, helerune: 1 }, output: { runebikschild: 1 } },

  /* Scheepsbouw */
  { id: 'schip-kiel', skill: 'scheepsbouw', level: 20, ticks: 4, xp: 60,
    inputs: { planken: 10 }, output: { kiel: 1 } },
  { id: 'schip-romp', skill: 'scheepsbouw', level: 30, ticks: 5, xp: 110,
    inputs: { planken: 20, spijkers: 20 }, output: { romp: 1 } },
  { id: 'schip-mast', skill: 'scheepsbouw', level: 40, ticks: 4, xp: 90,
    inputs: { dennenhout: 5, spijkers: 10, zeil: 1 }, output: { mast: 1 } },
  { id: 'schip-drakkar', skill: 'scheepsbouw', level: 50, ticks: 8, xp: 400,
    inputs: { kiel: 1, romp: 1, mast: 1, zeil: 4, runestaaf: 2, zilverenstaaf: 2 },
    output: { drakkar: 1 } }
];

/* Scheepsonderdelen (tussenproducten die alleen voor het schip bestaan) */
ITEMS.kiel = { name: 'Scheepskiel', icon: '📏' };
ITEMS.romp = { name: 'Scheepsromp', icon: '🛶' };
ITEMS.mast = { name: 'Mast',        icon: '🪧' };

/* ---------- Bronnen op de kaart ---------- */
const NODES = {
  /* Houthakken */
  den1:  { name: 'Dennenbos',  icon: '🌲', tile: [3, 0], skill: 'houthakken', level: 1,  xp: 18, ticks: 3, item: 'dennenhout', qty: [1, 2], charges: [5, 7], respawn: 20 },
  den2:  { name: 'Dennenbos',  icon: '🌲', tile: [4, 1], skill: 'houthakken', level: 1,  xp: 18, ticks: 3, item: 'dennenhout', qty: [1, 2], charges: [5, 7], respawn: 20 },
  den3:  { name: 'Dennenbos',  icon: '🌲', tile: [2, 1], skill: 'houthakken', level: 1,  xp: 18, ticks: 3, item: 'dennenhout', qty: [1, 2], charges: [5, 7], respawn: 20 },
  den4:  { name: 'Dennenbos',  icon: '🌲', tile: [1, 7], skill: 'houthakken', level: 1,  xp: 18, ticks: 3, item: 'dennenhout', qty: [1, 2], charges: [5, 7], respawn: 20 },
  eik1:  { name: 'Eik',        icon: '🌳', tile: [3, 1], skill: 'houthakken', level: 10, xp: 30, ticks: 4, item: 'eikenhout', qty: [1, 2], charges: [4, 6], respawn: 26 },
  eik2:  { name: 'Eik',        icon: '🌳', tile: [3, 2], skill: 'houthakken', level: 10, xp: 30, ticks: 4, item: 'eikenhout', qty: [1, 2], charges: [4, 6], respawn: 26 },
  eik3:  { name: 'Eik',        icon: '🌳', tile: [0, 3], skill: 'houthakken', level: 10, xp: 30, ticks: 4, item: 'eikenhout', qty: [1, 2], charges: [4, 6], respawn: 26 },
  ijshout1: { name: 'Ijshout', icon: '🧊', tile: [0, 0], skill: 'houthakken', level: 40, xp: 80, ticks: 6, item: 'ijshout', qty: [1, 1], charges: [3, 4], respawn: 40 },

  /* Mijnbouw */
  koper1:   { name: 'Koperader',  icon: '🟠', tile: [1, 0], skill: 'mijnbouw', level: 1,  xp: 20, ticks: 4, items: [{ id: 'kopererts', qty: [1, 2] }, { id: 'tinerts', qty: [1, 2] }], charges: [5, 8], respawn: 22 },
  ijzer1:   { name: 'IJzerader',  icon: '🪨', tile: [2, 0], skill: 'mijnbouw', level: 10, xp: 40, ticks: 5, item: 'ijzererts', qty: [1, 2], charges: [4, 6], respawn: 28 },
  zilver1:  { name: 'Zilverader', icon: '💎', tile: [0, 1], skill: 'mijnbouw', level: 25, xp: 70, ticks: 6, item: 'zilvererts', qty: [1, 1], charges: [3, 5], respawn: 36 },
  rune1:    { name: 'Runeader',   icon: '🔮', tile: [1, 1], skill: 'mijnbouw', level: 50, xp: 140, ticks: 8, item: 'runeerts', qty: [1, 1], charges: [2, 3], respawn: 50 },

  /* Vissen */
  haring1:  { name: 'Haringplek',   icon: '🐟', tile: [8, 0],  skill: 'vissen', level: 1,  xp: 16, ticks: 3, item: 'haring', qty: [1, 2], charges: null, respawn: 0 },
  haring2:  { name: 'Haringplek',   icon: '🐟', tile: [9, 4],  skill: 'vissen', level: 1,  xp: 16, ticks: 3, item: 'haring', qty: [1, 2], charges: null, respawn: 0 },
  kabeljauw1: { name: 'Kabeljauwgrond', icon: '🐠', tile: [9, 1], skill: 'vissen', level: 10, xp: 34, ticks: 4, item: 'kabeljauw', qty: [1, 1], charges: null, respawn: 0 },
  zalm1:    { name: 'Zalmstroom',   icon: '🐡', tile: [10, 3], skill: 'vissen', level: 25, xp: 60, ticks: 5, item: 'zalm', qty: [1, 1], charges: null, respawn: 0 },
  walvis1:  { name: 'Walvissen',    icon: '🐋', tile: [11, 6], skill: 'vissen', level: 45, xp: 160, ticks: 9, item: 'walvisvlees', qty: [1, 2], charges: null, respawn: 0 },

  /* Jacht */
  konijn1:  { name: 'Konijnenholt', icon: '🐇', tile: [0, 4], skill: 'jacht', level: 1,  xp: 16, ticks: 3, items: [{ id: 'konijn', qty: [1, 1] }, { id: 'huid', qty: [1, 1], chance: 0.5 }], charges: [4, 6], respawn: 18 },
  herten1:  { name: 'Hertengebied', icon: '🦌', tile: [2, 5], skill: 'jacht', level: 10, xp: 40, ticks: 5, items: [{ id: 'hertenvlees', qty: [1, 2] }, { id: 'huid', qty: [1, 1], chance: 0.6 }, { id: 'bont', qty: [1, 1], chance: 0.25 }], charges: [3, 5], respawn: 26 },
  beren1:   { name: 'Berengrot',    icon: '🐻', tile: [2, 7], skill: 'jacht', level: 30, xp: 95, ticks: 7, items: [{ id: 'berenvlees', qty: [1, 2] }, { id: 'bont', qty: [1, 2] }], charges: [2, 3], respawn: 40 },

  /* Kruidenier */
  bergamille1: { name: 'Bergamille', icon: '🌿', tile: [5, 2], skill: 'kruidenier', level: 1,  xp: 12, ticks: 2, item: 'bergamille', qty: [1, 2], charges: [4, 6], respawn: 16 },
  alrune1:     { name: 'Moerasalrune', icon: '☘️', tile: [5, 4], skill: 'kruidenier', level: 15, xp: 32, ticks: 3, item: 'moerasalrune', qty: [1, 1], charges: [3, 5], respawn: 22 },
  ijsbloem1:   { name: 'Ijsbloem',   icon: '❄️', tile: [2, 2], skill: 'kruidenier', level: 35, xp: 65, ticks: 4, item: 'ijsbloem', qty: [1, 1], charges: [2, 4], respawn: 30 },

  /* Akkerbouw */
  gerst1:   { name: 'Gerstveld',  icon: '🌾', tile: [3, 3], skill: 'akkerbouw', level: 1, xp: 14, ticks: 3, item: 'gerst', qty: [1, 3], charges: [4, 6], respawn: 16 },
  vlas1:    { name: 'Vlasveld',   icon: '🌱', tile: [4, 3], skill: 'akkerbouw', level: 10, xp: 28, ticks: 3, item: 'vlas', qty: [1, 2], charges: [4, 6], respawn: 18 },
  schapen1: { name: 'Schapenwei', icon: '🐑', tile: [5, 3], skill: 'akkerbouw', level: 5, xp: 20, ticks: 3, item: 'wol', qty: [1, 3], charges: [4, 6], respawn: 18 },

  /* Strandschatten */
  strand1:  { name: 'Strandkam',  icon: '🐚', tile: [6, 1], skill: 'strandschatten', level: 1, xp: 14, ticks: 2, items: [{ id: 'schelpen', qty: [1, 3] }, { id: 'drijfhout', qty: [1, 1], chance: 0.4 }, { id: 'amber', qty: [1, 1], chance: 0.12 }], charges: null, respawn: 0 },
  strand2:  { name: 'Strandkam',  icon: '🐚', tile: [7, 5], skill: 'strandschatten', level: 1, xp: 14, ticks: 2, items: [{ id: 'schelpen', qty: [1, 3] }, { id: 'drijfhout', qty: [1, 1], chance: 0.4 }, { id: 'amber', qty: [1, 1], chance: 0.12 }], charges: null, respawn: 0 },

  /* Plundertocht (na de drakkar) */
  plunder1: { name: 'Plundertocht', icon: '⚔️', tile: [6, 6], skill: 'sluipkunst', level: 15, xp: 120, ticks: 6,
    items: [{ id: 'zilverenstaaf', qty: [1, 1], chance: 0.35 }, { id: 'linnen', qty: [2, 4], chance: 0.7 }, { id: 'mede', qty: [1, 2], chance: 0.6 }, { id: 'amber', qty: [1, 2], chance: 0.3 }],
    charges: [3, 4], respawn: 60, raid: true }
};

/* ---------- Vijanden ---------- */
const ENEMIES = {
  wolf:     { name: 'Wolf',       icon: '🐺', tile: [4, 0], level: 2,  hp: 16,  maxhit: 3,  acc: 0.55, xp: 18,
              loot: [{ id: 'bont', chance: 0.5, qty: [1, 1] }, { id: 'konijn', chance: 0.3, qty: [1, 1] }] },
  wolf2:    { name: 'Wolf',       icon: '🐺', tile: [1, 3], level: 2,  hp: 16,  maxhit: 3,  acc: 0.55, xp: 18,
              loot: [{ id: 'bont', chance: 0.5, qty: [1, 1] }, { id: 'konijn', chance: 0.3, qty: [1, 1] }] },
  rover1:   { name: 'Struikrover', icon: '🗡️', tile: [0, 5], level: 6, hp: 28, maxhit: 4, acc: 0.6, xp: 35,
              loot: [{ id: 'linnen', chance: 0.4, qty: [1, 2] }, { id: 'brood', chance: 0.5, qty: [1, 1] }, { id: 'zilvererts', chance: 0.15, qty: [1, 1] }] },
  rover2:   { name: 'Struikrover', icon: '🗡️', tile: [0, 7], level: 6, hp: 28, maxhit: 4, acc: 0.6, xp: 35,
              loot: [{ id: 'linnen', chance: 0.4, qty: [1, 2] }, { id: 'brood', chance: 0.5, qty: [1, 1] }, { id: 'zilvererts', chance: 0.15, qty: [1, 1] }] },
  draugr1:  { name: 'Draugr',     icon: '💀', tile: [4, 6], level: 14, hp: 55,  maxhit: 6,  acc: 0.65, xp: 80,
              loot: [{ id: 'ijzererts', chance: 0.6, qty: [1, 3] }, { id: 'runeerts', chance: 0.08, qty: [1, 1] }, { id: 'moordrune', chance: 0.06, qty: [1, 1] }] },
  draugr2:  { name: 'Draugr',     icon: '💀', tile: [5, 7], level: 14, hp: 55,  maxhit: 6,  acc: 0.65, xp: 80,
              loot: [{ id: 'ijzererts', chance: 0.6, qty: [1, 3] }, { id: 'runeerts', chance: 0.08, qty: [1, 1] }, { id: 'moordrune', chance: 0.06, qty: [1, 1] }] },
  trol1:    { name: 'Bergtrol',   icon: '👹', tile: [0, 2], level: 28, hp: 110, maxhit: 9,  acc: 0.7,  xp: 170,
              loot: [{ id: 'runeerts', chance: 0.25, qty: [1, 1] }, { id: 'ijshout', chance: 0.4, qty: [1, 2] }, { id: 'zilverenstaaf', chance: 0.2, qty: [1, 1] }] },
  jotun1:   { name: 'Jotun',      icon: '❄️', tile: [1, 2], level: 50, hp: 240, maxhit: 14, acc: 0.75, xp: 500, boss: true,
              loot: [{ id: 'runestaaf', chance: 1, qty: [1, 2] }, { id: 'runeerts', chance: 0.8, qty: [1, 3] }, { id: 'ijsbloem', chance: 0.6, qty: [1, 2] }, { id: 'moordrune', chance: 0.4, qty: [1, 2] }] },
  kustwacht1: { name: 'Kustwacht', icon: '🛡️', tile: [7, 7], level: 35, hp: 140, maxhit: 10, acc: 0.7, xp: 260, raid: true,
              loot: [{ id: 'zilverenstaaf', chance: 0.7, qty: [1, 2] }, { id: 'mede', chance: 0.5, qty: [1, 2] }, { id: 'bont', chance: 0.6, qty: [2, 4] }, { id: 'amber', chance: 0.3, qty: [1, 2] }] }
};

/* ---------- Kaart ---------- */
/* W = zee, S = strand, B = bos, G = gebergte, V = vlakte, M = moeras, D = dorp */
const MAP_ROWS = [
  'GGGBBSSWWWWW',
  'GGGBBSSWWWWW',
  'GGBBVVSSWWWW',
  'BBVVVVSSWWWW',
  'BVVVVMMSSWWW',
  'BVVVMMSSWWWW',
  'VVDVMMSSWWWW',
  'BBVVMMSSWWWW'
];

const MAP_COLS = 12;
const TILE_NAMES = {
  W: 'Zee', S: 'Strand', B: 'Bos', G: 'Gebergte', V: 'Vlakte', M: 'Moeras', D: 'Dorp'
};

/* ---------- Constanten ---------- */
const TICK_MS = 600;
const SAVE_KEY = 'nordheim-save-v1';
