// §F4-查　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · probefx.js：調查的委託，看得到線索（方絢 12/27「調查草原深處的怪腳印 還是舊圖」；做法跟 seekfx.js 找東西的一樣）
// 地上的痕跡 → 三個線索一個一個看 → 最裡面的「窩」抖一抖、亮出眼睛 → 躲著的強怪現身，或走出一個無害的東西（誤會一場）
// 查幾個、每個查多久、有沒有強怪、報酬都照舊（L.sp、L.clue、L.truth）；看線索的演出（SCN.rv）只在畫面上
'use strict';

// ---------- 新畫的圖（外框兩格，haSpr 自動加） ----------　§K6
function inqMk(k, w, h, f, ol){ const id = 'inq_' + k; if (HA_SPC[id]) return HA_SPC[id]; const A = Array.from({ length:h }, () => Array(w).fill('.')), p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) A[y][x] = c; };
  f({ p, r:(x, y, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) p(x + i, y + j, c); }, e:(cx, cy, rx, ry, c) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) A[y][x] = c; },
    m:(R, x, y) => R.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') p(x + i, y + j, c); })), l:(x0, y0, x1, y1, n, c) => { const N = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= N; i++) for (let q = 0; q < n; q++) p(x0 + (x1 - x0) * i / N + q, y0 + (y1 - y0) * i / N, c); } });
  return haSpr(id, A.map(r => r.join('')), SK_PAL, ol); }
