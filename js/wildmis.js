// §演-7 §演-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · wildmis.js：委託打野外本來就在的怪（方絢 12/23「怪物一直都存在著，只是因為委託而去打」「正常應該是沿路清怪，帶小孩安全到達村莊口」，看過順序表選「照順序表全部改」）
// 原本任務那層的怪是照委託份量排好的一隊（每週 4 隻），出完就不補，打完整條路是空的；救人打完那隊就算成功。
// 現在 L.w＝1 的委託：路上一直有怪（6 隻，打掉一隻、過一下在離他遠的地方補一隻），委託只決定去哪、做什麼、什麼時候算完成：
//   討伐、守衛＝打夠 L.goal 隻；護送＝篷車到終點；找東西、採集＝找到、採滿；調查＝查完 3 個線索（有躲著的強怪要打倒）；救人、牽牛羊＝帶到大門
// L.q 裡只放「站在路上的怪」（每隻一筆，跟 SCN.mobs 的 fi 對應），不再是整隊；舊存檔已經出發的（沒有 L.w）照舊規則做完
// 魔王、升格考核、村口防衛戰不動
'use strict';
const wqOk = o => !!o && !o.boss && !o.boss2 && o.ag !== 'exam' && !o.defW && !o.defB;
const wq3 = o => !!o && (o.lv ? !!o.lv.w3 : !qOld0(o));   // §F1-3：照 1/2 定的規則（野外的怪幾隻、哪種、多久回來都跟沒接委託一樣）；更新前已經出發的、故事、夜裡的照舊
const wqCount = o => { const t = scnType(o); return t === 'slay' || t === 'guard' && !wq3(o); };   // 算隻數的
const wqOn = o => !!(o && o.lv && o.lv.w);
// 救到人、牽到牛羊，正在帶回大門
const wqLead = o => wqOn(o) && !!o.lv.ph && !o.lv.done;
// 這隻怪站在哪一區哪一層：回程經過別層、別區時，錢、素材、開路進度、出手秒數都照牠站的地方算
function wqAt(o, m){ if (!m || o.defW /* 怪物潮：怪是別區的，但人站在村口，圍不圍攻、錢、寶箱照村口算（試跑 v23.35） */ || m.z == null || (m.z === o.z && (m.cell || 0) === (o.cell || 0))) return o; const p = Object.create(o); p.z = m.z; p.cell = m.cell || 0; return p; }

// ---------- 路上會碰到幾隻（出發前估要多久、估成功率、離線算輸贏用；線上照真的碰到幾隻） ----------
const WQ_ROAD = { escort:7, search:7, probe:12, guard:10 };   // probe：查完線索還要打到掉證物；guard：守 6 小時大約會來幾隻
// 回傳 [[區, 層, 幾隻]…]
function wqRoad(o){ const t = scnType(o), c = o.cell || 0, z = o.z; if (t === 'escort' && wvOk(o)) return wvLegs(o).map(q => [q, q === z ? c : 0, WV.per]);   /* §演-8：每穿過一區 10 隻 */ if (t !== 'rescue') return [[z, c, WQ_ROAD[t] || 5]];
  const R = [[z, c, 7]]; if (c) R.push([z, 0, 4]);
  for (let k = Object.keys(KZ).find(q => KZ[q] === z); PARENT[k] && PARENT[k] !== 'c'; ) { k = PARENT[k]; R.push([KZ[k], 0, 4]); }   // 回大門要穿過的每一區（村子、王都前面那幾區）：各走過第 1 層
  return R; }
// 真的在哪一層做：草原的農田在第 1 層（田在那裡，map.js scnMake 也畫在那裡），其他照委託寫的
const wqCell = o => o.z === 0 && (o.ag === 'harvest' || /田|農/.test(o.n || '')) ? 0 : o.cell || 0;
const wqN = o => wqOk(o) && QT_HIT[o.qt] && wq3(o) ? qAvg(o) : !wqOk(o) || wqCount(o) ? (o.nk || clamp(o.days || 1, 1, 6) * (scnType(o) === 'guard' && wvOk(o) ? WV.per : 4) /* §演-8：守衛每週 10 隻 */) : wqRoad(o).reduce((a, r) => a + r[2], 0);

// ---------- 做一隻怪的資料：照那層會出的怪抽 ----------
const wqMix = c => { const mix = CELL_MIX[clamp(c, 0, 3)]; let x = Math.random(), t = 0; for (; t < 3 && x >= mix[t]; t++) x -= mix[t]; return t; };
const wqTier = (z, t) => { const j = MON2[z].findIndex(r => r[1] === ['弱', '普通', '偏強', '強敵'][t]); return j >= 0 ? j : t; };
function wqMon(o, z, c, i){ const L = o.lv; if (L.w3) { if (i == null) i = wqTier(z, wqMix(c)); const m = zMonS(z, i); m.i = i; m.z = z; m.cell = c; if (z === o.z && c === wqCell(o) && QT_HIT[o.qt] && o.qm >= 0 && i !== o.qm) m.ext = 1; return m; }   /* ext＝不是這件要的那種 */
  const home = z === o.z && c === (o.cell || 0), oi = home ? MON2[z].findIndex(r => ((o.monN || '') + (o.n || '')).includes(r[0])) : -1;
  if (i == null) { i = wqTier(z, wqMix(c));
    if (oi >= 0 && i !== oi) { const pT = [0, 1, 2, 3].reduce((a, t) => a + (wqTier(z, t) === oi ? CELL_MIX[clamp(c, 0, 3)][t] : 0), 0); if (pT < .1 || (L.ex || 0) >= (L.tn || 0) / 2 + 1) i = oi; } }   // 寫明討伐哪種怪的：別種最多多出一半（跟 v22.46 一樣）
  const m = zMonS(z, i); m.i = i; m.z = z; m.cell = c;
  if (oi >= 0) { if (i === oi) L.tn = (L.tn || 0) + 1; else { L.ex = (L.ex || 0) + 1; if (L.goal && scnType(o) === 'slay') m.ext = 1; } }   // ext＝寫明討伐哪種怪的，不算數的那幾種（守衛的來什麼算什麼）
  return m; }
