// §美-1 v23.09（方絢 12/22 全畫面畫風檢查，25 條逐條決定）：舊的平塗小東西照目前的畫法重畫，外框一律 2 格 #3f2631
//   akArt(名字, 寬, 高, 畫法)：先畫平塗的顏色，外面自動描 2 格粗邊，畫一次存起來；畫布比內容大 4 格（四邊各 2 格外框）
const AK_CV = new Map(), AK_OL = '#3f2631';
function akArt(k, w, h, fn){ let c = AK_CV.get(k); if (c) return c; c = document.createElement('canvas'); c.width = w + 4; c.height = h + 4; const g = c.getContext('2d');
  fn((x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x + 2, y + 2, ww, hh); }, g);
  const W = c.width, Hh = c.height, im = g.getImageData(0, 0, W, Hh), on = new Uint8Array(W * Hh); for (let i = 0; i < W * Hh; i++) on[i] = im.data[i * 4 + 3] > 0 ? 1 : 0;
  g.fillStyle = AK_OL; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { if (on[y * W + x]) continue; let n = 0;
    for (let dy = -2; dy <= 2 && !n; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (Math.abs(dx) + Math.abs(dy) <= 3 && X >= 0 && Y >= 0 && X < W && Y < Hh && on[Y * W + X]) { n = 1; break; } } if (n) g.fillRect(x, y, 1, 1); }
  AK_CV.set(k, c); return c; }
const akPut = (g, c, cx, yb) => g.drawImage(c, Math.round(cx - c.width / 2), Math.round(yb) - c.height);   // 站在地上：中間對 cx、最下面對 yb

// 第 1 條：村子的水井、菜園、曬衣繩
const akWell = () => akArt('well', 28, 33, r => {
  r(5, 9, 2, 14, '#8a5a36'); r(21, 9, 2, 14, '#8a5a36'); r(5, 9, 1, 14, '#a8703f'); r(21, 9, 1, 14, '#a8703f');   // 兩根木柱
  r(5, 0, 18, 2, '#e8695a'); r(3, 2, 22, 2, '#d8483a'); r(1, 4, 26, 2, '#c9382e'); r(0, 6, 28, 3, '#a82a26'); [6, 13, 20].forEach(x => r(x, 2, 1, 2, '#a82a26')); [3, 9, 16, 23].forEach(x => r(x, 4, 1, 2, '#8a2020'));   // 紅瓦小屋頂
  r(7, 11, 14, 2, '#a8703f'); r(7, 12, 14, 1, '#7a4c2c'); r(14, 13, 1, 4, '#e2c494'); r(11, 17, 7, 5, '#a8703f'); r(11, 17, 7, 1, '#c08a56'); r(11, 20, 7, 1, '#8b9bb4');   // 橫桿、繩子、水桶
  r(3, 23, 22, 10, '#a8a29b'); r(3, 23, 22, 2, '#cfcac2'); r(6, 23, 16, 1, '#3a7fd0'); r(3, 27, 22, 1, '#8f8a84'); r(3, 31, 22, 2, '#8f8a84'); [8, 15, 21].forEach(x => r(x, 25, 1, 2, '#8f8a84')); [5, 12, 18].forEach(x => r(x, 28, 1, 3, '#8f8a84')); });   // 石頭井圈
const akGarden = () => akArt('garden', 50, 18, r => {
  r(0, 5, 50, 13, '#8a6242'); r(0, 9, 50, 1, '#6e4a30'); r(0, 14, 50, 4, '#a8703f'); r(0, 14, 50, 1, '#c08a56'); r(0, 17, 50, 1, '#7a4c2c'); [0, 16, 32, 47].forEach(x => { r(x, 11, 3, 7, '#a8703f'); r(x, 11, 3, 1, '#d8a06a'); r(x + 2, 12, 1, 6, '#7a4c2c'); });   // 土、前面的木框
  for (let i = 0; i < 4; i++) { const x = 3 + i * 12; if (i % 2 === 0) { r(x + 1, 5, 6, 5, '#62943f'); r(x + 2, 4, 4, 1, '#62943f'); r(x + 2, 5, 3, 3, '#8ebd6b'); r(x + 3, 6, 1, 1, '#c4e0a0'); } else { r(x + 3, 1, 1, 9, '#7a4c2c'); r(x + 1, 2, 5, 5, '#557f37'); r(x, 4, 7, 3, '#62943f'); r(x + 1, 3, 2, 2, '#e05a3a'); r(x + 4, 5, 2, 2, '#e05a3a'); r(x + 1, 3, 1, 1, '#ff9a80'); } } });   // 高麗菜、番茄
const akPole = () => akArt('lpole', 2, 24, r => { r(0, 0, 2, 24, '#a8703f'); r(1, 0, 1, 24, '#7a4c2c'); });
const akCloth = i => akArt('cloth' + i, 8, 11, r => { if (i === 0) { r(0, 0, 8, 4, '#f4eee0'); r(2, 4, 5, 6, '#f4eee0'); r(3, 0, 2, 1, '#c0cbdc'); r(6, 4, 1, 6, '#c0cbdc'); } else if (i === 1) { r(1, 0, 7, 4, '#5b8fd0'); r(1, 4, 3, 6, '#5b8fd0'); r(5, 4, 3, 6, '#5b8fd0'); r(1, 0, 7, 1, '#8ab4e8'); r(7, 1, 1, 9, '#3f6ea0'); } else { r(0, 0, 8, 10, '#f7c94a'); r(0, 7, 8, 1, '#e08a3a'); r(7, 0, 1, 10, '#d8a02e'); r(0, 0, 8, 1, '#ffe68a'); } });
function akLaundry(x, w, gy, now){ akPut(ctx, akPole(), x + 4, gy); akPut(ctx, akPole(), x + w - 4, gy); const y = gy - 24; ctx.fillStyle = AK_OL; ctx.fillRect(x + 6, y - 1, w - 12, 4); ctx.fillStyle = '#e2c494'; ctx.fillRect(x + 6, y, w - 12, 2);
  for (let i = 0; i < 3; i++) { const c = akCloth(i); ctx.drawImage(c, x + 5 + i * 11, y + (Math.sin(now / 600 + i) > .3 ? 1 : 0)); } }

