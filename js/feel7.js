// §動-照 照顧他的 10 件：補手上的動作、周圍的小東西（方絢 12/22「將目前有的動畫都加以優化」，12/23 決定卡「一次做一組」）
// 台詞、先後、秒數、數值都在 care.js，這裡一個字都不改；只在原本那段的前面、後面加圖，和換他們當下的姿勢。
let F7 = null;   // 正在演的那一格：{ el, now, L, pose, at:{ h:[x,y], me:[x,y] } }
function f7Care(k, E){ const D = LFED[k]; if (!D) return; const d0 = D.draw; D.draw = function(L, el, now, h){ const T = F7 = { L, el, now, h, pose:E.pose, at:{} };
  const run = f => { if (f) try { f(L, el, now, h, T.at); } catch (e) { if (!scnErr++) console.error(e); } };
  try { run(E.under); d0.apply(this, arguments); F7 = null; run(E.over); } finally { F7 = null; } }; }
// 他和你的姿勢：原本畫他們的時候問這裡。回傳 { hop, dx, lean, sq, expr, armF, armB }
{ const s0 = drawSprite; drawSprite = function(c, o, x, y, lying, now, opt){ const T = F7; if (!T || c !== ctx || lying || !(T.all || o === T.h || T.L && o === T.L.me)) return s0.apply(this, arguments);
    const w = o === T.h ? 'h' : T.L && o === T.L.me ? 'me' : 'n', op = Object.assign({}, opt); let P = null; try { P = T.pose && T.pose(w, T.el, T.L, op, x, o); } catch (e) { if (!scnErr++) console.error(e); } P = P || {};
    const [u, q] = P.hop || [0, 0], X = Math.round(x + (P.dx || 0)), Y = y - u; T.at[w] = [X, y, Y]; ['lean', 'expr', 'left'].forEach(k => { if (P[k] != null) op[k] = P[k]; }); const sq = Math.max(q, P.sq || 0); if (sq) op.sq = sq;
    F7 = null; try { flSh(X, y, 8 - u * .4, .2); if (P.armB) flArm(o, X, Y, op.left ? 1 : -1, P.armB); const r = s0.call(this, c, o, X, Y, lying, now, op); if (P.armF) flArm(o, X, Y, op.left ? -1 : 1, P.armF); if (P.clap) flClap(o, X, Y, now, 1); return r; } finally { F7 = T; } }; }
