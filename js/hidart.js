// §I7-13　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · hidart.js：v20.97 隱藏事件的圖（開發者 12/8 選乙：照地點的背景＋那件事的主角；天氣會動；選完主角換小動作，點一下才關）
// 草圖：桌面 勇者經紀人_截圖/草圖_隱藏事件的圖.png。新畫的東西外框一律兩格粗（spr() 自動加）
// 畫面 120 格寬、高照圖框比例；地面在 72% 高。HSA[id] = { bg, draw(g, W, Hh, now, gy, st, rt) }：st＝-1 問題中、0～2 選了第幾個；rt＝選完過了幾秒
'use strict';
const HA_INK = '#3f2631';
const HA_SPC = {};
function haSpr(k, rows, pal, ol){ if (HA_SPC[k]) return HA_SPC[k]; const w = rows[0].length, h = rows.length, P = 2, c = document.createElement('canvas'); c.width = w + P * 2; c.height = h + P * 2; const g = c.getContext('2d');
  const on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
  g.fillStyle = ol || HA_INK;
  for (let y = -P; y < h + P; y++) for (let x = -P; x < w + P; x++) { if (on(x, y)) continue; let n = false;
    for (let dy = -P; dy <= P && !n; dy++) for (let dx = -P; dx <= P; dx++) if (Math.abs(dx) + Math.abs(dy) <= P + (Math.abs(dx) === P && Math.abs(dy) === P ? -1 : 0) && on(x + dx, y + dy)) { n = true; break; }
    if (n) g.fillRect(x + P, y + P, 1, 1); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(x + P, y + P, 1, 1); } }
  return HA_SPC[k] = c; }
