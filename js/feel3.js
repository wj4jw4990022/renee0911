// §H0-細　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · feel3.js：第三批動畫（方絢 12/22「三種全部做，照建議先後」）
//   一、重演：寶箱怪、收工橫幅、緊急送藥、守衛伐木工人、野外過夜的營火、草原商隊。台詞、數字、秒數都照原本
//   二、新做：流行病、魔物大潮、魔王復活和攻進村子（見下半）
//   只管畫面，不改數值；沿用 feel.js、feel2.js 的小工具（要接在它們後面）
'use strict';
const f3Lp = (now, T, o = 0) => (((now + o) % T) + T) % T / T;

// ---------- 一、寶箱怪（E2）：先裝成普通箱子抖一抖 → 蓋子彈開，露出牙齒、眼睛、舌頭 → 咬過去 → 打倒時蓋子翻開吐出金幣 ----------
const mmPart = (t, z, k) => { const [mB, mE, mG] = CH_M[t].split(',').map(q => '#' + q), [wC, wD, wF] = CH_W[z].split(',').map(q => '#' + q);
  return k === 'lid' ? akArt(`mm_l${t}_${z}`, 20, 7, r => { r(1, 0, 18, 7, wC); r(0, 2, 20, 5, wC); r(2, 0, 16, 2, wD); r(1, 5, 18, 2, wF); [2, 15].forEach(x => { r(x, 0, 3, 7, mB); r(x, 5, 3, 2, mE); }); })
    : akArt(`mm_b${t}_${z}`, 20, 9, r => { r(0, 0, 20, 9, wC); r(0, 0, 20, 1, wD); r(0, 7, 20, 2, wF); [2, 15].forEach(x => { r(x, 0, 3, 9, mB); r(x, 7, 3, 2, mE); }); r(8, 0, 4, 4, mG); r(9, 1, 2, 2, '#3f2631'); }); };
function mmDraw(x, y, t, z, o, d, now, f = {}){ const b = mmPart(t, z, 'b'), l = mmPart(t, z, 'lid'), up = Math.round(o * 9), X = Math.round(x), Y = Math.round(y);   // o＝張多開 0～1；d＝臉朝哪邊
  if (up > 0) { flPx(X - 10, Y - 10 - up, 20, up + 3, '#3f2631'); flPx(X - 8, Y - 9 - up, 16, up + 1, '#6e1c2c'); if (up > 3) { flPx(X - 6, Y - 8 - up, 12, 1, '#a02c40');
      if (up > 5) [-5, 3].forEach(e => { flPx(X + e + d, Y - 7 - up + 1, 3, f.shut ? 1 : 3, '#ffe14d'); if (!f.shut) flPx(X + e + d + (d > 0 ? 2 : 0), Y - 6 - up + 1, 1, 2, '#c02a2a'); }); } }
  akPut(ctx, b, X, Y + 2);
  if (up > 2) { for (let i = 0; i < 4; i++) { flPx(X - 8 + i * 5, Y - 12, 2, 3, '#ffffff'); flPx(X - 8 + i * 5, Y - 10, 2, 1, '#d8d0c0'); }   // 下排牙齒
    const L = f.tg ?? Math.min(9, up), w = Math.round(Math.sin(now / 130) * 1.5); lfeArt(X + (d > 0 ? 0 : -L), Y - 9, [[0, 0, L, 3, '#f0607a'], [d > 0 ? L - 3 : 0, 2, 3, 3 + w, '#f0607a'], [0, 0, L, 1, '#ff98a8']]); }
  ctx.save(); ctx.translate(X - d * 10, Y - 8 - up); if (f.tilt) ctx.rotate(-d * f.tilt); ctx.drawImage(l, d > 0 ? -2 : -l.width + 2, -l.height + 2);
  if (up > 2) for (let i = 0; i < 4; i++) flPx((d > 0 ? 3 : -19) + i * 5, 0, 2, 3, '#ffffff'); ctx.restore(); }   // 上排牙齒
mimicDraw = function(e, dx, kind, now){ const h = H(), X = EL_MIM && EL_MIM.e === e ? EL_MIM : null, d = (h.x < e.x ? -1 : 1) * (e.away ? -1 : 1), x = e.x + dx, y = e.y + 4, t = e.t || 0, z = e.z, q = X ? performance.now() - X.t0 : 9e3, OPEN = 700;
  if (kind === 'down') { mmDraw(x, y, t, z, .5, d, now, { shut:1, tg:9, tilt:-.5 }); for (let i = 0; i < 6; i++) flPx(x + d * (6 + i * 3), y - 1 - (i % 2) * 2, 2, 2, i % 2 ? '#ffe14d' : '#f2a33a'); return; }
  if (q < OPEN) { const s = q > 260 ? Math.round(Math.sin(q / 22)) : 0; mmDraw(x + s, y, t, z, 0, d, now); if (q > 260) [-1, 1].forEach(i => flPx(x + i * (13 + s), y - 14, 1, 3, '#ffffff')); return; }
  const pop = q < OPEN + 200 ? flBack(flK(q, OPEN, OPEN + 180)) : 1, hit = kind === 'hurt', live = !e.away && q > 1400, bt = live ? ffBite(e, now) : null,   // 開打以後：真的打到他那一下才張到最大、咬下去（往前撲的位置 ffMon 已經給了）
    ph = bt != null ? bt < -20 ? .55 : .68 : live || e.away ? (now % 1150) / 1150 * .49 : (now % 1150) / 1150;
  let o = hit ? .35 : ph < .5 ? .85 + Math.sin(ph * 12) * .08 : ph < .62 ? 1.1 : ph < .72 ? 0 : .85, ho = hit || bt != null ? 0 : ph < .5 ? Math.abs(Math.sin(now / 170)) * 2.5 : ph < .72 ? Math.sin((ph - .5) / .22 * Math.PI) * 5 : 0, lu = !hit && bt == null && ph >= .5 && ph < .8 ? Math.sin((ph - .5) / .3 * Math.PI) * 6 : 0;   // 蹦蹦跳跳 → 張到最大撲過去、喀一聲咬下
  mmDraw(x + d * lu, y - ho, t, z, Math.min(1.1, o * pop), d, now, { shut:hit });
  if (!hit && ph >= .62 && ph < .72) [[14, -13], [16, -8], [14, -3]].forEach(([a, b]) => flPx(x + d * (lu + a), y + b, 3, 1, '#ffffff'));
  if (q < OPEN + 900) { flBurst(x, y - 10, q, OPEN, 12, ['#ffffff', '#ffe14d', '#f0607a'], 3, 26, 420); if (q < OPEN + 900) emoAt('驚訝', h.x, h.y - 25, q - OPEN); } };


