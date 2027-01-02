// §K0-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · zoneguide.js：森林打開、荒地打開時的帶路（方絢 12/22「兩個都照做」；事件順序表在專案資料夾 森林和荒地打開時的帶路/）
//   森林：打贏隔天他來找你講 → 隔 2 小時跳「森林入口可以去了」→ 夠強就帶你接第一件森林委託，不夠強先去強化；之後獵人小屋、小屋的案子、紮營、採集點、對手動向、商會，一個月開一樣
//   荒地：打贏隔天他來找你講 → 隔 2 小時商會的人來問要不要租王都分部（branch.js）
'use strict';
// S.zg＝{ all:這局不用一樣一樣開（舊存檔森林早就開了、前代開過的）、big:{ z:開了哪一區, d:打贏的週, q:排了大事, t:講完的時間 }、
//   f:{ d:打贏的週, st:0 還沒跳卡／1 還不夠強／2 可以去了, cm:跳卡的月, ok:夠強的週 }、go:公會板可以給森林的案子、g:第一件森林委託掛著、lead:黃框在帶哪一條（q 委託、up 強化）、f0:強化前的強化次數、
//   hut:獵人小屋卡看過的月、m1:第一件森林委託做完的月、o:{ 開了哪幾樣 }、last:上一樣是哪個月開的、w:{ d:打贏的週, m:荒地卡看過的月 } }　只記遊戲裡的週和月，不記畫面時間
// 判斷用的小函式（zg、zgOn、zgGrass、zgAmb、zgMis、zgUpk、zgWish）放在 wild.js 最後面：剛開新遊戲 main.js 就會用到，不能等這個檔載入

// ================= 打贏守門：記下來，隔天起他一走進事務所就來講 =================
{ const w0 = gateWin; gateWin = function(h, T){ const z = T.z, Z = zg(), G = S.gen || 1, r = w0.apply(this, arguments);
  Z.big = { gen:G, z:z + 1, d:dk() }; h.big8z = z + 1; if (S.bigQ) S.bigQ = S.bigQ.filter(x => x.no !== 8);
  if (z === 0 && !Z.all) Z.f = { gen:G, d:dk(), st:0 }; if (z === 1) Z.w = { gen:G, d:dk() }; return r; }; }

// 第一件森林委託：固定森林入口最好打的一件，沒接之前不會不見
const zgD = () => Math.round(cellD0(1, 0) * pkD(1, 0)), zgStrong = h => Math.round(power(h)) >= zgD();
function zgOffer(){ const Z = zg(); if (Z.g || (S.offers || []).some(o => o.zg)) return; const o = layerOffer(1, 0, S.day * 10 + 6.6, 'safe', 1 + rkx() * .25); o.reward = Math.round(o.reward / qWk(1, o.days)); o.days = 1; o.n = Q_LAYER[1][0][0]; ['qt', 'qm', 'qn', 'qp', 'sps'].forEach(k => delete o[k]); qReg(o, 1); o.zg = 1; (S.offers = S.offers || []).unshift(o); Z.g = 1; $('dQuest').classList.add('on'); }
{ const r0 = refreshOffers; refreshOffers = function(){ const k = (S.offers || []).filter(o => o.zg), r = r0.apply(this, arguments); if (k.length) { let L = S.offers.filter(o => !k.some(x => x.n === o.n)); const g = L.filter(o => o.tier && !o.biz && !o.vg || o.hard), i = L.indexOf(g.filter(o => o.tier === 'safe').pop()); if (g.length + k.length > 3 && i >= 0) L.splice(i, 1);   /* §F1-1：留著的第一件森林委託也算在公會 3 件裡 */ S.offers = [...k, ...L]; } return r; }; }
function zgGo(){ const Z = zg(); Z.f.st = 2; Z.go = 1; S.offerDay = Math.min(S.offerDay || 0, S.day - 5);   /* 公會板下個月初就換新的，開始有森林的案子 */ zgOffer(); if (zgLead()) { Z.lead = 'q'; Z.ld = dk(); Z.lt = zgNow(); Z.l2 = 0; } }