const INQ_ART = {
  // 線索
  print3:[30, 17, g => { g.e(8, 8, 7, 5, 'k'); g.l(12, 5, 24, 0, 4, 'k'); g.l(12, 6, 24, 1, 4, 'k'); [7, 8, 9].forEach(y => g.l(13, y, 26, y, 3, 'k')); g.l(12, 10, 24, 15, 4, 'k'); g.l(12, 11, 24, 16, 4, 'k'); g.e(8, 10, 5, 2, 't'); g.l(15, 9, 25, 9, 1, 't'); }, '#7a5230'],
  printB:[30, 15, g => { g.e(10, 7, 9, 6, 'n'); g.e(9, 9, 6, 2, 'c'); [[20, 0], [24, 3], [26, 7], [24, 11], [20, 14]].forEach(([x, y]) => g.r(x, y, 3, 2, 'n')); }, '#b9cfe4'],
  smash:[24, 11, g => { g.r(1, 6, 21, 5, 'B'); g.r(2, 7, 19, 1, 'L'); g.r(2, 9, 19, 1, 'L'); g.r(10, 6, 2, 5, 'b'); g.l(2, 5, 9, 1, 2, 'B'); g.l(12, 5, 14, 0, 3, 'L'); g.l(18, 5, 22, 2, 2, 'B'); g.l(5, 7, 7, 10, 1, 'k'); g.l(14, 7, 16, 10, 1, 'k'); g.l(17, 7, 19, 10, 1, 'k'); }],
  feather:[18, 9, g => { g.e(8, 4, 8, 3, 'W'); g.l(0, 6, 17, 2, 1, 'w'); g.r(14, 1, 3, 3, 'r'); g.p(5, 2, 'w'); g.p(9, 6, 'w'); }],
  stump:[18, 15, g => { g.r(2, 4, 14, 9, 'B'); g.r(0, 12, 18, 3, 'b'); g.e(8.5, 3, 7, 3, 'L'); g.e(8.5, 3, 4, 1.4, 'B'); g.r(2, 6, 2, 7, 'b'); [6, 9, 12].forEach(x => g.l(x, 6, x - 2, 12, 1, 'k')); }],
  jar:[18, 11, g => { g.e(7, 6, 7, 5, 'o'); g.e(7, 5, 5, 3, 'y'); g.r(13, 3, 3, 7, 'b'); g.r(14, 5, 1, 3, 'k'); g.r(15, 9, 3, 2, 'Y'); g.r(4, 4, 3, 1, 'Y'); }],
  pot:[20, 12, g => { g.e(8, 6, 7, 5, 'B'); g.e(8, 5, 5, 3, 'L'); g.r(14, 3, 3, 7, 'b'); g.r(4, 6, 8, 1, 'r'); g.l(17, 11, 19, 9, 1, 'B'); }],
  bread:[16, 9, g => { g.e(8, 5, 7, 4, 'o'); g.e(8, 4, 6, 3, 'L'); g.e(15, 3, 4, 3, '.'); g.l(4, 3, 5, 5, 1, 'B'); g.l(8, 3, 9, 5, 1, 'B'); }],
  bits:[20, 8, g => { g.e(5, 5, 4, 3, 's'); g.e(13, 5, 5, 3, 'm'); g.e(9, 3, 3, 2, 'S'); g.r(11, 4, 3, 1, 's'); }],
  lamp:[12, 14, g => { g.r(3, 0, 6, 1, 'm'); g.r(3, 1, 1, 2, 'm'); g.r(8, 1, 1, 2, 'm'); g.r(2, 3, 8, 2, 's'); g.r(2, 5, 8, 6, 'y'); g.r(4, 6, 4, 4, 'Y'); g.r(1, 11, 10, 3, 'm'); }],
  dust:[20, 7, g => { g.e(10, 5, 9, 2, 'c'); g.e(9, 4, 5, 2, 'C'); g.r(3, 2, 2, 2, 'C'); g.r(15, 1, 2, 2, 'C'); }],
  shard:[12, 11, g => { g.l(5, 0, 2, 9, 4, 'c'); g.l(6, 1, 5, 9, 1, 'C'); g.l(9, 4, 8, 10, 3, 'n'); g.r(1, 9, 10, 2, 'm'); }],
  sail:[24, 10, g => { g.l(1, 9, 20, 1, 3, 'b'); g.e(12, 6, 9, 4, 't'); g.e(11, 5, 6, 2, 'T'); g.l(16, 9, 20, 5, 2, 't'); g.r(9, 7, 2, 2, '.'); }],
  plank:[24, 9, g => { g.r(0, 4, 22, 4, 'L'); g.r(0, 7, 22, 1, 'B'); g.r(4, 5, 5, 1, 'B'); g.r(13, 6, 5, 1, 'B'); [[4, 0], [10, 1], [16, 0]].forEach(([x, y]) => { g.r(x - 1, y, 4, 1, 'S'); g.r(x, y + 1, 1, 3, 's'); }); }],
  rope:[18, 9, g => { g.e(8, 5, 8, 4, 'L'); g.e(8, 5, 5, 2, 'B'); g.e(8, 5, 3, 1, 'b'); g.l(14, 7, 17, 8, 1, 'L'); }],
  fish:[20, 10, g => { g.e(8, 5, 7, 4, 'c'); g.e(8, 6, 5, 2, 'C'); g.l(15, 5, 19, 1, 2, 'c'); g.l(15, 5, 19, 9, 2, 'c'); g.r(3, 3, 2, 2, 'k'); g.e(9, 0, 4, 3, '.'); g.r(8, 3, 4, 1, 'W'); }],
  fur:[16, 9, g => { g.e(8, 6, 7, 3, 'W'); g.l(3, 5, 1, 1, 2, 'W'); g.l(7, 4, 7, 0, 2, 'W'); g.l(11, 5, 14, 1, 2, 'W'); g.r(4, 7, 8, 1, 'w'); }],
  torch:[22, 8, g => { g.r(0, 4, 14, 3, 'b'); g.r(1, 4, 12, 1, 'B'); g.e(17, 5, 4, 3, 'k'); g.r(16, 4, 2, 2, 'd'); g.r(18, 3, 1, 1, 'r'); }],
  helm:[16, 14, g => { g.e(8, 7, 7, 6, 'm'); g.r(1, 7, 15, 6, 'm'); g.e(6, 5, 3, 2, 's'); g.r(3, 8, 11, 2, 'k'); g.r(8, 0, 2, 13, 's'); g.r(5, 0, 7, 2, 'r'); }],
  key:[18, 8, g => { g.e(4, 4, 4, 3.6, 'y'); g.e(4, 4, 1.6, 1.4, '.'); g.r(8, 3, 10, 2, 'y'); g.r(13, 5, 2, 3, 'o'); g.r(16, 5, 2, 2, 'o'); }],
  bones:[24, 9, g => { [0, 8, 16].forEach(x => { g.r(x + 2, 1, 2, 7, 'W'); g.r(x, 0, 2, 2, 'W'); g.r(x + 4, 0, 2, 2, 'W'); g.r(x, 7, 2, 2, 'w'); g.r(x + 4, 7, 2, 2, 'w'); }); }],
  score:[18, 13, g => { g.r(0, 0, 18, 13, 'W'); [2, 4, 6, 9, 11].forEach(y => g.r(2, y, 14, 1, 'w')); [[4, 5], [8, 3], [12, 4], [6, 10], [11, 9]].forEach(([x, y]) => { g.r(x, y, 2, 2, 'k'); g.r(x + 1, y - 2, 1, 2, 'k'); }); }],
  string:[20, 9, g => { g.e(5, 5, 4, 3, 'y'); g.e(5, 5, 2, 1, '.'); g.l(9, 4, 14, 1, 1, 'y'); g.l(14, 1, 19, 6, 1, 'y'); g.r(12, 6, 5, 2, 'B'); }],
  cloth:[18, 8, g => { g.e(8, 5, 8, 3, 'r'); g.l(2, 4, 13, 2, 2, 'R'); g.r(12, 6, 5, 2, 'd'); g.r(6, 5, 2, 2, 'y'); }],
  sign:[22, 12, g => { g.l(3, 11, 9, 3, 2, 'b'); g.r(6, 1, 15, 7, 'L'); g.r(6, 7, 15, 1, 'B'); g.l(9, 2, 17, 6, 1, 'r'); g.l(17, 2, 9, 6, 1, 'r'); g.p(20, 1, '.'); g.p(6, 1, '.'); }],
  // 窩
  wall:[44, 32, g => { g.r(2, 8, 38, 24, 's'); g.r(2, 2, 12, 8, 's'); g.r(28, 5, 12, 5, 's'); for (let y = 8, i = 0; y < 32; y += 6, i++) { g.r(2, y, 38, 1, 'm'); for (let x = 6 + (i % 2) * 5; x < 40; x += 10) g.r(x, y, 1, 6, 'm'); } g.r(3, 3, 9, 1, 'S'); g.r(29, 6, 9, 1, 'S'); g.e(21, 27, 9, 9, 'k'); g.r(5, 30, 6, 2, 'g'); g.r(33, 29, 5, 3, 'g'); }],
  crys:[44, 30, g => { g.e(21, 27, 20, 12, 'm'); g.e(15, 24, 10, 8, 's'); g.l(12, 2, 9, 18, 6, 'c'); g.l(15, 4, 13, 18, 1, 'C'); g.l(24, 0, 24, 16, 7, 'c'); g.l(27, 2, 27, 16, 2, 'C'); g.l(35, 8, 32, 20, 5, 'n'); g.l(36, 10, 34, 20, 1, 'c'); g.e(21, 28, 9, 7, 'k'); }],
  ship:[60, 46, g => { g.r(30, 0, 3, 30, 'b'); g.r(10, 3, 20, 20, 't'); g.r(33, 5, 16, 16, 't'); g.r(12, 5, 2, 15, 'T'); g.r(36, 7, 2, 12, 'T'); g.r(22, 12, 5, 6, '.'); g.r(42, 16, 7, 5, '.'); for (let y = 28; y < 45; y++) { const i = Math.round((y - 28) * .7); g.r(2 + i, y, 56 - i * 2, 1, y < 31 ? 'L' : (y - 31) % 5 === 4 ? 'b' : 'B'); } g.e(29, 38, 7, 6, 'k'); g.r(1, 26, 8, 3, 'B'); g.r(51, 26, 8, 3, 'B'); }],
  cave:[46, 30, g => { g.e(22, 26, 21, 22, 'C'); g.e(28, 28, 15, 17, 'c'); g.e(22, 24, 17, 17, 'C'); g.e(13, 13, 7, 5, 'W'); g.e(24, 30, 13, 15, 'n'); g.e(24, 31, 11, 13, 'k'); [15, 20, 26, 31].forEach((x, i) => g.l(x, 16 + (i % 3 ? 0 : 3), x, 21 + (i % 2) * 2, 2, 'C')); }],
  booth:[34, 40, g => { for (let i = 0; i < 9; i++) g.r(12 - i, i, 10 + i * 2, 1, i % 3 === 2 ? 'v' : 'p'); g.r(4, 9, 26, 31, 'm'); g.r(4, 9, 26, 2, 's'); g.r(4, 11, 3, 29, 's'); g.r(10, 15, 14, 25, 'k'); g.r(26, 14, 3, 5, 'y'); }],
  // 誤會時出來的（臉朝右）
  chick:[32, 31, g => { g.e(4, 12, 4, 6, 'w'); g.e(7, 11, 3, 6, 'W'); g.e(14, 19, 12, 8, 'W'); g.e(23, 13, 5, 7, 'W'); g.e(24, 8, 5, 5, 'W'); g.r(20, 1, 2, 3, 'r'); g.r(23, 0, 2, 4, 'r'); g.r(26, 1, 2, 3, 'r'); g.r(20, 3, 8, 1, 'r'); g.r(29, 7, 3, 2, 'y'); g.r(29, 9, 2, 1, 'o'); g.r(27, 11, 2, 4, 'r'); g.r(25, 6, 2, 3, 'k'); g.e(13, 19, 6, 4, 'w'); g.r(8, 20, 6, 1, 'L'); g.r(10, 22, 7, 1, 'L'); [10, 17].forEach(x => { g.r(x, 26, 2, 4, 'o'); g.r(x - 2, 30, 7, 1, 'o'); }); }],
  bear:[34, 29, g => { g.e(14, 18, 13, 11, 'B'); g.e(17, 21, 7, 7, 'L'); g.e(16, 4, 3, 3, 'B'); g.e(27, 3, 3, 3, 'B'); g.e(22, 9, 8, 7, 'B'); g.e(27, 11, 5, 4, 'L'); g.r(29, 8, 3, 2, 'k'); g.r(22, 7, 2, 2, 'k'); g.r(27, 13, 3, 1, 'b'); g.e(18, 19, 5, 3, 'b'); g.e(8, 27, 6, 2, 'b'); g.e(21, 27, 6, 2, 'b'); }],
  jerb:[22, 16, g => { g.e(9, 10, 7, 5, 'L'); g.e(10, 12, 4, 3, 'W'); g.e(16, 8, 4, 4, 'L'); g.e(13, 3, 2, 3, 'B'); g.e(18, 2, 2, 3, 'B'); g.r(17, 7, 2, 2, 'k'); g.r(20, 9, 1, 1, 'h'); g.l(2, 11, 0, 3, 1, 'B'); g.r(0, 1, 2, 3, 't'); g.r(6, 14, 5, 2, 'B'); g.r(13, 14, 4, 2, 'B'); g.r(17, 11, 4, 3, 's'); }],
  gbug:[16, 13, g => { g.e(5, 8, 4, 4, 'Y'); g.e(4, 9, 2, 2, 'y'); g.e(10, 7, 4, 4, 't'); g.r(11, 5, 2, 2, 'W'); g.r(12, 6, 1, 1, 'k'); g.e(6, 2, 3, 2, 'C'); g.l(13, 3, 15, 1, 1, 't'); }],
  yeti:[42, 18, g => { g.e(18, 11, 17, 7, 'W'); g.e(12, 9, 9, 6, 'W'); g.r(6, 15, 24, 1, 'C'); g.r(12, 11, 8, 1, 'C'); g.e(33, 11, 8, 6, 'W'); g.e(34, 12, 5, 4, 'c'); g.r(31, 11, 3, 1, 'k'); g.r(36, 11, 3, 1, 'k'); g.r(33, 14, 3, 1, 'k'); g.e(24, 15, 6, 2, 'w'); g.l(30, 5, 28, 2, 2, 's'); g.l(38, 5, 40, 2, 2, 's'); }],
  skel:[24, 30, g => { g.e(12, 6, 6, 6, 'W'); g.r(9, 5, 2, 3, 'k'); g.r(14, 5, 2, 3, 'k'); g.r(9, 11, 7, 2, 'w'); g.r(11, 13, 2, 9, 'W'); g.r(7, 14, 10, 1, 'W'); g.r(8, 17, 8, 1, 'W'); g.r(9, 21, 6, 2, 'w'); g.r(8, 23, 2, 6, 'W'); g.r(14, 23, 2, 6, 'W'); g.r(6, 28, 4, 2, 'w'); g.r(14, 28, 4, 2, 'w'); g.e(8, 19, 5, 4, 'B'); g.e(8, 19, 2, 1.5, 'k'); g.l(12, 17, 21, 11, 2, 'b'); g.r(20, 9, 3, 3, 'y'); g.r(6, 15, 2, 4, 'W'); g.l(17, 14, 19, 13, 1, 'W'); }],
  shift:[18, 20, g => { g.r(1, 1, 16, 19, 'W'); g.r(1, 1, 16, 3, 'r'); g.r(8, 0, 2, 3, 'y'); [6, 9, 12, 15].forEach((y, i) => { g.r(3, y, 3, 2, 'n'); g.r(8, y, 6 - i % 2 * 2, 1, 't'); }); }],
  memo:[18, 20, g => { g.r(1, 1, 16, 19, 'L'); g.r(3, 3, 12, 14, 'W'); g.e(9, 9, 4, 4, 't'); g.r(7, 7, 1, 2, 'r'); g.r(10, 7, 1, 2, 'r'); g.l(5, 5, 6, 2, 1, 't'); g.l(12, 5, 13, 2, 1, 't'); g.r(5, 15, 8, 1, 'w'); }] };
