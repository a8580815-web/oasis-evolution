{
const E = window.OasisEngine;
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- 性狀圖示（自繪） ----------
const P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="currentColor"';
const ICON = {
  carn: `<path d="M14.5 3.5c3.6 0 6 2.6 6 5.8 0 3.9-3.6 6.7-7.6 6.7-1.2 0-2.2-.2-3-.6l-2.6 2.6a2 2 0 11-2.6 1.6 2 2 0 111.6-2.6l2.6-2.6c-.4-.8-.6-1.8-.6-3 0-4.2 2.6-7.9 6.2-7.9z" ${F}/><ellipse cx="15" cy="9" rx="2.2" ry="1.4" fill="#fff6" transform="rotate(-35 15 9)"/>`,
  giant: `<path d="M8 8.5a4 4 0 118 0" ${P}/><path d="M5.5 9h13l1.5 11H4z" ${F}/><text x="12" y="17.5" text-anchor="middle" font-size="6.5" font-weight="900" fill="#fff">+1</text>`,
  para: `<circle cx="12" cy="12" r="5.5" ${F}/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" ${P}/><circle cx="12" cy="3" r="1.4" ${F}/><circle cx="12" cy="21" r="1.4" ${F}/><circle cx="3" cy="12" r="1.4" ${F}/><circle cx="21" cy="12" r="1.4" ${F}/>`,
  swim: `<path d="M2 8c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M2 13c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M2 18c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0" ${P}/>`,
  run: `<path d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6.2z" ${F}/>`,
  mimic: `<path d="M3 6.5c3-1.8 15-1.8 18 0 0 6.5-3.8 11.5-9 11.5S3 13 3 6.5z" ${F}/><ellipse cx="8.5" cy="10.5" rx="2" ry="1.3" fill="#fff"/><ellipse cx="15.5" cy="10.5" rx="2" ry="1.3" fill="#fff"/><path d="M9 14.5c2 1.3 4 1.3 6 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  scav: `<path d="M6.3 5.4a2.3 2.3 0 013.6-1.1l7.5 7.5a2.3 2.3 0 111 3.6 2.3 2.3 0 11-3.6 1l-7.5-7.5a2.3 2.3 0 11-1-3.5z" ${F}/>`,
  tail: `<circle cx="6" cy="6.5" r="3" ${P}/><circle cx="6" cy="17.5" r="3" ${P}/><path d="M8.5 8.3L20 18M8.5 15.7L20 6" ${P}/>`,
  trample: `<path d="M5 20c-1.2-3.5-.5-8 1.5-10.5 1.2-1.5 3.4-1.2 3.9.7.6 2.3-.2 6.6-1.7 9.6-.9 1.6-3 1.6-3.7.2zM19 20c1.2-3.5.5-8-1.5-10.5-1.2-1.5-3.4-1.2-3.9.7-.6 2.3.2 6.6 1.7 9.6.9 1.6 3 1.6 3.7.2z" ${F}/><circle cx="7" cy="5" r="1.8" ${F}/><circle cx="17" cy="5" r="1.8" ${F}/>`,
  burrow: `<path d="M2 20c1.5-6.5 5.5-10 10-10s8.5 3.5 10 10z" ${F}/><ellipse cx="12" cy="18" rx="4.2" ry="2.8" fill="#0006"/><path d="M12 2.5v5M9.5 5.5L12 8l2.5-2.5" ${P}/>`,
  camo: `<path d="M5 19C5 9.5 10.5 4 20 4c0 9.5-5.5 15-15 15z" ${F}/><path d="M5 19l9.5-9.5" stroke="#fff8" stroke-width="1.8" stroke-linecap="round"/>`,
  sharp: `<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" ${F}/><circle cx="12" cy="12" r="4" fill="#fff"/><circle cx="12" cy="12" r="2.2" ${F}/>`,
  poison: `<path d="M9.5 2.5h5v4.5c3 1.2 5 4 5 7.5a7.5 7.5 0 01-15 0c0-3.5 2-6.3 5-7.5z" ${F}/><path d="M9.5 12.5l5 5M14.5 12.5l-5 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
  pirate: `<path d="M7 21v-8.5L4.5 9.8a1.5 1.5 0 012.2-2l2.3 2.3V4a1.5 1.5 0 013 0v5-6.5a1.5 1.5 0 013 0V9 4a1.5 1.5 0 013 0v5.5-3a1.5 1.5 0 013 0V14c0 4-3 7-7 7z" ${F}/>`,
  hib: `<path d="M13 3a9 9 0 1 0 8 12.5A7.5 7.5 0 0 1 13 3z" ${F}/><path d="M15 4h4l-4 4h4" ${P}/>`,
  fat: `<path d="M12 2.5c-3.2 5-6.5 8.2-6.5 12.3a6.5 6.5 0 0013 0c0-4.1-3.3-7.3-6.5-12.3z" ${F}/><ellipse cx="9.6" cy="14.5" rx="1.5" ry="2.6" fill="#fff8"/>`,
  comm: `<path d="M3 4h11a2 2 0 012 2v5a2 2 0 01-2 2H8l-3.5 3v-3H3a2 2 0 01-2-2V6a2 2 0 012-2z" ${F}/><path d="M18 9h3a2 2 0 012 2v5a2 2 0 01-2 2h-1v3l-3.5-3H12a2 2 0 01-2-2v-1" ${P}/>`,
  coop: `<circle cx="8.5" cy="12" r="5.5" ${P} stroke-width="2.6"/><circle cx="15.5" cy="12" r="5.5" ${P} stroke-width="2.6"/>`,
  sym: `<path d="M8 20.5S1.5 16 1.5 10.5A4.2 4.2 0 018 7.2a4.2 4.2 0 016.5 3.3C14.5 16 8 20.5 8 20.5z" ${F}/><path d="M16 17.5s6.5-4.5 6.5-10A4.2 4.2 0 0016 4.2a4.2 4.2 0 00-3.4 1.7" ${P}/>`
};
const icon = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>`;
const TN = t => E.T[t].name;
const chip = (t, extra = '') => `<button class="chip" data-t="${t}" style="background:${E.T[t].col}">${icon(t)}${esc(TN(t))}${extra}</button>`;
const SEAT = ['#e4572e', '#2b7fa6', '#8a4fb0', '#3f8a3c'];
const seat = pid => SEAT[Math.max(0, G.players.findIndex(p => p.id === pid)) % 4];

// ---------- 狀態 ----------
let G = null, me = 'me', mode = 'local', code = '', db = null, user = null, myUid = null, unsub = null, lobby = null;
let sel = null, turnKey = '', posCache = {}, rotOk = false;          // 選中的手牌
let attackFrom = null;   // 選中的肉食動物
let pirateFrom = null;   // 選中的掠奪動物
let pairPick = null;     // {card, side, first}
let foePick = null;      // {card, side} 寄生蟲
let aiTimer = null, busy = false;
let aiCount = 2;

function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
$('nick').value = load('oasis-nick') || '';
const nick = () => ($('nick').value.trim() || '玩家').slice(0, 10);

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
let rulesTab = 'quick';
function showRules() {
  const cnt = {};
  E.CARDS.forEach(c => { const k = c.t + '/' + (c.b || ''); cnt[k] = (cnt[k] || 0) + 1; });
  const deck = Object.keys(cnt).map(k => { const [t, b] = k.split('/'); return `<li>${esc(TN(t))}${b ? ' ／ ' + esc(TN(b)) : ''} <b>×${cnt[k]}</b></li>`; }).join('');
  const quick = `
    <div class="qstep"><b>1</b><div><h4>目標</h4><p>讓你的動物吃飽活下來。遊戲結束時：每隻存活動物 2 分、每張性狀 1 分，肉食／巨化再 +1、寄生蟲再 +2。</p></div></div>
    <div class="qstep"><b>2</b><div><h4>演化階段</h4><p>輪流出 1 張牌：<br>・卡背朝上 → 一隻新動物（食量 1）<br>・當性狀 → 加在自己動物身上（雙性狀卡二選一）<br>不出了就按「跳過」。</p></div></div>
    <div class="qstep"><b>3</b><div><h4>擲骰子</h4><p>決定中央有幾個紅色食物：2 人 1 骰+2、3 人 2 骰、4 人 2 骰+2。</p></div></div>
    <div class="qstep"><b>4</b><div><h4>進食階段</h4><p>輪流做 1 個動作：拿 1 個紅色食物、用肉食獵食、或燃燒脂肪。掠奪、踐踏、冬眠不佔動作。</p></div></div>
    <div class="qstep"><b>5</b><div><h4>滅絕與抽牌</h4><p>沒吃飽的動物死亡。每人抽「存活動物數 + 1」張。牌庫抽完後再玩一回合就結束。</p></div></div>
    <div class="legend"><span class="pip f"></span>紅色食物 <span class="pip b"></span>藍色食物 <span class="pip fat s"></span>脂肪 <span class="pip"></span>還沒吃</div>`;
  const full = `
  <h3>準備</h3><p>每人 6 張手牌。每人擲 1 顆骰子，點數最大的是起始玩家（同點重擲）。</p>
  <h3>1. 演化階段</h3><p>從起始玩家開始順時針，每次出<b>一張</b>牌或跳過（跳過後本階段不能再出）。卡背朝上 = 新動物；性狀朝下放在動物下方。雙性狀卡出牌時選定一種，之後不能改。除了脂肪組織與互動性狀，同一隻動物不能有重複性狀。溝通、合作、共生要放在自己兩隻動物之間，同一對不能重複；寄生蟲只能放在別人的動物上。</p>
  <h3>2. 食物供給</h3><p>起始玩家擲骰：2 人 1 顆骰子點數 +2；3 人 2 顆骰子點數；4 人 2 顆骰子點數 +2。</p>
  <h3>3. 進食階段</h3><p>從起始玩家開始輪流，每輪做一個動作：從中央拿 1 個紅色食物放到自己一隻動物上、用肉食動物獵食、或燃燒脂肪。動物身上食物等於食量時為「吃飽」，吃飽的動物不能再進食（除非有空的脂肪組織）。紅色與藍色食物都能填飽食量。不能或不想再行動時宣告跳過，跳過後本階段不能再行動。剩下的紅色食物不保留。</p>
  <h3>4. 滅絕及抽牌</h3><p>沒吃飽或中毒的動物，連同所有性狀進入主人的棄牌堆。清除所有食物，只保留脂肪。從起始玩家開始一人一張輪流發牌，每人拿到「存活動物數 + 1」張；沒有動物也沒有手牌的人拿 6 張。牌庫不夠時後面的人會拿不滿。起始玩家換成左手邊的人。</p>
  <h3>遊戲結束與計分</h3><p>抽牌堆發完後進入最後一回合，最後一回合滅絕階段後結束。存活動物每隻 2 分，每張性狀 1 分，有「+1」「+2」的卡再加 1 或 2 分。平手時棄牌堆張數多的人獲勝。</p>
  <h3>卡牌組成（共 ${E.CARDS.length} 張）</h3><ul class="deck">${deck}</ul>`;
  const traits = `<p class="ad">點一下看詳細說明</p>` + E.TRAITS.map(t => `<details class="trd"><summary><span class="ti" style="background:${t.col}">${icon(t.id)}</span><b>${esc(t.name)}</b><span class="tu">${esc(t.use)}${t.need ? `・食量+${t.need}` : ''}</span><span class="ts">${esc(t.short)}</span></summary><div class="tdet"><p>${esc(t.txt)}</p></div></details>`).join('');
  $('rulesIn').innerHTML = `<div class="rhead"><h2>遊戲說明</h2><button class="ghost" id="rulesClose">關閉</button></div>
    <div class="tabs"><button data-tab="quick">快速上手</button><button data-tab="full">完整規則</button><button data-tab="traits">性狀一覽</button></div>
    <div id="rulesBody"></div>`;
  const body = { quick, full, traits };
  const setTab = k => { rulesTab = k; $('rulesBody').innerHTML = body[k]; $('rulesIn').querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === k)); $('rulesIn').scrollTop = 0; };
  $('rulesIn').querySelectorAll('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  setTab(rulesTab);
  $('rules').classList.remove('hide');
  $('rulesClose').onclick = () => $('rules').classList.add('hide');
}
$('rules').onclick = e => { if (e.target.id === 'rules') $('rules').classList.add('hide'); };

// 點任何性狀都能查看效果
document.addEventListener('click', e => {
  const c = e.target.closest('[data-t]');
  if (!c || c.closest('#hand') || (G && picking() && c.closest('.an,.sp'))) return;
  e.stopPropagation(); e.preventDefault();
  traitInfo(c.dataset.t);
}, true);
function tags(D) {
  return `<div class="tags">${D.need ? `<span class="tg need">食量 +${D.need}</span>` : ''}<span class="tg">${esc(D.use)}</span>${D.foe ? '<span class="tg">放別人動物上</span>' : ''}</div>`;
}
function traitInfo(t) {
  const D = E.T[t];
  $('sheetIn').innerHTML = `<div class="infoPic" style="background-image:url(${art(t)})"><span class="infoName" style="background:${D.col}">${icon(t)}${esc(D.name)}</span></div>
    ${tags(D)}
    <div class="brief"><small>簡要</small>${esc(D.short)}</div>
    <div class="detail"><small>詳細說明</small>${esc(D.txt)}</div>
    <button class="ghost" data-i="x">關閉</button>`;
  $('sheet').classList.remove('hide'); $('sheet').dataset.lock = '';
  $('sheetIn').querySelector('button').onclick = () => { $('sheet').classList.add('hide'); render(); };
}

// ---------- 遊戲畫面 ----------
function enterScene() {
  document.body.classList.add('ingame');
  const sf = $('sceneFx');
  sf.classList.remove('hide', 'open');
  setTimeout(() => sf.classList.add('open'), 350);
  setTimeout(() => sf.classList.add('hide'), 1400);
  try { if (matchMedia('(pointer:coarse)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {}
  checkRotate();
}
function checkRotate() {
  const portrait = matchMedia('(orientation: portrait) and (max-width: 900px)').matches;
  const inGame = !$('game').classList.contains('hide');
  $('rotateHint').classList.toggle('hide', !(inGame && portrait && !rotOk));
  document.body.classList.toggle('portrait', inGame && portrait && rotOk);
}
addEventListener('resize', () => { checkRotate(); if (G) render(); });
$('rotOk').onclick = () => { rotOk = true; checkRotate(); };
function startView() { flashKey = null; phKey = null; phQ = []; phShowing = false; sumShown = null; evSeen = null; flashes = {}; bannerQ = []; sel = null; attackFrom = null; pirateFrom = null; pairPick = null; foePick = null; show('game'); enterScene(); render(); setTimeout(startFx, 1100); tickAI(); }

const myP = () => G && G.players.find(p => p.id === me);
const cur = () => E.actor(G);
const myTurn = () => G && G.phase !== 'over' && cur().id === me;
const picking = () => attackFrom || pirateFrom || pairPick || foePick;
const anNo = (p, a) => p.an.indexOf(a) + 1;

function turnText() {
  const c = cur();
  if (G.phase === 'over') return '遊戲結束';
  if (G.pend) {
    const t = E.animal(G, G.pend.tgt), q = E.owner(G, G.pend.tgt);
    return c.id === me ? `你的動物 ${anNo(q, t)} 被攻擊了！選擇防禦方式` : `等待 ${c.name} 決定防禦…`;
  }
  if (c.id !== me) return `輪到 ${c.name}：${G.phase === 'dev' ? '出牌中' : '進食中'}…`;
  if (pairPick) return pairPick.first ? (E.sideOf(pairPick.card, pairPick.side) === 'sym' ? '再點一隻當「共生者」（受宿主保護）' : '再點你的第二隻動物') : (E.sideOf(pairPick.card, pairPick.side) === 'sym' ? '先點一隻當「宿主」' : '點你的第一隻動物');
  if (foePick) return '點別人的一隻動物放寄生蟲';
  if (attackFrom) return '點發亮的動物來獵食';
  if (pirateFrom) return '點發亮的動物來掠奪';
  if (G.phase === 'dev') return '輪到你！出一張牌，或按「跳過」';
  return G.mainDone ? '已行動：可以用掠奪／踐踏／冬眠，或按「結束回合」' : '輪到你！點你的動物拿食物、獵食或燃燒脂肪';
}

function render() {
  if (!G) return;
  document.querySelectorAll('#game .an').forEach(el => { posCache[el.dataset.s] = el.getBoundingClientRect(); });
  const p = myP(), c = cur();
  $('meta').textContent = `第 ${G.round} 回合${G.final ? '（最後一回合）' : ''}・${G.phase === 'dev' ? '演化階段' : G.phase === 'feed' ? '進食階段' : '結束'}${mode === 'online' ? '・房間 ' + code : ''}`;
  const tb = $('turnBar');
  tb.innerHTML = `<span class="dot" style="background:${seat(c.id)}"></span><span>${esc(turnText())}</span>${G.phase !== 'over' ? `<small>起始玩家：${esc(G.players[G.first].name)}</small>` : ''}`;
  tb.className = myTurn() ? 'mine' : 'wait';
  tb.style.setProperty('--pc', seat(c.id));
  $('oasisNum').textContent = G.phase === 'dev' ? '?' : G.oasis;
  const PH = [['dev', '演化'], ['food', '食物供給'], ['feed', '進食'], ['end', '滅絕・抽牌']];
  const curPh = G.phase === 'feed' ? (phaseOpen() && phQ.length && phQ[0].k === 'food' ? 'food' : 'feed') : G.phase === 'over' ? 'end' : G.phase;
  $('phases').innerHTML = `<span class="rnd">第 ${G.round} 回合${G.final ? '・最後' : ''}</span>` + PH.map(([k, n], i) => `<span class="ph ${k === curPh ? 'on' : ''}"><b>${i + 1}</b>${n}</span>`).join('<i>›</i>');
  $('tokens').innerHTML = G.phase === 'dev' ? '' : Array.from({ length: Math.min(G.oasis, 24) }, () => '<i></i>').join('');
  const order = G.players.map((_, k) => G.players[(G.first + k) % G.players.length]);
  $('seats').innerHTML = order.map((q, i) => {
    const sc = E.score(q), now = G.phase !== 'over' && c.id === q.id;
    return `<div class="seat ${now ? 'now' : ''} ${q.passed && G.phase !== 'over' ? 'done' : ''}" style="--pc:${seat(q.id)}" title="${i === 0 ? '起始玩家' : '第 ' + (i + 1) + ' 位'}">
      <span class="sdot">${i === 0 ? '★' : i + 1}</span><span class="sname">${esc(q.id === me ? '你' : q.name)}</span>
      <span class="sst">${now ? '行動中' : q.passed && G.phase !== 'over' ? '已結束' : `${sc.total} 分`}</span></div>`;
  }).join('<span class="sarr">›</span>');
  document.body.classList.toggle('picking', !!(myTurn() && picking()));
  document.body.classList.toggle('myturn', !!myTurn());
  const tk = G.round + ':' + G.phase + ':' + (myTurn() ? 'me' : c.id);
  turnKey = tk;
  $('evTag').textContent = G.phase === 'dev' ? '進食前擲骰子決定食物' : `骰子 ${G.dice.join(' + ')}${G.bonus ? ' + ' + G.bonus : ''}`;
  $('pendTag').textContent = `牌庫 ${G.deck.length}`;
  $('deckInfo').textContent = G.final ? '最後一回合' : '';
  $('logBox').innerHTML = G.log.slice(-4).map(x => `<div>${esc(x)}</div>`).join('');

  const tg = new Set();
  if (attackFrom && p) E.targets(G, p, p.an.find(x => x.id === attackFrom) || { traits: [] }).forEach(x => tg.add(x.an));
  if (pirateFrom && p) E.pirTargets(G, p.an.find(x => x.id === pirateFrom) || { traits: [] }).forEach(x => tg.add(x.an));
  if (foePick) G.players.forEach(q => { if (q.id !== me) q.an.forEach(a => { if (!E.canTrait(G, p, foePick.card, { side: foePick.side, an: a.id })) tg.add(a.id); }); });

  const mi = Math.max(0, G.players.findIndex(q => q.id === me));
  const others = G.players.map((_, k) => G.players[(mi + k) % G.players.length]).filter(q => q.id !== me);
  const slots = others.length === 1 ? ['seatTop'] : others.length === 2 ? ['seatLeft', 'seatRight'] : ['seatLeft', 'seatTop', 'seatRight'];
  ['seatTop', 'seatLeft', 'seatRight'].forEach(id => { $(id).innerHTML = ''; });
  others.forEach((q, i) => { $(slots[i]).innerHTML = panel(q, tg, false); });
  $('table').classList.toggle('noside', others.length < 2);
  $('table').classList.toggle('notop', others.length === 2);
  document.querySelectorAll('#table .slot .an').forEach(el => el.onclick = () => tapFoe(el.dataset.s));

  if (p) {
    $('myHead').innerHTML = panelHead(p, true);
    $('myHead').style.setProperty('--pc', seat(p.id));
    $('meCol').style.setProperty('--pc', seat(p.id));
    $('mySp').innerHTML = p.an.map(a => bigAn(p, a, tg)).join('') || '<p class="ad" style="padding:8px">還沒有動物，出一張牌當新動物吧</p>';
    document.querySelectorAll('#mySp .sp').forEach(el => el.onclick = () => tapAn(el.dataset.s));
    $('myActs').innerHTML = actsHtml(p);
    $('hand').innerHTML = p.hand.map(cardHtml).join('') || '<p class="ad" style="padding:8px">沒有手牌</p>';
    const hc = [...document.querySelectorAll('#hand .card')], mid = (hc.length - 1) / 2;
    hc.forEach((el, i) => { el.onclick = () => tapCard(+el.dataset.c); el.style.setProperty('--r', ((i - mid) * Math.min(6, 30 / Math.max(1, hc.length))).toFixed(1) + 'deg'); el.style.zIndex = i + 1; });
    $('handInfo').textContent = `${p.hand.length} 張`;
  } else { $('myHead').innerHTML = '<b>觀戰中</b>'; $('mySp').innerHTML = ''; $('hand').innerHTML = ''; $('handInfo').textContent = ''; $('myActs').innerHTML = ''; }

  const btn = $('btnMain'), msg = $('barMsg');
  btn.classList.remove('hide', 'nudge'); btn.disabled = false;
  if (G.phase === 'over') { btn.textContent = '看結果'; msg.textContent = ''; }
  else if (!myTurn() || G.pend) { btn.classList.add('hide'); msg.textContent = busy ? '同步中…' : ''; }
  else if (picking()) { btn.textContent = '取消'; msg.textContent = ''; }
  else if (G.phase === 'dev') {
    btn.textContent = '跳過';
    const none = !p || !p.hand.length;
    msg.textContent = none ? '你沒有手牌了，請按「跳過」' : '點手牌出牌（一次一張），或按「跳過」';
    btn.classList.toggle('nudge', none);
  } else {
    btn.textContent = G.mainDone ? '結束回合' : '結束進食';
    const none = !G.mainDone && p && !p.an.some(a => canDo(p, a));
    msg.textContent = G.mainDone ? '還可以用掠奪／踐踏／冬眠，或按「結束回合」' : none ? '你沒有可以做的動作了，請按「結束進食」' : '點你的動物行動；不想再進食就按「結束進食」';
    btn.classList.toggle('nudge', !!none || G.mainDone);
  }
  phaseFlow();
  events();
  turnFlash();
  requestAnimationFrame(drawLinks);
  if (G.pend && cur().id === me && !busy && !phaseOpen()) defendSheet();
  if (G.phase === 'over' && overShown !== G && !phaseOpen()) { overShown = G; showOver(); }
}

function panelHead(q, mine) {
  const sc = E.score(q), isT = G.phase !== 'over' && cur().id === q.id;
  return `<span class="pdot" style="background:${seat(q.id)}"></span><b>${esc(q.name)}${mine ? '（你）' : ''}</b>
    ${q.id === G.players[G.first].id ? '<span class="tag">起始</span>' : ''}${isT ? '<span class="tag now">行動中</span>' : ''}${q.passed && G.phase !== 'over' ? '<span class="tag off">已結束</span>' : ''}
    <span class="ps">${sc.total} 分・手牌 ${q.hand.length}・棄牌 ${q.disc}</span>`;
}
function actsHtml(q) {
  const a = q.acts || [];
  return a.length ? `<div class="acts"><small>本回合動作</small>${a.slice(-4).map(x => `<div>${esc(x)}</div>`).join('')}</div>` : '<div class="acts"><small>本回合動作</small><div class="ad">還沒有動作</div></div>';
}
function panel(q, tg) {
  const isT = G.phase !== 'over' && cur().id === q.id;
  return `<div class="opp ${isT ? 'turn' : ''}" style="--pc:${seat(q.id)}">
    <header>${panelHead(q, false)}</header>
    <div class="minis">${q.an.map(a => miniAn(q, a, tg)).join('') || '<span class="ad" style="padding:4px">沒有動物</span>'}</div>
    <div class="last">${q.acts && q.acts.length ? '最新：' + esc(q.acts[q.acts.length - 1]) : '這回合還沒有動作'}</div>
    ${actsHtml(q)}</div>`;
}
function foodPips(a) {
  const n = E.need(a), red = a.food - (a.blue || 0); let h = '';
  for (let i = 0; i < n; i++) h += `<span class="pip ${a.hib ? 'h' : i < red ? 'f' : i < a.food ? 'b' : ''}"></span>`;
  for (let i = 0; i < E.fatCap(a); i++) h += `<span class="pip fat ${i < a.fat ? 's' : ''}"></span>`;
  return `<div class="pips" title="紅＝紅色食物、藍＝藍色食物、黃＝脂肪">${h}</div>`;
}
function linkChips(q, a) {
  return q.links.filter(l => l.a === a.id || l.b === a.id).map(l => {
    const o = q.an.find(x => x.id === (l.a === a.id ? l.b : l.a));
    const role = l.t === 'sym' ? (l.a === a.id ? '宿主' : '共生者') : '';
    return chip(l.t, `・${role}${role ? '，' : ''}連 ${o ? anNo(q, o) : '?'}`);
  }).join('');
}
function status(a) {
  const s = [];
  if (a.hib) s.push('冬眠中'); else if (E.full(a)) s.push('已吃飽'); else if (G.phase === 'feed') s.push('未吃飽');
  if (a.poison) s.push('中毒');
  if (a.carnUsed) s.push('已獵食');
  return s.join('・');
}
function miniAn(q, a, tg) {
  return `<div class="mini an ${tg.has(a.id) ? 'tgt' : ''} ${fx(a.id)}" data-s="${esc(a.id)}">
    <div class="st"><span>動物 ${anNo(q, a)}</span><span>食量 ${E.need(a)}</span></div>
    ${foodPips(a)}<div class="ad">${status(a)}</div>
    <div class="chips">${a.traits.map(t => chip(t)).join('')}${linkChips(q, a)}</div></div>`;
}
function canDo(p, a) {
  if (!myTurn() || G.phase !== 'feed' || G.pend) return false;
  return E.canTake(G, a) || E.canBurn(G, a) || E.targets(G, p, a).length || E.canHib(G, a) || E.pirTargets(G, a).length || E.canTrample(G, p, a);
}
function bigAn(p, a, tg) {
  const selx = attackFrom === a.id || pirateFrom === a.id || (pairPick && pairPick.first === a.id);
  const cls = selx ? 'sel' : tg.has(a.id) ? 'tgt' : (pairPick && !pairPick.first) || (pairPick && pairPick.first !== a.id) || canDo(p, a) ? 'can' : '';
  return `<div class="sp an ${cls} ${fx(a.id)}" data-s="${esc(a.id)}">
    <div class="sphead"><b>動物 ${anNo(p, a)}</b><span>食量 ${E.need(a)}</span></div>
    ${foodPips(a)}<div class="ad">已吃 ${a.food}/${E.need(a)}${E.fatCap(a) ? `・脂肪 ${a.fat}/${E.fatCap(a)}` : ''}${status(a) ? '・' + status(a) : ''}</div>
    <div class="chips big">${a.traits.map(t => chip(t)).join('')}${linkChips(p, a)}</div></div>`;
}
const art = t => `art/${t}.jpg?v=2`;
function half(t, bottom) {
  const D = E.T[t];
  return `<div class="half ${bottom ? 'b' : ''}" style="--c:${D.col}">
    <div class="art pic" style="background-image:url(${art(t)})">${D.need ? `<span class="fv">+${D.need}</span>` : ''}${D.pair ? '<span class="pr">互動</span>' : ''}</div>
    <h4>${esc(D.name)}</h4></div>`;
}
function cardHtml(cd) {
  const C = E.card(cd), D = E.T[C.t];
  if (C.b) return `<div class="card dual ${sel === cd ? 'sel' : ''}" data-c="${cd}">${half(C.t)}<div class="or">或</div>${half(C.b, true)}</div>`;
  return `<div class="card ${sel === cd ? 'sel' : ''}" data-c="${cd}" style="--c:${D.col}">
    <div class="art pic big" style="background-image:url(${art(C.t)})">${D.need ? `<span class="fv">+${D.need}</span>` : ''}${D.pair ? '<span class="pr">互動</span>' : ''}</div>
    <h4>${esc(D.name)}</h4><p>${esc(D.short)}</p></div>`;
}

// ---------- 階段演示 ----------
let phKey = null, phQ = [], phShowing = false, sumShown = null;
const phaseOpen = () => phShowing || phQ.length > 0;
function nm(pid) { const q = G.players.find(p => p.id === pid); return q ? (q.id === me ? '你' : q.name) : ''; }
function summaryHtml(S) {
  return `<div class="sumrows">${S.rows.map(r => `<div class="sumrow" style="--pc:${seat(r.pid)}">
      <b class="sn">${esc(nm(r.pid))}</b>
      <div>${r.dead.length ? r.dead.map(d => `<div class="dead">☠️ 動物 ${d.no} 滅絕：${esc(d.why)}${d.traits.length ? `（${d.traits.map(TN).join('、')}）` : ''}</div>`).join('') : '<div class="ok">🎉 全部動物都活下來了</div>'}
      <div class="ad">存活 ${r.alive} 隻${S.final ? '' : `・抽 ${r.draw} 張牌${r.draw < r.want ? `（牌庫不夠，少 ${r.want - r.draw} 張）` : ''}`}</div></div></div>`).join('')}</div>`;
}
function phaseFlow() {
  const key = G.round + ':' + G.phase;
  if (key === phKey) return;
  const prev = phKey; phKey = key;
  if (prev === null && G.phase !== 'dev') return; // 中途加入：不補演
  const q = [];
  if ((G.phase === 'dev' || G.phase === 'over') && G.summary && sumShown !== G.summary.round && prev !== null) {
    sumShown = G.summary.round;
    q.push({ k: 'end', t: `第 ${G.summary.round} 回合結束：滅絕與抽牌`, sub: '沒吃飽或中毒的動物會滅絕，接著依存活動物數抽牌。', body: summaryHtml(G.summary) + (G.phase === 'dev' ? `<p class="nextf">下一回合的起始玩家：<b style="color:${seat(G.summary.nextFirst)}">${esc(nm(G.summary.nextFirst))}</b>${G.summary.deckLeft === 0 ? '<br>⚠️ 牌庫已經抽完，下一回合是最後一回合！' : ''}</p>` : '') });
  }
  if (G.phase === 'dev') q.push({ k: 'dev', t: `第 ${G.round} 回合・演化階段${G.final ? '（最後一回合）' : ''}`, sub: `從 ${nm(G.players[G.first].id)} 開始輪流`, body: `<ul class="phl"><li>每次出 <b>1 張</b>牌：卡背朝上＝新動物，或當性狀加到動物身上。</li><li>不想出就按「跳過」，跳過後這個階段不會再輪到你。沒有手牌的玩家會自動跳過。</li><li>所有人都跳過後，進入食物供給。</li></ul>` });
  if (G.phase === 'feed') {
    q.push({ k: 'food', t: `第 ${G.round} 回合・食物供給`, sub: `${nm(G.players[G.first].id)} 擲骰子決定中央的紅色食物`, dice: true });
    q.push({ k: 'feed', t: `第 ${G.round} 回合・進食階段`, sub: `中央有 ${G.dice.reduce((x, y) => x + y, 0) + G.bonus} 個紅色食物`, body: `<ul class="phl"><li>輪流做 <b>1 個</b>動作：拿 1 個紅色食物、用肉食獵食、或燃燒脂肪。</li><li>掠奪、踐踏、冬眠不佔動作，要在拿食物或獵食<b>之前</b>使用。</li><li>做完動作會自動換下一位。動物都吃飽、沒事可做的玩家會自動跳過。</li><li>不想再行動就按「結束進食」，之後這回合不能再進食。</li></ul>` });
  }
  phQ.push(...q);
  pumpPhase();
}
function pumpPhase() {
  if (phShowing || !phQ.length) return;
  if (!$('startFx').classList.contains('hide')) { setTimeout(pumpPhase, 400); return; }
  phShowing = true;
  const P = phQ[0];
  if (P.dice) { render(); diceShow(P, () => { phQ.shift(); phShowing = false; render(); pumpPhase(); }); return; }
  $('phaseIn').innerHTML = `<div class="phtag">${{ dev: '① 演化', food: '② 食物供給', feed: '③ 進食', end: '④ 滅絕・抽牌' }[P.k]}</div>
    <h2>${esc(P.t)}</h2><p class="phsub">${esc(P.sub)}</p>${P.body || ''}<button class="hot" id="phGo">${P.k === 'end' && G.phase === 'over' ? '看最終結果' : '繼續'}</button>`;
  $('phaseFx').classList.remove('hide');
  $('phaseFx').dataset.k = P.k;
  $('phGo').onclick = () => { $('phaseFx').classList.add('hide'); phQ.shift(); phShowing = false; render(); pumpPhase(); if (!phaseOpen()) { tickAI(); turnFlash(); } };
}

// ---------- 互動性狀連線 ----------
const LINKC = { comm: '#2f8f6f', coop: '#2f7fbf', sym: '#8a5cc4' };
function drawLinks() {
  const svg = $('linkSvg');
  if (!G || $('game').classList.contains('hide')) { svg.innerHTML = ''; return; }
  if (phaseOpen() || !$('startFx').classList.contains('hide') || !$('diceFx').classList.contains('hide')) { svg.innerHTML = ''; return; }
  const clipOf = el => { let L = 0, T = 0, R = innerWidth, B = innerHeight; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflowY !== 'visible' || cs.overflowX !== 'visible') { const r = p.getBoundingClientRect(); L = Math.max(L, r.left); T = Math.max(T, r.top); R = Math.min(R, r.right); B = Math.min(B, r.bottom); } } const hb = $('handDock').getBoundingClientRect(); B = Math.min(B, hb.top + 10); return { L, T, R, B }; };
  const box = id => { const el = document.querySelector(`#game .an[data-s="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect(); if (!r.width) return null; const c = clipOf(el); const cx = r.left + r.width / 2, cy = r.top + Math.min(20, r.height / 2); if (cx < c.L || cx > c.R || cy < c.T || cy > c.B) return null; const top = Math.max(r.top, c.T), bot = Math.min(r.bottom, c.B); return { left: r.left, right: Math.min(r.right, c.R), width: r.width, top: r.top, height: bot - top, mid: (top + bot) / 2 }; };
  const badge = (r, txt, col) => `<g transform="translate(${r.left + 6} ${r.top - 2})"><rect x="0" y="-10" width="${txt.length * 13 + 14}" height="20" rx="10" fill="#fffaf0" stroke="${col}" stroke-width="2.5"/><text x="${(txt.length * 13 + 14) / 2}" y="5" text-anchor="middle" fill="${col}">${txt}</text></g>`;
  let badges = '';
  let out = '';
  const pairN = {};
  G.players.forEach(q => q.links.forEach(l => {
    const A = box(l.a), B = box(l.b);
    if (!A || !B) return;
    const k = [l.a, l.b].sort().join('|'); const n = pairN[k] = (pairN[k] || 0) + 1;
    const col = LINKC[l.t], off = 16 + n * 14;
    const horiz = Math.abs(A.left - B.left) >= Math.abs(A.top - B.top);
    let x1, y1, x2, y2, cx, cy;
    if (horiz) { x1 = A.left + A.width / 2; y1 = A.top + 3; x2 = B.left + B.width / 2; y2 = B.top + 3; cx = (x1 + x2) / 2; cy = Math.min(y1, y2) - off; }
    else { x1 = A.right - 3; y1 = A.mid; x2 = B.right - 3; y2 = B.mid; cx = Math.max(x1, x2) + off; cy = (y1 + y2) / 2; }
    const lx = (x1 + 2 * cx + x2) / 4, ly = (y1 + 2 * cy + y2) / 4;
    const name = TN(l.t);
    if (l.t === 'sym') badges += badge(A, '★主體', col) + badge(B, '共生者', col);
    out += `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${col}" ${l.t === 'sym' ? 'marker-end="url(#arrSym)"' : ''}/>
      <circle cx="${x1}" cy="${y1}" r="5" fill="${col}"/>${l.t === 'sym' ? '' : `<circle cx="${x2}" cy="${y2}" r="5" fill="${col}"/>`}
      <g transform="translate(${lx} ${ly})"><rect x="${-(name.length * 7 + 10)}" y="-11" width="${name.length * 14 + 20}" height="22" rx="11" fill="${col}"/><text text-anchor="middle" y="5" fill="#fff">${esc(name)}</text></g>`;
  }));
  svg.innerHTML = `<defs><marker id="arrSym" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${LINKC.sym}"/></marker></defs>` + out + badges;
}
let linkRaf = 0;
const linkSoon = () => { cancelAnimationFrame(linkRaf); linkRaf = requestAnimationFrame(drawLinks); };
document.addEventListener('scroll', linkSoon, true);
addEventListener('resize', linkSoon);
setInterval(() => { if (G) linkSoon(); }, 700);

// ---------- 輪到誰：中央大字 ----------
let flashKey = null, flashT = 0;
function turnFlash() {
  if (!G || G.phase === 'over' || G.pend) return;
  const c = cur(), key = G.round + ':' + G.phase + ':' + c.id + ':' + (G.tn || 0);
  if (key === flashKey) return;
  if (phaseOpen() || !$('startFx').classList.contains('hide') || !$('diceFx').classList.contains('hide')) return;
  flashKey = key;
  const el = $('turnFlash'), mine = c.id === me;
  el.innerHTML = `<b>${mine ? '輪到你！' : '輪到 ' + esc(c.name)}</b><span>${G.phase === 'dev' ? '演化階段：出一張牌或跳過' : '進食階段：' + (mine ? '點你的動物行動' : '進食中…')}</span>`;
  el.style.setProperty('--pc', seat(c.id));
  el.className = 'show' + (mine ? ' me' : '');
  clearTimeout(flashT); flashT = setTimeout(() => { el.className = ''; }, mine ? 1300 : 900);
}

// ---------- 動作提示 ----------
const EVI = { auto: '⏭️', take: '🍎', attack: '🦖', kill: '💀', escape: '💨', tail: '🦎', mimic: '🎭', pirate: '🦅', trample: '🦬', burn: '🔥', hib: '💤', trait: '🧬', para: '🪲', animal: '🥚', pass: '✋', dead: '☠️', scav: '🦴' };
let evSeen = null, flashes = {}, bannerQ = [], bannerT = 0;
const fx = id => flashes[id] && flashes[id].until > Date.now() ? flashes[id].cls : '';
function nameA(id) { const q = E.owner(G, id), a = id && E.animal(G, id); return q && a ? `${q.id === me ? '你' : q.name} 的動物 ${q.an.indexOf(a) + 1}` : '一隻動物'; }
function evText(e) {
  const nA = id => (id === e.a && e.la) || (id === e.t && e.lt) ? ((id === e.a ? e.la : e.lt).replace(/^(.*?) 的/, (m, n) => (G.players.find(p => p.name === n && p.id === me) ? '你' : n) + ' 的')) : nameA(id);
  const P = G.players.find(p => p.id === e.pid), who = P ? (P.id === me ? '你' : P.name) : '';
  switch (e.k) {
    case 'take': return `${nA(e.a)} 拿了 1 個紅色食物`;
    case 'attack': return `${nA(e.a)} 正在獵食 ${nA(e.t)}！`;
    case 'kill': return `${nA(e.a)} 吃掉了獵物，得 2 個藍色食物`;
    case 'escape': return `${nA(e.a)} 敏捷逃脫成功！`;
    case 'tail': return `${nA(e.a)} 斷尾逃脫！`;
    case 'mimic': return `${nA(e.a)} 擬態，攻擊轉給 ${nA(e.t)}`;
    case 'pirate': return `${nA(e.a)} 從 ${nA(e.t)} 掠奪了 1 個食物`;
    case 'trample': return `${nA(e.a)} 踐踏，中央少了 1 個食物`;
    case 'burn': return `${nA(e.a)} 燃燒脂肪`;
    case 'hib': return `${nA(e.a)} 進入冬眠`;
    case 'trait': return `${who} 替動物加上新性狀`;
    case 'para': return `${who} 在 ${nA(e.a)} 身上放了寄生蟲！`;
    case 'animal': return `${who} 出了一隻新動物`;
    case 'pass': return e.ph === 'dev' ? `${who} 跳過演化` : `${who} 結束進食`;
    case 'dead': return `${who} 有 ${e.t} 隻動物滅絕`;
    case 'scav': return `${nA(e.a)} 腐食，得 1 個藍色食物`;
    case 'auto': return `${who}：${e.t}，自動跳過${e.ph === 'dev' ? '演化' : '這回合的進食'}`;
  }
  return '';
}
function events() {
  const list = G.ev || [];
  if (evSeen === null || evSeen > (G.evn || 0)) { evSeen = G.evn || 0; return; }
  const fresh = list.filter(e => e.n > evSeen);
  evSeen = G.evn || 0;
  const now = Date.now();
  fresh.forEach(e => {
    const bad = ['attack', 'kill', 'para', 'pirate', 'dead'].includes(e.k);
    if (e.a) flashes[e.a] = { cls: bad ? 'fx-act' : 'fx-good', until: now + 2200 };
    if (e.t && typeof e.t === 'string') flashes[e.t] = { cls: 'fx-hit', until: now + 2200 };
    const mine = e.pid === me, hurtsMe = e.t && typeof e.t === 'string' && E.owner(G, e.t) && E.owner(G, e.t).id === me;
    if (mine && !hurtsMe && !['attack', 'kill', 'escape', 'tail', 'mimic', 'auto'].includes(e.k)) return;
    bannerQ.push({ txt: evText(e), ic: EVI[e.k] || '•', pc: seat(e.pid), warn: hurtsMe || (e.k === 'para' && E.owner(G, e.a) && E.owner(G, e.a).id === me) });
  });
  if (bannerQ.length > 4) bannerQ = bannerQ.slice(-4);
  if (fresh.length) setTimeout(() => { if (G) render(); }, 2300);
  if (!reduceMo()) requestAnimationFrame(() => fresh.forEach(animEv));
  pumpBanner();
}
const rectOf = id => { const el = document.querySelector(`#game .an[data-s="${id}"]`); return el ? el.getBoundingClientRect() : posCache[id]; };
function flyTok(from, to, blue, delay) {
  if (!from || !to) return;
  const t = document.createElement('div');
  t.className = 'flyTok' + (blue ? ' blue' : '');
  t.style.left = from.left + from.width / 2 - 9 + 'px'; t.style.top = from.top + from.height / 2 - 9 + 'px';
  document.body.appendChild(t);
  setTimeout(() => { t.style.transform = `translate(${to.left + to.width / 2 - from.left - from.width / 2}px,${to.top + to.height / 3 - from.top - from.height / 2}px) scale(.8)`; }, 30 + (delay || 0));
  setTimeout(() => { t.style.opacity = 0; }, 760 + (delay || 0));
  setTimeout(() => t.remove(), 1000 + (delay || 0));
}
function arrow(a, b) {
  if (!a || !b) return;
  const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.2, my = (y1 + y2) / 2 - (x2 - x1) * 0.2;
  const svg = $('fxSvg');
  svg.innerHTML = `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}"/><text class="claw" x="${x2 - 17}" y="${y2 + 12}">💥</text>`;
  clearTimeout(arrow.t); arrow.t = setTimeout(() => { svg.innerHTML = ''; }, 1500);
}
function animEv(e) {
  const pool = $('oasis').getBoundingClientRect();
  if (e.k === 'take') flyTok(pool, rectOf(e.a), false);
  else if (e.k === 'attack') arrow(rectOf(e.a), rectOf(e.t));
  else if (e.k === 'kill') { const r = rectOf(e.a), t = posCache[e.t] || rectOf(e.t); flyTok(t, r, true); flyTok(t, r, true, 180); }
  else if (e.k === 'pirate') flyTok(rectOf(e.t), rectOf(e.a), false);
  else if (e.k === 'trample') { const t = document.createElement('div'); t.className = 'flyTok'; t.style.left = pool.left + pool.width / 2 + 'px'; t.style.top = pool.top + 'px'; document.body.appendChild(t); setTimeout(() => { t.style.transform = 'translateY(60px) scale(.2)'; t.style.opacity = 0; }, 30); setTimeout(() => t.remove(), 900); }
}
function pumpBanner() {
  if (bannerT || !bannerQ.length) return;
  const b = bannerQ.shift(), el = $('evBanner');
  el.innerHTML = `<span class="bi">${b.ic}</span><span>${esc(b.txt)}</span>`;
  el.style.setProperty('--pc', b.pc);
  el.className = 'show' + (b.warn ? ' warn' : '');
  bannerT = setTimeout(() => { el.className = ''; bannerT = 0; setTimeout(pumpBanner, 180); }, bannerQ.length ? 1100 : 1700);
}

// ---------- 全部紀錄 ----------
$('btnLog').onclick = () => {
  $('sheetIn').innerHTML = `<h3>遊戲紀錄</h3><div class="fulllog">${G.log.slice().reverse().map(x => `<div>${esc(x)}</div>`).join('')}</div><button class="ghost" data-i="x">關閉</button>`;
  $('sheet').classList.remove('hide'); $('sheet').dataset.lock = '';
  $('sheetIn').querySelector('button').onclick = () => $('sheet').classList.add('hide');
};

// ---------- 開局擲骰比大小 ----------
const FACES = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHtml = (v, cls = '') => `<div class="die ${cls}">${Array.from({ length: 9 }, (_, i) => `<i class="${FACES[v].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
let overShown = null, diceShown = null, startShown = null, animUntil = 0;
const reduceMo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function startFx() {
  if (!G || !G.startRoll || startShown === G.startRoll) return;
  startShown = G.startRoll;
  const rounds = G.startRoll, dur = reduceMo() ? 500 : 1300;
  const fx = $('startFx');
  fx.classList.remove('hide');
  animUntil = Date.now() + rounds.length * (dur + 900) + 1500;
  let k = 0;
  const step = () => {
    const r = rounds[k];
    $('startTitle').textContent = k === 0 ? '擲骰子決定誰先開始' : '同點，重擲！';
    const box = $('startRow');
    box.innerHTML = r.map(x => `<div class="sr" style="--pc:${seat(x.pid)}"><b>${esc(G.players.find(p => p.id === x.pid).name)}</b><div class="slot">${dieHtml(1)}</div></div>`).join('');
    const spin = setInterval(() => box.querySelectorAll('.slot').forEach(s => s.innerHTML = dieHtml(1 + Math.floor(Math.random() * 6))), 90);
    setTimeout(() => {
      clearInterval(spin);
      box.querySelectorAll('.slot').forEach((s, i) => s.innerHTML = dieHtml(r[i].d, 'stop'));
      const mx = Math.max(...r.map(x => x.d));
      box.querySelectorAll('.sr').forEach((el, i) => el.classList.toggle('win', r[i].d === mx));
      k++;
      if (k < rounds.length) setTimeout(step, 900);
      else {
        $('startTitle').textContent = `${G.players[G.first].name} 點數最大，先開始！`;
        setTimeout(() => fx.classList.add('hide'), 1500);
      }
    }, dur);
  };
  step();
}
$('startFx').onclick = () => { $('startFx').classList.add('hide'); animUntil = 0; tickAI(); };

// ---------- 食物供給擲骰動畫 ----------
function diceShow(P, done) {
  const dur = reduceMo() ? 600 : 1500;
  const row = $('diceRow'), fx = $('diceFx');
  $('diceSum').textContent = '';
  $('diceWho').textContent = P.t + '｜' + P.sub;
  $('diceGo').classList.add('hide');
  fx.classList.remove('hide');
  const spin = setInterval(() => { row.innerHTML = G.dice.map(() => dieHtml(1 + Math.floor(Math.random() * 6))).join(''); }, 90);
  setTimeout(() => {
    clearInterval(spin);
    row.innerHTML = G.dice.map(v => dieHtml(v, 'stop')).join('');
    $('diceSum').textContent = `${G.dice.join(' + ')}${G.bonus ? ' + ' + G.bonus : ''} ＝ ${G.dice.reduce((x, y) => x + y, 0) + G.bonus} 個紅色食物`;
    $('diceRule').textContent = { 2: '2 人：1 顆骰子 + 2', 3: '3 人：2 顆骰子', 4: '4 人：2 顆骰子 + 2' }[G.players.length] || '';
    $('diceGo').classList.remove('hide');
    $('diceGo').onclick = () => { fx.classList.add('hide'); done(); };
  }, dur);
}

// ---------- 底部選單 ----------
function sheet(title, desc, opts, noCancel) {
  $('sheetIn').innerHTML = `<h3>${esc(title)}</h3>${desc ? `<p>${esc(desc)}</p>` : ''}` +
    opts.map((o, i) => `<button data-i="${i}" class="${o.cls || ''}" ${o.dis ? 'disabled' : ''}>${esc(o.label)}</button>`).join('') +
    (noCancel ? '' : `<button class="ghost" data-i="x">取消</button>`);
  $('sheet').classList.remove('hide');
  $('sheet').dataset.lock = noCancel ? '1' : '';
  $('sheetIn').querySelectorAll('button').forEach(b => b.onclick = () => {
    $('sheet').classList.add('hide');
    if (b.dataset.i !== 'x') opts[+b.dataset.i].fn();
    else { sel = null; render(); }
  });
}
$('sheet').onclick = e => { if (e.target.id === 'sheet' && !$('sheet').dataset.lock) { $('sheet').classList.add('hide'); sel = null; render(); } };

function tapCard(cd) {
  if (!myTurn() || G.phase !== 'dev' || picking()) return;
  const p = myP(), C = E.card(cd);
  sel = cd; render();
  const opts = [{ label: '卡背朝上：成為一隻新動物', cls: 'hot', fn: () => play({ type: 'animal', card: cd }) }];
  [0, 1].forEach(side => {
    if (side && !C.b) return;
    const t = E.sideOf(cd, side), D = E.T[t];
    if (D.pair) opts.push({ label: `性狀「${D.name}」：放在自己兩隻動物之間`, dis: p.an.length < 2, fn: () => { pairPick = { card: cd, side, first: null }; render(); } });
    else if (D.foe) opts.push({ label: `性狀「${D.name}」：放在別人的動物上`, dis: !G.players.some(q => q.id !== me && q.an.length), fn: () => { foePick = { card: cd, side }; render(); } });
    else opts.push({ label: `性狀「${D.name}」：加到自己的動物`, dis: !p.an.length, fn: () => sheet(`「${D.name}」要加到哪隻動物？`, '', p.an.map(a => ({
      label: `動物 ${anNo(p, a)}（食量 ${E.need(a)}${a.traits.length ? '・' + a.traits.map(TN).join('、') : ''}）`,
      dis: !!E.canTrait(G, p, cd, { side, an: a.id }), fn: () => play({ type: 'trait', card: cd, side, an: a.id }) }))) });
  });
  const desc = [C.t, C.b].filter(Boolean).map(t => `【${TN(t)}${E.T[t].need ? '・食量+' + E.T[t].need : ''}・${E.T[t].use}】${E.T[t].short}`).join('\n') + '\n（詳細說明：出牌後點動物身上的性狀）';
  [C.t, C.b].filter(Boolean).forEach(t => opts.push({ label: `查看「${TN(t)}」詳細說明`, cls: 'ghost', fn: () => traitInfo(t) }));
  sheet(C.b ? `「${TN(C.t)}」或「${TN(C.b)}」（二選一）` : `「${TN(C.t)}」`, desc, opts);
}

function tapAn(id) {
  if (!myTurn() || G.pend) return;
  const p = myP(), a = p.an.find(x => x.id === id);
  if (pairPick) {
    if (!pairPick.first) { pairPick.first = id; render(); return; }
    if (pairPick.first === id) { pairPick.first = null; render(); return; }
    const act = { type: 'trait', card: pairPick.card, side: pairPick.side, an: pairPick.first, an2: id };
    pairPick = null; play(act); return;
  }
  if (attackFrom || pirateFrom) { tapFoe(id); return; }
  if (G.phase !== 'feed') return;
  const opts = [];
  if (E.canTake(G, a)) opts.push({ label: '從中央拿 1 個紅色食物', cls: 'hot', fn: () => play({ type: 'take', an: id }) });
  if (E.targets(G, p, a).length) opts.push({ label: '肉食：選擇獵物', cls: 'hot', fn: () => { attackFrom = id; render(); } });
  if (E.canBurn(G, a)) opts.push({ label: `燃燒脂肪（有 ${a.fat} 個）`, fn: () => play({ type: 'burn', an: id }) });
  if (E.canHib(G, a)) opts.push({ label: '冬眠：立刻視為吃飽（不佔動作）', fn: () => play({ type: 'hib', an: id }) });
  if (E.pirTargets(G, a).length) opts.push({ label: '掠奪：選擇要偷的動物（不佔動作）', fn: () => { pirateFrom = id; render(); } });
  if (E.canTrample(G, p, a)) opts.push({ label: '踐踏：移除中央 1 個紅色食物（不佔動作）', fn: () => play({ type: 'trample', an: id }) });
  if (!opts.length) {
    const why = G.mainDone ? '你這輪已經行動過了。' : E.full(a) && !E.space(a) ? '牠已經吃飽了。' : G.oasis <= 0 ? '中央沒有紅色食物了。' : E.hosts(G, a).length && !E.hosts(G, a).every(E.full) ? '共生者要等宿主吃飽才能取得食物。' : '牠現在不能行動。';
    sheet(`動物 ${anNo(p, a)}`, why, []); return;
  }
  sheet(`動物 ${anNo(p, a)} 要做什麼？`, `已吃 ${a.food}/${E.need(a)}${E.fatCap(a) ? `・脂肪 ${a.fat}/${E.fatCap(a)}` : ''}`, opts);
}

function tapFoe(aid) {
  if (!myTurn()) return;
  if (foePick) { const f = foePick; foePick = null; play({ type: 'trait', card: f.card, side: f.side, an: aid }); return; }
  const q = E.owner(G, aid);
  if (attackFrom) { const act = { type: 'attack', an: attackFrom, tpid: q.id, tan: aid }; attackFrom = null; play(act); return; }
  if (pirateFrom) { const act = { type: 'pirate', an: pirateFrom, tpid: q.id, tan: aid }; pirateFrom = null; play(act); }
}

let defKey = null;
function defendSheet() {
  const pd = G.pend, key = G.v + ':' + pd.tgt;
  if (defKey === key && !$('sheet').classList.contains('hide')) return;
  defKey = key;
  const p = myP(), t = E.animal(G, pd.tgt), atk = E.animal(G, pd.atk), ap = E.owner(G, pd.atk);
  const opts = [];
  if (pd.tail) {
    t.traits.forEach((x, i) => opts.push({ label: `斷尾：丟掉「${TN(x)}」逃脫`, fn: () => play({ type: 'tail', trait: i }) }));
    p.links.filter(l => l.a === t.id || l.b === t.id).forEach((l, i) => opts.push({ label: `斷尾：丟掉互動性狀「${TN(l.t)}」逃脫`, fn: () => play({ type: 'tail', link: i }) }));
  }
  pd.mim.forEach(id => { const x = E.animal(G, id); opts.push({ label: `擬態：把攻擊轉給動物 ${anNo(p, x)}`, fn: () => play({ type: 'mimic', an: id }) }); });
  opts.push({ label: '不防禦（被吃掉）', cls: 'ghost', fn: () => play({ type: 'none' }) });
  sheet(`你的動物 ${anNo(p, t)} 被攻擊！`, `${ap.name} 的動物 ${anNo(ap, atk)}（肉食）要獵食牠。`, opts, true);
}

$('btnMain').onclick = () => {
  if (G.phase === 'over') return showOver();
  if (picking()) { attackFrom = null; pirateFrom = null; pairPick = null; foePick = null; render(); return; }
  if (!myTurn()) return;
  play({ type: G.phase === 'feed' && G.mainDone ? 'end' : 'pass' });
};
$('btnQuit').onclick = () => sheet('要離開遊戲嗎？', mode === 'online' ? '你可以用同一個房間代碼再回來。' : '目前的對局會消失。', [{ label: '離開', cls: 'hot', fn: quit }]);
function quit() { clearTimeout(aiTimer); if (unsub) { try { unsub(); } catch (e) {} unsub = null; } if (rel) { try { rel.close(); } catch (e) {} rel = null; } clearInterval(beat); clearTimeout(joinTimer); guests = {}; isHost = false; G = null; lobby = null; mode = 'local'; document.body.classList.remove('ingame', 'portrait'); $('rotateHint').classList.add('hide'); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} show('home'); }
function toast(m) { $('barMsg').textContent = m; }

// ---------- 執行動作 ----------
function descAct(a) {
  const p = myP(), aN = id => { const q = E.owner(G, id), x = E.animal(G, id); return q ? `${q.id === me ? '你' : q.name} 的動物 ${q.an.indexOf(x) + 1}` : '動物'; };
  const card = () => E.T[E.sideOf(a.card, a.side)];
  switch (a.type) {
    case 'animal': { const C = E.card(a.card); return ['出一隻新動物', `把「${TN(C.t)}${C.b ? '／' + TN(C.b) : ''}」卡背朝上，變成一隻新動物（食量 1）。`]; }
    case 'trait': { const D = card();
      if (D.pair) return [`加上「${D.name}」`, D.id === 'sym' ? `宿主：${aN(a.an)}\n共生者：${aN(a.an2)}` : `放在 ${aN(a.an)} 和 ${aN(a.an2)} 之間。`];
      return [`加上「${D.name}」`, `放到 ${aN(a.an)} 身上。${D.need ? `牠的食量會 +${D.need}。` : ''}\n出了就不能再改。`]; }
    case 'pass': return G.phase === 'dev' ? ['跳過演化階段', '跳過後，這回合不能再出牌。'] : ['結束進食', '結束後，這回合你的動物都不能再進食或行動。'];
    case 'end': return ['結束這一輪', '換下一位玩家行動。'];
    case 'take': return ['拿紅色食物', `從中央拿 1 個紅色食物給 ${aN(a.an)}。`];
    case 'burn': return ['燃燒脂肪', `把 ${aN(a.an)} 的脂肪換成藍色食物，這算你這一輪的動作。`];
    case 'hib': return ['冬眠', `${aN(a.an)} 冬眠，立刻視為吃飽。下一回合不能再冬眠。`];
    case 'trample': return ['踐踏', '從中央移除 1 個紅色食物。'];
    case 'pirate': return ['掠奪', `${aN(a.an)} 從 ${aN(a.tan)} 身上偷 1 個食物。`];
    case 'attack': return ['獵食', `${aN(a.an)} 要獵食 ${aN(a.tan)}。\n這回合這隻肉食動物不能再獵食。`];
    case 'tail': { const t = E.animal(G, G.pend.tgt), q = E.owner(G, G.pend.tgt);
      const nm = a.link != null ? TN(q.links.filter(l => l.a === t.id || l.b === t.id)[a.link].t) : TN(t.traits[a.trait]);
      return ['斷尾', `丟掉「${nm}」讓獵食失敗。攻擊方會得到 1 個藍色食物。`]; }
    case 'mimic': return ['擬態', `把攻擊轉給 ${aN(a.an)}。`];
    case 'none': return ['不防禦', '你的動物會被吃掉。'];
  }
  return ['確認', ''];
}
function play(a) {
  if (a.type === 'take') return doPlay(a);
  const [t, d] = descAct(a);
  const back = () => { sel = null; render(); };
  $('sheetIn').innerHTML = `<div class="confirm"><span class="cq">？</span><h3>確定要${esc(t)}嗎？</h3><p>${esc(d)}</p></div>
    <div class="row"><button class="ghost" id="cfNo">再想想</button><button class="hot" id="cfYes">確定</button></div>`;
  $('sheet').classList.remove('hide'); $('sheet').dataset.lock = '1';
  $('cfYes').onclick = () => { $('sheet').classList.add('hide'); doPlay(a); };
  $('cfNo').onclick = () => { $('sheet').classList.add('hide'); back(); };
}
function doPlay(a) {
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
  if (phaseOpen() || !$('startFx').classList.contains('hide')) { aiTimer = setTimeout(tickAI, 500); return; }
  aiTimer = setTimeout(() => {
    if (!G || cur().id !== c.id) return;
    let r = E.act(G, c.id, E.aiMove(G, c.id));
    if (!r.ok) E.act(G, c.id, { type: G.pend ? 'none' : G.mainDone ? 'end' : 'pass' });
    afterChange();
  }, Math.max(G.phase === 'dev' ? 450 : 600, animUntil - Date.now()));
}

// ---------- 結算 ----------
function showOver() {
  const r = G.over;
  $('overIn').innerHTML = `<h2>${esc(r[0].name)} 獲勝！</h2>${r[1] && r[1].total === r[0].total ? '<p>同分，棄牌區張數較多者獲勝。</p>' : ''}
    <table><tr><th>玩家</th><th>動物</th><th>性狀</th><th>食量加分</th><th>棄牌</th><th>總分</th></tr>
    ${r.map(x => `<tr><td>${esc(x.name)}</td><td>${x.an}×2</td><td>${x.tr}</td><td>${x.bonus}</td><td>${x.disc}</td><td><b>${x.total}</b></td></tr>`).join('')}</table>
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
window.__oasis = { get G() { return G; }, render };
}