const f7Wave = (now, a = 3) => a + (Math.floor(now / 170) % 2 ? 2 : 0);   // 揮手
const f7Bob = (el, a, T, up) => flHop(flLoop(el, a, T), up);
// ---------- 小東西 ----------
const f7Flag = (x, y, now) => { const s = Math.floor(now / 160) % 2; lfeArt(x, y - 10 - s, [[0, 0, 1, 11, '#8a5a34'], [1, 0, 7, 5, '#f7c94a'], [1, 0, 7, 1, '#fff3a0'], [3, 2, 3, 1, '#d8402e']]); };
const f7Vial = (x, y, k = 1) => lfeArt(x, y, [[1, 0, 2, 1, '#c08a54'], [1, 1, 2, 2, '#d8e0ea'], [0, 3, 4, 4, '#d8e0ea']].concat(k > 0 ? [[0, 5, 4, 2, '#9a62c8'], [0, 5, 1, 1, '#d0a8f0']] : []));
const f7Board = (x, y, now, wr) => { lfeArt(x, y, [[0, 0, 5, 5, '#fff6e8'], [0, 0, 5, 1, '#c08a54'], [1, 2, 3, 1, '#8b9bb4']]); if (wr) flPx(x + 3 + Math.sin(now / 60) * 1.5, y + 1, 1, 4, '#3f2631'); };   // 醫生胸前的小本子，不擋臉
const f7Plus = (x, y, el, a, n = 4) => { if (el < a) return; for (let i = 0; i < n; i++) { const k = ((el - a + i * 420) % 1700) / 1700; if (el - a < 1700 - i * 420 && k > (el - a) / 1700 + .01 && i) continue; flA(k > .7 ? (1 - k) / .3 : 1, () => { const X = x + (flR(i) - .5) * 26, Y = y - k * 20; flPx(X - 2, Y - 4, 5, 9, '#2f6a34'); flPx(X - 4, Y - 2, 9, 5, '#2f6a34'); flPx(X, Y - 2, 1, 5, '#b8f090'); flPx(X - 2, Y, 5, 1, '#b8f090'); }); } };
const f7Band = (x, y, k) => { if (k <= 0) return; const n = Math.ceil(k * 3); for (let i = 0; i < n; i++) flPx(x - 7, y - 5 + i, 4, 1, i === 1 ? '#e8dccc' : '#ffffff'); if (n > 2) flPx(x - 6, y - 5, 2, 1, '#d8402e'); };   // 纏在手臂上的繃帶
const f7Sweat = (x, y, now) => { for (let i = 0; i < 2; i++) { const k = ((now + i * 480) % 960) / 960; flA(1 - k, () => { flPx(x + (i ? 8 : -9), y - 19 + k * 9, 2, 3, '#8fd0f4'); flPx(x + (i ? 8 : -9), y - 19 + k * 9, 1, 1, '#ffffff'); }); } };
const f7Sigh = (x, y, el, a) => { const k = flK(el, a, a + 900); if (k > 0 && k < 1) flA(1 - k, () => { flPx(x + 6 + k * 10, y - 9 - k * 4, 4, 3, '#f4f0f8'); flPx(x + 9 + k * 13, y - 10 - k * 5, 3, 2, '#f4f0f8'); }); };
const f7Leaf = (X, Y, now, n = 5) => { for (let i = 0; i < n; i++) { const k = ((now / 1000 * (.16 + flR(i) * .08) + flR(i + 9)) % 1), x = X - 90 + k * 180, y = Y - 40 + k * 38 + Math.sin(k * 14 + i * 2) * 6; flA(Math.min(1, k * 6, (1 - k) * 6), () => { flPx(x, y, 3, 2, i % 2 ? '#d88a3a' : '#c0563f'); flPx(x + (Math.floor(now / 160 + i) % 2), y - 1, 2, 1, '#f0b860'); }); } };
const f7Coin = (x0, y0, x1, y1, el, a, n = 5) => { for (let i = 0; i < n; i++) { const k = flK(el, a + i * 90, a + i * 90 + 480); if (k <= 0 || k >= 1) continue; lfeArt(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 14, [[0, 0, 3, 3, '#f7c94a'], [0, 0, 1, 2, '#fff3a0']]); } };
const f7Smoke = (x, y, el, a, b) => { for (let i = 0; i < 7; i++) { const T = 1300, d = el - a - i * 190; if (d < 0 || el > b + 600) continue; const k = (d % T) / T; flA((1 - k) * .8, () => { const X = x + Math.sin(k * 6 + i * 2) * 6 + (i - 3) * 2, Y = y - 6 - k * 26, s = k < .5 ? 4 : 3; flPx(X - 2, Y - 2, s + 4, s + 4, '#4a2a5a'); flPx(X, Y, s, s, '#9a62c8'); }); } };
const f7Straw = (x, y, q, s) => { if (q < 0 || q > 460) return; const k = q / 460; for (let i = 0; i < 6; i++) flA(1 - k * k, () => flPx(x + (4 + flR(i + s) * 20) * k * (i % 3 ? 1 : -1), y - (8 + flR(i * 2 + s) * 14) * Math.sin(k * 2.5) + k * k * 14, 3, 1, i % 2 ? '#f4e0a0' : '#c0a050')); };
const f7Plant = () => f6Sp('f7plant', ['..g.g..', '.ggGgg.', 'gGgggGg', '..gGg..', '.oooop.'.replace('p', 'o'), '.ooooo.', '..rrr..']);
const f7Frame = () => f6Sp('f7frame', ['yyyyyyy', 'ycccccy', 'ycwccgy', 'yggGggy', 'yyyyyyy']);
const f7Pat = (el, a = 3700, b = 5000) => lfeIn(el, a, b);   // 你伸手拍拍他

