// §I4-9-路　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · onway.js：小事發生在他真的走到的地方（方絢 12/24「打鐵結束 突然出現被強盜搶錢 不自然不順暢」→ 看過事件順序表選「可以，全部一起改」）
//   ① 遇到強盜：只在他用走的回村子那段路上。強盜先躲在前面的草叢（草在晃、探頭）→ 他走到草叢前 → 跳出來喊「錢留下！」→ 演出停住，問你「打、給錢、跑」（方絢 12/30）→ 照結果演。已經回到村子、騎馬坐車、沒看到他走過去：取消，不扣錢
//   ② 河邊約會：伴侶先在池塘邊等，他自己走過去，見到面才開始
//   ③ 村口送行：村民先在村口排好，他出門時走到那裡才開始
//   ④ 突發的事（撿錢包、被阿可騙、金獅來嗆、老勇者指點…）：他走出門、或前一段演完，先走一小段才會發生（rwGap，sim.js evOutNow 會問）
//   數值、機率都照 daily.js、data.js 原本的（強盜的數字在 daily.js RB）；約會、送行演的內容也是原本的（daily.js、feel2.js、feel6.js），這裡只管「在哪裡、什麼時候開始」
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
  if (h.wallet <= RB.min) { RW_BUSH = { x:P.x }; S.dlyP = null; return; }   // 走到這裡錢包已經沒什麼錢（下午排到時還有）：強盜看不上，這次沒事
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
const RB_ASK = 2500;   // 「錢留下！」喊到這裡停住，等你選
{ const D = DLYD.robbed, m0 = D.mk;
  D.where = h => heroMap(h) === 'vil' ? null : 'wild';
  D.mk = function(T, h){ m0(T, h); T.side = -1; T.bx = T.pre.x != null ? T.pre.x : T.x - RW_NEAR; T.runD = Math.round(clamp(T.x - ENTX() - 12, 30, 70));   // 跑掉時往村子衝幾格（不衝過草原入口）
    // 停住等你：題目還掛著就等；題目不見了又還沒選（被別的地方收掉），當場照個性決定，不會一直停著
    T.hold = p => { const P = T.pre; if (!P || P.mode || p < RB_ASK) { T.stop = 0; return false; } if (!P.asked) { if (!S.agOut && (S.q || $('mission').classList.contains('on') || uiBusy() || popHold0())) { T.stop = 1; return true; }   /* 你正在看小卡、選單、月結：停著等你關掉才問（選單關掉後隔 6 秒），不壓在卡片底下（檢查員 12/30） */ rbAsk(P, H()); if (!P.mode) { T.stop = 1; return true; } }
      if (rbQ(S.q)) { T.stop = 1; return true; } rbDecide(P, H(), -1); T.stop = 0; return false; }; };
  D.draw = function(T, p, now){ const P = T.pre || {}, m = P.mode, W = m === 'win', Lz = m === 'lose' || m === 'caught', s = T.side, y = T.y, j = dlyK(p, 0, 700), hop = Math.sin(j * Math.PI) * 14, y0 = rwBy() + 1;
    if (!m && rbQ(S.q)) T.stop = 1;   // 問題框開著：鏡頭移開時鐘也停
    if (m === 'ran') {   // 他衝過去了：兩個人追兩步停下，罵完鑽回草叢
      const c = dlyK(p, 2900, 4200), g = dlyK(p, 6000, 7600), X = d => tfLerp(T.x + s * d + s * 12 * c, T.bx + (d < 20 ? 7 : -7), g), yy = tfLerp(y, y0, g) - Math.sin(g * Math.PI) * 10;
      [16, 29].forEach((d, i) => { if (c > 0 && c < 1) f6Dust(X(d) + 5, y, (p + i * 170) % 340, 0, 4, 1); });
      dlyFade(1 - dlyK(p, 7200, 7700), () => { dlySp(DLY_P.band1, X(29), yy, now, { left:g > 0 ? false : true, moving:c > 0 && c < 1 || g > 0 && g < 1, expr:'angry' }); dlySp(DLY_P.band0, X(16), yy, now, { left:g > 0 ? false : true, moving:c > 0 && c < 1 || g > 0 && g < 1, expr:'angry' }); });
      if (dlyIn(p, 700, 2700)) dlySay(T.x + s * 22, y - 34, '錢留下！'); if (dlyIn(p, 2900, 4300)) dlySay(X(16), y - 34, '站住！'); if (dlyIn(p, 4500, 6000)) dlySay(X(16), y - 34, '可惡……跑真快！'); return; }
    const st = W ? 5200 : 5600, q = m ? dlyK(p, st, 8400) : 0, fx = 300 * q * q, run = q > 0;
    const pos = d => tfLerp(T.bx + (d < 20 ? 7 : -7), T.x + s * d, j) - s * fx, yy = tfLerp(y0, y, j) - hop - (run ? Math.min(5, q * 40) : 0);   // 從草叢跳到路上；走的時候往村子的反方向，從他後面跑出畫面
    if (!run) [16, 29].forEach((d, i) => f6Dust(T.x + s * d, y, p, 620 + i * 60, 6)); else [16, 29].forEach((d, i) => f6Dust(pos(d) - 6, y - 4, (p + i * 170) % 340, 0, 4, 1));
    const b0 = pos(16), b1 = pos(29); dlySp(DLY_P.band1, b1, yy, now, { left:false, moving:run, expr:'angry', atkT:Lz && dlyIn(p, 2600, 3400) ? now - (p - 2600) : undefined });
    dlySp(DLY_P.band0, b0, yy, now, { left:false, moving:run, expr:m === 'pay' && p > 4400 ? 'happy' : 'angry', crouch:W && dlyIn(p, 3200, 5200) });
    if (dlyIn(p, 700, 2600) || !m && p >= 700) dlySay(T.x + s * 22, y - 34, '錢留下！');   // 等你選的時候這句留著
    if (m === 'caught' && dlyIn(p, 2640, 3400)) dlySay(T.x + s * 22, y - 34, '想跑？');
    if (W && dlyIn(p, 4400, 6000)) dlySay(p < st ? T.x + s * 22 : b0, y - 34, '哇啊——快跑！');
    if (Lz || m === 'pay') { const k = dlyK(p, 3400, 4400); if (k > 0 && k < 1) dlyPurse(tfLerp(T.x + s * (m === 'pay' ? 9 : 4), b0, k), y - 12 + 9 * k - Math.sin(k * Math.PI) * (m === 'pay' ? 6 : 14)); else if (k >= 1) dlyPurse(b0 + (run ? 3 : -2), yy - 3);
      if (Lz) for (let i = 0; i < 4; i++) { const c = dlyK(p, 3500 + i * 120, 4500 + i * 120); if (c > 0 && c < 1) dlyCoin(tfLerp(T.x + s * 4, b0, c) + i * 2 - 3, y - 14 - Math.sin(c * Math.PI) * (10 + i * 3)); }
      if (dlyIn(p, m === 'pay' ? 4500 : 5000, 6000)) dlySay(b0, y - 34, m === 'pay' ? '算你識相！' : '嘿嘿，謝啦！'); } };
  const p1 = D.pose; D.pose = function(T, p, now){ const r = p1.apply(this, arguments), m = T.pre && T.pre.mode; if (r && m && m !== 'ran' && p > (m === 'win' ? 6000 : 6400)) r.opt = Object.assign({}, r.opt, { left:false }); return r; }; }   // 強盜跑過去了，他轉頭看