// 第 3 條：王都的路燈（石座、鐵桿、金色燈頂、玻璃燈罩，晚上亮）
const akLamp = night => akArt('clamp' + (night ? 1 : 0), 10, 34, r => { r(4, 0, 2, 2, '#ffe68a'); r(2, 2, 6, 2, '#f2c14e'); r(1, 4, 8, 1, '#c8902e'); r(2, 5, 6, 7, night ? '#ffe27a' : '#cfe3f2'); r(3, 5, 1, 7, night ? '#fff6c8' : '#ffffff'); r(5, 5, 1, 7, '#c8902e'); r(1, 12, 8, 2, '#f2c14e'); r(4, 14, 2, 15, '#6a7490'); r(4, 14, 1, 15, '#8b9bb4'); r(3, 19, 4, 1, '#f2c14e'); r(2, 29, 6, 2, '#cfcac2'); r(1, 31, 8, 3, '#a8a29b'); r(7, 31, 2, 3, '#8f8a84'); });

// 第 5 條：礦坑的木架、吊燈；魔王城的紅旗、火把（f＝那一層暗多少）
const akMix = (c, f) => monMix(c, '#000000', f);
const akBeam = f => akArt('beam' + f.toFixed(2), 56, 47, r => { const w = akMix('#a8703f', f * .6), l = akMix('#d09a5e', f * .6), d = akMix('#74472a', f * .6), s = akMix('#8b9bb4', f * .6);
  [5, 47].forEach(x => { r(x, 4, 4, 43, w); r(x, 4, 1, 43, l); r(x + 3, 4, 1, 43, d); [16, 29, 39].forEach(y => r(x + 1, y, 1, 3, d)); r(x - 1, 9, 6, 2, s); });   // 兩根木柱（亮邊、暗邊、木紋、鐵箍）
  r(0, 0, 56, 5, w); r(0, 0, 56, 1, l); r(0, 4, 56, 1, d); [8, 22, 36, 47].forEach(x => r(x, 2, 6, 1, d)); [2, 53].forEach(x => r(x, 2, 1, 1, s));
  for (let i = 0; i < 5; i++) { r(9 + i, 9 - i, 2, 1, w); r(45 - i, 9 - i, 2, 1, w); } });   // 橫樑、斜撐
const akLantern = () => akArt('lantern', 7, 11, r => { r(3, 0, 1, 2, '#8b9bb4'); r(1, 2, 5, 1, '#c0cbdc'); r(0, 3, 7, 1, '#8b9bb4'); r(1, 4, 5, 5, '#ffd86a'); r(2, 5, 2, 3, '#fff6c8'); r(5, 4, 1, 5, '#e8a83a'); r(0, 9, 7, 1, '#8b9bb4'); r(1, 10, 5, 1, '#6a7490'); });
const akFlag = f => akArt('dflag' + f.toFixed(2), 16, 28, r => { const R = akMix('#b83a3a', f * .5), L = akMix('#dc5a50', f * .5), D = akMix('#842430', f * .5), Y = akMix('#f2c14e', f * .5), y = akMix('#c8902e', f * .5);
  r(0, 0, 16, 2, Y); r(0, 1, 16, 1, y); r(2, 2, 12, 20, R); r(2, 2, 2, 20, L); r(12, 2, 2, 20, D); r(2, 22, 4, 3, R); r(10, 22, 4, 3, D); r(2, 25, 2, 3, R); r(12, 25, 2, 3, D); r(2, 19, 12, 1, Y);
  r(5, 7, 6, 5, Y); r(6, 12, 4, 2, Y); r(6, 9, 1, 2, D); r(9, 9, 1, 2, D); r(7, 12, 1, 2, y); r(4, 6, 1, 2, Y); r(11, 6, 1, 2, Y); });   // 金桿、紅布（亮邊、暗邊）、金骷髏徽、燕尾
const akTorch = fl => akArt('dtorch' + fl, 10, 27, r => { r(4, 15, 3, 12, '#8a5a34'); r(4, 15, 1, 12, '#b47c48'); r(3, 20, 5, 2, '#8b9bb4'); r(1, 11, 9, 4, '#8b9bb4'); r(1, 11, 9, 1, '#c0cbdc'); r(1, 14, 9, 1, '#6a7490');
  const u = fl ? 0 : 1; r(2, 6 + u, 7, 5 - u, '#e8642e'); r(3, 3 + u, 5, 8 - u, '#f2a03a'); r(fl ? 5 : 4, u, 2, 4, '#f2a03a'); r(4, 6 + u, 3, 5 - u, '#ffe68a'); });

// 第 6 條：雪山的冰柱（形狀照舊，外框 2 格；一格一格往下縮）
const akIce = (w, len, f) => akArt(`ice${w}_${len}_${f.toFixed(2)}`, w, len, r => { const I = akMix('#d8ecfa', f * .6), H1 = akMix('#ffffff', f * .6), D = akMix('#a4cbe8', f * .6);
  for (let y = 0; y < len; y++) { const k = Math.max(1, Math.round(w * (1 - y / len))), x = Math.floor((w - k) / 2); r(x, y, k, 1, I); if (k > 2) r(x + k - 1, y, 1, 1, D); if (k > 1 && y < len * .6) r(x, y, 1, 1, H1); } });

