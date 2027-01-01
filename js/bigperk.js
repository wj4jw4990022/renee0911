// §B4-大　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · bigperk.js：完成大事有實際回饋（方絢 12/30～12/31 定案，事件順序表第三版，草圖 草圖_大事件回饋_演出和小卡）
//   §B4-大-1 大事特點：十一種永久、兩種一年、一種照次數。跟天生的特點分開記（h.bp），不傳給下一代
//   §B4-大-2 小卡：結果算出來那一刻就記下、效果就開始；演出和小窗都收掉、畫面空了才跳「得到特點」，只有右上叉；關了勇者檔案才出現
//   §B4-大-3 存錢七件：他在村子、你也在，走到你面前說了才扣錢 → 演一段 → 不管怎麼結束都給結果和特點
//   §B4-大-4 村子的守護者：村民一個月送一次藥水，共三次
//   §B4-大-5 舊存檔：開遊戲補一次，只寫一行、不跳卡不補演
//   畫面上的計時都不存檔；要接在 yard.js、feel5.js、trip.js、kin.js 後面
'use strict';

// ---------- §B4-大-1 十四種特點 ----------
const BP = {
  parents:{ n:'沒有後顧之憂',   d:'壓力漲得慢 10%',               s:'幫爸媽蓋新房子得到的' },
  travel: { n:'見多識廣',       d:'拿到的經驗 +5%',               s:'環遊大陸一趟得到的' },
  tavern: { n:'酒館合夥人',     d:'每個月分紅 100 金，進他的錢包', s:'合開酒館得到的' },
  school: { n:'孩子們的老師',   d:'村民委託的報酬 +5%',           s:'捐錢讓孩子念書得到的' },
  dojo:   { n:'武館師父',       d:'攻擊 +2%',                     s:'開武館得到的' },
  statue: { n:'廣場上的銅像',   d:'拿到的名氣 +5%',               s:'在廣場立銅像得到的' },
  orphan: { n:'孩子們的英雄',   d:'心情掉得慢 10%',               s:'資助孤兒院得到的' },
  house:  { n:'有自己的家',     d:'在家休息，體力回得快 5%',      s:'買下自己的房子得到的' },
  wed:    { n:'有人等他回家',   d:'受到的傷害 −2%',               s:'結婚得到的', end:'分開了就沒有了。' },
  kid:    { n:'為了孩子',       d:'血量 +2%',                     s:'孩子出生得到的' },
  champ:  { n:'冠軍的手感',     d:'爆擊機率 +2%',                 s:'拿下武鬥大會冠軍得到的' },
  race:   { n:'賽馬冠軍',       d:'騎馬趕路快 8%',                s:'拿下賽馬大會冠軍得到的', mo:12 },
  award:  { n:'年度得獎勇者',   d:'所有委託的報酬 +3%',           s:'在年度大賞得獎得到的', mo:12 },
  guard:  { n:'村子的守護者',   d:'村民每個月送一次藥水：血量 3 瓶、魔力 3 瓶', s:'守住村子得到的', cnt:3 } };
const BP_NUM = { stress:.9, exp:1.05, div:100, vil:1.05, atk:1.02, fame:1.05, mood:.9, sta:1.05, take:.98, hp:1.02, cri:2, horse:1.08, pay:1.03, potH:3, potM:3 };   // 數值都是方絢定的
const BP_DREAM = ['parents', 'travel', 'tavern', 'school', 'dojo', 'statue', 'orphan'];
const BP_END = ['dead', 'retired', 'left', 'dying'];
const BP_LOG = [[/^買下自己的房子$/, 'house'], [/^和.+結婚$/, 'wed'], [/^孩子.+出生$/, 'kid'], [/^第 \d+ 年武鬥大會冠軍$/, 'champ'], [/拿下賽馬大會冠軍$/, 'race'],
  [/年度最佳勇者|年度人氣王|年度最幸福勇者|年度最佳搭檔/, 'award'], [/^在村口擋住了怪物潮$|^帶頭擊退了怪物潮$|^勉強守住了怪物潮$|^擊退闖進村子的魔物$/, 'guard'], [/^環遊大陸一趟回來$/, 'travel']];
const bpE = (h, k) => (h && h.bp && h.bp[k]) || null;
const bpLive = e => !!e && (e.u == null || dk() <= e.u * WK + (e.m ? WK - 1 : 0)) && (e.n == null || e.n > 0);   // 一年的：到期那個月的第一週還算，當月又拿到就接著算；月底結算時拿到的（年度大賞，e.m）算到那個月最後一週，下一次頒獎先算、又得獎就直接接著
const bpHas = (h, k) => bpLive(bpE(h, k));
const bpWait = (h, k) => !!h && (h.bpQ || []).includes(k);   // 小卡還沒看
let BP_SV = 0;
const bpSave = () => { if (BP_SV) return; BP_SV = setTimeout(() => { BP_SV = 0; try { if (S && !offline) save(); } catch (e) { console.error(e); } }, 0); };
// 給特點：算出結果那一刻就記下，效果馬上開始；quiet＝不跳小卡（舊存檔補的）
function bpGive(h, k, quiet){ if (!h || !BP[k] || BP_END.includes(h.act)) return false; const B = BP[k], bp = h.bp = h.bp || {}, e = bp[k];
  if (B.mo) { if (e && e.d === S.day) return false;   /* 同一次頒獎拿好幾個獎：只算一次、一張卡 */ bp[k] = { d:S.day, u:S.day + B.mo, m:k === 'award' ? 1 : 0 }; }   // 再拿到：重新算一年，不疊加
  else if (B.cnt) { if (e && e.gw === dk()) return false; bp[k] = { d:S.day, n:B.cnt, w:dk() + 1 /* 下一週起才送 */, gw:dk(), lm:e ? e.lm : null, re:e && e.n > 0 ? 1 : 0, c:e ? e.c || 0 : 0 }; }   // 期間再守住：重新算三次
  else { if (e) return false; bp[k] = { d:S.day }; }
  if (!quiet) { const Q = h.bpQ = h.bpQ || []; if (!Q.includes(k)) Q.push(k); }
  bpSave(); return true; }
function bpDrop(h, k, msg){ if (!bpE(h, k)) return; delete h.bp[k]; if (h.bpQ) h.bpQ = h.bpQ.filter(x => x !== k); if (msg) ev('', '大事特點', msg); bpSave(); }
{ const n0 = newHero; newHero = function(){ const h = n0.apply(this, arguments); if (h) h.bpOld = 1; /* 新來的人沒有舊帳要補 */ return h; }; }
// 年表寫下那一行的時候就是結果算出來的時候
{ const l0 = logLife; logLife = function(text){ const r = l0.apply(this, arguments); try { const h = S && H(), t = String(text || ''); if (h) { const m = BP_LOG.find(([re]) => re.test(t)); if (m) bpGive(h, m[1]); if (/^和.+分開$/.test(t) && h.married /* 結了婚才分開的；喪偶後交往又分開的不算 */) bpDrop(h, 'wed', `${h.name}的「${BP.wed.n}」沒有了`); } } catch (e) { console.error(e); } return r; }; }

