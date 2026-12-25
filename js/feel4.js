// §H0-細　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · feel4.js：第三批新做的大事演出（方絢 12/22「應該要有動畫的也抓出來」缺-5、缺-6、缺-7）
//   一、流行病：診所門口排隊、醫生跑來跑去、他也咳了起來；那幾週村民戴口罩、會咳嗽
//   二、魔物大潮：地面震、天色變紅、遠處一大群黑影跑過；那三個月怪物眼睛發紅光
//   三、魔王復活：天變暗、遠方城堡亮起來　四、魔王攻進村子：踩進來、屋頂破掉、隔天大家修房子
//   只管畫面，不改數值；接在 feel3.js 後面
'use strict';
// 整個畫面蓋一層顏色（天色變化用）
const f4Veil = (c, a) => { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); };
// 上面深、下面淺的一層（一格一格的格子點過渡，跟背景同一種畫法）
const f4Sky = (Y, hh, c, a) => { if (a <= 0) return; const x0 = Math.floor(cam.x - 200 / cam.z) - 60, w = 400 / cam.z + 120; const T = Math.round(Y - hh), n = 14, b = Math.ceil(hh / n); for (let i = 0; i < n; i++) flA(a * (1 - i / n), () => flPx(x0, T + i * b, w, b, c)); };
// 遠方的東西畫完以後，把前面那排房子和村口大門再蓋上去（它們才會在後面）
function f4Front(){ const st = Math.max(1, Math.min(4, ofStage())), hw = 200 / cam.z; VSLOTS.forEach(b => { if (b.t !== 0 || !b.r || b.r[0] > cam.x + hw || b.r[0] + b.r[2] < cam.x - hw) return; const im = BFIMG[fName(b.k, b.i, st, HOME_B)]; if (im && im.complete && im.naturalWidth) ctx.drawImage(im, b.r[0], b.r[1]); }); }
// 閃電：一格一格折下來
function f4Bolt(x, y0, y1, s, a){ if (a <= 0) return; let X = x; const n = 9; flA(a, () => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / n, hh = (y1 - y0) / n, nx = X + (flR(i * 3 + s) - .5) * 16; for (let j = 0; j < hh; j += 2) { const q = X + (nx - X) * j / hh; flPx(q - 2, y + j, 5, 2, '#c9a8ff'); flPx(q - 1, y + j, 3, 2, '#ffffff'); } X = nx; } }); }
// 口罩和咳嗽
const f4Mask = (x, y, left) => { const X = Math.round(x) - (left ? 5 : 2), Y = Math.round(y) - 7; flPx(X, Y, 7, 3, '#ffffff'); flPx(X, Y + 2, 7, 1, '#c8dcea'); flPx(X + (left ? 7 : -1), Y, 1, 1, '#c8dcea'); };
function f4Cough(x, y, d, t, T = 1700){ const q = ((t % T) + T) % T; if (q > 620) return 0; const k = q / 620; flA((1 - k) * .9, () => { for (let i = 0; i < 3; i++) flPx(x + d * (7 + k * (6 + i * 3)), y - 6 - i * 2 - k * 3, 3 - (i % 2), 2, i % 2 ? '#d8e8c8' : '#f4fae8'); }); return q < 300 ? (Math.floor(q / 75) % 2 ? 2 : 1) : 0; }
const f4Sick = (o, x, y, now, s, opt = {}) => { const d = opt.left ? -1 : 1, c = opt.moving ? 0 : f4Cough(x, y, d, now + s * 430, 1500 + s * 190), Y = flMan(o, x, y, now, Object.assign({ sq:c, lean:c ? 2 : 0, shut:c > 0, expr:'sick' }, opt)); f4Mask(x + (c ? d * 2 : 0), Y + (c || 0), opt.left); };

