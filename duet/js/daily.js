// §I4-9　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · daily.js：每天固定時間的小事真的演一段（開發者 12/15「繼續」→ 草圖「可以」；宿醉先照推薦的甲：真的賴床到快中午）
//   草圖 docs/草圖/草圖_每天固定時間的小事.png；規則：遊戲畫面為重，不可為了簡單省去動畫；自己畫的小東西外框一律兩格粗
//   九件：早起練功、宿醉、村口送行、送便當、午後雷陣雨、回村路上被搶、河邊約會、失眠、狗仔（data.js TEV）
//   到了那個時間，他看得到就演 5～10 秒，演到該寫結果的那一刻才照原本的規則加減數值、寫訊息；
//   看不到（在屋裡、在打怪、在趕路、別的演出正在演）就等一下，等太久就照舊只寫訊息。你不在（補算）時照舊。
//   村子裡的用人生大事那套（鏡頭移過去、時鐘停住）；野外的用突發事件那套（在他站的地方演、看得到時鐘才停）
'use strict';
let DLY_T = null;
const dlyWho = h => h ? `${h.name}|${h.age}|${h.gen ?? ''}` : '';
const DLY_F0 = {};
const DLY_TO = { dawnRun:7, sendoff:7, lunch:13.6, storm:-.3, robbed:20.2, date:21, insomnia:24.6, paparazzi:25 };   // 負的＝從那一刻起最多等多久（雷陣雨要馬上照個性回家／滑倒，不能拖著繼續打怪）
const DLY_P = {
  band0:{ seed:'dly-band0', name:'', sex:'m', age:28, _cloth:'#2a2d38' }, band1:{ seed:'dly-band1', name:'', sex:'m', age:37, _cloth:'#5a2a2a' },
  rep:{ seed:'dly-rep', name:'', sex:'m', age:35, _cloth:'#6a6a7a' } };
const dlyK = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const dlyIn = (p, a, b) => p >= a && p < b;
const dlyDry = () => typeof f9Wet !== 'function' || !f9Wet();   // 沒下雨才寫「看夕陽」、畫夕陽（§I4-10-雨）
const dlySp = (o, x, y, now, opt) => drawSprite(ctx, o, Math.round(x), Math.round(y), !!(opt && opt.lying), now, Object.assign({ moving:false, left:false, noEmo:true }, opt || {}));
const dlyFade = (a, f) => { ctx.save(); ctx.globalAlpha *= Math.max(0, Math.min(1, a)); try { f(); } finally { ctx.restore(); } };
function dlySay(x, y, t){ if (t) akSay(Math.round(x), Math.round(y), t); }   // §美-1 v23.09（第 11 條）：跟平常說話同一種泡泡
const dlyHS = t => { try { return typeof heroSay === 'function' ? heroSay(t) : t; } catch (e) { return t; } };

// ---------- 自己畫的小東西（先整組描兩格粗的外框，再填色：lifev.js 的 lfeArt） ----------
const dlyBento = (x, y, open) => open ? lfeArt(x, y, [[0, 0, 9, 4, '#c0563f'], [1, 0, 3, 2, '#f4f0e0'], [5, 0, 3, 1, '#f2c14e'], [5, 1, 3, 1, '#6fbf5f']]) : lfeArt(x, y, [[0, 0, 9, 5, '#c0563f'], [0, 0, 9, 1, '#e8dcc0'], [4, 1, 1, 4, '#f2c14e']]);
const dlyPack = (x, y) => lfeArt(x, y, [[0, -8, 5, 8, '#8a5a30'], [1, -9, 3, 1, '#5a3a20'], [1, -5, 3, 1, '#5a3a20']]);
const dlyCoin = (x, y) => lfeArt(x, y, [[0, 0, 2, 2, '#f2c14e'], [0, 0, 1, 1, '#fff2b0']]);
const dlyPurse = (x, y) => lfeArt(x, y, [[0, -5, 6, 5, '#8a5a30'], [1, -6, 4, 1, '#5a3a20'], [2, -3, 2, 1, '#f2c14e']]);
const dlyLeaf = (x, y) => lfeArt(x, y, [[0, 0, 12, 2, '#4a9a4a'], [2, -1, 8, 1, '#6abf5a'], [5, 2, 1, 4, '#3a6a2a']]);
const dlyBarrel = (x, y) => lfeArt(x, y, [[0, -11, 9, 11, '#8a5a30'], [0, -9, 9, 1, '#5a3a20'], [0, -3, 9, 1, '#5a3a20']]);
const dlyBlade = (x, y) => lfeArt(x, y, [[0, -12, 2, 9, '#d8dde8'], [-2, -3, 6, 2, '#8a6a30']]);
function dlyCam(x, y, flash){ akHalf(tfArt('camera'), x + 3, y + 7);   /* §美-1 v23.09（第 21 條）：縮成一半，拿在手上 */   // v22.43 相機重畫（大鏡頭、閃光燈、觀景窗，外框兩格；開發者 12/16「新圖可以」）
  if (flash) { ctx.save(); ctx.fillStyle = 'rgba(255,255,230,.6)'; ctx.beginPath(); ctx.arc(x + 3, y + 3, 9, 0, 7); ctx.fill(); ctx.restore(); } }
function dlySweat(x, y, now){ const k = (now % 600) / 600; dlyFade(1 - k, () => lfeArt(x, y + k * 6, [[0, 0, 1, 2, '#9ad8ff']])); }
function dlyPuff(x, y, el){ for (let i = 0; i < 2; i++) { const k = ((el / 900) + i / 2) % 1; dlyFade(1 - k, () => lfeArt(x + k * 8, y - k * 5, [[0, 0, 2, 1, '#eef2fa']])); } }
function dlySunset(x, y){ ctx.save(); ctx.fillStyle = 'rgba(255,140,60,.2)'; ctx.fillRect(x - 400, y - 300, 800, 400); ctx.restore(); }

// ---------- 說的話：原本的規則會叫他說一句，先收起來，在演出裡用泡泡說（下面「對話」照樣記一行） ----------
function dlyCap(f){ const prev = SAYQ; SAYQ = []; let q = []; try { f(); } finally { q = SAYQ || []; SAYQ = prev; }
  q.forEach(t => { try { if (S) { S.recentL = S.recentL || []; S.recentL.push(t); if (S.recentL.length > 90) S.recentL.shift(); } if (typeof talkNow === 'function' && talkNow()) addMsg('hero', t); } catch (e) {} }); return q; }
