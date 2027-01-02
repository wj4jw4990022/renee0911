// §D6-4 守村看得到柵欄和傭兵【v23.41】（方絢 12/24 選「甲：移到村子大門外打」；草圖在專案資料夾 守村_柵欄和傭兵_1224）
//   怪物潮在村子大門外打：他站定在柵欄前面，怪從右邊一隻一隻走過來。花錢蓋的柵欄、拒馬和請的 2 個傭兵都畫出來；傭兵跟著他出手，只是畫面，不扣怪的血（花的錢算在目標勝率，§D6-2）。
const dfX = () => ENTX() + DF_HX;   // 他站的位置
const DF_HX = 110, DF_WALL = 68, DF_SPK = 60, DF_SW = 85, DF_BOW = 37, DF_GAP = 34;   // 都是離入口多遠：他、柵欄中間、拒馬、劍士、弓手；DF_GAP＝下一隻怪排在前一隻後面多遠
const DFM = [{ seed:'sk-merc-a', name:'', sex:'m', age:36, cls:'warrior', wpn:2, _cloth:'#5a6a7a' }, { seed:'sk-merc-b', name:'', sex:'f', age:29, cls:'archer', wpn:1, _cloth:'#6a4a7a' }];
const dfOn = o => !!(o && o.defW && o.lv && !o.lv.w);
// 花錢準備了什麼：打之前那個月 S.defPrep（只有柵欄，傭兵當天才來）、怪物潮來了 S.defPend.P、打完那一週 S.defEnd
function dfState(){ if (!S) return null; const h = H(), o = h && h.mission && h.mission.defW ? h.mission : null;
  if (S.siege) return { fence:S.siege.P.fence, merc:0, day:1, broke:false };   // §D6-7：在大門外打的時候由 siege.js sgDraw 畫
  if (S.defPend && !o) return (S.defPend.P || {}).fence ? { fence:1, merc:0, day:0, broke:false } : null;   // 他還沒出門（受傷、生病）：只看得到柵欄
  if (S.defPend) { const P = o.prep || S.defPend.P || {}; return { fence:P.fence, merc:o && o.lv && o.lv.done && !o.win && DFB && now0() - DFB.t > 600 ? 0 : P.merc /* 輸了，傭兵退回村子 */, day:1, broke:!!(o && o.lv && o.lv.done && !o.win && DFB && now0() - DFB.t > DFB.d) }; }
  const E = S.defEnd; if (E && dk() <= E.wk) return { fence:E.fence, merc:0, day:1, broke:E.broke, end:1 };
  return S.defPrep && S.defPrep.fence && S.defPrep.pd !== dk() /* 隔天才蓋好 */ ? { fence:1, merc:0, day:0, broke:false } : null; }
const now0 = () => performance.now();
let DFB = null, DFV = null, DFS = null, DFA = null;   // DFB 柵欄被撞破的時間、DFV 柵欄淡入淡出、DFS 傭兵喊話、DFA 傭兵淡入淡出

// ---------- 新畫的圖（akArt 自動描 2 格粗邊） ----------
const DF_C = { l:'#d8a06a', m:'#a8703f', d:'#74472a', w:'#b47c48', e:'#e2c494', r:'#e8dcc0', q:'#c8b890' };
// 一排削尖的木樁、兩道橫木。st＝被撞成什麼樣子：0 好的、1～3 一波比一波破（裂痕、斷的樁變多）、4 倒了（§D6-7）
const dfWall = q => { const st = typeof q === 'number' ? q : q ? 4 : 0; return akArt('dfwall' + st, 53, 22, r => { const C = DF_C, N = 9, BD = [[], [], [5], [3, 5, 6], [1, 3, 4, 5, 6, 8]][st], CR = [[], [2, 5], [1, 3, 6], [1, 4, 7], [0, 7]][st], bad = i => BD.includes(i), Hh = [19, 20, 18, 20, 19, 21, 18, 20, 19];
  for (let i = 0; i < N; i++) { const x = i * 6, h = bad(i) ? 6 + i % 2 * 2 : Hh[i], y = 22 - h;
    if (bad(i)) { r(x, y + 2, 5, h - 2, C.m); r(x, y + 2, 1, h - 2, C.l); r(x, y + 1, 2, 1, C.e); r(x + 3, y, 1, 2, C.e); r(x + 4, y + 2, 1, h - 2, C.d); continue; }
    r(x + 2, y, 1, 1, C.e); r(x + 1, y + 1, 3, 2, C.e); r(x, y + 3, 5, h - 3, C.m); r(x, y + 3, 1, h - 3, C.l); r(x + 4, y + 3, 1, h - 3, C.d); r(x + 2, y + 7 + i % 3 * 2, 1, 3, C.d); if (CR.includes(i)) { [[1, 5], [2, 6], [1, 7], [2, 8], [3, 9], [2, 10]].forEach(([a, b]) => r(x + a, y + b, 1, 1, '#3f2631')); r(x + 3, y + 4, 2, 2, C.e); } }
  let a = -1; for (let i = 0; i <= N; i++) { const ok = i < N && !bad(i); if (ok && a < 0) a = i; if (ok || a < 0) continue;
    const w = (i - a) * 6 - 1; [9, 16].forEach(y => { r(a * 6, y, w, 2, C.w); r(a * 6, y, w, 1, C.l); }); for (let k = a; k < i; k++) { r(k * 6 + 2, 9, 1, 2, C.r); r(k * 6 + 2, 16, 1, 2, C.q); } a = -1; } }); };
