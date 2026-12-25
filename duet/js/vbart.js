// §村-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · vbart.js：村子建設三樣的圖（大樹、學堂、歷代故事館）和屋裡（方絢 12/24 看過草圖說「照這樣做」）
//   外框 2 格 #3f2631 只在最外圈，裡面用深淺色分開。VB.tree(年, 季)、VB.school(夜)、VB.hall(夜)、VB.stage('school'|'hall', 期)；放地圖用 akPut(ctx, 圖, 中間 x, 地面 y)
//   VBR＝屋裡（130×84 格）：hall(夜, 展示品)、cls()、desk、dim(燈)
'use strict';
const VB = (() => {
const OL = '#3f2631', MEM = {}, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const raw = (w, h, fn) => { const c = mk(w + 4, h + 4), g = c.getContext('2d'); fn((x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x + 2, y + 2, a, b); }, g); return c; };
const line = c => { const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0; g.fillStyle = OL;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y)) { let n = 0; for (let j = -2; j <= 2 && !n; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3 && on(x + i, y + j)) { n = 1; break; } if (n) g.fillRect(x, y, 1, 1); } return c; };
const memo = (k, f) => MEM[k] || (MEM[k] = f());
const rn = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

// ---------- 大樹：一團一團的樹葉，光從左上來 ----------
const LEAF = { spring:['#fff0f4', '#f8c4d4', '#ee9ab6', '#d0728f'], summer:['#b4dc84', '#86bd58', '#62943f', '#46742f'], autumn:['#ffd978', '#f2a648', '#d9762f', '#a94e26'], winter:null };
const SIZE = [   // 剛種下、第 1 年、第 2 年、第 3 年以後：[寬, 高, 樹幹寬, 樹葉的圈]
  [18, 24, 2, [[9, 8, 6], [6, 11, 4], [12, 11, 4]]],
  [38, 40, 4, [[19, 11, 10], [10, 17, 8], [28, 17, 8], [19, 20, 9]]],
  [54, 52, 6, [[27, 12, 11], [15, 17, 11], [40, 17, 11], [9, 26, 8], [45, 26, 8], [27, 24, 13]]],
  [70, 62, 8, [[35, 12, 12], [21, 16, 12], [50, 16, 12], [11, 26, 10], [59, 26, 10], [24, 29, 12], [47, 29, 12], [35, 24, 13]]] ];