// 演到該寫結果的那一刻：照原本的規則算（演出中寫的訊息不要再叫村民另外走過來說）
function dlyCue(T){ if (!T || T.fired) return; T.fired = 1; if (!S || !T.pre || S.dlyP !== T.pre) return; S.dlyP = null; const h = H(); if (!h) return;   // 已經照舊寫掉（補算、換人）的不再算一次
  const r0 = TF_RUN; TF_RUN = 1; try { T.said = dlyCap(() => T.D.apply(T, h)); } catch (e) { console.error(e); } finally { TF_RUN = r0; }
  T.saidAt = T.p || 0; if (!offline) try { renderAll(); } catch (e) {} }
const dlySaid = (T, p, ms) => T.said && T.said.length && p >= T.saidAt && p < T.saidAt + (ms || 3200) ? T.said[0] : null;

// ---------- 什麼時候能演 ----------
const dlyMine = () => !!((typeof LFE !== 'undefined' && LFE && LFE.k === 'dly') || (typeof TS !== 'undefined' && TS && String(TS.k).startsWith('dly_')));
const dlyVilOk = (h, inOk) => !offline && !!h && !arTwo(h) /* §A3-10-約 正在跟人對打 */ && heroMapRaw(h) === 'vil' && !heroHidden(h) && !LFE && !bagFxOn() && !lfeBusy() && lfeRun() && !['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act)
  && VD.gate != null && V.x != null && !V.st && (!V.pk || (inOk && V.inside === 'home')) && !h.fighting && !h.leg && !h.dlv && (!V.inside || (inOk && V.inside === 'home')) && !(typeof tourRound === 'function' && S.tourShow && tourRound() >= 0);
const dlyWildOk = (h, legOk, road) => !offline && !!h && !h.hw /* §D4-2：受傷走回來的路上不演 */ && !TS && heroMap(h) !== 'vil' && !heroHidden(h) && !h.fighting && !h.dlv && !(typeof sleeping === 'function' && sleeping()) && (!road || tfRoad(h)) && (legOk || !h.leg) && !tfBusy() && !tfOther() && !(typeof sitOn === 'function' && sitOn(h)) && !(typeof guardOn === 'function' && guardOn(h)) && tfSeen(...tfHeroXY(h));

// 村子裡：借人生大事的演出（鏡頭、停時鐘、把用到的村民從街上收起來、演完站回去）
LFED.dly = { x:it => it.T.x, get t(){ return DLY_T ? DLY_T.t : 0; }, get crowd(){ return DLY_T ? DLY_T.crowd || 0 : 0; },
  dur:L => L.it.T.dur, leg:L => L.it.T.leg || L.it.T.D.leg, ids:it => it.T.ids || [],
  start:(L, h) => { const T = L.it.T; T.L = L; if (T.endX != null) L.endX = T.endX; if (T.endT != null) L.endT = T.endT; },
  draw(L, el, now, h){ const T = L.it.T; T.p = el; T.crowdN = L.crowd; T.D.draw(T, el, now, h); const P = T.D.pose ? T.D.pose(T, el, now) : null;
    if (P && !P.hide) { const x = T.x + (P.dx || 0), y = T.y + (P.dy || 0), o = Object.assign({}, P.opt || {}, { lying:!!P.lie });
      dlyFade(P.a == null ? 1 : P.a, () => { dlySp(h, x, y, now, o); if (P.prop) P.prop(x, y, !!o.left, now); }); }
    if (T.D.top) T.D.top(T, el, now, h);
    if (el >= T.cue) dlyCue(T); } };
{ const e0 = lfeEnd; lfeEnd = function(skip){ const L = LFE, T = L && L.k === 'dly' ? L.it.T : null; if (T) { dlyCue(T); if (LFE !== L) return; } const r = e0.apply(this, arguments);
  if (T && T.keepIn && !offline) { const h = H(); if (h && heroMapRaw(h) === 'vil') { V.inside = T.keepIn; V.x = VD[T.keepIn]; V.t = VT[T.keepIn] || 0; } }   // 他本來在屋裡睡：演完回屋裡
  return r; }; }
function dlyStartV(T, h){ T.y = V_WALK + VOFF[T.t || 0]; T.far = 110; DLY_T = T; try { lfeStart({ k:'dly', T, id:T.pid }, 0); } finally { DLY_T = null; } }
// 野外：在他站的地方演（突發事件那套）
function dlyStartW(T, h){ const D = T.D;
  tfScene({ k:'dly_' + T.k, ids:[], mk:TT => { Object.assign(TT, { D, ek:T.k, pre:T.pre, pid:T.pid }); if (D.mk) D.mk(TT, h); TT.cues = [[TT.cue, () => dlyCue(TT)]]; },
    draw:(p, now) => { if (TS) { TS.p = p; TS.D.draw(TS, p, now, H()); if (TS.D.top) TS.D.top(TS, p, now, H()); } },
    pose:(p, now) => { const T2 = TS; if (!T2 || !T2.D.pose) return null; const P = T2.D.pose(T2, p, now); if (!P) return null; const pr = P.prop;
      return { opt:Object.assign({ noEmo:true }, P.opt || {}), dx:P.dx || 0, dy:P.dy || 0, lie:P.lie ? true : null, prop:pr ? (x, y, l, n) => pr(x, y, l, n) : null }; } }); }

// 先排著：到了能演的時候才演；過了時間（或換了一天）就照原本的只寫訊息
function dlyTry(P, h){ if (P.slip && gateHm(h)) P.slip = 0;   /* §D4-3：先抽到滑倒、後來打贏守門：不滑倒 */ const D = DLYD[P.k]; if (!D || dlyMine()) return false; if (P.from != null && hourOf() < P.from) return false;
  const w = D.where(h, P); if (!w) return false; const T = { k:P.k, D, pre:P, p:0, fired:0 };
  if (w === 'vil') { if (!dlyVilOk(h, D.inOk)) return false; D.mkV(T, h); dlyStartV(T, h); return true; }
  if (!dlyWildOk(h, D.legOk, D.road)) return false; dlyStartW(T, h); return true; }
function dlyFlush(){ const P = S && S.dlyP; if (!P) return; S.dlyP = null; const h = H(), D = DLYD[P.k]; if (!h || !D) return; if (P.slip && gateHm(h)) P.slip = 0;
  try { D.apply({ k:P.k, D, pre:P }, h); } catch (e) { console.error(e); } if (!offline) try { renderAll(); } catch (e) {} }
function dlyPoll(){ if (!S || offline) return; const h = H(); if (!h) return; const P = S.dlyP; if (!P || dlyMine()) return;
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) { S.dlyP = null; return; }
  if (P.hn != null && P.hn !== dlyWho(h)) { S.dlyP = null; return; }   // 換了一位勇者：上一位的事不算到新的身上
  if (P.k === 'lunch' && gbDay(h)) { S.dlyP = null; return; }   // 剛決定去打守門：便當不送了（§D4-3）
  if (P.wk === dk() && arTwo(h)) P.to = Math.max(P.to, hourOf() + .6);   // §A3-10-約：打完才演，不在對打時直接寫掉
  if (P.wk !== dk() || hourOf() > P.to) { dlyFlush(); return; }
  dlyTry(P, h); }
