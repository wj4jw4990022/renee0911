// §F3-洞-裂　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · riftbg.js：異空裂縫裡面的兩個地方。三層的位置跟草原坑洞一樣（DGA.CAVE），他走的路、怪站的位置都不變，只換背景
//   1 金錢副本＝淹水的地下水道：石磚、水溝、滿地金幣；2 經驗副本＝浮在半空的舊礦坑：三座浮島、木架、鐵軌、晶石
'use strict';
const RFB = (() => {
const A = DGA, OL = A.OL, C = A.CAVE, mix = A.mix, hsh = A.hsh, st = v => Math.round(v / 2) * 2, wob = (v, k) => Math.sin(v / 7 + k) * 2 + Math.sin(v / 17 + k * 2) * 3, cl = (v, a, b) => Math.max(a, Math.min(b, v));
const TX = 40, TY = -200, TH = 230, ART = {};   // 地面以上那一塊：從 y＝TY 畫到 30
const VOID = (X, Y) => { const s = Math.sin(X / 38 + Y / 61) + Math.sin(X / 23 - Y / 47 + 2), n = hsh(X, Y); return n > .9975 ? '#f0e2ff' : n > .995 ? '#8fb8f0' : hsh(X >> 1, Y >> 1) < (s - .9) * .5 ? '#3f2f78' : s > 1.05 ? '#34276a' : s > .2 ? '#2b2059' : s > -.8 ? '#241a4c' : '#1f1641'; };   // 裂縫裡的天：深紫色，慢慢流的雲和星星
// 每一格屬於哪裡：0～2 第幾間、9 往下的洞、-1 牆（島）、-2 空的（只有浮空礦坑）
function where(K, X, Y){
  for (let i = 0; i < 3; i++) { const r = C.rooms[i], bot = r.fl + 9;
    if (K === 1) { const m = (r.a + r.b) / 2, half = (r.b - r.a) / 2, u = (X - m) / half, arch = r.top + 20 * Math.max(0, Math.abs(u) - .55) / .45; if (Y >= st(arch) && Y < bot && X >= r.a && X <= r.b) return i; }
    else { const t = r.top + st(wob(st(X), i)), mid = (r.top + bot) / 2, k = Math.max(0, (Math.abs(Y - mid) / (bot - mid)) ** 4) * 12; if (Y >= t && Y < bot && X >= r.a + st(wob(st(Y), i + 3) + k) && X <= r.b - st(wob(st(Y), i + 5) + k)) return i; } }
  const sh = C.shafts.findIndex(s => Y >= s.a + 8 && Y < s.b - 4 && Math.abs(X - s.x) <= s.w + (K === 2 ? st(Math.sin(Y / 11) * 1.5) : 0));
  if (K === 1) return sh >= 0 ? 9 : -1;
  const isle = C.rooms.some(r => { const bot = r.fl + 9, d = Y - bot, L = r.a - 13 + st(wob(st(Y), 1)), R = r.b + 13 - st(wob(st(Y), 4)); if (Y < r.top - 13 + st(wob(st(X), 2)) || X < L || X > R) return false; if (d <= 0) return true; const m = (r.a + r.b) / 2, h = 9 + 13 * (1 - ((X - m) / ((R - L) / 2)) ** 2) + st(Math.sin(X / 6) * 3 + Math.sin(X / 2.7) * 1.5); return d < h; });
  return isle ? sh >= 0 ? 9 : -1 : -2; }
const brick = (X, Y, a, b, c) => { const row = Math.floor(Y / 8), x = X + (row & 1) * 8, m = (Y % 8 + 8) % 8 === 7 || (x % 16 + 16) % 16 === 15, n = hsh(Math.floor(x / 16), row); return m ? c : (Y % 8 + 8) % 8 === 0 ? b : n > .84 ? mix(a, b, .5) : n < .14 ? mix(a, c, .4) : a; };
const box = (g, x, y, w, h, c) => { g.fillStyle = OL; g.fillRect(x - 2, y - 1, w + 4, h + 2); g.fillRect(x - 1, y - 2, w + 2, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }, q = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
// ---------- 擺在裡面的東西（外框兩格） ----------
const coins = (g, x, y, w) => { const o = A.grid(w + 8, 16), cx = (w + 8) / 2, h = Math.min(9, 3 + w / 6); o.ell(cx, 13, w / 2, 2.6, '#c98f2c'); for (let i = 0; i < w * 1.1; i++) { const u = hsh(i, w) * 2 - 1, X = cx + u * w / 2 * .92, Y = 12 - hsh(i, w + 9) * h * (1 - u * u); o.rect(Math.round(X), Math.round(Y), 3, 2, i % 3 ? '#f2c14e' : '#ffd96a'); o.set(Math.round(X), Math.round(Y), '#fff3a0'); } g.drawImage(o.out().cv(), Math.round(x - cx), Math.round(y - 15)); };
const pipe = (g, x, y, n) => { box(g, x, y, 9, n, '#5f7f8c'); q(g, x + 1, y, 2, n, '#9cc0c8'); q(g, x + 7, y, 2, n, '#3f5866'); box(g, x - 2, y + n - 5, 13, 5, '#7a98a4'); q(g, x - 1, y + n - 5, 11, 1, '#b8d6dc'); };
const grate = (g, x, y) => { box(g, x, y, 20, 18, '#141c2a'); for (let i = 3; i < 20; i += 5) q(g, x + i, y, 2, 18, '#7a98a4'); q(g, x, y + 8, 20, 2, '#7a98a4'); q(g, x, y, 20, 1, '#9cc0c8'); };
const chest = (g, x, y) => { box(g, x, y - 13, 20, 13, '#a0683a'); q(g, x, y - 13, 20, 4, '#c98a4a'); q(g, x, y - 13, 20, 1, '#e2ac6a'); q(g, x, y - 9, 20, 2, OL); q(g, x + 8, y - 10, 4, 5, '#f2c14e'); q(g, x + 2, y - 13, 2, 13, '#f2c14e'); q(g, x + 16, y - 13, 2, 13, '#f2c14e'); };
const cry = (g, x, y, a, b, c, s) => { const o = A.grid(26, 26), P = (cx, h, w) => { for (let j = 0; j < h; j++) { const k = Math.min(w, 1 + Math.floor(j / 2)); o.rect(cx - k, 23 - h + j, k * 2, 1, a); o.rect(cx - k, 23 - h + j, 1, 1, b); o.rect(cx + k - 1, 23 - h + j, 1, 1, c); } }; P(8, s ? 11 : 8, 2); P(17, s ? 9 : 6, 2); P(13, s ? 18 : 12, 3); g.drawImage(o.out().cv(), x - 13, y - 23); };
const cart = (g, x, y) => { box(g, x, y - 15, 24, 10, '#7a8398'); q(g, x, y - 15, 24, 2, '#b4bccd'); q(g, x, y - 7, 24, 2, '#565e74'); [4, 17].forEach(a => { box(g, x + a, y - 4, 4, 4, '#4a5268'); q(g, x + a + 1, y - 3, 2, 2, '#c0cbdc'); }); [[2, '#6fc3df', '#d3f6ff'], [9, '#a0a8b8', '#d6dce6'], [16, '#b58be0', '#ead6ff']].forEach(([a, c, l]) => { box(g, x + a, y - 20, 6, 4, c); q(g, x + a, y - 20, 4, 1, l); }); q(g, x, y - 16, 24, 1, OL); };
const lamp = (g, x, y) => { q(g, x + 2, y - 8, 2, 8, OL); box(g, x, y, 6, 8, '#ffd96a'); q(g, x + 1, y + 1, 2, 5, '#fffbe0'); q(g, x, y, 6, 1, '#8a5a36'); q(g, x, y + 7, 6, 1, '#8a5a36'); };
const wood = (g, x, y, w, h, up) => { box(g, x, y, w, h, '#8b5a34'); if (up) { q(g, x, y, 2, h, '#b07a48'); for (let j = 7; j < h; j += 12) q(g, x + 2, y + j, w - 3, 1, '#5e3c26'); } else { q(g, x, y, w, 2, '#b07a48'); for (let i = 9; i < w; i += 17) q(g, x + i, y + 3, 5, 1, '#5e3c26'); } };
// ---------- 三層的剖面；shut＝還沒走到的地方蓋的那一張 ----------
function cave(K, shut){ const c = A.mkCv(C.w, C.h), g = c.getContext('2d'), px = A.plot(g, C.w, C.h), M = Array.from({ length:C.h }, (_, j) => { const r = new Int8Array(C.w); for (let i = 0; i < C.w; i++) r[i] = shut ? K === 1 ? -1 : -2 : where(K, i + C.x0, j + C.y0); return r; });
  const edge = (i, j, me) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) <= 3) { const r = M[j + b], v = r && r[i + a]; if (v !== undefined && (K === 2 ? v === -2 || v >= 0 : v >= 0)) return true; } return false; };
  for (let j = 0; j < C.h; j++) for (let i = 0; i < C.w; i++) { const X = i + C.x0, Y = j + C.y0, r = M[j][i], d = Math.min(1, Y / 400); let k;
    if (r === -2) k = VOID(X, Y);
    else if (r === -1) { if (!shut && edge(i, j)) k = OL; else if (K === 1) k = brick(X, Y, mix('#5a6a80', '#2f3a54', d), mix('#74879c', '#3d4a68', d), mix('#3c4860', '#222a40', d)); else { const n = hsh(X >> 2, Y >> 1); k = mix('#6f6190', '#4b3f6e', d); if (n > .9) k = mix(k, '#2a1f4a', .35); else if (n < .08) k = mix(k, '#c9b6ff', .28); if (((Y + st(Math.sin(X / 19) * 4)) % 23) < 2) k = mix(k, '#2a1f4a', .22); } }
    else if (r === 9) k = K === 1 ? (Y % 8 === 7 ? '#1d2740' : '#263250') : '#352a58';
    else { const fl = C.rooms[r].fl;
      if (K === 1) { if (Y >= fl - 6 && Y < fl + 3) k = Y < fl - 4 ? '#c2ccd2' : (X + r * 9) % 22 < 1 ? '#5f6f80' : hsh(X >> 1, Y >> 1) > .92 ? '#7f8f9c' : '#98a6b2'; else if (Y >= fl + 3) k = Y < fl + 5 ? OL : '#2f7f9e'; else k = brick(X, Y, ['#43586e', '#3b4d66', '#34445e'][r], ['#50677d', '#465b75', '#3e506c'][r], ['#34465a', '#2d3c54', '#27344c'][r]); }
      else { k = ['#574a7c', '#4d4172', '#443868'][r]; if (Y >= fl - 6) { k = Y < fl - 4 ? '#c3b4e0' : hsh(X >> 1, Y >> 1) > .92 ? '#7a6c9c' : '#9486b6'; if (Y > fl + 6) k = '#6f6190'; } else { const n = hsh((X + ((Y >> 3) & 1) * 6) >> 3, (Y >> 3) + r * 40); if (n > .8) k = mix(k, '#2a1f4a', .22); else if (n < .12) k = mix(k, '#d8c8ff', .12); } } }
    px(i, j, k); }
  px.done(); if (shut) return c; g.translate(-C.x0, -C.y0);
  if (K === 1) { grate(g, 262, 80); grate(g, 216, 190); grate(g, 200, 300); pipe(g, 158, 62, 26); pipe(g, 302, 58, 34); pipe(g, 172, 170, 30); pipe(g, 288, 168, 22); pipe(g, 146, 280, 34); pipe(g, 330, 282, 26);
    coins(g, 168, 124, 14); coins(g, 316, 125, 22); coins(g, 184, 234, 26); coins(g, 262, 235, 16); coins(g, 226, 362, 20); coins(g, 332, 363, 40); coins(g, 144, 362, 22); chest(g, 208, 233); chest(g, 310, 360); chest(g, 262, 123); coins(g, 284, 124, 12); }
  else { [[176, 0], [306, 0], [184, 1], [300, 1], [196, 2], [330, 2]].forEach(([x, r]) => { const R = C.rooms[r]; wood(g, x, R.top + 6, 6, R.fl - R.top - 12, 1); }); [[166, 158, 0], [174, 142, 1], [188, 156, 2]].forEach(([x, w, r]) => wood(g, x, C.rooms[r].top + 5, w, 5));
    [[212, 82], [276, 84], [230, 192], [272, 194], [240, 300], [304, 302]].forEach(([x, y]) => lamp(g, x, y));
    C.rooms.forEach(r => { for (let x = r.a + 14; x < r.b - 14; x += 9) q(g, x, r.fl + 3, 4, 3, '#5e3c26'); q(g, r.a + 10, r.fl + 2, r.b - r.a - 20, 1, '#c0cbdc'); q(g, r.a + 10, r.fl + 3, r.b - r.a - 20, 1, '#5a6078'); });
    cart(g, 256, 124); cart(g, 206, 234); cart(g, 312, 361); [[164, 124, 0], [318, 125, 1], [250, 235, 2], [166, 361, 1], [232, 362, 0]].forEach(([x, y, i]) => cry(g, x, y, ...[['#6fc3df', '#d3f6ff', '#3d87ad'], ['#b58be0', '#ead6ff', '#7a55a8'], ['#f2c14e', '#fff3a0', '#c98f2c']][i], i !== 2)); }
  return c; }
