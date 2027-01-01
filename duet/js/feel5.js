// §H0-細　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · feel5.js：第四批動畫（方絢 12/23 在決定卡上一題一題選的）
//   一、事務所升格（缺-8）：公會的人送來新招牌，你和他一起掛上去，村民圍過來拍手
//   二、蓋設施（缺-9）：外面搭鷹架、工人敲釘子；蓋好那天拉開布
//   三、年度大賞、拍賣會（缺-10）：聚光燈、叫名字上台領獎；舉牌喊價、落槌
//   只管畫面，不改數值；沿用 feel.js、feel2.js、feel3.js、feel4.js 的小工具（要接在它們後面）
'use strict';

// ---------- 事務所那棟現在的位置 ----------
const f5Of = () => { const b = VSLOTS.find(q => q.k === 'office'); if (!b) return null; const F = BFRONT[fName('office', 0, ofStage())], t = VT.office || 0, gy = V_BASE + VOFF[t] + 2; if (!F) return null; return { x:Math.round(b.x + (b.w - F[0]) / 2), y:gy - F[1], w:F[0], h:F[1], gy, t }; };

// ---------- 一、招牌（掛上去以後一直在）§H2-演 ----------
// 方絢 12/26「事務所招牌，看不出等級感」：15 級每一級都不一樣。五個大階段＝換一塊招牌（形狀、材質、大小都換），階段裡的三級＝亮一、二、三顆大星星，還沒到的是空格
// [牌子寬, 牌子高, 上面的裝飾多高, 下面垂的多高, 左右多出多少]
const F5_SZ = [[27, 10, 0, 0, 0], [31, 12, 2, 0, 0], [33, 13, 6, 3, 1], [37, 14, 8, 5, 2], [41, 14, 10, 4, 5]];
const F5_STAR = { 5:['..a..', 'abbba', '.bbb.', '.b.b.'], 7:['...a...', '..aba..', 'abbbbbc', '.bbbbc.', '.bbcbc.', '.b...c.'] };
const f5Lit = (rk = rankOf()) => clamp(rk % 3 + 1, 1, 3);
const f5SgBox = rk => { const [w, h, up, dn, sd] = F5_SZ[clamp(stageOf(rk), 0, 4)]; return { w, h, up, dn, sd, W:w + sd * 2, H:h + up + dn }; };
const f5Sign = rk => { const st = clamp(stageOf(rk), 0, 4), n = f5Lit(rk), B = f5SgBox(rk); return akArt('f5_sign' + st + '_' + n, B.W, B.H, r => { const X = B.sd, Y = B.up, w = B.w, h = B.h, cx = X + (w - 1) / 2;
  const P = (x, y, rows, pal) => rows.forEach((s, j) => [...s].forEach((c, i) => { if (pal[c]) r(x + i, y + j, 1, 1, pal[c]); }));
  const frame = (a, b, c, f, f2) => { r(X, Y, w, h, a); r(X, Y, w, 1, b); r(X, Y, 1, h - 1, b); r(X, Y + h - 1, w, 1, c); r(X + w - 1, Y + 1, 1, h - 1, c); r(X + 2, Y + 2, w - 4, h - 4, f); r(X + 2, Y + 2, w - 4, 1, f2); };
  if (st === 0) { // 起步：兩片撿來的舊木板釘一釘，左右不齊、有裂縫
    r(X + 1, Y, w - 2, 5, '#9a6a3e'); r(X, Y + 5, w - 1, 5, '#8a5a34'); r(X + 1, Y, w - 2, 1, '#b98552'); r(X, Y + 5, w - 1, 1, '#6a4028'); r(X, Y + 9, w - 1, 1, '#6a4028'); r(X + 3, Y + 2, 4, 1, '#7c5230'); r(X + w - 7, Y + 7, 5, 1, '#6a4028'); r(X + w - 3, Y + 4, 1, 2, '#6a4028');
    [[2, 2], [w - 3, 2], [2, 7], [w - 4, 7]].forEach(([x, y]) => r(X + x, Y + y, 1, 1, '#c8d0da')); }
  else if (st === 1) { // 地方：刨平上漆的木框、藍底，上面有小屋簷
    r(X + 3, 0, w - 6, 1, '#6aa4dc'); r(X + 1, 1, w - 2, 1, '#3f7ab8'); frame('#b07848', '#d8a468', '#7c4a28', '#2c5a90', '#234a78'); [[0, 0], [w - 2, 0], [0, h - 2], [w - 2, h - 2]].forEach(([x, y]) => r(X + x, Y + y, 2, 2, '#e8c48a')); }
  else if (st === 2) { // 王都：銀框紫底，頂上公會盾牌，下面兩條小旗
    [2, w - 7].forEach(x => { r(X + x, Y + h, 5, 2, '#7a4fb0'); r(X + x, Y + h + 2, 2, 1, '#5f3a90'); r(X + x + 3, Y + h + 2, 2, 1, '#5f3a90'); }); frame('#aab6c6', '#f0f5fa', '#74808f', '#4f2f7c', '#3d2263'); r(X - 1, Y + 4, 1, h - 8, '#d8e0ea'); r(X + w, Y + 4, 1, h - 8, '#74808f');
    P(cx - 4, 0, ['.wwwwwww.', 'wppplpppw', 'wpplllppw', 'wppplpppw', 'wwpppppww', '.wwpppww.', '..wwwww..'], { w:'#f0f5fa', p:'#7a4fb0', l:'#f7c94a' }); }
  else if (st === 3) { // 王國：金框紅底，頂上王冠，左右紅布條
    [-2, w - 4].forEach(x => { r(X + x, Y + 5, 6, h - 1, '#c22f38'); r(X + x, Y + 5, 1, h - 1, '#e8575a'); r(X + x, Y + h + 4, 2, 1, '#c22f38'); r(X + x + 4, Y + h + 4, 2, 1, '#8e2430'); r(X + x + 2, Y + h + 3, 2, 1, '#8e2430'); }); r(X + 2, Y + 1, w - 4, h, '#a8781e'); frame('#f0b83a', '#ffe98a', '#a8781e', '#9a1f2c', '#7a1622');
    P(cx - 6, 0, ['g.....g.....g', 'g....gyg....g', 'gg..gyyyg..gg', 'gyggyyyyyggyg', 'gyyyyyyyyyyyg', 'yyryyybyyyryy', 'yyyyyyyyyyyyy', 'ooooooooooooo'], { g:'#ffe98a', y:'#f7c94a', o:'#a8781e', r:'#e84537', b:'#5ca0e8' }); }
  else { // 大陸：整塊金的、深藍星空底，頂上發光的大寶石，左右展開翅膀
    [[0, 0], [1, 0]].forEach(([s]) => { const m = (x, y, ww, hh, c) => r(s ? B.W - x - ww : x, y, ww, hh, c); m(0, Y - 3, 3, 4, '#ffffff'); m(0, Y + 1, 5, 3, '#e8eef6'); m(1, Y + 4, 5, 3, '#ffffff'); m(2, Y + 7, 5, 2, '#d0dbe8'); m(3, Y + 9, 4, 2, '#ffffff'); m(1, Y - 5, 3, 3, '#ffffff'); m(3, Y - 2, 3, 4, '#f4f8fc'); });
    r(X + 7, Y + h, w - 14, 2, '#f0b83a'); r(X + 11, Y + h + 2, w - 22, 1, '#c98f2c'); r(cx - 1, Y + h + 1, 3, 3, '#e84537'); r(cx - 1, Y + h + 1, 1, 1, '#ffb0a0'); frame('#ffd24a', '#fff6b8', '#c98f2c', '#1f2f6e', '#17224f'); [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]].forEach(([x, y]) => { r(X + x, Y + y, 3, 3, '#e84537'); r(X + x, Y + y, 1, 1, '#ffc0b0'); });
    P(cx - 8, 0, ['.......yyy.......', '......ywccy......', 'y....ywwcccy....y', 'yy...ywcccby...yy', '.yy..ycccbby..yy.', '.ygy.yyccby..ygy.', '..yggyyybyyyggy..', '...yggggggggggy..', '...oyyyyyyyyyyo..', '....ooooooooooo..'], { y:'#fff0a0', g:'#ffd24a', o:'#c98f2c', w:'#ffffff', c:'#7fe0f4', b:'#3aa0d0' }); }
  const k = st < 2 ? 5 : 7, rows = F5_STAR[k], gap = [2, 3, 2, 2, 3][st], tw = k * 3 + gap * 2, sx = X + Math.round((w - tw) / 2), sy = Y + Math.round((h - rows.length) / 2);
  const off = ['#5c3a22', '#1b3a62', '#38205a', '#64101c', '#121a40'][st];
  for (let i = 0; i < 3; i++) P(sx + i * (k + gap), sy, rows, i < n ? { a:'#fff6b8', b:'#ffd83a', c:'#e09a20' } : { a:off, b:off, c:off }); }); };
