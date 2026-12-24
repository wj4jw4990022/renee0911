// §I4-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · trip.js：他出門、回來都走一遍（開發者 12/15 08:28 選甲「出門、回來都整段演」，草圖 docs/草圖/草圖_出門回來走一遍.png）
//   原本回老家、出走（不告而別）、偷接私活、入獄，他都是畫面上直接不見，回來時直接站在村口。改成：
//   ①回老家：揹包袱走去驛馬車站 → 上車，馬車開出村口；回來馬車從村口開進站，他下車，提著土產先走來事務所給你（陪他回老家的話你也一起）
//   ②出走：半夜從家裡出來，走到村口回頭看一眼再出去；他家門上留一張紙條（點了看）；回來時從村口低著頭走回事務所，你在門口
//   ③私活：一早東張西望走去村口，穿斗篷的人在那裡等，兩人一起出去；回來時從村口走進來（頭上「好痛」），走到事務所門口才算回來
//   ④入獄：兩個衛兵從村口走進來，走到他旁邊停一下，一左一右押著他出去；關著的時候屋裡那格是牢房；出獄時衛兵送到村口，他自己走進來
//   規則：你不在（離線補算）不演；狀態照原本的時間變（他走的時候，別的事已經當作他不在了，不會被叫走）；畫面上的計時不存檔（不存 performance.now）。
//   重新整理頁面時演到一半的：狀態照原本的規則接著算（h.tripPend 記著還沒做的「回來」那一步，載入後馬上補做）。
//   檢查員 12/15：演出計時用「遊戲有在走的時間」（暫停、問你問題時不算）；離線補算前先把沒演完的「回來」收掉；環遊大陸（開心出門）走另一套，不留紙條。
'use strict';
let TRIP = null, TRIP_ME = 0, TRIP_FUN = 0, TRIP_LT = 0, TR_R0 = null, TR_P0 = null;   // TRIP＝正在演的那一段（不存檔）；TRIP_ME＝「陪他回老家」那一下
const tripBack = () => !offline && !!TRIP && TRIP.ph === 'in' && TRIP.k === 'visit';   // 正從老家走回來、或正在你面前說老家的事（這時不問小問題）
const TRIP_END = ['dead', 'retired', 'left', 'dying'];
const TRIP_HOOD = { seed:'trip-hood', name:'', sex:'m', age:41, _cloth:'#3a3040' };
const TRIP_GD = [0, 1].map(i => ({ seed:'trip-guard' + i, name:'', sex:'m', age:30 + i * 7, _cloth:i ? '#6a7080' : '#5e6676' }));
const TRIP_NOTE = ['對不起，我想一個人想一想。不要找我。', '我累了。先離開一陣子，別擔心。', '這陣子真的撐不下去了。……對不起。'];
const trVil = h => heroMapRaw(h) === 'vil';
const trCar = k => k === 'visit' || k === 'fun' || k === 'tour';   // 坐馬車的
// §A2-5-2 你出門時他自己去王都比武鬥大會（capnew.js cnTourSolo）：早上走去車站上車，傍晚坐車回來
const trTourOn = h => { const T = S && S.tourShow; return !offline && !!T && T.cap === 2 && !!T.at && T.day === dk() && typeof cnAway === 'function' && cnAway(h); };
const trTourIn = h => !offline && !!TRIP && TRIP.k === 'tour' && TRIP.ph === 'in' && TRIP.st === 'coach' && TRIP.h === h;
function trTourBack(h){ if (offline || TRIP && TRIP.k !== 'tour' || cbOpen() && cbFar(h) || TRIP_END.includes(h.act)) return; trHome(h); trReset(VD.station + 8); TRIP = trNew({ k:'tour', ph:'in', st:'coach', cx:VD.gate + 34 }); }
const trCoachX = () => VD.station + 20;   // 馬車停在驛馬車站門口右邊
const trSpd = () => Math.max(0, Math.min(typeof G_MUL === 'number' ? G_MUL : 1, 10));
const trOnSt = () => !V.st && !V.pk && !V.inside && (V.t || 0) === 0;   // 他在大街上（不在階梯、門前小路、屋裡）
const trAt = k => trOnSt() && V.x != null && Math.abs(V.x - VD[k]) < 3;
function trReset(x){ V.x = x; V.y = V_WALK; V.t = 0; V.st = null; V.pk = null; V.p = 0; V.fa = 1; V.inside = null; V.wander = null; V.exiting = 0; }
function trGrab(){ const L = BUB.q.slice(); if (BUB.cur && BUB.cur.t && !BUB.cur.pin) { L.unshift(BUB.cur.t); BUB.cur = null; } BUB.q = []; return L; }   // 問你的那句（pin）留著，不收   // 回來那一刻說的話，先收起來，走到了才說

