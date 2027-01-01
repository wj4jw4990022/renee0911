// §I2-11　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · stay.js：他在乎你陪他多久（方絢 12/24「可以，舊的 9 句也換掉」「可以，開始做進遊戲」）
//   規劃、事件順序表、草圖：專案資料夾 陪他多久_1224/、改動日誌/。台詞：stay_lines.js
//   時間都用現實時間：離開不到 30 分鐘算同一次；一天從早上 6 點開始；30 分鐘沒碰畫面就不算時間、也不說話
//   ①隔天才問一次「你這次可以待多久？」②說好的時間到了 ③待滿 1 小時 ④滿 2、4、6、8 小時勸休息 ⑤很晚了 ⑥「存檔離開」⑦隔天的招呼
//   不加不扣任何數值；他不說幾天沒來、不說你答應了沒做到、不留人
//   S.cpy = { g, hn, last, day, opens, sit:{ t0, ms, late }, ytd:{ d, ms, late }, hist:[{ e 晚上來, s 只來一下 }], … }；時間記 tNow()，不存 performance.now
'use strict';
const CPY_GAP = 30 * 60000, CPY_MIN = 60000, CPY_SEP = 20 * CPY_MIN, CPY_WAIT = 10 * CPY_MIN, CPY_MAX = 5, CPY_DUE = [15, 30, 90], CPY_REST = [2, 4, 6, 8], CPY_SHORT = 20 * CPY_MIN;
const CPY_V = ['just', 'vain', 'big', 'lazy', 'timid', 'sunny'];
const CPY_OPT = ['一下子，15 分鐘左右', '半小時左右', '一兩個小時', '還不知道'];
// ---------- 時間 ----------
const cpyD = t => new Date(t), cpyDay = t => { const d = cpyD(t); return Math.floor((t - d.getTimezoneOffset() * 60000 - 6 * 3600000) / 864e5); };   // 現實早上 6 點換一天，跟副本票、每日商店一樣（方絢 12/31「全部改成早上 6 點」）
const cpyHr = t => cpyD(t).getHours(), cpyLateH = t => cpyHr(t) >= 23 || cpyHr(t) < 5, cpyEveH = t => cpyHr(t) >= 18 || cpyHr(t) < 5;   // 「很晚了」「晚上來」照舊算到早上 5 點，這次只改換日
let cpyTouch = performance.now(); ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(k => document.addEventListener(k, () => { cpyTouch = performance.now(); }, { capture:true, passive:true }));
// 現在這一次：隔 30 分鐘以上才回來就算新的一次。換新勇者從頭認識你
function cpyRoll(){ const h = H(), now = tNow(); let C = S.cpy;
  if (!C) C = S.cpy = { opens:S.day > 0 ? 1 : 0, last:0, hist:[] };   // 舊存檔：已經玩過了，這次算第二次打開
  if (C.g !== S.gen || C.hn !== h.name) { if (C.g != null) ['ytd', 'askOn', 'askAt', 'asked', 'askD', 'ign', 'askNo', 'gk', 'd9', 'lone'].forEach(k => delete C[k]); C.hist = []; C.g = S.gen; C.hn = h.name; if (C.sit) { C.sit.nw = 1; ['ans', 'due', 'bye', 'hr'].forEach(k => delete C.sit[k]); } C.w = null; }
  if (C.sit && C.last > now + CPY_MIN) C.last = now;   // 裝置時鐘被往回調：不讓時間卡住
  if (C.sit && now - C.last <= CPY_GAP) return C;
  const day = cpyDay(now), o = C.sit;
  if (o) { const d = cpyDay(o.t0); if (!o.nw && o.ms > CPY_MIN) C.hist = C.hist.concat({ e:cpyEveH(o.t0) ? 1 : 0, s:o.ms < CPY_SHORT ? 1 : 0 }).slice(-14);
    if (!o.nw) C.ytd = { d, ms:o.ms + (C.ytd && C.ytd.d === d ? C.ytd.ms : 0), late:o.late || (C.ytd && C.ytd.d === d ? C.ytd.late : 0) || 0 }; }
  const first = C.day !== day; C.day = day; C.opens = Math.min(99, (C.opens || 0) + 1);
  C.sit = { t0:now, ms:0, first:first ? 1 : 0 }; C.last = now;
  if (S.bq && S.bq.q.key === 'stay') { S.bq = null; bqDraw(); } if (S.q && S.q.key === 'stay') { S.q = null; renderReplies(); }   // 上次沒回的那題不帶過來
  C.askOn = first && cpyAskDay(C, day) ? 1 : 0; return C; }
