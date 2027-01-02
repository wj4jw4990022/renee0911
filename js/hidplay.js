// §I7-13　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · hidplay.js：隱藏事件怎麼開場、整頁怎麼演（方絢 12/23「隱藏事件出來的很突然」「畫面跟選擇也要跟新大事一樣」，12/24「可以」）
//   1 傳聞：講這則的人從旁邊走過來跟他說，看得到、講完才算聽過（hidTell）
//   2 開場：聽過至少隔一週、條件對上 → 對方走過來（或他自己發現）、說一句 → 頭上冒「！」，時鐘停住數 5 秒，沒點也自己開演（§K3-1-4 autoplay.js；設定「大事自己播」關掉時等 20 秒）
//   3 點「！」→ 一起走、畫面淡暗 → 整頁（跟新大事同一套版面，場景在 hidroom.js）：標題卡 → 他走進來 → 逐字寫 → 選項 → 演結尾 → 點一下回原地
//   開演後按「晚點再談」（或關掉自己播、20 秒沒點）：走開，這週不再來，不算演過。演到一半、離線、跳到別的事，都不替你選、不算聽過
'use strict';
(() => {
const V_LINE = t => clamp(1000 + String(t).length * 150, 1900, 5200), WAIT = 20000, WAIT_ALL = 60000;   // 只有「大事自己播」關掉時用
const $q = s => document.querySelector(s);
const seenH = h => tfSeen(...tfHeroXY(h));
let HO = null;   // 正在演的開場：{ id, go 點了, no 沒點, seen 看得到多久, all 總共多久, at:[畫布上的位置] }
let WANT = null, wantT = 0;   // 這半小時輪到誰：{ k:'tell' 說傳聞｜'open' 開場, id, until:遊戲時間 }
const nowH = () => dk() * 24 + hourOf();

// ---------- 能不能演 ----------
// 教學還在帶他做某一步就先等；第 2 個月起「出門談案子、加班」那兩步一直掛著的不擋（跟 ui.js featTick 一樣）
const tutAsk = () => typeof tutCur !== 'undefined' && !!tutCur && !(tutCur.n >= 4 && tutCur.n <= 5 && !(typeof t1On === 'function' && t1On()));
const free = h => !!S && !!h && !offline && !(typeof twLock === 'function' && twLock()) /* §K4-1a 特訓那天：練完再說 */ && !arTwo(h, 1) /* §A3-10-約 */ && !S.agOut && !S.q && !S.bq && !S.needPick && !(S.qq || []).some(q => !qAway(q)) && !uiBusy() && !popBusy() && !(typeof popHold === 'function' && popHold()) /* 頒獎、月結卡先看完 */ && !document.hidden && !sheetT && !V.look && !V.exiting && !LFE && !lfeDue() && !(typeof GWIN !== 'undefined' && GWIN) /* 打贏守門、打開新區域的畫面 */ && !bigAny() && !(window.apWait && apWait()) /* §K3-1-4 報名、挖角排著 */ && !DR
  && !$('thea') && !$('opCv') && !$q('#mission.on, #evp.on, #end.on, #dying.on') && !(S.tut && (S.tut.line || S.tut.fk)) && !tutAsk() && !famGrief(h) && !bigWait(h) && !(BUB.cur && BUB.cur.until > performance.now()) && !(typeof WR !== 'undefined' && WR) && !(typeof CBS !== 'undefined' && CBS);
const inTav = () => V.inside === 'tavern' && PIP.shown && !!PIPF.c && PIPF.c.k === 'tavern' && PIPF.out == null;
function canOpen(h, O){ if (!free(h) || ['dead', 'retired', 'left', 'dying', 'bed'].includes(h.act)) return false;
  if (O.inn) return !TS && inTav() && !sleeping() && !tfBusy() && !tfOther();
  if (O.wild) return heroMap(h) !== 'vil' && !TS && !heroHidden(h) && wGap(h) && !h.dlv && !h.hw && !h.mission && !FGT.h && !sleeping() && !tfBusy() && !tfOther() && seenH(h);
  if (O.at && !(VT[O.at] === (V.t || 0) && !V.mv && !V.inside && Math.abs(V.x - VD[O.at]) < 4 && lzMeHere(h))) return false;   // 走到那棟門口站定（陪他去的你也到了）才開場
  return heroMap(h) === 'vil' && tfCanShow(h); }
// 「墓園的哭聲」輪到了：他從廣場、池塘邊走去墓園；演完、沒點、來不及，就照原本的休閒走回去（map.js lzNow、lzTxt、lzOff 讀這個）
const gvId = () => WANT && WANT.k === 'open' && WANT.go && WANT.id || HO && !HO.C && HO.id || PG && PG.E.id || S.q && S.q.key === 'hid' && (S.q.data || {}).id;
window.hidGv = z => !!S && !offline && !!z && ['walk', 'stars'].includes(z.k) && !z.done && hourOf() >= 20 && gvId() === 'grave';
const gvGo = h => hourOf() < GV_LAST && !S.bq && free(h) && tfCanShow(h) && !V.mv;   // 出發前先看：沒有別的事要演、沒在跟人聊天、來得及走到
const GV_LAST = 20.7;
// 野外：打完手上這隻先不找下一隻、旁邊的怪讓開（map.js drawMons），站定了才開場（12/24：打怪一隻接一隻，原本幾乎等不到空檔）
const inZone = h => { const R = h.act === 'hunt' && ZONES[h.zone] && ZONES[h.zone].rect; return !!R && h.x > R[0] + 10 && h.x < R[2] - 10; };   // 走到那一區了才算，還在村口、路上不演
const wGap = h => inZone(h) && !h.target && !h.leg && !h.fighting && routineNow(h) !== 'lunch' /* 坐著吃便當：吃完再演 */ && !!WANT && !!WANT.w0 && performance.now() - WANT.w0 > 1300;
const wWait = h => { const O = WANT && WANT.k === 'open' && OP[WANT.id]; if (!O || !O.wild || offline || TS || h.leg || !inZone(h) || !free(h) || routineNow(h) === 'lunch' || tfOther() || tfBusy() || !seenH(h) || !condOk(HID.find(x => x.id === WANT.id), h)) return false; const t = performance.now(); if (!WANT.w0) WANT.w0 = t; if (t - WANT.w0 > 8000) { WANT = null; return false; } return true; };   // 最多等 8 秒，等不到就照常打
{ const p0 = pickTarget; pickTarget = function(h){ if (h === H() && !offline && WANT && wWait(h)) { h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; return; } return p0.apply(this, arguments); }; }
window.hidClear = () => !!(TS && TS.k === 'hid' && !TS.vil) || !!(WANT && WANT.w0 && performance.now() - WANT.w0 < 8000);
// 可以走過來的人：活著、在村子、沒生病、不是正在做別的演出
function folk(role){ const g = guestIds(), ok = (S.npcs || []).filter(n => n.alive && !n.gone && !n.dark && !n.far && !n.ill && !((n.sick || 0) > dk()) && !g.includes(n.id) && (role === 'v' ? n.role === 'villager' && !n.kidh : n.role === role));
  const off = ok.filter(n => !tfOnScr(n)); return off.length ? pick(off) : ok.length ? pick(ok) : null; }

// ---------- 小工具 ----------
const put = (c, x, yb, a, fl, k = 1) => { if (!c) return; ctx.save(); if (a != null) ctx.globalAlpha *= clamp(a, 0, 1); ctx.translate(Math.round(x), Math.round(yb)); ctx.scale(fl ? -k : k, k); ctx.drawImage(c, -Math.round(c.width / 2), -c.height); ctx.restore(); };
const sh = (x, y, w = 6) => { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, w, 2.2, 0, 0, 7); ctx.fill(); };
const mark = (x, y) => { if (!HO) return; const t = ctx.getTransform(); HO.at = [t.a * x + t.e, t.d * y + t.f, performance.now()]; };
const kid = (i, x, y, now, mv, left) => { sh(x, y, 5); sprSmall(KID_P[i], x, y, now, { moving:mv, left, noEmo:true, expr:'happy' }, .58); };
const bank = (k, r) => rideCanvas(k, r);
const top = f => f3Top(f);
const um = (n, x, y, now, mv, left) => typeof f9UmbIf === 'function' ? f9UmbIf(n, x, y, now, mv, left) : 0;   // 下雨時走過來的人撐自己那把傘；回傳話要抬高幾格
// 走過來的人：在畫面上就從原地走，不在就從畫面外走進來
function path(T, n, near, side){ const p = n && vilPos.get(n.id), on = p && !p.in && tfOnScr(n) && (p.t || 0) === (V.t || 0); const s = side || (on && Math.abs(p.x - T.x) > 8 ? Math.sign(p.x - T.x) : chance(.5) ? 1 : -1);
  const x1 = T.x + s * near, x0 = on && Math.sign(p.x - T.x) === s && Math.abs(p.x - T.x) > near ? p.x : T.x + s * T.far; return { s, x0, x1, w:Math.max(500, Math.abs(x0 - x1) / TF_V) }; }
const at = (R, p) => p < R.w ? { x:R.x0 + (R.x1 - R.x0) * p / R.w, mv:true, left:R.x1 < R.x0 } : { x:R.x1, mv:false, left:R.s > 0 };

// ---------- 15 件的開場 ----------
// who：走過來的人（身分）；kid：小孩；line：誰先開口（hero:1＝他自己說）；side：從哪邊來；inn：在酒館裡；wild：在野外；A：出現要多久
// draw(T, p, now, { a 出現到幾成, go 一起走到幾成, no 沒點走開到幾成 })：回傳「！」要指著哪裡 [x, y]
const HV = { a:n => clamp(n, 0, 1), e:k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); } };
const OP = {
  base:{ who:'fan', side:-1, line:'勇者！跟我來，給你看一個東西！', no:'那下次再說！', back:1, run:1 },
  snowman:{ kid:1, side:-1, line:'快來看！我們堆了一個你！', no:'那下次再說！', back:1, run:1 },
  oldsword:{ who:'smith', side:1, line:'……你過來一下。', no:'……那下次再說。', back:1, look:1700 },
  debt:{ inn:1, A:3600, line:'欠的錢，今天還。', no:'……下次再跟你算。', sfx:[[1500, 'door_slam']] },
  gamble:{ inn:1, hero:1, A:2600, line:'老闆，他的盤子怎麼都不會動？', no:'……算了，下次再看。' },
  ghostjob:{ hero:1, A:1500, line:'這張怎麼黃成這樣？', left:1, draw(T, p, now, S){ const x = T.x - 30, y = T.y + 1; sh(x, y, 12); put(haP('board'), x, y, S.a); if (S.a > .6) { flGlow(x - 1, y - 9, 12 + Math.sin(now / 260), .4, '255,214,110'); put(haP('paper'), x - 1, y - 5); flTwk(x + 4, y - 13, (now % 1100) / 1100); } return [x, y - 26]; } },
  letter:{ hero:1, A:1400, line:'石縫裡有東西。', left:1, draw(T, p, now, S){ const x = T.x - 15, y = T.y + 2; if (S.go < .5) { put(haP('letter'), x, y, S.a); flTwk(x + 5, y - 9, (now % 900) / 900); flTwk(x - 6, y - 5, ((now + 450) % 900) / 900); } return [x, y - 10]; } },
  bell:{ hero:1, A:1900, line:'鐘怎麼沒響？', left:1, draw(T, p, now, S){ const x = T.x - 30, y = T.y + 1, sw = Math.sin(now / 240) * .22 * S.a, B = (a, b, w, h, c) => { pR2(a - 2, b - 1, w + 4, h + 2, '#3f2631'); pR2(a - 1, b - 2, w + 2, h + 4, '#3f2631'); pR2(a, b, w, h, c); };
      flA(S.a, () => { sh(x, y, 14); B(x - 13, y - 36, 3, 36, '#8a5a36'); B(x + 10, y - 36, 3, 36, '#8a5a36'); B(x - 16, y - 39, 32, 4, '#a8704a'); pR2(x - 16, y - 39, 32, 1, '#d8a06a'); ctx.save(); ctx.translate(x, y - 35); ctx.rotate(sw); ctx.drawImage(haP('bell'), -8, 0); ctx.restore(); ctx.strokeStyle = '#3f2631'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.quadraticCurveTo(x + sw * 26, y - 14, x + sw * 40, y - 6); ctx.stroke(); ctx.strokeStyle = '#e2c890'; ctx.lineWidth = 1.2; ctx.stroke(); });
      if (S.a >= 1) top(() => emoAt('無言', x + 14, y - 24, now)); return [x, y - 44]; } },
  star:{ hero:1, A:2600, line:'它是不是往這邊來了？', stand:1, sfx:[[2150, 'boss_start', .25]], draw(T, p, now, S){ const k = clamp(p / 2150, 0, 1), x1 = T.x + 32, y1 = T.y + 2, x = x1 + 120 * (1 - k), y = y1 - 130 * (1 - k); top(() => { if (k < 1) { for (let i = 9; i >= 0; i--) flA(1 - i / 10, () => flPx(x + i * 3.2, y - i * 3.5, i < 3 ? 3 : 2, i < 3 ? 3 : 2, i < 3 ? '#ffffff' : '#9ad8ff')); flGlow(x, y, 9 + k * 9, .5, '140,210,255'); }
      else { const q = clamp((p - 2150) / 500, 0, 1); flGlow(x1, y1 - 5, 17 + Math.sin(now / 240) * 2, .5, '90,184,255'); put(haP('bluestone'), x1, y1); if (q < 1) flA(1 - q, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; flPx(x1 + Math.cos(a) * q * 26, y1 - 4 + Math.sin(a) * q * 12, 2, 2, i % 2 ? '#ffffff' : '#9ad8ff'); } }); for (let i = 0; i < 3; i++) { const s = (now / 60 + i * 9) % 26; flA(.6 - s / 45, () => flPx(x1 - 3 + i * 3 + Math.sin(s / 5) * 2, y1 - 10 - s, 2, 2, '#e4ecf8')); } } }); return [x1, y1 - 13]; } },
  fishking:{ hero:1, A:1700, line:'好重！這條不對勁！', shake:1, sfx:[[300, 'splash', .7], [1100, 'splash', .7]], draw(T, p, now, S){ const x = T.x + 27, y = T.y + 7; for (let i = 0; i < 6; i++) { const k = ((now + i * 210) % 1100) / 1100, r = 1 + (i % 3) + k * 1.5, bx = x + Math.sin(i * 2.4) * 8, by = y - k * 7; flA(S.a * (1 - k * .7), () => { ctx.fillStyle = '#3f2631'; ctx.beginPath(); ctx.arc(bx, by, r + 1.6, 0, 7); ctx.fill(); ctx.fillStyle = '#c8ecff'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); }); flPx(bx - 1, by - 1, 1, 1, '#ffffff'); }
      if (S.a >= 1) { const u = Math.sin(now / 380); if (u > .2) put(haP('fish'), x, y + 3 - u * 3, .75); } return [x, y - 15]; } },
  grave:{ at:'grave', hero:1, A:2000, line:'……誰在哭？', left:1, stand:1, draw(T, p, now, S){ const x = T.x - 32, y = T.y + Math.round(Math.sin(now / 500) * 1.5), a = S.a * (.42 + Math.sin(now / 420) * .1) * (1 - S.no); top(() => { flGlow(x, y - 9, 15, .3 * S.a * (1 - S.no), '170,205,255'); put(haP('ghost'), x, y, a); if (S.a >= 1 && !S.no) emoAt('難過', x, y - 19, now); }); return [x, y - 20]; } },
  slime:{ wild:1, A:1800, line:'等一下！別打我！', no:'……那下次再說！', armed:1, sfx:[[200, 'splash', .3]], draw(T, p, now, S){ const off = (1 - S.a) * 90 + S.no * 110, x = T.x + 25 + off + S.go * 40, hop = Math.abs(Math.sin(now / (S.a < 1 || S.no || S.go ? 120 : 260))) * (S.a < 1 || S.no ? 8 : 4); sh(x, T.y, 6); put(monCanvas('z0a', 'idle', Math.floor(now / 200) % 4), x, T.y + 2 - hop, 1, !(S.no || S.go) /* §C1：跑走、帶路時臉朝右 */, .8); if (S.a >= 1 && !S.no) { const u = Math.floor(now / 300) % 2; pR2(x - 9, T.y - 12 - u - hop, 3, 5, '#3f2631'); pR2(x - 8, T.y - 11 - u - hop, 1, 3, '#8ad0ff'); } return [x, T.y - 17]; }, say:[25, 30] },
  witch:{ wild:1, A:2200, line:'迷路的孩子，過來。', no:'那下次再說吧。', draw(T, p, now, S){ const x = T.x + 27, y = T.y; for (let i = 0; i < 9; i++) { const k = ((now / 1600 + i / 9) % 1), b = clamp(S.a * 2.4, 0, 1) * (S.a < 1 ? 1 : .35); flA((1 - k) * .75 * b, () => pR2(x - 9 + (i * 7) % 18 + Math.sin(k * 6 + i) * 3, y - 2 - k * 28, 4, 3, '#e8e8f0')); } const a = clamp((S.a - .4) * 1.8, 0, 1) * (1 - S.no); if (a > 0) { sh(x, y, 6); put(bank('hooded', 'room'), x, y + 2, a, 1); } return [x, y - 18]; }, say:[27, 32] },
  mirage:{ wild:1, hero:1, A:2200, line:'那裡……本來有城嗎？', draw(T, p, now, S){ const c = haP('city'), x = T.x + 46, y = T.y - 24, a = S.a * (.62 + Math.sin(now / 500) * .12) * (1 - S.no) + S.go * .2; ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); for (let r = 0; r < c.height; r++) ctx.drawImage(c, 0, r, c.width, 1, Math.round(x - c.width + Math.sin(now / 320 + r / 2) * 1.6), y - c.height * 2 + r * 2, c.width * 2, 2); ctx.restore(); return [x, y - 27]; } },
  song:{ wild:1, hero:1, A:2200, line:'有人在唱歌？', draw(T, p, now, S){ const x = T.x + 44, y = T.y - 4; top(() => { flGlow(x, y - 6, 20 + Math.sin(now / 300) * 2, .45 * S.a * (1 - S.no), '122,240,255'); for (let i = 0; i < 4; i++) { const k = (now / 2400 + i / 4) % 1; flA(Math.sin(k * Math.PI) * S.a * (1 - S.no), () => put(haNoteC(), x - k * 34, y - 4 - k * 22 + Math.sin(k * 9 + i) * 3)); } }); return [x - 6, y - 24]; } },
};
const haNoteC = () => haSpr('nt', ['..yy', '..y.', '..y.', 'yyy.', 'yyy.'], { y:'#fff6c8' });
const NO_ME = ['……算了，下次再看。', '……大概看錯了吧。'];