const RIB = ['#e84537', '#f7c94a', '#5b8fd0', '#b06ad0', '#f4eee0', '#f08a3a'];
const tree = (yr = 3, sea = 'summer', rib = 0) => memo(['t', yr, sea, rib].join(), () => { const [w, h, tw, B] = SIZE[yr], cx = w / 2, P = LEAF[sea];
  return line(raw(w, h, r => { const top = B[B.length - 1][1];
    for (let y = top; y < h; y++) { const k = (y - top) / (h - top), ww = Math.round(tw + (k > .8 ? (k - .8) * 5 * (tw * .9) : 0)), x = Math.round(cx - ww / 2); r(x, y, ww, 1, '#8a5a36'); r(x, y, Math.max(1, Math.round(ww * .3)), 1, '#b07a4a'); r(x + ww - Math.max(1, Math.round(ww * .25)), y, Math.max(1, Math.round(ww * .25)), 1, '#6a4228'); if (tw > 4 && y % 5 === 2) r(Math.round(cx) - 1, y, 2, 1, '#6a4228'); }
    if (yr) [[-1, 1], [1, 1]].forEach(([d]) => { for (let i = 0; i < w * .3; i++) { const y = Math.round(top + 5 - i * .75), t = Math.max(1, Math.round(tw * .5 - i * .1)); r(Math.round(cx + d * i - t / 2), y, t + 1, t + 1, d < 0 ? '#a06c40' : '#7a4e2e'); } });   // 兩根大樹枝
    if (sea === 'winter') { const seg = (x0, y0, x1, y1, t0, t1, bend) => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) * 1.3)), out = []; for (let j = 0; j <= n; j++) { const k = j / n, x = Math.round(x0 + (x1 - x0) * k), y = Math.round(y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * bend), t = Math.max(2, Math.round(t0 + (t1 - t0) * k)); r(x - (t >> 1), y, t, t, '#8a5a36'); out.push([x - (t >> 1), y, t]); } return out; }, all = [], c0 = Math.round(cx);
      const M = yr > 1 ? [[-.46, .5, -4], [.46, .5, -4], [-.36, .26, 2], [.36, .26, 2], [-.14, .06, 1], [.16, .05, 1]] : [[-.4, .4, -2], [.4, .4, -2], [0, .08, 0]];
      M.forEach(([fx, fy, bd], i) => { const X = c0 + fx * w, Y = h * fy, y0 = top + 7 - i, m = [c0 + fx * w * .55, y0 + (Y - y0) * .55 - bd]; all.push(...seg(c0, y0, X, Y, Math.max(2, tw * .6), 2, bd)); if (yr > 1) { all.push(...seg(m[0], m[1], m[0] + (fx < 0 ? -1 : 1) * w * .07, m[1] - h * .17, 2, 2, 0)); if (Math.abs(fx) > .3) all.push(...seg(X - (X - c0) * .3, Y + (y0 - Y) * .3, X - (X - c0) * .12, Y + h * .07, 2, 2, 0)); } });
      all.forEach(([x, y, t], i) => { r(x, y, 1, t, '#b07a4a'); }); all.forEach(([x, y, t], i) => { if (i % 9 < 6 && i && all[i - 1][0] !== x) r(x, y - 1, t, 1, '#f4f8fc'); }); r(c0 - (tw >> 1), top + 2, tw, h - top - 6, '#8a5a36'); r(c0 - (tw >> 1), top + 2, Math.max(1, Math.round(tw * .3)), h - top - 6, '#b07a4a'); return; }
    const top1 = (x, y) => { let z = -1; B.forEach(([a, b, q], i) => { const wob = Math.sin(Math.atan2(y - b, x - a) * 5 + i * 2) * .9; if ((x - a) ** 2 + ((y - b) * 1.08) ** 2 <= (q + wob) ** 2) z = i; }); return z; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const z = top1(x, y); if (z < 0) continue; const [a, b, q] = B[z], s = ((x - a) * .55 + (y - b) * 1.0) / q + (y / h - .3) * .5, e = s + ((x + y) % 2 ? .1 : -.1) + (rn(x >> 1, y >> 1) - .5) * .34; r(x, y, 1, 1, P[e < -.55 ? 0 : e < .05 ? 1 : e < .62 ? 2 : 3]); }
    for (let i = 0; i < w * .7; i++) { const x = Math.floor(rn(i, 3) * w), y = Math.floor(rn(i, 7) * h * .7); if (top1(x, y) >= 0 && top1(x + 2, y + 1) >= 0) { r(x, y, 2, 1, P[0]); r(x + 1, y + 1, 2, 1, P[3]); } } })); });
// 締帶：綁在樹枝上，一位一條（畫在樹前面，會飄）
const RP = [[-22, 30], [21, 31], [-11, 25], [11, 25], [-29, 26], [29, 26], [-17, 36], [17, 36]];
const RP0 = [[-9, 4], [8, 4], [0, 1], [-15, 7], [14, 7], [-20, 3], [19, 3], [0, 9]], RPK = [1, .55, .8, 1];   // 樹苗還小：綁低一點、擠一點
const ribbon = (g, cx, gy, n, now = 0, yr = 3) => { for (let i = 0; i < n; i++) { const q = yr ? RP[i % 8].map(v => v * RPK[yr]) : RP0[i % 8], e = Math.floor(i / 8), a = q[0] + e * 5 * (q[0] < 0 ? 1 : -1), b = q[1] + e * 4, x = Math.round(cx + a), y = Math.round(gy - b - 5), c = RIB[i % RIB.length], s = Math.round(Math.sin(now / 420 + i * 1.7)); g.fillStyle = OL; g.fillRect(x - 3, y - 2, 7, 6); g.fillRect(x - 3 + s, y + 3, 4, 9); g.fillRect(x + 1 + s, y + 3, 4, 7); g.fillStyle = c; g.fillRect(x - 1, y - 1, 3, 3); g.fillRect(x - 2, y, 5, 2); g.fillRect(x - 2 + s, y + 3, 2, 7); g.fillRect(x + 2 + s, y + 3, 2, 5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 1, y - 1, 1, 1); } };
const bench = () => memo('bench', () => line(raw(24, 13, r => { r(0, 0, 24, 3, '#c98a52'); r(0, 0, 24, 1, '#e2b07a'); r(0, 4, 24, 1, '#a8703f'); r(2, 3, 2, 10, '#8a5a36'); r(20, 3, 2, 10, '#8a5a36'); r(-0, 7, 24, 3, '#c98a52'); r(0, 7, 24, 1, '#e2b07a'); r(0, 9, 24, 1, '#8a5a36'); })));
const ring = w => memo('ring' + w, () => line(raw(w, 6, r => { r(1, 0, w - 2, 6, '#a8a29b'); r(0, 1, w, 4, '#a8a29b'); r(1, 0, w - 2, 1, '#d4d0c8'); for (let x = 0; x < w; x += 7) r(x, 1, 1, 4, '#8a847c'); r(1, 5, w - 2, 1, '#7c766e'); r(2, 1, 3, 1, '#c4beb6'); })));

