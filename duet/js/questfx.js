// §演-9 §K6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · questfx.js：委託新玩法的畫面（規則在 quest.js；要放在 seekfx.js 後面，那邊的圖色表在這裡加色）
'use strict';
// ================= 圖：專屬的東西 =================　§K6
Object.assign(SK_PAL, { a:'#b87a44', A:'#dca468', e:'#8e5a30', u:'#4f93f0', U:'#a8ccff', q:'#b09cd0', Q:'#f6f2ff' });
Object.assign(SK_ROWS, {
  qwood:['..LL....BB..', '.LBBL..BLBb.', '.LBBBbBBLBb.', 'LLLLLLLLLLLb', 'BBBBBBBBBBBb', '.LBBb..BLBb.', '.LBBb..BLBb.', 'LLLLLLLLLLLb', 'BBBbBBBBBBBb', '.LBBb..BLBb.'],
  qpail:['.sSSSSSSs.', 's.CCCCCC.s', 'BcCcccccnB', 'LBBbBBbBBb', 'mmmmmmmmmm', 'LBBbBBbBBb', 'LBBbBBbBBb', 'mmmmmmmmmm', '.BBbBBbBB.'],
  qamu:['o.......o', '.o.....o.', '..o...o..', '..yyyyy..', '.yYyyyyo.', 'yYWWWWWyo', 'yWWcnkcWo', 'yWWcknCWo', '.yWWWWWo.', '..yyyoo..'],
  qwick:['...WW...', '..W..W..', '.....W..', '....Ww..', '...Ww...', '..Ww....', '..WWw...', '...Www..', '..ssss..', '..mmmm..'],
  qspike:['..sSSSs..', '.SSSssmm.', '.ssssmmm.', '...Ssm...', '...Ssm...', '...Ssm...', '...Ssm...', '....sm...', '....sm...', '....m....'],
  qnet:['yyyyyyyyyyyy', 'L..L..L..L.L', '.LL.LL.LL.L.', '.LL.LL.LL.L.', 'L..L..L..L.L', 'L..L..L..L.L', '.LL.LL.LL.L.', 'L..L..L..L.L', 'r...r...r..r'],
  qwhis:['....hhh....', '..hhPPPhh..', '.hPhPhPhPh.', 'hPhPhPhPhPh', 'hPhPhPhPhPh', '.hhhhhhhhh.', '...yyyy....', '..yykyyy...', '...yyyy....'],
  qnail:['BBBBBB.', 'eeeeee.', '..Bb...', '..Bb...', '..Bb...', '..Bb...', '..Bb...', '...b...', '...b...'],
  qseed:['....g.g..', '...gGgG..', '....gg...', '.....D...', '..BBBB...', '.BLLBBb..', '.BLBBBb..', '.BBBBbb..', '..bbbb...'],
  qrope:['LLLL......', 'L..LLL....', 'B....LLL..', '.......LL.', '..LLLL..LL', '.LL..BBB.L', 'LL.....BBL', 'L.......L.', 'BBBBBBBB..'],
  qfeat:['.......WC', '.....WWWC', '....WWCWC', '...WWCWCc', '..WWCWCc.', '..WCWCc..', '.WCWcc...', '.Ccc.....', 'sn.......', 's........'],
  qlamp:['.y..y..y.', '.Y..Y..Y.', '.W..W..W.', '.W..W..W.', 'sssssssss', '.mmSSmmm.', '...Ss....', '...Ss....', '...Ss....', '.SSsssm..'],
  qspear:['....S....', '...SSs...', '...SSs...', '..SSSsm..', '..SSSsm..', '.SSSSssm.', '.SSSssmm.', '..ssmmm..', '...dd....', '...dr....', '...d.....'],
  qfang:['PPPp......', 'WWWPp.....', '.WWWPp....', '..WWWp....', '...WWPp...', '...WWPp...', '...WWp....', '..WWp.....', '..Wp......', '.Wp.......'],
  qring:['...yyyy...', '..yYYyyo..', '.yY....oo.', 'yY......oo', 'yy......oo', 'yy......oo', '.yy....oo.', '..yyyooo..', '...oooo...'],
  qpearl:['...vvvv...', '..vpPPvvk.', '.vpPWPvvvk', '.vPWPpvvvk', '.vpPpvvvvk', '.vvvvvvvkk', '..vvvvvkk.', '...kkkkk..'],
  qhorn:['.........W', '........WW', '.......WWw', '......WWw.', '.....WWw..', '...WWWw...', '.WWWWw....', 'BBWWw.....', 'bBBw......', '.bb.......'],
  qcand:['....y....', '...yYy...', '...oyo...', '....k....', '..tttTT..', '..ttttT..', '..tvttT..', '..tttvT..', '..ttttT..', '.oyyyyyo.'],
  qnote:['LLLLLLLLL.', 'LWWWWWWWL.', 'LWkkkkWWL.', 'LWWWWWWWL.', 'LWkkkkkWL.', 'LWWWWrrWL.', 'LWkkkrrWL.', 'LLLLLLLLL.'] });