// ---------- 開場 ----------
// C：別的故事借用同一套開場（crook.js）：{ O 開場, go 點了以後, no 沒點 }
function start(E, C){ const h = H(), O = C ? C.O : OP[E.id]; let n = null; if (O.who) { n = folk(O.who); if (!n) return false; } if (E.id === 'debt') { n = folk('merc'); if (!n) return false; }
  HO = { id:E.id, C, go:0, no:0, seen:0, all:0, hl:0, at:null, O, n };
  tfScene({ k:'hid', stop:1, inn:!!O.inn, ids:n ? [n.id] : [], O, n, mk:T => {
      if (O.who || O.kid) { T.R = path(T, n, O.kid ? 17 : 20, O.side); T.L = O.look || 0; if (T.L) T.R0 = Object.assign({}, T.R, { x1:T.x + T.R.s * 62, w:Math.max(400, Math.abs(T.R.x0 - T.x - T.R.s * 62) / TF_V) }); T.A = T.L ? T.R0.w + T.L + 42 / TF_V : T.R.w; } else T.A = O.A;
      T.tl = T.A + 250; T.tp = T.tl + V_LINE(O.line) + 150; T.tn = T.tp + 5000; T.nl = O.no || pick(NO_ME); T.dur = T.tn + 2300 + (O.who || O.kid ? (T.far + 40) / TF_V * .6 : 900);
      T.cues = [...(O.sfx || []).map(([t, k, v]) => [t, () => { if (TS) SFX(k, { v:v || .7 }); }]), [T.tp, () => { if (TS) SFX('ui_ask'); }], [T.tp + 1500, () => { if (TS && HO && HO.go) { if (C) { TS = null; HO = null; try { C.go(); } catch (e) { console.error(e); } setTimeout(fadeOff, 250); } else enter(E); } }]];
      T.hold = p => { if (!HO || p < T.tp || p >= T.tn || HO.go) return false; const now = performance.now(), dt = Math.min(100, HO.hl ? now - HO.hl : 0); HO.hl = now; HO.ask = 1; HO.all += dt; const sn = O.inn ? inTav() : seenH(H());
        if (apOn()) { if (sn || HO.lk && now - HO.lk > 3000) HO.seen += dt; else { HO.seen = 0; HO.un = (HO.un || 0) + dt; if (HO.un >= AP.look && !HO.lk) { HO.lk = now; apLook(); } } if (HO.seen >= AP.wait) HO.go = 1; return !HO.go; }   // §K3-1-4：5 秒沒點自己開演；你在看別的地方不數，滿 60 秒鏡頭移過來
        if (sn) HO.seen += dt;
        if (HO.seen >= WAIT || HO.all >= WAIT_ALL) { HO.no = 1; if (C) C.no(); else S.hidNo = dk(); T.p = T.tn; return false; } return true; }; },
    draw:(p, now) => { if (!TS.inn) drawOut(p, now); }, pose:(p, now) => poseOf(p, now) });
  return true; }
