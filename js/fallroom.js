// §惡-9　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · fallroom.js：「頂罪的人」的整頁場景（方絢 12/25 選先做這一個）
//   加進 crookroom.js 的 CKSC，同一把尺、同一套小工具；新畫的東西只有最外圈是兩格粗線。流程在 fallguy.js
'use strict';
(() => {
const SC = CKSC, { art, put, hs, OL, pinS } = CKART, { D, W, BF, mix, warm, man, emo, bowl, chair, tableL, back, stoneRoad, duskTint, night, floor, office, mult, front, K1, E1, go, OMA, V1, V2, NB, hero, you } = CKKIT, { sack, crateS, lan } = DKART;
// ---------- 搬貨工和他媽媽（專屬的人，不在村民名單裡） ----------
const BOY = Object.assign(NB('fgboy', 'm', 21, '#8a7a4a'), { look:{ skin:'#e8b88c', hair:'#5a3a28', style:'short', pants:'#4a4038' } }), THIN = Object.assign(NB('fgthin', 'm', 21, '#7a7060'), { look:{ skin:'#e4cdb4', hair:'#5a3a28', style:'long', pants:'#4a4038' } });
const MOM = Object.assign(NB('fgmom', 'f', 56, '#8a5a6a'), { look:{ skin:'#eec4a0', hair:'#a89a90', style:'bun', pants:'#5a4a4a' } });
// ---------- 新的小東西 ----------
const cap = () => art('fgcap', 13, 6, r => { r(2, 0, 9, 4, '#b04a3a'); r(2, 0, 9, 1, '#e08468'); r(9, 1, 2, 3, '#7e3028'); r(0, 4, 13, 2, '#8a3a30'); r(0, 4, 13, 1, '#c8604c'); });
const mbox = () => art('fgbox', 22, 14, r => { r(0, 0, 22, 14, '#a8683a'); r(0, 0, 22, 1, '#e0a468'); r(0, 7, 22, 1, '#6a4028'); r(0, 12, 22, 2, '#7d4a30'); r(3, 0, 2, 14, '#8a5230'); r(17, 0, 2, 14, '#8a5230'); r(9, 3, 4, 3, '#e84537'); });   // 掉在地上的箱子：上面有紅色的封條
const strw = () => art('fgstraw', 16, 4, r => { r(0, 2, 16, 2, '#c89a40'); r(2, 0, 5, 2, '#f0d078'); r(9, 1, 5, 1, '#f0d078'); });
const mch = () => art('fgmch', 14, 21, r => { r(0, 0, 14, 12, '#7a9a6a'); r(0, 0, 14, 1, '#b0cc98'); r(3, 2, 1, 9, '#4e6a46'); r(7, 2, 1, 9, '#4e6a46'); r(10, 2, 1, 9, '#4e6a46'); r(0, 12, 14, 3, '#8a5a36'); r(0, 12, 14, 1, '#c08a58'); r(1, 15, 3, 6, '#6a4028'); r(10, 15, 3, 6, '#6a4028'); });   // 村口的椅子（綠色椅背）
const bread = () => art('fgbread', 16, 9, r => { r(1, 0, 14, 7, '#d8923e'); r(0, 2, 16, 4, '#d8923e'); r(2, 0, 11, 1, '#ffd890'); r(4, 2, 2, 3, '#ffe4a8'); r(8, 2, 2, 3, '#ffe4a8'); r(12, 2, 1, 3, '#ffe4a8'); r(1, 6, 14, 3, '#fff6e4'); r(1, 8, 14, 1, '#d8c8b0'); });
const bundle = () => art('fgbun', 11, 10, r => { r(0, 3, 11, 7, '#6a7a9a'); r(0, 3, 11, 1, '#98a8c8'); r(3, 0, 5, 3, '#6a7a9a'); r(8, 4, 3, 6, '#48567a'); r(4, 6, 3, 1, '#98a8c8'); });
// 她家：小小的一間。lit 1 亮著、0 沒開燈（白天）、-1 鎖起來、再也不亮；op＝門開著
const hut = (lit, op) => art('fghut' + lit + (op ? 1 : 0), 52, 46, r => { const dead = lit < 0, wl = dead ? '#a89c88' : '#e4d0a8', wl2 = dead ? '#8a7e6e' : '#c4ac80', wd = dead ? '#6a5648' : '#8a5a36', G = lit > 0 ? ['#ffd87a', '#fff6c8'] : dead ? ['#2a2638', '#3c3850'] : ['#7ea0b8', '#b8d4e4'], rf = dead ? ['#5a6270', '#737c8a', '#434a58'] : ['#6a86a4', '#94b0cc', '#4a6280'];
  r(37, 1, 7, 12, '#9a948e'); r(37, 1, 7, 1, '#c4beb6'); r(37, 6, 7, 1, '#78726e');
  for (let i = 0; i < 18; i++) { const x = 13 - Math.round(i * .72), a = 52 - x * 2; r(x, 4 + i, a, 1, i % 6 === 5 ? rf[2] : i % 6 === 0 ? rf[1] : rf[0]); } r(0, 21, 52, 2, rf[2]);
  r(4, 23, 44, 23, wl); r(4, 23, 44, 1, wl2); r(4, 23, 2, 23, wd); r(46, 23, 2, 23, wd); r(4, 43, 44, 3, '#8a847e'); r(9, 40, 6, 1, wl2); r(38, 41, 6, 1, wl2);
  r(20, 26, 13, 20, wd); if (op) { r(22, 28, 9, 18, '#ffd890'); r(22, 28, 9, 2, '#fff0c0'); } else { r(22, 28, 9, 18, dead ? '#5e4a3c' : '#b07a48'); r(26, 28, 1, 18, wd); r(29, 37, 1, 2, '#f2c14e'); }
  [[8, 28], [36, 28]].forEach(([x, y]) => { r(x, y, 9, 10, wd); r(x + 1, y + 1, 7, 8, G[0]); r(x + 1, y + 1, 3, 3, G[1]); r(x + 4, y + 1, 1, 8, wd); r(x + 1, y + 5, 7, 1, wd); r(x - 1, y + 10, 11, 1, dead ? '#7a6858' : '#c08a58'); });
  if (!dead) { r(8, 38, 9, 2, '#6cae5a'); r(9, 37, 2, 1, '#ff8fb0'); r(13, 37, 2, 1, '#ffd45e'); } else { r(23, 36, 7, 5, '#8b93a6'); r(24, 34, 5, 2, '#c0cbdc'); r(25, 35, 3, 1, '#5e4a3c'); r(26, 38, 1, 2, '#3a3446'); } });
window.FGART = { hut, mch, cap, MOM, BOY };   // 村子地圖上也畫同一間、同一張椅子（fallguy.js）
// ---------- 地方 ----------
const guard = (g, x, y, t, l, ph = 0) => { g.fillStyle = 'rgba(30,14,20,.35)'; g.fillRect(Math.round(x) - 7, y - 1, 14, 3); put(g, W('guard'), x, y + 1 - (Math.floor((t + ph) / 620) % 2), 1, l); };
const boy = (g, x, y, o) => { man(g, o.thin ? THIN : BOY, x, y, o); if (o.cap !== 0) put(g, cap(), x + (o.left ? -1 : 1), y - 9 - (o.walk && Math.floor(o.t / 130) % 2 ? 1 : 0), 1, o.left); };
const gate = (g, q, w, h, F, t, hr, G = '#8bc96a') => { back(g, w, F, t, hr); q(0, F - 12, w, h, G); SBG.dith(g, 0, w, F - 12, 10, mix(G, '#d0ffa0', .25)); put(g, W('treeM'), 8, F - 3); put(g, W('tree'), 22, F - 1); put(g, BF('gate'), 62, F + 3); stoneRoad(g, q, w, F + 2, 42); SBG.lawn(g, 'fgg' + G, 0, w, F + 48, h, t, G); };
const lane = (g, q, w, h, F, t, hr, lit, op, G = '#8bc96a') => { back(g, w, F, t, hr); q(0, F - 12, w, h, G); SBG.dith(g, 0, w, F - 12, 10, mix(G, '#d0ffa0', .25)); put(g, W('tree'), 90, F - 2); put(g, W('bush'), 70, F + 1); put(g, hut(lit, op), 34, F + 4); stoneRoad(g, q, w, F + 2, 36); SBG.lawn(g, 'fgl' + G, 0, w, F + 42, h, t, G); };
// 衛兵所的外牆（跟「出來那天」同一面）。op＝門開了幾成
const post = (g, q, bx, w, h, F, t, hr, op) => { back(g, w, F, t, hr); q(0, F - 12, w, h, '#8bc96a'); const X = 4, Y = 14; q(X - 2, Y - 2, 60, F - Y + 6, OL); for (let y = Y, r = 0; y < F + 2; y += 8, r++) { q(X, y, 56, 8, '#98949e'); for (let x = X - (r % 2) * 7; x < X + 56; x += 14) { const a = Math.max(X, x), b = Math.min(X + 56, x + 13); if (b > a) { q(a, y, b - a, 7, hs(x, r) > .6 ? '#aaa6b0' : '#9c98a4'); q(a, y, b - a, 1, '#bcb8c2'); } if (b < X + 56) q(b, y, 1, 7, '#7a7684'); } q(X, y + 7, 56, 1, '#7a7684'); } for (let x = X - 2; x < X + 58; x += 12) { q(x - 1, Y - 9, 9, 9, OL); q(x + 1, Y - 7, 5, 8, '#aaa6b0'); q(x + 1, Y - 7, 5, 1, '#c8c4ce'); }
  bx(23, F - 27, 19, 29, op ? '#2a2030' : '#8a5a36'); if (op) { q(16, F - 28, 7, 31, OL); q(17, F - 26, 4, 28, '#8a5a36'); q(17, F - 26, 1, 28, '#b88050'); } else [28, 33, 38].forEach(x => q(x, F - 27, 1, 29, '#6a4028')); [[8, F - 40], [48, F - 40]].forEach(([x, y]) => { bx(x, y, 7, 9, '#3a3446'); q(x + 3, y, 1, 9, '#8b93a6'); }); put(g, W('tree'), 88, F - 2); stoneRoad(g, q, w, F + 2, 36); SBG.lawn(g, 'dkj', 0, w, F + 42, h, t, '#8bc96a'); };
const leaf = (g, q, t, n = 4) => { for (let i = 0; i < n; i++) { const p = (t / 5200 + i / n) % 1; q(96 - p * 80 + Math.sin(p * 9 + i) * 4, 30 + p * 82, 3, 2, i % 2 ? '#d8a040' : '#c07a38'); } };
const snow = (g, w, h, t) => { g.fillStyle = '#ffffff'; for (let i = 0; i < 34; i++) { const p = (t / (4200 + i % 5 * 500) + hs(i, 3)) % 1; g.globalAlpha = .8; g.fillRect(Math.round(hs(i, 1) * w + Math.sin(p * 7 + i) * 3), Math.round(-D + p * (h + D)), 1 + i % 2, 1 + i % 2); } g.globalAlpha = 1; };

Object.assign(SC, {
  // ① 村口。p：0 他搬箱子走過來、衛兵攔住，箱子掉了；1 他在解釋；2 被帶走，勇者站在最後面
  fa(g, q, bx, w, h, F, t, c){ gate(g, q, w, h, F, t, 17.6); const T = c.rt, p = c.p || 0, [x, k] = p ? [48, 0] : go(T, 200, 2000, -12, 48), drop = p ? 1 : E1(K1(T, 2700, 3100)), [a, ak] = p ? [66, 0] : go(T, 1300, 2500, 112, 66), [b, bk] = p ? [30, 0] : go(T, 1500, 2700, -14, 30), lv = p === 2 ? K1(T, 500, 4600) * 66 : 0, wk = lv > 0 && lv < 66;
    man(g, V1, 74, 89, { t, left:1, still:1 }); man(g, OMA(), 86, 90, { t, left:1, still:1 }); man(g, V2, 94, 97, { t, left:1, still:1 });
    if (drop > .95) { put(g, strw(), 62, 121); put(g, mbox(), 54, 120); }
    if (b + lv < 112) guard(g, b + lv, 103, t, 0, 300); if (x + lv < 112) boy(g, x + lv, 104, { t, walk:k || wk, expr:drop > .5 ? 'sad' : 'normal', left:p === 1 && Math.floor(T / 1500) % 2 }); if (drop < .95) put(g, mbox(), x + 6 * drop, 90 + 30 * drop); if (a + lv < 112) guard(g, a + lv, 105, t, p < 2, 0);
    man(g, hero(), 10, 112, { t, still:1, expr:'sad' }); man(g, you(), 26, 118, { t, ph:300 }); if (!lv && drop > .9) emo(g, '緊張', x - 3, 100, t); if (p >= 1) emo(g, p === 2 ? '難過' : '無言', 8, 110, t); if (p === 1) emo(g, '疑惑', 83, 87, t + 300); },
  // ② 晚上：他沒吃飯。off＝他把燈關掉（1 正在走去關、2 已經關了）
  fb(g, q, bx, w, h, F, t, c){ office(g, q, bx, w, h, F, { m:'night' }); const o = c.off || 0, [x, k] = o === 1 ? go(c.rt, 300, 1500, 30, 46) : [o ? 46 : 30, 0], dark = o === 2 || o === 1 && c.rt > 1900; man(g, you(), 90, 112, { t, left:1, ph:300, expr:'sad' }); put(g, tableL(34), 60, 118); put(g, bowl('mei'), 50, 105); put(g, bowl('mei'), 70, 105); put(g, lan(), 60, 105); man(g, hero(), x, 106, { t, walk:k, expr:'sad', still:1, left:o && c.rt > 2600 ? 1 : 0 });
    if (dark) { night(g, w, h, .84, [[20, 38, 24, .7], [30, 96, 24, .3]]); SBG.beam(g, 20, 36, 60, 20, 30, 30, .1, '#b8c8ff'); } else { night(g, w, h, .5, [[66, 98, 44, 1], [30, 100, 26, .7]]); warm(g, 66, 98, 40, .3, '#ffb050'); } emo(g, c.e || (o ? '難過' : '緊張'), x - 3, 103, t); },
  // ③a 衛兵所。p：0 走到桌子前、把徽章放下；1 門開了，搬貨工走出來、他走進去，兩個人擦身而過
  fc(g, q, bx, w, h, F, t, c){ const p = c.p || 0, T = c.rt, op = p && T > 500; post(g, q, bx, w, h, F, t, 7.2, op); const [x, k] = p ? [52, 0] : go(T, 200, 1700, 112, 52), [m, mk] = p ? [84, 0] : go(T, 400, 2100, 130, 84), put1 = p || T > 2300, a = p ? E1(K1(T, 1400, 5200)) : 0, wk = p && T > 1400 && T < 5200;
    const hx = x - 20 * a, hy = 103 - 24 * a, bx1 = 32 + 40 * a, by = 80 + 30 * a; guard(g, 9, 92, t, 0);
    if (op && a < .55) boy(g, bx1, Math.round(by), { t, walk:wk, expr:'sad' }); if (!p || a < .97) man(g, hero(), hx, Math.round(hy), { t, left:1, walk:k || wk, expr:'sad', still:1 }); if (op && a >= .55) boy(g, bx1, Math.round(by), { t, walk:wk, left:T > 5400 ? 1 : 0, expr:'normal' });
    put(g, tableL(26), 30, 117); put(g, lan(), 21, 104); if (put1) put(g, pinS('shine'), 34, 104); man(g, you(), m, 106, { t, left:1, walk:mk, ph:300, expr:'sad' }); mult(g, w, h, 'rgba(215,215,240,.7)'); warm(g, 22, 100, 28, .25, '#ffb050'); if (!p && T > 1700) emo(g, '認真', x - 3, 100, t); if (op && T > 5400) emo(g, '疑惑', bx1 - 3, 106, t); },
  // ③b 半夜的門口。p：0 放下錢袋就跑、1 她開門、對空空的路鞠躬
  fd(g, q, bx, w, h, F, t, c){ const p = c.p || 0, T = c.rt, op = p && T > 500; lane(g, q, w, h, F, t, 12, 1, op, '#7ab862'); const a = K1(T, 300, 2100), b = K1(T, 2900, 4300), x = 104 - 38 * a + 46 * b, dn = p || T > 2300, out = p ? K1(T, 900, 1700) : 0, bow = p && T > 2600 && (T % 3400) < 2500, X = 34 + 12 * out, Y = Math.round(80 + 15 * out);
    night(g, w, h, .72, [[34, F - 8, op ? 42 : 24, .85]].concat(p ? [[X, 92, 24, .8]] : [[x, 98, 24, .8]])); warm(g, 34, F - 10, op ? 40 : 26, op ? .45 : .25, '#ffb050');
    if (!p) { if (x < 112) { man(g, hero(), x, 100, { t, left:b ? 0 : 1, walk:a < 1 || b > 0, expr:'sad' }); if (!dn) put(g, sack(0), x - 10, 101); } if (T > 0) man(g, you(), 90, 112, { t, left:b < .5 ? 1 : 0, ph:300 }); if (T > 4300) emo(g, '緊張', 86, 109, t); }
    else { man(g, MOM, X, Y, { t, walk:out > 0 && out < 1, still:1, expr:'sad', rot:bow ? .55 : 0 }); if (T > 2600 && !bow) emo(g, '難過', X - 3, Y - 3, t); }
    if (p && T > 1900) put(g, sack(0), X + 9, Y + (bow ? 6 : 3)); else if (dn) put(g, sack(0), 56, 101); },
  // ③c 被趕出村子：他背著小包袱走出去，媽媽追到村口
  fe(g, q, bx, w, h, F, t, c){ gate(g, q, w, h, F, t, 7.2); const T = c.hold ? 0 : c.rt, a = K1(T, 600, 5600), x = 48 + 62 * a, [m, mk] = go(T, 1200, 3000, -14, 34); guard(g, 78, 92, t, 1); if (x < 112) { boy(g, x, 108, { t, walk:a < 1 && a > 0 && !(a > .3 && a < .42), left:a > .3 && a < .42, expr:'sad' }); put(g, bundle(), x - 9, 103); } man(g, MOM, m, 106, { t, walk:mk, expr:'sad', still:1 }); if (!mk && T > 1200) emo(g, '難過', m - 3, 103, t); mult(g, w, h, 'rgba(215,215,240,.7)'); },
  // ⑤ 說實話：接他出來以後，搬貨工拿麵包來
  ff(g, q, bx, w, h, F, t, c){ front(g, q, w, h, F, t, 10, { x:40 }); const [x, k] = c.m === 'in' ? go(c.rt, 200, 1800, 112, 62) : [62, 0], gv = c.gv ? E1(K1(c.rt, 300, 1100)) : 0; man(g, hero(), 34, 104, { t, expr:gv ? 'happy' : 'sad' }); man(g, you(), 18, 111, { t, ph:300, expr:'happy' }); boy(g, x, 105, { t, left:1, walk:k }); put(g, bread(), x - 9 - 3 * gv, 108); emo(g, c.e || (gv ? '害羞' : '緊張'), 32, 101, t); SBG.beam(g, 22, -D, 122, 20, 50, 26, .14, '#fff0b8'); },
  // ⑤ 送錢：3 個月後他瘦了，回來了
  fg(g, q, bx, w, h, F, t, c){ gate(g, q, w, h, F, t, 9); const [x, k] = c.m === 'in' ? go(c.rt, 200, 2600, 104, 56) : [56, 0], run = c.m === 'in' ? K1(c.rt, 2400, 3400) : 1; put(g, mch(), 24, 98); man(g, MOM, 26 + 12 * run, 102, { t, walk:run > 0 && run < 1, expr:run > .9 ? 'happy' : 'normal' }); boy(g, x, 104, { t, thin:1, left:1, walk:k }); man(g, hero(), 82, 114, { t, left:1, still:1, expr:'sad' }); man(g, you(), 95, 117, { t, left:1, ph:300 }); if (run >= 1) emo(g, '開心', 40, 99, t); emo(g, '無言', 78, 111, t + 400); },
  // ⑤ 不說：有人把帽子送回來（er 0 走過來、1 她接過去）
  fh(g, q, bx, w, h, F, t, c){ gate(g, q, w, h, F, t, 17.4, '#a8b878'); const [x, k] = c.er ? [50, 0] : go(c.rt, 300, 2200, 112, 50), a = c.er ? E1(K1(c.rt, 300, 1300)) : 0, up = c.er || c.rt > 2000; put(g, mch(), 24, 98); man(g, MOM, up ? 32 : 25, up ? 104 : 97, { t, sit:!up, still:1, expr:'sad' }); guard(g, x, 105, t, 1); put(g, cap(), x - 8 - 8 * a, 103 + 6 * a); man(g, hero(), 82, 114, { t, left:1, still:1, expr:'sad' }); man(g, you(), 95, 117, { t, left:1, ph:300 }); if (c.er && c.rt > 1500) emo(g, '難過', 28, 101, t); if (c.sn) snow(g, w, h, t); else leaf(g, q, t); mult(g, w, h, 'rgba(190,190,225,.62)'); },
  // ⑤ 不說（沒有人死的那一版）和之後：村口的椅子空了。cap＝帽子放在椅子上
  fi(g, q, bx, w, h, F, t, c){ gate(g, q, w, h, F, t, 17.4, '#a8b878'); put(g, mch(), 40, 104); if (c.cap) put(g, cap(), 40, 91); const [x, k] = go(c.rt, 200, 1900, 112, 66); man(g, hero(), x, 108, { t, left:1, walk:k, expr:'sad', still:1 }); man(g, you(), x + 16, 114, { t, left:1, walk:k, ph:300 }); if (!k) emo(g, '難過', x - 3, 105, t); leaf(g, q, t); mult(g, w, h, 'rgba(210,190,205,.6)'); },
  // ⑤ 她家的桌子：還擺著兩副碗筷（從窗戶看進去）
  fj(g, q, bx, w, h, F, t, c){ q(0, -D, w, h + D, '#8a7c6c'); for (let y = -D, r = 0; y < h; y += 9, r++) for (let x = -(r % 2) * 11; x < w; x += 22) { q(x, y, 21, 8, hs(x, r) > .6 ? '#94867a' : '#8c7e70'); q(x, y, 21, 1, '#a09284'); }
    bx(9, 8, 80, 98, '#5e4a3c'); q(9, 8, 80, 1, '#8a6e58'); q(13, 12, 72, 90, '#3a3448'); q(13, 74, 72, 28, '#54443e'); for (let x = 13; x < 85; x += 13) q(x, 74, 1, 28, '#42342f'); q(13, 73, 72, 1, OL); q(58, 24, 18, 18, OL); q(60, 26, 14, 14, '#48425a'); q(66, 26, 1, 14, OL);
    put(g, chair(), 27, 93); put(g, chair(), 71, 93, 1, 1); put(g, tableL(42), 49, 95); [[39, 0], [59, 1]].forEach(([x]) => { put(g, bowl('x'), x, 82); }); [47, 67].forEach(x => { q(x, 76, 1, 5, '#e8c890'); q(x + 2, 76, 1, 5, '#e8c890'); }); if (c.cap) put(g, cap(), 71, 82);
    SBG.beam(g, 40, 12, 100, 24, 40, 14, .13, '#c8d0ff'); for (let i = 0; i < 9; i++) { const p = (t / 7000 + i / 9) % 1; g.globalAlpha = .4; q(24 + hs(i, 2) * 44 + Math.sin(p * 6 + i) * 3, 90 - p * 60, 1, 1, '#e8e4f4'); } g.globalAlpha = 1; q(47, 8, 4, 98, OL); q(48, 8, 2, 98, '#5e4a3c'); q(9, 54, 80, 4, OL); q(9, 55, 80, 2, '#5e4a3c'); bx(5, 108, 88, 5, '#7a6452'); q(5, 108, 88, 1, '#a08870'); night(g, w, h, .34, [[49, 80, 50, .9]]); },
  // ⑤ 那間屋子：晚上再也不亮
  fk(g, q, bx, w, h, F, t, c){ lane(g, q, w, h, F, t, 12, -1, 0, '#7ab862'); const [x, k] = go(c.rt, 200, 2000, 112, 62); night(g, w, h, .68, [[x + 4, 100, 26, .85], [34, F - 12, 30, .35]]); man(g, hero(), x, 104, { t, left:1, walk:k, still:1, expr:'sad' }); man(g, you(), x + 17, 111, { t, left:1, walk:k, ph:300 }); put(g, lan(), x + 26, 113); warm(g, x + 24, 106, 24, .35, '#ffb050'); if (!k) emo(g, '難過', x - 3, 101, t); },
});
})();