// 拒馬：一根橫木、三支往外斜的尖木樁
const dfSpike = () => akArt('dfspike', 30, 18, r => { const C = DF_C;
  [0, 9, 18].forEach(x => { for (let i = 0; i < 18; i++) { const X = x + Math.floor(i * .72), Y = 17 - i, t = i >= 14; r(X, Y, 4, 1, t ? C.e : C.m); r(X, Y, 1, 1, t ? '#fff4dc' : C.l); if (!t) r(X + 3, Y, 1, 1, C.d); } });
  r(1, 9, 28, 4, C.w); r(1, 9, 28, 1, C.l); r(1, 12, 28, 1, C.d); [4, 13, 22].forEach(x => { r(x, 8, 4, 6, C.r); r(x, 10, 4, 1, C.q); r(x, 13, 4, 1, C.q); }); });
const dfPlank = () => akArt('dfplank', 14, 3, r => { r(0, 0, 14, 3, DF_C.w); r(0, 0, 14, 1, DF_C.l); r(4, 0, 1, 3, DF_C.d); });
const dfArrow = () => akArt('dfarrow', 9, 1, r => { r(0, 0, 7, 1, '#bd6c4a'); r(7, 0, 2, 1, '#e6ecf5'); r(0, 0, 2, 1, '#e05a3a'); });

// ---------- 站位（map.js stagePlace、stageMove、stageGoal 遇到怪物潮改走這裡） ----------
function dfPlace(s, h, o, now){ const L = o.lv, X = dfX();
  if (!s.built) { s.R[0] = Math.min(s.R[0], ENTX() + 10); if (L.dir == null) L.dir = 1; L.mx = L.mx || []; s.mobs = []; s.built = 1; DFB = null;   // 原本在草原入口走來走去的怪先淡出，讓位給怪物潮
    try { mobFade(mons.filter(m => m.z === s.z && !m.amb && cellOf(s.z) === (s.c || 0)).map(m => ({ x:m.x, y:m.y, type:zoneMon(s.z), ph:m.ph, left:m.wl ?? m.ph > 3 })), now); } catch (e) {} }
  if (L.done) return; const has = new Set(s.mobs.map(m => m.fi)), up = s.mobs.some(m => m.kt && now < m.kt + 700);
  for (let fi = L.fi; fi < L.q.length; fi++) { if (has.has(fi)) continue; const q = L.q[fi], k = fi - L.fi; if (q.hd && (k || up)) break;   // §D6-2：前面的都倒了，帶頭的才上來
    const x = X + (q.hd ? 125 : 100 + DF_GAP * k);   // 都從畫面外走進來
   
    s.mobs.push({ x, home:x, y:SCN_Y0 + (SCN_Y1 - SCN_Y0) * hash01(o.n + fi) + (s.dy || 0), ph:hash01(o.n + 'p' + fi) * 6, type:stageType(s, q), vx:0, fi, hd:q.hd, born:now }); has.add(fi);
    if (q.hd && !L.hdS) { L.hdS = 1; ev('warn', '防衛戰', `最後一隻是${q.nm}，比前面的都強`); if (((o.prep || {}).merc)) DFS = { t:now + 500, x:'帶頭的來了！' }; } } }