// ---------- 二、收工橫幅（F4）：牌子從上面掉下來晃兩下，數字往上跑，金幣蹦出來；他伸個懶腰 ----------
const f3Num = (n, k) => Math.round(n * k);
// 牌子上的金幣（方絢 1/2「完成板子的黃點 要換成硬幣的圖示」）：用遊戲裡本來就有的「金幣」圖示；正中間在 cx、cy
const f3Coin = (cx, cy, w, h) => { const I = buyImg('金幣'); if (!I) return; const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(I[0], Math.round(cx - w / 2), Math.round(cy - h / 2), w, h); ctx.imageSmoothingEnabled = s; };
setTimeout(() => { try { buyImg('金幣'); } catch (e) {} }, 0);   // 先載好，第一張牌子就有
drawResBanner = function(now){ try { if (!RES) return; const q = now - RES.t, D = 4200; if (q > D) { RES = null; return; }
    const w = 256, Q = resRows(RES), nr = Q.rows.length, bh = Math.max(66, 56 + nr * 17 + (Q.sum != null ? 23 : 0) + Q.notes.length * 15) /* 照有幾行加高 */, X = 180, out = flIO(flK(q, D - 420, D)), on = (b, yy) => yy < b.y + b.h + 10 && yy + bh > b.y - 6, hit = yy => BUB_R.some(b => on(b, yy));
    // §G2-日（方絢 1/2）：掛在左上小窗正下方、他頭上。他正在問你問題（問題框也在那裡）時才掛到他腳下，不被問題框蓋住
    const qb = S.q && $('qbox') && !$('qbox').hidden, top = SH * .84 - bh;   /* 不蓋到下面的狀態列 */
    if (RES.y == null && !qb) RES.y = akTop() + 4;
    if (qb && !RES.low) { const p = heroScr(), u = 360 / (cv.clientWidth || 360), px = p ? p.x * u : -1, py = p ? p.y * u : -1, see = px > 0 && px < 360 && py > 60 && py < SH * .7; RES.low = 1; RES.y = Math.min(top, see ? py + 66 /* 名字下面 */ : SH * .55); }
    if (RES.low && !RES.mv && hit(RES.y)) { const b = BUB_R.find(b => on(b, RES.y)); RES.mv = 1; RES.y = Math.min(top, b.y + b.h + 12); }   // 碰到別人的話就往下讓一次
    RES.at = RES.at == null || flCalm || Math.abs(RES.y - RES.at) < 1 ? RES.y : RES.at + (RES.y - RES.at) * .2;   /* 掛著的時候才跳出問題：慢慢放低，不是一下子換位置 */
    const y = Math.round(RES.at), good = RES.ok || RES.mini, k = flO(flK(q, 520, 1500)), dn = flCalm ? 1 : flBack(flK(q, 0, 380)), sw = flCalm ? 0 : Math.sin(q / 115) * .045 * Math.exp(-q / 480), C = new Map();
    ctx.save(); ctx.translate(X, y - 30); ctx.rotate(sw); ctx.translate(-X, -(y - 30) - (1 - dn + out) * (y + bh + 18));   // 從畫面上面放下來、再拉上去，不用半透明（粗框疊在一起會變髒）
    [-84, 84].forEach(d => { const n = Math.ceil((y + 40) / 4); flPx(X + d - 2, y - 2 - n * 4, 5, n * 4, FL_C.k); for (let i = 1; i <= n; i++) flPx(X + d - 1, y - 1 - i * 4, 3, 2, i % 2 ? '#e2b679' : '#b47c48'); });   // 兩條繩子
    akSign(X - w / 2, y - 4, w, bh); [-84, 84].forEach(d => { flPx(X + d - 3, y - 6, 7, 6, FL_C.k); flPx(X + d - 1, y - 4, 3, 2, '#ffe68a'); });
    const T = RES.mini ? '今天收工' : RES.md ? (RES.ok ? '打贏了！' : '輸了……') /* §B4-3-戰 §D1-5-4 */ : RES.sg ? (RES.ok ? '守住村子了！' : '沒守住村子……') : RES.ok ? '委託完成！' : '委託失敗……', col = good ? '#f7c94a' : '#e8695a'; ctx.font = '16px Cubic11, sans-serif'; const ws = [...T].map(c => ctx.measureText(c).width); let tx = X - ws.reduce((a, b) => a + b, 0) / 2;
    [...T].forEach((c, i) => { const j = q - 260 - i * 60; if (j > 0) akTitle(c, tx + ws[i] / 2, y + 17 - (good && j < 260 ? Math.sin(j / 260 * Math.PI) * 6 : 0), 16, col); tx += ws[i]; });
    if (RES.im) { const m = RES.im, g = Math.min(2, 26 / Math.max(m.width, m.height)), iw = Math.round(m.width * g), ih = Math.round(m.height * g); ctx.imageSmoothingEnabled = false; ctx.drawImage(m, Math.round(X - w / 2 + 25 - iw / 2), Math.round(y + 22 - ih / 2), iw, ih); }   // §F1-3-湊：湊滿的是什麼東西
    ctx.font = '11px Cubic11, sans-serif'; ctx.fillStyle = '#3f2631'; const mid = (t, yy) => ctx.fillText(t, X - ctx.measureText(t).width / 2, yy);
    mid(RES.mini ? `${RES.n} · 打倒 ${f3Num(RES.kills, k)} 隻` : RES.n.length > 18 ? RES.n.slice(0, 17) + '…' : RES.n, y + 34); ctx.fillStyle = '#7a5a48';
    // §G2-寫 一筆一行：左邊名字、右邊金額；兩筆以上畫一條虛線再寫一共賺；名聲、升級放最下面
    let ly = y + 53; const row = (n, v) => { const num = typeof v === 'number', t = num ? fmt(f3Num(v, k)) : v; ctx.fillStyle = '#3f2631'; ctx.fillText(n, X - 107, ly); ctx.fillText(t, X + 107 - ctx.measureText(t).width, ly); if (num) f3Coin(X + 107 - ctx.measureText(fmt(v)).width /* 照最後的數字寬，數字往上跑時不會動 */ - 11, ly - 5, 14, 14); ly += 17; };
    ctx.font = '12px Cubic11, sans-serif'; Q.rows.forEach(r => row(r[0], r[1]));
    if (Q.sum != null) { for (let i = 0; i < 36; i++) flPx(X - 108 + i * 6, ly - 10, 4, 2, '#c9a877'); ly += 6; row('一共賺', Q.sum); }
    ctx.font = '11px Cubic11, sans-serif'; ctx.fillStyle = '#7a5a48'; Q.notes.forEach(t => { mid(t, ly); ly += 15; });
    ctx.restore();
    if (good && !flCalm) { FL.gr = 2; try { for (let i = 0; i < 14; i++) { const t = (q - 520 - flR(i) * 420) / 1000; if (t < 0 || t > 1.1) continue; const s = i % 2 ? 1 : -1, cx = X + s * (60 + t * (30 + flR(i + 9) * 60)), cy = y + 6 - t * (90 + flR(i + 3) * 60) + 190 * t * t, fl = Math.floor(q / 70 + i) % 3; flA(t > .8 ? (1.1 - t) / .3 : 1, () => f3Coin(cx, cy, fl === 1 ? 6 : 14, 14)); } } finally { FL.gr = 0; } }
  } catch (e) { ctx.globalAlpha = 1; if (!scnErr++) console.error(e); } finally { BUB_R.length = 0; } };
