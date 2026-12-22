// 示範用，還沒放進遊戲（index.html 沒有載入它）：鬥技場（武鬥大會、決鬥、新秀挑戰、特訓）和紮營夜襲換成 §D1-5 那套打法。
// 方絢看過示範影片、說要做，才搬進 map.js、capnew.js、wild.js。只改畫面：輸贏、經驗、花的時間都照舊。
// 沒有真的傷害數值的地方不跳數字，也不掉錢（比賽、特訓、夜襲本來就沒有一隻一隻給錢）。
const AF = { last:{}, P:[], cv:null };
const AF_RD = 1200, AF_NR = 6;   // 一回合幾毫秒；幾回合退開一次再衝上去
// 第 r 回合的安排（固定的順序，不用亂數）：hit＝他打中的時間；took＝對手還手
function afRound(r, solo){ const q = ((r % AF_NR) + AF_NR) % AF_NR, hit = solo ? [{ t:300, crit:q % 3 === 2 }] : q === 1 ? [{ t:300 }, { t:470 }] : [{ t:300, crit:q === 3 }];
  if (solo && q % 2) hit.push({ t:470 }); return { hit, took:solo ? [] : q === 5 ? [] : q === 0 ? [{ t:860, x:{} }] : q === 2 ? [{ t:860, x:{ eva:1 } }] : q === 4 ? [{ t:860, x:{ blk:1 } }] : [{ t:900, x:q === 3 ? {} : { eva:1 } }] }; }
// c＝開打後幾毫秒；回傳這一刻前後兩回合的打擊，時間都換成同一條軸；stop 之後的不算
function afList(c, P, solo, stop = 1e12){ const r0 = Math.floor(c / P), hit = [], took = []; for (let r = Math.max(0, r0 - 1); r <= r0 + 1; r++) { const R = afRound(r, solo), b = r * P, f = q => ({ ...q, t:q.t + b }); hit.push(...R.hit.map((q, i) => ({ ...f(q), i }))); took.push(...R.took.map(f)); } return { hit:hit.filter(q => q.t < stop), took:took.filter(q => q.t < stop) }; }
// 站的位置：每 AF_NR 回合的開頭從後面衝上去，最後一回合打完兩個人各退開。回傳 0（貼著打）～1（退到後面）
function afGap(c, P, stop = 1e12){ if (c < 0) return 1; const L = P * AF_NR, q = c % L; if (q < 170) return 1; if (q < 290) return 1 - ffOut2((q - 170) / 120); return q > L - 420 && c < stop ? ffOut2(ffK(q - (L - 420), 300)) : 0; }
const afPose = (h, hit, c) => { const wp = EQ_WP[h.cls] || 'sword', FR = { sword:[0, 1, 2, 3, 4], bow:[1, 2, 3], staff:[1, 2, 3], dagger:[0, 1] }; let p = null; hit.forEach(x => { const a = c - x.t + 130, A = wp === 'dagger' && x.i % 2 ? [2, 3] : FR[wp]; if (a >= 0 && a < 300) p = ['attack', A[Math.min(A.length - 1, Math.floor(a / HIT_GAP * A.length))]]; }); return p; };
function afArc(g, x, y, k, d){ if (k < 0 || k >= 1) return; g.strokeStyle = `rgba(255,255,255,${1 - k * .7})`; g.lineWidth = 1.6; g.beginPath(); if (d > 0) g.arc(x + 10, y - 8, 9, -1.3, -1.3 + 2.4 * Math.min(1, k * 1.6)); else g.arc(x - 10, y - 8, 9, Math.PI + 1.3, Math.PI + 1.3 - 2.4 * Math.min(1, k * 1.6), true); g.stroke(); }
function afShot(g, h, x0, y0, x1, y1, k){ if (k < 0 || k >= 1) return; const X = Math.round(x0 + (x1 - x0) * k), Y = Math.round(y0 + (y1 - y0) * k), s = x1 > x0 ? 1 : -1;
  if (!h || h.cls === 'archer') { g.fillStyle = '#bd6c4a'; g.fillRect(s > 0 ? X - 5 : X + 1, Y, 5, 1); g.fillStyle = '#e6ecf5'; g.fillRect(X, Y - 1, 1, 3); return; }
  g.fillStyle = h.br === 'ice' ? '#bfe8ff' : h.br === 'priest' ? '#fff3a0' : h.br === 'fire' ? '#ffb060' : '#d8b0ff'; g.globalAlpha = .45; g.fillRect(X - 2, Y - 2, 5, 5); g.globalAlpha = 1; g.fillRect(X - 1, Y - 1, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(X, Y, 1, 1); }
// 他：出手往前踏、刀光；被打中閃紅後退；閃開往後小跳
function afHero(g, h, x0, y0, L, c, tx, now, o = {}){ const far = RANGED(h), q = ffHeroPose(L.hit, L.took, c, 1, far) || { ox:0, oy:0, tint:0 }, x = Math.round(x0 + q.ox), y = Math.round(y0 + q.oy);
  if (!o.noSh) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y0 + 1, 8, 2.6, 0, 0, 7); g.fill(); }
  FGT.tint = q.tint; try { AF.g = g; drawSprite(g, h, x, y, false, now, Object.assign({ moving:false, left:false, noEmo:true, armed:true, pose:afPose(h, L.hit, c) }, o)); } finally { AF.g = null; FGT.tint = 0; }
  L.hit.forEach(b => far ? afShot(g, h, x + 10, y - 9, tx, y0 - 8, (c - b.t + 110) / 110) : afArc(g, x, y, (c - b.t + 60) / 200, 1)); return x; }
{ const t0 = ffTint; ffTint = function(c, h, cv){ if (AF.g !== c || c === ctx || !FGT.tint) return t0.apply(this, arguments); const n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; const g = n.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .7; g.fillStyle = FGT.tint === 1 ? '#ffffff' : '#ff4a4a'; g.fillRect(0, 0, n.width, n.height); return n; }; }   // 小格畫面也要閃紅
// 對手（路人小人）：閃白後退；先縮再撲過來；射箭的站著放箭。x 是他站的位置
function afFoeX(L, c, far){ let dx = 0, tint = null; const p = ffHitPose(L.hit, c, 1); if (p) { dx = p.dx; if (p.kind === 'hurt' && p.f) tint = 'white'; } else { const a = L.took.map(q => c - q.t).find(a => a > -140 && a < 170); if (a != null) dx = far ? (a > -40 && a < 120 ? 2 : 0) : ffPounce(a, 1); } return { dx, tint }; }
function afFoe(g, n, x, y, L, c, hx){ const far = n === 'foe_archer', q = afFoeX(L, c, far), cc = q.tint ? tintRoom(n, q.tint) : rideCanvas(n, 'room'); if (!cc) return; const X = Math.round(x + q.dx);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(X, y, 5, 1.6, 0, 0, 7); g.fill(); g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(cc, -Math.floor(cc.width / 2), Math.round(y) - cc.height); g.restore();
  L.took.forEach(b => far ? afShot(g, null, x - 8, y - 9, hx + 4, y - 9, (c - b.t + 130) / 130) : afArc(g, X, y, (c - b.t + 60) / 200, -1)); }
