/* Nordheim — spellogica: state, tick-loop, verzamelen, ambacht, gevecht, save/load */

const G = {
  xp: {},            // skillId -> xp
  hp: 10,
  inv: {},           // itemId -> qty
  equipped: { weapon: 'vuurstenenbijl', shield: null },
  ship: { kiel: 0, romp: 0, mast: 0, built: false },
  action: null,      // { type: 'node', nodeId, ticksLeft, ticksTotal }
  combat: null,      // { enemyId, hp, ticksLeft... }
  nodeState: {},     // nodeId -> { charges, respawnLeft } (alleen nodes met charges)
  tick: 0,
  started: Date.now()
};

/* ---------- niveaus & xp ---------- */
function levelOf(skillId) {
  const xp = G.xp[skillId] || 0;
  let lvl = 1;
  while (lvl < 99 && XP_TABLE[lvl + 1] <= xp) lvl++;
  return lvl;
}

function totalLevel() {
  return SKILLS.reduce((sum, s) => sum + levelOf(s.id), 0);
}

function maxHp() {
  return 10 + Math.floor(levelOf('wapenkunde') / 2) + Math.floor(levelOf('schildkunst') / 4);
}

function addXp(skillId, amount) {
  const before = levelOf(skillId);
  G.xp[skillId] = (G.xp[skillId] || 0) + amount;
  const after = levelOf(skillId);
  if (after > before) {
    log(`⭐ Je ${SKILLS.find(s => s.id === skillId).name}-kunde stijgt naar niveau ${after}!`, 'l-level');
    if (skillId === 'wapenkunde' || skillId === 'schildkunst') G.hp = Math.min(maxHp(), G.hp + (after - before));
  }
}

/* ---------- inventaris ---------- */
function invAdd(itemId, qty) {
  G.inv[itemId] = (G.inv[itemId] || 0) + qty;
}

function invRemove(itemId, qty) {
  const have = G.inv[itemId] || 0;
  if (have < qty) return false;
  G.inv[itemId] = have - qty;
  if (G.inv[itemId] <= 0) delete G.inv[itemId];
  return true;
}

function invCount(itemId) {
  return G.inv[itemId] || 0;
}

/* ---------- bronnen (nodes) ---------- */
function nodeStateOf(nodeId) {
  if (!G.nodeState[nodeId]) {
    const node = NODES[nodeId] || {};
    G.nodeState[nodeId] = node.charges
      ? { charges: randInt(node.charges[0], node.charges[1]), respawnLeft: 0 }
      : { charges: Infinity, respawnLeft: 0 };
  }
  return G.nodeState[nodeId];
}

function nodeAvailable(nodeId) {
  const node = NODES[nodeId];
  if (node.raid && !G.ship.built) return false;
  return nodeStateOf(nodeId).charges > 0;
}

function canHarvest(nodeId) {
  const node = NODES[nodeId];
  if (levelOf(node.skill) < node.level) {
    log(`Je hebt niveau ${node.level} ${SKILLS.find(s => s.id === node.skill).name} nodig voor ${node.name}.`, 'l-bad');
    return false;
  }
  if (!nodeAvailable(nodeId)) {
    log(`${node.name} is uitgeput.`, 'l-bad');
    return false;
  }
  return true;
}

function startHarvest(nodeId) {
  if (G.combat) { log('Je bent in gevecht!', 'l-bad'); return; }
  const node = NODES[nodeId];
  if (G.action && G.action.nodeId === nodeId) { cancelAction(); return; }
  if (!canHarvest(nodeId)) return;
  cancelAction();
  G.action = { type: 'node', nodeId, ticksTotal: node.ticks, ticksLeft: node.ticks };
}