// ① 陪他看醫生：他扶著手臂、痛得縮一下；到診所你扶著他一拐一拐走，醫生寫小本子、幫他纏繃帶；好了跳一下
f7Care('cdoc', {
  pose(w, el, L, o){ if (w === 'h') { if (el < 5600) return { dx:lfeIn(el, 1800, 3400) && el % 700 < 240 ? Math.floor(el / 60) % 2 : 0, sq:o.moving ? (Math.floor(el / 260) % 2) : el % 1400 < 700 ? 1 : 0, lean:1 };
      if (o.moving) return { sq:Math.floor(el / 260) % 2 * 2, lean:1 }; if (lfeIn(el, 9900, 10300)) return { expr:'surprise', hop:[1, 0] }; if (el < 11800) return { sq:el % 1500 < 700 ? 1 : 0 }; return { hop:lfeIn(el, 11800, 13100) ? f7Bob(el, 11800, 650, 6) : [0, 0], armF:lfeIn(el, 13100, 14400) ? f7Wave(el, 2) : 0 }; }
    if (el < 5600) return f7Pat(el) ? { armF:1, lean:1 } : null; if (o.moving) return { armF:2 }; return lfeIn(el, 11800, 14400) ? { sq:el % 900 < 200 ? 1 : 0 } : { lean:lfeIn(el, 8800, 11000) ? 1 : 0 }; },
  over(L, el, now, h, at){ const [x, y] = at.h || [L.X, L.Y]; if (el < 5600) { if (lfeIn(el, 600, 4800)) f7Sweat(x, y, now); return; } const X = L.X, Y = L.Y; if (el < 8600) { f7Sweat(x, y, now); return; }
    f7Board(X + 13, Y - 5, now, lfeIn(el, 8800, 9900)); if (lfeIn(el, 9900, 11600)) { const k = flK(el, 9900, 11400), a = el / 90; flPx(x - 4 + Math.cos(a) * 6, y - 3 + Math.sin(a) * 3, 2, 2, '#ffffff'); f7Band(x, y, k); flTwk(x - 5, y - 4, flK(el, 11200, 11600)); } else if (el >= 11600) f7Band(x, at.h[2], 1); f7Plus(x, y - 12, el, 11600, 3); } });

// ② 復健：他低頭看自己的腳；到診所扶著木欄杆一步一步走，醫生在旁邊寫；走穩了，你在後面拍手
f7Care('crehab', {
  pose(w, el, L, o){ if (w === 'h') { if (el < 5600) return { lean:lfeIn(el, 1800, 3500) ? 1 : 0, sq:lfeIn(el, 1800, 3500) ? 1 : 0, hop:lfeIn(el, 4300, 5000) ? f7Bob(el, 4300, 700, 4) : [0, 0] }; if (o.moving) return { sq:Math.floor(el / 340) % 2 * 2, lean:Math.floor(el / 680) % 2 ? 1 : 0 };
      if (el < 11600) return { dx:Math.round(Math.sin(el / 420) * 2), sq:Math.floor(el / 400) % 2, armB:1 }; return { hop:lfeIn(el, 11800, 13000) ? f7Bob(el, 11800, 640, 5) : [0, 0], armF:el > 13000 ? 4 : 0 }; }
    if (el < 5600) return f7Pat(el) ? { armF:1, lean:1 } : null; return el >= 11600 ? { clap:1, sq:el % 520 < 160 ? 1 : 0 } : lfeIn(el, 8600, 11600) ? { armF:el % 1400 < 700 ? 2 : 0 } : null; },
  under(L, el){ if (el < 5600 || L.X !== VD.clinic) return; const X = L.X, Y = L.Y; [-46, -26, -6].forEach(d => lfeArt(X + d, Y - 10, [[0, 0, 1, 10, '#8a5a34']])); lfeArt(X - 48, Y - 12, [[0, 0, 46, 1, '#e2b880']]); },
  over(L, el, now, h, at){ const [x, y] = at.h || [L.X, L.Y]; if (el < 5600) return; f7Board(L.X + 13, L.Y - 5, now, lfeIn(el, 8600, 11600)); if (el < 11600) f7Sweat(x, y, now); if (el >= 11600) { flTwk(x - 7, y - 20, flK(el, 11700, 12200)); flTwk(x + 8, y - 16, flK(el, 12000, 12500)); f7Plus(x, y - 12, el, 11700, 3); } } });

