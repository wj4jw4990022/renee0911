// §I2-10　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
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
  treat:{ from:17.5, till:21.9, gap:6, debt:[100, 300], debtY:[30, 80], sta:15 },   // 今天我請：傍晚幾點演、最晚幾點、隔幾個月才會再一次、欠多少（debtY＝少年的點心錢）、洗兩晚碗少多少體力
};
const TV_N = { cup:'推杯子', dish:'端盤子賽跑', treat:'今天我請', wash:'洗碗' }, TV_SC = { treat:1, wash:1 };   // TV_SC：只看、不用動手的
// S.tav＝{ tut:{ cup、dish：教過了 }, pl:[牆上的木牌 { n 名字, v 幾個, d 第幾個月, g 第幾代 }], g:這些紀錄是第幾代的,
//   go：說好要去了 { k, wk }（存起來，重新整理也記得；真的開始玩才拿掉，去不成就退回，這個月還能再約）
//   cup／dish:{ n 玩過幾次, ls 連輸幾次, b 最好成績 }, m:這個月玩過或說好了（存月份）, last:上一次玩哪個, c0:第一次玩推杯子的月份, aw 問過的週, ak:[月份, 問了幾次], self:他自己去的結果 }
function tav(){ const T = S.tav || (S.tav = { tut:{}, pl:[] }), h = H(), g = (h && h.gen) || S.gen || 1; if (T.g !== g) { T.g = g; T.cup = { n:0, ls:0, b:0 }; T.dish = { n:0, ls:0, b:0 }; T.last = null; T.self = null; T.go = null; T.h0 = S.day; } return T; }
const tvLv = k => Math.min(3, tav()[k].n);   // 難度：0～3
let TVAT = 0;
// 今晚已經有安排了（請客、洗碗、套圈圈、說好去酒館）：每日小事、要不要陪他、比腕力都讓路（grass5.js g5Hold）
const tvNight = h => !!h && !(h.bedDays > 0) && !!(tvBook(h) /* §A3-10-約 */ || h.treat && !h.treat.st && h.treat.wk === dk() || h.wash && h.wash.wk === dk() || h.ring && h.ring.wk === dk() || S.tav && S.tav.go && S.tav.go.wk === dk());
function tvUndo(T){ T.go = null; T.m = null; }   // 說好了卻沒去成：不算這個月玩過

// ---------- 什麼時候輪到、輪到哪一個 ----------
const tvTao = () => { const n = npc('tao'); return n && n.alive && !((n.sick || 0) > dk()) ? n : null; };
const tvChen = () => { const n = npc('chen'); return n && n.alive && !((n.sick || 0) > dk()) ? n : null; };
function tvNext(){ const T = tav(); if (!T.tut.cup) return 'cup'; if (!T.tut.dish) return S.day >= (T.c0 ?? S.day) + TVN.gap ? 'dish' : null; return T.last === 'cup' ? 'dish' : 'cup'; }
// 比腕力、把武器打亮都教過了才開始（只有第一代有這兩件；一直沒輪到的，第 12 個月起不等）
const tvTaught = () => { if ((S.gen || 1) !== 1) return true; if (S.day < TVN.mo) return false; const G = g5(); return S.day >= 11 || G.arm != null && !!G.armD && G.up != null; };
function tvDue(h){ const T = tav(); if (stkOn(h) /* 他在罷工：不邀你去酒館 */ || !tvTaught() || S.day - (T.h0 ?? S.day) < ((S.gen || 1) === 1 ? 0 : TVN.newMo) || T.m === S.day || T.aw === dk() || wkOf() < 1 || T.ak && T.ak[0] === S.day && T.ak[1] >= TVN.asks) return false;
  if (S.featWk === dk() || S.featHd === dk() || S.clinWk === dk() || S.lfeWk === dk()) return false;   // 這週有新東西：跳過
  if ((S.gen || 1) === 1 && (g5Hold() || g5().arm === dk() || g5().eve === dk())) return false;   // 比腕力、打亮武器那些先
  if (typeof CKB !== 'undefined' && CKB.eve() || S.ckEw === dk() || S.vb && S.vb.eve && S.vb.eve.at === dk()) return false;   // §惡-7：今晚他有事要跟你說、這週剛說完；§村-3：今晚要去故事館坐。不邀
  return !!tvNext() && !tvBook(h) && !!tvTao() && !!tvChen() && !(h.date && h.date.day === dk()) && !S.agOut && !g5Nite(h) && !famGrief(h) && !(h.bedDays > 0) && h.hp > .4 && !h.treat && !h.wash && !h.ring && !(h.lzWant && h.lzWant.day === dk() && h.lzWant.k === 'sleep') && !(S.lz && S.lz.day === dk() && (S.lz.bye || S.lz.k === 'sleep')); }
