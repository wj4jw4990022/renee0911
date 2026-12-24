// §I4-10 第五批新動畫 8 項（方絢 12/22「三種全部做，照建議先後」；12/23 看過影片和事件順序表選「可以，全部做進遊戲」）
//   要停一下看的：① 生日（f9bday）② 心願達成（TS：wish）③ 醜聞號外（f9news）④ 過年煙火（f9year）
//   在村子裡自己發生的：⑤ 下雨 ⑥ 早上開店、傍晚點路燈 ⑦ 冬天堆雪人 ⑧ 貓睡屋頂、狗跟著他
//   只管畫面，不改數值；沿用 feel.js～feel8.js 的小工具（要接在 feel8.js 後面）
'use strict';

// ---------- 小東西 ----------
const F9_KID = [{ seed:'kid-a', name:'', sex:'f', age:9, _cloth:'#f28fb0' }, { seed:'kid-b', name:'', sex:'m', age:8, _cloth:'#6fcf97' }, { seed:'f9-kid', name:'', sex:'m', age:8, _cloth:'#f0953a' }];
const f9Cake = () => akArt('f9_cake', 11, 6, r => { r(1, 0, 9, 3, '#fff6e8'); r(1, 0, 9, 1, '#ffffff'); r(2, 2, 2, 2, '#ff9ab0'); r(7, 2, 2, 2, '#ff9ab0'); r(1, 3, 9, 2, '#e8b070'); r(4, 3, 2, 1, '#ff9ab0'); r(0, 5, 11, 1, '#d8e0ea'); });   // 草莓鮮奶油蛋糕
// 蛋糕：三根蠟燭，out＝吹熄了幾毫秒（負的＝還亮著）
function f9CakeAt(x, y, now, out){ const X = Math.round(x), Y = Math.round(y), D = [-3, 0, 3]; flPx(X - 5, Y - 11, 10, 5, '#3f2631'); D.forEach((d, i) => flPx(X + d - 1, Y - 10, 2, 4, ['#8fc4f0', '#ff8fa8', '#8fe08a'][i])); flPut(f9Cake(), X, Y);
  D.forEach((d, i) => { if (out < 0) { const f = Math.floor(now / 110 + i * 2) % 3; flPx(X + d - 1, Y - 13 - (f === 1 ? 1 : 0), 2, 3, '#f0953a'); flPx(X + d - (f === 2 ? 1 : 0), Y - 12, 1, 2, '#fff3a0'); }
    else for (let j = 0; j < 2; j++) { const k = ((out + j * 420 + i * 90) % 900) / 900; if (out < 2600) flA((1 - k) * .7 * (1 - flK(out, 2000, 2600)), () => flPx(X + d - 1 + Math.sin(k * 6 + i) * 2, Y - 12 - k * 12, 2, 2, '#e8e8f0')); } }); }
const f9PaperC = () => akArt('f9_paper', 11, 8, r => { r(0, 0, 11, 8, '#fff6e8'); r(1, 1, 9, 2, '#3f2631'); r(1, 4, 4, 3, '#b9a98a'); r(6, 4, 4, 1, '#b9a98a'); r(6, 6, 4, 1, '#b9a98a'); });
const f9Open2 = () => akArt('f9_open2', 13, 5, r => { r(0, 0, 13, 5, '#fff6e8'); r(6, 0, 1, 5, '#d8c8a8'); r(1, 1, 4, 1, '#3f2631'); r(1, 3, 4, 1, '#b9a98a'); r(8, 1, 4, 3, '#b9a98a'); });   // 打開的報紙（矮一點，不擋臉）
// §I4-10-雨 傘（12/24 重畫，方絢「拿傘的畫面不自然」）：st 0 收著、1 開一半、2 全開；c＝[傘面, 亮面, 暗面]
const f9Umb = (c, st = 2) => akArt('f9_umb' + st + c[0], st > 1 ? 21 : st ? 13 : 5, st > 1 ? 11 : 12, r => {
  if (!st) { r(2, 0, 1, 2, '#e9dcc4'); r(1, 2, 3, 9, c[0]); r(1, 3, 1, 7, c[1]); r(3, 3, 1, 8, c[2]); r(2, 11, 1, 1, c[2]); return; }
  if (st < 2) { r(6, 0, 1, 2, '#e9dcc4'); r(5, 2, 3, 2, c[0]); r(3, 4, 7, 3, c[0]); r(1, 7, 11, 3, c[0]); r(0, 10, 3, 2, c[0]); r(5, 10, 3, 2, c[0]); r(10, 10, 3, 2, c[0]); r(4, 4, 1, 6, c[1]); r(9, 4, 1, 6, c[2]); r(10, 7, 2, 4, c[2]); return; }
  r(10, 0, 1, 2, '#e9dcc4'); r(7, 2, 7, 1, c[0]); r(5, 3, 11, 1, c[0]); r(3, 4, 15, 1, c[0]); r(2, 5, 17, 1, c[0]); r(1, 6, 19, 1, c[0]); r(0, 7, 21, 2, c[0]);
  r(0, 9, 5, 1, c[0]); r(7, 9, 7, 1, c[0]); r(16, 9, 5, 1, c[0]); r(1, 10, 3, 1, c[2]); r(8, 10, 5, 1, c[2]); r(17, 10, 3, 1, c[2]);   // 傘面圓頂、下緣波浪
  r(14, 3, 2, 1, c[2]); r(15, 4, 3, 1, c[2]); r(15, 5, 4, 1, c[2]); r(16, 6, 4, 1, c[2]); r(16, 7, 5, 3, c[2]);   // 背光那一片
  r(6, 3, 3, 1, c[1]); r(4, 4, 3, 1, c[1]); r(3, 5, 3, 1, c[1]); r(2, 6, 3, 1, c[1]); r(2, 7, 1, 1, c[1]);   // 亮面
  [[8, 3, 1], [7, 4, 2], [6, 6, 3], [12, 3, 1], [13, 4, 2], [14, 6, 3]].forEach(([x, y, h]) => r(x, y, 1, h, c[2])); });   // 傘骨
const F9_UC = [['#d8473a', '#ff8a6a', '#a82a2e'], ['#4082c8', '#8fc4f0', '#2c5a96'], ['#e8a62e', '#ffe08a', '#b8741e'], ['#5a9a4a', '#9ad07a', '#3a7038'], ['#9a6ab8', '#cfa0e6', '#6e4690'], ['#c8a878', '#ecd8ae', '#94744a']];
// 拿傘的人：先畫人，再畫傘柄（用他原本那隻手握著），最後傘面罩在頭上，跟著腳步一起上下。k＝打開多少（0 沒拿、1 全開）；z＝大小（小孩）
function f9UmbAt(o, x, y, now, k, ci, mv, left, z = 1){ if (k <= 0) return; const d = left ? -1 : 1, b = mv ? Math.floor(now / 140) % 2 : Math.floor(now / 900) % 2 && 0, c = F9_UC[ci % F9_UC.length], st = k < .4 ? 0 : k < .8 ? 1 : 2; if (SCE.pp.length < 60) SCE.pp.push([x + d * 5, y - 18]);   /* 晚上窗戶的光不要蓋在傘上；跟人那一框（腳上 17 格）剛好接著，不能重疊，重疊的地方會變回亮的 */
  ctx.save(); ctx.translate(Math.round(x), Math.round(y) - b); ctx.scale(d * z, z); if (k < .2) ctx.globalAlpha *= k / .2;
  const q = (a, e, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, e, w, h); };
  q(4, -18, 5, 17, '#3f2631'); q(5, -18, 2, 16, '#c89a64'); q(5, -18, 1, 16, '#e6c08c');   // 木頭傘柄：一直到他原本那隻手
  q(4, -3, 2, 2, flSkin(o));   // 他原本的手蓋在傘柄上（每個人的手都在腳上 2～3 格、往前 4～5 格）；不另外畫一隻，不然同一邊會有兩隻手（方絢 12/24）
  const u = f9Umb(c, st); ctx.drawImage(u, Math.round(6 - u.width / 2), -14 - (st > 1 ? 13 : 12));
  if (st > 1) for (let j = 0; j < 2; j++) { const w = ((now + j * 430 + ci * 170) % 860) / 860; if (w < .8) { q(j ? 15 : -7, -13 + Math.round(w * w * 12), 1, 2, '#cfe8fb'); } }   // 雨水從傘的兩邊滴下來
  ctx.restore(); }
// 手舉到頭上時，把身體旁邊原本的手收掉，不然會多出手。m＝1 只收前面那隻、2 兩隻都收
let F9_NH = 0; const F9_NC = new WeakMap();
{ const k0 = kenCanvas; kenCanvas = function(h){ const cv = k0.apply(this, arguments); if (!F9_NH) return cv; let M = F9_NC.get(cv); if (!M) F9_NC.set(cv, M = {}); if (M[F9_NH]) return M[F9_NH];
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data, S1 = parseInt(flSkin(h).slice(1), 16); g.fillStyle = '#3f2631';
  for (let y = KEN_FOOT - 5; y < KEN_FOOT; y++) for (let x = 14; x < 36; x++) { const i = (y * c.width + x) * 4, dx = x - 24; if (D[i + 3] && (D[i] << 16 | D[i + 1] << 8 | D[i + 2]) === S1 && (dx >= 3 || F9_NH > 1 && dx <= -4)) g.fillRect(x, y, 1, 1); }
  return M[F9_NH] = c; }; }