// ③ 戒癮：手抖、把魔藥瓶交給你；神殿裡祭司舉手、金光灑下來，身上的紫煙一縷一縷散掉
f7Care('cquit', {
  pose(w, el, L, o){ if (w === 'h') { if (el < 5600) return { dx:lfeIn(el, 1800, 3900) ? Math.floor(el / 70) % 2 : 0, lean:1, armF:lfeIn(el, 3300, 4200) ? 1 : 0 }; return { sq:o.moving ? 0 : el < 11000 ? 1 : 0, dx:lfeIn(el, 8600, 9800) ? Math.floor(el / 80) % 2 : 0, expr:lfeIn(el, 11000, 12800) ? 'serious' : null }; }
    if (el < 5600) return lfeIn(el, 3600, 4300) ? { armF:1 } : f7Pat(el, 4300, 5200) ? { lean:1 } : null; return lfeIn(el, 13000, 15200) ? { armF:f7Wave(el, 3) } : null; },
  under(L, el, now){ if (el < 5600 || L.X !== VD.temple) return; const X = L.X, Y = L.Y, a = flK(el, 7600, 9000) * (1 - flK(el, 14600, 15600)); f6Glow(X + 2, Y - 14, 40 + Math.sin(now / 400) * 2, .2 * a, '255,226,130'); [-34, 30, 38].forEach((d, i) => { lfeArt(X + d, Y - 6 - i % 2 * 2, [[0, 0, 3, 6 + i % 2 * 2, '#fff6e8']]); const f = Math.floor(now / 140 + i) % 2; flPx(X + d, Y - 11 - i % 2 * 2 - f, 3, 3 + f, '#f0953a'); flPx(X + d + 1, Y - 10 - i % 2 * 2, 1, 2, '#fff3a0'); }); },
  over(L, el, now, h, at){ const [x, y] = at.h || [L.X, L.Y]; if (el < 5600) { const m = at.me; if (lfeIn(el, 1800, 5200)) { const k = flIO(flK(el, 3600, 4100)), mx = m ? m[0] + 6 : x - 14; f7Vial(x - 9 + (mx - x + 9) * k, y - 9 - Math.sin(k * Math.PI) * 4); } return; }
    if (lfeIn(el, 8600, 12500)) { f7Smoke(x, y, el, 9000, 11000); for (let i = 0; i < 12; i++) { const k = ((el - 8600) / 1500 + flR(i)) % 1; flA(Math.min(1, (el - 8600) / 500, (12500 - el) / 500) * (1 - k * .5), () => flPx(x + 4 + (flR(i + 20) - .5) * 34, y - 42 + k * 40, 2, 2, i % 3 ? '#ffe68a' : '#ffffff')); } lfeArt(L.X + 8, L.Y - 15, [[0, 0, 3, 3, '#f7c282']]); flTwk(L.X + 9, L.Y - 18, (el % 900) / 900); }
    if (lfeIn(el, 11000, 12500)) flTwk(x, y - 24, flK(el, 11100, 11700)); } });

// ④ 去接他：他揹著小包站在門口張望，看到你就揮手、跳起來；你把一束花交給他，醫生在門口揮手
f7Care('cpick', {
  pose(w, el, L, o){ if (w === 'h') { if (el < 1300) return { left:Math.floor(el / 650) % 2 === 0 }; if (el < 3000) return { armF:f7Wave(el, 3), expr:'happy' }; if (el < 5000) return { hop:f7Bob(el, 3000, 700, 7), expr:'happy' }; return { lean:lfeIn(el, 6200, 7400) ? 1 : 0, sq:lfeIn(el, 6200, 7400) ? 1 : 0, hop:lfeIn(el, 7600, 9000) ? f7Bob(el, 7600, 700, 5) : [0, 0] }; }
    return lfeIn(el, 6000, 6700) ? { armF:2 } : { expr:el > 3000 ? 'happy' : null, armF:lfeIn(el, 700, 2600) ? f7Wave(el, 3) : 0 }; },
  under(L, el, now){ const X = L.X, Y = L.Y; if (el >= 3000) flConf(X - 8, Y, el, 3000, 22, 60); if (el >= 6500) flPetals(X - 60, X + 50, Y - 60, Y + 4, el, 6500, 10); rPerson('doctor', X + 24, Y - 2, true); if (lfeIn(el, 6200, 10500)) lfeArt(X + 14, Y - 13 - Math.floor(el / 200) % 2 * 2, [[0, 0, 3, 3, '#f7c282'], [1, 3, 2, 3, '#ffffff']]); },
  over(L, el, now, h, at){ const [x, y, yy] = at.h || [L.X, L.Y, L.Y], m = at.me; lfeBag(x + 4, yy); if (m) { const k = flIO(flK(el, 6000, 6500)); flPut(flPosy(), m[0] + 8 + (x - 7 - m[0] - 8) * k, (k < 1 ? m[1] : yy) - 3); } f6Birds(L.X - 52, L.Y + 7, el, 3, 1500); } });

