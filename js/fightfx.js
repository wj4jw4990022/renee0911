// §D1-5 §D0　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 打起來的手感（方絢 12/22「整個的流程、流暢、戰鬥感覺，打怪之後掉出金幣的感覺，我都非常喜歡」，照草原副本會動草圖搬過來）。
// 只管畫面：看 HFX 記下的結果來演，不改傷害、掉落、交手時間；亂數用自己的（ffR），不動到遊戲抽籤的順序。
//   ① 打中：數字、怪閃白、往後退、火花同一刻出現；爆擊火花多、畫面左右晃一下
//   ② 怪還手：先往後縮、撲過來，撞到那一刻他閃紅白、往後退、跳數字；閃開＝往後小跳一步，擋住＝藍色火花
//   ③ 打倒：閃白 → 往後彈一小段 → 壓扁淡掉、揚起塵土 → 照金額掉錢（ffMoney）、落地彈一下、飛進他身上
//   ④ 最後一下揮完，照平常的速度走到下一隻面前，到了就砍（方絢 1/2「應該正常走過去打就好」，不再飛衝）
const FGT = { L:[], last:null, P:[], C:[], sh:null, off:0, pt:0, eng:null, h:null, x0:0, tint:0, at:0, sd:12345 };
const ffR = (a = 0, b = 1) => { FGT.sd = (FGT.sd * 1103515245 + 12345) & 0x7fffffff; return a + (b - a) * (FGT.sd / 0x7fffffff); };
const ffCalm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const ffShow = () => typeof pref === 'undefined' || !!pref.fx;   // 跟「互動飄字」同一個開關（原本的傷害數字、掉素材也是）
const ffBits = () => ffShow() && !ffCalm;   // 手機設定「減少動態」：不晃、不噴火花塵土金幣
const ffOut2 = k => 1 - (1 - k) * (1 - k), ffK = (a, b) => clamp(a / b, 0, 1);
const ffFly = (z, ph) => { try { return MFLY.has(monKey(zoneMon(z), ph)) ? 7 : 0; } catch (e) { return 0; } };