const inqSpr = k => { if (SK_ROWS[k]) return skSpr(k); const A = INQ_ART[k]; return A ? inqMk(k, A[0], A[1], A[2], A[3]) : null; };

// ---------- 哪件委託看到什麼 ----------　§F4-查
// t 地上的痕跡、c 三個線索 [圖, 他說的話]、w 窩、o 誤會時出來的、b 牠出的聲音、s 誤會時他說的話、m 真的有強怪時委託人的道謝
const INQ_ITEM = [
  [/草原.*腳印/, { t:'claw', c:[['print3', '三根腳趾……好大！'], ['smash', '木箱被踩扁了……'], ['feather', '好大一根羽毛']], w:'bush', o:'chick', b:'咕咕！', s:'好大一隻雞！', m:'原來有那麼兇的東西，幸好你打倒牠了！' }],
  [/森林.*怪聲/, { t:'paw', c:[['stump', '樹上有抓痕……'], ['jar', '蜂蜜被舔光了'], ['berry', '咕嚕聲就在前面']], w:'bush', o:'bear', b:'咕嚕～', s:'是肚子餓的熊', m:'原來是怪物在叫，還好你去看了！' }],
  [/荒地遺跡/, { t:'tiny', c:[['pot', '罐子被推倒了'], ['bread', '有東西啃過……'], ['bits', '叩、叩……在牆後面']], w:'wall', o:'jerb', b:'叩叩！', s:'是沙鼠在敲牆', m:'敲門的是怪物？還好我沒去開門！' }],
  [/礦坑.*光/, { t:'glow', c:[['lamp', '礦工掉的提燈'], ['dust', '地上的粉會發光'], ['shard', '歌聲就在前面']], w:'crys', o:'gbug', b:'啦～啦♪', s:'會唱歌的蟲！', m:'原來發光的是怪物，還好我沒靠近！' }],
  [/怪船/, { t:'boot', c:[['sail', '黑色的破帆布'], ['plank', '這些釘子是新的'], ['rope', '船裡有敲打聲……']], w:'ship', o:'man', b:'叩！叩！', s:'是旅人在修船', m:'船裡躲著怪物？幸好你去看了！' }],
  [/冰洞/, { t:'big', c:[['printB', '這腳印比我還大'], ['fish', '凍魚被咬了一口'], ['fur', '一撮白毛……']], w:'cave', o:'yeti', b:'呼～呼～', s:'牠在睡午覺……', m:'那麼大的怪物也打得倒，謝謝你！' }],
  [/魔王城.*偵察/, { t:'boot', c:[['torch', '火把剛熄……'], ['helm', '守衛的頭盔'], ['key', '有人掉了鑰匙']], w:'booth', o:'shift', b:'', s:'換班表，記好了' }],
  [/地下室/, { t:'bone', c:[['bones', '骨頭排得好整齊'], ['score', '這是……樂譜？'], ['string', '琴弦斷了一根']], w:'coffin', o:'skel', b:'叮叮咚♪', s:'骷髏在練琴？', m:'樓下真的有怪物？謝謝你下去看！' }],
  [/偵察.*守門/, { t:'big', c:[['sign', '路牌被撞歪了'], ['smash', '木箱被踩扁了……'], ['bits', '守門就在前面，小聲點']], w:'bush', o:'memo', b:'', s:'守門長這樣啊' }]];
