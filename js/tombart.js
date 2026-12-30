// §F3-洞-墓　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tombart.js：荒地的古墓用的圖（方絢 12/30 看過草圖說「依建議」；草圖在專案資料夾 改動日誌/荒地古墓副本_草圖/）
//   頭目「石棺王」、石棺和棺蓋、沙堆和石門、陶罐、古繃帶碎片、甲蟲、火把、被繃帶纏住的他、墓裡的洞穴。畫法跟 dunart.js、woodart.js 同一套：格子圖，外框兩格
'use strict';
const TBA = (() => {
const A = DGA, OL = A.OL, mix = A.mix, C = A.CAVE, rn = A.hsh;
const C1 = '#fff6e0', C2 = '#e8dcc0', C3 = '#b9a480', GO = '#f2c14e', GD = '#c98f2c', ST = ['#d9cbb0', '#b9a98c', '#8a7a62'], GEM = '#4aa8e0';
// ---------- 頭目：圓滾滾、臉朝前、包滿繃帶、頭上一頂小金冠。普通米白、困難青綠、惡夢紫紅 ----------
const TN = { n:[C2, C3, C1], h:['#b4d2c8', '#789a94', '#e0f2ea'], m:['#d0a8c4', '#8e6890', '#f0d8e8'] };
// pose：idle 平常、whip 甩繃帶、wind 舉起棺蓋（生氣變紅）、press 壓住棺蓋（生氣）、slam 砸完雙手撐地、tired 累了、dead 倒下；f＝第幾格（0、1）
function king(pose, tone = 'n', f = 0){ const g = A.grid(70, 62); let [B, D, L] = TN[tone] || TN.n; const wind = pose === 'wind', dead = pose === 'dead', tired = pose === 'tired' || dead, whip = pose === 'whip', press = pose === 'press', slam = pose === 'slam', angry = wind || press;
  if (angry) { B = mix(B, '#e84537', .36); D = mix(D, '#8a1f1a', .38); L = mix(L, '#ff8a6a', .4); }
  const cx = 35, by = (tired ? 44 : press || slam ? 43 : 41) + (f && !tired && !wind ? 1 : 0), rx = tired ? 18 : 16, ry = tired ? 12.5 : 14;
  [-1, 1].forEach(s => { g.ell(cx + s * 7, 57, 5, 2.4, D); g.ell(cx + s * 7 - .5, 56.5, 4, 1.6, B); });   // 腳
  const tail = (x, y, n, s) => { for (let i = 0; i < n; i++) { const X = x + Math.round(Math.sin(i / 2.2 + f) * 1.6) * s; g.rect(X, y + i, 3, 1, i % 4 === 3 ? D : B); } };   // 垂下來的繃帶尾巴
  tail(cx - rx - 1, by + 2, tired ? 13 : 8, -1); tail(cx + rx - 2, by + 4, tired ? 11 : 6, 1); if (tired) tail(cx - 6, by + 8, 7, 1);
  g.ell(cx, by, rx, ry, D); g.ell(cx - 1, by - 1, rx - 1.7, ry - 1.7, B); g.ell(cx - 7, by - 8, 5, 3, L, 1);   // 身體
  [[-9, .12], [-1, -.1], [5, .14], [10, -.08]].forEach(([dy, sl]) => { for (let x = -rx; x <= rx; x++) { const y = Math.round(by + dy + x * sl); if (g.G[y] && (g.G[y][cx + x] === B || g.G[y][cx + x] === L)) g.set(cx + x, y, D); } });   // 一圈一圈的繃帶
  [[-11, 3], [7, -6], [12, 8], [-4, 12]].forEach(([a, c]) => { if (g.G[by + c] && g.G[by + c][cx + a] === B) g.rect(cx + a, by + c, 1, 3, D); });
  const fy = by - 4, DK = '#33232f';   // 臉：繃帶中間一道黑縫，裡面兩顆亮亮的大眼睛
  for (let y = fy - 4; y <= fy + 3; y++) for (let x = -11; x <= 11; x++) if ((x / 11.5) ** 2 + ((y - fy + .5) / 4.2) ** 2 <= 1 && g.G[y][cx + x]) g.set(cx + x, y, DK);
  if (dead) [-1, 1].forEach(s => { for (let i = -2; i <= 2; i++) { g.set(cx + s * 6 + i, fy + i, '#ffe58a'); g.set(cx + s * 6 + i, fy - i, '#ffe58a'); } });
  else if (tired) [-1, 1].forEach(s => { g.rect(cx + s * 6 - 2, fy, 5, 1, '#ffe58a'); g.set(cx + s * 6 + (s > 0 ? -2 : 2), fy + 1, '#ffe58a'); g.rect(cx + s * 13 - 1, fy + 5, 3, 2, '#f28a7a'); });
  else if (slam) [-1, 1].forEach(s => { g.rect(cx + s * 6 - 2, fy - 1, 5, 2, '#ffe58a'); g.rect(cx + s * 6 - 1, fy - 1, 2, 2, '#262b44'); });
  else [-1, 1].forEach(s => { g.ell(cx + s * 6, fy, 3, 3.2, angry ? '#ffd23a' : '#ffe58a'); g.rect(cx + s * 6 - (s > 0 ? 1 : 0), fy - 1, 2, 3, angry ? '#e02a1a' : '#262b44'); if (!angry) g.set(cx + s * 6 - (s > 0 ? 1 : 0), fy - 1, '#ffffff'); if (angry) for (let i = 0; i < 7; i++) { g.set(cx + s * (2 + i), fy - 3 - i * .5, OL); g.set(cx + s * (2 + i), fy - 4 - i * .5, OL); } else g.rect(cx + s * 13 - 1, fy + 5, 3, 1, '#f28a7a'); });
  if (angry) { g.rect(cx - 5, fy + 6, 11, 6, OL); g.rect(cx - 4, fy + 7, 9, 4, '#8a1f2a'); g.rect(cx - 2, fy + 9, 5, 2, '#f0718a'); g.rect(cx - 3, fy + 6, 2, 3, '#ffffff'); g.rect(cx + 2, fy + 6, 2, 3, '#ffffff'); }   // 嘴
  else if (tired) { g.rect(cx - 3, fy + 6, 7, 2, OL); g.rect(cx - 1, fy + 7, 4, 5 + (f ? 1 : 0), '#f0718a'); g.rect(cx, fy + 8, 1, 3, '#cf4a68'); }
  else if (whip || slam) { g.ell(cx, fy + 8, 3.4, 3, OL); g.ell(cx, fy + 8, 2, 1.8, '#8a1f2a'); }
  else { g.rect(cx - 3, fy + 6, 7, 1, OL); g.rect(cx - 2, fy + 7, 2, 3, '#ffffff'); g.rect(cx + 1, fy + 7, 2, 3, '#ffffff'); }
  const hx = cx + (tired ? 4 : 0), hy = by - ry + (tired ? 2 : 0);   // 小金冠（跟地鼠王的草帽、大蛛的絲帽同一個位置），累了會歪
  g.rect(hx - 8, hy - 2, 17, 4, GO); g.rect(hx - 8, hy + 1, 17, 1, GD); [-8, -1, 6].forEach((a, i) => { g.rect(hx + a, hy - 5 - (i === 1 ? 2 : 0), 3, 4 + (i === 1 ? 2 : 0), GO); g.set(hx + a + 2, hy - 4, GD); }); g.rect(hx - 1, hy - 1, 3, 2, GEM); g.set(hx - 1, hy - 1, '#bfe6ff'); g.set(hx - 6, hy - 1, '#fff3a0'); g.set(hx + 5, hy - 1, '#fff3a0');
  const hand = (x, y) => { g.ell(x, y, 5, 4.4, D); g.ell(x - .5, y - .5, 4.1, 3.5, B); g.rect(x - 3, y + 1, 6, 1, D); };   // 手：包著繃帶的圓手
  if (wind) { const up = f ? 1 : 0; [-1, 1].forEach(s => { g.ell(cx + s * 17, by - 10, 3, 7, D); g.ell(cx + s * 17 - .5, by - 10, 2, 6, B); hand(cx + s * 19, by - 19 - up); });
    const ly = by - 31 - up; g.rect(cx - 27, ly, 54, 8, ST[1]); g.rect(cx - 27, ly, 54, 2, ST[0]); g.rect(cx - 27, ly + 6, 54, 2, ST[2]); g.rect(cx - 20, ly + 3, 40, 2, GO); g.rect(cx - 2, ly + 2, 5, 4, GEM); [-14, 13].forEach(a => g.rect(cx + a, ly + 3, 2, 2, GD)); }   // 舉在頭上的石棺蓋
  else if (whip) { hand(cx + 18, by + 4); g.ell(cx - 15, by - 2 - (f ? 1 : 0), 4, 3, D); hand(cx - 21, by - 3 - (f ? 2 : 0)); }
  else if (press || slam) { hand(cx - 13, by + 12); hand(cx + 13, by + 12); }
  else { hand(cx - 18, by + (tired ? 9 : 4)); hand(cx + 18, by + (tired ? 9 : 4)); }
  return g.out().cv(); }
// ---------- 石棺（橫放）和棺蓋 ----------
const lid = () => { const g = A.grid(60, 12); g.rect(2, 2, 56, 8, ST[1]); g.rect(2, 2, 56, 2, ST[0]); g.rect(2, 8, 56, 2, ST[2]); g.rect(9, 5, 42, 2, GO); g.rect(28, 4, 5, 4, GEM); [14, 43].forEach(a => g.rect(a, 5, 2, 2, GD)); return g.out().cv(); };   // 平放、卡在地上
const lidUp = () => { const g = A.grid(14, 50); g.rect(2, 2, 10, 46, ST[1]); g.rect(2, 2, 3, 46, ST[0]); g.rect(9, 2, 3, 46, ST[2]); g.rect(6, 8, 2, 34, GO); g.rect(5, 22, 4, 5, GEM); return g.out().cv(); };   // 立在石棺後面靠著牆
const coffin = shut => { const g = A.grid(60, 30), y0 = shut ? 10 : 6; g.rect(3, y0, 54, 28 - y0, ST[1]); g.rect(3, y0, 54, 2, ST[0]); g.rect(3, 25, 54, 3, ST[2]); for (let x = 3; x < 57; x += 9) g.rect(x, y0 + 2, 1, 26 - y0, ST[2]);
  g.rect(3, 14, 54, 2, GO); g.rect(3, 16, 54, 1, GD); g.ell(30, 20, 5, 3, GO); g.ell(30, 20, 2, 2, GEM); [12, 46].forEach(a => { g.rect(a, 19, 4, 1, GD); g.rect(a + 1, 21, 2, 2, GD); });
  if (!shut) { g.rect(5, y0, 50, 4, '#241824'); g.rect(5, y0 + 4, 50, 1, '#4a3440'); }
  else { g.rect(1, 3, 58, 8, ST[1]); g.rect(1, 3, 58, 2, ST[0]); g.rect(1, 9, 58, 2, ST[2]); g.rect(9, 6, 42, 2, GO); g.rect(28, 5, 5, 4, GEM); }
  return g.out().cv(); };
// ---------- 小東西 ----------
const jar = f => { const g = A.grid(22, 28), s = f ? 1 : 0; g.ell(11, 17, 7, 8, '#a8643a'); g.ell(10.3, 16.3, 6, 7, '#c9824a'); g.ell(8 + s, 13, 2, 3, '#e8a878'); g.rect(7, 6, 8, 4, '#a8643a'); g.rect(7, 6, 8, 1, '#c9824a'); g.ell(11, 5, 5, 2.4, GO); g.rect(10, 1, 3, 3, GO); g.set(10, 1, '#fff3a0');
  [[12, .5], [18, -.4]].forEach(([y, sl]) => { for (let x = -7; x <= 7; x++) { const Y = Math.round(y + x * sl); if (g.G[Y] && g.G[Y][11 + x]) { g.set(11 + x, Y, C2); g.set(11 + x, Y + 1, x % 4 ? C1 : C3); g.set(11 + x, Y + 2, C3); } } }); g.rect(17, 20, 2, 5 + s, C2); g.rect(18, 24 + s, 2, 2, C3); return g.out().cv(); };   // 纏著繃帶的陶罐（掉的套裝）
const shard = () => { const R = ['..a..', '.aAb.', 'aAabb', '.abb.', '..b..'], P = { a:C2, A:'#ffffff', b:GD }, g = A.grid(9, 9); R.forEach((r, y) => [...r].forEach((c, x) => P[c] && g.set(x + 2, y + 2, P[c]))); return g.out().cv(); };   // 古繃帶碎片
const bug = f => { const g = A.grid(15, 12), s = f ? 1 : 0; [[-5, 8 + s], [-3, 9 - s], [3, 9 - s], [5, 8 + s]].forEach(([a, y]) => { g.set(7 + a, y, OL); g.set(7 + a, y - 1, OL); }); g.ell(7, 6, 3.6, 3, '#2f7f92'); g.ell(6, 5, 1.6, 1.2, '#7fd0dc'); g.rect(7, 4, 1, 5, GO); g.rect(5, 3, 5, 1, GD); return g.out().cv(); };   // 從門裡爬出來的甲蟲
const torch = f => { const g = A.grid(11, 20); g.rect(4, 10, 3, 8, '#8b5a34'); g.rect(3, 9, 5, 2, GD); g.ell(5, 6 - (f ? .6 : 0), 2.6 - (f ? .4 : 0), 3.6 + (f ? .5 : 0), '#f08a2a'); g.ell(5, 7, 1.5, 2.2 - (f ? .4 : 0), '#ffe58a'); g.set(f ? 6 : 5, 2 - (f ? 1 : 0), '#f08a2a'); return g.out().cv(); };
const strip = () => { const g = A.grid(28, 14); for (let x = 3; x < 25; x++) { const y = 4 + Math.round(Math.sin(x * .7) * 1.6); g.rect(x, y, 1, 4, C2); g.set(x, y, C1); g.set(x, y + 3, C3); if (x % 6 === 0) g.rect(x, y + 1, 1, 2, C3); } return g.out().cv(); };   // 解開陶罐時飄走的那段繃帶
// 圖四周的空白裁掉，b＝下面原本空幾格
function crop(c){ const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e3, y0 = 1e3, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const o = A.mkCv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { c:o, b:c.height - 1 - y1 }; }
// 他被繃帶纏住，只露出頭。src＝他站著的圖（沒拿武器）
function wrapped(src){ const { c:HB, b } = crop(src), w = HB.width, h = HB.height, c = A.mkCv(w + 16, h + 6), g = c.getContext('2d'); g.drawImage(HB, 8, 0); const y0 = 1 + Math.round(h * .52), k = A.grid(w + 16, h + 6), m = (w + 16) / 2, hh = h + 3 - y0;
  k.ell(m, y0 + hh / 2, w * .44, hh / 2, C3); k.ell(m - .6, y0 + hh / 2 - .6, w * .36, hh / 2 - 1.4, C2); for (let r = 0; r < 3; r++) for (let x = -7; x <= 7; x++) { const Y = y0 + 2 + r * 3 + Math.round(x * (r % 2 ? .2 : -.2)); if (k.G[Y] && k.G[Y][Math.round(m + x)]) k.set(m + x, Y, C3); } k.set(m - 3, y0 + 2, C1); k.set(m - 2, y0 + 2, C1); g.drawImage(k.out().cv(), 0, 0); c.pb = b; return c; }
// 一條繃帶：外框兩格、中間米白、一節一節的。sag＝中間垂多少，cut＝[從幾成, 到幾成] 斷開
function band(g, x0, y0, x1, y1, sag = 0, cut){ const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), P = []; for (let i = 0; i <= n; i++) { const t = i / n; if (cut && t > cut[0] && t < cut[1]) continue; P.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag), i]); }
  g.fillStyle = OL; P.forEach(([x, y]) => g.fillRect(x - 2, y - 3, 5, 7)); P.forEach(([x, y, i]) => { g.fillStyle = C2; g.fillRect(x, y - 1, 1, 3); g.fillStyle = i % 6 === 0 ? C3 : C1; g.fillRect(x, y - 1, 1, 1); g.fillStyle = C3; g.fillRect(x, y + 1, 1, 1); }); }