const QART = { qumb:() => akArt('q_umb', 13, 11, r => { r(4, 0, 5, 1, '#7db4ff'); r(2, 1, 9, 1, '#7db4ff'); r(1, 2, 11, 2, '#4f93f0'); r(0, 4, 13, 2, '#4f93f0'); r(0, 6, 13, 1, '#2f63b8'); r(3, 2, 2, 2, '#fff'); r(8, 3, 2, 2, '#fff'); r(1, 5, 1, 1, '#fff'); r(2, 1, 3, 1, '#a8ccff'); r(6, 7, 2, 4, '#f4e2c0'); r(7, 7, 1, 4, '#d8b98a'); }),
  qpouch:() => akArt('q_pou', 11, 11, r => { r(3, 0, 5, 2, '#d8b070'); r(4, 2, 3, 1, '#e8543a'); r(2, 3, 7, 2, '#b87a44'); r(0, 5, 11, 4, '#b87a44'); r(1, 9, 9, 2, '#8e5a30'); r(2, 4, 2, 3, '#dca468'); r(5, 6, 2, 3, '#f7c94a'); }),
  qegg:() => akArt('q_egg', 10, 10, r => { r(3, 0, 4, 1, '#fff'); r(1, 1, 8, 3, '#f6f2ff'); r(0, 4, 10, 4, '#e6def4'); r(1, 8, 8, 2, '#c4b6dc'); r(2, 2, 2, 2, '#fff'); r(6, 5, 2, 2, '#b09cd0'); }) };
const qSpr = k => k ? QART[k] ? QART[k]() : skSpr(k) : null;

// ================= 畫 =================　§演-9
const qBob = (c, now) => Math.floor(now / 420 + c.x) % 2;
// 地上那樣東西（map.js drawThings 叫）：從怪身上彈出來、飄下來、拔出來、滾出來，再落地
function qDrawDrop(c, now){ const im = qSpr(c.qk); if (!im) return; const p0 = CHEST_POP.get(c), D = c.qa === 'float' ? 1300 : 650, a = p0 == null ? 1 : (performance.now() - p0) / D; if (a >= 1 && p0 != null) CHEST_POP.delete(c); if (a < 0) return; const gy = monGY(c.z) + 5; let x = c.x, y = gy, rot = 0; const k = Math.min(1, a);
  if (k < 1) { if (c.qa === 'float') { x += Math.sin(k * 9) * 7 * (1 - k); y = gy - 30 * (1 - k); } else if (c.qa === 'roll') { x -= (1 - k) * 16; y -= Math.abs(Math.sin(k * 9)) * 7 * (1 - k); rot = -(1 - k) * 5; } else { y -= Math.sin(k * Math.PI) * (c.qa === 'pull' ? 24 : 16); x -= (1 - k) * 9; rot = c.qa === 'pull' ? (1 - k) * 4 : 0; } }
  else { ctx.fillStyle = 'rgba(63,38,49,.25)'; ctx.fillRect(Math.round(x - 6), gy - 1, 12, 2); if (Math.floor(now / 380) % 3 === 0) qSpark(x, gy - im.height / 2, im.width / 2 + 3); }
  if (rot) { ctx.save(); ctx.translate(Math.round(x), Math.round(y - im.height / 2)); ctx.rotate(rot); ctx.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); ctx.restore(); } else akPut(ctx, im, x, y - (k < 1 ? 0 : qBob(c, now))); }
