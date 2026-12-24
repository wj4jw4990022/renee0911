// §A1-4 離線-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · askback.js：離線時剛好換月，錯過的武鬥大會報名、怪物潮準備，等你回來補問（方絢 12/22「可以」；事件順序表 專案資料夾 離線回來補問/）
//   順序：招呼、趣事、「你不在的這段時間」小卡都看完 → 畫面空下來滿 6 秒 → 怪物潮（不倒數）→ 答完再空 6 秒 → 他在村裡就自己走到事務所門口 → 武鬥大會
//   只補問一次；怪物潮來了、10 月過完就不問了。平常在線上碰到的照舊當場問。
'use strict';
// S.ab＝{ def:預兆那個月（S.day）、tour:哪一年的大會 }：還沒補問的才有；只記遊戲裡的月份，不記畫面時間
const abS = () => S.ab || (S.ab = {});
// 離線跨過 8 月底：記下還沒問報名（條件跟平常一樣：大會那年、3 級以上）
{ const s0 = seasonTick; seasonTick = function(){ const h = H(); if (offline && lifeOk(h) && S.day % 12 === 7 && tourYear(curY()) && h.lv >= 3 && !(S.tour && S.tour.y === curY())) abS().tour = curY(); return s0.apply(this, arguments); }; }
// 離線碰上預兆：記下還沒問準備。怪物潮來的那一刻，還沒回答的準備題收掉（不然事後才扣錢，下一次的預兆也不會問）
{ const d0 = defenseTick; defenseTick = function(){ if (S.defNext != null && S.day >= S.defNext && !S.defPend) { if (S.ab) S.ab.def = null; S.qq = (S.qq || []).filter(q => q.key !== 'defPrep'); if (S.q && S.q.key === 'defPrep') { S.q = null; renderReplies(); } }
  const p0 = S.defPrep, r = d0.apply(this, arguments); if (offline && !p0 && S.defPrep && S.day === S.defNext - 1) abS().def = S.day; return r; }; }
// 補問的第一句，照說話的樣子（順序跟 lines_more.js lmV 一樣：熱血正直、愛面子、大嗓門、懶洋洋、膽小、樂天）
const AB_TOUR = ['你不在的時候，武鬥大會開始報名了！我跟公會說，要等你回來一起決定！', '武鬥大會在報名了。……我沒有在等你，只是公會說還來得及。', '老闆！！武鬥大會可以報名了！！我每天都去看單子還在不在！！',
  '……對了，武鬥大會在報名。你不在，我就先放著了。', '那個……你不在的時候，武鬥大會貼單子了。我、我不敢自己決定。', '你回來得剛好！武鬥大會還在報名，我差點忘了跟你說！'];