const ks = (T, p) => ({ a:clamp(p / T.A, 0, 1), go:HO && HO.go ? HV.e((p - T.tp) / 1500) : 0, no:p >= T.tn + 1700 ? HV.e((p - T.tn - 1700) / 900) : 0 });
function poseOf(p, now){ const T = TS, O = T.O, s = ks(T, p), gd = (T.R ? T.R.s : O.left ? -1 : 1), g = s.go > 0 && s.go < 1, o = { moving:g && !O.inn && !O.still, left:T.R ? T.R.s < 0 : !!O.left, noEmo:true, crouch:false };
  if (O.inn) { o.left = true; return { opt:o }; } const sk = O.shake && p > 300 && !s.no && !g ? Math.round(Math.sin(now / 45)) : 0; if (O.shake && !g) o.crouch = true;
  return { opt:o, lie:false, dx:O.still ? 0 : gd * 40 * s.go + sk }; }
function drawOut(p, now){ const T = TS, O = T.O, h = H(), s = ks(T, p), y = T.y; let m;
  if (T.R) { let w; if (T.L) { const a = T.R0.w, b = a + T.L; w = p < a ? at(T.R0, p) : p < b ? { x:T.R0.x1, mv:false, left:T.R.s > 0 } : { x:T.R0.x1 + (T.R.x1 - T.R0.x1) * clamp((p - b) / (T.A - b), 0, 1), mv:p < T.A, left:T.R.s > 0 }; if (p > a + 200 && p < b - 200) top(() => emoAt('想到了', w.x, y - 24, now)); } else w = at(T.R, p);
    if (s.go > 0) w = { x:T.R.x1 + T.R.s * 40 * s.go, mv:s.go < 1, left:T.R.s < 0 }; if (p >= T.tn + 1900) w = { x:T.R.x1 + T.R.s * (p - T.tn - 1900) * TF_V * 1.4, mv:true, left:T.R.s < 0 };
    if (O.kid) { kid(0, w.x, y, now, w.mv, w.left); kid(1, w.x + T.R.s * 12, y, now + 90, w.mv, w.left); } else { tfDraw(T.n, w.x, y, now, { moving:w.mv || (O.run && p > T.tl && p < T.tp && Math.floor(now / 260) % 2 === 1), left:w.left, expr:O.run ? 'happy' : undefined }); T.um = um(T.n, w.x, y, now, w.mv, w.left); }
    m = [w.x, y - (O.kid ? 15 : 21 + (T.um || 0))]; }
  else m = O.draw && O.draw(T, p, now, s) || [T.x, y - 24];
  mark(m[0], m[1]); const L = p >= T.tl && p < T.tp ? O.line : p >= T.tn && p < T.tn + 1900 ? T.nl : ''; if (L) { const hx = O.hero || (!T.R && !O.say), x = hx ? T.x : T.R ? m[0] : T.x + O.say[0]; top(() => tfSay(x, y - (hx ? 33 : O.say ? O.say[1] : O.kid ? 24 : 33 + (T.um || 0)), L)); }
  if (O.hero && s.a > .35 && p < T.tl) top(() => emoAt(O.emo || (O.shake ? '驚訝' : '疑惑'), T.x, y - 24, now)); if (O.armed && s.a > .5 && p < T.tl) top(() => emoAt('驚訝', T.x, y - 24, now)); }