function tvAsk(h){ const hr = hourOf(); if (hr < TVN.from || hr >= TVN.to || S.bq || S.q || !tvDue(h) || g5LzBusy() || popBusy() || typeof tutCur !== 'undefined' && !!tutCur || !g5Tav(() => g5Home(h, TVN.from))) return;
  const k = tvNext(), T = tav(); T.aw = dk(); T.ak = T.ak && T.ak[0] === S.day ? [S.day, T.ak[1] + 1] : [S.day, 1];
  S.bq = { q:{ key:'tavgo', text:g5H(k === 'cup' ? `${tvTao().name}忙不過來，要不要一起去幫忙？` : '今晚酒館比端盤子，我想參加！'), opts:[k === 'cup' ? '走，一起' : '走，我幫你', '你自己去', '今晚先休息'], data:{ k }, bid:Date.now() + '' + ri(0, 9999) }, hn:h.name, wk:dk(), h0:hr, slot:'pm', seen:0, fade:0 }; bqDraw(); save(); }
QH.tavgo = function(i, d){ const h = H(), T = tav(), k = d && d.k || tvNext() || 'cup'; if (i < 0) return;   // 你沒看到、沒回：不玩也不算輸，改天再問
  if (i === 0) { if (dk() !== T.aw || hourOf() >= 21.9 || !tvTao() || !tvChen()) { say('太晚了，下次再一起去。'); return; } T.go = { k, wk:dk() }; T.m = S.day; save(); say('走吧！'); return; }
  T.m = S.day; if (i === 2) { say('好，那我早點睡。'); h.lzWant = { day:dk(), k:'sleep' }; if (typeof bqLzSwap === 'function') bqLzSwap({ key:'daily' }); return; }
  tvSelf(h, k); say('好，那我自己去。明天跟你說！'); };
// 你讓他自己去：照他自己的本事比，隔天早上說結果
function tvSelf(h, k){ const T = tav(), p = clamp(.42 + Math.min(.2, h.lv * .006) + (hasT(h, 'calm') || hasT(h, 'careful') ? .1 : 0) - (h.stress > 70 ? .1 : 0), 0, 1), w = chance(p) ? 1 : 0;
  T.self = { k, w, wk:dk(), v:k === 'cup' ? (w ? ri(3, 5) : ri(0, 2)) : w ? ri(7, 9) : ri(4, 9) }; T.last = k;   // 心情等隔天說結果時才加，不先洩漏輸贏
  const z = S.lz; if (!(z && z.day === dk() && (z.with || z.bye || z.k === 'boss'))) S.lz = { day:dk(), k:'drink', t0:hourOf(), asked:1, talk:1, g5:1 }; }
