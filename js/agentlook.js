// §H1-3 §K6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · agentlook.js：經紀人（你）的長相（方絢 12/23 看草圖定案，專案資料夾「經紀人選角和長相_1223」）
// 只管經紀人：膚色、髮色、髮型、眼睛、衣服、配件、種族特徵、大頭。勇者和村民的畫法不動。舊存檔沒有 eye／fit／acc，照原本的樣子畫
'use strict';
const AL_HUM = ['#fff0e0', '#f8d6b6', '#f0c098', '#d9a072', '#a8714a', '#6e4630'];
const AL_SKIN = { vamp:['#f4ece8', '#e4dcec', '#c8c4d8', '#b8ccd4', '#c8a08c', '#7a5a5a'], elf:AL_HUM, demon:['#c4a0e0', '#9a70c0', '#e08a8a', '#b04a52', '#8ab0e0', '#5a6a9a'], tree:['#b88a5a', '#8a6440', '#5e4230', '#d8c8a8', '#a8c070', '#6a8a4a'], fox:AL_HUM, angel:AL_HUM };
const AL_HAIR = ['#3c3a52', '#6a4428', '#a8683a', '#e8c860', '#e8e4d8', '#8a90a8', '#e07a32', '#b83a32', '#e8a0b8', '#8a5ab8', '#3a6aa8', '#4a9a78'];
const AL_EYE = ['#262b44', '#8a5230', '#3a9a5a', '#3a7ad0', '#d89a2a', '#de4646'];
const AL_FIT = { dress:'裙裝', pants:'褲裝', suit:'西裝', vest:'背心', coat:'長大衣' };
const AL_ACC = { none:'沒有', glass:'眼鏡', mono:'單片眼鏡', patch:'眼罩', flower:'小花', bow:'蝴蝶結', scarf:'圍巾' };
const AL_STYLES = ['short', 'spiky', 'middle', 'slick', 'emo', 'afro', 'buzz', 'bob', 'long', 'wave', 'hime2', 'ponytail2', 'braid', 'twin', 'buns2', 'bun'];
// 新髮型：每 16 格一列、從 y=-1 開始共 15 列（跟 map.js KEN_HAIR 同一種寫法）
{ const N = '.'.repeat(16), P = (...r) => { while (r.length < 15) r.push(N); return r.join(''); }, F = ['....SSkSSSkS....', '....sSksssks....', '.....ssSSSs.....'];
  Object.assign(KEN_HAIR, {
    slick:P(N, N, '......HHHHHH....', '.....HHHHHHHH...', '....hHHHHHHHHh..', '....hHHHHHHHh...', '....hhSSSSSh....', '....hSSSSSSh....', ...F),
    emo:P(N, N, N, N, '.....hHHHHh.....', '....hHHHHHHh....', '...hHHHHHHSH....', '...HHHHHSSSH....', '...HHHHSSSkS....', '...hHHhsssks....', '....hhsSSSs.....'),
    afro:P(N, '.....HhHHhH.....', '...HHHHhHHHHH...', '..HhHHHHHHhHHH..', '..HHHhHHhHHHHh..', '.HHhHHHHHHHhHHH.', '.HHHHhSSSShHHHH.', '.hHHHSSSSSSHHhH.', '.HHhSSkSSSkSHHH.', '..hHsSksssksHh..', '...hhssSSSshh...'),
    hime2:P(N, N, N, N, '.....hHHHHh.....', '....hHHHHHHh....', '...HHHHHHHHHH...', '...HHhhhhhhHH...', '...HHSkSSSkHH...', '...HHSkssskHH...', '...HHssSSSsHH...', '..HHH......HHH..', '..HHH......HHH..', '..HhH......HhH..', '..hh........hh..'),
    ponytail2:P(N, N, N, N, '...H.hHHHHh.....', '..HrhHHHHHHh....', '.HH.HHSHHHSH....', '.Hh.HSSSSSSH....', 'HH..SSkSSSkS....', 'Hh..sSksssks....', 'h....ssSSSs.....'),   // 馬尾在左邊，往右走時在身後
    braid:P(N, N, N, N, '.....hHHHHh.....', '....hHHHHHHh....', '...HHHSHHHSH....', '...HHSSSSSSH....', '...HHSkSSSkS....', '..hHsSksssks....', '..Hh.ssSSSs.....', '..hH............', '..Hh............', '..rr............', '..HH............'),
    buns2:P(N, N, '..HHh......hHH..', '..HHHh....hHHH..', '..hHHhHHHHhHHh..', '....hHHHHHHh....', '....HHSHHHSH....', '....HSSSSSSH....', ...F) }); }