// 火花、塵土、晃：每一下打到的那一刻放一次。key 換了（換場）就重新算
function afFx(key, L, c, hx, fx, y, now, o = {}){ const a = AF.last[key]; AF.last[key] = c; if (a == null || c < a || c - a > 400) return; const X = t => t > a && t <= c;
  L.hit.forEach(q => { if (!X(q.t)) return; ffSpark(fx - 4, y - 9, q.crit ? 9 : 4, o.straw ? ['#eac46e', '#fff0a8', '#c99a4a'] : FF_GOLD, now); if (o.straw) ffDust(fx, y - 8, q.crit ? 6 : 3, now, .7); if (q.crit) ffShake(2, now); SFX(q.crit ? 'hit_crit' : sfxHitN(H()), { r:sfxR(), gap:30 }); });
  L.took.forEach(q => { if (!X(q.t)) return; if (q.x.eva) { SFX('miss', { r:1.1, gap:30 }); return; } ffSpark(hx + 6, y - 9, 4, q.x.blk ? FF_BLUE : FF_RED, now); if (!q.x.blk) ffShake(1.2, now); SFX(q.x.blk ? 'ui_pick' : 'hurt', { r:q.x.blk ? .8 : sfxR(), gap:30 }); });
  const L6 = (o.P || AF_RD) * AF_NR; if (!o.solo && Math.floor((a - 180) / L6) !== Math.floor((c - 180) / L6)) ffDust(hx - 14, y + 1, 6, now); }