let AB_ON = 0, AB_LINE = '', AB_SAY = '', AB_BUSY = 0;   // 只在記憶裡：正在問大會、報名頁上的旁白（不是他說的）、他多說的那一句、畫面上一次有東西是什麼時候
// §J5-序（方絢 12/24）：在線上換月時也走這條：A.lv＝你人在（不講「你不在的時候」），A.wk＝月結卡看完就直接演的那一週；過了那一週照離線補問的走法
function abLive(){ const A = abS(); A.tour = A.lv = curY(); A.wk = dk() + 1; }
const abIn = () => !!(S.ab && S.ab.lv === curY()), abHere = h => heroMapRaw(h) === 'vil' && !['gone', 'private', 'visit'].includes(h.act) && !h.jailed && !h.dlv && !(h.mission && h.mission.rescue);   // 正要去救人：回來再演
const abSay = h => abIn() ? '' : byeNm(AB_TOUR[lmV(h)] || AB_TOUR[0]);
const abTourOk = () => !!(S.ab && S.ab.tour === curY() && [8, 9].includes(S.day % 12) && !(S.tour && S.tour.y === curY()));   // 9 月、10 月還來得及
const abQ = () => (S.bigQ || []).some(x => x.no === 9 && x.ctx && x.ctx.ab), abDrop = () => { S.bigQ = (S.bigQ || []).filter(x => !(x.no === 9 && x.ctx && x.ctx.ab)); };
// 畫面上有別的東西、別的演出、他受傷正走回來或被擡著：都先等。排著但現在問不了的題（他不在、他躺著）不算
const abScene = h => lfeBusy() || !!LFE || !!TA || hmOn() || !!GWIN || !!WR || !!h.hw || vMeet() || vCarry() || !!ROADV || !!CBS || (tNew() && !!tutCur) /* 過了新手期，一直沒做的教學框不擋；你自己把鏡頭停在別棟也不擋 */ || !!(S.tut && S.tut.on && S.tut.line);
const abNow = h => { const s = SCN; if (heroMapRaw(h) === 'vil') SCN = null; try { return abScene(h); } finally { SCN = s; } };   // 有委託的那天，野外那段早就排好了，人還在村子裡不算在演
const abLast = () => S.day % 12 === 9 && monEnd();   // 10 月最後一週：再不問就要等四年
const abBusy = h => S.paused || document.hidden || !!S.q || (!!S.bq && !abLast()) || (S.qq || []).some(q => !qAway(q) && !(h.act === 'bed' && Q_OUT.includes(q.key))) || !!DR || S.agOut || uiHold() || uiBusy() || popBusy() || abScene(h) || !!document.getElementById('opCv') || !!document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on, #pop.on');
function abTick(){
  if (!S || offline || OFFP) return; const h = H(), A = S.ab || {}, now = performance.now(); if (!lifeOk(h)) return;
  if (AB_ON) { if (DR || document.querySelector('#mission.on')) return; AB_ON = 0; AB_LINE = AB_SAY = ''; A.tour = null; popMark(); save(); return; }   // 報名頁關掉才算問過：聊到一半重新整理，回來還會問
  if (A.tour && !abTourOk()) A.tour = null; if (abQ() && (!A.tour || h.lv < 3)) abDrop();   // 過期、換了不到 3 級的新勇者：排著等談的那件一起拿掉，不讓他去門口白等
  if (A.def == null && !A.tour) return;
  if (A.def != null && !(S.day === A.def && S.day === S.defNext - 1 && S.defPrep)) A.def = null;
  if (A.def == null && A.tour && A.wk === dk() && h.lv >= 3 && abHere(h)) {   // 剛換月：月結卡看完隔 6 秒直接演，急報、別的演出先
    if (S.q || S.agOut || S.paused || document.hidden || popHold() || awBusy() || popBusy() || uiBusy() || uiHold() || abNow(h) || !!DR || (S.qq || []).some(q => q.key === 'kidnap' && !qBed(q) && !qAway(q)) || document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on, #pop.on, #opCv')) return;
    AB_ON = 1; AB_LINE = AB_SAY = ''; if (h.act === 'bed' || h.bedDays > 0) tourRegPop(tourFee()); /* 他躺著：不演走進來，直接開報名頁 */ else tourAsk(); return; }
  if (abBusy(h)) { AB_BUSY = now; return; } if (now - AB_BUSY < 6000 && !(abLast() && A.def == null)) return;   // 最後一週一有空檔就問（剛關掉小卡、剛答完題的 6 秒 popBusy 照樣等）
  if (A.def != null) { A.def = null; popMark(); ask('defPrep', '（你不在的時候，村民說森林裡的魔物越來越多。怪物潮下個月就要來了，到時候他最好在村子裡。要怎麼準備？）', DEF_OPTS, { back:1 }, 1); renderAll(); save(); return; }   // back：不倒數（map.js qWaits）
  if (!A.tour || h.lv < 3) return; const hr = hourOf(), last = abLast(); if ((hr < 8 || hr >= 21.5) && !last) return;
  const bed = h.act === 'bed' || h.bedDays > 0, far = ['gone', 'private', 'visit'].includes(h.act) || !!h.jailed, vil = heroMapRaw(h) === 'vil', oct = S.day % 12 === 9, sad = famGrief(h), me = cbMe();
  // 走不過來的不等了，直接開報名頁：養傷；10 月出遠門、晚上還沒回村、手上的委託一直沒做完。家裡剛出事、你們一起住王都時再等等，10 月最後一週才開
  const go = bed || (oct && (far || (hr >= 20 && (!vil || busyAway(h))))) || (last && (!vil || busyAway(h) || sad || me || hr >= 20));   // 最後一週不限晚上：開 3 倍、10 倍時晚上那一段一下就過了
  if (go) { if ((sad || (me && !vil)) && !last) return; abDrop(); AB_ON = 1; AB_LINE = sad ? '武鬥大會還在報名，你可以先決定' : bed || vil || me ? '' : `${h.name}現在不在村裡，你可以先替${pron(h)}決定`; AB_SAY = AB_LINE ? '' : abSay(h); tourRegPop(tourFee()); return; }
  if (!abQ() && hr >= 8 && hr < 21 && vil && !far && !isAsleep()) bigQueue(9, { ab:1, force:1 });   // 跟別的大事一樣：他自己走到事務所門口才談（drama.js bigTick）
}
{ const b0 = bigTick; bigTick = function(){ if (S && S.ab && S.ab.def != null && abQ()) return; return b0.apply(this, arguments); }; }   // 怪物潮還沒問：先不談大會
// 他走到門口了：換上補問的第一句，聊兩輪，打開報名頁。排隊時只存 ab:1，報名頁的函式存不進存檔，開的時候才接上
{ const b0 = bigOpen; bigOpen = function(no, ctx){ if (!ctx || !ctx.ab) return b0.apply(this, arguments); if (!abTourOk() || H().lv < 3) return; AB_ON = 1; AB_LINE = AB_SAY = ''; const fee = tourFee();
  return b0.call(this, no, Object.assign({}, ctx, tourCtx(), abIn() ? {} : { op1:abSay(H()) }, { pre:2, fin:{ page:() => { if (abTourOk()) tourRegPop(fee); } } })); }; }
// 報名頁上是旁白的那幾次（他不在、家裡剛出事）：你替他決定，他不接話、不歡呼、不當場拒絕，心情也不動；只寫一行紀錄
{ const r0 = QH.tReg; QH.tReg = function(i, d){ if (!AB_LINE) return r0.apply(this, arguments); if (i !== 0 && i !== 1) return;
  const c = d.fee + (i === 1 ? d.bet : 0); if (S.gold < c) { sys('事務所的錢不夠'); return; } S.gold -= c; S.tourBet = i === 1 ? d.bet : 0; S.tour = { y:curY() }; ev('good', '武鬥大會', `你幫${H().name}報名了武鬥大會，這個月底開打`); }; }
setInterval(() => { try { abTick(); } catch (e) { console.error(e); } }, 1000);