// 正在打的走到他面前，其他的在後面排隊；弓手、法師：還沒射第一下之前怪停在射程，射了才衝過來（跟委託一樣）
function dfMove(s, h, o, now, sdt, run){ const L = o.lv, X = dfX(), gap = scnGap(s), mv = run && !elHold() ? sdt : 0, far = scnRanged(h, o) && scnRgWait(L), near = Math.abs(h.x - X) < 6;
  s.mobs.forEach(m => { if (m.kt || m.fl || m.fi == null) return; const k = Math.max(0, m.fi - L.fi); let w = X + gap + DF_GAP * k, sp = scnRanged(h, o) ? 14 : 30;   /* 走路的快慢調過：一天打得到 65～69 下，跟 §D6-2 量勝率時一樣 */ m.bite = 0;
    if (!near && !k) w += 30;   // 他還沒走到，怪先不貼上來
    else if (!k && far) w = X + gap + rgFar(h); else if (!k && scnRanged(h, o)) sp = RG_RUN; else if (k && scnRanged(h, o)) w += far ? rgFar(h) : 0;
    if (typeof otMealPh === 'function' && otMealPh(h)) w = m.x;
    const dx = w - m.x; m.vx = Math.abs(dx) > .6 ? Math.sign(dx) : 0; if (m.vx) m.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * mv); m.home = m.x; }); }
const dfGoal = (s, h) => h.mission.lv.done ? [h.x, h.y, 0] : [dfX(), s.tg ? s.tg.y + 4 : s.sy + 4, 1];
// 打完：停一下把結果演完才收工（main.js escortHold）。贏＝傭兵高興；輸＝剩下的怪衝過柵欄往村子裡跑，柵欄被撞破
function dfHold(h){ const o = h.mission, L = o && o.lv; if (!dfOn(o) || !L.done || offline) return null; const s = SCN; if (!s || s.off) return null; const now = now0();
  if (L.holdT && L.holdL && now - L.holdL > 300 && now >= L.holdL) { const g = now - L.holdL; L.holdT += g; if (DFB) DFB.t += g; s.mobs.forEach(m => { if (m.fl) m.fl += g; }); }   // 按了暫停、跳出問題：從停下的地方接著演
  L.holdL = now; if (!L.holdT || L.holdT > now) { L.holdT = now; L.holdN = 0; if (!o.win) { const A = s.mobs.filter(m => !m.kt); A.forEach((m, i) => { L.holdN++; m.fl = now + 700 + i * 350; m.fd = -1; m.far = 1; m.born = 0; }); DFB = { t:now, d:1500 }; } }
  if (DFB && !o.win && now - DFB.t > DFB.d && !DFB.hit) { DFB.hit = 1; if (dfState() && dfState().fence) { ffDust(ENTX() + DF_WALL + 9, 139, 18, now, 1.6); ffShake(3, now); SFX('gate_hit', {}); } }
  return now - L.holdT < (o.win ? 1800 : 3000 + 350 * (L.holdN || 0)); }   // 剩幾隻就等幾隻跑完
const dfEnding = h => { const o = h && h.act === 'mission' && h.mission; return !!(o && dfOn(o) && o.lv.done && !offline && SCN && !SCN.off); };   // 打完、還在演結果：時鐘放很慢（main.js slowMul），加速也照正常速度（wild.js defLive）
// 演到一半切走：當場結算，不然離線補算會先照常過日子
document.addEventListener('visibilitychange', () => { if (!document.hidden || !S) return; try { const h = H(); if (dfEnding(h)) resolveMission(); } catch (e) { console.error(e); } });
// 打的時候，大門外草藥田的採集工先躲回村子（wild.js gath）
let DFG = null; const dfGath = z => { if (z) return 1; const D = dfState(), now = now0(); DFG = dfFade(DFG, !(D && D.day && !D.end), now); return dfA(DFG, now); };
// 結算時（events10.js ev10After）記下：柵欄留到這週結束
function dfEnd(o, win){ const P = o.prep || (S.defPend && S.defPend.P) || {}; S.defEnd = P.fence ? { wk:dk(), fence:1, broke:win && !o.sg ? 0 : 1 } : null; }