// ⑤ 特訓：你揮小旗子；每一劍都有刀光和稻草屑，最後一劍特別大，教練拍手
const f7Hit = el => el < 8800 ? -1 : (F7 ? F7.now : performance.now()) % 700,   // 跟 care.js 揮劍同一個鐘（每 0.7 秒一輪）
  F7_BIG = 13700;
f7Care('ctrain', {
  pose(w, el, L, o){ if (w === 'h') { if (el < 5600) return { hop:lfeIn(el, 2000, 5000) && L.me ? f7Bob(el, 2000, 800, 4) : [0, 0], armF:lfeIn(el, 2400, 3500) ? 4 : 0 }; if (o.moving) return { sq:Math.floor(el / 180) % 2 }; if (el < 8800) return { sq:1 }; const q = f7Hit(el); return { dx:q > 100 && q < 380 ? el > F7_BIG ? 6 : 3 : 0, lean:q > 80 && q < 380 ? 1 : 0, sq:q < 90 ? 2 : 0 }; }
    if (el < 5600) return f7Pat(el) ? { armF:2 } : null; return el >= 8800 ? { hop:f7Bob(el, 8800, 700, el > 10500 ? 7 : 4), armF:f7Wave(el, 2) } : null; },
  over(L, el, now, h, at){ if (el < 5600) return; const X = L.X, Y = L.Y, [x, y] = at.h || [X, Y], m = at.me; if (el < 8400) f6Dust(x, y, el % 420, 0, 3); if (m && el >= 8800) f7Flag(m[0] + 7, m[2] - 9, now); if (el < 8800) return; const q = f7Hit(el), i = Math.floor(now / 700), big = el > F7_BIG - 10;
    f6Arc(x + 5, y - 9, 1, (q - 80) / 260, big ? 17 : 13, big); f7Straw(X + 6, y - 14, q - 160, i); if (q > 160 && q < 420) flBurst(X + 4, y - 14, q, 160, big ? 14 : 6, ['#fff3c0', '#f7c94a', '#ffffff'], i, big ? 34 : 18, 260); if (i % 2) f7Sweat(x, y, now); f6Dust(x - 4, y, q, 100, 4); if (el > 12000) { const on = Math.floor(now / 130) % 2; lfeArt(X + 13 - (on ? 0 : 3), Y - 9, [[0, 0, 2, 3, '#f7c282']]); if (on) flPx(X + 10, Y - 13, 1, 2, '#fff6a8'); } } });

// ⑥ 零用錢：他腳尖在地上畫圈；你遞錢袋、金幣叮叮跳；他打開袋口，金光照臉，抱著跳兩下再鞠躬
f7Care('callow', {
  pose(w, el, L, o){ if (w === 'h') { if (o.moving) return null; if (el < 4400) return { dx:Math.round(Math.sin(el / 260) * 1.4), lean:el > 3400 ? 1 : 0 }; if (lfeIn(el, 4800, 6200)) return { hop:f7Bob(el, 4800, 700, 7) }; if (lfeIn(el, 6400, 7800)) return { lean:1, sq:1, expr:'surprise' }; if (lfeIn(el, 8000, 8900)) return { lean:2, sq:2 }; return { armF:el > 9100 ? f7Wave(el, 3) : 0 }; }
    return lfeIn(el, 3400, 4700) ? { armF:1, lean:1 } : el > 9100 ? { armF:f7Wave(el, 3) } : lfeIn(el, 4800, 6200) ? { sq:el % 700 < 200 ? 1 : 0 } : null; },
  over(L, el, now, h, at){ const [x, y, yy] = at.h || [L.X, L.Y, L.Y]; f7Coin(L.X, L.Y - 12, x - 5, y - 9, el, 4300, 6); flBurst(x - 5, y - 9, el, 4500, 9, ['#fff3a0', '#f7c94a', '#ffffff'], 3, 22, 520); if (el >= 6000) { carePurse(x - 9, yy - 8); if (lfeIn(el, 6400, 7900)) { const a = Math.sin(flK(el, 6400, 7900) * Math.PI); flGlow(x - 6, y - 12, 13, .32 * a, '255,220,110'); [0, 1, 2].forEach(i => flTwk(x - 10 + i * 5, y - 14 - i % 2 * 4, flK(el, 6500 + i * 330, 7000 + i * 330))); } } } });