const cpyAskDay = (C, day) => cpyOn() && H().trust >= 35 && !(C.askD != null && day - C.askD < 2) && !(C.askNo != null && day < C.askNo);   // 隔天才問；連續兩次沒理，隔 7 天
// 開始了沒：第一代第 4 個月起、至少第二次打開；換新勇者後相處滿 2 個月
const cpySt = () => !!S && !!S.cpy && !!H() && lifeOk(H()) && ((S.gen || 1) === 1 ? S.day >= 3 && S.cpy.opens >= 2 : S.day - (H().born || 0) >= 2);
const cpyOn = () => cpySt() && pref.care !== 0 && !famGrief(H());
// ---------- 挑台詞 ----------
function cpyLine(k){ const h = H(), L = CPY_L[k][CPY_V[lmV(h)]] || CPY_L[k].just, cold = h.trust < 35, sp = youth(h) ? 'young' : lifeStage(h.age) === '老年' ? 'old' : ''; let A;
  if (cold) A = L.cold || (CPY_L[10][CPY_V[lmV(h)]] || {}).cold;   // 4 小時以上沒有另外寫冷的，用 2 小時那組（沒講幾小時）
  else if (sp && L[sp]) A = L[sp];
  else A = h.trust >= 70 && L.close && chance(.6) ? L.close : L.normal;
  return lmPick(A, 'st' + k); }
// ---------- ⑦ 隔天的招呼（sim.js showSummary）：只換掉那一句。回傳空的＝照原本的說 ----------
function cpyHi(h, hurt, now){ try { const C = cpyRoll(), day = C.day; if (!cpyOn() || !C.sit.first || (C.askOn && !now) || C.hiD === day) return ''; const k0 = lmHiK(h, hurt); if (!['happy', 'normal'].includes(k0) || h.mood < 40) return '';
  const y = C.ytd && C.ytd.d === day - 1 ? C.ytd : null, n = C.hist.length, G = C.gk = C.gk || {}, few = k => G[k] == null || day - G[k] >= 5;   // 習慣那兩句五天內不重複
  const k = y && y.late ? 15 : y && y.ms > CPY_MIN && y.ms < CPY_SHORT ? 16 : n >= 6 && C.hist.filter(x => x.e).length >= n * .6 && few(17) ? 17 : n >= 6 && C.hist.filter(x => x.s).length >= n * .6 && few(18) ? 18 : 0;
  if (!k) return ''; G[k] = day; C.hiD = day; return cpyLine(k); } catch (e) { console.error(e); return ''; } }
// ---------- 動作：打哈欠、轉過來點頭、伸懶腰（草圖 陪他多久_1224/草圖_打哈欠和點頭） ----------
// 每一格：front 臉轉正、nod 頭往下幾格（身體不動）、shut 閉眼、half 瞇眼、mouth 嘴張多大 0～3、tear 眼角的淚、hand 手遮在嘴邊、up 手舉高、sq 往下壓
const CPY_CV = new Map(), CPY_NECK = KEN_OY + 11;   // 下巴下面那一列：上面是頭
FL_AP.mouth = [[5, -4], [3, -6], 1];
const CPY_ACT = {
  yawn:[[0, {}], [120, { front:1, half:1 }], [330, { front:1, half:1, mouth:1, nod:-1 }], [480, { front:1, shut:1, mouth:2, nod:-1, hand:1 }], [640, { front:1, shut:1, mouth:3, nod:-1, hand:1 }], [1350, { front:1, shut:1, mouth:2, hand:1, tear:1 }], [1520, { front:1, shut:1, mouth:1, sq:1, tear:1 }], [1700, { front:1, half:1, sq:1, tear:2 }], [1950, { front:1, shut:1, tear:1 }], [2050, { front:1, half:1 }], [2200, { front:1, shut:1 }], [2300, { front:1 }]],
  nod:[[0, {}], [120, { sq:1 }], [220, { front:1 }], [560, { front:1, shut:1, nod:1 }], [650, { front:1, shut:1, nod:2 }], [930, { front:1, shut:1, nod:1 }], [1010, { front:1 }], [1180, { front:1, nod:1 }], [1290, { front:1 }]],
  up:[[0, {}], [120, { front:1, sq:1 }], [330, { front:1, half:1, hold:1 }], [470, { front:1, shut:1, up:1, nod:-1 }], [1500, { front:1, half:1, up:1 }], [1640, { front:1, sq:1 }], [1800, { front:1 }]],
  joy:[[0, {}], [120, { sq:1 }], [220, { front:1 }]] };
const CPY_LEN = { yawn:2500, nod:1700, up:2000, joy:1900 };
function cpyEyes(cv){ const d = cv.getContext('2d').getImageData(0, 0, KEN_W, KEN_H).data, E = [], EC = (cv.eyes || []).map(c => parseInt(c.slice(1), 16));
  for (let y = KEN_OY + 5; y < CPY_NECK + 2; y++) for (let x = KEN_OX + 3; x < KEN_OX + 13; x++) { const i = (y * KEN_W + x) * 4, c = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; if (d[i + 3] && (c === 0x262b44 || EC.length && x >= KEN_OX + 4 && x < KEN_OX + 12 && y >= KEN_OY + 7 && EC.includes(c))) E.push([x, y]); }
  const xs = [...new Set(E.map(e => e[0]))].sort((a, b) => a - b), y = Math.min(...E.map(e => e[1])); return E.length && xs.length > 1 ? { l:xs[0], r:xs[xs.length - 1], y } : null; }   // 眼睛被頭髮、眼鏡蓋住：不動臉，只動頭和手