// ---------- 效果 ----------
{ const a0 = adj; adj = function(k, v){ try { const h = S && H(); if (h && k === 'stress' && v > 0 && bpHas(h, 'parents')) v *= BP_NUM.stress; if (h && k === 'mood' && v < 0 && bpHas(h, 'orphan')) v *= BP_NUM.mood; } catch (e) {} return a0.call(this, k, v); }; }
{ const e0 = expMul; expMul = function(h){ const n = e0.apply(this, arguments); return bpHas(h, 'travel') ? n * BP_NUM.exp : n; }; }
{ const f0 = addFame; addFame = function(v){ try { const h = S && (typeof PF_WHO !== 'undefined' && PF_WHO || H()); if (v > 0 && h && bpHas(h, 'statue')) v *= BP_NUM.fame; } catch (e) {} return f0.call(this, v); }; }
{ const s0 = hStats; hStats = function(h){ const s = s0.apply(this, arguments); if (s && h && !KIN_OFF /* 排對手、挑委託時不算，跟家人的好處一樣 */ && h.bp) { if (bpHas(h, 'dojo')) s.atk *= BP_NUM.atk; if (bpHas(h, 'kid')) s.hp *= BP_NUM.hp; if (bpHas(h, 'wed')) s.tk = (s.tk || 1) * BP_NUM.take; if (bpHas(h, 'champ')) s.cri = Math.min(CAP2.cri, s.cri + BP_NUM.cri); } return s; }; }
{ const m0 = misPay; misPay = function(o, g){ const r = m0.apply(this, arguments), h = S && H(); if (!h || !o || !h.bp || !(r > 0)) return r; let m = 1; if (BP_RAW || o.ag /* 事務所任務不算委託 */) return r; if (o.bizK === 'vil' && bpHas(h, 'school')) m *= BP_NUM.vil; if (bpHas(h, 'award')) m *= BP_NUM.pay; return m > 1 ? Math.round(r * m) : r; }; }
{ const s0 = staRate; staRate = function(h, hr){ const r = s0.apply(this, arguments); if (!(r > 0) || !h || !h.house || !bpHas(h, 'house')) return r; const a = h.act;
  if (a === 'camp' || h.campOut || (typeof mcIn === 'function' && mcIn(h)) || (a === 'bed' && !h.bedHome) || heroHidden(h) || (!offline && heroMapRaw(h) !== 'vil')) return r; return r * BP_NUM.sta; }; }   // 在家睡覺、休息才算；紮營、住院、不在村子不算
{ const h0 = horseSpd; horseSpd = function(h){ const r = h0.apply(this, arguments); return bpHas(h, 'race') ? r * BP_NUM.horse : r; }; }
let BP_RAW = 0; function bpRawPay(o, g){ BP_RAW++; try { return misPay(o, g); } finally { BP_RAW--; } }   // 不算大事特點的報酬（biz.js 壓上限時比的是原價）
const bpPayNote = o => { const h = S && H(); return h && o && !o.ag && (o.bizK === 'vil' && bpHas(h, 'school') || bpHas(h, 'award')) ? '大事特點' : ''; };
// 酒館分紅：月結時領完薪酬、付完房租和開銷之後（sim.js dayEnd）；村民的謝禮這個月都沒送到，也在這裡放進櫃子
function bpMonth(h){ if (!h || BP_END.includes(h.act)) return;
  if (bpHas(h, 'tavern')) { h.wallet = (h.wallet || 0) + BP_NUM.div; wlAdd(h, 'side', BP_NUM.div, '酒館分紅'); }
  const e = bpE(h, 'guard'); if (e && e.n > 0 && dk() >= e.w && e.lm !== S.day && !(LFE && LFE.k === 'bpgift')) bpGiftGive(h, 1); }

// ---------- §B4-大-2 小卡 ----------
let BP_CARD = null, BP_OK = 0, BP_LAST = 0;
const BP_Q = { house:['house'], kid:['born'], wed:['wed', 'propose'] };   // 這幾段演出還排著：小卡等它演完或過期（喜酒不等，喜酒等小卡）
const bpCalm = h => !offline && !S.q && !(S.bq && S.bq.open) && !LFE && lfeRun() && !lfeBusy() && !popHold() && !awBusy() && !popBusy() /* 別的卡在等、守門、結果橫幅：共用那份清單 */ && !uiBusy() && !$('tmenu') && !$('hmenu') && !(S.tut && S.tut.on && (S.tut.fk || S.tut.line)) /* 教學正在帶 */ && !h.hw && !carryOn() && !BUB.cur && !BUB.q.length && !bagFxOn() && !retWait() && !S.tourShow && !S.tourRep && !S.tourMs && !S.raceGo && !MTURN && !S.needPick
  && !(typeof gateFight === 'function' && gateFight()) && !(typeof GWIN !== 'undefined' && GWIN) && !(typeof CBS !== 'undefined' && CBS) && !(typeof ROADV !== 'undefined' && ROADV) && !(typeof TRIP !== 'undefined' && TRIP) && !h.fighting && !heroHidden(h) && !BP_END.includes(h.act)
  && !document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on') && !document.getElementById('opCv');
function bpCardOk(h, k){ const e = bpE(h, k); if (!e) return true; const Q = BP_Q[k];
  if (Q && (S.lfeQ || []).some(x => Q.includes(x.k))) return false;
  if (k === 'award' && S.day - e.d < 2 && (S.bigQ || []).some(x => x.no === 10)) return false;   // 頒完「回事務所聊」那段先
  return true; }
function bpCardTick(h){ const on = $('mission').classList.contains('on');
  if (BP_CARD) { if (on && $('mBox').dataset.bp === BP_CARD.k) return;   // 還開著
    if (on) { BP_CARD = null; BP_OK = 0; return; }   // 被別的小卡蓋掉了：不算看過，等一下再跳一次
    const k = BP_CARD.k, B = BP[k]; BP_CARD = null; BP_LAST = performance.now(); BP_OK = 0;
    if (BP_CARD_H === h && bpWait(h, k)) { h.bpQ = h.bpQ.filter(x => x !== k); if (bpE(h, k)) ev('good', '大事特點', `${h.name}得到特點「${B.n}」：${B.d}`); bpSave(); renderAll(); } return; }
  const Q = h.bpQ; if (!Q || !Q.length) { BP_OK = 0; return; }
  h.bpQ = Q.filter(k => bpE(h, k)); const k = h.bpQ.find(x => bpCardOk(h, x)); if (!k || !bpCalm(h)) { BP_OK = 0; return; }
  if (++BP_OK < 2) return;   // 連續兩次都是空的才跳
  const B = BP[k], e = bpE(h, k), tail = B.mo ? '維持 1 年。' : B.cnt ? (e && e.re ? `重新算，再送 ${B.cnt} 次。` : `一共送 ${B.cnt} 次。`) : B.end || '會一直跟著他到退休。';
  openPop(`<div style="text-align:center;padding:6px 4px"><div class="f16" style="margin:6px 0"><b>${esc(B.n)}</b></div><div class="f14">${esc(B.d)}</div><div class="f14 mu" style="margin-top:8px">${esc(B.s)}。${esc(tail)}</div></div>`, '得到特點', '名聲', false, true);
  $('mBox').dataset.bp = k; BP_CARD = { k }; BP_CARD_H = h;
  if (performance.now() - BP_LAST < 12000) { const M = $('mission'); M.style.pointerEvents = 'none'; setTimeout(() => { M.style.pointerEvents = ''; }, 400); } }   // 接著跳的下一張：前 0.4 秒按不到，才不會連點把它一起關掉
let BP_CARD_H = null;
{ const o0 = openPop; openPop = function(){ try { delete $('mBox').dataset.bp; } catch (e) {} return o0.apply(this, arguments); }; }
// 喜酒等「結婚」那張小卡關掉才演
{ const l0 = lfePend; lfePend = function(){ const h = S && H(); if (h && !LFE && S.lfeQ && bpWait(h, 'wed')) { const F = S.lfeQ.filter(x => x.k === 'feast'); if (F.length) { S.lfeQ = S.lfeQ.filter(x => x.k !== 'feast'); try { return l0.apply(this, arguments); } finally { S.lfeQ = (S.lfeQ || []).concat(F); } } } return l0.apply(this, arguments); }; }
// 勇者檔案：多一排「大事特點」，小卡關了才出現；效果收在問號裡
function bpRows(h){ const L = Object.keys(BP).filter(k => bpHas(h, k) && !bpWait(h, k)); if (!L.length) return [];
  const nm = k => { const e = bpE(h, k); return BP[k].n + (BP[k].mo ? `（還剩 ${Math.max(1, e.u - S.day + (e.m ? 1 : 0))} 個月）` : BP[k].cnt ? `（還剩 ${e.n} 次）` : ''); };
  return [['大事特點', L.map(nm).join('・'), `<span class="hfq"${TIPA('名聲', '大事特點', L.map(k => `${BP[k].n}：${BP[k].d}`).join('；'))}>${IC('問號', 2)}</span>`]]; }

