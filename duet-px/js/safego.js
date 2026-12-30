// §H9-2-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · safego.js：採集工的教學和兩段畫面（方絢 12/26「採集工的部分 有做教學嗎」）
//   ①付得起時跳一張卡 → 打開「事務所 › 人手」，黃框指「＋ 開設」→「開設」（什麼時候跳在 featq.js PACE.gath，黃框在 tut1.js T1G）
//   ②開好草原的，鏡頭過去看他站在草藥田裡說一句
//   ③第一次月初送貨：驛站小弟揹採集籃跑到事務所門口，東西跳進門裡，這時才進倉庫；之後每個月寫一行訊息
//   事件順序表：專案資料夾 新手期加快_1225/事件順序表_採集工教學.md
'use strict';
const CB_SF = ['gsee', 'gsend'];
CB_OWN.push(...CB_SF);   // 自己收尾，不走王都分部那套
// ---------- 什麼時候教 ----------
const safeAny = () => Object.keys(S.safe || {}).length > 0;
const gathNeed = () => featOn('fac') && PC().fcW !== dk() /* 設施剛教完那一週不接著教 */ && !safeAny() && !(S.tut && !S.tut.on && S.tut.safe) /* 選「不用，我很熟了」、前兩個月關教學 */;
const gathPay = () => S.gold - cbKeep() >= SAFE_COST[0] + safeWage(0);   // 扣掉月底一定要付的，還付得起開設和第一個月薪水
const gathWait = () => !!S.featNew && !featOn('gath') && gathNeed();   // 草原還沒教：森林那張先等
// 卡看完：打開「人手」，教學開著就用黃框帶
function gathGo(){ openSheet('office', 'asst'); if (S.tut && S.tut.on && !safeAny()) { S.tut.fk = { k:'gath', st:0 }; tutDraw(); save(); } }
// ---------- 送回來的東西 ----------
const safeTxt = L => Object.keys(L).map(z => `${ZONES[z].n}${Object.keys(L[z]).map(k => `${gathNm(k)} ×${L[z][k]}`).join('、')}`).join('；');
const gathNm = k => { const [z, i] = k.slice(1).split('_'); return GATH_N[z][i]; };
// 放得進倉庫的先挑出來（倉庫滿了，沒有過的東西放不下）
function safeFit(L){ const M = S.mat = S.mat || {}, r = {}; let u = matUsed(); Object.keys(L).forEach(z => Object.keys(L[z]).forEach(k => { if (!(L[z][k] > 0)) return; if (!(M[k] > 0)) { if (u >= matCap()) return; u++; } (r[z] = r[z] || {})[k] = L[z][k]; })); return r; }
// 真的進倉庫、扣運費、寫一行；放不下的留在那邊，下個月再送
function safeIn(L){ const F = safeFit(L); let fee = 0; Object.keys(F).forEach(z => { Object.keys(F[z]).forEach(k => { S.mat[k] = (S.mat[k] || 0) + F[z][k]; delete L[z][k]; }); fee += 5 + +z * 5; });
  Object.keys(L).forEach(z => { const s = (S.safe || {})[z]; if (s) Object.keys(L[z]).forEach(k => { s.bag[k] = (s.bag[k] || 0) + L[z][k]; }); });
  if (fee) { S.sfN = 0;   /* 真的有東西進倉庫才算送過第一次 */ S.gold -= fee; finAdd('svc', -fee, '驛站送素材'); ev('', '採集工', `驛站送來採集工採的：${safeTxt(F)}`); } }
// 每個月初（office9.js safeDay）。S.sfN＝1 第一次開設、還沒送過貨；S.sfP＝等小弟送的那一包
function safeSend(){ const L = {}; Object.keys(S.safe || {}).forEach(z => { const s = S.safe[z]; if (Object.values(s.bag).some(n => n > 0)) { L[z] = s.bag; s.bag = {}; } });
  if (S.sfP) { const P = S.sfP; S.sfP = null; safeIn(P); }   // 等了一個月都沒機會演：直接進倉庫
  if (!Object.keys(L).length) return;
  if (S.sfN && !offline && Object.keys(safeFit(L)).length) { S.sfP = L; return; }
  safeIn(L); }
// ---------- 兩段畫面 ----------
const sfShow = () => { const h = H(); return !!h && !offline && !OFFP && !S.paused && !S.q && !S.agOut && !V.look && !ROADV && !CBS && !LFE && !GWIN && !(typeof DR !== 'undefined' && DR) && !gateLive() && !defLive() && !dunWk() && !carryOn() && !h.hw && !isAsleep() && !document.hidden && !document.querySelector('#end.on, #dying.on, #evp.on, #thea') && !['dead', 'retired', 'left', 'dying'].includes(h.act); };
const sfBack = () => { V.look = null; cam.snap = 1; scnFade(); popMark(); if (typeof t1Gap === 'function') t1Gap(); };
const GATH_X = () => ENTX() + 88;   // 第一位採集工站的地方（wild.js gath）
// 開好了（office9.js safeOk）：演不了的時候只寫訊息
function safeSee(z){ if (S.tut && S.tut.fk && S.tut.fk.k === 'gath') S.tut.fk = null; if (z || !sfShow()) return; closeSheet(); cbLook(GATH_X(), 1); V.look.b.y = null;
  CBS = { k:'gsee', c:0, t0:performance.now(), lt:performance.now(), dur:3800, end(){ sfBack(); renderAll(); save(); } }; }
