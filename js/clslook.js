// §B6-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · clslook.js：四個職業的衣服、每次轉職多一樣東西（方絢 12/23 看草圖定案，專案資料夾「各職業服裝_1223」）
// 畫法照盜賊那件：同一個色系、左邊亮右邊暗、一顆小扣子。領口照臉朝的方向（往右），背後的東西都在左邊。不用披風、盜賊不用圍巾（方絢 12/23）
'use strict';
const CLW_PAL = {
  warrior:{ L:'#e2e9f1', C:'#aebacb', D:'#76839b', K:'#5a6780', k:'#434d63', R:'#c8443a', r:'#8e2a2e', B:'#6e4630', b:'#4a3028', G:'#f2c14e', g:'#c98a1c', W:'#ffffff', w:'#c8d4e4' },
  archer:{ L:'#6cbc6c', C:'#3f9458', D:'#28683f', K:'#a87042', k:'#7a4c2c', R:'#8a5a34', r:'#5e3c26', B:'#6b4a30', b:'#48301f', G:'#f2c14e', g:'#c98a1c', W:'#f4e6c8', w:'#e84537' },
  mage:{ L:'#9a8ae6', C:'#6c5cc0', D:'#483a90', K:'#8474d4', k:'#5648a0', R:'#d8d0f4', r:'#a89cdc', G:'#f2c14e', g:'#c98a1c', W:'#8fe0ff', o:'#4fa8f0', x:'#ffffff' },
  thief:{ L:'#6a7086', D:'#2e3039', G:'#c0cbdc', g:'#8b9bb4', W:'#e2e9f1', x:'#ffffff', T:'#a06a3c', t:'#7a4c2c', R:'#c83a4a', r:'#8a2434' } };
// 剛出道的衣服：小人第 10～15 列，「.」照原本、「#」外框、「S」膚色。盜賊照原本的（kenGrid 裡的緊身灰黑衣）
const CLW_BASE = {
  warrior:['....LCRRRRrDD...', '...LLCCRRrCDD...', '..KKLCCCCCDDkk..', '..KK#BBBGBb#kk..', '.....kk..kk.....', '.....CC..CD.....'],
  archer:['....LCCWWWCD....', '...LLRCCWCCDD...', '..KKLCRRCCDDkk..', '..KK#rrrGrr#kk..', '.....BB..BB.....', '.....bb..bb.....'],
  mage:['....LCCRRRCD....', '..#LLCCCRCCDD#..', '..KKLCCCGCDDkk..', '..SS#LCCCCD#SS..', '####LCCCCCDD####', '.###RRRRRRrr###.'] };
// 每次轉職加在衣服上的：[第幾格, 第幾列, 一串顏色]；一次一次疊上去
const CLW_ADD = {
  warrior:[[[3, 11, 'G'], [12, 11, 'g'], [4, 10, 'G'], [11, 10, 'g']], [[4, 10, 'C'], [11, 10, 'D'], [2, 11, 'GG'], [12, 11, 'gg']], [[7, 12, 'gGg'], [8, 11, 'G'], [5, 15, 'GG'], [9, 15, 'Gg']], [[6, 13, 'GGGg'], [7, 14, 'Gg'], [5, 12, 'G'], [10, 12, 'g']]],
  archer:[[], [[5, 11, 'CRR'], [9, 11, 'Rr'], [5, 12, 'CRRWRr']], [[8, 11, 'G'], [3, 12, 'G'], [11, 11, 'g'], [5, 15, 'gG'], [9, 15, 'Gg']], [[5, 13, 'GGGGGg'], [4, 10, 'LLL'], [9, 10, 'CCD']]],
  mage:[[[4, 15, 'GGGGGGgg']], [], [[4, 10, 'G'], [11, 10, 'g'], [3, 11, 'G'], [12, 11, 'g'], [8, 12, 'W'], [7, 13, 'GWG'], [8, 14, 'G']], [[5, 10, 'GGGGGg'], [3, 11, 'G'], [12, 11, 'g'], [7, 14, 'GWg']]],
  thief:[[[5, 10, 'TW'], [6, 11, 'TW'], [7, 12, 'TTW']], [], [[4, 11, 'G'], [11, 11, 'g'], [7, 13, 'Gxg'], [2, 12, 'LL'], [12, 12, 'DD']], [[5, 15, 'Gg'], [9, 15, 'Gg'], [6, 13, 'GRRg']]] };
