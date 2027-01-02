// §D2-畫 §D1-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · skillshow.js：放招式時，照交手結果把 skillfx.js、skillfx2.js 的圖一段一段演出來（方絢 12/28、12/31 22:31「招式可以」）
//   只管畫面：放哪一招、傷害、輸贏都照招式書（skillbook.js）算好的。野外、委託、守門、攻村、副本共用這一份
'use strict';
const SKW = (() => {
  const LEAD = 420, AIR = { 三連射:1, 瞄準:1, 致命一箭:1, 偷襲:1, 背刺:1, 火球:1, 影分身:1, 貫穿箭:1, 飛鏢亂舞:1, 影殺:1 };   // LEAD：起手最多讓第一下晚多少毫秒；AIR：打在身體上的（其他是從地上冒出來的），大隻的、會飛的要畫高一點
  const SIDE = { 爆炎:'爆炎', 隕石:'火球', 箭雨:'箭雨', 暴風箭雨:'箭雨' };   // 打到旁邊那隻的樣子：小一號，不把整個畫面蓋住
  const SLOW = { 瞄準:1, 致命一箭:1, 隕石:1, 治癒:1 };   // 要先瞄準、念一段時間才放的
  const quick = () => (S.speed || 1) >= 3 && !defLive() && !gateLive();   // 加速時跟傷害數字一樣不演
  // ---------- 記下這次放了什麼 ----------
  // sks 每一招 { n 哪招, i 從第幾下開始, c 正在瞄準或念咒, r 接著上一次的（不再演起手、不再跳招式名）, fin 最後一下 }；on 身上還在持續的
  const mark = (fx, n) => { if ((fx.sks || []).some(q => q.n === n)) return; (fx.sks = fx.sks || []).push({ n, i:fx.hits ? fx.hits.length : 0, late:1 }); fx.skill = fx.skill || n; };
  const turn = (fx, T, K, foe) => { const L = T.fx.map(n => ({ n, i:0, r:SLOW[n] ? 1 : 0 })); if (T.cast) L.push({ n:T.cast, i:0, c:1 });
    T.hits.forEach(x => { if (x.k && !L.some(q => q.n === x.k)) L.push({ n:x.k, i:0, r:1 }); }); L.forEach(q => { if (q.n === '千刃亂舞' && !K.ch) q.fin = 1; if (q.n === '獵鷹' && T.at) q.p = [T.at.x, T.at.y]; });
    if (T.fx.includes('冰霜地面') && foe) K.fl = [foe.x, foe.y];
    if (L.length) fx.sks = L; const nm = names(fx)[0]; if (nm) fx.skill = nm; const on = onOf(K, foe); if (on.length) fx.on = on; };
  const names = fx => fx.sks ? fx.sks.filter(q => !q.r).map(q => q.n).filter((n, i, L) => L.indexOf(n) === i) : fx.skill ? [fx.skill] : [];
  // 身上一直在的（K＝他這場架的狀態）和怪身上的（fz 結冰、hk 老鷹纏住、st 被震開）
  const onOf = (K, foe) => { const L = Object.keys(K.on || {}); if ((K.rage || 0) >= 90) L.push('怒氣'); if (foe && foe.ss) { if (foe.ss.fz > 0) L.push('冰凍'); if (foe.ss.hk > 0) L.push('獵鷹'); } return L; };
  // ---------- 排時間 ----------
  const pre = n => Math.min(SKF.ms(n, 'fly'), 200) + Math.min(SKF.ms(n, 'fall'), 380), LDT = { 無雙:420, 貫穿箭:320, 飛鏢亂舞:420, 影殺:420, 旋舞:240, 千刃亂舞:380, 逆守之刃:420, 聖光:300, 捨命一擊:420 };
  // 第一下要晚多少，起手和飛過去的才來得及演（combat.js fxTm 用；tm＝原本每一下的時間）
  const ld = (fx, tm) => { let v = 0; (fx.sks || []).forEach(q => { if (!SKF.has(q.n) || q.c || q.late) return; v = Math.max(v, q.r ? pre(q.n) : (LDT[q.n] ?? pre(q.n) + Math.min(SKF.ms(q.n, 'cast'), 240)) - (tm[0] ?? 120)); }); return Math.max(0, Math.min(LEAD, v)); }, lead = (fx, tm) => !fx.sks || !ffBits() || quick() ? 0 : ld(fx, tm);
  // 每一招怎麼演。o＝{ q, M 正在打的那幾下, A 全部（連旁邊的）, p 打在哪, tH 第一下幾毫秒, z 他挨打的時候 }；a(招, 段, 幾毫秒開始, 演多久, { p 畫在哪, to 從他飛到哪, back 從怪飛回他, up 離地多高 })
  const cut = (n, o, a, big) => o.A.forEach((x, i) => a(n, 'cut' + i % 2, x.t - 40, 300, { p:x.p }));
  const SH = {
    無雙:(o, a) => { a('無雙', 'aura', 0, o.tH + 60); o.M.forEach((x, i) => a('無雙', i === o.M.length - 1 ? 'fin' : 'c' + i % 5, x.t - 40, 0, { p:x.p })); a('無雙', 'foot', o.tH + 60, Math.max(300, o.last - o.tH)); },
    逆守之刃:(o, a) => { a('逆守之刃', 'cast', Math.max(0, o.tH - 440), 440); a('逆守之刃', 'hit', o.tH - 40, 0, { p:o.p }); },
    怒吼:(o, a) => a('怒吼', 'cast', 0, 900),
    獵鷹:(o, a) => { a('獵鷹', 'cast', 0, 420); a('獵鷹', 'fly2', 60, 300, { from:[-60, -46], to:[0, 0], me:1, up:38 }); a('獵鷹', 'fly', 360, 260, { from:[0, -38], to:o.q.p || o.p, up:22 }); a('獵鷹', 'claw', 640, 340, { p:o.q.p || o.p }); },
    貫穿箭:(o, a) => { a('貫穿箭', 'cast', 0, Math.min(620, o.tH)); const F = o.A.reduce((x, y) => Math.abs(y.p[0] - o.x) > Math.abs(x.p[0] - o.x) ? y : x, o.A[0] || { p:o.p }); a('貫穿箭', 'fly', o.tH - 130, 330, { to:F.p, past:26 }); o.A.forEach(x => a('貫穿箭', 'ring', x.t, 420, { p:x.p })); },
    冰霜地面:(o, a) => a('冰霜地面', 'cast', 0, 460),
    千刃亂舞:(o, a) => { if (!o.q.r) a('千刃亂舞', 'cast', 0, 420); cut('千刃亂舞', o, a); if (o.q.fin) a('千刃亂舞', 'fin', o.last + 60, 820, { p:o.p }); },
    旋舞:(o, a) => { a('旋舞', 'cast', 0, 260); a('旋舞', 'ring', o.tH - 160, 640, { p:o.p }); cut('旋舞', o, a); },
    神聖守護:(o, a) => { a('神聖守護', 'beam', o.z, 1500); a('神聖守護', 'seal', o.z + 200, 1100); a('神聖守護', 'wing', o.z + 340, 1200); a('神聖守護', 'push', o.z + 480, 640); },
    復活:(o, a) => { a('神聖守護', 'beam', o.z, 1500); a('神聖守護', 'seal', o.z + 200, 1100); a('復活', 'fall', o.z, 1400); a('復活', 'wing', o.z + 340, 1500); a('神聖守護', 'push', o.z + 480, 640); a('聖光', 'heal', o.z + 900, 620); },
    聖光:(o, a) => { a('聖光', 'cast', Math.max(0, o.tH - 380), 380); o.A.forEach((x, i) => { a('聖光', 'hit', x.t - 60, 760, { p:x.p }); a('聖光', 'orb', x.t + 340, 420, { back:x.p }); }); a('聖光', 'heal', o.tH + 740, 620); },
    治癒:(o, a) => a('聖光', 'heal', 0, 620),
    淨化光圈:(o, a) => { if (!o.q.r) a('淨化', 'cast', 0, 620); o.A.forEach(x => a('淨化光圈', 'burn', x.t, 500, { p:x.p })); if (o.q.r) a('聖光', 'heal', 60, 620); },
    飛鏢亂舞:(o, a) => { a('飛鏢亂舞', 'cast', Math.max(0, o.tH - 420), 420); o.A.forEach(x => [-150, -60].forEach((s, i) => { a('飛鏢亂舞', 'star', x.t + s - 130, 170, { to:x.p, up:i * 6 }); a('飛鏢亂舞', 'hit', x.t + s + 40, 360, { p:x.p }); })); },
    影殺:(o, a, fx) => { const c = Math.max(0, o.tH - 420); a('影殺', 'cast', c, 420); const L = [o.p, ...o.A.map(x => x.p)], m = L.reduce((s, p) => s + p[0], 0) / L.length; a('影殺', 'dash', o.tH - 170, 340, { p:[m, o.p[1]] }); o.A.forEach(x => { a('影殺', 'cut', x.t, 620, { p:x.p }); if (x.x.ex) a('影殺', 'skull', x.t + 260, 900, { p:x.p }); });
      fx.van = { a:c + 120, b:o.tH, back:o.tH + 420, p:L.reduce((x, y) => Math.abs(y[0] - o.x) > Math.abs(x[0] - o.x) ? y : x) }; },
    閃身反擊:(o, a) => o.B.forEach(x => { a('閃身反擊', 'whiff', x.t - 330, 320); a('閃身反擊', 'swirl', x.t - 280, 320); a('閃身反擊', 'hit', x.t - 40, 460, { p:x.p }); }),
    鐵壁:(o, a) => a('鐵壁', 'cast', 0, 0) };
  // 排好每一段：{ n 招式, s 哪一段, t 幾毫秒開始, l 演多久, p、to、back 畫在哪（都沒有＝他身上） }
  const plan = (fx, tm) => { if (fx.skp) return fx.skp; const P = fx.skp = [], hs = fx.hits, tg = [fx.tg.x, fx.tg.y], add = (n, s, t, l, o) => { const v = SKF.ms(n, s); if (v) P.push(Object.assign({ n, s, t:Math.max(0, t), l:l || v }, o)); };
    const all = hs.map((x, i) => ({ x, i, t:tm[i] ?? 120, p:x.p || tg }));
    (fx.sks || []).forEach(q => { const n = q.n, D = SKF.D[n]; if (!D) return; const A = all.filter(o => o.x.k === n && !o.x.bk), M = A.filter(o => !o.x.aoe), tH = M[0] ? M[0].t : tm.length ? tm[0] : 240, p = M[0] ? M[0].p : tg;
      if (q.c) { const l = SB[n].t * 1000; add(n, 'cast', 0, l, D.aim ? { p:tg } : {}); add(n, 'self2', 0, l); return; }   // 瞄準、念咒：起手慢慢演滿那幾秒
      if (SH[n]) { SH[n]({ q, A, M, p, tH, last:M.length ? M[M.length - 1].t : tH, x:H() ? H().x : 0, B:all.filter(o => o.x.bk), z:(tm.length ? tm[tm.length - 1] : 120) + 480 }, add, fx); return; }
      const act = D.hit && !D.clone, a = tH - pre(n), c = SKF.ms(n, 'cast'), cl = !act ? c : a >= 140 ? Math.min(c, a) : Math.min(c, 220), t0 = act ? Math.max(0, a - cl) : 0;
      if (!q.r) { add(n, 'cast', t0, cl, D.aim ? { p } : {}); add(n, 'self2', t0, cl); }
      if (n === '三連射') { M.forEach(o => { add(n, 'fly', o.t - 120, 120, { to:o.p }); add(n, 'hit', o.t, 0, { p:o.p }); }); return; }
      const f = Math.min(SKF.ms(n, 'fly'), 200), g = Math.min(SKF.ms(n, 'fall'), 380); if (f) add(n, 'fly', tH - f, f, { to:p }); if (g) add(n, 'fall', tH - g, g, { p });
      if (act) add(n, 'hit', tH, 0, D.self ? {} : { p });
      const sd = SIDE[n]; if (sd) A.forEach(o => { if (o.x.aoe) add(sd, 'hit', o.t, 0, { p:o.p }); });   // 炸到、射到旁邊那隻
      if (D.vanish) fx.van = { a:t0 + cl * .2, b:tH, back:D.behind ? tH + 380 : 0, p }; });
    if ((fx.on || []).includes('影分身')) all.forEach(o => { if (!o.x.aoe && !o.x.cp && !o.x.miss && !o.x.bk) add('影分身', 'hit', o.t + 60, 300, { p:o.p }); });
    return P; };
  // 聲音、晃一下：每一段開始時一次
  const SND = { 鐵壁cast:['gate_hit', 1.6, .5], 逆守之刃cast:['gate_hit', 1.3, .5], 逆守之刃hit:['gate_hit', .9, .7, 4], 煙霧彈cast:['poof', .8, .8], 偷襲cast:['poof', 1.3, .5], 背刺cast:['poof', 1.2, .5], 影分身cast:['poof', 1.4, .5], 影殺cast:['poof', .9, .7], 影殺cut:['hit_crit', .9, .7, 4], 影殺skull:['poof', .7, .8], 冰凍hit:['snip', 1.6, .8], 冰霜地面cast:['snip', 1.2, .9, 2], 火球hit:['gate_hit', 1.5, .5], 爆炎hit:['gate_hit', 1.3, .5], 隕石hit:['gate_hit', .8, .7, 5], 重擊hit:['gate_hit', 1.1, .5, 3], 致命一箭hit:['gate_hit', 1, .6, 4],
    無雙fin:['gate_hit', .8, .7, 5], 無雙c0:['hit_crit', 1.2, .4, 1.5], 無雙c1:['hit_crit', 1.25, .4, 1.5], 無雙c2:['hit_crit', 1.3, .4, 1.5], 無雙c3:['hit_crit', 1.35, .4, 1.5], 無雙c4:['hit_crit', 1.4, .4, 1.5], 捨命一擊hit:['gate_hit', .8, .7, 5], 怒吼cast:['thunder', 1.4, .5, 3], 獵鷹cast:['trust_up', 1.6, .5], 獵鷹claw:['snip', 1, .6, 1], 貫穿箭ring:['gate_hit', 1.5, .4, 2], 聖光hit:['trust_up', 1.4, .5, 2], 聖光heal:['trust_up', 1.6, .4], 淨化cast:['trust_up', 1.3, .5], 神聖守護beam:['trust_up', .9, .8], 神聖守護push:['gate_hit', .8, .7, 5], 飛鏢亂舞hit:['snip', 1.5, .4, 1], 千刃亂舞fin:['gate_hit', 1, .7, 4], 千刃亂舞cut0:['snip', 1.3, .5, 1], 千刃亂舞cut1:['snip', 1.5, .5, 1], 旋舞cut0:['snip', 1.3, .5, 1], 旋舞cut1:['snip', 1.5, .5, 1], 閃身反擊swirl:['poof', 1.6, .4], 閃身反擊hit:['snip', 1.1, .7, 2] };
  const cue = (o, late) => { if (o.on) return 0; o.on = 1; if (late) return 0; const q = SND[o.n + o.s]; if (o.s === 'cast' && !q) SFX('forge_star', { v:.3, r:1.3, gap:200 }); if (q) { SFX(q[0], { r:q[1], v:q[2], gap:60 }); if (q[3]) ffShake(q[3], performance.now()); } return q && q[3] || 0; };
  // 畫一段：k 演到幾成，(x,y)＝他的腳底，d＝朝哪邊，fy＝怪腳底比座標低多少，h＝打在身上的要畫高多少
  const seg = (c, o, k, x, y, d, fy, h) => { const r = Math.round;
    if (o.to) { const x0 = x + d * (o.from ? o.from[0] : 10), y0 = y + (o.from ? o.from[1] : -10), x1 = o.me ? x : o.to[0] + d * (o.past || -4), y1 = (o.me ? y : o.to[1] + fy - h) - (o.up == null ? 9 : o.up); SKF.draw(c, o.n, o.s, k, r(x0 + (x1 - x0) * k), r(y0 + (y1 - y0) * k), d); }
    else if (o.back) { const x0 = o.back[0], y0 = o.back[1] + fy - 12 - h; SKF.draw(c, o.n, o.s, k, r(x0 + (x - x0) * k), r(y0 + (y - 12 - y0) * k - Math.sin(k * 3.14) * 22), d); }
    else if (o.p) SKF.draw(c, o.n, o.s, k, r(o.p[0]), r(o.p[1] + fy - h), d); else SKF.draw(c, o.n, o.s, k, r(x), r(y), d); };
  // §D2-畫-怒 無雙燒起來的火和腳下的圈：畫在他後面，不能蓋住他（方絢 1/2「還遮到勇者」）。run 最後一個給 1＝只畫這些（畫他之前叫），沒給＝只畫其他的
  const behind = o => o.n === '無雙' && (o.s === 'aura' || o.s === 'foot');
  const run = (c, fx, tm, a, x, y, d, fy, up, bk) => { const s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; plan(fx, tm).forEach(o => { if (behind(o) !== !!bk) return; const k = (a - o.t) / o.l; if (k < 0 || k >= 1) return; cue(o, a - o.t > 300); seg(c, o, k, x, y, d, fy, AIR[o.n] ? up || 0 : 0); }); c.imageSmoothingEnabled = s0; };
  // ---------- 一直在的 ----------
  const lp = (c, n, s, now, x, y, d, ms) => { const l = SKF.ms(n, s); if (l) SKF.draw(c, n, s, (now % l) / l, Math.round(x), Math.round(y), d); };
  // 他身上：盾、煙、花瓣、光圈往上冒的光、神聖守護的光環。busy(n)＝這一招的起手還在演，先不接上
  const aura = (c, L, now, x, y, d, busy) => L.forEach(n => { if (busy && busy(n)) return; if (n === '鐵壁' || n === '煙霧彈') lp(c, n, 'hold', now, x, y, d); else if (n === '千刃亂舞') lp(c, n, 'petal', now, x, y, d); else if (n === '淨化光圈') lp(c, n, 'wall', now, x, y, d); else if (n === '守護') lp(c, '神聖守護', 'halo', now, x, y, d); });
  // 鋪在他腳底下、畫他之前叫：淨化光圈、怒氣的火圈
  const under = (c, L, now, x, y) => { const s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; if (L.includes('淨化光圈')) lp(c, '淨化光圈', 'ring', now, x, y, 1); if (L.includes('怒氣')) lp(c, '無雙', 'rage', now, x, y, 1); c.imageSmoothingEnabled = s0; };
  // 怪身上：冰塊、老鷹繞著抓、怒氣（被怒吼的）、腳上的冰。big＝比一般怪高多少；大隻的，冰左右各一叢才包得住
  const onFoe = (c, n, now, x, y, d, big = 0) => { const r = Math.round;
    if (n === '冰凍') { const l = SKF.ms(n, 'hold'), k = (now % l) / l; if (big >= 14) [-12, 12].forEach(q => SKF.draw(c, n, 'hold', k, r(x + q), r(y), q < 0 ? 1 : -1)); else SKF.draw(c, n, 'hold', k, r(x), r(y), d); }
    else if (n === '獵鷹') { const a = now / 580 * 6.283; lp(c, '獵鷹', 'feather', now, x, y, d); lp(c, '獵鷹', 'fly2', now, x + Math.sin(a) * 20, y - 31 - big - Math.abs(Math.cos(a / 2)) * 5, Math.cos(a) > 0 ? 1 : -1); const q = (now % 580) / 340; if (q < 1) SKF.draw(c, '獵鷹', 'claw', q, r(x), r(y - big * .4), d); }
    else if (n === '震') lp(c, '獵鷹', 'dizzy', now, x, y - big, d); else if (n === '怒吼') { lp(c, n, 'mad', now, x, y - big, d); lp(c, n, 'weak', now, x, y, d); } else if (n === '冰霜地面') lp(c, n, 'foot', now, x, y, d); };
  // 攻村：照這次交手記下來的 on 畫（沒有真的在走的冷卻可以問）
  const hold = (c, fx, tm, a, now, x, y, d, foe, big = 0) => { if (!fx.on) return; const s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; plan(fx, tm); aura(c, fx.on, now, x, y, d, n => fx.skp.some(o => o.n === n && o.s === 'cast' && a < o.t + o.l));
    if (foe) ['冰凍', '獵鷹', '怒吼'].forEach(n => { if (fx.on.includes(n) && !fx.skp.some(o => o.n === n && (o.s === 'cast' || o.s === 'hit') && a < o.t + o.l * .8)) onFoe(c, n, now, foe[0], foe[1], d, big); }); c.imageSmoothingEnabled = s0; };
  // 偷襲、背刺、影殺：他先不見，背刺和影殺從怪的後面冒出來。回傳 null＝照常畫、{hide}＝不畫、{x}＝畫在怪後面
  const van = (fx, tm, a) => { if (!fx.sks) return null; plan(fx, tm); const v = fx.van; if (!v || a < v.a) return null; if (a < v.b - 60) return { hide:1 }; return a < v.back ? { x:v.p[0] } : null; };
  // 旋舞、千刃亂舞：他在怪堆裡閃來閃去，砍哪隻就站到哪隻旁邊。回傳他現在站的 x（null＝站原地）、第幾下、上一個位置
  const DANCE = { 旋舞:1, 千刃亂舞:1 }, dance = (fx, tm, a) => { if (!fx.sks || !fx.sks.some(q => DANCE[q.n])) return null; let r = null, last = null; fx.hits.forEach((x, i) => { if (!DANCE[x.k] || !x.p) return; const t = tm[i] - 90; if (a >= t && a < tm[i] + 170) r = { x:x.p[0] + (i % 2 ? 15 : -15), i, from:last }; last = x.p[0] + (i % 2 ? 15 : -15); }); return r; };
  // ---------- 野外、委託、守門 ----------
  const ok = h => h && ffBits() && !quick() && (h.act === 'hunt' || h.act === 'mission');
  const cur = (h, now) => ok(h) && HFX && HFX.hits && (h.act === 'hunt' || HFX.mis || HFX.rd) && now >= HFX.t && now - HFX.t < 2600 ? HFX : null;
  const K = m => m && (m.gate || m.hd || BOSSART.has(m.type)) ? GATE_K : m && m.amb ? 2 : 1, up = m => m ? (K(m) - 1) * 9 + (typeof ffUp === 'function' ? ffUp(m).up : 0) : 0;
  const pose = (h, fx, tm, now) => { const wp = EQ_WP[h.cls] || 'sword', F = { sword:[0, 1, 2, 3, 4], bow:[1, 2, 3], staff:[1, 2, 3], dagger:[0, 1] }[wp] || [0, 1, 2, 3, 4]; for (let i = tm.length - 1; i >= 0; i--) { const a = now - fx.t - tm[i] + 130; if (a >= 0 && a < 300) return ['attack', F[Math.min(F.length - 1, Math.floor(a / HIT_GAP * F.length))]]; } return ['idle', Math.floor(now / 240) % 4]; };
  const foes = h => PKP && h.act !== 'hunt' ? mons.filter(m => m.gp != null && Math.abs(m.x - h.x) < 260) : h.act === 'mission' ? SCN && !SCN.off && SCN.mobs ? SCN.mobs.filter(m => !m.kt && !m.fl) : [] : [...(h.target && !mons.includes(h.target) ? [h.target] : []), ...mons.filter(m => m.z === h.zone && Math.abs(m.x - h.x) < 260)];
  let foot = 0;   // 這一格他是站在地上的（騎馬、躺著時盾和煙不畫）
  let FLR = null;   // 冰霜地面：{ x, y, t0 開始, t1 碎掉 }
  // 畫在怪和他的後面：冰霜地面、淨化光圈（map.js drawMons 前面）
  const back = now => { const h = H(); if (!ok(h) || !h.sb) { FLR = null; return; } const on = h.sb.on || {}, s0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    if (on['冰霜地面'] > 0 && h.sb.fl) { if (!FLR || FLR.t1 || FLR.x !== h.sb.fl[0]) FLR = { x:h.sb.fl[0], y:h.sb.fl[1] + 3, t0:now + (on['冰霜地面'] > SB['冰霜地面'].t - .5 ? 300 : -700) }; } else if (FLR && !FLR.t1) FLR.t1 = now;
    if (FLR) { const a = now - FLR.t0; if (FLR.t1) { if (now - FLR.t1 > 620) FLR = null; } else if (a >= 0) ['floor', 'back'].forEach(s => { if (a < 620) SKF.draw(ctx, '冰霜地面', s, a / 620, Math.round(FLR.x), Math.round(FLR.y), 1); else lp(ctx, '冰霜地面', s + 'h', now, FLR.x, FLR.y, 1); }); }
    if (on['淨化光圈'] > 0) under(ctx, ['淨化光圈'], now, h.x, h.y); ctx.imageSmoothingEnabled = s0; };
  // §D2-畫-怒 緊貼在他後面：怒氣的火圈、無雙的火（map.js 畫他的前一步叫，x、y＝他這一格畫的位置；不能放在 back，那時還沒加上他衝到怪面前的距離，火會留在原地）
  const feet = (h, x, y, now) => { if (!ok(h) || !h.sb) return; if (onOf(h.sb, null).includes('怒氣')) under(ctx, ['怒氣'], now, x, y);
    FGT.L.forEach(E => { const fx = E.fx, a = now - fx.t; if (fx.hits && a >= 0 && a <= 3200 && (fx.sks || []).some(q => q.n === '無雙')) run(ctx, fx, fxTm(fx), a, x, y, E.left ? 1 : -1, 3, 0, 1); }); };
  // 畫他之前：分身站兩邊；他不見了、在怪堆裡、跑到怪後面時回 true（map.js 就不照原本的畫）
  const hero = (h, x, y, d, now) => { foot = now; const fx = cur(h, now); if (!fx) return false; const tm = fxTm(fx), a = now - fx.t, al = ctx.globalAlpha, P = (X, Y, left, al1) => { ctx.globalAlpha = al * (al1 ?? 1); drawSprite(ctx, h, Math.round(X), Y, false, now, { moving:false, left, noEmo:true, armed:true, tw:1, pose:pose(h, fx, tm, now) }); ctx.globalAlpha = al; };
    if (h.sb && h.sb.on && h.sb.on['影分身'] > 0) { const s = (fx.sks || []).some(q => q.n === '影分身') ? clamp((a - 120) / 200, 0, 1) : 1; if (s > 0) [[-16, -3], [15, 2]].forEach(([p, q]) => P(x + p * d, y + q, d < 0, .6 * s)); }
    const D = dance(fx, tm, a); if (D) { if (D.from != null) P(D.from, y, D.i % 2 === 1, .35); P(D.x, y - [0, 4, 6, 3, 0][Math.floor((a % 200) / 40)], D.i % 2 === 1); return true; }
    const v = van(fx, tm, a); if (!v) return false; if (v.x != null) P(v.x + d * 20 * K(fx.tg), y, d > 0); return true; };
  // 畫在他和怪前面（map.js drawMap，世界座標）
  const wild = (h, now) => { if (!ok(h)) return; const s0 = ctx.imageSmoothingEnabled; FGT.L.forEach(E => { const fx = E.fx, a = now - fx.t; if (!fx.hits || !(fx.sks || fx.on) || a < 0 || a > 3200) return; run(ctx, fx, fxTm(fx), a, h.x, h.y, E.left ? 1 : -1, 3, up(fx.tg)); });
    ctx.imageSmoothingEnabled = false; const fx = cur(h, now), tm = fx ? fxTm(fx) : [], a = fx ? now - fx.t : 0, E = fx && FGT.L.find(E => E.fx === fx), d = E && !E.left ? -1 : 1, busy = n => !!fx && !!fx.skp && fx.skp.some(o => o.n === n && (o.s === 'cast' || o.s === 'hit' || o.s === 'fly') && a < o.t + o.l * .9); if (fx) plan(fx, tm);
    const Q = h.sb || {}, on = Q.on || {}; foes(h).forEach(m => { const s = m.ss || {}, x = m.x, y = m.y + 3, b = (K(m) - 1) * 16 + up(m) - (K(m) - 1) * 9, F = n => { if (!busy(n)) onFoe(ctx, n, now, x, y, d, b); }; if (m.mhp != null && m.mhp <= 0) return; if (s.fz > 0) F('冰凍'); if (s.hk > 0) F('獵鷹'); if (s.st > 0) F('震'); if (on['怒吼'] > 0 && Math.abs(x - h.x) < 110) F('怒吼'); if (on['冰霜地面'] > 0 && FLR && Math.abs(x - FLR.x) < 66) F('冰霜地面'); });
    if (FLR) { const q = now - FLR.t0; if (FLR.t1) SKF.draw(ctx, '冰霜地面', 'crack', (now - FLR.t1) / 620, Math.round(FLR.x), Math.round(FLR.y), 1); else if (q >= 0) { if (q < 620) SKF.draw(ctx, '冰霜地面', 'front', q / 620, Math.round(FLR.x), Math.round(FLR.y), 1); else lp(ctx, '冰霜地面', 'fronth', now, FLR.x, FLR.y, 1); } }
    if (foot === now) { const L = onOf(Q, null); if (h.grdN > 0 && h.grdSv) L.push('守護'); aura(ctx, L, now, h.x, h.y, d, busy); } ctx.imageSmoothingEnabled = s0; };
  // 這一下招式自己畫了（箭、火球、刀光）：原本的小箭、光球、白色刀光就不畫，不會疊兩份
  const own = (fx, i) => { const x = fx.hits[i]; return !!x && ffBits() && !quick() && (!!x.bk && (fx.sks || []).some(q => q.n === '閃身反擊') || !!x.k && !!fx.sks && fx.sks.some(q => q.n === x.k) && SKF.has(x.k)); };
  return { mark, turn, ld, lead, plan, seg, cue, run, hold, van, dance, aura, under, behind, onFoe, onOf, hero, back, feet, wild, own, names, AIR };
})();