// 招牌站在哪：牌子底邊對 yb（旗子、布條再往下垂）
const f5Put = (g, rk, x, yb) => akPut(g, f5Sign(rk), x, yb + f5SgBox(rk).dn);
// 掛在哪：平房掛在屋簷下，樓房掛在二樓牆上
const f5SgAt = O => { const st = Math.max(1, Math.min(4, ofStage())); return { x:O.x + O.w / 2, y:O.y + ({ 1:31, 2:34, 3:44, 4:48 })[st] }; };
const f5Hang = (x, y, rk) => { const B = f5SgBox(rk), d0 = Math.round(B.w / 2) - 5, t = y - B.h - 3 - (B.up === 2 ? 2 : 0); [-d0, d0].forEach(d => { flPx(x + d - 1, t, 3, 3, FL_C.k); flPx(x + d, t, 1, 3, '#c98f2c'); }); f5Put(ctx, rk, x, y + 2); };
let F5_HID = 0;   // 正在演掛招牌：牆上那塊先不畫
const f5ShowRk = () => { const r = ((S && S.f5P) || []).find(x => x.k === 'rank'); return r && !(typeof LFE !== 'undefined' && LFE && LFE.k === 'rank' && LFE.c >= 6300) ? f5OldRk(r) : rankOf(); };   // 牆上現在掛的是第幾級的
// 招牌佔住的幾塊 [x, y, 寬, 高]（牌子、頂上的裝飾、翅膀，含外框）：晚上的窗光不蓋到它上面（scene.js sceTop）
const f5SgRects = O => { const pl = F5_HID && typeof LFE !== 'undefined' && LFE && LFE.k === 'rank' ? LFE.c : 0; if (pl >= 5200 && pl < 6300) return []; /* 舊的拿下來、新的還沒拉 */ const rk = f5ShowRk(), B = f5SgBox(rk), st = stageOf(rk), x = Math.round(O.x + O.w / 2), y0 = f5SgAt(O).y, y = Math.round(y0 + (pl >= 6300 ? (LFE.Y - 14 - y0) * (1 - flIO(flK(pl, 6300, 8100))) : 0)) + 2 /* 拉上去的時候跟著走 */, L = x - Math.round(B.w / 2) - 2, T = y - B.h - 4, cw = [0, B.w, 13, 17, 21][clamp(st, 0, 4)], R = [[L, T, B.w + 4, B.h + 4 + (st > 3 ? B.dn : 0)]]; if (B.up) R.push([x - Math.round(cw / 2), T - B.up, cw, B.up]); if (st === 2) R.push([L + 2, y - 2, 9, 7], [L + B.w - 7, y - 2, 9, 7]); if (st > 3) R.push([L - 5, T - 5, 5, 18], [L + B.w + 4, T - 5, 5, 18]); return R; };
const f5OldRk = it => it && it.r0 != null ? it.r0 : Math.max(0, rankOf() - 1);   // 還沒換之前是第幾級

const F5_GUY = [{ seed:'f5-g1', name:'', sex:'m', age:38, _cloth:'#3f6a9a' }, { seed:'f5-g2', name:'', sex:'f', age:26, _cloth:'#3f6a9a' }];
const f5Lad = () => akArt('f5_lad', 9, 40, r => { r(0, 0, 2, 40, '#c08a54'); r(7, 0, 2, 40, '#a0703a'); for (let y = 4; y < 40; y += 7) r(2, y, 5, 2, '#c08a54'); });
const f5Ham = (x, y, dn) => { const Y = Math.round(y) - (dn ? 0 : 6), X = Math.round(x); flPx(X - 1, Y - 1, 5, 7, FL_C.k); flPx(X + 3, Y + 1, 7, 3, FL_C.k); flPx(X, Y, 3, 5, '#9aa4b0'); flPx(X, Y, 3, 1, '#d8e0ea'); flPx(X + 3, Y + 2, 6, 1, '#c08a54'); };
// 白布蓋著：布面一道一道的皺摺
function f5Cloth(x, y, w, h, now, k = 0, dir = 1){ if (k >= 1) return; const X = Math.round(x), Y = Math.round(y), n = Math.ceil(w / 3), ol = []; for (let i = 0; i < n; i++) { const d0 = dir || (i < n / 2 ? -1 : 1), q = dir > 0 ? i / n : dir < 0 ? 1 - i / n : Math.abs((2 * i + 1) / n - 1) /* dir 0：從中間往兩邊拉開 */, lag = clamp(k * 1.7 - q * .7, 0, 1), d = Math.round(h * flIO(lag)), sw = Math.round(Math.sin(now / 260 + i * .9) * (.4 + lag * 2)); ol.push([X + i * 3 + Math.round(d0 * lag * (dir ? 9 : 14)), Y + d + sw, h - d - sw, i]); }
  ol.forEach(([a, b, hh]) => { if (hh > 0) flPx(a - 2, b - 2, 7, hh + 4, FL_C.k); }); ol.forEach(([a, b, hh, i]) => { if (hh <= 0) return; flPx(a, b, 3, hh, i % 4 === 1 ? '#e2d8ea' : i % 4 === 3 ? '#f2ecf6' : '#ffffff'); if (hh > 5) flPx(a, b + hh - 4, 3, 2, '#e84570'); }); }

const f5Disc = (x, y, r, c) => { x = Math.round(x); y = Math.round(y); for (let i = -r; i < r; i++) { const w = Math.round(Math.sqrt(r * r - (i + .5) * (i + .5))); flPx(x - w, y + i, w * 2, 1, c); } };
// 一大團煙包住整棟：先畫全部的外框、再畫裡面，看起來是連在一起的一朵；k0 冒出來、k1 一顆一顆縮小散掉
function f5Cloud(O, el){ const P = []; for (let i = 0; i < 18; i++) { const a = 3400 + (i * 37) % 170, r = Math.round((11 + (i * 7) % 5) * flBack(flK(el, a, a + 240)) * (1 - flIO(flK(el, 3950 + (i * 53) % 380, 4400 + (i * 53) % 380)))), o = flK(el, 3950, 4700); if (r > 1) P.push([O.x + (i % 6 + .5) * O.w / 6 + ((i * 5) % 7 - 3) + (i % 6 - 2.5) * o * 5, O.gy - 6 - Math.floor(i / 6) * (O.h - 14) / 2 - (i * 3) % 5 - o * 9, r]); }
  P.forEach(([x, y, r]) => f5Disc(x, y, r + 2, FL_C.k)); P.forEach(([x, y, r]) => f5Disc(x, y, r, '#e4d8d4')); P.forEach(([x, y, r]) => { if (r > 4) f5Disc(x - 1, y - 2, r - 2, '#fffaf0'); }); }