// 第 24 條：每一區入口的安全點，換成跟那一區合適的東西（寬 78 格）；草原照舊是草藥田。回傳前後兩層，採集工站在中間
const AK_SAFE = {
  1:{ b:['log', r => { [[0, 5], [26, 5], [52, 5]].forEach(([x, y], i) => { r(x, y, 24, 7, '#8a5a36'); r(x, y, 24, 2, '#a8703f'); r(x + 5, y + 4, 8, 1, '#6e4428'); r(x, y + 1, 3, 5, '#e2c494'); r(x + 1, y + 3, 1, 1, '#a8703f'); [6, 15].forEach((d, k) => { const c = (i + k) % 2 ? '#e05a3a' : '#e8b84a'; r(x + d + 1, y - 2, 2, 2, '#f4eee0'); r(x + d - 1, y - 4, 6, 2, c); r(x + d, y - 5, 4, 1, c); r(x + d + 1, y - 4, 1, 1, '#fff6e0'); }); }); }, 76, 12] },   // 森林：種香菇的木頭
  2:{ b:['cact', r => { [2, 22, 42, 62].forEach((x, i) => { r(x + 3, 1, 5, 10, '#4a9a5a'); r(x + 3, 1, 1, 10, '#7cc47c'); r(x + 7, 2, 1, 9, '#357844'); if (i % 2) { r(x, 3, 2, 3, '#4a9a5a'); r(x, 5, 3, 2, '#4a9a5a'); r(x + 4, 0, 3, 1, '#f08aa0'); } else { r(x + 9, 2, 2, 3, '#4a9a5a'); r(x + 8, 4, 3, 2, '#357844'); } r(x + 1, 11, 9, 5, '#c8794a'); r(x, 10, 11, 2, '#e09a68'); r(x + 8, 12, 2, 4, '#a05a34'); }); }, 74, 16] },   // 荒地：一排仙人掌盆栽
  3:{ b:['ore', r => { [[0, '#8fd3f4', '#4a9ad8'], [27, '#ffd86a', '#d8982e'], [54, '#c49af0', '#8a5ac8']].forEach(([x, a, b]) => { r(x + 4, 2, 5, 5, a); r(x + 7, 4, 2, 3, b); r(x + 12, 0, 5, 7, a); r(x + 15, 1, 2, 6, b); r(x + 5, 3, 1, 1, '#ffffff'); r(x + 13, 1, 1, 2, '#ffffff'); r(x + 1, 6, 20, 3, '#9a9088'); r(x, 8, 22, 6, '#8a5a36'); r(x, 8, 22, 1, '#b47c48'); r(x, 11, 22, 1, '#6e4428'); r(x + 3, 8, 2, 6, '#8b9bb4'); r(x + 17, 8, 2, 6, '#8b9bb4'); }); }, 76, 14] },   // 礦坑：裝礦石的木箱
  4:{ b:['fish', r => { [0, 37, 74].forEach(x => { r(x, 0, 3, 22, '#a8703f'); r(x, 0, 1, 22, '#d09a5e'); }); r(0, 3, 77, 2, '#a8703f'); r(0, 3, 77, 1, '#d09a5e'); for (let i = 0; i < 6; i++) { const x = 7 + i * 11 + (i > 2 ? 4 : 0), c = i % 2 ? '#8ab4d8' : '#d8a07a', d = i % 2 ? '#5a86b0' : '#b07850'; r(x, 5, 1, 2, '#e2c494'); r(x - 1, 7, 4, 7, c); r(x + 2, 7, 1, 7, d); r(x, 8, 1, 1, '#3f2631'); r(x, 14, 2, 1, d); r(x - 1, 15, 4, 2, c); } }, 77, 22] },   // 海岸：曬魚架
  5:{ b:['snow', r => { [[0, 20, 9], [23, 28, 13], [54, 22, 10]].forEach(([x, w, h], i) => { for (let y = 0; y < h; y++) { const k = Math.round(w * Math.sin(Math.PI / 2 * Math.min(1, (y + 1.5) / h))); r(x + Math.round((w - k) / 2), 13 - h + y, k, 1, y > h - 3 ? '#b8d4ea' : '#eef6fc'); if (y < h - 3) r(x + Math.round((w + k) / 2) - Math.min(3, k), 13 - h + y, Math.min(3, k), 1, '#cfe3f2'); } if (i === 1) { r(x + 19, 0, 2, 9, '#a8703f'); r(x + 16, 5, 8, 2, '#c9483a'); } }); }, 76, 13] },   // 雪山：一堆一堆的雪，插一根紅木牌
  6:{ b:['bone', r => { const w = '#e8e0cc', b = '#b8ac90', o = '#3f2631'; [[2, 0], [52, 1]].forEach(([x]) => { r(x, 9, 22, 4, b); r(x + 2, 7, 17, 3, w); r(x + 6, 0, 10, 6, w); r(x + 7, 6, 8, 2, w); r(x + 8, 3, 2, 2, o); r(x + 12, 3, 2, 2, o); r(x + 10, 6, 1, 1, o); r(x + 12, 6, 1, 1, o); r(x + 15, 1, 1, 5, b); r(x - 1, 8, 3, 2, w); r(x + 19, 8, 3, 2, w); r(x + 4, 11, 12, 1, w); });
    r(28, 9, 20, 4, b); r(30, 7, 15, 2, w); r(26, 10, 4, 2, w); r(45, 9, 4, 2, w); for (let i = 0; i < 4; i++) { r(31 + i * 4, 1 + (i % 2), 2, 6, w); r(32 + i * 4, 1 + (i % 2), 1, 6, b); } }, 76, 13] } };   // 魔王城：骨頭堆和骷髏頭
function akSafe(z, x, gb){ const D = AK_SAFE[z]; if (!D) return false; const [k, fn, w, h] = D.b, c = akArt('safe_' + k, w, h, fn); ctx.drawImage(c, Math.round(x + 39 - c.width / 2), gb + 2 - c.height); return true; }

