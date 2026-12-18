/* Nordheim — UI: renderen van kaart, panels, log en event-wiring */

const logEl = () => document.getElementById('log');
const $ = (id) => document.getElementById(id);

/* ---------- log ---------- */
function log(msg, cls) {
  const entry = document.createElement('div');
  entry.className = cls || 'l-info';
  entry.innerHTML = msg;
  logEl().prepend(entry);
  while (logEl().children.length > 80) logEl().lastChild.remove();
}

/* ---------- skills ---------- */
function renderSkills() {
  const wrap = $('skills-list');
  let html = '';
  for (const [cat, label] of Object.entries(SKILL_CATEGORIES)) {
    html += `<div class="skill-cat">${label}</div>`;
    for (const skill of SKILLS.filter(s => s.cat === cat)) {
      const lvl = levelOf(skill.id);
      const xp = G.xp[skill.id] || 0;
      const cur = XP_TABLE[lvl];
      const next = lvl < 99 ? XP_TABLE[lvl + 1] : cur + 1;
      const pct = Math.min(100, ((xp - cur) / (next - cur)) * 100);
      html += `
        <div class="skill-row" title="${skill.name}: ${xp.toLocaleString('nl-NL')} xp">
          <span class="s-icon">${skill.icon}</span>
          <span class="s-info">
            <div class="s-name">${skill.name}</div>
            <div class="s-xpbar"><div style="width:${pct}%"></div></div>
          </span>
          <span class="s-lvl">${lvl}</span>
        </div>`;
    }
  }
  wrap.innerHTML = html;
  $('total-level').textContent = `Totaalniveau: ${totalLevel()}`;
}

/* ---------- kaart ---------- */
function renderMap() {
  const mapEl = $('map');
  let html = '';
  for (let y = 0; y < MAP_ROWS.length; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      const ch = MAP_ROWS[y][x];
      let icon = '', name = TILE_NAMES[ch], cls = `tile ${ch}`, click = '';
      const nodeId = Object.keys(NODES).find(id => NODES[id].tile[0] === x && NODES[id].tile[1] === y);
      const enemyId = Object.keys(ENEMIES).find(id => ENEMIES[id].tile[0] === x && ENEMIES[id].tile[1] === y);

      if (nodeId && nodeAvailable(nodeId)) {
        const node = NODES[nodeId];
        icon = node.icon;
        name = node.name;
        cls += ' node-tile';
        if (G.action && G.action.nodeId === nodeId) cls += ' active-node';
        if (nodeStateOf(nodeId).charges !== Infinity && nodeStateOf(nodeId).charges <= 1) cls += ' depleted';
        click = `data-node="${nodeId}"`;
      } else if (nodeId) {
        cls += ' depleted';
        name = `${NODES[nodeId].name} (uitgeput)`;
      }

      if (enemyId && nodeStateOf(enemyId).charges > 0) {
        const enemy = ENEMIES[enemyId];
        icon = enemy.icon;
        name = `${enemy.name} (nv ${enemy.level})`;
        cls += ' enemy-tile';
        click = `data-enemy="${enemyId}"`;
      } else if (enemyId) {
        cls += ' depleted';
        name = `${ENEMIES[enemyId].name} (herstelt)`;
      }

      if (ch === 'D') { icon = icon || '🏠'; name = 'Feesthal'; click = 'data-village="1"'; }

      let progress = '';
      if (G.action && G.action.nodeId === nodeId) {
        const pct = 100 - (G.action.ticksLeft / G.action.ticksTotal) * 100;
        progress = `<div class="progress-ring"><div style="width:${pct}%"></div></div>`;
      }
      html += `<div class="${cls}" ${click} title="${name}"><span class="n-icon">${icon}</span><span class="n-name">${name}</span>${progress}</div>`;
    }
  }
  mapEl.innerHTML = html;
}

/* ---------- inventaris ---------- */
function renderInventory() {
  const wrap = $('inventory');
  const ids = Object.keys(G.inv).filter(id => G.inv[id] > 0);
  if (!ids.length) {
    wrap.innerHTML = '<p class="hint">Je beurs is leeg. Verzamel grondstoffen op de kaart.</p>';
    return;
  }
  let html = '';
  for (const id of ids) {
    const item = ITEMS[id];
    const equipped = G.equipped.weapon === id || G.equipped.shield === id;
    const actionHint = item.kind === 'food' ? 'eten'
      : item.kind === 'weapon' || item.kind === 'shield' ? (equipped ? 'gedragen' : 'dragen') : '';
    html += `
      <div class="inv-row ${equipped ? 'equipped' : ''}" data-item="${id}" title="${item.kind || 'grondstof'}">
        <span class="i-icon">${item.icon}</span>
        <span class="i-name">${item.name}${actionHint ? ` <small>(${actionHint})</small>` : ''}</span>
        <span class="i-qty">${G.inv[id]}</span>
      </div>`;
  }
  wrap.innerHTML = html;
}