// 酒館裡（屋內畫面 100×54）
function drawInn(now){ const T = TS; if (!T || T.k !== 'hid' || !T.inn) return; const p = T.p, s = ks(T, p), O = T.O, L = p >= T.tl && p < T.tp ? O.line : p >= T.tn && p < T.tn + 1900 ? T.nl : '';
  const man = (c, x, y, fl) => { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(Math.round(x) - 6, y - 1, 12, 2); put(c, x, y + 1, 1, fl); }, out = p >= T.tn + 1900 ? (p - T.tn - 1900) * .04 : 0;
  if (T.O === OP.gamble) { const TH = llTavHero() || { x:74, y:43 }, k = clamp(p / 2000, 0, 1), w = k < 1 || out > 0 ? 0 : (Math.sin((p - 2000 + (p >= T.tp ? now % 1e6 : 0)) / 900)) * 7, x = -12 + 54 * k + w - out, mv = 1, u = Math.floor(now / 130) % 2, L20 = 32;   // 頂著二十個盤子走來走去，整疊一點都不晃
    if (x > -16) { man(HIDROOM.hat(1 + u), x, 53 - u, out > 0 || Math.cos((p - 2000) / 900) < 0 && k >= 1); const X = Math.round(x), Y = L20 - u; pR(X - 7, Y - 20, 14, 21, '#3f2631'); pR(X - 6, Y - 21, 12, 23, '#3f2631'); for (let i = 0; i < 20; i++) pR(X - 5, Y - i, 10, 1, i % 2 ? '#ffffff' : yH() ? '#e88aa8' : '#a9bcd6'); }
    mark(TH.x, TH.y - 19); if (p > 900 && p < T.tl) emoAt('疑惑', TH.x, TH.y - 13, now); if (L) g5PSay(TH.x, TH.y - 19, L); }
  else if (T.n) { const k = clamp(p / 1300, 0, 1), j = p > 1500 && p < 1900 ? Math.round(Math.sin(p / 18) * 1.5) : 0, mx = -10 + 72 * k; drawSprite(ctx, T.n, Math.round(mx) + j, 50, false, now, { moving:k < 1, left:p > 1600, noEmo:true });
    if (p > 1500 && p < 2100) { const q = (p - 1500) / 600; flA(1 - q, () => { for (let i = 0; i < 7; i++) pR(2 + i * 2 + Math.round(q * 9 * (i % 3)), 50 - Math.round(q * (4 + i * 3)), 3, 2, '#e8d8b8'); }); }
    [['foe_viking', 43, 1900], ['foe_knight', 29, 2150], ['foe_viking', 15, 2400]].forEach(([c, x1, t0], i) => { const q = clamp((p - t0) / 1000, 0, 1); if (q <= 0) return; const x = -14 + (x1 + 14) * q - out; if (x > -14) man(bank(c, 'room'), x, 53 - (q < 1 || out ? Math.floor((now + i * 60) / 130) % 2 : 0), out > 0); });
    mark(43 - out, 35); if (L) g5PSay(36, 32, L); if (p > T.tp && !HO.no && Math.floor(now / 900) % 2) emoAt('無言', mx, 30, now); } }
{ const t0 = PIP_DRAW.tavern; PIP_DRAW.tavern = function(h, now){ const r = t0.apply(this, arguments); try { drawInn(now); } catch (e) { if (!scnErr++) console.error(e); } return r; }; }