const INQ_ELSE = { t:'boot', c:[['cloth', '勾破的布……'], ['smash', '木箱被打破了'], ['rope', '有東西拖過的痕跡']], w:'', o:'', b:'', s:'原來只是一場誤會……' }, INQ_WZ = ['bush', 'bush', 'wall', 'crys', 'wall', 'cave', 'booth'];
const inqK = o => { const n = (o && o.n) || '', r = INQ_ITEM.find(q => q[0].test(n)); return r ? r[1] : INQ_ELSE; };
const inqW = (K, z) => K.w || INQ_WZ[z] || 'bush', inqO = (K, z) => K.o || (SK_CRIT[z] || SK_CRIT[0])[0];
const INQ_HALF = { bush:19, wall:24, crys:24, ship:32, cave:25, booth:19, coffin:13 };
// 真的有強怪：委託人的道謝不說「原來是熊」那種話（event_more.js misThanks）
const inqThanks = (o, T) => scnType(o) === 'probe' && o.lv && o.lv.truth === 'mon' && inqK(o).m ? [inqK(o).m, T[1] || T[0]] : T;

// ---------- 走到、看、看完 ----------
const INQ_T = 1.4, INQ_DUR = { clue:1.1, mon:1.6, none:3.2 };
function inqNest(s, o){ const P = skPs(s, o), p = P[P.length - 1], F = o && o.lv ? stageArr(s, o)[1] : p ? p.x + 40 : s.sx, d = p && F < p.x ? -1 : 1; return { x:F - d * Math.max(0, (INQ_HALF[inqW(inqK(o), s.z)] || 18) - 12), d }; }   // 窩：最裡面；d＝從第 3 個線索看過去的方向
const inqX = (s, h, o, p) => { const P = skPs(s, o), last = p === P[P.length - 1]; return clamp(p.x + (last ? -inqNest(s, o).d * 24 : h.x < p.x ? -17 : 17), s.R[0] + 6, s.R[2] - 6); };   // 站在線索旁邊；最後那個一定站在離窩遠的那側
function inqTick(s, h, o, now, sdt, run){ const L = o.lv; stageLay(s, h, o); const P = L.sp || [], dt = run && G_MUL > 0 ? Math.min(sdt, .17) : 0;
  s.pts = P.map(p => [p.x, skY(s)]); s.found = P.filter(p => p.d).length; s.rum = 0; if (L.done) { s.rv = null; return; }
  if (typeof otMealPh === 'function' && otMealPh(h)) return;
  const at = Math.abs(h.y - (s.sy + 4)) < 12;
  if (s.rv) { if (!dt) return; const r = s.rv, a = r.t, p = P[r.i]; if (!p || Math.abs(h.x - p.x) > 48 || !at) { s.rv = null; return; }   // 人已經不在那裡：最後那個下次重看
    r.t += dt; inqCue(s, h, o, r, a, now); if (r.t >= r.dur) { s.rv = null; if (r.end) inqFin(s, o); } return; }
  const p = P.find(q => !q.d); if (!p) { if (L.duskM && L.duskM !== dk() && at && L.truth === 'mon' && !L.hk) { delete L.duskM; skSay('上次有東西在動……就是那裡'); } if (lvClr(L)) lvEnd(o, true); return; }
  const tg = s.tg; if ((tg && !tg.kt && Math.abs(tg.x - h.x) < scnGap(s) + 18) || Math.abs(h.x - inqX(s, h, o, p)) > 4 || !at) { L.rum = 0; return; }   // 有怪靠過來先打；還沒爬到這層不算到
  L.rum = (L.rum || 0) + dt; s.rum = 1; if (L.rum < INQ_T) return; L.rum = 0; s.rum = 0;
  const i = P.indexOf(p), end = P.every(q => q === p || q.d); s.rv = { i, t:0, end:end ? 1 : 0, dur:end ? (L.truth === 'mon' ? INQ_DUR.mon : INQ_DUR.none) : INQ_DUR.clue };
  if (!end) { p.d = 1; s.found++; L.clue = (L.clue || 0) + 1; } }   // 最後那個演完才算（先算的話，強怪會提早跑出來）