// 名字橫幅快被左上小卡蓋住時，鏡頭要再往上移多少（照手機高度和小卡位置算；房子越高移越多）
//   很矮的手機：橫幅到人的腳放不進畫面時，鏡頭拉遠到剛好放得下（回傳 [往上移多少, 縮小幾倍]）
const f5RkCam = L => { const O = f5Of(); if (!O) return [0, 1]; const B = f5SgBox(rankOf()), y = f5SgAt(O).y - 17 - B.h - B.up - 11, H1 = houseBox(), k = clamp((H1.bot - H1.top - 36) / (L.Y + 8 - y) / f5CamZ(), .6, 1); return [Math.max(0, -7 - f5CamTo(L, y, k)), k]; };
LFED.rank = { x:() => VD.office, dur:() => 15500, leg:'在事務所門口', crowd:5, start:L => { L.endX = L.X + 12; F5_HID = 1; },
  calm:1, cam:(el, L) => { const a = flTri(el, 900, 2600, 13800, 15300), b = flTri(el, 6400, 7600, 10900, 12000), [cy, ck] = f5RkCam(L), cq = flIO(flTri(el, 9300, 9900, 14700, 15400)), c = cy * cq, uz = UZ || 1 /* 放大過畫面：這段照一般大小演（跟揭幕一樣），演完回到你放的大小 */; if (flCalm) return [0, -7 - cy, ck / uz]; return [3 * a, -4 * a - 3 * b - c, (1 + .04 * a + .12 * b) * (1 - (1 - ck) * cq) / uz]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, O = f5Of(), me = lfeMe(), nr = rankOf(), or = f5OldRk(L.it), st = stageOf(nr), os = stageOf(or), B = f5SgBox(nr), A = O ? f5SgAt(O) : { x:X, y:Y - 30 }, rk = RANKS[nr][1], up = flIO(flK(el, 6300, 8100)), hung = el >= 8100, KN = [8500, 9000, 9500], done = el >= 9900, LX = A.x + Math.round(B.W / 2) + 4, EX = Math.max(0, LX - A.x - 25), SY = Math.min(Y - 42, Y - 20 - B.h - B.up);
    // 牆上：舊的拿下來、換新的
    if (el < 5200) f5Hang(A.x, A.y, or); else if (el < 6000) { const q = flK(el, 5200, 6000); flA(1 - flK(q, .7, 1), () => f5Put(ctx, or, A.x - 8 * q, A.y + 2 + (Y - A.y) * q * q)); }
    if (Math.max(1, st) !== Math.max(1, os) && O && lfeIn(el, 3400, 4800)) f5Cloud(O, el);   // 跨大階段：一團煙包住，散開就換成新房子（ofStage）
    // 梯子靠上去
    if (el >= 4400 && el < 13200) { const q = flBack(flK(el, 4400, 4800)), out = flK(el, 12700, 13200), lh = Y - A.y + 12; flA(1 - out, () => ctx.drawImage(f5Lad(), Math.round(LX - 5), Math.round(Y - lh * q), 13, Math.round(lh * q))); }
    // 公會兩個人擡著蓋布的新招牌從右邊走過來
    const g = lfeW(el, 200, 2700, X + 118, X + 38 + EX), gone = lfeW(el, 13000, 15300, 0, 90), gx = g.x + gone.x, gm = g.mv || gone.mv, carry = el < 6300;
    flMan(F5_GUY[1], gx + 27, Y + 1, now, { left:!gone.mv, moving:gm, armF:carry ? 'up' : 0, armB:carry ? 'up' : done && !gm ? (Math.floor(now / 180) % 2 ? 4 : 0) : 0, expr:'happy' });
    flMan(F5_GUY[0], gx, Y + 1, now, { left:!gone.mv, moving:gm, armF:carry ? 'up' : 0, armB:carry ? 'up' : 0, expr:'happy' });
    if (el < 6300) { const bob = g.mv ? Math.round(Math.abs(Math.sin(now / 130)) * 1.5) : 0, sy = Y - 14 - bob; f5Put(ctx, nr, gx + 13, sy - B.dn); if (el < 4300) f5Cloth(gx + 13 - Math.round(B.W / 2) - 1, sy - B.H - 3, B.W + 3, B.H + 4, now, flK(el, 3500, 4250), 1); if (el >= 3700) { flBurst(gx + 13, sy - 8, el, 3700, 14, ['#ffffff', '#ffe14d', '#f7c94a'], 4, 34, 620); for (let i = 0; i < 3; i++) flTwk(gx - 2 + i * 15, sy - 12 + (i % 2) * 7, ((el - 3700 + i * 300) % 1000) / 600); } }
    // 你和他：從門口走出來 → 他爬上梯子、你在下面拉繩子
    const cl = flIO(flK(el, 5300, 6300)), dn = flIO(flK(el, 10700, 11500)), hy = Y - (Y - A.y - 9) * (cl - dn), hx = X - 6 + (LX - X + 6) * flIO(flK(el, 4500, 5200)), hmv = lfeIn(el, 4500, 5200), kn = KN.findIndex(t => el >= t - 260 && el < t + 200), hit = kn >= 0 && el >= KN[kn], out = flK(el, 300, 900), cheer = el >= 11700;
    if (me) { const mx = X - 30 + 14 * flIO(flK(el, 4500, 5300)), pull = lfeIn(el, 6300, 8100); flA(out, () => flMan(me, mx, Y + 2, now, { moving:lfeIn(el, 4500, 5300), left:false, armF:pull ? (Math.floor(el / 170) % 2 ? 5 : 1) : cheer ? 4 : 0, armB:cheer ? 4 : 0, sq:pull && Math.floor(el / 170) % 2 ? 1 : 0, hop:cheer ? flHop(flLoop(el, 11700, 900), 5) : null, expr:el >= 3700 ? 'happy' : 'normal' }));
      if (pull) { for (let y = 0; y < Y - 10 - (A.y - 18); y++) flPx(mx + 7 + (A.x - 10 - mx - 7) * (1 - y / (Y - 10 - A.y + 18)), A.y - 18 + y, 1, 1, '#6a4028'); } }
    flA(out, () => flMan(h, hx, cl > 0 && dn < 1 ? hy : Y, now, { moving:hmv, left:false, sq:hit ? 1 : 0, armF:lfeIn(el, 6300, 8300) ? 4 : cheer ? 4 : 0, armB:cheer ? 4 : hung && !done ? (hit ? 'diag' : 'up') : 0, hop:cheer ? flHop(flLoop(el, 11900, 900), 6) : null, expr:el >= 3700 ? 'happy' : 'normal' }));
    // 新招牌：拉上去 → 敲三下 → 亮
    if (el >= 6300) { const sh = hit && !flCalm ? Math.round(Math.sin(el / 22)) : 0, tl = hung ? 0 : Math.sin(el / 200) * 2; if (hung) f5Hang(A.x + sh, A.y, nr); else f5Put(ctx, nr, A.x + tl, A.y + 2 + (Y - 14 - A.y) * (1 - up));
      if (hung && !done) { f5Ham(hx - 15, hy - (hit ? 8 : 4), hit); flGrip(h, hx, hy, hit ? 'diag' : 'up', -1); if (hit) flBurst(hx - 12, hy - 9, el, KN[kn], 8, ['#ffe14d', '#ffffff', '#ff9d3e'], kn + 2, 16, 200); }
      if (done) { flBurst(A.x, A.y - 6, el, 9900, 22, ['#ffe14d', '#ffffff', '#ff8fa8', '#8fc4f0'], 6, 62, 900); for (let i = 0; i < 4; i++) flTwk(A.x - 20 + i * 13, A.y - 14 + (i % 2) * 11, ((el + i * 330) % 1500) / 700); } }
    // 村民圍過來拍手
    [[-62, 0], [-46, 1], [74, 2], [60, 3], [-78, 4]].forEach(([d, i]) => { const w = lfeW(el, 3300 + i * 380, 5600 + i * 380, X + d + (d < 0 ? -56 : 56), X + d); if (el < 3300 + i * 380) return; const o = lfeWho(L, i), y = Y + (i % 2 ? 5 : 1); flA(flK(el, 3300 + i * 380, 3700 + i * 380), () => { const yy = flMan(o, w.x, y, now, { left:d > 0, moving:w.mv, hop:done ? flHop(flLoop(el, 9900 + i * 130, 1100), 5) : null, expr:done ? 'happy' : 'normal' }); if (done && !w.mv) flClap(o, w.x, yy, now, i); }); });
    if (done) flConf(X, Y, el, 9900, 40, 82);
    if (lfeIn(el, 1500, 3500)) lfeSay(gx, SY, '公會送新招牌來了！'); if (lfeIn(el, 4300, 6200)) lfeSay(gx, SY, `恭喜升格「${rk}」！`); if (lfeIn(el, 6500, 8300)) lfeSay(hx + 4, hy - 34, SIX('左邊，再高一點。……好。', '再高一點！……我說好才好！', '再高！！再高！！好！！', '……差不多就好。好。', '會、會掉下來嗎……', '再高一點……停！好漂亮！'), h); if (lfeIn(el, 12000, 15100)) lfeSay(hx, Y - 44, SIX('……這塊招牌，我們一起扛。', '哼，早就該換了。……你看，真的好亮。', '這是我們的招牌！！我們的！！', '……掛這麼高，不能偷懶了。', '上面……真的是我們的名字……', '你好呀，新招牌！以後請多指教！'), h);
    if (el >= 10000) flBan(rk, A.x, A.y - 17 - B.h - B.up, flBack(flK(el, 10000, 10350)) * (1 - flK(el, 14600, 15000)), el); } };

// ---------- 二、設施（H3）：外面加蓋的樣子 ----------
// 原本客房、徒弟的房間是一塊平面的方塊；改成跟村子同畫風的小房子（一樣大小、一樣位置）
const f5Hut = (k, lv, nt) => akArt(`f5_hut_${k}${lv}${nt ? 1 : 0}`, 20, k === 'guest' ? 34 : 25, r => { const g = k === 'guest', H = g ? 34 : 25, rf = g ? ['#3f7ab8', '#6aa4dc', '#2c5a90'] : ['#5a9a4a', '#84c46a', '#3f7434'], T = g ? 12 : 11; r(2, T, 16, H - T, '#fbe6c8'); r(2, T, 2, H - T, '#b07848'); r(16, T, 2, H - T, '#b07848'); r(2, H - 3, 16, 3, '#9aa4b0'); r(2, H - 3, 16, 1, '#c8d0da');
  for (let i = 0; i < T; i += 3) { const w = Math.min(20, 8 + i * 1.6); r(10 - w / 2, i, w, 3, rf[0]); r(10 - w / 2, i, w, 1, rf[1]); r(10 - w / 2 + (i / 3 % 2 ? 3 : 1), i + 1, 1, 2, rf[2]); r(10 + 2, i + 1, 1, 2, rf[2]); }
  const wn = (x, y, w, h) => { r(x - 1, y - 1, w + 2, h + 2, '#8a5a34'); r(x, y, w, h, nt ? '#ffd27a' : '#9ad0f4'); r(x, y, w, 1, nt ? '#fff0b0' : '#d8f0ff'); r(x + Math.floor(w / 2), y, 1, h, '#8a5a34'); };
  if (g) { wn(6, 15, 8, 5); r(6, 24, 8, 10, '#8a5a34'); r(7, 25, 6, 9, '#c98a50'); r(11, 29, 1, 1, '#f7c94a'); if (lv >= 3) { r(4, 21, 12, 2, '#d8473a'); r(4, 21, 12, 1, '#ff8a72'); } if (lv >= 5) { r(9, 2, 2, 2, '#f7c94a'); } }
  else { wn(11, 13, 4, 4); r(4, 14, 6, 11, '#8a5a34'); r(5, 15, 4, 10, '#c98a50'); r(8, 20, 1, 1, '#f7c94a'); if (lv >= 2) { r(11, 20, 5, 2, '#8a5a34'); r(12, 18, 3, 2, '#e84570'); r(13, 18, 1, 1, '#f7c94a'); } } });
const f5Mug = () => akArt('f5_mug', 11, 11, r => { r(0, 0, 11, 11, '#8a5a34'); r(0, 0, 11, 1, '#c98a50'); r(2, 3, 5, 6, '#f7c94a'); r(2, 2, 5, 2, '#ffffff'); r(3, 5, 1, 3, '#fff3a0'); r(7, 4, 2, 1, '#f7c94a'); r(8, 5, 1, 2, '#f7c94a'); r(7, 7, 2, 1, '#f7c94a'); });   // 交誼廳：酒杯小招牌
const f5Bow = (x, y) => lfeArt(x - 6, y, [[0, 0, 5, 4, '#e84570'], [7, 0, 5, 4, '#e84570'], [4, 1, 4, 3, '#ff8fa8'], [2, 4, 2, 5, '#e84570'], [8, 4, 2, 5, '#e84570']]);   // 大蝴蝶結
// 每間在外面佔哪一塊：[左, 寬, 高]
const f5Spot = (k, O) => { if (k === 'gym') { const x = oydX0(); return [x != null ? x - 2 : O.x + O.w + 4, OYD_W + 4, 30]; } const g = facLv('guest'); return k === 'guest' ? [O.x + O.w - 1, 22, 38] : k === 'dorm' ? [O.x - 29, 22, 29] : k === 'intel' ? [O.x + O.w + (g ? 18 : 1), 18, 42] : [O.x + 3, 18, 30]; };
function f5Props(ix, iy, w, hgt, now){ const nt = hourOf() >= 18 || hourOf() < 6, lk = facLv; if (lk('guest')) akPut(ctx, f5Hut('guest', lk('guest'), nt), ix + w + 9, iy + hgt + 2); if (lk('dorm')) akPut(ctx, f5Hut('dorm', lk('dorm'), nt), ix - 18, iy + hgt + 2); if (lk('lounge')) { const sw = Math.round(Math.sin(now / 700)); flPx(ix - 1, iy + hgt - 34, 13, 2, FL_C.k); akPut(ctx, f5Mug(), ix + 6 + sw * .5, iy + hgt - 19); }
  const rk = f5ShowRk(); if (!F5_HID) f5Hang(ix + w / 2, f5SgAt({ x:ix, y:iy, w }).y, rk);
  if (!F5_HID && !flCalm) { const n = f5Lit(rk), t = now % 5200, i = Math.floor(t / 420); if (i < n) { const B = f5SgBox(rk), k = stageOf(rk) < 2 ? 5 : 7, gp = [2, 3, 2, 2, 3][clamp(stageOf(rk), 0, 4)]; flTwk(ix + w / 2 + (i - 1) * (k + gp), f5SgAt({ x:ix, y:iy, w }).y - B.h / 2, (t - i * 420) / 420); } } }   // 亮著的星星每五秒由左到右閃一下