// 收工的他：原地站著的話，兩手往上舉、閉眼伸個懶腰（一次，1.5 秒）
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (c === ctx && RES && (RES.ok || RES.mini) && S && h === S.hero && !lying && !LFE && !flCalm && !(opt && (opt.moving || opt.crouch || opt.atkT != null))) { const q = performance.now() - RES.t; if (q > 500 && q < 2100) { const u = Math.round(flTri(q, 500, 900, 1650, 2100) * 5); if (u > 1) { return d0(c, h, x, y - (u > 3 ? 1 : 0), lying, now, Object.assign({}, opt, { shut:1, armF:u, armB:u })); } } } return d0(c, h, x, y, lying, now, opt); }; }

// ---------- 三、緊急送藥（potrun）：滿頭大汗跑過來、煞車、喘兩口、把藥一瓶一瓶拋給他，揮揮手跑回去；遠的地方坐驛站馬車來 ----------
const f3Bot = i => flSp('pot' + i % 3, [['.w.', '.c.', 'krk', 'rrr', 'rpr'], ['.w.', '.c.', 'kgk', 'ggg', 'gwg'], ['.w.', '.c.', 'kyk', 'yyy', 'yYy']][i % 3].map(r => r.replace(/k/g, 'c')));
const f3Kit = () => akArt('f3_kit', 10, 10, r => { r(0, 0, 10, 10, '#d8473a'); r(0, 0, 10, 1, '#f07a62'); r(0, 9, 10, 1, '#a02c28'); r(4, 2, 2, 6, '#ffffff'); r(2, 4, 6, 2, '#ffffff'); });
prDraw = function(now, view){ if (offline || view === 'vil') return; const h = H(); if (!h || !prAway(h) || h.x == null) return; const r = S.potRun; let x, y = h.y, left = false, mv = true, a = 1, give = -1, side = 1, far = false, back = false;
  if (r) { const span = r.far ? 1 / 24 : Math.max(.01, r.at - r.st), p = (bzNow() - (r.at - span)) / span; if (p < 0) return; far = PRV_FAR = !!r.far; const sx = r.far && ZONES[r.z] && ZONES[r.z].rect0 ? ZONES[r.z].rect0[0] + 10 : GX + 20; side = prSideOf(h, sx > h.x ? 1 : -1); if (p > .85 && PR_SIDE) side = PR_SIDE; else PR_SIDE = side; const tx = h.x + side * 19; x = sx + (tx - sx) * clamp(p, 0, 1); a = clamp(p * 8, 0, 1); left = tx < sx; }
  else if (PRV) { const e = now - PRV.t; if (e > 7400) { PRV = null; return; } far = !!PRV_FAR; side = PRV.side || (PRV.side = PR_SIDE || (h.x - GX > 30 ? -1 : 1)); if (e < 3200) { x = h.x + side * 19; mv = false; left = side > 0; give = e; } else { const q = (e - 3200) / 4200; x = h.x + side * (19 + q * 110); left = side < 0; a = 1 - q; back = true; } }
  else return;
  const hw = 180 / cam.z; if (x < cam.x - hw - 60 || x > cam.x + hw + 60) return; x = Math.round(x); y = Math.round(y); const d = left ? -1 : 1, run = mv && G_MUL > 0, t = now;
  ctx.save(); ctx.globalAlpha = a;
  if (far) { const cx = x + (mv ? 0 : side * 34) + (back ? side * 34 : 0); flSh(cx, y, 24, .2); drawRideSpr(ctx, 'coach_' + (run ? Math.floor(t / 110) % 4 : 0), cx, y + 1, left); if (run) { flStep(cx - d * 14, y, t, left, 5); flStep(cx + d * 12, y, t, left, 9); } }   // 驛站馬車
  if (!far || !mv) { const pant = give >= 0 && give < 900, sq = pant ? (Math.floor(give / 170) % 2 ? 2 : 1) : 0, hop = run ? [Math.round(Math.abs(Math.sin(t / 85)) * 3), 0] : give > 2500 ? flHop(give - 2500, 5) : [0, 0], skid = give >= 0 && give < 260 ? 2 : 0;
    if (run) flStep(x, y, t * 1.5, left, 3); if (skid) flBurst(x + d * 5, y, give, 0, 8, ['#fff4d8', '#e9dcc0', '#c9b090'], 3, 16, 380);
    if (!back && give < 900) akPut(ctx, f3Kit(), x - d * 8, y - 1 - hop[0]);
    flMan(PR_P, x, y, now, { moving:run, left, hop, sq, lean:run ? 2 : skid ? -1 : pant ? 1 : 0, shut:pant && Math.floor(give / 340) % 2, armF:give >= 900 && give < 2300 ? 2 : give > 2300 || back && t % 500 < 250 ? 5 : 0, expr:give > 900 || back ? 'happy' : 'nervous' });
    if (run && !back || pant) for (let i = 0; i < 3; i++) { const k = f3Lp(t, 620, i * 210); flA((1 - k) * a, () => flPx(x - d * (5 + k * 9), y - 18 - Math.sin(k * 2.7) * 5 + k * k * 8, 2, 2, '#9ad8ff')); }   // 汗
    if (pant) { const k = f3Lp(give, 340); flA((1 - k) * .9, () => { flPx(x + d * (8 + k * 5), y - 10 - k * 2, 3, 2, '#ffffff'); flPx(x + d * (10 + k * 6), y - 12 - k * 3, 2, 2, '#ffffff'); }); }   // 喘氣
    if (give >= 900) { akPut(ctx, f3Kit(), x + d * 8, y + 1); const n = Math.max(1, Math.min(4, PRV.n || 1)); for (let i = 0; i < n; i++) { const k = flK(give, 1000 + i * 260, 1480 + i * 260); if (k > 0 && k < 1) flPut(f3Bot(i), x + d * 9 + (h.x - x - d * 9) * k, y - 6 - Math.sin(k * Math.PI) * 15); } flBurst(h.x, y - 9, give, 1480, 12, ['#7bea8a', '#ffffff', '#c8ffd0'], 4, 20, 620); }   // 一瓶一瓶拋過去
  }
  if (give >= 0) { if (give < 1700) prBub('藥送來了！', x + side * 30, y - 8);
    if (give > 1500) { const k = (give - 1500) / 1500, Y = h.y - 12 - flO(k) * 12; ctx.globalAlpha = a * clamp(1.8 - k * 1.8, 0, 1); ctx.font = 'bold ' + fz(9) + 'px Cubic11, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#3f2631'; ctx.strokeText(`藥水＋${PRV.n}`, h.x, Y); ctx.fillStyle = '#7bea8a'; ctx.fillText(`藥水＋${PRV.n}`, h.x, Y); ctx.textAlign = 'left'; } }
  ctx.restore(); };