// ---------- 小東西：火花、塵土、金幣 ----------
function ffAdd(o){ if (FGT.P.length < 90) FGT.P.push(o); }
function ffSpark(x, y, n, cs, now){ if (!ffBits()) return; for (let i = 0; i < n; i++) { const a = ffR(0, 6.28), v = ffR(22, 72); ffAdd({ x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:30, s:ffR() < .5 ? 1 : 2, c:cs[Math.floor(ffR(0, cs.length - .01))], t0:now, l:ffR(220, 480) }); } }
function ffDust(x, y, n, now, v = 1){ if (!ffBits()) return; for (let i = 0; i < n; i++) ffAdd({ x:x + ffR(-6, 6), y, vx:ffR(-30, 30) * v, vy:ffR(-30, -6) * v, g:40, s:1 + Math.floor(ffR(0, 2.9)), c:['#fff4d8', '#e9dcc0', '#c9b090'][Math.floor(ffR(0, 2.99))], t0:now, l:ffR(320, 720), fl:y + 1 }); }
// 厚皮擋住：灰色石屑往勇者這邊彈回來、掉到地上（d＝勇者在魔王哪一邊的反方向）
function ffChip(x, y, n, d, now){ if (!ffBits()) return; for (let i = 0; i < n; i++) ffAdd({ x, y:y + ffR(-3, 3), vx:-d * ffR(18, 58), vy:ffR(-58, -14), g:190, s:ffR() < .4 ? 3 : 2, c:['#8a8f9c', '#b9bec9', '#5c5663'][Math.floor(ffR(0, 2.99))], t0:now, l:ffR(420, 760), fl:y + 14 }); }
const FF_GOLD = ['#fff8b0', '#ffd23a', '#ffffff'], FF_RED = ['#ff8a7a', '#e84537', '#ffffff'], FF_BLUE = ['#a8d8ff', '#ffffff', '#59a8ff'];
const FF_CP = { y:'#f2c14e', Y:'#fff3a0', o:'#c98f2c', k:'#3f2631' };
// 打倒怪掉的錢，圖都是新畫的（外框兩格，haSpr 自動加）：小金幣、一小疊硬幣、一疊小鈔票、一袋錢
const FF_MONEY = {
  coin:[['.yyy.', 'yYyyo', 'yYyyo', 'yyyyo', '.ooo.'], FF_CP],
  pile:[['.YYYYY........', 'yYYYYYy.......', 'ooooooo.......', 'yYYYYyykYYYYY.', 'oooooookYYYYYy', 'yYYYYyykoooooo', 'oooooookyYYYyy', 'yYYYYyykoooooo', 'oooooookyYYYyy', '.oooooo.ooooo.'], FF_CP],
  bill:[['.gGGGGccGGGGg.', 'gGGGGGccGGGGGg', 'gGgGGGccGGGgGg', 'gGGGGGccGGGGGg', 'ggggggccgggggg', 'wwwwwwCCwwwwww', 'ddddddCCdddddd', 'wwwwwwCCwwwwww', 'ddddddCCdddddd'], { g:'#5fa05a', G:'#93cf7c', d:'#3f7a4a', w:'#d8efc0', c:'#f6e3b0', C:'#d8b878' }],
  bag:[['...b.bbb.b...', '...bBbBbBb...', '....BBBBb....', '....rrrRR....', '...bBBBBBb...', '..bLBBBBBBb..', '.bLBBBBBBBBd.', '.LBBByyyBBBd.', 'bLBByYyyoBBdd', 'bBBByYyyoBBdd', 'bBBByyyooBBdd', 'bBBBBoooBBBdd', '.bBBBBBBBBdd.', '..ddddddddd..'], { b:'#a8733f', B:'#c9935a', L:'#e8bd84', d:'#7f5230', r:'#e0574a', R:'#b23c38', y:'#f2c14e', Y:'#fff3a0', o:'#c98f2c' }] };
const ffCoinImg = (k = 'coin') => haSpr('ff_' + k, ...FF_MONEY[k]);
// 照金額掉什麼（方絢 12/22）：[不超過多少, 掉什麼]。要調門檻改這裡就好；金額＝這隻一共掉的錢（他和事務所分之前）
const FF_TIER = [[25, ['coin']], [75, ['coin', 'coin']], [100, ['coin', 'coin', 'coin']], [500, ['pile']], [999, ['bill']], [2999, ['bag']], [9999, ['bag', 'bag']], [Infinity, ['bag', 'bag', 'bag']]];
// 各種的動法：彈多高、落地再彈多高、在空中轉不轉、落地揚幾粒塵、飛進他身上噴幾粒金光、併排時隔多寬
const FF_MOVE = { coin:{ h:16, b:3, spin:1, dust:0, gl:2, w:11 }, pile:{ h:15, b:2.5, dust:3, gl:5, w:17 }, bill:{ h:20, b:1.5, sway:1, dust:2, gl:6, w:17 }, bag:{ h:13, b:2, dust:8, gl:9, w:17, spill:3 } };
function ffMoney(x, y, g, t, d){   // 往他的另一邊散開，不會被他擋住
  if (!(g > 0) || !ffBits() || offline) return; const fast = (S.speed || 1) >= 3 && !gateLive() && !defLive() && !DGN.on && !(typeof VRAID !== 'undefined' && VRAID) /* 打守門、坑洞、攻村本來就照 1 倍跑 */, L = FF_TIER.find(q => g <= q[0])[1]; let n = 0;
  const put = (k, x1, t0, wait) => { if (FGT.C.length < 24) FGT.C.push({ k, x, y, x1, h:FF_MOVE[k].h + ffR(-2, 3), t0, hold:(fast ? 90 : k === 'coin' ? 260 : 480) + wait }); };
  L.forEach((k, i) => { const M = FF_MOVE[k]; put(k, x + d * (i * M.w + (k === 'coin' ? -5 : 4)) + ffR(-1, 1), t + i * (k === 'coin' ? 35 : 90), i * 60); if (M.spill && !i) n = M.spill; });
  for (let i = 0; i < n; i++) put('coin', x + d * ((L.length - .4) * FF_MOVE.bag.w + i * 9) + ffR(-1, 1), t + 130 + i * 45, i * 50 - 60);   // 袋口滾出幾枚
}
function ffShake(a, now){ if (ffBits() && (!FGT.sh || a >= FGT.sh.a * .7)) FGT.sh = { a, t:now }; }
function ffShakeX(now){ const s = FGT.sh; if (!s || V.look || V.pan != null || (typeof DEV !== 'undefined' && DEV)) return 0; const k = s.a - (now - s.t) / 95; if (k <= 0) { FGT.sh = null; return 0; } return Math.sin((now - s.t) / 17 + 1.2) * k * .7; }   // 只左右晃（上下晃，地圖最下面那條接縫會露出來）