function qSpark(x, y, r){ ctx.fillStyle = '#fff3a0'; [[0, -1], [1, 0], [0, 1], [-1, 0], [.7, -.7], [-.7, -.7]].forEach(([a, b]) => ctx.fillRect(Math.round(x + a * r), Math.round(y + b * r), 2, 2)); }
// 帶小圖的一行字（世界座標）
function qTag(im, t, x, y, col, a){ ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.font = fz(7) + 'px Cubic11, sans-serif'; const w = ctx.measureText(t).width, iw = im ? im.width * .8 : 0, X = x - (w + iw + (im ? 2 : 0)) / 2; if (im) ctx.drawImage(im, X, y - im.height * .4 - 2, iw, im.height * .8); ctx.lineJoin = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = '#3f2631'; const tx = X + iw + (im ? 2 : 0); ctx.strokeText(t, tx, y); ctx.fillStyle = col || '#ffe98a'; ctx.fillText(t, tx, y); ctx.restore(); }
// 別件的東西：彈出來、飛進袋子、跳「1／5」
let QCH = [];
function qChip(o, pos, at, k){ if (offline || !pos || (typeof pref !== 'undefined' && !pref.fx)) return; if (QCH.length > 8) QCH.shift(); QCH.push({ im:qImg(o), x:pos.x, y:pos.y, t0:performance.now() + (at || 0) + (k || 0) * 500, sw:o.qt === 'sweep' ? 1 : 0, tx:o.qt === 'sweep' || o.qt === 'back' || o.qt === 'find' ? qTxt(o, 1) : `${qCnt(o)}／${o.qn}` }); }
function qDrawFx(now){ const h = H(); if (!h) return; if (heroHidden(h) || heroMap(h) === 'vil') { QCH.length = 0; return; }
  QCH = QCH.filter(c => now - c.t0 < 2100); QCH.forEach((c, j) => { const a = now - c.t0; if (a < 0) return; const ex = h.x, ey = h.y - 12;
    if (!c.sw && a < 900) { const k = a < 350 ? 0 : (a - 350) / 550, hop = a < 350 ? Math.sin(a / 350 * Math.PI) * 12 : 0, x = c.x + (ex - c.x) * k, y = c.y - hop - 4 + (ey - c.y + 4) * k - Math.sin(k * Math.PI) * 12; if (c.im) { const s = 1 - .4 * k; ctx.drawImage(c.im, Math.round(x - c.im.width * s / 2), Math.round(y - c.im.height * s / 2), c.im.width * s, c.im.height * s); } return; }
    const t = (c.sw ? a : a - 900) / 1200; if (t <= 1) qTag(c.im, c.tx, h.x + 16, h.y - 34 - t * 8 - j * 9, '#ffe98a', t < .7 ? 1 : (1 - t) / .3); });
  if (qPkOn(h) && QPK.t >= QPK_T[0] && QPK.t < QPK_T[1] + .5 && QPK.im) { const up = clamp((QPK.t - QPK_T[0]) / .18, 0, 1), y = h.y - 8 - 18 * up; akPut(ctx, QPK.im, h.x + (heroLeft(h) ? -5 : 5), y); qSpark(h.x, y - QPK.im.height / 2, 11); if (!QPK.back) qTag(null, QPK.tx, h.x, y - QPK.im.height - 6); }
  if (QDO && QDO.o.qt === 'lamp' && QDO.t < QDO_T.lamp) ctx.drawImage(qTaper(), Math.round(h.x + (QDO.left ? -11 : 6)), Math.round(h.y - 27)); if (QDO && QDO.o.qt === 'rope') ctx.drawImage(qHam(), Math.round(h.x + (QDO.left ? -14 : 5)), Math.round(h.y - 26 + (Math.floor(now / 200) % 2) * 5)); }
const heroLeft = h => QPK ? QPK.dir < 0 : false;
// 他的樣子（map.js drawSprite 叫）：回傳 null＝照平常
function qPose(h){ if (h !== H() || offline) return null; if (qPkOn(h)) { const t = QPK.t; if (t < QPK_T[0]) return { crouch:true, armF:'low', left:QPK.dir < 0 }; if (t < QPK_T[1]) return { armF:'up', expr:'happy', left:QPK.dir < 0 }; return null; }
  if (QDO) { const t = QDO.t, T = QDO_T[QDO.o.qt], q = QDO.o.qt; if (q === 'rope' || q === 'lamp') return { armF:t < T * .6 ? 'up' : 'out', expr:t < T * .6 ? null : 'happy', left:QDO.left }; if (t < T * .6) return { crouch:Math.floor(t / .23) % 3 !== 2, armF:'low', left:QDO.left }; return QDO.hit ? { armF:'up', expr:'happy', left:QDO.left } : { left:QDO.left }; }
  if (GVP && heroMap(h) === 'vil') { const e = GVP.L[GVP.i]; if (e && GVP.c < gvT0(e)) return { armF:'out', expr:'happy', left:(GVX.get(e.id) || { x:0 }).x < V.x }; }   /* 村口把東西交過去 */
  const w = qWkPose(h); return w; }
const qHam = () => akArt('q_ham', 8, 9, r => { r(0, 0, 8, 4, '#8b9bb4'); r(0, 0, 8, 1, '#e6ecf5'); r(3, 4, 2, 5, '#a8703f'); });
const qTaper = () => akArt('q_tp', 3, 8, r => { r(0, 3, 3, 5, '#fff6de'); r(0, 0, 3, 3, '#ff9a2a'); r(1, 0, 1, 2, '#fff3a0'); });

