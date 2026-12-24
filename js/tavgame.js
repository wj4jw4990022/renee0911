// §I2-9　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tavgame.js：酒館兩個小遊戲「推杯子」「端盤子賽跑」的規則（方絢 12/24「兩個都做，輪流出現」；事件順序表：酒館小遊戲（方絢 12/24））
//   這個檔管：數字、什麼時候邀你、你怎麼回、玩完記什麼、隔天說什麼、牆上的木牌。畫面和手感在 tavplay.js
//   不碰錢：贏了輸了都不加不扣；輸了也會更信任你
'use strict';
// ================= 數字都在這裡，要調就調這一格 =================
const TVN = {
  mo:7, gap:1, newMo:2,            // 最早第幾個月（7＝第 8 個月）；學會推杯子後隔幾個月才開端盤子；新勇者來幾個月後才開始邀
  from:17.5, to:20.5, asks:2,      // 傍晚幾點到幾點冒泡泡；你沒看到的話，一個月最多問幾次
  home:21.3,                       // 玩完回到家是幾點
  easy:2,                          // 連輸幾次，下次放寬
  cup:{
    n:5, need:3,                   // 一場幾杯、接到幾杯算贏
    x0:27, end:98,                // 他推杯子的位置、吧台盡頭（格）
    dec:95,                        // 杯子滑的時候慢下來多快：越大停得越急
    smin:.16, smax:2.3, reach:86, pow:.8,   // 手指滑多快（每千分之一秒幾點）→ 推多遠（格）；reach＝滑到 smax 時推多遠
    zone:[13, 10, 9, 8], easyZ:4, calmZ:1.5, tutZ:15,   // 第 1、2、3、4 次以後綠色半寬（格）；連輸後加寬；冷靜謹慎加寬；教學那杯
    seat:[[74], [52, 70, 88], [52, 70, 88], [49, 62, 75, 88]],   // 客人站的位置
    wet:.38, wetW:15,              // 水漬上慢下來剩幾成、水漬多寬
    cat:.4,                        // 第 4 次以後，貓跳上吧台的機會（每杯）
    next:900, nextRash:350,        // 兩杯之間等多久；急躁的人
    push:[13, 5],                  // 最後他推給你那杯：信任低時會衝過頭、信任高時停在手邊（格）
  },
  dish:{
    n:[5, 7, 9, 9], add:3, max:15, foe:[3, 5, 6, 8], easy:2,   // 第 1、2、3、4 次以後他頂幾個；再加一疊加幾個；最多幾個；老葛頂幾個；連輸後兩邊都少幾個
    drop:3, runs:3,                // 掉幾個整疊就倒；最多走幾趟
    len:[170, 200, 200, 200], sp:[11, 13, 14, 14], rash:1.15,   // 一趟多長（格）、每秒走幾格；急躁走比較快
    g:1.7, c:5.2, d:2.1, load:.05, // 盤子自己倒的力氣、你扶的力氣、晃動收得多快；每多一個盤子倒得更快一點
    sway:.42, sta:.25, calm:.75,   // 平常自己晃多大；累或壓力大多晃；冷靜謹慎的人少晃
    hit:{ chair:1.15, cat:1.5, kid:1.75 }, warn:1050, timid:1.25,   // 椅子、貓、小孩撞多大力；「！」提早多久出現；膽小的人碰到貓、小孩晃更多
    ev:[2, 3, 4, 5],               // 一趟有幾次干擾
    slow:.62,                      // 干擾來的那一下時間放慢到幾成
  },
};
const TV_N = { cup:'推杯子', dish:'端盤子賽跑' };
// S.tav＝{ tut:{ cup、dish：教過了 }, pl:[牆上的木牌 { n 名字, v 幾個, d 第幾個月, g 第幾代 }], g:這些紀錄是第幾代的,
//   cup／dish:{ n 玩過幾次, ls 連輸幾次, b 最好成績 }, m:這個月玩過或說好了（存月份）, last:上一次玩哪個, c0:第一次玩推杯子的月份, aw 問過的週, ak:[月份, 問了幾次], self:他自己去的結果 }
function tav(){ const T = S.tav || (S.tav = { tut:{}, pl:[] }), h = H(), g = (h && h.gen) || S.gen || 1; if (T.g !== g) { T.g = g; T.cup = { n:0, ls:0, b:0 }; T.dish = { n:0, ls:0, b:0 }; T.last = null; T.self = null; T.h0 = S.day; } return T; }
const tvLv = k => Math.min(3, tav()[k].n);   // 難度：0～3
let TVGO = null, TVAT = 0;   // 只在這個頁面：說好要去了 { k, wk }