// ---------- 村子的鬥技場：決鬥、新秀挑戰、特訓、帶新人 ----------
const afOn = h => { const am = arenaMode(h); return am && am.fight && am.kind !== 'smith' ? am : null; };
const afVil = (h, now, am) => { const solo = am.kind === 'train' || am.kind === 'coach', vs = am.kind === 'train' && S.lz && S.lz.vs && lzAt(h, 'train'), P = solo && !vs ? 1000 : AF_RD; if (AF.k !== am.kind) { AF.k = am.kind; AF.t0 = now; } const c = now - AF.t0, L = afList(c, P, solo && !vs), g = RANGED(h) ? 0 : solo && !vs ? 0 : afGap(c, P); return { c, L, g, P, solo:solo && !vs, off:RANGED(h) ? 0 : solo && !vs ? 2 : 12 - 16 * g, foe:RANGED(h) ? 44 : solo && !vs ? 26 : 36 + 8 * g }; };
{ const f0 = drawSprite; drawSprite = function(c, p, x, y, lie, now, o){   // 示範：把原本的踏步揮砍換成新的
    if (c === ctx && p === H() && o && o.atkT != null && !AF.in) { const am = afOn(p); if (am) { AF.in = 1; try { const A = afVil(p, now, am), X = V.x + A.off; if (A.g > 0 && A.g < 1 && A.c % (A.P * AF_NR) < 400) ffLines({ x:X, y }, 1); afHero(ctx, p, X, y, A.L, A.c, V.x + A.foe, now, { expr:'serious', noSh:1 }); afFx('vil', A.L, A.c, X, V.x + A.foe, y, now, { straw:A.solo, solo:A.solo, P:A.P }); } finally { AF.in = 0; } return; } }
    return f0.apply(this, arguments); }; }
