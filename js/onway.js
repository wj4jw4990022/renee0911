// §I4-9-路　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · onway.js：小事發生在他真的走到的地方（方絢 12/24「打鐵結束 突然出現被強盜搶錢 不自然不順暢」→ 看過事件順序表選「可以，全部一起改」）
//   ① 被搶：只在他用走的回村子那段路上。強盜先躲在前面的草叢（草在晃、探頭）→ 他走到草叢前 → 跳出來。已經回到村子、騎馬坐車、沒看到他走過去：取消，不扣錢
//   ② 河邊約會：伴侶先在池塘邊等，他自己走過去，見到面才開始
//   ③ 村口送行：村民先在村口排好，他出門時走到那裡才開始
//   ④ 突發的事（撿錢包、被阿可騙、金獅來嗆、老勇者指點…）：他走出門、或前一段演完，先走一小段才會發生（rwGap，sim.js evOutNow 會問）
//   數值、機率都照 daily.js、data.js 原本的；演的內容也是原本的（daily.js、feel2.js、feel6.js），這裡只管「在哪裡、什麼時候開始」
'use strict';
const RW_K = ['robbed', 'date', 'sendoff'];
Object.assign(DLY_TO, { robbed:20.5, date:21, sendoff:9 });   // 最晚等到幾點
let RW_AFT = null, RW_BUSH = null, RW_T = 0, RW_GAP = { t:0, w:0, x:null };   // 只在記憶體裡
const rwP = k => { const P = S && S.dlyP; return P && P.k === k ? P : null; };

// ---------- 什麼時候開始：這三件不照時鐘，照他走到哪（每一格看一次） ----------
const rwTry0 = dlyTry;
dlyTry = function(P, h){ return P && RW_K.includes(P.k) ? false : rwTry0.apply(this, arguments); };
// 等不到就取消，不補寫、不扣錢；人已經走到了、只是你在看別的地方（P.arr）才照舊寫一行
{ const f0 = dlyFlush; dlyFlush = function(){ const P = S && S.dlyP; if (P && RW_K.includes(P.k) && !P.arr) { S.dlyP = null; return; } return f0.apply(this, arguments); }; }

// ① 被搶
const RW_NEAR = 24;   // 走到草叢前面幾格停下來
const rbWalk = h => h.act === 'home' && !h.hw && !h.dlv && !h.dlv2 && !gateHm(h) && !!h.leg && h.leg.mode === 'walk' && h.leg.toX <= GX + 1.5 && routeOf(h.x) === 0;   // 正用走的回村子，已經走到草原
function rbTick(h, P){
  if (heroMapRaw(h) === 'vil') { S.dlyP = null; return; }   // 已經回到村子（或根本沒出門）：今天沒碰上
  if (!rbWalk(h)) return;
  if (P.x == null) { const L = h.leg, low = layY(h.y) > 0, gx = low ? VINEX(0, 0) : h.x, x = Math.round(Math.min(ENTX() + 125, gx - 115));   // 還在下面幾層：從爬上來的地方算
    if (x < ENTX() + 50 || tfSeen(x, WY0 + 4)) return;   // 草叢要先在畫面外擺好，不在你眼前冒出來
    if (L.enc && L.encX != null && routeOf(L.encX) === 0 && Math.abs(L.encX - x) < 140) return;   // 那裡已經有旅人、商人或怪：不擠在一起
    P.x = x; return; }
  if (layY(h.y) !== 0 || h.x > P.x + RW_NEAR) return;
  if (h.x < P.x - 12 || !dlyWildOk(h, 1)) { if (h.x < P.x - 12) { RW_BUSH = { x:P.x }; S.dlyP = null; } return; }   // 走過去了還演不了（你在看別的地方）：這次沒事
  P.arr = 1; RW_BUSH = { x:P.x }; dlyStartW({ k:'robbed', D:DLYD.robbed, pre:P, p:0, fired:0 }, h); }
const rwBushC = () => akArt('rw_bush', 34, 17, r => { const g = '#3f8a3a', d = '#2a6a30', l = '#6cbf4a';
  r(12, 0, 9, 2, g); r(8, 2, 17, 3, g); r(3, 5, 27, 4, g); r(1, 9, 32, 5, g); r(0, 13, 34, 4, g); r(1, 14, 32, 3, d); r(5, 12, 6, 2, d); r(18, 11, 8, 2, d); r(27, 9, 4, 3, d);
  r(13, 1, 5, 1, l); r(9, 3, 4, 1, l); r(5, 6, 5, 2, l); r(16, 5, 4, 1, l); r(22, 7, 4, 1, l); r(3, 10, 3, 1, l); r(13, 9, 3, 1, l); });