const haR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const haPut = (g, c, x, yb, a, flip) => { if (!c) return; if (a != null) g.globalAlpha = Math.max(0, Math.min(1, a)); const X = Math.round(x - c.width / 2), Y = Math.round(yb - c.height);
  if (flip) { g.save(); g.translate(X + c.width, Y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, X, Y); g.globalAlpha = 1; };
const haRoom = k => { try { return rideCanvas(k, 'room'); } catch (e) { return null; } };
const haWild = k => { try { return rideCanvas(k, 'wild'); } catch (e) { return null; } };
const haHero = (g, x, yb, now, o) => { try { drawSprite(g, H(), x, yb, false, now, Object.assign({ moving:false, noEmo:true }, o || {})); } catch (e) {} };
const haNpc = (g, id, x, yb, now, o) => { const n = typeof npc === 'function' && npc(id); if (n) try { drawSprite(g, n, x, yb, false, now, Object.assign({ moving:false, noEmo:true }, o || {})); } catch (e) {} };
const haDots = (g, x, y, col) => { for (let i = 0; i < 3; i++) { haR(g, x + i * 4 - 1, y - 1, 4, 4, HA_INK); haR(g, x + i * 4, y, 2, 2, col || '#fff'); } };
const haBang = (g, x, y) => { haR(g, x - 2, y - 2, 6, 14, HA_INK); haR(g, x, y, 2, 6, '#f7c94a'); haR(g, x, y + 8, 2, 2, '#f7c94a'); };
const haQues = (g, x, y) => haPut(g, haSpr('q', ['.yyy.', 'y...y', '...y.', '..y..', '.....', '..y..'], { y:'#cfd8ff' }), x, y);
const haHeart = (g, x, y) => haPut(g, haSpr('ht', ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r:'#ff8fa8' }), x, y);
const haNote = (g, x, y) => haPut(g, haSpr('nt', ['..yy', '..y.', '..y.', 'yyy.', 'yyy.'], { y:'#fff6c8' }), x, y);
const haArrow = (g, x, y) => haPut(g, haSpr('ar', ['..y..', '...y.', 'yyyyy', '...y.', '..y..'], { y:'#f7c94a' }), x, y);
const haAnger = (g, x, y) => haPut(g, haSpr('ag', ['r.r', '.r.', 'r.r'], { r:'#ff5a5a' }), x, y);
const haSpark = (g, x, y, now, n, col) => { for (let i = 0; i < (n || 4); i++) { const k = (now / 90 + i * 7) % 14; haR(g, x - 6 + i * 4, y - k, 1, 1, col || '#fff6c8'); } };
const haNotes = (g, x, y, now) => { for (let i = 0; i < 2; i++) { const k = (now / 40 + i * 18) % 36; haNote(g, x + i * 8 + Math.sin(k / 6) * 2, y - k); } };
const haCoins = (g, x, y, now) => { for (let i = 0; i < 4; i++) { const k = (now / 25 + i * 9) % 26; haR(g, x + i * 4 - 1, y - k - 1, 4, 4, HA_INK); haR(g, x + i * 4, y - k, 2, 2, '#f7c94a'); } };
const haFlash = (g, W, Hh, now) => { const k = (now / 900) % 1; if (k < .12) { g.fillStyle = `rgba(255,255,255,${.6 - k * 5})`; g.fillRect(0, 0, W, Hh); } };
// ---- 天空、地面、天氣 ----
function haSky(g, W, gy, cols){ cols.forEach((c, i) => haR(g, 0, Math.round(gy * i / cols.length), W, Math.ceil(gy / cols.length) + 1, c)); }
function haStars(g, W, top, now){ for (let i = 0; i < 22; i++) { const x = (i * 53) % W, y = (i * 29) % Math.max(8, top), on = Math.sin(now / 400 + i * 1.7) > .3; haR(g, x, y, 1, 1, on ? '#fff6c8' : '#6a74a0'); } }
function haMoon(g, x, y){ haPut(g, haSpr('moon', ['..yyyy..', '.yyyyyy.', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..'], { y:'#f4e6a8' }, '#3a3550'), x, y); }
function haSun(g, x, y){ haPut(g, haSpr('sun', ['..yyyy..', '.yyyyyy.', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..'], { y:'#ffe58a' }, '#c98a3a'), x, y); }
function haGround(g, W, Hh, gy, c1, c2, dots){ haR(g, 0, gy, W, Hh - gy, c1); haR(g, 0, gy, W, 2, c2); for (let x = 6; x < W; x += 17) haR(g, x, gy + 6 + (x * 3 % 9), 3, 1, dots || c2); }
function haHills(g, W, gy, c){ haR(g, 0, gy - 9, W, 9, c); for (let x = 0; x < W; x += 16) haR(g, x, gy - 13 + (x * 7 % 5), 11, 5, c); }
function haRain(g, W, Hh, now){ g.fillStyle = 'rgba(200,220,240,.75)'; for (let i = 0; i < 50; i++) { const x = (i * 37 + now / 9) % (W + 20) - 10, y = ((i * 71) + now / 3.2) % (Hh + 10) - 10; g.fillRect(Math.round(x - y * .15), Math.round(y), 1, 4); } }
function haSnow(g, W, Hh, now){ g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const y = ((i * 53) + now / 22) % (Hh + 6) - 3, x = (i * 31 + Math.sin(now / 700 + i) * 4) % W; g.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } }
function haFog(g, W, now, gy){ g.save(); g.globalAlpha = .13; g.fillStyle = '#dfe8ff'; for (let i = 0; i < 5; i++) { const w = 50 + i * 9, x = ((now / (60 + i * 18) + i * 47) % (W + w)) - w, y = gy - 8 + i * 5; g.fillRect(Math.round(x), y, w, 4); g.fillRect(Math.round(x) + 6, y - 2, w - 12, 2); } g.restore(); }
function haHeat(g, W, gy, now){ g.fillStyle = 'rgba(255,240,200,.25)'; for (let i = 0; i < 6; i++) { const y = gy - 6 - i * 5, o = Math.sin(now / 300 + i) * 3; for (let x = 0; x < W; x += 12) g.fillRect(Math.round(x + o), y + (x / 12 % 2), 6, 1); } }
function haDust(g, W, Hh, now, col){ g.fillStyle = col || 'rgba(255,230,160,.6)'; for (let i = 0; i < 12; i++) { const x = (i * 29 + now / 40) % W, y = (i * 17 + Math.sin(now / 900 + i) * 6) % (Hh * .7); g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
function haClouds(g, W, now, col){ for (let i = 0; i < 4; i++) { const x = ((i * 41 + now / 900) % (W + 50)) - 25; haR(g, x, 6 + i * 7, 28, 5, col); haR(g, x + 5, 3 + i * 7, 16, 3, col); } }
// 室內：木牆／石牆＋地板
function haWall(g, W, gy, c1, c2, step){ haR(g, 0, 0, W, gy, c1); for (let x = 0; x < W; x += step || 9) haR(g, x, 0, 1, gy, c2); }
function haBricks(g, W, gy, c1, c2){ haR(g, 0, 0, W, gy, c1); for (let r = 0, y = 0; y < gy; r++, y += 7) { haR(g, 0, y, W, 1, c2); for (let x = (r % 2) * 7; x < W; x += 14) haR(g, x, y, 1, 7, c2); } }
function haFloor(g, W, Hh, gy, c1, c2){ haR(g, 0, gy, W, Hh - gy, c1); haR(g, 0, gy, W, 1, HA_INK); for (let y = gy + 6; y < Hh; y += 7) haR(g, 0, y, W, 1, c2); }
// ---- 新畫的東西 ----
const HA_P = {
  ghost:['...hhhhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.', '...ssssss...', '...seesse...', '...ssssss...', '...wwwwww...', '....wwww....', '..bbbbbbbb..', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '..bbbbbbbb..', '..bb.bb.bb..', '...b..b..b..'],
  stone:['..gggggg..', '.gggggggg.', 'gggggggggg', 'gggllggggg', 'ggggllgggg', 'gggggggggg', 'gggggggggg', 'gggggggggg', 'gggggggggg', 'dddddddddd'],
  bigstone:['..gggggggg..', '.gggggggggg.', 'gggggggggggg', 'gggggggggggg', 'gggggggggggg', 'gggggggggggg', 'ggggggglgggg', 'gggggglggggg', 'gggggggggggg', 'gggggggggggg', 'dddddddddddd'],
  cross:['..gg..', '..gg..', 'gggggg', 'gggggg', '..gg..', '..gg..', '..gg..', 'dddddd'],
  chest:['.oooooooooo.', 'oaaaaaaaaaao', 'oaaaaaaaaaao', 'yyyyyyyyyyyy', 'oaaaayyaaaao', 'oaaaayyaaaao', 'oaaaaaaaaaao', 'oooooooooooo'],
  fish:['.......ooo..........', '....ooooooooo....t..', '..ooooooooooooo.ttt.', '.oeooooooooooooottt.', '.ooooooooooooooottt.', '..ooooooooooooo.ttt.', '....ooooooooo....t..', '.......ooo..........'],
  house:['.........cc...........', '.........cc...........', '....rrrrrrrrrrrrr.....', '...rrrrrrrrrrrrrrr....', '..rrrrrrrrrrrrrrrrr...', '.rrrrrrrrrrrrrrrrrrr..', '...wwwwwwwwwwwwwww....', '...wwwwwwwwwwwwwwww...', '...wwyywwwwwwddddww...', '...wwyywwwwwwddddww...', '....wwwwwwwwwddddww...', '....wwwwwwwwwddddww...', '....wwwwwwwwwddddw....', '....wwwwwwwwwddddw....'],
  city:['....t.........t.........t....', '...ttt.......ttt.......ttt...', '...ttt.......ttt.......ttt...', '...ttt..www..ttt..www..ttt...', 'wwwttwwwwwwwwttwwwwwwwwtttwww', 'wwwwwwwwwwwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwdddddwwwwwwwwwwww', 'wwwwwwwwwwwwdddddwwwwwwwwwwww', 'wwwwwwwwwwwwdddddwwwwwwwwwwww'],
  paper:['wwwwww', 'wllllw', 'wwwwww', 'wllllw', 'wwwwww'],
  map:['yyyyyyyyyy', 'yyllyyyyyy', 'yyyyllyyyy', 'yyyyyyllry', 'yyyyyyyrry', 'yyyyyyyyyy'],
  poster:['pppppp', 'pffffp', 'pffffp', 'pbbbbp', 'pbbbbp', 'pppppp'],
  letter:['wwwwwwww', 'wlwwwwlw', 'wwllllww', 'wwwrrwww', 'wwwwwwww'],
  board:['oooooooooooooooooooooooo', 'owwwwwbbbbbbbbwwwwwwbbbo', 'owllwwbllllllbwllwwbllbo', 'owwwwwbbbbbbbbwwwwwwbbbo', 'owllwwbbbbbbbbwllwwbbbbo', 'owwwwwwwwwwwwwwwwwwwwwwo', 'owwwwbbbbbbwwwwwwwyyyyyo', 'owllwbllllbwwwllwwyllyyo', 'owwwwbbbbbbwwwwwwwyyyyyo', 'oooooooooooooooooooooooo', '...oo..............oo...', '...oo..............oo...', '...oo..............oo...'],
  dog:['........ee', '.......eee', 'kkkkkkkkk.', 'kkkkkkkkk.', 'kkkkkkkkk.', '.k.k..k.k.', '.k.k..k.k.'],
  bell:['....yyyy....', '...yyyyyy...', '..yyyyyyyy..', '..yyyyyyyy..', '..yyyyyyyy..', '.yyyyyyyyyy.', 'yyyyyyyyyyyy', 'dddddddddddd', '.....dd.....'],
  nest:['.b.bbbbbb.b.', 'bbbbbbbbbbbb', '.bbbbbbbbbb.'],
  bird:['.yy.', 'yyyo', '.yy.'],
  bluestone:['..bbb..', '.bbbbb.', 'bbbwbbb', 'bbbbbbb', '.bbbbb.'],
  snowman:['...dddddd...', '...dddddd...', '..dddddddd..', '...wwwwww...', '..wwewweww..', '..wwwwoooww.', '...wwwwww...', 'ss.wwwwwwww.', '.sswwwwwwwww', '..wwwwwwwwww', '..wwwwwwwwww', '...wwwwwwww.', '..wwwwwwwwww', '.wwwwwwwwwww', '.wwwwwwwwwww', '.wwwwwwwwwww', '..wwwwwwwww.'],
  snowsmall:['..wwww..', '.wewwew.', '.wwoowww', '..wwww..', '.wwwwww.', 'wwwwwwww', 'wwwwwwww', '.wwwwww.'],
  golem:['..gggggg..', '.gggggggg.', 'ggyggggygg', 'gggggggggg', 'gggglggggg', '.gggggggg.', 'gg.gggg.gg', 'gg.gggg.gg', '...g..g...'],
  cart:['oooooooooooooooo', 'oaaaaaaaaaaaaaao', 'oaaaaaaaaaaaaaao', 'oaaaaaaaaaaaaaao', '.oooooooooooooo.', '..kk........kk..', '..kk........kk..'],
  gem:['.c.', 'ccc', '.c.'],
  sword:['.c.', 'ccc', 'ccc', 'cbc', 'ccc', 'ccc', 'cbc', 'ccc', 'ccc', '.h.', 'hhh', '.h.'],
  dice:['www', 'wdw', 'www'],
  table:['oooooooooooooooooo', 'aaaaaaaaaaaaaaaaaa', '.o..............o.', '.o..............o.', '.o..............o.'],
  fountain:['...........ww...........', '..........wwww..........', '...........ss...........', '.........ssssss.........', '...........ss...........', '...........ss...........', 'ssssssssssssssssssssssss', 'sbbbbbbbbbbbbbbbbbbbbbbs', 'sbbbbbbbbbbbbbbbbbbbbbbs', 'ssssssssssssssssssssssss', '.ssssssssssssssssssssss.'],
  axe:['..ss', '.sss', 'oss.', 'o...', 'o...'],
  log:['oooooooo', 'oaaaaaao', 'oaaaaaao', 'oooooooo'],
  bottle:['.c.', '.c.', 'ggg', 'ggg', 'ggg'],
  bag:['.oo.', 'oyyo', 'yyyy', 'yyyy', '.yy.'],
  ladder:['o..o', 'oooo', 'o..o', 'o..o', 'oooo', 'o..o', 'o..o', 'oooo', 'o..o'],
  lamp:['.dd.', 'dyyd', 'dyyd', '.dd.'],
  sketch:['wwwwwww', 'wllwwww', 'wwlllww', 'wwwwlww', 'wwwwwww'],
  mug:['wwww.', 'yyyyo', 'yyyy.', 'yyyy.'],
};
const HA_C = {
  ghost:{ h:'#8fa6c8', s:'#d8e4f4', e:'#3a4a6a', w:'#f4f8ff', b:'#a9bedc' }, stone:{ g:'#8a8f9c', l:'#5f6470', d:'#5f6470' },
  chest:{ o:'#8a5a3c', a:'#c27a46', y:'#f7c94a' }, fish:{ o:'#f2b83a', e:'#3f2631', t:'#e08a2a' },
  house:{ c:'#6a5a50', r:'#8a3a2a', w:'#b0845a', y:'#ffd87a', d:'#6a4a30' }, city:{ t:'#f4f0e6', w:'#e6e0d0', d:'#c8bfa8' },
  paper:{ w:'#f4ecd0', l:'#a89878' }, map:{ y:'#e8d49a', l:'#a8885a', r:'#d03a3a' }, poster:{ p:'#e8d8b8', f:'#d8a878', b:'#4a6aa8' },
  letter:{ w:'#f4ecd0', l:'#a89878', r:'#d04a5a' }, board:{ o:'#7a5236', w:'#a87a52', b:'#f4ecd0', l:'#a89878', y:'#e0c070' },
  dog:{ k:'#6a6888', e:'#6a6888' }, bell:{ y:'#e8b84a', d:'#9a6a2a' }, nest:{ b:'#8a6a3a' }, bird:{ y:'#ffd84a', o:'#f08a2a' },
  bluestone:{ b:'#5ab8ff', w:'#e8f8ff' }, snowman:{ d:'#7a8a9a', w:'#f8fbff', e:'#3f2631', o:'#f08a2a', s:'#7a5236' },
  golem:{ g:'#8a8478', y:'#7af0ff', l:'#5a5448' }, cart:{ o:'#5a4a3a', a:'#8a6a4a', k:'#3a3a3a' }, gem:{ c:'#7af0ff' },
  sword:{ c:'#d8c8a8', b:'#a8987a', h:'#7a5236' }, dice:{ w:'#f8f4e8', d:'#3f2631' }, table:{ o:'#6a4a30', a:'#9a6a44' },
  fountain:{ w:'#a8d8f8', s:'#b8b0a8', b:'#6aa8d8' }, axe:{ s:'#c8d0d8', o:'#7a5236' }, log:{ o:'#7a5236', a:'#c89a62' },
  bottle:{ c:'#a87a52', g:'#7ad87a' }, bag:{ o:'#7a5236', y:'#c8a050' }, ladder:{ o:'#9a6a44' }, lamp:{ d:'#5a4a3a', y:'#ffd87a' },
  sketch:{ w:'#f8f4e8', l:'#3f2631' }, mug:{ w:'#fff', y:'#e8b84a', o:'#9a6a44' },
};
const haP = (k, a) => haSpr(k + (a || ''), HA_P[k], HA_C[k] || HA_C[a]);
// 背景（照地點）
const HA_BG = {
  grave(g, W, Hh, now){ const gy = Math.round(Hh * .72); haSky(g, W, gy, ['#141a33', '#18203d', '#1d2748', '#243055']); haStars(g, W, gy * .7, now); haMoon(g, W / 2 + 14, 34);
    haHills(g, W, gy, '#1f3a34'); haGround(g, W, Hh, gy, '#2e4a32', '#3c5c3c'); haPut(g, haP('cross', 'stone'), 10, gy + 2); haPut(g, haSpr('stone', HA_P.stone, HA_C.stone), 52, gy + 4); haPut(g, haSpr('cross', HA_P.cross, HA_C.stone), W - 8, gy + 3); return gy; },
  plainRain(g, W, Hh, now){ const gy = Math.round(Hh * .72); haSky(g, W, gy, ['#5d6b80', '#66768a', '#708194', '#7a8b9c']); haClouds(g, W, now, '#8d99a8'); haHills(g, W, gy, '#4f7a46'); haGround(g, W, Hh, gy, '#5f9a4e', '#78b562');
    for (let i = 0; i < 6; i++) { const px = (i * 37 + 9) % W, py = gy + 8 + (i * 13 % Math.max(1, Hh - gy - 12)), r = ((now / 140 + i * 3) % 8); if (r < 4) haR(g, px - r, py, r * 2 + 1, 1, '#b8d4e8'); } return gy; },
  arena(g, W, Hh, now){ const gy = Math.round(Hh * .72); haSky(g, W, gy, ['#f4a868', '#f6b878', '#f8c888', '#fad8a0']); haSun(g, 22, 30); haBricks(g, W, 0, '#a89078', '#7a6656');
    haR(g, 0, gy - 22, W, 22, '#a89078'); for (let r = 0, y = gy - 22; y < gy; r++, y += 6) { haR(g, 0, y, W, 1, '#7a6656'); for (let x = (r % 2) * 8; x < W; x += 16) haR(g, x, y, 1, 6, '#7a6656'); }
    haR(g, 0, gy - 24, W, 2, HA_INK); haGround(g, W, Hh, gy, '#d8b878', '#e8cc90', '#c8a868'); haPut(g, haRoom('dummy'), W - 14, gy + 2); return gy; },
  tavern(g, W, Hh, now){ const gy = Math.round(Hh * .72), bg = haRoom('bg_tavern');
    if (bg) { const s = W / bg.width, bh = bg.height * s, by = Math.round(gy + 4 - bh); g.drawImage(bg, 0, by, W, bh); if (by > 0) g.drawImage(bg, 0, 0, bg.width, 1, 0, 0, W, by + 1); }
    haFloor(g, W, Hh, gy + 4, '#8a5a3c', '#6a4430'); g.fillStyle = 'rgba(255,190,100,.08)'; g.fillRect(0, 0, W, Hh); return gy + 4; },
  pond(g, W, Hh, now, night){ const gy = Math.round(Hh * .72);
    haSky(g, W, gy, night ? ['#141a33', '#18203d', '#1d2748', '#243055'] : ['#8fd0f0', '#a0d8f2', '#b4e0f4', '#c8e8f6']); if (night) haStars(g, W, gy * .8, now); else { haSun(g, W - 30, 36); haClouds(g, W, now, '#eef8ff'); }
    haHills(g, W, gy, night ? '#1f3a34' : '#5a9a4e'); haGround(g, W, Hh, gy, night ? '#2e4a32' : '#6aaa52', night ? '#3c5c3c' : '#84c066');
    const wx = Math.round(W * .62); haR(g, wx, gy + 3, W - wx, Hh - gy - 3, night ? '#2a4a7a' : '#4a9ad0'); haR(g, wx - 2, gy + 3, 2, Hh - gy - 3, HA_INK);
    for (let i = 0; i < 5; i++) { const x = wx + 4 + ((i * 17 + now / 120) % (W - wx - 8)), y = gy + 8 + i * 4; haR(g, x, y, 5, 1, night ? '#4a6aa0' : '#8ac8ec'); }
    for (const x of [wx - 6, wx - 1]) { haR(g, x, gy - 8, 1, 10, '#3a6a2a'); haR(g, x - 1, gy - 10, 3, 3, '#7a5236'); } return gy; },
  forest(g, W, Hh, now){ const gy = Math.round(Hh * .72); haSky(g, W, gy, ['#e8a868', '#f0b878', '#a8c878', '#6a9a58']); const tr = haWild('tree');
    for (let x = -4; x < W; x += 13) haPut(g, tr, x, gy - 4 + (x * 7 % 4), .55); haGround(g, W, Hh, gy, '#4a7a3a', '#5e9048'); for (const x of [6, 30, 112]) haPut(g, tr, x, gy + 2); return gy; },
  desert(g, W, Hh, now){ const gy = Math.round(Hh * .72); haSky(g, W, gy, ['#7ab8e8', '#a0c8e8', '#e8d8b0', '#f0d8a0']); haSun(g, W / 2 + 10, 36);
    haR(g, 0, gy - 6, W, 6, '#d8a868'); for (let x = 0; x < W; x += 22) haR(g, x, gy - 9 + (x % 3), 14, 3, '#d8a868'); haGround(g, W, Hh, gy, '#e8c078', '#f0d090', '#c89858');
    haPut(g, haWild('cactus'), 12, gy + 2); haPut(g, haWild('rock'), W - 10, gy + 3); haPut(g, haWild('skull'), 48, gy + 6); return gy; },
  shack(g, W, Hh, now){ const gy = Math.round(Hh * .72); haWall(g, W, gy, '#9a6a44', '#7a5236', 8);
    for (const [x, y] of [[14, 14], [36, 10], [86, 12], [104, 20]]) haPut(g, haSpr('poster', HA_P.poster, HA_C.poster), x, y + 8);
    haR(g, 56, 8, 22, 14, '#c8e8f6'); haR(g, 56, 8, 22, 14, 'rgba(255,255,255,.2)'); haR(g, 54, 6, 26, 2, HA_INK); haR(g, 54, 22, 26, 2, HA_INK); haR(g, 54, 6, 2, 18, HA_INK); haR(g, 78, 6, 2, 18, HA_INK); haR(g, 66, 8, 1, 14, HA_INK);
    haFloor(g, W, Hh, gy, '#7a5236', '#5e3e28'); haDust(g, W, Hh, now, 'rgba(255,240,200,.5)'); return gy; },
  plaza(g, W, Hh, now, snow){ const gy = Math.round(Hh * .72);
    haSky(g, W, gy, snow ? ['#a8b8c8', '#b4c2d0', '#c0ccd8', '#ccd6e0'] : ['#9ad8f4', '#aee0f6', '#c2e8f8', '#d6f0fa']); if (!snow) haClouds(g, W, now, '#ffffff');
    haR(g, 0, gy - 16, W, 16, snow ? '#d8dde6' : '#c8b898'); for (let x = 4; x < W; x += 30) { haR(g, x, gy - 26, 18, 12, snow ? '#e8ecf2' : '#d8a878'); haR(g, x - 2, gy - 30, 22, 5, snow ? '#ffffff' : '#a84a3a'); haR(g, x + 7, gy - 22, 4, 8, '#6a4a30'); }
    haGround(g, W, Hh, gy, snow ? '#eef2f8' : '#c8b890', snow ? '#ffffff' : '#d8c8a0', snow ? '#d8e0ea' : '#b8a880');
    haPut(g, haSpr('fountain', HA_P.fountain, HA_C.fountain), W / 2 + 26, gy + 3); const t = Math.floor(now / 200) % 2; haR(g, W / 2 + 22 + t, gy - 22, 1, 3, '#e8f8ff'); haR(g, W / 2 + 29 - t, gy - 21, 1, 3, '#e8f8ff');
    try { haPut(g, isoCanvas('p_bench', 'day'), 12, gy + 2); haPut(g, isoCanvas('p_lamp', 'day'), W - 8, gy + 2); } catch (e) {} return gy; },
  guild(g, W, Hh, now){ const gy = Math.round(Hh * .72); haWall(g, W, gy, '#b08458', '#8a6440', 10); haR(g, 0, gy - 10, W, 10, '#8a6440');
    haR(g, 6, 8, 18, 16, '#f0a860'); haR(g, 4, 6, 22, 2, HA_INK); haR(g, 4, 24, 22, 2, HA_INK); haR(g, 4, 6, 2, 20, HA_INK); haR(g, 24, 6, 2, 20, HA_INK); haR(g, 14, 8, 1, 16, HA_INK);
    haPut(g, haSpr('board', HA_P.board, HA_C.board), 74, gy + 1); g.fillStyle = 'rgba(255,170,90,.12)'; g.fillRect(0, 0, W, Hh); haFloor(g, W, Hh, gy, '#7a5236', '#5e3e28'); return gy; },
  tower(g, W, Hh, now){ const gy = Math.round(Hh * .72); haBricks(g, W, gy, '#9a9aa8', '#76768a');
    haR(g, 8, 10, 22, 26, '#a8b8c8'); haSnow(g, 30, 36, now); haR(g, 6, 8, 26, 2, HA_INK); haR(g, 6, 36, 26, 2, HA_INK); haR(g, 6, 8, 2, 30, HA_INK); haR(g, 30, 8, 2, 30, HA_INK);
    haR(g, 0, 4, W, 3, '#6a4a30'); haR(g, 0, 4, W, 1, HA_INK); haFloor(g, W, Hh, gy, '#8a8a96', '#6a6a78'); haPut(g, haSpr('ladder', HA_P.ladder, HA_C.ladder), W - 10, gy + 1); return gy; },
  mine(g, W, Hh, now){ const gy = Math.round(Hh * .72); haR(g, 0, 0, W, gy, '#2a2228'); for (let i = 0; i < 26; i++) haR(g, (i * 37) % W, (i * 23) % gy, 4 + i % 5, 3, '#3a3036');
    for (const x of [16, 104]) { haR(g, x - 2, 0, 5, gy, '#6a4a30'); haR(g, x - 2, 0, 1, gy, HA_INK); } haR(g, 0, 6, W, 4, '#6a4a30'); haR(g, 0, 10, W, 1, HA_INK);
    haPut(g, haSpr('lamp', HA_P.lamp, HA_C.lamp), 16, 26); g.fillStyle = 'rgba(255,210,120,.10)'; g.beginPath(); g.arc(16, 22, 18 + Math.sin(now / 200), 0, 7); g.fill();
    haGround(g, W, Hh, gy, '#3a3036', '#4a4046'); haR(g, 0, gy + 4, W, 1, '#8a8a8a'); haR(g, 0, gy + 9, W, 1, '#8a8a8a'); for (let x = 2; x < W; x += 7) haR(g, x, gy + 3, 2, 8, '#5a4030'); return gy; },
};
// 每一件：背景＋主角＋問題中／選完（0、1、2）的樣子
const HSA = {
  grave:{ bg:'grave', draw(g, W, Hh, now, gy, st, rt){ const sx = 84, bob = Math.round(Math.sin(now / 500) * 1.5), gh = haSpr('ghost', HA_P.ghost, HA_C.ghost, '#4a5a8a');
    haPut(g, haSpr('bigstone', HA_P.bigstone, HA_C.stone), sx + 17, gy + 3);
    if (st < 0) { haPut(g, gh, sx, gy - 1 + bob, .78); haDots(g, sx - 4, gy - 26 + bob, '#cfd8ff'); haHero(g, 30, gy + 1, now); }
    if (st === 0) { haPut(g, gh, sx, gy - 1 + bob, .85); haHero(g, sx - 20, gy + 1, now); haHeart(g, sx + 10, gy - 18 + bob); }
    if (st === 1) { haPut(g, gh, sx, gy - 1 + bob - Math.min(14, rt * 4), .8 - Math.min(.6, rt * .15)); haSpark(g, sx, gy - 12, now, 5); haHero(g, 30, gy + 1, now); haNpc(g, 'priest', 52, gy + 1, now); }
    if (st === 2) { haPut(g, gh, sx, gy - 1 + bob, .78); haQues(g, sx, gy - 20 + bob); haHero(g, 30 - Math.min(50, rt * 30), gy + 1, now, { moving:true, left:true }); }
    haFog(g, W, now, gy); } },
  slime:{ bg:'plainRain', draw(g, W, Hh, now, gy, st, rt){ const hop = Math.abs(Math.sin(now / 260)) * 3, sc = monCanvas('z0a', 'n', 0);
    if (st < 0) { haHero(g, 36, gy + 1, now); g.drawImage(sc, 70, Math.round(gy - 16 - hop)); haBang(g, 77, gy - 34 - Math.round(hop)); }
    if (st === 0) { haPut(g, haSpr('chest', HA_P.chest, HA_C.chest), 100, gy + 2); haSpark(g, 100, gy - 12, now); g.drawImage(sc, 70, Math.round(gy - 16 - hop)); haHero(g, 50, gy + 1, now, { moving:true }); haArrow(g, 90, gy - 22); }
    if (st === 1) { haHero(g, 40, gy + 1, now); g.drawImage(monCanvas('z0a', 'down', 0), 70, gy - 16); haDots(g, 74, gy - 16, '#dfe8ff'); }
    if (st === 2) { haHero(g, 56, gy + 1, now); const y = gy - 27 - Math.round(hop * 1.5); g.drawImage(sc, 48, y); haHeart(g, 72, y + 2); }
    haRain(g, W, Hh, now); } },
  oldsword:{ bg:'arena', draw(g, W, Hh, now, gy, st, rt){ const sw = haSpr('sword', HA_P.sword, HA_C.sword);
    if (st < 0) { haHero(g, 36, gy + 1, now); haNpc(g, 'chen', 74, gy + 1, now, { left:true }); haPut(g, sw, 64, gy - 2); }
    if (st === 0) { haHero(g, 50, gy + 1, now); haNpc(g, 'chen', 72, gy + 1, now, { left:true }); haPut(g, sw, 61, gy - 12); haSpark(g, 61, gy - 26, now, 3); }
    if (st === 1) { haHero(g, 40, gy + 1, now, { moving:Math.floor(now / 300) % 2 === 0 }); haNpc(g, 'chen', 76, gy + 1, now, { left:true }); haSpark(g, 52, gy - 10, now, 4, '#ffffff'); haNote(g, 76, gy - 22); }
    if (st === 2) { haHero(g, 36, gy + 1, now); haNpc(g, 'chen', 76 + Math.min(30, rt * 12), gy + 1, now, { moving:rt < 2.5 }); haPut(g, sw, 64 + Math.min(30, rt * 12), gy - 2); haDots(g, 70 + Math.min(30, rt * 12), gy - 26, '#fff'); }
    haDust(g, W, Hh, now); } },
  gamble:{ bg:'tavern', draw(g, W, Hh, now, gy, st, rt){ const tb = haSpr('table', HA_P.table, HA_C.table), d = haSpr('dice', HA_P.dice, HA_C.dice), man = haRoom('patron');
    haPut(g, tb, 62, gy + 1); haPut(g, haRoom('hood'), 84, gy - 12);
    if (st < 0) { haHero(g, 38, gy + 1, now); haPut(g, man, 84, gy + 1, 1, true); haPut(g, d, 58, gy - 7); haPut(g, d, 64, gy - 7); }
    if (st === 0) { haHero(g, 38, gy + 1, now); haPut(g, man, 84, gy + 1, 1, true); const r = Math.floor(now / 120) % 3; haPut(g, d, 58, gy - 7 - (rt < 1.5 ? r * 2 : 0)); haPut(g, d, 64, gy - 7 - (rt < 1.5 ? (2 - r) * 2 : 0)); if (rt > 1.5) haCoins(g, 58, gy - 12, now); }
    if (st === 1) { haHero(g, 38 - Math.min(40, rt * 20), gy + 1, now, { moving:rt < 2, left:true }); haPut(g, haSpr('mug', HA_P.mug, HA_C.mug), 50, gy - 7); haPut(g, man, 84, gy + 1, 1, true); haDots(g, 80, gy - 24, '#fff'); }
    if (st === 2) { haHero(g, 50, gy + 1, now); haPut(g, man, 84, gy + 1, 1, true); haPut(g, d, 62, gy - 12); haBang(g, 61, gy - 30); for (let i = 0; i < 2; i++) haR(g, 92 + i * 3, gy - 14 + ((now / 60 + i * 5) % 8), 1, 2, '#8ac8ff'); } } },
  fishking:{ bg:'pond', draw(g, W, Hh, now, gy, st, rt){ const f = haSpr('fish', HA_P.fish, HA_C.fish), fl = Math.floor(now / 250) % 2;
    if (st < 0) { haHero(g, 30, gy + 1, now); haPut(g, f, 56, gy + 2 - fl); haAnger(g, 48, gy - 14); }
    if (st === 0) { haHero(g, 40, gy + 1, now); const k = Math.min(1, rt / 1.2), x = 56 + k * 34, y = gy - Math.sin(k * Math.PI) * 22; if (k < 1) haPut(g, f, x, y); else { const r = (now / 90) % 10; haR(g, 92 - r, gy + 10, r * 2, 1, '#e8f8ff'); haHeart(g, 92, gy - 4); } }
    if (st === 1) { haHero(g, 30, gy + 1, now); haPut(g, haSpr('bag', HA_P.bag, HA_C.bag), 52, gy + 1); haCoins(g, 48, gy - 8, now); }
    if (st === 2) { haHero(g, 40, gy + 1, now); haPut(g, f, 40, gy - 18 - fl); haNotes(g, 54, gy - 14, now); } } },
  witch:{ bg:'forest', draw(g, W, Hh, now, gy, st, rt){ const hs = haSpr('house', HA_P.house, HA_C.house), wi = haRoom('hooded');
    haPut(g, hs, 88, gy + 1); for (let i = 0; i < 3; i++) { const k = (now / 60 + i * 12) % 36; haR(g, 84 + Math.sin(k / 5) * 2, gy - 34 - k, 3, 3, `rgba(230,230,230,${.6 - k / 70})`); }
    if (st < 0) { haHero(g, 36, gy + 1, now); haPut(g, wi, 66, gy + 1, 1, true); haQues(g, 66, gy - 18); }
    if (st === 0) { haHero(g, 44, gy + 1, now); haPut(g, wi, 66, gy + 1, 1, true); if (rt < 1.5) haQues(g, 44, gy - 20); else { haPut(g, haSpr('bottle', HA_P.bottle, HA_C.bottle), 44, gy - 20); haSpark(g, 44, gy - 26, now); } }
    if (st === 1) { haPut(g, wi, 66, gy + 1, 1, true); haPut(g, haSpr('log', HA_P.log, HA_C.log), 36, gy + 2); const up = Math.floor(now / 300) % 2; haHero(g, 26, gy + 1, now); haPut(g, haSpr('axe', HA_P.axe, HA_C.axe), 34, gy - (up ? 14 : 6)); if (!up) for (let i = 0; i < 3; i++) haR(g, 38 + i * 3, gy - 4 - i * 2, 2, 1, '#c89a62'); }
    if (st === 2) { haHero(g, 36 - Math.min(50, rt * 25), gy + 1, now, { moving:rt < 2, left:true }); haPut(g, wi, 66, gy + 1, 1, true); haDots(g, 62, gy - 22, '#fff'); } } },
  mirage:{ bg:'desert', draw(g, W, Hh, now, gy, st, rt){ const c = haSpr('city', HA_P.city, HA_C.city, '#c8bfa8'), sh = Math.sin(now / 350) * 1.5;
    const a = st === 0 ? Math.min(1, .45 + rt * .2) : st === 2 ? Math.max(0, .45 - rt * .2) : .45 + Math.sin(now / 500) * .1; haPut(g, c, 84 + sh, gy - 6, a);
    if (st < 0) haHero(g, 34, gy + 1, now);
    if (st === 0) { haHero(g, 34 + Math.min(44, rt * 16), gy + 1, now, { moving:rt < 2.7 }); haSpark(g, 84, gy - 20, now, 5); }
    if (st === 1) { haHero(g, 34, gy + 1, now); haPut(g, haSpr('sketch', HA_P.sketch, HA_C.sketch), 46, gy - 8); }
    if (st === 2) { haHero(g, 34, gy + 1, now); haPut(g, haRoom('flask'), 44, gy - 2); haDots(g, 30, gy - 26, '#fff'); }
    haHeat(g, W, gy, now); } },
  base:{ bg:'shack', draw(g, W, Hh, now, gy, st, rt){ const mp = haSpr('map', HA_P.map, HA_C.map);
    if (st < 0) { haHero(g, 34, gy + 1, now); haNpc(g, 'fan', 58, gy + 1, now, { left:true }); haPut(g, mp, 84, gy - 2); }
    if (st === 0) { haPut(g, mp, 46, gy - 22); haSpark(g, 46, gy - 30, now); haHero(g, 34 + Math.min(40, rt * 18), gy + 1, now, { moving:rt < 2.2 }); haNpc(g, 'fan', 52 + Math.min(40, rt * 18), gy + 1, now, { moving:rt < 2.2 }); }
    if (st === 1) { haHero(g, 40, gy + 1, now); haNpc(g, 'fan', 58, gy + 1, now, { left:true }); haHeart(g, 58, gy - 20); haPut(g, mp, 84, gy - 2); }
    if (st === 2) { haHero(g, 34, gy + 1, now); haNpc(g, 'fan', 62, gy + 1, now); haDots(g, 58, gy - 24, '#cfd8ff'); haR(g, 63, gy - 10 + (now / 80 % 6), 1, 2, '#8ac8ff'); } } },
  letter:{ bg:'plaza', draw(g, W, Hh, now, gy, st, rt){ const lt = haSpr('letter', HA_P.letter, HA_C.letter);
    if (st < 0) { haHero(g, 40, gy + 1, now); haPut(g, lt, 58, gy + 4); haSpark(g, 58, gy - 4, now, 3); }
    if (st === 0) { haHero(g, 36, gy + 1, now); haNpc(g, 'mayor', 60, gy + 1, now, { left:true }); haPut(g, lt, 52, gy - 8); haHeart(g, 62, gy - 22); }
    if (st === 1) { haHero(g, 36, gy + 1, now); haNpc(g, 'priest', 60, gy + 1, now, { left:true }); haPut(g, lt, 52, gy - 8); haHeart(g, 62, gy - 22); haHeart(g, 70, gy - 30 - (now / 80 % 6)); }
    if (st === 2) { haHero(g, 36, gy + 1, now); haNpc(g, 'reporter', 60, gy + 1, now, { left:true }); haPut(g, lt, 52, gy - 8); haFlash(g, W, Hh, now); haBang(g, 61, gy - 30); } } },
  ghostjob:{ bg:'guild', draw(g, W, Hh, now, gy, st, rt){ const p = haSpr('paper', HA_P.paper, HA_C.paper), dg = haSpr('dog', HA_P.dog, HA_C.dog, '#2a2838');
    if (st < 0) { haHero(g, 50, gy + 1, now); haPut(g, p, 94, gy - 6); haSpark(g, 94, gy - 12, now, 2); }
    if (st === 0) { haHero(g, 40, gy + 1, now); const wag = Math.floor(now / 160) % 2; haPut(g, dg, 62 + wag, gy + 1, .9); haHeart(g, 62, gy - 14); }
    if (st === 1) { haHero(g, 50, gy + 1, now); haPut(g, p, 58, gy - 8); haSpark(g, 58, gy - 14, now, 3); }
    if (st === 2) { haHero(g, 50, gy + 1, now); for (let i = 0; i < 5; i++) { const k = (rt * 12 + i * 5) % 22; haR(g, 54 + i * 3 + Math.sin(k) * 2, gy - 18 + k, 2, 2, '#f4ecd0'); } haDots(g, 46, gy - 26, '#fff'); } } },
  bell:{ bg:'tower', draw(g, W, Hh, now, gy, st, rt){ const bl = haSpr('bell', HA_P.bell, HA_C.bell), ns = haSpr('nest', HA_P.nest, HA_C.nest), bd = haSpr('bird', HA_P.bird, HA_C.bird);
    const sw = st === 0 ? Math.sin(now / 200) * 4 : 0; haR(g, 70, 7, 1, 8, '#6a4a30'); g.save(); g.translate(70, 14); g.rotate(sw * .05); haPut(g, bl, 0, 15); g.restore(); haR(g, 70, 29, 1, gy - 29, '#c8a878');
    const nx = st === 0 ? 98 : 70, ny = st === 0 ? 24 : 46; if (st === 0) haR(g, 88, 24, 20, 2, '#6a4a30'); haPut(g, ns, nx, ny); for (let i = 0; i < 3; i++) if (Math.floor(now / 300 + i) % 2) haPut(g, bd, nx - 4 + i * 4, ny - 3);
    if (st < 0) { haHero(g, 44, gy + 1, now); haBang(g, 84, ny - 16); }
    if (st === 0) { haHero(g, 50, gy + 1, now); haNotes(g, 78, 30, now); }
    if (st === 1) { haHero(g, 50, gy + 1, now); haHeart(g, 70, ny - 12); haNote(g, 80, ny - 6); }
    if (st === 2) { haHero(g, 50 + Math.min(54, rt * 22), gy + 1, now, { moving:rt < 2.5 }); haDots(g, 66, ny - 14, '#fff'); } } },
  star:{ bg:'pondNight', draw(g, W, Hh, now, gy, st, rt){ const bs = haSpr('bluestone', HA_P.bluestone, HA_C.bluestone, '#2a4a7a'), glow = .2 + Math.sin(now / 250) * .08;
    g.fillStyle = `rgba(90,184,255,${glow})`; g.beginPath(); g.arc(st === 1 || st === 2 ? 40 : 60, st === 1 || st === 2 ? gy - 24 : gy - 2, 10, 0, 7); g.fill();
    if (st < 0) { const k = (now / 1400) % 1; if (k < .3) haR(g, 100 - k * 120, 8 + k * 40, 3, 1, '#fff6c8'); haHero(g, 32, gy + 1, now); haPut(g, bs, 60, gy + 2); for (let i = 0; i < 2; i++) { const s = (now / 70 + i * 9) % 16; haR(g, 58 + i * 4, gy - 6 - s, 2, 2, `rgba(220,220,230,${.6 - s / 30})`); } }
    if (st === 0) { haHero(g, 40, gy + 1, now); haPut(g, bs, 60, gy + 2); for (let i = 0; i < 6; i++) { const s = (now / 40 + i * 7) % 40; haR(g, 52 + i * 3, gy - 6 - s, 1, 1, '#bfe8ff'); } }
    if (st === 1) { haHero(g, 40, gy + 1, now); haPut(g, bs, 40, gy - 18); haSpark(g, 40, gy - 24, now, 3, '#bfe8ff'); }
    if (st === 2) { haHero(g, 40, gy + 1, now); haPut(g, bs, 40, gy - 18); haHeart(g, 52, gy - 26); } } },
  debt:{ bg:'tavern', draw(g, W, Hh, now, gy, st, rt){ const th = ['foe_viking', 'foe_knight', 'foe_viking'];
    if (st < 0) { haHero(g, 24, gy + 1, now); haNpc(g, 'merc', 52, gy + 1, now); th.forEach((k, i) => haPut(g, haRoom(k), 76 + i * 14, gy + 1, 1, true)); haAnger(g, 90, gy - 20); }
    if (st === 0) { haHero(g, 30, gy + 1, now); haNpc(g, 'merc', 52, gy + 1, now); haCoins(g, 64, gy - 10, now); th.forEach((k, i) => haPut(g, haRoom(k), 80 + i * 14 + Math.min(40, rt * 18), gy + 1, 1)); }
    if (st === 1) { haHero(g, 40, gy + 1, now); haNpc(g, 'merc', 58, gy + 1, now); th.forEach((k, i) => { g.save(); g.translate(82 + i * 14, gy); g.rotate(Math.PI / 2); haPut(g, haRoom(k), 0, 0, .9); g.restore(); }); haSpark(g, 92, gy - 14, now, 4, '#fff6c8'); }
    if (st === 2) { haHero(g, 24, gy + 1, now, { left:true }); haNpc(g, 'merc', 52, gy + 1, now, { left:true }); th.forEach((k, i) => haPut(g, haRoom(k), 76 + i * 14, gy + 1, 1, true)); haDots(g, 48, gy - 24, '#fff'); } } },
  snowman:{ bg:'plazaSnow', draw(g, W, Hh, now, gy, st, rt){ const sm = haSpr('snowman', HA_P.snowman, HA_C.snowman, '#5a6a7a');
    haPut(g, sm, 56, gy + 2); haNpc(g, 'fan', 82, gy + 1, now, { left:true });
    if (st < 0) { haHero(g, 28, gy + 1, now); haBang(g, 82, gy - 30); }
    if (st === 0) { haHero(g, 36, gy + 1, now); haPut(g, haRoom('cam_man'), 100, gy + 1, 1, true); haFlash(g, W, Hh, now); haNote(g, 82, gy - 22); }
    if (st === 1) { haHero(g, 28, gy + 1, now); haPut(g, haSpr('snowsmall', HA_P.snowsmall, HA_C.snowman, '#5a6a7a'), 40, gy + 2); haHeart(g, 82, gy - 22); }
    if (st === 2) { haHero(g, 30, gy + 1, now); haAnger(g, 36, gy - 22); haNotes(g, 86, gy - 18, now); }
    haSnow(g, W, Hh, now); } },
  song:{ bg:'mine', draw(g, W, Hh, now, gy, st, rt){ const gl = haSpr('golem', HA_P.golem, HA_C.golem), ct = haSpr('cart', HA_P.cart, HA_C.cart), gm = haSpr('gem', HA_P.gem, HA_C.gem, '#2a6a7a');
    haPut(g, ct, 80, gy + 2); g.fillStyle = `rgba(122,240,255,${.18 + Math.sin(now / 250) * .06})`; g.beginPath(); g.arc(st === 1 ? 54 : 92, gy - 20, 9, 0, 7); g.fill();
    if (st !== 1) haPut(g, gm, 92, gy - 16);
    if (st < 0) { haPut(g, gl, 76, gy - 7); haHero(g, 34, gy + 1, now); if (Math.floor(now / 1500) % 2) haNotes(g, 70, gy - 22, now); else haDots(g, 70, gy - 26, '#cfd8ff'); }
    if (st === 0) { haPut(g, gl, 76, gy - 7); haHero(g, 50, gy + 1, now); haNotes(g, 70, gy - 22, now); haHeart(g, 50, gy - 22); }
    if (st === 1) { haPut(g, gl, 70, gy - 7); haPut(g, gm, 54, gy - 16); haSpark(g, 54, gy - 22, now, 3, '#bff8ff'); haHero(g, 40, gy + 1, now); }
    if (st === 2) { haPut(g, gl, 76, gy - 7); haNotes(g, 70, gy - 22, now); haHero(g, 34 - Math.min(50, rt * 22), gy + 1, now, { moving:rt < 2.3, left:true }); } } },
};
HA_BG.pondNight = (g, W, Hh, now) => HA_BG.pond(g, W, Hh, now, true);
HA_BG.plazaSnow = (g, W, Hh, now) => HA_BG.plaza(g, W, Hh, now, true);
// ---- 開演：在大事頁的圖框裡畫，自己跑動畫；圖框不在了就停 ----
let HA = null;
function hidArtStart(id){ const E = HSA[id], ev = document.querySelector('#evp .evs'); if (!E || !ev) return false;
  let c = $('hidSc'); if (!c) { c = document.createElement('canvas'); c.id = 'hidSc'; ev.prepend(c); }
  const f = $('evFig'); if (f) f.style.visibility = 'hidden';
  HA = { id, st:-1, t0:0, c }; requestAnimationFrame(hidArtLoop); return true; }
function hidArtLoop(now){ if (!HA || !HA.c.isConnected) { HA = null; return; } const ev = HA.c.parentNode, E = HSA[HA.id];
  const W = 120, Hh = Math.max(40, Math.round(120 * ev.clientHeight / Math.max(1, ev.clientWidth))); if (HA.c.width !== W || HA.c.height !== Hh) { HA.c.width = W; HA.c.height = Hh; }
  const g = HA.c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, Hh);
  try { const gy = HA_BG[E.bg](g, W, Hh, now); E.draw(g, W, Hh, now, gy, HA.st, HA.st < 0 ? 0 : (now - HA.t0) / 1000); } catch (e) { console.error(e); HA = null; return; }
  requestAnimationFrame(hidArtLoop); }
// 選完：主角換小動作，下面寫他說的話，點一下才關（開發者 12/8 依建議）
function hidArtReact(i, line){ if (!HA) return false; HA.st = i; HA.t0 = performance.now(); const h = H();
  document.querySelectorAll('#evp .evo, #evp .evq, #evp .evl, #evp .evh').forEach(e => e.remove());
  const b = document.querySelector('#evp .evbox'); if (b) b.innerHTML = `<span class="evn">${esc(h.name)}</span><div>${esc(line || '……')}</div>`;
  const tp = document.createElement('div'); tp.className = 'hidTap'; tp.textContent = '點一下繼續 ▾'; const eb = document.querySelector('#evp .evb'); if (eb) eb.appendChild(tp);
  const due = document.querySelector('#evp .evdue'); if (due) due.remove();
  setTimeout(() => { $('evp').onclick = () => { $('evp').onclick = null; $('evp').classList.remove('on'); HA = null; renderAll(); }; }, 400);
  return true; }

// ---- v22.41（試跑 12/16，開發者「大事畫面太空了」）：大事頁的圖拉高後，背後畫和事件有關的場景，他的大圖站在前面 ----
// 場景沿用隱藏事件的背景；再疊一層氣氛（夜裡的火光、黃昏、病氣、雨、愛心……），會動
const EVB = { raid:['plaza', 'raid'], kidnap:['forest', 'dusk'], plague:['plaza', 'sick'], love:['pond', 'heart'], propose:['pondNight', 'heart'],
  scandal:['tavern', 'dark'], vCrime:['tavern', 'dark'], vWhistle:['tavern', 'dark'], vQuit:['tavern', 'dark'], aPoach:['tavern'], aScandal:['tavern', 'dark'],
  vWanted:['plaza', 'dark'], vAudit:['guild'], draft:['guild'], draft2:['guild', 'dusk'], crisis:['guild', 'dark'], aReport:['guild'], aLeave:['guild', 'dusk'],
  retire:['plaza', 'dusk'], family:['shack'], reveal:['tower'], tStrat:['arena'], tAdv:['arena'], aBreak:['plaza', 'rain'], aBully:['shack', 'dark'] };
// 大事場景自己的小圖（和其他場景一樣用 haSpr 描 2 格粗的深色邊）
const EVB_PAL = { a:'#6a4430', b:'#8a5a3c', r:'#e8542a', o:'#f39a30', y:'#ffe070', p:'#ff6f9e', w:'#ffd0e0' };
const EVB_SP = {
  fence:(() => { const R = []; for (let y = 0; y < 13; y++) { let s = ''; for (let x = 0; x < 116; x++) { const post = x % 12 < 2, rail = y === 4 || y === 5 || y === 9 || y === 10; s += post ? (y === 0 ? '.' : y === 1 ? 'b' : 'a') : rail ? (y === 4 || y === 9 ? 'b' : 'a') : '.'; } R.push(s); } return R; })(),
  fire0:['...r.....', '..rr..r..', '..ror.rr.', '.rooo.ro.', '.roooror.', 'rooyyoor.', 'roOyyyoor', 'royyyyyor', '.ryyyyyr.'],
  fire1:['.....r...', '..r..rr..', '.rr.ror..', '.ro.ooor.', '.roroooor', '.rooyyoor', 'rooyyyoor', 'royyyyyor', '.ryyyyyr.'],
  fire2:['....r....', '...rr.r..', '..ror.r..', '.rooorrr.', '.rooooor.', 'roooyyor.', 'rooyyyyor', 'royyyyyor', '.ryyyyyr.'],
  heart:['.pp.pp.', 'pwppppp', 'ppppppp', '.ppppp.', '..ppp..', '...p...'] };
const evbSpr = k => haSpr('evb_' + k, EVB_SP[k].map(r => r.replace(/O/g, 'o')), EVB_PAL);
let EB = null;
function evBgStart(key){ const ev = document.querySelector('#evp .evs'); if (!ev || typeof HA_BG === 'undefined') return false;
  const [bg, fx] = EVB[key] || ['plaza']; if (!HA_BG[bg]) return false;
  let c = $('evBg'); if (!c) { c = document.createElement('canvas'); c.id = 'evBg'; ev.prepend(c); }
  EB = { c, bg, fx }; requestAnimationFrame(evBgLoop); return true; }
function evBgFx(g, W, Hh, gy, now, fx){
  if (fx === 'raid') {   // 夜裡、柵欄、遠處的火光一閃一閃，火星往上飄
    g.fillStyle = 'rgba(30,8,24,.55)'; g.fillRect(0, 0, W, Hh);
    const f = .5 + .5 * Math.sin(now / 160) * Math.sin(now / 97);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,${110 + i * 12},40,${(.05 + .03 * f) * (6 - i) / 6})`; g.fillRect(0, gy - 6 - i * 5, W, 5); }
    for (const [x, k] of [[22, 0], [72, 1], [104, 2]]) haPut(g, evbSpr('fire' + ((Math.floor(now / 140) + k) % 3)), x, gy - 9);   // 柵欄後面的火（三格輪流，有描邊）
    haPut(g, evbSpr('fence'), W / 2, gy + 3);
    for (let i = 0; i < 14; i++) { const x = (i * 23 + Math.sin(now / 500 + i) * 4) % W, y = gy - ((now / 30 + i * 17) % (gy + 10)); haR(g, x, y, 1, 1, i % 3 ? '#ffb050' : '#ffe080'); } return; }
  if (fx === 'dusk') { g.fillStyle = 'rgba(255,110,60,.18)'; g.fillRect(0, 0, W, Hh); g.fillStyle = 'rgba(60,20,60,.15)'; g.fillRect(0, 0, W, gy * .4); return; }
  if (fx === 'dark') { g.fillStyle = 'rgba(20,10,30,.38)'; g.fillRect(0, 0, W, Hh); return; }
  if (fx === 'sick') { g.fillStyle = 'rgba(70,100,50,.28)'; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 12; i++) { const x = (i * 31 + now / 60) % W, y = gy - 4 - ((i * 13 + now / 80) % (gy * .8)); haR(g, x, y, 2, 2, 'rgba(160,200,90,.55)'); } return; }
  if (fx === 'rain') { g.fillStyle = 'rgba(40,50,70,.3)'; g.fillRect(0, 0, W, Hh); haRain(g, W, Hh, now); return; }
  if (fx === 'heart') { const hs = evbSpr('heart'); for (let i = 0; i < 5; i++) { const x = (i * 41 + 12) % (W - 10), y = Hh + 6 - ((now / 45 + i * 37) % (Hh + 14)), a = Math.min(1, y / 30); haPut(g, hs, x, y, Math.max(0, a)); } } }
function evBgLoop(now){ if (!EB || !EB.c.isConnected || !$('evp').classList.contains('on')) { EB = null; return; } const ev = EB.c.parentNode;
  const W = 120, Hh = Math.max(40, Math.round(120 * ev.clientHeight / Math.max(1, ev.clientWidth))); if (EB.c.width !== W || EB.c.height !== Hh) { EB.c.width = W; EB.c.height = Hh; }
  const g = EB.c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, Hh);
  try { const gy = HA_BG[EB.bg](g, W, Hh, now); evBgFx(g, W, Hh, gy, now, EB.fx); } catch (e) { console.error(e); EB = null; return; }
  requestAnimationFrame(evBgLoop); }