// ---------- 一、流行病（plague） ----------
const F4_DOC = { seed:'f4-doc', name:'', sex:'m', age:46, _cloth:'#f4f4f8' };
const f4Med = () => flSp('med', ['.ww.', 'kwwk', 'cggc', 'cwwc', 'cccc'].map(r => r.replace(/k/g, 's')));
LFED.plague = { x:() => VD.clinic, dur:() => 14500, leg:'在診所門口', crowd:5, start:L => { L.endX = L.X - 30; },
  cam:el => { const a = flTri(el, 7600, 8800, 13400, 14400); return [-20 * a, 3 * a, 1 + .2 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2600, X - 100, X - 32), QX = [14, 30, 46, 62, 78];
    f4Veil('#9ab86a', .1 * flK(el, 0, 1200) * (1 - flK(el, 13600, 14500)));
    // 排隊的人：領到藥的往前走進診所，後面的往前補一格
    const st = flIO(flK(el, 5200, 6000));
    QX.forEach((d, i) => { const x = X + d - 16 * st, inn = i === 0 ? st : 0; flA(1 - inn, () => f4Sick(lfeWho(L, i), x, Y, now, i, { left:true, moving:st > 0 && st < 1 })); });
    // 醫生：從診所跑出來發藥、跑回去、再跑出來扶他
    const dr = el < 1500 ? [X + 2, 0, 0] : el < 2400 ? [X + 2 + 28 * flK(el, 1500, 2400), 1, 0] : el < 3300 ? [X + 30, 0, 0] : el < 4200 ? [X + 30 - 28 * flK(el, 3300, 4200), 1, 1] : el < 5000 ? [X + 2, 0, 0] : el < 10400 ? [X + 2 + 0, 0, 0] : el < 11300 ? [X + 2 - 24 * flK(el, 10400, 11300), 1, 1] : [X - 22, 0, 1];
    const out = el < 1500 ? flK(el, 1200, 1500) : 1, give = lfeIn(el, 2400, 3300) || lfeIn(el, 4300, 5200);
    flA(out, () => { const y = flMan(F4_DOC, dr[0], Y + 3, now, { moving:!!dr[1], left:!!dr[2], armF:give ? 2 : lfeIn(el, 11300, 13800) ? 2 : 0, expr:'serious' }); f4Mask(dr[0], y, !!dr[2]); if (give) flPut(f4Med(), dr[0] + (dr[2] ? -11 : 11), Y - 3); if (dr[1]) { flStep(dr[0], Y + 3, now, !!dr[2], 4); for (let i = 0; i < 2; i++) { const k = f3Lp(now, 560, i * 280); flA(1 - k, () => flPx(dr[0] + (dr[2] ? 7 : -7), Y - 16 + k * k * 9 - k * 6, 2, 2, '#9ad8ff')); } } });
    // 他走過來 → 扶住一位站不穩的 → 自己也咳起來 → 蹲下
    const cg = el >= 7800 ? f4Cough(w.x, Y, 1, el - 7800, 1300) : 0, down = el >= 10000, wob = lfeIn(el, 9000, 10000) ? Math.round(Math.sin(el / 90) * 2) : 0;
    if (me) { const m = lfeW(el, 300, 3200, X - 122, X - 56), run = lfeW(el, 9900, 10500, 0, 11); flMan(me, m.x + run.x, Y, now, { moving:m.mv || run.mv, armF:el >= 10500 ? 2 : 0, expr:el >= 7800 ? 'nervous' : 'normal' }); }
    flMan(h, w.x + wob, Y, now, { moving:w.mv, crouch:down, sq:cg, lean:cg ? 2 : 0, shut:cg > 0 || down && (el % 2200) < 1100, expr:el >= 7800 ? 'sick' : el >= 2600 ? 'nervous' : 'normal' });
    if (lfeIn(el, 2700, 4000)) emoAt('驚訝', w.x, Y - 25, now); if (lfeIn(el, 3300, 5600)) lfeSay(w.x, Y - 42, SIX('……這麼多人。藥夠嗎？', '怎、怎麼會……早上還好好的啊。', '喂喂！！怎麼大家都倒了！！', '……排隊排到門外。不是好事。', '怎麼……大家都在咳……', '咦？今天，怎麼沒有人在笑……'), h); if (lfeIn(el, 5700, 7700)) lfeSay(X + 32, Y - 42, '咳、咳咳……站不起來了……'); if (lfeIn(el, 8000, 10200)) lfeSay(w.x, Y - 42, SIX('咳……失禮了。我好像，也……', '咳……沒有！我只是喉嚨癢！……咳。', '咳！！……咦？聲音，出不來……', '咳……這次，是真的想躺……', '咳……騙人，不會吧……我也……', '咳……嘿嘿，好像……輪到我了……'), h);
    if (el >= 9000) { emoAt('生病', w.x, Y - (down ? 21 : 25), now); } if (lfeIn(el, 11400, 13700)) lfeSay(X - 16, Y - 42, '你也燒起來了！快，進來躺著！'); } };

// ---------- 二、魔物大潮（surge） ----------
const F4_BK = new Map(); const f4Black = (t, f, c = '#3a1826') => { const k = t + f + c; let q = F4_BK.get(k); if (!q) { const m = monCanvas(monKey(t, 0, false), 'idle', f); q = sceCv(m.width, m.height); const g = q.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, q.width, q.height); F4_BK.set(k, q); } return q; };
// 一大群黑影往左跑：三排，越遠越小越淡；眼睛兩點紅
function f4Horde(X, Y, k, now, n = 42){ for (let r = 2; r >= 0; r--) for (let i = r; i < n; i += 3) { const x = X + 130 + i * 7 + r * 4 - k * (n * 7 + 330) * (1 - r * .06), z = .8 - r * .14, hop = Math.abs(Math.sin(now / 95 + i * 1.7)) * 4 * z, t = 'z' + i % 7 + 'abcd'[(i * 5 + r) % 4], im = f4Black(ART.mon[t] ? t : 'z' + i % 7 + 'a', Math.floor(now / 130 + i) % 4, ['#2c1220', '#4a2030', '#6a3040'][r]), y = Y - r * 9 - hop, W = im.width * z, H = im.height * z; ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(im, -W / 2, Math.round(y - H), W, H); ctx.restore(); flPx(x - 4 * z, y - H * .58, 2, 2, '#ff4030'); flPx(x + 1, y - H * .58, 2, 2, '#ff4030');
    const q = f3Lp(now, 500, i * 90); flA((1 - q) * .55, () => flPx(x + 8 + q * 9, Y - r * 9 - q * 5, 4, 3, '#c98a70')); } }