// ---------- 每一次交手登記一次，時間到了放火花、塵土、金幣 ----------
const ffUp = m => ({ up:m.mimic ? 0 : m.roam ? MFLY.has(zoneMon(m.z) + 'e') ? 7 : 0 : m.gate ? MFLY.has(lvType(m.z, topI(m.z))) ? 7 : 0 : m.z != null ? ffFly(m.z, m.ph) : MFLY.has(m.type) ? 7 : 0, amb:m.amb ? 1 : 0 });   // 會飛的、放大的：火花高一點（登記時就記好，打倒的那隻馬上會換成新的）
function ffReg(fx, now){
  const tm = fxTm(fx), end = fxEnd(fx), hs = fx.hits || [{ el:1 }], E = { fx, hit:[], took:[], gh:[], n:0, k:0 }, tg = fx.tg || {};   // 沒有逐下資料的演出：照原本 0.3 秒打中、0.72 秒還手
  hs.forEach((x, i) => E.hit.push({ t:fx.t + (fx.hits ? tm[i] : 300), m:x.m || tg, ...ffUp(x.aoe && fx.ghosts ? fx.ghosts.find(g => g.x === x.p[0] && g.y === x.p[1]) || x.m || tg : !x.aoe && fx.ghost && fx.seg && fx.seg[0] && fx.seg[0].dead ? fx.ghost : x.m || tg), rx:x.p ? x.p[0] : tg.x, x:(x.p ? x.p[0] : tg.x) + (x.aoe && x.m && x.m.mo || 0), y:x.p ? x.p[1] : tg.y, crit:!!x.crit, thk:!!x.thk, miss:!!x.miss, aoe:!!x.aoe }));
  if (fx.took && fx.took.length) { const A = (fx.mis ? (SCN && SCN.mobs) || [] : mons).filter(m => m.atkT === fx.t && m !== tg); if (tg.atkT === fx.t || !A.length) A.unshift(tg);
    fx.took.forEach((x, j) => E.took.push({ t:fx.t + fxTook(fx) + j * HIT_GAP, m:A[j % A.length], x })); }
  else if (!fx.hits && fx.hurt && !fx.kill) E.took.push({ t:fx.t + TOOK_AT, m:tg, x:{} });
  if (fx.kill && !fx.mis) [fx.ghost, ...(fx.ghosts || [])].forEach(g => { if (!g) return; const a = E.hit.filter(q => q.aoe && q.rx === g.x && q.y === g.y), mine = a.length ? a : E.hit.filter(q => !q.aoe); E.gh.push(Object.assign({ hs:mine, t:mine.length ? mine[mine.length - 1].t : fx.t + end }, g, { x:g.x + (g.mo || 0) })); });
  E.dt = fx.kill ? (fx.seg && fx.seg[0] ? !!fx.seg[0].dead : true) : false;   // 正在打的那隻有沒有倒（範圍技能掃死旁邊的不算）
  E.die = fx.kill ? (E.hit.filter(q => !q.aoe).pop() || { t:fx.t + end }).t : 0;
  E.left = H().x < (tg.x ?? 0); FGT.L.push(E); if (FGT.L.length > 6) FGT.L.shift();
  const h = H(); if (!fx.mis && fx.hits && h.act === 'hunt' && !RANGED(h) && (!tg.elite || tg.roam)) {   // 衝上去：這隻的第一下
    const e = FGT.eng; if (h.target === tg) { if (!e || e.m !== tg) FGT.eng = { m:tg, t:fx.t }; } else if (!h.target && fx.kill) FGT.eng = { m:null, t:e && e.m === tg ? e.t : fx.t, x:h.tx, miss:e && e.m === tg ? e.miss : null }; }
}
const ffBossG = h => SCN && SCN.t === 'boss' && h.mission ? earnG(h.mission.reward || 0) : 0;
function ffTick(now){   // 每畫一格叫一次（map.js drawMap 開頭）
  if (FGT.h) ffRest(); const h = S && H(); if (!h || offline) { FGT.L.length = FGT.P.length = FGT.C.length = 0; return; }
  if (HFX && HFX !== FGT.last) { FGT.last = HFX; if (now - HFX.t < 400) ffReg(HFX, now); }
  if (typeof VRAID !== 'undefined' && VRAID) { FGT.L.length = 0; FGT.off = 0; FGT.eng = null; FGT.at = now; FGT.P = FGT.P.filter(p => now - p.t0 < p.l); return; }   // §I4-7 攻村：姿勢、火花、掉錢由 raid.js 照它的時間表叫，這裡只收掉演完的
  if (heroMap(h) === 'vil' && !heroHidden(h) && arFight(h)) { FGT.L.length = FGT.C.length = 0; FGT.off = 0; FGT.eng = null; FGT.at = now; FGT.P = FGT.P.filter(p => now - p.t0 < p.l); return; }   // §D1-5-2 鬥技場、特訓：火花由 arenafx.js 放
  if (heroHidden(h) || heroMap(h) === 'vil') { FGT.L.length = FGT.P.length = FGT.C.length = 0; FGT.off = 0; FGT.eng = null; FGT.at = now; return; }
  const late = now - FGT.at > 400; FGT.at = now; if (late) FGT.P.length = FGT.C.length = 0;   // 切走再回來：過去的不補放
  FGT.L = FGT.L.filter(E => now - E.fx.t < 5200);
  FGT.L.forEach(E => { const fx = E.fx, d = E.left ? 1 : -1, K = fx.tg && (fx.tg.gate || fx.tg.hd) ? GATE_K : 1;
    while (E.n < E.hit.length && now >= E.hit[E.n].t) { const q = E.hit[E.n++]; if (late || q.miss) continue; const K2 = q.amb ? 2 : K, x = q.x - d * 4 * K2, y = q.y + 4 - (8 + q.up) * K2;
      if (q.thk) { ffChip(x, y, q.crit ? 9 : 6, d, now); continue; }   // §C3-難 厚皮擋住：噴石屑，不噴金色火花、畫面不晃
      ffSpark(x, y, q.crit ? 9 : 4, FF_GOLD, now); if (q.crit) ffShake(2, now); }
    while (E.k < E.took.length && now >= E.took[E.k].t) { const q = E.took[E.k++].x; if (late || q.eva) continue; const X = h.x + FGT.off, bl = q.blk || q.imm;
      ffSpark(X + d * 6, h.y - 9, q.crit ? 8 : 4, bl ? FF_BLUE : FF_RED, now); if (!bl) ffShake(q.crit ? 3 : 1.2, now); }
    if (E.gh.length) E.gh.forEach(g => { if (g.done || now < g.t + 80) return; g.done = 1; if (late) return; ffDust(g.x + d * 6, g.y + 4, 7, now); ffMoney(g.x + d * 4, g.y + 4, g.g, now, d); });
    if (E.dt && (!E.gh.length || fx.tg.gate || fx.tg.elite) && !E.dd && now >= E.die + (fx.hits ? 80 : 380)) { E.dd = 1; if (late || fx.tg.x == null) return; const big = fx.tg.gate || fx.tg.elite;   // 守門、精英、委託裡的怪（小怪掉 fx.mg 那份錢；魔王掉的是那件委託的報酬）
      ffDust(fx.tg.x + d * 6, fx.tg.y + 4, big ? 16 : 7, now, big ? 1.5 : 1); if (big) ffShake(4, now); ffMoney(fx.tg.x, fx.tg.y + 4, fx.mis ? fx.mg || ffBossG(h) : fx.tg.g, now + (fx.tg.gate || fx.tg.roam || fx.mis && !fx.mg ? 700 : 0), d); } });
  FGT.P = FGT.P.filter(p => now - p.t0 < p.l);
}