/* ---------- ambachten ---------- */
function renderRecipes() {
  const filter = $('craft-filter').value;
  const wrap = $('recipes');
  let html = '';
  for (const recipe of RECIPES) {
    if (filter !== 'all' && recipe.skill !== filter) continue;
    const ok = recipeOk(recipe);
    const lvlOk = levelOf(recipe.skill) >= recipe.level;
    const reqs = Object.entries(recipe.inputs)
      .map(([id, qty]) => {
        const missing = invCount(id) < qty;
        return `<span class="${missing ? 'r-missing' : ''}">${ITEMS[id].icon} ${ITEMS[id].name} ×${qty} (${invCount(id)})</span>`;
      }).join(' · ');
    html += `
      <div class="recipe ${ok ? '' : 'locked'}" data-recipe="${recipe.id}">
        <div class="r-head">
          <span>${SKILLS.find(s => s.id === recipe.skill).icon} ${Object.entries(recipe.output).map(([id, q]) => `${q}× ${ITEMS[id].name}`).join(', ')}</span>
          <span class="r-xp">+${recipe.xp} xp</span>
        </div>
        <div class="r-req">nv ${recipe.level} ${recipe.skill} — ${reqs}${lvlOk ? '' : ` <span class="r-missing">(niveau te laag)</span>`}</div>
      </div>`;
  }
  if (!html) html = '<p class="hint">Geen recepten voor deze kundigheid.</p>';
  wrap.innerHTML = html;
}

/* ---------- uitrusting ---------- */
function renderGear() {
  const w = G.equipped.weapon ? ITEMS[G.equipped.weapon] : null;
  const s = G.equipped.shield ? ITEMS[G.equipped.shield] : null;
  $('gear-slots').innerHTML = `
    <div class="gear-slot">
      <div class="g-label">Wapen</div>
      <div class="g-item">${w ? `${w.icon} ${w.name} (schade ${w.dmg}, stijl: ${SKILLS.find(x => x.id === w.style).name})` : '<i>leeg</i>'}</div>
      ${w ? `<button data-unequip="weapon">Afleggen</button>` : ''}
    </div>
    <div class="gear-slot">
      <div class="g-label">Schild</div>
      <div class="g-item">${s ? `${s.icon} ${s.name} (blokkeerkans ${Math.round(blockChance() * 100)}%)` : '<i>leeg</i>'}</div>
      ${s ? `<button data-unequip="shield">Afleggen</button>` : ''}
    </div>`;
}

/* ---------- drakkar ---------- */
function renderShip() {
  const parts = [
    ['Scheepskiel', G.ship.kiel >= 1, 'nv 20 scheepsbouw — 10 eiken planken'],
    ['Scheepsromp', G.ship.romp >= 1, 'nv 30 — 20 planken + 20 spijkers'],
    ['Mast',        G.ship.mast >= 1, 'nv 40 — 5 dennenhout + 10 spijkers + 1 zeil'],
    ['Drakkar',     G.ship.built,     'nv 50 — kiel + romp + mast + 4 zeil + 2 runestaven + 2 zilverstaven']
  ];
  const done = Math.round(shipPartsDone() * 100);
  $('ship-status').innerHTML = `
    <p class="hint">Het einddoel van Nordheim: bouw een drakkar en open de plundertochten langs de zuidkust.</p>
    ${parts.map(([name, ok, req]) => `<div class="ship-part ${ok ? 'done' : ''}"><span>${ok ? '✔' : '✖'} ${name}</span><small>${req}</small></div>`).join('')}
    <div id="ship-progress"><div style="width:${G.ship.built ? 100 : done}%"></div></div>
    ${G.ship.built
      ? '<div id="raid-unlocked">⚔️ Plundertochten geopend: zoek de kustwacht en de plundertocht op het zuidstrand.</div>'
      : '<p class="hint">Voortgang: ' + done + '%</p>'}`;
}