// ---------- 出門：狀態一換成不在（回老家、出走、私活、入獄），畫面上先讓他走一遍 ----------
{ const s0 = setAct; setAct = function(a){ const h = H(), was = h ? h.act : null, hid = !!h && heroHidden(h); s0(a);
  try { if (!h || h !== H() || hid || TRIP_END.includes(was)) return;
    if (a === 'gone') { h.tripFun = TRIP_FUN ? 1 : 0; if (!h.jailed && !TRIP_FUN) h.gNote = { t:pick(TRIP_NOTE), d:S.day }; }   // 紙條一出走就貼好（不管有沒有演）
    if (offline || TRIP || !['visit', 'gone', 'private'].includes(a)) return; trOut(h, h.jailed ? 'jail' : a === 'gone' && TRIP_FUN ? 'fun' : a); } catch (e) { console.error(e); } }; }
function trNew(o){ return Object.assign({ h:H(), c:0, t:0, t0:0 }, o); }   // c＝這一段的時鐘（毫秒，遊戲停著時不走）
function trOut(h, k){ const wild = !trVil(h);
  TRIP = trNew({ k, ph:'out', st:'walk', wild, me:k === 'visit' && TRIP_ME ? 1 : 0, cx:VD.gate + 34 });   // cx：馬車從村口開進來接他
  if (TRIP.me) h.tripMe = 1; else if (k === 'visit') h.tripMe = 0;
  if (wild) { if (k === 'visit' || k === 'jail' || k === 'fun' || k === 'tour') { h.tx = GX; h.ty = GY; } else { TRIP.st = 'away'; TRIP.ax = h.x; TRIP.ay = h.y; } }   // 人在野外：回老家、被抓先走回村子；出走、私活就往遠處走掉
  if (k === 'jail') TRIP.gx = VD.gate + 16; }
// 陪他回老家（交情）：你也一起去車站、一起上車
{ const b = typeof BOND !== 'undefined' && BOND.find(x => x.k === 'home'); if (b) { const f0 = b.f; b.f = function(){ TRIP_ME = 1; try { return f0.apply(this, arguments); } finally { TRIP_ME = 0; } }; } }
// 環遊大陸（存夠錢的夢想）：開開心心去搭車，不是出走
{ const d = typeof DREAMS !== 'undefined' && DREAMS.find(x => x.k === 'travel'); if (d) { const f0 = d.done; d.done = function(){ TRIP_FUN = 1; try { return f0.apply(this, arguments); } finally { TRIP_FUN = 0; } }; } }

// ---------- 回來 ----------
// 回老家：馬車先從村口開進站，停好他才下車（下車那一刻才算回來）
{ const r0 = visitReturn; TR_R0 = r0; visitReturn = function(){ const h = H();
  if (offline || TRIP || !h || h.tripPend) { if (h) { h.tripPend = null; h.tripMe = 0; } return r0(); }
  h.tripPend = 'visit'; TRIP = trNew({ k:'visit', ph:'in', st:'coach', cx:VD.gate + 34, gift:!h.kidGo, fam:h.famT ? h.famT.r : '', me:!!h.tripMe, r0 }); }; }   // fam：家裡來信那趟（js/home_letter.js）
// 私活：從村口走回事務所門口才算回來（回來的錢、受傷、問你的那句都在門口才發生）
{ const p0 = privReturn; TR_P0 = p0; privReturn = function(){ const h = H();
  if (offline || TRIP || !h || h.tripPend) { h && (h.tripPend = null); return p0(); }
  h.tripPend = 'priv'; trHome(h); trReset(VD.gate - 2); TRIP = trNew({ k:'private', ph:'in', st:'walk', goal:'office', p0 }); }; }
function trHome(h){ h.x = h.tx = GX; h.y = h.ty = GY; V.lastRaw = 'vil'; }   // 人在野外出去的：回來時先放回村口（不然畫面要等他在野外的位置）
// 出走：回不回來照原本的機率；回來了就從村口低著頭走回事務所，你在門口
{ const g0 = goneReturn; goneReturn = function(){ const h = H();
  if (h && h.tripFun) { h.gNote = null;   // 環遊大陸回來：坐馬車回來（一定會回來，不走出走那條「可能不回來」的機率）
    if (offline || TRIP || h.tripPend) { h.tripPend = null; return trFunBack(h); }
    h.tripPend = 'fun'; TRIP = trNew({ k:'fun', ph:'in', st:'coach', cx:VD.gate + 34, r0:() => trFunBack(h) }); return; }
  const go = !offline && !TRIP && h === H(); g0(); h.gNote = null;
  if (!go || TRIP_END.includes(h.act) || heroHidden(h)) return; trHome(h); trReset(VD.gate - 2); TRIP = trNew({ k:'gone', ph:'in', st:'walk', goal:'office', lines:trGrab() }); }; }
// 出獄：衛兵送到村口，他自己走進來
{ const j0 = jailRelease; jailRelease = function(){ const h = H(), go = !offline && !TRIP && h === H(); j0();
  if (!go || TRIP_END.includes(h.act) || heroHidden(h)) return; trHome(h); trReset(VD.gate - 2); TRIP = trNew({ k:'jail', ph:'in', st:'walk', lines:trGrab() }); }; }