// 真的村民（map.js drawVillage 叫）：下雨了一個一個把傘打開，雨停了再收起來。回傳傘撐開多少，名牌和泡泡照這個往上抬
const f9UmbN = n => { let v = 0; for (const c of String(n.id || n.seed || '')) v = (v * 31 + c.charCodeAt(0)) % 9973; return n.kidh ? 2 : v; };   // 每個人固定拿自己那把（照他自己的編號，不照現在第幾個）
const F9_US = new Map();   // 每個人的傘現在開多少（照編號記，只在記憶體裡）：從街上換成迎接、來找他時接著同一把，不會突然不見
const f9UmbIf = (n, x, y, now, mv, left) => f9VilUmb(n, x, y, now, mv, left) > .5 ? 10 : 0;   // 另外畫的村民（迎接、道謝、來找他、陪他聊天、送便當）；回傳名牌、表情要抬高幾格
function f9VilUmb(n, x, y, now, mv, left){ const i = f9UmbN(n), wet = f9Wet(), T = performance.now(); let p = F9_US.get(n.id); if (!p) F9_US.set(n.id, p = {}); const t = p.umT == null ? T : p.umT, dt = clamp(T - t, 0, 100); p.umT = T; if (p.um == null || T - t > 1500) { p.um = wet ? 1 : 0; p.umW = 0; }   /* 剛走進畫面的：早就撐好了 */
  if (S.paused) { /* 停著 */ } else if (wet ? p.um < 1 : p.um > 0) { p.umW += dt; if (p.umW > 200 + (i * 7 % 10) * 160) p.um = clamp(p.um + (wet ? dt : -dt) / 520, 0, 1); } else p.umW = 0;
  if (p.um > 0) f9UmbAt(n, x, y, now, p.um, i, mv, left); return p.um; }
const f9CatZ = f => haSpr('f9_catz' + f, f ? ['..........', '...ooooo..', 'n.ooooooon', 'nnooooonno', 'nknonooooo', '.nnoooooo.'] : ['...oooo...', '..oooooo..', 'n.oooooon.', 'nnooooonno', 'nknonooooo', '.nnoooooo.'], { n:'#f0953a', o:'#e0853a', k:'#3f2631' });   // 縮成一團的橘貓
const f9Dog = f => haSpr('f9_dog' + f, f === 2 ? ['bb.....', 'bBbb...', 'kBbbt..', 'wwBbbb.', '.wbbbb.', '.wbbbbb', '.b.bbbb'] : ['.....bb...', f ? 't....bBbb.' : '.t...bBbbk', f ? 't....Bbbww' : 'tt...Bbbww', '.bbbbbbww.', '.bbbbbbw..', '.bbwwbbw..', f ? '.b.b..b.b.' : 'b..b.b...b'], { b:'#c08a54', B:'#8a5a34', k:'#3f2631', w:'#fff6e8', t:'#c08a54' });
const f9SnowM = n => akArt('f9_snowm' + n, 17, 22, r => { r(4, 12, 9, 1, '#ffffff'); r(2, 13, 13, 8, '#ffffff'); r(1, 15, 15, 4, '#ffffff'); r(4, 21, 9, 1, '#cfe0ee'); r(1, 18, 15, 1, '#dfeaf4'); r(2, 19, 13, 2, '#dfeaf4'); if (n > 0) { r(5, 5, 7, 8, '#ffffff'); r(4, 6, 9, 6, '#ffffff'); r(4, 10, 9, 2, '#dfeaf4'); } if (n > 1) { r(6, 7, 1, 2, '#3f2631'); r(10, 7, 1, 2, '#3f2631'); r(8, 9, 4, 1, '#f0953a'); r(4, 12, 9, 2, '#d8402e'); r(11, 13, 2, 4, '#d8402e'); r(8, 16, 1, 1, '#3f2631'); r(8, 18, 1, 1, '#3f2631'); r(5, 0, 7, 4, '#6a5a8a'); r(3, 4, 11, 1, '#6a5a8a'); r(5, 3, 7, 1, '#f7c94a'); } });
const f9Paw = (x, y, w, h, c) => lfeArt(x, y, [[0, 0, w, h, c]]);
const f9Kid = (i, x, y, now, opt) => { flSh(x, y, 5, .2); const [u, q] = opt.hop || [0, 0]; sprSmall(F9_KID[i], x, y - u, now, Object.assign({ noEmo:true, expr:'happy' }, opt, { sq:Math.max(q, opt.sq || 0) || undefined }), .62); };
const f9KArm = (i, x, y, d, up) => lfeArt(Math.round(x + (d > 0 ? 3 : -5)), Math.round(y - 7 - up), [[0, 0, 2, 2, flSkin(F9_KID[i])]]);

// ================= ① 生日：你端蛋糕走過來 → 朋友喊生日快樂 → 他閉眼許願 → 吹熄 → 拍手灑彩紙 =================
LFED.f9bday = { x:() => VT.home ? VD.inn : VD.home, dur:() => 12600, leg:'過生日', crowd:3, start(L){ L.endX = L.X; },
  cam:(el) => { const a = flTri(el, 2600, 4300, 9000, 11200); return [2 * a, 4 * a, 1 + .24 * a]; },
  draw(L, el, now, h){ const X = L.X + 8, Y = L.Y, me = lfeMe() || lfeGen(0), w = lfeW(el, 200, 2900, X - 80, X - 19), out = el - 7450, lit = out < 0, joy = el >= 7700;
    const cx = w.x + 8, bob = w.mv ? Math.round(Math.abs(Math.sin(now / 150))) : 0, cy = Y - 2 - bob;
    flTop(() => { for (let i = 0; i < 7; i++) flGlow(X - 78 + i * 26, Y - 50, 17, .1); }); flLans(X, Y, now, 0);
    // 朋友：跟在你後面進來，站兩邊
    [[-36, 0], [20, 1], [35, 2]].forEach(([d, i]) => { const q = lfeW(el, 500 + i * 260, 3100 + i * 220, X + d + (d < 0 ? -72 : 62), X + d), o = lfeWho(L, i), hp = joy ? flHop(flLoop(el, 7700 + i * 170, 980), 6) : lfeIn(el, 3300, 3920) ? flHop(el - 3300, 5) : [0, 0], y = Y + (i === 1 ? -2 : 4);
      flA(flK(el, 500 + i * 260, 900 + i * 260), () => { const yy = flMan(o, q.x, y, now, { moving:q.mv, left:d > 0, hop:hp, expr:'happy', armF:lfeIn(el, 3300, 4700) ? 4 : 0 }); if (joy && !hp[0]) flClap(o, q.x, yy, now, i); }); });
    // 他：等你走近才發現 → 嚇一跳 → 閉眼許願 → 深吸一口氣、吹
    const sur = lfeIn(el, 3000, 3620), wish = lfeIn(el, 4900, 6700), inh = lfeIn(el, 6700, 7200), blow = lfeIn(el, 7200, 7750), hp = sur ? flHop(el - 3000, 8) : joy ? flHop(flLoop(el, 8300, 900), 7) : [0, 0];
    flMan(h, X, Y, now, { left:el >= 2300, lean:blow ? 3 : inh ? -1 : 0, sq:inh ? 1 : 0, shut:wish || blow, hop:hp, armF:joy ? 3 : wish ? 1 : 0, armB:joy ? 3 : 0, expr:joy || lfeIn(el, 3600, 4900) ? 'happy' : el >= 3000 && !wish ? 'surprise' : 'normal' });
    flMan(me, w.x, Y, now, { moving:w.mv, left:false, armF:2, expr:'happy', sq:joy && Math.floor(el / 300) % 2 ? 1 : 0 }); f9CakeAt(cx, cy, now, out);
    if (lit) f3Top(() => { const f = 1 + Math.sin(now / 90) * .05; flGlow(cx, cy - 11, 22 * f, .16); flGlow(cx, cy - 11, 9 * f, .2); }, 1);
    if (blow) for (let i = 0; i < 5; i++) { const k = flK(el, 7200 + i * 50, 7560 + i * 50); if (k > 0 && k < 1) flA(1 - k, () => flPx(X - 8 - k * 20, Y - 14 - i % 3 + 1, 5, 1, '#ffffff')); }
    if (wish) { for (let i = 0; i < 5; i++) flTwk(X - 12 + i * 6, Y - 31 - (i % 2) * 6, ((el - 4900 + i * 300) % 1200) / 800); if (lfeIn(el, 5100, 6600)) lfeSay(X, Y - 44, '……許好了'); }
    if (lfeIn(el, 3200, 4850)) { lfeSay(X - 22, Y - 43, '生日快樂！'); if (sur) emoAt('驚訝', X, Y - 25 - hp[0], now); }
    if (joy) { flConf(X, Y, el, 7700, 40, 82); flHearts(X - 6, Y - 26, el, 8600, 3); if (lfeIn(el, 9100, 11600)) lfeSay(X, Y - 46, '謝謝大家！'); flNotes(X, Y - 26, el, 8200, 4, 60); } } };

