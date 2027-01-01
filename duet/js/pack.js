// §C1-群 §D4-逃　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · pack.js：成群的怪、會追人、撤退逃跑（方絢 12/31 定案；定案表 專案資料夾 討論/技能和野外怪物_定案表_1231.md，
//   事件順序表 改動日誌/事件順序表_第三批_遇到一群怪到倒下_1231.md，草圖 草圖/第三批_成群的怪和新招式_草圖_1231.png）
// 草原照舊（一隻一隻、不追人）。森林第 1、2 層兩隻一組，不主動，打了才一起還手；森林第 3 層起、荒地以後每一層，三四隻一群，看到他 60 格內就追。
// 怪的位置照「哪一區第幾層」排好（pkPlan），他不在那層時站在原地晃；他走進去就是同一批怪，不換位置。打剩的、正在走回去的記在 S.pk（存檔）。
// 一隻怪 m：{ z, c, gp 第幾群, gk 群裡第幾隻, hx 站的位置, x, y, ph 長相, spd 跑多快, ps 0 站著 1「！」2 追 3「…」4 走回去 5 從畫面外走進來, pt 這個狀態還剩幾秒, ct 追了幾秒, hb 被他打過, pw 咬完停多久, tch 碰得到他 }
// 他身上：h.fl 正在逃 { z, c, x, hit 逃的時候有沒有被打到, nm 最後打他的怪, dr 喝藥停幾秒 }、h.pkf 路上站定打、h.pkRun 今天撤退過（回家路上只跑不打）、h.pkNo 今天不再去的那一層
'use strict';
const PK_SEE = 60, PK_BANG = .6, PK_GIVE = 4, PK_AGAIN = 10, PK_PAUSE = .4, PK_DASH = 1.25, PK_SAFE = 110, PK_REACH = 48;
// 跑多快（他走路 50）：慢、普通、快、很快；沒寫的（蘑菇怪）不追人
const MON_SPD = { 樹樁怪:30, 仙人掌怪:30, 石頭精:30, 石魔像:30, 海星:30, 木乃伊:48, 骷髏礦工:48, 章魚:48, 螃蟹:48, 雪怪:48, 冰晶:48, 惡魔之眼:48, 暗黑法師:48,
  哥布林:60, 毒蜘蛛:60, 沙蟲:60, 魚人:60, 雪球怪:60, 小惡魔:60, 黑騎士:60, 禿鷹:65, 蝙蝠:65, 冰狼:65 };
const pkHost = (z, c) => z === 1 ? c >= 2 : z >= 2;   // 會主動打人的層
const pkY = c => WY1 + c * DH - 5;
// 一群有誰（0 弱 1 普通 2 偏強 3 強敵）
const pkTeam = (z, c) => z === 1 ? [[0, 0], [1, 0], [2, 2, 1], [3, 3, 2]][c] : c === 0 ? [0, 0, 0] : c === 3 ? [3, 3, 3, 2] : [c, c, c - 1];
const pkLo = (z, c) => c ? ZONES[z].rect0[0] + 24 : Math.max(ZONES[z].rect0[0] + 14, safeEnd(z) + PK_SAFE), pkHi = z => ZONES[z].rect0[2] - 14 - (z === 2 || z === 6 ? 56 : 0);
const PK_PLAN = {};
// 每一層站哪裡：入口層從安全區外 110 格排到右邊；下面幾層避開藤蔓上下 60 多格，剛爬下來不會落在怪堆裡
function pkPlan(z, c){ const key = z + '_' + c; if (PK_PLAN[key]) return PK_PLAN[key]; const T = pkTeam(z, c), lo = pkLo(z, c), hi = pkHi(z), wd = (T.length - 1) * 16, C = [];
  const put = (a, b, mx) => { const w = b - a - wd; if (w < -8) return; const n = clamp(Math.floor((w + 70) / 74), 1, mx); for (let i = 0; i < n; i++) C.push(a + wd / 2 + Math.max(0, w) * (n === 1 ? .5 : i / (n - 1))); };
  if (!c) { const vx = VINEX(z, 0), n0 = pkHost(z, 0) ? PK_SEE + 6 : 1e9; put(lo, vx - n0, 3); put(vx + n0, hi, 3); if (!C.length) put(lo, hi, 1); C.splice(0, C.length - 1);   /* §A2-寬：入口那層加寬後還是只有一群，留最右邊、離安全區最遠的 */ }   /* 藤蔓腳下 60 格內不站怪，才不會一落地就被圍；荒地太窄放不下，只站一群在最右邊 */ else { const V = [VINEX(z, c - 1), ...(c < 3 ? [VINEX(z, c)] : [])], a = Math.min(...V) - 70, b = Math.max(...V) + 64; put(lo, a, 3); if (c < 3 && C.length < 3) put(b, hi, 1); }
  if (!C.length) C.push((lo + hi) / 2); if (z === 2 && !c) C[0] = hi - wd / 2;
  const L = []; C.forEach((x, g) => T.forEach((t, k) => { const i = wqTier(z, t), type = lvType(z, i); L.push({ gp:g, gk:k, hx:Math.round(x + (k - (T.length - 1) / 2) * 16), i, type, ph:wqPh(z, type, (g + k) % 2 === 1), spd:MON_SPD[MON2[z][i][0]] || 0 }); }));
  return PK_PLAN[key] = L; }