// ⑦ 拐杖、義足：你從背後拿出來，他試走、敲敲地；義足發藍光，他試跳一下跳得好高
f7Care('caid', {
  pose(w, el, L, o){ if (w === 'h') { if (el < 5600) return o.moving ? { sq:Math.floor(el / 280) % 2 * 2, lean:1 } : { sq:1, lean:lfeIn(el, 2600, 3600) ? 1 : 0 }; if (L.it.a) { if (lfeIn(el, 5600, 6600)) return { lean:2, sq:1 }; if (lfeIn(el, 6700, 8800)) return { hop:f7Bob(el, 6700, 1050, 15) }; } else if (lfeIn(el, 6200, 8800)) return { dx:Math.round(Math.sin((el - 6200) / 413) * 4), sq:el % 640 < 160 ? 1 : 0 }; return null; }
    return lfeIn(el, 2200, 5800) ? { armF:1, lean:lfeIn(el, 4800, 5600) ? 1 : 0 } : lfeIn(el, 6700, 8800) ? { clap:1 } : el > 9000 ? { armF:f7Wave(el, 3) } : null; },
  over(L, el, now, h, at){ const X = L.X, Y = L.Y, [x, y, yy] = at.h || [X, Y, Y], leg = (a, b) => { lfeArt(a, b, [[0, -7, 3, 5, '#9aa4b0'], [0, -7, 1, 5, '#d8e0ea'], [0, -2, 5, 2, '#5a4a6a'], [1, -5, 1, 2, '#8fe0ff']]); }; flBurst(X + 6, Y - 8, el, 5600, 10, ['#fff3a0', '#8fe0ff', '#ffffff'], 5, 24, 560);
    if (L.it.a) { if (lfeIn(el, 2200, 5600)) { leg(X + 5, Y - 5); flGlow(X + 7, Y - 9, 9, .22 + .06 * Math.sin(now / 200), '120,210,255'); } else if (el >= 5600) { flPx(x + 1, yy - 2, 3, 2, '#8fe0ff'); flPx(x + 1, yy - 1, 3, 1, '#d8e0ea'); flGlow(x + 2, yy - 1, 7, .24 + .08 * Math.sin(now / 180), '120,210,255'); if (lfeIn(el, 6700, 8800)) { const q = (el - 6700) % 1050; f6Dust(x, y, q, 110, 6); f6Dust(x, y, q, 500, 4); if (q > 110 && q < 470) for (let i = 0; i < 4; i++) flA(1 - (q - 110) / 360, () => flPx(x + i * 3 - 4, y - 3 - i % 2 * 3, 1, 4, '#8fe0ff')); } } }
    else if (lfeIn(el, 6200, 8800)) { const q = (el - 6200) % 640; if (q < 300) { const k = q / 300; flA(1 - k, () => { flPx(x - 8 - k * 4, y, 2, 1, '#f4e4c0'); flPx(x - 4 + k * 4, y, 2, 1, '#f4e4c0'); }); } } if (el >= 5700) flTwk(x + 9, y - 21, flK(el, 5800, 6400)); } });

// ⑧ 送馬：等他的時候你拿刷子幫牠刷毛；他嚇一跳往後跳，伸手摸摸，馬低頭蹭他、蹄子踏兩下；最後灑彩紙
f7Care('chorse', {
  pose(w, el, L, o){ if (w === 'h') { if (o.moving) return null; if (lfeIn(el, 6000, 6900)) return { hop:f7Bob(el, 6000, 900, 10), dx:Math.round(5 * flK(el, 6000, 6500)), expr:'surprise' }; if (lfeIn(el, 6900, 8800)) return { dx:Math.round(5 * (1 - flK(el, 7400, 8600))), expr:'surprise' }; if (lfeIn(el, 8800, 11600)) return { armF:1 + (Math.floor(el / 260) % 2), lean:1 }; return { hop:lfeIn(el, 11800, 13400) ? f7Bob(el, 11800, 720, 8) : [0, 0], armF:lfeIn(el, 13400, 15600) ? 1 + Math.floor(el / 260) % 2 : 0 }; }
    if (el < 3000) return { armF:1 + (Math.floor(el / 240) % 2) * 2, lean:Math.floor(el / 240) % 2 }; return lfeIn(el, 8800, 11600) ? { armF:2 } : el >= 11600 ? { clap:1, sq:el % 560 < 160 ? 1 : 0 } : { hop:lfeIn(el, 4200, 5600) ? f7Bob(el, 4200, 700, 3) : [0, 0] }; },
  under(L, el){ if (el >= 11600) { flConf(L.X, L.Y, el, 11600, 34, 74); flNotes(L.X, L.Y - 26, el, 12400, 3, 44); } },
  over(L, el, now, h, at){ const X = L.X, Y = L.Y, [x, y] = at.h || [X + 22, Y], m = at.me; if (el < 3000 && m) { const s = Math.floor(el / 240) % 2; lfeArt(m[0] + 9 + s * 3, Y - 12 - s * 2, [[0, 0, 5, 2, '#c08a54'], [0, 2, 5, 1, '#fff6e8']]); flTwk(X - 1, Y - 15, (el % 760) / 760); } if (lfeIn(el, 3000, 6000)) { const q = el % 900; f6Dust(X + 9, Y + 1, q, 80, 3); } if (lfeIn(el, 6000, 6700)) f6Dust(x, y, el, 6060, 6); if (lfeIn(el, 8800, 11600)) { flHearts(X + 46, Y - 8, el, 9000, 3); f6Dust(X + 8, Y + 1, (el - 8800) % 1300, 100, 3); } } });