// ---------- 荒地地面上的沙堆和石門：k＝0 平常（沙堆裡露出兩截柱頭）→ 1 整座石門露出來，中間是沙一點一點陷下去 ----------
const PIL = ['#c9c4d6', '#a9a4bc', '#7d7894'], SA = ['#f6cc8e', '#e8a868', '#c98a52'], RU = {};
function ruin(k = 0){ const q = Math.round(Math.max(0, Math.min(1, k)) * 14); if (RU[q]) return RU[q]; const t = q / 14, g = A.grid(110, 78), cx = 55, gy = 75, top = Math.round(44 - 30 * t), open = q > 0;
  if (q === 14) { g.ell(cx, gy - 2, 50, 5, SA[2]); g.ell(cx, gy - 3, 44, 3.4, '#a8703e'); }
  const pil = (x, y0, broke) => { g.rect(x - 5, y0, 10, gy - y0 - 2, PIL[1]); g.rect(x - 5, y0, 3, gy - y0 - 2, PIL[0]); g.rect(x + 2, y0, 3, gy - y0 - 2, PIL[2]); for (let y = y0 + 7; y < gy - 4; y += 9) g.rect(x - 5, y, 10, 1, PIL[2]); if (!broke) { g.rect(x - 7, y0 - 3, 14, 4, PIL[1]); g.rect(x - 7, y0 - 3, 14, 1, PIL[0]); } else { g.set(x - 5, y0, null); g.set(x - 4, y0, null); g.set(x - 5, y0 + 1, null); g.set(x + 4, y0, null); } };
  if (open) { const dt = top + 12, db = gy - 2; g.rect(cx - 15, dt, 30, db - dt, PIL[2]); g.rect(cx - 12, dt + 3, 24, db - dt - 3, '#241824'); if (q === 14) [0, 1, 2].forEach(i => g.rect(cx - 12 + i * 2, db - 3 - i * 4, 24 - i * 4, 2, mix('#241824', PIL[1], .5 - i * .14)));   // 門裡往下的階梯
    g.rect(cx - 30, top + 2, 60, 10, PIL[1]); g.rect(cx - 30, top + 2, 60, 2, PIL[0]); g.rect(cx - 30, top + 10, 60, 2, PIL[2]); g.ell(cx, top + 7, 6, 3, GO); g.ell(cx, top + 7, 2.4, 2, GEM); [-20, -13, 12, 19].forEach(a => g.rect(cx + a, top + 6, 3, 2, GD)); }
  pil(cx - 24, top + (open ? 12 : 0), !open); pil(cx + 24, top + (open ? 12 : 8), 0);
  if (q < 14) { const ry = Math.round(20 + 5 * Math.min(1, t * 3) - 25 * Math.max(0, t - .25) / .75), rxx = 46; if (ry > 1) { for (let y = gy - ry; y <= gy; y++) for (let x = -rxx; x <= rxx; x++) { const dip = open ? Math.max(0, 1 - Math.abs(x) / 18) * 12 * Math.min(1, t * 2.5) : 0, e = (x / rxx) ** 2 + ((gy - y + dip) / ry) ** 2; if (e <= 1) g.set(cx + x, y, e > .78 ? SA[0] : (rn(x >> 1, y >> 1) > .86 ? SA[2] : SA[1])); }
      if (open && ry > 12) [[-10, 0], [-3, 2], [4, 1], [9, 3], [-6, 5], [1, 6]].forEach(([a, c]) => g.rect(cx + a, gy - 14 + c * 2, 1, 4, SA[0])); } }
  return RU[q] = g.out().cv(); }