// ================= 送水、撈網、扶手繩、點燭台 =================　§演-9-1
// 輪到這件才專心做（送水、撈網）；扶手繩和燭台輪到時一處一處做，別件時走到附近也會順手做（上面 QDO）
//   送水：水缸拿空桶 → 水窪裝滿 4 格 → 提回來倒 → 再一趟。被打到三成機會灑 1 格，灑光回去重裝。撈網：6 張，偶爾拉到靴子、小魚（不算），最後掛回漁港的架子
const QT_WORK = { rope:1, lamp:1, water:1, net:1 }, Q_SPILL = .3, Q_JUNK = .25;
const qY = c => WY1 - 3 + (c || 0) * DH, QW_JAR = () => ZONES[2].rect0[0] + 124, QW_POOL = () => { const R = ZONES[2].rect0; return Math.round(Math.min(R[2] - 60, Math.max(safeEnd(2) + 90, R[0] + 380))); }, QW_RACK = () => ZONES[4].rect0[0] + 168;
const QFAKE = {}, qScnO = k => QFAKE[k] || (QFAKE[k] = k === 'rope' ? { n:'修好冰洞的扶手繩', z:5, cell:2, qt:'rope', qn:6 } : { n:'點亮城門前的燭台', z:6, cell:0, qt:'lamp', qn:6 });
// map.js stageLay 排好之後叫：用這件自己記著的那幾處（放下再接回來不會重排）
function qLaySp(s, h, o){ const L = o.lv; if (!o.qt || !L) return; if (QT_SPOT[o.qt]) { L.sp = qSpots(o); L.hit = o.qt === 'find' ? o.qh : o.qt === 'gather' ? L.sp.length - 1 : -1; return; }
  if (o.qt === 'water') { if (!o.sps) o.sps = [0, 1, 0, 1, 0].map(k => ({ x:k ? QW_POOL() : QW_JAR(), k, d:0 })); L.sp = o.sps; if (o.wt == null) o.wt = 0; }
  else if (o.qt === 'net') { if (!o.sps) { const a = Math.max(safeEnd(4) + 60, QW_RACK() + 60), b = ZONES[4].rect0[2] - 60; o.sps = Array.from({ length:6 }, (_, i) => ({ x:Math.round(a + (b - a) * (i + .5) / 6), k:0, d:0 })).concat([{ x:QW_RACK() + 15, k:1, d:0 }]); } L.sp = o.sps; } }
// 先做離他最近的那一處（一處做完、剛走進這一層才換；正在翻、正在敲的不換）
function qNext1(s, h, o){ if (!QT_SPOT[o.qt] || !o.lv || o.lv.sp !== o.sps || s.rv || s.wk || s.rum || Math.abs(h.y - (s.sy + 4)) > 14) return; const P = o.sps, i = P.findIndex(p => !p.d); if (i < 0) return; let j = i; P.forEach((p, k) => { if (!p.d && Math.abs(p.x - h.x) + (k === i ? 0 : 24) < Math.abs(P[j].x - h.x)) j = k; }); if (j === i) return; [P[i], P[j]] = [P[j], P[i]]; if (o.qt === 'find') o.qh = o.qh === i ? j : o.qh === j ? i : o.qh; if (o.qt === 'find') o.lv.hit = o.qh; }
const qWkDur = (o, p, last) => o.qt === 'rope' ? 2 : o.qt === 'lamp' ? last ? 2.5 : 1.5 : o.qt === 'water' ? p.k ? 1.8 : p === o.sps[0] ? .8 : 2 : p.k ? 2 : 3.2;
const qWkX = (s, h, o, p) => o.qt === 'net' && !p.k ? p.x - 16 : o.qt === 'water' ? p.k ? p.x - 30 : p.x - 26 : o.qt === 'net' ? p.x + 32 : p.x + (h.x < p.x ? -15 : 15);
function qWkTick(s, h, o, now, sdt, run){ const L = o.lv; stageLay(s, h, o); qNext1(s, h, o); const P = L.sp || [], dt = run && G_MUL > 0 ? Math.min(sdt, .17) : 0; s.rv = null; s.rum = 0; s.pts = P.map(p => [p.x, skY(s)]); s.found = P.filter(p => p.d).length; if (L.done) { s.wk = null; return; }
  if (typeof otMealPh === 'function' && otMealPh(h)) return; const i = P.findIndex(p => !p.d), p = P[i], tg = s.tg, near = !!(tg && !tg.kt && Math.abs(tg.x - h.x) < scnGap(s) + 18);
  if (o.qt === 'water') { const carry = o.wt > 0; if (near && carry && o.pd == null) { o.pd = Math.round(h.x); skSay('等等，先放下'); } if (near && o.pd != null && HFX && HFX.mis && HFX.hurt && HFX !== s.qfx) { s.qfx = HFX; if (chance(Q_SPILL)) { o.wt--; qSplash(o.pd, qY(s.c) - 8, now); skSay(o.wt ? '啊，灑了一點' : '灑光了……再去裝一桶'); if (!o.wt) { delete o.pd; const k = P.findIndex(q => !q.d); if (k > 0) P[k - 1].d = 0; s.wk = null; } } }
    if (!near && o.pd != null && Math.abs(h.x - o.pd) < 8) delete o.pd; }
  if (!p) { lvEnd(o, true); return; }
  if (near || (o.qt === 'water' && o.pd != null) || Math.abs(h.x - qWkX(s, h, o, p)) > 5 || Math.abs(h.y - (s.sy + 4)) > 12) { s.wk = null; return; }
  const last = P.filter(q => !q.d).length === 1; if (!s.wk || s.wk.i !== i) s.wk = { i, t:0, left:o.qt === 'net' && p.k || p.x < h.x, junk:o.qt === 'net' && !p.k && chance(Q_JUNK) ? Math.random() < .5 ? 'boot' : 'fish' : '' }; const w = s.wk, a = w.t; w.t += dt; qWkFx(s, h, o, p, w, a, now); if (w.t < qWkDur(o, p, last)) return;
  s.wk = null; if (w.junk) return; p.d = 1; const Q = o.qp = o.qp || { n:0, m:0 };
  if (o.qt === 'water') { if (p.k) o.wt = 4; else if (i) { o.wt = 0; Q.n++; } } else if (o.qt === 'net') { if (!p.k) Q.n = Math.min(6, Q.n + 1); } else Q.n = qCnt(o);
  if (P.every(q => q.d)) { S.qScn = S.qScn || {}; S.qScn[o.qt] = dk(); if (o.qt === 'rope') L.clim = 1; L.qc = 1; lvEnd(o, true); } save(); }