// 開打（combat.js lvInit 叫）
function wqInit(h, o){ const L = o.lv = { w:1, q:[], fi:0, mhp:1, kills:0, n:0, first:1, sg:surgeIs() ? 1 : 0 }, t = scnType(o); if (wvType(o)) L.w2 = 1; if (!qOld0(o)) L.w3 = 1; if (L.w3 && o.qt) { L.qt = o.qt; if (QT_HIT[o.qt] && qDone(o)) L.qc = 1; }   /* §演-8：照新規則出發的（更新前已經出發的沒有這個記號，照舊做完） */ L.goal = wqCount(o) ? wqN(o) : 0; L.total = L.goal; L.base = o.nk || clamp(o.days || 1, 1, 6) * 4;
  if (L.w2 && t === 'escort') L.ez = wvLegs(o)[0];   /* 篷車現在走到哪一區 */
  L.q.push(wqMon(o, L.ez != null ? L.ez : o.z, wqCell(o))); L.mhp = L.q[0].hp;
  if (t === 'probe') L.truth = L.w3 || chance(.5) ? 'mon' : 'none';   /* 新規則：線索查完，一定要打到掉證物（方絢 1/2） */
  if (t === 'guard' && (o.ag === 'harvest' || /田|農/.test(o.n || ''))) L.crop = 100;
  else if (t === 'guard' && L.w2 && !L.w3) { L.crop = 100; L.keep = 1; }   /* §演-8：每種守衛守的東西都有血條；keep＝不是麥田，報酬不照剩多少打折 */
  if (t === 'rescue' || t === 'escort') L.vhp = 100; }
// 該打的都打完了沒（還有別的事沒做完看 scnNeedMore）
const wqClr = L => L.qt && (QT_HIT[L.qt] || QT_WORK[L.qt]) ? !!L.qc : L.goal ? L.kills >= L.goal : !(L.truth === 'mon' && !L.hk);
const lvClr = L => L.w ? wqClr(L) : L.q.slice(L.fi).every(m => m.ext);
// 路上多打的（超過這件委託原本的份量）照平常打怪給經驗；原本那份在交委託時一次給
function wqExp(h, o, m, n){ const L = o.lv; if (!L.w || (L.goal && !L.qt) || (n ?? L.kills) <= L.base || !m || !(o.z >= 0)) return; gainExp(monOf(o.z, { s:clamp(m.i || 0, 0, 3) }).exp * lvSg(o) / sgX() * EXP_X * WK_Y); }

// ---------- 他現在走到哪一層：回程一層一層換 ----------
function wqStage(s, z, c){ if (!s.lg) s.lg = { z:s.z, c:s.c || 0, dy:s.dy || 0, sy:s.sy };   /* 原本做事的那一層：路邊的田、草叢還是畫在那裡 */ const R = ZONES[z].rect0, x0 = c ? R[0] + 10 : Math.max(R[0], safeEnd(z) + 34), y = SCN_Y0 + (SCN_Y1 - SCN_Y0) * .5; s.z = z; s.c = c; s.dy = c * DH; s.R = [x0, WY0 + c * DH, R[2], WY1 + c * DH]; s.sy = y + c * DH; s.mob = zoneMon(z); }
function wqLeg(s, h, o, now){ const L = o.lv; if (!L.ph || L.done || L.gate) return; const z = routeOf(h.x), c = layY(h.y); if (z < 0 || (z === s.z && c === (s.c || 0))) return;
  if (z === o.z && c > (o.cell || 0)) return; wqHold(s, now); s.mobs = []; s.built = 0; s.tg = null; wqStage(s, z, c); L.leg = [z, c]; wqClean(o, z, c); }
// 換層、重新整理、離線回來：站在路上的那幾筆重排
function wqClean(o, z, c){ const L = o.lv; L.q.length = L.fi; L.q.push(wqMon(o, z, c)); L.mhp = L.q[L.fi].hp; L.first = 1; L.poi = 0; delete L.plan; }

// ---------- 站在路上的怪 ----------
// 留在原地：委託做完、他離開那一層時，剩下的怪照樣站在那裡，不淡掉、不換位置；等畫面看不到那裡了才換回平常那排
let WQH = [];
const wqPh = (z, type, left) => { for (let k = 0; k < 300; k++) { const p = Math.random() * 6; if (monKey('z' + z, p) === type && (left == null || k > 200 || p > 3 === !!left)) return p; } return Math.random() * 6; };   // 平常的怪 ph 大於 3 臉朝左
function wqHold(s, now){ const hx = H() ? H().x : 0, c = s.c || 0, L = s.mobs.filter(m => !m.kt && !m.fl && !m.boss), here = zoneOpen(s.z) && cellOf(s.z) === c; if (!s.built) return;
  if (s.z > 0) { pkBack(s.z, c, L.map(m => ({ x:m.x, y:m.y, type:m.type, ph:m.ph, left:hx < m.x })), now); return; }   /* §C1-群 */
  WQH = WQH.filter(w => w.z !== s.z || w.c !== c); if (!here) wqLive(s.z, now); if (!L.length) { if (here) mons.filter(m => m.z === s.z && !m.amb).forEach(m => respawn(m, 1)); else AMB_IN = { z:s.z, c, t:now }; return; }   // 剛好一隻都不剩：平常那排慢慢出現
  WQH.push({ z:s.z, c, t:now, L:L.map(m => ({ x:m.x, y:m.y, type:m.type, ph:m.ph, left:hx < m.x })) });
  if (here) { const n = mons.filter(m => m.z === s.z && !m.amb).length; if (L.length > n) mobFade(L.slice(n), now); wqMons(s.z, c); } }   // 比平常多站的那一兩隻慢慢淡掉