// ---------- 分開、到期、保險、§B4-大-5 舊存檔 ----------
const bpWidow = h => { try { const m = famOf(h).mate; return !!(m && m.st === 'dead' && m.wed); } catch (e) { return false; } };
function bpFix(h){ const bp = h.bp;
  if (bp && bp.wed && !h.married && !h.wedOn && !bpWidow(h)) bpDrop(h, 'wed', `${h.name}的「${BP.wed.n}」沒有了`);   // 分開：拿掉，只寫一行；另一半過世：留著
  if (bp && !popHold() && !MTURN) ['race', 'award'].forEach(k => { const e = bp[k]; if (!e || bpLive(e)) return; if (k === 'race' && (S.raceGo || [S.q, ...(S.qq || [])].some(q => q && /^race/.test(q.key || '')))) return;   /* 賽馬報名那題還掛著：先不寫 */ bpDrop(h, k, `「${BP[k].n}」的效果結束了`); });
  if (bp && bp.guard && !(bp.guard.n > 0) && !(LFE && LFE.k === 'bpgift')) bpDrop(h, 'guard', '村民的謝禮送完了');
  if (!h.bpOld) { if (document.getElementById('opCv') || S.needPick || MTURN) return; h.bpOld = 1; let n = 0;   // 舊存檔：補一次
    const own = k => { if (!bpE(h, k) && bpGive(h, k, 1)) n++; };
    if (h.house) own('house'); if (h.married || bpWidow(h)) own('wed'); if (h.child) own('kid');
    (h.dreams || []).forEach(k => { if (BP[k] && !(k === 'travel' && (h.tripFun || h.act === 'gone')) && !(h.bpD && h.bpD.k === k)) own(k); });
    if ((h.log || []).some(x => /^第 \d+ 年武鬥大會冠軍$/.test(x.t || ''))) own('champ');
    if (n) ev('good', '大事特點', `補上了 ${n} 個大事特點（${h.name}以前完成的大事），到「狀態」的「個性」看`); bpSave(); return; }
  (h.dreams || []).forEach(k => { if (BP[k] && !bpE(h, k) && !(h.bpD && h.bpD.k === k) && !(k === 'travel' && (h.tripFun || h.act === 'gone' || TRIP))) bpGive(h, k); }); }   // 保險：做過、不在旅途上、卻沒有特點：補給他

// ---------- §B4-大-3 存錢七件：他在村子、你也在才開口 ----------
const BP_ASK = { parents:'我要幫爸媽蓋新房子', travel:'我要去環遊大陸一趟', tavern:'我要和朋友合開一間酒館', school:'我要捐錢讓村子的孩子念書', dojo:'我要開一間武館', statue:'我要在廣場立自己的銅像', orphan:'我要去資助孤兒院' };
const bpAskLine = (h, k) => `老闆，我存夠了。${typeof famTxt === 'function' ? famTxt(BP_ASK[k]) : BP_ASK[k]}。`;
const bpDream = k => DREAMS.find(x => x.k === k);
// 開口那一刻：扣錢、記做過、記「還欠結果和特點」，一次存好
function bpPay(h, t){ h.wallet -= t.t; wlAdd(h, 'big', -t.t, t.n, 1); (h.dreams = h.dreams || []).push(t.dk); h.bpD = { k:t.dk, at:dk(), t:t.t }; h.bpW = null;
  ev('good', '人生大事', `${h.name}拿出自己存的 ${fmt(t.t)} 金：${t.n}`); buyFx([{ ic:'金幣', t:`-${fmt(t.t)}`, bad:1 }]); save(); renderAll(); }
// 結果：不管演出怎麼結束都給（心情那些、訊息、年表、特點）
function bpFin(h){ const D = h.bpD; if (!D) return; const d = bpDream(D.k); if (!d) { h.bpD = null; return; }
  if (D.k === 'travel') { if (!['idle', 'rest', 'home', 'slack'].includes(h.act) || h.bedDays > 0 || h.mission && h.act === 'mission' || heroHidden(h) || (typeof TRIP !== 'undefined' && TRIP) || S.q || LFE || (S.lfeQ || []).length) return; }   // 出發要等他人好好的在村子、沒有別段在演
  h.bpD = null; ev('good', '人生大事', `${h.name}用自己存的 ${fmt(D.t)} 金，完成了心願：${d.n}`); logLife(`用自己的積蓄${d.n}`);
  S.bpV = S.bpV || {}; if (D.k === 'tavern') S.bpV.sign = 1; if (D.k === 'dojo') S.bpV.dojo = 1; if (D.k === 'statue') { try { S.bpV.statue = { u:bpStatueCv(h).toDataURL(), n:h.name }; BP_ST = null; } catch (e) { console.error(e); } }
  d.done(h); if (D.k === 'parents') h.bpL = { w:dk() + 1 };   /* 一週後家裡來信，那句話在信那段說 */ else if (d.line && !D.said) say(d.line(h));   // 演出裡說過就不重講
  if (D.k !== 'travel') bpGive(h, D.k);   // 環遊大陸：回來才給（logLife 那一行）
  save(); renderAll(); }
const bpAskOk = (h, hr, late) => hr >= 7 && hr < (late ? 23 : 21) && ydCan(h) && !!lfeMe() /* 你出門跑業務、上課、睡了：不開口 */ && !BUB.cur && (late || !V.inside) /* 等滿一個月：在屋裡也叫他出來 */ && !sleeping() && !h.fighting && !(h.bpQ || []).length && !BP_CARD
  && (late || (S.f4Wk !== dk() && !bigAny() && !(S.f5P || []).length && !(S.lfeQ || []).length));
function bpDreamTick(h, hr){ if (h.bpD) { const D = h.bpD; if (LFE && (LFE.k === 'bpask' || LFE.k === 'bpd')) return; if ((S.lfeQ || []).some(x => x.k === 'bpd' && x.hid === h.gen)) return;
    if (!D.q && BPS[D.k] && dk() - D.at <= 2) { D.q = 1; lfeAdd('bpd', { dk:D.k, hid:h.gen }); return; }   /* 說完了：排那一段演出（說到一半重新整理也從這裡接） */ bpFin(h); return; }   // 演出沒了（演完、被收掉、過期）：給結果
  if (LFE || BP_END.includes(h.act)) return; const t = saveTarget(h);
  if (!t || t.k !== 'dream' || h.wallet < t.t || !bpDream(t.dk) || stkOn(h)) { h.bpW = null; return; }
  if (h.bpW == null) h.bpW = dk(); const late = dk() - h.bpW >= WK;   // 錢夠了卻一直沒機會：等滿一個月，晚上也說
  if (!bpAskOk(h, hr, late)) return;
  flOut(); lfeStart({ k:'bpask', at:dk(), dk:t.dk, hid:h.gen, tg:t }, 0); }