const rwBy = () => WY0 - 2;   // 草叢長在路的後面，他和強盜從前面走過去
function rwBushDraw(now){ const P = rwP('robbed'), h = H(), x = P && P.x != null ? P.x : RW_BUSH && RW_BUSH.x; if (x == null) return;
  const sc = TS && TS.k === 'dly_robbed', y = rwBy(), d = h.x - x, wait = !!P && P.x != null && !sc && rbWalk(h) && d > 0 && d < 150, sh = wait && now % 1500 < 520 || sc && TS.p < 500, j = sh ? (Math.floor(now / 70) % 2 ? 1 : -1) : 0;
  if (wait) { const up = Math.round(9 * Math.min(1, Math.max(0, Math.sin((now % 3000) / 3000 * Math.PI * 2)) * 1.6)); if (up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 40, y - 60, 80, 48); ctx.clip(); [[-7, up], [8, up - 2]].forEach(([dx, u], i) => u > 0 && dlySp(DLY_P['band' + i], x + dx, y + 4 - u, now, { left:false, expr:'angry' })); ctx.restore(); } }   // 兩個頭輪流探出來看
  const c = rwBushC(); ctx.drawImage(c, Math.round(x - c.width / 2 + j), Math.round(y - c.height + 2));
  if (sh) for (let i = 0; i < 3; i++) { const k = ((now + i * 170) % 520) / 520; flA(1 - k, () => flPx(x - 12 + i * 11 + k * (i - 1) * 8, y - 17 - Math.sin(k * Math.PI) * 9, 2, 2, i % 2 ? '#6cbf4a' : '#3f8a3a')); } }
{ const t0 = drawThings; drawThings = function(now, view){ const f = () => { if (view === 'wild') try { rwBushDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }, out = TS && TS.k === 'dly_robbed' && TS.p > 330; if (out) f(); t0(now, view); if (!out) f(); }; }   // 跳出來之前草叢擋在強盜前面，跳出來之後在他們後面
{ const D = DLYD.robbed, m0 = D.mk, p0 = D.pose;
  D.where = h => heroMap(h) === 'vil' ? null : 'wild';
  D.mk = function(T, h){ m0(T, h); T.side = -1; T.bx = T.pre.x != null ? T.pre.x : T.x - RW_NEAR; };
  D.draw = function(T, p, now){ const P = T.pre || {}, s = T.side, y = T.y, j = dlyK(p, 0, 700), hop = Math.sin(j * Math.PI) * 14, st = P.win ? 5200 : 5600, q = dlyK(p, st, 8400), fx = 300 * q * q, run = q > 0, y0 = rwBy() + 1;
    const pos = d => tfLerp(T.bx + (d < 20 ? 7 : -7), T.x + s * d, j) - s * fx, yy = tfLerp(y0, y, j) - hop - (run ? Math.min(5, q * 40) : 0);   // 從草叢跳到路上；逃的時候往村子的反方向，從他後面跑過去
    if (!run) [16, 29].forEach((d, i) => f6Dust(T.x + s * d, y, p, 620 + i * 60, 6)); else [16, 29].forEach((d, i) => f6Dust(pos(d) - 6, y - 4, (p + i * 170) % 340, 0, 4, 1));
    const b0 = pos(16), b1 = pos(29); dlySp(DLY_P.band1, b1, yy, now, { left:false, moving:run, expr:'angry', atkT:!P.win && dlyIn(p, 2600, 3400) ? now - (p - 2600) : undefined });
    dlySp(DLY_P.band0, b0, yy, now, { left:false, moving:run, expr:'angry', crouch:P.win && dlyIn(p, 3200, 5200) });
    if (dlyIn(p, 700, 2600)) dlySay(T.x + s * 22, y - 34, '錢留下！');
    if (P.win && dlyIn(p, 4400, 6000)) dlySay(p < st ? T.x + s * 22 : b0, y - 34, '哇啊——快跑！');
    if (!P.win) { const k = dlyK(p, 3400, 4400); if (k > 0 && k < 1) dlyPurse(tfLerp(T.x + s * 4, b0, k), y - 12 + 9 * k - Math.sin(k * Math.PI) * 14); else if (k >= 1) dlyPurse(b0 + (run ? 3 : -2), yy - 3);
      for (let i = 0; i < 4; i++) { const c = dlyK(p, 3500 + i * 120, 4500 + i * 120); if (c > 0 && c < 1) dlyCoin(tfLerp(T.x + s * 4, b0, c) + i * 2 - 3, y - 14 - Math.sin(c * Math.PI) * (10 + i * 3)); }
      if (dlyIn(p, 5000, 6000)) dlySay(b0, y - 34, '嘿嘿，謝啦！'); } };
  D.pose = function(T, p, now){ const r = p0.apply(this, arguments); if (r && p > (T.pre && T.pre.win ? 6000 : 6400)) r.opt = Object.assign({}, r.opt, { left:false }); return r; }; }   // 強盜跑過去了，他轉頭看
// 演完接著走：被搶的垂頭喪氣走一小段，打贏的開心走一小段
{ const e0 = tfSceneEnd; tfSceneEnd = function(){ const T = TS, r = e0.apply(this, arguments); if (T && T.k === 'dly_robbed' && !offline) RW_AFT = { t:0, win:!!(T.pre && T.pre.win), who:dlyWho(H()) }; return r; }; }
{ const t0 = tfHeld; tfHeld = function(h){ const r = t0.apply(this, arguments), A = RW_AFT; if (r || !A || offline || h.fighting || heroHidden(h) || h.act === 'bed') return r;
  return { opt:{ expr:A.win ? 'happy' : 'sad', lean:A.win ? 0 : 2 }, prop:A.t < 3200 ? (x, y, l, n) => emoAt(A.win ? '開心' : '難過', x, y - 24, n) : null }; }; }

// ② 河邊約會
const rwPondX = () => VD.pond - 60;   // 演出開頭他站的地方（daily.js date：T.x − 70）
const rwDateN = P => { const n = P && npc(P.pid); return n && n.alive ? n : null; };
const rwLzBusy = () => { const z = S.lz; return !!z && z.day === dk() && !z.done && !lzByed(z) && !['chat', 'tchat'].includes(z.k) && !!(z.id || z.vs || z.vsId); };   // 去朋友家、過招、上墳、已經在約會：做完再說；只是站著聊天會先道別（wrap.js）
function rwDateGo(h){ const P = rwP('date'); if (!P || P.arr && LFE || offline || P.hn !== dlyWho(h) || P.wk !== dk() || h.partner !== P.pid || !rwDateN(P) || heroMapRaw(h) !== 'vil' || heroHidden(h) || VD.pond == null || hourOf() > P.to) return false;
  return !(h.hw || h.dlv || h.gjob && gjOn(h) || errOn(h) || routineNow(h) || bigWait(h) || vCarry() || sleeping() || tourRound() >= 0 || ['bed', 'mission', 'hunt', 'strike', 'side', 'train', 'slack'].includes(h.act) || lzTwo() || rwLzBusy()); }   // 吃飯、洗澡、買東西、去鐵匠鋪、跟你有約：先做完
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); try { if (h === H() && rwDateGo(h) && !WR /* 正在跟朋友道別 */ && !(g && ['office', 'clinic', 'arena', 'smith'].includes(g[0]))) { VD.__date = rwPondX(); VT.__date = VT.pond || 0; return wpGoal(h, ['__date', 0]); /* 正在跟朋友聊天：先道別再走 */ } } catch (e) { if (!scnErr++) console.error(e); } return g; }; }
{ const w0 = vWalkTxt; vWalkTxt = function(h){ try { if (V.gk === '__date' && !offline && heroMap(h) === 'vil' && V.x != null && !V.exiting && rwDateGo(h)) return `去池塘邊找${rwDateN(rwP('date')).name}`; } catch (e) {} return w0.apply(this, arguments); }; }
function rwDateTick(h, P){ if (h.partner !== P.pid || !rwDateN(P)) { S.dlyP = null; return; }
  P.arr = 0; if (!rwDateGo(h) || V.x == null || V.st || V.pk || V.inside || (V.t || 0) !== (VT.pond || 0) || Math.abs(V.x - rwPondX()) > 3) return;
  P.arr = 1; rwTry0(P, h); }