// 委託做完，「他在哪一層」變回第 1 層：平常那幾隻接到那一層原本擺著的怪的位置，不整排換掉
function wqLive(z, now){ if (z > 0 || !zoneOpen(z)) return; const c = cellOf(z); if (!wqHeld(z, c)) WQH.push({ z, c, t:now, L:ambRow(c).map((k, i, A) => ({ x:ambRowX(z, c, i, A.length, now), y:WY1 + c * DH - 1, type:'z' + z + ambKey(z, k), ph:i + c * 3, left:Math.cos(now / 2400 + i * 1.7 + c + z) < 0 })) }); wqMons(z, c); WQH = WQH.filter(w => w.z !== z || w.c !== c); }
// 平常會打的那幾隻（mons）站到同樣的位置、變成同樣的種類，接著給他平常打怪用
function wqMons(z, c){ const w = WQH.find(q => q.z === z && q.c === c); if (!w) return; const M = mons.filter(m => m.z === z && !m.amb); M.forEach((m, i) => { const e = w.L[i]; if (!e) { respawn(m, 1); return; } m.x = m.wx = e.x; m.y = monGY(z); m.ph = wqPh(z, e.type, e.left); m.wl = !!e.left; m.born = 0; m.mMet = 0; m.mhp = null; m.swp = 0; m.rg = null;   /* §D1-5-5、§C1-4：換成委託留下的那隻＝新的一隻 */ }); }
const wqHeld = (z, c) => WQH.find(w => w.z === z && w.c === c);
// 其他層原地晃的怪（map.js ambMons 叫）：有留下來的就畫留下來的
function wqHoldDraw(z, c, now, view){ const w = wqHeld(z, c); if (!w) return false; const y = WY1 + c * DH, [a, b, t, u] = view;
  if (now - w.t > 1500 && (y < t || y > u || !w.L.some(m => m.x > a && m.x < b))) { WQH = WQH.filter(q => q !== w); return false; }
  w.L.forEach(m => drawMonster(ctx, m.type, m.x + Math.sin(now / 1800 + m.ph) * 3, Math.round(m.y + 4), 'idle', Math.floor(now / 240 + m.ph) % 4, false, Math.cos(now / 1800 + m.ph) < 0 /* §C1-5：臉朝滑的那邊 */, m.ph)); return true; }
// 一開始：這層原本站著的那幾隻全部接過來，位置、種類都不變
function wqTake(s, now){ const z = s.z, c = s.c || 0; if (z > 0) return pkGive(z, c); const w = wqHeld(z, c); if (w) WQH = WQH.filter(q => q !== w);
  if (zoneOpen(z) && cellOf(z) === c) return mons.filter(m => m.z === z && !m.amb).map(m => { if (Math.abs(m.y - monGY(z)) > 2) respawn(m); return m; }).map(m => ({ x:m.x, y:m.y, type:monKey(zoneMon(z), m.ph), ph:m.ph }));
  if (w) return w.L; return ambRow(c).map((k, i, A) => ({ x:ambRowX(z, c, i, A.length, now), y:WY1 + c * DH - 5, type:'z' + z + ambKey(z, k), ph:i + c * 3 })); }