// ---------- 學堂 ----------
const tiles = (r, y0, y1, xa, xb, ya, yb, C) => { for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0), a = Math.round(xa + (xb - xa) * k), b = Math.round(ya + (yb - ya) * k), n = Math.floor((y - y0) / 4), m = (y - y0) % 4; r(a, y, b - a, 1, m === 3 ? C[2] : m === 0 ? C[0] : C[1]); if (m < 3) for (let x = a + 2 + (n % 2) * 4; x < b - 1; x += 8) r(x, y, 1, 1, C[2]); r(a, y, 1, 1, C[0]); r(b - 2, y, 2, 1, C[2]); } };
const win = (r, x, y, w, h, nt) => { r(x - 1, y - 1, w + 2, h + 2, '#8a5434'); r(x, y, w, h, nt ? '#ffd55e' : '#9ad0f0'); r(x, y, w, 1, nt ? '#e8a83a' : '#6aa4d0'); r(x + 1, y + 2, 2, 3, nt ? '#fff2b0' : '#e4f6ff'); r(x + Math.floor(w / 2), y, 1, h, '#8a5434'); r(x, y + Math.floor(h / 2), w, 1, '#8a5434'); r(x - 2, y + h + 1, w + 4, 2, '#b8784a'); r(x - 2, y + h + 1, w + 4, 1, '#d49a66'); };
const schoolR = (nt, bare) => raw(76, 66, r => {
  tiles(r, 18, 36, 7, 0, 69, 76, ['#f4bc62', '#dd9640', '#b06c2a']);   // 蜂蜜色瓦
  r(0, 36, 76, 1, '#8a5030'); r(4, 37, 68, 23, '#fbeed0'); r(4, 37, 68, 2, '#dcc49a'); for (let i = 0; i < 16; i++) r(6 + Math.floor(rn(i, 1) * 60), 41 + Math.floor(rn(i, 2) * 16), 3, 1, '#efdcb4');
  [4, 26, 46, 69].forEach(x => { r(x, 37, 3, 23, '#a8683e'); r(x, 37, 1, 23, '#c98a58'); }); r(4, 60, 68, 6, '#a8a29b'); r(4, 60, 68, 1, '#cfcac2'); for (let x = 9; x < 70; x += 9) r(x, 61, 1, 5, '#8a847c');
  r(29, 0, 18, 3, '#dd9640'); r(31, 0, 14, 1, '#f4bc62'); r(27, 3, 22, 3, '#c07a32'); r(27, 3, 22, 1, '#f4bc62'); r(29, 6, 18, 14, '#a8683e'); r(29, 6, 2, 14, '#c98a58'); r(32, 7, 12, 11, '#4a2f3c'); r(37, 7, 2, 2, '#8b9bb4'); r(35, 9, 6, 5, '#f7c94a'); r(34, 13, 8, 2, '#f7c94a'); r(35, 9, 2, 5, '#fff0a8'); r(41, 11, 1, 4, '#c8902e'); r(37, 15, 2, 2, '#8a5a24');   // 鐘塔
  for (let i = 0; i < 9; i++) { r(37 - i, 24 + i, 2 + i * 2, 1, '#fbeed0'); r(35 - i, 24 + i, 2, 1, '#a8683e'); r(39 + i, 24 + i, 2, 1, '#8a5030'); } r(26, 33, 24, 4, '#a8683e'); r(26, 33, 24, 1, '#c98a58');
  r(33, 27, 5, 5, '#6fae5a'); r(38, 27, 5, 5, '#8ccc72'); r(37, 26, 2, 7, '#3f6e3a'); r(34, 29, 2, 1, '#e4f4d0'); r(40, 29, 2, 1, '#e4f4d0');   // 招牌：一本打開的書
  r(30, 43, 15, 17, '#6a4228'); r(31, 42, 13, 1, '#6a4228'); r(31, 44, 6, 16, '#4f8a5c'); r(38, 44, 6, 16, '#4f8a5c'); r(31, 44, 1, 16, '#7ab884'); r(38, 44, 1, 16, '#7ab884'); [48, 54].forEach(y => { r(32, y, 4, 1, '#38684a'); r(39, y, 4, 1, '#38684a'); }); r(36, 52, 1, 2, '#f7c94a'); r(38, 52, 1, 2, '#f7c94a'); r(28, 62, 19, 2, '#cfcac2'); r(26, 64, 23, 2, '#b8b2aa');
  win(r, 11, 43, 12, 10, nt); win(r, 53, 43, 12, 10, nt);
  if (bare) return;
  if (!nt) { r(13, 50, 3, 3, '#f7c94a'); r(18, 50, 4, 2, '#e8695a'); r(55, 50, 3, 3, '#8ccc72'); r(61, 49, 2, 4, '#e8695a'); }   // 窗台上小孩做的東西
  [[10, 56], [15, 57], [20, 56], [53, 57], [58, 56], [63, 57]].forEach(([x, y], i) => { r(x, y, 4, 4, '#62943f'); r(x + 1, y - 1, 2, 2, ['#e8695a', '#f7c94a', '#fff'][i % 3]); }); });