// ③ 村口送行
const rwSendX = () => VD.gate - 150;   // 演出開頭他站的地方（daily.js sendoff：T.x − 110）
const rwSendOn = h => { const P = rwP('sendoff'); return !offline && !!P && !P.arr && P.wk === dk() && P.hn === dlyWho(h) && h.act === 'mission' && h.mission && !nightJob(h.mission) && mPhase(h) !== 'camp' && heroMapRaw(h) === 'vil' && !(LFE && LFE.k === 'dly') ? P : null; };   // 今天早上真的會從村口出門才排人
const rwCrowd = () => S.npcs.filter(n => n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && !((n.sick || 0) > dk())).sort((a, b) => b.aff - a.aff).slice(0, 6);   // 跟 lfeStart 挑的同一批
const rwBusy = () => { const s = SCN; SCN = null; try { return lfeBusy(); } finally { SCN = s; } };   // 出委託那天，野外那段的演出早就排好了（SCN），人還在村子裡不算在演
function rwSendTick(h, P){ if (h.act !== 'mission') { S.dlyP = null; return; }
  if (!V.exiting || V.x == null || V.st || V.pk || V.inside || (V.t || 0) !== 0 || V.x < rwSendX() || hsExitGoal(h)[0] !== 'gate' || (GPM && !GPM.done)) return;
  if (V.x > VD.gate - 60) { P.arr = 1; dlyFlush(); if (S) S.dlySend = 0; return; }   // 你在看別的地方：村民照樣送他出門
  if (V.look || LFE || !lfeRun() || rwBusy() || bqStayOn() || bagFxOn()) return;
  P.arr = 1; const T = { k:'sendoff', D:DLYD.sendoff, pre:P, p:0, fired:0 }; T.D.mkV(T, h); T.dx0 = V.x - T.x; dlyStartV(T, h); }
{ const D = DLYD.sendoff, p0 = D.pose, d0 = D.draw; D.pose = function(T, p, now){ const r = p0.apply(this, arguments); if (r && T.dx0 != null) { const k = dlyK(p, 0, 7600); r.dx += (T.dx0 + 110) * (1 - k); } return r; };   // 從他真的站的地方開始走
  D.draw = function(T, p, now, h){ d0.apply(this, arguments); const hs = h && h.horse; if (hs && hs.out && T.dx0 != null) { const k = dlyK(p, 0, 7600), mv = p < 7600; drawRideSpr(ctx, mv ? 'horse_run_' + Math.floor(now / 160) % 4 : 'horse_stand', T.x + tfLerp(T.dx0, 20, k) - 26, T.y - 2, false); } }; }   // 有馬的牽著馬走過去，不會突然不見
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, s = L && L.k === 'dly' && L.it.T.k === 'sendoff', r = e0.apply(this, arguments); if (s && !offline && LFE !== L) V.lastRaw = 'vil'; return r; }; }   // 送完接著走出村口
// 約會、送行開頭他離中間還遠：鏡頭跟著他走進來，不會先切到一個看不到他的地方
{ const w0 = worldCam; worldCam = function(h, hm, now){ const r = w0.apply(this, arguments), L = LFE, T = L && L.k === 'dly' && h === H() && V.pan == null && L.it.T; if (!T || !['date', 'sendoff'].includes(T.k)) return r;
  const q = T.D.pose(T, L.c, now), d = q ? q.dx || 0 : 0; return [r[0] + Math.sign(d) * Math.max(0, Math.abs(d) - 28), r[1], r[2]]; }; }
