// 屋子裡的牆、地板、窗戶和燈光（§K2-6-3 v23.24，方絢 12/23 看單人房草圖說「可以」，其他幾間照同一個畫風）
// 都是 100×54 格；床、桌子、人站的位置跟原本一樣，只換後面的牆和擺飾。不會動的畫好存起來（白天、晚上各一張），會動的在 map.js
const RMC = {}, RMC_LIT = {};
const RM_WOOD = ['#b8784c', '#8a5236', '#d49a68', '#a2663f'];
function rmPen(g){ const q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, bx = (x, y, w, h, k) => { q(x - 2, y - 1, w + 4, h + 2, FINK); q(x - 1, y - 2, w + 2, h + 4, FINK); q(x, y, w, h, k); };   // bx：外框兩格粗、角落圓一格
  return { q, bx,
    floor([a, d, l, k]){ q(0, 46, 100, 8, a); q(0, 46, 100, 1, FINK); for (let y = 47, r = 0; y < 54; y += 3 + r, r++) { if (r) q(0, y, 100, 1, d); q(0, y + (r ? 1 : 0), 100, 1, l); for (let x = (r * 13 + 7) % 24; x < 100; x += 24) { q(x, y, 1, 3 + r, d); q(x + 5 + r * 3, y + 2, 5, 1, k); } } },
    tileFloor(a, b){ q(0, 46, 100, 8, a); q(0, 46, 100, 1, FINK); for (let j = 0; j < 2; j++) for (let x = (j % 2) * 7; x < 100; x += 14) q(x, 47 + j * 4, 7, j ? 3 : 4, b); },
    crown(a, l){ q(0, 0, 100, 3, a); q(0, 0, 100, 1, l); q(0, 3, 100, 1, FINK); },
    dado(y, a, d, l, top){ q(0, y, 100, 46 - y, a); q(0, y - 1, 100, 1, FINK); q(0, y, 100, 1, top || l); for (let x = 6; x < 100; x += 13) { q(x, y + 2, 1, 44 - y, d); q(x + 1, y + 2, 1, 44 - y, l); } q(0, 44, 100, 2, d); },   // 護牆板
    win(x, y, night, cur){ bx(x, y, 16, 14, '#a8703f'); q(x + 1, y + 1, 14, 12, night ? '#1c2350' : '#8fd0f4');
      if (night) { q(x + 10, y + 2, 3, 3, '#fff6c8'); [[3, 3], [5, 8], [12, 8]].forEach(([a, b]) => q(x + a, y + b, 1, 1, '#ffffff')); } else { q(x + 2, y + 3, 5, 2, '#ffffff'); q(x + 1, y + 10, 14, 3, '#7cbf68'); }
      q(x + 7, y + 1, 2, 12, '#a8703f'); q(x + 1, y + 6, 14, 1, '#a8703f'); q(x, y, 16, 1, '#e0a468'); bx(x - 1, y + 15, 18, 1, '#e8a468');
      if (cur) { [[x - 2, 0], [x + 14, 3]].forEach(([a, s]) => { bx(a, y - 1, 4, 13, cur[0]); q(a + s, y - 1, 1, 13, cur[1]); }); bx(x - 3, y - 3, 22, 1, '#d29628'); } },
    lamp(x, y){ bx(x, y, 5, 5, '#f7c94a'); q(x, y, 5, 2, '#fff3a0'); q(x + 1, y + 7, 3, 1, FINK); },   // 牆上的小燈
    shelf(x, y, w){ bx(x, y, w, 2, '#c98a5a'); q(x, y, w, 1, '#ffd09a'); } }; }