setInterval(() => { try { dlyPoll(); } catch (e) { console.error(e); } }, 500);
// 每一件的時間到了：先排著、能演就馬上演
function dlyHook(k, pre){ const e = TEV.find(x => x.k === k); if (!e) return; const f0 = e.fire; DLY_F0[k] = f0;
  e.fire = function(h){ if (offline || !S || !h) return f0.apply(this, arguments);
    try { if (S.dlyP) dlyFlush(); const hr = hourOf(); const t0 = DLY_TO[k] || hr + 1; S.dlyP = Object.assign({ k, wk:dk(), hn:dlyWho(h), to:t0 < 0 ? hr - t0 : Math.max(hr + .6, t0) }, pre ? pre(h) : {}); dlyTry(S.dlyP, h); } catch (er) { console.error(er); S.dlyP = null; return f0.apply(this, arguments); } }; }
// 離線補算之前：排著的照舊寫掉
{ let on = false; const cu = () => { if (on || typeof catchUp !== 'function') return on; const c0 = catchUp;
    catchUp = function(base){ try { if (typeof tfWillCatch === 'function' && tfWillCatch(base) && S) { if (LFE && LFE.k === 'dly') lfeEnd(1); else if (TS && String(TS.k).startsWith('dly_')) tfSceneEnd(true); if (S.dlyP) dlyFlush(); } } catch (e) { console.error(e); } return c0.apply(this, arguments); };
    ['raid', 'trip'].forEach(x => { if (c0[x]) catchUp[x] = c0[x]; }); return (on = true); };
  if (!cu()) { const iv = setInterval(() => { if (cu()) clearInterval(iv); }, 200); } }

// ---------- 遇到強盜的規則（§I4-9-路；數字方絢 12/30 定） ----------
//   打：戰力不到草原那層建議戰力 1.5 倍 15%、1.5～3 倍 35%、3 倍以上 60%；贏心情 +6；輸被搶錢包 20～50%、心情 -8、壓力 +6，另外 20% 受輕傷
//   給錢：錢包 15%、心情 -4；跑：50% 跑掉不扣錢，沒跑掉照樣被搶（心情 -8、壓力 +6，不受傷）；沒選照主個性：勇敢、熱血、好勝打；謹慎、膽小給錢；其他跑
const RB = { lo:1.5, hi:3, p:[.15, .35, .6], rob:[.2, .5], hurt:.2, pay:.15, run:.5, winMood:6, loseMood:-8, loseStress:6, payMood:-4, min:150 };
const rbPw = h => { const r = power(h) / Math.max(1, zD(0)); return r >= RB.hi ? RB.p[2] : r >= RB.lo ? RB.p[1] : RB.p[0]; };
const rbAuto = h => ['brave', 'hot', 'proud'].includes(h.trait) ? 0 : ['careful', 'timid'].includes(h.trait) ? 1 : 2;
// 結果只抽一次，存在 P（S.dlyP）上；i＝0 打、1 給錢、2 跑，負的＝他自己照個性選
function rbDecide(P, h, i){ if (!P || P.mode) return; const a = i >= 0 && i <= 2 ? i : rbAuto(h), w = Math.max(0, Math.round(h.wallet)), rob = () => Math.round(w * rand(RB.rob[0], RB.rob[1])); P.auto = i >= 0 && i <= 2 ? 0 : 1; P.pick = a;
  if (a === 0) { if (chance(P.pw != null ? P.pw : rbPw(h))) P.mode = 'win'; else { P.mode = 'lose'; P.l = rob(); P.hurt = chance(RB.hurt) ? 1 : 0; } }
  else if (a === 1) { P.mode = 'pay'; P.l = P.payAmt != null ? Math.min(P.payAmt, w) : Math.round(w * RB.pay); }
  else if (chance(RB.run)) P.mode = 'ran'; else { P.mode = 'caught'; P.l = rob(); } }