// 等他的人：伴侶在池塘邊、村民在村口。先慢慢出現，再站著等
let RW_G = { d:0, s:0, at:0, dx:null, n:null, L:null };
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0.apply(this, arguments); try { const h = H(), dt = Math.min(100, now - (RW_G.at || now)); RW_G.at = now; const dn = !LFE && rwDateGo(h) && rwDateN(rwP('date')), sd = rwSendOn(h);
  const pt = VT.pond || 0, py = V_WALK + VOFF[pt];
  if (dn) { const tx = rwPondX() + 13; if (RW_G.dx == null || RW_G.n !== dn) { const p = vilPos.get(dn.id), nr = p && !p.in && (p.t || 0) === pt && Math.abs(p.x - tx) < 150; RW_G.n = dn; RW_G.dx = nr ? p.x : tx + 60; RW_G.d = nr ? 1 : 0; }
    const d = tx - RW_G.dx, mv = Math.abs(d) > .5; RW_G.dx += Math.sign(d) * Math.min(Math.abs(d), .05 * dt); RW_G.d = Math.min(1, RW_G.d + dt / 400); flA(RW_G.d, () => { flMan(dn, RW_G.dx, py, now, { moving:mv, left:mv ? d < 0 : V.x != null && V.x < tx, expr:'happy' }); const um = f9UmbIf(dn, RW_G.dx, py, now, mv, mv && d < 0); if (!mv && now % 4200 < 1400) emoAt('開心', RW_G.dx, py - 24 - um, now); }); }
  else if (LFE) { RW_G.dx = null; RW_G.d = 0; }
  else if (RW_G.dx != null) { const p = vilPos.get(RW_G.n.id); if (p && !p.in && (p.t || 0) === pt) { p.x = RW_G.dx; RW_G.dx = null; RW_G.d = 0; }   // 今晚沒約成：從他等的地方走開
    else { RW_G.d -= dt / 500; if (RW_G.d <= 0) { RW_G.dx = null; RW_G.d = 0; } else flA(RW_G.d, () => { flMan(RW_G.n, RW_G.dx, py, now, { moving:false, expr:'normal' }); f9UmbIf(RW_G.n, RW_G.dx, py, now, false, false); }); } }
  if (LFE) RW_G.s = 0; else if (sd) { RW_G.L = { crowd:rwCrowd() }; RW_G.s = Math.min(1, RW_G.s + dt / 500); } else RW_G.s = Math.max(0, RW_G.s - dt / 700);   // 散場也是慢慢淡掉
  if (RW_G.s > 0) { const X = VD.gate - 40, Y = V_WALK + VOFF[0]; flA(RW_G.s, () => { DLYD.sendoff.draw({ x:X, y:Y, L:RW_G.L, pre:null }, 0, now, h); const kid = { id:'f6-kid', kidh:1, seed:'f6-kid', name:'', sex:'m', age:7, _cloth:'#f0953a' }; flMan(kid, X - 146, Y + 7, now, { moving:false, expr:'happy' }); f9UmbIf(kid, X - 146, Y + 7, now, false, false); }); }
} catch (e) { if (!scnErr++) console.error(e); } }; }
{ const g0 = tfGuest; tfGuest = function(){ const a = g0.apply(this, arguments) || []; try { const h = H(); if (!LFE && rwDateGo(h)) a.push(rwP('date').pid); else if (!LFE && RW_G.dx != null) a.push(RW_G.n.id); if (rwSendOn(h)) a.push(...rwCrowd().map(n => n.id)); else if (!LFE && RW_G.s > 0 && RW_G.L) a.push(...RW_G.L.crowd.map(n => n.id)); } catch (e) {} return a; }; }   // 站在那裡等的人，街上不再另外畫一個