// ---------- 家裡來信（幫爸媽蓋新房子的一週後） ----------
function bpLetterTick(h, hr){ const P = h.bpL; if (!P || (LFE && LFE.k === 'bpltr')) return;
  if (BP_END.includes(h.act) || famGone(famOf(h).dad) || famGrief(h)) { if (BP_END.includes(h.act) || famGone(famOf(h).dad)) h.bpL = null; return; }   // 家裡出事：整段取消；還在難過的那陣子先不演
  if (dk() < P.w) return; if (dk() > P.w + 2) { h.bpL = null; ev('good', '家書', `${h.name}家裡來信了：爸媽搬進新房子了`); bpSave(); return; }   // 超過兩週沒機會演：只寫一行
  if (hr >= 7 && hr < 21 && ydCan(h) && !BUB.cur && !V.inside && !(h.bpQ || []).length && !BP_CARD && !bigAny()) { flOut(); lfeStart({ k:'bpltr', at:dk(), hid:h.gen }, 0); } }

// ---------- §B4-大-4 村民的謝禮 ----------
const bpGiver = () => { const L = S.npcs.filter(n => n.alive && !n.gone && !n.dark && !['rival', 'rival2', 'elder', 'pupil'].includes(n.role) && !((n.sick || 0) > dk()) && n.id !== H().partner).sort((a, b) => b.aff - a.aff); return L[0] || S.npcs.find(n => n.alive && n.role === 'mayor') || null; };
// box＝放事務所門口、直接進櫃子（整個月都沒遇到他）
function bpGiftGive(h, box){ const e = bpE(h, 'guard'); if (!e || !(e.n > 0)) return null; const RG = isRage(h), nH = BP_NUM.potH + (RG ? BP_NUM.potM : 0), nM = RG ? 0 : BP_NUM.potM, tx = `血量藥水 ${nH} 瓶${nM ? `、魔力藥水 ${nM} 瓶` : ''}`;   /* 劍士不用魔力：全部換成血量藥水（第三批 12/31） */ e.n--; e.lm = S.day; e.c = (e.c || 0) + 1;
  const gh = box ? 0 : Math.max(0, Math.min(nH, POT_MAX - potAll(h, 'h'))), gm = box ? 0 : Math.max(0, Math.min(nM, POT_MAX - potAll(h, 'm'))), bh = nH - gh, bm = nM - gm;
  h.pots = (h.pots || 0) + gh; h.mpPots = (h.mpPots || 0) + gm; if (bh) potBox().pot_h0 = (potBox().pot_h0 || 0) + bh; if (bm) potBox().pot_m0 = (potBox().pot_m0 || 0) + bm;
  const left = e.n > 0 ? `（還會再送 ${e.n} 次）` : '（這是最後一次）';
  ev('good', '村民的謝禮', box ? `村民把謝禮放在事務所門口：${tx}，收進櫃子了${left}` : `村民送謝禮給${h.name}：${tx}${bh || bm ? '，身上放不下的放進櫃子' : ''}${left}`);
  bpSave(); return { gh, gm, bh, bm, RG }; }
function bpGiftTick(h, hr){ const e = bpE(h, 'guard'); if (!e || !(e.n > 0) || BP_END.includes(h.act) || dk() < e.w || e.lm === S.day) return;
  if (defWeek() || S.defEnd === dk() || (S.defEnd && S.defEnd.wk === dk()) || S.potRun) return;   // 怪物潮那一週不送；公會小弟正送藥水來也先不來
  const late = wkOf() === WK - 1;   // 前三週都沒遇到：第四週晚上也送
  if (hr >= 7 && hr < (late ? 22 : 18) && ydCan(h) && !BUB.cur && (late || !V.inside) && !sleeping() && !(h.bpQ || []).length && !BP_CARD && !bigAny() && !(S.lfeQ || []).length && S.f4Wk !== dk() && !h.bpD) { const g = bpGiver(); flOut(); lfeStart({ k:'bpgift', at:dk(), hid:h.gen, id:g ? g.id : null }, 0); } }

// ---------- 每半秒看一次 ----------
function bpTick(){ if (!S || offline) return; const h = H(); if (!h || !h.log) return; const hr = hourOf();
  if (h.bpD && ['dead', 'retired', 'left'].includes(h.act) /* 倒下（dying）救得回來：先停著，救回來接著演 */) { const D = h.bpD, d = bpDream(D.k); h.bpD = null; h.bpL = null; if (d && D.k === 'travel') ev('', '人生大事', `${h.name}存夠了環遊大陸的錢，來不及出發`); else if (d) { S.bpV = S.bpV || {}; if (D.k === 'tavern') S.bpV.sign = 1; if (D.k === 'dojo') { S.bpV.dojo = 1; S.dojo = 1; } ev('good', '人生大事', `${h.name}用自己存的 ${fmt(D.t)} 金，完成了心願：${d.n}`); logLife(`用自己的積蓄${d.n}`); } bpSave(); }   // 錢付了、還沒演完人就退下來：年表照樣記一筆
  bpFix(h); if (!h.bpOld) return;
  if (!BP_END.includes(h.act)) { bpDreamTick(h, hr); if (!LFE) bpLetterTick(h, hr); if (!LFE) bpGiftTick(h, hr); }
  bpCardTick(h); }
setInterval(() => { try { bpTick(); } catch (e) { console.error(e); } }, 500);