const RM_BG = {
  // 旅館單人房：藍色小花壁紙、奶油色護牆板、掛畫、窗簾
  single(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#8cb4d0'); for (let x = 2; x < 100; x += 10) { q(x, 0, 4, 46, '#9cc2da'); q(x, 0, 1, 46, '#7aa4c2'); } for (let y = 6; y < 30; y += 9) for (let x = 8 + (y % 2) * 5; x < 100; x += 10) { q(x, y, 1, 3, '#cfe4ee'); q(x - 1, y + 1, 3, 1, '#cfe4ee'); }
    P.dado(31, '#e2cfa8', '#c0a67c', '#f4e6c4', '#fff6de'); P.crown('#94603c', '#c98a5a'); P.floor(RM_WOOD); P.win(76, 10, n, ['#e8a05a', '#b8683a']);
    bx(8, 10, 13, 10, '#c98a5a'); q(10, 12, 9, 6, '#cfeaf6'); q(10, 15, 9, 3, '#6fae5a'); q(12, 13, 3, 3, '#8b9bb4'); },
  // 旅館大通鋪：米色泥牆、深色木柱和橫樑、木板護牆，窗戶在兩張床中間
  dorm(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#dcc49c'); [[14, 10], [22, 19], [34, 8], [72, 12], [84, 22], [94, 9], [66, 24], [8, 25]].forEach(([x, y]) => { q(x, y, 4, 1, '#c8ae84'); q(x + 1, y + 1, 4, 1, '#ead6b2'); });
    P.dado(31, '#b8885a', '#93663f', '#cf9f6c', '#e0b47e'); q(0, 0, 100, 5, '#7a4a32'); q(0, 0, 100, 1, '#a86c48'); q(0, 5, 100, 1, FINK); [0, 95].forEach(x => { q(x, 0, 5, 46, '#7a4a32'); q(x + (x ? 0 : 4), 6, 1, 40, FINK); q(x + (x ? 1 : 0), 0, 1, 46, '#a86c48'); });
    P.floor(['#9a6a44', '#74492e', '#b8845a', '#875a38']); P.win(42, 11, n, ['#6a9a8a', '#4c7a6c']);
    bx(12, 13, 16, 1, '#7a4a32'); q(14, 15, 3, 2, FINK); q(22, 15, 3, 2, FINK); bx(13, 17, 5, 8, '#5a86b8'); q(13, 17, 5, 1, '#8fb8dc'); bx(22, 17, 4, 5, '#c8503f'); q(22, 17, 4, 1, '#e88a6a');   // 掛鉤：外套、圍巾
    P.lamp(78, 13); },
  // 租的小屋：橫的圓木牆、粗柱子、格子窗簾；屋頂會漏水（水桶在 map.js）
  cot(P, n){ const { q } = P; q(0, 0, 100, 46, '#c8905c'); for (let y = 4; y < 46; y += 7) { q(0, y, 100, 1, '#e0ac78'); q(0, y + 5, 100, 1, '#a87044'); q(0, y + 6, 100, 1, '#7a4c30'); } [[12, 7], [38, 21], [60, 14], [22, 35], [68, 28]].forEach(([x, y]) => { q(x, y, 4, 1, '#a87044'); q(x + 1, y + 1, 2, 1, '#a87044'); });
    P.crown('#74472a', '#a06a40'); P.floor(['#8a5a3c', '#643c28', '#a8744e', '#784a30']); P.win(76, 10, n, ['#d85a4a', '#a83c34']); [78, 92].forEach(x => { for (let y = 10; y < 22; y += 4) q(x - 3 + (x > 80 ? 1 : 0), y, 2, 2, '#f4e0d0'); }); },
  // 馬廄：直木板牆、粗柱子、上面垂下來的乾草；馬欄和馬在 map.js（馬會點頭）
  stable(P, n){ const { q } = P; q(0, 0, 100, 46, '#a8703f'); for (let x = 7; x < 100; x += 9) { q(x, 0, 1, 46, '#83522e'); q(x + 1, 0, 1, 46, '#bc8450'); } [[3, 18], [21, 27], [30, 12], [48, 34], [57, 24]].forEach(([x, y]) => { q(x, y, 3, 1, '#83522e'); q(x + 1, y + 2, 2, 1, '#83522e'); });
    q(0, 0, 100, 5, '#74472a'); q(0, 0, 100, 1, '#a06a40'); q(0, 5, 100, 1, FINK); [4, 13, 25, 34].forEach((x, i) => { const w = 6 + i % 2 * 3; q(x - 1, 5, w + 2, 3, FINK); q(x, 4, w, 3, '#e8c860'); q(x + 1, 7, w - 2, 2, FINK); q(x + 2, 7, w - 4, 1, '#d0a840'); q(x + 1, 4, 2, 1, '#f8e498'); });   // 閣樓垂下來的乾草
    q(59, 5, 7, 41, FINK); q(61, 5, 3, 41, '#74472a'); q(61, 5, 1, 41, '#a06a40');   // 柱子
    q(0, 46, 100, 8, '#c8a050'); q(0, 46, 100, 1, FINK); q(0, 47, 100, 1, '#dcb868'); for (let i = 0; i < 22; i++) q((i * 37) % 98, 48 + (i * 5) % 5, 3, 1, i % 3 ? '#e4c678' : '#a8803a'); },
  // 買的房子・臥室：淡綠葉子壁紙、奶油護牆板、紅窗簾
  bed(P, n){ const { q } = P; q(0, 0, 100, 46, '#b4cc9c'); for (let x = 0; x < 100; x += 12) { q(x, 0, 5, 46, '#c0d6aa'); q(x, 0, 1, 46, '#a2bc8a'); } for (let y = 7; y < 30; y += 10) for (let x = 8 + (y % 4 ? 6 : 0); x < 100; x += 12) { q(x, y, 1, 4, '#7fa468'); q(x - 1, y, 1, 2, '#8fb478'); q(x + 1, y + 1, 1, 2, '#8fb478'); }
    P.dado(31, '#f0e2c4', '#cdb890', '#fff4da', '#ffffff'); P.crown('#a8683f', '#dc9c68'); P.floor(RM_WOOD); P.win(77, 10, n, ['#d85a4a', '#a83c34']); P.lamp(61, 13); },
  // 買的房子・廚房：奶油黃牆、藍白磁磚、陶土地磚
  kit(P, n){ const { q } = P; q(0, 0, 100, 46, '#f2d69a'); for (let x = 4; x < 100; x += 12) q(x, 3, 1, 22, '#e4c482'); q(0, 25, 100, 21, '#eef4f4'); q(0, 24, 100, 1, FINK); q(0, 25, 100, 1, '#ffffff'); for (let y = 26, j = 0; y < 46; y += 7, j++) { q(0, y + 6, 100, 1, '#c0d4dc'); for (let x = 6; x < 100; x += 7) q(x, y, 1, 6, '#c0d4dc'); for (let x = (j % 2) * 7; x < 100; x += 14) { q(x + 2, y + 1, 2, 4, '#8cc0dc'); q(x + 1, y + 2, 4, 2, '#8cc0dc'); } }
    P.crown('#a8683f', '#dc9c68'); P.tileFloor('#cc7a50', '#b8643e'); P.win(77, 9, n, ['#6aa0c8', '#4a7aa8']); },
  // 買的房子・浴室：水藍磁磚、金線、藍白地磚、金框鏡子、蠟燭架、盆栽
  bath(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#f8f0dc'); for (let x = 5; x < 100; x += 10) q(x, 3, 1, 14, '#e8dcc0'); q(0, 20, 100, 26, '#a8d8dc'); q(0, 18, 100, 2, '#e8b83c'); q(0, 18, 100, 1, '#fff0a8'); q(0, 17, 100, 1, FINK); for (let y = 20, j = 0; y < 46; y += 6, j++) { q(0, y + 5, 100, 1, '#88bcc4'); for (let x = (j % 2) * 5; x < 100; x += 10) { q(x, y, 1, 5, '#88bcc4'); q(x + 1, y, 3, 1, '#d4f2f2'); } }
    P.crown('#a8683f', '#f0c050'); P.tileFloor('#f4f8f8', '#7fb0c8'); P.win(56, 9, n, ['#e88aa0', '#c0607c']); P.lamp(40, 8);
    P.shelf(4, 15, 16); q(5, 9, 5, 5, FINK); q(6, 10, 3, 4, '#f4eee0'); q(7, 8, 1, 2, '#f7a03c'); q(13, 7, 6, 7, FINK); q(14, 11, 4, 3, '#6aa0c8'); q(14, 8, 4, 3, '#6cc06c'); q(15, 7, 2, 1, '#8fe08f');
    q(24, 50, 38, 4, FINK); q(25, 51, 36, 2, '#e88aa0'); for (let x = 27; x < 60; x += 4) q(x, 51, 2, 1, '#fbe0e6'); },
  // 大通鋪的公用澡堂：灰石牆、木隔間的廁所（門上挖一顆愛心）、一排掛鉤掛著別人的毛巾、長凳
  dbath(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#a4a8b0'); for (let y = 0, j = 0; y < 46; y += 7, j++) { q(0, y + 6, 100, 1, '#7c828e'); q(0, y, 100, 1, '#b8bcc4'); for (let x = 5 + (j % 2) * 8; x < 100; x += 16) q(x, y, 1, 6, '#7c828e'); } [[30, 9], [54, 23], [88, 30], [26, 30]].forEach(([x, y]) => q(x, y, 4, 2, '#949aa6'));
    P.crown('#74472a', '#a06a40'); P.tileFloor('#8c929c', '#747a86'); P.win(51, 9, n); P.lamp(40, 9);
    bx(4, 11, 15, 32, '#a8703f'); for (let x = 7; x < 19; x += 4) { q(x, 11, 1, 32, '#83522e'); q(x + 1, 11, 1, 32, '#bc8450'); } q(4, 16, 15, 2, '#83522e'); q(4, 36, 15, 2, '#83522e'); q(9, 21, 2, 2, FINK); q(12, 21, 2, 2, FINK); q(9, 22, 5, 2, FINK); q(10, 24, 3, 1, FINK); q(11, 25, 1, 1, FINK); q(16, 28, 2, 3, '#f7c94a');
    bx(72, 11, 24, 1, '#74472a'); [[74, '#5a86b8', 13], [82, '#d0b070', 10], [90, '#8fb478', 12]].forEach(([x, k, h]) => { q(x - 2, 14, 8, h + 2, FINK); q(x - 1, 13, 6, h + 1, k); q(x - 1, 10 + h, 6, 1, '#f4eee0'); });
    bx(71, 37, 24, 2, '#b8784c'); q(71, 37, 24, 1, '#e0a468'); bx(73, 41, 2, 5, '#8a5236'); bx(91, 41, 2, 5, '#8a5236'); bx(79, 32, 9, 3, '#e8e0d0'); q(79, 33, 9, 1, '#c8503f'); },
  // 單人房的小浴室：上面藍條紋壁紙、下面白磁磚；水箱掛在牆上、拉繩子沖水的馬桶
  gbath(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#a8c8dc'); for (let x = 2; x < 100; x += 10) { q(x, 0, 4, 46, '#b8d4e4'); q(x, 0, 1, 46, '#90b4cc'); } q(0, 24, 100, 22, '#eef2f0'); q(0, 22, 100, 2, '#5a86b8'); q(0, 21, 100, 1, FINK); for (let y = 24, j = 0; y < 46; y += 6, j++) { q(0, y + 5, 100, 1, '#c4d0d4'); for (let x = 3 + (j % 2) * 4; x < 100; x += 8) q(x, y, 1, 5, '#c4d0d4'); }
    P.crown('#94603c', '#c98a5a'); P.tileFloor('#d8dee0', '#a8b8c0'); P.win(56, 9, n, ['#e8a05a', '#b8683a']); P.lamp(40, 9);
    bx(5, 8, 12, 6, '#b8784c'); q(5, 8, 12, 1, '#e0a468'); q(10, 16, 2, 20, FINK); q(18, 13, 1, 12, FINK); q(17, 25, 3, 3, '#f7c94a'); },
  // 租的小屋的浴室：圓木牆、窗台一盆花、木架子放肥皂和毛巾
  cbath(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#c8905c'); for (let y = 4; y < 46; y += 7) { q(0, y, 100, 1, '#e0ac78'); q(0, y + 5, 100, 1, '#a87044'); q(0, y + 6, 100, 1, '#7a4c30'); } [[26, 28], [66, 35], [60, 21]].forEach(([x, y]) => { q(x, y, 4, 1, '#a87044'); q(x + 1, y + 1, 2, 1, '#a87044'); });
    P.crown('#74472a', '#a06a40'); P.tileFloor('#c88a5c', '#b07048'); P.win(56, 9, n, ['#d85a4a', '#a83c34']); q(60, 18, 8, 5, FINK); q(61, 19, 6, 3, '#cc7a50'); q(61, 15, 6, 3, '#6c9a54'); q(62, 14, 1, 1, '#f7c94a'); q(65, 14, 1, 2, '#f0a0a0');
    P.lamp(40, 9); P.shelf(4, 16, 16); q(5, 9, 7, 6, FINK); q(6, 10, 5, 4, '#e84537'); q(6, 12, 5, 1, '#f4eee0'); q(14, 11, 5, 4, FINK); q(15, 12, 3, 2, '#8fd0a8'); },
  // 買的房子・書房：深綠壁紙、深木護牆板
  study(P, n){ const { q } = P; q(0, 0, 100, 46, '#5f8a78'); for (let x = 0; x < 100; x += 8) { q(x, 0, 1, 46, '#54796a'); q(x + 1, 0, 1, 46, '#6c9886'); } P.dado(31, '#9a6242', '#74442e', '#b87c56', '#cc9068'); P.crown('#7a4a32', '#a86c48'); P.floor(['#8a5a3c', '#643c28', '#a8744e', '#784a30']); P.win(42, 8, n, ['#d8a848', '#a87c2c']); },
  // 買的房子・育嬰室：淡藍星星壁紙、白護牆板、黃窗簾
  nurs(P, n){ const { q } = P; q(0, 0, 100, 46, '#c4cdf0'); for (let x = 0; x < 100; x += 14) q(x, 0, 6, 46, '#d0d8f6'); for (let y = 12; y < 30; y += 8) for (let x = 5 + (y % 3) * 4; x < 100; x += 14) { q(x, y, 1, 3, '#fff3b8'); q(x - 1, y + 1, 3, 1, '#fff3b8'); } P.dado(31, '#f4eee6', '#d0c4b8', '#ffffff', '#ffffff'); P.floor(['#d49a68', '#a86c44', '#ecb684', '#bc8252']); P.win(77, 13, n, ['#f7c94a', '#d0982c']); P.lamp(36, 14); },
  // 診所：薄荷綠牆、白磁磚，床頭架子放藥水和一盞燈
  clinic(P, n){ const { q } = P; q(0, 0, 100, 46, '#cfe8dc'); for (let x = 4; x < 100; x += 10) { q(x, 0, 1, 46, '#bcd8ca'); q(x + 1, 0, 4, 46, '#d8eee4'); } q(0, 27, 100, 19, '#f2f6f6'); q(0, 25, 100, 2, '#7fb8a0'); q(0, 24, 100, 1, FINK); for (let y = 27, j = 0; y < 46; y += 6, j++) { q(0, y + 5, 100, 1, '#d0dcde'); for (let x = 4 + (j % 2) * 4; x < 100; x += 8) q(x, y, 1, 5, '#d0dcde'); }
    P.crown('#6aa48a', '#94c8b0'); P.tileFloor('#dce6e8', '#b4c8cc'); P.win(81, 9, n); P.shelf(9, 15, 24); P.lamp(28, 8); },
  // 老家：他小時候的房間：杏色小愛心壁紙、木護牆板、拼布窗簾，牆上有一條每年量身高的刻度
  old(P, n){ const { q, bx } = P; q(0, 0, 100, 46, '#f0cfae'); for (let x = 0; x < 100; x += 12) q(x, 0, 6, 46, '#f6dabd'); for (let y = 8, j = 0; y < 28; y += 9, j++) for (let x = 3 + (j % 2) * 6; x < 100; x += 12) { q(x - 1, y, 1, 2, '#dc9484'); q(x + 1, y, 1, 2, '#dc9484'); q(x, y + 1, 1, 2, '#dc9484'); }
    P.dado(31, '#c08a5c', '#946440', '#d8a474', '#e8ba8a'); P.crown('#8a5638', '#b87c54'); P.floor(RM_WOOD); P.win(77, 10, n, ['#7fae6c', '#5c8a4c']); [[75, 11, '#f7c94a'], [77, 16, '#e88a6a'], [92, 13, '#e88a6a'], [94, 18, '#f7c94a']].forEach(([x, y, k]) => q(x, y, 2, 2, k));
    bx(62, 23, 4, 20, '#f4e6c4'); [25, 29, 32, 36, 39].forEach((y, i) => { q(62, y, i % 2 ? 2 : 3, 1, '#8a5638'); }); q(65, 28, 1, 1, '#de4646'); q(65, 35, 1, 1, '#de4646'); P.lamp(61, 9); },
  // 朋友家：麥黃色泥牆、下半面磚牆，橫樑掛著一束束乾花
  fri(P, n){ const { q } = P; q(0, 0, 100, 46, '#ecc67c'); [[16, 21], [28, 25], [58, 22], [5, 24], [68, 26]].forEach(([x, y]) => { q(x, y, 4, 1, '#d8ae62'); q(x + 1, y + 1, 4, 1, '#f8dca0'); }); q(0, 30, 100, 16, '#b86a4c'); q(0, 29, 100, 1, FINK); for (let y = 30, j = 0; y < 46; y += 4, j++) { q(0, y + 3, 100, 1, '#8f4c38'); q(0, y, 100, 1, '#cc8060'); for (let x = 4 + (j % 2) * 5; x < 100; x += 10) q(x, y, 1, 3, '#8f4c38'); }
    q(0, 0, 100, 5, '#7a4a32'); q(0, 0, 100, 1, '#a86c48'); q(0, 5, 100, 1, FINK); [[7, '#d86a6a', '#f0a0a0'], [16, '#e8d060', '#fff0a8'], [25, '#8a7ac0', '#b8a8e8']].forEach(([x, a, b]) => { q(x + 1, 6, 1, 2, FINK); q(x - 2, 8, 7, 8, FINK); q(x - 1, 7, 5, 10, FINK); q(x, 8, 3, 3, '#6c9a54'); q(x - 1, 11, 5, 4, a); q(x, 12, 1, 1, b); q(x + 2, 13, 1, 1, b); });
    P.floor(['#a87048', '#7c4c30', '#c48c60', '#92603c']); P.win(77, 10, n, ['#f4eee0', '#d0c8b4']); P.lamp(61, 12); },
  // 王都分部樓上：象牙白牆、金線、深藍護牆板，窗外是王都的屋頂；cap0＝沒有窗（左上小格那裡是貨架）
  cap(P, n){ RM_BG.cap0(P, n); const { q } = P, x = 77, y = 10; P.win(x, y, n, ['#b8484c', '#8c3238']); q(x + 1, y + 7, 6, 6, n ? '#2c2440' : '#a8a0a0'); q(x + 9, y + 7, 6, 6, n ? '#2c2440' : '#a8a0a0'); [[78, 18], [80, 16], [86, 17], [89, 19]].forEach(([a, b], i) => { q(a, b, 3, 23 - b, n ? '#4a3a58' : ['#c0503c', '#8a6a5a'][i % 2]); q(a + 1, b + 2, 1, 1, n ? '#f7c94a' : '#f4e6c4'); }); q(84, 11, 2, 12, '#a8703f'); q(78, 16, 14, 1, '#a8703f'); P.lamp(63, 12); },
  cap0(P){ const { q } = P; q(0, 0, 100, 46, '#efe6d4'); for (let x = 0; x < 100; x += 10) { q(x, 0, 5, 46, '#f7f0e2'); q(x, 0, 1, 46, '#dccfb4'); } for (let y = 9; y < 28; y += 9) for (let x = 7; x < 100; x += 20) { q(x, y, 1, 3, '#d8b45c'); q(x - 1, y + 1, 3, 1, '#d8b45c'); } P.dado(31, '#4c5e8c', '#364468', '#6478a8', '#d8a848'); P.crown('#364468', '#d8a848'); P.floor(['#8a5a3c', '#643c28', '#a8744e', '#784a30']); },
  // 你在事務所後面的小房間（左上小格）：灰藍牆、木護牆板、門和床中間一扇窗
  me(P, n){ const { q } = P; q(0, 0, 100, 46, '#a4b4c8'); for (let x = 0; x < 100; x += 9) { q(x, 0, 1, 46, '#90a2b8'); q(x + 1, 0, 1, 46, '#b6c4d4'); } P.dado(31, '#c89a6c', '#9c7048', '#dcb488', '#ecc89c'); P.crown('#7a4a32', '#a86c48'); P.floor(RM_WOOD); P.win(31, 13, n, ['#e0b050', '#b08030']); P.lamp(86, 18); },
};
function rmCv(k){ const n = rNight() ? 1 : 0, ck = k + n; if (RMC[ck]) return RMC[ck]; const c = document.createElement('canvas'); c.width = 100; c.height = 54; RM_BG[k](rmPen(c.getContext('2d')), n); return RMC[ck] = c; }
const rmBack = k => { ctx.drawImage(rmCv(k), 0, 0); RM_Q = rmDark(1) ? [] : null; };
// 屋裡要不要暗：晚上 19:00–06:00；睡著的畫面（z）多留到 07:00，不然他還在睡、房間卻全亮
function rmDark(z){ return rNight() || (!!z && hourOf() % 24 < 7); }
// 晚上先畫人、再蓋燈光，最後才畫泡泡和 z：畫背景時開始收，rmDimK 蓋完燈光就補畫。RM_LAST＝這一格已經自己暗過了（withme.js 左上小格不再蓋第二層）
let RM_Q = null, RM_LAST = -1, RM_KEY = '';   // RM_KEY＝這一格用的是哪一組燈光（pipScene 補上下的底色時分開記）
function rmLater(now, f){ if (!RM_Q) return false; if (RM_Q.now == null) RM_Q.now = now; if (Math.abs(RM_Q.now - now) > 1000) { RM_Q = null; return false; } const m = ctx.getTransform(); RM_Q.push(() => { ctx.save(); ctx.setTransform(m); f(); ctx.restore(); }); return true; }
// 單人房的小書架：他買了嗜好品就換成擺嗜好品（rHobby 畫在同一個地方）
function rmBooks(){ hO(46, 15, 15, 2, '#c98a5a'); pR(46, 15, 15, 1, '#ffd09a'); [[46, 7, '#e84537'], [49, 5, '#f2c14e'], [52, 8, '#4a7aa8']].forEach(([x, h, k]) => { pR(x - 1, 13 - h, 5, h + 1, FINK); pR(x, 14 - h, 2, h - 1, k); }); pR(56, 7, 6, 7, FINK); pR(57, 10, 4, 3, '#bd6c4a'); pR(57, 7, 4, 3, '#6cc06c'); }
function rmSun(x, y){ if (rNight() || !clearSky()) return; ctx.fillStyle = 'rgba(255,250,210,.22)'; for (let i = 0; i < 53 - y; i++) ctx.fillRect(x - i, y + i, 13, 1); }   // 窗戶斜斜照進來的光
const rmHob = h => Object.keys(h.hob || {}).some(k => h.hob[k] > 0 && HOB_ART[k]);
// 小屋牆上的向日葵布：擺了嗜好品就不掛（同一面牆）
function rmCot(h){ rmBack('cot'); if (rmHob(h)) return; hO(28, 13, 9, 9, '#8fb478'); pR(31, 15, 3, 5, '#f7c94a'); pR(30, 16, 5, 3, '#f7c94a'); pR(32, 17, 1, 1, '#8a5236'); }
function rmSingle(h){ rmBack('single'); if (!rmHob(h)) rmBooks();
  pR(30, 50, 32, 3, FINK); pR(31, 49, 30, 4, FINK); pR(31, 50, 30, 2, '#c8503f'); for (let x = 33; x < 60; x += 4) pR(x, 50, 2, 1, '#f7c94a');   // 地毯
  RM('bed_rent', 6, 48); hO(56, 36, 16, 2, '#7a4a32'); pR(56, 36, 16, 1, '#c98a5a'); hO(58, 40, 2, 6, '#7a4a32'); hO(68, 40, 2, 6, '#7a4a32');
  pR(61, 27, 7, 8, FINK); pR(62, 26, 5, 6, FINK); pR(62, 28, 5, 3, '#f7c94a'); pR(62, 28, 5, 1, '#fff3a0'); pR(64, 32, 1, 3, '#c98a5a'); rmSun(74, 28); }