// 第 7 條：王都貴族晚宴的房間（酒紅花紋壁紙、木牆裙、拱窗、金框畫、水晶吊燈、鋪桌巾的長桌；燭火會晃）
const akHall = () => { let c = AK_CV.get('hall'); if (c) return c; c = document.createElement('canvas'); c.width = 100; c.height = 54; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, O = AK_OL;
  r(0, 0, 100, 31, '#963c46'); for (let y = 2, k = 0; y < 30; y += 7, k++) for (let x = (k % 2) * 6; x < 100; x += 12) { r(x + 2, y, 1, 5, '#b2525a'); r(x + 1, y + 1, 3, 1, '#b2525a'); r(x, y + 2, 5, 1, '#b2525a'); r(x + 1, y + 4, 3, 1, '#7a2c38'); r(x + 2, y + 2, 1, 1, '#e0a070'); }   // 花紋壁紙
  r(0, 28, 100, 2, O); r(0, 30, 100, 1, '#ffe08a'); r(0, 31, 100, 1, '#c8902e'); r(0, 32, 100, 9, '#8a5236'); for (let x = 2; x < 100; x += 14) { r(x, 33, 11, 6, '#6e3e2a'); r(x + 1, 34, 9, 4, '#a0643f'); r(x + 1, 34, 9, 1, '#bd7e50'); }   // 金線、木牆裙
  r(0, 40, 100, 1, O); r(0, 41, 100, 13, '#7a3f34'); for (let y = 41, k = 0; y < 54; y += 4, k++) { r(0, y + 3, 100, 1, '#5e2e2a'); for (let x = (k % 2) * 10; x < 100; x += 20) r(x, y, 1, 3, '#5e2e2a'); } r(0, 41, 100, 1, '#a05a44');   // 木地板
  [8, 76].forEach(x => { r(x - 2, 2, 20, 27, O); r(x, 4, 16, 23, '#c8902e'); r(x + 1, 5, 14, 21, '#28345c'); r(x + 2, 8, 1, 1, '#ffffff'); r(x + 12, 7, 1, 1, '#ffffff'); r(x + 10, 15, 1, 1, '#ffffff'); r(x + 7, 4, 2, 23, '#f2c14e'); r(x, 14, 16, 2, '#f2c14e');   // 夜裡的長窗
    r(x, 4, 3, 21, '#c9483a'); r(x + 13, 4, 3, 21, '#c9483a'); r(x, 4, 16, 3, '#e8695a'); r(x + 2, 7, 1, 18, '#8a2a30'); r(x + 13, 7, 1, 18, '#8a2a30'); r(x, 19, 3, 1, '#ffe08a'); r(x + 13, 19, 3, 1, '#ffe08a'); });   // 紅窗簾
  r(42, 9, 16, 17, O); r(44, 11, 12, 13, '#f2c14e'); r(45, 12, 10, 11, '#4a6a5a'); r(48, 14, 4, 4, '#eaa56c'); r(47, 13, 6, 2, '#c0cbdc'); r(46, 18, 8, 5, '#5b3a78'); r(49, 18, 2, 5, '#f4eee0');   // 金框的老爵爺畫像
  AK_CV.set('hall', c); return c; };
const akChand = () => akArt('chand', 24, 9, r => { r(11, 0, 2, 3, '#c8902e'); r(9, 3, 6, 2, '#f2c14e'); r(2, 5, 20, 2, '#f2c14e'); r(2, 6, 20, 1, '#c8902e'); r(6, 7, 2, 2, '#cfe3f2'); r(11, 7, 2, 2, '#ffffff'); r(16, 7, 2, 2, '#cfe3f2'); [1, 6, 16, 21].forEach(x => r(x, 2, 2, 3, '#f4eee0')); });
const akTable = () => akArt('btable', 70, 13, r => { r(0, 0, 70, 9, '#f4eee0'); r(0, 0, 70, 1, '#ffffff'); r(0, 3, 70, 1, '#c0cbdc'); for (let x = 0; x < 70; x += 10) { r(x + 1, 8, 7, 2, '#f4eee0'); r(x + 7, 4, 1, 5, '#d4d8e0'); r(x + 3, 6, 2, 1, '#f2c14e'); } r(5, 10, 3, 3, '#7a4c2c'); r(62, 10, 3, 3, '#7a4c2c'); });
const akCandle = () => akArt('candl', 9, 9, r => { r(0, 0, 1, 3, '#f4eee0'); r(4, 0, 1, 3, '#f4eee0'); r(8, 0, 1, 3, '#f4eee0'); r(0, 3, 9, 1, '#f2c14e'); r(4, 4, 1, 3, '#c8902e'); r(2, 7, 5, 2, '#f2c14e'); });
const akFood = i => akArt('bfood' + i, 11, 5, r => { if (!i) { r(3, 0, 6, 3, '#c8763a'); r(3, 0, 4, 1, '#e8a060'); r(9, 1, 2, 1, '#f4eee0'); } else { r(2, 1, 3, 2, '#e05a3a'); r(5, 0, 3, 3, '#7cc47c'); r(7, 1, 2, 2, '#8a5ac8'); } r(0, 3, 11, 1, '#c0cbdc'); r(2, 4, 7, 1, '#8b9bb4'); });

// 第 8 條：回老家的房子（照村子民宅的畫法：瓦片、磚腳、木柱；老家換成藍灰色的瓦，跟村子的分得出來）
function akOldHome(){ let c = AK_CV.get('oldhome'); if (c) return c; const im = BFIMG.house, F = BFRONT.house; if (!im || !im.complete || !im.naturalWidth) return null; c = document.createElement('canvas'); c.width = F[0]; c.height = F[1]; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3] && p[i] > 120 && p[i] > p[i + 1] * 2.1 && p[i] > p[i + 2] * 1.6 && p[i] > 150) { const v = p[i] / 255; p[i] = 92 * v + 8; p[i + 1] = 132 * v + 8; p[i + 2] = 158 * v + 12; }
  g.putImageData(d, 0, 0); AK_CV.set('oldhome', c); return c; }