const AL_RED = '#de4646', alNear = (a, b) => Math.abs(a) <= 2 && Math.abs(b) <= 2 && Math.abs(a) + Math.abs(b) <= 3;   // 外框 2 格粗（斜角少一格，跟小人一樣）
const alMe = h => !!(h && h.look && h.look.me);
// 16×16 的小人拼好以後加上：眼睛、頭頂亮光、衣服、配件（走路、蹲下、躺下都從這張變，會一起跟著動）
function alGrid(G, h, hc, cl){ const L = h.look, get = (x, y) => G[y] && G[y][x], set = (x, y, c) => { if (G[y] && x >= 0 && x < 16) G[y][x] = c; }, K = KEN_COL.k, OL = KEN_COL['#'];
  const c2 = sprMix(cl, '#000000', .32), cL = sprMix(cl, '#ffffff', .28), W = '#fff6e4', put = (x, y, r, m) => [...r].forEach((q, i) => { if (m[q]) set(x + i, y, m[q]); });
  const add = C => { C.forEach(([x, y, c]) => set(x, y, c)); C.forEach(([x, y]) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (alNear(a, b) && !get(x + a, y + b)) set(x + a, y + b, OL); }); };
  for (let y = 11; y < 14; y++) for (let x = 6; x < 10; x++) if (get(x, y) === hc) set(x, y, c2);   // 洋裝領口不再冒出一格髮色
  { let t = -1; for (let y = 0; y < 7 && t < 0; y++) { let n = 0; for (let x = 4; x < 12; x++) if (get(x, y) === hc) n++; if (n >= 4) t = y; }
    const hl = sprMix(hc, '#ffffff', hc === AL_HAIR[0] ? .24 : .34); if (t >= 0) [[5, 1], [6, 1], [7, 1], [5, 2]].forEach(([x, d]) => { if (get(x, t + d) === hc) set(x, t + d, hl); }); }
  const red = h.race === 'vamp' && (!L.eye || L.eye === AL_RED);   // 吸血鬼：整隻眼睛紅的
  for (let x = 4; x < 12; x++) for (let y = 7; y < 9; y++) if (get(x, y) === K) { if (red) set(x, y, AL_RED); else if (L.eye && y === 8) set(x, y, L.eye); }
  if (L.fit === 'suit') { const m = { W, c:cl, d:c2, t:'#c83a3a', T:'#8e2430' }; put(5, 10, 'dcWWWW', m); put(6, 11, 'dWttWd', m); put(7, 12, 'dTtd', m); put(5, 13, 'cccddc', m); }
  if (L.fit === 'vest') { const m = { W, s:'#d8c8ae', c:cl, d:c2, l:cL, g:'#f2c14e' }; put(4, 10, 'WccWWWcW', m); put(3, 11, 'WscldWdcsW', m); put(4, 12, 'scccgdcs', m); put(5, 13, 'cccddc', m); }
  if (L.fit === 'coat') { const m = { W, c:cl, d:c2, l:cL, g:'#f2c14e', o:OL }; for (let y = 13; y < 16; y++) { put(4, y, 'ccd', m); put(9, y, 'dcc', m); } put(5, 10, 'llWWll', m); put(6, 11, 'dWWd', m); put(6, 12, 'gddg', m); put(7, 13, 'oo', m); }
  if (L.acc === 'glass') { const f = '#5a3428'; for (let x = 5; x < 12; x++) set(x, 6, f); [5, 7, 9, 11].forEach(x => { set(x, 7, '#a8dcf4'); set(x, 8, '#7ab8dc'); }); set(8, 7, f); }
  if (L.acc === 'mono') { const m = { r:'#d8901c', d:'#a8641a', b:'#bfe8fa', w:'#ffffff', k:red ? AL_RED : K, e:red ? AL_RED : L.eye || K }; ['.rrr.', 'rwbbr', 'rbkbr', 'rbebr', '.rrr.', 'd....', '.d...', 'd....', '.d...'].forEach((r, i) => put(4, 5 + i, r, m)); }
  if (L.acc === 'patch') [[9, 7], [10, 7], [11, 7], [9, 8], [10, 8], [11, 8], [9, 6], [8, 6], [7, 5], [6, 5], [5, 4], [6, 4]].forEach(([x, y]) => set(x, y, '#2a2030'));
  if (L.acc === 'flower') { const p = '#f08ab0'; add([[3, 3, p], [4, 2, p], [5, 3, p], [4, 4, p], [4, 3, '#f7c94a'], [3, 2, W], [5, 2, W], [3, 4, W], [5, 4, W]]); }
  if (L.acc === 'bow') { const r = '#e84537', d = '#a82a2a'; add([[6, 2, r], [6, 3, r], [5, 3, r], [6, 4, r], [4, 3, d], [3, 3, r], [2, 2, r], [2, 3, r], [2, 4, r], [5, 2, r], [3, 2, r], [5, 4, r], [3, 4, r]]); }
  if (L.acc === 'scarf') { const r = '#e8a03a', d = '#b8702a'; for (let x = 4; x < 12; x++) set(x, 10, x % 3 === 1 ? d : r); put(5, 11, 'rrd', { r, d }); put(5, 12, 'rd', { r, d }); put(5, 13, 'rd', { r, d }); }
  return G; }