const pkNew = (z, c, p, o) => Object.assign({ z, c, s:0, gp:p.gp, gk:p.gk, hx:p.hx, x:p.hx, y:pkY(c), ph:p.ph, spd:p.spd, ps:0, pt:0 }, o);
const pkSway = (m, now) => Math.sin(now / 2400 + m.gk * 1.7 + m.gp * 2.3 + m.c + m.z) * 5;

// ---------- 每一層現在的樣子 ----------
let PKP = null, PK_OK = 0, PK_MV = 0, PK_X = null, PKQ = null, PKRD = 0, PK_LATER = [], PK_ON = 0, PK_KN = 0, PK_PF = [], PK_MAIL = null, PK_Q0 = false;   // PKP：他現在在哪一層（有成群的怪的）；PKQ：這次交手打完要做的事；PK_LATER：整群倒光才演的
const pkSt = () => { S.pk = S.pk && S.pk.st ? S.pk : { st:{} }; return S.pk.st; };
const pkLay = (z, c) => pkSt()[z + '_' + c] || null;
const pkOpen = (z, c) => pkSt()[z + '_' + c] = pkLay(z, c) || { z, c, L:pkPlan(z, c).map(p => pkNew(z, c, p)), R:{} };
function pkBoot(){ if (PK_OK === S) return; PK_OK = S; PKP = null; PKQ = null; PK_LATER = []; PK_ON = 0; const h = H();
  Object.values(pkSt()).forEach(q => { q.L.forEach(m => { delete m.atkT; m.tch = 0; m.y = pkY(q.c); }); });   // 存檔裡不留現實時鐘
  mons = mons.filter(m => m.z === 0 || m.amb); if (h && h.target && h.target.gp != null) { h.target = null; h.fighting = false; } }
const PK_ACT = ['hunt', 'home', 'mission', 'idle', 'rest'];
function pkWhere(h){ if (heroHidden(h) || inVil(h) || inCap(h.x) || heroMap(h) !== 'wild' || !(PK_ACT.includes(h.act) || hwOn(h))) return null; const z = routeOf(h.x); if (z < 1 || !zoneOpen(z)) return null;
  const c = layY(h.y); return scnRow(z) === c ? null : { z, c }; }   // 委託正在演的那一層照委託的怪
const pkGround = (h, c) => h.y >= WY0 + c * DH - 2 && h.y <= WY1 + c * DH + 2;   // 站在這層的路面上（手碰到藤蔓就打不到了）
// 這時候怪不理他：打守門、精英、偷襲正在演、勝利畫面、開場演出、騎馬坐車、帶著旅人、第一代第一個月
const pkQuiet = h => !!((h.fighting && gateSolo(h)) || GWIN || gateHm(h) || mons.some(m => m.amb) || (typeof hidClear === 'function' && hidClear()) || h.dlv || h.dlv2 || (h.leg && h.leg.mode !== 'walk') || (typeof FORKFX !== 'undefined' && FORKFX) || (typeof RAID !== 'undefined' && RAID) || h.gateDk === dk() && h.gateHome === dk() || !clinicOn() && (S.gen || 1) === 1);
const pkCh = () => PKP ? mons.filter(m => m.gp != null && (m.ps === 1 || m.ps === 2)) : [];
const pkBusy = () => { if (!S || !S.hero || !PKP) return false; const h = H(); return !!(h.fl || h.pkf || mons.some(m => m.gp != null && (m.ps === 1 || m.ps === 2))); };   // 正在打一群、正在逃：問題、卡片、升級光柱都先等
const pkOwn = h => !!PKP && h.act === 'hunt' && !h.pkPeek && h.zone === PKP.z && (h.cell || 0) === PKP.c && h.gateGo == null;   // 就是來這層打怪的（不是路過）
const pkHold = h => !!(PKP && (h.pkf || (h.fl && h.fl.dr > 0)));   // 路上站定打、停下來喝藥：先不往前走
const pkMul = h => PKP && !h.fl && !h.hw && !h.pkf && !(h.fighting && h.target) && pkCh().length ? PK_DASH : 1;   // 加快衝過去
const pkGap = m => monHalf(zoneMon(m.z)) + 13;
const pkAfter = f => { if (pkBusy()) PK_LATER.push(f); else f(); };
// 整群醒來：看到他（see＝停 0.6 秒冒「！」）、或被他打了（馬上衝）
function pkWake(m, see){ const now = performance.now(); mons.forEach(o => { if (o.gp !== m.gp || o.ps === 1 && see || o.ps === 2 || o.ps === 5) return; if (o.ps === 0) o.x += pkSway(o, now); o.ps = see ? 1 : 2; o.pt = see ? PK_BANG : 0; o.ct = 0; o.bg = .9; o.mMet = 0; }); if (m.ps === 5) { m.ps = 2; m.ct = 0; m.bg = .9; }
  if (see) { const h = H(); if (!h.fl && !h.hw && !offline && BUB.cur && !BUB.cur.pin) BUB.cur = null; pkTut(h); } }