// ---------- 裂縫另一邊的地面：他從那裡往下爬 ----------
function top(K){ const c = A.mkCv(C.w, TH), g = c.getContext('2d'), px = A.plot(g, C.w, TH), M = (X, Y) => { if (Math.abs(X - 200) <= 17 && Y > 4) return 9; if (K === 1) return Y < -7 ? 0 : Y < 4 ? 1 : -1; const L = 84 + st(wob(st(Y), 1)) + Math.max(0, Y - 6) * .7, R = 292 - st(wob(st(Y), 4)) - Math.max(0, Y - 6) * .7, bot = 14 + 9 * (1 - ((X - 188) / 104) ** 2) + st(Math.sin(X / 6) * 3); return X < L || X > R || Y < -7 || Y > bot ? -2 : Y < 4 ? 1 : -1; };
  for (let j = 0; j < TH; j++) for (let i = 0; i < C.w; i++) { const X = i + TX, Y = j + TY, r = M(X, Y); let k; const near = v => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) <= 3 && v(M(X + a, Y + b))) return true; return false; };
    if (r === -2) k = VOID(X, Y); else if (r === 9) k = K === 1 ? (Y % 8 === 7 ? '#1d2740' : '#263250') : near(v => v === -2) ? OL : '#352a58';
    else if (r === 0) k = brick(X, Y, '#4c627a', '#5a728a', '#3a4d64'); else if (near(v => v === 9 || v === -2)) k = OL;
    else if (r === 1) k = Y < -5 ? (K === 1 ? '#c2ccd2' : '#c3b4e0') : K === 1 ? (X % 22 < 1 ? '#5f6f80' : '#98a6b2') : hsh(X >> 1, Y >> 1) > .92 ? '#7a6c9c' : '#9486b6'; else k = K === 1 ? brick(X, Y, '#5a6a80', '#74879c', '#3c4860') : hsh(X >> 2, Y >> 1) > .9 ? '#5a4c7c' : '#6f6190';
    px(i, j, k); }
  px.done(); g.translate(-TX, -TY);
  if (K === 1) { [[92, 0], [246, 1], [330, 0]].forEach(([x, f]) => { g.fillStyle = OL; g.fillRect(x - 2, -72, 48, 65); g.fillStyle = '#1c2740'; for (let y = 0; y < 62; y++) { const w = y < 18 ? Math.round(22 * Math.sqrt(1 - ((18 - y) / 18) ** 2)) : 22; g.fillStyle = '#74879c'; g.fillRect(x + 22 - w, -70 + y, w * 2, 1); if (w > 4) { g.fillStyle = y > 44 ? '#2f7f9e' : '#182238'; g.fillRect(x + 25 - w, -70 + y + (y < 18 ? 3 : 0), w * 2 - 6, 1); } } for (let i = 8; i < 42; i += 8) q(g, x + i, -58, 2, 50, '#7a98a4'); if (f) coins(g, x + 22, -7, 30); });
    pipe(g, 224, -130, 60); pipe(g, 76, -150, 70); q(g, 40, -92, 400, 2, OL); q(g, 40, -90, 400, 5, '#74879c'); q(g, 40, -90, 400, 1, '#9cb0c0'); q(g, 40, -85, 400, 2, OL); coins(g, 236, 0, 24); coins(g, 108, 0, 16); chest(g, 256, -1); }
  else { cry(g, 104, -4, '#6fc3df', '#d3f6ff', '#3d87ad', 1); cart(g, 228, -3); cry(g, 270, -4, '#b58be0', '#ead6ff', '#7a55a8', 1); wood(g, 218, -56, 5, 50, 1); lamp(g, 226, -44); wood(g, 214, -58, 24, 4); [[70, -120, 34], [250, -96, 46], [330, -150, 40], [340, -20, 30], [58, -34, 22]].forEach(([x, y, w], n) => { const o = A.grid(w + 8, 30), m = (w + 8) / 2; for (let i = 0; i < w; i++) { const u = (i / w - .5) * 2, h = Math.max(2, Math.round(16 * (1 - u * u) + Math.sin(i * 1.3 + n) * 2)); o.rect(4 + i, 6, 1, h, '#5a4c84'); o.rect(4 + i, 6, 1, 2, '#a596cc'); if (i % 5 === 2) o.rect(4 + i, 6 + h - 3, 1, 3, '#453a6c'); } o.rect(Math.round(m - 3), 2, 4, 4, n % 2 ? '#6fc3df' : '#b58be0'); g.drawImage(o.out().cv(), x, y); }); }
  return c; }
