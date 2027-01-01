// §H0-細　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · feel2.js：第二批動畫（方絢 12/22「三種全部做，照建議先後」）
//   一、重演：告白、祭典邂逅、約會、孩子出生、孩子出門回家、熟面孔道別、瀕死、擡擔架。台詞、先後、秒數都照原本
//   二、新做的四段：轉職、慶功宴、新勇者第一天、買下房子
//   只管畫面，不改數值；沿用 feel.js 的小工具（要接在 feel.js 後面）
'use strict';
const flPosy = () => flSp('posy', ['.r.y.', 'rryyw', '.rwy.', '..g..', '..g..', '..g..']);   // 一小束花
const flTri = (el, a, b, c = b, d = b) => flIO(flK(el, a, b)) * (1 - flIO(flK(el, c, d)));   // 慢慢變大，c～d 再慢慢變回來
// 掛三段繩子的燈籠，跟著風搖
function flLans(X, Y, now, glow){ if (glow) flTop(() => { for (let i = 0; i < 7; i++) flGlow(X - 78 + i * 26, Y - 50, 24 + Math.sin(now / 240 + i * 2) * 1.2, .13); });
  [-86, 84].forEach(d => lfeArt(X + d, Y - 64, [[0, 0, 3, 64, '#8a5a36'], [0, 0, 1, 64, '#b47c48']])); for (let x = -84; x <= 84; x++) { const q = ((x + 84) % 42) / 42; flPx(X + x, Y - 62 + 36 * q * (1 - q), 1, 2, FL_C.k); }
  for (let i = 0; i < 8; i++) { const q = i % 2 ? .72 : .28, x = X - 84 + Math.floor(i / 2) * 42 + q * 42 + Math.sin(now / 620 + i) * 1.1; ctx.drawImage(flLan(i % 3), Math.round(x - 5), Math.round(Y - 62 + 36 * q * (1 - q)) - 1); } }
const flNote = (i, x, y) => flPut(flSp('note' + i % 2, i % 2 ? ['.www', '.w.w', '.w.w', 'ww.w', 'w.ww'] : ['.ww', '.w.', '.w.', 'ww.', 'ww.']), x, y);
function flNotes(X, Y, el, a, n, w){ if (el < a) return; for (let i = 0; i < n; i++) { const k = ((el - a + i * 460) % 2300) / 2300; flA(k > .7 ? (1 - k) / .3 : Math.min(1, k * 8), () => flNote(i, X - w + i * (w * 2 / Math.max(1, n - 1)) + Math.sin(k * 8 + i) * 4, Y - k * 26)); } }
// 彩紙：從兩邊噴出來再飄下
function flConf(X, Y, el, a, n = 34, w = 74){ if (flCalm) return; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, t = (el - a - flR(i) * 260) / 1000; if (t < 0 || t > 4.2) continue; const u = Math.min(1, t / 1.1), x = X - s * w + s * flO(u) * (20 + flR(i + 7) * 92) + Math.sin(t * 4 + i) * 3, y = Y - 8 - Math.sin(u * 1.57) * (30 + flR(i + 3) * 32) + Math.max(0, t - .9) * 17, f = Math.floor(t * 9 + i) % 2; if (y < Y + 6) flPx(x, y, f ? 2 : 1, f ? 1 : 2, ['#ff8fa8', '#f7c94a', '#8fe08a', '#8fc4f0', '#ffffff'][i % 5]); } }
// 煙火：一顆升上去、炸開成一圈
function flFire(x, y0, y1, el, a, cs, s){ if (flCalm) return; const q = el - a; if (q < 0 || q > 1900) return; if (q < 620) { const k = flO(q / 620), y = y0 + (y1 - y0) * k; flPx(x, y, 2, 3, '#fff6c8'); for (let i = 1; i < 5; i++) flA(1 - i / 5, () => flPx(x + (i % 2), y + i * 4, 1, 2, cs[0])); return; }
  const k = (q - 620) / 1280, R = flO(k) * 26; flA(1 - k * k, () => { for (let i = 0; i < 20; i++) { const an = i / 20 * 6.283 + s, r = R * (i % 2 ? 1 : .6); flPx(x + Math.cos(an) * r, y1 + Math.sin(an) * r + k * k * 9, k < .5 ? 2 : 1, k < .5 ? 2 : 1, cs[i % cs.length]); } if (k < .16) flPx(x - 3, y1 - 3, 7, 7, '#ffffff'); }); }