// 門口的黑板：每週換一句
const board = () => memo('board', () => line(raw(16, 19, r => { r(0, 0, 16, 12, '#a8683e'); r(0, 0, 16, 1, '#d49a66'); r(1, 1, 14, 10, '#38604c'); r(3, 3, 7, 1, '#e8f0e4'); r(3, 5, 9, 1, '#e8f0e4'); r(10, 8, 1, 1, '#f7c94a'); r(9, 7, 1, 3, '#f7c94a'); r(11, 7, 1, 3, '#f7c94a'); r(4, 8, 3, 1, '#f49696'); r(1, 12, 2, 7, '#8a5434'); r(13, 12, 2, 7, '#8a5434'); r(1, 15, 14, 1, '#8a5434'); })));

// ---------- 歷代故事館 ----------
const arch = (r, x, y, w, h, nt, item) => { const G = nt ? ['#ffe27a', '#ffd04a', '#fff6c8'] : ['#b8dcf0', '#8cc0e0', '#f0faff'], L = i => i < 1 ? 3 : i < 2 ? 2 : i < 4 ? 1 : 0; for (let i = 0; i < h; i++) { const c = L(i); r(x + c - 1, y + i - (i ? 0 : 1), w - c * 2 + 2, 2, '#c8a86a'); } for (let i = 0; i < h; i++) { const c = L(i); r(x + c, y + i, w - c * 2, 1, i < h * .45 ? G[0] : G[1]); } r(x + 2, y + 4, 2, 6, G[2]);
  if (item === 'sword') { const X = x + Math.floor(w / 2); r(X - 1, y + 6, 2, h - 12, nt ? '#8a5a34' : '#5f7590'); r(X - 4, y + h - 9, 8, 2, nt ? '#8a5a34' : '#5f7590'); r(X - 1, y + h - 7, 2, 4, nt ? '#6a4228' : '#44566e'); r(x + 2, y + h - 3, w - 4, 3, nt ? '#b0763a' : '#6d86a0'); } else if (item === 'coat') { const X = x + Math.floor(w / 2); r(X - 4, y + 8, 8, h - 12, nt ? '#a05a3a' : '#5f7590'); r(X - 5, y + 9, 10, 4, nt ? '#a05a3a' : '#5f7590'); r(X - 2, y + 5, 4, 3, nt ? '#8a5a34' : '#44566e'); r(x + 2, y + h - 3, w - 4, 3, nt ? '#b0763a' : '#6d86a0'); }
  r(x + Math.floor(w / 2), y, 1, 5, '#c8a86a'); r(x, y + Math.floor(h * .36), w, 1, '#c8a86a'); r(x - 2, y + h, w + 4, 2, '#e8d8b0'); r(x - 2, y + h + 1, w + 4, 1, '#b89a68'); };