function rbHurt(P, h){ if (!P || P.hurtDone) return; P.hurtDone = 1; P.hurtLater = 0; if (H() !== h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; try { injure('light', '被強盜打傷'); } catch (e) { console.error(e); } }
// 問你的那一題（不排隊、不算每週小事的額度；結果寫掉的時候一起收）
const rbQ = q => !!q && q.key === 'robAsk';
function rbUnask(){ if (!S) return; let ch = 0; if (rbQ(S.q)) { S.q = null; ch = 1; } if (S.qq && S.qq.some(rbQ)) { S.qq = S.qq.filter(q => !rbQ(q)); ch = 1; } if (ch && !offline) try { renderReplies(); } catch (e) {} }
function rbAsk(P, h){ P.asked = 1; P.pw = rbPw(h); P.payAmt = Math.round(Math.max(0, h.wallet) * RB.pay);
  if (S.agOut) { rbDecide(P, h, -1); try { sysSee(`（你不在村子，${h.name}只能自己決定）`); } catch (e) {} return; }   // 你出門了：跟頭上的「？」一樣，沒辦法當面說
  S.q = { key:'robAsk', text:`（回村的路上，兩個強盜攔住${h.name}：「錢留下！」${h.name}看向你，等你一句話。）`, opts:[`跟他們打（勝算 ${Math.round(P.pw * 100)}%，輸了被搶）`, `給錢（付 ${fmt(P.payAmt)} 金，一定沒事）`, `快跑（${Math.round(RB.run * 100)}% 跑得掉，沒跑掉被搶）`], data:{ me:1, nt:`（你沒出聲，${h.name}自己決定）`, hn:dlyWho(h) }, until:S.day + 2 };
  try { if (typeof statPop === 'function' && statPop('q')) S.q.stc = 1; renderReplies(); } catch (e) { console.error(e); } }
QH.robAsk = function(i, d){ const P = S && S.dlyP, h = H(); if (!P || P.k !== 'robbed' || P.mode || !h || (d && d.hn && d.hn !== dlyWho(h))) return;   // 這件事已經結掉、換了勇者：不再算一次
  rbDecide(P, h, i); if (i === -1) P.auto = 1; };

// ---------- 九件的演法 ----------
const dlyHomeX = () => VD.home, dlyHomeT = () => VT.home || 0;
// 他從家門口走出來（本來在屋裡才演這段）
const dlyOut = (T, p, a, b) => T.wasIn ? { a:dlyK(p, a, b), dx:-10 + 10 * dlyK(p, a, b), mv:p < b } : { a:1, dx:0, mv:false };
const DLYD = {
  // ① 早起練功：天還沒亮，在家門口一下一下揮劍，頭上冒汗、呼出白氣；練完擦汗
  dawnRun:{ leg:'天還沒亮，在家門口練功', inOk:1, where:h => heroMapRaw(h) === 'vil' ? 'vil' : null,
    mkV:(T, h) => { T.wasIn = V.inside === 'home'; T.x = dlyHomeX() + 14; T.t = dlyHomeT(); T.dur = 8200; T.cue = 6000; T.endX = T.x; },
    apply:(T, h) => DLY_F0.dawnRun(h),
    draw(T, p, now){ ctx.save(); ctx.fillStyle = `rgba(40,50,120,${.3 - .12 * dlyK(p, 0, T.dur)})`; ctx.fillRect(T.x - 400, T.y - 300, 800, 400); ctx.restore(); if (dlyIn(p, 1600, 4600)) dlySay(T.x, T.y - 40, '（天還沒亮，練功）'); },
    pose(T, p, now){ const o = dlyOut(T, p, 0, 1000), sw = dlyIn(p, 1200, 5800);
      return { a:o.a, dx:o.dx, opt:{ moving:o.mv, left:false, atkT:sw ? now - ((p - 1200) % 650) : undefined, expr:p > 6000 ? 'happy' : 'serious' },
        prop:(x, y, l, n) => { if (sw) { dlySweat(x + 6, y - 22, n); dlyPuff(x + 7, y - 15, p); } if (p >= 6000) { emoAt('開心', x, y - 24, n); if (p < 7600) dlySay(x, y - 40, dlyHS('呼……好，出門前再喝口水')); } } }; } },
  // ② 宿醉（甲）：一早就回屋裡躺著，快中午才抱著頭、頂著濕毛巾、搖搖晃晃從家裡走出來
  hangover:{ leg:'宿醉，抱著頭走出家門', inOk:1, where:h => heroMapRaw(h) === 'vil' ? 'vil' : 'wild',
    mkV:(T, h) => { T.wasIn = V.inside === 'home'; T.x = dlyHomeX() + 10; T.t = dlyHomeT(); T.dur = 7600; T.cue = 2600; T.endX = T.x + 6; },
    mk:(T, h) => { T.wasIn = false; T.dur = 6400; T.cue = 2200; },
    apply:(T, h) => { h.dlyHangUp = dk(); DLY_F0.hangover(h); },
    draw(T, p, now){ if (dlyIn(p, 300, 2400)) dlySay(T.x, T.y - 40, '（宿醉，賴床賴到快中午）'); },
    pose(T, p, now){ const o = dlyOut(T, p, 0, 1400), wob = Math.sin(p / 260) * 3;
      return { a:o.a, dx:o.dx + (p > 1400 ? wob : 0), opt:{ moving:p > 1400 && p < 6000, left:Math.sin(p / 520) < 0, expr:'sick' },
        prop:(x, y, l, n) => { akPut(ctx, akTowel(), x, y - 10); akStars(x, y - 22, n); emoAt('好痛', x + 1, y - 31, n);   /* §美-1 v23.09（第 22 條）：毛巾敷在額頭上，星星分開繞著頭轉 */ const t = dlySaid(T, p, 4200); if (t) dlySay(x, y - 44, t); } }; } },
  // ③ 村口送行：村民在村口兩邊排好揮手，他背著行李從中間走出去
  sendoff:{ leg:'在村口接受村民送行', inOk:1, where:h => heroMapRaw(h) === 'vil' ? 'vil' : null,
    mkV:(T, h) => { T.wasIn = false; T.x = VD.gate - 40; T.t = 0; T.dur = 9400; T.cue = 6400; T.endX = VD.gate - 10; T.crowd = 6; },
    apply:(T, h) => { DLY_F0.sendoff(h); if (S) S.dlySend = dk(); },
    draw(T, p, now){ const X = T.x, Y = T.y, sp = [-54, -42, -30, 30, 42, 54];
      sp.forEach((d, i) => { const n = (T.L && T.L.crowd[i]) || lfeGen(i + 1), wave = Math.floor(now / 320 + i) % 2 === 0;
        dlySp(n, X + d, Y - (p > 2600 && wave ? 2 : 0), now, { left:d > 0, moving:false, expr:'happy' }); const um = f9UmbIf(n, X + d, Y, now, false, d < 0) /* §I4-10-雨：下雨時送行的人撐傘，外側那隻手拿 */; if (p > 2600 && (i === 1 || i === 4)) emoAt(i === 1 ? '開心' : '緊張', X + d, Y - 24 - um, now); });
      if (dlyIn(p, 2600, 4800)) dlySay(X - 42, Y - 36 - (f9Wet() ? 10 : 0), '一路小心！'); if (dlyIn(p, 4800, 6800)) dlySay(X + 42, Y - 36 - (f9Wet() ? 10 : 0), '早點回來喔！'); },
    pose(T, p, now){ const k = dlyK(p, 0, 7600), dx = -110 + 130 * k;
      return { dx, opt:{ moving:p < 7600, left:false, expr:'happy' }, prop:(x, y, l, n) => { dlyPack(x + (l ? 6 : -7), y - 5); if (p > 5000) { emoAt('開心', x, y - 24, n); if (p > 6600) dlySay(x, y - 40, dlyHS('大家，我出發了！')); } } }; } },
  // ④ 送便當：伴侶提著便當從村子那邊走過來，兩人蹲在路邊吃、冒愛心，吃完伴侶走回村子
  lunch:{ leg:'跟伴侶在路邊吃便當', road:1, where:h => heroMapRaw(h) === 'vil' ? null : 'wild', legOk:0,
    mk:(T, h) => { T.pid = T.pre.pid; T.side = h.x > GX ? -1 : 1; T.Wk = Math.round((T.far - 14) / .05); T.E = T.Wk + 6800; T.dur = T.E + T.Wk; T.cue = T.Wk + 2600; },
    apply:(T, h) => { const p = npc(T.pre.pid), Z = ZONES[T.pre.z]; if (!p || !p.alive) return; adj('mood', 5); adj('stress', -5); affAdd(p.id, 2); ev('good', '便當', `${p.name}把便當送到${Z ? Z.n : '野外'}給${h.name}`); },   // 跟 data.js 一樣的數字；伴侶、地點用排定那一刻的
    draw(T, p, now, h){ const n = npc(T.pid); if (!n) return; const w = tfWalk(p, T.Wk, T.E, 12, T.side), sit = !w.mv, y = T.y;
      dlySp(n, w.x, y, now, { moving:w.mv, left:w.left, crouch:sit, expr:'happy' });
      if (!sit && p < T.Wk) dlyBento(w.x + (w.left ? -9 : 3), y - 12);
      if (sit) { dlyBento(T.x + T.side * 8 - 4, y - 3, p > T.Wk + 900); lfeHearts(T.x - 2, y - 26, p, now, 3); }
      if (p > T.E) dlyBento(w.x + (w.left ? -9 : 3), y - 12);
      if (dlyIn(p, T.Wk, T.Wk + 2200)) dlySay(w.x, y - 34, '吃飯囉～今天有煎蛋！'); },
    pose(T, p, now){ const sit = p >= T.Wk && p < T.E; return { opt:{ crouch:sit, left:true, expr:sit ? 'happy' : 'normal' },
      prop:(x, y, l, n) => { if (dlyIn(p, T.Wk + 2600, T.Wk + 5200)) dlySay(x, y - 34, dlyHS('好好吃！謝謝你特地送來')); } }; } },
  // ⑤ 午後雷陣雨：天暗下來、打雷，雨一直下到傍晚；他照個性：先回去／硬撐著打／在雨裡滑倒
  storm:{ leg:'午後突然下大雷雨', where:h => heroMapRaw(h) === 'vil' ? 'vil' : 'wild', legOk:1,
    pre:h => ({ home:h.goal === 'health' || hx(h, 'O') < .5, slip:!gateHm(h) && chance(.15) }),
    mkV:(T, h) => { T.wasIn = false; T.x = V.x; T.t = V.t || 0; T.dur = 6400; T.cue = dlySlip(T) ? 6500 : 2400; T.endX = T.x; },
    mk:(T, h) => { T.dur = 6400; T.cue = dlySlip(T) ? 6500 : 2400; },   // v23.09：滑倒受傷等演完才算（比 dur 晚，演出結束時補跑）；原本 5600 就算，他一變躺床，演出和時鐘都停住
    apply:(T, h) => { const P = T.pre || {}; adj('mood', -3); ev('warn', '雷陣雨', '午後突然下起大雷雨');
      if (P.home) { goHome(); say('雨太大了，先回去'); } else { adj('sta', -8); if (P.slip) { h.act = 'idle'; injure('light', '在大雨中滑倒'); } else say(voLine('rain')); } },
    draw(T, p, now){ if (dlyIn(p, 500, 700) || dlyIn(p, 2300, 2450)) DLY_FL = performance.now(); },
    pose(T, p, now){ const P = T.pre || {}, af = p >= 2400;
      if (af && P.slip && !P.home) { const down = p < 3600; return { lie:down, opt:{ expr:'ouch', crouch:!down }, prop:(x, y, l, n) => { emoAt('好痛', x, y - (down ? 12 : 22), n); if (p < 4400) dlySay(x, y - 38, dlyHS('哎唷……滑倒了')); } }; }
      return { dx:af && !P.home ? Math.sin(p / 60) * (p < 3000 ? 1 : 0) : 0, opt:{ left:af && P.home, moving:false, expr:af ? (P.home ? 'nervous' : 'serious') : 'nervous' },
        prop:(x, y, l, n) => { if (!af) emoAt('驚訝', x, y - 24, n); else { if (P.home) dlyLeaf(x - 6, y - 25); else emoAt('認真', x, y - 24, n); const t = dlySaid(T, p, 3800); if (t) dlySay(x, y - 40, t); } } }; } },
  // ⑥ 回村路上遇到強盜（§I4-9-路，方絢 12/30「照建議」）：兩個強盜從草叢跳出來「錢留下！」→ 演出停住，問你「打、給錢、跑」→ 照結果演
  //   結果（P.mode）：win 打贏、lose 打輸（可能受輕傷 P.hurt）、pay 給錢、ran 跑掉、caught 沒跑掉。還沒選之前是空的，畫面上誰都不動手
  robbed:{ leg:'回村的路上遇到攔路強盜', where:h => heroMapRaw(h) === 'vil' ? 'vil' : 'wild', legOk:1,
    pre:h => ({}),
    mkV:(T, h) => { T.wasIn = false; T.x = VD.gate - 30; T.t = 0; T.side = 1; T.dur = 8400; T.cue = 5200; T.endX = T.x; },
    mk:(T, h) => { T.side = h.x > GX ? -1 : 1; T.dur = 8400; T.cue = 5200; },   // 強盜擋在往村子的那一邊
    apply:(T, h) => { const P = T.pre || {}; rbDecide(P, h, -1); rbUnask(); const m = P.mode, own = P.auto ? '自己決定' : '', l = m === 'win' || m === 'ran' ? 0 : Math.max(0, Math.min(P.l || 0, Math.round(h.wallet)));
      if (l) { T.lost = l; h.wallet -= l; if (typeof wlAdd === 'function') wlAdd(h, 'lost', -l, m === 'pay' ? '給強盜' : '被搶'); }
      if (m === 'win') { adj('mood', RB.winMood); ev('good', '擊退', `回村的路上遇到攔路搶劫，${h.name}${own ? '自己決定動手，' : ''}把強盜打跑了`); }
      else if (m === 'ran') ev('good', '脫身', `${h.name}在回村的路上遇到強盜，${own ? '自己決定' : ''}拔腿就跑，甩掉了，錢一毛沒少`);
      else if (m === 'pay') { adj('mood', RB.payMood); ev('warn', '搶劫', `${h.name}在回村的路上遇到強盜，${own}給了 ${fmt(l)} 金買路，人沒事`); }
      else { adj('mood', RB.loseMood); adj('stress', RB.loseStress); ev('bad', '搶劫', m === 'caught' ? `${h.name}在回村的路上遇到強盜，${own ? '自己決定要跑，' : '想跑'}沒跑掉，被搶走 ${fmt(l)} 金` : `${h.name}在回村的路上${own ? '自己決定' : ''}跟強盜打輸了，被搶走 ${fmt(l)} 金`);
        if (m === 'lose' && P.hurt) { if (TS && TS.pre === P) P.hurtLater = 1; /* 演出還在：演完才真的受傷（onway.js），不然他一躺下演出就被收掉 */ else rbHurt(P, h); } } },
    draw(T, p, now){ },   // 畫面在 onway.js（從草叢跳出來的那一版）
    pose(T, p, now){ const P = T.pre || {}, s = T.side, m = P.mode, W = m === 'win', Lz = m === 'lose' || m === 'caught', hit = W && dlyIn(p, 2600, 4600), D = T.runD || 50;
      if (m === 'ran') { const k = dlyK(p, 2700, 4200), e = 1 - (1 - k) * (1 - k), back = dlyIn(p, 4400, 6200);
        return { dx:s * D * e, dy:k > 0 && k < 1 ? -(Math.floor(p / 110) % 2) : 0, opt:{ left:back ? s > 0 : s < 0, moving:k > 0 && k < 1, expr:k < 1 ? 'nervous' : 'tired' }, prop:(x, y, l, n) => { if (p < 2700) emoAt('緊張', x, y - 24, n); else if (k >= 1) { if (p < 7200) dlySweat(x + 7, y - 20, n); if (dlyIn(p, 6150, 8300)) dlySay(x, y - 40, dlyHS('呼……甩掉了'))   /* 等強盜那句說完才說，兩個泡泡不疊 */; } } }; }
      const lunge = m === 'caught' && dlyIn(p, 2600, 2760) ? s * 9 * dlyK(p, 2600, 2760) : 0;
      return { dx:lunge, opt:{ left:s < 0, moving:false, atkT:hit ? now - ((p - 2600) % 650) : undefined, crouch:Lz && dlyIn(p, 2800, 3800), expr:W ? (p > 5200 ? 'happy' : 'serious') : !m ? 'nervous' : p > 3400 ? 'sad' : 'nervous' },
        prop:(x, y, l, n) => { if (!m) emoAt(p < 2400 ? '驚訝' : '疑惑', x, y - 24, n); else if (W) { emoAt(p > 5200 ? '開心' : '認真', x, y - 24, n); if (hit && Math.floor(p / 160) % 3 === 0) dlyBlade(x + s * 9, y - 8); }
          else if (m === 'pay') { if (p < 3400) dlyPurse(x + s * 9, y - 9); emoAt(p < 3400 ? '緊張' : '無言', x, y - 24, n); if (p > 6000 && T.lost) dlySay(x, y - 40, `（給了 ${fmt(T.lost)} 金……）`); }
          else if (p > 3400) { emoAt(m === 'lose' && P.hurt && p < 5600 ? '好痛' : '難過', x, y - 24, n); if (p > 6000 && T.lost) dlySay(x, y - 40, `（被搶走 ${fmt(T.lost)} 金……）`); } else emoAt('緊張', x, y - 24, n); } }; } },
  // ⑦ 河邊約會：傍晚，他和伴侶沿著池塘慢慢走，夕陽把村子照成橘色，停下來看夕陽、冒愛心
  date:{ get leg(){ return dlyDry() ? '跟伴侶在河邊散步看夕陽' : '跟伴侶在河邊撐傘散步'; }, inOk:1, where:h => heroMapRaw(h) === 'vil' ? 'vil' : null,
    mkV:(T, h) => { T.wasIn = false; T.pid = T.pre.pid; T.x = VD.pond + 10; T.t = VT.pond || 0; T.dur = 10400; T.cue = 6200; T.endX = T.x + 10; T.ids = [T.pre.pid]; },
    apply:(T, h) => { const p = npc(T.pre.pid); if (!p || !p.alive) return; affAdd(p.id, 4); adj('mood', 8); adj('stress', -8); ev('good', '約會', `${h.name}和${p.name}${dlyDry() ? '在河邊散步看夕陽' : '在雨中的河邊散步'}`); },
    draw(T, p, now){ const n = npc(T.pid); dlySunset(T.x, T.y); if (!n) return; const k = dlyK(p, 0, 6000), x = T.x - 70 + 80 * k + 12, stop = p >= 6000;
      dlySp(n, x, T.y, now, { moving:!stop, left:stop, expr:'happy' });
      if (dlyIn(p, 2000, 4400)) dlySay(x, T.y - 34, '今天的夕陽好漂亮'); if (stop) lfeHearts(x - 6, T.y - 26, p, now, 3); },
    pose(T, p, now){ const k = dlyK(p, 0, 6000), stop = p >= 6000;
      return { dx:-70 + 80 * k, opt:{ moving:!stop, left:false, expr:'happy' }, prop:(x, y, l, n) => { if (dlyIn(p, 4400, 6400)) dlySay(x, y - 34 - (f9Wet() ? 10 : 0), dlyHS(f9Wet() ? '嗯，雨聲也很好聽' : '嗯，跟你一起看更漂亮')); if (stop) emoAt('戀愛', x, y - 24, n); } }; } },
  // ⑧ 失眠：大家都睡了，他坐在家門口發呆，頭上「難過」，說一句，過一陣子才回去睡
  insomnia:{ leg:'睡不著，坐在家門口發呆', inOk:1, where:h => heroMapRaw(h) === 'vil' ? 'vil' : null,
    mkV:(T, h) => { T.wasIn = V.inside === 'home'; T.keepIn = T.wasIn ? 'home' : null; T.x = dlyHomeX() + 12; T.t = dlyHomeT(); T.dur = 9600; T.cue = 2600; T.endX = T.x; },
    apply:(T, h) => DLY_F0.insomnia(h),
    draw(T, p, now){ ctx.save(); ctx.fillStyle = 'rgba(20,24,60,.25)'; ctx.fillRect(T.x - 400, T.y - 300, 800, 400); ctx.restore(); },
    pose(T, p, now){ const o = dlyOut(T, p, 0, 1200), back = T.wasIn ? dlyK(p, 8400, 9500) : 0, sit = p >= 1400 && p < 8200;
      return { a:o.a * (1 - back), dx:o.dx - 10 * back, opt:{ crouch:sit, moving:(p < 1200 && T.wasIn) || back > 0, left:back > 0, expr:'down' },
        prop:(x, y, l, n) => { if (sit) emoAt(p < 5200 ? '難過' : '累', x, y - 20, n); const t = dlySaid(T, p, 4400); if (t) dlySay(x, y - 34, t); else if (dlyIn(p, 7000, 8200)) dlySay(x, y - 34, '……'); } }; } },
  // ⑨ 狗仔：記者躲在他家外面的木桶後面，拿著相機，偶爾閃一下；拍到東西就接原本的緋聞那套
  paparazzi:{ leg:'在屋裡睡覺（外面有記者守著）', inOk:1, where:h => heroMapRaw(h) === 'vil' && V.inside === 'home' ? 'vil' : null,
    mkV:(T, h) => { T.keepIn = 'home'; T.x = dlyHomeX() + 18; T.t = dlyHomeT(); T.Wk = 2200; T.dur = 9000; T.cue = 6400; T.endX = T.x; },
    apply:(T, h) => DLY_F0.paparazzi(h),
    draw(T, p, now){ const X = T.x + 30, y = T.y, walk = p < T.Wk ? X + 90 * (1 - p / T.Wk) : p > 7000 ? X + 90 * dlyK(p, 7000, 8800) : X, hid = p >= T.Wk && p <= 7000;
      dlySp(DLY_P.rep, walk, y, now, { left:p <= 7000, moving:!hid, crouch:hid }); dlyBarrel(X - 14, y);
      if (hid) { const fl = (p - T.Wk) % 1300 < 220 && p - T.Wk > 600; dlyCam(walk - 9, y - 9, fl); emoAt(p < 5200 ? '想到了' : p > 5550 && p < 6300 ? '驚訝' : '想要錢', walk, y - 20, now); }
      if (dlyIn(p, T.Wk + 400, T.Wk + 3200)) dlySay(walk - 4, y - 32, '（嘿嘿，今晚一定拍得到什麼）'); },
    pose:() => ({ hide:true }) },
};
let DLY_FL = 0;
const dlySlip = T => !!(T.pre && T.pre.slip && !T.pre.home);   // 滑倒：跌倒、爬起來那段演完才受傷（受傷會被擡回村子）
// 雷陣雨：從那一刻下到傍晚 6 點（村子、野外都下），偶爾打雷閃一下
{ const d0 = drawWeather; drawWeather = function(now){ const on = dlyRainOn(); if (!on) return d0.apply(this, arguments);
  const w0 = S.weather; S.weather = 'storm'; try { d0.apply(this, arguments); } finally { S.weather = w0; }
  const t = performance.now(), auto = (Math.floor(t / 7000) % 2 === 0) && (t % 7000) < 120, fl = auto || (t - DLY_FL < 140);
  if (fl) { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(0, 0, 360, wxH() /* 閃電照不到地底 */); ctx.restore(); } }; }
const dlyRainOn = () => !!S && !!S.dlyRain && S.dlyRain.wk === dk() && hourOf() < S.dlyRain.to && !offline;
// 宿醉（甲）：一早就回屋裡躺著，快中午才出門；那天去打怪也等到 11 點才出門（main.js）
{ const g0 = vilGoal; vilGoal = function(h){ try { if (S && h === H() && !offline) { const hr = hourOf();
    if (h.dlyHang === dk() && h.dlyHangUp !== dk() && hr < 11 && !vCarry() && !(tourRound() >= 0) && h.act !== 'bed' && !bigWait(h) && !sleeping() && !(S.dlyP && S.dlyP.k === 'hangover' && hr >= 10.6 && !V.inside) && !dlyMine()) return ['home', 1];
    if (S.dlySend === dk() && hr < 7.4 && h.act === 'mission' && typeof mPhase === 'function' && mPhase(h) === 'prep') return ['gate', 0]; } } catch (e) { console.error(e); } return g0.apply(this, arguments); }; }   // 送行完就在村口等出發
{ const m0 = heroMapRaw; heroMapRaw = function(h){ if (h && h.act === 'hunt' && h.zone >= 0 && !h.campOut && S && h === H() && h.dlyHang === dk() && hourOf() < 11) return 'vil'; return m0.apply(this, arguments); }; }   // 賴床那天 11 點前人還在村子
{ const s0 = step2; step2 = function(){ const h = H(); if (h && h.act === 'hunt' && h.dlyHang === dk() && hourOf() < 11 && !h.campOut) return; return s0.apply(this, arguments); }; }   // 還躺在床上：不打怪
{ const l0 = legTxt; legTxt = function(h){ try { if (S && h === H() && h.dlyHang === dk() && h.dlyHangUp !== dk() && hourOf() < 11 && V.inside === 'home' && !dlyMine()) return '宿醉頭痛，賴在床上'; } catch (e) {} return l0.apply(this, arguments); }; }

dlyHook('dawnRun'); dlyHook('sendoff'); dlyHook('lunch', h => ({ pid:h.partner, z:h.zone })); dlyHook('date', h => ({ pid:h.partner })); dlyHook('insomnia'); dlyHook('paparazzi');
dlyHook('storm', h => { if (S) S.dlyRain = { wk:dk(), to:18 }; DLY_FL = performance.now(); return DLYD.storm.pre(h); });
dlyHook('robbed', h => DLYD.robbed.pre(h));
// 宿醉：還在村子裡（還沒出門）就真的回去躺到快中午，10:36 才演他走出來；已經出門了就在原地演抱頭
{ const e = TEV.find(x => x.k === 'hangover'); if (e) { const f0 = e.fire; DLY_F0.hangover = f0;
  e.fire = function(h){ if (offline || !S || !h) return f0.apply(this, arguments);
    try { if (S.dlyP) dlyFlush(); const vil = heroMapRaw(h) === 'vil' && !h.leg; if (vil) h.dlyHang = dk();
      S.dlyP = { k:'hangover', wk:dk(), hn:dlyWho(h), from:vil ? 10.6 : null, to:vil ? 11 : hourOf() + .6 }; if (!vil) dlyTry(S.dlyP, h); } catch (er) { console.error(er); S.dlyP = null; return f0.apply(this, arguments); } }; } }
// ---------- 打守門那天的便當（§D4-3、§I4-9 ④；v23.14 細跑第 13 條，方絢 12/23 選「出發前在村口送、幫他加油，吃完才出門」） ----------
//   伴侶先在村口等 → 他走到村口，遞便當「吃飽再去，要加油喔！」→ 兩個人坐著吃完 → 他走出村口，伴侶在原地揮手 → 到守門那裡直接開打
//   平常打怪那幾天照舊送到野外；野外臨時決定去打、前一晚睡在野外的那天不送。數字跟平常的便當一樣
const gbX = () => VD.gate - 34, gbZ = h => h.gateGo != null ? h.gateGo : h.earlyD !== dk() /* §夜-3d：傍晚才出村那天不是去打守門，便當留到真的去打那天 */ && S.gateCh != null && S.gateCh === h.zone ? S.gateCh : null;
const gbDay = h => !!h && (h.gbDk === dk() || h.gateGo != null || (h.gateDk === dk() && !(S.dun && S.dun.go === dk())));   // 今天去打守門：中午不再送便當
function gbOn(h){ if (offline || !S || !h || typeof CKB !== 'undefined' && CKB.fight(h) /* §惡-7-2 吵架中 */ || !V.exiting || h.act !== 'hunt' || gbZ(h) == null || h.gbDk === dk() || h.campOut || h.postWake === dk() || h.hw || hourOf() >= 15) return null; const n = h.partner != null && npc(h.partner); return n && n.alive && !((n.sick || 0) > dk()) ? n : null; }
function gbTry(h){ const n = gbOn(h); if (n && !LFE && V.look && V.x != null && !V.st && Math.abs(V.x - gbX()) < 20) { gbEat({ it:{ id:n.id } }); return; }   /* 你在看別棟房子：不打斷你，他們照樣吃完 */ if (!n || LFE || V.st || V.pk || V.inside || (V.t || 0) !== 0 || V.x == null || Math.abs(V.x - gbX()) > 70 || hsExitGoal(h)[0] !== 'gate' || (GPM && !GPM.done || trkOn() /* §I2-3k */) || !lfeRun() || lfeBusy() || bqStayOn() || bagFxOn()) return; lfeStart({ k:'gbento', at:dk(), id:n.id, z:gbZ(h) }, 0); }
function gbEat(L){ if (!L || L.ate) return; L.ate = 1; const h = H(), p = npc(L.it.id); h.gbDk = dk(); if (!p) return; { const m = h.meals && h.meals.d === dk() ? h.meals : (h.meals = { d:dk() }); if (!m.lunch) { m.lunch = 1; MEAL_FX.lunch(h); } }   /* 這就是他今天的午餐 */ const r0 = TF_RUN; TF_RUN = 1; try { adj('mood', 5); adj('stress', -5); affAdd(p.id, 2); ev('good', '便當', `${p.name}在村口送便當給${h.name}，替${pron(h)}加油`); } finally { TF_RUN = r0; } }
LFED.gbento = { x:() => gbX(), dur:L => L.w + 10200, leg:'出發前，在村口吃便當', start:L => { L.x0 = V.x; L.px = GBP && GBP.id === L.it.id ? GBP.x : L.X + 11; L.w = Math.max(500, Math.abs(L.X - 8 - V.x) / .05, Math.abs(L.X + 11 - L.px) / .07); L.endX = VD.gate; },
  cam:(el, L) => { const a = flTri(el, L.w, L.w + 1200, L.w + 6400, L.w + 7600); return [3 * a, 3 * a, 1 + .16 * a]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, q = el - L.w, w = lfeW(el, 0, L.w, L.x0, X - 8), eat = lfeIn(q, 2800, 6400), give = flIO(flK(q, 1100, 1700)), go = lfeW(q, 6900, 9500, X - 8, VD.gate + 22), hx = q >= 6900 ? go.x : w.x, by = q >= 6900;
    const hop = by ? flHop(flLoop(q, 7000, 620), 4) : [0, 0];
    const pw = lfeW(el, 0, Math.max(1, Math.abs(X + 11 - L.px) / .07), L.px, X + 11); flMan(P, pw.x, Y - (by ? 3 : 0), now, { moving:pw.mv && L.px !== X + 11, left:pw.mv && L.px !== X + 11 ? L.px > X + 11 : !by || go.x < X + 8, crouch:eat, hop, armF:by ? 2 + Math.floor(now / 180) % 2 : lfeIn(q, 500, 1700) ? 2 : 0, expr:'happy' });
    ctx.save(); ctx.globalAlpha = 1 - lfeFade(q, 9000, 9500); flMan(h, hx, Y, now, { moving:w.mv || go.mv, left:w.mv && L.x0 > X - 8, crouch:eat, armF:lfeIn(q, 1300, 2300) ? 2 : 0, expr:q > 600 ? 'happy' : 'normal' }); ctx.restore();
    if (q < 2800) dlyBento(X + 3 - 9 * give, Y - 7); else if (eat) { dlyBento(X - 3, Y - 3, 1); if (Math.floor(now / 260) % 2) emoAt('開心', hx, Y - 21, now); }
    if (lfeIn(q, 100, 2800)) lfeSay(X + 11, Y - 40, '吃飽再去，要加油喔！');
    if (q >= 3600) { gbEat(L); if (q < 6400) lfeHearts(X + 1, Y - 24, q, now, 3); } if (lfeIn(q, 3800, 6400)) lfeSay(hx, Y - 38, L.say || (L.say = dlyHS('好好吃！謝謝你'))); } };
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE; if (L && L.k === 'gbento') gbEat(L); const r = e0.apply(this, arguments); if (L && L.k === 'gbento' && !offline) V.lastRaw = 'vil'; return r; }; }   // 演完接著走出村口
// 他還沒走到：伴侶提著便當走到村口等（本來就在附近的從原地走過去；離很遠的從旁邊走過來、慢慢出現）
let GBP = null;
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { const h = H(), n = !LFE && gbOn(h); if (!n) { if (!LFE) GBP = null; return; } const tx = gbX() + 11;
  if (!GBP || GBP.id !== n.id) { const p = vilPos.get(n.id), near = p && Math.abs(p.y - 140) < 24 && Math.abs(p.x - tx) < 150; GBP = { id:n.id, x:near ? p.x : tx - 60, a:near ? 1 : 0, at:now }; }
  const dt = Math.min(100, now - GBP.at) / 1000, d = tx - GBP.x, mv = Math.abs(d) > .5; GBP.at = now; GBP.x += Math.sign(d) * Math.min(Math.abs(d), 70 * dt); GBP.a = Math.min(1, GBP.a + dt * 2.5);
  ctx.save(); ctx.globalAlpha = GBP.a; drawSprite(ctx, n, GBP.x, V_WALK, false, now, { moving:mv, left:mv ? d < 0 : true, expr:'happy' }); f9UmbIf(n, GBP.x, V_WALK, now, mv, mv ? d >= 0 : false) /* 另一隻手撐傘 */; dlyBento(GBP.x + (mv && d > 0 ? 8 : -8), V_WALK - 7); ctx.restore(); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const t0 = lfeTick; lfeTick = function(){ try { if (S && !LFE && !offline) gbTry(H()); } catch (e) { console.error(e); } return t0.apply(this, arguments); }; }
{ const e = TEV.find(x => x.k === 'lunch'); if (e) { const c0 = e.cond; e.cond = h => !gbDay(h) && c0(h); } }