// 貼到畫面上：x＝正中間、y＝地面
function ruinPut(g, k, x, y){ const c = ruin(k); g.drawImage(c, Math.round(x - 55), Math.round(y - 76)); }
// ---------- 墓裡：跟草原坑洞同一種洞穴，換成沙岩色；牆上一排刻紋、火把架，第 1 關的階梯口有流進來的沙 ----------
const TORCH = [[190, 1], [256, 1], [210, 2], [268, 2]];   // 火把：x、第幾層（避開他爬的地方）
let CV = null, TC = null;
function cave(){ if (CV) return CV; CV = A.caveCv(true, 2); const g = CV.getContext('2d'); g.save(); g.translate(-C.x0, -C.y0);
  C.rooms.forEach((R, r) => { const y = R.top + 12 + (r === 2 ? 4 : 0); for (let x = R.a + 22; x < R.b - 22; x += 12) { if (C.shafts.some(s => Math.abs(x + 2 - s.x) < 22 && s.a < y && s.b > y)) continue; g.fillStyle = 'rgba(42,26,34,.34)'; const k = (x / 12) % 4 | 0; if (k === 0) { g.fillRect(x, y, 5, 1); g.fillRect(x + 2, y + 1, 1, 4); } else if (k === 1) { g.fillRect(x, y, 1, 5); g.fillRect(x + 1, y + 2, 3, 1); g.fillRect(x + 4, y, 1, 5); } else if (k === 2) { g.fillRect(x + 1, y, 3, 1); g.fillRect(x, y + 1, 5, 2); g.fillRect(x + 2, y + 3, 1, 2); } else { g.fillRect(x, y + 4, 5, 1); g.fillRect(x + 2, y, 1, 4); } } });
  { const R = C.rooms[0], fl = R.fl - 4; for (let y = 0; y < 9; y++) { const w = 6 + y * 3; g.fillStyle = OL; g.fillRect(200 - w - 2, fl - 9 + y - 1, w * 2 + 4, 3); } for (let y = 0; y < 9; y++) { const w = 6 + y * 3; g.fillStyle = y < 2 ? SA[0] : SA[1]; g.fillRect(200 - w, fl - 9 + y, w * 2, 1); if (y % 3 === 1) { g.fillStyle = SA[2]; g.fillRect(200 - w + 4, fl - 9 + y, 3, 1); g.fillRect(200 + w - 9, fl - 9 + y, 2, 1); } } }
  g.restore(); return CV; }