const hallR = (nt, bare) => raw(86, 72, r => {
  tiles(r, 9, 29, 12, 0, 74, 86, ['#5aa0a8', '#3a7c88', '#255866']); r(12, 7, 62, 2, '#f2c14e'); r(12, 8, 62, 1, '#c8902e'); r(0, 29, 86, 2, '#c8902e'); r(0, 29, 86, 1, '#f2c14e');   // 藍綠瓦、金邊
  r(3, 31, 80, 33, '#efe6d2'); r(3, 31, 80, 3, '#cdbf9e'); for (let i = 0; i < 26; i++) r(5 + Math.floor(rn(i, 4) * 74), 36 + Math.floor(rn(i, 5) * 26), 4, 1, '#dccfb0');
  [3, 27, 55, 79].forEach(x => { r(x, 31, 4, 33, '#fbf6e8'); r(x + 3, 31, 1, 33, '#c4b48e'); r(x - 1, 31, 6, 2, '#d8c89e'); r(x - 1, 61, 6, 3, '#d8c89e'); });
  r(1, 64, 84, 4, '#a8a29b'); r(1, 64, 84, 1, '#d4d0c8'); r(28, 66, 30, 3, '#cfcac2'); r(25, 69, 36, 3, '#b4aea6'); r(28, 66, 30, 1, '#e8e4dc'); r(25, 69, 36, 1, '#d4d0c8'); r(1, 67, 84, 1, '#8a847c');
  for (let i = 0; i < 15; i++) { r(42 - i, 15 + i, 2 + i * 2, 1, '#fbf6e8'); r(40 - i, 15 + i, 2, 1, '#f2c14e'); r(44 + i, 15 + i, 2, 1, '#c8902e'); } r(26, 30, 34, 2, '#d8c89e');
  r(38, 20, 10, 6, '#b8423a'); r(39, 26, 8, 2, '#b8423a'); r(41, 28, 4, 1, '#8a2a2e'); r(38, 20, 3, 6, '#dc6a58'); r(42, 18, 2, 9, '#f4f0e4'); r(40, 23, 6, 1, '#f2c14e');   // 盾和劍的徽章
  arch(r, 9, 36, 16, 25, nt, bare ? '' : 'sword'); arch(r, 61, 36, 16, 25, nt, bare ? '' : 'coat');
  r(34, 36, 18, 28, '#6a4228'); r(36, 34, 14, 2, '#6a4228'); r(35, 38, 8, 26, '#8a3f3a'); r(44, 38, 7, 26, '#8a3f3a'); r(37, 36, 12, 2, '#8a3f3a'); r(35, 38, 1, 26, '#b8645a'); r(44, 38, 1, 26, '#b8645a'); [[37, 41], [46, 41], [37, 52], [46, 52]].forEach(([x, y]) => { r(x, y, 4, 8, '#702e30'); r(x, y, 4, 1, '#5a2228'); }); r(41, 50, 1, 3, '#f2c14e'); r(45, 50, 1, 3, '#f2c14e');
  [[30, 42], [54, 42]].forEach(([x, y]) => { r(x, y, 3, 5, nt ? '#ffe27a' : '#f2d890'); r(x - 1, y - 1, 5, 1, '#8a5a24'); r(x, y + 5, 3, 1, '#8a5a24'); }); });