const TV_NUM = ['零', '一', '兩', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五'];
const tvSelfTx = R => R.k === 'cup' ? (R.w ? `昨天推中${R.v === 2 ? '兩' : TV_NUM[R.v]}杯！${(tvTao() || { name:'小莎' }).name}說我可以去上班了。` : R.v ? `昨天只推中${TV_NUM[R.v]}杯……其他的，都在地板上。` : '昨天一杯都沒推中……地板很甜。') : R.w ? `昨天端了${TV_NUM[R.v]}個盤子！大家都在拍桌！` : `昨天端了${TV_NUM[R.v]}個盤子！……後來都摔了。`;

// ---------- 走去酒館 → 整頁 ----------
function tvWalk(h, k){ const W0 = 2300; g5Play({ leg:k === 'cup' ? '去酒館幫忙' : '去酒館比端盤子', mute:/^…*走吧/, x:VD.tavern, t:VT.tavern || 0, dur:W0, endX:VD.tavern, meT:() => `跟${H().name}去酒館`,
    start(){ soloZero(h); h.withN = (h.withN || 0) + 1; (h.talked = h.talked || {}).with = S.day; S.lz = { day:dk(), k:'drink', t0:hourOf(), asked:1, talk:1, done:1, g5:1 }; },
    end(){ if (offline || !S || H() !== h) return; tvOpen(k); },
    draw(T, p, now, h){ const X = T.x, Y = T.y, q = dlyK(p, 0, 1700), x = X - 54 * (1 - q), f = 1 - dlyK(p, 1750, 2150), mv = p < 1700; T.me = { x:x - 15, y:Y, mv, left:false }; T.hp = { x, y:Y, moving:mv, left:false };
      dlyFade(Math.min(q * 4, f), () => { dlySp(bossP(), x - 15, Y, now, { moving:mv }); dlySp(h, x, Y, now, { moving:mv, expr:'happy' }); }); } }); }
function tvOpen(k){ const h = H(), T = tav(), R = T[k], lv = tvLv(k); if (!TVG.open(k, { h, lv, tut:!T.tut[k], ease:R.ls >= TVN.easy, tao:tvTao(), chen:tvChen(), pl:T.pl, done:r => tvDone(h, k, r) })) tvUndo(T); save(); }
// 玩完：r＝{ quit 中途離開, w 贏了沒, v 成績 }
function tvDone(h, k, r){ if (!S || H() !== h) return; const T = tav(), R = T[k], tao = tvTao(), chen = tvChen(), t = (TVN.home - 6) / 24 * DAY_SEC;
  if (r.quit) { if (r.away) { tvUndo(T); return; } T.go = null; V.inside = 'home'; V.x = VD.home; V.t = VT.home || 0; say('那下次再一起玩！'); save(); return; }   // 不算輸，也不記成績
  T.go = null; const first = !R.n, best = r.v > R.b; T.tut[k] = 1; if (k === 'cup' && T.c0 == null) T.c0 = S.day; T.last = k; R.n++; R.ls = r.w ? 0 : R.ls + 1; if (best) R.b = r.v;
  adj('mood', r.w ? 8 : 4); adj('trust', r.w ? 3 : 2); adj('stress', -8); if (tao) affAdd('tao', 2);
  if (k === 'dish' && r.w && best) { const p = T.pl.find(x => x.g === T.g && x.n === h.name); if (p) { p.v = r.v; p.d = S.day; } else T.pl.push({ n:h.name, v:r.v, d:S.day, g:T.g }); }
  const cn = chen ? chen.name : '老葛', tn = tao ? tao.name : '小莎', num = TV_NUM[r.v];
  ev('good', TV_N[k], k === 'cup' ? `你跟${h.name}去酒館幫忙，五杯接到${num}杯` : r.w ? `${h.name}端了 ${r.v} 個盤子，贏了${cn}，名字掛上酒館的牆` : r.smash ? `${h.name}的盤子全倒了，你們一起把地板掃乾淨` : `${h.name}端了 ${r.v} 個盤子，這次${cn}比較多`);
  if (first || best) logLife(k === 'cup' ? (first ? `第一次在酒館推杯子，${num}杯停在客人手上。那晚我們都喝了${tn}的果汁` : `在酒館推中了${num}杯，是最好的一次`) : r.smash ? `第一次比端盤子，整疊倒了。全酒館都在笑，我也是` : r.w ? `端著 ${r.v} 個盤子走過整間酒館，名字掛上了牆` : `在酒館端了 ${r.v} 個盤子，沒贏過${cn}`);
  if (S.t < t) S.t = t; V.inside = 'home'; V.x = VD.home; V.t = VT.home || 0; if (S.lz && S.lz.g5) S.lz.done = 1; renderAll(); save(); }

// ---------- 今天我請：心情差 → 晚上請全酒館 → 隔天早上來找你 → 自己想辦法的話洗兩晚的碗（方絢 12/24 順序表） ----------
// h.treat＝{ wk 哪一週, st:0 還沒請／1 請完了等早上 }；h.wash＝{ wk }
const treatOk = h => S.day >= 2 /* 前兩個月不出 */ && !(typeof CKB !== 'undefined' && CKB.fight(h)) /* §惡-7：跟伴侶吵架那陣子有自己的演出 */ && !h.treat && !h.wash && !h.ring && !h.debt && !(S.tav && S.tav.go) && !(h.date && h.date.day === dk()) && !g5LzBusy() && S.day - (h.treatD ?? -99) >= TVN.treat.gap;
function treatStart(h){ h.treat = { wk:dk(), st:0 }; h.treatD = S.day; setAct('rest'); if (offline) { treatPay(h); treatAsk(h); } }
function treatPay(h){ const g0 = Math.round(h.wallet || 0), y = youth(h), D = y ? TVN.treat.debtY : TVN.treat.debt; if (!h.treat || h.treat.st) return; h.treat.st = 1; tav().aw = dk(); h.wallet = 0; h.debt = ri(D[0], D[1]); adj('stress', -15); adj('mood', -5); ev('warn', '今天我請', `${h.name}請${y ? '朋友吃點心' : '全酒館吃飯'}，花光了 ${fmt(g0)} 金，還差 ${h.debt} 金`); logLife(y ? '心情很差的晚上，請了一大群朋友吃點心' : '心情很差的晚上，請了全酒館吃飯'); }
function treatAsk(h){ h.treat = null; ask('debt', youth(h) ? '老闆……我欠小莎點心錢。我只是不想一個人吃點心。' : '老闆……我欠小莎錢。我只是不想一個人吃飯。', [`我幫你還（${h.debt} 金）`, '自己想辦法', '從薪酬裡扣'], {}); }
function washPay(h){ h.wash = null; tav().aw = dk();   // aw：這週不再邀去酒館（一晚一件）
  h.sta = Math.max(0, (h.sta ?? 60) - TVN.treat.sta); ev('', '洗碗', `${h.name}這週在酒館洗了兩晚的碗，欠的錢還清了`); logLife('在酒館洗了兩晚的碗還債'); }
function treatShow(h, k, end){ const W0 = 2300; g5Play({ leg:'去酒館', x:VD.tavern, t:VT.tavern || 0, dur:W0, endX:VD.tavern, start(){ soloZero(h); S.lz = { day:dk(), k:'drink', t0:hourOf(), asked:1, talk:1, done:1, g5:1 }; },
    end(){ if (offline || !S || H() !== h || !h[k]) return; const fin = () => { if (!S || H() !== h || !h[k]) return; end(h); const t = (TVN.home - 6) / 24 * DAY_SEC; if (S.t < t) S.t = t; V.inside = 'home'; V.x = VD.home; V.t = VT.home || 0; renderAll(); save(); }; if (!TVG.open(k, { h, lv:0, tao:tvTao(), chen:tvChen(), done:r => { if (!r.away) fin(); } })) fin(); },
    draw(T, p, now, h){ const X = T.x, Y = T.y, q = dlyK(p, 0, 1700), x = X - 54 * (1 - q), f = 1 - dlyK(p, 1750, 2150), mv = p < 1700; T.hp = { x, y:Y, moving:mv, left:false }; dlyFade(Math.min(q * 4, f), () => dlySp(h, x, Y, now, { moving:mv, expr:'sad' })); } }); }
// 那晚一直輪不到演（大事等著談、他還沒回村、你不在）：下一週再演，最多延兩次。照樣算錢卻沒演，會變成他明明在逛街、紀錄寫他在請客
function tvLater(O){ if ((O.n || 0) >= 2) return false; O.n = (O.n || 0) + 1; O.wk = dk() + 1; return true; }
function treatTick(h, hr){ const C = TVN.treat, k = h.treat ? 'treat' : 'wash', O = h[k];
  if (k === 'treat' && O.st) { if (dk() > O.wk && hr >= 7.5 && !S.q && !S.bq && !popBusy() /* 剛答完別題：隔 6 秒 */ && !heroHidden(h) && !(typeof popHold === 'function' && popHold())) { treatAsk(h); save(); } return; }
  if (h.bedDays > 0) { if (k === 'treat') h.treat = null; else O.wk = dk(); return; }   // 躺在診所：客不請了；碗等好了再洗
  if (dk() < O.wk) return;
  if (k === 'treat' && (g5LzBusy() || h.date && h.date.day === dk())) { h.treat = null; save(); return; }   // 你陪著他：不是一個人吃飯，就不請了
  const end = k === 'treat' ? treatPay : washPay, late = dk() > O.wk || dk() === O.wk && hr >= C.till;
  if (k === 'wash' && h.date && h.date.day === dk() && hr < C.till) { if (tvLater(O)) save(); return; }   // 今晚約好了：碗改天洗
  if (late) { if (!tvLater(O)) { if (k === 'treat') h.treat = null; else washPay(h); } save(); return; }   // 延兩次還是輪不到：客就不請了；碗算他自己洗完了
  if (hr < C.from || hr >= 21 || S.q || S.bq || !tvTao() || g5LzBusy() || popBusy() || typeof tutCur !== 'undefined' && !!tutCur || !g5Tav(() => g5Home(h, C.from))) return; treatShow(h, k, end); }

// ---------- 一直看著 ----------
function tvTick(){ if (!S || offline || typeof OFFP !== 'undefined' && OFFP || !H() || S.needPick) return; const h = H(), hr = hourOf();
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) { if (S.tav) S.tav.go = null; return; } if (TVG.on || LFE) return; if (typeof cpyHold === 'function' && cpyHold()) return;   /* 「存檔離開」停著：什麼都先不開 */ const T = tav();
  if (T.go) { if (T.go.wk !== dk() || hr >= 22.3 || h.bedDays > 0) { if (T.go.wk === dk() && !(h.bedDays > 0)) say('太晚了，下次再一起去。'); tvUndo(T); save(); return; } if (g5Tav(() => g5VilOk(h, true)) && !popBusy() && performance.now() - TVAT > 200) { tvWalk(h, T.go.k); TVAT = performance.now() + 3000; } return; }
  TVAT = performance.now();
  if (T.self && dk() > T.self.wk) { const R = T.self; if (dk() > R.wk + 2) T.self = null; else if (hr >= 7.5 && hr < 12 && !S.q && !S.bq && !popBusy() && h.act !== 'bed' && !heroHidden(h) && !(typeof popHold === 'function' && popHold())) { T.self = null; adj('mood', R.w ? 5 : 1); say(tvSelfTx(R)); ev(R.w ? 'good' : '', TV_N[R.k], `${h.name}自己去酒館${R.k === 'cup' ? `推杯子，推中 ${R.v} 杯` : `端盤子，端了 ${R.v} 個${R.w ? '' : '，後來全摔了'}`}`); save(); return; } }
  if (h.treat || h.wash) { treatTick(h, hr); return; }
  if (h.ring) { ringTick(h, hr); return; }   // 少年套圈圈（youth.js）
  if (g5Kid()) tvAsk(h); }