// ---------- 頭上的「！」 ----------
function bang(){ const el0 = $('hidBang'); if (!HO) { if (el0) el0.hidden = true; return; } if (!TS || TS.k !== 'hid') { HO = null; if (el0) el0.hidden = true; fadeOff(); return; }
  if (HO.go) { const f = $('hidFade'), dk1 = f && f.classList.contains('on'); if (tfBusy()) { if (dk1) fadeOff(); } else if (!dk1 && TS.p >= TS.tp + 750) fadeOn(); }   // 跟演出同一個時鐘淡暗；這時開了選單、暫停、跳了小卡，先亮回來，關掉再接著演
  if (apOn() && !HO.go && tfBusy()) HO.seen = 0;   // §K3-1-4 開著選單、小卡、暫停：關掉後從 5 秒重新數
  const on = HO.ask && !HO.go && !HO.no && !tfBusy() && !document.hidden; if (!on) { if (el0) el0.hidden = true; return; } const st = $('mapw'); let el = el0;
  if (!el) { el = document.createElement('button'); el.id = 'hidBang'; el.type = 'button'; el.className = 'bqb'; el.innerHTML = '<i class="apr"></i><span class="bqi"><b>！</b></span><i class="bqa"></i>'; el.setAttribute('aria-label', '有事發生了，點一下去看看'); st.appendChild(el); el.onclick = e => { e.stopPropagation(); if (!HO || HO.go || HO.no) return; HO.go = 1; el.hidden = true; SFX('ui_pick'); }; }
  const ok = HO.at && performance.now() - HO.at[2] < 500; bqPut(el, ok ? HO.at[0] * cv.clientWidth / cv.width : null, ok ? HO.at[1] * cv.clientHeight / cv.height : 0); el.classList.toggle('ap', apOn()); if (apOn()) apRing(el, HO.seen); el.classList.toggle('fade', !apOn() && HO.seen > WAIT - 5000); }
// 「！」放在畫面哪裡：(px, py)＝要指著的那一點；不在畫面上就貼在邊上指過去（autoplay.js 也用）
window.bqPut = (el, px, py) => { const st = $('mapw'); el.hidden = false; const W = st.clientWidth, Hh = st.clientHeight, z = Math.max(44 / 50, UIZ), S2 = 62 * z, pad = 6 * z, A = st.getBoundingClientRect(), R = e => e && e.getClientRects().length ? e.getBoundingClientRect() : null, tc = R($q('#app .tcard') || $('tcard')), ch = R($('chat')), y0 = (tc ? tc.bottom - A.top : 70 * z) + pad + S2 / 2, y1 = (ch ? ch.top - A.top : Hh) - pad - S2 / 2;
  const ok = px != null, x = ok ? px : W, y = ok ? py - S2 / 2 - (el.classList.contains('ap') ? 8 : 3) * z : (y0 + y1) / 2, X = clamp(x, pad + S2 / 2, W - pad - S2 / 2), Y = clamp(y, y0, y1), sn = x > -4 && x < W + 4;
  el.style.setProperty('--ax', (sn ? Math.round(clamp((x - X) / z, -14, 14)) : 0) + 'px'); el.dataset.edge = sn && Math.abs(y - Y) < Hh * .5 ? '' : Math.abs(x - X) >= Math.abs(y - Y) ? (x > X ? 'r' : 'l') : y > Y ? 'd' : 'u';
  el.style.transform = `scale(${z})`; el.style.left = Math.round(X - S2 / 2) + 'px'; el.style.top = Math.round(Y - S2 / 2) + 'px'; };