// ---------- 圖（自己畫的：外框 2 格） ----------
const bpArt = (k, w, h, fn) => akArt('bp_' + k, w, h, fn);
const bpSign = () => bpArt('sign', 34, 14, r => { r(0, 0, 34, 14, '#c98a4a'); r(0, 0, 34, 2, '#e2b679'); r(0, 12, 34, 2, '#a06a34'); [4, 22].forEach(x => { r(x, 4, 6, 7, '#f2c14e'); r(x, 4, 6, 2, '#fff3c0'); r(x + 6, 6, 2, 3, '#f2c14e'); }); r(14, 5, 6, 1, '#7a4a28'); r(14, 8, 6, 1, '#7a4a28'); });   // 酒館新招牌：兩個酒杯
const bpBoard = () => bpArt('board' + (document.fonts && document.fonts.check && document.fonts.check('9px Cubic11') ? 1 : 0) /* 字型還沒載好時畫的不留著 */, 26, 62, (r, g) => { r(11, 12, 3, 50, '#8a5a34'); r(11, 12, 1, 50, '#b07a48'); r(0, 0, 26, 13, '#5a3a2a'); r(0, 0, 26, 2, '#7a5238'); if (g) { g.font = '9px Cubic11, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f2c14e'; g.fillText('武館', 15, 9); } });   // 武館的立牌
const bpPed = () => bpArt('ped', 24, 14, r => { r(3, 0, 18, 4, '#aab6c8'); r(3, 0, 18, 1, '#c8d2e0'); r(0, 4, 24, 10, '#8b9bb4'); r(0, 4, 24, 2, '#a4b2c8'); r(0, 12, 24, 2, '#6e7e98'); });   // 銅像的石座
const bpPaint = () => bpArt('paint', 16, 12, r => { r(0, 0, 16, 12, '#f4eee0'); r(5, 3, 6, 4, '#2f6b4a'); r(6, 1, 4, 3, '#f2c9a0'); r(5, 7, 6, 2, '#e84537'); r(1, 9, 14, 1, '#6cc04a'); r(12, 1, 2, 2, '#f2c14e'); });   // 孩子們畫的他
const bpBook = i => bpArt('book' + i, 6, 5, r => { const c = ['#e84537', '#59a8ff', '#6fcf97', '#f2c14e'][i % 4]; r(0, 0, 6, 5, c); r(1, 4, 5, 1, '#fff8e0'); r(0, 0, 1, 5, '#3f2631'); r(2, 1, 3, 1, '#fff8e0'); });
const bpBasket = () => bpArt('basket', 11, 9, r => { r(1, 4, 9, 5, '#c98a4a'); r(1, 4, 9, 1, '#e2b679'); r(0, 3, 11, 1, '#8a5a34'); [2, 5].forEach(x => { r(x, 0, 2, 4, '#e84537'); r(x, 0, 2, 1, '#ffffff'); }); r(8, 0, 2, 4, '#59a8ff'); r(8, 0, 2, 1, '#ffffff'); });   // 一籃藥水
const bpLetter = () => bpArt('letter', 28, 22, r => { r(0, 0, 28, 22, '#f4eee0'); r(5, 4, 18, 6, '#c0563f'); r(7, 2, 14, 2, '#c0563f'); r(7, 10, 14, 9, '#f0d4a8'); r(12, 14, 4, 5, '#8a5a34'); r(17, 12, 3, 3, '#59a8ff'); r(2, 19, 24, 1, '#6cc04a'); });   // 信上畫的新房子
const bpPouch = () => bpArt('pouch', 9, 10, r => { r(1, 4, 7, 6, '#c9a060'); r(0, 5, 9, 4, '#c9a060'); r(1, 4, 3, 2, '#e2c088'); r(3, 0, 3, 3, '#c9a060'); r(2, 3, 5, 1, '#7a4a28'); r(3, 6, 3, 3, '#f2c14e'); r(4, 6, 1, 1, '#fff3a0'); });   // 錢袋
// 銅像：照他的樣子，染成銅色
let BP_ST = null;
function bpStatueCv(h){ const c = document.createElement('canvas'); c.width = 80; c.height = 80; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; drawSprite(g, h, 40, 60, false, 0, { moving:false, noEmo:true, left:false }); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(196,128,56,.6)'; g.fillRect(0, 0, 80, 80); return c; }
function bpStatueOld(){ const v = S.bpV && S.bpV.statue; if (!v || !v.u) return null; if (!BP_ST || BP_ST.u !== v.u) { const im = new Image(); im.src = v.u; BP_ST = { u:v.u, im }; } return BP_ST.im.complete && BP_ST.im.naturalWidth ? BP_ST.im : null; }
const bpStX = () => VD.stage + 56, bpDjX = () => VD.lot - 52;   // 武館立牌的左邊；木人在空地那個木架前面
function bpStatueAt(img, X, Y){ akPut(ctx, bpPed(), X, Y + 2); if (img) ctx.drawImage(img, Math.round(X - 40), Math.round(Y - 14 - 61)); }   // 演出裡用的（不用變暗）
function bpDojoAt(X, Y, k = 1){ if (k <= 0) return; if (k >= 1) { akPut(ctx, bpBoard(), X + 13, Y + 2); if (typeof ydDummy === 'function') akPut(ctx, ydDummy(), X + 58, Y + 2); return; } flPut(bpBoard(), X + 13, Y + 2, k); if (typeof ydDummy === 'function') flPut(ydDummy(), X + 58, Y + 2, k); }
// 留在村子裡的：酒館新招牌、空地的武館、廣場的銅像（換了下一代也留著）。畫在房子之後、人之前；晚上跟房子一樣暗
const BP_TINT = { late:'rgba(16,18,48,.45)', night:'rgba(30,30,70,.28)' }, BP_TC = new Map();
const bpBm = () => { const hr = hourOf(), night = hr >= 20 || hr < 6; return night ? (hr >= 23 || hr < 6 ? 'late' : 'night') : 'day'; };   // 跟 map.js drawVillage 同一個算法
function bpTinted(key, src, bm){ if (bm === 'day' || !src) return src; const k = key + '|' + bm; let c = BP_TC.get(k); if (c) return c; c = document.createElement('canvas'); c.width = src.width || src.naturalWidth; c.height = src.height || src.naturalHeight; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = BP_TINT[bm]; g.fillRect(0, 0, c.width, c.height); BP_TC.set(k, c); return c; }
const bpShowing = k => !!(LFE && LFE.k === 'bpd' && LFE.it.dk === k);   // 正在演那一段：演出自己畫
{ const d0 = drawVilShow; drawVilShow = function(now){ try { const P = S && S.bpV, bm = bpBm();
    if (P && P.sign && !bpShowing('tavern')) akPut(ctx, bpTinted('sign', bpSign(), bm), VD.tavern, V_WALK + VOFF[VT.tavern || 0] - 48);
    if (P && P.statue && !bpShowing('statue')) { const im = bpStatueOld(), X = bpStX(), Y = V_WALK + VOFF[VT.stage || 0]; akPut(ctx, bpTinted('ped', bpPed(), bm), X, Y + 2); if (im) ctx.drawImage(bpTinted('st' + P.statue.u.length + (P.statue.n || ''), im, bm), Math.round(X - 40), Math.round(Y - 14 - 61)); } } catch (e) { if (!scnErr++) console.error(e); } return d0.apply(this, arguments); }; }
// 武館在上面那一層：跟那一層的房子一起畫（夜色照樣蓋上去）；以前的人開的武館也補畫
{ const y0 = ydDraw; ydDraw = function(g, now){ try { if (g === ctx && S && (S.dojo || S.bpV && S.bpV.dojo) && VD.lot != null && !bpShowing('dojo')) bpDojoAt(bpDjX(), V_WALK + VOFF[VT.lot || 0]); } catch (e) { if (!scnErr++) console.error(e); } return y0.apply(this, arguments); }; }
// 孩子們的畫：掛在他自己家的牆上（跟著他，不留給下一代）
{ const r0 = rHome; rHome = function(h, now){ const r = r0.apply(this, arguments); try { if (h && h.house && bpE(h, 'orphan') && !bpWait(h, 'orphan')) ctx.drawImage(bpPaint(), 48, 9); } catch (e) {} return r; }; }

// ---------- 演出 ----------
const BP_KIDS = [0, 1, 2].map(i => ({ seed:'bp-kid' + i, name:'', sex:i === 1 ? 'f' : 'm', age:[9, 8, 10][i], _cloth:['#6a9ac8', '#e0607a', '#6cc04a'][i] }));
const BP_YOUNG = [0, 1].map(i => ({ seed:'bp-yng' + i, name:'', sex:i ? 'f' : 'm', age:17, _cloth:['#8a6a3a', '#3a6a8a'][i] }));
const BP_CLERK = { seed:'bp-clerk', name:'', sex:'m', age:44, _cloth:'#4a6a8a' }, BP_HEAD = { seed:'bp-head', name:'', sex:'f', age:58, _cloth:'#7a6a8a' }, BP_POST = { seed:'bp-post', name:'', sex:'m', age:26, _cloth:'#3f78c8' };
function bpSmall(o, x, y, now, opt = {}){ const u = (opt.hop || [0])[0]; flSh(x, y, 6, .2); sprSmall(o, Math.round(x), Math.round(y - u), now, Object.assign({ moving:false, left:false, noEmo:true }, opt), .76); }   // 小孩：跟村子裡的小孩同一種畫法（sprSmall）
const bpPutAt = (c, x, yb) => akPut(ctx, c, x, yb + 2);   // 圖本身外面多兩格框
const bpCheer = (el, a, T = 950, up = 5) => flHop(flLoop(el, a, T), up);
['bpask', 'bpd', 'bpltr', 'bpgift'].forEach(k => { if (typeof FL_OWN !== 'undefined' && !FL_OWN.includes(k)) FL_OWN.push(k); });   // 只跟那一位勇者有關：換代就不演
LFE_TTL.bpd = 2;

// ① 走到你面前說：開口那一刻扣錢
LFED.bpask = { x:() => VD.office, dur:() => 5600, leg:'有話跟你說', start(L, h){ L.t = VT.office || 0; L.Y = V_WALK + VOFF[L.t]; L.endX = L.X - 8; L.x0 = V.x != null && Math.abs(V.x - L.X) < 90 ? V.x : L.X - 54;
    const t = saveTarget(h), g = L.it.tg; if (t && g && t.k === 'dream' && t.dk === g.dk && h.wallet >= t.t && !h.bpD) bpPay(h, t); else L.c = 1e6; },   // 開口那一刻再查一次：不成立就安靜地不說了
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 1700, L.x0, X - 8), ok = !!h.bpD || (h.dreams || []).includes(L.it.dk); if (!ok) return;
    if (me) flMan(me, X + 12, Y + 3, now, { left:true, expr:el > 2000 ? 'happy' : 'normal' });
    flMan(h, w.x, Y, now, { moving:w.mv, left:w.x > X - 8 && w.mv, armF:lfeIn(el, 2000, 2700) ? 3 : 0, expr:'happy' });
    if (lfeIn(el, 1900, 5400)) lfeSay(w.x, Y - 42, bpAskLine(h, L.it.dk), h); } };