// 施工：鷹架、木板、三個工人（敲釘子、鋸木頭、搬木板）；晚上收工只剩鷹架和一盞燈
const F5_WK = [0, 1, 2].map(i => ({ seed:'f5-w' + i, name:'', sex:i === 2 ? 'f' : 'm', age:[35, 48, 27][i], _cloth:['#e09a50', '#c98a3a', '#e8b45a'][i] }));
const f5Hat = (x, y, left) => { const X = Math.round(x), Y = Math.round(y); lfeArt(X - 5, Y - 18, [[0, 2, 10, 2, '#f7c94a'], [2, 0, 6, 2, '#f7c94a'], [3, 0, 2, 1, '#fff3a0'], [left ? -1 : 9, 3, 2, 1, '#c98f2c']]); };
const f5Plank = (x, y, w) => lfeArt(x, y, [[0, 0, w, 3, '#d8a468'], [0, 2, w, 1, '#a87040'], [1, 0, 1, 1, '#6a4028'], [w - 2, 0, 1, 1, '#6a4028']]);
function f5Scaf(x, gy, w, h, part = 1){ const L = [], n = 2; [x - 5, x + w + 2].forEach(a => lfeArt(a, gy - h, [[0, 0, 3, h, '#c08a54'], [0, 0, 1, h, '#e2b679']])); for (let i = 0; i < n; i++) f5Plank(x - 8, gy - h * (.42 + i * .4), w + 16); [[x - 4, 1], [x + w + 2, -1]].forEach(([a, d]) => { for (let i = 0; i < w; i += 2) flPx(a + d * i, gy - h * .42 + 4 + (h * .42 - 5) * i / w, 2, 2, '#8a5a34'); }); }
function f5Site(k, lv0, now, O){ const [x, w, h] = f5Spot(k, O), gy = O.gy, Y = V_WALK + VOFF[O.t], hr = hourOf(), wk = clamp(Math.min((hr - 7) / .35, (18 - hr) / .35), 0, 1), H1 = h + 6, cx = x + w / 2, lift = gy - H1 * .42;
  if (!lv0) { [0, 1, 2].forEach(i => lfeArt(x + 1 + i * (w - 4) / 2, gy - h * .7, [[0, 0, 2, h * .7, '#d8a468']])); lfeArt(x, gy - h * .7, [[0, 0, w, 2, '#d8a468']]); for (let i = 0; i < 4; i++) flPx(x + 3, gy - 4 - i * 4, w - 6 - (i > 2 ? w * .4 : 0), 3, i % 2 ? '#c08a54' : '#d8a468'); }   // 還沒蓋過：先立木頭架子、一片一片釘牆板
  f5Scaf(x, gy, w, H1); for (let i = 0; i < 3; i++) f5Plank(x - 25, gy - 3 - i * 3, 17);
  if (wk < 1) flA(1 - wk, () => { flPx(cx - 1, lift - 9, 2, 3, FL_C.k); lfeArt(cx - 2, lift - 6, [[0, 0, 4, 4, '#ffd27a']]); }); if (wk <= 0) return;   // 上工、收工：人慢慢出現、慢慢不見
  flA(wk, () => f5Crew(x, w, cx, lift, Y, now)); }
function f5Crew(x, w, cx, lift, Y, now){
  const T = 620, p = (now % T) / T, dn = p > .5; flMan(F5_WK[0], cx + 3, lift, now, { left:true, sq:dn ? 1 : 0, armF:dn ? 'diag' : 'up' }); f5Hat(cx + 3, lift + (dn ? 1 : 0), true); f5Ham(cx - 12, lift - (dn ? 8 : 4), dn); flGrip(F5_WK[0], cx + 3, lift, dn ? 'diag' : 'up', -1); if (dn) { flBurst(cx - 10, lift - 9, p * T, T * .5, 6, ['#ffe14d', '#ffffff'], Math.floor(now / T) % 9, 11, 190); }
  { const s = Math.sin(now / 150) * 3, a = x - 20; lfeArt(a - 8, Y - 5, [[0, 0, 15, 2, '#d8a468'], [1, 2, 2, 5, '#8a5a34'], [12, 2, 2, 5, '#8a5a34']]); flMan(F5_WK[1], a + 11, Y + 2, now, { left:true, lean:1, armF:1 }); f5Hat(a + 12, Y + 2, true); lfeArt(a - 1 + s, Y - 9, [[0, 0, 9, 3, '#c8d0da'], [8, 0, 3, 3, '#8a5a34']]); for (let i = 0; i < 4; i++) { const q = f3Lp(now, 700, i * 175); flA(1 - q, () => flPx(a - 2 - i, Y - 3 + q * 7, 1, 1, '#ffe2b0')); } }
  { const q = f3Lp(now, 7000), go = q < .5, k = go ? q * 2 : 2 - q * 2, a = x + w + 14 + k * 26, y = flMan(F5_WK[2], a, Y + 4, now, { left:go === false, moving:true, armF:go ? 0 : 'up', armB:go ? 0 : 'up' }); f5Hat(a, y, !go); if (!go) f5Plank(a - 11, y - 23, 22); } }
const f5SiteDraw = now => { const b = S && S.build, O = b && f5Of(); if (!b || !O || O.x - 90 > cam.x + 200 / cam.z || O.x + O.w + 90 < cam.x - 200 / cam.z) return; f5Site(b.k, b.was, now, O); };

// 蓋好那天：布蓋著，你和他一人拉一邊繩子，數三二一拉下來
const F5_BL = {   // 揭幕那一刻他說的話；六種個性各說各的，畫面上要說的時候才挑
  intel:() => SIX('以後各地的消息，會先飛到這裡。', '哼，以後誰都瞞不了我們。', '好多鴿子！！以後什麼都知道！！', '……鴿子早上會叫嗎。會叫啊。', '牠、牠們會不會啄我……', '鴿子你好！每一隻都要取名字！'),
  dorm:() => SIX('徒弟的房間，要比我的亮。', '徒弟有房間了。……我才沒有羨慕。', '徒弟有自己的房間了！！晚上不准吵！！', '……徒弟的床，看起來比我的軟。', '這樣，徒弟晚上就不會怕了……', '徒弟有房間了！我可以來串門子！'),
  lounge:() => SIX('收工以後，有地方好好坐下了。', '這位子是我的。……先說好了。', '收工後來這裡喝！！第一杯我請！！', '……這張椅子，我等很久了。', '這、這裡好安靜，我喜歡……', '收工後，來這裡講笑話！'),
  guest:() => SIX('客人來了，有地方可以好好休息。', '客人能住了。……不准弄亂喔。', '客人都來住！！越多越好！！', '……客人的床，我先幫忙試一下。', '會、會有不認識的人來住嗎……', '快來個客人！我準備好歡迎了！'),
  gym:() => SIX('今天就開始練。', '哼，我要第一個用！', '現在就練！！誰跟我比！！', '……離床這麼近，沒有藉口了。', '那個木人……好像在看我……', '我今天就要來練！跟木人做朋友！') };