let PRV_FAR = false;

// ---------- 四、守衛伐木工人（F4）：一個揮斧頭砍樹、樹晃一晃倒下來；一個把木頭豎起來劈成兩半，柴堆越疊越高 ----------
const f3Axe = () => haSpr('f3_axe', ['..ss', 'bsss', 'b.ss', 'b...', 'b...', 'b...', 'b...'], { s:'#c8d4e0', b:'#9a6a3a' });
function f3Swing(o, x, y, now, d, k, extra){ // k＝0～1：0～.45 舉起來、.45～.58 砍下去、之後停一下
  const up = k < .45 ? flIO(k / .45) : k < .58 ? 1 - flK(k, .45, .58) : 0, hit = k >= .56 && k < .74, sq = hit ? 2 : k < .45 && up > .8 ? 1 : 0, arm = up > .6 ? 'up' : up > .2 ? 'diag' : 'out', [ax, ay] = flHandAt(arm, d);
  flMan(o, x, y, now, Object.assign({ left:d < 0, sq, lean:hit ? 2 : up > .5 ? -1 : 0, shut:hit, armF:arm }, extra)); const a = up * -2.1 + (hit ? 1.25 : (1 - up) * .7);
  ctx.save(); ctx.translate(Math.round(x + ax), Math.round(y + ay + (sq ? 1 : 0))); ctx.scale(d, 1); ctx.rotate(a); ctx.drawImage(f3Axe(), -3, -9); ctx.restore(); flGrip(o, Math.round(x), y + (sq ? 1 : 0), arm, d); return hit; }