// ---------- 什麼時候輪到、輪到哪一個 ----------
const tvTao = () => { const n = npc('tao'); return n && n.alive && !((n.sick || 0) > dk()) ? n : null; };
const tvChen = () => { const n = npc('chen'); return n && n.alive && !((n.sick || 0) > dk()) ? n : null; };
function tvNext(){ const T = tav(); if (!T.tut.cup) return 'cup'; if (!T.tut.dish) return S.day >= (T.c0 ?? S.day) + TVN.gap ? 'dish' : null; return T.last === 'cup' ? 'dish' : 'cup'; }
// 比腕力、把武器打亮都教過了才開始（只有第一代有這兩件；一直沒輪到的，第 12 個月起不等）
const tvTaught = () => { if ((S.gen || 1) !== 1) return true; if (S.day < TVN.mo) return false; const G = g5(); return S.day >= 11 || G.arm != null && !!G.armD && G.up != null; };
function tvDue(h){ const T = tav(); if (!tvTaught() || S.day - (T.h0 ?? S.day) < ((S.gen || 1) === 1 ? 0 : TVN.newMo) || T.m === S.day || T.aw === dk() || wkOf() < 1 || T.ak && T.ak[0] === S.day && T.ak[1] >= TVN.asks) return false;
  if (S.featWk === dk() || S.featHd === dk() || S.clinWk === dk() || S.lfeWk === dk()) return false;   // 這週有新東西：跳過
  if ((S.gen || 1) === 1 && (g5Hold() || g5().arm === dk() || g5().eve === dk())) return false;   // 比腕力、打亮武器那些先
  return !!tvNext() && !!tvTao() && !!tvChen() && !(h.date && h.date.day === dk()) && !S.agOut && !g5Nite(h) && !famGrief(h) && !(h.bedDays > 0) && h.hp > .4; }
function tvAsk(h){ const hr = hourOf(); if (hr < TVN.from || hr >= TVN.to || S.bq || S.q || !tvDue(h) || g5LzBusy() || popBusy() || typeof tutCur !== 'undefined' && !!tutCur || !g5Tav(() => g5Home(h, TVN.from))) return;
  const k = tvNext(), T = tav(); T.aw = dk(); T.ak = T.ak && T.ak[0] === S.day ? [S.day, T.ak[1] + 1] : [S.day, 1];
  S.bq = { q:{ key:'tavgo', text:g5H(k === 'cup' ? `${tvTao().name}忙不過來，要不要一起去幫忙？` : '今晚酒館比端盤子，我想參加！'), opts:[k === 'cup' ? '走，一起' : '走，我幫你', '你自己去', '今晚先休息'], data:{ k }, bid:Date.now() + '' + ri(0, 9999) }, hn:h.name, wk:dk(), h0:hr, slot:'pm', seen:0, fade:0 }; bqDraw(); save(); }
QH.tavgo = function(i, d){ const h = H(), T = tav(), k = d && d.k || tvNext() || 'cup'; if (i < 0) return;   // 你沒看到、沒回：不玩也不算輸，改天再問
  if (i === 0) { if (dk() !== T.aw || hourOf() >= 21.9 || !tvTao() || !tvChen()) { say('太晚了，下次再一起去。'); return; } TVGO = { k, wk:dk() }; T.m = S.day; say('走吧！'); return; }
  T.m = S.day; if (i === 2) { say('好，那我早點睡。'); h.lzWant = { day:dk(), k:'sleep' }; if (typeof bqLzSwap === 'function') bqLzSwap({ key:'daily' }); return; }
  tvSelf(h, k); say('好，那我自己去。明天跟你說！'); };