// 載入時：上次演到一半就關掉的「回來」那一步，馬上補做
function trFunBack(h){ h.tripFun = 0; h.alpha = 1; h.x = h.tx = GX; h.y = h.ty = GY; setAct('rest'); ev('good', '回來了', `${h.name}環遊大陸回來了`); logLife('環遊大陸一趟回來'); }
const trActOk = (h, k) => h.act === ({ visit:'visit', priv:'private', fun:'gone' }[k] || '');   // 回來那一步之前，確認他還在那件事上（沒被關、沒被別的事改掉）
function trPend(){ const h = S && H(); if (!h || !h.tripPend || TRIP) return; const k = h.tripPend; h.tripPend = null; if (!trActOk(h, k)) return; if (k === 'visit') visitReturn.call(null); if (k === 'priv') privReturn.call(null); if (k === 'fun') goneReturn.call(null); }
function trCall(f, k){ const h = H(); const p = h.tripPend; h.tripPend = null; if (!p || !trActOk(h, k)) return false; f(); return !TRIP_END.includes(h.act); }
// 離線補算之前：沒演完的「回來」先照原本的樣子做完，畫面上的演出收掉（不然補算時他已經在做別的事）
function trFlush(){ const h = S && H(); if (!h) { TRIP = null; return; } const k = h.tripPend; TRIP = null; h.tripPend = null; if (k || h.act !== 'visit') h.tripMe = 0;   // §I2-3d：人還在老家就記著你也在，回來才不會變成他一個人
  if (k && trActOk(h, k)) { if (k === 'fun') trFunBack(h); else (k === 'visit' ? TR_R0 : TR_P0)(); } }


// ---------- 他往哪走 ----------
{ const g0 = vilGoal; vilGoal = function(h){ const T = TRIP; if (!T || h !== H()) return g0(h);
  if (T.ph === 'out') { if (T.k === 'jail' && T.st === 'walk' && trOnSt() && V.x != null) { VD.__trip = V.x; return ['__trip', 0]; }   // 衛兵還沒走到：他站著（在屋裡就照平常先走出來）
    if (T.k === 'jail' && T.st === 'stop') { VD.__trip = T.hx; return ['__trip', 0]; } return [trCar(T.k) ? 'station' : 'gate', 0]; }
  if (T.goal) return [T.goal, 0];
  return g0(h); }; }
{ const g0 = vilGoal; vilGoal = function(h){ return !TRIP && h === H() && trTourOn(h) ? ['station', 0] : g0(h); }; }   // 去王都比武鬥大會：人不在村子，不走回家