function harvestTick() {
  const node = NODES[G.action.nodeId];
  G.action.ticksLeft--;
  if (G.action.ticksLeft > 0) return;

  /* oogst voltooid */
  G.action.ticksLeft = G.action.ticksTotal;
  const state = nodeStateOf(G.action.nodeId);
  const gained = [];

  if (node.item) {
    const qty = randInt(node.qty[0], node.qty[1]);
    invAdd(node.item, qty);
    gained.push(`${qty}× ${ITEMS[node.item].name}`);
  }
  if (node.items) {
    for (const drop of node.items) {
      if (drop.chance !== undefined && Math.random() > drop.chance) continue;
      const qty = randInt(drop.qty[0], drop.qty[1]);
      invAdd(drop.id, qty);
      gained.push(`${qty}× ${ITEMS[drop.id].name}`);
    }
  }

  const xp = Math.round(node.xp * (1 + levelOf('sluipkunst') * 0.002));
  addXp(node.skill, xp);
  if (node.skill !== 'sluipkunst') addXp('sluipkunst', Math.max(1, Math.round(xp * 0.05)));

  state.charges--;
  if (state.charges <= 0) {
    state.respawnLeft = node.respawn;
    cancelAction();
    log(`De ${node.name} is uitgeput.`, 'l-info');
  }

  const xpTxt = gained.length ? ` + ${gained.join(', ')}` : '';
  log(`${node.icon} ${node.name}: +${xp} ${SKILLS.find(s => s.id === node.skill).name}-xp${xpTxt}`, 'l-good');
}

function cancelAction() {
  G.action = null;
}

/* ---------- ambachten ---------- */
function recipeOk(recipe) {
  if (levelOf(recipe.skill) < recipe.level) return false;
  for (const [id, qty] of Object.entries(recipe.inputs)) {
    if (invCount(id) < qty) return false;
  }
  return true;
}

function craft(recipeId) {
  const recipe = RECIPES.find(r => r.id === recipeId);
  if (!recipe || G.combat) return;
  if (!recipeOk(recipe)) return;
  for (const [id, qty] of Object.entries(recipe.inputs)) invRemove(id, qty);
  for (const [id, qty] of Object.entries(recipe.output)) {
    invAdd(id, qty);
    handleShipPart(id, qty);
  }
  addXp(recipe.skill, recipe.xp);
  const outNames = Object.entries(recipe.output)
    .map(([id, qty]) => `${qty}× ${ITEMS[id].name}`).join(', ');
  log(`${SKILLS.find(s => s.id === recipe.skill).icon} ${recipe.skill}-werk: ${outNames} (+${recipe.xp} xp)`, 'l-good');
}

function handleShipPart(itemId, qty) {
  if (['kiel', 'romp', 'mast'].includes(itemId)) {
    G.ship[itemId] += qty;
  } else if (itemId === 'drakkar' && !G.ship.built) {
    G.ship.built = true;
    log('🚢 DRUMS OVER DE FJORDEN — je drakkar is klaar! Plundertochten langs de zuidkust zijn nu open.', 'l-level');
  }
}

function shipPartsDone() {
  const s = G.ship;
  return (Math.min(s.kiel, 1) + Math.min(s.romp, 1) + Math.min(s.mast, 1) + Math.min(invCount('drakkar'), 1) * 3) / 6;
}

/* ---------- gevecht ---------- */
function startCombat(enemyId) {
  if (G.combat) return;
  const enemy = ENEMIES[enemyId];
  if (enemy.raid && !G.ship.built) { log('Je hebt een drakkar nodig om te plunderen.', 'l-bad'); return; }
  cancelAction();
  const stealth = document.getElementById('chk-stealth') && document.getElementById('chk-stealth').checked;
  G.combat = {
    enemyId,
    hp: enemy.hp,
    stealth: stealth,
    playerCd: 1,
    enemyCd: 2,
    over: false
  };
  log(`⚔️ Je valt aan: ${enemy.name} (niveau ${enemy.level})${stealth ? ' — uit sluipstand!' : ''}`, 'l-info');
}

function playerWeapon() {
  const w = ITEMS[G.equipped.weapon];
  return w && w.kind === 'weapon' ? w : ITEMS.vuurstenenbijl;
}

function playerHitDamage() {
  const w = playerWeapon();
  const lvl = levelOf(w.style);
  return w.dmg + Math.floor(lvl / 8) + randInt(0, Math.max(1, Math.floor(lvl / 10)));
}

function playerHitChance() {
  const w = playerWeapon();
  return Math.min(0.95, 0.55 + levelOf(w.style) * 0.003);
}

function blockChance() {
  const s = G.equipped.shield ? ITEMS[G.equipped.shield] : null;
  const base = s ? s.block : 0;
  return Math.min(0.65, base + levelOf('schildkunst') * 0.002);
}