const qEv = (a, b, t) => (t ? a < t : a <= 0) && b >= t, qSfx = k => { if (typeof SFX === 'function') SFX(k); };
function qSplash(x, y, now){ skBits(x, y + 8, ['#2f86c8', '#d4f2ff'], 7, now); }
function qWkFx(s, h, o, p, w, a, now){ const b = w.t, y = qY(s.c), ev = t => qEv(a, b, t);
  if (o.qt === 'rope') { [.3, .8, 1.3].forEach(t => { if (ev(t)) { ffSpark(p.x, y - 18, 5, FF_GOLD, now); qSfx('anvil_soft'); } }); if (ev(0) && !s.qSaid) { s.qSaid = 1; skSay('斷了好幾處'); } if (ev(1.5)) s.pop2 = { txt:`扶手繩 ${qCnt(o) + 1}／6`, x:h.x, y:h.y - 24, t:now }; }
  if (o.qt === 'lamp') { if (ev(0) && !s.qSaid) { s.qSaid = 1; skSay('全都熄了'); } if (ev(.9)) { s.pop2 = { txt:`燭台 ${qCnt(o) + 1}／6`, x:h.x, y:h.y - 24, t:now }; qSfx('pick_mat'); if (qCnt(o) === 5) skSay('整條路都亮了'); } }
  if (o.qt === 'water') { if (p.k) { if (ev(.5)) { qSplash(p.x - 8, y - 4, now); qSfx('poof'); } } else if (p === o.sps[0]) { if (ev(.1)) skSay('桶子在這裡，走吧'); } else { if (ev(.5) || ev(1)) qSplash(p.x, y - 24, now); if (ev(1.4)) s.pop2 = { txt:`水桶 ${o.qp.n + 1}／2`, x:h.x, y:h.y - 24, t:now }; } }
  if (o.qt === 'net') { if (p.k) { if (ev(.4)) skSay('掛好了，都還你們'); } else { if (ev(.6)) qSplash(p.x + 38, y - 24, now); if (ev(1.5)) skSay('好重！'); if (ev(2.2)) { qSplash(h.x + 30, y - 24, now); qSfx('chest_open'); if (w.junk) skSay(w.junk === 'boot' ? '是靴子……' : '是小魚，回去吧'); else s.pop2 = { txt:`漁網 ${o.qp.n + 1}／6`, x:h.x, y:h.y - 34, t:now }; } } } }
function qWkPose(h){ const s = SCN, o = h.mission; if (!s || s.off || !o || !QT_WORK[o.qt] || !o.lv || o.lv.done || h.act !== 'mission') return null; const w = s.wk, t = w ? w.t : 0; if (!w) return o.qt === 'water' && o.wt > 0 && o.pd == null ? { armF:'out', mv:1 } : null; const p = o.sps[w.i];
  if (o.qt === 'rope') return { armF:t < 1.4 ? 'up' : 'out', expr:t > 1.4 ? 'happy' : null, left:w.left }; if (o.qt === 'lamp') return { armF:'up', expr:t > .9 ? 'happy' : null, left:w.left };
  if (o.qt === 'water') return p.k ? { crouch:t < 1.3, armF:'low' } : { armF:'out', armB:'out', expr:'happy' };
  return p.k ? { armF:'up', expr:'happy', left:true } : t < 1.4 ? { armF:'diag' } : t < 2.2 ? { armF:'diag', armB:'diag', sq:1 } : { armF:'up', armB:w.junk ? null : 'up', expr:w.junk ? 'sad' : 'happy' }; }