const make = K => { if (!ART[K]) ART[K] = { cave:cave(K, false), shut:cave(K, true), top:top(K) }; return ART[K]; }, shut = K => make(K).shut;
// 整個背景：上面、三層、下面接著往下畫
function draw(g, K, x0, x1, T, cy){ const M = make(K), B = K === 1 ? '#28324a' : '#1f1641'; g.fillStyle = B; g.fillRect(x0, -700, x1 - x0, 1700); g.drawImage(M.cave, C.x0, C.y0); g.drawImage(M.top, TX, TY); if (K === 2) for (let i = 1; i < 3; i++) g.drawImage(M.shut, C.x0, C.y0 + C.h * i - 1); else for (let i = 1; i < 3; i++) g.drawImage(M.shut, 0, 0, C.w, 240, C.x0, C.y0 + C.h + 240 * (i - 1) - 6, C.w, 240);
  if (cy < 190) rfDraw(g, 134, -2, T, rfSz() || 1); }
// 會動的：水、發亮的金幣；浮島上的晶石和往上飄的碎石
function front(g, K, T, fog){ if (K === 1) C.rooms.forEach((r, n) => { if (fog[n] > .5) return; g.fillStyle = '#2f7f9e'; g.fillRect(r.a + 2, r.fl + 5, r.b - r.a - 3, 4); for (let x = r.a + 3; x < r.b - 8; x += 13) { const o = Math.round(Math.sin(T / 420 + x) * 3); g.fillStyle = '#7fd0e0'; g.fillRect(x + o + 2, r.fl + 5, 5, 1); g.fillStyle = '#4fa3be'; g.fillRect(x - o + 4, r.fl + 7, 4, 1); } });
  const S = K === 1 ? [[168, 118, 0], [316, 116, 0], [184, 225, 1], [216, 224, 1], [262, 229, 1], [332, 352, 2], [226, 355, 2], [144, 354, 2], [246, -14, 9], [268, -12, 9]] : [[164, 108, 0], [318, 110, 0], [250, 226, 1], [166, 346, 2], [232, 347, 2], [104, -20, 9], [270, -20, 9]];
  S.forEach(([x, y, n], i) => { if (n < 9 && fog[n] > .3) return; const k = (T / 1700 + i * .37) % 1; if (k > .28) return; const s = k < .07 || k > .21 ? 1 : 2; g.fillStyle = '#ffffff'; g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1); });
  if (K === 2) for (let i = 0; i < 16; i++) { const x = 60 + hsh(i, 3) * 350, y = 470 - ((T / (38 + i % 5 * 9) + i * 71) % 560), w = 2 + i % 3; if (where(2, x, y) !== -2 || y < 26) continue; g.fillStyle = OL; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, w + 2, w + 2); g.fillStyle = i % 3 ? '#a596cc' : '#8fe6f2'; g.fillRect(Math.round(x), Math.round(y), w, w); } }