// ---------- 每一格畫面：推進每一段 ----------
function trTick(){ const T = TRIP, h = S && H(), now = performance.now(), rdt = Math.min(.1, (now - (TRIP_LT || now)) / 1000), dt = rdt * trSpd(); TRIP_LT = now;
  if (!T || !h) return;
  if (offline || T.h !== h) { TRIP = null; return; }
  const run = !(typeof G_MUL === 'number' && G_MUL <= 0) && !S.q && !S.paused; if (run) T.c += rdt * 1000;   // 這一段的時鐘：暫停、問你問題時不走
  const el = T.c - T.t, step = (st, k) => { T.st = st; T.t = T.c; if (k) Object.assign(T, k); };
  if (TRIP_END.includes(h.act)) { h.tripPend = null; if (T.empty) { T.cl = (T.cl || 0) + 40 * dt; if (T.cl > 80) TRIP = null; } else TRIP = null; return; }   // 孝道那條判離開：空馬車自己開走
  if (T.ph === 'out') {
    if (!heroHidden(h)) { TRIP = null; return; }   // 演到一半狀態被改掉（例如提早回來）
    if (T.c - T.t0 > 90000) { TRIP = null; return; }   // 卡住（走不到）：照原本的樣子不見
    if (trCar(T.k) && T.st !== 'drive') T.cx = Math.max(trCoachX(), T.cx - 40 * dt);   // 馬車從村口開進站等他
    if (T.st === 'away') { if (el > 2600) TRIP = null; return; }
    if (T.k === 'jail' && T.st === 'walk') {   // 衛兵從村口走進來，走到他旁邊
      const on = trVil(h) && trOnSt(), aim = on ? V.x + 12 : trVil(h) && (V.t || 0) > 0 ? stairOf(0, false, (V.t || 0) > 1 ? VSTAIR[1].lo : V.x, VD.gate).lo + 12 : VD.gate - 4, d = aim - T.gx;
      T.gx += Math.sign(d) * Math.min(Math.abs(d), 30 * dt); if (on && Math.abs(d) < 2) step('stop', { hx:V.x }); return; }
    if (T.k === 'jail' && T.st === 'stop') { if (el > 1900) step('lead'); return; }
    if (T.st === 'walk' || T.st === 'lead') { if (!trVil(h) || V.mv) return;
      if (trCar(T.k)) { if (trAt('station') && T.cx <= trCoachX() + .5) step('board'); } else if (trAt('gate')) step('exit'); return; }
    if (T.st === 'board') { if (el > 700) step('drive', { cx:trCoachX() }); return; }
    if (T.st === 'drive') { T.cx += 40 * dt; if (T.cx > VD.gate + 40) TRIP = null; return; }
    if (T.st === 'exit') { const L = T.k === 'gone' ? 1400 : T.k === 'private' ? 1700 : 0; if (el > L + 1600) TRIP = null; } return; }
  // 回來
  if ((T.k === 'visit' || T.k === 'fun') && T.st === 'coach' && !trActOk(h, T.k)) { h.tripPend = null; TRIP = null; return; }   // 回程中他的狀態被別的事改掉（被關、又被叫回老家……）：不補做
  if (T.k === 'private' && !trActOk(h, 'priv')) { h.tripPend = null; TRIP = null; return; }
  if (T.k === 'tour') { if (T.st === 'coach') { if (heroHidden(h) && ['visit', 'gone', 'private'].includes(h.act)) { TRIP = null; return; } const to = trCoachX(); T.cx = Math.max(to, T.cx - 40 * dt); if (T.cx <= to + .5 && el > 400) { trHome(h); trReset(VD.station + 8); step('off', { ct:T.c }); h.alpha = 1; } return; }
    if (T.c - T.ct > 1800) T.cl = (T.cl || 0) + 40 * dt; if (T.cl > 80 || el > 6000) TRIP = null; return; }   // 比完大會：馬車開進站，他下車，馬車開走
  if (T.ph === 'in' && T.k !== 'visit' && T.k !== 'private' && T.k !== 'fun' && heroHidden(h)) { TRIP = null; return; }
  if (T.c - T.t0 > 90000) { if ((T.k === 'visit' || T.k === 'fun') && h.tripPend) trCall(T.r0, T.k); if (T.k === 'private' && h.tripPend) trCall(T.p0, 'priv'); (T.lines || []).forEach(t => bubble(t)); TRIP = null; return; }
  if (T.k === 'visit' || T.k === 'fun') {
    if (T.st === 'coach') { const to = trCoachX(); T.cx = Math.max(to, T.cx - 40 * dt); if (T.cx <= to + .5 && el > 400) {   // 停好了，他下車
      if (!trCall(T.r0, T.k)) { T.empty = 1; T.ct = 1; return; }
      h.alpha = 1; trHome(h); trReset(VD.station + 8); T.lines = trGrab(); if (T.k === 'fun') T.gift = 1; step(T.gift ? 'walk' : 'off', { goal:T.gift ? 'office' : null, ct:T.c }); h.tripMe = 0;
      if (!T.gift) T.lines.forEach(t => bubble(t)); } return; }
    if (T.ct && T.c - T.ct > 1800) { T.cl = (T.cl || 0) + 40 * dt; }   // 他下車後，馬車開走
    if (T.st === 'off') { if (T.cl > 80 || el > 6000) TRIP = null; return; }
    if (T.st === 'walk') { if (!V.mv && trAt('office')) { step('talk'); if (T.fam) famSay(h); else bubble(T.k === 'fun' ? pick(['老闆！我回來了，有好多故事要跟你說', '我回來了！外面的世界好大']) : pick(famMomGone(h) ? ['我爸叫我帶這個給你', '這是我家自己種的，給你'] /* 接著那句自己會說「回來了」 */ : ['我回來了！我媽叫我帶這個給你', '我回來了。這是我家自己種的，給你'])); T.lines.forEach(t => bubble(t)); } else if (el > 40000) { T.lines.forEach(t => bubble(t)); TRIP = null; } return; }
    if (T.st === 'talk') { if (T.bye == null && (el > 25000 || el > (T.fam ? 7000 : 2500) && !BUB.cur && !BUB.q.length)) T.bye = el;   // §I2-5c（方絢 12/23「修」）：老家的話都說完，才走開、才接著去王都掛招牌
      if (T.bye != null && el > T.bye + 500) TRIP = null; return; }
    return; }
  if (T.k === 'private') {
    if (T.st === 'walk') { if ((!V.mv && trAt('office')) || el > 40000) { if (trCall(T.p0, 'priv')) h.alpha = 1; TRIP = null; } return; }
    return; }
  if (T.k === 'gone') {
    if (T.st === 'walk') { if ((!V.mv && trAt('office')) || el > 40000) { step('talk', { goal:'office' }); (T.lines.length ? T.lines : ['我回來了……']).forEach(t => bubble(t)); } return; }
    if (T.st === 'talk') { if (el > 3500) TRIP = null; return; }
    return; }
  if (T.k === 'jail') { if (el > 1600 && T.lines) { T.lines.forEach(t => bubble(t)); T.lines = null; } if (el > 4200) TRIP = null; }
}
// 時鐘：他在走的時候照平常走路的速度算（原本人不在畫面上就快轉），問你問題時照樣停
//   離線補算前收掉演出：只有真的要補算（隔了一輪以上）才收；切個分頁馬上回來照樣演完（檢查員 12/15）
//   tufa.js、tufa2.js 也包 slowMul（用 .tf／.tf2 記號），trip 等它們包好再包在最外面，並把記號帶著，免得它們再包一次（檢查員 12/15）
{ const hook = () => { if (typeof slowMul !== 'function' || slowMul.trip) return false;
    if (typeof tfSlowHook === 'function' && !slowMul.tf) return false; if (typeof tf2SlowHook === 'function' && !slowMul.tf2) return false;
    const s0 = slowMul;
    slowMul = function(){ const r = s0(); try { trTick(); if (r === 0) return 0; const T = TRIP, h = S && H(); if (!T || !h || offline || !S || S.q) return r;
      if (!heroHidden(h)) return r; return V.mv && trVil(h) ? Math.min(1, V.slow || 1) : 1; } catch (e) { console.error(e); return r; } };
    slowMul.tf = s0.tf; slowMul.tf2 = s0.tf2; slowMul.trip = 1; return true; };
  const cu = () => { if (typeof catchUp !== 'function' || catchUp.trip) return false; const c0 = catchUp; catchUp = function(base){ try { const now = tNow(), mins = (now - (base ?? S.lastSave ?? now)) / 60000; if (mins >= OFF_MIN_PER_DAY / WK && !offNewbie()) trFlush();   /* §A1-4 離線-1：新手期不補算，也不收 */ } catch (e) { console.error(e); } return c0.apply(this, arguments); }; catchUp.trip = 1; return true; };
  let a = hook(), b = cu(); if (!a || !b) { const iv = setInterval(() => { a = a || hook(); b = b || cu(); if (a && b) clearInterval(iv); }, 200); } }