const wqTypeI = type => { const z = +type[1], n = MON_NAMES[z]['acbd'.indexOf(type.slice(2))]; return Math.max(0, MON2[z].findIndex(r => r[0] === n)); };
const WQ_FILL = { goal:1500, road:40000, few:20000 };   // 補一隻要隔多久：算隻數的跟平常一樣快；趕路、找東西的慢一點，不會一直走不完；路上一隻都不剩就補快一點，不會空著
const wqWide = s => { const S = stgSlots(s); return H().mission && H().mission.lv.goal ? 1 : clamp(240 / Math.max(1, S[S.length - 1][1] - S[0][0]), 1, 2); };   // 能站怪的路很短的層（森林入口只有 120 格）：隔更久才補，不然怪擠在他旁邊，東西一直找不了
// §演-7 §演-7-討 路上補怪
function wqPlace(s, h, o, now, gm, run){ const L = o.lv, z = s.z, c = s.c || 0; stageLay(s, h, o); if (L.done) return; if (L.plan) { s.mobs = []; s.built = 0; }
  const put = (x, m, born, y, ph) => { const lone = !s.mobs.some(q => q.fi === L.fi) && L.q.length === L.fi + 1, fi = lone ? L.fi : L.q.length; L.q[fi] = m; if (lone) { L.mhp = m.hp; L.first = 1; } const b = { x, home:x, y, ph, type:m.hid ? lvType(z, m.i) : lvType(z, m.i), vx:0, fi }; if (born) b.born = now; s.mobs.push(b); return b; };
  if (!s.built) { s.mobs = []; wqClean(o, z, c); s.built = 1; s.spT = s.spA = now; L.tn = L.ex = 0; if (L.wf) { L.wf = 0; L.wn = Math.max(0, (L.wn || 0) - 1); }   /* §演-8：衝到一半的那一波（重新整理、住小屋、離線回來）回原位，等一下重新衝 */
    wqTake(s, now).forEach(e => put(clamp(e.x, s.R[0] + 8, s.R[2] - 8), wqMon(o, z, c, wqTypeI(e.type)), 0, e.y, e.ph)); if (L.hidOn && !L.hk) L.hidOn = 0; }
  if (L.w3) { if (s.t === 'probe' && (L.clue || 0) >= 3 && L.pm == null && !L.hk) { const M = CELL_MIX[clamp(c, 0, 3)]; L.pm = wqTier(z, [3, 2, 1, 0].find(t => M[t] > 0)); skSay(`是${MON2[z][L.pm][0]}幹的！打倒牠找證物`); } if (s.t === 'guard') wvGuard(s, h, o, now, gm, run); if (!L.done) wqRefill(s, h, o, now); return; }
  if (s.t === 'probe' && L.truth === 'mon' && (L.clue || 0) >= 3 && !L.hidOn && !L.hk) { const i = wqTier(z, 3), m = wqMon(o, z, c, i); delete m.ext; m.hid = 1; m.nm = '躲在暗處的' + MON2[z][i][0]; L.hidOn = 1; put(stageArr(s, o)[1], m, 1, SCN_Y1 + (s.dy || 0), 2); }   // 調查：躲著的那隻查滿 3 個線索才在最裡面現身
  if (s.t === 'guard') (L.w2 ? wvGuard : stageWave)(s, h, o, now, gm, run);
  const live = s.mobs.filter(m => !m.kt && !m.fl), wt = (now - (s.spT || 0)) * gm / wqWide(s); if (!run || L.endWait || L.gate || wt < (L.goal ? WQ_FILL.goal : !live.length ? WQ_FILL.few : WQ_FILL.road)) return;
  const none = L.goal > 0 && s.t === 'slay' && live.every(m => (L.q[m.fi] || {}).ext); if (live.filter(m => !(L.q[m.fi] || {}).hid).length >= monN(z, c) + (none ? 2 : 0)) return;   // 路上全是別種的：多站一隻要討伐的那種
  const SL = stgSlots(s), oi = none ? MON2[z].findIndex(r => ((o.monN || '') + (o.n || '')).includes(r[0])) : -1, busy = i => live.some(m => m.home >= SL[i][0] - 9 && m.home <= SL[i][1] + 9); let cand = SL.map((r, i) => i).filter(i => none || !busy(i)); if (!L.goal && now - (s.spA || 0) < WQ_FILL.road * wqWide(s) / gm) { const to = wqTo(s, h, o), r = s.t === 'escort' && s.cart ? s.cart[0] : h.x; if (to != null) cand = cand.filter(i => { const x = (SL[i][0] + SL[i][1]) / 2; return !((x - r) * (to - r) > 0 && Math.abs(x - r) < Math.abs(to - r) + 20); }); }   // 他正要走過去的那一段，隔久一點才再冒一隻；走過的後面先補（回程又會遇到）
  // §演-7-討（方絢 1/1 選 120）：討伐委託補的怪不綁在空格裡，在整條路上找離他至少 RESPAWN_D（120）、跟別隻隔 28（找不到隔 18）的位置；整條路都沒有（路太短）就在離他最遠那一段裡挑，離他不到 40 就這次先不補、下一格再試。其他委託照舊（80，窄的層退到 40）
  const same = Math.abs(h.y - (s.sy + 4)) <= 14, add = x => { if (!L.goal) { const to = wqTo(s, h, o); if (to == null || (x - h.x) * (to - h.x) > 0) s.spA = now; } put(x, wqMon(o, z, c, oi >= 0 ? oi : null), 1, SCN_Y1 + (s.dy || 0), Math.random() * 6); s.spT = now; };
  if (s.t === 'slay') { const lo = SL[0][0], hi = SL[SL.length - 1][1], far = x => same ? Math.abs(x - h.x) : 1e9, mx = Math.max(far(lo), far(hi)), D = mx >= RESPAWN_D ? RESPAWN_D : Math.max(40, mx * .7), free = (x, g) => live.every(m => Math.abs(m.x - x) >= g && Math.abs(m.home - x) >= g);
    for (const g of [28, 18]) for (let k = 0; k < 40; k++) { const x = rand(lo, hi); if (far(x) >= D && free(x, g)) { add(x); return; } } return; }
  for (const i of cand.sort(() => Math.random() - .5)) for (let k = 0; k < 12; k++) { const x = rand(SL[i][0], SL[i][1]); if (same && Math.abs(x - h.x) < (k < 8 ? 80 : 40)) continue; add(x); return; } }
// ---------- 1/2 新規則：路上的怪跟沒接委託時一模一樣 ----------　§F1-3-怪
// 草原：倒一隻馬上在離他 120 外補一隻；森林以後：每隻各自 20 秒後同一種再出現（S.pk.g＝交給委託那層的倒數，pack.js 每刻遞減；委託做完 pkBack 接著倒數）
const wqG = (z, c) => { S.pk = S.pk || { v:2, st:{} }; const g = S.pk.g = S.pk.g || {}, k = z + '_' + c; return g[k] = g[k] || []; };
function wqDead(s, o){ if (o.lv.w3 && s.z > 0) wqG(s.z, s.c || 0).push(PK_AGAIN); }
function wqRefill(s, h, o, now){ const L = o.lv, z = s.z, c = s.c || 0, live = s.mobs.filter(m => !m.kt && !m.fl && m.fi != null), n = monN(z, c); if (L.endWait || L.gate) return; const same = Math.abs(h.y - (s.sy + 4)) <= 14, far = x => !same || Math.abs(x - h.x) >= RESPAWN_D;
  if (z > 0) { const G = wqG(z, c); while (G.length + live.length > n) G.pop(); while (G.length + live.length < n) G.push(PK_AGAIN); const k = G.findIndex(t => t <= 0); if (k < 0) return;
    const P = pkPlan(z, c).map(p => p.i); live.forEach(m => { const j = P.indexOf((L.q[m.fi] || {}).i); if (j >= 0) P.splice(j, 1); }); const i = P.length ? P[0] : wqTier(z, wqMix(c)), S1 = pkSegs(z, c), W = pkLen(S1);
    for (let t = 0; t < 20; t++) { const x = pkAt(S1, Math.random() * W); if (far(x) && !pkSeen(x, c)) { G.splice(k, 1); delete wvPut(s, o, x, now, i).born; return; } }
    const x = pkAt(S1, Math.random() * W), e = cam.x + (x >= cam.x ? 1 : -1) * (180 / cam.z + 16); if (!far(x) || e < s.R[0] + 6 || e > s.R[2] - 6) return; G.splice(k, 1); const b = wvPut(s, o, e, now, i); b.home = x; b.in = 1; delete b.born; return; }   // 都看得到：從畫面邊走進來
  if (live.length >= n) return; const SL = stgSlots(s), lo = SL[0][0], hi = SL[SL.length - 1][1], mx = Math.max(Math.abs(lo - h.x), Math.abs(hi - h.x)), D = !same ? 0 : mx >= RESPAWN_D ? RESPAWN_D : Math.max(40, mx * .7);
  for (const g of [28, 18, 0]) for (let t = 0; t < 30; t++) { const x = rand(lo, hi); if (Math.abs(x - h.x) >= D && live.every(m => Math.abs(m.x - x) >= g)) { wvPut(s, o, x, now); return; } } }
