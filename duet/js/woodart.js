// §F3-洞-林　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · woodart.js：森林樹洞副本的圖（方絢 12/29 看過第二版草圖說「森林副本可以」，圖照搬）。外框兩格粗，跟 dunart.js 同一套
//   老樹（包著蛛網／網掉光）、蛛網一條一條斷掉、頭目織巢大蛛、絲繭、絲球、蛛絲碎片、被絲包住的他、樹洞裡面三層的背景
'use strict';
const WDA = (() => {
const A = DGA, OL = A.OL, mix = A.mix, rn = A.hsh, C = A.CAVE, W1 = '#ffffff', W2 = '#e6e0f0', W3 = '#b9aecb';
// ---------- 頭目：織巢大蛛。pose：idle、spit（鼓起臉頰吐絲）、wind（舉起前腳）、dive（撲下來）、slam（落地）、tired（吐舌頭）、dead（翻肚縮成一團） ----------
const TN = { n:['#7d5aa8', '#523a78', '#a88ad0'], h:['#5a6fa8', '#3a4678', '#8aa4d8'], m:['#a04a6a', '#6a2c4a', '#d07a92'] };
const SPH = 66;   // 圖有多高；絲從圖的最上面接到洞頂
function spider(pose, tone = 'n', f = 0){ const g = A.grid(76, SPH); let [B, D, L] = TN[tone] || TN.n; const dead = pose === 'dead', wind = pose === 'wind', tired = pose === 'tired' || dead, spit = pose === 'spit', dive = pose === 'dive' || pose === 'slam', angry = wind || dive, thr = !dive && !dead;
  if (angry) { B = mix(B, '#e84537', .42); D = mix(D, '#8a1f1a', .4); L = mix(L, '#ff8a6a', .45); }
  const cx = 38, k = f ? 1 : 0, by = (tired ? 41 : wind ? 36 : dive ? 34 : 38) + (tired || dive ? 0 : k), by0 = by - (tired || dive ? 0 : k);   // 平常：身體上下動一格，腳尖不動
  const leg = (s, P) => { const seg = (r, c, ox, oy) => { for (let i = 0; i < P.length - 1; i++) for (let q = 0; q <= 24; q++) { const t = q / 24; g.ell(cx + s * (P[i][0] + (P[i + 1][0] - P[i][0]) * t) + ox, P[i][1] + (P[i + 1][1] - P[i][1]) * t + oy, r, r, c); } }; seg(2.1, D, 0, 0); seg(1.2, B, -.5, -.6); const e = P[P.length - 1]; g.ell(cx + s * e[0], e[1], 2.6, 2, L); };
  const up = [[12, by], [25, by - 15 + k], [31, by0 - 27 + k * 2]];
  const LG = dead ? [[[13, by], [22, by + 7], [13, by + 14]], [[12, by + 4], [18, by + 12], [9, by + 17]], [[8, by + 7], [11, by + 16], [4, by + 19]]]
    : wind ? [up, [[13, by + 2], [29, by - 6], [33, by0 + 10]], [[12, by + 7], [24, by + 4], [26, by0 + 21]], [[8, by + 10], [15, by + 12], [16, by0 + 23]]]
    : dive ? [up, [[13, by], [29, by - 12], [32, by - 2]], [[13, by + 5], [27, by + 6], [32, by + 18]], [[9, by + 9], [18, by + 16], [22, by + 26]]]
    : tired ? [[[13, by], [26, by + 2], [33, by + 18]], [[12, by + 4], [21, by + 7], [25, by + 19]], [[8, by + 8], [14, by + 13], [16, by + 20]]]
    : [[[13, by - 3], [25, by - 15], [33, by0 + 2]], [[13, by + 1], [27, by - 5], [32, by0 + 17]], [[12, by + 6], [22, by + 4], [24, by0 + 21]], [[8, by + 10], [14, by + 12], [15, by0 + 23]]];
  LG.forEach(P => [-1, 1].forEach(s => leg(s, P)));
  const rx = tired ? 18 : spit ? 18 + k * .6 : 16.5, ry = tired ? 12.5 : spit ? 15 : 14.5;
  g.ell(cx, by, rx, ry, D); g.ell(cx - 1, by - 1, rx - 1.7, ry - 1.7, B); g.ell(cx - 8, by - 5, 5, 4, L, 1);
  { const q = tired ? 8 : 9.5; g.ell(cx, by + q, 7.6, 3.6, '#5f9a3c', 1); g.ell(cx - .8, by + q - .5, 6.2, 2.7, '#8fd65a', 1); }   // 肚子的綠跟野外的毒蜘蛛一樣
  const fy = by - 3;
  if (tired) [-1, 1].forEach(s => { g.rect(cx + s * 7 - 2, fy, 5, 1, '#262b44'); g.set(cx + s * 7 + (s > 0 ? -2 : 2), fy + 1, '#262b44'); g.rect(cx + s * 12 - 1, fy + 3, 3, 2, '#f28a7a'); });
  else [-1, 1].forEach(s => { g.ell(cx + s * 7, fy, 3.6, 3.8, angry ? '#fff0a0' : '#ffffff'); if (angry) { g.rect(cx + s * 7 - (s > 0 ? 2 : 0), fy - 1, 2, 4, '#e02a1a'); for (let i = 0; i < 8; i++) { g.set(cx + s * (3 + i), fy - 3 - i * .45, OL); g.set(cx + s * (3 + i), fy - 4 - i * .45, OL); } } else { g.rect(cx + s * 7 - (s > 0 ? 2 : 0), fy - 1, 3, 4, '#262b44'); g.set(cx + s * 7 - (s > 0 ? 2 : 0), fy - 1, '#ffffff'); }
    g.rect(cx + s * 13 - 1, fy - 3, 2, 2, angry ? '#ffd23a' : '#262b44'); if (!angry) g.rect(cx + s * 13 - 1, fy + 3, 3, 1, '#f28a7a'); });
  if (angry) { g.rect(cx - 5, fy + 5, 11, 6, OL); g.rect(cx - 4, fy + 6, 9, 4, '#8a1f2a'); g.rect(cx - 2, fy + 8, 5, 2, '#f0718a'); [-4, 3].forEach(x => g.rect(cx + x, fy + 5, 2, 4, W1)); }
  else if (tired) { g.rect(cx - 3, fy + 4, 7, 2, OL); g.rect(cx - 1, fy + 5, 4, 6 + k, '#f0718a'); g.rect(cx, fy + 6, 1, 3, '#cf4a68'); }
  else if (spit) { [-1, 1].forEach(s => { g.ell(cx + s * 9, fy + 7, 5, 4, D); g.ell(cx + s * 9 - .4, fy + 6.6, 4, 3, L); g.rect(cx + s * 9 - 1, fy + 7, 3, 1, '#f28a7a'); }); g.ell(cx, fy + 7, 4.4, 3.8, OL); g.ell(cx, fy + 7, 3, 2.6, W1); g.set(cx + 1, fy + 8, W3); }
  else { g.rect(cx - 3, fy + 5, 7, 1, OL); [-2, 2].forEach(x => g.rect(cx + x - 1, fy + 6, 2, 3, W1)); }
  // 絲織的帽子
  const hy = by - ry + 1; if (!dead) { g.ell(cx, hy + 2, 13, 3, W3); g.ell(cx, hy + 1, 12.4, 2.4, W2); g.ell(cx, hy - 3, 9.4, 6, W3); g.ell(cx - .8, hy - 3.6, 8.4, 5.2, W2); g.ell(cx - 3, hy - 6, 3.6, 1.8, W1);
    for (let q = -8; q <= 8; q += 4) for (let i = 0; i < 7; i++) g.set(cx + q * (.35 + i * .1), hy - 7 + i, W3); for (let i = -11; i < 12; i += 3) g.set(cx + i, hy + 2, W1); }
  if (thr) for (let y = 0; y < hy - 8; y++) g.rect(cx - 1, y, 2, 1, y % 4 ? W1 : W3);
  const c = g.out().cv(); if (!dead) return c; const o = A.mkCv(c.width, c.height), q = o.getContext('2d'); q.translate(0, 91); q.scale(1, -1); q.drawImage(c, 0, 0); return o; }   // 翻肚：整張上下顛倒，背貼著地
// ---------- 老樹：樹葉照村子的大樹（VB.tree）一團一團、光從左上來 ----------
const LEAF = ['#a6d47c', '#74b257', '#4b8a42', '#336338'], TW = 108, TH = 108, TCX = 52, WY = 84, SEG = [];
const E = [[-25, 17], [-17, 2], [-13, -14], [-5, -26], [6, -26], [13, -13], [18, 3], [26, 17], [0, 18]];   // 網從樹幹兩邊拉到樹根，一圈一圈往中間凹
{ const ln = (g, x0, y0, x1, y1, sag, c) => SEG.push({ g, x0, y0, x1, y1, sag, c });   // g＝第幾批斷掉
  E.forEach(([a, c], i) => ln(i, TCX, WY, TCX + a, WY + c, 0, W1));
  [.3, .55, .8].forEach(r => E.slice(0, 8).forEach((e, i, Q) => { const n = i < 7 ? Q[i + 1] : E[8], [a, c] = e, mx = (a + n[0]) / 2 * r * .84, my = (c + n[1]) / 2 * r * .84; ln(i, TCX + a * r, WY + c * r, TCX + mx, WY + my, 0, W2); ln(i, TCX + mx, WY + my, TCX + n[0] * r, WY + n[1] * r, 0, W2);
    if (i === 7) { const f = E[0], m2 = (E[8][0] + f[0]) / 2 * r * .84, m3 = (E[8][1] + f[1]) / 2 * r * .84; ln(8, TCX + E[8][0] * r, WY + E[8][1] * r, TCX + m2, WY + m3, 0, W2); ln(8, TCX + m2, WY + m3, TCX + f[0] * r, WY + f[1] * r, 0, W2); } }));
  [[24, 48, 40, 50], [66, 52, 84, 46]].forEach(([a, c, d, e], i) => { ln(9 + i, a, c, d, e, 6, W1); ln(9 + i, a + 2, c, d - 2, e, 10, W2); }); }
const segPx = (s, put) => { const n = Math.ceil(Math.hypot(s.x1 - s.x0, s.y1 - s.y0)) + 2; for (let i = 0; i <= n; i++) { const t = i / n; put(s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t + Math.sin(t * Math.PI) * s.sag); } };
const dust = put => { for (let y = 68; y <= 102; y++) for (let x = 38; x < 67; x++) if ((x + y) % 2 && ((x - TCX) / 13) ** 2 + ((y - 87) / 18) ** 2 < 1) put(x, y); };   // 洞口那層密密的絲
const TR = [];
// st：0 還包著蛛網、1 只有樹（網另外畫，演網掉下來用）、2 網掉光，旁邊留幾條絲
function tree(st){ if (TR[st]) return TR[st]; const w = 104, h = 104, g = A.grid(TW, TH), cx = TCX, BL = [[52, 17, 16], [31, 23, 16], [74, 23, 16], [16, 36, 13], [89, 36, 13], [35, 41, 16], [70, 41, 16], [52, 35, 18]], gy = 103;
  for (let y = 40; y <= gy; y++) { const k = Math.max(0, (y - 74) / 29), ww = 13 + k * k * 15 + (y < 52 ? (52 - y) * .4 : 0); for (let x = Math.round(cx - ww); x <= Math.round(cx + ww); x++) { const q = (x - cx + ww) / (2 * ww); let c = q < .26 ? '#b07a4a' : q > .76 ? '#6a4228' : '#8a5a36'; const gr = Math.round(x + Math.sin(y / 7) * 1.5 + (x - cx) * k * -.4); if (((gr % 7) + 7) % 7 === 0 && rn(gr, y >> 3) > .35) c = q < .26 ? '#8a5a36' : '#6a4228'; g.set(x, y, c); } }
  [-17, 17].forEach(d => { for (let i = 0; i < 9; i++) g.rect(cx + d + (d > 0 ? i * .5 : -i * .5), 95 + i, 2, 1, OL); });   // 樹根分開的縫
  const hole = (rx, ry, c) => { for (let y = Math.round(gy - ry - 10); y <= gy; y++) { const t = y < gy - 10 ? Math.sqrt(Math.max(0, 1 - ((gy - 10 - y) / ry) ** 2)) : 1; g.rect(Math.round(cx - rx * t), y, Math.round(rx * t * 2) + 1, 1, c); } };
  hole(13, 18, '#6a4228'); hole(12, 17, '#b07a4a'); hole(10, 15, OL); hole(8, 13, '#241824');
  const top1 = (x, y) => { let z = -1; BL.forEach(([a, c, q], i) => { const wob = Math.sin(Math.atan2(y - c, x - a) * 5 + i * 2) * .9; if ((x - a) ** 2 + ((y - c) * 1.08) ** 2 <= (q + wob) ** 2) z = i; }); return z; };
  for (let y = 0; y < 70; y++) for (let x = 0; x < w; x++) { const z = top1(x, y); if (z < 0) continue; const [a, c, q] = BL[z], s = ((x - a) * .55 + (y - c)) / q + (y / 62 - .4) * .5, e = s + ((x + y) % 2 ? .1 : -.1) + (rn(x >> 1, y >> 1) - .5) * .34; g.set(x, y + 2, LEAF[e < -.55 ? 0 : e < .05 ? 1 : e < .62 ? 2 : 3]); }
  for (let i = 0; i < 80; i++) { const x = Math.floor(rn(i, 3) * w), y = Math.floor(rn(i, 7) * 60); if (top1(x, y) >= 0 && top1(x + 2, y + 1) >= 0) { g.rect(x, y + 2, 2, 1, LEAF[0]); g.rect(x + 1, y + 3, 2, 1, LEAF[3]); } }
  g.out();
  if (st === 0) { dust((x, y) => g.set(x, y, W3)); SEG.forEach(s => segPx(s, (x, y) => g.set(x, y, s.c))); }
  if (st === 2) [[38, 74, 43, 80], [66, 73, 61, 80]].forEach(([a, c, d, e]) => { segPx({ x0:a, y0:c, x1:d, y1:e, sag:0 }, (x, y) => g.set(x, y, W1)); segPx({ x0:a, y0:c + 4, x1:d, y1:e + 5, sag:1 }, (x, y) => g.set(x, y, W2)); });
  return TR[st] = g.cv(); }
// x、y＝樹根最底下中間那一點
const treePut = (g, st, x, y) => g.drawImage(tree(st), Math.round(x) - TCX, Math.round(y) - TH + 4);
// 蛛網：t 是從開始抖算起幾毫秒，t1 是第一條斷的時間；一批一批斷，斷掉的往下掉、落到地上慢慢不見。g0 每批隔多久
const WB = { t1:1300, g0:210, n:11 };
function web(g, x, y, t){ const X = Math.round(x) - TCX, Y = Math.round(y) - TH + 4, sh = t < WB.t1 + WB.n * WB.g0 ? Math.min(1, t / 500) : 0, gd = TH - 4;
  if (t < WB.t1 + 7 * WB.g0) { const k = Math.min(1, Math.max(0, (WB.t1 + 7 * WB.g0 - t) / 500)); g.globalAlpha = k; g.fillStyle = W3; dust((a, b) => g.fillRect(X + a, Y + b, 1, 1)); g.globalAlpha = 1; }
  const order = [3, 7, 0, 5, 9, 1, 6, 10, 2, 4, 8];
  SEG.forEach((s, i) => { const q = t - WB.t1 - order.indexOf(s.g) * WB.g0 - (i % 3) * 40, jx = q < 0 ? Math.round(Math.sin(t / 26 + s.g * 2) * sh * 1.2) : 0; if (q > 1500) return; const fall = q > 0 ? .00016 * q * q : 0, sw = q > 0 ? Math.sin(q / 120 + i) * Math.min(5, q / 90) : 0; g.fillStyle = s.c; if (q > 900) g.globalAlpha = 1 - (q - 900) / 600;
    segPx(s, (a, b) => { const yy = Math.min(gd - (i % 3), b + fall); g.fillRect(Math.round(X + a + jx + sw), Math.round(Y + yy), 1, 1); }); g.globalAlpha = 1; }); }
const webEnd = WB.t1 + WB.n * WB.g0 + 700;
// ---------- 小東西 ----------
const cocoon = () => { const g = A.grid(18, 26); g.ell(9, 15, 6, 8, W3); g.ell(8.4, 14.4, 5, 7, W2); g.ell(7, 10, 2, 1.6, W1); [11, 15, 19].forEach(y => { for (let x = -5; x < 6; x++) if (Math.abs(x) < 6 - (y > 18 ? 2 : 0)) g.set(9 + x, y + (x + 5) * .3, W3); }); g.rect(8, 0, 2, 7, W1); return g.out().cv(); };
const bundle = f => { const g = A.grid(26, 24), s = f ? .5 : 0; g.ell(13, 14, 8.4 + s, 6.6 - s, W3); g.ell(12.3, 13.2, 7.4 + s, 5.6 - s, W2); g.ell(9.6, 10.6, 3, 1.8, W1); [10, 13, 16].forEach(y => { for (let x = -7; x < 8; x++) if (((x / 8.4) ** 2 + ((y - 14) / 6.6) ** 2) < .8) g.set(13 + x, y + (x + 5) * .22, W3); }); g.rect(12, 4, 2, 4, W1); g.rect(10, 5, 2, 1, W2); g.rect(14, 4, 2, 1, W2); return g.out().cv(); };   // 掉下來、帶回村子的絲繭（橫放）
const ball = (s = 0) => { const g = A.grid(13, 12); g.ell(6, 6, 3.6 - s, 3.2 - s, W2); g.ell(5.4, 5.4, 2 - s, 1.6 - s, W1); g.set(8, 7, W3); return g.out().cv(); };
const shard = () => { const R = ['..a..', '.aAb.', 'aAabb', '.abb.', '..b..'], P = { a:'#b9aecb', A:'#ffffff', b:'#8a6ac0' }, g = A.grid(9, 9); R.forEach((r, y) => [...r].forEach((c, x) => P[c] && g.set(x + 2, y + 2, P[c]))); return g.out().cv(); };
const wisp = () => { const g = A.grid(28, 16); for (let x = 3; x < 25; x++) { const y = 5 + Math.round(Math.sin(x * .7) * 1.6); g.rect(x, y, 1, 5, W2); g.set(x, y, W1); g.set(x, y + 4, W3); if (x % 5 < 2) g.rect(x, y + 1, 1, 3, W1); } return g.out().cv(); };   // 打開絲繭時飄走的那片絲
const mini = f => { const g = A.grid(17, 13), s = f ? 1 : 0; [[-6, 9 + s], [-4, 10 - s], [4, 10 - s], [6, 9 + s]].forEach(([a, y]) => { g.set(8 + a, y, '#523a78'); g.set(8 + a, y - 1, '#523a78'); g.set(8 + a - Math.sign(a), y - 2, '#523a78'); g.set(8 + a - Math.sign(a) * 2, y - 3, '#523a78'); }); g.ell(8, 6, 3.4, 3, '#7d5aa8'); g.ell(7, 5, 1.4, 1, '#a88ad0'); g.rect(6, 6, 1, 2, '#ffffff'); g.rect(10, 6, 1, 2, '#ffffff'); return g.out().cv(); };   // 從樹洞跑出來的小蜘蛛
// 圖四周的空白裁掉，b＝下面原本空幾格
function crop(c){ const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e3, y0 = 1e3, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const o = A.mkCv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { c:o, b:c.height - 1 - y1 }; }
// 他被絲包住，只露出頭。src＝他站著的圖（沒拿武器）
function wrapped(src){ const { c:HB, b } = crop(src), w = HB.width, h = HB.height, c = A.mkCv(w + 16, h + 6), g = c.getContext('2d'); g.drawImage(HB, 8, 0); const y0 = 1 + Math.round(h * .74), k = A.grid(w + 16, h + 6), m = (w + 16) / 2, hh = h + 4 - y0;
  k.ell(m, y0 + hh / 2, w * .5, hh / 2, W2); k.ell(m - 1, y0 + hh / 2 - 1, w * .38, hh / 2 - 1.5, W1); for (let r = 0; r < 3; r++) for (let x = -6; x <= 6; x++) if (k.G[y0 + 1 + r * 3] && k.G[y0 + 1 + r * 3][Math.round(m + x)]) k.set(m + x, y0 + 1 + r * 3 + (x > 1 ? 1 : 0), W3); g.drawImage(k.out().cv(), 0, 0); c.pb = b; return c; }
// ---------- 樹洞裡面：跟草原坑洞同一種洞穴，沒有木架，多樹根、蛛網、絲繭 ----------
let CV = null, CO = null;
function corner(g, x, y, s, r){ const ln = (p, q, c) => { g.fillStyle = c; const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) + 1; for (let i = 0; i <= n; i++) g.fillRect(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), 1, 1); }, pt = (a, q) => [x + s * Math.cos(a) * q, y + Math.sin(a) * q], An = [.05, .42, .8, 1.18, 1.52];
  An.forEach(a => ln([x, y], pt(a, r), W2)); [.35, .62, .88].forEach(k => An.slice(1).forEach((a, i) => { const m = pt((a + An[i]) / 2, r * k * .86); ln(pt(An[i], r * k), m, W3); ln(m, pt(a, r * k), W3); })); }