// 橫幅寫在新設施上面多高（從地面算）；他說話的泡泡多高：矮的設施貼近他的頭，高的（情報站、招待所）放高一點，不蓋住剛揭幕的東西
const f5BanY = (O, hh) => O.gy - Math.max(hh + 13, 58), f5SayUp = hh => hh > 32 ? 44 : 38;
// 揭幕時鏡頭要往上移多少（村子往下），橫幅才會整條落在左上小卡、右上「跳過」的下面；照當下的小卡位置和鏡頭遠近算，手機高矮都對得上
function f5BanCam(L){ const O = f5Of(); return O ? f5CamTo(L, f5BanY(O, f5Spot(L.it.f, O)[2]) - 11) : 0; }
// 橫幅上緣在 y：鏡頭要移到哪，橫幅才會在左上小卡和「跳過」下面
const f5CamZ = () => Math.max(360 / 160, SH / (VH - VTOP)) * 1.35 * (flCalm ? 1 : 1.16);
function f5CamTo(L, y, k = 1){ const z = f5CamZ() * k, B = houseBox(), top = B.top + 36; return Math.min(-5, Math.max(y - (L.Y - 6) - (top - SH / 2) / z, 14 - (B.bot - SH / 2) / z)); }   // 手機很矮時：先顧人的腳不被下面的訊息列蓋住
LFED.built = { x:it => { const O = f5Of(), [x, w] = f5Spot(it.f, O); return Math.round(x + w / 2); }, dur:() => 12500, leg:'看新蓋好的房間', crowd:3, start:L => { L.endX = L.X + 4; },
  calm:1, cam:(el, L) => { const uz = UZ || 1; /* 你放大過畫面：這段照一般大小演，橫幅和人才放得下，演完回到你放的大小 */ if (flCalm) return [0, f5BanCam(L), 1 / uz]; const a = flIO(flK(el, 800, 2600)), b = flIO(flK(el, 3000, 4600)); return [0, -5 * a + (f5BanCam(L) + 5) * b, (1 + .16 * a) / uz]; },   // 拉布之前就移好，停到最後（結尾本來就會變暗換場），橫幅收起來以前不會滑到小卡後面
  draw(L, el, now, h){ const X = L.X, Y = L.Y, O = f5Of(), k = L.it.f, [x, w, hh] = f5Spot(k, O), me = lfeMe(), pull = 4700, rv = el >= pull + 700, q = flIO(flK(el, pull, pull + 800)), T = `${OFFICE[k].n}${L.it.lv > 1 ? ` ${L.it.lv} 級` : ''}`;
    if (q < 1) f5Cloth(x - 2, O.gy - hh - 2, w + 4, hh + 1, now, q, 1);
    if (q <= 0) f5Bow(X, O.gy - hh / 2 - 4);
    // 領頭的工人走過來說好了
    const f = lfeW(el, 0, 1500, X + 74, X + 34); { const y = flMan(F5_WK[0], f.x, Y + 1, now, { left:true, moving:f.mv, armF:rv ? 4 : 0, expr:'happy', hop:rv ? flHop(flLoop(el, pull + 700, 950), 5) : null }); f5Hat(f.x, y, true); }
    const a = lfeW(el, 200, 2300, X - 92, X - 19), b = lfeW(el, 400, 2600, X - 112, X - 33), ten = lfeIn(el, 3000, pull), ph = el >= pull && el < pull + 500, cheer = rv && el < 11800;
    if (el >= 2900 && el < pull + 420) { const r1 = [a.x + 7, Y - 9], r0 = [x + 1, O.gy - hh + 6]; for (let i = 0; i <= 24; i++) { const u = i / 24; flPx(r0[0] + (r1[0] - r0[0]) * u, r0[1] + (r1[1] - r0[1]) * u + Math.sin(u * Math.PI) * (ten && el > 3600 ? 0 : 4), 2, 1, '#8a5a34'); } }
    if (me) flMan(me, b.x - (ph ? 4 : 0), Y + 2, now, { moving:b.mv, lean:0, armF:ten || ph ? 2 : cheer ? 4 : 0, armB:cheer ? 4 : 0, sq:ph ? 2 : 0, hop:cheer ? flHop(flLoop(el, pull + 900, 950), 5) : null, expr:rv ? 'happy' : 'normal' });
    flMan(h, a.x - (ph ? 5 : 0), Y, now, { moving:a.mv, armF:ten || ph ? 2 : cheer ? 4 : 0, armB:cheer ? 4 : 0, sq:ph ? 2 : 0, hop:cheer ? flHop(flLoop(el, pull + 700, 900), 7) : null, expr:rv ? 'happy' : 'normal' });
    [[-58, 0], [54, 1], [-72, 2]].forEach(([d, i]) => { const c = lfeW(el, 900 + i * 300, 2900 + i * 300, X + d + (d < 0 ? -40 : 40), X + d); flA(flK(el, 900 + i * 300, 1300 + i * 300), () => { const y = flMan(lfeWho(L, i), c.x, Y + 4, now, { left:d > 0, moving:c.mv, expr:rv ? 'happy' : 'normal' }); if (rv && !c.mv) flClap(lfeWho(L, i), c.x, y, now, i); }); });
    if (rv) { const cy = O.gy - hh / 2; flBurst(X, cy, el, pull + 700, 22, ['#ffe14d', '#ffffff', '#8fe08a', '#8fc4f0'], 7, 60, 900); flConf(X, Y, el, pull + 750, 30, 60); for (let i = 0; i < 4; i++) flTwk(x + (i * 7) % w, O.gy - hh + 4 + (i * 11) % hh, ((el + i * 370) % 1500) / 700); flBan(T, X, f5BanY(O, hh), flBack(flK(el, pull + 800, pull + 1150)) * (1 - flK(el, 11700, 12100)), el); }
    if (lfeIn(el, 1500, 3100)) lfeSay(f.x, Y - 42, '蓋好啦！來，布給你們拉！'); if (lfeIn(el, 3200, 3700)) lfeSay(a.x, Y - f5SayUp(hh), '三！'); if (lfeIn(el, 3700, 4200)) lfeSay(a.x, Y - f5SayUp(hh), '二！'); if (lfeIn(el, 4200, pull + 200)) lfeSay(a.x, Y - f5SayUp(hh), '一！'); if (lfeIn(el, 7200, 10800)) lfeSay(a.x, Y - f5SayUp(hh), F5_BL[k](), h); } };

// ---------- 三、年度大賞、拍賣會：頁面上半部的舞台換成會動的（172×112 格） ----------
const F5_RW = 172, F5_RH = 112; let F5_RM = null;
const gArt = (g, x, y, R) => { x = Math.round(x); y = Math.round(y); R.forEach(([a, d, w, h]) => cR(g, x + a - 2, y + d - 2, w + 4, h + 4, AK_OL)); R.forEach(([a, d, w, h, c]) => cR(g, x + a, y + d, w, h, c)); };
const gPut = (g, c, x, yb) => g.drawImage(c, Math.round(x - c.width / 2), Math.round(yb) - c.height);
// 人：影子、跳、舉手、拍手（跟大畫面同一套動作，只是畫在這一格裡）
function gMan(g, o, x, y, now, p = {}){ const [u, q] = p.hop || [0, 0]; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + 1, 8 - u * .4, 2.4, 0, 0, 7); g.fill(); const Y = y - u;
  const ck = p.clap != null, on = ck && Math.floor(now / 130 + p.clap) % 2, cp = ck ? (on ? 'clap' : 'chest') : 0; g.save(); if (q) { g.translate(0, Y); g.scale(1, 1 - q * .035); g.translate(0, -Y); } cS(g, o, x, Y, now, { left:!!p.left, moving:!!p.moving, expr:p.expr || 'happy', crouch:!!p.crouch, armF:p.armF || cp, armB:p.armB || cp }); g.restore();
  if (on) { cR(g, x - 9, Y - 11, 1, 2, '#fff6a8'); cR(g, x + 9, Y - 11, 1, 2, '#fff6a8'); } return Y; }
const gTwk = (g, x, y, k, c = '#fff6a8') => { if (k <= 0 || k >= 1) return; const s = Math.round(Math.sin(k * Math.PI) * 4); cR(g, x - s, y, s * 2 + 1, 1, c); cR(g, x, y - s, 1, s * 2 + 1, c); cR(g, x - 1, y - 1, 3, 3, '#ffffff'); };
function gBurst(g, x, y, q, n, cs, s, v = 44, l = 650){ if (q < 0 || q > l || flCalm) return; const k = q / l; g.save(); g.globalAlpha = 1 - k * k; for (let i = 0; i < n; i++) { const an = i / n * 6.283 + flR(i + s), d = flO(k) * v * (.55 + flR(i * 5 + s) * .5); cR(g, x + Math.cos(an) * d, y + Math.sin(an) * d * .8 + k * k * 10, k < .5 ? 2 : 1, k < .5 ? 2 : 1, cs[i % cs.length]); } g.restore(); }
function gConf(g, q, n = 40){ if (q < 0 || flCalm) return; for (let i = 0; i < n; i++) { const t = (q - flR(i) * 900) / 1000; if (t < 0) continue; const y = -4 + t * (24 + flR(i + 4) * 16); if (y > 84) continue; cR(g, 26 + flR(i * 3) * 142 + Math.sin(t * 4 + i) * 4, y, Math.floor(t * 8 + i) % 2 ? 2 : 1, Math.floor(t * 8 + i) % 2 ? 1 : 2, ['#ff8fa8', '#f7c94a', '#8fe08a', '#8fc4f0', '#ffffff'][i % 5]); } }
const f5Cup = c => akArt('f5_cup' + c, 11, 13, r => { const [a, b, d] = c ? ['#b8a0a0', '#e0d0d0', '#80686c'] : ['#f2c14e', '#ffec96', '#c89628']; r(2, 0, 7, 6, a); r(2, 0, 7, 1, b); r(3, 1, 1, 4, b); r(0, 1, 2, 3, d); r(9, 1, 2, 3, d); r(3, 6, 5, 1, d); r(5, 7, 1, 2, d); r(3, 9, 5, 1, a); r(2, 10, 7, 3, '#8a5a34'); });
// 光柱：從上面照下來的一塊
const gBeam = (g, x0, x, w, y, a, c = '255,244,190') => { g.fillStyle = `rgba(${c},${a})`; g.beginPath(); g.moveTo(x0 - 3, 14); g.lineTo(x0 + 3, 14); g.lineTo(x + w, y); g.lineTo(x - w, y); g.fill(); g.beginPath(); g.ellipse(x, y, w, 4, 0, 0, 7); g.fill(); };
// 台下的後腦勺：興奮的時候會跳、拍手；閃光燈
function gCrowd(g, now, on){ for (let i = 0; i < 14; i++) { const x = 4 + i * 12.6, y = 101 + i % 2 * 3 - (on ? cHop(now, i) : 0); cR(g, x - 2, y - 2, 12, 16, AK_OL); cR(g, x, y, 8, 7, ['#6a4430', '#e8b878', '#3a3a4a', '#a8622e', '#8a5a9a', '#d8d0c8'][i % 6]); cR(g, x, y, 8, 1, ['#8a6448', '#ffd8a0', '#5a5a70', '#c88248', '#aa7aba', '#ffffff'][i % 6]); cR(g, x - 1, y + 8, 10, 6, ['#4a6a9a', '#8a4a4a', '#4a7a5a'][i % 3]); if (on && Math.floor(now / 140 + i) % 2) [x - 3, x + 9].forEach(a => { cR(g, a - 2, y - 3, 6, 13, AK_OL); cR(g, a, y + 1, 2, 8, ['#4a6a9a', '#8a4a4a', '#4a7a5a'][i % 3]); cR(g, a, y - 1, 2, 2, '#f7c282'); }); } const f = Math.floor(now / 330), i = (f * 5) % 14; if (on && now % 330 < 70) { cR(g, 4 + i * 12.6, 92, 7, 7, '#ffffff'); cR(g, 2 + i * 12.6, 94, 11, 3, '#ffffff'); } }
function gStage(g, bg = '#2a2440', hi = '#3a3258'){ cR(g, 0, 0, F5_RW, F5_RH, '#2a1a28'); cR(g, 0, 10, F5_RW, 66, bg); for (let i = 0; i < 12; i++) cR(g, 4 + i * 15, 12, 6, 62, hi); cR(g, 0, 74, F5_RW, 20, '#b0703c'); cR(g, 0, 74, F5_RW, 2, '#e0a060'); for (let i = 0; i < 12; i++) cR(g, 6 + i * 15, 77, 1, 17, '#8a5430'); cR(g, 0, 94, F5_RW, 3, AK_OL); for (let i = 0; i < 9; i++) { cR(g, 6 + i * 20, 91, 5, 3, '#fff6c8'); } }
function gCurt(g, k){ const w = 86 * (1 - k * .84); [[0, 0], [F5_RW - w, 1]].forEach(([x, r]) => { cR(g, x, 9, w, 85, '#c83a3a'); for (let i = 3; i < w; i += 8) { cR(g, x + i, 9, 2, 85, '#8e2430'); cR(g, x + i + 3, 9, 1, 85, '#f07a5a'); } cR(g, r ? x - 2 : x + w, 9, 2, 85, AK_OL); }); cR(g, 0, 2, F5_RW, 9, '#a02830'); cR(g, 0, 10, F5_RW, 2, '#f2c14e'); for (let i = 0; i < 15; i++) { cR(g, 1 + i * 12, 12, 8, 4, '#a02830'); cR(g, 1 + i * 12, 15, 8, 1, '#7a1c26'); } cR(g, 0, 0, F5_RW, 2, AK_OL); }
const gRed = (g, x, y) => { cR(g, x, y, 1, 2, '#9ad8ff'); };