// ================= 什麼時候可以跳卡 =================
function zgFree(late = 21){ const h0 = H(); if (h0.act === 'visit' || h0.visit > 0 || famGrief(h0)) return false;   // 他回老家、家裡出事那段時間不跳森林和荒地的卡
  if (S.q || S.bq && S.bq.open || popBusy() || uiBusy() || $('tmenu') || $('hmenu') || (typeof DR !== 'undefined' && DR) || (typeof LFE !== 'undefined' && LFE) || (typeof GWIN !== 'undefined' && GWIN) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) return false;
  if (h0.hw || carryOn() || bagFxOn()) return false;   // §E1-2-1：受傷走回來、被擡回來的路上，或進倉庫的東西還在頭上跳，先等（跟 featTick 一樣）
  const T = S.tut; if (T && T.on && (T.fk || T.line)) return false;
  const hr = hourOf(); return hr >= 7 && hr < late && !(wkOf() === 0 && hr < 10); }   // 月初早上留給月結卡
const zgTalked = () => { const B = zg().big; return !B || B.t != null && zgNow() - B.t >= 2; };   // 他講完隔 2 小時
// 一般新功能卡先等（ui.js featTick、grass5.js 強化卡）：打贏那天、森林和荒地的卡還沒跳；每月那一樣被擠到第 3 週也換它先
function zgHold(){ const Z = zg(), B = Z.big; return !!(dunWant() || dunWk() /* §F3-洞：草原坑洞的地震、第一次下洞那週 */ || B && B.d === dk() || Z.f && Z.f.st === 0 || Z.w && Z.w.m == null || wkOf() >= 2 && dunMonOk() && zgNext()); }
function zgCard(ic, title, pages, onEnd, go){ popMark(); S.featDay = dk(); flipCard(ic === '坑洞' ? dunImg(3) : ic === '樹洞' ? wdImg(2) : ic === '金蟾' ? dunBoss(1, 2) : ic === '蝸牛' ? dunBoss(2, 2) : ic === '裂縫' ? rfImg(2) : ic === '碎片' ? dunShImg(64) : ic === '小屋' ? bldIC(OUTPOST[1], OUTPOST_N[1]) : IC(ic, 5), title, pages, () => { S.featWk = S.featZ = dk(); /* featZ：這週的新東西是帶路卡 */ onEnd(); ev('good', '新功能', title); if (typeof tutDraw === 'function') tutDraw(); renderAll(); save(); }, go); }

// ================= 森林：第一張卡、可以去了 =================
const ZG_TAKE = () => qFull() ? '公會有一件森林的委託。他手上滿 5 件了，空一格再來接。' : zgLead() ? '公會有一件森林的委託。我帶你去接。' : '公會有一件森林的委託，在「委託」頁。';
const zgUpOk = h => { const it = typeof g5W === 'function' && g5W(h); return !!it && featOn('craft') && featOn('up') && S.gold >= forgeP(h, 'w') && !forgeLack(forgeNeed(h, 'w')); };
function zgForest(h){ const Z = zg(), f = Z.f, P1 = '從草原最右邊的小路，就能走到森林入口。';
  if (zgStrong(h)) { zgCard('兩棵樹', '森林入口可以去了', [P1, ZG_TAKE()], zgGo); return; }
  const up = zgUpOk(h); zgCard('兩棵樹', '森林入口可以去了', [P1, `森林入口建議戰力 ${pwN(zgD())}，\n他現在 ${pwN(powerN(h))}。${up ? `先強化到 ${pwN(zgD())} 再去。` : '先在草原再練一下。'}`],
    () => { f.st = 1; f.cm = S.day; if (up && zgLead()) { Z.lead = 'up'; Z.ld = dk(); Z.f0 = fgLv(H(), 'w'); } }); }