LFED.surge = { x:() => VD.gate - 26, dur:() => 12500, leg:'在村口', crowd:3, start:L => { L.endX = L.X - 6; },
  cam:el => { const a = flTri(el, 2600, 3800, 9000, 10600); return [18 * a, -4 * a, 1 + .06 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2300, X - 80, X - 6), red = flIO(flK(el, 2200, 3800)) * (1 - .45 * flIO(flK(el, 10400, 12400))), rum = lfeIn(el, 2200, 9000) && !flCalm, jt = rum ? Math.round(Math.sin(el / 31)) : 0;
    f4Sky(Y - 24, 130, '#b02a2a', .5 * red);
    if (el >= 3400 && el < 9800) { f4Horde(X, Y - 26, flK(el, 3400, 9600), now); f4Front(); }
    f4Veil('#c03a2a', .13 * red);
    if (rum) for (let i = 0; i < 9; i++) { const k = f3Lp(el, 420, i * 97); flPx(X - 78 + i * 19 + flR(i) * 8, Y + 4 - Math.sin(k * Math.PI) * 4, 2, 2, i % 2 ? '#8a5a48' : '#c9b090'); }   // 地上的小石子一直跳
    [[-52, 0], [-34, 1], [24, 2]].forEach(([d, i]) => { const o = lfeWho(L, i), fl = flIO(flK(el, 4200 + i * 250, 5600 + i * 250)), x = X + d - (d > 0 ? 62 : 26) * fl, mv = fl > 0 && fl < 1; flMan(o, x, Y + (i === 2 ? 3 : -2), now, { left:mv, moving:mv, crouch:fl >= 1, dy:jt * (i % 2), expr:el >= 2400 ? 'nervous' : 'normal' }); if (lfeIn(el, 2500, 4200)) emoAt('驚訝', x, Y - 25, now); });
    if (me) { const m = lfeW(el, 300, 2900, X - 104, X - 22); flMan(me, m.x, Y, now, { moving:m.mv, lean:el >= 3400 && el < 9000 ? -1 : 0, expr:el >= 2400 ? 'nervous' : 'normal' }); }
    const arm = el >= 5200; flMan(h, w.x, Y, now, { moving:w.mv, dy:jt, armed:arm, sq:lfeIn(el, 5200, 5450) ? 2 : 0, lean:arm && el < 9400 ? 1 : 0, expr:el >= 2400 ? 'serious' : 'normal' });
    if (lfeIn(el, 2700, 4300)) lfeSay(w.x, Y - 42, SIX('……地在震。', '什、什麼聲音？', '地在跳耶！！', '……有東西來了。好大的東西。', '地、地在動……', '咦？我的腳在跳舞？'), h); if (lfeIn(el, 5000, 7600)) lfeSay(X - 26, Y - 42, '怪來了！！快躲起來！！'); if (lfeIn(el, 9800, 12300)) lfeSay(w.x, Y - 42, SIX('……比平常兇。明天，要多帶一瓶藥。', '哼，兇什麼兇。……是真的很兇耶。', '外面的，變強了！！我也要變強！！', '……兇成這樣，更不想出門了。', '牠、牠們的眼睛是紅的……', '嗯……牠們今天，心情不太好呢。'), h); if (rum && Math.floor(el / 1100) !== L.sk) { L.sk = Math.floor(el / 1100); ffShake(2, now); } } };
// 那三個月：野外的怪眼睛發紅光。眼睛＝臉上被淺色包住的深色小點
const f4On = surgeIs, F4_EYE = new WeakMap();
function f4Eyes(src, key = ''){ let c = F4_EYE.get(src); if (c) return c; const W = src.width, H = src.height; c = sceCv(W, H); const g = c.getContext('2d'); g.drawImage(src, 0, 0); const D = g.getImageData(0, 0, W, H), d = D.data, at = (x, y) => (y * W + x) * 4, dk1 = (x, y) => x >= 0 && y >= 0 && x < W && y < H && f3Dk(d, at(x, y)), seen = new Uint8Array(W * H), L = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (seen[y * W + x] || !dk1(x, y)) continue; const Q = [[x, y]], P = []; seen[y * W + x] = 1; let edge = 0; while (Q.length) { const [a, b] = Q.pop(); P.push([a, b]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + i, Y = b + j; if (X < 0 || Y < 0 || X >= W || Y >= H || d[at(X, Y) + 3] < 100) { edge = 1; continue; } if (!seen[Y * W + X] && dk1(X, Y)) { seen[Y * W + X] = 1; Q.push([X, Y]); } } } if (!edge && P.length <= 6) L.push(P); }
  const bat = /^z3c/.test(key), gol = /^z3d/.test(key), crab = /^z4d/.test(key); if (bat || gol || crab) { L.length = 0; for (let y = 0; y < H * .6; y++) for (let x = 0; x < W; x++) { const i = at(x, y); if (d[i + 3] > 100 && (crab ? d[i] + d[i + 1] + d[i + 2] > 740 : bat ? d[i] > 190 && d[i + 1] > 150 && d[i + 2] < 130 : d[i + 1] > 170 && d[i + 1] > d[i] + 40 && y < H * .4)) L.push([[x, y]]); } }   // 蝙蝠、石魔像、螃蟹的眼睛本來就是亮的
  L.sort((a, b) => a[0][1] - b[0][1]); const top = L.length ? L[0][0][1] : 0; L.filter(P => P[0][1] <= top + 1).slice(0, 2).forEach(P => P.forEach(([x, y]) => { const i = at(x, y); d[i] = 255; d[i + 1] = 52; d[i + 2] = 40; })); g.putImageData(D, 0, 0); F4_EYE.set(src, c); return c; }

