// 屋子裡的牆、地板、窗戶和燈光（§K2-6-3，方絢 12/23 看單人房草圖說「可以」，其他幾間照同一個畫風）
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
};
function rmCv(k){ const n = rNight() ? 1 : 0, ck = k + n; if (RMC[ck]) return RMC[ck]; const c = document.createElement('canvas'); c.width = 100; c.height = 54; RM_BG[k](rmPen(c.getContext('2d')), n); return RMC[ck] = c; }
const rmBack = k => ctx.drawImage(rmCv(k), 0, 0);
// 單人房的小書架：他買了嗜好品就換成擺嗜好品（rHobby 畫在同一個地方）
function rmBooks(){ hO(46, 15, 15, 2, '#c98a5a'); pR(46, 15, 15, 1, '#ffd09a'); [[46, 7, '#e84537'], [49, 5, '#f2c14e'], [52, 8, '#4a7aa8']].forEach(([x, h, k]) => { pR(x - 1, 13 - h, 5, h + 1, FINK); pR(x, 14 - h, 2, h - 1, k); }); pR(56, 7, 6, 7, FINK); pR(57, 10, 4, 3, '#bd6c4a'); pR(57, 7, 4, 3, '#6cc06c'); }
function rmSun(x, y){ if (rNight() || !clearSky()) return; ctx.fillStyle = 'rgba(255,250,210,.22)'; for (let i = 0; i < 53 - y; i++) ctx.fillRect(x - i, y + i, 13, 1); }   // 窗戶斜斜照進來的光
function rmSingle(h){ rmBack('single'); if (!Object.keys(h.hob || {}).some(k => h.hob[k] > 0 && HOB_ART[k])) rmBooks();
  pR(30, 50, 32, 3, FINK); pR(31, 49, 30, 4, FINK); pR(31, 50, 30, 2, '#c8503f'); for (let x = 33; x < 60; x += 4) pR(x, 50, 2, 1, '#f7c94a');   // 地毯
  RM('bed_rent', 6, 48); hO(56, 36, 16, 2, '#7a4a32'); pR(56, 36, 16, 1, '#c98a5a'); hO(58, 40, 2, 6, '#7a4a32'); hO(68, 40, 2, 6, '#7a4a32');
  pR(61, 27, 7, 8, FINK); pR(62, 26, 5, 6, FINK); pR(62, 28, 5, 3, '#f7c94a'); pR(62, 28, 5, 1, '#fff3a0'); pR(64, 32, 1, 3, '#c98a5a'); rmSun(74, 28); }
// ---- 晚上的燈光：整間暗下來，燈的四周亮（一圈一圈，不用平滑漸層）；放在人和東西畫完之後、字和泡泡之前 ----
// a＝暗多少、w＝燈的暖色多少、L＝[燈的 x, y, 照多遠]
const RM_LIT = {
  single:{ a:.42, w:.08, L:[[64, 28, 36], [88, 36, 22]] }, singleZ:{ a:.5, w:.13, L:[[64, 29, 22]] },
};
function rmDimK(k, now){ const o = RM_LIT[k]; if (!o || !rNight()) return; const f = Math.floor(now / 300) % 2, ck = k + f; let c = RMC_LIT[ck];
  if (!c) { c = document.createElement('canvas'); c.width = 100; c.height = 54; const g = c.getContext('2d'), disc = (x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } }, L = o.L.map(([x, y, r]) => [x, y, r + f]);
    g.fillStyle = `rgba(20,16,58,${o.a})`; g.fillRect(0, 0, 100, 54); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.42)'; L.forEach(([x, y, r]) => [1, .74, .48].forEach(s => disc(x, y, Math.round(r * s))));
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(255,160,60,${o.w})`; L.forEach(([x, y, r]) => { disc(x, y, Math.round(r * .8)); disc(x, y, Math.round(r * .45)); }); RMC_LIT[ck] = c; }
  ctx.drawImage(c, 0, 0); }
// 他住的那一間（臥室）：z＝睡著了，只留一盞小燈
const rmDim = (h, now, z) => rmDimK((h.house ? 'bed' : rentK(h)) + (z ? 'Z' : ''), now);