// ================= ③ 醜聞號外：報童跑進來喊 → 村民圍著看、交頭接耳 → 塞一份給你 → 你打開，嚇一跳 =================
LFED.f9news = { x:() => VD.office, dur:() => 9400, leg:'報童跑進村子', crowd:3, start(L){ L.endX = L.X; },
  cam:el => { const a = flTri(el, 5200, 6600, 99999, 100000); return [9 + 3 * a, 4 * a, 1 + .24 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe() || lfeGen(0), K = 2, r1 = lfeW(el, 0, 2100, X - 104, X + 18), r2 = lfeW(el, 3900, 4700, 0, -9), r3 = lfeW(el, 6100, 8200, 0, 118), kx = r1.x + r2.x + r3.x, mv = r1.mv || r2.mv || r3.mv, back = r2.mv || lfeIn(el, 4700, 6100), f = Math.floor(el / 130) % 2;
    // 村民：聽到就湊過來，三個人看同一張報紙
    [[33, 0], [46, 1], [58, 2]].forEach(([d, i]) => { const q = lfeW(el, 1500 + i * 260, 3000 + i * 260, X + d + 58, X + d), o = lfeWho(L, i), rd = el >= 3300 + i * 200, wh = rd && Math.floor(el / 620 + i) % 3 === 0; flA(flK(el, 1500 + i * 260, 1900 + i * 260), () => flMan(o, q.x, Y + (i % 2 ? 5 : 0), now, { moving:q.mv, left:i !== 0 || !rd, lean:wh ? 1 : 0, sq:rd && Math.floor(el / 420 + i) % 4 === 1 ? 1 : 0, expr:rd ? (i === 1 ? 'surprise' : 'nervous') : 'normal' }));
      if (rd && i !== 1 && Math.floor(el / 900 + i) % 2) emoAt(i ? '無言' : '驚訝', q.x, Y - 25, now); });
    if (el >= 3300) flPut(f9Open2(), X + 40, Y + 3 + (Math.floor(now / 300) % 2));
    // 你：聽到聲音從門口出來
    const got = el >= 5300, op = el >= 6500, sh = lfeIn(el, 7000, 7620) ? flHop(el - 7000, 8) : [0, 0]; flA(flK(el, 1700, 2200), () => flMan(me, X - 8, Y, now, { left:false, hop:sh, armF:lfeIn(el, 4800, 6500) ? 2 : 0, lean:lfeIn(el, 6600, 7000) ? 1 : 0, expr:el >= 7000 ? 'surprise' : el >= 2200 ? 'nervous' : 'normal' }));
    if (op) { const k = flBack(flK(el, 6500, 6800)), c = f9Open2(), W = Math.max(3, c.width * k); ctx.drawImage(c, Math.round(X - 7 - W / 2), Math.round(Y - c.height + 4 - sh[0]), Math.round(W), c.height); if (el >= 7000) { emoAt('驚訝', X - 8, Y - 25 - sh[0], now); flBurst(X - 8, Y - 20, el, 7000, 10, ['#ffffff', '#ffe14d'], 3, 26, 420); } }
    // 報童：斜背一袋報紙，舉著一張邊跑邊喊；報紙沿路飛出來
    flSh(kx, Y + 2, 6, .2); const hy = mv ? f * 3 : lfeIn(el, 2200, 3800) ? flHop(flLoop(el, 2200, 620), 6)[0] : 0, ky = Y + 2 - hy; if (kx < X + 150) flA(1 - flK(el, 7900, 8200), () => { sprSmall(F9_KID[K], kx, ky, now, { moving:mv, left:back, noEmo:true, expr:'happy' }, .74); lfeArt(Math.round(kx - (back ? -3 : 9)), Math.round(ky - 6), [[0, 0, 6, 5, '#a8703f'], [1, -2, 4, 2, '#fff6e8']]);
      if (!back) { const v = Math.floor(el / 170) % 2; flPut(f9PaperC(), kx + 8, ky - 11 - v * 2); } else if (el < 5300) flPut(f9PaperC(), kx - 9 - 3 * flK(el, 4700, 5300), ky - 4); });
    if (got && !op) flPut(f9PaperC(), X + 1, Y - 3); if (mv) f6Dust(kx - (back ? -4 : 4), Y + 2, el % 300, 0, 4, back ? -1 : 1);
    for (let i = 0; i < 6; i++) { const t0 = 500 + i * 330, k = flK(el, t0, t0 + 2300); if (k > 0 && k < 1) { const x0 = X - 104 + 122 * flK(t0, 0, 2100), x = x0 - k * 16 + Math.sin(k * 9 + i) * 7, y = Y - 16 - Math.sin(Math.min(1, k * 2) * 1.57) * 18 + k * k * 34, e = Math.floor(k * 12 + i) % 3; if (y < Y + 6) flA(1 - flK(k, .85, 1), () => lfeArt(x, y, [[0, 0, e === 1 ? 7 : 5, e === 2 ? 2 : 4, '#fff6e8'], [1, 0, 3, 1, '#8a7a6a']])); } }
    if (lfeIn(el, 300, 2100)) lfeSay(clamp(kx, X - 70, X + 40), Y - 36, '號外！號外！'); if (lfeIn(el, 2200, 3800)) lfeSay(kx, Y - 36, '勇者上報了！'); if (lfeIn(el, 4800, 6100)) lfeSay(kx, Y - 36, '這份給你！'); } };

// ================= ④ 過年煙火：廣場掛燈籠、大家倒數 → 煙火一朵一朵 → 他轉頭看你說新年快樂 =================
const F9_FC = [['#ff8fa8', '#ffd3df'], ['#f7c94a', '#fff6a8'], ['#8fc4f0', '#ffffff'], ['#8fe08a', '#fff6a8'], ['#d8a0ff', '#ffffff'], ['#ff9d3e', '#ffe68a']], F9_FW = [[0, 4300, 0], [-52, 5000, 1], [46, 5500, 2], [-22, 6200, 3], [64, 6700, 4], [-66, 7300, 5], [20, 7800, 0], [-40, 9300, 2], [40, 9500, 1], [0, 9900, 4], [-70, 10200, 3], [68, 10300, 5], [-14, 10700, 0], [26, 11000, 1]];
LFED.f9year = { x:() => VD.stage, dur:() => 14000, leg:'在廣場看煙火', crowd:5, hr:23, start(L){ L.endX = L.X; },
  cam:el => { const a = flTri(el, 3300, 4600, 12800, 13800); return [0, -5 * a, 1 - .13 * a]; },
  draw(L, el, now, h){ flTop(() => { const X = L.X, Y = L.Y, me = bossP(), up = el >= 4300, w = lfeW(el, 0, 1900, X - 74, X - 9), wh = lfeW(el, 0, 1900, X - 58, X + 9), look = lfeIn(el, 8300, 10700), A = F9_FW.reduce((s, [d, a]) => Math.max(s, el > a + 620 ? 1 - (el - a - 620) / 900 : 0), 0);
    { const m = ctx.globalAlpha, dk = flK(el, 3000, 4300) * (1 - flK(el, 13200, 13900)); ctx.fillStyle = `rgba(18,20,54,${.42 * dk})`; ctx.fillRect(X - 200, Y - 190, 400, 260); F9_FW.forEach(([d, a, c], i) => { flFire(X + d, Y - 30, Y - 72 - (i * 17) % 24, el, a, F9_FC[c], i * .7); if (i % 3 === 0) flFire(X + d, Y - 30, Y - 72 - (i * 17) % 24, el, a + 160, [F9_FC[c][1], '#ffffff'], i + 2); const k = flK(el, a + 620, a + 1700); if (k > 0 && k < 1) flA((1 - k) * .9, () => { for (let j = 0; j < 14; j++) { const an = j / 14 * 6.283 + i, R = flO(k) * 36, x = X + d + Math.cos(an) * R, y = Y - 72 - (i * 17) % 24 + Math.sin(an) * R + k * k * 14; flPx(x, y, 3, 3, F9_FC[c][j % 2]); } }); }); ctx.globalAlpha = m; if (A > 0) { ctx.fillStyle = `rgba(255,220,170,${.06 * A})`; ctx.fillRect(X - 200, Y - 190, 400, 260); } ctx.fillStyle = 'rgba(255,176,86,.13)'; ctx.beginPath(); ctx.ellipse(X, Y + 3, 92, 13, 0, 0, 7); ctx.fill(); }
    for (let i = 0; i < 7; i++) flGlow(X - 78 + i * 26, Y - 50, 24, .13); flLans(X, Y, now, 0);
    [[-66, 0], [-48, 1], [-32, 2], [34, 3], [52, 4]].forEach(([d, i]) => { const o = lfeWho(L, i), b = F9_FW.findIndex(([, a]) => el >= a + 640 && el < a + 1240), hp = b >= 0 && (b + i) % 2 === 0 ? flHop(el - F9_FW[b][1] - 640, 7) : lfeIn(el, 1900, 4100) ? [0, Math.floor(el / 720) % 2 === i % 2 ? 1 : 0] : [0, 0]; const y = flMan(o, X + d, Y + (i % 2 ? 6 : -2), now, { left:d > 0, hop:hp, lean:up ? -1 : 0, armF:hp[0] > 1 ? 4 : lfeIn(el, 1900, 4100) && Math.floor(el / 360 + i) % 2 ? 4 : 0, armB:hp[0] > 1 ? 4 : 0, expr:'happy' }); if (up && !hp[0] && Math.floor(el / 1100 + i) % 3 === 0) flClap(o, X + d, y, now, i); });
    f9Kid(0, X - 20, Y + 9, now, { hop:up ? flHop(flLoop(el, 4900, 760), 8) : [0, 0], left:false }); f9Kid(1, X + 24, Y + 9, now, { hop:up ? flHop(flLoop(el, 5200, 820), 8) : [0, 0], left:true });
    flMan(me, w.x, Y + 1, now, { moving:w.mv, left:false, lean:up && !look ? -1 : 0, expr:'happy', armF:0 }); const hj = lfeIn(el, 4900, 5520) ? flHop(el - 4900, 6) : lfeIn(el, 11600, 12220) ? flHop(el - 11600, 7) : [0, 0]; flMan(h, wh.x, Y + 1, now, { moving:wh.mv, left:look, lean:up && !look ? -1 : 0, hop:hj, armF:lfeIn(el, 6900, 8000) ? 5 : 0, expr:up ? 'happy' : 'normal' });
    for (let i = 0; i < 16; i++) { const x = X - 100 + flR(i) * 200 + Math.sin(now / 900 + i) * 5, y = Y - 110 + ((now / 34 + flR(i + 40) * 124) % 124); flPx(x, y, 2, 2, '#ffffff'); }
    [[3, 2000], [2, 2750], [1, 3500]].forEach(([n, a]) => { const q = el - a; if (q < 0 || q >= 720) return; const k = flBack(flK(q, 0, 200)), W = Math.max(4, Math.round(22 * k)), g = 1 - flK(q, 560, 720); flA(g, () => { for (let i = 0; i < n; i++) { const w = i === n - 1 ? W : W - 6, y = Y - 62 + (i - (n - 1) / 2) * 9; flPx(X - w / 2 - 2, y - 2, w + 4, 8, '#3f2631'); flPx(X - w / 2, y, w, 4, '#f7c94a'); flPx(X - w / 2, y, w, 1, '#fff3a0'); } }); });   // 倒數：三、二、一 大字
    if (lfeIn(el, 8400, 10700)) { lfeSay(X + 9, Y - 45, '新年快樂！'); flHearts(X, Y - 27, el, 8900, 3); } }); } };

// ================= ② 心願達成：停下來 → 頭上浮出心願的圖 → 亮一下變成星星 → 握拳跳起來（3 秒，時間照走） =================
const F9_WI = { zone:'旗', gear:'劍', money:'金', rest:'床', boss:'冠', drink:'杯', treasure:'寶', cnt:'星', steady:'星', friends:'心' };
function f9WishPic(k, x, y){ x = Math.round(x); y = Math.round(y); const g = F9_WI[k] || '星';   // 心願的小圖
  if (g === '旗') lfeArt(x - 5, y - 6, [[0, 0, 2, 12, '#8a5a36'], [2, 0, 8, 6, '#d8402e'], [2, 0, 8, 2, '#ff8a6a']]); else if (g === '劍') lfeArt(x - 5, y - 6, [[4, 0, 2, 8, '#d8e0ea'], [1, 8, 8, 2, '#f7c94a'], [4, 10, 2, 3, '#8a5a36']]); else if (g === '金') lfeArt(x - 5, y - 5, [[2, 0, 6, 10, '#f7c94a'], [0, 2, 10, 6, '#f7c94a'], [3, 2, 2, 6, '#fff3a0']]);
  else if (g === '床') lfeArt(x - 7, y - 3, [[0, 0, 4, 4, '#ffffff'], [4, 1, 10, 4, '#5a8ac8'], [0, 5, 14, 2, '#8a5a36']]); else if (g === '冠') lfeArt(x - 6, y - 4, [[0, 0, 2, 8, '#f7c94a'], [5, 0, 2, 8, '#f7c94a'], [10, 0, 2, 8, '#f7c94a'], [0, 4, 12, 5, '#f7c94a'], [5, 5, 2, 2, '#e84570']]); else if (g === '杯') lfeArt(x - 5, y - 5, [[0, 0, 7, 3, '#ffffff'], [0, 3, 7, 7, '#f7c94a'], [7, 3, 3, 4, '#c98f2c']]);
  else if (g === '寶') lfeArt(x - 6, y - 5, [[0, 0, 12, 4, '#c08a54'], [0, 4, 12, 6, '#a8703f'], [5, 3, 2, 3, '#f7c94a']]); else if (g === '心') flPut(flHeartC(), x, y + 5, 1.4); else lfeArt(x - 6, y - 6, [[5, 0, 2, 12, '#f7c94a'], [0, 4, 12, 3, '#f7c94a'], [2, 6, 8, 3, '#f7c94a'], [2, 9, 3, 2, '#f7c94a'], [7, 9, 3, 2, '#f7c94a'], [5, 3, 2, 4, '#fff3a0']]); }
function f9WishDraw(x, y, p, k, now){ const u = flBack(flK(p, 250, 650)), gone = flK(p, 1500, 1700), Y = y - 30 - 4 * u; if (p > 250 && gone < 1) { flA(1 - gone, () => { const r = 10 * Math.max(.2, u); flPx(x - r - 1, Y - r + 2, r * 2 + 2, r * 2 - 4, '#3f2631'); flPx(x - r + 2, Y - r - 1, r * 2 - 4, r * 2 + 2, '#3f2631'); flPx(x - r + 1, Y - r + 2, r * 2 - 2, r * 2 - 4, '#fffbe8'); flPx(x - r + 2, Y - r + 1, r * 2 - 4, r * 2 - 2, '#fffbe8'); flPx(x - 3, Y + r, 6, 4, '#3f2631'); flPx(x - 1, Y + r - 1, 2, 3, '#fffbe8'); if (u > .8) f9WishPic(k, x, Y); }); if (p > 1000) flTwk(x + 7, Y - 7, flK(p, 1000, 1500), '#ffffff'); }
  if (p > 1500) { flBurst(x, Y, p, 1500, 18, ['#fff3a0', '#f7c94a', '#ffffff', '#ff9ab0'], 5, 44, 760); for (let i = 0; i < 6; i++) { const t = flK(p, 1600 + i * 60, 2500 + i * 60), an = i / 6 * 6.283; flTwk(x + Math.cos(an) * (8 + t * 20), Y + Math.sin(an) * (6 + t * 10) + t * 14, t, i % 2 ? '#fff6a8' : '#ffc0d0'); } } }
F8.f9wish = { hero:p => p < 1500 ? { sq:p < 250 ? 1 : 0, lean:p > 400 ? -1 : 0 } : { hop:p < 2740 ? flHop(flLoop(p, 1560, 640), 9) : [0, 0], armF:4, armB:4, expr:'happy' }, over(p, T, now, h){ const [x, y] = tfHeroXY(h || H()); f9WishDraw(x, y, p, T.wk, now); if (p > 1600) f6Dust(x, y, (p - 1560) % 640, 470, 5); } };
const f9Wish = k => tfScene({ k:'f9wish', wk:k, dur:3100, cues:[], pose:() => ({}) });

// ================= 村子裡自己發生的 =================
const f9Wx = () => S && ['rain', 'storm'].includes(S.weather), f9Wet = () => f9Wx() || dlyRainOn() /* 午後雷陣雨也算 */, f9Sn = () => S && S.weather === 'snow', f9See = x => Math.abs(x - cam.x) < 180 / cam.z + 40;
const F9_ST = {};   // 今天哪些事開始演了（只在記憶體裡）
// ⑤ 下雨：路上有水窪和一圈圈漣漪；廣場兩個小孩踩水窪，踩幾下、停下來笑一會兒再踩（撐傘的路人、躲雨的人在下面 f9Pass）
const f9Hop4 = m => m >= 0 && m % 8 < 4;   // 踩四下、歇四下（音效 feelsnd.js 照這個響）
// 水窪、濺起來的水花：整條街、三層路都有，照地方固定（原本只畫在廣場、公會、旅館前面，走到事務所就像沒下雨）
function f9Wetroad(now, k){ const hw = 180 / cam.z + 24, hh = SH / 2 / cam.z + 20; VOFF.forEach((o, t) => { const Y = V_WALK + o, L0 = Math.min(TIERX[t][0], -220) + 8, L1 = TIERX[t][1] - 14; if (Math.abs(Y - cam.y) > hh) return;   // 那層的路到哪就畫到哪
    for (let c = Math.floor((cam.x - hw) / 58), e = Math.ceil((cam.x + hw) / 58); c <= e; c++) { const j = c * 7 + t * 41 + 500, w = 20 + Math.round(flR(j) * 14), x = Math.round(c * 58 + flR(j + 1) * 20); if (x < L0 || x + w > L1 || flR(j + 2) < .12) continue;
      flA(.75 * k, () => { flPx(x, Y + 4, w, 4, '#7c9cc4'); flPx(x + 3, Y + 3, w - 6, 6, '#7c9cc4'); flPx(x + 4, Y + 5, w * .4, 1, '#d8ecfb'); const q = ((now + (j * 310) % 900) % 900) / 900; flA(1 - q, () => flPx(x + w * .55 - q * 6, Y + 5, 2 + q * 12, 1, '#eaf6ff')); }); }
    for (let c = Math.floor((cam.x - hw) / 12), e = Math.ceil((cam.x + hw) / 12); c <= e; c++) { const T = now + ((c * 137) % 460 + 460) % 460, q = (T % 460) / 460, r = Math.floor(T / 460) * 13 + c * 31 + t * 7 + 900, x = c * 12 + flR(r) * 12, y = Y - 6 + flR(r + 9) * 16; if (q < .5 && x > L0 && x < L1) flA((1 - q) * k, () => { flPx(x - 2 - q * 4, y - q * 6, 2, 2, '#e6f2fb'); flPx(x + 1 + q * 4, y - q * 6, 2, 2, '#e6f2fb'); }); } }); }
// 近一點的雨絲：整個畫面一樣密，村子、野外、王都都一樣；跟著地方走，鏡頭移動時雨不會黏在畫面上
//   落下、左右都用累加的（不用「開頁到現在的時間 ÷ 會跟著遠近變的數」），放大縮小時雨才不會亂跳；鏡頭到地底時淡掉
let F9_WA = 0, F9_WT = 0, F9_RQ = 0, F9_RX = 0, F9_CX = null;
{ const d0 = drawWeather; drawWeather = function(now){ const r = d0.apply(this, arguments), dt = Math.min(100, Math.max(0, now - F9_WT)), z = clamp(cam.z || 1, 1, 3), W = 360 + 30 * z, H1 = SH + 16 * z, dx = F9_CX == null ? 0 : cam.x - F9_CX; F9_WT = now; F9_CX = cam.x; F9_WA = clamp(F9_WA + (f9Wet() ? dt : -dt) / 900, 0, 1);
  F9_RQ += dt * 228 * z / H1 / 1000; if (Math.abs(dx) < 200) F9_RX -= dx * z / W; const A = .6 * F9_WA * (cam.x > VW + 40 ? 1 - flK(cam.y - WROAD(), 30, 90) : 1); if (A <= 0) return r;
  const n = Math.round(52 * (SH / 640)) + 14, fr = a => a - Math.floor(a); ctx.save(); ctx.globalAlpha *= A; ctx.fillStyle = '#dcecfa';
  for (let i = 0; i < n; i++) { const T = F9_RQ + flR(i + 3), q = fr(T), y = -8 * z + q * H1, x = fr(flR(i + 60 + Math.floor(T) % 50 * 71) + F9_RX - q * .1) * W - 15 * z; ctx.fillRect(x, y, z, 4 * z); ctx.fillRect(x - z, y + 4 * z, z, 3 * z); } ctx.restore(); return r; }; }
// 廣場兩個小孩踩水窪
function f9Rain(X, now, el, kid){ const Y = V_WALK;
  flA(kid, () => [0, 1].forEach(i => { const m = Math.floor((el + i * 560) / 1120), q = f9Hop4(m) ? (el + i * 560) % 1120 : 1100, hp = flHop(q, 12), x = X + 1 + i * 13; if (q >= 455 && q < 860) flBurst(x, Y + 5, q, 455, 12, ['#eaf6ff', '#8fc4f0', '#ffffff'], i + 4, 24, 400); f9Kid(i, x, Y + 7, now, { hop:hp, left:!!i }); [-3, 1].forEach(d => flPx(x + d, Y + 6 - hp[0], 2, 2, i ? '#4082c8' : '#f7c94a')); })); }   // 穿雨鞋踩水
// 撐傘的路人：從一間店門口走出來、走到另一間店進去，同時最多一個，走完隔一會兒才有下一個，每次換人換傘
//   躲雨的人：剛下雨那一刻才有（一個手擋著頭、一個頂著木板），從畫面外跑進來、跑進門口就沒了；一場雨只有這一次，之後大家都撐傘
const F9_DR = ['tailor', 'guild', 'smith', 'shop', 'tavern', 'inn', 'clinic'];
let F9_PB = [], F9_PN = null, F9_PI = 0, F9_WET = null, F9_RUN = null;   // 路上的人、下一個什麼時候來、第幾個、上一次看到的天氣 [有沒有下雨, 哪一天]、剛下雨要跑的那一次
const f9Doors = () => F9_DR.map(k => VD[k]).filter(x => x != null).sort((a, b) => a - b);
function f9Go(a, b, o, kind){ F9_PB.push({ x0:a, x1:b, o, kind, t:F9_CK, ci:F9_PI, dy:kind ? 2 : -3 }); }
// 剛下雨那一刻（不管鏡頭在哪都記）：半夜、清早開始下的，等 7 點大家出門才跑；過了 1.5 小時還沒看到村子就算了；離線回來、重新整理不補演
function f9WetTick(){ if (!S || offline) { F9_WET = F9_RUN = null; return; } const wet = !!f9Wet(), w = dk(), P = F9_WET; F9_WET = [wet, w]; if (!wet) F9_RUN = null; else if (P && !P[0] && w - P[1] <= 1) F9_RUN = { w, h:Math.max(7, hourOf()) }; }
function f9Pass(now){ const wet = !!f9Wet(), hr = hourOf(), w = dk(), D = f9Doors(), vis = 180 / cam.z, Q = F9_RUN; if (F9_PN == null) F9_PN = F9_CK + 2500;
  if (Q && (Q.w !== w || hr >= Q.h + 1.5 || hr >= 21)) F9_RUN = null; else if (Q && hr >= Q.h && F9_A > .9) { F9_RUN = null; let used = null; [[1, 1, 3], [-1, 2, 0]].forEach(([d, kind, g]) => { const at = cam.x - d * (vis + 20), L = D.filter(x => (x - at) * d > 50 && x !== used), to = d > 0 ? L[0] : L[L.length - 1]; if (at > 10 && at < VW - 10 && to != null) f9Go(at, to, lfeGen(g), kind); used = to; });   /* 兩個人跑進不同的門 */ F9_PN = F9_CK + 9000; }
  if (wet && !F9_PB.length && F9_CK >= F9_PN && hr >= 7.3 && hr < 20 && F9_A > .9 && D.length > 1) { const A = D.filter(x => Math.abs(x - cam.x) < vis + 60), a = (A.length ? A : D)[F9_PI % (A.length || D.length)], T = D.filter(x => Math.abs(x - a) > 110 && Math.abs(x - a) < 480), b = T[Math.floor(flR(F9_PI * 7 + w % 97) * T.length)]; F9_PI++; if (b != null) f9Go(a, b, lfeGen(F9_PI * 5 + 1), 0); }
  F9_PB = F9_PB.filter(p => { const run = p.kind, el = F9_CK - p.t, d = p.x1 > p.x0 ? 1 : -1, L = Math.abs(p.x1 - p.x0), out = run ? 0 : 900, T = L / (run ? 62 : 22) * 1000, IN = 500, x = p.x0 + d * L * flK(el, out, out + T), en = flK(el, out + T, out + T + IN), ck = F9_CK, a = (run ? 1 : flK(el, 0, 400)) * (1 - flK(en, .4, 1));
    if (!run) { if (wet) p.dry = null; else if (p.dry == null) p.dry = F9_CK; }   /* 雨停了，走到一半也收傘 */
    if (en >= 1) { F9_PN = F9_CK + 9000 + flR(F9_PI + 3) * 9000; return false; }
    if (Math.abs(x - cam.x) > vis + 40) return true; const mv = el >= out, y = V_WALK + p.dy - (run ? 0 : 5 * (1 - flK(el, 0, out))) - 7 * en;   // 從門口走下來、走進門口
    flA(F9_A * a, () => { if (!run) { flMan(p.o, x, y, ck, { moving:mv || el > 250, left:d < 0, noEmo:true }); f9UmbAt(p.o, x, y, ck, Math.min(flK(el, 150, 700), 1 - flK(en, 0, .5), p.dry == null ? 1 : 1 - flK(F9_CK - p.dry, 300, 820)), p.ci, mv, d < 0); return; }
      const f = mv ? Math.floor(ck / 110) % 2 : 0; F9_NH = p.kind; try { flMan(p.o, x, y - f, ck, { moving:mv, left:d < 0, lean:mv ? 2 : 0, expr:'nervous', armF:p.kind === 2 ? 7 : 0, armB:p.kind === 2 ? 7 : 0 }); } finally { F9_NH = 0; }
      if (p.kind === 2) lfeArt(Math.round(x - 8), Math.round(y - 20 - f), [[0, 0, 16, 3, '#b08a54'], [0, 0, 16, 1, '#d8b478']]); else lfeArt(Math.round(x + (d > 0 ? 4 : -9)), Math.round(y - 14 - f), [[d > 0 ? 2 : 0, 0, 3, 2, flSkin(p.o)], [d > 0 ? 0 : 3, 1, 2, 2, flCloth(p.o)]]);   /* 手擋在額頭前面 */
      if (mv) f6Dust(x - d * 5, y + 1, ck % 280, 0, 3); }); return true; }); }
// ⑥-1 早上開店：門推開、老闆出來伸懶腰、把招牌搬出來立好、掃地；屋簷下鳥飛走
const f9Board = () => akArt('f9_board', 13, 14, r => { r(0, 0, 13, 10, '#8a5a36'); r(1, 1, 11, 8, '#4a6a5a'); r(3, 3, 7, 1, '#ffffff'); r(3, 5, 5, 1, '#ffe08a'); r(3, 7, 6, 1, '#ffffff'); r(1, 10, 2, 4, '#8a5a36'); r(10, 10, 2, 4, '#8a5a36'); });
function f9Shop(X, now, el, o){ const Y = V_WALK - 4, out = flIO(flK(el, 500, 1500)), str = lfeIn(el, 1700, 3000), car = lfeW(el, 3600, 4800, 0, 18), sweep = lfeIn(el, 6000, 11655) /* 剛好掃兩趟，站回門口 */, bk = lfeIn(el, 11655, 12700), bx = X + 26;
  if (el < 2600) f6Birds(X - 24, Y + 8, el, 3, 700); if (el < 12700) flA(flK(el, 500, 900) * (1 - flK(el, 12200, 12700)), () => { const x = X + car.x * (el < 5400 ? 1 : 1 - flIO(flK(el, 5400, 6000))) - (sweep ? 14 * Math.sin((el - 6000) / 900) : 0), mv = car.mv || lfeIn(el, 5400, 6000) || sweep || bk; flMan(o, x, Y - 3 + 4 * out - 5 * flIO(flK(el, 11655, 12700)), now, { moving:mv, left:sweep && Math.cos((el - 6000) / 900) > 0 || lfeIn(el, 5400, 6000), lean:str ? -1 : sweep ? 1 : 0, sq:str ? (Math.floor(el / 400) % 2) : 0, armF:str ? 6 : lfeIn(el, 3400, 5200) ? 2 : 0, armB:str ? 6 : 0, shut:str, expr:'happy' });
    if (lfeIn(el, 3400, 4900)) flPut(f9Board(), x + 9, Y - 3); if (sweep) { const s = Math.sin(el / 130) * 4; lfeArt(Math.round(x + 7 + s * .4), Y - 14, [[0, 0, 2, 12, '#c08a54'], [-2 + Math.round(s * .5), 12, 6, 3, '#f7c94a']]); f6Dust(x + 9, Y + 2, el % 520, 0, 4); } });
  if (el >= 4900) { f9Bd(bx, Y, el); } }
function f9Bd(bx, Y, el){ { const h = flHop(el - 4900, 4); flSh(bx, Y + 1, 6, .2); flPut(f9Board(), bx, Y + 1 - h[0]); flTwk(bx + 6, Y - 13, flK(el, 5100, 5700), '#fff3a0'); f6Dust(bx, Y + 1, el, 4900, 5); } }
// ⑥-2 傍晚點路燈：扛著梯子走來 → 靠上去、爬上去點亮 → 下來揮揮手走去下一盞
function f9Lamp(x0, now, el, o){ const Y = V_ROAD_B - 5, w = lfeW(el, 0, 1700, x0 - 70, x0 - 9), out = lfeW(el, 6900, 9800, 0, 110), up = flIO(flK(el, 2100, 3000)) - flIO(flK(el, 4700, 5500)), lad = el >= 1700 && el < 6500, t = el - 3700, mv = w.mv || out.mv || (up > 0 && up < 1), hx = (el < 1700 ? w.x : x0 - 7) + out.x, hy = Y - 19 * up; if (el > 9900) return; flA(flK(el, 0, 400) * (1 - flK(el, 9300, 9800)), () => {
  if (lad) ctx.drawImage(f5Lad(), Math.round(x0 - 13), Math.round(Y - 33), 13, 33); flSh(hx, Y, 6, .2); flMan(o, hx, hy, now, { moving:mv, left:false, armF:!lad ? 6 : lfeIn(el, 3000, 4500) ? 6 : lfeIn(el, 5600, 6500) ? f7Wave(now, 4) : 0, armB:lad ? 0 : 6, expr:'happy' });
  if (!lad) { ctx.save(); ctx.translate(Math.round(hx - 15), Math.round(Y - 19)); ctx.rotate(-Math.PI / 2); ctx.drawImage(f5Lad(), -4, 0, 9, 30); ctx.restore(); } if (lfeIn(el, 3000, 4300)) { const fx = x0 + 2, fy = hy - 17; flPx(fx - 1, fy - 1, 4, 5, '#3f2631'); flPx(fx, fy, 2, 3, Math.floor(now / 90) % 2 ? '#fff3a0' : '#f0953a'); } });
  if (t >= 0) f3Top(() => { const y = V_ROAD_B - 34, k = flBack(flK(t, 0, 400)) * (1 - flK(t, 1800, 3200) * .6); flGlow(x0, y, 24 * k, .24); flBurst(x0, y, t, 0, 12, ['#fff3a0', '#ffffff', '#f7c94a'], 3, 24, 520); for (let j = 0; j < 2; j++) { const a = now / 400 + j * 3; if (t > 900) flPx(x0 + Math.cos(a) * 9, y + Math.sin(a * 1.6) * 6, 2, 1, '#fff6d8'); } }, 1); }   // 站在真的路燈旁邊點（VPROPS 的燈，點著那一刻燈頭才亮，map.js lampLit）
// ⑦ 冬天：一個滾雪球、雪人一節一節長高；另外兩個丟雪球；一顆丟到他後腦勺，他回頭看，小孩躲到雪人後面笑
function f9Ball(x, y, r){ lfeArt(Math.round(x - r), Math.round(y - r), [[1, 0, r * 2 - 2, r * 2, '#ffffff'], [0, 1, r * 2, r * 2 - 2, '#ffffff'], [1, r * 2 - 2, r * 2 - 2, 1, '#cfe0ee']]); }
// 路邊積雪：整條街都有。在 drawVilShow 最前面畫（村民、來道謝的人、他都走在積雪前面，不被蓋住，方絢 12/24「雪遮到村民」）
function f9Bank(now, k){ const Y = V_WALK + 7, a = Math.floor((cam.x - 180 / cam.z) / 6) - 1, b = a + Math.ceil(360 / cam.z / 6) + 3; flA(k, () => { for (let i = Math.max(0, a); i < b && i * 6 < VW; i++) { const x = i * 6, h = 2 + Math.round(flR(i + 5) * 3), y = Y + 4; flPx(x, y - h, 6, h + 2, '#ffffff'); flPx(x, y + 2, 6, Math.round(flR(Math.floor(i / 2) + 70) * 2), '#dfeaf4'); } }); }
// 近一點的雪花：飄在人前面
function f9Flake(now, k){ const Y = V_WALK + 7; flA(k, () => { for (let i = 0; i < 26; i++) { const q = ((now + i * 223) % 5200) / 5200; flPx(cam.x - 100 + flR(i + 20) * 210 + Math.sin(q * 9 + i) * 6, Y - 125 + q * 132, 2, 2, '#ffffff'); } }); }
// el：今天開始玩了多久；big：丟到他後腦勺那段演到哪（沒有＝-1）；kid：小孩還在不在（傍晚回家）
function f9Snow(X, now, el, hx, big, kid){ const Y = V_WALK + 7, st = el < 2600 ? -1 : el < 5000 ? 0 : el < 6600 ? 1 : 2, sx = X + 30;
  if (st >= 0) { const s = [2600, 5000, 6600][st], sq = flHop(el - s, 3); flSh(sx, Y, 9, .2); flPut(f9SnowM(st), sx, Y + 1 - sq[0]); flBurst(sx, Y - 9, el, s, 10, ['#ffffff', '#dfeaf4'], st, 22, 420); if (st === 2) flTwk(sx + 9, Y - 22, ((el - 6600) % 1700) / 700, '#ffffff'); }
  flA(kid, () => { const TH = 1300, n = Math.floor(el / TH), q = el % TH, d = n % 2 ? -1 : 1, A = X - 20, B = X + 8, duck = q > 620 && q < 1100, on = big >= 0 && big < 5600, hd = on ? flIO(flK(big, 1500, 2100)) - flIO(flK(big, 4800, 5400)) : 0, hid = hd > .9, wk = hd > 0 && !hid, gig = hid && Math.floor(now / 130) % 2 ? 1 : 0;
    // 滾雪球的小孩；丟到他之後三個人躲到雪人後面偷笑
    const r = lfeW(el, 0, 2500, sx - 54, sx - 9), k0 = r.x - 3 + (sx + 11 - r.x + 3) * hd; if (el < 2600) { f9Ball(r.x + 7, Y - 4 - 3 * flK(el, 0, 2500), 3 + Math.round(3 * flK(el, 0, 2500))); f6Dust(r.x + 4, Y + 1, el % 380, 0, 3); }
    f9Kid(0, k0, Y + (hid ? -2 : 1), now, { moving:r.mv || wk, left:big > 4800 && wk, lean:r.mv ? 2 : 0, hop:el >= 2600 && !hd ? flHop(flLoop(el, 2700, 800), 6) : [0, gig] }); if (lfeIn(el, 3300, 5000)) f9Ball(k0 + 5, Y - 17, 4);
    f9Kid(1, A, Y + 2, now, { left:false, sq:!on && d < 0 && duck ? 3 : 0, lean:!on && d > 0 && q < 260 ? 2 : 0, hop:on && big > 1700 ? flHop(flLoop(big, 1700, 700), 6) : [0, 0] }); f9Kid(2, B + (sx + 20 - B) * hd, Y + (hid ? 1 : 3), now, { moving:wk, left:on ? big > 4800 : true, sq:!on && d > 0 && duck ? 3 : 0, lean:!on && d < 0 && q < 260 ? 2 : 0, hop:lfeIn(big, 0, 620) ? flHop(big, 5) : [0, gig] });
    if (!on && q > 180) { const k = flK(q, 180, 820), a = d > 0 ? A : B, b = d > 0 ? B : A; if (k < 1) f9Ball(a + (b - a) * k, Y - 8 - Math.sin(k * Math.PI) * 17, 2); else flBurst(b - d * 2, Y - 9, q, 820, 9, ['#ffffff', '#dfeaf4', '#cfe0ee'], n, 18, 380); }
    if (on && hx != null) { const k = flK(big, 200, 850); if (k > 0 && k < 1) f9Ball(B + (hx - B) * k, Y - 8 - Math.sin(k * Math.PI) * 24 - 6 * k, 2); flBurst(hx, Y - 17, big, 850, 14, ['#ffffff', '#dfeaf4', '#ffffff'], 3, 30, 520); if (lfeIn(big, 850, 4300)) flPx(hx - 4, Y - 29, 8, 2, '#ffffff'); if (lfeIn(big, 900, 2000)) emoAt('驚訝', hx, Y - 32, now); if (lfeIn(big, 2100, 4400)) emoAt('開心', hx, Y - 32, now); } }); }
// ⑧ 貓睡在屋頂（呼吸、偶爾伸懶腰、頭上 z）；狗跟在他後面，停下來就坐下搖尾巴
function f9CatRoof(x, y, now){ const c = now % 9000, st = c > 7600; if (st) { const k = flK(c, 7600, 9000), u = Math.sin(k * Math.PI); lfeArt(x - 6, y - 5, [[0, 2, 10, 3, '#f0953a'], [9, 0 - Math.round(u), 5, 4, '#f0953a'], [-1, Math.round(-3 * u), 2, 4, '#e0853a'], [-1, 4, 2, 2, '#f0953a'], [11, 4, 3, 2, '#fff6e8']]); flPx(x + 6, y - 4 - Math.round(u), 2, 1, '#3f2631'); }
  else { flPut(f9CatZ(Math.floor(now / 900) % 2), x, y); for (let i = 0; i < 2; i++) { const k = ((now + i * 1100) % 2200) / 2200, X = Math.round(x - 6 - k * 7 + Math.sin(k * 6) * 2), Y = Math.round(y - 9 - k * 13), s = k > .5 ? 4 : 3; flA(Math.min(1, (1 - k) * 2), () => { flPx(X - 1, Y - 1, s + 2, s + 3, 'rgba(63,38,49,.8)'); flPx(X, Y, s, 1, '#ffffff'); flPx(X + s - 2, Y + 1, 1, 1, '#ffffff'); flPx(X, Y + s, s, 1, '#ffffff'); flPx(X, Y + s - 1, 2, 1, '#ffffff'); }); } } }
function f9DogBy(x, y, now, mv, left, joy){ flSh(x, y, 7, .2); const f = mv ? Math.floor(now / 120) % 2 : 2, b = mv ? f : joy ? flHop(now % 760, 6)[0] : 0; flPut2(f9Dog(f), x, y + 1 - b, f === 2 ? !left : left); if (!mv) { const w = Math.floor(now / 90) % 2, d = left ? 1 : -1; f9Paw(x + d * 4 + (d > 0 ? 0 : -2) + (w ? d : 0), y - 6 - (w ? 1 : 0) - b, 2, 4, '#c08a54'); if (Math.floor(now / 500) % 2) flPx(x - d * 4, y - 3 - b, 2, 2, '#ff8fa8'); } else f6Dust(x + (left ? 5 : -5), y, now % 340, 0, 2); }

// ---------- 村子裡什麼時候發生（只看時間和天氣；重新整理會重來，不寫進存檔） ----------
let F9_CK = 0;   // 這些小事自己的時鐘：暫停、他在問你話就停；開快轉跟著快一點
let F9_A = 1, F9_PT = 0, F9_DOG = null, F9_DW = -1;
const f9Out = h => !!h && heroMap(h) === 'vil' && !heroHidden(h) && V.x != null && !V.inside && !V.st && !V.pk && (V.t || 0) === 0 && !V.exiting;   // 他在大街上
const f9Seen = x => cam.x < VW + 60 && f9See(x);
// 今天這件開始了沒：到了時間、看得到那裡才開始，照真實秒數演；沒看到開頭的就不補演（回傳 -1）
function f9Run(k, a, b, x, now){ const s = F9_ST[k], w = dk(); if (s && s.w === w) return F9_CK - s.t; const hr = hourOf(); if (!(hr >= a && hr < b && F9_A > .9 && f9Seen(x))) return -1; F9_ST[k] = { w, t:F9_CK }; return 0; }
const f9Lamps = () => VPROPS.filter(p => p[1] === 'lamp').map(p => p[0]).sort((a, b) => a - b);
function f9Lit(x){ const s = F9_ST['lamp' + x]; return s && s.w === dk() && hourOf() >= 17 && hourOf() < lampHr(x) + .5 /* 再晚一定亮 */ ? F9_CK - s.t >= 3700 : hourOf() >= lampHr(x); }
// 雨、雪停了慢慢淡掉
function f9Wk(k, on, now, dt){ const s = F9_ST[k] || (F9_ST[k] = { a:0, t:now }); if (on && s.a <= 0) s.t = now; s.a = Math.max(0, Math.min(1, s.a + (on ? dt : -dt) / 900)); return s; }
function f9Back(now){ if (offline || !S || cam.x > VW + 260) return; const hr = hourOf();
  const O = VSLOTS.find(b => b.k === 'inn'), c = flK(hr, 7, 7.4) * (1 - flK(hr, 18, 18.4)) * (clearSky() ? 1 : 0); if (O && O.r && c > 0) flA(c, () => f9CatRoof(O.r[0] + O.r[2] * .7, O.r[1] + 10, now));
  ['shop', 'tailor'].forEach((k, i) => { const X = VD[k]; if (X == null || !f9Seen(X)) return; const el = f9Run('open_' + k, 7, 7.6, X, now), a = 1 - flK(hr, 19.5, 19.9); if (el >= 0 && el < 12700 && hr < 15) flA(F9_A, () => f9Shop(X, now, el, lfeGen(i ? 4 : 1))); else if (a > 0 && (el >= 0 || hr >= 7.6)) flA(a, () => f9Bd(X + 26, V_WALK - 4, 1e6)); }); }
function f9Front(now){ const dt = Math.min(100, now - (F9_PT || now)); F9_PT = now; if (!S.paused && G_MUL > 0) F9_CK += dt * Math.max(1, Math.min(3, G_MUL)); f9WetTick(); if (offline || !S || cam.x > VW + 260) { F9_DOG = null; return; } const h = H(), hr = hourOf(), busy = LFE || TS && TS.vil || typeof VRAID !== 'undefined' && VRAID || S.tourShow;   // 別的演出在演：這些人先讓開
  F9_A = Math.max(0, Math.min(1, F9_A + (busy ? -dt : dt) / 300));
  const day = (a, b) => flK(hr, a, a + .3) * (1 - flK(hr, b - .3, b)), R = f9Wk('rain', f9Wet(), now, dt), N = f9Wk('snow', f9Sn(), now, dt);
  if (N.a > 0) f9Flake(now, N.a);
  f9Lamps().forEach((x, i) => { const g = lampHr(x), el = f9Run('lamp' + x, g - .6, g, x, now); if (el >= 0) flA(F9_A, () => f9Lamp(x, now, el, lfeGen(i))); });
  if (R.a > 0) { f9Wetroad(now, R.a); if (VD.stage != null && f9Seen(VD.stage)) flA(R.a, () => f9Rain(VD.stage, now, now - R.t, F9_A * day(8, 18))); }   // 小孩只在廣場
  f9Pass(now);
  if (N.a > 0 && VD.stage != null && f9Seen(VD.stage)) { const X = VD.stage, el = f9Run('snowkid', 9, 16, X, now), out = f9Out(h), B = F9_ST.big, w = dk(); if (el >= 9000 && day(9, 17) === 1 && out && F9_A === 1 && !(B && B.w === w) && V.x > X + 40 && V.x < X + 76 && !lfeBusy() && !S.q) F9_ST.big = { w, t:F9_CK };
    const big = F9_ST.big && F9_ST.big.w === w ? F9_CK - F9_ST.big.t : -1; if (el >= 0 || hr >= 16) flA(N.a, () => f9Snow(X, now, el >= 0 ? el : 1e6, out ? V.x : null, big, F9_A * day(9, 17))); }
  f9DogTick(h, now, dt, hr, busy); }
const f9Look = () => { const B = F9_ST.big, e = B && B.w === dk() && !S.paused ? F9_CK - B.t : -1; if (!lfeIn(e, 850, 2100) || !f9Out(H())) return null; return { left:true, sq:e < 1050 ? 2 : 0, hop:lfeIn(e, 1050, 1600) ? flHop(e - 1050, 5) : [0, 0], expr:'surprise' }; };   // 被雪球丟到：縮一下、轉頭看
{ const g0 = F8H; F8H = (h, o, n) => (g0 && g0(h, o, n)) || f9Look(); }   // 顧小孩的姿勢先（feel8.js），沒有才看是不是被雪球丟到
// 狗：十天有六天會來；從後面追上他，跟著走一段，他停下來就坐下搖尾巴，跟夠了自己跑走
function f9DogTick(h, now, dt, hr, busy){ const w = dk(), ok = f9Out(h) && !busy && !f9Wet() && !f9Sn() && !h.horse /* 他有馬跟著 */ && hr < 19;
  if (!F9_DOG) { if (!ok || F9_DW === w || hr < 9 || hr > 17.5 || !V.mv || flR(w % 997 + 11) > .6) return; const d = V.left ? 1 : -1, x = V.x + d * (180 / cam.z + 16); F9_DW = w; if (x < 20 || x > VW - 20) { F9_DW = -1; return; } F9_DOG = { x, t:0, go:0, l:d > 0 }; }
  const D = F9_DOG; if (!S.paused && G_MUL > 0) D.t += dt; if (!D.go && (!ok || D.t > 16000)) D.go = D.x < cam.x ? -1 : 1; const sp = 62 * Math.max(1, Math.min(4, G_MUL || 0)) * (G_MUL > 0 || D.go ? 1 : 0) * dt / 1000; let mv = false;
  if (D.go) { D.x += D.go * sp; D.l = D.go < 0; mv = true; if (Math.abs(D.x - cam.x) > 180 / cam.z + 20 || D.x < 10 || D.x > VW - 10) { F9_DOG = null; return; } }
  else { const g = V.x - D.x, far = Math.abs(g) - 20; if (Math.abs(g) > 2) D.l = g < 0; if (far > (D.mv ? 0 : 5)) { D.x += Math.sign(g) * Math.min(far, sp); mv = true; } } D.mv = mv;
  flA(LFE ? F9_A : 1, () => f9DogBy(D.x, V_WALK + 3, now, mv, D.l, !mv)); }
{ const b0 = drawVilShow; drawVilShow = function(now){ try { if (!offline && S && cam.x <= VW + 260 && F9_ST.snow && F9_ST.snow.a > 0) f9Bank(now, F9_ST.snow.a); } catch (e) { if (!scnErr++) console.error(e); }   /* 積雪最先畫：廣場活動的人也站在雪前面 */ const r = b0.apply(this, arguments); try { f9Back(now); } catch (e) { if (!scnErr++) console.error(e); } return r; }; }
{ const b0 = drawVilFront; drawVilFront = function(now){ const r = b0.apply(this, arguments); try { f9Front(now); } catch (e) { if (!scnErr++) console.error(e); } return r; }; }

// ================= 接到真正的事件 =================
// 該算的當下就算完，只有訊息（和報紙那一頁、年終卡）等演完才出。記在 S.f9P（重新整理不會不見）；演完、按跳過、等太久、離線回來都會寫出來，而且只寫一次
Object.assign(LFE_ME, { f9bday:n => `幫${n}過生日`, f9news:() => '在看報紙', f9year:n => `跟${n}一起看煙火` });
const F9_GONE = ['dead', 'retired', 'left', 'dying'], f9Bad = h => h.act === 'bed' || h.bedDays > 0 || !!h.hw || famGrief(h);   // 受傷躺著、家裡剛有人過世：不慶祝
function f9Hold(k, d){ const h = H(); if (offline || !h || F9_GONE.includes(h.act) || typeof t1Safe === 'function' && t1Safe() /* 新手期照教學走，不插進來演 */ || k === 'f9bday' && f9Bad(h) || k === 'f9wish' && famGrief(h) || k !== 'f9news' /* 兩件醜聞：照先後排 */ && (S.f9P || []).some(x => x.k === k)) return false;
  S.f9P = (S.f9P || []).concat(Object.assign({ k, hid:h.gen }, d)); return true; }
function f9Say(e){ if (!S.f9P || !S.f9P.includes(e)) return; S.f9P = S.f9P.filter(x => x !== e);
  if (e.l) logLife(e.l); if (e.k === 'f9bday') sysSee(e.t); else if (e.k === 'f9wish') { ev('good', '心願達成', e.t); if (e.s && !offline) say(e.s); } else { ev(...e.e); ask(...e.a); } if (!offline) { save(); renderAll(); } }
function f9Tick(){ if (!S || offline) return; const h = H(); if (!h) return; f9YrTick(h); if (!S.f9P || !S.f9P.length) return; const w = dk(), hr = hourOf();
  S.f9P.slice().forEach(e => { if (h.act === 'dying' && e.hid === h.gen) return;   // 快撐不住了：先留著，救回來再演
    if (e.hid !== h.gen || F9_GONE.includes(h.act)) { S.f9P = S.f9P.filter(x => x !== e); if (e.k === 'f9news' && e.hid === h.gen) ev(...e.e); return; }   // 換人了、他不在了：不演；醜聞已經扣了名聲，還是寫一行
    if (e.at == null) { e.at = w; e.h = hr; } if (LFE && LFE.k === e.k || TS && TS.k === e.k) return; const late = e.off || (e.k === 'f9wish' ? w * 24 + hr > e.at * 24 + (e.h ?? 6) + 24 : w > e.at + (e.k === 'f9bday' ? 1 : 0));   // 生日等兩個晚上、心願等一天、號外當天
   
    if (e.k === 'f9bday') { if (late || f9Bad(h)) return f9Say(e); if (hr >= 18 && hr < 22.3 && !(V.t || 0) && !LFE && !(typeof TS !== 'undefined' && TS) /* 別的演出在演：等它演完 */ && lfeCanShow(h) && lfeRun() && !isAsleep() && !bagFxOn() && lfeMe() && !f4Wait() && !lfeDue() && S.f4Wk !== w) lfeStart({ k:e.k, at:w, hid:h.gen }, 0); }
    else if (e.k === 'f9wish') { if (late) return f9Say(e); if (!LFE && !lfeDue() && !bagFxOn() && !h.hw && !(typeof BUB !== 'undefined' && BUB.cur) /* 有人在說話：等他講完，圖才不會被蓋住 */ && tfCanShow(h)) f9Wish(e.w); }
    else if (!S.q && !(S.bq && S.bq.open) && lfeRun()) { if (late) return f9Say(e); if (!LFE && hr >= 7 && hr < 21.5 && !lfeBusy() && !tfOther() && !bagFxOn() && !h.fighting && !h.dlv && !h.hw && !(S.lfeQ || []).some(x => x.k === 'first') && bsBack() /* §D4-2d：你在床邊，先走回事務所 */ && lfeMe() && tfMeIn() && V.pan == null && !(typeof CBS !== 'undefined' && CBS) && !(typeof ROADV !== 'undefined' && ROADV)) lfeStart({ k:e.k, at:w, hid:h.gen }, 0); } }); }
// 年終：人在村子、好好的才放煙火；早上 10 點前還演不到就直接跳年終卡。卡片先存在 S.f9Yr，重新整理、離線回來都還看得到，跳出來才清掉
let F9_YQ = false, F9_YT = 0;   // F9_YQ：已經排著要跳；F9_YT：哪一刻開始等的
const f9YrOk = h => heroMapRaw(h) === 'vil' && !heroHidden(h) && !f9Bad(h) && !F9_GONE.includes(h.act) && tfMeIn();
function f9Year(h, t, html){ if (offline || !h) return false; S.f9Yr = { hid:h.gen, at:dk(), t, html }; if (typeof t1Safe === 'function' && t1Safe() || !f9YrOk(h)) { f9YrDone(); return true; }   /* 不放煙火也先存起來，等跳卡時重新整理不會不見 */ F9_YT = performance.now(); return true; }
function f9YrDone(){ const Y = S.f9Yr; if (!Y) return; Y.done = 1; if (offline || F9_YQ) return; F9_YQ = true; MC_W = 1;   /* 89-21：年終卡等著跳，住院先不快轉 */
  popWhenFree(() => { F9_YQ = false; MC_W = 0; if (S.f9Yr !== Y) return; S.f9Yr = null; const h = H(); if (h && h.gen === Y.hid) yearCard(Y.t, Y.html); save(); }); }
function f9YrTick(h){ const Y = S.f9Yr; if (!Y || LFE && LFE.k === 'f9year') return; if (h.gen !== Y.hid) { S.f9Yr = null; return; } if (Y.done || dk() > Y.at + 1 || hourOf() >= 10 || !f9YrOk(h)) return f9YrDone();
  if (performance.now() - F9_YT > 300 && !(AW_ON || S.awM) /* 年度大賞頒完獎才放 */ && !LFE && !(GPM && !GPM.done) && !(S.lfeQ || []).some(x => x.k === 'first') && (!h.leg || !V.exiting) && flCan1(h)) { flOut(); lfeStart({ k:'f9year', at:dk(), hid:h.gen }, 0); } }
{ const t0 = lfeTick; lfeTick = function(){ try { f9Tick(); } catch (e) { console.error(e); } return t0.apply(this, arguments); }; }
const F9_VK = ['x', 'y', 't', 'st', 'inside', 'pk', 'p', 'fa', 'wander', 'exiting', 'mv', 'left'];
{ const s0 = lfeStart; lfeStart = function(it){ const v = it && it.k === 'f9news' ? Object.fromEntries(F9_VK.map(k => [k, V[k]])) : null, r = s0.apply(this, arguments); if (v && LFE) LFE.f9V = v; return r; }; }   // 號外是你收報紙，他不一定在旁邊：演完他還在原本的地方
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, k = L && L.k, ex = V.exiting, r = e0.apply(this, arguments); if (!L || !String(k).startsWith('f9')) return r; const h = H();
  if (L.f9V) { Object.assign(V, L.f9V); if (h) h.alpha = L.a0; } else if (!offline) { S.f4Wk = dk(); if (ex) V.lastRaw = 'vil'; if (hourOf() < 7 && h && ['hunt', 'mission'].includes(h.act) && !h.leg && h.dlyHang !== dk()) { V.f4St = dk(); VD.__f4 = V.x; VT.__f4 = V.t || 0; } }
  if (k === 'f9year') f9YrDone(); else { const e = (S.f9P || []).find(x => x.k === k); if (e) { if ((offline || LFE_CU /* 正要補算離線的時間：補算完再看報紙 */) && k === 'f9news') e.off = 1; else f9Say(e); } } return r; }; }