{ const m0 = monCanvas; monCanvas = function(key, kind){ const c = m0.apply(this, arguments); return c && kind !== 'hurt' && kind !== 'pic' /* 圖鑑的圖照平常 */ && /^z\da?[a-d]?$/.test(key) /* 精英圖（z0e）眼睛本來就紅 */ && f4On() ? f4Eyes(c, key) : c; }; }

// ---------- 三、魔王復活 ----------
const f4King = (x, y, z, now, o = {}) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(z, z); ctx.translate(-Math.round(x), -Math.round(y)); drawMonster(ctx, 'bonekingrv' /* §C3 復活的樣子 */, Math.round(x), Math.round(y), o.kind || 'idle', o.f ?? Math.floor(now / 240) % 4, false, o.left !== false, undefined, o.sq, o.lift); ctx.restore(); };
const f4Cas = on => akArt('f4_cas' + on, 64, 46, r => { const a = '#33213f', b = '#4a3058', w = on ? '#ff5a4a' : '#22142e'; r(4, 22, 56, 24, a); [0, 14, 42, 56].forEach((x, i) => { const t = [16, 6, 6, 16][i]; r(x, t, 8, 46 - t, a); r(x, t, 2, 46 - t, b); r(x + 1, t - 3, 6, 3, a); r(x + 3, t - 6, 2, 3, a); r(x + 3, t + 6, 2, 4, w); }); r(25, 6, 14, 40, a); r(25, 6, 3, 40, b); r(27, 2, 10, 4, a); r(30, -2 + 2, 4, 3, a); [10, 20, 30].forEach(y => { r(29, y, 2, 4, w); r(34, y, 2, 4, w); }); for (let x = 5; x < 60; x += 6) r(x, 20, 3, 2, a); });
LFED.rvup = { x:() => VD.gate - 26, dur:() => 13500, leg:'抬頭看著遠方', crowd:4, start:L => { L.endX = L.X - 6; },
  cam:el => { const a = flTri(el, 3000, 4600, 11200, 13000); return [6 * a, -24 * a, 1 - .06 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2200, X - 80, X - 6), dk2 = flIO(flK(el, 1800, 4000)) * (1 - flIO(flK(el, 12000, 13400))), rise = flIO(flK(el, 4200, 6200)), lit = flIO(flK(el, 6300, 7000)), CX = X + 27, CY = Y - 72, laugh = lfeIn(el, 7600, 10600);
    f4Sky(Y - 10, 170, '#2a1440', .8 * dk2);
    const B = [5200, 6300, 7500, 9600], bi = B.findIndex(t => el >= t && el < t + 420), ba = bi >= 0 ? 1 - (el - B[bi]) / 420 : 0; if (bi >= 0 && bi !== L.b) { L.b = bi; ffShake(bi === 1 ? 4 : 2, now); }
    if (rise > 0) flA(rise * Math.min(1, dk2 * 1.4), () => { const c = f4Cas(0), c1 = f4Cas(1), cy = Math.round(CY + 14 - c.height + (1 - rise) * 16); // 遠方的城堡從黑霧裡浮出來，窗戶一扇一扇亮起紅光
      [[40, .14], [28, .16], [17, .2]].forEach(([r, a]) => flA(a * lit, () => { for (let y = 0; y < 96; y += 3) flPx(CX - r * (.6 + y / 240), CY - 96 + y, r * 2 * (.6 + y / 240), 3, '#b04ae0'); })); ctx.drawImage(c, Math.round(CX - c.width / 2), cy); flA(lit, () => ctx.drawImage(c1, Math.round(CX - c.width / 2), cy)); for (let i = 0; i < 14; i++) { const q = f3Lp(now, 4200, i * 300); flA(Math.sin(q * Math.PI) * .7, () => flPx(CX - 52 + i * 8 + Math.sin(q * 5 + i) * 6, CY + 8 - q * 9 + (i % 3) * 3, 14, 5, i % 2 ? '#4a3058' : '#5c3c6c')); } });
    if (dk2 > 0) { if (rise > 0) f4Front(); f4Veil('#241438', .42 * dk2); }
    if (bi >= 0) { f4Bolt(CX + [-44, 0, 46, -30][bi], CY - 110, bi === 1 ? CY - 34 : CY - 6, bi * 7, ba); f4Veil('#e8d8ff', .34 * ba * ba); }
    if (lit > 0) flA(lit * dk2, () => { const k = flBack(flK(el, 7000, 7500)), by = CY + 2 - 8 * k + (laugh ? Math.round(Math.sin(el / 70)) * 2 : 0); if (el >= 7000) { flBurst(CX, by, el, 7000, 18, ['#b04ae0', '#ffffff', '#e84a4a'], 6, 52, 800); f4King(CX, by, .75 * Math.max(.2, k), now, { kind:laugh ? 'laugh' : 'idle', f:laugh ? Math.floor(now / 140) % 4 : undefined, lift:Math.round(Math.sin(now / 420) * 1.5) + 1 }); } });
    [[-56, 0], [-38, 1], [16, 2], [34, 3]].forEach(([d, i]) => { const o = lfeWho(L, i), sh = el >= 6300, x = X + d + (sh ? Math.round(Math.sin(now / 34 + i * 2)) * .6 : 0); flMan(o, x, Y + (i % 2 ? 2 : -2), now, { left:d > 34, crouch:el >= 7600 + i * 200 && el < 12000, expr:el >= 2200 ? 'nervous' : 'normal' }); if (lfeIn(el, 4400, 6200) && i % 2) emoAt('驚訝', x, Y - 25, now); });
    if (me) { const m = lfeW(el, 300, 2800, X - 104, X - 21); flMan(me, m.x, Y, now, { moving:m.mv, expr:el >= 2200 ? 'nervous' : 'normal' }); }
    flMan(h, w.x, Y, now, { moving:w.mv, armed:el >= 10600, sq:lfeIn(el, 10600, 10850) ? 2 : 0, armF:0, lean:el >= 10600 ? 1 : 0, expr:el >= 4400 ? 'serious' : 'normal' });
    if (lfeIn(el, 2300, 4200)) lfeSay(w.x, Y - 42, SIX('……天黑了。現在，才中午。', '天、天怎麼黑了？誰關的？', '誰把太陽吃掉了！！', '……天黑了？那，可以睡了嗎。', '天、天怎麼黑了……不要啦……', '咦？太陽公公呢？'), h); if (laugh) lfeSay(CX + 16 /* 不要被左上角的面板遮住 */, CY - 60, '哈哈哈……本王又回來了！'); if (lfeIn(el, 10800, 13200)) lfeSay(w.x, Y - 42, h.bossKill > 0 ? SIX('你來幾次，我就站在這裡幾次。', '又是你？……我都打膩了！', '又來！？好！！再打一次！！', '……又來。你都不用睡覺嗎。', '我、我打倒過你一次……我可以的……', '又見面啦！這次也要輸得開心一點喔！') : SIX('這次，由我來。', '你、你等著！我才不怕你！', '下來！！我們打！！', '……好吵。看來，得去把你關掉了。', '我、我在發抖……可是，我不會跑。', '本王好！我是勇者，請多指教！'), h); } };