// 你讓他自己去：照他自己的本事比，隔天早上說結果
function tvSelf(h, k){ const T = tav(), p = clamp(.42 + Math.min(.2, h.lv * .006) + (hasT(h, 'calm') || hasT(h, 'careful') ? .1 : 0) - (h.stress > 70 ? .1 : 0), 0, 1), w = chance(p) ? 1 : 0;
  T.self = { k, w, wk:dk(), v:k === 'cup' ? (w ? ri(3, 5) : ri(0, 2)) : w ? ri(7, 9) : ri(4, 9) }; adj('mood', w ? 5 : 1);
  const z = S.lz; if (!(z && z.day === dk() && (z.with || z.bye || z.k === 'boss'))) S.lz = { day:dk(), k:'drink', t0:hourOf(), asked:1, talk:1, g5:1 }; }
const TV_NUM = ['零', '一', '兩', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五'];
const tvSelfTx = R => R.k === 'cup' ? (R.w ? `昨天推中${R.v === 2 ? '兩' : TV_NUM[R.v]}杯！${(tvTao() || { name:'小莎' }).name}說我可以去上班了。` : R.v ? `昨天只推中${TV_NUM[R.v]}杯……其他的，都在地板上。` : '昨天一杯都沒推中……地板很甜。') : R.w ? `昨天端了${TV_NUM[R.v]}個盤子！大家都在拍桌！` : `昨天端了${TV_NUM[R.v]}個盤子！……後來都摔了。`;

// ---------- 走去酒館 → 整頁 ----------
function tvWalk(h, k){ const W0 = 2300; g5Play({ leg:k === 'cup' ? '去酒館幫忙' : '去酒館比端盤子', mute:/^走吧/, x:VD.tavern, t:VT.tavern || 0, dur:W0, endX:VD.tavern, meT:() => `跟${H().name}去酒館`,
    start(){ soloZero(h); h.withN = (h.withN || 0) + 1; (h.talked = h.talked || {}).with = S.day; S.lz = { day:dk(), k:'drink', t0:hourOf(), asked:1, talk:1, done:1, g5:1 }; },
    end(){ if (offline || !S || H() !== h) return; tvOpen(k); },
    draw(T, p, now, h){ const X = T.x, Y = T.y, q = dlyK(p, 0, 1700), x = X - 54 * (1 - q), f = 1 - dlyK(p, 1750, 2150), mv = p < 1700; T.me = { x:x - 15, y:Y, mv, left:false }; T.hp = { x, y:Y, moving:mv, left:false };
      dlyFade(Math.min(q * 4, f), () => { dlySp(bossP(), x - 15, Y, now, { moving:mv }); dlySp(h, x, Y, now, { moving:mv, expr:'happy' }); }); } }); }
function tvOpen(k){ const h = H(), T = tav(), R = T[k], lv = tvLv(k); if (!TVG.open(k, { h, lv, tut:!T.tut[k], ease:R.ls >= TVN.easy, tao:tvTao(), chen:tvChen(), pl:T.pl, done:r => tvDone(h, k, r) })) { if (!T.tut[k]) T.m = null; } save(); }
// 玩完：r＝{ quit 中途離開, w 贏了沒, v 成績 }
function tvDone(h, k, r){ if (!S || H() !== h) return; const T = tav(), R = T[k], tao = tvTao(), chen = tvChen(), t = (TVN.home - 6) / 24 * DAY_SEC;
  if (r.quit) { if (r.away) return; V.inside = 'home'; V.x = VD.home; V.t = VT.home || 0; say('那下次再一起玩！'); save(); return; }   // 不算輸，也不記成績
  const first = !R.n, best = r.v > R.b; T.tut[k] = 1; if (k === 'cup' && T.c0 == null) T.c0 = S.day; T.last = k; R.n++; R.ls = r.w ? 0 : R.ls + 1; if (best) R.b = r.v;
  adj('mood', r.w ? 8 : 4); adj('trust', r.w ? 3 : 2); adj('stress', -8); if (tao) affAdd('tao', 2);
  if (k === 'dish' && r.w && best) { const p = T.pl.find(x => x.g === T.g && x.n === h.name); if (p) { p.v = r.v; p.d = S.day; } else T.pl.push({ n:h.name, v:r.v, d:S.day, g:T.g }); }
  const cn = chen ? chen.name : '老葛', tn = tao ? tao.name : '小莎', num = TV_NUM[r.v];
  ev('good', TV_N[k], k === 'cup' ? `你跟${h.name}去酒館幫忙，五杯接到${num}杯` : r.w ? `${h.name}端了 ${r.v} 個盤子，贏了${cn}，名字掛上酒館的牆` : r.smash ? `${h.name}的盤子全倒了，你們一起把地板掃乾淨` : `${h.name}端了 ${r.v} 個盤子，這次${cn}比較多`);
  if (first || best) logLife(k === 'cup' ? (first ? `第一次在酒館推杯子，${num}杯停在客人手上。那晚我們都喝了${tn}的果汁` : `在酒館推中了${num}杯，是最好的一次`) : r.smash ? `第一次比端盤子，整疊倒了。全酒館都在笑，我也是` : r.w ? `端著 ${r.v} 個盤子走過整間酒館，名字掛上了牆` : `在酒館端了 ${r.v} 個盤子，沒贏過${cn}`);
  if (S.t < t) S.t = t; V.inside = 'home'; V.x = VD.home; V.t = VT.home || 0; if (S.lz && S.lz.g5) S.lz.done = 1; renderAll(); save(); }

// ---------- 一直看著 ----------
function tvTick(){ if (!S || offline || typeof OFFP !== 'undefined' && OFFP || !H() || S.needPick) return; const h = H(), hr = hourOf();
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) { TVGO = null; return; } if (TVG.on || LFE) return; const T = tav();
  if (TVGO) { if (TVGO.wk !== dk() || hr >= 22.3) { TVGO = null; return; } if (g5Tav(() => g5VilOk(h, true)) && !popBusy() && performance.now() - TVAT > 200) { const k = TVGO.k; TVGO = null; tvWalk(h, k); } return; }
  TVAT = performance.now();
  if (T.self && dk() > T.self.wk) { const R = T.self; if (dk() > R.wk + 2) T.self = null; else if (hr >= 7.5 && hr < 12 && !S.q && !S.bq && h.act !== 'bed' && !heroHidden(h) && !(typeof popHold === 'function' && popHold())) { T.self = null; say(tvSelfTx(R)); ev(R.w ? 'good' : '', TV_N[R.k], `${h.name}自己去酒館${R.k === 'cup' ? `推杯子，推中 ${R.v} 杯` : `端盤子，端了 ${R.v} 個${R.w ? '' : '，後來全摔了'}`}`); save(); } return; }
  if (g5Kid()) tvAsk(h); }