// 平常走動：跟 pack.js pkWalk 一樣走走停停（草原原地晃）
function wqWalk(s, m, dt){ if (s.z === 0) return m.home + Math.sin(performance.now() / 1800 + m.ph) * 3; if (m.in) { if (Math.abs(m.x - m.home) < 2) m.in = 0; return m.home; }
  if (!dt) return m.home; if (m.wt == null) m.wt = Math.random() * 4; if (m.wt > 0) { m.wt -= dt; return m.home; } const S1 = pkSegs(s.z, s.c || 0), [a, b] = pkSegOf(S1, m.home); if (m.tx == null) m.tx = rand(a + 4, b - 4);
  const d = m.tx - m.home; m.home += Math.sign(d) * Math.min(Math.abs(d), (9 + (m.fi || 0) * 5 % 9) * dt); if (Math.abs(m.tx - m.home) < .5) { m.tx = null; m.wt = rand(2, 5); } return m.home; }
// 喘口氣：連續被圍打 20 秒以上，還沒貼到他的先不過來，打完身邊這幾隻再停 3 秒（跟 §C1-群-喘 一樣）
function wqBreath(s, dt, now){ const on = s.mobs.some(m => !m.kt && m.chz && now - m.chz < 200); if (s.brR > 0) s.brR -= dt; if (on) s.brT = (s.brT || 0) + dt; else { if ((s.brT || 0) >= PK_LONG) s.brR = PK_REST; s.brT = 0; } }
const wqJoin = (s, m, hx) => !((s.brT || 0) >= PK_LONG || s.brR > 0) || Math.abs(m.x - hx) < scnGap(s) + 30;
// 他現在要去的地方（這一層裡）
function wqTo(s, h, o){ const L = o.lv; if (s.t === 'escort') return s.p1 ? s.p1[0] : null; if (L.ph) return (s.c || 0) ? VINEX(s.z, s.c - 1) : ZONES[s.z].rect0[0]; if (s.t === 'rescue') return s.vic ? s.vic[0] : null; const p = (L.sp || []).find(q => !q.d); return p ? p.x : null; }
// 打倒一隻之後 L.fi 指到下一筆；路上剛好一隻都沒有就先放一筆等著補
function wqNext(o){ const L = o.lv, s = SCN; if (!L.q[L.fi]) L.q.push(wqMon(o, s && !s.off ? s.z : o.z, s && !s.off ? s.c || 0 : o.cell || 0)); return L.q[L.fi]; }

// 他先打哪一隻：最近的；寫明討伐哪種的、躲著的強怪，先往牠那邊去，路上擋著的才打
function wqPick(s, h, o, pool, d){ const L = o.lv, near = a => a.reduce((x, m) => d(m) < d(x) ? m : x), W = pool.filter(m => { const q = L.q[m.fi] || {}; return L.pm != null ? q.i === L.pm : L.hidOn && !L.hk ? q.hid : L.goal ? !q.ext : 1; }); if (!W.length) return near(pool);
  { const B = pool.filter(m => m.bite); if (B.length) return near(B); }   // 正在打被保護的人的先打
  const T = near(W), g = scnGap(s) + 30; return near(pool.filter(m => m === T || Math.abs(m.x - h.x) < g || ((m.x - h.x) * (T.x - h.x) > 0 && d(m) <= d(T)))); }
// 帶著的人跟丟了（中途回老家、委託先放著再接回來）：人還在原本那裡，要再去找一次
function wqBack(h, o){ const L = o.lv; if (!L || !L.w || !L.ph || L.done || L.gate || (h.dlv && h.dlv.mid === dlvMid(o))) return; L.ph = 0; delete L.dlvDone; if (L.sp && L.sp[L.hit]) { L.got = 0; L.sp[L.hit].d = 0; } }

// ---------- 他往哪走 ----------
// 要去 x：擋在前面、已經走到面前、正在打被保護的人的怪先打，其他的不理（草原的怪不會主動打人，走過了就不回頭）
function wqBlock(s, h, o, x){ const tg = s.tg; if (!tg || tg.kt || tg.fl || (tg.born && performance.now() - tg.born < 400) || routeOf(h.x) !== s.z || Math.abs(h.y - (tg.y + 4)) > 14) return null; const d = tg.x - h.x;
  const far = Math.abs(d), g = scnGap(s); if (!tg.bite && (far >= g + 30 || (!MOB_ON(s.z) && far > 8)) && !(d * (x - h.x) > 0 && far < Math.abs(x - h.x) + 10)) return null; return [scnFightX(s, h, tg, o), tg.y + 4, 1]; }
// 帶人回大門的路上（follow.js msnGoal 叫）：這一層要走到哪一頭
function wqLeadGoal(h){ const o = h.mission, s = SCN; if (!wqLead(o) || !s || s.off || o.lv.gate || !h.dlv || h.dlv.ph === 'bye') return null; const fx = scnFxOn(h, performance.now(), 1.1); if (fx && fx.kill) return [h.x, h.y]; const c = layY(h.y), z = routeOf(h.x); if (z < 0 || z !== s.z || c !== (s.c || 0)) return null;
  return wqBlock(s, h, o, wqTo(s, h, o)); }

