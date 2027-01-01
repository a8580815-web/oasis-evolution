{
const E = window.OasisEngine;
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- 特徵圖示（原創簡筆圖） ----------
const P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  pred: `<path d="M3 6h18l-3 7-2-3-2 8-2-8-2 8-2-8-2 3z" fill="currentColor"/>`,
  giant: `<path d="M4 20V10l8-6 8 6v10z" fill="currentColor"/><path d="M9 20v-5h6v5" stroke="#0005" stroke-width="2" fill="none"/>`,
  aqua: `<path d="M2 8c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 14c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 20c3-3 5 3 8 0s5 3 8 0" ${P}/>`,
  camo: `<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z" fill="currentColor"/><path d="M5 19l8-8" stroke="#0004" stroke-width="2"/>`,
  keen: `<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" ${P}/><circle cx="12" cy="12" r="3" fill="currentColor"/>`,
  venom: `<path d="M12 2C8 8 6 11 6 14a6 6 0 0012 0c0-3-2-6-6-12z" fill="currentColor"/><circle cx="10" cy="15" r="1.6" fill="#0005"/>`,
  fat: `<path d="M7 7h10l1 3v9a2 2 0 01-2 2H8a2 2 0 01-2-2v-9z" ${P}/><path d="M8 3h8v4H8z" fill="currentColor"/><circle cx="12" cy="14" r="2.5" fill="currentColor"/>`,
  graze: `<path d="M4 21c1-6 1-10 0-14M9 21c0-7 2-11 5-14M14 21c0-5 2-8 6-10M19 21c0-3 1-5 2-6" ${P}/>`,
  root: `<path d="M12 2v8M12 10c-3 2-5 5-6 11M12 10c3 2 5 5 6 11M12 10v12M9 14l-3-1M15 15l3-1" ${P}/>`,
  sentinel: `<path d="M12 3l9 17H3z" ${P}/><path d="M12 9v5M12 17v.5" ${P}/>`,
  scav: `<path d="M6 8a2 2 0 112-3 2 2 0 013 2l7 7a2 2 0 013 2 2 2 0 01-2 3 2 2 0 01-3-2l-7-7a2 2 0 01-3-2z" fill="currentColor"/>`,
  migr: `<path d="M3 12h14M13 6l6 6-6 6" ${P}/><circle cx="5" cy="6" r="1.5" fill="currentColor"/><circle cx="5" cy="18" r="1.5" fill="currentColor"/>`,
  brood: `<ellipse cx="9" cy="13" rx="5" ry="7" fill="currentColor"/><ellipse cx="17" cy="15" rx="4" ry="5.5" ${P}/>`,
  para: `<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19" ${P}/>`,
  buddy: `<circle cx="7" cy="12" r="4" ${P}/><circle cx="17" cy="12" r="4" ${P}/><path d="M11 12h2" ${P}/>`,
  guard: `<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/>`
};
const icon = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>`;
const trChip = t => `<span class="chip" style="background:${E.T[t].col}">${icon(t)}${esc(E.T[t].name)}</span>`;
const trRow = t => `<div class="tr" style="background:${E.T[t].col}">${icon(t)}<span>${esc(E.T[t].name)}</span></div>`;

// ---------- 狀態 ----------
let G = null, me = 'me', mode = 'local', code = '', db = null, user = null, myUid = null, unsub = null, lobby = null;
let sel = null;        // 選中的手牌
let attackFrom = null; // 選中的掠食者
let aiTimer = null, busy = false;
let aiCount = 2;

function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
$('nick').value = load('oasis-nick') || '';
const nick = () => ($('nick').value.trim() || '玩家').slice(0, 10);

// ---------- 畫面切換 ----------
function show(id) { ['home', 'lobby', 'game'].forEach(x => $(x).classList.toggle('hide', x !== id)); window.scrollTo(0, 0); }

// ---------- 首頁 ----------
$('aiSeg').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  aiCount = +b.dataset.n;
  [...$('aiSeg').children].forEach(x => x.classList.toggle('on', x === b));
};
$('btnLocal').onclick = () => {
  save('oasis-nick', $('nick').value.trim());
  const names = ['沙狐', '駝鈴', '蜃樓'];
  const ps = [{ id: 'me', name: nick() }].concat(Array.from({ length: aiCount }, (_, i) => ({ id: 'ai' + i, name: '電腦・' + names[i], ai: true })));
  mode = 'local'; me = 'me';
  G = E.newGame(ps, Date.now() & 0x7fffffff);
  startView();
};
$('btnRules1').onclick = $('btnRules2').onclick = showRules;

// ---------- 規則 ----------
function showRules() {
  $('rulesIn').innerHTML = `<h2>綠洲演化錄 規則</h2>
  <p>每人起手 6 張牌。遊戲進行到牌庫抽完後的最後一回合結束。</p>
  <h3>1. 發展階段</h3>
  <p>從起始玩家開始輪流，每次出<b>一張</b>牌，或選擇「跳過」（這回合就不能再出牌）。每張牌有兩種用法：</p>
  <ul><li><b>新動物</b>：把牌蓋著出，成為一隻新動物，基本食量 1。</li>
  <li><b>特徵</b>：加到你的動物身上。「寄生」要放在對手的動物上；「結伴」「護衛」要連結你自己的兩隻動物。</li></ul>
  <h3>2. 食物</h3><p>擲骰子決定綠洲的食物：2 人：1 顆骰子 +2；3 人：2 顆骰子；4 人：2 顆骰子 +2。</p>
  <h3>3. 覓食階段</h3>
  <p>輪流，每次做一件事：讓一隻動物從綠洲拿 1 個食物，或用掠食者攻擊，或用遷徙。動物吃到和食量一樣多就飽了；有「儲脂」的可以多存。不想再吃就按「結束覓食」。</p>
  <h3>4. 滅絕與補牌</h3>
  <p>沒吃飽或中毒的動物死亡。每人補「1 + 存活動物數」張牌；沒有動物也沒有手牌的玩家補 6 張。</p>
  <h3>計分</h3><p>每隻存活動物 2 分，每個特徵 1 分，特徵讓食量增加的部分再加分。</p>
  <h3>特徵一覽</h3>
  ${E.TRAITS.map(t => `${trRow(t.id)}<p style="margin:0 0 6px">${t.need ? `〔食量 +${t.need}〕` : ''}${esc(t.txt)}</p>`).join('')}
  <p style="color:var(--mute);font-size:13px">本作為原創遊戲，卡片、名稱與美術皆為原創設計。</p>
  <button id="rulesClose">知道了</button>`;
  $('rules').classList.remove('hide');
  $('rulesClose').onclick = () => $('rules').classList.add('hide');
}

// ---------- 遊戲畫面 ----------
let pairPick = null; // {card, first}
let foePick = null;  // card 寄生
function startView() { sel = null; attackFrom = null; pairPick = null; foePick = null; show('game'); render(); tickAI(); }

const myP = () => G && G.players.find(p => p.id === me);
const cur = () => G.players[G.turn];
const myTurn = () => G && G.phase !== 'over' && cur().id === me;
const nameOf = (p, a) => `動物 ${p.an.indexOf(a) + 1}`;

function render() {
  if (!G) return;
  const p = myP(), c = cur();
  $('meta').textContent = `第 ${G.round} 回合・${G.phase === 'dev' ? '發展' : G.phase === 'feed' ? '覓食' : '結束'}${mode === 'online' ? '・房間 ' + code : ''}`;
  const tb = $('turnBar');
  if (G.phase === 'over') { tb.textContent = '遊戲結束'; tb.className = 'wait'; }
  else if (myTurn()) {
    tb.textContent = pairPick ? '點你的第二隻動物來連結' : foePick ? '點對手的一隻動物來寄生' : attackFrom ? '點對手發亮的動物來攻擊' :
      G.phase === 'dev' ? '輪到你：出一張牌，或跳過' : '輪到你：選一隻動物進食或攻擊';
    tb.className = '';
  } else { tb.textContent = `等待 ${c.name} ${G.phase === 'dev' ? '出牌' : '覓食'}中…`; tb.className = 'wait'; }
  $('oasisNum').textContent = G.phase === 'dev' ? '?' : G.oasis;
  $('evTag').textContent = G.phase === 'dev' ? '覓食前擲骰子決定食物' : `骰子 ${G.dice.join(' + ')}${G.bonus ? ' + ' + G.bonus : ''}`;
  $('pendTag').textContent = `牌庫 ${G.deck.length}`;
  $('deckInfo').textContent = G.lastRound ? '最後一回合' : '';
  $('logBox').innerHTML = G.log.slice(-3).map(x => `<div>${esc(x)}</div>`).join('');

  const tgts = attackFrom && p ? E.targets(G, p, p.an.find(x => x.id === attackFrom)) : [];
  $('opps').innerHTML = G.players.filter(q => q.id !== me).map(q => `
    <div class="opp ${q.id === c.id && G.phase !== 'over' ? 'turn' : ''}">
      <header><b>${esc(q.name)}</b><span>${E.score(q).total} 分・手牌 ${q.hand.length}${q.passed && G.phase !== 'over' ? '・已跳過' : ''}</span></header>
      <div class="minis">${q.an.map(a => miniAn(q, a, tgts)).join('') || '<span class="ad">沒有動物</span>'}</div>
    </div>`).join('');
  document.querySelectorAll('.mini.tgt').forEach(el => el.onclick = () => tapFoe(el.dataset.p, el.dataset.s));

  if (p) {
    $('myScore').textContent = `目前 ${E.score(p).total} 分`;
    $('mySp').innerHTML = p.an.map(a => bigAn(p, a)).join('') || '<p class="ad" style="padding:8px">還沒有動物，出一張牌當新動物吧</p>';
    document.querySelectorAll('#mySp .sp').forEach(el => el.onclick = () => tapAn(el.dataset.s));
    $('hand').innerHTML = p.hand.map(cardHtml).join('') || '<p class="ad" style="padding:8px">沒有手牌</p>';
    document.querySelectorAll('#hand .card').forEach(el => el.onclick = () => tapCard(+el.dataset.c));
    $('handInfo').textContent = `${p.hand.length} 張`;
  } else { $('myScore').textContent = '觀戰中'; $('mySp').innerHTML = ''; $('hand').innerHTML = ''; $('handInfo').textContent = ''; }

  const btn = $('btnMain'), msg = $('barMsg');
  btn.classList.remove('hide'); btn.disabled = false;
  if (G.phase === 'over') { btn.textContent = '看結果'; msg.textContent = ''; }
  else if (!myTurn()) { btn.classList.add('hide'); msg.textContent = busy ? '同步中…' : ''; }
  else if (attackFrom || pairPick || foePick) { btn.textContent = '取消'; msg.textContent = ''; }
  else if (G.phase === 'dev') { btn.textContent = '跳過'; msg.textContent = '點手牌出牌（一次一張）'; }
  else { btn.textContent = '結束覓食'; msg.textContent = '點你的動物來進食或攻擊'; }
  if (G.phase === 'feed' && G.dice && G.dice.length) rollFx();
  if (G.phase === 'over') showOver();
}

function pips(a) {
  const n = E.need(a); let h = '';
  for (let i = 0; i < n; i++) h += `<span class="pip ${i < a.fed ? 'f' : ''}"></span>`;
  for (let i = 0; i < E.count(a, 'fat'); i++) h += `<span class="pip ${i < a.fat ? 's' : ''}" style="border-color:var(--gold)"></span>`;
  return `<div class="pips">${h}</div>`;
}
function linksOf(p, a) {
  return p.links.filter(l => l.a === a.id || l.b === a.id).map(l => {
    const o = p.an.find(x => x.id === (l.a === a.id ? l.b : l.a));
    return `<span class="chip" style="background:${E.T[l.t].col}">${icon(l.t)}${esc(E.T[l.t].name)}・${o ? p.an.indexOf(o) + 1 : '?'}</span>`;
  }).join('');
}
function miniAn(q, a, tgts) {
  const t = tgts.some(x => x.pid === q.id && x.an === a.id) || (foePick && true);
  return `<div class="mini ${t ? 'tgt' : ''}" data-p="${esc(q.id)}" data-s="${esc(a.id)}">
    <div class="st"><span>#${q.an.indexOf(a) + 1}</span><span>食量 ${E.need(a)}</span><span>吃 ${a.fed}</span></div>
    <div class="chips">${a.traits.map(trChip).join('')}${linksOf(q, a)}</div></div>`;
}
function bigAn(p, a) {
  const can = myTurn() && G.phase === 'feed' && (E.canEat(G, a) || E.canMigr(G, a) || E.targets(G, p, a).length);
  const pick = pairPick && pairPick.first !== a.id;
  return `<div class="sp ${attackFrom === a.id || (pairPick && pairPick.first === a.id) ? 'sel' : can || pick ? 'can' : ''}" data-s="${esc(a.id)}">
    <div class="stats"><div class="stat"><b>${p.an.indexOf(a) + 1}</b><span>編號</span></div><div class="stat"><b>${E.need(a)}</b><span>食量</span></div></div>
    ${pips(a)}<div class="ad">已吃 ${a.fed}/${E.need(a)}${E.count(a, 'fat') ? `・存糧 ${a.fat}` : ''}${a.poison ? '・中毒' : ''}</div>
    ${a.traits.map(trRow).join('')}<div class="chips">${linksOf(p, a)}</div></div>`;
}
function cardHtml(cd) {
  const t = E.T[E.card(cd).t];
  return `<div class="card ${sel === cd ? 'sel' : ''}" data-c="${cd}" style="background:linear-gradient(160deg,${t.col},${t.col}cc)">
    ${t.need ? `<div class="fv" title="食量">+${t.need}</div>` : ''}<div class="ic">${icon(t.id)}</div><h4>${esc(t.name)}</h4><p>${esc(t.txt)}</p></div>`;
}


// ---------- 擲骰子動畫 ----------
const FACES = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHtml = v => `<div class="die">${Array.from({ length: 9 }, (_, i) => `<i class="${FACES[v].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
let diceShown = null, animUntil = 0;
function rollFx() {
  const key = G.round + ':' + G.dice.join(',');
  if (diceShown === key) return;
  diceShown = key;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = reduce ? 600 : 1500;
  animUntil = Date.now() + dur + 900;
  const row = $('diceRow'), fx = $('diceFx');
  $('diceSum').textContent = '';
  fx.classList.remove('hide');
  const spin = setInterval(() => { row.innerHTML = G.dice.map(() => dieHtml(1 + Math.floor(Math.random() * 6))).join(''); }, 90);
  setTimeout(() => {
    clearInterval(spin);
    row.innerHTML = G.dice.map(dieHtml).join('');
    row.querySelectorAll('.die').forEach(d => d.classList.add('stop'));
    $('diceSum').textContent = `${G.dice.join(' + ')}${G.bonus ? ' + ' + G.bonus : ''} ＝ ${G.dice.reduce((x, y) => x + y, 0) + G.bonus} 個食物`;
    setTimeout(() => fx.classList.add('hide'), 900);
  }, dur);
}
$('diceFx').onclick = () => $('diceFx').classList.add('hide');

// ---------- 底部 sheet ----------
function sheet(title, desc, opts) {
  $('sheetIn').innerHTML = `<h3>${esc(title)}</h3>${desc ? `<p>${esc(desc)}</p>` : ''}` +
    opts.map((o, i) => `<button data-i="${i}" class="${o.cls || ''}" ${o.dis ? 'disabled' : ''}>${esc(o.label)}</button>`).join('') +
    `<button class="ghost" data-i="x">取消</button>`;
  $('sheet').classList.remove('hide');
  $('sheetIn').querySelectorAll('button').forEach(b => b.onclick = () => {
    $('sheet').classList.add('hide');
    if (b.dataset.i !== 'x') opts[+b.dataset.i].fn();
    else { sel = null; render(); }
  });
}
$('sheet').onclick = e => { if (e.target.id === 'sheet') { $('sheet').classList.add('hide'); sel = null; render(); } };

function tapCard(cd) {
  if (!myTurn() || G.phase !== 'dev' || pairPick || foePick) return;
  const p = myP(), t = E.T[E.card(cd).t];
  sel = cd; render();
  const opts = [{ label: '蓋著出，成為新動物', cls: 'hot', fn: () => play({ type: 'animal', card: cd }) }];
  if (t.pair) opts.push({ label: `用「${t.name}」連結兩隻動物`, dis: p.an.length < 2, fn: () => { pairPick = { card: cd, first: null }; render(); } });
  else if (t.foe) opts.push({ label: '寄生到對手的動物', dis: !G.players.some(q => q.id !== me && q.an.length), fn: () => { foePick = cd; render(); } });
  else opts.push({ label: `當作特徵「${t.name}」`, dis: !p.an.length, fn: () => sheet('要加到哪隻動物？', '', p.an.map(a => ({
      label: `${nameOf(p, a)}（食量 ${E.need(a)}${a.traits.length ? '・' + a.traits.map(x => E.T[x].name).join('、') : ''}）`,
      dis: !!E.canTrait(G, p, cd, { an: a.id }), fn: () => play({ type: 'trait', card: cd, an: a.id }) }))) });
  sheet(`「${t.name}」`, (t.need ? `食量 +${t.need}。` : '') + t.txt, opts);
}

function tapAn(id) {
  if (!myTurn()) return;
  const p = myP(), a = p.an.find(x => x.id === id);
  if (pairPick) {
    if (!pairPick.first) { pairPick.first = id; render(); return; }
    if (pairPick.first === id) { pairPick.first = null; render(); return; }
    const act = { type: 'trait', card: pairPick.card, an: pairPick.first, an2: id };
    pairPick = null; play(act); return;
  }
  if (G.phase !== 'feed') return;
  if (attackFrom === id) { attackFrom = null; render(); return; }
  const opts = [];
  if (E.canEat(G, a)) opts.push({ label: `從綠洲進食（拿 ${E.has(a, 'graze') ? 2 : 1} 個）`, cls: 'hot', fn: () => play({ type: 'eat', an: id }) });
  if (E.canMigr(G, a)) opts.push({ label: '遷徙：從土壤拿 1 個', fn: () => play({ type: 'migr', an: id }) });
  if (E.targets(G, p, a).length) opts.push({ label: '選擇獵物攻擊', cls: 'hot', fn: () => { attackFrom = id; render(); } });
  if (!opts.length) { sheet('這隻動物不能行動', E.space(a) <= 0 ? '牠已經吃飽了。' : E.has(a, 'pred') && a.hit ? '這回合已經攻擊過，綠洲也沒有食物了。' : '綠洲沒有食物了。', []); return; }
  sheet(`${nameOf(p, a)} 要做什麼？`, `已吃 ${a.fed}/${E.need(a)}`, opts);
}

function tapFoe(pid, aid) {
  if (foePick != null) { const cd = foePick; foePick = null; play({ type: 'trait', card: cd, an: aid }); return; }
  if (!attackFrom) return;
  const act = { type: 'attack', an: attackFrom, tpid: pid, tan: aid };
  attackFrom = null; play(act);
}

$('btnMain').onclick = () => {
  if (G.phase === 'over') return showOver();
  if (attackFrom || pairPick || foePick != null) { attackFrom = null; pairPick = null; foePick = null; render(); return; }
  if (!myTurn()) return;
  play({ type: 'pass' });
};
$('btnQuit').onclick = () => sheet('要離開遊戲嗎？', mode === 'online' ? '你可以用同一個房間代碼再回來。' : '目前的對局會消失。', [{ label: '離開', cls: 'hot', fn: quit }]);
function quit() { clearTimeout(aiTimer); if (unsub) { try { unsub(); } catch (e) {} unsub = null; } if (rel) { try { rel.close(); } catch (e) {} rel = null; } clearInterval(beat); clearTimeout(joinTimer); guests = {}; isHost = false; G = null; lobby = null; mode = 'local'; show('home'); }
function toast(m) { $('barMsg').textContent = m; }

// ---------- 執行動作 ----------
function play(a) {
  sel = null;
  if (mode === 'online' && net === 'p2p' && !isHost) {
    if (!sendHost({ type: 'act', pid: me, a })) { toast('和房主的連線中斷了'); return; }
    busy = true; actAt = Date.now(); render(); return;
  }
  const r = E.act(G, me, a);
  if (!r.ok) { render(); toast(r.err); return; }
  afterChange();
}
function afterChange() { render(); push(); tickAI(); }
function amHost() { return mode === 'local' || (net === 'p2p' ? isHost : !!(G && G.host === myUid)); }
function tickAI() {
  clearTimeout(aiTimer);
  if (!G || G.phase === 'over' || !amHost()) return;
  const c = cur();
  if (!c.ai) return;
  aiTimer = setTimeout(() => {
    if (!G || cur().id !== c.id) return;
    let r = E.act(G, c.id, E.aiMove(G, c.id));
    if (!r.ok) E.act(G, c.id, { type: 'pass' });
    afterChange();
  }, Math.max(G.phase === 'dev' ? 450 : 600, animUntil - Date.now()));
}

// ---------- 結算 ----------
function showOver() {
  const r = G.over;
  $('overIn').innerHTML = `<h2>${esc(r[0].name)} 獲勝！</h2>
    <table><tr><th>玩家</th><th>動物</th><th>特徵</th><th>食量加分</th><th>總分</th></tr>
    ${r.map(x => `<tr><td>${esc(x.name)}</td><td>${x.an}×2</td><td>${x.tr}</td><td>${x.bonus}</td><td><b>${x.total}</b></td></tr>`).join('')}</table>
    <div class="row"><button class="ghost" id="ovClose">看牌桌</button><button class="hot" id="ovHome">回首頁</button></div>`;
  $('over').classList.remove('hide');
  $('ovClose').onclick = () => $('over').classList.add('hide');
  $('ovHome').onclick = () => { $('over').classList.add('hide'); quit(); };
}

// ---------- 線上連線 ----------
// net = 'db'：在 Claude 裡用內建同步；'p2p'：獨立網頁，經公開轉送伺服器連線（房主的瀏覽器當主機）
let net = null, isHost = false;
const ref = () => db.doc('rooms/' + code);

function push() {
  if (mode !== 'online') return;
  if (net === 'db' && db) {
    busy = true;
    ref().set({ json: JSON.stringify(G), v: G.v }).then(() => { busy = false; }).catch(() => { busy = false; toast('同步失敗，請稍候再試'); });
  } else if (net === 'p2p' && isHost) broadcast();
}
function applyRemote(d) {
  if (d.phase === 'lobby') { lobby = d; show('lobby'); renderLobby(); return; }
  if (!G || d.v >= G.v || G.round !== d.round || d.phase === 'over') {
    const first = !G || $('game').classList.contains('hide');
    G = d; me = myUid; busy = false;
    if (first) startView(); else { render(); tickAI(); }
  }
}
function listen() {
  if (unsub) { try { unsub(); } catch (e) {} }
  unsub = ref().onSnapshot(snap => {
    if (!snap.exists) return;
    let d; try { d = JSON.parse(snap.data().json); } catch (e) { return; }
    applyRemote(d);
  }, () => toast('連線中斷'));
}

// ----- 轉送連線（MQTT over WebSocket，同時連多台公開伺服器，訊息去重）-----
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const enc = new TextEncoder(), dec = new TextDecoder();
function mqStr(s) { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
function mqLen(n) { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; }
function mqPkt(h, body) { const a = new Uint8Array(1 + mqLen(body.length).length + body.length); const l = mqLen(body.length); a[0] = h; a.set(l, 1); a.set(body, 1 + l.length); return a; }
function mqConn(url, cid, onMsg, subs) {
  const st = { ws: null, ok: false, dead: false, ping: 0, buf: new Uint8Array(0) };
  function open() {
    if (st.dead) return;
    let ws; try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return; }
    st.ws = ws; ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      const body = [...mqStr('MQTT'), 4, 2, 0, 30, ...mqStr(cid + Math.random().toString(36).slice(2, 6))];
      ws.send(mqPkt(0x10, body));
    };
    ws.onmessage = ev => {
      const inc = new Uint8Array(ev.data), b = new Uint8Array(st.buf.length + inc.length);
      b.set(st.buf); b.set(inc, st.buf.length); st.buf = b;
      for (;;) {
        if (st.buf.length < 2) break;
        let mul = 1, len = 0, i = 1, byte;
        do { if (i >= st.buf.length) return; byte = st.buf[i++]; len += (byte & 127) * mul; mul *= 128; } while (byte & 128);
        if (st.buf.length < i + len) break;
        const type = st.buf[0] >> 4, qos = (st.buf[0] >> 1) & 3, p = st.buf.slice(i, i + len);
        st.buf = st.buf.slice(i + len);
        if (type === 2) { st.ok = true; subs().forEach(t => sub(t)); clearInterval(st.ping); st.ping = setInterval(() => { try { ws.send(new Uint8Array([0xC0, 0])); } catch (e) {} }, 20000); }
        else if (type === 3) { const tl = (p[0] << 8) | p[1]; const topic = dec.decode(p.slice(2, 2 + tl)); const off = 2 + tl + (qos ? 2 : 0); try { onMsg(topic, JSON.parse(dec.decode(p.slice(off)))); } catch (e) {} }
      }
    };
    ws.onclose = () => { st.ok = false; clearInterval(st.ping); if (!st.dead) setTimeout(open, 2000); };
    ws.onerror = () => {};
  }
  let pid = 1;
  function sub(t) { if (!st.ok) return; pid = pid % 60000 + 1; st.ws.send(mqPkt(0x82, [pid >> 8, pid & 255, ...mqStr(t), 0])); }
  function pub(t, obj) { if (!st.ok) return false; const pl = enc.encode(JSON.stringify(obj)); const body = new Uint8Array([...mqStr(t), ...pl]); try { st.ws.send(mqPkt(0x30, body)); return true; } catch (e) { return false; } }
  open();
  return { pub, sub, get ok() { return st.ok; }, close() { st.dead = true; clearInterval(st.ping); try { st.ws.send(new Uint8Array([0xE0, 0])); st.ws.close(); } catch (e) {} } };
}
function makeRelay(cid) {
  const topics = [], seen = [], handlers = {};
  const onMsg = (t, m) => { if (!m || !m.mid || seen.includes(m.mid)) return; seen.push(m.mid); if (seen.length > 300) seen.shift(); (handlers[t] || []).forEach(f => f(m)); };
  const cs = BROKERS.map(u => mqConn(u, cid, onMsg, () => topics));
  return {
    sub(t, f) { (handlers[t] = handlers[t] || []).push(f); if (!topics.includes(t)) { topics.push(t); cs.forEach(c => c.sub(t)); } },
    pub(t, m) { m.mid = Math.random().toString(36).slice(2) + Date.now().toString(36); let n = 0; cs.forEach(c => { if (c.pub(t, m)) n++; }); return n > 0; },
    get up() { return cs.filter(c => c.ok).length; },
    ready(ms) { return new Promise(ok => { const t0 = Date.now(); const k = setInterval(() => { if (this.up || Date.now() - t0 > ms) { clearInterval(k); ok(this.up > 0); } }, 150); }); },
    close() { cs.forEach(c => c.close()); }
  };
}

const TP = (c, k) => 'oasis-evo-v1/' + c + '/' + k;
let rel = null, guests = {}, beat = 0, lastHost = 0, joinTimer = 0, lastJson = '', actAt = 0;
function broadcast() {
  if (!rel || !isHost) return;
  rel.pub(TP(code, 'all'), G ? { type: 'state', json: JSON.stringify(G) } : { type: 'lobby', json: JSON.stringify(lobby) });
}
function hostRecv(d) {
  if (!d || typeof d !== 'object') return;
  const pid = String(d.from || '').slice(0, 40);
  if (!pid) return;
  if (d.type === 'join') {
    guests[pid] = Date.now();
    if (!G && lobby && !lobby.players.some(x => x.id === pid) && lobby.players.length < 4) {
      lobby.players.push({ id: pid, name: String(d.name || '玩家').slice(0, 10) }); lobby.v++;
      renderLobby();
    }
    broadcast();
  } else if (d.type === 'act' && G) {
    if (d.pid !== pid || cur().id !== pid) return;
    const r = E.act(G, pid, d.a);
    if (r.ok) afterChange(); else rel.pub(TP(code, 'all'), { type: 'err', to: pid, msg: r.err });
  } else if (d.type === 'sync') broadcast();
}
function relayCreate() {
  code = mkCode(); mode = 'online'; me = myUid; isHost = true; G = null; guests = {};
  setNote('建立房間中…');
  rel = makeRelay('oasis-' + myUid + '-');
  rel.ready(8000).then(ok => {
    if (!ok) { setNote('連不上連線伺服器，請換個網路（例如手機網路）再試'); rel.close(); rel = null; mode = 'local'; return; }
    setNote('');
    rel.sub(TP(code, 'host'), hostRecv);
    lobby = { phase: 'lobby', host: myUid, players: [{ id: myUid, name: nick() }], v: 1 };
    show('lobby'); renderLobby();
    clearInterval(beat); beat = setInterval(broadcast, 4000);
  });
}
function relayJoin() {
  mode = 'online'; me = myUid; isHost = false; G = null; lastJson = '';
  setNote('連線中…');
  rel = makeRelay('oasis-' + myUid + '-');
  rel.ready(8000).then(ok => {
    if (!ok) { setNote('連不上連線伺服器，請換個網路（例如手機網路）再試'); rel.close(); rel = null; mode = 'local'; return; }
    lastHost = 0;
    rel.sub(TP(code, 'all'), d => {
      if (!d || typeof d !== 'object') return;
      if (d.type === 'err') { if (d.to === myUid) { busy = false; render(); toast(String(d.msg)); } return; }
      lastHost = Date.now(); setNote('');
      if (d.json === lastJson) { if (busy && Date.now() - actAt > 5000) { busy = false; render(); toast('動作沒有送達，請再點一次'); } return; }
      lastJson = d.json;
      let x; try { x = JSON.parse(d.json); } catch (e) { return; }
      if (x.phase === 'lobby' && !x.players.some(p => p.id === myUid) && x.players.length < 4) sendHost({ type: 'join', name: nick() });
      if (G && G.phase === 'over' && x.phase === 'lobby') return;
      applyRemote(x);
    });
    setTimeout(() => sendHost({ type: 'join', name: nick() }), 600);
    clearInterval(beat);
    beat = setInterval(() => {
      if (!lastHost) return;
      if (Date.now() - lastHost > 15000) toast('和房主的連線不穩，重新同步中…');
      sendHost({ type: 'sync' });
    }, 6000);
    clearTimeout(joinTimer);
    joinTimer = setTimeout(() => { if (!lastHost && mode === 'online') setNote('找不到這個房間：請確認代碼，並請房主保持遊戲開著'); }, 9000);
  });
}
function sendHost(m) { if (!rel) return false; m.from = myUid; return rel.pub(TP(code, 'host'), m); }

function setNote(m) { $('onlineNote').textContent = m; }
const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const mkCode = () => Array.from({ length: 4 }, () => CH[Math.floor(Math.random() * CH.length)]).join('');

$('btnCreate').onclick = async () => {
  save('oasis-nick', $('nick').value.trim());
  if (net === 'p2p') return relayCreate();
  if (!db || !myUid) return setNote('線上房間需要登入 Claude 才能使用。');
  code = mkCode(); mode = 'online'; me = myUid;
  lobby = { phase: 'lobby', host: myUid, players: [{ id: myUid, name: nick() }], v: 1 };
  try { await ref().set({ json: JSON.stringify(lobby), v: 1 }); } catch (e) { setNote('建立房間失敗：你可能沒有這個遊戲的編輯權限。'); return; }
  show('lobby'); renderLobby(); listen();
};
$('btnJoin').onclick = async () => {
  save('oasis-nick', $('nick').value.trim());
  code = $('codeIn').value.trim().toUpperCase();
  if (code.length !== 4) return setNote('請輸入 4 個字母的房間代碼');
  if (net === 'p2p') return relayJoin();
  if (!db || !myUid) return setNote('線上房間需要登入 Claude 才能使用。');
  mode = 'online'; me = myUid;
  let snap;
  try { snap = await ref().get(); } catch (e) { return setNote('讀取房間失敗，請再試一次'); }
  if (!snap.exists) return setNote('找不到這個房間');
  const d = JSON.parse(snap.data().json);
  if (d.phase === 'lobby') {
    if (!d.players.some(x => x.id === myUid)) {
      if (d.players.length >= 4) return setNote('房間已滿');
      d.players.push({ id: myUid, name: nick() }); d.v++;
      try { await ref().set({ json: JSON.stringify(d), v: d.v }); } catch (e) { return setNote('加入失敗：你可能沒有這個遊戲的編輯權限，請房主分享給你。'); }
    }
    lobby = d; show('lobby'); renderLobby(); listen();
  } else {
    G = d; startView(); listen();
    if (!G.players.some(x => x.id === myUid)) toast('遊戲已開始，你正在觀戰');
  }
};

function renderLobby() {
  if (!lobby) return;
  $('lobbyCode').textContent = code;
  $('lobbyList').innerHTML = lobby.players.map(x => `<div><span>${esc(x.name)}</span><span>${x.ai ? '電腦' : x.id === lobby.host ? '房主' : '玩家'}</span></div>`).join('');
  const host = lobby.host === myUid;
  $('btnAddAI').classList.toggle('hide', !host);
  $('btnStart').classList.toggle('hide', !host);
  $('btnStart').disabled = lobby.players.length < 2;
  $('btnAddAI').disabled = lobby.players.length >= 4;
  $('lobbyNote').textContent = host ? (lobby.players.length < 2 ? '至少 2 人才能開始，可以加入電腦玩家。' : '人數到齊就可以開始。') + (net === 'p2p' ? '你是主機，遊戲中請保持這個頁面開著。' : '') : '等待房主開始遊戲…';
}
function lobbyChanged() {
  renderLobby();
  if (net === 'db') ref().set({ json: JSON.stringify(lobby), v: lobby.v }).catch(() => {});
  else broadcast();
}
$('btnAddAI').onclick = () => {
  if (lobby.players.length >= 4) return;
  const names = ['沙狐', '駝鈴', '蜃樓'];
  const n = lobby.players.filter(x => x.ai).length;
  lobby.players.push({ id: 'ai' + n, name: '電腦・' + names[n % 3], ai: true }); lobby.v++;
  lobbyChanged();
};
$('btnStart').onclick = () => {
  G = E.newGame(lobby.players, Date.now() & 0x7fffffff);
  G.host = myUid; G.v = lobby.v + 1; me = myUid;
  startView(); push();
};
$('btnLeave').onclick = quit;

// ---------- 啟動 ----------
(async () => {
  const c = window.claude;
  if (!c || !c.use) {
    net = 'p2p';
    myUid = load('oasis-uid') || ('u' + Math.random().toString(36).slice(2, 10));
    save('oasis-uid', myUid);
    setNote('線上對戰：一人建立房間當主機，朋友輸入代碼加入。主機要保持遊戲開著。');
    return;
  }
  net = 'db';
  try {
    [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (user) myUid = await user.id();
    if (!db || !myUid) setNote('線上房間需要登入 Claude 才能使用。單人模式可以直接玩。');
  } catch (e) { setNote('線上功能暫時無法使用，單人模式可以直接玩。'); }
})();

// 單人對局在頁面更新後保留
const hot = window.claude && window.claude.hot;
if (hot) {
  hot.snapshot(() => (mode === 'local' && G ? { G } : {}));
  hot.ready(d => { if (d && d.G) { G = d.G; mode = 'local'; me = 'me'; startView(); } });
}
}