// ---------- 淡暗、淡亮 ----------
const fadeEl = () => { let e = $('hidFade'); if (!e) { e = document.createElement('div'); e.id = 'hidFade'; $('app').appendChild(e); } return e; };
function fadeOn(){ const e = fadeEl(); e.classList.add('st'); void e.offsetWidth; e.classList.add('on'); }
function fadeOff(){ const e = $('hidFade'); if (!e || !e.classList.contains('st')) return; e.classList.remove('on'); setTimeout(() => { if (!e.classList.contains('on')) e.classList.remove('st'); }, 700); }
function enter(E){ const h = H(), D = hidS(), m0 = S.hidM ?? null, s0 = (D[E.id] || {}).seen ?? null; /* 按「晚點再談」時退回這兩個 */ TS = null; HO = null; S.hidM = S.day; D[E.id] = Object.assign(D[E.id] || {}, { seen:S.day }); ask('hid', hidNm(E.text(h), 1), E.opts.map(hidNm), { id:E.id, m0, s0 }, 2); save(); setTimeout(fadeOff, 250); }

// ---------- 傳聞：有人走過來跟他說 ----------
const HEAR = ['真的假的？我會留意的。', '聽起來怪怪的……我記下來了。', '……有這種事？我會去看看。', '好，我記住了。'];
function tell(E){ const h = H(), n = folk(E.who); if (!n) return false; const L = typeof ntFill === 'function' ? ntFill(hidNm(pick(E.clue)), n) : hidNm(pick(E.clue)), A = pick(HEAR);
  tfScene({ k:'hidTell', stop:1, ids:[n.id], mk:T => { T.R = path(T, n, 20); const a = T.R.w + 250, b = a + V_LINE(L), c = b + 200 + V_LINE(A); T.tt = [a, b, b + 200, c]; T.dur = c + 300 + (T.far + 20) / TF_V * .8; T.cues = [[b + 100, () => { if (TS && TS.k === 'hidTell') heard(E, n); }]]; },
    draw:(p, now) => { const T = TS, [a, b, c, d] = T.tt; let w = at(T.R, p); if (p > d + 200) w = { x:T.R.x1 + T.R.s * (p - d - 200) * TF_V * 1.25, mv:true, left:T.R.s < 0 }; tfDraw(n, w.x, T.y, now, { moving:w.mv, left:w.left }); const u = um(n, w.x, T.y, now, w.mv, w.left); top(() => { if (p >= a && p < b) tfSay(w.x, T.y - 33 - u, L); else if (p >= c && p < d) tfSay(T.x, T.y - 33, A); }); },
    pose:() => ({ opt:{ moving:false, left:TS.R.s < 0, noEmo:true, crouch:false }, lie:false }) });
  return true; }
function heard(E, n){ const D = hidS(), d = D[E.id] = D[E.id] || {}; if (d.k != null) return; d.k = S.day; d.kw = dk(); d.by = n.name; ev('good', '傳聞', featOn('book') ? `${n.name}說了一件怪事，記在案件簿的「傳聞」` : `${n.name}說了一件怪事，我先記下來了`); hidOpenBook(); save(); renderAll(); }

// ---------- 輪到誰：半小時檢查一次（hidden.js hidTick 叫），輪到了就等看得到的時候演 ----------
const heardOk = d => d.k != null && (d.kw != null ? dk() > d.kw : S.day > d.k);   // 聽過至少隔一週；舊存檔只記第幾個月，隔月算
window.hidRoll = () => { const h = H(), D = hidS(); if (HO || (TS && String(TS.k).startsWith('hid')) || WANT) return;
  const R = S.hidR && HID.find(x => x.id === S.hidR), d0 = R && (D[R.id] || {});
  if (S.hidM !== S.day && S.hidNo !== dk() && featOn('book') /* 案件簿的卡看過了才開場（順序表，方絢 12/24「可以」） */) for (const E of HID) { const d = D[E.id] || {}; if (d.done || !OP[E.id] || !heardOk(d) || !condOk(E, h) || E.id === 'grave' && hourOf() >= GV_LAST || !chance(.5)) continue; WANT = { k:'open', id:E.id, until:E.id === 'grave' ? dk() * 24 + 21.9 : nowH() + 1.5, real:performance.now() + 20000 }; return; }
  if (R && d0.k == null && !d0.done && heroMap(h) === 'vil' && hourOf() >= 8 && hourOf() < 21 && chance(.3)) WANT = { k:'tell', id:R.id, until:nowH() + 3 }; };
const condOk = (E, h) => { try { return E.can(h) && E.cond(h); } catch (e) { return false; } };
function tryWant(){ if (!WANT) return; const h = H(), W = WANT, E = HID.find(x => x.id === W.id), d = hidS()[W.id] || {}; if (!h || offline || !E || d.done || t1Safe() || (nowH() > W.until && performance.now() > (W.real || 0)) /* 開 ×10 時一個半小時不到 1 秒：至少等現實 20 秒 */ || (W.k === 'open' ? S.hidM === S.day || S.hidNo === dk() || !condOk(E, h) : d.k != null || S.hidR !== E.id)) { WANT = null; return; }
  if (W.k === 'open' && W.id === 'grave' && !W.go) { if (gvGo(h)) W.go = 1; else if (hourOf() >= GV_LAST) WANT = null; return; }   // 先等他手邊的事做完才出發；太晚就下次
  if (W.k === 'open' ? !canOpen(h, OP[E.id]) : !(free(h) && heroMap(h) === 'vil' && tfCanShow(h))) return; if (W.k === 'open' ? start(E) : tell(E)) WANT = null; }   // 要走過來的人正在忙：等到時間過了才算了
