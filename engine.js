// 綠洲演化錄 v3 — 遊戲核心（依「演化論：物種起源」規則）
(function (root) {
  'use strict';

  // need：食量增加；pair：放在自己兩隻動物之間；foe：只能放在別人的動物上
  const TRAITS = [
    { id: 'carn', name: '肉食', col: '#c2452d', need: 1, use: '每回合一次', short: '不拿食物，改獵食一隻動物；成功得 2 個藍色食物。', txt: '只能在自己的進食輪使用，每回合限一次。使用時本輪不能從中央拿紅色食物，改為選一隻動物（別人的或自己的另一隻）獵食；成功就吃掉牠，在肉食動物身上放 2 個藍色食物。被吃掉的動物連同所有性狀進入牠主人的棄牌堆。已吃飽且脂肪組織都存滿時不能獵食；中央沒有食物時仍可獵食。肉食動物不能同時擁有腐食。' },
    { id: 'giant', name: '巨化', col: '#6d4c8f', need: 1, use: '持續', short: '只有巨化的肉食動物能獵食牠。', txt: '有巨化的動物，只有同樣有巨化的肉食動物才能獵食牠。巨化肉食動物可以獵食巨化和一般動物。食量 +1。' },
    { id: 'para', name: '寄生蟲', col: '#5a5a2e', need: 2, foe: true, use: '持續', short: '只能放在別人的動物上，讓牠食量 +2。', txt: '唯一可以放在其他玩家動物身上的性狀。那隻動物的食量 +2，計分時也會多 2 分（加給那隻動物的主人）。被斷尾可以丟掉。' },
    { id: 'swim', name: '水生', col: '#2b7fa6', need: 0, use: '持續', short: '水生只和水生互相獵食。', txt: '只有水生肉食動物可以獵食水生動物；水生肉食動物也不能獵食沒有水生的動物。' },
    { id: 'run', name: '敏捷', col: '#d08a2e', need: 0, use: '被攻擊時', short: '被攻擊時擲骰，4–6 點逃脫。', txt: '每次被獵食時擲 1 顆骰子：1–3 點獵食成功；4–6 點逃脫，獵食失敗，而且那隻肉食動物本回合不能再獵食其他動物。逃脫失敗後仍可以接著發動斷尾。' },
    { id: 'mimic', name: '擬態', col: '#8a6fb0', need: 0, use: '每回合一次', short: '被攻擊時，把攻擊轉給自己另一隻動物。', txt: '被獵食時，主人可以選擇自己面前另一隻動物，改成被獵食的對象。那隻動物必須是這隻肉食動物可以合法獵食的。進食階段限用一次。' },
    { id: 'scav', name: '腐食', col: '#6b6b6b', need: 0, use: '持續', short: '有動物被獵食成功時，得 1 個藍色食物。', txt: '每次有肉食動物獵食成功，從那隻肉食動物的主人開始依玩家順序檢查，第一位擁有腐食動物的玩家，讓其中一隻腐食動物得到 1 個藍色食物（每次只有一隻腐食動物能吃）。不能放在肉食動物身上。' },
    { id: 'tail', name: '斷尾', col: '#a0522d', need: 0, use: '被攻擊時', short: '被攻擊時丟 1 張性狀，獵食失敗。', txt: '被獵食時，主人丟掉這隻動物身上任意 1 張性狀（可以是斷尾本身、互動性狀或寄生蟲），獵食立即失敗。攻擊的肉食動物得到 1 個藍色食物，而且本回合不能再獵食其他動物。' },
    { id: 'trample', name: '踐踏', col: '#7a8c3c', need: 0, use: '每輪一次', short: '移除中央 1 個紅色食物，不佔動作。', txt: '每次輪到你時，可以把中央 1 個紅色食物移除（丟回供應區），用來讓對手挨餓。不佔用拿食物或獵食的動作。' },
    { id: 'burrow', name: '穴居', col: '#8c5a3c', need: 0, use: '持續', short: '吃飽後不會被獵食。', txt: '動物處於「已吃飽」狀態時，肉食動物不能獵食牠（還沒吃飽前仍會被攻擊）。吃飽後如果還有空的脂肪組織，仍可以繼續拿食物存脂肪。' },
    { id: 'camo', name: '偽裝', col: '#4f8a3c', need: 0, use: '持續', short: '只有銳目肉食動物能獵食牠。', txt: '肉食動物必須同時擁有「銳目」，才能獵食有偽裝的動物。' },
    { id: 'sharp', name: '銳目', col: '#b5782a', need: 0, use: '持續', short: '可以獵食有偽裝的動物。', txt: '擁有銳目的肉食動物，可以無視對方的偽裝進行獵食。' },
    { id: 'poison', name: '毒液', col: '#7b3fa0', need: 0, use: '持續', short: '吃掉牠的肉食動物，在滅絕階段死亡。', txt: '有毒液的動物被獵食成功時，吃掉牠的肉食動物會中毒，在本回合滅絕階段死亡並丟掉。毒液動物本身還是會被吃掉。' },
    { id: 'pirate', name: '掠奪', col: '#9c3b3b', need: 0, use: '每回合一次', short: '從未吃飽的動物身上偷 1 個食物，不佔動作。', txt: '輪到你時，從場上一隻還沒吃飽的動物（包含自己的）身上拿走 1 個紅色或藍色食物（不能偷脂肪）。不佔用拿食物或獵食的動作。進食階段限用一次；已吃飽且脂肪存滿的動物不能掠奪。' },
    { id: 'hib', name: '冬眠', col: '#3c6f8c', need: 0, use: '每回合一次', short: '立刻視為吃飽。', txt: '進食階段可以選擇冬眠，立刻成為吃飽狀態，不佔用拿食物或獵食的動作。只要還沒吃飽就能用。不能連續兩回合使用，遊戲最後一回合也不能使用。' },
    { id: 'fat', name: '脂肪組織', col: '#c79a3a', need: 0, use: '持續', short: '吃飽後再存 1 個脂肪，之後可燃燒成食物。', txt: '可以疊加多張。動物吃飽後若脂肪組織還有空位，仍可繼續拿食物，存成黃色脂肪（每張 1 個）；脂肪會留到下一回合。輪到你時，可以不拿食物、不獵食，改成把一隻動物的脂肪燃燒，換成藍色食物。燃燒脂肪不算「得到食物」，不會觸發合作或被掠奪。' },
    { id: 'comm', name: '溝通', col: '#2f8f6f', need: 0, pair: true, use: '互動・每輪一次', short: '一隻拿到紅色食物，另一隻也拿 1 個紅色。', txt: '放在自己兩隻動物之間。每當其中一隻從中央拿到紅色食物，另一隻也可以從中央拿 1 個紅色食物（中央要還有）。同一對動物間不能有重複的互動性狀。' },
    { id: 'coop', name: '合作', col: '#2f7f9f', need: 0, pair: true, use: '互動・每輪一次', short: '一隻得到食物，另一隻得 1 個藍色。', txt: '放在自己兩隻動物之間。每當其中一隻得到紅色或藍色食物，另一隻也得到 1 個藍色食物。燃燒脂肪不會觸發。' },
    { id: 'sym', name: '共生', col: '#4b6b9b', need: 0, pair: true, use: '互動・持續', short: '宿主吃飽前共生者不能吃；宿主活著時共生者不會被獵食。', txt: '放在自己兩隻動物之間，選一隻當「宿主」（代表）。宿主還沒吃飽前，另一隻（共生者）不能得到食物。只要共生存在，肉食動物想獵食這一對時只能選宿主。' }
  ];
  const T = {};
  TRAITS.forEach(t => (T[t.id] = t));

  // 84 張牌：t 上方性狀，b 下方性狀（雙性狀卡二選一）
  const DECK = [
    ['swim', null, 8], ['run', null, 4], ['mimic', null, 4], ['scav', null, 4], ['sym', null, 4], ['pirate', null, 4], ['tail', null, 4],
    ['comm', 'carn', 4], ['hib', 'carn', 4], ['poison', 'carn', 4], ['coop', 'carn', 4], ['giant', 'carn', 4], ['para', 'carn', 4],
    ['trample', 'fat', 4], ['giant', 'fat', 4], ['coop', 'fat', 4], ['burrow', 'fat', 4], ['camo', 'fat', 4], ['sharp', 'fat', 4], ['para', 'fat', 4]
  ];
  const CARDS = [];
  DECK.forEach(([t, b, n]) => { for (let i = 0; i < n; i++) CARDS.push({ t, b }); });

  const DICE = { 2: [1, 2], 3: [2, 0], 4: [2, 2] }; // [骰子數, 加值]

  // ---------- 亂數 ----------
  function rnd(s) {
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    let t = s.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(s, a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const die = s => 1 + Math.floor(rnd(s) * 6);

  // ---------- 工具 ----------
  const card = id => CARDS[id];
  const sideOf = (id, side) => (side && CARDS[id].b) ? CARDS[id].b : CARDS[id].t;
  const pl = (s, pid) => s.players.find(p => p.id === pid);
  const has = (a, t) => a.traits.includes(t);
  const count = (a, t) => a.traits.filter(x => x === t).length;
  const need = a => 1 + a.traits.reduce((x, t) => x + T[t].need, 0);
  const fatCap = a => count(a, 'fat');
  const full = a => a.hib || a.food >= need(a);
  const space = a => (full(a) ? 0 : need(a) - a.food) + (fatCap(a) - a.fat);
  function owner(s, aid) { return s.players.find(p => p.an.some(a => a.id === aid)); }
  function animal(s, aid) { for (const p of s.players) { const a = p.an.find(x => x.id === aid); if (a) return a; } return null; }
  function linksOf(s, a, t) { const p = owner(s, a.id); return p ? p.links.filter(l => l.t === t && (l.a === a.id || l.b === a.id)) : []; }
  function partners(s, a, t) { return linksOf(s, a, t).map(l => animal(s, l.a === a.id ? l.b : l.a)).filter(Boolean); }
  const hosts = (s, a) => linksOf(s, a, 'sym').filter(l => l.b === a.id).map(l => animal(s, l.a)).filter(Boolean);
  const hostsFull = (s, a) => hosts(s, a).every(full);
  const canGet = (s, a) => space(a) > 0 && hostsFull(s, a);
  function ev(s, k, pid, a, t) { s.evn = (s.evn || 0) + 1; const L = id => { const x = typeof id === 'string' && animal(s, id); return x ? label(s, x) : ''; }; (s.ev = s.ev || []).push({ n: s.evn, k, pid, a, t, la: L(a), lt: L(t), ph: s.phase }); if (s.ev.length > 30) s.ev.shift(); }
  function log(s, m, p) { s.log.push(m); if (s.log.length > 60) s.log.shift(); if (p) { p.acts.push(m); if (p.acts.length > 12) p.acts.shift(); } }
  function newAnimal(s) { return { id: 'a' + s.nextId++, traits: [], food: 0, blue: 0, fat: 0, hib: false, lastHib: -9, carnUsed: false, pirUsed: false, trUsed: false, mimUsed: false, poison: false }; }
  function draw(s, p, n) { for (let i = 0; i < n && s.deck.length; i++) p.hand.push(s.deck.pop()); }
  const label = (s, a) => { const p = owner(s, a.id); return `${p.name} 的動物 ${p.an.indexOf(a) + 1}`; };

  // ---------- 開局 ----------
  function newGame(players, seed) {
    const s = {
      v: 1, phase: 'dev', round: 0, turn: 0, first: 0, final: false, mainDone: false, pend: null,
      players: players.map(p => ({ id: p.id, name: p.name, ai: !!p.ai, hand: [], an: [], links: [], passed: false, disc: 0, acts: [] })),
      deck: [], oasis: 0, dice: [], bonus: 0, log: [], nextId: 1, rng: (seed | 0) || 777, over: null
    };
    s.deck = shuffle(s, CARDS.map((_, i) => i));
    s.players.forEach(p => draw(s, p, 6));
    // 每人擲 1 顆骰子，點數最大的先開始；同點的人重擲
    s.startRoll = [];
    let tied = s.players.map((_, i) => i);
    while (tied.length > 1) {
      const rolls = tied.map(i => ({ i, d: die(s) }));
      s.startRoll.push(rolls.map(r => ({ pid: s.players[r.i].id, d: r.d })));
      const mx = Math.max(...rolls.map(r => r.d));
      tied = rolls.filter(r => r.d === mx).map(r => r.i);
    }
    s.first = tied[0];
    log(s, `擲骰子決定先後：${s.players[s.first].name} 點數最大，先開始`);
    startDev(s);
    return s;
  }
  function startDev(s) {
    s.round++;
    s.phase = 'dev';
    if (!s.deck.length) s.final = true;
    s.players.forEach(p => { p.passed = false; p.acts = []; });
    s.turn = s.first;
    log(s, `第 ${s.round} 回合：演化階段${s.final ? '（最後一回合）' : ''}`);
    if (!devReady(s)) nextDev(s);
  }

  function err(m) { return { ok: false, err: m }; }
  const OK = { ok: true };
  const actor = s => s.pend ? pl(s, s.pend.dpid) : s.players[s.turn];

  function act(s, pid, a) {
    if (s.over) return err('遊戲已結束');
    const p = pl(s, pid);
    if (!p) return err('找不到玩家');
    if (actor(s).id !== pid) return err('還沒輪到你');
    const r = s.pend ? actDefend(s, p, a) : s.phase === 'dev' ? actDev(s, p, a) : s.phase === 'feed' ? actFeed(s, p, a) : err('現在不能行動');
    if (r.ok) s.v++;
    return r;
  }

  // ---------- 演化階段 ----------
  function canTrait(s, p, c, a) {
    const t = sideOf(c, a.side), D = T[t];
    if (D.pair) {
      const x = p.an.find(z => z.id === a.an), y = p.an.find(z => z.id === a.an2);
      if (!x || !y || x === y) return '要選你自己的兩隻不同動物';
      if (p.links.some(l => l.t === t && ((l.a === x.id && l.b === y.id) || (l.a === y.id && l.b === x.id)))) return '這兩隻動物之間已經有這個性狀';
      return '';
    }
    const tgt = animal(s, a.an);
    if (!tgt) return '請選擇動物';
    const own = owner(s, tgt.id);
    if (D.foe ? own.id === p.id : own.id !== p.id) return D.foe ? '寄生蟲只能放在別人的動物上' : '只能加到你自己的動物上';
    if (t !== 'fat' && has(tgt, t)) return '這隻動物已經有這個性狀';
    if ((t === 'carn' && has(tgt, 'scav')) || (t === 'scav' && has(tgt, 'carn'))) return '肉食動物不能有腐食';
    return '';
  }
  function actDev(s, p, a) {
    if (a.type === 'pass') { p.passed = true; log(s, `${p.name} 跳過`, p); ev(s, 'pass', p.id); nextDev(s); return OK; }
    const c = a.card, i = p.hand.indexOf(c);
    if (i < 0) return err('手上沒有這張牌');
    if (a.type === 'animal') {
      p.hand.splice(i, 1); p.an.push(newAnimal(s));
      log(s, `${p.name} 出了一隻新動物`, p); ev(s, 'animal', p.id, p.an[p.an.length - 1].id);
    } else if (a.type === 'trait') {
      const e = canTrait(s, p, c, a);
      if (e) return err(e);
      p.hand.splice(i, 1);
      const t = sideOf(c, a.side);
      if (T[t].pair) { p.links.push({ t, a: a.an, b: a.an2 }); ev(s, 'trait', p.id, a.an, a.an2); log(s, `${p.name} 讓兩隻動物「${T[t].name}」`, p); }
      else { animal(s, a.an).traits.push(t); ev(s, T[t].foe ? 'para' : 'trait', p.id, a.an); log(s, T[t].foe ? `${p.name} 在 ${owner(s, a.an).name} 的動物身上放了「寄生蟲」` : `${p.name} 的動物 ${p.an.indexOf(animal(s, a.an)) + 1} 演化出「${T[t].name}」`, p); }
    } else return err('不明的動作');
    nextDev(s);
    return OK;
  }
  function autoPass(s, p, why) { p.passed = true; log(s, `${p.name}：${why}，自動跳過`, p); ev(s, 'auto', p.id, null, why); }
  function devReady(s) {
    const q = s.players[s.turn];
    if (q.passed) return false;
    if (!q.hand.length) { autoPass(s, q, '沒有手牌了'); return false; }
    return true;
  }
  function nextDev(s, fromStart) {
    const n = s.players.length;
    for (let k = fromStart ? 0 : 1; k <= n + (fromStart ? 0 : 0); k++) {
      const j = (s.turn + k) % n;
      if (s.players[j].passed) continue;
      s.turn = j;
      if (devReady(s)) return;
    }
    if (s.players.some(p => !p.passed)) return nextDev(s);
    startFeed(s);
  }

  // ---------- 食物供給 ----------
  function startFeed(s) {
    const [d, b] = DICE[s.players.length] || [2, 2];
    s.dice = Array.from({ length: d }, () => die(s));
    s.bonus = b;
    s.oasis = s.dice.reduce((x, y) => x + y, 0) + b;
    log(s, `擲骰子 ${s.dice.join('+')}${b ? '+' + b : ''}，中央有 ${s.oasis} 個紅色食物`);
    s.phase = 'feed';
    s.players.forEach(p => {
      p.passed = false;
      p.an.forEach(a => { a.food = 0; a.blue = 0; a.hib = false; a.carnUsed = false; a.pirUsed = false; a.trUsed = false; a.mimUsed = false; a.poison = false; });
    });
    s.turn = s.first; s.mainDone = false;
    if (!feedReady(s)) nextFeed(s);
  }

  // ---------- 得到食物（含溝通、合作連鎖） ----------
  function give(s, a, kind, used) {
    if (!canGet(s, a)) return false;
    if (!full(a)) { a.food++; if (kind === 'blue') a.blue++; } else a.fat++;
    const p = owner(s, a.id);
    p.links.forEach((l, i) => {
      if (used.has(i) || (l.a !== a.id && l.b !== a.id)) return;
      const b = animal(s, l.a === a.id ? l.b : l.a);
      if (l.t === 'coop') { used.add(i); give(s, b, 'blue', used); }
      else if (l.t === 'comm' && kind === 'red') { used.add(i); if (s.oasis > 0 && canGet(s, b)) { s.oasis--; give(s, b, 'red', used); } }
    });
    return true;
  }

  // ---------- 獵食規則 ----------
  function canAttack(s, atk, tgt) {
    if (atk === tgt) return false;
    if (has(tgt, 'giant') && !has(atk, 'giant')) return false;
    if (has(tgt, 'swim') !== has(atk, 'swim')) return false;
    if (has(tgt, 'camo') && !has(atk, 'sharp')) return false;
    if (has(tgt, 'burrow') && full(tgt)) return false;
    if (hosts(s, tgt).length) return false;
    return true;
  }
  function canHunt(s, a) { return has(a, 'carn') && !a.carnUsed && space(a) > 0 && hostsFull(s, a); }
  function targets(s, p, a) {
    if (s.phase !== 'feed' || s.mainDone || !canHunt(s, a)) return [];
    const out = [];
    s.players.forEach(q => q.an.forEach(t => { if (canAttack(s, a, t)) out.push({ pid: q.id, an: t.id }); }));
    return out;
  }
  const canTake = (s, a) => s.phase === 'feed' && !s.mainDone && s.oasis > 0 && canGet(s, a);
  const canBurn = (s, a) => s.phase === 'feed' && !s.mainDone && a.fat > 0 && !full(a);
  const canHib = (s, a) => s.phase === 'feed' && has(a, 'hib') && !full(a) && !s.final && a.lastHib !== s.round - 1;
  function pirTargets(s, a) {
    if (s.phase !== 'feed' || !has(a, 'pirate') || a.pirUsed || !canGet(s, a)) return [];
    const out = [];
    s.players.forEach(q => q.an.forEach(t => { if (t !== a && !full(t) && t.food > 0) out.push({ pid: q.id, an: t.id }); }));
    return out;
  }
  function canTrample(s, p, a) {
    return s.phase === 'feed' && !s.mainDone && has(a, 'trample') && a.trT !== s.tn && s.oasis > 0;
  }
  function mainOpts(s, p) { return p.an.some(a => canTake(s, a) || canBurn(s, a) || targets(s, p, a).length); }
  function freeOpts(s, p) { return p.an.some(a => canHib(s, a) || pirTargets(s, a).length || canTrample(s, p, a)); }
  function hasAction(s, p) { return !p.passed && (mainOpts(s, p) || freeOpts(s, p)); }

  function actFeed(s, p, a) {
    if (a.type === 'pass') { p.passed = true; log(s, `${p.name} 結束進食`, p); ev(s, 'pass', p.id); nextFeed(s); return OK; }
    if (a.type === 'end') { if (!s.mainDone) return err('還沒行動，要結束請按「結束進食」'); nextFeed(s); return OK; }
    const an = p.an.find(x => x.id === a.an);
    if (!an) return err('請選擇你的動物');
    if (a.type === 'take') {
      if (!canTake(s, an)) return err('這隻動物現在不能拿食物');
      s.oasis--; give(s, an, 'red', new Set());
      s.mainDone = true;
      log(s, `${label(s, an)} 從中央拿了 1 個紅色食物`, p); ev(s, 'take', p.id, an.id);
    } else if (a.type === 'burn') {
      if (!canBurn(s, an)) return err('現在不能燃燒脂肪');
      let n = 0; while (an.fat > 0 && !full(an)) { an.fat--; an.food++; an.blue++; n++; }
      s.mainDone = true;
      log(s, `${label(s, an)} 燃燒 ${n} 個脂肪`, p); ev(s, 'burn', p.id, an.id);
    } else if (a.type === 'hib') {
      if (!canHib(s, an)) return err('現在不能冬眠');
      an.hib = true; an.lastHib = s.round;
      log(s, `${label(s, an)} 進入冬眠`, p); ev(s, 'hib', p.id, an.id);
    } else if (a.type === 'pirate') {
      if (!pirTargets(s, an).some(x => x.an === a.tan)) return err('不能掠奪這隻動物');
      const t = animal(s, a.tan);
      an.pirUsed = true; t.food--; if (t.blue > t.food) t.blue = t.food; give(s, an, 'blue', new Set());
      log(s, `${label(s, an)} 從 ${label(s, t)} 身上掠奪了 1 個食物`, p); ev(s, 'pirate', p.id, an.id, t.id);
    } else if (a.type === 'trample') {
      if (!canTrample(s, p, an)) return err('現在不能踐踏');
      an.trT = s.tn; s.oasis--;
      log(s, `${label(s, an)} 踐踏，移除 1 個紅色食物`, p); ev(s, 'trample', p.id, an.id);
    } else if (a.type === 'attack') {
      if (!targets(s, p, an).some(x => x.an === a.tan)) return err('不能攻擊這隻動物');
      const t = animal(s, a.tan);
      an.carnUsed = true; s.mainDone = true;
      log(s, `${label(s, an)} 獵食 ${label(s, t)}`, p); ev(s, 'attack', p.id, an.id, t.id);
      if (!startDefense(s, an, t, false)) return OK;
    } else return err('不明的動作');
    afterAction(s, p);
    return OK;
  }
  function afterAction(s, p) {
    if (s.pend || s.phase !== 'feed') return;
    if (s.mainDone) nextFeed(s);
  }

  // ---------- 防禦 ----------
  function defOpts(s, atk, t) {
    const q = owner(s, t.id);
    const mim = has(t, 'mimic') && !t.mimUsed ? q.an.filter(x => x !== t && canAttack(s, atk, x)).map(x => x.id) : [];
    const tail = has(t, 'tail') ? t.traits.length + linksCount(q, t) : 0;
    return { mim, tail };
  }
  const linksCount = (q, t) => q.links.filter(l => l.a === t.id || l.b === t.id).length;
  // 回傳 true 表示已處理完畢（不需等待防禦方）
  function startDefense(s, atk, t, ran) {
    if (!ran && has(t, 'run')) {
      const d = die(s);
      if (d >= 4) { log(s, `擲出 ${d}，${label(s, t)} 敏捷逃脫成功！`, owner(s, t.id)); ev(s, 'escape', owner(s, t.id).id, t.id, atk.id); return true; }
      log(s, `擲出 ${d}，${label(s, t)} 敏捷逃脫失敗`, owner(s, t.id));
    }
    const o = defOpts(s, atk, t);
    if (!o.mim.length && !o.tail) { resolveKill(s, atk, t); return true; }
    s.pend = { atk: atk.id, tgt: t.id, dpid: owner(s, t.id).id, apid: owner(s, atk.id).id, mim: o.mim, tail: o.tail > 0 };
    return false;
  }
  function actDefend(s, p, a) {
    const pd = s.pend, atk = animal(s, pd.atk), t = animal(s, pd.tgt), q = owner(s, t.id);
    if (a.type === 'mimic') {
      if (!pd.mim.includes(a.an)) return err('不能轉移到這隻動物');
      t.mimUsed = true; s.pend = null;
      const n = animal(s, a.an);
      log(s, `${label(s, t)} 擬態，把攻擊轉移到 ${label(s, n)}`, q); ev(s, 'mimic', q.id, t.id, n.id);
      startDefense(s, atk, n, false);
    } else if (a.type === 'tail') {
      if (!pd.tail) return err('這隻動物沒有斷尾');
      if (a.link != null) {
        const li = q.links.indexOf(q.links.filter(l => l.a === t.id || l.b === t.id)[a.link]);
        if (li < 0) return err('請選擇要丟掉的性狀');
        log(s, `${label(s, t)} 斷尾，丟掉「${T[q.links[li].t].name}」逃脫`, q);
        q.links.splice(li, 1);
      } else {
        const k = a.trait | 0;
        if (k < 0 || k >= t.traits.length) return err('請選擇要丟掉的性狀');
        log(s, `${label(s, t)} 斷尾，丟掉「${T[t.traits[k]].name}」逃脫`, q);
        t.traits.splice(k, 1);
      }
      q.disc++; s.pend = null; ev(s, 'tail', q.id, t.id, atk.id);
      give(s, atk, 'blue', new Set());
    } else if (a.type === 'none') {
      s.pend = null; resolveKill(s, atk, t);
    } else return err('請選擇防禦方式');
    afterAction(s, pl(s, s.players[s.turn].id));
    return OK;
  }
  function resolveKill(s, atk, t) {
    const q = owner(s, t.id), ap = owner(s, atk.id);
    log(s, `${label(s, atk)} 吃掉了 ${label(s, t)}${has(t, 'poison') ? '，但中毒了！' : ''}`, ap);
    if (has(t, 'poison')) atk.poison = true;
    ev(s, 'kill', ap.id, atk.id, t.id);
    kill(s, q, t);
    const u = new Set(); give(s, atk, 'blue', u); give(s, atk, 'blue', u);
    const n = s.players.length, start = s.players.indexOf(ap);
    for (let k = 0; k < n; k++) {
      const pp = s.players[(start + k) % n];
      const sc = pp.an.find(x => has(x, 'scav') && canGet(s, x));
      if (sc) { give(s, sc, 'blue', new Set()); ev(s, 'scav', pp.id, sc.id); log(s, `${label(s, sc)} 腐食，得到 1 個藍色食物`, pp); break; }
    }
  }
  function kill(s, p, a) {
    const ls = p.links.filter(l => l.a === a.id || l.b === a.id).length;
    p.disc += 1 + a.traits.length + ls;
    p.an = p.an.filter(x => x !== a);
    p.links = p.links.filter(l => l.a !== a.id && l.b !== a.id);
  }

  function feedWhy(s, p) {
    if (!p.an.length) return '沒有動物';
    if (p.an.every(a => full(a) && !space(a))) return '動物都吃飽了';
    return '沒有可以做的動作';
  }
  function feedReady(s) {
    const q = s.players[s.turn];
    if (q.passed) return false;
    if (!hasAction(s, q)) { autoPass(s, q, feedWhy(s, q)); return false; }
    return true;
  }
  function nextFeed(s, fromStart) {
    s.mainDone = false; s.tn = (s.tn || 0) + 1;
    const n = s.players.length;
    for (let k = fromStart ? 0 : 1; k <= n; k++) {
      const j = (s.turn + k) % n;
      if (s.players[j].passed) continue;
      s.turn = j;
      if (feedReady(s)) return;
    }
    if (s.players.some(p => !p.passed)) return nextFeed(s);
    endRound(s);
  }

  // ---------- 滅絕與抽牌 ----------
  function endRound(s) {
    s.phase = 'end'; s.pend = null;
    const sum = { round: s.round, final: s.final, rows: [] };
    s.players.forEach(p => {
      const dead = [];
      [...p.an].forEach((a, i) => {
        if (a.poison || !full(a)) { dead.push({ no: i + 1, why: a.poison ? '中毒' : `沒吃飽（${a.food}/${need(a)}）`, traits: a.traits.slice() }); kill(s, p, a); }
      });
      if (dead.length) { log(s, `${p.name} 有 ${dead.length} 隻動物滅絕`, p); ev(s, 'dead', p.id, null, dead.length); }
      p.an.forEach(a => { a.food = 0; a.blue = 0; a.hib = false; });
      sum.rows.push({ pid: p.id, dead, alive: p.an.length, draw: 0 });
    });
    if (s.final) { s.summary = sum; return finish(s); }
    const n = s.players.length;
    const want = s.players.map(p => (!p.an.length && !p.hand.length) ? 6 : 1 + p.an.length);
    const got = s.players.map(() => 0);
    for (let more = true; more && s.deck.length;) {
      more = false;
      for (let k = 0; k < n && s.deck.length; k++) {
        const i = (s.first + k) % n;
        if (want[i] > 0) { s.players[i].hand.push(s.deck.pop()); want[i]--; got[i]++; more = true; }
      }
    }
    sum.rows.forEach((r, i) => { r.draw = got[i]; r.want = got[i] + want[i]; });
    sum.deckLeft = s.deck.length;
    if (!s.deck.length) log(s, '牌庫抽完了，下一回合是最後一回合！');
    s.first = (s.first + 1) % n;
    sum.nextFirst = s.players[s.first].id;
    s.summary = sum;
    startDev(s);
  }

  function score(p) {
    const an = p.an.length;
    const tr = p.an.reduce((x, a) => x + a.traits.length, 0) + p.links.length;
    const bonus = p.an.reduce((x, a) => x + a.traits.reduce((y, t) => y + T[t].need, 0), 0);
    return { an, tr, bonus, disc: p.disc, total: an * 2 + tr + bonus };
  }
  function finish(s) {
    s.phase = 'over';
    const r = s.players.map(p => ({ id: p.id, name: p.name, ...score(p) })).sort((a, b) => b.total - a.total || b.disc - a.disc);
    s.over = r;
    log(s, `遊戲結束！冠軍是 ${r[0].name}（${r[0].total} 分）`);
  }

  // ---------- 電腦 AI ----------
  function expFood(s) { const [d, b] = DICE[s.players.length] || [2, 2]; return d * 3.5 + b; }
  function totalNeed(s) { return s.players.reduce((x, p) => x + p.an.reduce((y, a) => y + need(a), 0), 0); }
  const carnOf = (s, p) => s.players.filter(q => q.id !== p.id).flatMap(q => q.an.filter(x => has(x, 'carn')));
  const threatened = (s, p, a) => carnOf(s, p).some(x => canAttack(s, x, a) || (has(a, 'burrow') && canAttack(s, x, Object.assign({}, a, { traits: a.traits.filter(t => t !== 'burrow') }))));

  function tScore(s, p, a, t, tight) {
    const th = threatened(s, p, a), oppAn = s.players.some(q => q.id !== p.id && q.an.length);
    switch (t) {
      case 'carn': return has(a, 'scav') || p.an.some(x => has(x, 'carn')) || !oppAn ? 0 : 4 + (tight ? 1 : 0);
      case 'giant': return th ? 3.5 : has(a, 'carn') ? 2.5 : 0.5;
      case 'swim': return th ? 4 : 1.5;
      case 'run': return th ? 3 : 1;
      case 'mimic': return th && p.an.length > 2 ? 2.5 : 0.5;
      case 'scav': return has(a, 'carn') ? 0 : s.players.some(q => q.an.some(x => has(x, 'carn'))) ? 3 : 1.5;
      case 'tail': return th ? 3 : 1;
      case 'trample': return 1.5;
      case 'burrow': return th ? 3 : 1;
      case 'camo': return th ? 4.5 : 1.5;
      case 'sharp': return has(a, 'carn') && carnTargetsHidden(s, p) ? 4 : 0.5;
      case 'poison': return th ? 3 : 1;
      case 'pirate': return 2;
      case 'hib': return tight ? 3.5 : 1.5;
      case 'fat': return count(a, 'fat') < 2 ? (tight ? 3 : 2.5) : 0.5;
    }
    return 0;
  }
  const carnTargetsHidden = (s, p) => s.players.some(q => q.id !== p.id && q.an.some(x => has(x, 'camo')));

  function aiDev(s, p) {
    const h = p.hand;
    if (!h.length) return { type: 'pass' };
    const tight = totalNeed(s) + 1 > expFood(s);
    if (p.an.length < 2 || (p.an.length < 4 && !tight && h.length >= 3 && rnd(s) < 0.45)) {
      let worst = h[0], wv = 1e9;
      h.forEach(c => { const v = cardVal(s, p, c, tight); if (v < wv) { wv = v; worst = c; } });
      return { type: 'animal', card: worst };
    }
    let best = null;
    const consider = (sc, a) => { if (!best || sc > best.sc) best = { sc, a }; };
    h.forEach(c => [0, 1].forEach(side => {
      if (side && !card(c).b) return;
      const t = sideOf(c, side), D = T[t];
      if (D.foe) {
        s.players.forEach(q => { if (q.id === p.id) return; q.an.forEach(a => { if (!canTrait(s, p, c, { side, an: a.id })) consider(3.5 + a.traits.length * 0.3, { type: 'trait', card: c, side, an: a.id }); }); });
        return;
      }
      if (D.pair) {
        if (p.an.length < 2) return;
        for (const x of p.an) for (const y of p.an) {
          if (x === y || canTrait(s, p, c, { side, an: x.id, an2: y.id })) continue;
          let sc = t === 'comm' ? 2.5 : t === 'coop' ? 2.5 : (threatened(s, p, y) && !threatened(s, p, x) ? 3 : 0.5);
          sc -= 0.2 * (x.traits.length + y.traits.length) / 2;
          consider(sc, { type: 'trait', card: c, side, an: x.id, an2: y.id });
        }
        return;
      }
      p.an.forEach(a => {
        if (canTrait(s, p, c, { side, an: a.id })) return;
        if (D.need && tight && t !== 'carn') return;
        consider(tScore(s, p, a, t, tight) - a.traits.length * 0.3, { type: 'trait', card: c, side, an: a.id });
      });
    }));
    if (best && best.sc >= 2.5) return best.a;
    if (p.an.length < 5 && !tight && h.length >= 2) return { type: 'animal', card: h[0] };
    return { type: 'pass' };
  }
  function cardVal(s, p, c, tight) {
    const C = card(c);
    const v = t => T[t].foe || T[t].pair ? 2.5 : Math.max(0, ...p.an.map(a => canTrait(s, p, c, { side: C.t === t ? 0 : 1, an: a.id }) ? 0 : tScore(s, p, a, t, tight)));
    return Math.max(v(C.t), C.b ? v(C.b) : 0);
  }

  function aiDefend(s, p) {
    const pd = s.pend, t = animal(s, pd.tgt);
    if (pd.tail) {
      const i = t.traits.indexOf('para');
      if (i >= 0) return { type: 'tail', trait: i };
      if (pd.mim.length) return { type: 'mimic', an: cheapest(s, pd.mim) };
      let k = 0, v = 1e9;
      t.traits.forEach((x, i2) => { const val = x === 'tail' ? 0.5 : x === 'fat' ? 1 : 2; if (val < v) { v = val; k = i2; } });
      if (t.traits.length) return { type: 'tail', trait: k };
      return { type: 'tail', link: 0 };
    }
    if (pd.mim.length) {
      const m = cheapest(s, pd.mim);
      const mv = animal(s, m), tv = t;
      if (mv.traits.length < tv.traits.length) return { type: 'mimic', an: m };
    }
    return { type: 'none' };
  }
  function cheapest(s, ids) { return ids.map(id => animal(s, id)).sort((a, b) => a.traits.length - b.traits.length)[0].id; }

  function aiFeed(s, p) {
    // 先用不佔動作的能力
    for (const a of p.an) if (canHib(s, a) && !full(a) && s.oasis < Math.max(1, need(a) - a.food)) return { type: 'hib', an: a.id };
    for (const a of p.an) {
      const ts = pirTargets(s, a).filter(x => x.pid !== p.id);
      if (ts.length) return { type: 'pirate', an: a.id, tpid: ts[0].pid, tan: ts[0].an };
    }
    if (!s.mainDone) {
      let atk = null;
      p.an.forEach(a => targets(s, p, a).forEach(x => {
        if (x.pid === p.id) return;
        const t = animal(s, x.an);
        let sc = 3 + t.traits.length - (has(t, 'poison') ? 10 : 0) - (has(t, 'run') ? 1.5 : 0) - (has(t, 'tail') ? 1.5 : 0) - (has(t, 'mimic') ? 1 : 0);
        if (full(a)) sc -= 2;
        if (!atk || sc > atk.sc) atk = { sc, a: { type: 'attack', an: a.id, tpid: x.pid, tan: x.an } };
      }));
      const hungryNeed = a => need(a) - a.food;
      if (atk && atk.sc > 1 && (s.oasis < 3 || !full(animal(s, atk.a.an)))) return atk.a;
      const hu = p.an.filter(a => canTake(s, a) && !full(a)).sort((x, y) => hungryNeed(y) - hungryNeed(x) || partners(s, y, 'comm').length - partners(s, x, 'comm').length);
      if (hu.length) return { type: 'take', an: hu[0].id };
      const bu = p.an.find(a => canBurn(s, a) && (s.oasis === 0 || !canGet(s, a)));
      if (bu) return { type: 'burn', an: bu.id };
      if (atk && atk.sc > 1) return atk.a;
      const fa = p.an.find(a => canTake(s, a));
      if (fa && s.oasis > 1) return { type: 'take', an: fa.id };
      const bu2 = p.an.find(a => canBurn(s, a));
      if (bu2) return { type: 'burn', an: bu2.id };
    }
    const oppHungry = s.players.some(q => q.id !== p.id && q.an.some(a => !full(a)));
    const tr = p.an.find(a => canTrample(s, p, a));
    if (tr && oppHungry && p.an.every(a => full(a) || !canGet(s, a))) return { type: 'trample', an: tr.id };
    return { type: s.mainDone ? 'end' : 'pass' };
  }

  function aiMove(s, pid) {
    const p = pl(s, pid);
    if (s.pend) return aiDefend(s, p);
    if (s.phase === 'dev') return aiDev(s, p);
    if (s.phase === 'feed') return aiFeed(s, p);
    return null;
  }

  const api = {
    TRAITS, T, CARDS, DICE, newGame, act, aiMove, actor, targets, pirTargets, canTake, canBurn, canHib, canTrample, canGet, canTrait,
    need, full, space, has, count, partners, hosts, score, card, sideOf, animal, owner, fatCap, mainOpts, freeOpts
  };
  if (typeof module !== 'undefined') module.exports = api;
  root.OasisEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