// 心願那 3 秒：他站著，時鐘照走（別的突發演出會停住時鐘）
{ const e0 = tfSceneEnd; tfSceneEnd = function(){ const on = TS && TS.k === 'f9wish', r = e0.apply(this, arguments); if (on) { const e = (S.f9P || []).find(x => x.k === 'f9wish'); if (e) f9Say(e); } return r; }; }
{ const f0 = tf2Frame; let T = 0; tf2Frame = function(){ const n = performance.now(), dt = Math.min(100, n - T) / 1000; T = n; if (TS && TS.k === 'f9wish' && !tfBusy() && !offline && S.t + dt < DAY_SEC - 2) S.t += dt; return f0.apply(this, arguments); }; }
{ const t0 = tfFlushOff; tfFlushOff = function(){ t0(); (S.f9P || []).slice().forEach(e => { if (e.k === 'f9news') e.off = 1; else f9Say(e); }); if (S.f9Yr) S.f9Yr.done = 1; }; }   // 離線回來：生日、心願先寫完；報紙那一頁等補算完直接看
// 煙火是年底的晚上：只有畫面當成 23 點，遊戲時間不動
let F9_RT = null;
{ const d0 = drawMap; drawMap = function(){ if (!(LFE && LFE.k === 'f9year') || offline) return d0.apply(this, arguments); F9_RT = S.t; S.t = DAY_SEC * 17 / 24; try { return d0.apply(this, arguments); } finally { S.t = F9_RT; F9_RT = null; } }; }
{ const v0 = vilTick; vilTick = function(){ if (F9_RT == null) return v0.apply(this, arguments); const n = S.t; S.t = F9_RT; try { return v0.apply(this, arguments); } finally { S.t = n; } }; }   // 村子裡的走動照真正的時間算
// 離線補算完、切回來：路上的人和「剛下雨」都重新算，不補演
{ const c0 = catchUp; catchUp = function(){ const w = S && dk(), r = c0.apply(this, arguments); if (S && dk() !== w) { F9_WET = F9_RUN = null; F9_PB = []; } return r; }; }