function f3Log(x, y, w = 10){ lfeArt(x - w / 2, y - 5, [[0, 0, w, 5, '#b9824e'], [0, 0, w, 1, '#deb06a'], [0, 4, w, 1, '#8a5a30'], [w - 3, 0, 3, 5, '#f0d090'], [w - 2, 2, 1, 1, '#b9824e']]); }
const f3Chips = (x, y, q, s) => { if (q < 0 || q > 620) return; const t = q / 1000; for (let i = 0; i < 9; i++) flA(1 - q / 700, () => flPx(x + (flR(i + s) - .5) * 90 * t, y - (30 + flR(i * 3 + s) * 34) * t + 130 * t * t, i % 3 ? 2 : 3, i % 2 ? 1 : 2, ['#f0d090', '#deb06a', '#b9824e'][i % 3])); };
lumberDraw = function(s, now){ const y = s.sy, k1 = '#8a6a3a|wood', k2 = '#6a8a4a|wood', w1 = PXP[k1] || (PXP[k1] = { seed:'px' + k1, name:'', sex:'m', age:40, _cloth:'#8a6a3a' }), w2 = PXP[k2] || (PXP[k2] = { seed:'px' + k2, name:'', sex:'m', age:28, _cloth:'#6a8a4a' }), x0 = Math.round(s.sx - 30);
  // 砍樹：14 秒一輪，砍七下 → 樹倒下 → 擦汗 → 換一棵（倒下的那棵淡出，旁邊下一棵淡入）
  const T = 14000, C = 1150, q = now % T, tx = x0 - 52, n = Math.floor(q / C), k = (q % C) / C, chop = n < 7, fall = flK(q, 7 * C + 100, 7 * C + 1100), tr = rideCanvas(s.z === 0 ? 'tree' : 'treeD', 'wild'), hitQ = chop ? (k - .56) * C : 9e3, sh = hitQ > 0 && hitQ < 260 ? Math.round(Math.sin(hitQ / 24) * (1 - hitQ / 260) * 2) : 0;
  pR2(tx - 6, y - 5, 12, 6, '#3f2631'); pR2(tx - 4, y - 5, 8, 4, '#a0703a'); pR2(tx - 4, y - 5, 8, 1, '#deb06a');
  { const al = q < 500 ? q / 500 : q > 11800 ? 1 - flK(q, 11800, 12600) : 1; flA(al, () => { ctx.save(); ctx.translate(tx, y - 3); ctx.rotate(-1.5 * fall * fall + sh * .02); ctx.drawImage(tr, -Math.round(tr.width / 2) + sh, -tr.height + 2); ctx.restore(); }); if (chop && n > 0) { const nk = Math.min(4, n); pR2(tx + 5 - nk, y - 8, nk, 2, '#f0d090'); } }
  if (fall >= 1) flBurst(tx - 20, y, q, 7 * C + 1100, 16, ['#fff4d8', '#e9dcc0', '#8fbf5a'], 4, 34, 700); if (sh) for (let i = 0; i < 3; i++) flPx(tx - 6 + i * 6, y - 26 + hitQ / 16 + i * 3, 2, 1, '#6cae4a');   // 葉子抖下來
  const wx = tx + 17; if (chop) { f3Swing(w2, wx, y, now, -1, k, { expr:'serious' }); f3Chips(tx + 6, y - 7, hitQ, n); } else { const u = q - 7 * C, wipe = u > 1500 && u < 3600; flMan(w2, wx, y, now, { left:true, armF:wipe ? (Math.floor(u / 200) % 2 ? 'face' : 'cheek') : 0, shut:wipe, hop:u < 1300 ? flHop(u - 500, 5) : null, expr:'happy' }); if (u < 1500) emoAt('開心', wx, y - 25, u); }
  // 劈柴：2.6 秒一根，劈開的兩半往兩邊倒，柴堆照劈了幾根疊
  const T2 = 2600, m = Math.floor(now / T2), p = (now % T2) / T2, bx = x0 + 4, pk = flK(p, .38, .86), hq = (pk - .56) * T2 * .48, cut = pk >= .56;
  pR2(bx - 8, y - 6, 16, 8, '#3f2631'); pR2(bx - 6, y - 4, 12, 4, '#8a5a36'); pR2(bx - 6, y - 5, 12, 2, '#e2b679');   // 樹樁
  if (!cut) { if (p > .12) lfeArt(bx - 2, y - 13, [[0, 0, 5, 7, '#b9824e'], [0, 0, 5, 2, '#f0d090'], [4, 2, 1, 5, '#8a5a30']]); } else { const z = flO(flK(pk, .56, .9)); [-1, 1].forEach(i => { ctx.save(); ctx.translate(Math.round(bx + i * (3 + z * 9)), Math.round(y - 9 + z * 8 - Math.sin(z * Math.PI) * 6)); ctx.rotate(i * z * 1.4); lfeArt(-1, -4, [[0, 0, 3, 7, '#b9824e'], [i < 0 ? 2 : 0, 0, 1, 7, '#f0d090']]); ctx.restore(); }); }
  if (p < .38) flMan(w1, bx + 17, y, now, { left:true, sq:p < .16 ? 2 : 0, crouch:p < .12, expr:'normal' }); else { f3Swing(w1, bx + 17, y, now, -1, pk, { expr:'serious' }); f3Chips(bx, y - 8, hq, m); }
  const pile = 3 + m % 4; for (let i = 0; i < pile; i++) f3Log(bx + 36 + (i < 3 ? i * 9 - 9 : i < 5 ? (i - 3) * 9 - 4 : 0), y - (i < 3 ? 0 : i < 5 ? 5 : 10), 8); };

// ---------- 五、野外過夜（mcamp）：他自己敲釘子搭帳篷；營火一直換形狀、火星往上飄、火光照在臉上；他添柴、啃乾糧、打瞌睡 ----------
function f3Fire(x, y, now, z = 1){ for (let i = 0; i < 7; i++) { const c = i - 3, hh = Math.max(2, Math.round((11 - Math.abs(c) * 2.6 + Math.sin(now / 90 + i * 1.9) * 2.2 + Math.sin(now / 57 + i) * 1.2) * z)); flPx(x + c * 2 - 2, y - hh - 2, 5, hh + 3, FL_C.k); } for (let i = 0; i < 7; i++) { const c = i - 3, hh = Math.max(1, Math.round((11 - Math.abs(c) * 2.6 + Math.sin(now / 90 + i * 1.9) * 2.2 + Math.sin(now / 57 + i) * 1.2) * z)); flPx(x + c * 2, y - hh, 2, hh, '#f0692e'); if (Math.abs(c) < 3) flPx(x + c * 2, y - hh * .68, 2, hh * .68, '#ffb03a'); if (Math.abs(c) < 2) flPx(x + c * 2, y - hh * .38, 2, hh * .38, '#fff3a0'); }
  lfeArt(x - 8, y - 1, [[0, 0, 16, 2, '#8a5a36'], [1, 0, 5, 1, '#c08a54']]); [-10, 9].forEach(d => lfeArt(x + d, y, [[0, 0, 2, 2, '#9a9aa4']])); }