// 第一次送貨
function safeRun(){ if (cbMe()) { const P = S.sfP; S.sfP = null; safeIn(P); return; } /* 你也在王都：看不到，直接進倉庫 */ if (heroMap(H()) !== 'vil') return; /* 他在外面打怪時不把畫面切走，等他回村 */ const F = safeFit(S.sfP), it = Object.keys(F).flatMap(z => Object.keys(F[z]).map(k => [k, F[z][k]])); if (!it.length) { const P = S.sfP; S.sfP = null; safeIn(P); return; }
  it.forEach(([k]) => matImgEl(k)); cbLook(VD.office);
  CBS = { k:'gsend', it, c:0, t0:performance.now(), lt:performance.now(), dur:6600 + it.length * 350, end(){ const P = S.sfP; S.sfP = null; if (P) safeIn(P); sfBack(); renderAll(); save(); } }; }
setInterval(() => { try { if (CBS && CB_SF.includes(CBS.k) && performance.now() - CBS.t0 > CBS.dur + 8000 && !S.paused && !document.hidden) { cbNext(); return; }   // 萬一沒畫到，也不要把時間卡住
  if (!S || !S.sfP || offline || OFFP || performance.now() < 6000 || S.needPick || !sfShow() || popHold() || S.bq || !zgFree(20) || hourOf() < 10 || GPV || gpPend() || S.potRun || S.tut && S.tut.on && (S.tut.fk || S.tut.line)) return; safeRun(); } catch (e) { console.error(e); } }, 700);
// 揹著、放在地上的採集籃（外框兩格粗）
function sfBasket(x, y, full){ const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
  if (full) { R(-6, -17, 12, 6, AK_OL); R(-4, -15, 4, 4, '#7fbf5a'); R(0, -19, 8, 3, AK_OL); R(0, -17, 4, 6, '#5a9a4a'); }
  R(-8, -12, 16, 12, AK_OL); R(-6, -10, 12, 8, '#c98f4e'); R(-6, -10, 12, 2, '#e8b878'); R(-6, -6, 12, 1, '#9a6a38'); R(-3, -8, 1, 6, '#9a6a38'); R(2, -8, 1, 6, '#9a6a38'); }
function sfDraw(now){ const A = CBS; if (!A) return; const t = A.c;
  if (A.k === 'gsee') { if (t > 500 && t < 3600) tfSay(GATH_X(), WROAD() - 34, '交給我，我每週都來採！'); return; }
  if (A.k !== 'gsend') return; NPC_BUB = null;   // 這幾秒旁邊的村民先不說話，不蓋住小弟的泡泡
  const y = V_WALK, X = VD.office, w = cbK(t, 0, 2000), n = A.it.length, t1 = 2600 + n * 350, back = cbK(t, t1 + 2200, A.dur), x = X + 22 + 110 * (1 - w) + 110 * back, mv = w < 1 || back > 0, hop = mv ? Math.abs(Math.sin(now / 90)) * 1.5 : 0;
  ctx.save(); ctx.globalAlpha = Math.min(cbK(t, 0, 250), 1 - cbK(t, A.dur - 350, A.dur));
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 6, 2.2, 0, 0, 7); ctx.fill();
  if (w < 1) sfBasket(x + 8, y - 4 - hop, 1);   // 揹在背上
  drawSprite(ctx, PR_P, Math.round(x), Math.round(y - hop), false, now, { moving:mv, left:back <= 0, noEmo:true, expr:w >= 1 ? 'happy' : undefined }); ctx.restore();
  if (w >= 1) { const left = t < t1; ctx.save(); ctx.globalAlpha = 1 - cbK(t, A.dur - 350, A.dur); sfBasket(X + 6, y + 1, left);   // 放在門口，一樣一樣跳進門裡
    A.it.forEach(([k], i) => { const q = cbK(t, 2600 + i * 350, 3150 + i * 350), im = matImgEl(k); if (q <= 0 || q >= 1) return; if (!A['s' + i]) { A['s' + i] = 1; SFX('pick_mat', {}); } if (im.complete && im.naturalWidth) ctx.drawImage(im, Math.round(X + 6 - 14 * q - 8), Math.round(y - 18 - Math.sin(q * Math.PI) * 18 + 6 * q - 8), 16, 16); }); ctx.restore(); }
  if (w >= 1 && back <= 0) tfSay(x, y - 34, t < t1 - 200 ? '採集工採的，送到了！' : A.it.slice(0, 3).map(([k, c]) => `${gathNm(k)} ×${c}`).join('、') + (n > 3 ? '…' : '')); }
{ const d0 = cbDraw; cbDraw = function(now){ if (CBS && (CBS.k === 'gsee' || CBS.k === 'gsend')) sfDraw(now); return d0.apply(this, arguments); }; }
cv.addEventListener('click', e => { if (!CBS || CBS.k !== 'gsee' && CBS.k !== 'gsend') return; e.stopImmediatePropagation(); if (CBS.c > 300) cbNext(); }, true);