// 種族特徵：畫在小人外面，外框 2 格粗。O＝48×48 的畫布格子；dy＝這一格動作身體往上（−1）或往下幾格
function raceFx(O, race, sk, dy = 0){ const X0 = KEN_OX, Y0 = KEN_OY, OL = KEN_COL['#'], H = O.length, W = O[0].length; let top = 16, l = 16, r = -1;
  for (let y = 0; y < 14; y++) for (let x = 8; x < 12; x++) if (O[Y0 + y] && O[Y0 + y][X0 + x]) top = Math.min(top, y);   // 只量右半邊：蝴蝶結、小花、馬尾都在左邊，不算進去
  for (let x = 0; x < 16; x++) if (O[Y0 + top + 4] && O[Y0 + top + 4][X0 + x]) { l = Math.min(l, x); r = Math.max(r, x); }
  r = Math.min(r, 15 - l); l = 15 - r; const cx = 8, ey = 8 + dy;   // 左右一樣寬；耳朵對著眼睛的高度
  const shape = (cells, back) => { const S = []; cells.forEach(([x, y, c]) => { const X = X0 + x, Y = Y0 + y; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const q = O[Y][X]; if (q && (back || q !== OL)) return; O[Y][X] = c; S.push([X, Y]); });
    S.forEach(([X, Y]) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = X + a, y = Y + b; if (alNear(a, b) && x >= 0 && y >= 0 && x < W && y < H && !O[y][x]) O[y][x] = OL; } }); };
  const both = C => { shape(C.map(([d, y, c]) => [l + d, y, c])); shape(C.map(([d, y, c]) => [r - d, y, c])); }, span = (y, a, b, f) => Array.from({ length:b - a + 1 }, (_, i) => f(a + i, y, i, b - a));
  if (race === 'elf') { const d = sprMix(sk, '#000000', .2); both([[1, ey, sk], [0, ey, sk], [-1, ey, d], [1, ey - 1, sk], [0, ey - 1, sk], [-1, ey - 1, sk], [-2, ey - 1, d], [-1, ey - 2, sk], [-2, ey - 2, sk], [-3, ey - 2, sk], [-4, ey - 3, sk]]); }
  if (race === 'demon') { const a = '#f0dcb0', b = '#b08a5a', c = '#7a5638'; both([[2, top, c], [1, top, b], [0, top, a], [1, top - 1, b], [0, top - 1, a], [-1, top - 1, a], [0, top - 2, b], [-1, top - 2, a], [-1, top - 3, a], [0, top - 4, a]]); }
  if (race === 'fox') { const o = '#e07a32', d = '#b85a22', w = '#fff0e0'; both([[1, top, o], [2, top, w], [3, top, w], [4, top, o], [1, top - 1, o], [2, top - 1, w], [3, top - 1, w], [4, top - 1, o], [1, top - 2, o], [2, top - 2, w], [3, top - 2, o], [1, top - 3, o], [2, top - 3, o], [1, top - 4, o]]);
    const R = Math.min(l, 1); shape([[14, 1, 3], [13, 1, 5], [12, 2, 6], [11, 3, 7], [10, 3, 7], [9, 3, 7], [8, 4, 7], [7, 4, 6], [6, 5, 5]].flatMap(([y, a, b]) => span(y, a, b, (k, Y, i) => [R - k, Y, y < 9 || (y === 9 && i % 2 === 0) ? w : i === 0 || y === 14 ? d : o])), 1); }   // 尾巴在左邊，往右走時在身後
  if (race === 'tree') { const a = '#43c878', b = '#25956a', s = '#8a5a36', f = '#de4646'; shape([[cx, top, s], [cx, top - 1, s], [cx - 1, top - 2, b], [cx - 2, top - 2, a], [cx - 3, top - 2, a], [cx - 2, top - 3, a], [cx - 3, top - 3, a], [cx - 4, top - 3, a], [cx - 4, top - 4, a], [cx + 1, top - 2, b], [cx + 2, top - 2, a], [cx + 2, top - 3, a], [cx + 3, top - 3, a], [cx + 3, top - 4, a], [cx, top - 3, f], [cx, top - 4, f], [cx + 1, top - 4, '#f08a8a'], [cx + 1, top - 3, f]]); }
  if (race === 'angel') { const c = '#f7c94a', d = '#d89a2a', e = '#c8d8ee'; shape([...[-2, -1, 0, 1, 2].map(i => [cx + i, top - 5, c]), [cx - 4, top - 4, c], [cx - 3, top - 4, c], [cx + 3, top - 4, c], [cx + 4, top - 4, c], ...[-2, -1, 0, 1, 2].map(i => [cx + i, top - 3, d])]);
    const A = Math.min(l, 1), B = Math.max(r, 14); [-1, 1].forEach(s => shape([[8, 2, 3], [9, 1, 3], [10, 1, 3], [11, 1, 2]].flatMap(([y, a, b]) => span(y, a, b, (k, Y, i, n) => [(s < 0 ? A : B) + s * k, Y + dy, i === n && y > 9 ? e : '#ffffff'])), 1)); } }