const GL = { 1:[[316, 118, '#ffc84a'], [184, 228, '#ffc84a'], [262, 230, '#ffc84a'], [332, 356, '#ffc84a'], [144, 356, '#ffc84a'], [240, 128, '#3fa8c8'], [250, 238, '#3fa8c8'], [230, 366, '#3fa8c8']], 2:[[215, 86, '#ffc84a'], [279, 88, '#ffc84a'], [233, 196, '#ffc84a'], [275, 198, '#ffc84a'], [243, 304, '#ffc84a'], [307, 306, '#ffc84a'], [164, 114, '#58b8e8'], [318, 115, '#9a68e0'], [166, 351, '#9a68e0'], [232, 352, '#58b8e8']] }, gy = y => y < 134 ? 0 : y < 244 ? 1 : 2;
const light = (cut, K, T, fog) => GL[K].forEach(([x, y], i) => { if (fog[gy(y)] <= .3) cut(x, y, 20 + Math.round(Math.sin(T / 700 + i) * 1.5) * 2, .6); });
const tint = (g, K, T, fog) => { g.save(); g.globalCompositeOperation = 'lighter'; GL[K].forEach(([x, y, c], i) => { if (fog[gy(y)] <= .3) SBG.cut(g, x, y, 34, .16 + Math.sin(T / 700 + i) * .03, c); }); g.restore(); };
return { make, shut, draw, front, light, tint };
})();