// 會動的：火把的火、階梯口往下掉的沙
function deco(g, now, fog){ TC = TC || [torch(0), torch(1)]; TORCH.forEach(([x, r], i) => { if (fog[r] > .6) return; g.drawImage(TC[Math.floor(now / 170 + i) % 2], x - 5, C.rooms[r].top + 26); });
  if (fog[0] < .6) { g.fillStyle = SA[0]; for (let i = 0; i < 5; i++) { const q = ((now / 900 + i * .23) % 1), x = 196 + (i * 3) % 9; g.fillRect(x, Math.round(C.rooms[0].top + 4 + q * (C.rooms[0].fl - C.rooms[0].top - 16)), 1, 2); } } }
// 石階：他上下爬的地方（草原是繩子、森林是絲）
function steps(g, x, a, b){ g.fillStyle = OL; g.fillRect(x - 7, a, 3, b - a); g.fillRect(x + 4, a, 3, b - a); for (let y = a + 3; y < b - 2; y += 6) { g.fillStyle = OL; g.fillRect(x - 6, y - 1, 12, 4); g.fillStyle = ST[1]; g.fillRect(x - 5, y, 10, 2); g.fillStyle = ST[0]; g.fillRect(x - 5, y, 10, 1); } g.fillStyle = ST[2]; g.fillRect(x - 6, a, 1, b - a); g.fillRect(x + 5, a, 1, b - a); }
let DT = null; const dirt = () => DT || (DT = A.caveCv(false, 2));   // 還沒走到的那幾關：整片沙岩蓋著
return { dirt, king, lid, lidUp, coffin, jar, shard, bug, torch, strip, wrapped, band, ruin, ruinPut, cave, deco, steps, TORCH, C1, C2, C3 };
})();