// 第四次轉職（方絢 12/31 22:33 選乙：只動衣服，不加頭飾）：兩邊肩膀再寬一點、金邊，盜賊右後面多一把短刀。畫在小人外面，蓋在手臂上緣
const CLW_TOP = {
  warrior:[[-2, 9, 'GGGG'], [-2, 10, 'GLLCg'], [-2, 11, 'ggggg'], [14, 9, 'GGGg'], [13, 10, 'GCCDg'], [13, 11, 'ggggg']],
  archer:[[2, 9, 'LLL'], [1, 10, 'LLC'], [12, 9, 'CDD'], [13, 10, 'CDD'], [1, 11, 'GG'], [14, 11, 'gg']],
  mage:[[2, 9, 'GGG'], [1, 10, 'GLL'], [12, 9, 'Ggg'], [13, 10, 'DDg'], [2, 15, 'GG'], [12, 15, 'gg']],
  thief:[[1, 10, 'WGG'], [13, 10, 'WGg'], [17, 6, 'gG'], [16, 7, 'tTg'], [16, 8, 'Tt'], [15, 9, 'Gg']] };
// 第二次轉職戰士的大肩甲：比身體寬，外框再補 2 格粗（標 1 的是肩甲的外框，蹲下時下半截不畫，才不會拖到地上）
const CLW_PAD = [[3, 9, 'L'], [1, 10, 'LLC'], [1, 11, 'GGG'], [12, 9, 'C'], [12, 10, 'CDD'], [12, 11, 'ggg']];
// 背在身後（左邊）的東西：畫在小人外面，被身體和武器擋住。「#」＝中間的縫
const CLW_BACK = {
  archer:[null, [[0, 7, 'wW'], [0, 8, 'WwW'], [1, 9, 'rR'], [1, 10, 'rR']], [[-2, 6, 'w.w.w'], [-2, 7, 'w#w#w'], [-2, 8, 'W#W#W'], [-2, 9, 'RRRRr'], [-1, 10, 'RRrr'], [0, 11, 'rr']]],
  mage:[null, null, [[-1, 7, 'WW'], [-2, 8, 'WxWo'], [-2, 9, 'WWoo'], [-1, 10, 'oo']]],
  thief:[null, null, [[-2, 6, 'Gg'], [-2, 7, 'gTt'], [2, 7, 'W'], [-1, 8, 'tTtW'], [0, 9, 'tG'], [-1, 10, 'gGgL']]] };
let CLW_CROP = 0;   // 大頭貼只取小人中間 16 格，背後的東西會被切一半，那時不畫
const clwNear = (a, b) => Math.abs(a) <= 2 && Math.abs(b) <= 2 && Math.abs(a) + Math.abs(b) <= 3;   // 外框 2 格粗（斜角少一格，跟小人一樣）
// 穿到第幾階：轉職幾次就幾階；神殿那段演到他身上亮完（第 7 秒）才換上，還沒演的時候照舊衣服，左上大頭也一起等。用代數和轉職次數認人，複製出來演戲的他也一樣
function clwStage(h){ const j = clamp(h.job || 0, 0, 4); if (!j || !CLW_PAL[h.cls]) return 0;
  const it = S && S.hero && h.gen === S.hero.gen && S.lfeQ && S.lfeQ.find(x => x.k === 'jobup' && x.hid === h.gen && x.j === h.job);
  if (it && !(typeof LFE !== 'undefined' && LFE && LFE.k === 'jobup' && LFE.c >= 7000) && !['dead', 'retired', 'left'].includes(h.act)) return j - 1;
  return j; }
// 接在 kenGrid 後面：把第 10～15 列換成職業的衣服；披在肩上的頭髮留在衣服前面
function clwWear(G, h, style, sk){ const P = CLW_PAL[h.cls]; if (!P) return; const OL = KEN_COL['#'], M = KEN_HAIR[style] || '', n = clwStage(h);
  const set = (x, y, c) => { if (x < 0 || x > 15 || 'Hhr'.includes(M[(y + 1) * 16 + x] || '.')) return; G[y][x] = c === '#' ? OL : c === 'S' ? sk : P[c]; };
  const put = L => L.forEach(([x, y, s]) => [...s].forEach((c, i) => { if (c !== '.') set(x + i, y, c); }));
  put((CLW_BASE[h.cls] || []).map((s, i) => [0, 10 + i, s]));
  for (let i = 0; i < n; i++) { put(CLW_ADD[h.cls][i]);
    if (h.cls === 'warrior' && i === 1) { put(CLW_PAD); const ex = new Set((G.ex || []).map(e => e[0] + ',' + e[1]));
      CLW_PAD.forEach(([x0, y0, s]) => [...s].forEach((_, i2) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = x0 + i2 + a, y = y0 + b; if (!clwNear(a, b)) continue;
        if (x >= 0 && x < 16) { if (!G[y][x]) G[y][x] = OL; } else if (!ex.has(x + ',' + y)) { ex.add(x + ',' + y); (G.ex = G.ex || []).push([x, y, OL, 1]); } } })); } } }