const akTree = () => akArt('otree', 20, 28, r => { r(9, 18, 3, 10, '#8a5a36'); r(9, 18, 1, 10, '#a8703f'); [[4, 0, 12], [2, 2, 16], [0, 5, 20], [0, 9, 20], [1, 13, 18], [4, 17, 12]].forEach(([x, y, w], i) => { r(x, y, w, 4, '#62943f'); r(x, y, Math.round(w * .5), 3, '#76a94f'); }); [[4, 3, 4], [2, 7, 5], [6, 10, 4]].forEach(([x, y, w]) => r(x, y, w, 2, '#9ccb74')); [[13, 6], [5, 12], [14, 14]].forEach(([x, y]) => { r(x, y, 2, 2, '#e05a3a'); }); });   // 院子裡的蘋果樹
// §I2-5c（方絢 12/23「修」）：老家的院子跟著時間變。回傳 0 白天、1 傍晚（17:30）、2 天快黑（18:20）、3 晚上（19:00，月亮、星星、窗戶和樹上的提燈亮著）
const akVisT = () => { const hr = hourOf() % 24; return rNight() ? 3 : hr >= 18.33 ? 2 : hr >= 17.5 ? 1 : 0; };
const akMoon = () => akArt('vmoon', 9, 9, r => { r(2, 0, 5, 9, '#f4f0d8'); r(1, 1, 7, 7, '#f4f0d8'); r(0, 2, 9, 5, '#f4f0d8'); r(2, 1, 3, 1, '#ffffff'); r(1, 2, 1, 3, '#ffffff'); r(5, 2, 2, 2, '#d8d4b8'); r(2, 5, 2, 1, '#d8d4b8'); r(5, 6, 1, 1, '#d8d4b8'); });
const akVLamp = () => akArt('vlamp', 5, 8, r => { r(2, 0, 1, 2, '#8b9bb4'); r(0, 2, 5, 1, '#8a5a36'); r(0, 3, 5, 4, '#ffd76a'); r(1, 4, 3, 2, '#fff6c8'); r(0, 7, 5, 1, '#8a5a36'); });
const AK_STAR = [[3, 8], [22, 3], [32, 1], [41, 4], [55, 9], [53, 2], [75, 6], [84, 3], [91, 9], [73, 17], [97, 4], [57, 18]];
function akVisitBg(now){ const T = akVisT(); RM_Q = T === 3 ? [] : null; RM('bg_visit', 0, 54); const g = (x, y, w, h, c) => pR(x, y, w, h, c);   // 蓋掉舊房子：天空、遠山、草地
  (T === 3 ? [[0, '#3a4c8c'], [16, '#465a9c'], [26, '#566cac']] : T ? [[0, '#8a86c0'], [8, '#b894b8'], [15, '#e0a0a0'], [21, '#f4b48c'], [27, '#ffd09a']] : [[0, '#8ec6f0']]).forEach(([y, c]) => g(0, y, 100, 34 - y, c));
  if (T < 3) ctx.drawImage(akArt('sun', 8, 8, r => { r(2, 0, 4, 8, '#f7c94a'); r(1, 1, 6, 6, '#f7c94a'); r(0, 2, 8, 4, '#f7c94a'); r(2, 1, 3, 2, '#ffe68a'); }), T ? 66 : 60, T === 2 ? 25 : T ? 20 : 5);   // 傍晚太陽低低的，快落到山後面
  for (let x = 0; x < 100; x++) { const m = Math.round(5 + 3 * Math.sin(x / 15) + 2 * Math.sin(x / 5)); g(x, 34 - m, 1, m, '#8fb98a'); } g(0, 34, 100, 1, '#557f37'); g(0, 35, 100, 19, '#6f9c46'); for (let i = 0; i < 26; i++) g((i * 37) % 100, 37 + (i * 11) % 16, i % 4 ? 1 : 2, 1, i % 3 ? '#86b25a' : '#557f37');
  for (let i = 0; i < 9; i++) g(14 + (i % 2) * 2, 46 + i, 9 - (i % 2), 1, i % 3 ? '#c9a571' : '#b08a5e');   // 門前的小路
  const tr = akTree(); ctx.drawImage(tr, 78, 42 - tr.height); const c = akOldHome(); if (c) ctx.drawImage(c, 1, 48 - c.height);
  if (T && c) { [[32, 32], [36, 32], [32, 36], [36, 36]].forEach(([x, y]) => { g(x, y, 3, 3, '#ffd76a'); g(x, y, 2, 1, '#fff3b0'); }); }   // 傍晚起窗戶亮著
  if (T) { const L = akVLamp(); ctx.drawImage(L, 77, 27); }   // 蘋果樹上掛一盞提燈
  for (let i = 0; i < 3; i++) { const k = (Math.floor(now / 250) + i * 3) % 9; g(10 + Math.floor(k / 3), 3 - k, 3, 3, '#dcdcdc'); } }   // 煙囪冒煙
// 人和東西都畫完以後，蓋上那個時間的光；月亮、星星最後畫，不會被蓋暗
function akVisitDim(now){ const T = akVisT(); if (!T) return;
  if (T < 3) { ctx.fillStyle = T === 1 ? 'rgba(255,140,70,.12)' : 'rgba(90,50,120,.26)'; ctx.fillRect(0, 0, 100, 54); RM_LAST = now; RM_KEY = 'visE' + T; return; }
  RM_Q.unshift(() => { ctx.drawImage(akMoon(), 60, 5); AK_STAR.forEach(([x, y], i) => { const on = Math.floor(now / 700 + i * 1.7) % 5; pR(x, y, 1, 1, on ? '#ffffff' : '#8a96c8'); if (i % 4 === 1 && on > 1) { pR(x - 1, y, 3, 1, '#c8d4f4'); pR(x, y - 1, 1, 3, '#c8d4f4'); pR(x, y, 1, 1, '#ffffff'); } }); });
  rmDimK('yard', now); }