// 第一代第一次被追：停下來教一次（字還沒寫，寫好才會跳）
function pkTut(h){ if (S.pkTut || (S.gen || 1) !== 1) return; const t = l3('tutChase'); if (!t || typeof openPop !== 'function') return; S.pkTut = 1; openPop(`<div class="f16">${esc(t)}</div>`, '怪會追人', '危險'); }
const pkCalm = (m, t) => { m.ps = 3; m.pt = t; m.tch = 0; };
// 他打到的怪（這次交手用）：那一群全部衝過來，被打過的一直追到他離開這一層
function pkMark(fx, m){ if (fx.kill && !fx.hits.length) return; const L = [m, ...fx.hits.map(x => x.m).filter(Boolean)]; L.forEach(o => { if (!o || o.gp == null || !mons.includes(o)) { if (o && o.gp != null) { const q = mons.find(k => k.gp === o.gp); if (q) pkWake(q, 0); } return; } o.hb = 1; if (o.ps !== 2) pkWake(o, 0); }); }
// 打倒：從那一層拿掉，10 秒後整群補回來
function pkDie(m){ const q = pkLay(m.z, m.c); mons = mons.filter(o => o !== m); if (!q) return; q.L = q.L.filter(o => o !== m); q.R[m.gp] = PK_AGAIN; PK_KN++; }
function pkSeen(x, c){ if (heroMap(H()) === 'vil' && !V.look) return false; const y = pkY(c); return Math.abs(x - cam.x) < 180 / cam.z + 18 && Math.abs(y - cam.y) < SH / 2 / cam.z + 20; }
// 補一隻：畫面外直接站好；看得到的地方就從畫面邊走進來，走到定位才會發現人
function pkSpawn(q, p, on, h){ if (!pkSeen(p.hx, q.c) && !(on && Math.abs(p.hx - h.x) < 100)) return pkNew(q.z, q.c, p); const sd = p.hx >= cam.x ? 1 : -1, e = cam.x + sd * (180 / cam.z + 16), R = ZONES[q.z].rect0; if (e < (q.c ? R[0] + 6 : safeEnd(q.z) + 8) || e > R[2] - 4) return null;
  return pkNew(q.z, q.c, p, { x:e, ps:5 }); }

// ---------- 時間過去（main.js 每一刻叫，在他決定往哪走以前） ----------
function pkTick(dt){ if (!S || offline) return; pkBoot(); const h = H(); if (!h) return; const W = pkWhere(h), now = performance.now();
  if ((W && W.z + '_' + W.c) !== (PKP && PKP.z + '_' + PKP.c)) { if (h.target && h.target.gp != null) { h.target = null; h.fighting = false; } mons = mons.filter(m => m.gp == null); PKP = W; if (W) mons.push(...pkOpen(W.z, W.c).L); }
  if (!PKP && h.pkf) h.pkf = 0;
  const sp = PK_X == null ? 0 : Math.abs(h.x - PK_X) / Math.max(dt, .001); PK_X = h.x; PK_MV = PK_MV * .7 + sp * .3;
  const quiet = PK_Q0 = !PKP || pkQuiet(h), reach = !quiet && pkGround(h, PKP.c) && !(PKP.c === 0 && h.x < safeEnd(PKP.z) + 6), stand = !!(PKP && (h.pkf || (pkOwn(h) && h.fighting && h.target))), slow = h.sb && h.sb.on && h.sb.on['冰霜地面'] > 0 ? .5 : 1;
  const st = pkSt(); for (const key in st) { const q = st[key], on = !!PKP && q.z === PKP.z && q.c === PKP.c, lo = q.c ? ZONES[q.z].rect0[0] + 8 : safeEnd(q.z) + 8, hi = ZONES[q.z].rect0[2] - 8;
    if (scnRow(q.z) === q.c) continue;
    if (on) q.L.forEach(m => { if (!mons.includes(m)) mons.push(m); });
    if (on && reach) pkSlots(h, q.L.filter(m => m.ps === 2), stand, lo, hi);
    q.L.slice().forEach(m => { if (m.bg > 0) m.bg -= dt; if (!on && m.ss) sbFoeTick([m], dt); const dx = h.x - m.x, ad = Math.abs(dx), stuck = sbStuck(m);
      if (m.ps === 0) { if (on && reach && pkHost(q.z, q.c) && ad < PK_SEE) pkWake(m, 1); return; }
      if (m.ps === 1) { if (!on || !reach) return pkCalm(m, on ? .6 : PK_GIVE); if ((m.pt -= dt) <= 0) { m.ps = 2; m.ct = 0; } return; }
      if (m.ps === 2) { const lazy = !pkHost(q.z, q.c) && (h.fl || !stand);   /* 不主動的層：他一走就不追 */
        if (!on || !reach || lazy) return pkCalm(m, on ? 1 : PK_GIVE);
        m.tch = 0; if (m.pw > 0) m.pw -= dt; const g = pkGap(m), v = (m.spd || (stand ? 40 : 0)) * slow, tx = stand ? h.x + m.sd * m.sl : h.x - Math.sign(dx || 1) * g, d = tx - m.x;
        if (!stuck && !(m.pw > 0) && Math.abs(d) > .5 && (stand || ad > g)) m.x = clamp(m.x + Math.sign(d) * Math.min(Math.abs(d), v * dt / wideNow() /* §A2-寬 */), lo, hi);
        m.tch = !stuck && (stand ? Math.abs(h.x + m.sd * m.sl - m.x) < 6 && m.sl <= PK_REACH : Math.abs(h.x - m.x) <= g + 4) ? 1 : 0;
        if (m.tch) m.ct = 0; else m.ct = (m.ct || 0) + dt; if (!(m.tch && stand) && typeof m.mAcc === 'number' && m.mAcc > 0) m.mAcc = Math.max(0, m.mAcc - dt / STEP);   /* 站定打的時候由交手那邊算 */
        if (!m.hb && !stand && m.ct > PK_GIVE) return pkCalm(m, 1);
        if (m.tch && !stand) pkTouch(h, m); return; }
      if (m.ps === 3) { if ((m.pt -= dt) <= 0) m.ps = 4; return; }
      if (m.ps === 4 || m.ps === 5) { const to = m.hx + pkSway(m, now), d = to - m.x; if (!stuck) m.x += Math.sign(d) * Math.min(Math.abs(d), (m.ps === 5 ? 48 : Math.max(36, m.spd)) * dt / wideNow() /* §A2-寬 */); if (Math.abs(to - m.x) < 1.5) { m.ps = 0; m.x = m.hx; m.hb = 0; m.mhp = null; m.ss = null; m.mMet = 0; m.pw = 0; } } });
    // 補怪：那一群沒有人在追了才開始算
    const P = pkPlan(q.z, q.c); for (const g in q.R) { const G = q.L.filter(m => m.gp === +g); if (G.some(m => m.ps === 1 || m.ps === 2)) continue; if (q.R[g] > 0) { q.R[g] -= dt; continue; }
      const miss = P.filter(p => p.gp === +g && !G.some(m => m.gk === p.gk)); let left = 0; miss.forEach(p => { const n = pkSpawn(q, p, on, h); if (n) { q.L.push(n); if (on) mons.push(n); } else left++; }); if (!left) delete q.R[g]; }
    if (!on && !Object.keys(q.R).length && q.L.every(m => m.ps === 0)) delete st[key]; }
  pkHero(h, dt, now); darePeekTick(h, dt); dareOut(h); if (h.act === 'hunt' && PKP) h.trD = dk(); }   // trD：今天出過門（第二趟出門前先看藥水夠不夠，gldpot.js）
