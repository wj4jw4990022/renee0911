// §A1-4 離線-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · askback.js：離線時剛好換月，錯過的武鬥大會報名、怪物潮準備，等你回來補問（方絢 12/22「可以」；事件順序表 專案資料夾 離線回來補問/）
//   順序：招呼、趣事、「你不在的這段時間」小卡都看完 → 畫面空下來滿 6 秒 → 怪物潮（不倒數）→ 答完再空 6 秒 → 他在村裡就自己走到事務所門口 → 武鬥大會
//   只補問一次；怪物潮來了、10 月過完就不問了。平常在線上碰到的照舊當場問。
'use strict';
// S.ab＝{ def:預兆那個月（S.day）、tour:哪一年的大會 }：還沒補問的才有；只記遊戲裡的月份，不記畫面時間
const abS = () => S.ab || (S.ab = {});
// 離線跨過 8 月底：記下還沒問報名（條件跟平常一樣：大會那年、3 級以上）
{ const s0 = seasonTick; seasonTick = function(){ const h = H(); if (offline && lifeOk(h) && S.day % 12 === 7 && tourYear(curY()) && h.lv >= 3 && !S.tour) abS().tour = curY(); return s0.apply(this, arguments); }; }
// 離線碰上預兆：記下還沒問準備。怪物潮來的那一刻，還沒回答的準備題收掉（不然事後才扣錢，下一次的預兆也不會問）
{ const d0 = defenseTick; defenseTick = function(){ if (S.defNext != null && S.day >= S.defNext && !S.defPend) { if (S.ab) S.ab.def = null; S.qq = (S.qq || []).filter(q => q.key !== 'defPrep'); if (S.q && S.q.key === 'defPrep') { S.q = null; renderReplies(); } }
  const p0 = S.defPrep, r = d0.apply(this, arguments); if (offline && !p0 && S.defPrep && S.day === S.defNext - 1) abS().def = S.day; return r; }; }
// 補問的第一句，照說話的樣子（順序跟 lines_more.js lmV 一樣：熱血正直、愛面子、大嗓門、懶洋洋、膽小、樂天）
const AB_TOUR = ['你不在的時候，武鬥大會開始報名了！我跟公會說，要等你回來一起決定！', '武鬥大會在報名了。……我沒有在等你，只是公會說還來得及。', '老闆！！武鬥大會可以報名了！！我每天都去看單子還在不在！！',
  '……對了，武鬥大會在報名。你不在，我就先放著了。', '那個……你不在的時候，武鬥大會貼單子了。我、我不敢自己決定。', '你回來得剛好！武鬥大會還在報名，我差點忘了跟你說！'];
let AB_ON = 0, AB_LINE = '', AB_BUSY = 0;   // 只在記憶裡：正在問大會、報名頁上面多放的那一句、畫面上一次有東西是什麼時候
const abSay = h => byeNm(AB_TOUR[lmV(h)] || AB_TOUR[0]);
const abTourOk = () => !!(S.ab && S.ab.tour === curY() && [8, 9].includes(S.day % 12) && !S.tour);   // 9 月、10 月還來得及
const abBusy = () => S.paused || document.hidden || !!S.q || !!S.bq || (S.qq || []).some(q => !qAway(q)) || !!DR || S.agOut || uiHold() || uiBusy() || popBusy() || lfeBusy() || !!LFE || !!(typeof ROADV !== 'undefined' && ROADV) || !!(typeof CBS !== 'undefined' && CBS) || !!document.getElementById('opCv') || !!document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on, #pop.on');
function abTick(){
  if (!S || offline || OFFP || !S.ab || !(S.ab.def != null || S.ab.tour)) return; const h = H(), A = S.ab, now = performance.now(); if (!lifeOk(h)) return;
  if (AB_ON) { if (DR || document.querySelector('#mission.on')) return; AB_ON = 0; AB_LINE = ''; A.tour = null; popMark(); save(); return; }   // 報名頁關掉才算問過：聊到一半重新整理，回來還會問
  if (A.def != null && !(S.day === A.def && S.day === S.defNext - 1 && S.defPrep)) A.def = null;
  if (A.tour && !abTourOk()) A.tour = null;
  if (abBusy()) { AB_BUSY = now; return; } if (now - AB_BUSY < 6000) return;
  if (A.def != null) { A.def = null; popMark(); ask('defPrep', '（你不在的時候，村民說森林裡的魔物越來越多。怪物潮下個月就要來了，要怎麼準備？）', DEF_OPTS, { back:1 }, 1); renderAll(); save(); return; }   // back：不倒數（map.js qWaits）
  if (!A.tour || h.lv < 3) return; const hr = hourOf(), q = (S.bigQ || []).some(x => x.no === 9);
  const bed = h.act === 'bed' || h.bedDays > 0, far = ['gone', 'private', 'visit'].includes(h.act) || !!h.jailed, vil = heroMapRaw(h) === 'vil';
  if (hr >= 8 && hr < 21.5 && (bed || (S.day % 12 === 9 && (far || (hr >= 20 && !vil))))) {   // 養傷的走不過來；10 月還不在村裡（出遠門、晚上沒回來）就不等了：不演他走進事務所，直接開報名頁
    S.bigQ = (S.bigQ || []).filter(x => x.no !== 9); AB_ON = 1; AB_LINE = bed ? abSay(h) : `（${h.name}現在不在村裡，你可以先替${pron(h)}決定）`; tourRegPop(tourFee()); return; }
  if (!q && hr >= 8 && hr < 21 && vil && !far && !isAsleep()) bigQueue(9, { ab:1, force:1 });   // 跟別的大事一樣：他自己走到事務所門口才談（drama.js bigTick）
}
// 他走到門口了：換上補問的第一句，聊兩輪，打開報名頁。排隊時只存 ab:1，報名頁的函式存不進存檔，開的時候才接上
{ const b0 = bigOpen; bigOpen = function(no, ctx){ if (!ctx || !ctx.ab) return b0.apply(this, arguments); if (!abTourOk() || H().lv < 3) return; AB_ON = 1; const fee = tourFee();
  return b0.call(this, no, Object.assign({}, ctx, tourCtx(), { op1:abSay(H()), pre:2, fin:{ page:() => { if (abTourOk()) tourRegPop(fee); } } })); }; }
setInterval(() => { try { abTick(); } catch (e) { console.error(e); } }, 1000);