// ---- 晚上的燈光：整間暗下來，燈的四周亮（一圈一圈，不用平滑漸層）；放在人和東西畫完之後、字和泡泡之前 ----
// a＝暗多少、w＝燈的暖色多少、L＝[燈的 x, y, 照多遠]
const RM_LIT = {
  single:{ a:.42, w:.08, L:[[64, 28, 36], [88, 36, 22]] }, singleZ:{ a:.5, w:.13, L:[[64, 29, 22]] },
  cot:{ a:.42, w:.09, L:[[54, 34, 36], [82, 36, 22]] }, cotZ:{ a:.5, w:.13, L:[[54, 34, 20]] },
  old:{ a:.42, w:.08, L:[[63, 12, 40], [54, 40, 24]] }, oldZ:{ a:.5, w:.12, L:[[63, 12, 20]] },
  fri:{ a:.36, w:.08, L:[[63, 15, 42], [44, 38, 32]] }, friS:{ a:.5, w:.12, L:[[63, 15, 20]] }, friZ:{ a:.55, w:0, L:[[84, 16, 12]] },   // friS＝他在這裡過夜；friZ＝民宅小卡：這家人熄燈睡了
  cap:{ a:.42, w:.08, L:[[65, 15, 40], [48, 40, 26]] }, capZ:{ a:.5, w:.12, L:[[65, 15, 20]] },
  dorm:{ a:.42, w:.08, L:[[80, 16, 40], [44, 38, 26]] }, dormZ:{ a:.5, w:.12, L:[[80, 16, 20]] },
  stable:{ a:.42, w:.09, L:[[54, 19, 36], [40, 42, 20]] }, stableZ:{ a:.5, w:.13, L:[[54, 19, 22]] },
  bed:{ a:.42, w:.08, L:[[63, 16, 40], [58, 40, 24]] }, bedZ:{ a:.5, w:.12, L:[[63, 16, 20]] },
  kit:{ a:.34, w:.07, L:[[18, 38, 32], [66, 26, 40]] }, bath:{ a:.34, w:.07, L:[[42, 11, 44], [66, 38, 26]] }, dbath:{ a:.42, w:.08, L:[[42, 12, 38], [62, 40, 20]] }, gbath:{ a:.38, w:.07, L:[[42, 12, 42], [66, 38, 22]] }, cbath:{ a:.38, w:.08, L:[[42, 12, 42], [66, 38, 22]] },
  study:{ a:.42, w:.09, L:[[63, 28, 38], [40, 40, 22]] }, nurs:{ a:.34, w:.07, L:[[38, 17, 42], [44, 38, 30]] },
  clinic:{ a:.36, w:.06, L:[[30, 12, 36], [68, 38, 24]] },
};
// 你自己的房間、分部（左上小格）的燈光
Object.assign(RM_LIT, { me:{ a:.42, w:.08, L:[[88, 21, 34], [34, 38, 22]] }, meZ:{ a:.5, w:.12, L:[[88, 21, 20]] }, cap0:{ a:.36, w:.07, L:[[31, 21, 32], [70, 36, 28]] }, cap0B:{ a:.42, w:.08, L:[[82, 36, 30], [30, 36, 22]] }, cap0Z:{ a:.5, w:.12, L:[[40, 35, 20]] } });
function rmLit(g0, k, now){ const o = RM_LIT[k], f = Math.floor(now / 300) % 2, ck = k + f; let c = RMC_LIT[ck];
  if (!c) { c = document.createElement('canvas'); c.width = 100; c.height = 54; const g = c.getContext('2d'), disc = (x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } }, L = o.L.map(([x, y, r]) => [x, y, r + f]);
    g.fillStyle = `rgba(20,16,58,${o.a})`; g.fillRect(0, 0, 100, 54); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.42)'; L.forEach(([x, y, r]) => [1, .74, .48].forEach(s => disc(x, y, Math.round(r * s))));
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(255,160,60,${o.w})`; L.forEach(([x, y, r]) => { disc(x, y, Math.round(r * .8)); disc(x, y, Math.round(r * .45)); }); RMC_LIT[ck] = c; }
  g0.drawImage(c, 0, 0); }
function rmDimK(k, now){ if (RM_LIT[k] && rmDark(k.endsWith('Z') || k === 'friS')) { rmLit(ctx, k, now); RM_LAST = now; RM_KEY = k; } const q = RM_Q; RM_Q = null; if (q) q.forEach(f => f()); }
// 他住的那一間（臥室）：z＝睡著了，只留一盞小燈
const rmDim = (h, now, z) => rmDimK((h.house ? 'bed' : rentK(h) || 'cot') + (z ? 'Z' : ''), now);
// 馬廄裡的馬：從欄杆後面探出頭，朝左看他；顏色跟遊戲裡的栗色馬一樣
const rmHorse = () => furn('rmHorse', 26, 32, (s, r) => { const B = '#bd6c4a', L = '#eaa56c', D = '#763b36';
  for (let y = 6; y < 32; y++) r(10 + Math.round((y - 6) * .1), y, 7 + Math.round((y - 6) * .32), 1, B);   // 脖子
  r(7, 4, 10, 8, B); r(3, 7, 6, 7, B); r(0, 10, 6, 6, L); r(3, 7, 5, 2, L); r(7, 4, 6, 1, L); r(0, 15, 6, 1, D); r(1, 12, 1, 1, FINK); r(9, 1, 3, 4, B); r(10, 2, 1, 2, D); r(14, 1, 3, 4, B);   // 臉、鼻子、耳朵
  r(8, 7, 2, 2, FINK); r(8, 7, 1, 1, '#ffffff'); r(6, 5, 2, 8, '#e84537'); r(8, 11, 6, 1, '#e84537');   // 眼睛、韁繩
  for (let y = 3; y < 30; y++) r(16 + Math.round(Math.max(0, y - 6) * .4), y, 3 + (y >> 2) % 2, 1, y % 5 ? '#6a4030' : '#8a5a44');   // 鬃毛
});
// 馬廄：稻草堆、油燈、馬欄；馬會點頭
function rmStable(now){ rmBack('stable');
  hO(4, 40, 40, 8, '#e8c860'); pR(4, 40, 40, 1, '#f8e498'); for (let i = 0; i < 9; i++) pR(7 + i * 4, 42 + (i * 2) % 5, 3, 1, i % 2 ? '#d0a840' : '#f8e498'); for (let i = 0; i < 9; i++) pR(6 + i * 4, 36 + i % 2, 1, 2, '#e8c860');   // 稻草床
  pR(53, 6, 1, 8, FINK); hO(51, 16, 5, 6, '#f7c94a'); pR(51, 16, 5, 2, '#fff3a0');   // 油燈
  pR(66, 8, 34, 38, '#5a3824'); pR(66, 8, 34, 2, '#432819');   // 馬欄裡面
  const nod = Math.floor(now / 1500) % 2; ctx.save(); ctx.beginPath(); ctx.rect(66, 8, 34, 38); ctx.clip(); FD(rmHorse(), 71, 44 + nod); ctx.restore();
  pR(64, 32, 36, 14, FINK); [34, 40].forEach(y => { pR(66, y, 34, 4, '#a8703f'); pR(66, y, 34, 1, '#d09a5e'); }); pR(80, 33, 6, 13, FINK); pR(82, 33, 2, 13, '#c98a4a'); }   // 欄杆