// 第 10 條：魔物闖村的柵欄和攤子
const akPost = b => akArt('rpost' + (b ? 1 : 0), 4, b ? 5 : 16, r => { if (b) { r(0, 2, 4, 3, '#a8703f'); r(0, 1, 1, 1, '#e2c494'); r(2, 0, 1, 2, '#e2c494'); return; } r(1, 0, 2, 1, '#d8a06a'); r(0, 1, 4, 15, '#a8703f'); r(0, 1, 1, 15, '#d09a5e'); r(3, 2, 1, 14, '#74472a'); r(1, 11, 1, 2, '#74472a'); });
const akRail = w => akArt('rrail' + w, w, 3, r => { r(0, 0, w, 3, '#b47c48'); r(0, 0, w, 1, '#d8a06a'); r(0, 2, w, 1, '#8a5a36'); });
const akPlank = () => akArt('rplank', 11, 2, r => { r(0, 0, 11, 2, '#b47c48'); r(0, 0, 11, 1, '#d8a06a'); });
function akFence(x, n, gone, now, shake){ const Y = V_WALK + 2, s = i => shake && !gone.includes(i) ? Math.round(Math.sin(now / 40 + i)) : 0;   // n 根，gone＝斷掉的
  const seg = []; let a = -1; for (let i = 0; i <= n; i++) { if (i < n && !gone.includes(i)) { if (a < 0) a = i; } else if (a >= 0) { seg.push([a, i - 1]); a = -1; } }
  for (let i = 0; i < n; i++) { const c = akPost(gone.includes(i)); ctx.drawImage(c, Math.round(x + i * 6 - 3 + s(i)), Y - c.height); }
  seg.forEach(([p, q]) => { const c = akRail((q - p) * 6 + 6); ctx.drawImage(c, Math.round(x + p * 6 - 4 + s(p)), Y - 15); });
  if (gone.length) { const c = akPlank(); ctx.drawImage(c, Math.round(x + gone[0] * 6 - 3), Y - 5); } }
const akStall = b => akArt('rstall' + (b ? 1 : 0), b ? 36 : 32, b ? 14 : 30, r => { const goods = (y, d) => { [[4, '#e05a3a', '#ff9a80'], [9, '#e05a3a', '#ff9a80'], [15, '#8ebd6b', '#c4e0a0'], [20, '#f2c14e', '#ffe68a'], [25, '#f2c14e', '#ffe68a']].forEach(([x, c, l], i) => { const yy = y + (d ? (i % 2) * 2 : 0); r(x, yy, 4, 3, c); r(x + 1, yy - 1, 2, 1, c); r(x, yy, 1, 1, l); }); };
  if (!b) { [2, 28].forEach(x => { r(x, 8, 2, 14, '#8a5a36'); r(x, 8, 1, 14, '#b47c48'); }); for (let i = 0; i < 8; i++) { const c = i % 2 ? '#f4eee0' : '#d8483a', d = i % 2 ? '#c0cbdc' : '#a82a26'; r(i * 4, 2, 4, 5, c); r(i * 4, 7, 4, 1, d); r(i * 4 + 1, 8, 2, 1, d); } r(1, 0, 30, 2, '#e8695a'); goods(17); r(0, 20, 32, 3, '#c08a56'); r(0, 20, 32, 1, '#e2b07a'); r(1, 23, 30, 7, '#a8703f'); [8, 16, 24].forEach(x => r(x, 23, 1, 7, '#74472a')); r(1, 29, 30, 1, '#74472a'); return; }
  r(1, 6, 16, 7, '#a8703f'); r(0, 5, 17, 2, '#c08a56'); r(8, 7, 1, 6, '#74472a'); r(19, 9, 14, 4, '#a8703f'); r(19, 9, 14, 1, '#d8a06a'); for (let i = 0; i < 6; i++) { r(5 + i * 4, 2 + i, 4, 3, i % 2 ? '#f4eee0' : '#d8483a'); r(5 + i * 4, 4 + i, 4, 1, i % 2 ? '#c0cbdc' : '#a82a26'); } r(30, 6, 2, 3, '#8a5a36'); r(2, 2, 3, 3, '#e05a3a'); r(33, 11, 3, 2, '#f2c14e'); r(17, 11, 3, 2, '#8ebd6b'); });   // 被撞壞：檯子裂成兩半、棚布垮下來、水果滾一地

// 第 11、12、13 條：演出的台詞框、屋裡的小泡泡、橫幅牌子
// 演出、路人短句：跟平常說話同一種白底粗框泡泡（尖角往下指）；直接照手機的大小畫，鏡頭拉近也一樣清楚
function akSay(x, y, t){ if (t == null || t === '') return; const m = ctx.getTransform(); ctx.save(); const r0 = cv.width / 360, sx = (m.a * x + m.c * y + m.e) / r0, sy = (m.b * x + m.d * y + m.f) / r0;
  ctx.setTransform(r0, 0, 0, r0, 0, 0); ctx.textAlign = 'left'; ctx.font = '13px GenSen, Cubic11, sans-serif'; const w0 = 360, L = akWrap(String(t), 230), O = 2.6, w = Math.max(...L.map(s => ctx.measureText(s).width)) + 20, hh = 9 + L.length * 17, bx = Math.round(clamp(sx - w / 2, 5, Math.max(5, w0 - 5 - w))), by = Math.round(sy - 5 - hh), tx = clamp(sx, bx + 12, bx + w - 12);
  if (sx < -40 || sx > w0 + 40) { ctx.restore(); return; }
  ctx.fillStyle = 'rgba(63,38,49,.35)'; ctx.fillRect(bx + 2, by + hh + 1, w - 2, 2.5);
  ctx.fillStyle = AK_OL; ctx.fillRect(bx, by, w, hh); pxTri(ctx, tx - 5 - O, by + hh - 1, tx + 5 + O, by + hh - 1, tx, sy + 2);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + O, by + O, w - 2 * O, hh - 2 * O); pxTri(ctx, tx - 5, by + hh - O - .5, tx + 5, by + hh - O - .5, tx, sy - 2);
  ctx.fillStyle = AK_OL; L.forEach((s, i) => ctx.fillText(s, bx + 10, by + 18 + i * 17)); ctx.restore(); }