function combatTick() {
  const c = G.combat;
  const enemy = ENEMIES[c.enemyId];

  /* speler slaat toe */
  if (--c.playerCd <= 0) {
    c.playerCd = 2;
    const w = playerWeapon();
    if (Math.random() < playerHitChance()) {
      let dmg = playerHitDamage();
      if (c.stealth) {
        dmg = Math.round(dmg * 2.5);
        c.stealth = false;
        addXp('sluipkunst', Math.round(enemy.xp * 0.4));
        log(`🌒 Sluipaanval treft ${enemy.name} voor <b>${dmg}</b>!`, 'l-good');
      } else {
        log(`Je treft ${enemy.name} voor <b>${dmg}</b>.`, 'l-info');
      }
      c.hp -= dmg;
      addXp(w.style, Math.round(enemy.xp * 0.25));
    } else {
      log(`Je mist ${enemy.name}.`, 'l-info');
    }
  }

  /* vijand slaat toe */
  if (--c.enemyCd <= 0) {
    c.enemyCd = 2;
    if (Math.random() < blockChance()) {
      addXp('schildkunst', Math.round(enemy.xp * 0.3));
      log(`🛡️ Je vangt de klap van de ${enemy.name} op je schild.`, 'l-good');
    } else if (Math.random() < enemy.acc) {
      const dmg = randInt(1, enemy.maxhit);
      G.hp -= dmg;
      log(`${enemy.icon} ${enemy.name} raakt je voor <b>${dmg}</b>.`, 'l-bad');
    } else {
      log(`${enemy.name} mist je.`, 'l-info');
    }
  }

  if (G.hp <= 0) { death(); return; }
  if (c.hp <= 0) { victory(); }
}

function castStorm() {
  const c = G.combat;
  if (!c || c.over) return;
  if (!invRemove('stormrune', 1)) { log('Geen stormrunen.', 'l-bad'); return; }
  const dmg = 10 + Math.floor(levelOf('seidr') / 4) + randInt(0, 4);
  c.hp -= dmg;
  addXp('seidr', 30);
  log(`✨ ᛊ De storm slaat toe: <b>${dmg}</b> schade aan ${ENEMIES[c.enemyId].name}.`, 'l-good');
  if (c.hp <= 0) victory();
}

function castHel() {
  const c = G.combat;
  if (!c || c.over) return;
  if (!invRemove('helerune', 1)) { log('Geen helerunen.', 'l-bad'); return; }
  const heal = 12 + Math.floor(levelOf('seidr') / 4);
  G.hp = Math.min(maxHp(), G.hp + heal);
  addXp('seidr', 25);
  log(`✨ ᚺ Helerune sluit je wonden: +${heal} leven.`, 'l-good');
}

function victory() {
  const c = G.combat;
  const enemy = ENEMIES[c.enemyId];
  c.over = true;
  addXp(playerWeapon().style, enemy.xp);
  addXp('schildkunst', Math.round(enemy.xp * 0.15));
  const gained = [];
  for (const drop of enemy.loot) {
    if (Math.random() > drop.chance) continue;
    const qty = randInt(drop.qty[0], drop.qty[1]);
    invAdd(drop.id, qty);
    gained.push(`${qty}× ${ITEMS[drop.id].name}`);
  }
  log(`🏆 ${enemy.name} verslagen! (+${enemy.xp} strijd-xp${gained.length ? ', buit: ' + gained.join(', ') : ''})`, 'l-level');
  nodeStateOf(c.enemyId).respawnLeft = enemy.boss ? 80 : 30;
  endCombat();
}

function death() {
  const c = G.combat;
  const enemy = ENEMIES[c.enemyId];
  c.over = true;
  G.hp = Math.max(1, Math.floor(maxHp() / 2));
  const lost = [];
  for (const [id, qty] of Object.entries(G.inv)) {
    if (ITEMS[id].kind === 'weapon' || ITEMS[id].kind === 'shield' || ITEMS[id].kind === 'milestone') continue;
    if (Math.random() < 0.5) { lost.push(`${qty}× ${ITEMS[id].name}`); delete G.inv[id]; }
  }
  log(`☠️ De ${enemy.name} heeft je verslagen. Je ontwaakt bij je grafschip${lost.length ? ', kwijt: ' + lost.join(', ') : ''}.`, 'l-bad');
  endCombat();
}