// ---------- 四、魔王攻進村子（沒擋住） → 隔天大家修房子 ----------
const f4Hole = () => akArt('f4_hole', 22, 13, r => { r(2, 2, 18, 9, '#2c1a24'); r(0, 4, 22, 5, '#2c1a24'); r(5, 0, 6, 3, '#2c1a24'); r(4, 5, 14, 2, '#7a4a28'); r(9, 1, 2, 10, '#7a4a28'); r(14, 4, 2, 7, '#a86a3c'); });   // 破掉的屋頂，露出裡面的梁
const f4Lad = () => akArt('f4_lad', 9, 44, r => { r(0, 0, 2, 44, '#c08a54'); r(7, 0, 2, 44, '#a0703a'); for (let y = 4; y < 44; y += 7) r(2, y, 5, 2, '#c08a54'); });
const f4Rub = i => akArt('f4_rub' + i % 2, 16, 7, r => { r(0, 4, 16, 3, '#8a5a48'); r(2, 1, 6, 5, i % 2 ? '#c0563f' : '#9a9aa4'); r(9, 2, 5, 4, i % 2 ? '#a87040' : '#c0563f'); r(3, 1, 3, 1, '#e8a080'); });
const f4House = () => { const b = VSLOTS.filter(b => b.t === 0 && b.r && b.k !== 'pond' && b.k !== 'stage' && BFRONT[fName(b.k, b.i, 1, false)]).sort((a, b) => Math.abs(a.r[0] + a.r[2] / 2 - (VD.gate - 74)) - Math.abs(b.r[0] + b.r[2] / 2 - (VD.gate - 74)))[0]; return b ? { x:b.r[0] + b.r[2] / 2, top:b.r[1], w:b.r[2] } : null; };
LFED.rvin = { x:() => { const q = f4House(); return q ? Math.round(q.x) : VD.gate - 74; }, dur:() => 19500, leg:el => el.c < 12000 ? '擋不住魔王' : '跟大家一起修房子', crowd:5, start:L => { L.endX = L.X + 24; L.q = f4House(); },
  cam:(el, L) => { const a = flTri(el, 1200, 2600, 10400, 11600), b = flTri(el, 12600, 14000, 18000, 19300); return [6 * a, -8 * a - 10 * b, 1 - .06 * a + .04 * b]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), Q = L.q, roof = Q ? Q.top + 21 : Y - 44, HX = X - 24, hit = 5600, Z = 1;
    if (el < 12000) { const dkk = flIO(flK(el, 0, 1200)); f4Sky(Y - 6, 170, '#2a1440', .7 * dkk); f4Veil('#3a1430', .22 * dkk);
      // 牠一步一步踩進來：每一步地面震一下 → 舉起手砸屋頂 → 吼 → 轉身走掉
      const ST = 700, step = Math.min(6, Math.floor(el / ST)), sk = flK(el % ST, 0, 420), kx = el < 4900 ? X + 128 - (step + flIO(sk)) * 13 : el < 9800 ? X + 37 : X + 37 + 150 * flIO(flK(el, 9800, 11900)), up = el < 4900 || el >= 9800 ? Math.sin(flK(el % ST, 0, 420) * Math.PI) * 5 : 0, wind = lfeIn(el, 4900, hit), roar = lfeIn(el, 7400, 9400);
      if ((el < 4900 || el >= 9800) && el % ST > 400 && L.st !== Math.floor(el / ST)) { L.st = Math.floor(el / ST); ffShake(3, now); } if (el >= hit && !L.hit) { L.hit = 1; ffShake(7, now); } if (roar && !L.ro) { L.ro = 1; ffShake(4, now); }
      if (el >= hit) akPut(ctx, f4Hole(), HX, roof + 14);
      // 跑走的村民
      [[-60, 0], [-38, 1], [-14, 2], [10, 3], [34, 4]].forEach(([d, i]) => { const t0 = 900 + (4 - i) * 380, k = flK(el, t0, t0 + 2600 - i * 80), x = X + d - 118 * k, mv = k > 0; if (k < 1) flA(1 - flK(k, .8, 1), () => { flMan(lfeWho(L, i), x, Y + (i % 2 ? 4 : -1), now, { left:mv, moving:mv, lean:mv ? 2 : 0, armF:mv ? 4 : 0, armB:mv ? 4 : 0, expr:'nervous' }); if (mv) flStep(x, Y, now, true, i); else emoAt('驚訝', x, Y - 25, now); }); });
      f4King(kx + (wind ? 4 : el >= hit && el < hit + 260 ? -9 : 0), Y + 2 - up - (wind ? 3 : 0), Z, now, { left:el < 9800, kind:roar ? 'laugh' : wind ? 'wind' : lfeIn(el, hit, hit + 900) ? 'attack' : el < 4900 || el >= 9800 ? 'walk' : 'idle', f:roar ? Math.floor(now / 140) % 4 : el < 4900 || el >= 9800 ? Math.floor(el / 175) % 4 : Math.floor(now / 260) % 4, sq:lfeIn(el, hit, hit + 200) ? .94 : 1 });
      if (el % ST > 400 && (el < 4900 || el >= 9800)) flBurst(kx - 4, Y + 2, el % ST, 400, 12, ['#fff4d8', '#e9dcc0', '#c9b090'], 5, 32, 300);
      // 屋頂被砸：瓦片、木板飛出來
      if (el >= hit) { flBurst(HX, roof + 5, el, hit, 16, ['#ffffff', '#ffe14d', '#ff9d3e'], 3, 44, 420); for (let i = 0; i < 16; i++) { const t = (el - hit) / 1000; if (t > 1.7) break; const px = HX + (flR(i) - .5) * 120 * t, py = Math.min(Y + 5 - i % 3, roof - (60 + flR(i + 5) * 50) * t + 150 * t * t); lfeArt(px, py, [[0, 0, 3 + i % 3, 2, ['#c0563f', '#e8805f', '#a87040'][i % 3]]]); }
        for (let i = 0; i < 6; i++) { const k = f3Lp(now, 1900, i * 316); flA((1 - k) * .55, () => flPx(HX - 3 + Math.sin(k * 4 + i) * 6 + (i % 2) * 4, roof - 2 - k * 34, 4 + k * 5, 4 + k * 5, i % 2 ? '#8a7a80' : '#b0a0a4')); } akPut(ctx, f4Rub(0), X - 14, Y + 4); akPut(ctx, f4Rub(1), X + 26, Y + 5); }
      const kn = el >= 6200, hx = X - 21, blk = lfeW(el, 2200, 4200, X - 86, hx); if (el >= 1600) flMan(h, blk.x - 7 * flO(flK(el, hit, hit + 380)), Y, now, { moving:blk.mv, armed:true, crouch:kn, sq:kn && el % 900 < 300 ? 1 : 0, expr:kn ? 'hurt' : 'serious' }); if (me && el >= 6600) { const m = lfeW(el, 6600, 8000, X - 110, X - 58); flMan(me, m.x, Y, now, { moving:m.mv, armF:el > 8000 ? 2 : 0, expr:'nervous' }); }
      if (lfeIn(el, 3300, 5400)) lfeSay(hx, Y - 42, SIX('到此為止。後面，是村子。', '不准過來！……聽到沒有！', '要過去！！先過我這關！！', '……再過來，我就得認真了。', '不、不可以過來……拜託……', '這裡不能進去喔！真的不行喔！'), h); if (roar) { lfeSay(X + 30, Y - 78, '這點本事，也想擋本王？'); for (let i = 0; i < 3; i++) { const k = f3Lp(el, 520, i * 173), r = 14 + k * 26; flA(1 - k, () => { for (let j = 0; j < 9; j++) { const a = Math.PI * (.75 + j * .0625); flPx(kx + Math.cos(a) * r, Y - 32 + Math.sin(a) * r * .8, 2, 2, '#ffffff'); } }); } } }
    else { const t = el - 12000, done = el >= 17600;   // 隔天早上
      if (!done) akPut(ctx, f4Hole(), HX, roof + 14); const nb = Math.min(4, Math.floor(flK(el, 13200, 17000) * 5)); for (let i = 0; i < nb; i++) lfeArt(HX - 12, roof - 1 + i * 4, [[0, 0, 23, 3, i % 2 ? '#c08a54' : '#d8a468'], [1, 1, 1, 1, '#6a4028'], [21, 1, 1, 1, '#6a4028']]);   // 木板一片一片補上去
      const lh = Y - roof - 8; { const l = f4Lad(); ctx.drawImage(l, 0, 0, l.width, l.height, Math.round(HX - 25), Math.round(roof + 10), l.width, Math.round(lh)); }
      const ham = (el % 520) / 520, dn2 = ham > .55, hy = roof + 18; flMan(h, HX - 20, hy, now, { left:false, sq:dn2 && !done ? 1 : 0, hop:done ? flHop(flLoop(el, 17600, 760), 4) : null, armF:done ? 4 : dn2 ? 'out' : 'up', expr:done ? 'happy' : 'serious' }); if (!done) { lfeArt(HX - 12, hy - (dn2 ? 5 : 9), [[4, 0, 5, 3, '#9aa4b0'], [0, 1, 5, 1, '#9a6a44']]); flGrip(h, HX - 20, hy, dn2 ? 'out' : 'up'); if (dn2) flTwk(HX - 2, hy - 5, (ham - .55) / .45); }
      [[-52, 0], [-34, 1], [50, 2], [68, 3]].forEach(([d, i]) => { const c = i < 2, wx = c ? X + d + 26 * Math.sin(t / 1500 + i * 2) : X + d, mv = c && Math.abs(Math.cos(t / 1500 + i * 2)) > .25 && !done, lf = Math.cos(t / 1500 + i * 2) < 0, y = flMan(lfeWho(L, i), wx, Y + (i % 2 ? 4 : 0), now, { left:done ? d > 0 : c ? lf : true, moving:mv, sq:!c && !done && Math.floor(t / 260 + i) % 2 ? 1 : 0, armF:c && !done ? 'up' : 0, armB:c && !done ? 'up' : 0, hop:done ? flHop(flLoop(el, 17600 + i * 90, 800), 5) : null, expr:done ? 'happy' : 'normal' }); if (!done) { if (c) lfeArt(wx - 11, y - 20, [[0, 0, 22, 3, '#d8a468'], [0, 2, 22, 1, '#a87040']]); else { flPx(wx - 12, Y + 2, 2, 5, '#a87040'); for (let b = 0; b < 4; b++) flPx(wx - 14 + b * 2 - Math.floor(t / 260 + i) % 2, Y + 6, 1, 2, '#e2b679'); } } });   // 搬木板的、掃地的
      if (!done) { akPut(ctx, f4Rub(0), X - 14, Y + 4); akPut(ctx, f4Rub(1), X + 40, Y + 6); } if (me) flMan(me, X + 8, Y + 2, now, { left:false, armF:done ? 4 : 3, expr:done ? 'happy' : 'normal' });
      if (lfeIn(el, 13000, 15600)) lfeSay(HX - 14, roof - 14, SIX('房子可以修。……人都在，就好。', '我、我只是順便幫忙修的。', '房子倒了就再蓋！！人沒事就好！！', '……修屋頂好累。可是，人都在。', '大、大家都在……太好了……', '破了一個洞，晚上可以看星星耶！……好啦，我修。'), h); if (done) { flBurst(HX, roof + 5, el, 17600, 16, ['#ffe14d', '#ffffff', '#8fe08a'], 9, 46, 820); lfeSay(HX - 14, roof - 18, SIX('好了。比以前牢。', '修好了！……有點歪，不准說。', '修好啦！！', '……好了。可以躺了吧。', '修、修好了……不會再掉了吧？', '修好了！連我都想住！'), h); } }
    const bl = lfeIn(el, 11300, 12800) ? (el < 12000 ? flK(el, 11300, 11900) : 1 - flK(el, 12200, 12800)) : 0; if (bl > 0) f3Top(() => { f4Veil('#1a1018', bl); if (lfeIn(el, 11800, 12400)) lfeSay(X, Y - 30, '隔天早上'); }); } };