function akWrap(t, mx){ const L = []; let s = ''; for (const c of t) { if (s && ctx.measureText(s + c).width > mx && !/[，。！？、；：）」…]/.test(c)) { L.push(s); s = ''; } s += c; } if (s) L.push(s); return L.length ? L : ['']; }
const akThink = kind => akArt('think_' + kind, 14, 14, r => { r(1, 0, 12, 10, '#ffffff'); r(0, 1, 14, 8, '#ffffff'); r(2, 9, 10, 1, '#c0cbdc'); r(1, 12, 2, 2, '#ffffff');
  if (kind === 'heart') { r(3, 2, 3, 3, '#e0607a'); r(8, 2, 3, 3, '#e0607a'); r(3, 3, 8, 2, '#e0607a'); r(4, 5, 6, 1, '#e0607a'); r(5, 6, 4, 1, '#e0607a'); r(6, 7, 2, 1, '#e0607a'); r(4, 3, 1, 1, '#ffb0c0'); } else [3, 6, 9].forEach(x => r(x, 4, 2, 2, '#5a6a8a')); });
// 米色底、粗框、帶缺角的牌子；標題有深色邊
function akSign(x, y, w, h){ const O = 3; ctx.fillStyle = 'rgba(63,38,49,.35)'; ctx.fillRect(x + 4, y + 4, w, h); ctx.fillStyle = AK_OL; ctx.fillRect(x + O, y, w - 2 * O, h); ctx.fillRect(x, y + O, w, h - 2 * O); ctx.fillStyle = '#fbf0d4'; ctx.fillRect(x + O, y + O, w - 2 * O, h - 2 * O); ctx.fillStyle = '#e8d2a0'; ctx.fillRect(x + O, y + h - O - 3, w - 2 * O, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + O, y + O, w - 2 * O, 2);
  ctx.fillStyle = '#c8902e'; [[x + 7, y + 7], [x + w - 10, y + 7], [x + 7, y + h - 11], [x + w - 10, y + h - 11]].forEach(([a, b]) => ctx.fillRect(a, b, 3, 3)); }   // 四角的釘子
// §K2-5 §G2-日 §D1-5-開路（方絢 1/2）：左上小窗底下的高度（地圖畫面座標），掛下來的牌子從這裡開始，不被小窗蓋住
function akTop(){ try { const r = cv.getBoundingClientRect(), q = $('tcol').getBoundingClientRect(); if (q.height && r.width) return Math.round((q.bottom - r.top) * 360 / r.width + 8); } catch (e) {} return 150; }
function akTitle(t, cx, y, px, col){ ctx.font = px + 'px Cubic11, sans-serif'; const x = cx - ctx.measureText(t).width / 2; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = AK_OL; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); }

// 第 20～23 條：演出裡手上的東西
const akHalf = (c, cx, yb) => { if (!c) return; const w = c.width / 2, h = c.height / 2, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(cx - w / 2), Math.round(yb) - h, w, h); ctx.imageSmoothingEnabled = sm; };   // 畫法不變，縮成一半
const akBaby = () => akArt('baby', 10, 5, r => { r(1, 0, 8, 5, '#f4eee0'); r(9, 1, 1, 3, '#f4eee0'); r(0, 0, 5, 5, '#ffd9b0'); r(0, 0, 5, 1, '#8a5a36'); r(1, 2, 1, 1, '#3f2631'); r(3, 2, 1, 1, '#3f2631'); r(2, 3, 1, 1, '#e8786a'); r(6, 0, 1, 5, '#badaf6'); r(8, 0, 1, 5, '#c0cbdc'); });   // 包巾裡露出小臉、一撮頭髮
const akTowel = () => akArt('towel', 13, 3, r => { r(0, 0, 13, 3, '#f4f8ff'); r(2, 0, 1, 3, '#8fc4f0'); r(10, 0, 1, 3, '#8fc4f0'); r(0, 2, 13, 1, '#c0cbdc'); });   // 摺好的濕毛巾，橫著敷在額頭上
const akStar = () => akArt('dstar', 5, 5, r => { r(2, 0, 1, 5, '#f7c94a'); r(0, 2, 5, 1, '#f7c94a'); r(1, 1, 3, 3, '#f7c94a'); r(2, 2, 1, 1, '#fff6c8'); });
function akStars(x, y, now){ const c = akStar(); for (let i = 0; i < 3; i++) { const a = now / 520 + i * 2.094; ctx.drawImage(c, Math.round(x + Math.cos(a) * 15 - c.width / 2), Math.round(y + Math.sin(a) * 4 - c.height / 2)); } }   // 三顆星分開、繞著頭轉一大圈
const akBox = () => akArt('mvbox', 10, 5, r => { r(0, 0, 10, 5, '#b8864a'); r(0, 0, 10, 1, '#d8a868'); r(4, 0, 2, 5, '#f0d8a0'); r(0, 4, 10, 1, '#8a5a2a'); });