function inqFin(s, o){ const L = o.lv; (L.sp || []).forEach(p => { p.d = 1; }); s.found = (L.sp || []).length; L.clue = 3; if (L.truth !== 'mon' && lvClr(L)) lvEnd(o, true); }
// 剛好收工：當場算看完；有強怪的隔天再打
function inqDusk(s, o){ const r = s.rv; s.rv = null; if (!r || !r.end) return; if (o.lv.truth === 'mon') o.lv.duskM = dk(); inqFin(s, o); }
function inqCue(s, h, o, r, a, now){ const K = inqK(o), L = o.lv, p = L.sp[r.i], y = skY(s), b = r.t, ev = t => (t ? a < t : a <= 0) && b >= t, c = K.c[Math.min(r.i, 2)], sfx = k => { if (typeof SFX === 'function') SFX(k); }; if (!p) return;
  if (ev(0)) { skSay(c[1]); sfx('pick_mat'); }
  if (!r.end) return; const N = inqNest(s, o), w = inqW(K, s.z);
  if (ev(.55)) { sfx('poof'); if (w === 'bush') skBits(N.x, y - 8, SK_BITS.bush, 10, now); else skBits(N.x, y - 4, SK_BITS[w === 'cave' ? 'snow' : 'rubble'], 8, now); }
  if (L.truth === 'mon') { if (ev(1)) skSay(['……那裡有東西在動！', '原來是你在搞鬼！']); return; }
  if (ev(1.35) && K.b) { s.pop2 = { txt:K.b, x:N.x - N.d * 5, y:y - 38, t:now }; } if (ev(1.8)) skSay(K.s); }
