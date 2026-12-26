// 放進遊戲頁面裡跑的兩個函式（page.evaluate 用），這裡看得到遊戲的 S、H()、__step
// 純畫圖的函式關掉：用同一組亂數比過，關掉和不關，血量、時間、位置每一格都一樣（pure.js）。drawVillage、drawSky 會影響走路，不能關
exports.PURE = ['drawWild', 'drawSprite', 'drawMonster', 'drawWeather', 'drawMons', 'drawPip', 'drawFx', 'drawHuntFx', 'renderTop', 'drawScene', 'drawThings'];

// 換職業、換等級、貼卷軸、換身上的藥水（pots:{ h:[小, 中, 大], m:[小, 中, 大] }，沒寫的那種照存檔）。貼卷軸用遊戲自己的 scrAff，能貼幾次、加多少照那一版的規則
exports.prep = c => { const h = H();
  if (c.bt) { window.__BT = c.bt; const B = BOSS_ST[1]; B.hp *= c.bt.hp || 1; B.atk *= c.bt.atk || 1; if (c.bt.every) B.every = c.bt.every; }   // 試魔王的數字：只改這一場的，遊戲檔案不動
  if (c.trait) h.trait = c.trait;
  if (c.D) { BOSS2.D = c.D; S.offers.concat(S.agTasks).forEach(x => { if (x.boss2) x.D = c.D; }); }   // 試建議戰力：會影響他覺得危不危險、找不找朋友
  if (c.cls === 'mage' || c.cls === 'thief') { h.cls = c.cls; h.br = c.br || { mage:'fire', thief:'assassin' }[c.cls]; h.job = 3; gearOf(h); h.gear.sub = { slot:'sub', z:5, c:2, x:[['hpp', 12], ['aspd', 5]], f:14 };
    if (typeof fgSet === 'function') fgSet(h, 'sub', 14); }   // 12/26 起＋幾記在部位上，不記在裝備上
  if (c.lv) h.lv = c.lv;
  if (c.cls || c.lv || c.scroll != null) { h.sk = h.skDay = h.mpv = h.mpMax = null; h.hp = 1; }
  if (c.scroll != null) for (const sl of Object.keys(h.gear)) { const it = h.gear[sl]; let g = 0; while (it && scrLeft(it) > 0 && g++ < 200 && scrAff(h, sl, it, c.scroll)); }
  if (c.pots) for (const [k, ...F] of [['h', 'pots', 'potM', 'potL'], ['m', 'mpPots', 'mpM', 'mpL']]) if (c.pots[k]) F.forEach((f, i) => { h[f] = c.pots[k][i] || 0; }); };

// 接「討伐深淵魔王」，一直跑到分出勝負
exports.fight = ([ms, c, pure, prep]) => {
  { const f = fitCanvas; let n = 0; fitCanvas = function () { if (n++ < 3) return f.apply(this, arguments); }; }
  for (const k of pure) eval(k + '=()=>{}');
  for (let i = 0; i < 60; i++) __step(ms);
  (0, eval)('(' + prep + ')')(c);
  const h = H(), pw0 = Math.round((typeof powerN === 'function' ? powerN : power)(h)), key = c.boss || 'boss2';
  if (!(h.mission && h.mission[key])) { const B = S.offers.concat(S.agTasks).find(x => x[key]); if (!B) return { fail:'委託板沒有這隻魔王' }; enqueue(B); }
  let o = null, first = null, pot0 = null, potN = 0, potP = null, potD2 = null, hpEnd = null, comp = null, minHp = 1, n = 0, vt0 = 0; const mk = {}, qs = [], pops = [], cap = Math.ceil((+c.cap || 2.4e6) / ms);
  for (; n < cap; n++) { __step(ms); const m = h.mission; if (S.q) { qs.push(S.q.key); answer(0); } if (first && n % 60 === 0) { const M = $('mission'), x = $('popX') || $('popOk'); if (M && M.offsetWidth && x) { pops.push(($('mBox') || M).innerText.slice(0, 6)); x.click(); } }   /* 打到一半換月：月結的畫面會停住遊戲，像玩家一樣關掉，隔天接著打 */ if (H() !== h) break;   // 問題一律選第一個
    if (m && m[key]) { o = m; comp = m.comp || null; const L = m.lv;
      if (L && L.n > 0 && !first) { first = [S.wk, +hourOf().toFixed(2)]; pot0 = potTot(h); potP = pot0; vt0 = performance.now(); }
      if (first) { const p = [h.pots || 0, h.potM || 0, h.potL || 0], t = p[0] + p[1] + p[2]; if (t < potP) potN += potP - t; potP = t; if (S.wk !== first[0] && !potD2 && L && !L.done && hourOf() > 9 && L.t !== undefined) potD2 = p; }
      if (L && first) { const bh = +(Math.max(0, L.fi > 0 ? 0 : L.mhp) / L.q[0].hp).toFixed(3);
        for (const q of [14.17, 15.67, 17, 18]) if (S.wk === first[0] && hourOf() >= q && !mk[q]) mk[q] = [+h.hp.toFixed(3), bh];   // 跟 Duet 記的鐘點一樣
        if (!L.done) { hpEnd = [+h.hp.toFixed(3), bh, potTot(h)]; minHp = Math.min(minHp, h.hp); } } }
    if (o && (h.mission !== o || o.lv && o.lv.done)) break; }
  const W = o && o.lv && o.lv.st, HS = W && W.hs.slice().sort((a, b) => a - b); return { ...(W ? { st:{ ex:W.ex, d:Math.round(W.d / W.ex), p50:HS[HS.length >> 1], p90:HS[Math.floor(HS.length * .9)], tk:W.tk, eva:W.eva, dm:Math.round(W.dm), mh:Math.round(W.mh) } } : {}), pw0, mk, sec1:Math.round((performance.now() - vt0) / 1000), win:o && o.win, res:o && o.res, first, end:[S.wk, +hourOf().toFixed(2)], hpEnd, minHp, pot0, potN, potD2, comp, qs, pops, cls:h.cls + '/' + h.br, lv:h.lv, n, err:[...new Set(__err)].slice(0, 3) }; };