// 站定打的時候，怪在他左右一隻一隻排開（每隻隔 13 格）；一邊太多就分一隻去另一邊。正在打的那隻排最前面
// §C1-群-邊（方絢 1/1 選「修」）：在路的最邊邊被圍時，那一側站不下的（超出路 lo～hi）改去另一側接著排，一起打他；原本會疊在他身上、整場不咬。手上正在打的那隻，他自己會退開讓出位置，不用換（路上站定打的時候他不動，就一起換）
function pkSlots(h, L, stand, lo, hi){ if (!stand) { L.forEach(m => m.sd = 0); return; } L.forEach(m => { if (!m.sd) m.sd = m.x >= h.x ? 1 : -1; }); const by = s => L.filter(m => m.sd === s).sort((a, b) => (b === h.target) - (a === h.target) || Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
  const fit = (s, m, i) => { const x = h.x + s * (pkGap(m) + 13 * i); return x >= lo - 5 && x <= hi + 5; };   // 5：差 6 格以內就算貼到（下面 m.tch）
  [1, -1].forEach(s => { for (let Q = by(s), i = Q.length - 1; i >= 0; i--) { const m = Q[i]; if (!fit(s, m, i) && (m !== h.target || h.pkf) && fit(-s, m, by(-s).length)) m.sd = -s; } });
  const A = by(1), B = by(-1); if (L.length > 2 && Math.abs(A.length - B.length) > 1) { const F = A.length > B.length ? A : B, m = F[F.length - 1]; if (m !== h.target && fit(-m.sd, m, Math.min(A.length, B.length))) m.sd = -m.sd; }
  [1, -1].forEach(s => by(s).forEach((m, i) => { m.sl = pkGap(m) + 13 * i; })); }
// 他還在走的時候被追上
function pkTouch(h, m){ if (!h.fl && !h.hw && h.pkRun !== dk()) { if (pkOwn(h)) { pkTake(h, m); h.fighting = true; } else { h.pkf = 1; pkTake(h, m); } return; }   // 站定還手
  if (!h.fl && !h.hw) pkFlee(h, m, 1);   // 今天撤退過：不再打，直接跑
  if (m.pw > 0) return; if (!m.mMet) { m.mMet = 1; m.mAcc = 0; } if ((m.mAcc || 0) > 0) return; m.mAcc = monGap(m.z, m.c); pkBite(h, m); }
// §D1-5-6 §D1-5-6-群 換目標時把「衝到了」重新記
function pkTake(h, m){ if (h.target === m) return; if (typeof FGT !== 'undefined') FGT.arrM = null;   /* §D1-5-6-群：換了一隻，「衝到了」重新記 */ const M = monOf(m.z, m); if (m.mhp == null || m.mmax !== M.hp) { m.mhp = M.hp; m.mmax = M.hp; } m.fresh = 0; h.target = m; }
const pkFar = m => RANGED(H()) ? pkGap(m) + rgFar(H()) : pkGap(m), pkReach = (h, m) => Math.abs(h.x - m.x) <= pkFar(m) + 8 && pkGround(h, m.c);

// ---------- 交手（sim.js step 最先叫；回傳 true＝這一下歸這裡管） ----------
function pkStep(h){ if (h && h.pkPeek && !offline && !pkCh().length) return true;   /* 探路的先去看一眼，還不打 */ if (!PKP || offline || PK_Q0) return false; const L = pkCh(); if (h.fl || h.hw) return true; if (h.pkRun === dk() && L.length) { if (L.some(m => m.tch)) pkFlee(h, L.find(m => m.tch), 1); return true; }
  if (!L.length) { if (h.pkf) { h.pkf = 0; h.target = null; h.fighting = false; } return false; }
  const own = pkOwn(h); if (!own && !h.pkf) return true;   // 正在衝過去
  let t = h.target && L.includes(h.target) ? h.target : null; if (!t || !pkReach(h, t)) t = L.slice().sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; pkTake(h, t); if (own) h.fighting = true;
  if (!pkReach(h, t)) return true; pkRound(h, own); return true; }
// 路上打的時候，算傷害、掉東西的地方都以為他在這一層打怪；打完換回來
function pkRound(h, own){ const K = own ? null : { act:h.act, zone:h.zone, cell:h.cell, gWant:h.gWant, gOre:h.gOre }; PKRD = own ? 0 : 1; if (K) { h.act = 'hunt'; h.zone = PKP.z; h.cell = PKP.c; }
  try { huntRound(h); } finally { PKRD = 0; if (K && H() === h && h.act === 'hunt') Object.assign(h, K); if (K) { h.gWant = K.gWant; h.gOre = K.gOre; } }
  const q = PKQ; PKQ = null; if (q && H() === h) q(); }

// ---------- 撐不撐得住：照身邊的怪還能挨幾下（方絢「不要算％數，依照怪物給予的傷來計算」） ----------　§D4-1
const pkOne = (h, s, M) => M.atk / TEMPO * (M.sp === 2 ? .6 : 1) * HUNT_HURT * (1 + MON_CRIT * (MON_CRD - 1)) * (1 - s.df / 100 * (M.fx === 'dark' ? .5 : 1)) * (s.tk || 1) / s.hp;   // 一下掉幾成血
// Ms＝身邊每一隻的數值，第一隻是面前那隻。回傳 T 剩幾成就走、f 面前那隻一下、R 全部各打一輪
function rtHits(h, s, Ms, pots){ const f = pkOne(h, s, Ms[0]), R = Ms.reduce((a, M) => a + pkOne(h, s, M) * M.sp, 0), n = pots == null ? potTot(h) : pots;
  const of = k => k === 'brave' ? f : k === 'hot' ? (h.streak || 0) >= 3 ? f : 2 * f : k === 'proud' ? 2 * f : k === 'rash' || k === 'cheery' || k === 'loyal' ? R : k === 'careful' ? 2 * R : k === 'timid' ? cheerOn(h) ? R + f : 2 * R : R + f;
  const k1 = TRAITS[h.trait] ? h.trait : 'calm'; let T = of(k1); if (TRAITS[h.trait2]) T += (of(h.trait2) - T) * .5; T += n <= 0 ? R : n <= 2 ? f : 0; if (h.stress > 70) T += f;
  return { T:Math.min(T, k1 === 'careful' ? .5 : k1 === 'timid' ? cheerOn(h) ? .5 : .6 : .9), f, R }; }   // 謹慎最早剩五成、膽小最早剩六成
const pkNeed = (h, s) => { const L = pkCh().filter(m => Math.abs(m.x - h.x) < 90).sort((a, b) => (b === h.target) - (a === h.target)); return L.length ? rtHits(h, s, L.map(m => monOf(m.z, m))) : null; };
const PK_KEEP = ['careful', 'timid', 'calm'];   // 留最後一瓶，逃的時候喝
const pkLastPot = h => PK_KEEP.includes(h.trait) && potTot(h) === 1 && !h.fl;
// 40 級救命：騎士神聖守護、僧侶復活，各一個月一次
function pkSaved(h, fx){ const br = h.br, j = h.job || 0; if (br === 'knight' && j >= 4 && h.grdMo !== S.day) { h.grdMo = S.day; h.grdN = 3; h.grdSv = 1; h.hp = .01; sbPush(pkCh()); SKW.mark(fx, '神聖守護'); return 1; }
  if (br === 'priest' && j >= 4 && h.revMo !== S.day) { h.revMo = S.day; h.hp = .3; sbPush(pkCh()); SKW.mark(fx, '復活'); say3('reborn'); return 2; } return 0; }
// 一次交手打完：喝藥、救命、撐不住就走（combat.js huntRound 最後叫）
function pkTail(h, m, fx, s){ const nd = pkNeed(h, s), M = monOf(m.z, m);
  if (nd && h.hp > 0 && h.hp < Math.max(potLine(h), nd.T + nd.f) && potTot(h) > 0 && !pkLastPot(h)) { drinkHp(h); fx.pot = 1; }
  if (h.hp <= 0) { const k = pkSaved(h, fx); if (k === 1) { PKQ = () => pkFlee(h, m, 1); return; } if (!k) { h.hp = 0; PKQ = () => pkDown(h, M.nm); return; } }
  h.pkSw = nd && h.hp < nd.T + nd.f * 1.5 ? 1 : 0;
  if (h.grdSv && !(h.grdN > 0) && h.hp >= .25) h.grdSv = 0;
  if (!nd || h.grdN > 0 || h.hp >= nd.T) { h.rashHit = 0; return; }
  if (hasT(h, 'rash') && !h.rashHit) { h.rashHit = 1; return; }   // 急躁：再打一下才走
  const r = h.rashHit; h.rashHit = 0; PKQ = () => { if (!mons.some(o => o.gp != null && o.ps === 2)) return; pkGo(h, m, fx, r); }; }

// ---------- 撤退、逃跑 ----------　§D4-逃
const pkWhy = (h, z, nm, k) => `在${ZONES[z].n}被${nm}${k === 'heavy' ? '打成重傷' : k === 'light' ? '打傷' : '圍攻'}`;
function pkGo(h, m, fx, rash){ const end = () => pkFlee(h, m); if (h.pkPose !== dk() || !h.pkRun) { h.pkPose = dk(); if (taGo('ret', h, m, fx, { rash }, end)) return; } end(); }   // 性格的撤退動作，演完才跑
function pkFlee(h, m, quick){ if (h.fl || !PKP || H() !== h || h.hw) return; const M = m ? monOf(PKP.z, m) : null; h.fl = { z:PKP.z, c:PKP.c, x:Math.round(h.x), hit:0, nm:M ? M.nm : '怪物', dr:0 }; h.pkRun = dk(); h.pkf = 0; h.pkSw = 0; h.leg = null; h.gSpot = null; h.gWant = 0;
  const T = h.target; if (h.act === 'hunt') { if (typeof huntBanner === 'function') huntBanner(h); goHome(); } h.target = null; h.fighting = false; h.tx = GX; h.ty = GY; if (!quick || !h.fl.esc) pkEsc(h, T || m); }
// 開跑時放一次脫身的招（冷卻好、魔力夠才有）
function pkEsc(h, m){ const K = sbOf(h); h.fl.esc = 1; const n = ['煙霧彈', '冰凍', '冰霜地面', '鐵壁', '影分身'].find(k => sbHas(h, k) && !(K.cd[k] > 0) && (h.mpv ?? maxMp(h)) >= SB[k].mp); if (!n) return; const q = SB[n]; h.mpv = (h.mpv ?? maxMp(h)) - q.mp; K.cd[n] = q.cd; K.ch = null;
  if (n === '冰凍') { const f = pkCh().sort((a, b) => b.spd - a.spd || Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] || m; if (f) sbFoe(f, 'fz', q.t); } else { K.on[n] = q.t; if (n === '影分身') K.sh1 = 0; }
  const t = m || { x:h.x, y:h.y - 4, z:PKP.z }, fx = { t:performance.now(), tg:t, kill:0, hurt:0, hp0:h.hp, hits:[], took:[], heal:0, seg:[], skill:null, rd:1 }; HFX = fx; SKW.turn(fx, { fx:[n], cast:null, hits:[], mp:q.mp, self:0, heal:0, wait:1 }, K, t); }
// 逃的時候、一跛一跛的時候被追上咬一下
function pkBite(h, o){ const s = tempoS(hStats(h)), K = sbOf(h), M = monOf(o.z, o); if (sbHold(h, K, o)) return; const fx = { t:performance.now(), tg:o, kill:0, hurt:0, hp0:h.hp, hits:[], took:[], heal:0, seg:[], skill:null, rd:1 }; o.atkT = fx.t; o.pw = PK_PAUSE;
  for (let i = 0; i < M.sp; i++) { let d0 = M.atk / TEMPO * rand(.8, 1.2) * (M.sp === 2 ? .6 : 1) * HUNT_HURT; const cr = monCrit(M); if (cr) d0 *= MON_CRD; if (h.carefulNext) d0 *= .8;
    const q = sbIn(h, s, K, M, d0, () => h.grdN > 0 && h.grdN--); if (q.eva) { fx.took.push({ eva:1, sha:q.sha }); continue; } if (q.imm) { fx.took.push({ imm:1 }); continue; }
    h.hp -= q.d / s.hp; fx.hurt = 1; fx.took.push({ d:Math.max(1, Math.round(q.d)), blk:q.blk, crit:cr && !q.blk ? 1 : 0 }); if (h.fl) { h.fl.hit = 1; h.fl.nm = M.nm; } }
  HFX = fx; if (h.hp <= 0) { if (pkSaved(h, fx)) return; h.hp = 0; pkDown(h, M.nm); return; }
  if (h.hw && fx.hurt && h.hp < .1 && h.hw.k !== 'heavy') injure('heavy', pkWhy(h, o.z, M.nm, 'heavy')); }   // 輕傷走回來又被打：變重傷
// 每一刻：往回跑、喝藥、甩掉了沒、整群倒光了沒
function pkHero(h, dt, now){ const L = pkCh(), fl = h.fl;
  if (fl) { if (fl.dr > 0) fl.dr -= dt; if (h.act !== 'mission' && !PK_ACT.includes(h.act)) { delete h.fl; return; }
    if (!L.length) { fl.q = (fl.q || 0) + dt; if (fl.q > .25 || !PKP) pkShook(h); }
    else { fl.q = 0; const near = Math.min(...L.map(m => Math.abs(m.x - h.x))); if (!(fl.dr > 0) && h.hp < .35 && potTot(h) > 0 && near > (PK_KEEP.includes(h.trait) ? 45 : 30)) { drinkHp(h); fl.dr = 1; } }   // 拉開距離才喝，喝的時候停 1 秒
    if (h.fl) pkAim(h); }
  if (L.length) { PK_ON = 1; if (PK_MV > 20 && (h.fl || pkMul(h) > 1) && (!PK_PF.length || now - PK_PF[PK_PF.length - 1].t > 170)) PK_PF.push({ x:h.x, y:h.y, t:now }); }
  else if (PK_ON && !h.fl) { PK_ON = 0; h.pkSw = 0; if (h.pkf) { h.pkf = 0; h.target = null; h.fighting = false; } if (PK_KN && !h.hw && !inVil(h)) { const K = sbOf(h); if (K.mis && !h.pkRun) say3('wayMiss', { 方針:SK_WAY[h.skWay || 0] }); K.mis = 0; } PK_KN = 0; const Q = PK_LATER; PK_LATER = []; Q.forEach(f => { try { f(); } catch (e) { console.error(e); } }); } }
const pkAim = h => { if (h.fl && PKP) { h.tx = GX; h.ty = GY; } else if (h.pkPeek && h.act === 'hunt') { [h.tx, h.ty] = darePeekAt(h.pkPeek); h.target = h.pkf ? h.target : null; } };   // 逃的時候目標一直是回村（委託那段會改寫，這裡蓋回去）
// 甩掉了：這時候才知道有沒有受傷（只判一次）。血剩不到一成＝重傷；逃的路上被打到＝輕傷；沒被打到＝沒事
function pkShook(h){ const fl = h.fl; if (!fl) return; delete h.fl; h.pkNo = { d:dk(), z:fl.z, c:fl.c }; const inj = grdInj(h, h.hp < .1 ? 'heavy' : fl.hit ? 'light' : null), o = h.act === 'mission' ? h.mission : null; if (h.trait === 'loyal') PK_MAIL = performance.now();
  const src = { z:fl.z, c:fl.c, x:fl.x }, fk = hmKey(fl.nm); if (fk) src.foe = fk; h.pkSrc = inj === 'heavy' ? src : null;
  if (o && o.lv && !o.lv.done) { const end = () => { if (h.mission === o && !o.lv.done) { lvEnd(o, false, { why:'road', light:inj === 'light' ? 1 : 0, heavy:inj === 'heavy' ? 1 : 0 }); if (o.res) o.res.foe = fl.nm; } }; if (inj === 'light' && taGo(taKind('light'), h, null, null, { inj }, end)) return; end(); return; }
  if (!inj) { if (!say3('fledOk') && !offline && chance(.5)) say(pickS(['呼……甩掉了', '沒追上來，先回去'])); return; }
  if (o) pkHoldMis(h);   // 沒有當場打的委託：先放著，養好再接
  const end = () => injure(inj, pkWhy(h, fl.z, fl.nm, inj)); if (inj === 'light' && taGo(taKind('light'), h, null, null, { inj }, end)) return; end(); }
const pkHoldMis = h => { const { x, y } = h; offMisHold(h); h.x = h.tx = x; h.y = h.ty = y; };   // 委託先放著，人留在原地（offMisHold 會直接擺回村口）
// 倒下：那一群走回原位；在去做委託的路上＝委託失敗
function pkDown(h, nm){ const z = PKP ? PKP.z : Math.max(0, routeOf(h.x)); pkCh().forEach(m => pkCalm(m, 1)); delete h.fl; h.pkf = 0; h.pkSw = 0; h.target = null; h.fighting = false; h.pkSrc = null; const o = h.act === 'mission' ? h.mission : null;
  if (o && o.lv && !o.lv.done) { lvEnd(o, false, { why:'road', nd:1 }); if (o.res) o.res.foe = nm; return; } if (o) pkHoldMis(h); nearDeath(pkWhy(h, z, nm), z); }
// 你叫他撤退、叫他回村、換地方：身邊有怪在追，一樣從撤退動作開始
function pkCmd(h){ if (h.fl) return true; if (!pkCh().length || h.hw || !PKP) return false; const m = h.target && h.target.gp != null ? h.target : pkCh()[0]; pkGo(h, m, null, 1); return true; }
// 謹慎、膽小的：旁邊有會追人的怪就不去採東西、開箱子
const pkShy = (h, x) => ['careful', 'timid'].includes(h.trait) && !!PKP && pkHost(PKP.z, PKP.c) && mons.some(m => m.gp != null && Math.abs(m.x - x) < PK_SEE + 6);
// 這層暫時沒有怪：往另一頭走走，讓新的一群有地方走進來
function pkRoam(h){ if (!PKP || !pkOwn(h)) return; const q = pkLay(PKP.z, PKP.c); h.fighting = false; if (!q || Math.abs(h.tx - h.x) > 8) return; const p = pkPlan(q.z, q.c).find(a => q.R[a.gp] != null && Math.abs(a.hx - h.x) <= 130); if (!p) return; const R = ZONES[q.z].rect0, a = q.c ? R[0] + 30 : safeEnd(q.z) + 20, b = pkHi(q.z); h.tx = Math.abs(a - p.hx) > Math.abs(b - p.hx) ? a : b; h.ty = pkY(q.c) + 4; }

// ---------- 跟委託現場接起來（wildmis.js、map.js） ----------
// 委託開始：這層原本站著的怪全部交給委託
function pkGive(z, c){ const q = pkLay(z, c), now = performance.now(), L = q ? q.L : pkPlan(z, c).map(p => pkNew(z, c, p)); if (q) delete pkSt()[z + '_' + c]; mons = mons.filter(m => !(m.gp != null && m.z === z && m.c === c)); if (PKP && PKP.z === z && PKP.c === c) PKP = null;
  return L.map(m => ({ x:m.x + (m.ps === 0 ? pkSway(m, now) : 0), y:pkY(c), type:monKey('z' + z, m.ph), ph:m.ph, left:m.ph > 3 })); }
// 委託結束：剩下的怪走回這層平常站的位置，缺的 10 秒後補；多出來的慢慢淡掉
function pkBack(z, c, L, now){ const P = pkPlan(z, c), used = new Set(), q = { z, c, L:[], R:{} }; L.forEach(e => { const t = e.type || monKey('z' + z, e.ph), p = P.filter(a => !used.has(a)).sort((a, b) => (b.type === t) - (a.type === t) || Math.abs(a.hx - e.x) - Math.abs(b.hx - e.x))[0]; if (!p || p.type !== t) { mobFade([e], now); return; } used.add(p); q.L.push(pkNew(z, c, p, { x:e.x, ph:e.ph, ps:4 })); });
  P.forEach(p => { if (!used.has(p)) q.R[p.gp] = 1; }); pkSt()[z + '_' + c] = q; if (PKP && PKP.z === z && PKP.c === c) PKP = null; }

// ---------- 畫面 ----------
const PK_DR = (c, a, b, w, q) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, q); };
function pkBang(x, y, k){ x = Math.round(x); y = Math.round(y - (k < .2 ? Math.sin(k / .2 * Math.PI) * 4 : 0)); PK_DR('#3f2631', x - 4, y - 14, 8, 17); PK_DR('#ffd24a', x - 2, y - 12, 4, 8); PK_DR('#ffd24a', x - 2, y - 2, 4, 3); PK_DR('#fff3a0', x - 2, y - 12, 2, 4); }   // 頭上的「！」
function pkDots(x, y, n){ x = Math.round(x); y = Math.round(y); PK_DR('#3f2631', x - 10, y - 9, 20, 8); for (let i = 0; i < n; i++) PK_DR('#fff4d8', x - 8 + i * 6, y - 7, 4, 4); }   // 「…」
// 一層的怪（map.js ambMons 叫；fin＝慢慢出現）
function pkDraw(z, c, now, fin){ const q = pkLay(z, c), h = H(), on = !!PKP && PKP.z === z && PKP.c === c, frz = S.paused || TA || hmOn(), away = on && h.act === 'hunt' && h.target && h.fighting && gateSolo(h) && h.zone === z ? gateAway(h) : null, f0 = Math.floor(now / 240), type = zoneMon(z);
  const L = q ? q.L : pkPlan(z, c).map(p => p.m || (p.m = pkNew(z, c, p)));
  L.forEach(m => { let x = m.x, left = m.wl ?? m.ph > 3, f = (f0 + m.gk + m.gp) % 4, kind = 'idle', dx = 0, a = fin; const y = pkY(c) + 4;
    if (away && away.has(m)) { const to = away.get(m), d = to - m.x; if (!frz && Math.abs(d) > .5) { m.x += clamp(d, -.6, .6); m.ps = 3; m.pt = 1; } x = m.x; left = h.x < m.x; }
    else if (m.ps === 0) { const s = pkSway(m, now); x += s; left = Math.cos(now / 2400 + m.gk * 1.7 + m.gp * 2.3 + c + z) < 0; }
    else if (m.ps < 3) { left = h.x < m.x; if (m.ps === 2 && !m.tch && !sbStuck(m) && !frz) f = Math.floor(now / 100 + m.gk) % 4; }
    else if (m.ps > 3) { left = m.hx < m.x; if (!frz) f = Math.floor(now / 130 + m.gk) % 4; }
    m.wl = left; if (on) { const e = ffMon(m, now, left); if (e) { kind = e.kind; f = e.f; dx = e.dx; } m.mo = m.ps === 2 && m !== h.target ? FGT.off : 0; dx += m.mo;
      const pass = m.ps !== 2 && Math.abs(m.x - h.x) < monHalf(type) + 22 && pkGround(h, c); m.pa = (m.pa ?? 1) + ((pass ? .45 : 1) - (m.pa ?? 1)) * .15; a *= m.pa; }
    if (typeof RAID !== 'undefined' && RAID) a *= crFade({ x, y }); if (a <= 0) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * a; drawMonster(ctx, type, x + dx, Math.round(y), kind, f, false, left, m.ph); ctx.globalAlpha = g;
    const top = y - monH(type) - ffFly(z, m.ph) - 4; if (m.bg > 0) pkBang(x, top, .9 - m.bg); else if (m.ps === 3 && m.pt < 1) pkDots(x, top, 1 + Math.floor((1 - m.pt) * 2.9)); }); }