// 他的樣子（seekfx.js skCrouch、skFace 叫）
const inqCrouch = (s, now) => !!s.rum && Math.floor(now / 230) % 3 !== 2;
function inqFace(s, h){ if (!(s.rum || s.rv)) return null; if (s.rv && s.rv.end) return inqNest(s, h.mission).d < 0; const P = skPs(s, h.mission), p = s.rv ? P[s.rv.i] : P.find(q => !q.d); return p ? p.x < h.x : null; }

// ---------- 畫 ----------
// 地上的痕跡：一步一步，單雙步上下錯開；k＝每一步的形狀 [x, y, 寬, 高]，朝右
const INQ_STEP = { claw:[19, [[0, 2, 4, 3], [4, 1, 2, 1], [6, 0, 2, 1], [4, 3, 5, 1], [4, 5, 2, 1], [6, 6, 2, 1]]], paw:[13, [[0, 1, 3, 3], [4, 0, 1, 1], [5, 2, 1, 1], [4, 4, 1, 1]]], tiny:[8, [[0, 0, 2, 1], [1, 2, 2, 1]]], boot:[12, [[0, 0, 2, 2], [3, 0, 3, 2]]], big:[18, [[0, 0, 5, 4], [6, 0, 1, 1], [6, 2, 1, 1], [6, 4, 1, 1]]], glow:[10, [[0, 0, 2, 2], [4, 2, 1, 1]]], bone:[14, [[0, 0, 2, 1], [3, 1, 2, 1]]] };
function inqTrail(K, z, a, b, y, now){ const T = INQ_STEP[K.t] || INQ_STEP.boot, d = b < a ? -1 : 1, n = Math.floor((Math.abs(b - a) - 34) / T[0]), al = ctx.globalAlpha;
  for (let i = 0; i < n; i++) { const x = Math.round(a + d * (18 + i * T[0])), yy = y - 5 + (i % 2 ? 0 : 5) - (K.t === 'big' ? 2 : 0);
    if (K.t === 'glow') ctx.globalAlpha = al * (.55 + .45 * Math.sin(now / 260 + i)); ctx.fillStyle = K.t === 'glow' ? '#bfe8ff' : K.t === 'bone' ? '#fbf4e6' : z === 5 ? 'rgba(47,111,176,.55)' : z === 3 || z === 6 ? 'rgba(20,12,24,.6)' : 'rgba(63,38,49,.5)';
    T[1].forEach(([p, q, w, h]) => ctx.fillRect(d > 0 ? x + p : x - p - w, yy + q, w, h)); }
  ctx.globalAlpha = al; }