const RAW = { school:schoolR, hall:hallR }, SZ = { school:[76, 66], hall:[86, 72] };
const done = (k, nt) => memo(k + (nt ? 1 : 0), () => line(RAW[k](nt)));
// 一期一期：1＝地基、木樁、堆好的材料；2＝牆蓋到一半、屋頂只有木架；3＝蓋好
const stage = (k, s) => s >= 3 ? done(k) : memo(k + 's' + s, () => { const [w, h] = SZ[k], src = RAW[k](false, true), wallT = k === 'school' ? 37 : 31, wallB = k === 'school' ? 60 : 64;
  return line(raw(w, h, (r, g) => { if (s === 1) { r(2, h - 6, w - 4, 6, '#a8a29b'); r(2, h - 6, w - 4, 1, '#d4d0c8'); for (let x = 8; x < w - 4; x += 9) r(x, h - 5, 1, 5, '#8a847c'); for (let i = 0; i < 4; i++) { const x = 4 + i * Math.floor((w - 11) / 3); r(x, h - 20, 3, 14, '#d8a468'); r(x, h - 20, 1, 14, '#f0c890'); } r(4, h - 17, w - 8, 1, '#f4eee0');
      r(12, h - 11, 22, 2, '#c98a52'); r(12, h - 9, 22, 2, '#a8703f'); r(14, h - 13, 18, 2, '#e2b07a'); r(w - 30, h - 11, 6, 5, '#c0a890'); r(w - 23, h - 11, 6, 5, '#b09880'); r(w - 27, h - 15, 6, 4, '#d0b8a0'); return; }
    const cut = wallT + Math.round((wallB - wallT) * .4); g.drawImage(src, 0, cut + 2, w + 4, h - cut + 2, 0, cut + 2, w + 4, h - cut + 2); for (let x = 5; x < w - 6; x += 10) r(x, cut - 2 - (x % 3), 7, 3, '#e4d4ac');
    const W0 = '#d8a468', W1 = '#f0c890', W2 = '#a8703f', P = [4, Math.floor(w / 2) - 2, w - 7]; P.forEach(x => { r(x, wallT - 2, 3, cut - wallT + 3, W0); r(x, wallT - 2, 1, cut - wallT + 3, W1); }); r(1, wallT - 4, w - 2, 3, W0); r(1, wallT - 4, w - 2, 1, W1);
    const top = k === 'school' ? 18 : 9, n = wallT - 4 - top; [[2, 10], [Math.floor(w * .32), Math.floor(w * .34)], [Math.floor(w * .66), Math.floor(w * .63)], [w - 5, w - 13]].forEach(([a, b]) => { for (let i = 0; i < n; i++) { const x = Math.round(a + (b - a) * i / n); r(x, wallT - 5 - i, 3, 1, W0); r(x, wallT - 5 - i, 1, 1, W1); } }); r(9, top, w - 18, 3, W0); r(9, top, w - 18, 1, W1); r(6, top + Math.floor(n / 2), w - 12, 2, W2); })); });
return { tree, ribbon, bench, ring, school:n => done('school', n), hall:n => done('hall', n), stage, board, line, raw, memo, SZ };
})();