// ② 七件各自的一段（環遊大陸用原本坐馬車那段）
const BPS = {
  // 幫爸媽蓋新房子：到驛站把錢寄回老家
  parents:{ x:() => VD.station, t:() => VT.station || 0, dur:11000, leg:'到驛站寄錢回老家', draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2200, X - 66, X - 10), gv = flIO(flK(el, 3600, 4500)), cl = lfeW(el, 6300, 8000, X + 12, X + 60);
      if (me) { const b = lfeW(el, 300, 2500, X - 90, X - 34); flMan(me, b.x, Y + 3, now, { moving:b.mv, expr:el > 7600 ? 'happy' : 'normal' }); }
      flA(1 - flK(el, 7400, 8000), () => flMan(BP_CLERK, cl.x, Y, now, { left:!cl.mv, moving:cl.mv, armF:lfeIn(el, 3600, 6300) ? 2 : 0, expr:el > 4500 ? 'happy' : 'normal' }));
      flMan(h, w.x, Y, now, { moving:w.mv, left:el > 7600, armF:el < 4500 ? 2 : 0, expr:el > 7600 ? 'happy' : 'normal' });
      if (el < 8000) { const px = w.x + 7 + (cl.x - 7 - (w.x + 7)) * gv; flA(1 - flK(el, 7400, 8000), () => bpPutAt(bpPouch(), el < 6300 ? px : cl.x - 7, Y - 8 - Math.sin(gv * Math.PI) * 6)); }
      if (lfeIn(el, 2400, 3600)) lfeSay(w.x, Y - 42, SIX('這些，請幫我寄回老家。蓋房子用的。', '這、這些寄回我老家。……小心一點喔。', '全部寄回我老家！！蓋新房子用的！！', '……這些，寄回老家。很重，交給你了。', '請、請幫我寄回老家……要蓋房子的……', '這袋寄回我老家！給爸媽蓋新房子的！'), h);
      if (lfeIn(el, 4600, 6300)) lfeSay(cl.x, Y - 42, '好，這一袋一定平安送到！');
      if (lfeIn(el, 7900, 10800)) lfeSay(w.x, Y - 42, SIX('寄出去了。爸媽等這間房子，等很久了。', '寄出去了。……才不是想家呢。', '寄出去了！！爸媽一定嚇一跳！！', '……寄出去了。存好久。', '寄、寄出去了……爸媽會高興嗎……', '寄出去了！等信來，再跟你說新房子的樣子！'), h); } },
  // 合開酒館：掛上新招牌，大家拍手，乾杯
  tavern:{ x:() => VD.tavern + 10, t:() => VT.tavern || 0, dur:12800, leg:'酒館掛上新招牌', draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), T = lfeTao() || S.npcs.find(n => n.alive && n.role === 'tavern') || null, SX = X - 10, up = flIO(flK(el, 2600, 4200)), hung = el >= 4200, kid = youth(h);
      bpPutAt(bpSign(), SX, Y - 12 - 38 * up + (hung ? 0 : Math.sin(el / 90) * .6)); if (hung) { flBurst(SX, Y - 56, el, 4200, 18, ['#ffe14d', '#ffffff', '#f2a03a'], 5, 44, 800); flConf(SX, Y, el, 4300, 26, 60); for (let j = 0; j < 3; j++) flTwk(SX - 12 + j * 12, Y - 60 + (j % 2) * 5, ((el + j * 400) % 1500) / 700); }
      const w = lfeW(el, 0, 2000, X - 80, SX - 14), toast = lfeIn(el, 7600, 9200), ch = hung && el < 12300;
      if (T) flMan(T, SX + 14, Y, now, { left:true, armF:!hung && el > 2400 ? 4 : toast ? 3 : 0, expr:'happy', hop:toast ? bpCheer(el, 7700, 700, 4) : null });
      flMan(h, w.x, Y, now, { moving:w.mv, armF:!hung && el > 2400 ? 4 : toast ? 3 : 0, expr:'happy', hop:toast ? bpCheer(el, 7600, 700, 4) : null });
      if (me) { const b = lfeW(el, 300, 2400, X - 100, SX - 34); flMan(me, b.x, Y + 3, now, { moving:b.mv, expr:hung ? 'happy' : 'normal', hop:ch ? bpCheer(el, 4500, 1000, 4) : null }); }
      [0, 1, 2].forEach(j => { const c = lfeW(el, 1200 + j * 250, 3200 + j * 250, X + 96 + j * 12, X + 34 + j * 14), o = lfeWho(L, j); flA(flK(el, 1200 + j * 250, 1600 + j * 250), () => { const y = flMan(o, c.x, Y + (j % 2 ? 4 : 2), now, { left:true, moving:c.mv, expr:hung ? 'happy' : 'normal' }); if (ch && !c.mv) flClap(o, c.x, y, now, j); }); });
      if (toast) { const mug = kid ? flJuice() : flMugC(); flPut(mug, w.x + 7, Y - 12); if (T) flPut(mug, SX + 7, Y - 12); }
      if (T && lfeIn(el, 5000, 7400)) lfeSay(SX + 14, Y - 42, '招牌掛好了！以後這間店，有你一份！');
      if (lfeIn(el, 9300, 12600)) { lfeSay(w.x, Y - 42, bpDream('tavern').line(h), h); h.bpD && (h.bpD.said = 1); } } },
  // 捐錢讓孩子念書：抱著新書到廣場，一人一本
  school:{ x:() => VD.stage - 4, t:() => VT.stage || 0, dur:12800, leg:'把新書送給村裡的孩子', draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2200, X - 76, X - 6), sit = el >= 7200;
      if (me) { const b = lfeW(el, 400, 2600, X - 100, X - 32); flMan(me, b.x, Y + 3, now, { moving:b.mv, expr:el > 5200 ? 'happy' : 'normal' }); }
      flMan(h, w.x, Y, now, { moving:w.mv, armF:el < 6800 ? 2 : 0, expr:'happy' });
      [0, 1, 2].forEach(j => { const kx = X + 26 + j * 13, c = lfeW(el, 1500 + j * 200, 3000 + j * 200, X + 90 + j * 10, kx), got = flIO(flK(el, 5200 + j * 500, 5800 + j * 500));
        flA(flK(el, 1500 + j * 200, 1800 + j * 200), () => bpSmall(BP_KIDS[j], c.x, Y + 4, now, { left:true, moving:c.mv, crouch:sit, expr:'happy', hop:!sit && !c.mv && el > 3200 && el < 5200 ? bpCheer(el, 3200 + j * 120, 620, 4) : null }));
        if (el < 5200 + j * 500) bpPutAt(bpBook(j), w.x + 9, Y - 12 - (2 - j) * 5); else bpPutAt(bpBook(j), w.x + 9 + (kx - 9 - (w.x + 9)) * got, (Y - 12) + (sit ? 14 : 9) * got - Math.sin(got * Math.PI) * 10);
        if (sit) flTwk(kx - 9, Y - 6, ((el + j * 500) % 1700) / 800); });
      if (lfeIn(el, 3200, 5100)) lfeSay(X + 39, Y - 34, '是新的書！');
      if (lfeIn(el, 7400, 8700)) lfeSay(X + 26, Y - 34, '這個字……我會念！');
      if (lfeIn(el, 8900, 12600)) { lfeSay(w.x, Y - 42, bpDream('school').line(h), h); h.bpD && (h.bpD.said = 1); } } },
  // 開武館：空地立起木人和立牌，兩個年輕人來鞠躬，他示範揮一下
  dojo:{ x:() => bpDjX() + 38, t:() => VT.lot || 0, dur:13200, leg:'武館開張', draw(L, el, now, h){ const X = L.X, Y = L.Y, DX = bpDjX(), me = lfeMe(), w = lfeW(el, 0, 2000, X - 96, DX + 36), up = flBack(flK(el, 2500, 3300)), open = el >= 3300, sw = lfeIn(el, 8300, 9300), bow = lfeIn(el, 6000, 7300);
      if (el >= 2500) bpDojoAt(DX, Y, Math.max(.05, Math.min(1, up))); flBurst(DX + 58, Y - 6, el, 2500, 14, ['#e9dcc0', '#c9b090', '#fff4d8'], 3, 34, 520); flBurst(DX + 13, Y - 6, el, 2500, 10, ['#e9dcc0', '#c9b090', '#fff4d8'], 5, 28, 520); if (open) { flBurst(DX + 13, Y - 52, el, 3300, 16, ['#ffe14d', '#ffffff', '#f2a03a'], 7, 40, 800); flConf(DX + 36, Y, el, 3400, 22, 56); }
      if (me) { const b = lfeW(el, 300, 2400, X - 120, DX - 12); flMan(me, b.x, Y + 3, now, { moving:b.mv, expr:open ? 'happy' : 'normal', hop:lfeIn(el, 3400, 5400) ? bpCheer(el, 3400, 1000, 4) : null }); }
      flMan(h, w.x, Y, now, { moving:w.mv, armF:sw ? (el < 8700 ? 4 : 2) : lfeIn(el, 2100, 3300) ? 3 : 0, expr:'happy' }); if (sw) flSlash(w.x + 10, Y - 12, 1, el - 8650);
      [0, 1].forEach(j => { const c = lfeW(el, 4000 + j * 300, 5600 + j * 300, X + 110 + j * 12, DX + 78 + j * 14); flA(flK(el, 4000 + j * 300, 4300 + j * 300), () => { const y = flMan(BP_YOUNG[j], c.x, Y + (j ? 3 : 1), now, { left:true, moving:c.mv, crouch:bow, expr:el > 9300 ? 'happy' : 'normal' }); if (el > 9400 && el < 12600) flClap(BP_YOUNG[j], c.x, y, now, j); }); });
      if (lfeIn(el, 6000, 8100)) lfeSay(DX + 84, Y - 42, '師父，請多指教！');
      if (lfeIn(el, 9500, 13000)) { lfeSay(w.x, Y - 42, bpDream('dojo').line(h), h); h.bpD && (h.bpD.said = 1); } } },
  // 立銅像：工人把蓋著布的銅像推進廣場，他和你一人一邊拉下布
  statue:{ x:() => bpStX() + 6, t:() => VT.stage || 0, dur:13800, leg:'銅像揭幕', draw(L, el, now, h){ const X = L.X, Y = L.Y, SX0 = bpStX(), me = lfeMe(), psh = lfeW(el, 0, 2600, SX0 - 70, SX0), sx = psh.x, rv = flIO(flK(el, 5400, 6500)), shown = el >= 6500, ch = shown && el < 13300;
      if (!L.st) L.st = bpStatueCv(h);
      bpStatueAt(L.st, sx, Y); if (rv < 1) f5Cloth(sx - 13, Y - 43, 26, 29, now, rv, 0);
      [0, 1].forEach(j => { const out = lfeW(el, 3000 + j * 200, 4800 + j * 200, sx - 18 - j * 13, SX0 - 110); flA(1 - flK(el, 4200 + j * 200, 4800 + j * 200), () => { const y = flMan(F5_WK[j], el < 3000 + j * 200 ? sx - 18 - j * 13 : out.x, Y + 1 + j, now, { left:el >= 3000 + j * 200, moving:psh.mv || out.mv, armF:psh.mv ? 2 : 0 }); f5Hat(el < 3000 + j * 200 ? sx - 18 - j * 13 : out.x, y, el >= 3000 + j * 200); }); });
      const w = lfeW(el, 1600, 3800, X + 96, SX0 + 22); flMan(h, w.x, Y, now, { left:true, moving:w.mv, armF:lfeIn(el, 5200, 6500) ? 3 : ch && el < 9400 ? 4 : 0, expr:shown ? 'happy' : 'normal', hop:ch && el < 9400 ? bpCheer(el, 6600, 900, 6) : null });
      if (me) { const b = lfeW(el, 3600, 5200, SX0 - 96, SX0 - 22); flA(flK(el, 3600, 3900), () => flMan(me, b.x, Y + 3, now, { moving:b.mv, armF:lfeIn(el, 5200, 6500) ? 3 : 0, expr:shown ? 'happy' : 'normal', hop:ch ? bpCheer(el, 6700, 1000, 4) : null })); }
      [0, 1, 2, 3].forEach(j => { const tx = j < 2 ? SX0 + 40 + j * 14 : SX0 - 40 - (j - 2) * 14, c = lfeW(el, 4400 + j * 150, 5300 + j * 150, tx + (j < 2 ? 60 : -60), tx), o = lfeWho(L, j); flA(flK(el, 4400 + j * 150, 4700 + j * 150), () => { const y = flMan(o, c.x, Y + 4 + (j % 2) * 2, now, { left:j < 2, moving:c.mv, expr:shown ? 'happy' : 'normal' }); if (ch && !c.mv) flClap(o, c.x, y, now, j); }); });
      if (shown) { flBurst(SX0, Y - 30, el, 6500, 22, ['#ffe14d', '#ffffff', '#f2a03a', '#8fc4f0'], 9, 56, 900); flConf(SX0, Y, el, 6550, 30, 62); for (let j = 0; j < 4; j++) flTwk(SX0 - 10 + (j * 7) % 20, Y - 22 - (j * 11) % 22, ((el + j * 370) % 1500) / 700); flBan(`${h.name}的銅像`, SX0, Y - 70, flBack(flK(el, 6700, 7050)) * (1 - flK(el, 9300, 9700)), el); }
      if (lfeIn(el, 7600, 9500)) lfeSay(SX0 + 47, Y - 42, '好像！跟本人一模一樣！');
      if (lfeIn(el, 9700, 13600)) { lfeSay(w.x, Y - 42, bpDream('statue').line(h), h); h.bpD && (h.bpD.said = 1); } } },
  // 資助孤兒院：院長帶三個孩子從村口進來，舉起他們畫的他；他蹲下來收下
  orphan:{ x:() => VD.gate - 62, t:() => VT.gate || 0, dur:13200, leg:'孤兒院的孩子來道謝', draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2000, X - 78, X - 12), dn = el >= 7200, give = flIO(flK(el, 7300, 8300)), lift = flBack(flK(el, 4700, 5300));
      if (me) { const b = lfeW(el, 300, 2400, X - 100, X - 38); flMan(me, b.x, Y + 3, now, { moving:b.mv, expr:el > 5000 ? 'happy' : 'normal' }); }
      const hd = lfeW(el, 300, 2800, X + 110, X + 56); flMan(BP_HEAD, hd.x, Y, now, { left:true, moving:hd.mv, expr:'happy' });
      [0, 1, 2].forEach(j => { const kx = X + 14 + j * 12, c = lfeW(el, 500 + j * 200, 2700 + j * 200, X + 92 + j * 10, kx); bpSmall(BP_KIDS[j], c.x, Y + 4, now, { left:true, moving:c.mv, armF:j === 0 && lfeIn(el, 4700, 7300) ? 4 : 0, expr:'happy', hop:el > 8400 && el < 12600 ? bpCheer(el, 8400 + j * 150, 760, 4) : null }); });
      flMan(h, w.x, Y, now, { moving:w.mv, crouch:dn && el < 9200, armF:dn && el < 9200 ? 2 : el >= 9200 && el < 12600 ? 3 : 0, expr:'happy' });
      if (el >= 4700) { const ax = X + 8, ay = Y - 20 - 8 * lift, bx = w.x + 8, by = el < 9200 ? Y - 6 : Y - 22; bpPutAt(bpPaint(), ax + (bx - ax) * give, (el < 9200 ? ay + (by - ay) * give : by)); }
      if (el >= 8300) flHearts(w.x, Y - 30, el, 8300, 3, 2200);
      if (lfeIn(el, 2900, 4600)) lfeSay(hd.x, Y - 42, '孩子們說，一定要當面謝謝你。');
      if (lfeIn(el, 5100, 7200)) lfeSay(X + 14, Y - 40, '這是我們畫的你！');
      if (lfeIn(el, 9400, 13000)) { lfeSay(w.x, Y - 42, bpDream('orphan').line(h), h); h.bpD && (h.bpD.said = 1); } } } };
