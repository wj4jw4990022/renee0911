// §D1-5-4 §B4-3-戰　決鬥真的打（方絢 12/31「戰鬥要跟野外打怪一樣，但決鬥中不使用藥水與加成」；草圖 專案資料夾 改動日誌/草圖_決鬥真的打_1231.png）
// 你排的下戰帖、對手走過來下的決鬥、新秀挑戰：出發那一刻照野外同一套規則（raid.js rdSim，跟委託、闖村同一套）把整場一下一下算完，
//   記下每一下和結果存在這一場上（o.dl）；到了鬥技場照記下來的過程演（頭上血條、傷害數字、招式名、閃擋小字），一邊的血見底就倒下、當場結算。
// 規則：不喝藥水；拿掉暫時的加成（磨刀、舊的保養、夜貓子時段、家人團聚的攻擊、託付、同伴）；裝備、強化、卷軸、等級、招式、永久特點、家人給的血量照算；
//   他自己體力、健康太低的扣減照算，對手的底不含扣減；神聖守護、復活不發動也不用掉；兩邊從滿血開始，打完他真正的血量不變。
// 對手：拿他自己的能力當底。先試打量出「他每秒打多少、每秒挨多少」，再把對手的血和攻擊定成：一樣強時兩邊大約都撐 DLD.T0 秒（＝兩邊的血一起加厚，幾級都各打十幾下），再乘倍數。
// 順序表、方絢定的數字：專案資料夾 改動日誌/1231_決鬥真的打_查到的和做法.md
'use strict';
// 方絢 1/1 定的對手強度（他不含暫時加成的戰力的幾倍；估的、沒算過勝率）：你排的下戰帖、對手走過來、新秀挑戰
const DLD = { my:[.95, 1.05], rv:[.94, 1.04], rk:[.93, 1.03], T0:16, lead:400, tail:1500 };
const dlIs = o => !!o && o.ag === 'arena' && !!(o.duel || o.rookie);
const dlRange = o => o.myDuel ? DLD.my : o.rookie ? DLD.rk : DLD.rv;
// 算能力時先把暫時的加成拿掉；full＝連體力、健康的扣減也不算（對手的底、卡片上的對手戰力用）
function dlStrip(h, full, f){ const b = { sharp:h.sharp, tune:h.tune, reun:h.reun, sta:h.sta, health:h.health, rage:h.sb ? h.sb.rage : 0 }; NIGHT_OFF++;
  try { h.sharp = 0; h.tune = 0; h.reun = null; if (h.sb) h.sb.rage = 0; /* 怒氣從 0 開始 */ if (full) { h.sta = 100; h.health = 100; } return f(); }
  finally { NIGHT_OFF--; h.sharp = b.sharp; h.tune = b.tune; h.reun = b.reun; h.sta = b.sta; h.health = b.health; if (h.sb) h.sb.rage = b.rage; } }
const dlPow = h => dlStrip(h, true, () => power(h));
const dlD = (h, it) => it && it.dm ? Math.round(dlPow(h) * it.dm) : it ? it.D : 0;   // 排程、問號上寫的對手戰力
// 排著的決鬥：定倍數（舊存檔、對手剛下的戰帖、新秀都在這裡補），寫出來的對手戰力跟著他現在的能力走
function dlFixQ(){ const h = S && S.hero && H(); if (!h || !S.queue) return; S.queue.forEach(it => { if (!dlIs(it)) return; if (it.dm == null) { const r = dlRange(it); it.dm = Math.round(rand(r[0], r[1]) * 1000) / 1000; } it.D = dlD(h, it); }); }

// ---------- 出發那一刻：整場算好 ----------
function dlFoe(h, s, hp, atk){ const per = STEP / (1 + s.aspd / 100); let z = 0, best = 1e9; for (let i = 0; i < 7; i++) { const d = Math.abs(monSec(i, 0) - per); if (d < best) { best = d; z = i; } }   // 對手出手的快慢：挑最接近他自己的
  return { z, nm:'', hp, max:hp, atk, df:clamp(s.df / 100, 0, .8), ev:clamp(s.eva / 100, 0, .6), sp:1, ud:0, fx:'', el:0, t:0, i:0 }; }
function dlRun(h, s, F){ const dry = FS_DRY; FS_DRY = { g:1, r:1 };   // 神聖守護、復活：當成用過了，不發動、也不會真的用掉
  try { return rdSim(h, s, [[F]], 1, 0, 0, { mp:maxMp(h) }); } finally { FS_DRY = dry; } }