function inqNestDraw(w, x, y, sh, open, eye, now){ const j = sh ? Math.round(Math.sin(now / 34) * 1.4) : 0; let ex = x, ey = y - 9;
  if (w === 'bush') { const im = haWild('bush'); skPut(im, x + j, y - 9); skPut(im, x - 11 - open * 3 - j, y - 1); skPut(im, x + 11 + open * 3 + j, y - 1, 1); if (!open) skPut(im, x + j, y + 1); ey = y - 13; }
  else if (w === 'coffin') { const im = skSpr('cofB'); skPut(im, x, y + 1); skPut(skSpr('cofL'), x + j + open * 9, y - im.height + 7 - (open ? 0 : 1) + open * 4); ey = y - 7; }
  else { skPut(inqSpr(w), x + (w === 'ship' ? 0 : j), y + 1 + (w === 'ship' && sh ? Math.abs(j) : 0)); ey = y - (w === 'booth' ? 17 : 7); if (w === 'crys') ex = x; }
  if (eye > 0 && Math.floor(now / 90) % 14) { [[-6, 0], [3, 0]].forEach(([a, b]) => { pR2(Math.round(ex) + a - 2, Math.round(ey) + b - 2, 7, 7, '#3f2631'); }); [[-6, 0], [3, 0]].forEach(([a, b]) => { pR2(Math.round(ex) + a, Math.round(ey) + b, 3, 3, '#fff3a0'); pR2(Math.round(ex) + a + 1, Math.round(ey) + b, 1, 3, '#d8443c'); }); } }