// ---------- 帶人回大門 ----------
// 救人：找到了 → 馬上開始帶（跟在後面、血條一直在），走到大門才算成功
function wqFound(s, h, o){ const L = o.lv; L.ph = 1; dlvStart(h, 'rescue', s.vic[0], s.vic[1] + 4, o.z, { oy:-4 }); }
function wqPet(s, h, o){ const L = o.lv, K = skOf(o), p = L.sp[L.hit] || { x:h.x + 25 }, lf = h.x < p.x; L.ph = 1; dlvStart(h, 'rescue', p.x + (lf ? 6 : -6), skY(s) - 2, o.z, { pet:K.k, left:lf }); }
// 走到大門（follow.js dlvBye 叫）
function wqGate(h){ const o = h.mission; if (!wqLead(o)) return; o.lv.gate = 1; o.lv.dieEnd = 0; lvEnd(o, true); }
// 沒帶到：救的人留在原地（照舊演路人相助／沒救成），牛羊自己跑掉
function wqLost(h, o){ const d = h.dlv; if (!d || d.k !== 'rescue' || d.mid !== dlvMid(o)) return; if (d.pet) { if (d.ph !== 'bye') dlvBye(h, d, 1); return; } if (SCN && !SCN.off) { SCN.vic = [d.x, d.y - 4]; } h.dlv = null; }
// 關掉遊戲時正帶著人：剩下的路直接算完（不補演、也不放到下次重走）
function wqOff(h){ const o = h.mission; if (!wqLead(o)) return false; lvFinish(h, o); if (!o.lv.done) return false; o.lv.dlvDone = 1; h.dlv = null; resolveMission(); return true; }

// 帶著人的時候家裡有急事、染上流行病（sim.js misPark 叫）：他先把人送到大門才走，這件算做完（不會把人丟在半路，也不用回來重找）
function wqPark(h){ const o = h.mission; if (!wqLead(o)) return false; const pet = h.dlv && h.dlv.pet; o.lv.gate = 1; o.lv.dieEnd = o.lv.pkEnd = 0; lvEnd(o, true); if (!o.lv.done) { o.lv.endWait = 0; lvEnd(o, true); } if (!o.lv.done) return false;
  o.lv.dlvDone = 1; h.dlv = null; sys(`${h.name}先把${pet ? '牠牽' : '人送'}到大門，才${h.bedDays > 0 ? '去躺下' : '離開'}`); resolveMission(); return true; }

// ---------- 離線、補算：剩下大約會碰到幾隻 ----------
function wqPlan(o){ const L = o.lv, A = []; if (L.goal) { let n = Math.max(1, L.goal - L.kills); while (n > 0) { const m = wqMon(o, o.z, wqCell(o)); A.push(m); if (!m.ext) n--; } }
  else { let sk = L.kills; wqRoad(o).forEach(([z, c, n]) => { for (let i = 0; i < n; i++) { if (sk-- > 0) continue; A.push(wqMon(o, z, c)); } }); if (L.truth === 'mon' && !L.hk) { const m = wqMon(o, o.z, o.cell || 0, wqTier(o.z, 3)); delete m.ext; A.push(m); } if (!A.length) A.push(wqMon(o, o.z, o.cell || 0)); }
  L.q.length = L.fi; L.q.push(...A); L.mhp = A[0].hp; L.plan = 1; }

// ---------- 進度的字、做到幾成 ----------
function wqFrac(h){ const o = h.mission, L = o.lv, t = scnType(o), n = (L.sp || []).length, d = (L.sp || []).filter(p => p.d).length; if (L.qt && o.qt && o.qn && !(L.done && o.win !== 0)) return clamp(QT_WORK[o.qt] && L.sp && L.sp.length ? d / n : L.qt === 'pet' ? L.ph ? .8 : n ? d / n : 0 : qCnt(o) / o.qn, 0, 1); if (L.goal) return clamp(L.kills / L.goal, 0, 1); if (L.done && o.win !== 0) return 1;   /* 失敗的停在原本的進度，不然畫面會演他倒下 */ if (t === 'escort') return L.ef || 0; if (t === 'guard' && L.w3) return clamp((L.gh || 0) / WV.hrs, 0, 1); if (t === 'probe') return clamp((L.clue || 0) / 3, 0, L.w3 ? .7 : .95);
  if (t === 'rescue') return L.ph ? .6 : 0; return L.ph ? .8 : n ? d / n : 0; }
function wqTxt(o){ const L = o.lv, t = scnType(o), h = H(); if (!L || !L.w) return ''; if (L.ph && L.qt) return `牽${h.dlv && h.dlv.pet === 'sheep' ? '羊' : '牛'}回大門`; if (L.qt && o.qt) return qTxt(o, 1); if (t === 'guard' && L.w3) return (L.crop != null ? `${wvName(o)} ${Math.round(L.crop)}%・` : '') + `守了 ${Math.min(WV.hrs, Math.floor(L.gh || 0))}／${WV.hrs} 小時`; if (L.goal) return (L.crop != null ? `${wvName(o)} ${Math.round(L.crop)}%・` : '') + `打倒 ${Math.min(L.kills, L.goal)}/${L.goal}`;
  if (L.ph) return h.dlv && h.dlv.pet ? `牽${h.dlv.pet === 'cow' ? '牛' : '羊'}回大門` : dlvDestOf(o.z) === 'vil' ? '帶他回大門' : '帶他回王都';
  if (t === 'rescue') return '正在找人'; if (t === 'escort') return `走了 ${Math.round((L.ef || 0) * 100)}%`; if (t === 'probe') return L.pm != null ? L.hk ? '證物拿到了' : `打${MON2[o.z][L.pm][0]}找證物` : `查了 ${Math.min(3, L.clue || 0)}/3 處`;
  const P = L.sp || []; return P.length ? `${typeof skGath === 'function' && skGath(o) ? '採了' : '找了'} ${P.filter(p => p.d).length}/${P.length} 處` : ''; }