// 演完接著走：被搶、給了錢的垂頭喪氣走一小段，打贏的開心走一小段；跑掉的人就留在他衝到的地方接著走；打輸受傷的這時才真的受傷
{ const e0 = tfSceneEnd; tfSceneEnd = function(){ const T = TS, r = e0.apply(this, arguments); try { if (T && T.k === 'dly_robbed') { const P = T.pre || {}, h = H(), m = P.mode;
      if (m === 'ran' && !offline && h && T.p >= T.dur && Math.abs(h.x - T.x) < 3 && layY(h.y) === 0) h.x = T.x + T.side * T.runD;   // 自然演完才移；被提早收掉的不移
      if (P.hurtLater && !P.hurtDone && h) rbHurt(P, h);
      if (!offline && m && m !== 'ran' && !P.hurt) RW_AFT = { t:0, win:m === 'win', who:dlyWho(h) }; } } catch (e) { console.error(e); } return r; }; }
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
  if (!V.exiting || V.x == null || V.st || V.pk || V.inside || (V.t || 0) !== 0 || V.x < rwSendX() || hsExitGoal(h)[0] !== 'gate' || (GPM && !GPM.done || trkOn() /* §I2-3k */)) return;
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
  if (!(TS && TS.k === 'dly_robbed')) { const R = rwP('robbed'); if (R && R.arr) dlyFlush(); /* 強盜已經跳出來、演出卻不在了（重新整理、馬上重開）：不重演，照選好的（沒選就照個性）寫一次 */ else if (rbQ(S.q) || S.qq && S.qq.some(rbQ)) rbUnask(); }   // 沒有主人的那一題安靜收掉
  const P = S.dlyP; if (!P || !RW_K.includes(P.k) || dlyMine() || S.paused) return; if (P.hn !== dlyWho(h)) { S.dlyP = null; return; }
  if (P.k === 'robbed') rbTick(h, P); else if (P.k === 'date') rwDateTick(h, P); else rwSendTick(h, P); }
{ const t0 = lfeTick; lfeTick = function(){ try { rwTick(); } catch (e) { if (!scnErr++) console.error(e); } return t0.apply(this, arguments); }; }