const fl2 = now => Math.sin(now / 130) * 1.5 + Math.sin(now / 71);
const f3Spk = (x, y, now, n = 9) => { if (flCalm) return; for (let i = 0; i < n; i++) { const T = 1500 + flR(i) * 1300, k = f3Lp(now, T, flR(i + 7) * 3e3), j = Math.floor(now / T + i); flA((1 - k) * 1.1, () => flPx(x + (flR(i + j) - .5) * 9 + Math.sin(k * 8 + i) * 4, y - 8 - k * 38, k < .4 ? 2 : 1, k < .4 ? 2 : 1, i % 2 ? '#ffd060' : '#ff8a3a')); } };
mcDraw = function(now){ const h = H(); if (!h || !mcCamp(h)) return; const T = mcTent(h), hr = hourOf(), x = T.x, y = T.y, pit = MC_FX && MC_FX.T === T ? (now - MC_FX.t) / 3000 : 2, fire = hr >= 18.5 || hr < 6, fx = x - 21, t = campTent(), X = Math.round(x - 76);
  let k = 1; if (pit < 1) k = flK(pit, .12, .92); if (hr >= 6.33 && hr < 7) k = 1 - flIO((hr - 6.33) / .5 > 1 ? 1 : (hr - 6.33) / .5);
  if (fire) { const fl = Math.sin(now / 130) * .5 + Math.sin(now / 71) * .5; [[62, .1], [44, .12], [27, .16]].forEach(([r, a]) => { ctx.fillStyle = `rgba(255,178,80,${a})`; ctx.beginPath(); ctx.ellipse(fx, y - 5, r + fl * 2, (r + fl * 2) * .62, 0, 0, 7); ctx.fill(); }); }
  if (k > 0) { const st = pit < 1 ? (Math.floor(pit * 6) !== Math.floor(pit * 6 - .06) ? 1 : 0) : 0, hh = Math.max(3, Math.round(28 * k)), sk = pit < 1 || k < 1 ? Math.round(Math.sin(now / 90) * (1 - k) * 2) : 0; if (k < .97) { lfeArt(X + 22 + sk, y - 27, [[0, 0, 2, 28, '#9a6a3a']]); }   // 先立一根柱子，布順著柱子拉上去
    ctx.drawImage(t, 0, 0, 44, 28, X + sk, Math.round(y - hh + 2 - st), 44, hh); if (pit < 1 || k < 1) [2, 40].forEach(d => lfeArt(X + d, y - 1, [[0, 0, 1, 3, '#c98f2c']])); }
  if (pit < 1) { const p6 = pit * 6 % 1; if (p6 < .3) flTwk(X + 46, y - 3, p6 / .3); ctx.font = '8px Cubic11'; if (p6 < .7) flA(1 - p6, () => { ctx.fillStyle = FL_C.k; ctx.fillText('叩', X + 49, Math.round(y - 13 - p6 * 6)); ctx.fillStyle = '#ffffff'; ctx.fillText('叩', X + 48, Math.round(y - 14 - p6 * 6)); }); }
  if (fire) { const add = hr >= 19 && hr < 22 ? (now % 9000) : 0, big = add > 6500 && add < 7700 ? 1 + .5 * Math.sin((add - 6500) / 1200 * Math.PI) : 1; const zf = (mcIn(h) ? .7 : 1) * big; f3Fire(fx, y, now, zf); f3Top(() => { flGlow(fx, y - 6, (38 + fl2(now)) * Math.min(1.12, zf), .22); f3Fire(fx, y, now, zf); f3Spk(fx, y, now, big > 1.1 ? 14 : 8); }, 1); }
  else { lfeArt(fx - 8, y - 1, [[0, 0, 16, 2, '#6b4423']]); if (hr >= 6 && hr < 7) for (let i = 0; i < 5; i++) { const q = f3Lp(now, 2600, i * 520); flA((1 - q) * .7, () => flPx(fx - 1 + Math.sin(q * 5 + i) * 4, y - 3 - q * 24, 2 + (q > .5 ? 1 : 0), 2, '#e4e4e4')); } }
  if (mcIn(h) && k > 0) for (let i = 0; i < 3; i++) { const q = f3Lp(now, 2700, i * 900); flA(Math.min(1, (1 - q) * 2), () => { ctx.font = Math.round(7 + q * 4) + 'px Cubic11'; ctx.fillStyle = FL_C.k; ctx.fillText('z', Math.round(x - 42 + q * 14 + 1), Math.round(y - 24 - q * 22 + 1)); ctx.fillStyle = '#ffffff'; ctx.fillText('z', Math.round(x - 42 + q * 14), Math.round(y - 24 - q * 22)); }); } };
// 坐在火邊的他：啃乾糧（19～21 點）、撥一下火、21 點後打瞌睡點頭；臉上有火光
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (c !== ctx || !S || h !== S.hero || lying || LFE || !mcCamp(h) || inVil(h)) return d0(c, h, x, y, lying, now, opt); const hr = hourOf(), T = mcTent(h), pt = MC_FX && MC_FX.T === T ? performance.now() - MC_FX.t : 9e3;
    if (pt < 3000 && Math.abs(x - T.x) < 6) { const k = (pt / 500) % 1, u = k < .55 ? 6 * flIO(k / .55) : 0, r = d0(c, h, x - 8, y, lying, now, Object.assign({}, opt, { left:true, moving:false, crouch:true, lean:u ? 0 : 1, noEmo:true })); const hx = Math.round(x - 20), hy = Math.round(y - 5 - u); lfeArt(hx, hy, [[0, 0, 5, 3, '#9aa4b0'], [2, 3, 1, 4, '#9a6a44']]); return r; }   // 蹲著敲釘子
    if (!mcPose(h) || !(opt && opt.crouch)) return d0(c, h, x, y, lying, now, opt); const q = now % 9000, zz = hr >= 21, eat = !zz && q < 5200, add = !zz && q > 6000 && q < 7200, nod = zz ? (now % 3200) : 0, nd = zz ? (nod < 2400 ? Math.round(nod / 2400 * 3) : 0) : 0, bite = eat && q % 1300 < 380;
    lfeArt(x - 7, y - 1, [[0, 0, 15, 3, '#9a6a3a'], [0, 0, 15, 1, '#c08a54'], [13, 0, 2, 3, '#f0d090']]);   // 坐在木頭上
    const r = d0(c, h, x, y, lying, now, Object.assign({}, opt, { sq:nd || undefined, shut:zz && nod < 2400, lean:add ? 2 : bite ? 1 : 0 }));
    if (eat) lfeArt(x - 11 + (bite ? 3 : 0), y - 4 - (bite ? 2 : 0), [[0, 0, 4, 3, '#d8a05a'], [0, 0, 4, 1, '#f0c88a']]); if (eat && bite) flPx(x - 8, y - 3, 1, 1, '#f0c88a');
    if (add) { const k = flK(q, 6000, 6600); lfeArt(x - 12 - k * 6, y - 7 + k * 4 - Math.sin(k * 3.1) * 4, [[0, 0, 7, 2, '#a87040']]); }
    if (zz && nod >= 2400 && nod < 2900) emoAt('驚訝', x, y - 21, nod - 2400);
    return r; }; }