// ---------- 五、接到真正的事件 §I4-4-演 §J5-2-演 ----------
// 先演、後算：事情發生時先記在 S.f4P（重新整理、離線都不會不見），排一段演出；演完、按跳過、太久沒機會演、離線回來，都會把該算的算完，而且只算一次
const F4_K = ['plague', 'surge', 'rvup', 'rvin']; let F4_HUSH = 0, F4_QT = -9e9;
Object.assign(LFE_TTL, { plague:2, surge:3, rvup:3, rvin:3 });
Object.assign(LFE_ME, { plague:n => `陪${n}在診所門口`, surge:n => `跟${n}在村口`, rvup:n => `跟${n}在村口`, rvin:n => LFE && LFE.c >= 12000 ? '跟大家一起修房子' : `去扶${n}` });
// 要先演的回傳 true（該算的等演完）；不能演的（離線）回傳 false，照原本馬上算
function f4Hold(k){ if ((S.f4P || []).some(x => x.k === k) && !offline) return true; if (offline) { S.f4P = (S.f4P || []).filter(x => x.k !== k); return false; }
  S.f4P = (S.f4P || []).concat({ k, at:dk(), d:S.day, hid:H().gen }); lfeAdd(k, { hid:H().gen }); return true; }
function f4Go(k){ const i = (S.f4P || []).findIndex(x => x.k === k); if (i < 0) return; const it = S.f4P[i], h = H();
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) { if (k === 'plague') S.f4P.splice(i, 1); return; }   // 他不在了：流行病就算了，其他等下一位
  if (k === 'plague') { if (it.hid !== h.gen || dk() > it.at + 8) { S.f4P.splice(i, 1); return; } if (!it.see && (heroHidden(h) || h.dlv || h.act === 'bed' || h.hw || f4Wait() || S.q || lfeBusy() || !lfeRun() || heroMapRaw(h) !== 'vil')) return; }   // 還沒演過、他人在外面：等他回村子才發病。演過了就一定躺下，不會照樣出門
  if (k === 'rvin' && !it.see && h.mission && (h.mission.defB || h.mission.rv)) return;   // 正在村口擋：等打完
  S.f4P.splice(i, 1); F4_HUSH = it.see ? 1 : 0;
  try { if (k === 'plague') plagueHit(h, 1); else if (k === 'surge') surgeOn(it.see, it.d); else if (k === 'rvup') { if (!S.rv) rvBorn(h); } else if (S.rv && S.day > S.rv.until) rvRaze(); } finally { F4_HUSH = 0; } save(); }