function zgWait(h){ if (dunWant() || dunWk() || S.featWk === dk()) return false;   /* §F3-洞：跟地震、下洞同一週就往後一週 */ const f = zg().f; if (f.ok == null && zgStrong(h)) f.ok = dk();
  if (f.ok != null ? dk() > f.ok : S.day - f.cm >= 2) { if (featFight() || !zgFree()) return true; zgCard('兩棵樹', '可以去森林了', [(f.ok != null ? '他夠強了，可以去森林了。' : '還有點危險，先去入口就好。') + ZG_TAKE()], zgGo); return true; } return false; }

// ================= 之後一個月開一樣 =================
const ZG_L = {
  case:{ ic:'小屋委託', t:'獵人小屋的案子', pg:() => [...(zg().hut == null ? ['森林裡有一間獵人小屋。天黑了還沒打完，他可以住那裡。'] : []), '「委託」頁多了一格「獵人小屋」，\n有他們的小委託。', '「業務」頁也能去找他們聊聊。'], go:() => { if (!(S.offers || []).some(o => o.post)) postOffers(); } },
  camp:{ ic:'帳篷', t:'紮營', pg:() => ['他會自己存錢買一頂帳篷。', '有了帳篷，打得深的時候，他會在外面過夜。'], skip:h => !!h.tent },
  safe:{ ic:'採集籃', t:'森林的採集工', pg:() => (S.safe && S.safe[0] ? ['跟獵人小屋混熟了，森林也能請採集工了。', `森林開設要 ${fmt(SAFE_COST[1])} 金。跟他們越熟，能請越多位。`] : ['跟獵人小屋混熟了，可以請獵人每週幫你採素材。', `在「事務所」的「人手」開設，森林要 ${fmt(SAFE_COST[1])} 金。`]), see:() => openSheet('office', 'asst'), ok:() => featOn('fac') && safeCap(1) >= 1 && !gathWait() /* §H9-2-1：草原那張先 */, skip:() => !!(S.safe && S.safe[1]) },
  rv:{ ic:'對手', t:'對手動向', pg:() => featRow('rv').pg, skip:() => featOn('rv'), go:() => { const o = S.featOpen = S.featOpen || []; if (!o.includes(11)) o.push(11); } },
  mer:{ ic:'篷車', t:'商會', pg:() => ['王都的商會願意跟你做生意了。', '在「業務」頁點「商會」，就能去談。'], ok:() => featOn('biz') && rankOf() >= 4 } };
// 這個月輪到哪一樣（還沒到就 null）：獵人小屋看過的下個月開始；他一直沒住過小屋，第一件森林委託做完兩個月後也開始
function zgNext(D = S.day){ const Z = zg(), h = H(); if (Z.all || !Z.f || Z.f.st !== 2 || !h) return null; const O = Z.o = Z.o || {}, last = Z.last ?? Z.hut ?? (Z.m1 != null ? Z.m1 + 1 : null);
  if (last == null || D <= last) return null; if (!O.case) return 'case';
  Object.keys(ZG_L).forEach(k => { const L = ZG_L[k]; if (!O[k] && L.skip && L.skip(h)) O[k] = 1; });   // 早就有的不跳卡
  return Object.keys(ZG_L).find(k => !O[k] && (!ZG_L[k].ok || ZG_L[k].ok())) || null; }
function zgMonth(){ if (!dunMonOk() || dunWk() || rfLate() === 1 /* 裂縫等太久：先讓它 */ || wkOf() < 1 || hourOf() < 10 || S.featWk === dk() || S.featHd === dk() /* §K0-1-3：剛補開、剛離線回來那週不跳，月底直接開 */ || g5ArmWk()) return false; const k = zgNext(); if (!k) return false; const L = ZG_L[k];
  zgCard(L.ic, L.t, L.pg(), () => { const Z = zg(); Z.o[k] = 1; Z.last = S.day; if (L.go) L.go(); }, L.see); return true; }
