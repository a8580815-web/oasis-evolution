// 綠洲演化錄 v2 — 遊戲核心（原創卡片設計）
// 一張牌兩用：蓋著出成新動物，或當特徵加到動物身上。
(function (root) {
  'use strict';

  // need：這個特徵讓動物多吃幾個；pair：要連結自己兩隻動物；foe：只能放在對手動物上
  const TRAITS = [
    { id: 'pred', name: '掠食', col: '#c2452d', need: 1, n: 8, txt: '食量 +1。每回合可攻擊一次其他玩家的動物：獵物死亡，掠食者從土壤得到 2 個食物。' },
    { id: 'giant', name: '巨體', col: '#6d4c8f', need: 1, n: 5, txt: '食量 +1。只有同樣「巨體」的掠食者能攻擊牠。' },
    { id: 'aqua', name: '水棲', col: '#2b7fa6', need: 0, n: 5, txt: '只有「水棲」掠食者能攻擊牠；水棲掠食者也只能攻擊水棲動物。' },
    { id: 'camo', name: '保護色', col: '#4f8a3c', need: 0, n: 5, txt: '只有帶「敏銳」的掠食者能攻擊牠。' },
    { id: 'keen', name: '敏銳', col: '#b5782a', need: 0, n: 5, txt: '可以攻擊有「保護色」的動物，也不會被「哨兵」擋下。' },
    { id: 'venom', name: '毒腺', col: '#7b3fa0', need: 0, n: 5, txt: '獵殺牠的掠食者中毒，回合結束時死亡。' },
    { id: 'fat', name: '儲脂', col: '#a8733c', need: 0, n: 6, txt: '吃飽後還能多存 1 個食物，下回合覓食開始時先吃。可以疊加多張。' },
    { id: 'graze', name: '反芻', col: '#5c9a52', need: 0, n: 5, txt: '從綠洲進食時，一次拿 2 個食物。' },
    { id: 'root', name: '掘根', col: '#8c5a3c', need: 0, n: 5, txt: '覓食開始時，從土壤得到 1 個食物。' },
    { id: 'sentinel', name: '哨兵', col: '#3c6f8c', need: 0, n: 5, txt: '每回合第一次被攻擊時，攻擊無效。' },
    { id: 'scav', name: '清道夫', col: '#6b6b6b', need: 0, n: 5, txt: '其他動物被獵殺時，從土壤得到 1 個食物。' },
    { id: 'migr', name: '遷徙', col: '#c08a2e', need: 0, n: 4, txt: '綠洲沒有食物時，每回合可以從土壤拿 1 個食物。' },
    { id: 'brood', name: '育幼', col: '#d08a9a', need: 1, n: 4, txt: '食量 +1。回合結束時如果吃飽，免費多一隻新動物。' },
    { id: 'para', name: '寄生', col: '#5a5a2e', need: 2, n: 4, foe: true, txt: '只能放在對手的動物上。那隻動物食量 +2。' },
    { id: 'buddy', name: '結伴', col: '#2f8f6f', need: 0, n: 5, pair: true, txt: '連結你的兩隻動物。其中一隻從綠洲進食時，另一隻從土壤得到 1 個食物。' },
    { id: 'guard', name: '護衛', col: '#9c3b3b', need: 0, n: 5, pair: true, txt: '連結你的兩隻動物。其中一隻被攻擊時，如果另一隻已經吃飽，就用 1 個食物擋下攻擊。' }
  ];
  const T = {};
  TRAITS.forEach(t => (T[t.id] = t));
  const CARDS = [];
  TRAITS.forEach(t => { for (let i = 0; i < t.n; i++) CARDS.push({ t: t.id }); });

  // 骰子食物：依人數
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

  // ---------- 工具 ----------
  const card = id => CARDS[id];
  const pl = (s, pid) => s.players.find(p => p.id === pid);
  const has = (a, t) => a.traits.includes(t);
  const count = (a, t) => a.traits.filter(x => x === t).length;
  const need = a => 1 + a.traits.reduce((x, t) => x + T[t].need, 0);
  const fatCap = a => count(a, 'fat');
  const full = a => a.fed >= need(a);
  const space = a => Math.max(0, need(a) - a.fed) + (full(a) ? fatCap(a) - a.fat : fatCap(a) - a.fat);
  const hungry = a => a.fed < need(a);
  function owner(s, aid) { return s.players.find(p => p.an.some(a => a.id === aid)); }
  function animal(s, aid) { for (const p of s.players) { const a = p.an.find(x => x.id === aid); if (a) return a; } return null; }
  function partners(s, a, t) {
    const p = owner(s, a.id); if (!p) return [];
    return p.links.filter(l => l.t === t && (l.a === a.id || l.b === a.id)).map(l => animal(s, l.a === a.id ? l.b : l.a)).filter(Boolean);
  }
  function log(s, m) { s.log.push(m); if (s.log.length > 50) s.log.shift(); }
  function give(a, n) {
    let used = 0;
    while (n > 0) {
      if (a.fed < need(a)) { a.fed++; } else if (a.fat < fatCap(a)) { a.fat++; } else break;
      n--; used++;
    }
    return used;
  }
  function newAnimal(s) { return { id: 'a' + s.nextId++, traits: [], fed: 0, fat: 0, hit: false, guardUsed: false, poison: false, migrUsed: false }; }
  function draw(s, p, n) {
    for (let i = 0; i < n; i++) { if (!s.deck.length) { s.lastRound = true; return; } p.hand.push(s.deck.pop()); }
  }

  // ---------- 開局 ----------
  function newGame(players, seed) {
    const s = {
      v: 1, phase: 'dev', round: 0, turn: 0, first: 0,
      players: players.map(p => ({ id: p.id, name: p.name, ai: !!p.ai, hand: [], an: [], links: [], passed: false, lost: 0 })),
      deck: [], oasis: 0, dice: [], bonus: 0, lastRound: false, log: [], nextId: 1, rng: (seed | 0) || 777, over: null
    };
    s.deck = shuffle(s, CARDS.map((_, i) => i));
    s.players.forEach(p => draw(s, p, 6));
    s.first = Math.floor(rnd(s) * s.players.length);
    startDev(s);
    return s;
  }

  function startDev(s) {
    s.round++;
    s.phase = 'dev';
    s.players.forEach(p => { p.passed = !p.hand.length; });
    s.turn = s.first;
    log(s, `第 ${s.round} 回合：發展階段`);
    if (s.players[s.turn].passed) nextDev(s);
  }

  // ---------- 發展階段 ----------
  function err(m) { return { ok: false, err: m }; }
  const OK = { ok: true };

  function act(s, pid, a) {
    if (s.over) return err('遊戲已結束');
    const p = pl(s, pid);
    if (!p) return err('找不到玩家');
    if (s.players[s.turn].id !== pid) return err('還沒輪到你');
    const r = s.phase === 'dev' ? actDev(s, p, a) : s.phase === 'feed' ? actFeed(s, p, a) : err('現在不能行動');
    if (r.ok) s.v++;
    return r;
  }

  function canTrait(s, p, c, a) {
    const t = card(c).t, D = T[t];
    if (D.pair) {
      const x = p.an.find(z => z.id === a.an), y = p.an.find(z => z.id === a.an2);
      if (!x || !y || x === y) return '要選你自己的兩隻不同動物';
      if (p.links.some(l => l.t === t && ((l.a === x.id && l.b === y.id) || (l.a === y.id && l.b === x.id)))) return '這兩隻已經有這個連結';
      return '';
    }
    const tgt = animal(s, a.an);
    if (!tgt) return '請選擇動物';
    const own = owner(s, tgt.id);
    if (D.foe ? own.id === p.id : own.id !== p.id) return D.foe ? '寄生只能放在對手的動物上' : '只能加到你自己的動物上';
    if (t !== 'fat' && has(tgt, t)) return '這隻動物已經有這個特徵';
    return '';
  }

  function actDev(s, p, a) {
    if (a.type === 'pass') { p.passed = true; log(s, `${p.name} 跳過發展`); nextDev(s); return OK; }
    const c = a.card, i = p.hand.indexOf(c);
    if (i < 0) return err('手上沒有這張牌');
    if (a.type === 'animal') {
      p.hand.splice(i, 1);
      p.an.push(newAnimal(s));
      log(s, `${p.name} 出了一隻新動物`);
    } else if (a.type === 'trait') {
      const e = canTrait(s, p, c, a);
      if (e) return err(e);
      p.hand.splice(i, 1);
      const t = card(c).t;
      if (T[t].pair) { p.links.push({ t, a: a.an, b: a.an2 }); log(s, `${p.name} 讓兩隻動物「${T[t].name}」`); }
      else { animal(s, a.an).traits.push(t); log(s, T[t].foe ? `${p.name} 在 ${owner(s, a.an).name} 的動物身上放了「寄生」` : `${p.name} 的動物獲得「${T[t].name}」`); }
    } else return err('不明的動作');
    if (!p.hand.length) p.passed = true;
    nextDev(s);
    return OK;
  }

  function nextDev(s) {
    const n = s.players.length;
    for (let k = 1; k <= n; k++) { const j = (s.turn + k) % n; if (!s.players[j].passed) { s.turn = j; return; } }
    startFeed(s);
  }

  // ---------- 食物 ----------
  function startFeed(s) {
    const [d, b] = DICE[s.players.length] || [2, 2];
    s.dice = Array.from({ length: d }, () => 1 + Math.floor(rnd(s) * 6));
    s.bonus = b;
    s.oasis = s.dice.reduce((x, y) => x + y, 0) + b;
    log(s, `擲骰子 ${s.dice.join('+')}+${b}，綠洲有 ${s.oasis} 個食物`);
    s.phase = 'feed';
    s.players.forEach(p => {
      p.passed = false;
      p.an.forEach(a => {
        a.hit = false; a.guardUsed = false; a.poison = false; a.migrUsed = false; a.fed = 0;
        const u = Math.min(a.fat, need(a)); a.fed += u; a.fat -= u;
        if (has(a, 'root')) give(a, 1);
      });
    });
    s.turn = s.first;
    if (!canFeed(s, s.players[s.turn])) nextFeed(s);
  }

  function canEat(s, a) { return s.oasis > 0 && space(a) > 0; }
  function canMigr(s, a) { return has(a, 'migr') && !a.migrUsed && s.oasis === 0 && space(a) > 0; }
  function targets(s, p, a) {
    if (!has(a, 'pred') || a.hit || space(a) <= 0) return [];
    const out = [];
    s.players.forEach(q => {
      if (q.id === p.id) return;
      q.an.forEach(t => {
        if (has(t, 'giant') && !has(a, 'giant')) return;
        if (has(t, 'aqua') !== has(a, 'aqua')) return;
        if (has(t, 'camo') && !has(a, 'keen')) return;
        out.push({ pid: q.id, an: t.id });
      });
    });
    return out;
  }
  function canFeed(s, p) {
    if (p.passed) return false;
    return p.an.some(a => canEat(s, a) || canMigr(s, a) || targets(s, p, a).length);
  }

  function eatChain(s, a, n, seen) {
    const got = give(a, n);
    seen.add(a.id);
    if (got > 0) partners(s, a, 'buddy').forEach(b => { if (!seen.has(b.id)) eatChain(s, b, 1, seen); });
    return got;
  }

  function actFeed(s, p, a) {
    if (a.type === 'pass') { p.passed = true; log(s, `${p.name} 結束覓食`); nextFeed(s); return OK; }
    const an = p.an.find(x => x.id === a.an);
    if (!an) return err('請選擇你的動物');
    if (a.type === 'eat') {
      if (!canEat(s, an)) return err('這隻動物現在不能進食');
      const want = Math.min(has(an, 'graze') ? 2 : 1, s.oasis);
      const got = give(an, want);
      s.oasis -= got;
      const seen = new Set([an.id]);
      partners(s, an, 'buddy').forEach(b => { if (!seen.has(b.id)) eatChain(s, b, 1, seen); });
      log(s, `${p.name} 的動物從綠洲吃了 ${got} 個食物`);
    } else if (a.type === 'migr') {
      if (!canMigr(s, an)) return err('現在不能遷徙');
      an.migrUsed = true; give(an, 1);
      log(s, `${p.name} 的動物遷徙覓食，得到 1 個食物`);
    } else if (a.type === 'attack') {
      if (!targets(s, p, an).some(x => x.pid === a.tpid && x.an === a.tan)) return err('不能攻擊這隻動物');
      const q = pl(s, a.tpid), t = q.an.find(x => x.id === a.tan);
      an.hit = true;
      if (has(t, 'sentinel') && !t.guardUsed && !has(an, 'keen')) {
        t.guardUsed = true; log(s, `${p.name} 的掠食者被 ${q.name} 的「哨兵」擋下了`);
      } else {
        const g = partners(s, t, 'guard').find(x => full(x) && x.fed > 0);
        if (g) {
          g.fed--; log(s, `${q.name} 的「護衛」夥伴擋下了攻擊，付出 1 個食物`);
        } else {
          kill(s, q, t);
          const got = give(an, 2);
          if (has(t, 'venom')) an.poison = true;
          log(s, `${p.name} 的掠食者獵殺了 ${q.name} 的動物，得到 ${got} 個食物${has(t, 'venom') ? '，但中毒了！' : ''}`);
          s.players.forEach(o => o.an.forEach(x => { if (x !== an && has(x, 'scav')) give(x, 1); }));
        }
      }
    } else return err('不明的動作');
    nextFeed(s);
    return OK;
  }

  function kill(s, p, a) {
    p.an = p.an.filter(x => x !== a);
    p.links = p.links.filter(l => l.a !== a.id && l.b !== a.id);
    p.lost++;
  }

  function nextFeed(s) {
    const n = s.players.length;
    for (let k = 1; k <= n; k++) { const j = (s.turn + k) % n; if (canFeed(s, s.players[j])) { s.turn = j; return; } }
    endRound(s);
  }

  // ---------- 滅絕與補牌 ----------
  function endRound(s) {
    s.phase = 'end';
    s.players.forEach(p => {
      let dead = 0, born = 0;
      [...p.an].forEach(a => {
        if (a.poison || !full(a)) { kill(s, p, a); dead++; }
      });
      p.an.forEach(a => { if (has(a, 'brood') && full(a) && p.an.length < 8) born++; });
      for (let i = 0; i < born; i++) p.an.push(newAnimal(s));
      if (dead) log(s, `${p.name} 有 ${dead} 隻動物餓死或中毒死亡`);
      if (born) log(s, `${p.name} 的動物育幼，多了 ${born} 隻`);
    });
    if (s.lastRound) return finish(s);
    const n = s.players.length;
    for (let k = 0; k < n; k++) {
      const p = s.players[(s.first + k) % n];
      if (!p.an.length && !p.hand.length) draw(s, p, 6); else draw(s, p, 1 + p.an.length);
    }
    if (s.lastRound) log(s, '牌庫抽完了，下一回合是最後一回合！');
    s.first = (s.first + 1) % n;
    startDev(s);
  }

  function score(p) {
    const an = p.an.length;
    const tr = p.an.reduce((x, a) => x + a.traits.length, 0) + p.links.length;
    const bonus = p.an.reduce((x, a) => x + a.traits.reduce((y, t) => y + T[t].need, 0), 0);
    return { an, tr, bonus, total: an * 2 + tr + bonus };
  }
  function finish(s) {
    s.phase = 'over';
    const r = s.players.map(p => ({ id: p.id, name: p.name, ...score(p) })).sort((a, b) => b.total - a.total || a.lost - b.lost);
    s.over = r;
    log(s, `遊戲結束！冠軍是 ${r[0].name}（${r[0].total} 分）`);
  }

  // ---------- 電腦 AI ----------
  function expFood(s) { const [d, b] = DICE[s.players.length] || [2, 2]; return d * 3.5 + b; }
  function totalNeed(s) { return s.players.reduce((x, p) => x + p.an.reduce((y, a) => y + need(a) - (has(a, 'root') ? 1 : 0), 0), 0); }
  function threats(s, p, a) {
    return s.players.some(q => q.id !== p.id && q.an.some(x => has(x, 'pred') &&
      !(has(a, 'giant') && !has(x, 'giant')) && has(a, 'aqua') === has(x, 'aqua') && !(has(a, 'camo') && !has(x, 'keen'))));
  }
  function oppHas(s, p, t) { return s.players.some(q => q.id !== p.id && q.an.some(a => has(a, t))); }

  function tScore(s, p, a, t) {
    const tight = totalNeed(s) + 1 > expFood(s);
    const th = threats(s, p, a);
    const myPred = p.an.some(x => has(x, 'pred'));
    switch (t) {
      case 'pred': return myPred || p.an.length < 2 ? 0 : (oppHas(s, p, 'pred') || s.players.some(q => q.id !== p.id && q.an.length >= 2) ? 5 : 2) + (tight ? 1 : 0);
      case 'giant': return th ? 4 : (has(a, 'pred') ? 3 : 1);
      case 'aqua': return th ? 4 : 1;
      case 'camo': return th ? 5 : 1;
      case 'keen': return has(a, 'pred') && (oppHas(s, p, 'camo') || oppHas(s, p, 'sentinel')) ? 5 : 0;
      case 'venom': return th ? 3 : 1;
      case 'fat': return count(a, 'fat') < 2 ? 3 : 1;
      case 'graze': return has(a, 'graze') ? 0 : 3;
      case 'root': return 5;
      case 'sentinel': return th ? 4 : 1;
      case 'scav': return s.players.some(q => q.an.some(x => has(x, 'pred'))) ? 4 : 2;
      case 'migr': return tight ? 3 : 1;
      case 'brood': return tight ? 0 : 3;
    }
    return 0;
  }

  function aiMove(s, pid) {
    const p = pl(s, pid);
    if (s.phase === 'dev') {
      const h = p.hand;
      if (!h.length) return { type: 'pass' };
      const tight = totalNeed(s) + 1 > expFood(s);
      if (p.an.length < 2 || (p.an.length < 4 && !tight && h.length >= 3 && rnd(s) < 0.5)) {
        const c = [...h].sort((x, y) => aiCardVal(s, p, y) - aiCardVal(s, p, x)).pop();
        return { type: 'animal', card: c };
      }
      let best = null;
      h.forEach(c => {
        const t = card(c).t, D = T[t];
        if (D.foe) {
          s.players.forEach(q => { if (q.id === p.id) return; q.an.forEach(a => { if (canTrait(s, p, c, { an: a.id })) return; const sc = 4 + a.traits.length * 0.3; if (!best || sc > best.sc) best = { sc, a: { type: 'trait', card: c, an: a.id } }; }); });
          return;
        }
        if (D.pair) {
          if (p.an.length < 2) return;
          const [x, y] = [...p.an].sort((m, n) => need(n) - need(m));
          if (canTrait(s, p, c, { an: x.id, an2: y.id })) return;
          const sc = t === 'buddy' ? 3.5 : (threats(s, p, x) || threats(s, p, y) ? 3.5 : 1);
          if (!best || sc > best.sc) best = { sc, a: { type: 'trait', card: c, an: x.id, an2: y.id } };
          return;
        }
        p.an.forEach(a => {
          if (t !== 'fat' && has(a, t)) return;
          if (T[t].need && tight && t !== 'pred') return;
          const sc = tScore(s, p, a, t) - a.traits.length * 0.3;
          if (!best || sc > best.sc) best = { sc, a: { type: 'trait', card: c, an: a.id } };
        });
      });
      if (best && best.sc >= 3) return best.a;
      if (p.an.length < 5 && !tight && h.length >= 2) return { type: 'animal', card: h[0] };
      return { type: 'pass' };
    }
    if (s.phase === 'feed') {
      let atk = null;
      p.an.forEach(a => targets(s, p, a).forEach(x => {
        const t = pl(s, x.pid).an.find(z => z.id === x.an);
        let sc = 3 + t.traits.length - (has(t, 'venom') ? 10 : 0) - (has(t, 'sentinel') && !t.guardUsed && !has(a, 'keen') ? 4 : 0) - (partners(s, t, 'guard').some(g => full(g)) ? 4 : 0);
        if (!hungry(a)) sc -= 2;
        if (!atk || sc > atk.sc) atk = { sc, a: { type: 'attack', an: a.id, tpid: x.pid, tan: x.an } };
      }));
      if (atk && atk.sc > 1 && (s.oasis < 3 || hungry(p.an.find(z => z.id === atk.a.an)))) return atk.a;
      const hu = p.an.filter(a => canEat(s, a) && hungry(a)).sort((x, y) => (need(y) - y.fed) - (need(x) - x.fed));
      if (hu.length) return { type: 'eat', an: hu[0].id };
      const mg = p.an.find(a => canMigr(s, a) && hungry(a));
      if (mg) return { type: 'migr', an: mg.id };
      if (atk && atk.sc > 1) return atk.a;
      const fa = p.an.find(a => canEat(s, a));
      if (fa && s.oasis > 2) return { type: 'eat', an: fa.id };
      return { type: 'pass' };
    }
    return null;
  }
  function aiCardVal(s, p, c) {
    const t = card(c).t;
    return Math.max(0, ...p.an.map(a => tScore(s, p, a, t)), T[t].foe || T[t].pair ? 3 : 0);
  }

  const api = { TRAITS, T, CARDS, DICE, newGame, act, aiMove, targets, canEat, canMigr, canFeed, canTrait, need, full, space, has, count, partners, score, card, animal, owner };
  if (typeof module !== 'undefined') module.exports = api;
  root.OasisEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