// 他整個人（光圈、名字）一起往前，鏡頭不動（map.js afPos）
window.AF_DX = h => { const am = afOn(h); return am ? afVil(h, performance.now(), am).off : 0; };
arenaFoe = function(now, n, x, y){ const h = H(), am = afOn(h); if (!am) return; const A = afVil(h, now, am); afFoe(ctx, n, V.x + A.foe, y, A.L, A.c, V.x + A.off); };
arenaStar = () => {};
{ const a0 = arenaShow; arenaShow = function(now, kind){ const h = H(), am = arenaMode(h); if (!am || !['train', 'coach'].includes(kind) || (S.lz && S.lz.vs && lzAt(h, 'train'))) return a0.apply(this, arguments);
    const A = afVil(h, now, am), hx = V.x, y = V_WALK, cx = hx + 18, F = V_ROAD_B + 14, q = A.L.hit.filter(q => A.c >= q.t && A.c < q.t + 520).pop(), a = q ? A.c - q.t : 1e9;   // 稻草人：打中往後倒、晃回來兩下
    const tilt = q ? (q.crit ? 20 : 13) * Math.cos(a / 520 * Math.PI * 2.5) * (1 - a / 520) : 0, white = a < 60, dv = white ? tintRoom('dummy', 'white') : rideCanvas('dummy', 'room'), dx = hx + A.foe;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(dx, y + 1, 7, 2, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(dx, y + 1); ctx.rotate(tilt * Math.PI / 180); ctx.drawImage(dv, -Math.floor(dv.width / 2), -dv.height); ctx.restore();
    if (kind === 'coach') { [44, 58, 72].forEach((d, i) => { const x = hx + d, sw = Math.floor(now / 500 + i) % 2; rPerson('cw' + (i + 1), x, y + 4, true, null, sw); pR2(x - 7, y - 13 - sw * 2, 2, 8, '#d6aa6e'); pR2(x - 7, y - 5 - sw * 2, 2, 2, '#763b36'); }); arenaCrowd(now, cx, [[F, [-30, 40, 54]]]); return; }
    const kx = hx + 52; rPerson('coach', kx, y - 2, true, null, a < 160 && q.crit ? 2 : 0); if (Math.floor(now / 2000) % 2 === 0) pxSay(kx, y - 24, '好！'); arenaCrowd(now, cx, [[F, [-38, -24, 46]]]); }; }
// 火花在村子裡不要被清掉（攻村那條也是這樣放行）
{ const t0 = ffTick; ffTick = function(now){ const h = S && H(), keep = h && (afOn(h) || (typeof RAID !== 'undefined' && RAID)), P = FGT.P; const r = t0.apply(this, arguments); if (keep) FGT.P = P.filter(p => now - p.t0 < p.l); return r; }; }

// ---------- 王都大競技場那格（武鬥大會、大競技場特訓） ----------
{ const a0 = CN_ROOM.arena; CN_ROOM.arena = function(g, t, now, A){ const M = A.mm, h = H(), out = M && M.no; if (out) return a0.apply(this, arguments);
    const over = A.ti - 2300, T0 = 900, c = t - T0, P = AF_RD, end = M ? over - T0 : 1e12, L = afList(c, P, false, end - 200), win = M && M.win, S0 = FGT.P, sh0 = FGT.sh;
    if (M) (win ? L.hit.push({ t:end, crit:1, i:0 }) : L.took.push({ t:end, x:{ crit:1 } }));   // 最後那一下：照早就算好的輸贏
    // 背景、觀眾照原本的畫，只把兩個人拿掉
    a0.call(this, g, t, now, Object.assign({}, A, { hideF:1 }));
    if (AF.pA !== A) { AF.pA = A; AF.pP = []; AF.pS = null; AF.last.pan = null; } FGT.P = AF.pP; FGT.sh = AF.pS;
    try { const w = cbK(t, 0, 900), gap = RANGED(h) ? 1 : c < 0 ? 1 : c > end - 500 ? 0 : afGap(c, P, end), y = 92, fx = 104 - 4 * (1 - gap) + 4 * gap, hx0 = t < 900 ? 20 + 46 * w : RANGED(h) ? 62 : 79 - 14 * gap, q = c - end, foe = A.foe || 'foe_viking', done = M && q >= 0;
      afFx('pan', L, c, hx0, fx, y, now, { P }); if (M && q >= 0 && !A.dst) { A.dst = 1; ffDust(win ? fx + 14 : hx0 - 12, y + 1, 14, now, 1.4); ffShake(3, now); }
      const sx = (() => { const s = FGT.sh; if (!s) return 0; const k = s.a - (now - s.t) / 95; return k <= 0 ? 0 : Math.sin((now - s.t) / 17 + 1.2) * k * .7; })(); g.save(); g.translate(Math.round(sx), 0);
      const fall = (d, draw, x) => { const k = ffK(q, 380), X = x + d * 16 * ffOut2(k), Y = y + 2 - Math.sin(Math.PI * k) * 9; g.save(); g.translate(X, Y); g.rotate(d * Math.PI / 2 * ffOut2(k)); draw(); g.restore(); };   // 被打飛：彈起來、倒在沙地上
      if (done && win) fall(1, () => cP(g, foe, 0, 0, true), fx); else afFoe(g, foe, fx, y - (done ? cHop(now, 2) * 2 : 0), done ? { hit:[], took:L.took } : L, c, hx0);
      if (done && !win) fall(-1, () => cS(g, h, 0, 0, now, { expr:'sad' }), hx0); else if (done && q > 420) cS(g, h, hx0, y - cHop(now, 1) * 2, now, { expr:'happy' });
      else if (t < 900) cS(g, h, hx0, y, now, { moving:true, expr:'serious' }); else { if (gap > 0 && gap < 1 && c % (P * AF_NR) < 400) { g.fillStyle = 'rgba(255,255,255,.7)'; [[-13, 14], [-8, 20], [-3, 12]].forEach(([b, n]) => g.fillRect(hx0 - 8 - n, y + b, n, 1)); } afHero(g, h, hx0, y, L, c, fx, now, { expr:'serious' }); }
      ffDrawBits(now, g); g.restore(); AF.pP = FGT.P.filter(p => now - p.t0 < p.l); AF.pS = FGT.sh; } finally { FGT.P = S0; FGT.sh = sh0; } }; }

// ---------- 紮營夜襲 ----------
const AF_RL = 7600;   // 演多久（原本 5 秒）
{ const d0 = drawCamp; drawCamp = function(now){ if (!RAID) return d0.apply(this, arguments); const h = H(), R = RAID, a = now - R.t; if (a > AF_RL) { RAID = null; return; }
    const m0 = drawMonster; RAID = { t:now, k:R.k }; drawMonster = () => {}; try { d0.apply(this, arguments); } finally { drawMonster = m0; RAID = R; }   // 帳篷、營火照原本的
    const far = RANGED(h), x = h.campX, y = Math.round(h.campY + 2), T1 = 2500, win = R.win, end = win ? 2500 : 1800;   // T1：開打
    const c = a - T1, base = win ? { hit:[{ t:300, i:0 }, { t:1300, i:0 }, { t:1470, i:1 }, { t:end, crit:1, i:0 }], took:[{ t:850, x:{} }, { t:2000, x:{ eva:1 } }] } : { hit:[{ t:300, i:0 }], took:[{ t:850, x:{} }, { t:end, x:{ crit:1 } }] };
    const mx0 = x + 128, tent = x + 64, h0x = afRaidX(h, a, R);   // 他從帳篷裡鑽出來 → 衝上去
    const mx = a < 2200 ? x + 210 - 82 * (a / 2200) : mx0, hx = h0x, q = c - end;
    afFx('raid', base, c, hx ?? tent, mx0, y, now, { solo:1 }); if (!far && c > 180 && AF.rd !== R) { AF.rd = R; ffDust(tent + 16, y + 1, 6, now); }
    // 怪：走過來 → 挨打、撲 → 倒下（跟野外一樣壓扁淡掉）；他輸了：牠留在原地
    const up = 0, dead = win && q >= 0, p = dead ? ffDeath(q, 1, up) : ffHitPose(base.hit, c, 1), at = base.took.map(b => c - b.t).find(v => v > -140 && v < 170), dx = p ? p.dx : at != null ? ffPounce(at, 1) : 0;
    if (dead && q > 80 && !R.dst) { R.dst = 1; ffDust(mx0 + 6, y, 7, now); SFX('poof', { r:1 }); }
    if (!dead || p) { ctx.save(); ctx.globalAlpha = p && p.a != null ? p.a : 1; drawMonster(ctx, R.k, Math.round(mx + dx), y, p ? p.kind : a < 2200 ? 'walk' : 'idle', p ? p.f : Math.floor(now / 150) % 4, false, true, 0, p && p.sq, p && p.lift); ctx.restore(); }
    if (hx == null) { if (a > 700) emoAt('驚訝', tent, y - 26, now); return; }   // 帳篷上先冒「！」
    if (!win && q >= 0) { const k = ffK(q, 380), X = hx, Y = y - Math.sin(Math.PI * k) * 8; FGT.tint = q < 60 ? 1 : q < 160 ? 2 : 0; if (k >= 1 && !R.dst) { R.dst = 1; ffDust(X, y + 1, 10, now); } ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(X, y + 1, 8, 2.6, 0, 0, 7); ctx.fill(); try { AF.in = 1; drawSprite(ctx, h, Math.round(X), Math.round(Y), false, now, { moving:false, left:false, noEmo:true, crouch:k >= 1, expr:'sad' }); } finally { FGT.tint = 0; AF.in = 0; } return; }   // 被打退，撐著坐在地上
    const run = !far && c > 180 && c < 300; if (run) ffLines({ x:hx, y }, 1); ctx.save(); ctx.globalAlpha = ffK(a - 1300, 200); AF.in = 1; afHero(ctx, h, hx, y, base, c, mx0, now, { expr:win && q > 500 ? 'happy' : 'serious', moving:a < 1750 }); AF.in = 0; ctx.restore(); }; }
// 他的位置：從帳篷出來、衝上去、被打退；光圈和名字跟著走，還沒出來時不畫他
const afRaidX = (h, a, R) => { const far = RANGED(h), x = h.campX, tent = x + 64, hx1 = far ? x + 92 : x + 110, c = a - 2500; if (a < 1300) return null; const out = ffK(a - 1300, 450), dash = far ? ffK(a - 1750, 350) : ffOut2(ffK(c - 180, 120)), q = c - 1800; return tent + (hx1 - tent) * (far ? dash : .35 * out + .65 * dash) - (!R.win && q > 0 ? 18 * ffOut2(ffK(q, 380)) : 0); };
{ const p0 = ffPlace, r0 = ffRest, s0 = drawSprite; let al = null;
  ffPlace = function(h, now){ if (!RAID || h.act !== 'camp') return p0.apply(this, arguments); const X = afRaidX(h, now - RAID.t, RAID); FGT.h = h; FGT.x0 = h.x; FGT.y0 = h.y; if (X == null) { al = h.alpha; h.alpha = 0; } else { h.x = X; h.y = h.campY + 2; } };
  ffRest = function(){ if (FGT.h && FGT.y0 != null) { FGT.h.y = FGT.y0; FGT.y0 = null; } if (al != null) { H().alpha = al; al = null; } return r0.apply(this, arguments); };
  drawSprite = function(c, p, x, y, lie, now, o){ if (c === ctx && p === H() && RAID && !AF.in && p.act === 'camp') return; return s0.apply(this, arguments); }; }
// 鏡頭：夜襲時移到帳篷右邊，怪走過來、他衝出去都看得到
{ const w0 = worldCam; worldCam = function(h){ const r = w0.apply(this, arguments); if (RAID && h === H() && h.act === 'camp' && h.campX != null && r) r[0] = h.campX + 72; return r; }; }