// ---------- 怪的姿勢 ----------
const ffPounce = (a, d) => a < -140 || a > 170 ? 0 : -d * (a < -60 ? -2 * ffK(a + 140, 80) : a < 0 ? -2 + 10 * ffK(a + 60, 60) : 8 * (1 - ffK(a, 170)));   // 怪還手：縮一下 → 撲過來 → 退回去（a：離撞到那一刻幾毫秒）
// 這隻怪現在該怎麼畫：{ kind, f, dx, lift }；沒在挨打、還手就回 null
function ffMon(m, now, left){ const d = left ? 1 : -1;
  for (let i = FGT.L.length - 1; i >= 0; i--) { const E = FGT.L[i]; if (E.dt && E.fx.tg === m && !m.elite && !m.gate) return null;   // 同一個記號已經換成新重生的那隻
    for (let j = E.took.length - 1; j >= 0; j--) { const q = E.took[j]; if (q.m !== m) continue; const a = now - q.t, bs = BOSSART.has(m.type); if (a < -140 || a > (bs ? 420 : 170)) continue;
      return { kind:bs && a > -60 ? 'attack' : bs && E.fx.bigHit ? 'glow' : 'idle', f:bs && a > 0 ? Math.floor(a / 110) % 4 : 0, dx:ffPounce(a, d) }; }   /* §C3：魔王出手停久一點，看得到大角頂、拳頭砸地 */
    const r = ffHitPose(E.hit.filter(q => q.m === m), now, d, ffBig(m)); if (r) return r; }
  return null; }