function cave(){ if (CV) return CV; CV = A.caveCv(true, 1); const g = CV.getContext('2d'); g.save(); g.translate(-C.x0, -C.y0); [[0, 20], [1, 28], [2, 34]].forEach(([i, r]) => { const R = C.rooms[i]; corner(g, R.a + 9, R.top + 8, 1, r); corner(g, R.b - 11, R.top + 8, -1, r); }); g.restore(); return CV; }
const HANG = [[256, 1, 12], [292, 1, 20], [196, 1, 16], [172, 2, 18], [336, 2, 14], [286, 0, 10]];   // 吊著的絲繭：x、第幾層、絲多長（避開他爬的地方和頭目）
function hang(g, now, fog){ CO = CO || cocoon(); HANG.forEach(([x, r, n], i) => { if (fog[r] > .6) return; const R = C.rooms[r], y = R.top + 6, sw = Math.sin(now / 1100 + i * 1.7) * 1.6; g.fillStyle = OL; for (let j = 0; j < n; j++) g.fillRect(Math.round(x + sw * j / n) - 2, y + j, 5, 1); g.fillStyle = W1; for (let j = 0; j < n + 2; j++) g.fillRect(Math.round(x + sw * j / n), y + j, 1, 1); g.drawImage(CO, Math.round(x + sw - 9), y + n); }); }
return { spider, SPH, tree, treePut, web, webEnd, cocoon, bundle, ball, shard, wisp, mini, wrapped, cave, hang, W1, W2, W3 };
})();