// 試打：量他每秒打多少、每秒挨掉幾成血（s0＝不含體力、健康扣減的能力；大會 tourduel.js 也用這個）
function dlProbe(h, s0){ const T0 = DLD.T0, A0 = s0.hp * TEMPO * .0004, N = 36; let out = 0, inn = 0, tt = 0;
  for (let k = 0; k < N; k++) { const r = dlRun(h, s0, dlFoe(h, s0, s0.atk * 60, A0)); tt += Math.max(1, Math.min(T0, r.end || T0)); /* 試打的對手血不用太厚（打到倒就停，省得每場白算到 150 秒），照實際打了幾秒算 */ r.ev.forEach(e => { if (e.t > T0) return; if (e.k === 'h') out += e.d || 0; else if (e.k === 'm') { inn += e.d || 0; out += e.ref || 0; } }); }
  const dps = out / tt, loss = inn / s0.hp / tt; return dps > 0 && loss > 0 ? { dps, loss, A0 } : null; }
function dlMake(h, o){ if (!dlIs(o) || typeof rdSim !== 'function') return false;
  try { if (o.dm == null) { const r = dlRange(o); o.dm = Math.round(rand(r[0], r[1]) * 1000) / 1000; } const m = o.dm, T0 = DLD.T0; o.D = dlD(h, o);
    const res = dlStrip(h, false, () => { const s = hStats(h), s0 = dlStrip(h, true, () => hStats(h)), pr = dlProbe(h, s0); if (!pr) return null; const dps = pr.dps, loss = pr.loss, A0 = pr.A0;   // 量對手用 s0（不含體力、健康的扣減），正式那場他用 s（含扣減）：累著去就真的比較難贏
      const F = dlFoe(h, s0, dps * T0 * m, A0 * m / (T0 * loss)), r = dlRun(h, s, F); return { r, max:F.max }; });
    if (!res) return false; const r = res.r, max = res.max, ev = []; let fh = max, hh = 1;
    r.ev.forEach((e, ei) => { const t = Math.round(e.t * 1000) + DLD.lead, nx = r.ev.slice(ei + 1).find(q => q.k === 'h' || q.k === 'm'), room = nx ? Math.max(0, (nx.t - e.t) * 1000 - 20) : 1e9;   // 連打的後幾下往後排，但不能排到下一筆（對手出手）後面，血條才不會倒著跳
      if (e.k === 'h') { const hs = e.hs && e.hs.length ? e.hs : [], gap = hs.length > 1 ? Math.min(HIT_GAP, 520 / hs.length, room / hs.length) : 0, nm = typeof SKW !== 'undefined' ? SKW.names({ sks:e.sks, skill:e.sk })[0] : null;
        hs.forEach((x, k) => { if (!x.miss) fh = Math.max(0, fh - (x.d || 0)); if (e.kill && k === hs.length - 1) fh = 0; ev.push([t + Math.round(k * gap), 0, Math.round(x.d || 0), x.miss ? 2 : x.cr ? 1 : 0, Math.round(clamp(e.hp != null ? e.hp : hh, 0, 1) * 1000), Math.round(fh / max * 1000)].concat(k === 0 && nm ? [nm] : [])); });
        if (e.hp != null) hh = e.hp; }
      else if (e.k === 'm' && !e.miss) { if (e.ref) fh = Math.max(1, fh - e.ref); if (e.hp != null) hh = e.hp; ev.push([t, 1, Math.round(e.d || 0), e.eva ? 3 : e.blk ? 4 : e.imm ? 5 : e.cr ? 1 : 0, Math.round(clamp(hh, 0, 1) * 1000), Math.round(fh / max * 1000)]); } });
    const win = r.cleared ? 1 : r.nd ? 0 : (hh > fh / max ? 1 : 0), last = ev[ev.length - 1]; if (!last) return false;
    if (win) last[5] = 0; else last[4] = 0;   // 拖到時間到（極少）：照剩的血比例判，輸的那邊當成最後一下被打倒
    o.dl = { m, ev, win, T:last[0] + 400, c:0, to:r.cleared || r.nd ? 0 : 1 }; o.win = win; return true;
  } catch (e) { console.error(e); delete o.dl; return false; } }