setInterval(() => { try { trPend(); } catch (e) { console.error(e); } }, 1000);

// ---------- 鏡頭：他在走的那段跟著他（原本人不在就拉遠看整個村子） ----------
{ const w0 = worldCam; worldCam = function(h, hm, now){ const T = TRIP;
  if (!T && h === H() && trNoteOn() && V.pan == null && !(typeof vlkOn === 'function' && vlkOn(h)) && VD.home != null) { CAMLOCK = true; V.cx = null; return [VD.home, V_WALK + VOFF[VT.home || 0], Math.max(360 / 160, SH / (VH - VTOP))]; }
  if (!T || h !== H() || !heroHidden(h) || (V.pan != null) || (typeof vlkOn === 'function' && vlkOn(h))) return w0(h, hm, now);
  CAMLOCK = true; V.cx = null;   // 鏡頭鎖在他身上（原本人不在時會放開）
  if (T.ph === 'out' && T.st === 'drive' || T.ph === 'in' && T.st === 'coach') return [T.cx, V_WALK, Math.max(360 / 160, SH / (VH - VTOP))];
  if (hm === 'vil') { const p = villagePos(h); return [p[0], p[1], Math.max(360 / 160, SH / (VH - VTOP))]; }
  if (T.st === 'away') return [T.ax, T.ay, Math.max(360 / 160, SH / (VH + 3 * DH + 40))];
  return [h.x, h.y, Math.max(360 / 160, SH / (VH + 3 * DH + 40))]; }; }
// 屋裡那一格：他在走的時候不開；入獄改成牢房
{ const c0 = pipCtx; pipCtx = function(h){ if ((TRIP && h === H() && heroHidden(h)) || (h === H() && trTourOn(h)) || (h === H() && trNoteOn())) return null;   // 出走留了紙條：不開「不知道去了哪裡」那格，畫面停在他家門口
 const c = c0(h); if (c && c.k === 'gone' && h.jailed) return { k:'jail' }; return c; }; }
{ const c0 = pipCap; pipCap = function(h, c){ if (c && c.k === 'jail') return `${h.name}在牢裡服刑`; return c0(h, c); }; }
PIP_DRAW.jail = function(h, now){   // 牢房：石牆、小鐵窗、草蓆，他坐在上面；鐵欄杆在前面
  pR(0, 0, 100, 54, '#55505c'); for (let y = 3; y < 46; y += 7) { pR(0, y, 100, 1, '#47424e'); for (let x = (y % 14 ? 0 : 6); x < 100; x += 12) pR(x, y, 1, 7, '#47424e'); }
  pR(0, 46, 100, 8, '#3c3842'); hO(62, 8, 12, 9, rNight() ? '#1c2440' : '#a8d0ec'); [65, 68, 71].forEach(x => pR(x, 8, 1, 9, '#2a2630'));
  hO(18, 43, 30, 3, '#a08a50'); clwNoBack(() => drawSprite(ctx, h, 32, 45, false, now, { moving:false, crouch:true, noEmo:true, left:false }));
  if (Math.floor(now / 2400) % 3 === 0) emoAt('難過', 32, 22, now);
  for (let x = 4; x < 100; x += 9) pR(x, 0, 2, 54, '#24222a'); pR(0, 4, 100, 2, '#24222a'); };