LFED.bpd = { x:it => BPS[it.dk].x(), dur:L => BPS[L.it.dk].dur, leg:L => BPS[L.it.dk].leg, crowd:4, ids:it => it.dk === 'tavern' ? [lfeTao() && lfeTao().id] : [],
  start(L, h){ const B = BPS[L.it.dk]; L.t = B.t(); L.Y = V_WALK + VOFF[L.t]; L.endX = L.X - 12; },
  draw(L, el, now, h){ BPS[L.it.dk].draw(L, el, now, h); } };
LFE_ME.bpd = n => `陪${n}完成心願`; LFE_ME.bpask = n => `在事務所門口聽${n}說話`; LFE_ME.bpltr = n => `在事務所門口陪${n}看信`;   // 登記了，走在路上、坐在桌前的那個你才會收起來

// ③ 一週後家裡來信：信上畫著新房子
LFED.bpltr = { x:() => VD.office, dur:() => 10200, leg:'家裡來信了', start(L){ L.t = VT.office || 0; L.Y = V_WALK + VOFF[L.t]; L.endX = L.X - 8; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), p = lfeW(el, 0, 1600, X - 80, X - 24), out = lfeW(el, 2300, 3900, X - 24, X - 96), up = flBack(flK(el, 2600, 3200)), d = bpDream('parents');
    if (me) flMan(me, X + 14, Y + 3, now, { left:true, expr:el > 3200 ? 'happy' : 'normal' });
    flA(1 - flK(el, 3300, 3900), () => flMan(BP_POST, el < 2300 ? p.x : out.x, Y + 1, now, { left:el >= 2300, moving:p.mv || out.mv, armF:lfeIn(el, 1600, 2300) ? 2 : 0 }));
    flMan(h, X - 8, Y, now, { left:el < 2400, armF:el >= 2300 ? 3 : 0, expr:el >= 3200 ? 'happy' : 'normal' });
    if (lfeIn(el, 500, 2200)) lfeSay(p.x, Y - 42, '有你的信！老家寄來的！');
    if (el >= 2600) { flA(Math.min(1, up) * (1 - flK(el, 9700, 10100)), () => bpPutAt(bpLetter(), X - 8, Y - 38 + Math.sin(el / 420))); for (let j = 0; j < 3; j++) flTwk(X - 20 + j * 12, Y - 52 + (j % 2) * 6, ((el + j * 450) % 1600) / 750); }
    if (el >= 3400) flHearts(X - 8, Y - 62, el, 3400, 2, 2600);
    if (d && d.line && lfeIn(el, 3600, 9900)) lfeSay(X - 8, Y - 66, d.line(h), h); } };