// ---------- 鬥技場：照記下來的過程演 ----------
const DL = { fx:[], sk:null, lt:0, key:null, out:null };
const dlOn = h => { const o = h && h.act === 'mission' ? h.mission : null; return o && o.dl && typeof arFight === 'function' && arFight(h) && heroMap(h) === 'vil' && !V.inside && Math.abs(V.x - VD.arena) < 4 && (V.t || 0) === (VT.arena || 0) ? o.dl : null; };   // 人真的走到鬥技場才開演（arFight 對委託不看站的位置）
const dlRunOk = () => G_MUL > 0 && !S.paused && !S.q && !(typeof uiHold === 'function' && uiHold()) && !document.hidden;   // 時鐘有走才演（小卡、選單暫停、泡泡題都算在 G_MUL 裡）
const dlDone = D => D.c >= D.T;
// 這一刻前後的出手，換成鬥技場那套動作要的樣子（arenafx.js arList 的格式）
function dlList(D){ const L = { hit:[], took:[] }, c = D.c; D.ev.forEach((e, i) => { if (Math.abs(e[0] - c) > 1600) return; if (e[1] === 0) { if (e[3] !== 2) L.hit.push({ t:e[0], crit:e[3] === 1, i }); } else L.took.push({ t:e[0], x:{ eva:e[3] === 3, blk:e[3] === 4 || e[3] === 5, crit:e[3] === 1 } }); }); return L; }
{ const a0 = arVil; arVil = function(h, now, am){ const A = a0.apply(this, arguments), D = am && am.kind === 'arena' ? dlOn(h) : null; if (!D) return A;
    const far = RANGED(h), g = far ? 0 : D.c < 170 ? 1 : D.c < 290 ? 1 - ffOut2((D.c - 170) / 120) : dlDone(D) ? ffOut2(ffK(D.c - D.T, 300)) : 0;   // 開打前各退開、第一下前衝上去、打完各退開
    return Object.assign(A, { P:1e12 /* 衝刺線、塵土只在開場那一次 */, c:D.c, solo:false, g, L:dlList(D), off:far ? 0 : 12 - 16 * g, foe:far ? 44 : 36 + 8 * g, reach:far ? 22 : 0 }); }; }
// 時間軸：時鐘有走才往前；記的是「演到第幾毫秒」（存在這一場上，重新整理、切走回來接著演），不記電腦的時間
function dlTick(now){ const h = S && S.hero && H(), D = h && !offline ? dlOn(h) : null; if (!D) { DL.lt = 0; return null; } const o = h.mission;
  if (DL.key !== o) { DL.key = o; DL.fx = []; DL.sk = null; DL.lt = 0; { const p = D.ev.filter(e => e[0] <= D.c).pop(); D.hh = p ? p[4] : 1000; D.fh = p ? p[5] : 1000; } }
  const dt = DL.lt ? Math.min(100, now - DL.lt) : 0; DL.lt = now; const c0 = D.c;
  if (hourOf() >= SLOT.arena[1] - .12 && !D.fin) D.c = Math.max(D.c, D.T + DLD.tail);   // 快 11 點還沒演完（加速、切走很久）：直接到結果
  else if (dlRunOk()) D.c += dt;
  if (D.c > c0) D.ev.forEach((e, i) => { if (e[0] <= c0 || e[0] > D.c) return; D.hh = e[4]; D.fh = e[5]; if (D.c - e[0] > 1200) return;   /* 跳過去的那幾下不補飄字 */
    DL.fx.push({ k:e[1] === 0 ? (e[3] === 2 ? 'miss' : e[3] === 1 ? 'crit' : 'hit') : (e[3] === 3 ? 'eva' : e[3] === 4 ? 'blk' : e[3] === 5 ? 'imm' : e[3] === 1 ? 'tcrit' : 'took'), d:e[2], me:e[1] === 1, dx:i % 2 ? 8 : -6, t0:e[0] }); if (e[6]) DL.sk = { L:[e[6]], t0:e[0] }; });
  DL.fx = DL.fx.filter(f => D.c - f.t0 < HIT_LIFE + 50);
  if (!D.fin && D.c >= D.T + DLD.tail) { D.fin = 1; const rv = typeof arDuelP === 'function' ? arDuelP(h) : null, p = villagePos(h);   // 倒下後當場結算（不等 11 點）；對手自己走出畫面
    if (rv) { const A = arVil(h, now, { kind:'arena', fight:true }); DL.out = { p:rv, x:V.x + A.foe, y:p[1], t:V.t || 0, lie:D.win ? 1 : 0, t0:now }; }
    o.endH = Math.min(hourOf(), SLOT.arena[1]); }
  return D; }
// 血條（世界座標，畫法跟闖村同一個 rdBar）、倒下
{ const d0 = arDrawHero; arDrawHero = function(h, x, y, now, am){ const D = am && am.kind === 'arena' ? dlOn(h) : null; if (!D) return d0.apply(this, arguments);
    if (dlDone(D) && !D.win) { drawSprite(ctx, h, x, y, true, now, { moving:false, left:false, noEmo:true }); }
    else d0.apply(this, arguments);
    if (typeof rdBar === 'function') rdBar(x, y - 30, 18, clamp((D.hh != null ? D.hh : 1000) / 1000, 0, 1), (D.hh != null ? D.hh : 1000) > 400 ? '#6fcf6f' : '#e84537'); }; }
{ const g0 = arenaGuest; arenaGuest = function(now, p, y, g = ctx){ const h = H(), am = arFight(h), D = am && am.kind === 'arena' ? dlOn(h) : null; if (!D) return g0.apply(this, arguments);
    const A = arVil(h, now, am), X = Math.round(V.x + A.foe);
    if (dlDone(D) && D.win) drawSprite(g, p, X, y, true, now, { moving:false, left:true, noEmo:true }); else g0.apply(this, arguments);
    if (g === ctx && typeof rdBar === 'function') rdBar(X, y - 30, 18, clamp((D.fh != null ? D.fh : 1000) / 1000, 0, 1), '#e84537'); }; }