window.hidCustom = (O, go, no) => { const h = H(); if (HO || WANT || TS || PG || !canOpen(h, O)) return false; return start({ id:'ck' }, { O, go, no }); };
window.hidNow = () => HO ? { ck:HO.O && HO.O.ck, go:HO.go, no:HO.no } : null;   // 正在演的開場是哪一段（crook.js 待辦用）
window.hidOpening = () => !!HO || !!(TS && TS.k === 'hidTell');

// ================= 整頁 =================
let PG = null;
const PIC = { in:1500, card:2200 };
const clean = t => String(t).replace(/^（|）$/g, '');
window.hidPageOn = () => !!PG || typeof ckPageOn === 'function' && ckPageOn();   // 歪掉的徽章的整頁也算（crookplay.js）
// ui.js evPage 叫：開了回 true；現在還不能開（有小卡、還沒點開始）回 false，下面的計時器會再試
window.hidPage = q => { if (PG) return PG.q === q; const E = HID.find(x => x.id === (q.data || {}).id), C = E && HID_SC[E.id]; if (!C || $('opCv') || $('thea') || offline || $q('#mission.on, #end.on, #dying.on, #evp.on')) return false;
  if (sheetT) closeSheet(); $('app').classList.remove('chatx'); const px = nm => { const [u, w, h2] = tabPx(nm, '#3f2631'); return `<span class="tpx" style="width:${w * 3}px;height:${h2 * 3}px;background-image:url(${u})"></span>`; };
  const d = document.createElement('div'); d.id = 'thea'; d.className = 'thv hidv intro'; d.innerHTML = `<canvas id="thCv"></canvas><div class="thTop"><div class="thT"><small>${esc(C.at)}・傳聞</small><b>${esc(E.n)}</b></div><button class="thb" id="thLater">${px('hour')}<small>晚點再談</small></button><button class="thb" id="thLog">${px('menu')}<small>紀錄</small></button></div><div class="thPan" id="thPan"><div class="thSub" id="thSub"></div><div class="thOpts" id="thOpts"></div></div><div class="thIntro" id="thIntro"><div class="thIc"><small>${esc(C.at)}・傳聞</small><b>${esc(E.n)}</b></div></div>`;
  $('app').appendChild(d); $('app').classList.add('drama'); PG = { q, E, d, step:'intro', t:0, wt:0, rt:0, last:performance.now(), ld:0, ty:null, ok:0, res:null, win:false, paused:S.paused }; S.paused = true; SFX('drama');
  $('thLater').onclick = e => { e.stopPropagation(); if (!PG || PG.step === 'bye') return; if (PG.res != null) shut(1); else if (apOn()) hidDrop(q); else { evShown = q; shut(); } };
  $('thLog').onclick = e => { e.stopPropagation(); $('app').classList.add('chatx'); S.clineSeen = S.msgs.length; renderFeed(); };
  d.onclick = e => { if (!PG || e.target.closest('.thTop, [data-o]')) return; if (PG.step === 'intro') { if (PG.t > 400) PG.t = Math.max(PG.t, PIC.card); return; } if (PG.step === 'walk') { PG.wt = Math.max(PG.wt, PIC.in + 450); return; } if (PG.ty) { typed(); return; } if (PG.step === 'end' && performance.now() > PG.ok) shut(1); };
  loop(performance.now()); return true; };
// 按了「晚點再談」以後，從回答列回來：a＝選了第幾個（直接演結尾）；沒選就整頁重新打開
window.hidResume = (q, a) => { if (S.q !== q) return; evShown = null; if (!hidPage(q)) return; if (a >= 0) { const it = $('thIntro'); if (it) it.remove(); PG.d.classList.remove('intro'); PG.wt = PIC.in; PG.step = 'ask'; choose(a); } };
// §K3-1-4「晚點再談」：真的走開，這週不再來，不算演過（不留問題框）
function hidDrop(q){ const d = q.data || {}, D = hidS()[d.id]; shut(); if (S.q === q) S.q = null; S.hidNo = dk(); if ('m0' in d) { S.hidM = d.m0; if (D) { if (d.s0 == null) delete D.seen; else D.seen = d.s0; } } if (S.qN && S.qN.d === dk() && S.qN.n > 0) S.qN.n--; save(); setTimeout(() => { if (!PG && !S.q) say('好，那下次再來看。'); }, 900); }
function write(html, who){ $('thSub').innerHTML = html; const el = $('thSub').querySelector('.thL'), pl = tonePlan(el.textContent, who, { nar:!who, cap:who ? 6000 : 3200 }); PG.ty = { P:pl, T:toneDom(el, pl), t:0 };   /* 他說的照語氣；旁白照平常 */ $('thPan').classList.add('ty'); if (typeof brFit === 'function') brFit(); }
function typed(){ const y = PG && PG.ty; if (!y) return; PG.ty = null; y.T.all(); $('thPan').classList.remove('ty'); $('thOpts').classList.remove('thHold'); PG.ok = performance.now() + 600; if (PG.step === 'text') PG.step = 'ask'; else if (PG.step === 'line') PG.step = 'end'; }
function opts(){ const { q, E } = PG, ic = HID_IC[E.id]; $('thOpts').className = 'thOpts thHold'; $('thOpts').innerHTML = q.opts.map((o, i) => { const pr = optPoor(o, q, i); return `<button class="thO${pr ? ' qpoor' : ''}" data-o="${i}"><i style="background-image:url(${hidIcon(ic[i])})"></i><div><span>${esc(optTx(o)[0])}</span>${pr ? '<small class="cr">錢不夠</small>' : ''}</div></button>`; }).join('');
  $('thOpts').querySelectorAll('[data-o]').forEach(b => b.onclick = e => { e.stopPropagation(); if (PG && PG.ty) { typed(); return; } if (!PG || PG.step !== 'ask' || performance.now() < PG.ok) return; choose(+b.dataset.o); }); }
function choose(i){ const { q, E } = PG; if (S.q !== q) { shut(); return; } if (optPoor(q.opts[i], q, i)) { toast('錢不夠'); return; }
  PG.step = 'act'; $('thOpts').innerHTML = ''; $('thSub').innerHTML = ''; $('thea').classList.add('walk'); SFX('ui_pick'); hidLastLine = ''; hidWin = null; const nt = optTx(q.opts[i] || '')[1]; answer(i); if (nt) toast(nt); PG.res = i; PG.win = !!hidWin; PG.rt = 0; PG.say = hidLastLine || '……'; save(); }