// ---------- §演-8 護送、守衛：怪主動衝過來（方絢 1/1「護送任務現在太簡單了」「怪物沒有持續往守衛處移動」「委託時看不到這種節奏與打擊感」，一題一題選的；改動日誌 專案資料夾 `改動日誌/護送和守衛_怪主動衝過來_0101.md`） ----------
// 護送：每穿過一區 4 波（3、2、3、2 隻＝10 隻），篷車走到那一區野外路段的 15%、35%、55%、75% 各來一波，衝向篷車；這一波打完篷車才走。篷車整趟被咬 90 秒壞掉，幾隻咬就扣幾倍。
//   村子公會、王都商會給的三件跨兩區（WV_FROM）：篷車一路從上一區開頭走到這一區盡頭，走出上一區時換成這一區的怪。
// 守衛：他站定後一波 2～3 隻衝向守的東西，打完一波隔 3 秒下一波；每週 10 隻；守的東西每週能被咬 45 秒，幾隻咬就扣幾倍。
//   據點旁邊的守衛（第 1 層）站在安全區邊線，怪進不了安全區，衝到邊線就算在咬。
// 一波的怪先從路上原本站著的挑，不夠的從野外那一頭跑進來。L.w2＝照新規則出發的；L.ez＝篷車走到哪一區；L.wn＝這一區來過幾波；L.wf＝有一波正在衝
const WV = { per:10, sz:[3, 2, 3, 2], at:[.15, .35, .55, .75], gap:3000, cart:90, keep:45, cart3:60, see:90, hrs:6 };   // 後三個是 1/2 的新規則：篷車累積被咬幾秒壞、怪離多近會衝過來、守衛守幾小時
const WV_FROM = { '護送藥師進森林':0, '護送礦石車':2, '護送翻山的商隊':4 };   // 跨兩區的護送：從哪一區開頭出發（村子大門／王都城門那一頭）
const wvType = o => { const t = o && o.z >= 0 && wqOk(o) && o.ag !== 'border' /* 駐守邊境（徵召）照舊，方絢沒說要改 */ ? scnType(o) : ''; return t === 'escort' || t === 'guard' ? t : ''; };
const wvOk = o => !!wvType(o) && (!o.lv || !!o.lv.w2);   // 還沒出發的、照新規則出發的
const wvLegs = o => { const a = WV_FROM[o.n]; return scnType(o) === 'escort' && a != null && a !== o.z && !(o.cell || 0) ? [a, o.z] : [o.z]; };
const wvName = o => { const n = o.n || ''; return o.lv && !o.lv.keep ? '收成' : /驛站/.test(n) ? '驛站' : /入口/.test(n) ? '入口' : /漁港/.test(n) ? '漁港' : /小屋/.test(n) ? '小屋' : /營地/.test(n) ? '營地' : /工人/.test(n) ? '工人' : '防線'; };
const wvSpd = (s, L, m) => MON_SPD[(MON2[s.z][(L.q[m.fi] || {}).i] || [])[0]] || 40;   // 衝過來的速度＝野外追人的速度
const wvRush = s => s.mobs.some(m => m.go && !m.kt && !m.fl);
// 畫面擺好之後（map.js scnMake 最後叫）：護送的起點終點、守衛站哪裡
function wvMake(s, o){ if (!wvOk(o)) return; const c0 = !(o.cell || 0);
  if (s.t === 'escort' && c0) { const G = wvLegs(o), zn = o.lv && o.lv.ez != null && G.includes(o.lv.ez) ? o.lv.ez : G[0], y = s.sy + 6; s.p0 = [ZONES[G[0]].rect0[0] + 66, y]; s.p1 = [ZONES[G[G.length - 1]].rect0[2] - 14, y]; if (zn !== s.z) wvZone(s, zn); }
  if (s.t === 'guard' && !s.farm && c0 && s.z >= 1) { const F = OUTPOST[s.z] && BFRONT[OUTPOST[s.z]]; s.sx = s.R[0] + 4; if (wq3(o)) s.sx = pkSegs(s.z, 0)[0][0] + 30;   /* 1/2：站到怪平常會走到的地方，不站在安全區邊線 */ else if (F && !s.prop && !/工人/.test(o.n || '')) { s.cropX = ZONES[s.z].rect0[0] + 2 + F[0] / 2; s.cropY = F[1] + 8; } } }   // 站在安全區邊線（R[0]＝安全區後面）；血條畫在據點的房子上面
function wvZone(s, z){ const R = ZONES[z].rect0; s.z = s.mz = z; s.c = 0; s.dy = 0; s.R = [Math.max(R[0], safeEnd(z) + 34), WY0, R[2], WY1]; s.mob = zoneMon(z); }
// 篷車走出上一區：換成下一區的怪（上一區剩下的留在原地）
function wvNext(s, o, z, now){ const L = o.lv; { const nk = (L.kills || 0) - (L.ck || 0); L.ck = L.kills || 0; if (typeof cellKill === 'function') for (let i = 0; i < nk; i++) cellKill(s.z, 0); }   /* 上一區打倒的算進上一區的開路進度（combat.js lvEnd 同一套記法） */ wqHold(s, now); s.mobs = []; s.built = 0; s.tg = null; wvZone(s, z); L.ez = z; L.wn = 0; L.wf = 0; wqClean(o, z, 0); }
// 放一隻新的在 x（淡入，跟 wqPlace 補怪同一套）
function wvPut(s, o, x, now, i){ const L = o.lv, z = s.z, c = s.c || 0, m = wqMon(o, z, c, i), lone = !s.mobs.some(q => q.fi === L.fi) && L.q.length === L.fi + 1, fi = lone ? L.fi : L.q.length; L.q[fi] = m; if (lone) { L.mhp = m.hp; L.first = 1; }
  const b = { x, home:x, y:SCN_Y1 + (s.dy || 0), ph:Math.random() * 6, type:lvType(z, m.i), vx:0, fi, born:now }; s.mobs.push(b); return b; }