// 夜色蓋好之後才畫的光（營火、商隊的燈籠）：先記下地圖的位置，等晚上那層畫完再補
const F3T = []; const f3Top = (f, lit) => { if (F3T.length < 12) F3T.push([ctx.getTransform(), f, lit]); };   // lit：這是光，不蓋在說的話、名字上
{ const t0 = lzTopFx; lzTopFx = function(now){ t0(now); const T = F3T.splice(0); T.forEach(([m, f, lit]) => { ctx.save(); if (lit && typeof sceKeep === 'function') sceKeep(); ctx.setTransform(m); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; try { f(); } finally { ctx.restore(); } }); }; }

// ---------- 六、草原的商隊（§K4-店，方絢 12/25「每天更換商品=商隊」）：每天都在，現實早上 6 點換一批貨——舊的馬車收攤離開，載新貨的馬車沿著路從右邊走進來、靠到路後面停好 → 搭攤子、掛燈籠 → 商人招呼客人 ----------
const f3Shop = () => akArt('f3_shop', 28, 15, r => { r(0, 5, 28, 10, '#fff6e8'); for (let i = 0; i < 28; i += 8) { r(i, 5, 4, 3, '#d8473a'); r(i, 13, 4, 2, '#d8473a'); } r(0, 5, 28, 1, '#ffffff'); r(2, 1, 4, 4, '#5ab4e8'); r(3, 0, 2, 1, '#ffffff'); r(9, 0, 5, 5, '#e84570'); r(10, 0, 3, 1, '#f7c94a'); r(17, 1, 6, 4, '#f7c94a'); r(18, 2, 4, 1, '#fff3a0'); r(24, 2, 3, 3, '#6cc04a'); });   // 鋪紅白桌布的長桌，放著藥水、寶物、金飾
// f3Cam：d＝停著的是哪一天的車（undefined＝剛打開遊戲還沒看、null＝沒有車）、t＝開始走進來的時間、bye＝開始離開的時間（都不存檔；最後停好的是哪一天存在 S.dsh.wg）
const f3Cam = { d:undefined, t:-9e4, bye:0, dx:170 };   // dx＝從多遠走進來：一定從畫面右邊外面開始，不會憑空出現在畫面中間
const f3CarUp = () => f3Cam.d != null && performance.now() - f3Cam.t > 6400 + (f3Cam.dx / 170 - 1) * 5200;   // 攤子搭好了才點得到
function f3Caravan(now, view){ if (view !== 'wild') return; let c = carDay(); const hw = 180 / cam.z + 60, x = CARX - 9, y = CARY, near = Math.abs(cam.x - x) < hw && cam.y < y + 70;   // 他在下面幾層時不演
  const D = c == null ? null : dsh(); if (f3Cam.d === undefined && D) { f3Cam.d = D.wg ?? null; f3Cam.t = now - 9e4; }
  if (D && f3Cam.d !== c && !f3Cam.bye && !(typeof cwHold === 'function' && H() && cwHold(H())) /* §K4-店-看：他正站在攤子前，等他走了再換車 */ && !(typeof BIG_SW !== 'undefined' && BIG_SW) /* §K4-店-鎮：老闆搬完再換車 */) { if (!dsNew()) { f3Cam.d = D.wg = c; f3Cam.t = now - 9e4; }   /* 今天的貨已經從商店看過了：直接停好 */ else if (!near) return; else if (f3Cam.d != null) { f3Cam.d = null; f3Cam.bye = now; }   /* 正看著的時候換一天：舊的先收攤離開 */ else { f3Cam.d = D.wg = c; f3Cam.t = now; f3Cam.dx = Math.max(170, cam.x + 180 / cam.z + 42 - x); } }
  if (f3Cam.bye) { c = null; if (!near || now - f3Cam.bye > 7000) { f3Cam.bye = 0; return; } } if (c == null) { if (!f3Cam.bye) return; }
  if (!near) return; const hr = hourOf(), P = carMan(), Q = PXP['#c08a3a|car2'] || (PXP['#c08a3a|car2'] = { seed:'px#c08a3a|car2', name:'', sex:'f', age:26, _cloth:'#c08a3a' });
  const on1 = c != null, go = on1 ? 0 : now - f3Cam.bye, dx = f3Cam.dx, q = on1 ? now - f3Cam.t - (dx / 170 - 1) * 5200 : 9e4, inn = flK(q, (1 - dx / 170) * 5200, 5200), out = flK(go, 1300, 7000), set = on1 ? flBack(flK(q, 5600, 6400)) : 1 - flIO(flK(go, 200, 900)), cx = x + 2 + (1 - flO(inn)) * dx - out * out * 200, mv = inn < 1 || out > 0, wy = y + 1 + Math.round(8 * (on1 ? 1 - flIO(flK(q, 4300, 5200)) : flIO(flK(go, 1300, 2300)))), on = q > 6400 && !go, nt = hr >= 18 || hr < 6.5, zz = hr >= 22.5 || hr < 6, sx = x + 7;
  flA(1 - flK(go, 5600, 7000), () => { flSh(cx, wy - 1, 26, .2); drawRideSpr(ctx, 'wagon_' + (mv ? Math.floor(now / 170) % 4 : 0), cx, wy, true); if (mv) flStep(cx + 16, wy - 1, now, true, 4); else if (now % 3400 < 500) flPx(cx - 28, y - 9 + (now % 250 < 125 ? 1 : 0), 2, 1, '#ffffff');   // 停著的馬偶爾噴一口氣
    if (mv || go) { [[P, 38, 0], [Q, 52, 1]].forEach(([o, d, i]) => flMan(o, cx + d, wy - 1, now, { moving:mv, left:true, armF:go > 0 && go < 3600 && i ? 3 + Math.floor(now / 170) % 2 * 2 : 0, expr:'happy' })); } });
  if (mv) return;
  if (set > .05) { const s = f3Shop(), hh = Math.round(s.height * Math.min(1.08, set)); if (on && !(typeof bigSwapOn === 'function' && bigSwapOn(now, zz) /* §K4-店-鎮：老闆正在搬鎮攤大貨（carbig.js） */)) flMan(P, sx + 25, y + 2, now, { left:true, sq:zz ? 2 : 0, shut:zz, hop:!zz && now % 5200 < 620 ? flHop(now % 5200, 4) : null, armF:!zz && now % 5200 > 700 && now % 5200 < 1900 ? 3 + Math.floor(now / 170) % 2 * 2 : 0, expr:'happy' }); ctx.drawImage(s, 0, 0, s.width, s.height, Math.round(sx - s.width / 2), Math.round(y + 5 - hh), s.width, hh); if (!on && on1) flBurst(sx, y, q, 5650, 12, ['#fff4d8', '#e9dcc0', '#c9b090'], 3, 26, 500); }
  if (!on) return;
  [-24, 0].forEach((d, i) => { const lx = sx + d - 2 + Math.sin(now / 560 + i * 2) * 1.2; if (nt) f3Top(() => { flGlow(lx, y - 13, 22 + Math.sin(now / 210 + i), .3); ctx.drawImage(flLan(i), Math.round(lx - 5), y - 19); }, 1); ctx.drawImage(flLan(i), Math.round(lx - 5), y - 19); });
  if (typeof bigSwapDraw === 'function') bigSwapDraw(now, sx, y, P);
  if (!zz && !(typeof cwHelper === 'function' && cwHelper(now, sx, y, Q) /* §K4-店-看：正把他看上的東西拿過去（carwant.js） */)) { const w = f3Lp(now, 12000), bx = w < .3 ? 24 * flIO(w / .3) : w < .5 ? 24 : w < .8 ? 24 * (1 - flIO((w - .5) / .3)) : 0, st = w >= .3 && w < .5 || w >= .8, qx = sx - 23 - bx * 1.2, bg = w >= .45 && w < .85; flMan(Q, qx, y + 3, now, { moving:!st, left:w < .5, armF:bg ? 'up' : 0, armB:bg ? 'up' : 0, expr:'normal' }); if (bg) lfeArt(qx - 4, y - 20, [[0, 0, 8, 6, '#b9824e'], [0, 0, 8, 1, '#e2b679'], [3, 0, 2, 6, '#8a5a36']]); }   // 夥計從車上搬貨到攤子
  ctx.font = '8px Cubic11, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#3f2631'; ctx.fillText('商隊', sx, y + 1); ctx.textAlign = 'left';
  if (dsh().tip) { const b = Math.round(Math.abs(Math.sin(now / 220)) * 4); f3Top(() => ctx.drawImage(handCv(Math.floor(now / 450) % 2), Math.round(sx + 3), Math.round(y + 1 + b)), 1); } }   // 剛介紹完、還沒看過貨：白手指指著攤子
{ const t0 = drawWild; drawWild = function(now){ t0(now); if (S) try { f3Caravan(now, 'wild'); } catch (e) { if (!scnErr++) console.error(e); } }; }   // 接在野外地圖後面畫：在道路後方，怪和他從前面走過去