// 接在 kenCanvas 畫完小人之後：背後的箭筒、水晶球、短刀。O＝48×48 的格子；dx、dy＝這一格動作身體移了幾格
function clwBack(O, h, dx, dy, tw){ if (!tw) clwBack0(O, h, dx, dy); clwTop(O, h, dx, dy, tw); }   // tw＝舞者兩把刀都拿在手上，背後的短刀不畫（§D2-雙刀）
function clwTop(O, h, dx, dy, tw){ if (clwStage(h) < 4 || CLW_CROP || !CLW_TOP[h.cls] || typeof rnSig === 'function' && rnSig(h)) return;   /* 穿雨衣時蓋在裡面，不畫 */ const P = CLW_PAL[h.cls], pts = [];
  (tw ? CLW_TOP[h.cls].slice(0, 2) /* 只留兩邊肩膀 */ : CLW_TOP[h.cls]).forEach(([x, y, s]) => [...s].forEach((c, i) => { const X = KEN_OX + x + i + dx, Y = KEN_OY + 1 + y + dy; if (O[Y] && X >= 2 && X < KEN_W - 2) { O[Y][X] = P[c]; pts.push([X, Y]); } }));
  pts.forEach(([X, Y]) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (clwNear(a, b) && Y + b <= KEN_FOOT && O[Y + b] && !O[Y + b][X + a]) O[Y + b][X + a] = KEN_COL['#']; }); }
function clwBack0(O, h, dx, dy){ const L = CLW_BACK[h.cls], D = L && L[clwStage(h)] || (L && clwStage(h) > 2 ? L[2] : null); if (!D || CLW_CROP) return; const P = CLW_PAL[h.cls], OL = KEN_COL['#'], pts = [];
  D.forEach(([x, y, s]) => [...s].forEach((c, i) => { if (c === '.') return; const X = KEN_OX + x + i + dx, Y = KEN_OY + 1 + y + dy, q = O[Y][X]; if (Y > KEN_FOOT || q && q !== OL) return; O[Y][X] = c === '#' ? OL : P[c]; pts.push([X, Y]); }));
  pts.forEach(([X, Y]) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (clwNear(a, b) && Y + b <= KEN_FOOT && !O[Y + b][X + a]) O[Y + b][X + a] = OL; }); }
// 自己拿 kenGrid 拼小人的畫面（裝備頁、套裝湊齊）用：背後的東西要補哪幾格 [x, y, 顏色]，座標是身體 16×16 的格子
function clwBackCells(B, h){ const O = Array.from({ length:KEN_H }, () => Array(KEN_W).fill(null));
  (B.ex || []).forEach(([x, y, c]) => { if (O[KEN_OY + 1 + y]) O[KEN_OY + 1 + y][KEN_OX + x] = c; }); B.forEach((r, y) => r.forEach((c, x) => { if (c) O[KEN_OY + 1 + y][KEN_OX + x] = c; }));
  const O0 = O.map(r => r.slice()), R = []; clwBack(O, h, 0, 0); O.forEach((r, y) => r.forEach((c, x) => { if (c !== O0[y][x]) R.push([x - KEN_OX, y - KEN_OY - 1, c]); })); return R; }
// 演出裡舉起來的手：袖子的顏色
const clwSleeve = h => { const P = CLW_PAL[h.cls]; return P ? (h.cls === 'warrior' ? P.K : P.C || '#4a4e5c') : null; };
// 只取中間 16 格的大頭貼用這個拿圖
function kenCrop(h, expr){ CLW_CROP = 1; try { return kenCanvas(h, 'idle', 0, expr); } finally { CLW_CROP = 0; } }
// 背著行李、靠著拐杖、泡澡、坐牢、比腕力的小臉：背後的箭筒、水晶球、短刀先不畫，才不會疊在一起（on＝要不要收）
function clwNoBack(fn, on = 1){ const c = CLW_CROP; if (on) CLW_CROP = 1; try { fn(); } finally { CLW_CROP = c; } }