// 第 18、19 條：馬頭、喇叭、音符、音量格（放進圖示庫，IC('馬') 就能用）
[['馬', 14, 14, r => { r(5, 1, 2, 3, '#8a5a36'); r(8, 0, 2, 3, '#8a5a36'); r(5, 3, 6, 5, '#b47c48'); r(3, 5, 5, 5, '#b47c48'); r(0, 7, 6, 4, '#d8a878'); r(0, 7, 3, 1, '#eac49a'); r(1, 8, 1, 1, '#3f2631'); r(1, 10, 3, 1, '#a87a50'); r(5, 5, 2, 2, '#3f2631'); r(5, 5, 1, 1, '#ffffff'); r(7, 8, 6, 6, '#b47c48'); r(6, 10, 3, 4, '#a06c3c'); r(10, 1, 2, 3, '#5a3a28'); r(11, 3, 2, 5, '#5a3a28'); r(12, 7, 2, 7, '#5a3a28'); r(3, 6, 1, 5, '#c9483a'); r(6, 4, 1, 1, '#d09a5e'); }],
  ['喇叭', 13, 11, r => { r(0, 3, 3, 5, '#8b9bb4'); r(0, 3, 3, 1, '#c0cbdc'); r(3, 2, 1, 7, '#c0cbdc'); r(4, 1, 1, 9, '#c0cbdc'); r(5, 0, 2, 11, '#f7c94a'); r(6, 0, 1, 11, '#e08a3a'); r(9, 3, 1, 5, '#6eaadc'); r(11, 1, 1, 9, '#6eaadc'); r(10, 1, 1, 1, '#6eaadc'); r(10, 9, 1, 1, '#6eaadc'); }],
  ['音符', 12, 12, r => { r(3, 0, 9, 3, '#6eaadc'); r(3, 0, 9, 1, '#a8d4f4'); r(3, 0, 2, 9, '#6eaadc'); r(10, 0, 2, 8, '#6eaadc'); r(0, 8, 5, 4, '#6eaadc'); r(7, 7, 5, 4, '#6eaadc'); r(1, 9, 2, 1, '#ffffff'); r(8, 8, 2, 1, '#ffffff'); }],
  ['音量', 13, 11, r => { [[0, 3], [5, 7], [10, 11]].forEach(([x, h], i) => { const c = ['#43c878', '#f7c94a', '#e8695a'][i]; r(x, 11 - h, 3, h, c); r(x, 11 - h, 3, 1, '#ffffff'); }); }]
].forEach(([n, w, h, fn]) => { try { const c = akArt('ic_' + n, w, h, fn); ART.ui[n] = [c.width, c.height, c.toDataURL()]; } catch (e) { console.error(e); } });

// 第 4 條（方絢「然後草坪上的陰影更多一點」）：草坪上多一層起伏的陰影——一塊一塊橢圓的淺坑，上緣比較暗、邊緣是格子點，跟山坡的色帶同一種畫法
//   edge(y)＝這一排草坪的右邊到哪裡；seed 每層不同，位置固定不會跳。GRASS_SH：0 不加（方絢 12/22 看完草圖選「先不要」）、1 照草圖
let GRASS_SH = 0;
function akGrassShade(g, x0, edge, yA, yB, G, seed){ if (!GRASS_SH || yB - yA < 14) return; const D = k => G ? monMix(G, '#1e3a14', k) : `rgba(30,58,20,${k})`, rnd = i => (((i * 9301 + seed * 4973 + 233) % 9973) + 9973) % 9973 / 9973, step = 46, rows = Math.max(1, Math.floor((yB - yA) / 24));
  for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * 23, i = r * 97; x < edge(yA + r * 24) + 40; x += step + Math.round(rnd(i * 7 + 5) * 26), i++) {
    const w = 26 + Math.round(rnd(i * 13 + 1) * 34), h = 7 + Math.round(rnd(i * 17 + 3) * 5), cx = Math.round(x + rnd(i * 5 + 9) * 16), cy = Math.round(yA + r * 24 + 8 + rnd(i * 11 + 2) * 10); if (cy + h > yB) continue;
    for (let y = 0; y < h; y++) { const q = (y + .5) / h * 2 - 1, hw = Math.round(w / 2 * Math.sqrt(1 - q * q)), xe = Math.min(cx + hw, edge(cy + y) - 2), xs = Math.max(cx - hw, x0), deep = y < h * .4; if (xe <= xs) continue;
      g.fillStyle = D(deep ? .27 : .15); g.fillRect(xs, cy + y, xe - xs, 1);
      for (let k = 1; k <= 5; k += 2) { g.fillRect(xs - k - ((cy + y) % 2), cy + y, 1, 1); if (xe + k < edge(cy + y) - 2) g.fillRect(xe + k - 1 + ((cy + y) % 2), cy + y, 1, 1); } }
    g.fillStyle = D(.15); for (let q = cx - w / 2 + 4; q < cx + w / 2 - 4; q += 2) if (q < edge(cy + h) - 2) g.fillRect(Math.round(q) + (cy + h) % 2, cy + h, 1, 1);
    g.fillStyle = D(.36); for (let k = 0; k < 3; k++) { const tx = Math.round(cx - w / 3 + k * w / 3); if (tx < edge(cy) - 4) { g.fillRect(tx, cy - 2, 1, 3); g.fillRect(tx + 2, cy - 1, 1, 2); } } } }   // 坑邊幾撮深色的草
// 大街前面最下面那片草（地圖底下用最後一排接下去的地方）：同一種陰影，先畫好存起來；用半透明的深綠，晚上也跟著暗
function akLawnLow(){ if (!GRASS_SH || cam.x >= VW + 60) return; bgBlit(bgCache('vlow', 'v' + VW, -250, VH + 1, VW + 262, 260, 1, () => akGrassShade(VG, -250, () => VW + 10, VH + 4, VH + 256, null, 13))); }