// 傷害數字、招式名、對手名字：夜色蓋完才畫（跟闖村 rdNums 同一套字）
function dlNums(now){ const h = S && S.hero && H(); if (!h || offline) return; const D = dlTick(now); if (!D || !ffShow()) return; const z = cam.z, p = arPos(h), A = arVil(h, now, { kind:'arena', fight:true }), fxW = V.x + A.foe, wy = p[1];
  const SX = wx => 180 + (wx - cam.x) * z, SY = SH / 2 + (wy - cam.y) * z, o = h.mission, rv = arDuelP(h), nm = rv && rv.name ? rv.name : '';
  if (nm) fxText(nm, SX(fxW), SY - 36 * z, '#ffffff', 11, 1);
  const nums = L => L.forEach(f => { const a0 = D.c - f.t0; if (a0 < 0 || a0 > HIT_LIFE) return; const k = a0 / HIT_LIFE, a = fade(k), pz = ffPop(a0), n = Math.max(1, Math.round(f.d || 0)), X = SX(f.me ? p[0] : fxW) + f.dx, Y = SY - (f.me ? 40 : 38) * z - ffOut2(k) * RISE;
    if (f.k === 'miss') dmgText('沒中', X, Y, '#d8d0c0', 14, a); else if (f.k === 'crit') critText(String(n), X, Y - 2, Math.round(32 * pz), a); else if (f.k === 'hit') dmgText(String(n), X, Y, '#ffffff', Math.round(24 * pz), a);
    else if (f.k === 'eva') dmgText('閃！', X, Y, '#f4f0e6', 20, a); else if (f.k === 'imm') dmgText('免傷！', X, Y, '#ffe08a', 20, a); else if (f.k === 'blk') { dmgText('擋！', X - 6, Y, '#a8d8ff', 20, a); dmgText('-' + n, X + 22, Y + 2, '#a8d8ff', 14, a); }
    else if (f.k === 'tcrit') critText('-' + n, X, Y - 2, Math.round(30 * pz), a); else hurtText('-' + n, X, Y, Math.round(24 * pz), a); });
  const s = DL.sk, age = s ? D.c - s.t0 : 1e9; nums(DL.fx);
  if (s && age >= 0 && age <= 1100 && typeof SKF !== 'undefined') { const box = SKF.tag(ctx, s.L, age / 1100, SX(p[0]), SY - 44 * z, 1.3, 360); SKBOX = box; SKBOX_T = performance.now(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; } }
{ const d0 = drawBuyLayer; drawBuyLayer = function(now){ try { dlNums(now); } catch (e) { console.error(e); } return d0.apply(this, arguments); }; }
// 打完：對手爬起來（輸的話）、往右走出畫面，不會憑空消失
{ const m0 = meetDraw; meetDraw = function(now){ m0.apply(this, arguments); const O = DL.out; if (!O) return; if (!S || !S.hero || !H()) { DL.out = null; return; } if (!(G_MUL > 0) || S.paused || S.q) O.t0 += now - (O.lt || now); O.lt = now;   /* 時鐘停著（暫停、問題、小卡）：他也停在原地 */ let a = now - O.t0; const up = O.lie ? 1100 : 500;
    if (H().act === 'mission' && H().mission && H().mission.dl) { O.t0 = now; O.lt = now; return; }   /* 還沒結算（時鐘停著）：鬥技場那邊還在畫他，離場從真的結算那一刻起算 */
    if (offline || a > up + 9000) { DL.out = null; return; } if (heroMap(H()) !== 'vil' || V.inside || (V.t || 0) !== O.t) return;   /* 鏡頭不在這一層：不畫，回來還在走 */
    if (a < up) { drawSprite(ctx, O.p, Math.round(O.x), O.y, !!O.lie, now, { moving:false, left:true, noEmo:true }); return; }
    const x = O.x + (a - up) * MEET_V; if (x > cam.x + 200 / cam.z + 20) { DL.out = null; return; } drawSprite(ctx, O.p, Math.round(x), O.y, false, now, { moving:true, left:false, noEmo:true }); }; }
setInterval(() => { try { if (typeof S !== 'undefined' && S && S.hero) dlFixQ(); } catch (e) { console.error(e); } }, 1000);