// 他身上：跑的塵土、快撐不住的汗、忠誠甩掉怪以後寄的信（map.js 畫他之前叫）
function pkMarks(now){ if (!S || offline) return; const h = H(); PK_PF = PK_PF.filter(p => now - p.t < 360); if (!h || heroHidden(h) || heroMap(h) === 'vil') return;
  PK_PF.forEach(p => { const q = now - p.t; taBlit(ctx, taPuff(), p.x, p.y - Math.round(q / 130), 1 - q / 380); });
  const x = Math.round(h.x + FGT.off), y = Math.round(h.y); if (PKP && (h.pkSw || h.fl) && pkCh().length) { const X = x + 9, Y = y - 14 + Math.floor(now / 260) % 3; PK_DR('#3f2631', X - 2, Y - 2, 6, 7); PK_DR('#3f2631', X - 1, Y - 4, 4, 2); PK_DR('#7fd0ff', X, Y, 2, 3); PK_DR('#b9e6ff', X, Y - 2, 2, 2); }
  if (PK_MAIL != null) { const u = (now - PK_MAIL) / 1000; if (u < 0 || u >= 1) PK_MAIL = null; else taBlit(ctx, taMail(), x - (12 + u * u * 36), y - 8 - Math.round(Math.sin(u * 2.2) * 6), u > .8 ? (1 - u) / .2 : 1); } }