const ffBite = (m, now) => { for (let i = FGT.L.length - 1; i >= 0; i--) for (const q of FGT.L[i].took) if (q.m === m && now - q.t > -260 && now - q.t < 200) return now - q.t; return null; };   // §E2 寶箱怪：離咬到他還有（過了）幾毫秒；沒有要咬就 null
// §C3 魔王舉拳預告：1＝重擊正要砸下來（一直舉到砸到為止）、0＝還有一下普通攻擊沒打出來（先不舉）、null＝沒有排著的攻擊
function ffWind(m, now){ for (const E of FGT.L) for (const q of E.took) if (q.m === m && now < q.t - 60) return E.fx.bigHit ? 1 : 0; return null; }
// §C1-群-退 一般的怪被打到退 8 格、重擊 12 格，0.26 秒回原位（方絢 1/2「稍微擊退的效果」）；守門、精英、魔王、副本照舊 4／6 格。只是畫面往後退，真正的位置和出手的時間都不變
const ffBig = m => !(m.gate || m.elite || m.roam || m.boss || m.hd || m.amb || BOSSART.has(m.type));
function ffHitPose(hs, now, d, big){ const T = big ? 260 : 180; for (let j = hs.length - 1; j >= 0; j--) { const q = hs[j], a = now - q.t; if (a < 0 || a > T || q.miss) continue;
    const dx = d * (q.crit ? 6 : 4) * (big ? 2 : 1) * (1 - ffK(a, T)); return a < 150 ? { kind:'hurt', f:a < 85 ? 1 : 0, dx, hb:1 } : { kind:'idle', f:0, dx, hb:1 }; } return null; }