// ④ 一出門、或前一段剛演完：先走一小段，才會碰到下一件突發的事
const rwGap = () => { const g = RW_GAP; return g.t < 5000 || g.w < 20 && g.t < 12000; };   // 至少 5 秒，而且走了 20 格；站著不動就等 12 秒（3 倍速以上等的時間縮成三分之一）
function rwTick(){ const now = performance.now(), dt = Math.min(200, now - (RW_T || now)); RW_T = now; if (!S || offline) return; const h = H(); if (!h) return;
  const vil = heroMap(h) === 'vil', g = RW_GAP, x = vil ? V.x : h.x;
  if (LFE || TS || CH || (typeof EPC !== 'undefined' && EPC) || (typeof TRIP !== 'undefined' && TRIP) || vil && (V.inside || V.pk || gjAt(h) || errOn(h) && !V.mv)) { g.t = g.w = 0; } else if (!S.paused && !document.hidden) { g.t += dt * clamp(S.speed || 1, 1, 3); if (g.x != null && x != null) g.w += Math.min(20, Math.abs(x - g.x)); } g.x = x;
  if (RW_AFT && !TS) { RW_AFT.t += S.paused ? 0 : dt; if (RW_AFT.t > 5000 || vil || RW_AFT.who !== dlyWho(h)) RW_AFT = null; }
  if (RW_BUSH && !TS && (vil || !tfSeen(RW_BUSH.x, rwBy()))) RW_BUSH = null;   // 離開畫面才收
  const P = S.dlyP; if (!P || !RW_K.includes(P.k) || dlyMine() || S.paused) return; if (P.hn !== dlyWho(h)) { S.dlyP = null; return; }
  if (P.k === 'robbed') rbTick(h, P); else if (P.k === 'date') rwDateTick(h, P); else rwSendTick(h, P); }
{ const t0 = lfeTick; lfeTick = function(){ try { rwTick(); } catch (e) { if (!scnErr++) console.error(e); } return t0.apply(this, arguments); }; }