// 左上他那格：演的時候寫他在做什麼
{ const l0 = legTxt; legTxt = function(h){ const T = TRIP; if (!T && h === H() && trTourOn(h)) return '去王都參加武鬥大會'; if (!T && h === H() && trNoteOn()) return `不知道去了哪裡，${HOME_B === 'home' ? '家' : '住的地方'}門上留了一張紙條`; if (T && h === H()) {
  if (T.ph === 'out') return T.st === 'away' ? ({ gone:'揹著行李，往遠處走了', private:'一個人往遠處走了' }[T.k] || '') : T.k === 'tour' ? (T.st === 'drive' ? '坐上馬車，去王都參加武鬥大會' : '走去驛馬車站，要去王都參加武鬥大會') : T.k === 'visit' ? (T.st === 'drive' ? '坐上馬車回老家' : h.kidGo ? `走去驛馬車站，要去看${h.kidGo}` : '揹著包袱走去驛馬車站') : T.k === 'fun' ? (T.st === 'drive' ? '坐上馬車，出發環遊大陸' : '揹著大包袱，開開心心走去驛馬車站') : T.k === 'jail' ? (T.st === 'walk' ? '衛兵來找他了' : '被衛兵帶走') : T.k === 'gone' ? '揹著行李走向村口' : '一個人走向村口';
  if (T.k === 'visit' && T.st === 'coach') return '坐馬車回來了';
  if (T.k === 'tour') return T.st === 'coach' ? '比完武鬥大會，坐馬車回來了' : '比完武鬥大會回來了';
  if (T.k === 'fun' && T.st === 'coach') return '環遊大陸，坐馬車回來了';
  if (T.k === 'private' && T.st === 'walk') return '從外面回來了';
  if (T.k === 'gone' && T.st === 'walk') return '低著頭走回來'; } return l0(h); }; }

// ---------- 畫 ----------
function trPack(x, y, left, big){ const d = left ? 1 : -1; tfPut(tfArt('pack'), x + d * 5, y - (big ? 3 : 5)); }   // 背在背上的包袱（v22.43 重畫：藍底白點方巾、上面打結，外框兩格；開發者 12/16「甲包袱可以」）
function trLamp(x, y, left, now){ const d = left ? -1 : 1, lx = Math.round(x + d * 6), ly = Math.round(y - 8), f = .16 + .04 * Math.sin(now / 160);
  ctx.fillStyle = `rgba(255,214,120,${f})`; ctx.beginPath(); ctx.arc(lx, ly, 16, 0, 7); ctx.fill(); tfPut(tfArt('lamp'), lx, ly + 5); }   // v22.43 提燈重畫（外框兩格），光暈照留
function trBasket(x, y, left){ const d = left ? -1 : 1, bx = Math.round(x + d * 6 - 2), by = Math.round(y - 9); tfPut(tfArt('basket'), bx + 2, by + 6); }   // v22.43 提籃重畫（水果放在編織籃裡，外框兩格）
function trSay(x, y, t){ try { pxSay(Math.round(x), Math.round(y), t); } catch (e) {} }
function trCoach(x, now, moving, a){ if (!ART.ride) return; ctx.save(); ctx.globalAlpha = a; drawRideSpr(ctx, 'coach_' + (moving ? Math.floor(now / 170) % 4 : 0), Math.round(x), V_WALK + 1, false); ctx.restore(); }
function trHero(h, x, y, now, o){ ctx.save(); ctx.globalAlpha = o.a ?? 1;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 8, 2.6, 0, 0, 7); ctx.fill();
  if (o.pack) trPack(x, y, o.left, o.big); clwNoBack(() => drawSprite(ctx, h, Math.round(x), Math.round(y), false, now, { moving:o.mv, left:o.left, noEmo:true, expr:o.expr }), o.pack);
  if (o.lamp) trLamp(x, y, o.left, now); if (o.basket) trBasket(x, y, o.left);
  if (cam.z > 1.4 && (o.a ?? 1) > .5) heroTag(ctx, h.name, x, y + 2); ctx.restore(); }