// ---------- 七、舊圖的外框補到 2 格（馬車、馬、石魔像、打叉木牌）：樣子不變，只把太細的邊往外補 ----------
// 每個邊上的格子往裡數，深色有幾格；不到 2 格就往外補到 2 格。底下（踩在地上的那一邊）不補
const f3Dk = (d, i) => d[i + 3] > 100 && d[i] + d[i + 1] + d[i + 2] < 190;
function f3Thick(src, P = 2){ const W = src.width + P * 2, H = src.height + P, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(src, P, P); const D = g.getImageData(0, 0, W, H), d = D.data, o = d.slice(), at = (x, y) => (y * W + x) * 4, op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && o[at(x, y) + 3] > 100;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!op(x, y)) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, -1]]) { if (op(x + a, y + b)) continue; let r = 0; while (r < 2 && op(x - a * r, y - b * r) && f3Dk(o, at(x - a * r, y - b * r))) r++; if (!r) continue; /* 水、光這種本來就沒有黑邊的不加 */ for (let q = 1; q <= 2 - r; q++) { const X = x + a * q, Y = y + b * q; if (X < 0 || Y < 0 || X >= W || op(X, Y)) break; const i = at(X, Y); d[i] = 63; d[i + 1] = 38; d[i + 2] = 49; d[i + 3] = 255; } } }
  g.putImageData(D, 0, 0); return c; }
{ const R0 = rideCanvas, seen = new Map(), T = /^(coach_|wagon_|horse_|xsign$)/; rideCanvas = function(name, src = 'ride'){ const c = R0(name, src); if (!c || !T.test(name)) return c; let q = seen.get(c); if (!q) { seen.set(c, q = f3Thick(c)); q.f3 = 2; } return q; }; }
{ const m0 = monCanvas, seen = new WeakMap(); monCanvas = function(key, kind, f){ const c = m0.apply(this, arguments); if (!c || !/^z3d/.test(key) || kind === 'hurt') return c; let q = seen.get(c); if (!q) seen.set(c, q = f3Thick(c)); return q; }; }