// ---------- 屋裡 ----------
const VBR = (() => {
const O = '#3f2631', HX4 = [17, 42, 88, 113];
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c.replace('A', a)); g.addColorStop(1, c.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
const floor = (w, y, h, a, b, c) => { R(0, y, w, h, a); for (let j = 0; j < h; j += 7) { R(0, y + j, w, 1, b); for (let x = (j / 7 % 2) * 14; x < w; x += 28) R(x, y + j, 1, 7, b); R(0, y + j + 1, w, 1, c); } };
const item = (k, w, h, fn) => VB.memo('it' + k, () => VB.line(VB.raw(w, h, fn)));
const IT = { sword:() => item('sword', 7, 24, r => { r(2, 0, 3, 16, '#c0cbdc'); r(2, 0, 1, 16, '#f0f4fa'); r(0, 16, 7, 2, '#f2c14e'); r(2, 18, 3, 5, '#8a5434'); r(2, 23, 3, 1, '#f2c14e'); r(3, 4, 2, 1, '#7f8ea6'); r(3, 9, 2, 1, '#7f8ea6'); }),
  basket:() => item('basket', 16, 13, r => { r(3, 0, 10, 2, '#a8703f'); r(2, 1, 2, 5, '#a8703f'); r(12, 1, 2, 5, '#a8703f'); r(4, 3, 4, 4, '#e8845a'); r(8, 3, 4, 4, '#8ccc72'); r(0, 6, 16, 7, '#c98a52'); r(0, 6, 16, 1, '#e2b07a'); r(0, 9, 16, 1, '#a8703f'); }),
  bow:() => item('bow', 12, 24, r => { for (let i = 0; i < 24; i++) { const x = Math.round(Math.sin(i / 23 * Math.PI) * 8); r(x, i, 3, 1, '#a8683e'); r(x, i, 1, 1, '#d49a66'); r(0, i, 1, 1, '#f4eee0'); } r(8, 10, 3, 4, '#e84537'); }),
  book:() => item('book', 17, 12, r => { r(0, 0, 17, 12, '#5b3a78'); r(1, 1, 7, 9, '#fbf0d4'); r(9, 1, 7, 9, '#fbf0d4'); r(8, 0, 1, 12, '#8a5ab0'); [3, 5, 7].forEach(y => { r(2, y, 5, 1, '#b89a78'); r(10, y, 5, 1, '#b89a78'); }); }) };
const stand = (x, gy, it, cl, nm) => { const c = IT[it](); glow(x, gy - 26, 20, 'rgba(255,230,160,A)', .55); R(x - 13, gy - 15, 26, 17, O); R(x - 11, gy - 13, 22, 13, '#a8683e'); R(x - 11, gy - 13, 22, 2, '#d49a66'); R(x + 8, gy - 11, 3, 11, '#7a4a2c'); R(x - 7, gy - 9, 14, 6, '#f2c14e'); R(x - 6, gy - 8, 12, 4, '#fff0c0'); R(x - 5, gy - 7, nm, 1, '#8a5a24'); R(x - 5, gy - 5, 7, 1, '#8a5a24'); R(x - 9, gy - 16, 18, 3, cl); R(x - 9, gy - 14, 18, 1, 'rgba(0,0,0,.25)'); akPut(ctx, c, x, gy - 14); };
const hall = (nt, L) => { const W = 130; R(0, 0, W, 84, nt ? '#4a5c74' : '#6f97a4'); for (let x = 0; x < W; x += 10) { R(x, 0, 1, 40, nt ? '#425268' : '#648a98'); R(x + 5, 6 + (x % 20) / 2, 1, 2, nt ? '#5c7088' : '#86adb8'); } R(0, 0, W, 5, '#6a4228'); R(0, 4, W, 1, '#c8902e'); R(0, 34, W, 2, '#c8902e'); R(0, 36, W, 12, '#7a4a30'); for (let x = 2; x < W; x += 16) { R(x, 38, 13, 8, '#93603e'); R(x, 38, 13, 1, '#b47c52'); } R(0, 47, W, 1, '#4e2e20'); floor(W, 48, 36, '#a8703f', '#8a5834', '#bd8450');
  const wx = 53; R(wx - 2, 6, 28, 27, O); R(wx, 8, 24, 23, nt ? '#28345c' : '#a8d4f0'); if (nt) { R(wx + 15, 11, 5, 5, '#fff3c4'); [[3, 5], [8, 12], [5, 17], [19, 15]].forEach(([a, b]) => R(wx + a, 8 + b, 1, 1, '#fff')); } else { R(wx + 3, 13, 9, 3, '#fff'); R(wx + 12, 19, 8, 2, '#e4f4ff'); } R(wx + 11, 8, 2, 23, '#c8a86a'); R(wx, 18, 24, 2, '#c8a86a'); R(wx, 8, 3, 23, '#b8423a'); R(wx + 21, 8, 3, 23, '#b8423a'); R(wx, 8, 24, 2, '#dc6a58');
  R(18, 58, 94, 20, '#8a2a2e'); R(20, 60, 90, 16, '#b8423a'); R(22, 62, 86, 1, '#f2c14e'); R(22, 73, 86, 1, '#f2c14e');
  L.slice(-4).forEach(([k, c, m], i) => stand(HX4[i], 54, k, c, m)); };
const dim = (lights) => { const c = document.createElement('canvas'), W = 130; c.width = W; c.height = 84; const g = c.getContext('2d'); g.fillStyle = 'rgba(18,16,48,.6)'; g.fillRect(0, 0, W, 84); g.globalCompositeOperation = 'destination-out'; lights.forEach(([x, y, r]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.6, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }); ctx.drawImage(c, 0, 0); lights.forEach(([x, y, r]) => glow(x, y, r * .7, 'rgba(255,190,90,A)', .22)); };
const lant = (x, y) => akPut(ctx, akLantern(), x, y);
const cls = () => { const W = 130; R(0, 0, W, 84, '#f4e0b4'); for (let i = 0; i < 40; i++) R((i * 37) % W, 6 + (i * 13) % 32, 3, 1, '#ead09c'); R(0, 0, W, 4, '#a8683e'); R(0, 3, W, 1, '#7a4a2c'); R(0, 38, W, 10, '#c98a52'); R(0, 38, W, 1, '#e2b07a'); for (let x = 0; x < W; x += 12) R(x, 39, 1, 9, '#a8703f'); R(0, 47, W, 1, '#7a4a2c'); floor(W, 48, 36, '#d09a5e', '#b07c46', '#e0b078');
  R(35, 8, 58, 30, O); R(37, 10, 54, 26, '#a8683e'); R(39, 12, 50, 22, '#38604c'); R(39, 12, 50, 1, '#2c4c3c'); [[43, 16, 14], [43, 19, 10]].forEach(([x, y, w]) => R(x, y, w, 1, '#e8f0e4'));   // 黑板：他畫的怪和他自己
  const ck = (x, y, w, h, c = '#e8f0e4') => R(x, y, w, h, c); ck(66, 20, 10, 1); ck(64, 21, 2, 2); ck(76, 21, 2, 2); ck(63, 23, 1, 6); ck(78, 23, 1, 6); ck(63, 29, 16, 1); ck(67, 24, 2, 2, '#f7c94a'); ck(73, 24, 2, 2, '#f7c94a'); ck(68, 27, 6, 1, '#f49696'); ck(48, 23, 3, 3); ck(49, 26, 1, 4); ck(47, 27, 5, 1); ck(48, 30, 1, 2); ck(50, 30, 1, 2); ck(53, 23, 1, 5, '#8cc8ec'); ck(52, 27, 3, 1, '#8cc8ec');
  [[8, 9], [102, 9]].forEach(([x, y]) => { R(x - 2, y - 2, 22, 24, O); R(x, y, 18, 20, '#a8d8f4'); R(x + 2, y + 3, 7, 2, '#fff'); R(x, y + 14, 18, 6, '#8ccc72'); R(x + 8, y, 2, 20, '#a8683e'); R(x, y + 9, 18, 2, '#a8683e'); });
};
const desk = (x, gy) => { const c = VB.memo('desk', () => VB.line(VB.raw(22, 12, r => { r(0, 0, 22, 4, '#d8a068'); r(0, 0, 22, 1, '#f0c08a'); r(0, 3, 22, 1, '#a8703f'); r(2, 4, 3, 8, '#8a5a36'); r(17, 4, 3, 8, '#8a5a36'); r(5, 5, 12, 3, '#a8703f'); }))); akPut(ctx, c, x, gy); R(x - 5, gy - 14, 7, 3, '#fbf6e8'); R(x + 4, gy - 14, 1, 3, '#e84537'); };
Object.assign(IT, {
  staff:() => item('staff', 8, 26, r => { r(3, 7, 2, 19, '#8a5a34'); r(3, 7, 1, 19, '#b07a48'); r(0, 1, 8, 6, '#a06ad8'); r(1, 0, 6, 8, '#a06ad8'); r(2, 1, 2, 2, '#e4ccff'); r(2, 8, 4, 1, '#f2c14e'); }),
  dagger:() => item('dagger', 7, 18, r => { r(2, 0, 3, 11, '#c0cbdc'); r(2, 0, 1, 11, '#f0f4fa'); r(0, 11, 7, 2, '#5f7590'); r(2, 13, 3, 5, '#4a3a5c'); }),
  sign:() => item('sign', 17, 15, r => { r(0, 0, 17, 10, '#c98a52'); r(0, 0, 17, 1, '#e8b878'); r(3, 3, 11, 1, '#6a4228'); r(3, 6, 8, 1, '#6a4228'); r(7, 10, 3, 5, '#8a5a34'); }),
  letter:() => item('letter', 15, 10, r => { r(0, 0, 15, 10, '#fff6e5'); for (let i = 0; i < 7; i++) { r(i, i, 1, 1, '#c9b090'); r(14 - i, i, 1, 1, '#c9b090'); } r(6, 5, 3, 3, '#e84537'); }),
  jar:() => item('jar', 13, 16, r => { r(3, 0, 7, 2, '#8a5a34'); r(1, 2, 11, 14, '#9ad0f0'); r(1, 7, 11, 9, '#f2c14e'); r(2, 3, 2, 8, '#e4f6ff'); r(3, 9, 2, 2, '#fff0a8'); r(8, 11, 2, 2, '#c8902e'); }),
  mug:() => item('mug', 13, 12, r => { r(0, 1, 9, 11, '#f7c94a'); r(0, 0, 9, 3, '#ffffff'); r(9, 4, 3, 2, '#c09030'); r(10, 4, 2, 6, '#c09030'); r(1, 4, 1, 6, '#fff0a8'); }) });
return { hall, cls, desk, dim, glow, lant, R, IT, HX4 };
})();