// 得獎：聚光燈在三個人之間晃 → 停在得獎的人身上 → 走上台領獎盃、舉起來；沒得獎的在旁邊拍手
const F5_AT = 2700;   // 幾毫秒揭曉
function f5Award(g, t, now, A){ const NX = [30, 62, 90], w = A.win, bad = A.bad, none = w < 0, rv = t >= F5_AT, q = t - F5_AT, PX = 122, walk = none ? 0 : flIO(flK(q, 500, 1500)), got = !none && q >= 1750;
  gStage(g, bad && rv ? '#3a1c2c' : '#2a2440', bad && rv ? '#4e2638' : '#3a3258');
  // 頒獎台和主持人
  gArt(g, PX - 12, 78, [[0, 0, 24, 10, '#c0cbdc'], [0, 0, 24, 2, '#e8eef6'], [0, 8, 24, 2, '#8b9bb4']]); { const hop = rv && !none ? cHop(now, 1) : 0; cP(g, 'host', 150, 90, true, hop); if (!rv) gArt(g, 136, 72 + Math.round(Math.sin(now / 200)), [[0, 0, 8, 6, '#ffffff'], [2, 2, 4, 1, '#e84570']]); }
  if (!got && !none) gPut(g, f5Cup(bad), PX, 80 + 2);
  // 入圍的三位
  A.P.forEach((L, i) => { const me = i === w, out = !me && rv; if (me) return; L.forEach((o, j) => gMan(g, o, NX[i] - j * 9, 89 + j * 2, now + i * 300, { expr:rv ? (none ? 'sad' : 'happy') : 'nervous', clap:out && !none && !bad ? i + j : null })); });
  const sway = t < 500 ? 0 : 1, c1 = 62 + Math.sin(t / 330) * 34 * sway, c2 = 62 - Math.sin(t / 290 + 1) * 34 * sway, wx = none ? PX : NX[w] + (PX - NX[w]) * walk, k = flIO(flK(q, -250, 150));
  if (!rv || k < 1) { gBeam(g, 40, c1 + (wx - c1) * k, 13, 91, .26); gBeam(g, 100, c2 + (wx - c2) * k, 13, 91, .26); } else gBeam(g, 86, wx, 15 + Math.sin(now / 400), got ? 80 : 91, .42, bad ? '255,120,110' : '255,244,190');
  if (!none) { const L = A.P[w], up = got && !bad && q > 2050; L.forEach((o, j) => { const x = wx - j * 13, y = 89 - (walk >= 1 ? 9 : walk > .86 ? 9 * (walk - .86) / .14 : 0) + j * (walk >= 1 ? 0 : 2), gone = walk > 0 && walk < 1; gMan(g, o, x, y, now, { moving:gone, expr:bad ? (rv ? 'sad' : 'nervous') : rv ? 'happy' : 'nervous', armF:up ? 4 : 0, armB:up && j === L.length - 1 ? 4 : 0, hop:q > 0 && q < 480 && !bad ? flHop(q, 6) : up ? flHop(flLoop(q, 2300 + j * 120, 1500), 4) : null }); if (bad && rv && Math.floor(now / 400) % 2) { cR(g, x + 8, y - 20, 2, 3, '#9ad8ff'); cR(g, x - 9, y - 17, 2, 3, '#9ad8ff'); } }); if (got) { const y = up ? 80 - 15 - Math.sin(flK(q, 2050, 2350) * 1.57) * 5 - flHop(flLoop(q, 2300, 1500), 4)[0] : 72; gPut(g, f5Cup(bad), wx + (up ? 0 : 9), y + 8); if (up) for (let i = 0; i < 3; i++) gTwk(g, wx - 10 + i * 10, y - 8 + (i % 2) * 9, ((now + i * 400) % 1300) / 700); } }
  if (rv && !none && !bad) { gBurst(g, NX[w], 72, q, 18, ['#ffe14d', '#ffffff', '#ff8fa8'], 5, 40, 620); gConf(g, q - 300, 44); }
  if (none && rv && q < 3000) { const y = 60 - Math.min(6, q / 60); gArt(g, 148, y, [[0, 0, 2, 7, '#f7c94a'], [0, 9, 2, 2, '#f7c94a']]); }
  gCurt(g, A.i ? 1 : flIO(flK(t, 150, 1050))); gCrowd(g, now, rv && !none && !bad); if (bad && rv) for (let i = 0; i < 4; i++) { const p = f3Lp(now, 1500, i * 370); g.globalAlpha = 1 - p; cR(g, 18 + i * 42, 94 - p * 10, 6, 5, '#ffffff'); cR(g, 19 + i * 42, 95 - p * 10, 1, 2, AK_OL); cR(g, 21 + i * 42, 95 - p * 10, 1, 2, AK_OL); cR(g, 23 + i * 42, 95 - p * 10, 1, 2, AK_OL); g.globalAlpha = 1; } }
// 會動的畫布：頁面關掉就停
function f5Room(id, fn, A){ const c = $(id); if (!c) return; const g = c.getContext('2d'), R = F5_RM = { id, t0:performance.now(), jump:t => { R.t0 = performance.now() - t; } }; g.imageSmoothingEnabled = false; const step = () => { if (F5_RM !== R || !c.isConnected) return; const n = performance.now(); try { g.clearRect(0, 0, F5_RW, F5_RH); fn(g, n - R.t0, n, A); } catch (e) { if (!scnErr++) console.error(e); } requestAnimationFrame(step); }; step(); }
const f5Cv = id => `<canvas class="f5r" id="${id}" width="${F5_RW}" height="${F5_RH}"></canvas>`;
const F5_BOSS = [{ seed:'f5-b0', name:'', sex:'m', age:50, _cloth:'#c98a2c' }, { seed:'f5-b1', name:'', sex:'f', age:42, _cloth:'#7a8ab0' }];

let AW_WAIT = 0;   // 有整頁劇情正在演：演完才開頒獎
function f5AwardShow(aw){ const h = H(); let i = 0; AW_ON = 1; if (DR || $('thea')) { AW_WAIT = 1; const t = setInterval(() => { if (DR || $('thea')) return; clearInterval(t); AW_WAIT = 0; if (S && S.awM && H() === h) f5AwardShow(aw); else AW_ON = 0; }, 400); return; } qPark(); const Y0 = ((S.awHist || []).slice(-1)[0] || {}).y || curY();   /* 頒獎那一年：翻到下一個獎時已經換年，標題不能跟著變 */
  const show = () => { const a = aw[i], ag = /事務所/.test(a[0]), pal = /搭檔/.test(a[0]), rvA = (k, s) => { const n = npc(k); return n && n.alive && !n.gone ? n : fakeLook(k + (n ? 'b' : ''), s); }, rv = rvA('rival', 'm'), rv2 = rvA('rival2', 'f'), tO = performance.now(); let tR = 0;
    const nom = ag ? [[S.rivals[0].n, '金獅', [F5_BOSS[0]]], [agName() + '事務所', '你家', [bossP(), h]], [S.rivals[1].n, '銀月', [F5_BOSS[1]]]] : [[rv.name || '金獅的勇者', '金獅', pal ? [rv, F5_BOSS[0]] : [rv]], [h.name, '你家', pal ? [h, bossP()] : [h]], [rv2.name || '銀月的勇者', '銀月', pal ? [rv2, F5_BOSS[1]] : [rv2]]];
    const none = !a[1] && /^從缺/.test(a[2]), win = a[1] ? 1 : none ? -1 : a[4] === 2 ? 2 : 0, wn = a[1] ? (pal ? `${agName()}＆${h.name}` : ag ? agName() + '事務所' : h.name) : none ? '從缺' : a[2].replace(/（.*$/, '');
    const say0 = a[1] && !a[3] ? `謝謝大家……<br>最要謝謝的，是${esc(agName())}老闆。` : a[1] && a[3] ? '……老闆，大家都知道了喔' : heroSay(pickS(none ? ['今年沒有人得獎啊……', '明年換我們上台！'] : ['恭喜他們……', '下次一定是我們！', '嗯，明年再來']));   // 直接寫在頁面上，先換成他的口氣（§I7-8）
    e10Pop(`<div class="f5w">${f5Cv('f5Aw')}<div class="pb ns f5t">${esc(a[0].replace(/^年度/, ''))}</div><div class="f5b" id="f5B">得獎的是……</div></div>
      <div class="f5n">${nom.map((x, k) => `<span class="pb ns${k === 1 ? ' me' : ''}" data-k="${k}"><b>${x[1]}</b>${esc(x[0].slice(0, 6))}</span>`).join('')}</div>
      <div class="tbh f5s" id="f5S"><span class="pb ns">${pimg(h)}</span><div class="pb ns">${say0}</div></div>
      <div class="awd">${aw.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><button class="pb tgo" id="awN">${i < aw.length - 1 ? '下一個獎 ›' : '知道了'}</button>`, `年度大賞・王都大劇院（第 ${Y0} 年）`, '代表作');
    let on = 0; f5Room('f5Aw', (g, t, now, A) => { f5Award(g, t, now, A); if (!on && t >= F5_AT) { on = 1; const b = $('f5B'); b.textContent = none ? '從缺！' : wn + '！'; b.classList.add(a[3] ? 'r' : 'on'); document.querySelectorAll('.f5n span').forEach(e => e.classList.toggle('lit', +e.dataset.k === win)); } if (on === 1 && t >= F5_AT + (none ? 500 : 2100)) { on = 2; $('f5S').classList.add('on'); } }, { P:nom.map(x => x[2]), win, bad:a[3] ? 1 : 0, i });
    $('awN').onclick = () => { if (performance.now() - tO < 300 || tR && performance.now() - tR < 400) return;   /* 連點：不會一下跳過兩個 */ if (!on && F5_RM && F5_RM.id === 'f5Aw') { tR = performance.now(); F5_RM.jump(F5_AT); return; }   /* 還沒揭曉就按：先跳到揭曉，不會漏看是誰 */ closeMission(); if (++i < aw.length) setTimeout(show, 40); else AW_ON = 0; }; };
  AW_ON = 1; show(); }