setInterval(() => { try { tvTick(); } catch (e) { if (!scnErr++) console.error(e); } }, 150);
// 離線回來：正在玩的先收掉（不算輸、不記成績）
{ const go = () => { const c0 = catchUp; catchUp = function(base){ try { if (typeof tfWillCatch === 'function' && tfWillCatch(base)) { if (TVG.on) TVG.close(1); if (S.tav && S.tav.go) tvUndo(S.tav); } } catch (e) { console.error(e); } return c0.apply(this, arguments); }; }; if (typeof catchUp === 'function') go(); }

// ---------- 牆上的木牌：平常進酒館也看得到，換了勇者還在 ----------
function tvPlaque(c, x, y, p){ const q = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(x + a, y + b, w, h); }; q(-2, -1, 30, 11, '#3f2631'); q(-1, -2, 28, 13, '#3f2631'); q(0, 0, 26, 9, '#e0a55c'); q(0, 0, 26, 1, '#f7cf8c'); q(0, 8, 26, 1, '#b8783a'); q(1, 1, 1, 1, '#8a5236'); q(24, 1, 1, 1, '#8a5236');
  for (let i = 0; i < 3; i++) { q(3, 6 - i * 2, 7, 1, '#ffffff'); q(4, 7 - i * 2, 5, 1, '#8b9bb4'); } c.fillStyle = '#3f2631'; c.font = '8px Cubic11, sans-serif'; c.textAlign = 'center'; c.fillText(String(p.v), x + 18, y + 8); c.textAlign = 'left'; }