const f4Wait = () => !!(lzTwo() || S.tourShow || S.tour && (S.tour.wait || S.tour.y === curY() && S.day % 12 === 9));   // 你正陪他、武鬥大會那陣子：先等
const f4Hr = (k, w = 0) => { const t = hourOf(), h = H(); return t >= (h.dlyHang === dk() && h.act === 'hunt' ? 11 : 6.7) /* 吃完早餐；宿醉賴床那天等他起來 */ && t < (k === 'plague' ? 20 : w >= 2 ? 20.5 : 17); };   // 天色會變的三段在白天演；等了兩週還沒機會（一直出遠門），傍晚回村也演
{ const k0 = lfeOk; lfeOk = function(it, h){ if (!F4_K.includes(it.k)) return k0(it, h); if (it.k === 'rvin' && h.mission && (h.mission.defB || h.mission.rv)) it.at = Math.max(it.at, dk());   /* 正在擋牠、討伐牠：等的期限從打完那週才算 */
  if (!k0(it, h) || !(S.f4P || []).some(x => x.k === it.k)) return false; if (it.k === 'plague' && it.hid !== h.gen) return false; if (it.k === 'rvin' && !S.rv) return false;   // 等的時候他把魔王打倒了：不演
  it.hr = f4Hr(it.k, dk() - it.at) && !f4Wait() && !(S.lfeQ || []).some(x => x.k === 'first') /* 新勇者第一天先演 */ && S.f4Wk !== dk() && !(it.k === 'rvin' && h.mission && (h.mission.defB || h.mission.rv)) ? 0 : 99; return true; }; }   // 一週最多演一段