// 拍賣會：台上主持人敲槌、東西放在絨布台上打燈；台下四個買家，誰出價誰就舉牌
function f5Pad(g, x, y, up, c, me){ const Y = y - 22 - 7 * flBack(up); cR(g, x + 5, Y + 8, 4, 14 + 6 * up, AK_OL); cR(g, x + 6, Y + 8, 2, 13 + 6 * up, '#c08a54'); gArt(g, x + 1, Y, [[0, 0, 12, 8, c], [0, 0, 12, 1, '#ffffff']]); if (me) { cR(g, x + 5, Y + 2, 4, 4, '#f7c94a'); cR(g, x + 6, Y + 1, 2, 6, '#f7c94a'); } else for (let i = 0; i < 3; i++) cR(g, x + 3 + i * 3, Y + 3, 2, 2, AK_OL); }
function f5Auc(g, t, now, A){ gStage(g, '#2f5a68', '#3a6c7a'); const HX = 46, IX = 112, sold = A.sold, bang = sold ? [250, 700, 1250] : A.warn ? [200, 1300] : [], bi = bang.findIndex(b => (A.warn ? now - A.wt : t) >= b - 160 && (A.warn ? now - A.wt : t) < b + 220), bq = bi >= 0 ? (A.warn ? now - A.wt : t) - bang[bi] : -999;
  gBeam(g, 150, IX, 20, 80, .3); gBeam(g, 78, IX, 20, 80, .22);
  // 主持人和槌子
  cP(g, 'host', HX, 73, false, sold && t > 1300 ? cHop(now, 2) : 0); gArt(g, HX - 17, 73, [[0, 0, 34, 20, '#a8703f'], [0, 0, 34, 3, '#e2b07a'], [3, 6, 28, 11, '#c08a54'], [15, 8, 4, 6, '#f7c94a']]); { const dn = bq >= 0 ? 1 : 0, wind = bq < 0 && bq > -160; const y = 58 + (dn ? 6 : wind ? -7 : 0); gArt(g, HX + 9, y, [[0, 0, 9, 5, '#f2c14e'], [0, 0, 9, 1, '#fff3a0'], [-6, 2, 6, 2, '#a8703f']]); if (dn) gBurst(g, HX + 14, 71, bq, 10, ['#ffffff', '#ffe14d'], bi + 1, 20, 220); }
  // 絨布台、東西：慢慢轉亮光；成交後飛到得標的人那邊
  const X = [21, 64, 107, 142], bx = A.to >= 0 ? X[A.to] : IX, fly = sold && A.to >= 0 ? flIO(flK(t, 1700, 2500)) : 0; gArt(g, IX - 16, 62, [[0, 0, 32, 30, '#8a5a9a'], [0, 0, 32, 4, '#c83a5a'], [0, 4, 32, 2, '#f2c14e'], [2, 8, 2, 20, '#6a4078'], [12, 8, 2, 20, '#6a4078'], [22, 8, 2, 20, '#6a4078']]);
  { const x = IX + (bx - IX) * fly, y = 59 - Math.round(Math.sin(now / 450) * 1.5) + (22) * fly - Math.sin(fly * 3.14) * 26, s = (fly > .9 ? 1 - (fly - .9) * 6 : 1) * (t < 260 ? flBack(flK(t, 0, 260)) : 1); if (s > 0 && A.im && A.im.complete && A.im.naturalWidth) g.drawImage(A.im, Math.round(x - 12 * s), Math.round(y - 24 * s), Math.round(24 * s), Math.round(24 * s)); if (fly < .9) for (let i = 0; i < 3; i++) gTwk(g, x - 14 + i * 14, y - 22 + (i % 2) * 14, ((now + i * 500) % 1700) / 800); }
  gCurt(g, A.op ? flIO(flK(t, 100, 900)) : 1);
  // 台下的買家（面對我們的第一排）
  A.P.forEach((o, i) => { const win = sold && A.to === i && t > 1300, up = A.bid.reduce((m, b) => b.i === i ? Math.max(m, flK(t, b.t, b.t + 180) * (b.keep ? 1 : 1 - flK(t, b.t + 700, b.t + 900))) : m, 0), y = 106; if (up > 0) f5Pad(g, X[i], y, up, ['#f2a33a', '#c0cbdc', '#8a5a9a', '#5ca0e8'][i], i === 3); gMan(g, o, X[i], y, now + i * 211, { armF:up > .3 ? 4 : 0, armB:win ? 4 : 0, hop:win ? flHop(flLoop(t, 1300, 850), 6) : up > 0 && up < 1 ? flHop(200, 3) : null, expr:win ? 'happy' : sold && A.to >= 0 ? 'sad' : up > 0 ? 'happy' : 'normal' }); if (i === 3) gMan(g, H(), X[i] + 17, y - 1, now, { expr:win ? 'happy' : 'nervous', hop:win ? flHop(flLoop(t, 1400, 850), 5) : null }); });
  if (sold && A.to === 3) gConf(g, t - 1300, 40); }
// 這一頁畫的時候：從上一頁到現在，誰舉了牌（你先、別人再加）
let F5_AL = null;
function f5AucStage(sold){ const A = S.auc, L = A.lots[A.i], N = [S.rivals[0].n, S.rivals[1].n, '神秘買家', 'me'], p = F5_AL && F5_AL.A === A && F5_AL.i === A.i ? F5_AL.last : {}, bid = []; if (A.last.me && A.last.me !== p.me) bid.push({ i:3, t:120 }); N.slice(0, 3).forEach((n, i) => { if (A.last[n] && A.last[n] !== p[n]) bid.push({ i, t:bid.length ? 950 : 250 }); });
  const op = !F5_AL || F5_AL.A !== A; F5_AL = { A, i:A.i, last:Object.assign({}, A.last) }; if (!sold && A.by) { const t = N.indexOf(A.by === 'me' ? 'me' : A.by), b = bid.filter(x => x.i === t).pop(); if (b) b.keep = 1; else if (t >= 0) bid.push({ i:t, t:-999, keep:1 }); }   // 現在出價最高的人，牌子一直舉著
  const on = (id, sx) => { const n = npc(id); return n && n.alive && !n.gone ? n : fakeLook(id + (n ? 'b' : ''), sx); }, rv = on('rival', 'm'), rv2 = on('rival2', 'f') /* 過世、引退的不會來 */, im = new Image(), m = /src="([^"]+)"/.exec(lotIc(L)); if (m) im.src = m[1];
  return { P:[rv, rv2, fakeLook('mystery', 'm'), bossP()], bid, sold:!!sold, to:sold && A.by ? N.indexOf(A.by) : -1, im, op }; }
{ const st = document.createElement('style'); st.textContent = `#mission .f5w,#mIn .f5w{position:relative;border:3px solid #3f2631;border-radius:6px;overflow:hidden;line-height:0}.f5r{display:block;width:100%;image-rendering:pixelated}
.f5w .f5t{position:absolute;left:50%;top:5px;transform:translateX(-50%);padding:2px 16px;background-color:#ffec96;font-size:16px;line-height:1.4;white-space:nowrap}
.f5w .f5b{position:absolute;left:50%;top:21%;transform:translateX(-50%);padding:3px 14px;background:#fff6e8;border:3px solid #3f2631;border-radius:6px;font-size:16px;line-height:1.4;color:#3f2631;white-space:nowrap}.f5w .f5b.on,.f5w .f5b.r{animation:f5pop .3s;font-size:19px;background:#ffec96;color:#c02a2a}.f5w .f5b.r{background:#e84537;color:#fff}@keyframes f5pop{0%{transform:translateX(-50%) scale(.5)}70%{transform:translateX(-50%) scale(1.15)}100%{transform:translateX(-50%)}}
.f5n{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.f5n span{display:flex;flex-direction:column;align-items:center;font-size:13px;padding:3px 4px;background-color:#fff}.f5n span b{font-size:12px;color:#7a5a48;font-weight:400}.f5n span.me{background-color:#d6e8fb}.f5n span.lit{background-color:#ffec96;box-shadow:0 0 0 3px #f2a33a}
.f5s{visibility:hidden}.f5s.on{visibility:visible;animation:f5up .25s}@keyframes f5up{0%{transform:translateY(8px)}100%{transform:none}}
.f5l{position:absolute;left:5px;top:5px;display:flex;gap:4px;line-height:0}.f5l .pb{padding:2px;background-color:#fbf0d2}.f5l img{width:20px;height:20px;image-rendering:pixelated}.f5h .f5b{top:19%;left:35%}#mission .auc3 [data-ab=next]{grid-column:1/-1}.f5h .f5b small{font-size:12px;margin-left:6px}#mission .aug.f5g>div{padding:3px 2px}#mission .aug.f5g b{font-size:15px}.f5l .on{box-shadow:0 0 0 3px #f7c94a}`; document.head.appendChild(st); }