function flee() {
  if (!G.combat || G.combat.over) return;
  const enemy = ENEMIES[G.combat.enemyId];
  if (Math.random() < enemy.acc) {
    const dmg = randInt(1, enemy.maxhit);
    G.hp -= dmg;
    log(`De ${enemy.name} raakt je tijdens je vlucht voor <b>${dmg}</b>.`, 'l-bad');
  }
  if (G.hp <= 0) { death(); return; }
  log('Je ontkomt naar het bos.', 'l-info');
  endCombat();
}

function endCombat() {
  G.combat = null;
  G.hp = Math.max(1, G.hp);
}

/* ---------- speler-acties uit UI ---------- */
function eatFood(itemId) {
  const item = ITEMS[itemId];
  if (!item || item.kind !== 'food') return false;
  if (!invRemove(itemId, 1)) return false;
  const heal = item.heal + (itemId === 'mede' ? Math.floor(levelOf('brouwen') / 10) : 0);
  G.hp = Math.min(maxHp(), G.hp + heal);
  log(`${item.icon} Je eet ${item.name}: +${heal} leven.`, 'l-good');
  return true;
}

function equipItem(itemId) {
  const item = ITEMS[itemId];
  if (!item) return false;
  if (item.kind === 'weapon') {
    if (levelOf('wapenkunde') < item.level) { log(`${item.name} vraagt wapenkunde ${item.level}.`, 'l-bad'); return false; }
    G.equipped.weapon = itemId;
    log(`Je hanteert ${item.icon} ${item.name}.`, 'l-good');
    return true;
  }
  if (item.kind === 'shield') {
    if (levelOf('schildkunst') < item.level) { log(`${item.name} vraagt schildkunst ${item.level}.`, 'l-bad'); return false; }
    G.equipped.shield = itemId;
    log(`Je draagt ${item.icon} ${item.name}.`, 'l-good');
    return true;
  }
  return false;
}

function unequip(slot) {
  if (slot === 'weapon') G.equipped.weapon = null;
  if (slot === 'shield') G.equipped.shield = null;
}

function restAtVillage() {
  if (G.combat) { log('Tijdens een gevecht kun je niet rusten.', 'l-bad'); return; }
  G.hp = maxHp();
  log('🏠 Je rust in de feesthal van het dorp. Leven volledig hersteld.', 'l-good');
}

/* ---------- tick-loop ---------- */
function gameTick() {
  G.tick++;

  /* respawns */
  for (const nodeId of [...Object.keys(NODES), ...Object.keys(ENEMIES)]) {
    const st = nodeStateOf(nodeId);
    if (st.respawnLeft > 0) {
      st.respawnLeft--;
      if (st.respawnLeft === 0) {
        const node = NODES[nodeId] || ENEMIES[nodeId];
        st.charges = node.charges ? randInt(node.charges[0], node.charges[1]) : Infinity;
      }
    }
  }

  if (G.combat) {
    if (!G.combat.over) combatTick();
  } else if (G.action) {
    harvestTick();
  } else if (G.hp < maxHp() && G.tick % 8 === 0) {
    G.hp = Math.min(maxHp(), G.hp + 1);
  }

  render();
}

/* ---------- save/load ---------- */
function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      xp: G.xp, hp: G.hp, inv: G.inv, equipped: G.equipped, ship: G.ship,
      nodeState: G.nodeState, started: G.started
    }));
  } catch (e) { /* localStorage kan ontbreken */ }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    Object.assign(G, {
      xp: data.xp || {}, hp: data.hp || 10, inv: data.inv || {},
      equipped: data.equipped || { weapon: 'vuurstenenbijl', shield: null },
      ship: data.ship || { kiel: 0, romp: 0, mast: 0, built: false },
      nodeState: data.nodeState || {}, started: data.started || Date.now()
    });
    return true;
  } catch (e) { return false; }
}

function resetGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* negeer */ }
  location.reload();
}

/* ---------- helpers ---------- */
function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