// 他人不在（狀態上），但畫面上還在走：照 V（村子）或 h（野外）的位置畫他
function trVilDraw(now){ const T = TRIP, h = S && H(); if (!T || !h || offline) return;
  const night = hourOf() >= 20 || hourOf() < 5.5;
  const car = trCar(T.k);
  if (T.ph === 'out' && car && T.st !== 'drive') trCoach(T.cx, now, T.cx > trCoachX() + .5, clamp((VD.gate + 34 - T.cx) / 20, 0, 1));   // 馬車從村口開進來，停在車站等
  if (T.ph === 'out' && car && T.st === 'drive') { const a = clamp((VD.gate + 40 - T.cx) / 24, 0, 1); trCoach(T.cx, now, true, a); return; }
  if (T.ph === 'in' && car) { if (T.st === 'coach') { trCoach(T.cx, now, true, clamp((VD.gate + 34 - T.cx) / 20, 0, 1)); return; }
    if (T.ct) trCoach(trCoachX() + (T.cl || 0), now, (T.cl || 0) > 0, clamp(1 - (T.cl || 0) / 80, 0, 1)); }
  if (T.ph === 'out' && T.k === 'private' && trVil(h)) { const st = T.st === 'exit', el = T.c - T.t, go = st && el > 1700 ? Math.min(1, (el - 1700) / 1600) : 0, cm = Math.max(0, 1 - (T.c - T.t0) / 2000), x = VD.gate + 10 + go * 22 + cm * 24;   // 斗篷人從村口外走進來，在村口等
    ctx.save(); ctx.globalAlpha = Math.min(1 - go, 1 - cm * .9); drawSprite(ctx, TRIP_HOOD, Math.round(x), V_WALK, false, now, { moving:go > 0 || cm > 0, left:!go, noEmo:true }); ctx.restore();
    if (st && el < 1700) trSay(x, V_WALK - 30, '東西帶了嗎？'); }
  if (T.k === 'jail' && T.ph === 'out' && trVil(h)) { const el = T.c - T.t, ex = T.st === 'exit' ? Math.min(1, el / 1600) : 0;
    const xs = T.st === 'walk' ? [T.gx, T.gx + 10] : [villagePos(h)[0] - 12 + ex * 22, villagePos(h)[0] + 12 + ex * 22], mv = T.st === 'walk' ? Math.abs(T.gx - (V.x + 12)) > 2 : T.st !== 'stop' && (V.mv || T.st === 'exit');
    ctx.save(); ctx.globalAlpha = 1 - ex; xs.forEach((x, i) => drawSprite(ctx, TRIP_GD[i], Math.round(x), V_WALK, false, now, { moving:mv, left:T.st === 'walk' || T.st === 'stop' ? (i ? true : x > villagePos(h)[0]) : false, noEmo:true })); ctx.restore();
    if (T.st === 'stop') trSay(xs[1], V_WALK - 30, '跟我們走一趟'); }
  if (T.k === 'jail' && T.ph === 'in') { const el = T.c - T.t, cm = Math.max(0, 1 - el / 900), go = el > 2400 ? Math.min(1, (el - 2400) / 1600) : 0;   // 衛兵從村口外送他進來，站一下就走
    ctx.save(); ctx.globalAlpha = Math.min(1 - go, 1 - cm * .9); drawSprite(ctx, TRIP_GD[0], Math.round(VD.gate + 8 + go * 22 + cm * 20), V_WALK, false, now, { moving:go > 0 || cm > 0, left:!go, noEmo:true }); ctx.restore(); }
  if ((T.k === 'gone' || ((T.k === 'visit' || T.k === 'fun') && T.gift && !T.me)) && T.ph === 'in' && ['walk', 'talk'].includes(T.st) && !S.agOut && V.x != null) {   // 你從事務所走出來門口等他，說完話再進去
    const d = Math.abs(V.x - VD.office), el = T.c - T.t, a = T.st === 'talk' ? Math.min(1, Math.max(0, (T.k === 'gone' ? 3500 : T.bye != null ? T.bye + 500 : 1e6) - el) / 500) : clamp((70 - d) / 30, 0, 1);
    if (a > 0) { const ox = VD.office - 2 - 10 * a; ctx.save(); ctx.globalAlpha = a; drawSprite(ctx, bossP(), Math.round(ox), V_WALK, false, now, { moving:T.st === 'walk' && a < 1, left:false, noEmo:true }); ctx.restore();
      if (T.st === 'talk' && a > .8 && T.fam !== 'gone' && T.fam !== 'late') emoAt('開心', ox, V_WALK - 22, now); } }
  if (!heroHidden(h) || !trVil(h) || V.x == null) return;
  // 他：從屋裡、門前小路走出來（淡入），沿著街走
  const [x, y] = villagePos(h), el = T.c - T.t; let a = V.pk ? V.fa : 1, left = V.left, mv = V.mv, dx = 0;
  if (T.ph === 'out') {
    if (car && T.st === 'board') { a = 1 - Math.min(1, el / 700); left = false; }
    if (car && T.st === 'drive') return;
    if (T.st === 'exit') { const L = T.k === 'gone' ? 1400 : T.k === 'private' ? 1700 : 0, k = el > L ? Math.min(1, (el - L) / 1600) : 0;
      if (T.k === 'gone' && el < L) { left = el > 300 && el < L - 200; mv = false; }   // 回頭看一眼
      else if (T.k === 'private' && el < L) { left = false; mv = false; } else { left = false; mv = true; dx = k * 22; a = 1 - k; } }
    if (T.k === 'private' && T.st === 'walk' && mv && Math.floor(now / 1300) % 3 === 2) { left = !left; mv = false; }   // 東張西望
    if (T.k === 'jail' && T.st === 'stop') mv = false;
    if (T.me && T.k === 'visit') { if (T.wild && T.tv == null) T.tv = T.c; const j = Math.min(1, (T.c - (T.tv ?? T.t0)) / 2500), tx = x - (left ? -18 : 18), bx = VD.office + (tx - VD.office) * j, ba = T.st === 'board' ? a : Math.min(1, .3 + j);   // 陪他回老家：你從事務所走過來，走在他旁邊
      ctx.save(); ctx.globalAlpha = ba; drawSprite(ctx, bossP(), Math.round(bx), y, false, now, { moving:mv || j < 1, left:j < 1 ? tx < VD.office : left, noEmo:true }); ctx.restore(); }
    trHero(h, x + dx, y, now, { mv, left, a, pack:T.k !== 'jail', big:T.k === 'gone' || T.k === 'fun', lamp:T.k === 'gone' && night });
    if (T.k === 'fun' && T.st === 'walk' && Math.floor(T.c / 2000) % 2) emoAt('開心', x, y - 24, now);
    if (T.k === 'fun' && T.st === 'walk' && T.c - T.t0 < 2600) trSay(x, y - 24, '我出發囉！');
    if (T.k === 'gone' && T.st === 'exit' && el > 300 && el < 1200) emoAt('難過', x, y - 24, now);
    if (T.k === 'private' && T.st === 'walk' && Math.floor(now / 1300) % 3 === 2) emoAt('疑惑', x, y - 24, now);
    if (T.k === 'jail' && !['walk', 'stop'].includes(T.st)) emoAt('難過', x + dx, y - 24, now);
    if (T.k === 'tour' && T.st === 'walk' && el < 2600) trSay(x, y - 24, '我去比賽了！');
    if (T.k === 'visit' && T.st === 'walk' && el < 2600) trSay(x, y - 24, T.me ? '走吧，車快來了' : '我很快就回來');
    return; }
  if (T.k === 'private' && T.st === 'walk') { trHero(h, x, y, now, { mv, left, a, pack:true }); if (Math.floor(now / 1800) % 2) emoAt('流血', x, y - 24, now); }
}
// 回老家帶土產（他回來之後已經不是「不在」了，土產籃子畫在他前面）
function trFrontDraw(now){ const T = TRIP, h = S && H(); if (!T || !h || offline || heroHidden(h) || !trVil(h) || V.inside || V.pk) return;
  const [x, y] = villagePos(h);
  if (T.ph === 'in' && T.k === 'visit' && T.gift && ['walk', 'talk'].includes(T.st)) { if (T.fam !== 'late') trBasket(x, y, V.left); if (T.me) { const fa = T.st === 'talk' ? clamp(((T.bye != null ? T.bye + 500 : 1e6) - (T.c - T.t)) / 500, 0, 1) : 1;   // 陪他回來：你走到事務所就進去
      ctx.save(); ctx.globalAlpha = fa; drawSprite(ctx, bossP(), Math.round(x + (V.left ? 18 : -18)), y, false, now, { moving:V.mv, left:V.left, noEmo:true }); ctx.restore(); } }
  if (T.ph === 'in' && T.k === 'fun' && T.st === 'walk' && Math.floor(T.c / 2000) % 2) emoAt('開心', x, y - 24, now);
  if (T.ph === 'in' && T.k === 'visit' && T.st === 'off' && T.me) drawSprite(ctx, bossP(), Math.round(x - 18), y, false, now, { moving:false, left:false, noEmo:true });
  if (T.ph === 'in' && (T.k === 'gone' || T.k === 'jail') && T.st !== 'talk' && Math.floor(now / 2000) % 2) emoAt('難過', x, y - 24, now);
}
function trWildDraw(now){ const T = TRIP, h = S && H(); if (!T || !h || offline || T.ph !== 'out' || trVil(h) || !heroHidden(h)) return;
  if (T.st === 'away') { const k = Math.min(1, (T.c - T.t) / 2600); trHero(h, T.ax + k * 26, T.ay, now, { mv:true, left:false, a:1 - k, pack:true, big:T.k === 'gone' }); return; }
  trHero(h, h.x, h.y, now, { mv:Math.abs(h.tx - h.x) > 1, left:h.tx < h.x, pack:trCar(T.k) }); if (T.k === 'visit' && T.c - T.t0 < 2600) trSay(h.x, h.y - 24, '我得趕回去……');
  if (T.k === 'jail') emoAt('緊張', h.x, h.y - 24, now); }