// ---------- 四、接到真正的事件 §H2-演 §H3-5-演 §名-3 ----------
// 升格、蓋好：事情當下就算（報酬、房間馬上生效），只有訊息等演完才寫。記在 S.f5P（重新整理不會不見）；演完、按跳過、太久沒機會演、離線回來，都會寫出來，而且只寫一次
const F5_KS = ['rank', 'built'];
Object.assign(LFE_TTL, { rank:3, built:2 });
Object.assign(LFE_ME, { rank:n => `跟${n}一起掛招牌`, built:n => `跟${n}一起揭幕` });
// 新手前兩個月照教學走不插進來演；等到期限也演不到的，當場就寫
const f5Late = k => typeof t1Safe === 'function' && t1Safe() && dk() + LFE_TTL[k] < 2 * WK, rkDot = () => { try { $('dOffice').classList.add('on'); } catch (e) {} };
function rkEv(t, r0){ if (rankOf() >= UNLOCK.legend) S.legend = 1; if (offline || f5Late('rank')) { f5Flush('rank'); ev('good', '晉升', t); rkDot(); return; } const q = (S.f5P || []).find(x => x.k === 'rank'); if (!q && rankOf() <= (S.rkTop || 0)) { ev('good', '晉升', t); rkDot(); return; }   /* 名聲掉過又升回來：招牌以前掛過了，直接多一顆星，不再演一次 */ if (q) { q.m.push(t); q.r0 = Math.min(q.r0, r0); (S.lfeQ || []).forEach(x => { if (x.k === 'rank') x.r0 = q.r0; }); return; }   // 還沒演又升一級：只演一次，演的是最新的等級，兩行訊息都會寫
  S.f5P = (S.f5P || []).concat({ k:'rank', r0, m:[t], at:dk() }); lfeAdd('rank', { r0, hr:99 }); }
// 名聲掉到降級：寫一行、記住最高掛過第幾級（升回來不重演）。升格還沒演就掉下來的，存著的升格訊息一起改，不會說升到已經沒有的等級
function rkDown(r0, r1){ const q = (S.f5P || []).find(x => x.k === 'rank'); let from = r0;
  if (q && !(LFE && LFE.k === 'rank')) { if (r1 > q.r0) { q.m = q.m.filter(t => !RANKS.slice(r1 + 1).some(x => t.includes(`「${x[1]}」`))); if (!q.m.length) q.m = [`你的事務所升格為「${RANKS[r1][1]}」${unlockMsg(r1)}`]; return; } S.f5P = S.f5P.filter(x => x !== q); S.lfeQ = (S.lfeQ || []).filter(x => x.k !== 'rank'); from = q.r0; }
  S.rkTop = Math.max(S.rkTop || 0, from); if (r1 >= from) return; const a = stageOf(from), b = stageOf(r1);
  ev('bad', '事務所', `名聲掉了，事務所降回「${RANKS[r1][1]}」，${Math.max(1, a) !== Math.max(1, b) ? '房子和招牌都換回以前的樣子' : a !== b ? '招牌換回以前那塊' : `招牌少了${from - r1 > 1 ? '兩' : '一'}顆星`}`); }
function bdEv(f, lv, t){ if (offline || f5Late('built')) { ev('good', '施工', t); return; } S.f5P = (S.f5P || []).concat({ k:'built', f, m:[t], at:dk() }); lfeAdd('built', { f, lv, hr:99 }); }
// 把還沒寫的寫出來（k 不給＝全部；f＝哪一間）
let F5_FL = null, F5_NF = 0;
function f5Flush(k, f){ const A = (S && S.f5P) || []; if (!A.length) return; const hit = x => (!k || x.k === k) && (f == null || x.f === f), go = A.filter(hit); if (!go.length) return; S.f5P = A.filter(x => !hit(x)); if (S.lfeQ) S.lfeQ = S.lfeQ.filter(x => !(F5_KS.includes(x.k) && hit(x)));
  if (go.some(x => x.k === 'rank')) rkDot();   // 事務所的紅點也等招牌掛好才亮
  go.forEach(x => { if (x.k === 'built' && !F5_NF && !offline) F5_FL = { f:x.f, t:performance.now() }; });   // 沒等到揭幕、或按了跳過：布自己滑下來
  go.forEach(x => x.m.forEach(t => ev('good', x.k === 'rank' ? '晉升' : '施工', t))); if (!offline) { save(); renderAll(); } }
{ const k0 = lfeOk; lfeOk = function(it, h){ if (!F5_KS.includes(it.k)) return k0(it, h); if (stkOn(h)) it.at = dk() + (it.k === 'built' && (S.lfeQ || []).some(x => x.k === 'rank') ? 1 : 0); else if (S.f4Wk === dk()) it.at = Math.max(it.at, dk());   /* 這週已經演過別的大事：不算進等的期限，後面排著的不會過期 */   /* 罷工中先不演（defcall.js）：期限從罷工做完才算，先掛招牌、再揭幕 */
  if (!k0(it, h) || !(S.f5P || []).some(x => x.k === it.k && x.f === it.f) || (it.k === 'rank' && rankOf() <= it.r0) || (it.k === 'built' && !((S.office[it.f] || 0) >= it.lv))) return false;
  const w = dk() - it.at, Q = S.lfeQ || []; it.hr = !stkOn(h) && f4Hr(it.k, w) && !f4Wait() && !['dead', 'retired', 'left', 'dying'].includes(h.act) && !h.dlv && !h.hw && !famGrief(h) /* 家裡剛出事不慶祝 */ && S.f4Wk !== dk() /* 一週最多演一段大的 */ && !(S.f4P || []).length && !Q.some(x => x.k === 'first' || (it.k === 'built' && x.k === 'rank' && w < 2)) && (lfeMe() || w >= LFE_TTL[it.k]) && !(typeof t1Safe === 'function' && t1Safe()) /* 新手前兩個月照教學走，等不到就直接寫 */ ? 0 : 99; return true; }; }
// 早上要出門前、人在屋裡也能演（跟大事四段同一套）；不能演了（過期、換人、名聲掉回去）就直接寫
function f5Pend(){ if (!S || offline || LFE || !S.f5P || !S.f5P.length) return; const h = H(); if (!h) return;
  const it = (S.lfeQ || []).find(x => F5_KS.includes(x.k) && lfeOk(x, h) && !x.hr); if (it && !(GPM && !GPM.done || trkOn() /* §I2-3k */) && flCan1(h) && (!h.leg || !V.exiting)) { flOut(); lfeStart(it, 0); return; }
  S.f5P.slice().forEach(x => { if (!(S.lfeQ || []).some(y => y.k === x.k && y.f === x.f && lfeOk(y, h))) f5Flush(x.k, x.f); }); }
{ const t0 = lfeTick; lfeTick = function(){ try { f5Pend(); f5AwTick(); } catch (e) { console.error(e); } return t0.apply(this, arguments); }; }
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, on = L && F5_KS.includes(L.k), ex = V.exiting; if (on) { S.f4Wk = dk(); F5_HID = 0; } const r = e0.apply(this, arguments); if (on) { F5_NF = L.c >= 5500 ? 1 : 0; f5Flush(L.k, L.it.f); F5_NF = 0; if (!offline) { if (ex) V.lastRaw = 'vil'; const h = H(); if (hourOf() < 7 && ['hunt', 'mission'].includes(h.act) && !h.leg && h.dlyHang !== dk()) { V.f4St = dk(); VD.__f4 = V.x; VT.__f4 = V.t || 0; } } } return r; }; }
{ const t0 = tfFlushOff; tfFlushOff = function(){ t0(); f5Flush(); awFlush(); }; }   // 離線回來要補算：先把還沒寫的寫完
// 蓋好了、還沒揭幕：先用布蓋著（畫在房子和置物櫃前面、街上的人後面）
function f5Veil(now){ const O = f5Of(), P = S.f5P || []; if (O && F5_FL) { const q = (performance.now() - F5_FL.t) / 900; if (q >= 1) F5_FL = null; else { const [a, b, hh] = f5Spot(F5_FL.f, O); f5Cloth(a - 2, O.gy - hh - 2, b + 4, hh + 1, now, clamp(q, 0, 1), 1); } } if (O) P.forEach(x => { if (x.k !== 'built' || LFE && LFE.k === 'built' && LFE.it.f === x.f) return; const [a, b, hh] = f5Spot(x.f, O); f5Cloth(a - 2, O.gy - hh - 2, b + 4, hh + 1, now); f5Bow(a + b / 2, O.gy - hh / 2 - 4); }); }
// 施工的鷹架、工人：畫在街上的人後面
{ const v0 = drawVilGuests; drawVilGuests = function(now){ try { f5SiteDraw(now); f5Veil(now); } catch (e) { if (!scnErr++) console.error(e); } v0(now); }; }
// 年度大賞：那一段寫的訊息、他說的話先收在 S.awM，看完最後一個獎（或按叉叉、重新整理）才寫
let AW_H = 0, AW_ON = 0;
const awHold = on => { AW_H = on; if (on) S.awM = S.awM || []; }, awTell = t => { S.awM.push(['say', t]); AW_ON = 1; };
{ const a0 = addMsg; addMsg = function(kind, text, tag){ if (AW_H && !offline && String(kind).startsWith('ev')) { S.awM.push([kind, text, tag, { d:S.day, hr:Math.round(hourOf() * 6) / 6, w:dk() }]); return; } return a0.apply(this, arguments); }; }
function awFlush(){ const A = S && S.awM; if (!A) return; S.awM = null; AW_H = AW_ON = 0; A.forEach(([k, t, g, at]) => { if (k === 'say') { if (!offline) say(t); } else { const n = S.msgs[S.msgs.length - 1]; addMsg(k, t, g); const m = S.msgs[S.msgs.length - 1]; if (at && m && m !== n) Object.assign(m, at); } });   /* 日期照頒獎那天，不會變成隔年一月 */ if (!offline) { save(); renderAll(); } }
let AW_T = 0;
function f5AwTick(){ AW_H = 0;   /* 頒獎算到一半出錯也不會一直收著 */ if (AW_WAIT) { AW_T = 0; return; } if (AW_ON) { const t = performance.now(); if ($('mission').classList.contains('on')) AW_T = t; else if (t - AW_T > 700) { if (AW_T) AW_ON = 0; else AW_T = t; } return; } AW_T = 0;   /* 用叉叉、點旁邊關掉的：過一下就當看完 */
  if (S && S.awM && !offline && !AW_H && !AW_ON && !document.getElementById('opCv') /* 開場蓋著先不說話 */) awFlush(); }