setInterval(() => { try { tvTick(); } catch (e) { if (!scnErr++) console.error(e); } }, 150);
// 離線回來：正在玩的先收掉（不算輸、不記成績）
{ const go = () => { const c0 = catchUp; catchUp = function(base){ try { if (typeof tfWillCatch === 'function' && tfWillCatch(base)) { TVGO = null; if (TVG.on) TVG.close(1); } } catch (e) { console.error(e); } return c0.apply(this, arguments); }; }; if (typeof catchUp === 'function') go(); }

// ---------- 牆上的木牌：平常進酒館也看得到，換了勇者還在 ----------
function tvPlaque(c, x, y, p){ const q = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(x + a, y + b, w, h); }; q(-2, -1, 30, 11, '#3f2631'); q(-1, -2, 28, 13, '#3f2631'); q(0, 0, 26, 9, '#e0a55c'); q(0, 0, 26, 1, '#f7cf8c'); q(0, 8, 26, 1, '#b8783a'); q(1, 1, 1, 1, '#8a5236'); q(24, 1, 1, 1, '#8a5236');
  for (let i = 0; i < 3; i++) { q(3, 6 - i * 2, 7, 1, '#ffffff'); q(4, 7 - i * 2, 5, 1, '#8b9bb4'); } c.fillStyle = '#3f2631'; c.font = '8px Cubic11, sans-serif'; c.textAlign = 'center'; c.fillText(String(p.v), x + 18, y + 8); c.textAlign = 'left'; }
['tavern', 'tmeal'].forEach(k => { const b0 = PIP_DRAW[k]; PIP_DRAW[k] = function(h, now){ const T = S && S.tav, p = T && T.pl && T.pl.length ? T.pl.reduce((a, b) => b.v > a.v ? b : a) : null; if (!p) return b0.apply(this, arguments);
  const t0 = tavBack; tavBack = function(g, np){ t0.apply(this, arguments); if (!np && g === ctx) tvPlaque(ctx, 6, 24, p); }; try { return b0.apply(this, arguments); } finally { tavBack = t0; } }; });