function draw(now){ const P = PG; if (now - P.ld < 45) return; P.ld = now; try { HIDROOM($('thCv'), P.E.id, P.res != null ? { t:now, res:P.res, rt:P.rt, win:P.win } : { t:now, in:P.step === 'intro' ? 0 : clamp(P.wt / PIC.in, 0, 1), duo:1 }); } catch (e) { if (!P.bad) { P.bad = 1; console.error(e); } } }
function loop(){ const P = PG; if (!P) return; if (!P.d.isConnected) { PG = null; S.paused = P.paused; $('app').classList.remove('drama'); return; } const now = performance.now(), dt = Math.min(100, Math.max(0, now - P.last)) * (apOn() && apCover() ? 0 : 1); P.last = now; requestAnimationFrame(loop);
  if (P.res == null && P.step !== 'bye' && S.q !== P.q) { shut(); return; }   // 問題被別的地方收掉了（換一份存檔、結束）
  P.t += dt; if (P.step === 'intro' && P.t >= PIC.card) { const it = $('thIntro'); if (it && !it.classList.contains('out')) it.classList.add('out'); if (P.t >= PIC.card + 500) { if (it) it.remove(); P.d.classList.remove('intro'); P.d.classList.add('walk'); P.step = 'walk'; } }
  if (P.step === 'walk') { P.wt += dt; if (P.wt >= PIC.in + 450) { P.step = 'text'; opts(); write(`<div class="thL">${esc(clean(P.q.text))}</div>`); P.d.classList.remove('walk'); } }
  if (P.res != null) { P.rt += dt; if (P.step === 'act' && P.rt >= 1300) { P.step = 'line'; const h = H(); P.d.classList.remove('walk'); write(`<div class="thN"><b>${esc(h ? h.name : '')}</b><small>${esc(h ? moodNow(h) : '')}</small></div><div class="thL">${esc(P.say)}</div><div class="thTap">${apTap()}</div>`, h); } if (P.step === 'end' && apStep(P, dt, $('thSub').querySelector('.thL'))) { shut(1); return; } }   // §K3-1-4 最後一句停一下，自己淡回村子
  if (P.ty) { const y = P.ty; y.t += dt; y.T.upd(y.t); if (y.t >= y.P.ms) typed(); }
  draw(now); }
// 收起來：淡暗 → 拿掉整頁 → 淡亮，人還站在原本的地方；done＝選完了
function shut(done){ const P = PG; if (!P || P.step === 'bye') return; P.step = 'bye'; fadeOn(); popMark(); setTimeout(() => { if (PG === P) kill(); renderReplies(); renderAll(); fadeOff(); if (done && P.res != null) setTimeout(() => back(P.E.id), 250); }, 620); }
function kill(){ const P = PG; if (!P) return; PG = null; P.d.remove(); $('app').classList.remove('drama'); S.paused = P.paused; popMark(); save(); }
// 回到村子：帶他去的人揮揮手走開
function back(id){ const h = H(), O = OP[id]; if (!O.back || !h || heroMap(h) !== 'vil' || !tfCanShow(h) || !free0()) return; const n = O.who ? npc((folk(O.who) || {}).id) : null; if (O.who && !n) return;
  tfScene({ k:'hidBack', ids:n ? [n.id] : [], mk:T => { T.s = O.side || 1; T.dur = 700 + (T.far + 20) / TF_V * .8; }, draw:(p, now) => { const T = TS, g = Math.max(0, p - 700), x = T.x + T.s * (20 + g * TF_V * 1.25), mv = g > 0, l = mv ? T.s < 0 : T.s > 0; if (O.kid) { kid(0, x, T.y, now, mv, l); kid(1, x + T.s * 12, T.y, now + 90, mv, l); } else { tfDraw(n, x, T.y, now, { moving:mv, left:l }); um(n, x, T.y, now, mv, l); } if (p < 1500) top(() => emoAt('開心', x, T.y - (O.kid ? 15 : 24), now)); }, pose:p => p < 1600 ? { opt:{ moving:false, left:TS.s < 0, noEmo:true }, lie:false } : null }); }
const free0 = () => !offline && !S.q && !S.agOut && !sheetT && !document.hidden;

// ---------- 離線回來：演到一半先收掉，回來看完報告再開 ----------
function hook(){ if (typeof catchUp !== 'function' || catchUp.hid) return; const c0 = catchUp; catchUp = function(base){ try { if (typeof tfWillCatch === 'function' && tfWillCatch(base)) { WANT = null; if (PG) { const P = PG; kill(); if (P.res == null) evShown = null; } if (HO || (TS && String(TS.k).startsWith('hid'))) { HO = null; TS = null; } const f = $('hidFade'); if (f) f.className = ''; } } catch (e) { console.error(e); } return c0.apply(this, arguments); }; Object.assign(catchUp, c0); catchUp.hid = 1; }
{ const iv = setInterval(() => { hook(); if (typeof TF_CU !== 'undefined' && TF_CU) { if (!catchUp.hid) hook(); clearInterval(iv); } }, 60); }
{ const s0 = lzShow; lzShow = function(now){ if (!(TS && String(TS.k).startsWith('hid')) || lzAt(H(), 'horse')) return s0(now); return llMute(() => s0(now)); }; }   // 開場時，平常輪流冒的表情圖先收起來
setInterval(() => { try { if (!S || !H()) return; tryWant(); const q = S.q; if (q && q.key === 'hid' && !PG && evShown !== q && !offline) evPage(); } catch (e) { console.error(e); } }, 400);
{ const m0 = drawMap; drawMap = function(){ const r = m0.apply(this, arguments); try { bang(); } catch (e) { if (!scnErr++) console.error(e); } return r; }; }
setInterval(() => { try { bang(); } catch (e) {} }, 250);
window.HIDPLAY = { OP, start:id => start(HID.find(x => x.id === id)), tell:id => tell(HID.find(x => x.id === id)), get st(){ return { HO, WANT, PG }; }, want:(k, id) => { WANT = { k, id, until:nowH() + 3 }; } };
})();