// ---------- 畫（map.js drawMap 在勇者後面畫） ----------
function dfShadow(x, y, w){ ctx.fillStyle = 'rgba(63,38,49,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, w, 2.4, 0, 0, 7); ctx.fill(); }
const dfFade = (F, on, now) => { if (!F) return { on, t:-1e9 }; if (F.on !== on) { F.on = on; F.t = now - Math.max(0, 500 - (now - F.t)); } return F; }, dfA = (F, now) => { const k = clamp((now - F.t) / 500, 0, 1); return F.on ? k : 1 - k; };
function dfDraw(now, view){ if (view !== 'wild' || !S || offline) return; if (sgLive()) { if (VRAID.out) try { sgDraw(now); } catch (e) { if (!scnErr++) console.error(e); } return; }   /* §D6-7 */ const h = H(), D = dfState(), E = ENTX(), dy = 0; if (!D && !DFV && !DFA) return;
  DFV = dfFade(DFV, !!(D && D.fence), now); DFA = dfFade(DFA, !!(D && D.merc), now); const a = dfA(DFV, now), out = DFA.on || DFA.t < 0 ? -1 : now - DFA.t, am = out < 0 ? dfA(DFA, now) : clamp((2600 - out) / 500, 0, 1) /* 打完：走回村子大門才淡出 */, ga = ctx.globalAlpha;
  if (D && D.fence) DFV.D = { day:D.day, broke:D.broke }; const Q = DFV.D || {};
  const o = h && h.mission && h.mission.defW ? h.mission : null, s = SCN && !SCN.off && o ? SCN : null, fight = !!(s && o.lv && !o.lv.done), won = !!(o && o.lv && o.lv.done && o.win);
  const shk = DFB && Q.broke && now - DFB.t < DFB.d + 300 ? Math.round(Math.sin(now / 30) * 1.4) : 0;
  if (a > 0) { ctx.globalAlpha = ga * a; dfShadow(E + DF_WALL, 133, 30); akPut(ctx, dfWall(Q.broke), E + DF_WALL + shk, 133); ctx.globalAlpha = ga; }
  const fx = fight && HFX && HFX.mis && HFX.hits && s.tg !== undefined && now - HFX.t < 3000 ? HFX : null, tm = fx && fx.hits.length ? fxTm(fx)[0] + fx.t : null;   // 他打中的時候一起出手，慢一點點
  const pose = (i, dly) => { const p = tm == null ? -1 : now - (tm + dly); return p >= 0 && p < 600 ? { pose:['attack', Math.min(5, Math.floor(p / 100))] } : fight ? { pose:['attack', 0] } : { moving:false }; };
  const man = (i, x, y, dly) => { const go = out >= 0; if (go) x = Math.round(x - out * .026); dfShadow(x, y, 7); drawSprite(ctx, DFM[i], x, y, false, now, Object.assign({ left:go, noEmo:true, expr:won ? 'happy' : 'normal' }, go ? { moving:true } : pose(i, dly))); };
  if (am > 0) { ctx.globalAlpha = ga * am; man(1, E + DF_BOW, 142 - (won ? Math.abs(Math.round(Math.sin(now / 130) * 2)) : 0), 0); ctx.globalAlpha = ga; }
  if (a > 0 && Q.day && !Q.broke) { ctx.globalAlpha = ga * a; dfShadow(E + DF_SPK, 143, 15); akPut(ctx, dfSpike(), E + DF_SPK, 145); ctx.globalAlpha = ga; }
  if (am > 0) { ctx.globalAlpha = ga * am; man(0, E + DF_SW, 139 - (won ? Math.abs(Math.round(Math.sin(now / 130 + 1) * 2)) : 0), 60); ctx.globalAlpha = ga; }
  if (a > 0 && Q.broke) { ctx.globalAlpha = ga * a; akPut(ctx, dfPlank(), E + DF_WALL + 12, 141); ctx.save(); ctx.translate(E + DF_WALL + 28, 143); ctx.rotate(.5); ctx.drawImage(dfPlank(), -9, -4); ctx.restore(); ctx.globalAlpha = ga; }
  if (am > .9 && tm != null && fx.tg) { const k = (now - tm - 300) / 260; if (k > 0 && k < 1) { const x0 = E + DF_BOW + 10, x1 = fx.tg.x - 4; ctx.drawImage(dfArrow(), Math.round(x0 + (x1 - x0) * k - 6), Math.round(131 - Math.sin(k * Math.PI) * 14)); } } }   // 弓手的箭飛過他頭上
// 傭兵喊一聲（勇者正在說話就等他說完，最多等 4 秒）
function dfSay(now){ const G = DFS; if (!G || now < G.t) return; if (!G.on) { if (typeof BUB !== 'undefined' && BUB.cur && BUB.cur.until > now) { if (now - G.t > 4000) DFS = null; return; } G.on = now; } if (now - G.on > 2200) { DFS = null; return; } pxSay(ENTX() + DF_SW, 117, G.x); }