// 來一波 n 隻：離 tx 最近、站著的先衝；不夠的從 far 那一頭跑進來
function wvSend(s, o, now, n, tx, far){ const L = o.lv, idle = s.mobs.filter(m => !m.kt && !m.fl && m.fi != null && !m.go && !(m.born && now - m.born < 900) && !(L.q[m.fi] || {}).hid).sort((a, b) => Math.abs(a.x - tx) - Math.abs(b.x - tx)).slice(0, n), d = far >= tx ? 1 : -1;
  for (let k = idle.length, j = 0; k < n; k++, j++) idle.push(wvPut(s, o, clamp(far - d * j * 16, s.R[0] + 8, s.R[2] - 8), now));
  idle.forEach((m, i) => { m.go = 1; m.lureT = now + i * 140; }); L.wf = 1; }
// 守衛：他守的位置、怪衝到哪裡算在咬
const wvPost = (s, L) => s.sx + (s.farm ? -34 : L.crop != null ? 24 : 0);
function wvGuard(s, h, o, now, gm, run){ const L = o.lv; if (elHold() || (typeof otMealPh === 'function' && otMealPh(h))) run = false; if (L.w3) { wvKeep(s, h, o, now, gm, run); return; } if (!run || L.done || L.endWait) return; const post = wvPost(s, L);
  if (!s.wN && (Math.abs(h.x - post) > 40 || Math.abs(h.y - (s.sy + 4)) > 14)) return;   // 他站定了第一波才來
  if (wvRush(s)) { s.wvT = 0; return; } L.wf = 0;
  if (!s.wvT) { s.wvT = now + (s.wN ? WV.gap : 700) / gm; return; } if (now < s.wvT) return;   // 打完一波隔 3 秒
  const left = L.goal - L.kills; if (left <= 0) return; const far = s.R[2] - post >= post - s.R[0] ? s.R[2] - 10 : s.R[0] + 10;
  wvSend(s, o, now, Math.min(left, WV.sz[(s.wN || 0) % WV.sz.length]), post, far); s.wN = (s.wN || 0) + 1; s.wvT = 0; }
// 1/2 新規則：本來就在附近的怪看到就衝過來（x 左右 90 格）；守衛守滿 6 小時，不算隻數
function wvLure(s, now, x){ s.mobs.forEach((m, i) => { if (!m.go && !m.kt && !m.fl && m.fi != null && !(m.born && now - m.born < 900) && Math.abs(m.x - x) < WV.see) { m.go = 1; m.lureT = now + i % 3 * 140; } }); }
function wvKeep(s, h, o, now, gm, run){ const L = o.lv, hr = hourOf(), a = s.ghT; s.ghT = hr; if (!run || L.done || L.endWait) return; const post = wvPost(s, L), at = Math.abs(h.x - post) < 140 && Math.abs(h.y - (s.sy + 4)) < 14; if (!at) return;
  if (a != null && hr > a && hr - a < .5) L.gh = (L.gh || 0) + hr - a; if (L.gh >= WV.hrs) { if (!wvRush(s)) lvEnd(o, true); return; }   // 時間到：手上那幾隻打完才收工
  if (!s.farm) { wvLure(s, now, post); return; } if (now < (s.nextLure || 0)) return;   // 麥田：那一層本來在晃的怪，每隔 2.5～6 秒有一隻被麥田吸引過來
  const idle = s.mobs.filter(m => !m.kt && !m.fl && m.fi != null && !m.go && !(m.born && now - m.born < 900)).sort((p, q) => Math.abs(p.x - post) - Math.abs(q.x - post)); if (!idle.length) return; const m = idle[chance(.7) ? 0 : Math.min(1, idle.length - 1)]; m.go = 1; m.lureT = now; s.nextLure = now + rand(2500, 6000) / gm; }
// 護送：篷車走到定點來一波；走出上一區換區（map.js scnTick 叫，篷車位置算好之後）
function wvCart(s, h, o, now, gm, run){ const L = o.lv; if (!L.w2 || !s.cart || s.back || L.done || L.endWait) return; const G = wvLegs(o), cx = s.cart[0];
  if (wvRush(s)) return; L.wf = 0; if (!run || elHold() || (typeof otMealPh === 'function' && otMealPh(h))) return;
  if (G.length > 1 && s.z === G[0] && cx > ZONES[G[0]].rect0[2]) { wvNext(s, o, G[1], now); return; }
  if (L.w3) { if (Math.abs(h.x - (cx + 42)) < 130 && Math.abs(h.y - (s.sy + 4)) < 14) wvLure(s, now, cx + 22); return; }   // 1/2：只有本來就在附近 90 格內的會衝過來，不另外多生
  const k = L.wn || 0, f = (cx + 42 - s.R[0]) / Math.max(1, s.R[2] - 14 - s.R[0]); if (k >= WV.at.length || f < WV.at[k] || Math.abs(h.x - (cx + 42)) > 130 || Math.abs(h.y - (s.sy + 4)) > 14) return;
  wvSend(s, o, now, WV.sz[k], cx + 22, Math.min(s.R[2] - 8, cx + 210)); L.wn = k + 1; }
// 出門時先走去哪（main.js 叫）：跨區的護送先走到篷車等他的地方
function wvGo(o){ if (!wvOk(o) || scnType(o) !== 'escort' || (o.cell || 0)) return null; const G = wvLegs(o), L = o.lv; return [L && L.cx != null ? L.cx + 42 : ZONES[G[0]].rect0[0] + 108, WY1 - 3]; }