/* ---------- combat UI ---------- */
function renderCombat() {
  const panel = $('combat-panel');
  const map = $('map-panel');
  if (!G.combat) {
    panel.classList.add('hidden');
    map.classList.remove('hidden');
    return;
  }
  const enemy = ENEMIES[G.combat.enemyId];
  panel.classList.remove('hidden');
  map.classList.add('hidden');
  $('combat-enemy').innerHTML = `${enemy.icon} Gevecht met ${enemy.name} (niveau ${enemy.level})`;
  const php = Math.max(0, G.hp) / maxHp() * 100;
  const ehp = Math.max(0, G.combat.hp) / enemy.hp * 100;
  $('c-hp-fill').style.width = php + '%';
  $('c-hp-text').textContent = `${Math.max(0, G.hp)} / ${maxHp()}`;
  $('c-ehp-fill').style.width = ehp + '%';
  $('c-ehp-text').textContent = `${Math.max(0, G.combat.hp)} / ${enemy.hp}`;
  $('c-enemy-name').textContent = enemy.name;
  $('btn-spell-storm').disabled = !invCount('stormrune');
  $('btn-spell-hel').disabled = !invCount('helerune');
}

function renderStatus() {
  const el = $('action-status');
  if (G.combat) {
    el.textContent = `In gevecht met ${ENEMIES[G.combat.enemyId].name}...`;
  } else if (G.action) {
    el.textContent = `Bezig met ${NODES[G.action.nodeId].name}...`;
  } else {
    el.textContent = 'Klik op een bron op de kaart om te beginnen.';
  }
}

function renderTopbar() {
  const pct = Math.max(0, G.hp) / maxHp() * 100;
  $('hp-fill').style.width = pct + '%';
  $('hp-text').textContent = `${Math.max(0, G.hp)} / ${maxHp()}`;
}

function render() {
  renderTopbar();
  renderSkills();
  renderMap();
  renderInventory();
  renderRecipes();
  renderGear();
  renderShip();
  renderCombat();
  renderStatus();
}

/* ---------- events ---------- */
function wireEvents() {
  $('map').addEventListener('click', (e) => {
    const tile = e.target.closest('.tile');
    if (!tile) return;
    if (tile.dataset.node) startHarvest(tile.dataset.node);
    else if (tile.dataset.enemy) startCombat(tile.dataset.enemy);
    else if (tile.dataset.village) restAtVillage();
  });

  $('inventory').addEventListener('click', (e) => {
    const row = e.target.closest('.inv-row');
    if (!row) return;
    const id = row.dataset.item;
    const item = ITEMS[id];
    if (item.kind === 'food') { eatFood(id); }
    else if (item.kind === 'weapon' || item.kind === 'shield') { equipItem(id); }
    render();
  });

  $('recipes').addEventListener('click', (e) => {
    const rec = e.target.closest('.recipe');
    if (!rec || rec.classList.contains('locked')) return;
    craft(rec.dataset.recipe);
    render();
  });

  $('gear-slots').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-unequip]');
    if (!btn) return;
    unequip(btn.dataset.unequip);
    render();
  });

  $('craft-filter').addEventListener('change', renderRecipes);

  $('tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-page').forEach(p => p.classList.add('hidden'));
    $('tab-' + btn.dataset.tab).classList.remove('hidden');
  });

  $('btn-flee').addEventListener('click', () => { flee(); render(); });
  $('btn-spell-storm').addEventListener('click', () => { castStorm(); render(); });
  $('btn-spell-hel').addEventListener('click', () => { castHel(); render(); });
  $('btn-save').addEventListener('click', () => { saveGame(); log('Saga opgeslagen.', 'l-info'); });
  $('btn-reset').addEventListener('click', () => {
    if (confirm('Weet je zeker dat je je saga wilt herstarten? Alles gaat verloren.')) resetGame();
  });
}

/* ---------- start ---------- */
function initGame() {
  const loaded = loadGame();
  const filter = $('craft-filter');
  filter.innerHTML = '<option value="all">Alle ambachten</option>' +
    SKILLS.filter(s => s.cat === 'artisan').map(s => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join('');

  wireEvents();
  if (!loaded) {
    invAdd('brood', 2);
    invAdd('stormrune', 1);
    log('Welkom in Nordheim, jonge krijger. Klik op bomen, aders en jachtgebieden om je kundigheden te oefenen. Bouw uiteindelijk een drakkar en plunder de zuidkust!', 'l-level');
  } else {
    log('Je saga is voortgezet.', 'l-info');
  }
  render();
  setInterval(gameTick, TICK_MS);
  setInterval(saveGame, 15000);
}

document.addEventListener('DOMContentLoaded', initGame);