// 倒下：q＝最後一下打中後過了多久（毫秒）；演完回 null
function ffDeath(q, d, up = 0){ if (q > 600) return null;
  return { kind:q < 85 ? 'hurt' : 'idle', f:q < 85 ? 1 : 0, dx:d * (2 + 10 * ffOut2(ffK(q, 320))), lift:Math.sin(Math.PI * ffK(q, 280)) * 5 - up * ffOut2(ffK(q, 280)), sq:1 - .62 * ffOut2(ffK(q - 220, 260)), a:1 - ffK(q - 320, 270) }; }
// 委託裡被打倒的那隻（map.js drawScene）：找不到交手資料就回 undefined，照原本的畫
function ffKt(m, now, d){ for (let i = FGT.L.length - 1; i >= 0; i--) { const E = FGT.L[i]; if (!E.dt || E.fx.tg !== m) continue; const q = now - E.die; return q < 0 ? ffHitPose(E.hit.filter(x => x.m === m), now, d, ffBig(m)) || { kind:'idle', f:0, dx:0 } : ffDeath(q, d, /^z\d[a-d]$/.test(m.type || '') ? (MFLY.has(m.type) ? 7 : 0) : ffFly(SCN.z, m.ph)); } }
// 野外剛被打倒的（map.js drawMons 最後）
function ffGhosts(now, view){ FGT.L.forEach(E => E.gh.forEach(g => { if (!ZONES[g.z] || ZONES[g.z].map !== view) return; const d = E.left ? 1 : -1, q = now - g.t, r = q < 0 ? ffHitPose(g.hs, now, d, ffBig(g)) || { kind:'idle', f:Math.floor(now / 240 + g.ph) % 4, dx:0 } : ffDeath(q, d, ffFly(g.z, g.ph)); if (!r) return;
    const x = g.x + r.dx, y = g.y + 4; ctx.globalAlpha = r.a ?? 1; if (g.amb) { ctx.save(); ctx.translate(x, y); ctx.scale(2, 2); ctx.translate(-x, -y); }
    drawMonster(ctx, zoneMon(g.z), x, y, r.kind, r.f, false, E.left, g.ph, r.sq, r.lift); if (g.amb) ctx.restore(); ctx.globalAlpha = 1; })); }

// ---------- 他的動作 ----------
// 出手：往後縮一點 → 踏上去 → 收回來；被打：往後退、閃紅白；閃開：往後小跳
function ffHero(h, now, d){ const far = RANGED(h); for (let i = FGT.L.length - 1; i >= 0; i--) { const E = FGT.L[i]; if (now - E.fx.t > 2600) continue; const r = ffHeroPose(E.hit, E.took, now, d, far); if (r) return r; } return { ox:0, oy:0, tint:0 }; }
function ffHeroPose(hit, took, now, d, far){ const r = { ox:0, oy:0, tint:0 };   // hit、took：這幾下的時間；都沒碰上就回 null（攻村也用這個）
    for (const q of took) { const a = now - q.t, x = q.x; if (a < 0 || a > 190) continue;
      if (x.eva) { const k = ffK(a, 190); r.ox = -d * 5 * Math.sin(Math.PI * k); r.oy = -4 * Math.sin(Math.PI * k); }
      else { r.ox = -d * (x.blk || x.imm ? 1.5 : x.crit ? 6 : 4) * (1 - ffK(a, 190)); if (!x.blk && !x.imm) r.tint = a < 60 ? 1 : a < 150 ? 2 : 0; }
      return r; }
    for (const q of hit) { const a = now - q.t; if (a < -130 || a > 180) continue;
      r.ox = far ? (a > -40 && a < 120 ? -d * 2 * (1 - ffK(Math.abs(a), 120)) : 0) : d * (a < -50 ? -2 * ffK(a + 130, 80) : a < 0 ? -2 + 7 * ffK(a + 50, 50) : 5 * (1 - ffK(a, 180))); return r; }
  return null; }