// 躺下：先照站著的樣子畫特徵，再跟頭一起轉 90 度；尾巴和翅膀收在被子裡不畫
function raceLie(O, B, race, sk){ if (race === 'vamp') return; const U = Array.from({ length:KEN_H }, () => Array(KEN_W).fill(null)), OL = KEN_COL['#'];
  B.forEach((r, y) => r.forEach((c, x) => { if (c) U[KEN_OY + 1 + y][KEN_OX + x] = c; })); (B.ex || []).forEach(([x, y, c]) => { const R = U[KEN_OY + 1 + y]; if (R && !R[KEN_OX + x]) R[KEN_OX + x] = c; });
  const U0 = U.map(r => r.slice()); raceFx(U, race, sk);
  U.forEach((r, Y) => r.forEach((c, X) => { if (!c || c === U0[Y][X]) return; const x = X - KEN_OX, y = Y - KEN_OY - 1, a = KEN_OX + y, b = KEN_FOOT - x; if (a < 0 || b < 0 || a >= KEN_W || b >= KEN_H) return;
    if (y >= (race === 'elf' ? 10 : 9) || (race === 'angel' && y > 3) || (race === 'fox' && (y > 3 || x < -1))) return; if (!O[b][a] || (O[b][a] === OL && c !== OL)) O[b][a] = c; })); }
// 你的大頭：取大一點的範圍（24×24），角、耳朵、葉子、光環不會被切掉
const alFace = (g, w, expr) => { g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, w); const n = ME_LOOK.race === 'elf' ? 28 : 24; g.drawImage(kenCanvas(ME_LOOK, 'idle', 0, expr || 'happy'), KEN_OX + 8 - n / 2, KEN_OY + 17 - n, n, n, 0, 0, w, w); };   // 精靈耳朵寬，再放寬一點
// 存檔裡的長相（S.agLook）→ 畫圖用的 look；me＝只有經紀人才套上面那些
const alLook = L => ({ style:L.style, hair:L.hair, skin:L.skin, me:1, ...(L.eye ? { eye:L.eye } : {}), ...(L.fit ? { fit:L.fit } : {}), ...(L.acc && L.acc !== 'none' ? { acc:L.acc } : {}) });