function cpyFrame(h, F, armed){ armed = armed && (myWpn(h) || armed === 2) ? armed : false; const bare = kenCanvas(h, 'idle', 0, 'normal', false), full = armed ? kenCanvas(h, 'idle', 0, 'normal', armed) : bare; if (!Object.keys(F).length) return full;
  const key = JSON.stringify(F); let m = CPY_CV.get(full); if (!m) { if (CPY_CV.size > 12) CPY_CV.clear(); CPY_CV.set(full, m = {}); } if (m[key]) return m[key];
  const mk = () => { const c = document.createElement('canvas'); c.width = KEN_W; c.height = KEN_H; return c; }, P = cpyEyes(bare), W = KEN_W;
  // 武器另外拆出來，頭動的時候武器不跟著動；自己補一圈 2 格外框（頭低下去時外框才不會缺一塊）
  const wp = mk(), wg = wp.getContext('2d'); if (armed) { const D = full.getContext('2d').getImageData(0, 0, W, KEN_H).data, B = bare.getContext('2d').getImageData(0, 0, W, KEN_H).data;
    for (let i = 0; i < B.length; i += 4) if (D[i] === B[i] && D[i + 1] === B[i + 1] && D[i + 2] === B[i + 2] && D[i + 3] === B[i + 3] || D[i] === 0x3f && D[i + 1] === 0x26 && D[i + 2] === 0x31) D[i + 3] = 0;
    wg.fillStyle = '#3f2631'; const each = f => { for (let y = 0; y < KEN_H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (D[i + 3]) f(x, y, i); } };
    each((x, y) => { wg.fillRect(x - 2, y - 1, 5, 3); wg.fillRect(x - 1, y - 2, 3, 5); }); each((x, y, i) => { wg.fillStyle = `rgb(${D[i]},${D[i + 1]},${D[i + 2]})`; wg.fillRect(x, y, 1, 1); }); }
  const s = mk(), q = s.getContext('2d'); q.drawImage(bare, 0, 0); const sk = sprLooks(h).skin, dk1 = sprMix(sk, '#b06a50', .5), px = (x, y, w, hh, c) => { q.fillStyle = c; q.fillRect(x, y, w, hh); }, get = (x, y) => { const d = bare.getContext('2d').getImageData(x, y, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
  if (P) { const { l, y } = P; let r = P.r; const ec = get(r, y);
    if (F.front && r - l > 3) { px(r, y, 1, 2, get(r - 1, y)); r--; px(r, y, 1, 2, ec); }
    if (F.shut) [l, r].forEach(x => { const d = x === l ? -1 : 1, up = F.mouth ? 0 : 1; px(x, y, 1, 2, get(x - d, y)); px(x, y + up, 1, 1, '#3f2631'); px(x + d, y + up, 1, 1, '#3f2631'); });   // 打哈欠時眼睛擠在上面，跟嘴巴隔一格
    if (F.half) [l, r].forEach(x => px(x, y, 1, 1, sprMix(sk, '#b06a50', .35)));
    if (F.mouth) { const mx = l + 1, mw = Math.max(1, Math.min(2, r - l - 1)); if (F.mouth > 1) px(l, y + 3, r - l + 1, 1, sk); px(mx, y + 2, mw, 1, '#3f2631'); if (F.mouth === 2) px(mx, y + 3, mw, 1, dk1); if (F.mouth === 3) { px(mx, y + 3, mw, 1, '#b8404a'); px(l, y + 4, r - l + 1, 1, sk); } }   // 張最大：下巴往下掉一格，嘴巴不會跟圍巾黏在一起
    if (F.tear) px(r + 1, y + 2, 1, F.tear, '#5ab0f0'); }
  const o = mk(), k = o.getContext('2d'), n = F.nod || 0, cut = CPY_NECK + (n < 0 ? 2 : 0); k.drawImage(n ? bare : s, 0, CPY_NECK, W, KEN_H - CPY_NECK, 0, CPY_NECK, W, KEN_H - CPY_NECK); k.drawImage(s, 0, 0, W, cut, 0, n, W, cut);
  const arm = F.hand ? 'mouth' : F.up ? 'up' : F.hold ? 'chest' : 0; let out = o; if (arm) out = flArmCv(o, h, armed ? 0 : arm, armed || F.up || F.hold ? arm : 0); if (F.sq) out = flVar(out, null, F.sq, 0, false);   // 拿武器的手不放開，換另一隻
  if (armed) { const z = mk(), v = z.getContext('2d'); v.drawImage(out, 0, 0); v.drawImage(wp, 0, 0); out = z; }
  if (bare.eyes) out.eyes = bare.eyes; try { KEN_TOPS.set(out, kenTop(bare)); } catch (e) {}   // 頭上的泡泡不跟著點頭抖
  return m[key] = out; }
const cpyF = (k, t) => { let F = {}; CPY_ACT[k].forEach(([a, f]) => { if (t >= a) F = f; }); return F; };
let CPA = null, cpyDr = 0, cpySeen = -1e9, cpyIn = 0;   // CPA＝正在演的動作 { k, t0, f 說的話, hn }；cpySeen＝上次畫面上看到他站著或走著
{ const d0 = drawSprite; drawSprite = function(c, h){ if (c !== ctx || !S || h !== S.hero || cpyDr) return d0.apply(this, arguments); cpyDr = 1; try { return d0.apply(this, arguments); } finally { cpyDr = 0; } }; }
{ const k0 = kenCanvas; kenCanvas = function(h, kind, f, expr, armed){ if (!cpyDr || cpyIn || h !== S.hero) return k0.apply(this, arguments); const st = kind === 'idle' || kind === 'walk'; if (cpyDr === 1) { cpyDr = 2; cpySeen = st ? performance.now() : -1e9; }   // 畫這個人的第一張才是他現在的姿勢（後面還有一次是量頭頂高度）
    if (!CPA || !st) return k0.apply(this, arguments); cpyIn = 1; try { return cpyFrame(h, cpyF(CPA.k, performance.now() - CPA.t0), armed); } finally { cpyIn = 0; } }; }
{ const e0 = emoKey; emoKey = function(h, expr, lying){ return CPA && CPA.k === 'joy' && S && h === S.hero && !lying && performance.now() - CPA.t0 > 220 ? 'happy' : e0.apply(this, arguments); }; }
// 做動作的那兩秒他站住（遊戲時間照走）
const cpyStill = () => !offline && (!!CPA || cpyAskStay());
{ const s0 = simulate; simulate = function(){ const h = H(); if (offline || !CPA || !h || h.leg) return s0.apply(this, arguments); const x = h.x, y = h.y, r = s0.apply(this, arguments); if (H() === h && !h.leg && Math.hypot(h.x - x, h.y - y) < 4) { h.x = x; h.y = y; } return r; }; }
const cpyTell = t => { if (t) say(t); };   // 只冒頭上的泡泡，不寫進訊息列
function cpyAct(k, txt, more){ CPA = { k, t0:performance.now(), hn:H().name, txt, more }; if (k === 'nod') { cpyTell(txt); CPA.txt = ''; } }   // 點頭：邊點邊說；伸懶腰、打哈欠：做完才說
function cpyActTick(){ if (!CPA) return; const h = H(), t = performance.now() - CPA.t0, A = CPA; if (!h || h.name !== A.hn || !lifeOk(h) || S.q && S.q.key !== 'stay' || DR) { CPA = null; return; }
  if (t < CPY_LEN[A.k] && !h.fighting) return; CPA = null; if (A.txt) cpyTell(A.txt); if (A.more) cpyTell(A.more); }   // 怪衝過來：動作收掉，話照說
// ---------- 他現在有空嗎 ----------
const cpyBusy = h => (typeof cinWaitPop === 'function' && (cinWaitPop() || !!CIO)) /* §K2-13：打卡卡等著跳、開著的時候，「可以待多久？」先不冒 */ || abBusy(h) || !!S.bq || (tNew() && !!tutCur) /* 過了新手期，一直沒做的教學框不擋（跟 askback.js 一樣） */ || !!(S.tut && S.tut.line) || BUB.cur || BUB.q.length > 0 || h.act === 'bed' || bqSleep(h) || heroHidden(h) || !!CPB || !!CPA || (S.bigQ || []).some(x => x.lw !== dk() /* 你說晚點再談的不算 */) || !!(S.ab && S.ab.def != null);   // 排著等談的大事、離線補問的怪物潮：讓它們先
const cpyShow = () => performance.now() - cpySeen < 300 && !!HERO_SCR && performance.now() - HERO_SCR.at < 300 && HERO_SCR.x > 0 && HERO_SCR.x < cv.width && HERO_SCR.y > 0 && HERO_SCR.y < cv.height;
// 他說一句話：你的角色出門了也照說（在螢幕前面的是你，別的話那時候也照說）；「？」不行，要等你的角色回村子
const cpyNoOut = f => { const o = S.agOut; S.agOut = null; try { return f(); } finally { S.agOut = o; } };
const cpyFree = (h, walk) => !cpyNoOut(() => cpyBusy(h)) && cpyShow() && !(heroMapRaw(h) === 'vil' && (V.inside || V.pk || V.st)) /* 屋裡看不到頭上的泡泡，等他出來 */ && !h.fighting && (walk || !h.leg) && !h.hw && !heroFx(h, performance.now()) && !(h.act === 'hunt' && h.target && Math.hypot(h.target.x - h.x, h.target.y - h.y) < 30);
// ---------- ①「你這次可以待多久？」：頭上冒「？」（bubq.js），點了才問 ----------
BQ_KEYS.push('stay'); BQ_END.stay = 22;
let cpyIdle = 0, cpyScr = 0, cpyAskT = 0, cpyHiTry = null;   // cpyScr：畫面上最後一次有卡片、選單、演出、說話是什麼時候
const cpyAskStay = () => { const b = S && S.bq; return !!b && b.q.key === 'stay' && !b.open && b.slot === 'pm' && !V.exiting && cpyAskT > 0 && performance.now() - cpyAskT < 8000; };   // 冒出來的頭 8 秒他站著等你（早上出門前的等法照 bubq.js）
// 跟酒館小遊戲（tavgame.js）排開：昨晚請客今早要來問欠錢、自己去酒館的結果還沒講、今晚已經有安排（請客、洗碗、套圈圈、說好去酒館）、今天傍晚要邀你去 → 那件先，「？」不冒；已經掛著沒理的，到傍晚 5 點半安靜收掉
const cpyTav = h => typeof CKB !== 'undefined' && (CKB.eve() || CKB.am() || !!(CKB.mid && CKB.mid()) /* §B8 */ || !!CKB.fight(h)) /* §惡-7：今天他有事要說、正在吵架 */ || typeof tvNight === 'function' && (tvNight(h) || !!(h.treat && h.treat.st) || !!(S.tav && S.tav.self && dk() > S.tav.self.wk) || hourOf() >= 12 && hourOf() < TVN.to && g5Kid() && !(typeof tutCur !== 'undefined' && tutCur) /* 教學框還掛著：酒館不會來邀 */ && tvDue(h));
function cpyAsk(h, C){ const k = cpyDay(tNow()); C.askOn = 0; C.askD = k; cpyAskT = performance.now();
  S.bq = { q:{ key:'stay', text:cpyLine(1), opts:CPY_OPT.slice(), data:{}, bid:Date.now() + '' + Math.floor(Math.random() * 1e4) }, hn:h.name, wk:dk(), h0:hourOf(), slot:hourOf() < 12 ? 'am' : 'pm', seen:0, fade:0 };
  S.qN = { d:dk(), n:qUsed() + 1 };   // 這個遊戲週不再問別的小問題
  bqDraw(); save(); }
const cpyIgn = q => { const C = S.cpy; if (!C || !((q.sn || 0) >= 15000)) return;   // 真的掛了一陣子你沒理才算；剛冒出來你就離開的不算
  C.ign = (C.ign || 0) + 1; if (C.ign >= 2) { C.ign = 0; C.askNo = C.askD + 7; } };   // 沒理他：安靜收掉，不寫「沒等到你」
{ const a0 = bqAuto; bqAuto = function(q){ if (q && q.key === 'stay') { cpyIgn(q); return; } return a0.apply(this, arguments); }; }
{ const a0 = ask; ask = function(key){ const b = S && S.bq; if (!offline && b && !b.open && b.q.key === 'stay' && BQ_KEYS.includes(key) && !Q_MINOR.includes(key)) S.bq = null; return a0.apply(this, arguments); }; }   // 別的事（撿到錢包、守夜……）要問：這題先讓開
{ const k0 = bqKeep; bqKeep = function(q){ if (q && q.key === 'stay') return; return k0.apply(this, arguments); }; }
{ const h0 = bqHide; bqHide = function(){ return !!CPB || !!CPA || h0.apply(this, arguments); }; }   // 他正在跟你說這幾句時，「？」先收起來
QH.stay = i => { const C = S.cpy, h = H(); if (h.st) { if (i >= 0) h.st.heard--; else h.st.ignored--; }   /* 不影響他覺得你聽不聽他說話 */ if (i < 0) { cpyIgn({ sn:BQ_MIN }); return; }
  if (!C || !C.sit) return; C.ign = 0; C.sit.ans = i; C.sit.due = i < 3 ? C.sit.ms + CPY_DUE[i] * CPY_MIN : null; say(cpyLine(2 + i)); };
// ---------- ②～⑤ 什麼時候說：撞在一起只說一句（很晚了＞玩很久了＞說好的時間到了＞待滿 1 小時），其他的丟掉 ----------
const cpyNear = d => S.cpy && S.cpy[d] != null && Math.abs(S.day - S.cpy[d]) <= 2;
function cpyList(h, C){ const s = C.sit, now = tNow(), L = [];
  if (cpyLateH(now) && s.ms >= CPY_WAIT && C.lateD !== C.nd) L.push({ k:'late', id:'late', ln:13, a:'yawn' });
  const r = CPY_REST.filter(x => s.ms >= x * 60 * CPY_MIN && !(s.rs || []).includes(x)).pop(); if (r) L.push({ k:'rest', id:'r' + r, r, ln:r < 4 ? 10 : r < 6 ? 11 : 12, a:'up' });
  if (h.trust >= 35 && s.due != null && s.ms >= s.due) L.push({ k:'due', id:'due', ln:6 + s.ans, a:'nod' });
  if (h.trust >= 35 && s.ms >= 60 * CPY_MIN && !s.hr && (s.ans == null || s.ans === 3)) L.push({ k:'hr', id:'hr', ln:9, a:'joy' });
  return L; }
function cpyDrop(C, x){ const s = C.sit; if (x.k === 'late') C.lateD = C.nd; else if (x.k === 'rest') s.rs = CPY_REST.filter(r => r <= x.r); else if (x.k === 'due') s.due = null; else s.hr = 1; if (C.w) delete C.w[x.id]; }
const cpyBye1 = () => cpyOut(H()) ? '要走的話，點我，選「存檔離開」' : '要走的話，點我、按「互動」，選「存檔離開」';
function cpyLines(h, C){ const s = C.sit, L = cpyList(h, C); if (!L.length) { C.w = null; return; } const W = C.w = C.w || {}, sep = C.said != null && tNow() - C.said < CPY_SEP;
  L.forEach(x => { if (W[x.id] == null) W[x.id] = s.ms; if (sep && (x.k === 'late' || x.k === 'rest')) W[x.id] = s.ms; });   // 剛說過話的 20 分鐘不算等
  L.filter(x => x.k !== 'due' && s.ms - W[x.id] > CPY_WAIT).forEach(x => cpyDrop(C, x)); const x = L.find(x => W[x.id] != null); if (!x || sep) return;
  if (x.k !== 'late' && (C.n || 0) >= CPY_MAX) { cpyDrop(C, x); return; } if (x.k === 'hr' && (cpyNear('lone') || (S.bigQ || []).some(b => (b.no ?? b) === 12))) { cpyDrop(C, x); return; }   // 剛說過「很久沒陪他」：不說待好久了
  const walk = s.ms - Math.min(...L.map(y => W[y.id])) > CPY_MIN;   // 先等他站住；等滿 1 分鐘還在趕路，就邊走邊說（不做動作，不然人會滑著走）
  if (!cpyFree(h, walk)) return; L.forEach(y => cpyDrop(C, y)); C.said = tNow(); if (x.k !== 'late') C.n = (C.n || 0) + 1; if (x.k === 'hr') C.d9 = S.day;
  let more = ''; if (x.k === 'due' && !C.tip) { C.tip = 1; more = cpyBye1(); }
  if (h.leg) { cpyTell(cpyLine(x.ln)); cpyTell(more); } else cpyAct(x.a, cpyLine(x.ln), more); save(); }
// 跟「很久沒陪他」錯開（前後兩個遊戲月）
{ const q0 = bigQueue; bigQueue = function(no){ if (no === 12 && !offline && cpyNear('d9')) return; return q0.apply(this, arguments); }; }
{ const o0 = bigOpen; bigOpen = function(no){ if (no === 12 && S && S.cpy) S.cpy.lone = S.day; return o0.apply(this, arguments); }; }
{ const w0 = whyAdd; whyAdd = function(k){ if (k === 'solo' && S && S.cpy) S.cpy.lone = S.day; return w0.apply(this, arguments); }; }
// ---------- 每 1/4 秒看一次 ----------
let cpyAt = performance.now();
function cpyTick(){ const now = performance.now(), dt = Math.min(2000, now - cpyAt); cpyAt = now; if (!S || offline || OFFP || S.needPick || document.hidden) return; const h = H(); if (!h) return;
  cpyActTick(); cpyByeTick(); if (now - cpyTouch > CPY_GAP) return; if (document.getElementById('opCv')) { cpyScr = cpyIdle = now; return; }
  const C = cpyRoll(), s = C.sit, t = tNow(); C.last = t; C.nd = cpyDay(t); if (!CPB) s.ms += dt; if (C.nk !== C.nd) { C.nk = C.nd; C.n = 0; }   // 過了早上 6 點：一天幾句重新數；C.day（這次是哪天打開的）不動，晚上再打開才算當天第一次
  if (cpyLateH(t) && s.ms >= CPY_WAIT) s.late = 1;
  if (S.bq && S.bq.q.key === 'stay') { S.bq.q.sn = S.bq.seen; if (!S.bq.open && hourOf() >= 17.4 && cpyTav(h)) { S.bq = null; bqDraw(); } }
  if (!cpyOn()) return;
  if (cpyAskStay() || CPA) return;
  if (uiOpen() || S.q || DR || BUB.cur || BUB.q.length || document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) cpyScr = now;
  // §A1-4 時間停住：隔天的招呼原本寫在「你不在的這段時間」那張卡裡；那張卡拿掉了，改成當天第一次打開、畫面空下來 6 秒時他頭上說一句，說完才輪到「可以待多久？」
  if (cpyHiTry !== C.day && C.sit.first && C.hiD !== C.day && t - s.t0 <= CPY_WAIT && now - cpyScr >= 6000 && cpyFree(h) && !popHold()) { cpyHiTry = C.day; const hi = cpyHi(h, false, 1); if (hi) { cpyTell(hi); cpyScr = now; return; } }
  if (C.askOn) { const hr = hourOf(), ok = !(cpyHiTry !== C.day && C.sit.first && C.hiD !== C.day) /* 招呼還沒輪到說：問題先不冒 */ && !cpyBusy(h) && !cpyTav(h) && !(typeof defWeek === 'function' && defWeek()) /* §D6-5：怪物潮那週先守村，不問 */ && h.act !== 'strike' /* 在舉牌子，不問 */ && !(S.ab && S.ab.tour) /* 補問的武鬥大會先談 */ && cpyShow() && heroMap(h) === 'vil' /* 早上走去村口的路上也算在村裡 */ && !V.inside && !V.pk && !V.st && V.x != null && !busyAway(h) && !(h.bedDays > 0) && !h.hw && !h.leg && h.trust >= 35 && qUsed() < 1 && hr >= 6.2 && hr < 21 && !cnTourDay() && !bqHide()
      && !(V.exiting && GPM && !GPM.done) && !trkOn() /* §I2-3k */ && !gpMornAsk(h) /* 早上要拿藥水、要跟你要藥水錢：那個先 */ && !(S.byeL || []).length && !(h.ltrDue && hr <= 20.5) /* 有信在等：今天還送得出去就信先 */ && !popHold() && !(S.bqBed || []).length && !S.tourRep;
    if (uiOpen() || S.q || DR || BUB.cur || BUB.q.length || document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) cpyScr = now;   // 空下來 6 秒（剛關掉選單、剛答完題的 6 秒 abBusy 本來就會等）
    if (t - s.t0 > CPY_WAIT) C.askOn = 0; else if (!ok) cpyIdle = now; else if (now - cpyScr >= 6000 && now - cpyIdle >= 1000) { cpyAsk(h, C); return; } }
  cpyLines(h, C); }
setInterval(() => { try { cpyTick(); } catch (e) { console.error(e); } }, 250);
// ---------- ⑥「存檔離開」：選單關掉、時間停住 → 他轉過來說一句、點頭 → 存檔 →「存好了，可以關掉了」 ----------
let CPB = null;   // { t0, card }
const cpyHold = () => !offline && !!CPB;   // main.js uiHold：時間停住；sim.js uiOpen：排著的問題先等
{ const b0 = bigTick; bigTick = function(){ if (CPB) return; return b0.apply(this, arguments); }; }
function cpyBye(){ if (CPB || !S || S.q) { if (S && S.q) toast('先回完這一題'); return; } const h = H(), C = cpyRoll(), s = C.sit; closeTalkMenu(); closeHMenu(); if (typeof sheetT !== 'undefined' && sheetT) closeSheet(); if (V.look) vlkBack(); V.drag = V.pan = null; if (S.bq && S.bq.q.key === 'stay') { S.bq = null; bqDraw(); }   // 要走了，不用再問能待多久
  CPB = { t0:performance.now(), n:0 }; CPA = null; if (s.bye || famGrief(h) || !lifeOk(h) || heroHidden(h) || bqSleep(h) && h.act !== 'bed') { CPB.n = 1; return; }   // 這次說過了、家裡出事、他不在或睡著：直接存檔
  s.bye = 1; const t = cpyLine(14); BUB.q = []; BUB.cur = null; TALKN++; try { if (!h.fighting && h.act !== 'bed' && cpyShow()) { cpyTell(t); CPA = { k:'nod', t0:performance.now(), hn:h.name }; } else cpyTell(t); } finally { TALKN--; } renderFeed(true); }
function cpyByeTick(){ if (!CPB || CPB.card || performance.now() - CPB.t0 < (CPB.n ? 0 : 2200)) return; CPB.card = 1; save();
  const d = document.createElement('div'); d.id = 'cpyb'; d.innerHTML = `<div class="pb cpyc" role="dialog" aria-label="存檔離開"><b>存好了，可以關掉了</b><button class="pb g" id="cpyGo">再待一下</button></div>`; $('app').appendChild(d); { const c = $('chat').getBoundingClientRect(), a = d.getBoundingClientRect(); if (c.height && a.height) d.style.paddingBottom = Math.max(32, Math.min(a.height * .45, a.bottom - c.top + 14) * d.clientHeight / a.height) + 'px'; }   // 排在訊息列上面，不蓋住他剛說的那句
 
  $('cpyGo').onclick = e => { e.stopPropagation(); const n = CPB && CPB.n; cpyByeEnd(); if (!n) cpyTell('好啊'); }; }
function cpyByeEnd(){ CPB = null; const d = document.getElementById('cpyb'); if (d) d.remove(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (CPB) save(); } else if (CPB) cpyByeEnd(); });   // 切走再回來：時間照常接著走（§A1-4 時間停住，不補算；舊註解：離開夠久照離線規則補）
// 按鈕：互動 › 日常最上面一整條；在外面打怪、做委託、紮營、躺床時選單沒有「互動」，直接放在點他的選單裡
{ const t0 = openTalkMenu; openTalkMenu = function(){ const r = t0.apply(this, arguments), g = document.querySelector('#tmenu .tg3'); if (!g || talkPg !== 0 || !cpySt() || talkNb()) return r;
    const b = document.createElement('button'); b.className = 'pb cpyt'; b.innerHTML = `${IC('月亮', 2)}<b>存檔離開</b>`; b.onclick = cpyBye; g.before(b); return r; }; }
const cpyOut = h => cpySt() && !cmdOptions(h).some(x => x[0] === 'talk');
{ const o0 = openCmd; openCmd = function(){ const r = o0.apply(this, arguments), m = $('hmenu'), g = m && m.querySelector('.htag'); if (!g || !cpyOut(H())) return r;   // 放在最下面正中間（位置 openCmd 算好放在 data-sy）
    const b = document.createElement('button'); b.className = 'pb hmb cpyo'; b.style.left = m.dataset.sx + 'px'; b.style.top = m.dataset.sy + 'px'; b.innerHTML = `${IC('月亮', 2)}<b>存檔離開</b>`; b.onclick = e => { e.stopPropagation(); cpyBye(); }; m.appendChild(b); return r; }; }
// 手機通知報平安：真的沒事才說（main.js pushSync 帶給通知）
const cpyFine = () => { const h = S && S.hero; return !!h && lifeOk(h) && h.act !== 'bed' && !(h.bedDays > 0) && !h.hw && h.mood >= 40 && h.stress < 70 && !famGrief(h) && !['private', 'gone'].includes(h.act); };

// ---------- §A1-4 時間停住：舊存檔更新後跳一次的一頁小卡（方絢 12/31「甲」）----------
// 照新功能卡的規矩排隊：那週已經跳過別張就下週；選單、問題、演出、月結卡、教學帶路中先等，畫面空 6 秒才跳。存檔 S.stopT：0 還沒看、1 看過或不用看（main.js stopMig）
let STOP_AT = 0;
function stopCardTick(){ if (!S || S.stopT !== 0 || offline || OFFP || S.needPick) return; const h = H(), now = performance.now(); if (!h || !lifeOk(h)) return; if (document.hidden) { STOP_AT = now; return; }   // 切走再回來：重新等 6 秒，不要一回來就跳
  if (S.q || S.bq /* 頭上掛著問號（可以待多久？）也先等 */ || DR || (typeof LFE !== 'undefined' && LFE) || popHold() || popBusy() || (typeof uiBusy === 'function' && uiBusy()) || (typeof uiOpen === 'function' && uiOpen()) || S.featWk === dk() || S.featHd === dk() /* S.featNew 是整代都開著的開關，不能拿來等（檢查員 12/31） */ || (S.tut && S.tut.on && (S.tut.line || S.tut.fk)) || h.fighting || (typeof dunOn === 'function' && dunOn()) || S.paused || BUB.cur || BUB.q.length || !zgFree(23) /* 共用的「現在可以跳卡嗎」：受傷走回來、東西還在跳、月初留給月結卡、半夜都先等 */ || (typeof CBS !== 'undefined' && CBS) || (typeof TS !== 'undefined' && TS) || (typeof RAID !== 'undefined' && RAID) || (typeof VRAID !== 'undefined' && VRAID) || S.tourShow
    || document.getElementById('opCv') || document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on') || now < 6000) { STOP_AT = now; return; }
  if (now - STOP_AT < 6000) return;
  S.stopT = 1; popMark(); S.featDay = S.featWk = dk(); save();   // 先記再跳：跳到一半重開不會再跳一次
  flipCard(IC('時間', 5), '時間會停住', ['關掉遊戲，時間會停住，\n不會錯過事情。\n受傷、蓋房子這些要等的事，\n要開著遊戲才會過。', '你的體力和副本票\n照現實的時間算，\n關掉遊戲也照樣會補。'], () => { renderAll(); save(); }); }
setInterval(() => { try { stopCardTick(); } catch (e) { console.error(e); } }, 500);