const FF_TINT = new WeakMap();
function ffTint(c, h, cv){ if (!FGT.tint || (c !== ctx && c !== FGT.tg) || !S || h !== S.hero && h !== FGT.who /* 過招的對手也會閃白 */) return cv; let o = FF_TINT.get(cv); if (!o) FF_TINT.set(cv, o = {}); const k = FGT.tint; if (o[k]) return o[k];
  const n = o[k] = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; const g = n.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .7; g.fillStyle = k === 1 ? '#ffffff' : '#ff4a4a'; g.fillRect(0, 0, n.width, n.height); return n; }
// §D1-5-6 打倒一隻的最後一下還沒揮完：先不邁步（main.js simulate），不會一邊揮一邊滑走；加速時照倍數縮短
const ffSwing = h => { if (offline || h.act !== 'hunt' || !h.target || h.fl || h.pkf || RANGED(h) || !HFX || !HFX.hits || !HFX.hits.length || !HFX.kill || HFX.mis || HFX.rd) return false; const a = (performance.now() - HFX.t) * clamp(S.speed || 1, 1, 10); return a >= 0 && a < Math.min(1500, fxEnd(HFX) + 150); };
// 畫他之前：出手時往怪踏上去的那幾格加進去；畫完（ffRest）放回真正的位置
// §D1-5-6 走到怪面前那一格記下來（FGT.arr），main.js simulate 馬上出第一下（方絢 1/2：不再飛衝過去，正常走過去打）
function ffPlace(h, now){ const dt = Math.min(.1, (now - (FGT.pt || now)) / 1000), e = FGT.eng, o0 = FGT.off, rv = 110 * clamp(S.speed || 1, 1, 3) * dt; FGT.pt = now; FGT.cd = 0;
  const v = h.x - (FGT.hx ?? h.x); FGT.hx = h.x;
  const ok = h.act === 'hunt' && !(TA && TA.t >= 0) && !RANGED(h) && Math.abs(h.ty - h.y) < 3 && Math.abs(h.tx - h.x) < 170, D = h.tx - h.x;
  const run = ok && h.fighting && h.target && !h.target.gate && !(h.target.amb && h.target.amb.ph === 'run') && !(e && e.m === h.target);   // 選好下一隻、還沒打到：走過去
  const on = ok && e && (e.m ? h.target === e.m && h.fighting : !h.target && Math.abs(h.tx - e.x) < 1);   // 打到了：貼著怪站
  if (S.paused || ((!G_MUL || (TA && TA.t < 0)) && !(on && now - e.t < 400))) { FGT.h = h; FGT.x0 = h.x; h.x += FGT.off; return; }   // 暫停、跳問題、數字還在飄：站在原地不動（一下就打倒、接著演別的：先把衝過去那一步走完，不隔空打倒）
  if (on) { if (e.miss == null) { e.miss = D - FGT.off; if (Math.abs(e.miss) > 12) ffDust(h.x + FGT.off, h.y + 1, 6, now); }
    const k = ffOut2(ffK(now - e.t, 120)); FGT.off = D - e.miss * (1 - k); if (k < 1 && Math.abs(e.miss) > 12) ffLines(h, Math.sign(e.miss)); }
  else { FGT.eng = null; const o = FGT.off, sg = Math.sign(o); FGT.off -= sg * Math.min(Math.abs(o), v * sg > 0 ? Math.min(v * sg, rv) * .6 : v ? rv * .45 : rv);   // 沒在出手：踏出去的那幾格慢慢收回來；同方向就走慢一點等真正的位置跟上，反方向跑快一點，站著就自己走回去
    if (run && FGT.arrM !== h.target && (h.target.gp != null ? pkReach(h, h.target) : h.target.fresh && Math.abs(D) < 2)) FGT.arr = FGT.arrM = h.target; }   // §D1-5-6：走到打得到的地方，這一格記下來；一隻只記一次
  { const d = FGT.off - o0; FGT.cd = Math.abs(d) > 5 ? d * .85 : 0; }   // 一下子衝很遠：鏡頭跟著一起過去，他才不會衝出畫面
  FGT.h = h; FGT.x0 = h.x; h.x += FGT.off; }