function tvPlqIn(){ const T = S && S.tav, p = T && T.pl && T.pl.length ? T.pl.reduce((a, b) => b.v > a.v ? b : a) : null; if (p) tvPlaque(ctx, 9, 35, p); }   // 平常那間酒館的牆被架子、窗戶佔滿了，掛在吧台前面那塊木板上（map.js、grass5.js 畫完吧台就叫）

// ---------- 台詞的四種說法：你的（熱血、溫柔、冷酷、呆滯）、他的（正經、傲嬌、大嗓門、懶散） ----------
meV({
  '走，一起':['走！一起去！我來倒最滿的！', '走吧，一起去～小莎一定很忙。', '走。早點忙完早點回來。', '……走，一起……要帶杯子嗎……'],
  '走，我幫你':['走！我幫你！今天一定贏！', '走吧，我幫你扶著，別緊張喔。', '走。摔破要賠。', '……走，我幫你……盤子要頂在頭上嗎……'],
  '你自己去':['你自己去！贏了回來說！', '你自己去吧～明天說給我聽喔。', '你去。我有帳要算。', '……你自己去……我先坐一下……'],
  '今晚先休息':['今晚先休息！養足力氣下次再比！', '今晚先休息吧，你也累了。', '今晚休息。', '……今晚先休息……我也是……'],
});
hsV({
  '我今天一定要贏！':['我今天一定要贏。我早上多吃了一碗，為了這件事。', '今天我一定要贏！……你、你不准放水喔。', '今天一定要贏！！贏了有肉！！', '……今天要贏。贏了就可以坐著吃。', '我今天要贏……說出來了，現在收不回去了。', '今天一定贏！我已經先替我的手臂辦好慶功會了。'],
  '有、有點重……':['有點重……我現在說話，是為了讓自己不要注意手。', '才、才不重……你手怎麼這麼有力啦！', '好重！！我肚子還餓著！！', '……好重。可以少頂幾個嗎……', '有點重……不過撐得住，在抖的是我的手，不是我。', '有點重耶……上面那幾層好像偷偷約了親戚來。'],
  '再加一疊！我還可以！':['請再加一疊。我還可以，桌子我就不知道了。', '再加一疊！我還可以！……你先把手移開，倒了會砸到。', '再加一疊！！通通拿來！！', '……再加一疊吧。反正都站著了。', '再、再加一疊……我還可以，倒了也只會倒向我這邊。', '再加一疊！它們越高，我越想跟最上面的打招呼。'],
  '都是那隻貓。':['剛才是那隻貓。牠從左邊走過去，我有看牠一眼。', '都是那隻貓害的！……下來啦你，有沒有嚇到？', '都是那隻貓！！牠還在笑！！', '……都是那隻貓。牠想叫我休息。', '都是那隻貓……牠突然跳上來，我以為是什麼東西。', '都是那隻貓。牠在旁邊當裁判，還偏心。'],
  '都是那張椅子。':['是那張椅子。它有四隻腳，但只有三隻在工作。', '都是那張椅子啦！……你換一張坐，那張會搖。', '都是那張椅子！！差一點就吃到肉了！！', '……都是那張椅子。早知道就坐上去。', '都是那張椅子，它嘎了一聲，我、我以為它要倒。', '都是那張椅子，它先笑出聲的，我只是跟著。'],
  '下次我一定贏！':['下次我一定會贏。輸的原因有三個，我今晚一個一個改。', '下次一定贏你！……所、所以一定要有下次喔。', '下次我一定贏！！先吃飽再說！！', '……下次會贏。下次再說。', '下次……下次我一定贏。你可以先不要告訴別人嗎？', '下次我一定贏！今天先練習怎麼輸得很好看。'],
  '贏來的燉肉，比較好吃！':['贏來的燉肉比較好吃。……哈。明明是同一鍋。', '贏來的就是比較好吃！……多的這塊給你，我飽了啦。', '贏來的燉肉！！好好吃！！還有嗎！！', '……贏來的燉肉，真的比較好吃。', '贏來的燉肉比較好吃……是我贏的嗎？真的是我嗎？', '贏來的燉肉比較好吃，每一口都在幫我鼓掌。'],
  '哈哈，下次我再推準一點！':['……哈，下次我會推準一點。剛才它往左偏了兩指。', '下次我再推準一點！……你剛剛偷笑了對不對？', '哈哈！！下次再推準一點！！地板也喝飽了！！', '哈哈……下次推輕一點好了，也比較省力。', '哈哈……下次推準一點。我剛剛一直不敢太用力。', '哈哈，下次推準一點！剛剛杯子自己跑去旅行了。'],
  '走吧！':['走吧。我的鞋帶已經綁好等著了。', '走吧走吧！……我早就準備好了，等你開口而已。', '走吧！！聞到肉的味道了！！', '……走吧。慢慢走就好。', '走吧……路上要是暗暗的，我走前面幫你看路。', '走吧！我的腳已經先到酒館了，我們去追它。'],
  '好，那我早點睡。':['好的，我早點睡。現在就去，已經在走了。', '好啦，早點睡就早點睡。……你也是喔，不准熬夜。', '好！！吃完宵夜就睡！！', '……好。這個決定很好。', '好，那我早點睡。燈要留一盞……一小盞就好。', '好，那我早點睡！夢裡再跟你比一場，我先熱身。'],
  '好，那我自己去。明天跟你說！':['好，那我自己去。明天我會從出門開始，全部跟你說。', '好嘛，我自己去。……明天要聽我講喔，全部。', '好！！我自己去！！明天講給你聽！！', '……好，我自己去。明天再說。', '好，那我自己去。退路我都想好了，明天跟你說。', '好，那我自己去！明天跟你說，我會把好笑的部分留著。'],
  '那下次再一起玩！':['那下次再一起玩。請問「下次」我可以先寫在本子上嗎？', '那下次再一起玩！……先說好了，不准忘記。', '下次再一起玩！！', '……那下次再玩。回家躺著。', '那下次再一起玩……我會偷偷先練習，不跟你說。', '那下次再一起玩！今天的比分，我先寄放在你那邊。'],
  '這杯是給你的。今天辛苦了。':['這杯是你的。今天辛苦了。我算過，你站得比我還久。', '這杯給你啦。……今天看你都沒停過，辛苦了。', '這杯給你！！倒最滿的！！辛苦了！！', '……這杯給你。喝完再回去吧。', '這杯給你……我端過來一路都沒灑，今天辛苦了。', '這杯給你！今天辛苦了，杯子說它專程來慰勞你。'],
  '套中了！我留了一顆給你。':['套中了。一共三顆，我留了一顆給你，是最圓的。', '套中了！……這顆給你，多的啦，多的。', '套中了！！好大一包！！留了一顆給你！！', '……套中了。這顆給你。', '套、套中了？真的嗎……這顆留給你，我先擦過了。', '套中了！這顆留給你，我宣布今天是套圈紀念日。'],
  '沒套中。可是攤子老闆送我一顆糖！':['沒有套中。攤子老闆送我一顆糖，我道謝了，也敬了禮。', '沒套中啦！攤子老闆送我一顆糖。……一人一半，張嘴。', '沒套中！！可是有一顆糖！！賺到了！！', '……沒套中。不過有糖，算了。', '沒套中……可是攤子老闆給我糖，我看起來很可憐嗎？', '沒套中，可是賺到一顆糖。輸的人才有，划算吧。'],
  '贏了！':['贏了。……哈。請讓我再看一眼桌面，確認一下。', '贏了！……你有看到吧？有吧？', '贏了！！', '……贏了。', '贏了？是在說我嗎……手還在抖，你沒讓我吧？', '贏了！嘿嘿嘿嘿，再來一次，這次換左手。'],
});