// ---------- 景物和手上的東西 ----------　§K6 §演-9-1
const QWC = { l:'#d8a06a', m:'#a8703f', d:'#74472a', k:'#c0cbdc', K:'#8b9bb4', b:'#59b8f0', B:'#2f86c8', c:'#d4f2ff' };
const qBucket = f => akArt('q_bk' + f, 12, 11, r => { const W = QWC; r(0, 1, 12, 2, W.l); r(1, 3, 10, 7, W.m); r(2, 10, 8, 1, W.d); r(1, 4, 10, 1, W.k); r(1, 8, 10, 1, W.K); [4, 7].forEach(x => r(x, 5, 1, 3, W.d)); if (f) { r(1, 0, 10, 2, W.b); r(2, 0, 4, 1, W.c); } else r(1, 1, 10, 1, '#4a2c20'); });
const qJar = f => akArt('q_jar' + f, 24, 24, r => { const W = QWC; r(5, 0, 14, 3, '#e8b07a'); r(4, 3, 16, 2, '#8e5230'); r(2, 5, 20, 4, '#d08a52'); r(0, 9, 24, 9, '#c07a44'); r(2, 18, 20, 4, '#a8643a'); r(5, 22, 14, 2, '#8e5230'); r(2, 8, 3, 9, '#e8b07a'); [3, 8, 13, 18].forEach(x => r(x, 12, 3, 2, '#f4dca8')); if (f) { r(6, 0, 12, 2, W.b); r(7, 0, 5, 1, W.c); } else r(6, 1, 12, 1, '#4a2c20'); });
const qPool = () => akArt('q_pool', 44, 8, r => { const W = QWC; r(6, 0, 32, 8, W.b); r(2, 2, 40, 5, W.b); r(0, 3, 44, 3, W.b); r(8, 1, 14, 1, W.c); r(24, 4, 10, 1, W.c); r(6, 6, 16, 1, W.B); });
const qNetIm = () => akArt('q_net', 18, 13, r => { for (let y = 0; y < 13; y++) for (let x = 0; x < 18; x++) { if (y < 2 && (x < 2 || x > 15)) continue; r(x, y, 1, 1, (x + y) % 4 === 0 || (x - y + 20) % 4 === 0 ? '#f0e2b8' : '#3f6a86'); } r(1, 0, 16, 2, '#e0c080'); [2, 8, 14].forEach(x => r(x, 11, 3, 2, '#e8543a')); });
const qFishIm = () => akArt('q_fish', 12, 7, r => { r(2, 1, 7, 5, '#7db4ff'); r(1, 2, 9, 3, '#7db4ff'); r(3, 4, 6, 1, '#d4f2ff'); r(9, 1, 3, 2, '#4f93f0'); r(9, 4, 3, 2, '#4f93f0'); r(2, 2, 1, 1, '#3f2631'); });
const qPost = () => akArt('q_pst', 3, 17, r => { r(0, 0, 3, 17, '#a8703f'); r(0, 0, 1, 17, '#d8a06a'); r(0, 0, 3, 3, '#f2f8ff'); });
const qCs = on => akArt('q_cs' + on, 13, 24, r => { r(5, 8, 3, 13, '#8b93a5'); r(5, 8, 1, 13, '#c0cbdc'); r(2, 21, 9, 3, '#6a7288'); r(0, 7, 13, 2, '#8b93a5'); r(0, 7, 13, 1, '#c0cbdc'); [1, 5, 9].forEach((x, i) => { const y = i === 1 ? 2 : 4; r(x, y, 3, 7 - y, '#fff6de'); if (on) { r(x, y - 2, 3, 2, '#ff9a2a'); r(x + 1, y - 2, 1, 2, '#fff3a0'); } else r(x + 1, y - 1, 1, 1, '#5a4a4a'); }); });
const qLn = (a, b, c, e, k, w) => { ctx.strokeStyle = k; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, e); ctx.stroke(); };
function qGlow(x, y, R){ const g = ctx.createRadialGradient(x, y, 2, x, y, R); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); }
function qRopes(P, y){ const lo = P[0].x - 46, hi = P[P.length - 1].x + 46, n = Math.max(6, Math.round((hi - lo) / 30)), w = (hi - lo) / n, X = Array.from({ length:n + 1 }, (_, i) => Math.round(lo + w * i));
  const v = [0, 1, 2].map(i => VINEX(5, i)); for (let i = 0; i < n; i++) { const x0 = X[i] + 1, x1 = X[i + 1]; if (v.slice(1).some(q => q > x0 - 8 && q < x1 + 8)) continue; const p = P.find(q => q.x >= x0 - 1 && q.x < x1 - 1 + (i === n - 1 ? 9 : 0)), ok = !p || p.d, t = y - 21; for (const [c, lw] of [['#3f2631', 5], ['#e8c888', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); if (ok) { ctx.moveTo(x0, t); ctx.quadraticCurveTo((x0 + x1) / 2, t + 7, x1, t); } else { ctx.moveTo(x0, t); ctx.quadraticCurveTo(x0 + 5, t + 3, x0 + 7, t + 12); ctx.moveTo(x1, t); ctx.quadraticCurveTo(x1 - 4, t + 3, x1 - 6, t + 11); } ctx.stroke(); } }
  X.forEach(x => ctx.drawImage(qPost(), x - 3, y - 27)); }
// 這一件現在做到哪（畫景物用）：手上有就照它的，剛做完的那幾天還是好的（他離開那一層、隔天才變回壞的）
const qScnP = k => { const o = qAll().find(x => x.qt === k); if (o && o.sps) return o.sps; const F = qScnO(k), P = qSpots(F), ok = S.qScn && S.qScn[k]; return P.map(p => ({ x:p.x, d:ok ? 1 : 0 })); };
function qDrawScn(now, view){ if (view !== 'wild' || !S) return; const in1 = (x0, x1, c) => { const y = qY(c); return x1 > cam.x - 210 / cam.z * 1.1 && x0 < cam.x + 210 / cam.z * 1.1 && y > cam.y - SH / cam.z / 2 - 40 && y < cam.y + SH / cam.z / 2 + 60; }, h = H();
  if (S.qScn) for (const k in S.qScn) { const F = k === 'rope' ? [5, 2] : k === 'lamp' ? [6, 0] : k === 'net' ? [4, 0] : [2, 0]; if (S.qScn[k] !== dk() && !(routeOf(h.x) === F[0] && layY(h.y) === F[1])) delete S.qScn[k]; }
  if (zoneOpen(2) && in1(QW_JAR() - 30, QW_POOL() + 40, 0)) { const o = qAll().find(x => x.qt === 'water'); akPut(ctx, qPool(), QW_POOL(), qY(0) + 3); akPut(ctx, qJar(o && o.qp && o.qp.n || S.qScn && S.qScn.water ? 1 : 0), QW_JAR(), qY(0) - 1); if (o && o.sps && o === h.mission && !o.sps[0].d) akPut(ctx, qBucket(0), QW_JAR() - 18, qY(0) + 2); if (o && o.pd != null) { akPut(ctx, qBucket(1), o.pd, qY(0) + 2); qPips(o.pd, qY(0) - 17, o.wt); } }
  if (zoneOpen(4) && in1(QW_RACK() - 30, QW_RACK() + 50, 0)) { const n = S.qScn && S.qScn.net ? 2 : 0, x = QW_RACK(), y = qY(0) - 4; for (const a of [x - 8, x + 38]) ctx.drawImage(qPost(), a - 3, y - 21); qLn(x - 8, y - 17, x + 38, y - 17, '#3f2631', 5); qLn(x - 8, y - 17, x + 38, y - 17, '#d8a06a', 1.5); for (let i = 0; i < n; i++) akPut(ctx, qNetIm(), x + 4 + i * 22, y - 2); }
  if (zoneOpen(5) && cellOpen(5) >= 2) { const P = qScnP('rope'); if (in1(P[0].x - 60, P[5].x + 60, 2)) qRopes(P, qY(2) - 4); }
  if (zoneOpen(6)) { const P = qScnP('lamp'); if (in1(P[0].x - 60, P[5].x + 60, 0)) P.forEach(p => { akPut(ctx, qCs(p.d ? 1 : 0), p.x, qY(0) - 3); if (p.d) qGlow(p.x, qY(0) - 21, 34 + Math.sin(now / 260 + p.x) * 2); }); }
  // 接了、還沒輪到的找東西和採集：那幾處在路上看得到，走到附近會順手做
  qAll().forEach(o => { if (!(o.qt === 'find' || o.qt === 'gather') || o === h.mission || !zoneOpen(o.z) || o.fin) return; const P = qSpots(o), y = qY(o.cell); if (!in1(P[0].x - 30, P[P.length - 1].x + 30, o.cell)) return; const K = skOf(o); P.forEach((p, i) => { const D = QDO && QDO.o === o && QDO.i === i; if (o.qt === 'find') { skProp(K.p || SK_BASE[o.z], p.x, y, p.d ? 1 : 0, D, now, 0); skProp(K.p || SK_BASE[o.z], p.x, y, p.d ? 1 : 0, D, now, 1); return; } if (K.p) skPut(SK_ROWS[K.p] ? skSpr(K.p) : haWild(K.p), p.x, y); if (!p.d) skPut(skImg(K), p.x + (D ? Math.round(Math.sin(now / 45)) : 0), y - (K.p ? 5 : 0)); }); }); qClim(now); }
function qPips(x, y, a){ ctx.fillStyle = '#3f2631'; ctx.fillRect(Math.round(x - 13), Math.round(y - 1), 27, 7); for (let i = 0; i < 4; i++) { ctx.fillStyle = i < a ? '#59b8f0' : '#7a6a6a'; ctx.fillRect(Math.round(x - 12 + i * 6), Math.round(y + 1), 5, 3); } }
// 手上的東西、字（seekfx.js skFront 那一層，畫在他前面）
function qWkFront(now, view){ const h = H(), s = SCN, o = h && h.mission; if (!s || s.off || view !== 'wild' || !o || !QT_WORK[o.qt] || h.act !== 'mission') return; const w = s.wk, t = w ? w.t : 0, x = h.x, y = h.y, p = w && o.sps[w.i], lf = w ? w.left : (h.tx ?? x) < x, d = lf ? -1 : 1;
  if (!(o.lv && o.lv.done)) { if (o.qt === 'rope' && w && t < 1.4) ctx.drawImage(qHam(), Math.round(x + (lf ? -15 : 5)), Math.round(y - 29 + (Math.floor(now / 200) % 2) * 6)); if (o.qt === 'lamp' && w) ctx.drawImage(qTaper(), Math.round(x + (lf ? -12 : 6)), Math.round(y - 28));
    if (o.qt === 'water' && o.pd == null && o.sps && o.sps[0].d) { if (w && !p.k && o.wt > 0) { const k = clamp(t / .6, 0, 1); ctx.save(); ctx.translate(Math.round(x + 13), Math.round(y - 20)); ctx.rotate(1.1 * k); ctx.drawImage(qBucket(t > 1.4 ? 0 : 1), -7, -7); ctx.restore(); if (t > .5 && t < 1.6) for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#59b8f0' : '#d4f2ff'; ctx.fillRect(Math.round(x + 21 + i % 2), Math.round(y - 23 + i * 4 + Math.floor(now / 60) % 4), 3, 2); } }
      else { const f = o.wt > 0 ? 1 : 0; akPut(ctx, qBucket(w && p.k && t > .8 ? 1 : f), x + d * 13, y + (w && p.k ? 3 : 2)); if (f) qPips(x, y - 32, o.wt); } }
    if (o.qt === 'net' && w) { if (p.k) akPut(ctx, qNetIm(), x - 12, y - 14); else if (t < 2.2) { const pull = t >= 1.4, k = clamp(t / .5, 0, 1), fx = x + 18 + 34 * k, fy = y - 34 + 0 * k; qLn(x + 4, y - 10, x + (pull ? 28 : 24), y - (pull ? 27 : 33), '#3f2631', 3); qLn(x + 4, y - 10, x + (pull ? 28 : 24), y - (pull ? 27 : 33), '#b87a44', 1.2); qLn(x + (pull ? 28 : 24), y - (pull ? 27 : 33), fx, fy, '#f4f8ff', .7); pR2(Math.round(fx - 2), Math.round(fy - 1 + (pull ? 2 : Math.sin(now / 300))), 4, 3, '#e84537'); } else akPut(ctx, w.junk ? w.junk === 'boot' ? skSpr('boot') : qFishIm() : qNetIm(), x, y - 21); } }
  const b = s.pop2; if (b && now - b.t < 1500) { const k = (now - b.t) / 1500, al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - ffK(k - .7, .3)); skLab(b.txt, b.x, b.y - Math.min(1, k * 4) * 6, '#ffe98a'); ctx.globalAlpha = al; } }
// 繩子都修好了：完成牌收掉以後，身邊沒有怪，兩個登山客從畫面外走進來、扶著走過去，他站著看完
let QCLM = null;
const qClimOn = h => !!QCLM && !offline && QCLM.hid === h.gen && !h.fighting && !h.hw && !h.fl;
function qClimGo(o){ if (o && o.qt === 'rope' && !offline && !heroHidden(H()) && heroMap(H()) === 'wild') { QCLM = { w:0, t:0, hid:H().gen, y:qY(2), t0:performance.now() }; BUB.q = []; BUB.cur = null; /* 「斷了好幾處」說到一半的收掉，不然牌子收了又講一次 */ } }
function qClim(now){ const C = QCLM, h = H(); if (!C) return; if (C.hid !== h.gen || offline || now - C.t0 > 3e4 || layY(h.y) !== 2 || routeOf(h.x) !== 5) { QCLM = null; return; } const dt = C.at ? Math.min(.1, (now - C.at) / 1000) : 0; C.at = now; if (S.paused) return; if (!C.on) { C.w += dt; if (RES && !RES.mini && now - RES.t < 4200) return; if (!qNoMob(h, h.x) || C.w > 12) { if (C.w > 12) QCLM = null; return; } C.on = 1; C.x = cam.x - 200 / cam.z; C.e = cam.x + 200 / cam.z; }
  C.x += 46 * dt; [[0, 'climber', 'm', '#c8543a'], [-26, 'climb2', 'f', '#4a7ab8']].forEach(([a, sd, sx, c]) => { const k = 'qc' + sd, p = PXP[k] || (PXP[k] = { seed:sd, name:'', sex:sx, age:36, cls:'archer', _cloth:c }); drawSprite(ctx, p, Math.round(C.x + a), C.y - 1, false, now, { moving:true, left:false, armF:'out', expr:'happy', noEmo:true }); }); if (!C.s && C.x > h.x) { C.s = 1; akSay(C.x, C.y - 30, '走得穩了'); } if (C.s && C.x < h.x + 70) akSay(C.x, C.y - 30, '走得穩了'); if (C.x - 30 > C.e) QCLM = null; }

// 他的樣子：撿起來舉高、採、敲、點火、撈網（map.js drawSprite 外面再包一層）
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (opt || lying || c !== ctx || !S || offline || h !== S.hero) return d0.apply(this, arguments); let q = null; try { q = qPose(h); } catch (e) {} if (!q) return d0.apply(this, arguments);
  const mv = Math.abs((h.tx ?? h.x) - h.x) > .6 || Math.abs((h.ty ?? h.y) - h.y) > .6; if (!q.mv && mv && !qPkOn(h) && !QDO) return d0.apply(this, arguments); const r = d0.call(this, c, h, x, y, lying, now, Object.assign({ moving:!!q.mv && mv, left:mv ? (h.tx ?? h.x) < h.x : false, armed:false }, q));
  const ht = qPkOn(h) && QPK.im ? 30 + QPK.im.height : QT_WORK[(h.mission || {}).qt] ? 44 : 0; if (ht && HERO_TOP) HERO_TOP.up = Math.max(HERO_TOP.up, ht * ctx.getTransform().a); return r; }; }   // 舉著東西時，他的話往上讓，不蓋住