// ⑨ 搬家：扛箱子流汗；到了他跳起來轉一圈；箱子放下揚起灰，蓋子打開，盆栽、相框、杯子一樣一樣跳出來擺好
const F7_BOX = [[8300, -24, () => f7Plant()], [8650, -33, () => f7Frame()], [9000, 5, () => f6Cup()]];
f7Care('cmove', {
  pose(w, el, L, o){ if (w === 'h') { if (o.moving) return { sq:Math.floor(el / 300) % 2 }; if (lfeIn(el, 4600, 7600)) return { hop:f7Bob(el, 4600, 720, 8), left:Math.floor((el - 4600) / 720) % 2 === 1 }; return lfeIn(el, 8000, 9000) ? { armF:3 } : null; }
    if (o.moving) return { sq:Math.floor(el / 300) % 2 + 1, lean:1 }; if (lfeIn(el, 7700, 8200)) return { lean:1, sq:3 }; return el > 8300 ? { armF:lfeIn(el, 9400, 10800) ? f7Wave(el, 3) : 0 } : { sq:1 }; },
  under(L, el){ if (el >= 4500) flConf(L.X - 6, L.Y, el, 4500, 20, 56); },
  over(L, el, now, h, at){ const X = L.X, Y = L.Y, m = at.me; if (el < 7800 && m) { f7Sweat(m[0], Y, now); if (el < 4500) f6Dust(m[0] - 4, Y, el % 460, 0, 3); } f6Dust(X - 8, Y + 3, el, 8000, 7); if (el >= 8150) lfeArt(X - 13, Y + 1 - 2, [[-3, 0, 3, 1, '#d8a868'], [10, 0, 3, 1, '#d8a868']]);
    F7_BOX.forEach(([t, dx, art], i) => { const k = flK(el, t, t + 520); if (k <= 0) return; const u = Math.sin(k * Math.PI) * 16; flPut2(art(), X - 8 + (dx + 0) * flO(k), Y + 5 - u, false); flTwk(X - 8 + dx, Y - 6, flK(el, t + 480, t + 950)); }); } });

// ⑩ 搬回去：風吹落葉，他走幾步回頭看一眼；放下行李嘆口氣，貓走過來蹭他，他蹲下摸摸
f7Care('cback', {
  pose(w, el, L, o){ if (w !== 'h') return null; if (lfeIn(el, 2200, 3000)) return { left:true, lean:1 }; if (o.moving) return { lean:1, sq:Math.floor(el / 380) % 2 }; if (el < 6600) return { sq:lfeIn(el, 5300, 6300) ? 2 : 0, lean:1 }; return { sq:3, armF:1, expr:'normal' }; },
  over(L, el, now, h, at){ const X = L.X, Y = L.Y, [x, y] = at.h || [X, Y]; f7Leaf(X, Y, now, 6); f6Dust(x - 7, Y, el, 5000, 5); f7Sigh(x, y, el, 5400); f7Sigh(x, y, el, 2300); const k = flIO(flK(el, 5000, 6500)); if (k > 0) flA(flK(el, 5000, 5500), () => flPut2(f6Cat(k < 1 ? 2 : Math.floor(now / 500) % 2), X + 62 - 52 * k, Y + 3 - (k < 1 ? Math.floor(el / 150) % 2 : 0), k < 1)); flHearts(X + 32, Y - 4, el, 6800, 2); } });