// 出走後他家門上的紙條：點了看
function trNoteOn(){ const h = S && H(); return !!h && !!h.gNote && h.act === 'gone' && !h.jailed && !(TRIP && TRIP.k === 'gone'); }
let TRIP_NR = null;
function trNoteDraw(now){ TRIP_NR = null; if (!trNoteOn() || VD.home == null) return; const x = Math.round(VD.home + 3), y = Math.round(V_DOOR + VOFF[VT.home || 0] - 12), b = Math.sin(now / 600) > .9 ? 1 : 0;
  pR2(x - 2, y - 2, 9, 10, '#3f2631'); pR2(x - 1, y - 1, 7, 8, '#f4eee0'); pR2(x, y + 1, 5, 1, '#8a7a6a'); pR2(x, y + 3, 4, 1, '#8a7a6a'); pR2(x, y + 5, 5, 1, '#8a7a6a'); pR2(x + 2, y - 2 - b, 1, 2, '#c0703a');
  TRIP_NR = [x - 8, y - 8, 22, 22]; }
{ const m0 = mapClick; mapClick = function(x, y){ const r = TRIP_NR, h = S && H(); if (r && trNoteOn() && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) {
    openPop(`<div style="background:#f4eee0;color:#3f2631;border:2px solid #3f2631;padding:14px 16px;font-size:16px;line-height:1.7">${esc(h.gNote.t)}<div style="text-align:right;margin-top:8px">── ${esc(h.name)}</div></div>`, `紙條・貼在${esc(h.name)}${HOME_B === 'home' ? '家' : '住的地方'}門上`, '信'); return; }
  return m0(x, y); }; }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { trNoteDraw(now); trVilDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const f0 = drawVilFront; drawVilFront = function(now){ f0(now); try { trFrontDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const t0 = drawThings; drawThings = function(now, view){ t0(now, view); if (view !== 'wild') return; try { trWildDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