// ④ 村民送謝禮：一籃藥水
LFED.bpgift = { x:() => { homeSync(H()); return VD.home; }, t:1, dur:() => 9600, leg:'村民送來謝禮', start(L){ L.t = VT.home || 0; L.Y = V_WALK + VOFF[L.t]; L.endX = L.X + 10; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, G = L.P || lfeGen(0), w = lfeW(el, 0, 1500, X + 44, X + 10), g = lfeW(el, 0, 2400, X - 72, X - 12), out = lfeW(el, 7600, 9400, X - 12, X - 80), gv = flIO(flK(el, 5200, 6000)), gx = el < 7600 ? g.x : out.x;
    flMan(G, gx, Y, now, { left:el >= 7600, moving:g.mv || out.mv, armF:el < 6000 ? 2 : lfeIn(el, 6800, 7600) ? 4 : 0, expr:'happy' });
    flMan(h, w.x, Y, now, { left:true, moving:w.mv, armF:el >= 5600 && el < 9000 ? 2 : 0, crouch:lfeIn(el, 6200, 6700), expr:'happy' });
    if (el < 9000) bpPutAt(bpBasket(), gx + 8 + (w.x - 8 - (gx + 8)) * gv, Y - 7 - Math.sin(gv * Math.PI) * 5);
    if (el >= 6000 && !L.gave) { L.gave = 1; const r = bpGiftGive(h, 0); if (r) { L.r = r; buyFx([{ ic:'照顧', t:r.gh ? `+${r.gh}` : '放進櫃子' }, ...(r.RG ? [] : [{ ic:'魔力藥水', t:r.gm ? `+${r.gm}` : '放進櫃子' }])]); } }
    if (el >= 6000) flHearts(w.x, Y - 30, el, 6000, 2, 2400);
    if (L.ln == null) L.ln = ((bpE(h, 'guard') || {}).c || 0) % 3;   // 三次三句不一樣
    if (lfeIn(el, 2600, 5100)) lfeSay(g.x, Y - 42, ['上次多虧有你守著村子。這是大家的一點心意。', '大家又湊了一籃。你出門要小心。', '這是這一次的份。村子有你，大家睡得著。'][L.ln]);
    if (lfeIn(el, 6200, 9200)) lfeSay(w.x, Y - 42, SIX('謝謝大家。我會繼續守著村子。', '才、才沒有那麼厲害啦。……謝謝。', '謝謝！！下次怪物再來，我照樣擋！！', '……謝謝。有藥水，就能少跑一趟。', '給、給我的嗎……謝謝大家……', '哇，這麼多！謝謝大家！'), h); } };

// 演完（或被收掉）那一刻就接下去，不留空檔
{ const e0 = lfeEnd; lfeEnd = function(skip){ const L = LFE, h = S && H(); const r = e0.apply(this, arguments); try { if (!L || !h || L.end) return r;
    if (L.k === 'bpd') bpFin(h);   // 說完那段（bpask）之後的事由 bpDreamTick 接
    else if (L.k === 'bpltr') { const d = bpDream('parents'); if (h.bpL) { h.bpL = null; if (L.c < 3600 && d && d.line) say(d.line(h)); /* 還沒看到那句就被收掉：照說 */ ev('good', '家書', `${h.name}家裡來信了：爸媽搬進新房子了`); bpSave(); } }
    else if (L.k === 'bpgift' && !L.gave) { L.gave = 1; bpGiftGive(h, 0); } } catch (e) { console.error(e); } return r; }; }