// 獵人小屋：他第一次走到小屋門口那一刻
function zgHut(h){ const Z = zg(); if (Z.all || Z.hut != null || !Z.f || Z.f.st === 0 || postZ(h) !== 1 || !postIn(h) || hourOf() < 17 || h.act === 'mission' && mKind(h.mission) === 'night') return false; const n = OUTPOST_N[1];
  if (S.featDay === dk()) { if (Z.hwD !== dk()) { Z.hwD = dk(); Z.hw = (Z.hw || 0) + 1; } if (Z.hw <= 2) return false; }   // 今天跳過別的卡（例如森林入口那張）：下次住小屋再跳；最多讓兩次
  zgCard('小屋', n, h.act === 'mission' ? [`天黑了還沒打完，他今晚住${n}。`, '明天早上從這裡接著打。小攤有賣藥水，比村子貴兩成。'] : [`他太累走不回村子，今晚住${n}。`, '明天早上從這裡出發。小攤有賣藥水，比村子貴兩成。'], () => { zg().hut = S.day; }); return true; }

// 荒地：商會的人來問要不要租王都分部（branch.js cbAsk，方絢 12/22；原本是「事務所變大了」那張卡）

// 一直看著（一秒一次）
{ const s0 = showSummary; showSummary = function(){ const B = S && S.zg && S.zg.big; if (B && B.q && B.t == null) B.q = dk(); return s0.apply(this, arguments); }; }   // 離線剛回來：他還沒講「想去下一區」，從現在重新算兩週
function zgTick(){ if (!S || offline || OFFP || performance.now() < 6000 || S.needPick) return; const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; const Z = zg(), B = Z.big, dr = typeof DR !== 'undefined' && DR;
  if (h.wish && h.wish.k === 'zone' && !zoneOpen(h.wish.z)) h.wish = zgWish();   // 舊存檔：許了還沒開的地方，換成開到最遠的那一區，期限重新算
  if (B && !B.q) { if (dk() > B.d) { B.q = dk(); zoneBig(h, B.z); } }
  else if (B && dr && DR.no === 8) B.s = 1;   // 正在講
  else if (B && B.t == null && !dr) { const q = (S.bigQ || []).some(x => x.no === 8); if (!q || B.s) B.t = zgNow();   /* 講完，或你按了「晚點再談」（他下次走進來會再問，卡先照走） */ else if (famGrief(h)) B.q = dk();   /* 家裡出事時先不講，過了再算兩天 */ else if (B.z <= 2 && dk() - B.q >= 2) { S.bigQ = S.bigQ.filter(x => x.no !== 8); B.t = -99; } }   // 兩天內都沒走進事務所：不講了，直接跳卡
  if (Z.g && !(S.offers || []).some(o => o.zg)) { Z.g = 0; if (Z.lead === 'q') Z.lead = ''; if ((S.queue || []).some(o => o.zg) || h.mission && h.mission.zg) { TALKN++; try { say('第一次去森林！'); } finally { TALKN--; } } }
  // §F1-3-教（方絢 1/2）：手上已經 5 件，接不了：黃框先收，空出一格那天再帶
  if (Z.lead === 'q' && qFull() && (S.offers || []).some(o => o.zg)) { Z.lead = ''; Z.full = 1; sysSee(`手上已經接 ${Q_CAP} 件，第一件森林委託空一格再來接`); }
  if (Z.full && !qFull() && !Z.lead) { Z.full = 0; if (zgLead() && (S.offers || []).some(o => o.zg)) { Z.lead = 'q'; Z.ld = dk(); Z.lt = zgNow(); Z.l2 = 0; } }
  if (Z.lead === 'q' && Z.l2 === 0 && zgNow() - (Z.lt ?? 0) >= 2 && !uiOpen() && !document.querySelector('#mission.on')) { Z.lead = ''; Z.l2 = dk(); }   // §F3-洞（事件順序表 4丙）：兩小時沒照黃框按，先收掉往下走，下一週再帶一次
  if (Z.l2 > 0 && dk() > Z.l2 && !Z.lead && zgLead() && !dunWant() && !dunWk() && (S.offers || []).some(o => o.zg)) { Z.l2 = -1; Z.lead = 'q'; Z.ld = dk(); }
  if (B && B.d === dk()) return;   // 打贏那天不跳任何卡
  if (Z.f && Z.f.st === 1 && Z.f.ok == null && zgStrong(h)) Z.f.ok = dk();
  if (zgFree(24) && zgHut(h)) return;   // 他常常 21 點後才走到小屋
  if (featFight() || !zgFree() /* §K0-1-打：他正在打，森林、荒地這些卡也先等 */) return;
  if (Z.f && Z.f.st === 0) { const D = S.dun; if (zgTalked() && !(D && D.o != null && (D.st === 0 || D.ld === dk())) /* §F3-洞：坑洞的介紹卡拖到這週才看的，森林這張下一週（一次只講一件事） */) zgForest(h); return; }
  if (Z.w && Z.w.m == null) return;   // 商會的人還沒來：別的先等
  if (Z.f && Z.f.st === 1 && zgWait(h)) return;
  zgMonth(); }