function ffLines(h, s){ if (!ffBits()) return; const x = h.x + FGT.off; ctx.fillStyle = 'rgba(255,255,255,.6)'; [[-13, 14], [-8, 20], [-3, 12]].forEach(([y, w]) => ctx.fillRect(s > 0 ? x - 8 - w : x + 8, h.y + y, w, 1)); }   // 衝過去的速度線
function ffRest(){ if (FGT.h) FGT.h.x = FGT.x0; FGT.h = null; }

// ---------- 畫（世界座標） ----------
function ffPx(fn, c = ctx){ const t = c.getTransform(), p = Math.max(1, Math.round(t.a)); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; fn((x, y) => [Math.round(t.a * x + t.e), Math.round(t.d * y + t.f)], p); c.restore(); }   // c：別的畫面（副本）要用就傳自己的畫布
function ffDrawCoins(h, now, cx = ctx){ if (!FGT.C.length) return; const hx = h.x, hy = h.y - 9;   // 在他後面畫，飛到身上像收進口袋
  ffPx((at, p) => { FGT.C = FGT.C.filter(c => { const a = now - c.t0; if (a < 0) return true; const M = FF_MOVE[c.k], im = ffCoinImg(c.k), up = 420, dn = 130, fly = 260, w = im.width * p, hh = im.height * p; let x, y, sx = 1, sy = 1;
      if (a < up) { const k = a / up; x = c.x + (c.x1 - c.x) * k + (M.sway ? Math.sin(k * 9) * 2 * (1 - k) : 0); y = c.y - 8 * (1 - k) - Math.sin(Math.PI * k) * c.h; if (M.spin && Math.floor(a / 70) % 3 === 1) sx = .5; }   // 金幣在空中翻面、鈔票左右飄
      else if (a < up + c.hold) { if (!c.dn) { c.dn = 1; if (M.dust && a < up + 200) ffDust(c.x1, c.y, M.dust, now, .7); } const q = a - up; x = c.x1; y = c.y - Math.sin(Math.PI * ffK(q, dn)) * M.b; if (M.dust && q < 70) { sx = 1.12; sy = .86; } }   // 重的落地壓一下
      else { const k = (a - up - c.hold) / fly; if (k >= 1) { ffSpark(hx, hy, M.gl, FF_GOLD, now); return false; } x = c.x1 + (hx - c.x1) * k * k; y = c.y + (hy + 4 - c.y) * k * k - Math.sin(Math.PI * k) * 6; if (M.dust) sx = sy = 1 - .45 * k * k; }
      const [X, Y] = at(x, y), W = Math.round(w * sx), H1 = Math.round(hh * sy);
      cx.drawImage(im, Math.round(X - W / 2), Y - H1 + 2 * p, W, H1); return true; }); }, cx); }
function ffDrawBits(now, cx = ctx){ if (!FGT.P.length) return; ffPx((at, p) => { FGT.P.forEach(q => { const t = (now - q.t0) / 1000, a = 1 - (now - q.t0) / q.l; if (t < 0 || a <= 0) return; let y = q.y + q.vy * t + q.g * t * t; if (q.fl != null && y > q.fl) y = q.fl;
      const [X, Y] = at(q.x + q.vx * t, y); cx.globalAlpha = Math.min(1, a * 1.6); cx.fillStyle = q.c; cx.fillRect(X, Y, q.s * p, q.s * p); }); }, cx); }
// 數字：一出來大一點再縮回去、往上飄先快後慢；下一次交手開始了，上一次的數字還是飄完
const ffPop = a => a < 60 ? 1.35 : a < 120 ? 1.15 : 1, ffOld = now => FGT.L.filter(E => E.fx !== HFX && E.fx.hits && now - E.fx.t < 2600).map(E => E.fx);
