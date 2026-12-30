// §D2-畫 §D1-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · skillshow.js：野外、委託、守門、攻村放招式時，照交手結果把 skillfx.js 的圖一段一段演出來（方絢 12/28「招式可以」）
//   只管畫面：放哪一招、傷害、輸贏都照 combat.js、raid.js 算好的。副本那邊在 dunplay.js（skShow…），用同一套圖
'use strict';
const SKW = (() => {
  const LEAD = 420, AIR = { 三連射:1, 瞄準:1, 致命一箭:1, 突刺:1, 偷襲:1, 背刺:1, 金錢鏢:1, 火球:1, 影分身:1 };   // LEAD：起手最多讓第一下晚多少毫秒；AIR：打在身體上的（其他是從地上冒出來的），大隻的、會飛的要畫高一點
  const ST = [['blk', '鐵壁'], ['rv', '逆守之刃'], ['spd', '影分身'], ['eva', '煙霧彈']];
  const SIDE = { 爆炎:'爆炎', 隕石:'火球', 箭雨:'箭雨', 暴風箭雨:'箭雨' };   // 打到旁邊那隻的樣子：小一號，不把整個畫面蓋住
  const quick = () => (S.speed || 1) >= 3 && !defLive() && !gateLive();   // 加速時跟傷害數字一樣不演
  // 放了哪一招、從第幾下開始算
  const mark = (fx, n) => { (fx.sks = fx.sks || []).push({ n, i:fx.hits.length }); };
  // 這次交手身上有哪些效果（鐵壁的盾、煙、分身、怪結冰或暈著）
  const on = (fx, st, br, top) => { const L = ST.filter(q => st[q[0]] > 0).map(q => q[1]); if (st.nc > 0) L.push(br === 'lancer' ? '龍之咆哮' : top ? '暴風雪' : '冰凍'); if (L.length) fx.on = L; };
  const pre = n => Math.min(SKF.ms(n, 'fly'), 200) + Math.min(SKF.ms(n, 'fall'), 380);   // 飛過去、落下來要多久
  // 第一下要晚多少，起手和飛過去的才來得及演（combat.js fxTm 用；tm＝原本每一下的時間）
  const lead = (fx, tm) => { if (!fx.sks || !ffBits() || quick()) return 0; let v = 0; fx.sks.forEach(q => { if (SKF.has(q.n)) v = Math.max(v, pre(q.n) + Math.min(SKF.ms(q.n, 'cast'), 240) - (tm[q.i] ?? 120)); }); return Math.min(LEAD, v); };
  // 排好每一段：{ n 招式, s 哪一段, t 幾毫秒開始, l 演多久, p 畫在哪（沒有＝他身上）, to 飛去哪 }
  const plan = (fx, tm) => { if (fx.skp) return fx.skp; const P = fx.skp = [], hs = fx.hits, add = (n, s, t, l, o) => { if (SKF.ms(n, s)) P.push(Object.assign({ n, s, t, l }, o)); };
    (fx.sks || []).forEach(q => { const n = q.n, D = SKF.D[n]; if (!D) return; const act = D.hit && !D.clone, tH = tm[q.i] ?? (tm.length ? tm[tm.length - 1] : 240), a = tH - pre(n), c = SKF.ms(n, 'cast'), cl = !act ? c : a >= 140 ? Math.min(c, a) : Math.min(c, 220), t0 = act ? Math.max(0, a - cl) : 0;
      let m = hs.findIndex((x, i) => i >= q.i && !x.aoe); const X = hs[m], p = X && X.p ? X.p : [fx.tg.x, fx.tg.y];
      add(n, 'cast', t0, cl, D.aim ? { p } : {}); add(n, 'self2', t0, cl);
      if (n === '三連射') { let k = 0; hs.forEach((x, i) => { if (i < q.i || x.aoe || k > 2) return; k++; add(n, 'fly', tm[i] - 120, 120, { to:x.p || p }); add(n, 'hit', tm[i], SKF.ms(n, 'hit'), { p:x.p || p }); }); return; }
      const f = Math.min(SKF.ms(n, 'fly'), 200), g = Math.min(SKF.ms(n, 'fall'), 380); if (f) add(n, 'fly', tH - f, f, { to:p }); if (g) add(n, 'fall', tH - g, g, { p });
      if (act) add(n, 'hit', tH, SKF.ms(n, 'hit'), D.self ? {} : { p });
      const sd = SIDE[n]; if (sd) hs.forEach((x, i) => { if (x.aoe && i >= q.i && x.p) add(sd, 'hit', tm[i], SKF.ms(sd, 'hit'), { p:x.p }); });   // 炸到、射到旁邊那隻
      if (D.vanish) fx.van = { a:t0 + cl * .2, b:tH, back:D.behind ? tH + 380 : 0, p }; });
    if ((fx.on || []).includes('影分身')) hs.forEach((x, i) => { if (!x.aoe && !x.cp && !x.miss) add('影分身', 'hit', tm[i] + 60, 300, { p:x.p || [fx.tg.x, fx.tg.y] }); });
    return P; };
  // 鐵壁和逆守之刃一起放：前半只畫鐵壁那面盾，逆守之刃從變成劍開始演，不會疊兩面盾
  const twoSh = (L, o, k) => o.n === '逆守之刃' && o.s === 'cast' && k < .5 && L.some(q => q.n === '鐵壁' && q.s === 'cast' && Math.abs((q.t ?? q.t0) - (o.t ?? o.t0)) < 300);
  // 聲音、晃一下：每一段開始時一次
  const SND = { 鐵壁cast:['gate_hit', 1.6, .5], 逆守之刃cast:['gate_hit', 1.3, .5], 龍之咆哮cast:['thunder', 1.2, .6, 4], 煙霧彈cast:['poof', .8, .8], 偷襲cast:['poof', 1.3, .5], 背刺cast:['poof', 1.2, .5], 影分身cast:['poof', 1.4, .5], 冰凍hit:['snip', 1.6, .8], 暴風雪hit:['snip', 1.3, .9], 火球hit:['gate_hit', 1.5, .5], 爆炎hit:['gate_hit', 1.3, .5], 隕石hit:['gate_hit', .8, .7, 5], 重擊hit:['gate_hit', 1.1, .5, 3], 致命一箭hit:['gate_hit', 1, .6, 4], 淨化cast:['trust_up', 1.3, .5] };
  const cue = (o, late) => { if (o.on) return; o.on = 1; if (late) return; const q = SND[o.n + o.s]; if (o.s === 'cast' && !q) SFX('forge_star', { v:.3, r:1.3, gap:200 }); if (q) { SFX(q[0], { r:q[1], v:q[2], gap:60 }); if (q[3]) ffShake(q[3], performance.now()); } };
  // 畫這次交手的招式：a＝開始後幾毫秒，(x,y)＝他的腳底，d＝朝哪邊，fy＝怪腳底比座標低多少，up(p)＝打在身上的要畫高多少
  const run = (c, fx, tm, a, x, y, d, fy, up) => { const s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; const r = Math.round; plan(fx, tm).forEach(o => { const k = (a - o.t) / o.l; if (k < 0 || k >= 1) return; cue(o, a - o.t > 300); if (twoSh(fx.skp, o, k)) return; const h = AIR[o.n] ? up || 0 : 0;
      if (o.to) { const x0 = x + d * 10, y0 = y - 10, x1 = o.to[0] - d * 4, y1 = o.to[1] + fy - 9 - h; SKF.draw(c, o.n, o.s, k, r(x0 + (x1 - x0) * k), r(y0 + (y1 - y0) * k), d); }
      else if (o.p) SKF.draw(c, o.n, o.s, k, r(o.p[0]), r(o.p[1] + fy - h), d); else SKF.draw(c, o.n, o.s, k, r(x), r(y), d); }); c.imageSmoothingEnabled = s0; };
  // 怪身上的：星星轉在頭上（big＝比一般怪高多少）；大隻的，冰左右各一叢才包得住
  const onFoe = (c, n, k, x, y, d, big) => { const r = Math.round; if (n === '龍之咆哮') SKF.draw(c, n, 'hold', k, r(x), r(y - big), d); else if (big >= 14) [-12, 12].forEach(q => SKF.draw(c, n, 'hold', k, r(x + q), r(y), q < 0 ? 1 : -1)); else SKF.draw(c, n, 'hold', k, r(x), r(y), d); };
  // 一直在的那幾樣：盾、金光、煙；結冰、暈的星星畫在怪身上。剛放的那一招等起手（或打中）演完才接上
  const hold = (c, fx, tm, a, now, x, y, d, foe, big = 0) => { if (!fx.on) return; const s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; plan(fx, tm); fx.on.forEach(n => { const l = SKF.ms(n, 'hold'); if (!l) return; const seg = fx.skp.filter(o => o.n === n).pop(); if (seg && a < seg.t + seg.l) return; if (n === '鐵壁' && fx.skp.some(o => o.n === '逆守之刃' && o.s === 'cast' && a >= o.t && a < o.t + o.l * .5)) return; /* 盾正在變成劍，不要兩面疊在一起 */ const k = (now % l) / l;
      if (SKF.D[n].holdOn) { if (foe) onFoe(c, n, k, foe[0], foe[1], d, big); } else SKF.draw(c, n, 'hold', k, Math.round(x), Math.round(y), d); }); c.imageSmoothingEnabled = s0; };
  // 偷襲、背刺：他先不見，背刺從怪的後面冒出來。回傳 null＝照常畫、{hide}＝不畫、{x}＝畫在怪後面
  const van = (fx, tm, a) => { if (!fx.sks) return null; plan(fx, tm); const v = fx.van; if (!v || a < v.a) return null; if (a < v.b - 60) return { hide:1 }; return a < v.back ? { x:v.p[0] } : null; };
  // ---------- 野外、委託、守門 ----------
  const ok = h => h && ffBits() && !quick() && (h.act === 'hunt' || h.act === 'mission');
  const cur = (h, now) => ok(h) && HFX && HFX.hits && (h.act === 'hunt' || HFX.mis) && now >= HFX.t && now - HFX.t < 2600 ? HFX : null;
  const K = m => m && (m.gate || m.hd || BOSSART.has(m.type)) ? GATE_K : m && m.amb ? 2 : 1, up = m => m ? (K(m) - 1) * 9 + (typeof ffUp === 'function' ? ffUp(m).up : 0) : 0;
  const pose = (h, fx, tm, now) => { const wp = EQ_WP[h.cls] || 'sword', F = { sword:[0, 1, 2, 3, 4], bow:[1, 2, 3], staff:[1, 2, 3], dagger:[0, 1] }[wp] || [0, 1, 2, 3, 4]; for (let i = tm.length - 1; i >= 0; i--) { const a = now - fx.t - tm[i] + 130; if (a >= 0 && a < 300) return ['attack', F[Math.min(F.length - 1, Math.floor(a / HIT_GAP * F.length))]]; } return ['idle', Math.floor(now / 240) % 4]; };
  // 畫他之前：分身站兩邊；他不見了、跑到怪後面時回 true（map.js 就不照原本的畫）
  let foot = 0;   // 這一格他是站在地上的（騎馬、躺著時盾和煙不畫）
  const hero = (h, x, y, d, now) => { foot = now; const fx = cur(h, now); if (!fx) return false; const tm = fxTm(fx), a = now - fx.t, al = ctx.globalAlpha;
    if ((fx.on || []).includes('影分身')) { const s = (fx.sks || []).some(q => q.n === '影分身') ? clamp((a - 120) / 200, 0, 1) : 1; if (s > 0) { ctx.globalAlpha = al * .6 * s; [[-16, -3], [15, 2]].forEach(([p, q]) => drawSprite(ctx, h, x + p * d, y + q, false, now, { moving:false, left:d < 0, noEmo:true, armed:true, pose:pose(h, fx, tm, now) })); ctx.globalAlpha = al; } }
    const v = van(fx, tm, a); if (!v) return false; if (v.x != null) drawSprite(ctx, h, Math.round(v.x + d * 20 * K(fx.tg)), y, false, now, { moving:false, left:d > 0, noEmo:true, armed:true, pose:pose(h, fx, tm, now) }); return true; };
  // 畫在他和怪前面（map.js drawMap，世界座標）
  const wild = (h, now) => { if (!ok(h)) return; FGT.L.forEach(E => { const fx = E.fx, a = now - fx.t; if (!fx.hits || !(fx.sks || fx.on) || a < 0 || a > 3200) return; run(ctx, fx, fxTm(fx), a, h.x, h.y, E.left ? 1 : -1, 3, up(fx.tg)); });
    const fx = cur(h, now); if (!fx || !fx.on || foot !== now) return; const E = FGT.L.find(E => E.fx === fx), tm = fxTm(fx), dead = fx.kill && fx.seg[0] && fx.seg[0].dead; hold(ctx, fx, tm, now - fx.t, now, h.x, h.y, E && !E.left ? -1 : 1, dead ? null : [fx.tg.x, fx.tg.y + 3], (K(fx.tg) - 1) * 16 + (up(fx.tg) - (K(fx.tg) - 1) * 9)); };
  // 這一下招式自己畫了（箭、火球、刀光）：原本的小箭、光球、白色刀光就不畫，不會疊兩份
  const MANY = { 三連射:1, 箭雨:1, 暴風箭雨:1, 旋風斬:1 };
  const own = (fx, i) => !!fx.sks && ffBits() && !quick() && fx.sks.some(q => { const D = SKF.D[q.n]; if (!D || !D.hit || D.clone || D.holdOn) return false; if (MANY[q.n]) return i >= q.i; return i === fx.hits.findIndex((x, j) => j >= q.i && !x.aoe); });
  const names = fx => fx.sks ? fx.sks.map(q => q.n) : fx.skill ? [fx.skill] : [];
  return { mark, on, lead, run, hold, van, hero, wild, own, onFoe, names, twoSh };
})();