// 名字橫幅：小緞帶彈出來，字照螢幕大小畫才清楚
const flRib2 = w => akArt('fl_rib2_' + w, w, 12, r => { [0, w - 6].forEach(x => { r(x, 4, 6, 7, '#b8412a'); r(x, 4, 6, 1, '#d8603a'); }); r(4, 0, w - 8, 10, '#e8642e'); r(4, 0, w - 8, 3, '#ff9d3e'); r(4, 0, w - 8, 1, '#ffd060'); r(4, 9, w - 8, 1, '#c04a22'); });
function flBan(t, x, y, k, el){ if (k <= 0) return; flTop(() => { const w0 = 22 + [...t].length * 7, c = flRib2(w0), w = c.width * Math.min(1.12, k), Y = Math.round(y + Math.sin(el / 330)); ctx.drawImage(c, Math.round(x - w / 2), Y - 8, Math.round(w), c.height);
  if (k > .6) { const m = ctx.getTransform(), r0 = cv.width / 360, sx = (m.a * x + m.e) / r0, sy = (m.d * (Y - .8) + m.f) / r0; ctx.save(); ctx.setTransform(r0, 0, 0, r0, 0, 0); ctx.font = '17px Cubic11, GenSen, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = FL_C.k; ctx.strokeText(t, sx, sy); ctx.fillStyle = '#ffffff'; ctx.fillText(t, sx, sy); ctx.restore(); }
  for (let i = 0; i < 3; i++) flTwk(x - w0 / 2 + i * w0 / 2, Y - 7 + (i % 2) * 11, ((el + i * 430) % 1300) / 700); }); }

// ---------- 一、告白（F5-演 ①） ----------
Object.assign(LFED.confess, {
  cam:(el, L) => { const a = flTri(el, 3000, 4800, L.it.yes ? 11400 : 13600, L.it.yes ? 13000 : 15600); return [3 * a, 4 * a, 1 + .24 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, yes = L.it.yes, w = lfeW(el, 0, 2600, X - 84, X - 8), off = yes && el >= 11600, wk = yes ? lfeW(el, 11600, 15600, 0, 46) : { x:0 }, gone = !yes && el >= 11000;
    // 他深呼吸兩下 → 把藏在背後的花拿出來 → 成功：對方收下花，牽手走回去；被拒：花垂下來，蹲在池邊
    const br = lfeIn(el, 2700, 4300) ? (Math.floor((el - 2700) / 400) % 2 ? 2 : 0) : 0, give = flBack(flK(el, 4350, 4700)), bow = lfeIn(el, 4600, 7600), low = !yes ? flIO(flK(el, 9000, 10200)) : 0, sit = !yes && el >= 14000, take = yes ? flIO(flK(el, 8900, 9500)) : 0, near = yes ? flIO(flK(el, 9700, 10300)) * 3 : 0;
    const a0 = lfeFade(el, 0, 500), aw = off ? 1 - lfeFade(el, 14600, 15600) : 1, pk = lfeW(el, 11000, 14000, X + 13, X + 70), px = gone ? pk.x : X + 13 - near + wk.x, hx = w.x + near + wk.x;
    const ph = lfeIn(el, 7600, 8220) ? flHop(el - 7600, 4) : yes ? flHop(flLoop(el, 9800, 700), el < 11200 && el >= 9800 ? 6 : 0) : [0, 0], hh = yes && lfeIn(el, 9800, 11200) ? flHop(flLoop(el, 9800, 700), 7) : [0, 0], peek = el < 2400 && Math.floor(el / 700) % 2;
    flA(Math.min(a0, aw, gone ? 1 - lfeFade(el, 12500, 14000) : 1), () => flMan(P, px, Y, now, { left:off ? false : gone ? false : !peek, moving:off || (gone && pk.mv), hop:el < 11200 ? ph : null, lean:!yes && lfeIn(el, 8700, 10600) ? 2 : 0, shut:!yes && lfeIn(el, 8700, 10600) || yes && lfeIn(el, 9600, 9800), armF:lfeIn(el, 7600, 8700) ? 1 : 0, expr:yes && el >= 8600 ? 'happy' : !yes && el >= 8600 ? 'sad' : el < 2600 ? 'normal' : 'blush' }));
    flA(aw, () => flMan(h, hx, Y, now, { moving:w.mv || off, crouch:sit, sq:br, hop:hh, lean:bow ? 2 : gone && !sit ? 1 : 0, shut:lfeIn(el, 4600, 5400) || (sit && (el % 2600) < 900), armF:lfeIn(el, 4400, 8900) && !low ? 1 : 0, expr:yes && el >= 8600 ? 'happy' : !yes && el >= 9000 ? 'sad' : 'nervous' }));
    if (el >= 4350 && !(off && el > 15500)) { const f = flPosy(); if (yes) flA(aw, () => flPut(f, off ? px + 9 : hx + 10 + (px - hx - 19) * take, Y - 1 - 3 * give - Math.sin(take * Math.PI) * 4 - (take >= 1 ? ph[0] : 0), 1)); else if (!sit) flPut(f, hx + 10, Y - 4 * give + 5 * low); else { ctx.save(); ctx.translate(Math.round(hx + 13), Math.round(Y + 1)); ctx.rotate(Math.PI / 2); ctx.drawImage(f, -Math.round(f.width / 2) - 3, -Math.round(f.height / 2)); ctx.restore(); }   // 花放在旁邊的地上
      if (lfeIn(el, 4700, 5600)) flTwk(hx + 12, Y - 12, (el - 4700) / 900); }
    if (lfeIn(el, 2600, 7600)) { emoAt('緊張', hx, Y - 24, now); emoAt('害羞', px, Y - 24, now); for (let i = 0; i < 2; i++) { const k = ((el + i * 350) % 700) / 700; flA(1 - k, () => flPx(hx - 9 - k * 4, Y - 17 + k * k * 10 + i * 2, 1, 2, '#9ad8ff')); } }
    if (lfeIn(el, 2700, 4600)) lfeSay(hx, Y - 42, SIX('我練習過三遍。', '不、不是特地約你的喔。', '我有話要說！！', '……我走了很遠來的。', '我、我、我……', '跟你走這條路，好開心喔！'), h);
    if (lfeIn(el, 4600, 7600)) { lfeSay(hx + 6, Y - 42, SIX('我喜歡你。……說完了。', '我……我喜歡你啦！', '我喜歡你！！！', '……走到你這裡，我不嫌遠。', '我怕很多東西……最怕你走。', '……跟你在一起，我會一直笑。'), h); const b = (el % 620) / 620; if (b < .5) flPut(flSp('hrt3', ['r.r', 'rrr', '.r.']), hx - 13, Y - 8 - b * 5); }   // 心跳
    if (lfeIn(el, 7600, 8600)) emoAt('驚訝', px, Y - 25 - ph[0], now);
    if (yes) { flBurst(X + 3, Y - 18, el, 8650, 14, ['#ff8fa8', '#ffffff', '#ffd3df', '#e84570'], 4, 36, 760); flPetals(X - 74, X + 78, Y - 76, Y + 3, el, 8700, 18); if (el >= 8900) flA(aw, () => flHearts(X + 3 + wk.x, Y - 25, el, 8900, off ? 3 : 4)); if (lfeIn(el, 8600, 11600)) lfeSay(px, Y - 42, '……你再不說，我就要先說了。'); }
    if (!yes && lfeIn(el, 8600, 11000)) lfeSay(px, Y - 40, '……對不起。你很好，真的。');
    if (!yes && el >= 9200) { for (let i = 0; i < 4; i++) { const k = flK(el, 9400 + i * 900, 11000 + i * 900); if (k > 0 && k < 1) flPetal(hx + 11 + Math.sin(k * 8 + i) * 5 + k * 9, Y - 9 + k * 11, k * 12 + i, i); } }   // 花瓣一片一片掉
    if (gone) { emoAt('難過', hx, Y - (sit ? 20 : 24), now); if (sit) { lfeSay(hx, Y - 40, el < 16000 ? '……' : SIX('……謝謝你，聽我說完。', '……哼。池塘有什麼好看的。', '……沒事。我沒事。', '……早知道，就在家睡覺了。', '……我有說出來。我真的有說。', '嘿嘿……今天，風好大。'), h); [0, 1].forEach(i => { const k = ((el - 14000 + i * 700) % 1900) / 1900; flA(1 - k, () => { const r = 3 + k * 13; for (let j = 0; j < 14; j++) { const q = j / 14 * 6.283; flPx(X + 17 + Math.cos(q) * r, Y - 21 + Math.sin(q) * r * .32, 2, 1, '#d8f0ff'); } }); }); } } } });   // 池塘冒漣漪

// ---------- 二、祭典邂逅（F5-演 ②） ----------
Object.assign(LFED.meet, {
  cam:el => { const a = flTri(el, 2600, 4200, 7600, 9000); return [a, 3 * a, 1 + .18 * a]; },
  draw(L, el, now, h){ flTop(() => { const X = L.X, Y = L.Y, P = L.P, w = lfeW(el, 0, 2600, X - 84, X - 8), cha = el >= 7500, pq = el >= 5000 && el < 5620 ? flHop(el - 5000, 5) : [0, 0]; for (let i = 0; i < 7; i++) flGlow(X - 78 + i * 26, Y - 50, 26 + Math.sin(now / 240 + i * 2) * 1.2, .13); ctx.fillStyle = 'rgba(255,176,86,.13)'; ctx.beginPath(); ctx.ellipse(X, Y + 3, 92, 13, 0, 0, 7); ctx.fill(); flLans(X, Y, now, 0);
    [[-52, 0], [-34, 1], [36, 0], [54, 1]].forEach(([d, i], j) => { if (Math.abs(w.x - X - d) < 9 && w.mv) d -= 6; const o = lfeWho(L, j), q = flLoop(el, j * 260, 1500 + j * 170), hp = q >= 0 ? flHop(q, 5) : [0, 0], y = flMan(o, X + d, Y - 3 + i * 5, now, { left:d > 0, hop:hp, armF:j % 2 && q > 100 && q < 520 ? 2 : 0, expr:'happy' }); if (q > 640) flClap(o, X + d, y, now, j); });   // 旁邊的人跟著音樂拍手、跳
    flA(lfeFade(el, 0, 500), () => flMan(P, X + 10, Y, now, { left:el >= 2000, hop:pq, lean:cha && Math.floor(el / 900) % 3 === 0 ? 1 : 0, sq:cha && Math.floor(el / 300) % 6 === 1 ? 1 : 0, expr:el >= 5000 ? 'happy' : 'normal' }));
    flMan(h, w.x, Y, now, { moving:w.mv, lean:cha && Math.floor(el / 900) % 3 === 1 ? 1 : 0, sq:cha && Math.floor(el / 300) % 6 === 4 ? 1 : 0, armF:lfeIn(el, 2700, 3600) ? 3 : 0, expr:el >= 5000 ? 'happy' : 'normal' });
    flNotes(X, Y - 26, el, 0, 5, 64); const F = [[-44, 5600], [38, 6400], [-14, 7400], [58, 8300], [-60, 9000], [18, 9700]]; F.forEach(([d, a], i) => flFire(X + d, Y - 40, Y - 76 - i % 3 * 7, el, a, [['#ff8fa8', '#ffd3df'], ['#f7c94a', '#fff6a8'], ['#8fc4f0', '#ffffff'], ['#8fe08a', '#fff6a8']][i % 4], i));   // 遠遠的煙火
    if (lfeIn(el, 2600, 5000)) lfeSay(X - 8, Y - 40, SIX('請問，這裡有人站嗎？', '我、我只是剛好路過。', '欸！！你也來看表演！？', '……這裡，比較不擠。', '那、那個……你也一個人嗎？', '嗨！你也來看表演？'), h);
    if (lfeIn(el, 5000, 7500)) { lfeSay(X + 10, Y - 42, '嗯。……一起看吧！'); emoAt('開心', X + 10, Y - 24 - pq[0], now); }
    if (cha) { const t = Math.floor(el / 1200) % 2; emoAt(t ? '開心' : '害羞', X - 8, Y - 24, now); emoAt(t ? '害羞' : '開心', X + 10, Y - 24, now); lfeSay(X + 1, Y - 42, '（聊到很晚）'); } }); } });

// ---------- 三、約會（I4-9 ⑦） ----------
function flSunset(T, p, now){ if (!dlyDry()) return;   /* 下雨：沒有夕陽、沒有歸鳥 */ ctx.save(); ctx.fillStyle = `rgba(255,140,60,${.1 + .1 * flK(p, 0, 5000)})`; ctx.fillRect(T.x - 400, T.y - 300, 800, 400); ctx.restore();
  if (!clearSky()) return; for (let i = 0; i < 4; i++) { const x = T.x + 84 - i * 44 + Math.sin(now / 2600 + i) * 5; for (let y = -92; y < 2; y += 2) flA(.05 + .02 * Math.sin(now / 900 + i * 2), () => flPx(x - (y + 92) * .5, T.y + y, 12 + i * 3, 2, '#ffe0a0')); }   // 斜斜的夕陽光
  for (let i = 0; i < 4; i++) { const t = (p - 600 - i * 230) / 1000; if (t < 0) continue; const f = Math.floor(now / 150 + i) % 2, x = T.x + 100 - t * 20 + i * 9, y = T.y - 74 - (i % 2) * 7 - Math.sin(t * 1.4 + i) * 4; [[0, f ? -1 : 1], [1, 0], [2, 1], [3, 0], [4, f ? -1 : 1]].forEach(([a, b]) => flPx(x + a, y + b, 1, 1, '#7a4a50')); } }
{ const pos0 = DLYD.date.pose; Object.assign(DLYD.date, { room:1,
  cam:el => { const a = flIO(flK(el, 4600, 6800)); return [4 * a, 4 * a, 1 + .26 * a]; },
  draw(T, p, now){ const n = npc(T.pid); flSunset(T, p, now); if (!n) return; const k = dlyK(p, 0, 6000), stop = p >= 6000, x = T.x - 70 + 80 * k + 13 - 2 * flIO(flK(p, 6200, 7000)), sw = stop ? 0 : Math.sin(now / 280);
    flA(.13, () => { ctx.fillStyle = '#3f2631'; [x - 13, x].forEach(v => { ctx.beginPath(); ctx.ellipse(v - 13, T.y + 3, 15, 2.6, 0, 0, 7); ctx.fill(); }); });   // 長長的影子
    const hd = sw > .3 ? 'hold2' : 'hold'; flArm(n, -1, hd); flArm(H(), 1, hd); flMan(n, x, T.y, now, { moving:!stop, left:stop, lean:p >= 7000 ? 1 : 0, shut:p >= 7400 && p < 9200, expr:'happy' }); const um = f9UmbIf(n, x, T.y, now, !stop, false) /* §I4-10-雨：傘拿在沒牽手的那邊 */;
    if (dlyIn(p, 2000, 4400)) dlySay(x, T.y - 36 - um, f9Wet() ? '下雨也沒關係，跟你一起就好' : '今天的夕陽好漂亮'); if (stop) { flHearts(x - 7, T.y - 25 - um, p, 6200, 4); if (dlyDry()) flFlies(T.x + 4, T.y, now, flK(p, 6000, 7600), 8); } if (p > 1200) flPetals(T.x - 80, T.x + 90, T.y - 70, T.y + 3, p, 1200, 7); },
  pose(T, p, now){ const r = pos0.apply(this, arguments), stop = p >= 6000; r.opt = Object.assign({}, r.opt, { lean:p >= 7000 ? 1 : 0, shut:p >= 7400 && p < 9200 }); flSh(T.x + r.dx, T.y);
    return r; } }); }   // 牽著手走，手跟著晃

// ---------- 四、孩子出生（F5-演 ⑥） ----------
const flBabe = f => haSpr('fl_babe' + f, ['.hhh....', 'hsssh...', 'sksks' + (f ? 'ss.' : '...'), 'srsrs' + (f ? 's..' : '...'), '.wwwww..', 'wwbwwww.', '.wwwbww.', '..wwww..'], { h:'#8a5a36', s:'#ffd9b0', k:'#3f2631', r:'#ff9c9c', w:'#fdf6e4', b:'#8fc4f0' });
Object.assign(LFED.born, {
  cam:el => { const a = flIO(flK(el, 2600, 4200)), b = flIO(flK(el, 8400, 9400)); return [-6 * a + 3 * b, 4 * a, 1 + .26 * a - .1 * b]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, me = lfeMe(), m = lfeW(el, 0, 3000, X - 84, X - 25), a = lfeFade(el, 0, 800), up = flTri(el, 8500, 8950, 10300, 10700), rock = Math.sin(now / 420) * 1, lk = lfeIn(el, 4600, 8400), out = 6 * (1 - flIO(flK(el, 0, 900)));
    flA(a, () => { if (P && P.alive) { const q = flLoop(el, 8600, 900); flMan(P, X + 12 + out, Y, now, { left:true, moving:el < 900, hop:q >= 0 ? flHop(q, 5) : null, lean:lfeIn(el, 1400, 3000) ? 1 : 0, shut:lfeIn(el, 3400, 4300), expr:'happy' }); if (q >= 0) flClap(P, X + 12, Y - flHop(q, 5)[0], now, 1); }
      flMan(h, X - 4 + out, Y, now, { left:true, moving:el < 900, lean:lk ? 1 : 0, armF:up > .5 ? 5 : 0, armB:up > .5 ? 5 : 0, expr:'happy' }); flPut(flBabe(Math.floor(el / 640) % 3 === 0 ? 1 : 0), X - 9 + out + rock * (1 - up) + up * 5, Y + 1 - up * 14 - (up >= 1 ? Math.abs(Math.sin(el / 200)) * 2 : 0)); });   // 抱在胸口輕輕搖 → 高高舉起來
    if (me) { const q = flLoop(el, 6100, 1100); flMan(me, m.x, Y, now, { moving:m.mv, hop:q >= 0 && el < 8500 ? flHop(q, 5) : null, lean:lk && el < 6000 ? 2 : 0, expr:el >= 4600 ? 'happy' : 'normal' }); if (el >= 8500) flClap(me, m.x, Y, now, 0); }
    if (el >= 5200 && el < 8500) flHearts(X - 9, Y - 13, el, 5200, 2, 1900);
    if (lfeIn(el, 3000, 6000)) { lfeSay(X - 2, Y - 42, SIX('老闆。……這是，我的孩子。', '給、給你看一下。只能一下喔。', '老闆！！你看！！好小！！', '……老闆。以後，沒得睡了。', '我、我不敢抱太緊……好小……', '老闆你看！剛剛對我笑了！'), h); emoAt('開心', X - 4, Y - 24, now); }
    if (lfeIn(el, 6000, 8500)) { lfeSay(X - 25, Y - 42, '恭喜。……跟你好像。'); if (me) emoAt('開心', X - 25, Y - 25, now); }
    if (el >= 8500) { flBurst(X - 4, Y - 26, el, 8900, 18, ['#ffe14d', '#ffffff', '#ff8fa8', '#8fc4f0'], 6, 44, 900); flConf(X - 4, Y, el, 8800, 30, 66); flHearts(X - 4, Y - 34, el, 9100, 3); flBan(`孩子：${L.it.n || ''}`, X - 4, Y - 50, flBack(flK(el, 8900, 9200)) * (1 - flK(el, 10700, 11000)), el); }
    if (el >= 11000) lfeSay(X - 4, Y - 42, SIX('……我會活著回來。每一次。', '……我沒有哭。是、是風太大。', '……你好。我會練習，小聲一點。', '……從今天起，我會早點回家。', '……我以後，要再勇敢一點。', '等長大了，我要教爬樹！'), h); } });

// ---------- 五、整頁的事務所：孩子出門回家（§B7-孩）、熟面孔道別（§A4） ----------
// 換句話的那一刻起算過了幾毫秒；now 暫停不影響（整頁畫面自己跑）
const flBy = { k:null, t0:0, B:null };
{ const s0 = byeScene; byeScene = function(o){ const tag = (L, b) => (L || []).forEach((s, i) => { s.fk = b + i; }), pk = o.pick; tag(o.steps, 0); if (pk) o.pick = i => { const L = pk(i); tag(L, 100); return L; }; flBy.o = o; flBy.L = o.steps; flBy.B = null; return s0.call(this, o); }; }
function flByT(now){ const tx = document.querySelector('#evp .byx div'), nm = document.querySelector('#evp .byx b'), t = (nm ? nm.textContent : '') + '|' + (tx ? tx.textContent : ''); if (flBy.B !== BYS) { flBy.B = BYS; flBy.open = now; flBy.k = null; flBy.n = -1; } if (flBy.k !== t) { flBy.k = t; flBy.t0 = now; flBy.n++; flBy.say = nm ? nm.textContent : ''; } return now - flBy.t0; }
// 說話的人點點頭；不在主畫面，影子和小動作自己畫
function flBm(g, p, x, y, now, o = {}){ if (!p) return; const u = o.up || 0; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y + 1, 8 - u * .4, 2.2, 0, 0, 7); g.fill(); const L0 = FL.live; FL.live = { h:p, now, o:{ sq:o.sq, lean:o.lean, shut:o.shut }, used:0 }; try { bySp(g, p, x, y - u, now, o.arm ? Object.assign({}, o, { armF:o.arm }) : o); } finally { FL.live = L0; } }   // 整頁畫面上的人也會呼吸、眨眼、彎腰
const flNod = (p, q) => p && flBy.say === p.name && q < 1500 ? Math.round(Math.abs(Math.sin(q / 190)) * 2) : 0;
function flSun1(g, W, fy, now){ g.save(); for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(255,240,190,${.13 + .03 * Math.sin(now / 1300 + i)})`; g.beginPath(); g.moveTo(24 + i * 34, fy - 44); g.lineTo(38 + i * 34, fy - 44); g.lineTo(56 + i * 34, fy + 20); g.lineTo(32 + i * 34, fy + 20); g.fill(); } g.restore(); for (let i = 0; i < 12; i++) { const t = now / 1000 + i * 7; haR(g, 26 + flR(i) * 62 + Math.sin(t * .5) * 5, fy - 38 + ((flR(i + 5) * 50 + t * 2) % 50), 1, 1, i % 3 ? 'rgba(255,248,214,.55)' : 'rgba(255,255,255,.9)'); } }   // 窗戶照進來的光、飄著的灰塵
{ const o0 = byeOffice; byeOffice = function(g, W, Hh, now, A, B){ if (!BYS || flCalm) return o0.apply(this, arguments); const q = flByT(now), T = now - flBy.open, fy = Math.round(Hh * .58), me = bossP(), kid = B && B.id === 'kid' || flBy.kid, h = H();
    o0.call(this, g, W, Hh, now, null, null); if (!BYE_CL) /* §D4-2d 在診所道別就畫診所 */ { const c = haRoom('my_office'), y = fy + 4; g.fillStyle = '#8a5a3c'; g.fillRect(8, y + 0, 28, 14); haFloor(g, W, Hh, fy + 4, '#8a5a3c', '#6a4430'); if (c) { const bh = c.height * W / c.width; g.drawImage(c, 0, Math.round(fy + 4 - bh), W, bh); } } flSun1(g, W, fy, now);
    const y = fy + 12, hi = q < 700; if (kid) return flKidIn(g, W, Hh, now, A, B, q, T, fy, y, me);
    // 道別：他先走進來站好；講到接手的人，那個人才從右邊走進來鞠躬；答應了，他把自己用的東西交給你
    const nA = A, st = flBy.L.find(s => s.p === B), ib = flBy.L.indexOf(st) - 1, inB = flBy.n > ib || flBy.n === ib, tb = flBy.n === ib ? q : 9e9, ax = 58 + 34 * (1 - flIO(flK(T, 0, 1100))), bx = 81 + 30 * (1 - flIO(flK(tb, 0, 1200))), last = flBy.say === A.name && flBy.n >= (flBy.L.length - (flBy.o.opts ? 0 : 1)), it = byeItem((flBy.L.find(s => s.p === B) || {}).p && B.id), bow = flBy.say === B.name && lfeIn(q, 100, 1300);
    flBm(g, me, 22, y, now, { lean:last && lfeIn(q, 1300, 2100) ? 1 : 0 }); flBm(g, A, ax, y, now, { sq:T > 1100 ? flNod(A, q) : 0, left:!(inB && flBy.n === ib && q < 1700), moving:T < 1100, up:0, expr:last ? 'happy' : 'normal' });
    if (inB) flBm(g, B, bx, y + 1, now, { left:true, moving:tb < 1200, lean:bow ? Math.round(Math.sin(flK(q, 100, 1300) * Math.PI) * 3) : 0, shut:bow && q > 400 && q < 1000, expr:'happy' });
    if (it) { const k = last ? flIO(flK(q, 200, 1300)) : 0, x = ax - 11 + (33 - ax + 11) * k; haPut(g, it, x, y - 1 - Math.sin(k * Math.PI) * 13); if (k >= 1 && q < 2300) haSpark(g, 33, y - 8, now, 4); } }; }
// 孩子：出門＝背著包包跳兩下、揮手走出門；回家＝推門進來、比身高、抱一下
function flKidIn(g, W, Hh, now, A, B, q, T, fy, y, me){ const home = flBy.kid === 'home', bye = flBy.kid === 'bye', n = flBy.n, K = B || flBy.K;
  if (!home && !bye && n >= 1) return flKidGate(g, W, Hh, now, A, K, q, n);
  const hop = (a, u = 5) => { const v = q - a; return v < 0 || v > 1240 ? 0 : Math.round(Math.abs(Math.sin(v / 620 * Math.PI)) * u); }, kx = home ? 80 + 26 * (1 - flIO(flK(T, 200, 1400))) : 80, mv = home && T < 1400;
  flBm(g, me, 20, y, now, { up:home && n === 2 ? hop(200, 3) : 0 }); const near = home && n >= 1 ? flIO(flK(n === 1 ? q : 9e9, 200, 900)) : 0, hug = home && n === 3 ? flIO(flK(q, 500, 1100)) : 0, hx = 52 + near * 9 + hug * 4, kX = kx - near * 5 - hug * 4;
  if (home && T < 2200) { g.fillStyle = `rgba(255,244,200,${.5 * (1 - flK(T, 700, 2200))})`; g.beginPath(); g.moveTo(W, fy - 34); g.lineTo(W - 34, y + 6); g.lineTo(W, y + 10); g.fill(); }   // 門打開照進來的光
  flBm(g, A, hx, y, now, { expr:!home && (bye ? n === 1 : 1) && q > 1200 && !bye ? 'normal' : 'happy' }); haPut(g, flPack2(), kX + 8, y - 2 - (home ? (n === 0 ? hop(1500, 4) : 0) : hop(300)));
  flBm(g, K, kX, y + 1, now, { left:true, moving:mv, up:home ? (n === 0 ? hop(1500, 4) : 0) : hop(300), arm:!home && !bye && q > 1700 && q % 500 < 250 ? 3 : 0, lean:home && n === 3 && hug >= 1 ? 1 : 0, shut:hug >= 1 && q < 2600, expr:'happy' });
  if (home && n === 1) { const k = flBack(flK(q, 900, 1300)), top = y - 21; if (k > 0) { haR(g, hx + 2, top - 2, Math.round(24 * k), 4, HA_INK); haR(g, hx + 3, top - 1, Math.max(0, Math.round(24 * k) - 2), 2, '#fff6c8'); if (q > 1300 && q < 2400) haSpark(g, kX, top - 3, now, 4); haR(g, kX - 1, top - 8 - Math.round(Math.abs(Math.sin(q / 240)) * 3), 3, 5, '#f7c94a'); } }   // 比身高
  if (hug >= 1 || bye) for (let i = 0; i < 2; i++) { const k = ((q + i * 900) % 1800) / 1800; if (q > 1000 || bye) { g.save(); g.globalAlpha = 1 - k; haHeart(g, (hx + kX) / 2 + Math.sin(k * 7 + i) * 4, y - 22 - k * 16); g.restore(); } }
  if (bye && n === 1) { const k = flIO(flK(q, 300, 1100)); for (let i = 0; i < 8; i++) { const u = flK(q, 300 + i * 110, 900 + i * 110); if (u > 0 && u < 1) haPut(g, haSpr('fl_pot', ['.k.', 'www', 'rrr', 'rrr'].map(s => s.replace(/k/g, 'b')), { b:'#8a5a30', w:'#f8f4f4', r:'#e84570' }), hx + 8 + (kX - hx - 2) * u, y - 6 - Math.sin(u * Math.PI) * 15); } } }   // 八瓶藥水一瓶一瓶塞進包包
// 送到村口：夕陽、村口的木門，孩子一邊走一邊回頭揮手，越走越小
// 傍晚的郊外：天空一點一點疊色，遠山、樹、彎彎的路（只畫一次存起來）
function flDuskBg(W, Hh, hz){ return bgOnce('fl_dusk' + W + 'x' + Hh, () => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), C = ['#7a6cac', '#9a7eb4', '#bc8cac', '#d99a9c', '#eeac88', '#f8c47e', '#fcdc94'], px = (x, y, v) => { g.fillStyle = v; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) { const q = y / hz * (C.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .7; px(x, y, C[Math.max(0, Math.min(C.length - 1, Math.round(q)))]); }
    const L = [[13, 5, 11, .4, '#a487a0', '#b596a8'], [8, 4, 17, 1.9, '#8a8f86', '#9ca58e'], [4, 2, 23, 3, '#7a9a62', '#93b172']]; L.forEach(([b, a, w, p, c1, c2]) => { for (let x = 0; x < W; x++) { const t = Math.round(hz - b - Math.sin(x / w + p) * a - Math.sin(x / (w * .37) + p) * a * .4); for (let y = t; y < hz + 3; y++) px(x, y, y - t < 2 ? c2 : c1); } }); for (let i = 0; i < 9; i++) { const x = (i * 23 + 9) % W, h = 5 + i % 3 * 2; for (let y = 0; y < h; y++) { const w = Math.round((y % 3 + 1) * .6 + y / h * 1.6); for (let o = -w; o <= w; o++) px(x + o, hz - 3 - h + y, o < 0 ? '#6f8c66' : '#5d7a5c'); } }
    for (let y = hz; y < Hh; y++) { const k = (y - hz) / (Hh - hz), cx = 73 - k * 40 + Math.sin(k * 5) * 5, w = 2.5 + k * 30; for (let x = 0; x < W; x++) { const d = Math.abs(x - cx), n = BAYER[(y & 3) * 4 + (x & 3)]; px(x, y, d < w - 1.5 ? (d > w * .72 && n < 6 ? '#d8b87c' : '#e8cc94') : d < w ? '#bd9a62' : (y - hz < 8 && n < 9 - (y - hz)) ? '#a8c878' : '#8cb060'); } }
    for (let i = 0; i < 60; i++) { const x = Math.floor(flR(i) * W), y = Math.floor(hz + 5 + flR(i + 70) * (Hh - hz - 6)), k = (y - hz) / (Hh - hz); if (Math.abs(x - (73 - k * 40 + Math.sin(k * 5) * 5)) < 5 + k * 30) continue; if (i % 5 === 0) { px(x, y, '#fff6d8'); px(x + 1, y, '#f7a8c0'); } else { px(x, y, '#76984e'); px(x, y - 1, '#76984e'); px(x + 2, y, '#76984e'); } } return c; }); }
// 送到村口：夕陽、村口的木門，孩子一邊走一邊回頭揮手，越走越小
function flKidGate(g, W, Hh, now, A, K, q, n){ const fy = Math.round(Hh * .62), hz = fy - 30, T = n === 1 ? q : q + 3600, k = flIO(flK(T, 0, 7600)); g.drawImage(flDuskBg(W, Hh, hz), 0, 0);
  { const sx = 30, sy = hz - 24 + Math.min(6, T / 1500); [[11, .16], [8, .2]].forEach(([r, a]) => { g.fillStyle = `rgba(255,236,170,${a})`; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); }); for (let y = -5; y <= 5; y++) { const w = Math.round(Math.sqrt(27 - y * y)); haR(g, sx - w, sy + y, w * 2, 1, y < 0 ? '#fff0b4' : '#ffe08e'); } }
  for (let i = 0; i < 3; i++) { const w = [22, 16, 26][i], x = ((now / (1500 + i * 500) + i * 41) % (W + 40)) - 30, y = 14 + i * 17; [[4, 0, w - 9, 2], [1, 2, w - 2, 2], [0, 4, w, 2]].forEach(([a, b, c, d]) => haR(g, x + a, y + b, c, d, b > 3 ? '#e6a8a8' : '#ffdfd0')); }
  for (let i = 0; i < 3; i++) { const f = Math.floor(now / 160 + i) % 2, x = 88 - (T / 260 + i * 6) % 110, y = hz - 42 - i * 4; [[0, f ? -1 : 1], [1, 0], [2, 1], [3, 0], [4, f ? -1 : 1]].forEach(([a, b]) => haR(g, x + a, y + b, 1, 1, '#6a4a66')); }
  const kx = 48 + k * 24, ky = fy + 12 - k * (fy + 8 - hz), z = 1 - .5 * k, wave = lfeIn(T % 2600, 1500, 2500), kid = () => { g.save(); g.translate(Math.round(kx), Math.round(ky)); g.scale(z, z); if (wave) haPut(g, flPack2(), 8, -2); flBm(g, K, 0, 0, now, { left:wave, moving:!wave && k < 1, arm:wave ? 2 + Math.floor(now / 140) % 2 * 2 : 0, expr:'happy' }); if (!wave) haPut(g, flPack2(), -8, -2); g.restore(); };
  const im = BFIMG.gate, f = BFRONT.gate, gate = () => { if (im && f) g.drawImage(im, 8, fy + 4 - f[1], f[0], f[1]); }; if (ky < fy + 2) { kid(); gate(); } else { gate(); kid(); }
  const ax = n === 1 ? 18 : 18 + 13 * flIO(flK(q, 400, 1900)), mv = n > 1 && lfeIn(q, 400, 1900), cry = n > 1 && q > 2200; flBm(g, A, ax, fy + 14, now, { moving:mv, arm:!mv ? 2 + Math.floor(now / 160) % 2 * 2 : 0, expr:cry ? 'sad' : 'happy' }); if (cry) { const u = (q % 1100) / 1100; haR(g, ax + 4, fy + 5 + u * 8, 1, 2, '#8ad0f4'); }
  for (let i = 0; i < 8; i++) { const u = (now / 5200 + flR(i)) % 1; haR(g, flR(i + 4) * W + u * 26 - 10, hz - 14 + u * (Hh * .5), 2, 1, ['#f7a8c0', '#ffd3df', '#f2c14e'][i % 3]); } }
const FL_ONCE = {}, bgOnce = (k, f) => FL_ONCE[k] || (FL_ONCE[k] = f());
{ const k0 = kidScene; kidScene = function(h, steps, end){ const t = steps[0] && steps[0].t || ''; flBy.kid = /回來/.test(t) ? 'home' : /我走了/.test(t) ? 'bye' : 'out'; flBy.K = kidP(h.child); return k0.call(this, h, steps, () => { flBy.kid = null; if (end) end(); }); }; }

// ---------- 六、瀕死（E2-6） ----------
// 會動的倒下：呼吸越來越淺、武器掉在旁邊、心跳帶著光暈、飄著微光；畫面一直跑到選完
{ const d0 = dyingScene; dyingScene = function(c, h){ d0(c, h); if (!c || flCalm) return; const bg = document.createElement('canvas'); bg.width = 120; bg.height = 102; const b = bg.getContext('2d'); b.imageSmoothingEnabled = false; b.fillStyle = '#22262a'; b.fillRect(0, 0, 120, 102);
    const z = h.dyingZ != null && h.dyingZ >= 0 ? h.dyingZ : (h.zone ?? -1); try { if (z >= 0 && z <= 2) { const st = zoneStrip(z); b.drawImage(st, Math.max(0, Math.round(st.width / 2 - 60)), 68, 120, 102, 0, 0, 120, 102); } else { b.fillStyle = '#3a3530'; b.fillRect(0, 56, 120, 46); } } catch (e) {} b.fillStyle = 'rgba(16,12,18,.6)'; b.fillRect(0, 0, 120, 102);
    const t0 = performance.now(), run = now => { if (!c.isConnected || !$('dying').classList.contains('on')) return; flDying(c.getContext('2d'), bg, h, now, now - t0); requestAnimationFrame(run); }; requestAnimationFrame(run); }; }
function flDying(g, bg, h, now, t){ g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.drawImage(bg, 0, 0); const y = 74, hb = t % 1250, beat = hb < 160 ? hb / 160 : hb < 330 ? 1 - (hb - 160) / 170 * .5 : hb < 460 ? .5 + (hb - 330) / 260 : Math.max(0, 1 - (hb - 460) / 600), fall = t < 520 ? t / 520 : 1;
  for (let i = 3; i > 0; i--) { g.fillStyle = `rgba(255,226,180,${.05 + .03 * beat})`; g.beginPath(); g.ellipse(60, y - 4, 13 * i, 6 * i, 0, 0, 7); g.fill(); }   // 心跳一下，身邊的光亮一下
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(60, y + 1, 17, 3, 0, 0, 7); g.fill();
  const br = Math.sin(t / 780) > .3 ? 1 : 0; if (fall < 1) { bySp(g, h, 60 - 8 * (1 - fall), y - 6 * (1 - fall), now, { crouch:true, expr:'sick' }); } else { g.save(); g.beginPath(); g.rect(0, 0, 120, 102); g.clip(); drawSprite(g, h, 60, y - br, true, 0, { moving:false, noEmo:true, expr:'sick' }); g.restore(); }
  { const wp = haSpr('fl_dsw', ['..........ww', '.b......wwsw', 'bbbywwwwwss.', '.b......ss..'].slice(0, 3), { b:'#8a5a30', y:'#f7c94a', w:'#dfe6f0', s:'#8b9bb4' }); const k = Math.min(1, t / 700); haPut(g, wp, 88 + 6 * (1 - k), y + 4 - Math.sin(k * Math.PI) * 12); if ((t % 3600) > 3100) { const q = ((t % 3600) - 3100) / 500; haR(g, 84 + q * 10, y + 1, 2, 2, '#ffffff'); } }   // 掉在旁邊的劍，偶爾反光
  if (t < 1500 && t > 480) for (let i = 0; i < 8; i++) { const k = flK(t, 500, 1300); g.globalAlpha = 1 - k; haR(g, 60 + (i - 3.5) * (5 + k * 7), y - k * (4 + flR(i) * 8), 2, 2, '#b8a890'); g.globalAlpha = 1; }   // 倒下揚起的塵
  if (t > 900) { const k = ((t - 900) % 2450) / 2450; if (k < .5) { g.globalAlpha = (1 - k * 2) * .8; for (let i = 0; i < 3; i++) haR(g, 38 - k * (8 + i * 5), y - 11 - k * (6 + i * 5), 3 - i % 2, 2, '#dfe8f0'); g.globalAlpha = 1; } }   // 一口一口的白氣
  for (let i = 0; i < 9; i++) { const k = ((t / (4200 + flR(i) * 2600)) + flR(i + 20)) % 1; g.globalAlpha = Math.sin(k * Math.PI) * .85; haR(g, 24 + flR(i + 3) * 74 + Math.sin(k * 7 + i) * 4, y + 4 - k * 58, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? '#ffe9b0' : '#ffd0a0'); g.globalAlpha = 1; } }   // 微光往上飄

// ---------- 七、擡擔架（E2-8） ----------
function flBier(x, y, bob){ lfeArt(x, y + bob, [[-18, -3, 36, 2, '#9a6a3a'], [-12, -4, 24, 4, '#efe3c0'], [-12, -4, 24, 1, '#fff8e0'], [-12, -1, 24, 1, '#c9b78c'], [-7, -4, 2, 4, '#c0563f'], [5, -4, 2, 4, '#c0563f']]); }
drawCarryEmpty = function(now, y){ const c = S.carry; if (!c || c.cx == null) return; const x = Math.round(c.cx), mv = c.w == null && c.fa >= 1, L = c.w == null ? !!c.left : null, b = mv && Math.floor(now / 140) % 2 ? -1 : 0; flA(c.fa ?? 1, () => { [-17, 17].forEach(d => flSh(x + d, y + 4)); flCarryA(); pxPerson(x + 17, y + 4, '#3f6ea0', 2, now, { mv, left:L == null ? true : L }); flBier(x, y, b); pxPerson(x - 17, y + 4, '#5a8a5a', 1, now, { mv, left:L == null ? false : L }); flCarryH(x, y, b); }); if (mv && !flCalm) flSweat(x, y, now, L); };
drawCarry = function(now, x, y){ const mv = !!V.mv, left = !!V.left, b = mv && Math.floor(now / 140) % 2 ? -1 : 0, o = { mv, left }; [-17, 17].forEach(d => flSh(x + d, y + 4)); flCarryA(); pxPerson(x + 17, y + 4, '#3f6ea0', 2, now, o); flBier(x, y, b); pxPerson(x - 17, y + 4, '#5a8a5a', 1, now, o); flCarryH(x, y, b); if (mv && !flCalm) flSweat(x, y, now, left); };
const flCarryP = { L:'#5a8a5a|1', R:'#3f6ea0|2' }, flCarryA = () => { if (PXP[flCarryP.L]) flArm(PXP[flCarryP.L], 1, 'diag'); if (PXP[flCarryP.R]) flArm(PXP[flCarryP.R], -1, 'diag'); };   // 前後兩個人往中間伸一隻手擡木桿
const flCarryH = (x, y, b) => { [[flCarryP.L, -17, 1], [flCarryP.R, 17, -1]].forEach(([k, d, s]) => { if (PXP[k]) flGrip(PXP[k], x + d, y + 4, 'diag', s); }); };   // 握著木桿的手
function flSweat(x, y, now, left){ const d = left ? 1 : -1; for (let i = 0; i < 4; i++) { const k = ((now + i * 260) % 900) / 900, X = x + (i % 2 ? 17 : -17) + d * (6 + k * 6); flA(1 - k, () => flPx(X, y - 13 - Math.sin(k * 2.6) * 6 + k * k * 8, 1, 2, '#9ad8ff')); } }

// =====================================================================
// 新做的四段（排隊、開演、跳過都跟別的演出同一套）
// =====================================================================
Object.assign(LFE_TTL, { jobup:4, fete:0, first:3, house:2 });

// ---------- 八、轉職（C2-4）：神殿門口跪下 → 光照下來 → 換上新衣服 → 站起來揮一下 ----------
const flOld = h => FL.old && FL.old.id === h && FL.old.j === h.job ? FL.old.o : (FL.old = { id:h, j:h.job, o:Object.assign({}, h, { job:Math.max(0, h.job - 1), adv:0 }) }).o;   // 前一階的衣服（clslook.js）
LFED.jobup = { x:() => VD.temple, dur:() => 13500, t:2, leg:'在神殿轉職', ids:() => [lfePriestN() && lfePriestN().id], start:L => { L.endX = L.X - 2; },
  cam:el => { const a = flTri(el, 2400, 4200, 8600, 9600), b = flTri(el, 9900, 10300, 11400, 12600); return [0, 3 * a + 2 * b, 1 + .24 * a + .1 * b]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, pr = lfePriestN() || LFE_PRIEST, me = lfeMe(), w = lfeW(el, 0, 2600, X - 84, X - 2), m = lfeW(el, 300, 3300, X - 104, X - 36), kn = lfeIn(el, 2900, 9000), lit = flIO(flK(el, 4400, 5600)) * (1 - flIO(flK(el, 8400, 9400))), neu = el >= 7000, atk = 10000, ch = L.it.name || (typeof jobName2 === 'function' ? jobName2(h) : '');
    if (lit > 0) flTop(() => { const hh = 116 * flIO(flK(el, 4400, 5400)); [[24, .12], [17, .14], [10, .18]].forEach(([r, a], i) => { for (let y = 0; y < hh; y += 2) flA(a * lit, () => flPx(X - 2 - r * (.55 + .45 * y / 116), Y - 116 + y, r * 2 * (.55 + .45 * y / 116), 2, ['#ffe9a0', '#fff2c0', '#ffffff'][i])); }); });   // 光柱從天上照下來
    if (lit > 0) { const n = 26; flA(lit, () => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + now / 1600; flPx(X - 2 + Math.cos(a) * 25, Y + 2 + Math.sin(a) * 6.5, i % 3 ? 2 : 3, 1, i % 2 ? '#ffe14d' : '#fff6c8'); } for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 - now / 1100; flPx(X - 2 + Math.cos(a) * 16, Y + 2 + Math.sin(a) * 4, 2, 1, '#ffffff'); } }); }   // 地上的光圈在轉
    const bless = lfeIn(el, 3600, 8400); const py = flMan(pr, X + 24, Y, now, { left:true, armF:bless ? 2 : 0, armB:bless ? 2 : 0, lean:lfeIn(el, 2700, 3500) ? 1 : 0, hop:el >= 10400 ? flHop(flLoop(el, 10400, 1200), 4) : null, shut:lfeIn(el, 3700, 6800), expr:el >= 9000 ? 'happy' : 'normal' }); if (el >= 11200) flClap(pr, X + 24, py, now, 1);
    if (me) { const y = flMan(me, m.x, Y, now, { moving:m.mv, armF:lfeIn(el, 7000, 9000) ? 3 : 0, hop:el >= 7000 ? flHop(flLoop(el, 7100, 1300), 5) : null, expr:el >= 7000 ? 'happy' : 'normal' }); if (el >= 9000) flClap(me, m.x, y, now, 0); }
    const o = neu ? h : flOld(h), fl = lfeIn(el, 6500, 7000) ? (Math.floor(el / 70) % 2) : 0, ris = lfeIn(el, 9000, 9250) ? 2 : 0, hp = el >= 11600 ? flHop(flLoop(el, 11600, 700), 7) : [0, 0], dash = el >= atk && el < atk + 800 ? 6 * flO(flK(el, atk, atk + 160)) * (1 - flIO(flK(el, atk + 420, atk + 800))) : 0;
    flMan(o, w.x + dash, Y, now, { moving:w.mv, crouch:kn, sq:ris, hop:hp, shut:lfeIn(el, 3200, 8600), armed:el >= 9000, atkT:el >= atk ? now - (el - atk) : undefined, expr:el >= 8800 ? 'happy' : 'serious' });
    if (lfeIn(el, 6500, 7250)) flTop(() => { const k = flK(el, 6500, 7000), q = flK(el, 7000, 7250), R = 7 + k * 12; [[1.5, .28, '#ffe9a0'], [1.2, .5, '#fff2c0'], [1, 1, '#ffffff']].forEach(([m, a, c]) => flA(a * (1 - q), () => { const r = R * m; for (let y = -r; y <= r; y += 2) { const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y)) / 2) * 2; flPx(X - 2 - w, Y - 9 + y, w * 2, 2, c); } }));
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + el / 700, d = R * 1.6 + (i % 2) * 5 + k * 6; flA(1 - q, () => { for (let j = 0; j < 4; j++) flPx(X - 2 + Math.cos(a) * (d + j * 3), Y - 9 + Math.sin(a) * (d + j * 3), 2, 2, j < 2 ? '#ffffff' : '#ffe9a0'); }); } });   // 整個人亮成一團，亮完已經換好衣服
    flTop(() => { flBurst(X - 2, Y - 9, el, 7000, 20, ['#ffe14d', '#ffffff', '#fff6a8', '#8fc4f0'], 5, 56, 900); if (lit > 0) for (let i = 0; i < 12; i++) { const k = ((el + i * 173) % 1700) / 1700, a = i * 2.4 + k * 5; flA(Math.sin(k * Math.PI) * lit, () => flPx(X - 2 + Math.cos(a) * (20 - k * 9), Y + 2 - k * 60 + Math.sin(a) * 3, i % 3 ? 1 : 2, 2, i % 2 ? '#fff6a8' : '#ffffff')); }
      flSlash(w.x + 8 + dash, Y - 9, 1, el - atk - 150); if (lfeIn(el, atk + 200, atk + 900)) flTwk(X + 22, Y - 16, (el - atk - 200) / 700); });
    if (el >= atk + 150) flBurst(X + 14, Y, el, atk + 180, 9, ['#fff4d8', '#e9dcc0', '#c9b090'], 3, 22, 380);
    if (lfeIn(el, 2700, 4300)) lfeSay(X + 24, Y - 42, '願女神看顧你的新路');
    if (el >= 10300 && ch) { const k = flBack(flK(el, 10300, 10620)); flBan(ch, X - 2, Y - 47, k, el); flPetals(X - 74, X + 74, Y - 74, Y + 3, el, 10300, 14); }
    if (el >= 11600) emoAt('開心', X - 2, Y - 25 - hp[0], now); } };

// ---------- 九、慶功宴（F4-互 party）：長桌、熟的村民圍一圈 → 他站上椅子說話 → 大家舉杯 → 把他拋起來 ----------
const flJuice = () => flSp('juice', ['.w..x.', 'xwxxx.', 'xoooox', 'xoYoox', 'xoooox', '.xxxx.'].map(r => r.replace(/x/g, 'k').replace(/o/g, 'y').replace(/w/g, 'r')));   // 少年喝果汁
const flStool = () => akArt('fl_stool', 13, 9, r => { r(0, 0, 13, 3, '#b47c48'); r(0, 0, 13, 1, '#d8a468'); r(1, 3, 3, 6, '#8a5a36'); r(9, 3, 3, 6, '#8a5a36'); r(4, 5, 5, 1, '#8a5a36'); });
LFED.fete = { x:() => VD.tavern + 10, dur:() => 14500, leg:'在酒館開慶功宴', crowd:6, ids:() => [lfeTao() && lfeTao().id], start:L => { L.endX = L.X; const lo = L.crowd.filter(n => n.aff < 40).map(n => n.id); L.crowd = L.crowd.filter(n => n.aff >= 40); L.ids = L.ids.filter(x => !lo.includes(x)); },   // 坐的人跟訊息寫的一樣：交情 40 以上才算熟，不夠六個的位子坐路過的客人
  cam:el => { const a = flTri(el, 2800, 3800, 6400, 7200), b = flTri(el, 8200, 9000, 11800, 12800); return [0, 1 * a - 7 * b, 1 + .2 * a + .06 * b]; },
  draw(L, el, now, h){ const shy = !!L.it.shy; flTop(() => { const X = L.X, Y = L.Y, t = lfeTao(), me = lfeMe(), w = lfeW(el, 0, 2300, X - 88, X - 14), toss = !shy && el >= 8200 && el < 12300; flLans(X, Y, now, 0); for (let i = 0; i < 7; i++) flGlow(X - 78 + i * 26, Y - 50, 26 + Math.sin(now / 240 + i * 2) * 1.2, .13); ctx.fillStyle = 'rgba(255,176,86,.13)'; ctx.beginPath(); ctx.ellipse(X, Y + 3, 92, 13, 0, 0, 7); ctx.fill();
      const cl = flTri(el, 6400, 6850, 7300, 7600), dr = lfeIn(el, 7600, 8200), mugs = [], hopIn = flK(el, 2350, 2800), onS = el >= 2800 && el < 8000, up = hopIn > 0 && hopIn < 1 ? Math.sin(hopIn * Math.PI) * 9 + 8 * hopIn : onS ? 8 : el >= 8000 && el < 8200 ? 8 * (1 - flK(el, 8000, 8200)) : 0;
      // 拋起來：三下，一下比一下高
      const tn = toss ? Math.floor((el - 8500) / 1200) : -1, tq = toss && el >= 8500 ? ((el - 8500) % 1200) / 1200 : 0, th = toss && tn >= 0 && tn < 3 ? Math.sin(Math.min(1, tq / .82) * Math.PI) * (20 + tn * 8) : 0, hold = toss ? flIO(flK(el, 8200, 8500)) * (1 - flIO(flK(el, 12050, 12300))) : 0;
      const seat = (o, d, i) => { const s = d < 0 ? 1 : -1, T = 1500 + i * 170, q = el >= 12300 ? flLoop(el, 12300 + i * 120, T) : el < 6400 && el >= 2800 ? flLoop(el, 2900 + i * 200, 2200 + i * 90) : -1, hp = q >= 0 ? flHop(q, 5) : [0, 0], gx = X + d + (hold && Math.abs(d) < 60 ? (Math.sign(d) * (Math.abs(d) < 40 ? 11 : 26) - d) * hold : 0), y = flMan(o, gx, Y - 7 - (hold ? 0 : 0), now, { left:s < 0, moving:lfeIn(el, 8200, 8500) && Math.abs(d) < 60 || lfeIn(el, 12050, 12300) && Math.abs(d) < 60, hop:hp, armF:hold >= 1 && Math.abs(d) < 60 ? (tq > .7 || tq < .15 ? 3 : 5) : hold ? 0 : dr ? 'cheek' : cl > .7 ? 'up' : cl > .15 ? 'diag' : 0, armB:hold >= 1 && Math.abs(d) < 60 ? (tq > .7 || tq < .15 ? 3 : 5) : 0, lean:cl > .6 ? 1 : 0, shut:dr, expr:'happy' }); if (!hold) mugs.push([gx + s * (dr ? 7 : 10), y + (dr ? -4 : 5 - cl * 11), s, 0, o, gx, y, dr ? 'cheek' : cl > .7 ? 'up' : cl > .15 ? 'diag' : 0]); else if (Math.abs(d) >= 60) flClap(o, gx, y, now, i); };
      [[-68, 0], [-50, 1], [-33, 2], [33, 3], [50, 4], [68, 5]].forEach(([d, i]) => { if (!(w.mv && Math.abs(w.x - X - d) < 5)) seat(lfeWho(L, i), d, i); });
      if (el < 8300 || el > 12200) akPut(ctx, flStool(), X, Y - 5);
      if (me) { const mx = lfeW(el, 200, 2700, X - 100, X - 17); const y = flMan(me, mx.x, Y - 6, now, { moving:mx.mv, armF:cl > .4 ? 3 : 0, hop:el >= 8300 ? flHop(flLoop(el, 8400, 1200), 4) : null, expr:'happy' }); if (el >= 3200 && cl < .2 && el < 6400) flClap(me, mx.x, y, now, 0); }
      const hx = w.mv ? w.x : X - 14 + 14 * flIO(hopIn), hq = el >= 12300 ? flHop(flLoop(el, 12300, 700), 7) : shy && el > 8300 ? [0, Math.floor(el / 500) % 2] : [0, 0];
      if (toss && el >= 8350) { const yy = Y - 24 * hold - th, r = tq < .82 ? Math.sin(tq * 7.6) * .12 : 0; flSh(X, Y - 6, 8 - th * .1); const sx = X + Math.round(r * 24); lfeSp(h, sx, yy, now, { expr:'happy', left:r < -.02, armF:th > 6 ? 5 : 0, armB:th > 6 ? 5 : 0 }); if (th > 24) emoAt('開心', X, yy - 25, now); }
      else { const y = flMan(h, hx, Y - 6, now, { moving:w.mv, dy:-Math.round(up), hop:hq, armF:dr && onS ? 'cheek' : cl > .7 ? 'up' : cl > .15 ? 'diag' : lfeIn(el, 3000, 3600) ? 3 : 0, lean:shy && onS ? 1 : 0, shut:dr || shy && lfeIn(el, 3400, 4400), expr:shy ? 'blush' : 'happy' }); if (onS && el >= 3000) mugs.push([hx + (dr ? 7 : 10), dr ? y - 4 : (Y - 2) * (1 - cl) + (y - 6) * cl, 1, youth(h), h, hx, y, dr ? 'cheek' : cl > .7 ? 'up' : cl > .15 ? 'diag' : 0]); if (shy && el > 8300) emoAt('害羞', hx, y - 25, now); }
      ctx.drawImage(flTab(), Math.round(X - 76), Y - 4); [[-22, 0], [-47, 2], [52, 1], [70, 0]].forEach(([d, i]) => akPut(ctx, flFood(i), X + d, Y + 2));
      { const c = akArt('fl_cake', 19, 17, r => { r(1, 9, 17, 8, '#f7c8d4'); r(1, 9, 17, 3, '#ffffff'); [2, 7, 12].forEach(x => r(x, 12, 2, 2, '#ffffff')); r(4, 3, 11, 6, '#ffe2ea'); r(4, 3, 11, 2, '#ffffff'); r(8, 0, 3, 3, '#e84570'); r(1, 15, 17, 1, '#e07a9c'); }); akPut(ctx, c, X + 17, Y + 2); }   // 蛋糕
      mugs.forEach(([x, y, d, j, o, ox, oy, arm]) => { haPut(ctx, j ? flJuice() : flMugC(), x, y, null, d < 0); if (arm) flGrip(o, ox, oy, arm, d); });
      if (el >= 6850) { [-50, 0, 50].forEach((d, i) => { flBurst(X + d, Y - 24, el, 6850 + i * 40, 12, ['#ffffff', '#fff3c0', '#f7c94a'], i + 2, 24, 620); if (lfeIn(el, 6850, 7300)) flTwk(X + d, Y - 26, (el - 6850) / 450); }); flConf(X, Y, el, 6900); if (el >= 8500) flConf(X, Y, el, 9700); }
      if (tn >= 0 && tn < 3 && tq > .82) flBurst(X, Y - 22, tq * 1200, 984, 10, ['#fff6a8', '#ffffff'], tn, 18, 220);
      if (t) { const k = (el / 6000) % 1, gx = X + 74 - Math.abs(k * 2 - 1) * 148, lf = k >= .5, ty = flMan(t, gx, Y + 12, now, { moving:true, left:lf, armF:'up', expr:'happy' }), tx = gx + (lf ? -10 : 10), tl = Math.floor(now / 140) % 2; [-4, 3].forEach(d => flPut(flMugC(), tx + d, ty - 10 - tl)); lfeArt(tx - 7, ty - 10, [[0, 0, 14, 1, '#b47c48']]); flGrip(t, gx, ty, 'up', lf ? -1 : 1); }
      flNotes(X, Y - 26, el, 8200, 5, 66); if (lfeIn(el, 3300, 6300)) lfeSay(X, Y - 48, shy ? '……人好多。……不過，謝謝你。' : SIX('謝謝大家。……這杯，是大家的。', '都、都是我的功勞！……好啦，也有老闆的。', '乾啦！！今天誰都不准先回家！！', '……坐著說可以嗎。謝謝大家。', '謝、謝謝……好多人看我……', '謝謝大家！謝謝老闆！也謝謝我的腿！'), h); if (lfeIn(el, 6400, 8100)) lfeSay(X - 34, Y - 36, '乾杯！'); }); } };

// ---------- 十、新勇者第一天（A2）：揹著行李從村口走進來、東張西望 → 你在事務所門口揮手 → 鞠躬、握手 ----------
function flIris(L, k){ if (k <= 0) return; flTop(() => { ctx.save(); const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); const cx = cv.width / 2, cy = m.d * (L.Y - 12) + m.f, r = Math.max(0, (1 - k) * cv.width * .95); ctx.fillStyle = '#241722'; const ring = g => { g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2, true); g.closePath(); g.fill('evenodd'); }; ring(ctx); if (ctx.pxAtop) ctx.pxAtop(ring); /* 字另外疊一層（map.js pxText）：黑幕蓋到的字也塗成一樣的黑，不會浮在黑幕上 */ ctx.restore(); }); }
const flPack2 = () => akArt('fl_pack2', 9, 12, r => { r(0, 0, 9, 3, '#6a9ac8'); r(0, 0, 9, 1, '#9cc4e4'); r(0, 3, 9, 9, '#a87040'); r(1, 5, 7, 4, '#c08a54'); r(3, 6, 3, 2, '#f2c14e'); r(0, 11, 9, 1, '#7a4a28'); });   // 大背包，上面捲著一條毯子
// it.home＝本來就住村子裡的（他的孩子、徒弟、粉絲、別家勇者）：不從村口走進來、不揹行李，直接從事務所門口那段開始
LFED.first = { x:() => VD.office - 6, dur:() => 15000, leg:'第一天到村子', start:L => { L.endX = L.X + 8; L.g = VD.gate - 4 - L.X; if (L.it.home) L.c = 5900; },
  cam:(el, L) => { const B = el < 5900 ? 1 : 2; if (L.sw !== B) { L.sw = B; L.sn = 3; } if (L.sn > 0) { L.sn--; cam.snap = 1; } if (B === 1) { const a = flTri(el, 3000, 4200, 5200, 5800); return [L.g, 3 * a, 1 + .16 * a]; } const a = flTri(el, 8600, 10000, 13200, 14600); return [3 * a, 4 * a, 1 + .24 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), B = el < 5900;
    const pk = (x, y, left) => L.it.home ? 0 : flPut(flPack2(), x + (left ? 9 : -9), y - 1);
    if (B) { const G = X + L.g, w = lfeW(el, 0, 2600, G + 70, G), w2 = lfeW(el, 5000, 5900, G, G - 26), look = lfeIn(el, 2700, 5000) ? Math.floor((el - 2700) / 560) % 2 : 0, hp = lfeIn(el, 4300, 4920) ? flHop(el - 4300, 7) : [0, 0], x = el < 5000 ? w.x : w2.x, y = Y - hp[0];
      flA(lfeFade(el, 0, 500), () => { pk(x, y, !look); flMan(h, x, Y, now, { left:!look, moving:w.mv || w2.mv, hop:hp, lean:lfeIn(el, 2700, 4300) ? 1 : 0, expr:el >= 2700 ? 'happy' : 'nervous' }); });
      if (lfeIn(el, 2700, 4300)) emoAt('驚訝', x, Y - 25, now); if (lfeIn(el, 2900, 5350)) { lfeSay(x, Y - 42 - hp[0], SIX('就是這裡了。', '哼，比我想的……大一點。', '哇！！好多房子！！', '……終於到了。好遠。', '好、好多人……', '哇——！它在跟我招手耶！'), h); for (let i = 0; i < 4; i++) flTwk(x + (i - 1.5) * 16, Y - 32 - (i % 2) * 8, ((el - 3000 + i * 260) % 1000) / 1000, '#fff6c8'); }
      flPetals(G - 80, G + 80, Y - 76, Y + 3, el, 0, 9); flIris(L, flIO(flK(el, 5350, 5880))); return; }
    const t = el - 5900, w = lfeW(el, 5900, 8300, X + 84, X + 10), bow = Math.sin(flK(el, 8500, 9500) * Math.PI), shk = lfeIn(el, 10200, 12000), shu = shk && Math.sin(el / 95) > 0 ? 'diag' : 'out', s = shu === 'diag' ? -2 : 0, wav = lfeIn(el, 6200, 8300), hp = el >= 12600 ? flHop(flLoop(el, 12600, 760), 7) : [0, 0], st = flIO(flK(el, 9700, 10200)) * 2 + flTri(el, 9900, 10200, 12000, 12400);
    const mx = X - 14 + st, hx = w.x - st, my = me ? flMan(me, mx, Y, now, { hop:wav ? flHop(flLoop(el, 6200, 900), 5) : el >= 12600 ? flHop(flLoop(el, 12700, 760), 5) : null, armF:shk ? shu : wav && Math.floor(now / 160) % 2 ? 4 : wav ? 2 : 0, lean:lfeIn(el, 9100, 9900) ? 1 : 0, expr:'happy' }) : Y;
    pk(hx, Y - hp[0] + (bow > .5 ? 1 : 0), true); flMan(h, hx, Y, now, { left:true, moving:w.mv, hop:hp, armF:shk && me ? shu : 0, lean:Math.round(bow * 3), shut:bow > .4, expr:el >= 9500 ? 'happy' : 'nervous' });
    if (shk && me) { if ((el % 380) < 190) [[-5, -6], [5, -6], [0, -9]].forEach(([a, b]) => flPx((mx + hx) / 2 + a, Y - 5 + b + s, 1, 2, '#fff6a8')); }   // 握手，上下晃
    if (lfeIn(el, 5900, 8300)) emoAt('緊張', hx, Y - 25, now); if (lfeIn(el, 6500, 8300) && me) lfeSay(mx, Y - 42, '這裡，這裡！'); if (lfeIn(el, 8500, 11300)) lfeSay(hx, Y - 42, L.it.say || SIX('我來報到了。請多指教。', '你就是我的經紀人？……還、還可以啦。', '經紀人！！以後就靠你啦！！', '……你就是經紀人？床在哪裡。', '請、請多指教……我會努力不拖累你……', '你就是我的經紀人？太好了，你看起來很會笑！'), h); if (lfeIn(el, 11300, 13100) && me) lfeSay(mx, Y - 42, '歡迎！');
    if (el >= 12600) { emoAt('開心', hx, Y - 25 - hp[0], now); if (me) emoAt('開心', mx, Y - 25, now); flPetals(X - 74, X + 78, Y - 76, Y + 3, el, 12000, 16); } flBurst(X, Y - 14, el, 12600, 16, ['#ffe14d', '#ffffff', '#8fe08a', '#8fc4f0'], 9, 46, 820); flIris(L, 1 - flIO(flK(t, 0, 560))); } };

// ---------- 十一、買下房子（F6）：拿鑰匙 → 開門 → 門口跳兩下 → 掛門牌 ----------
const flKey = () => flSp('key', ['.yy......', 'y..y.....', 'y..yyyyyy', 'y..y..y.y', '.yy...y.y'].map(r => r.replace(/y/g, 'y')));
LFED.house = { x:() => { FL.mv = 1; homeSync(H()); return VD.home; }, dur:() => 13500, t:1, leg:'買下自己的房子', start:L => { FL.mv = 0; L.endX = L.X - 14; L.t = VT.home || 0; L.Y = V_WALK + VOFF[L.t]; },
  cam:el => { const a = flTri(el, 2400, 3800, 11600, 13000); return [0, 0 * a, 1 + .22 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, gy = V_BASE + VOFF[L.t] + 1, me = lfeMe(), w = lfeW(el, 0, 2300, X - 84, X - 15), op = flIO(flK(el, 5000, 5700)), D = 10, HH = 17;
    if (el >= 4900) { flPx(X - D / 2 - 2, gy - HH - 2, D + 4, HH + 2, FL_C.k); flPx(X - D / 2, gy - HH, D, HH, '#ffd98a'); flPx(X - D / 2, gy - HH, D, 5, '#ffeebc'); flPx(X - 3, gy - 6, 6, 3, '#c98f4c'); const dw = Math.max(2, Math.round(D * (1 - op * .75))); flPx(X + D / 2 - dw, gy - HH, dw, HH, '#7a4a28'); flPx(X + D / 2 - dw, gy - HH, 1, HH, '#a87040'); if (dw > 5) flPx(X + D / 2 - dw + 2, gy - 8, 1, 2, '#f2c14e');
      if (op > 0) { flA(.34 * op, () => { ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(X - 5, gy - 2); ctx.lineTo(X + 5, gy - 2); ctx.lineTo(X + 22, Y + 9); ctx.lineTo(X - 22, Y + 9); ctx.fill(); }); } }   // 門打開，屋裡的光照到地上
    const hop = lfeIn(el, 6000, 7240) ? flHop((el - 6000) % 620, 10) : el >= 11200 ? flHop(flLoop(el, 11200, 760), 7) : [0, 0], go = flIO(flK(el, 4100, 4500)) * 9 - flIO(flK(el, 5100, 5500)) * 5, nail = lfeIn(el, 8700, 10300), nx = flIO(flK(el, 7700, 8300)) * 20, bk = flIO(flK(el, 10500, 11000)) * -24, st = flIO(flK(el, 8300, 8600)) * (1 - flIO(flK(el, 10350, 10550))) * 9, x = w.x + go + nx + bk, hit = nail && (el - 8700) % 530 < 160;
    if (me) { const m = lfeW(el, 500, 3300, X - 110, X - 40), y = flMan(me, m.x, Y, now, { moving:m.mv, hop:el >= 6000 && el < 7800 ? flHop(flLoop(el, 6100, 800), 5) : null, expr:el >= 5000 ? 'happy' : 'normal' }); if (el >= 5700 && !nail) flClap(me, m.x, y, now, 1); }
    // 門牌：先拿在手上，敲三下釘好，亮一下
    const px = X, py = gy - HH - 9, pl = () => akArt('fl_plate', 14, 7, r => { r(0, 0, 14, 7, '#d8a468'); r(0, 0, 14, 1, '#f0c890'); r(0, 6, 14, 1, '#a87040'); r(2, 2, 10, 1, '#6a4028'); r(3, 4, 8, 1, '#6a4028'); }); if (lfeIn(el, 8250, 10900)) akPut(ctx, flStool(), X + 9, Y + 1);   // 站上小凳子才搆得到門上面
    if (el >= 8500) { const s = hit ? (Math.floor(el / 60) % 2) : 0; akPut(ctx, pl(), px + s, py + 8); if (lfeIn(el, 10400, 11100)) flTwk(px + 5, py, (el - 10400) / 700); }
    flMan(h, x, Y, now, { left:lfeIn(el, 8400, 11000), dy:-Math.round(st), moving:w.mv || lfeIn(el, 4100, 4500) || lfeIn(el, 7700, 8300) || lfeIn(el, 10500, 11000), hop, lean:lfeIn(el, 4500, 5000) || hit ? 1 : 0, armF:lfeIn(el, 2700, 4100) ? 5 : lfeIn(el, 4100, 4900) || lfeIn(el, 7600, 8500) ? 'out' : nail ? (hit ? 'diag' : 'up') : hop[0] > 2 ? 4 : 0, armB:hop[0] > 2 ? 4 : 0, expr:el >= 2600 ? 'happy' : 'normal' });
    if (lfeIn(el, 7600, 8500)) akPut(ctx, pl(), x + 8, Y - 3 - st);
    if (lfeIn(el, 2700, 4900)) { const u = flBack(flK(el, 2700, 3000)), in2 = flK(el, 4100, 4500); flPut(flKey(), x + 12, Y - 3 - u * 3 + in2 * 3 + (el >= 4600 && Math.floor(el / 110) % 2 ? 1 : 0)); flGrip(h, x, Y, el < 4100 ? 'up' : 'out'); if (lfeIn(el, 2900, 4100)) { flBurst(x + 11, Y - 9, el, 2950, 10, ['#fff6a8', '#ffffff', '#f7c94a'], 5, 18, 620); flTwk(x + 16, Y - 13, ((el - 2900) % 700) / 700); } }
    if (nail) { ctx.save(); ctx.translate(Math.round(x - (hit ? 10 : 8)), Math.round(Y - (hit ? 9 : 12) - Math.round(st))); ctx.rotate(hit ? -.5 : .35); ctx.drawImage(haSpr('fl_ham', ['ggggg', 'gGGGg', '..b..', '..b..', '..b..'], { g:'#9aa4b0', G:'#c8d0dc', b:'#9a6a44' }), -4, -4); ctx.restore(); flGrip(h, x, Y - Math.round(st), hit ? 'diag' : 'up', -1); const n = Math.floor((el - 8700) / 530); flBurst(px, py + 3, el, 8700 + n * 530, 7, ['#fff6a8', '#ffffff', '#e9c890'], n, 15, 300); }
    if (lfeIn(el, 5800, 9000)) lfeSay(x, Y - 42 - hop[0], L.it.say || SIX('老闆。……我有家了。', '看、看到沒有！這是我的房子！', '老闆！！我有房子了！！我的！！', '……老闆。從今天起，我有自己的床。', '老、老闆……這個門，是我的耶……', '登登！老闆，歡迎來我家！'), h);
    if (el >= 5700) flConf(X, Y, el, 5800, 26, 66); if (el >= 11000) { emoAt('開心', x, Y - 25 - hop[0], now); flHearts(X + (L.it.wed ? 40 : 0), gy - 26, el, 11100, 4); } } };

// ---------- 十二、四段新動畫什麼時候演 ----------
//   轉職、買房：照寫進訊息的那一行（ev）排隊，他在村子、沒事的時候演；新勇者第一天：sim.js nextGen 叫 flFirst；慶功宴：當晚他（和你）走到酒館門口時演，演完再進酒館，22:00 照原本的算
//   離線不演、過期就不演；數值、花費、機率一概不改
Object.assign(LFE_ME, { jobup:n => `陪${n}去神殿轉職`, fete:n => `在酒館替${n}慶功`, first:n => `在事務所門口接${n}`, house:n => `去看${n}的新家` });
// 轉職：答應的當下先排神殿那段，「成為○○」等演完才寫（戰士細跑第 5 條：原本先寫，兩三週後才演）
let FL_JEV = 0;
function jobShow(h){ if (!S || !(h.job > 0)) return false; S.lfeQ = (S.lfeQ || []).filter(x => x.k !== 'jobup'); lfeAdd('jobup', { hid:h.gen, j:h.job, name:jobName(h) }); return S.lfeQ.some(x => x.k === 'jobup'); }
const flEv = x => { if (!x.ev) return; const t = x.ev; x.ev = null; FL_JEV = 1; try { ev('good', '轉職', t); } finally { FL_JEV = 0; } };
{ const l0 = lifeEv; lifeEv = function(kind, tag, text){ try { if (!offline && S && H()) { const h = H();
  if (tag === '轉職' && h.job > 0 && !FL_JEV) { S.lfeQ = (S.lfeQ || []).filter(x => x.k !== 'jobup'); lfeAdd('jobup', { hid:h.gen, j:h.job, name:jobName(h) }); }
  else if (tag === '買房' && h.house) lfeAdd('house', { hid:h.gen, wed:famNoLove(h) ? 0 : 1 }); } } catch (e) { console.error(e); } return l0.apply(this, arguments); }; }
const FL_OWN = ['confess', 'meet', 'propose', 'wed', 'feast', 'born', 'reun', 'jobup', 'house', 'first'];   // 只跟那一位勇者有關的：換代就不演了
function flFirst(home, hi){ if (offline || !S) return; S.lfeQ = (S.lfeQ || []).filter(x => !FL_OWN.includes(x.k)); S.lfeQ.unshift({ k:'first', at:dk(), hid:S.gen, home:home ? 1 : 0, say:hi }); }
// 他的話照他的個性換說法（跟 say 同一套），寫進對話和演出裡講的是同一句
const flVoice = t => { try { return byeNm(heroSay(t)); } catch (e) { return t; } };
// 留到演出裡（或演完）才講的話先記著：不管是演完、跳過、過期、離線補算、中途住院，都會講出來，不會不見
function flSayLater(k, t, ev){ S.flSay = (S.flSay || []).filter(x => x.k !== k); S.flSay.push({ k, t, hid:H().gen, at:dk(), ev:ev || null }); }
function flSayTick(h){ if (!S.flSay || !S.flSay.length || LFE) return; S.flSay.forEach(x => { if (x.hid === h.gen && dk() - x.at > 8) flEv(x); });   /* 離開太久：話不說了，那一行還是要寫 */ S.flSay = S.flSay.filter(x => x.hid === h.gen && dk() - x.at <= 8);
  if (['dead', 'retired', 'left'].includes(h.act)) S.flSay.forEach(flEv);   // 神殿那段沒演成就離開了：那一行還是要寫
  const i = S.flSay.findIndex(x => !(S.lfeQ || []).some(y => y.k === x.k)); if (i < 0 || S.q || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; const x = S.flSay.splice(i, 1)[0], j = x.k === 'jobup' ? 1 : 0; flEv(x); TALKN += j; try { say(x.t); } finally { TALKN -= j; }
  if (j && !offline && h.jobSeen === h.job && !h.jobN && !(typeof tNew === 'function' && tNew())) bigQueue(29, { force:1, once:1 }); }   // §B1-回：神殿演過、話也說完，下次進事務所穿新衣服給你看（台詞 29）
   // 轉職那句是在回答你，照原本寫進訊息列
{ const k0 = lfeOk; lfeOk = function(it, h){ if (!k0(it, h)) return false; if (!['jobup', 'house', 'first'].includes(it.k)) return true; if (it.hid !== h.gen) return false;
  if (it.k === 'first') { it.hr = 0; return heroMapRaw(h) === 'vil' || !!V.exiting; }
  if (it.k === 'jobup') return it.j === h.job; it.hr = lfeMe() && !(['house', 'jobup'].includes(it.k) && famGrief(h)) ? 0 : 99;   // 你不在村子（或睡了）：這兩段是跟你說話，等你在場才演
  return it.k === 'house' ? !!h.house : heroMapRaw(h) === 'vil' || !!V.exiting; }; }   // 已經走出村子了才演「第一天到村子」會怪：不演
// 不管他是不是在屋裡（在屋裡時，門前小路的記號 V.pk 也一直留著，要一起看），現在能不能演
const flCan = h => { const o = [V.inside, V.pk], bag = bagFxOn(); /* 清空之前先問：他已經在屋裡就不用等牌子 */ V.inside = V.pk = null; try { return lfeCanShow(h) && lfeRun() && !isAsleep() && !bag; } finally { [V.inside, V.pk] = o; } };
// 新來的人早上可能一起床就要出門：還在往村口走也算在村子裡
const flCan1 = h => hourOf() < 9 && heroMapRaw(h) === 'vil' && V.x != null && lfeRun() && !lfeBusy() && !bagFxOn() && h.act !== 'bed' /* 前一晚簽的：早上一起來第一件事就演，不等他起床 */ || flCan(h) || (!!V.exiting && V.x != null && !V.st && !offline && !heroHidden(h) && !lfeBusy() && !h.fighting && h.act !== 'bed' && !(h.bedDays > 0) && lfeRun() && !isAsleep() && !bagFxOn());
const flFeteOn = h => { const d = h.date, z = S.lz; return !!d && d.k === 'party' && d.day === dk() && !!z && z.day === dk() && z.k === 'boss' && z.dk === 'party' && !z.done && S.feteWk !== dk(); };
function flPend(){ if (!S || LFE || offline) return; const h = H(); if (!h) return; flSayTick(h);
  if (flFeteOn(h) && (V.inside === 'tavern' || !V.inside && V.x != null && Math.abs(V.x - VD.tavern) < 34 && (V.t || 0) === (VT.tavern || 0)) && flCan(h)) { flOut(); lfeStart({ k:'fete', at:dk(), shy:hx(h, 'X') < .35 ? 1 : 0 }, 0); return; }
  const f = S.lfeQ && S.lfeQ[0], hr = hourOf(); if (f && f.k === 'first' && hr >= 6 && hr < 22.5 && lfeOk(f, h) && !f.hr && flCan1(h)) { flOut(); lfeStart(f, 0); } }
function flOut(){ V.inside = null; V.pk = null; V.p = 0; V.fa = 1; }
{ const t0 = lfeTick; lfeTick = function(){ try { flPend(); } catch (e) { console.error(e); } return t0.apply(this, arguments); }; }   // 每一格都看：開 10 倍時走過酒館門口只有一下下
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, k = L && L.k, ex = V.exiting; if (L && L.it.cid != null) { const P = (S.careP || []).find(x => x.cid === L.it.cid); if (P) P.played = 1; }   /* 照顧那幾段一開始就跳過，照樣算你陪他去 */
  if (k === 'fete') S.feteWk = dk(); if (k === 'house' && L.c >= 6600 && S.flSay) S.flSay = S.flSay.filter(x => x.k !== 'house');
  const r = e0.apply(this, arguments); if (k === 'fete') ME_MEET.go = null; if (k === 'first' && ex) V.lastRaw = 'vil'; return r; }; }   // 本來要出門的：演完再從事務所走出去
// 買了房子、還沒去看新家之前，先住原本的地方（不會先從新家走出來，才演拿鑰匙開門）
const flOldHome = f => function(){ const h = S && H(); if (h && h.house && !FL.mv && !(LFE && LFE.k === 'house') && S.lfeQ && S.lfeQ.some(x => x.k === 'house')) { h.house = 0; try { return f.apply(this, arguments); } finally { h.house = 1; } } return f.apply(this, arguments); };
homeSync = flOldHome(homeSync); pipCtx = flOldHome(pipCtx); pipScene = flOldHome(pipScene); pipMoved = flOldHome(pipMoved);   // 門口的位置、屋裡的房間
// 還沒去神殿之前，村民先不聊「轉職了，新衣服好帥」
{ const n0 = ntTopics; ntTopics = function(){ const r = n0.apply(this, arguments); return S && S.lfeQ && S.lfeQ.some(x => x.k === 'jobup') ? r.filter(t => t.k !== 'job') : r; }; }
// 第一天前半段在村口：讓路的位置跟著換到村口
{ const r0 = flRoom; flRoom = function(L){ return r0.call(this, L.k === 'first' && L.g != null && L.c < 5900 ? { k:L.k, it:L.it, X:L.X + L.g, Y:L.Y, c:L.c } : L); }; }
// 右上「跳過」：跟前代喝茶那段同一個按鈕；那一下不會點到地圖上的東西。跳過只是不看，該算的、該講的照樣有。草原那幾段（g5：比腕力中途才算勝負、守門前夜中途會問你）不給跳過
let FL_SK = null, FL_EAT = 0, FL_SKT = -1e4;
const flSkOn = () => LFE && !offline && !['elder', 'dly', 'g5'].includes(LFE.k) && lfeRun(LFE.end);
{ const p0 = drawPip; drawPip = function(now){ p0(now); FL_SK = null; if (!flSkOn()) return; const d = cv.width / 360, x = 300, y = fullBox().top + 6, w = 52, hh = 24; FL_SK = { x, y, w, h:hh };
  ctx.save(); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = LFE_OUT; ctx.fillRect(x, y, w, hh); ctx.fillStyle = '#fff'; ctx.fillRect(x + 2.6, y + 2.6, w - 5.2, hh - 5.2); ctx.fillStyle = LFE_OUT; ctx.font = '13px GenSen, Cubic11, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('跳過', x + 13, y + 17); ctx.restore(); }; }
cv.addEventListener('pointerdown', e => { FL_EAT = 0; const K = FL_SK; if (!K || !flSkOn()) return; const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 360, py = (e.clientY - r.top) / r.height * SH;
  if (px < K.x - 6 || px > K.x + K.w + 6 || py < K.y - 6 || py > K.y + K.h + 6) return; FL_EAT = 1; e.stopImmediatePropagation(); e.preventDefault(); }, true);
cv.addEventListener('click', e => { if (FL_EAT) { FL_EAT = 0; e.stopImmediatePropagation(); e.preventDefault(); if (flSkOn()) { FL_SK = null; FL_SKT = performance.now(); lfeEnd(1); } } }, true);
// 連點兩下：第二下不會點到後面的地圖、下一段演出的「跳過」、剛打開的整頁
['pointerdown', 'pointerup', 'click'].forEach(n => window.addEventListener(n, e => { if (performance.now() - FL_SKT < 450) { e.stopImmediatePropagation(); e.preventDefault(); } }, true));
// 你在現場的那一段，原本跟在他後面走的你先收起來，不會同時有兩個你
{ const m0 = meFollow; meFollow = function(now){ if (LFE && LFE_ME[LFE.k] && lfeMe()) { ME_TR.length = 0; ME_F = null; return; } return m0.apply(this, arguments); }; }
// §I2-3d 你在現場的那一段，左上小卡畫的就是大畫面那一塊（你和他、同一刻同一個動作）。原本畫一張空桌子，字寫「跟他一起揭幕」卻沒有人
//   FL_MP：大畫面上一格把你畫在哪裡（畫布上的位置）；還沒走進畫面就先看他走進來的那一邊；你把鏡頭拖去別處、拍不到你時，畫那一段路，你站在那裡
const FL_CK = 2; let FL_MP = null, FL_MC = null;
{ const d0 = drawSprite; drawSprite = function(c, h, x, y){ if (LFE && c === ctx && h === bossP()) { const m = ctx.getTransform(); FL_MP = { L:LFE, x:m.a * x + m.c * y + m.e, y:m.b * x + m.d * y + m.f, k:Math.abs(m.a), t:performance.now() }; } return d0.apply(this, arguments); }; }
{ const m0 = meCard; meCard = function(now){ const c = $('meSc'), L = LFE; if (!c || offline || !L || !LFE_ME[L.k] || !lfeMe() || S.q || L.X == null) { FL_MC = null; return m0(now); }
    const te = $('meT2'), t = meText(now), r = cv.width / 360, k = r * cam.z, wx = x => r * (180 + (x - cam.x) * cam.z), wy = y => r * (SH / 2 + (y - cam.y) * cam.z), P = FL_MP && FL_MP.L === L && performance.now() - FL_MP.t < 400 ? FL_MP : null; if (te && te.textContent !== t) te.textContent = t;
    const inR = P && Math.abs(P.k - k) > k * .03 /* 屋裡（跟前代喝茶）：不在村子的路上，照屋裡的大小剪 */, kk = inR ? P.k : k, ex = wx(L.X), gy = wy(L.Y), out = P && !inR && Math.abs(P.y - gy) < 16 * k, fx = P ? P.x + clamp(((inR ? cv.width / 2 : ex) - P.x) / 2, -20 * kk, 20 * kk) : ex, fy = out || !P ? gy : P.y;   // 往演的地方偏一點，旁邊的他也拍得到；你跳起來時鏡頭不跟著跳
    const X = (fx - wx(0)) / k, Y = (fy - wy(0)) / k; if (!FL_MC || FL_MC.L !== L || Math.abs(FL_MC.x - X) > 60) FL_MC = { L, x:X, y:Y }; FL_MC.x += (X - FL_MC.x) * .2; FL_MC.y += (Y - FL_MC.y) * .2;
    const w = Math.min(180 / FL_CK * kk, cv.width) /* 放大過畫面時剪小一點，不露出空白 */, ck = 180 / w, hh = 62 / ck, cx = wx(FL_MC.x), sx = Math.round(clamp(cx - w / 2, 0, cv.width - w)) /* 靠邊時停在畫面邊上，不露出空白 */, sy = Math.round(wy(FL_MC.y) - 57 / ck), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 180, 62);
    if (ex > 0 && ex < cv.width && sy >= 0 && sy + hh <= cv.height) { g.drawImage(cv, sx, sy, w, hh, 0, 0, 180, 62); return; }
    try { g.save(); g.setTransform(AGC_K, 0, 0, AGC_K, Math.round(90 - L.X * AGC_K), Math.round(AGC_FY - L.Y * AGC_K)); agcVil(g, L.X, L.Y, now); agcMe(g, { x:L.X - 12, y:L.Y, a:1, mv:false }, now); if (rNight()) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(20,24,60,.28)'; g.fillRect(0, 0, 180, 62); } } catch (e) { if (!scnErr++) console.error(e); } finally { g.restore(); } }; }
// §K-順-4（方絢 12/28「勇者不在的區域 幀數降低」）：左上你那格，他不在旁邊時一秒畫 10 次（原本 30 次）；他也在那一區（陪他、村子裡遇到、人生大事）照樣 30 次；你在事務所裡時算他不在旁邊。
//   有人來敲門、換問題的那一格馬上畫
const MEF = { t:-1e9, q:null }, MEF_MS = 100;
const mefNear = now => { if (LFE || ROADV || CBS || now - ME.t0 < ME_WALK + 200 || now - QV.t0 < 2500 /* 你走去睡、有人走進來那一段 */ || WM_C.ok && now - WM_C.t < 300) return true; const P = agcWhere(); return !!P && sceneOf(P.x, P.w === 'vil')[2] === heroScene(); };
{ const m0 = meCard; meCard = function(now){ if (!offline && S && H() && S.q === MEF.q && now >= MEF.t && now - MEF.t < MEF_MS - 6 && !mefNear(now)) return; MEF.t = now; MEF.q = S && S.q; return m0(now); }; }
// 轉職的新衣服等神殿那段演過才換上（還沒演、在外面的時候照舊衣服）：clslook.js clwStage