function inqOutDraw(k, x, y, d, t, now){   // d＝窩在他的哪一邊：東西臉朝他（-d）
  if (k === 'man') { const q = '#c8a040|6', p = PXP[q] || (PXP[q] = { seed:'px' + q, name:'', sex:'m', age:34, _cloth:'#3f6ea0' }), hit = Math.floor(now / 260) % 3; drawSprite(ctx, p, x, y + 1, false, now, { moving:t < .6, left:d > 0, noEmo:true }); const hx = Math.round(x) - d * 9, hy = Math.round(y) - (hit ? 13 : 8); pR2(hx - 2, hy - 2, 6, 11, '#3f2631'); pR2(hx, hy + 3, 2, 5, '#c98a4a'); pR2(hx - 5, hy - 3, 12, 7, '#3f2631'); pR2(hx - 3, hy - 1, 8, 3, '#dfe8f2'); return; }
  const paper = k === 'shift' || k === 'memo', bob = paper ? 0 : t < .6 ? -Math.abs(Math.sin(t * 16)) * 4 : k === 'yeti' ? 0 : k === 'gbug' ? -8 + Math.sin(now / 240) * 3 : Math.floor(now / 280) % 2 ? -1 : 0;
  if (!paper) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y, k === 'gbug' ? 7 : 13, 3, 0, 0, 7); ctx.fill(); }
  if (k === 'gbug') { const im = inqSpr(k); [[-13, -9], [12, -14]].forEach(([a, b], i) => skPut(im, x + a, y + b + Math.sin(now / 200 + i * 2) * 3, i ? d < 0 : d > 0)); const al = ctx.globalAlpha; ctx.globalAlpha = al * .25; ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.ellipse(x, y - 13, 20, 13, 0, 0, 7); ctx.fill(); ctx.globalAlpha = al; }
  skPut(inqSpr(k), x, y + 1 + bob - (paper ? 12 + 8 * ffOut2(ffK(t, .5)) : 0), !paper && d > 0); }
function inqDraw(s, o, h, now, on){ const K = inqK(o), L = o && o.lv, y = skY(s), P = skPs(s, o), r = on ? s.rv : null, ci = P.findIndex(p => !p.d), n = P.length; if (!n) return; const N = inqNest(s, o), w = inqW(K, s.z);
  P.forEach((p, i) => { if (i && !P[i - 1].d) return; inqTrail(K, s.z, i ? P[i - 1].x : L && L.ax != null ? L.ax : P[0].x - 60, p.x, y, now); });
  const fin = L && (L.clue || 0) >= 3 && ci < 0, e = r && r.end ? r.t : fin ? 9 : -1, mon = L && L.truth === 'mon', out = L && !mon && e > 1.1, k = out ? ffOut2(ffK(e - 1.1, .6)) : 0, ox = N.x - N.d * k * 5, od = () => inqOutDraw(inqO(K, s.z), ox, y + 1, N.d, e - 1.1, now);
  const al = ctx.globalAlpha; if (out && k < .5) { ctx.globalAlpha = al * Math.min(1, k * 4); od(); ctx.globalAlpha = al; }
  inqNestDraw(w, N.x, y, e >= .4 && e < 1.3, e >= 1.1 ? 1 : 0, e >= .5 && e < (mon ? 1.7 : 1.1) ? 1 : 0, now);
  P.forEach((p, i) => { if (i > ci && ci >= 0) return; const c = K.c[Math.min(i, 2)], im = inqSpr(c[0]), cur = on && i === ci && !(r && r.i === i); if (!im) return; p.a0 = i ? clamp((p.a0 || 0) + .05, 0, 1) : 1; ctx.globalAlpha = al * p.a0; skPut(im, p.x, y + 2, N.d < 0); ctx.globalAlpha = al;
    if (cur && Math.floor(now / 420) % 3 === 0) { pR2(Math.round(p.x) + 6, y - 15, 2, 6, '#fff3a0'); pR2(Math.round(p.x) + 4, y - 13, 6, 2, '#fff3a0'); } });
  if (out && k >= .5) od(); }