setInterval(() => { try { zgTick(); } catch (e) { console.error(e); } }, 1000);
// ================= 黃框：選單 → 委託 → 那一件 → 排進排程；強化走 grass5.js 那套 =================
const ZG_TQ = { n:'zgq', when:() => true, at:() => { const q = s => document.querySelector(s), o = S.offers.find(x => x.zg);
  if (q('#mission.on')) return $('mGo') ? [$('mGo'), '接下，我就去森林。'] : [null, ''];
  if (sheetT === 'quest' && SS('q')) return QPZ ? [q('#shB [data-pz="0"]'), '點「公會」。'] : [q(`#shB [data-o="${o.id}"]`), '這件是森林的，點它。'];
  if (sheetT === 'menu') return [q('[data-mb="q"]'), '點「委託」。']; if (sheetT) return [null, '']; return [$('bMenu'), '點「選單」。']; } };
const ZG_TU = Object.assign({}, typeof G5_TU !== 'undefined' ? G5_TU : { when:() => false }, { n:'zgup' });
{ const p0 = tutPick; tutPick = function(){ const Z = S && S.zg; if (Z && Z.lead && !offline) { const h = H(), it = h && Z.lead === 'up' && g5W(h), dw = Z.lead === 'up' && zgLead() && dunUpWait(); if (dw) Z.ld = dk();   /* §F3-洞：先帶坑洞，強化下一週再帶 */
    if (!zgLead() || !h || dk() > Z.ld /* 一週沒理就收掉，不擋別的新功能卡 */ || Z.lead === 'q' && (tutHas('k', 'zgq') || !(S.offers || []).some(o => o.zg)) || Z.lead === 'up' && (tutHas('k', 'zgup') || !it || fgLv(h, 'w') > Z.f0 || !zgUpOk(h))) Z.lead = '';   // 做完了、按了「這步先不用」、錢花掉了：不再帶
    else if (!S.q && !(typeof LFE !== 'undefined' && LFE) && !$('tmenu') && !$('hmenu') && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#thea, #end.on, #dying.on, #evp.on') && !isAsleep()) {
      const m = document.querySelector('#mission.on');
      if (Z.lead === 'q' && !qFull() && (!m || mOffer && mOffer.zg && m.querySelector('#mBox :is(#mGo, [data-ckm="back"])'))) return ZG_TQ;
      if (Z.lead === 'up' && !dw && (!m || document.querySelector('#mission.on #mBox [data-sm="up"]'))) return ZG_TU; } }
  return p0.apply(this, arguments); }; }