// 早上正要出門、人在屋裡都可以演（跟新勇者第一天同一套）
function f4Pend(){ if (!S || offline || !S.f4P || !S.f4P.length || LFE) return; const h = H(); if (!h || (S.lfeQ || []).some(x => x.k === 'first')) return;   // 新勇者第一天先演
  const it = (S.lfeQ || []).find(x => F4_K.includes(x.k) && lfeOk(x, h) && !x.hr); if (it && !(GPM && !GPM.done) /* 早上正在拿藥水、買藥水：等他拿完 */ && flCan1(h) && (!h.leg || !V.exiting) /* 有馬的一早就排好路線了，人還在吃早餐：照樣先演，騎上馬出門了才不演 */ && !h.dlv && !h.hw) { flOut(); lfeStart(it, 0); return; }
  S.f4P.slice().forEach(x => { if (!(S.lfeQ || []).some(y => y.k === x.k)) f4Go(x.k); }); }
// 流行病：躺到診所（第一個月在家）床上了才問要不要買藥。走不到也不會一直等：人不在村子或過了這週就直接問；已經好了、換人了就不問
function f4AskTick(){ const A = S && S.plgAsk; if (!A || offline || LFE) return; const h = H(); if (!h) return; if (A.hid !== h.gen || h.act !== 'bed' || dk() > A.at + 1 /* 流行病只躺到隔週：現在是別的傷 */) { S.plgAsk = null; return; }
  const t = performance.now(); if (S.q || S.bq || typeof DR !== 'undefined' && DR || popBusy() || document.querySelector('#mission.on, #evp.on, #end.on, #dying.on, #thea, #pop.on')) { F4_QT = t; return; }   // 別的卡、別的題先完，隔幾秒再問
  if (t - F4_QT < 4000 || !(V.inside === bedPlace(h) || heroMapRaw(h) !== 'vil' || dk() > A.at)) return; S.plgAsk = null; plagueAsk(A.cost); save(); }
{ const t0 = lfeTick; lfeTick = function(){ try { f4Pend(); f4AskTick(); } catch (e) { console.error(e); } return t0.apply(this, arguments); }; }
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, k = L && L.k, on = F4_K.includes(k), ex = V.exiting; if (on) S.f4Wk = dk(); if (on) (S.f4P || []).forEach(x => { if (x.k === k) x.see = 1; });
  const r = e0.apply(this, arguments); if (on && !offline) { if (ex) V.lastRaw = 'vil'; f4Go(k); const h = H(); if (hourOf() < 7 && ['hunt', 'mission'].includes(h.act) && !h.leg && h.dlyHang !== dk()) { V.f4St = dk(); VD.__f4 = V.x; VT.__f4 = V.t || 0; } } return r; }; }
// 早上演完還沒到出門的時間：在村口等一下就直接出門，不要先往家走再掉頭
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0(h); return V.f4St === dk() && hourOf() < 7 && h.dlyHang !== dk() && ['hunt', 'mission'].includes(h.act) && !h.leg && !V.exiting && VD.__f4 != null ? ['__f4', 0] : g; }; }
// 流行病那幾週：三個村民裡有一個戴口罩，偶爾咳
const f4No = n => { let a = 7; for (const c of String(n.id)) a = (a * 31 + c.charCodeAt(0)) % 9973; return a; };
const f4Ill = n => S.plgWk > dk() && f4No(n) % 3 === 0;
function f4Vil(n, x, y, now, mv, left){ if (!mv) f4Cough(x, y, left ? -1 : 1, now + f4No(n) * 137, 6200 + (f4No(n) % 5) * 700); f4Mask(x, y + 2, left); }
