// §A5-月　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · finev.js：回答問題時花掉或拿到的錢，一定記帳（v23.13，方絢 12/23 選「修」；細跑 12/22 問題清單第 1 件）
//   原本地下商會、特效藥、捐款、和解、借高利貸這些只改了錢、沒寫是什麼，月底併成一行「其他」。
//   做法：每一題的處理前後各看一次錢，還沒記的那一段記成「突發收入／突發支出」，明細寫是什麼事。題目自己記過的不重複記。放在最後面載入，才包得到每一題。
'use strict';
const FINEV_N = { contract:['代言簽約金', ''], crisis:['地下商會、借錢、變賣', '事務所周轉'], plague:['', '特效藥'], donate:['', '捐款給村子'], wedding:['', '村民的紅包'], draft:['', '罰款'], lawsuit:['', '官司賠償'], scandal:['', '壓下緋聞'], hop:['', '讓他進修'], kidnap:['', '請人救村民'], purse:['撿到的錢包', ''], shady:['', '可疑的藥水'], visitNpc:['', '探望生病的朋友'], propose:['', '求婚戒指'], gone:['', '派人打聽他'], debt:['', '幫他還債'], priv:['他私接工作的錢', ''], tReg:['', '武鬥大會報名'], favor:['', '幫村民的忙'], raid:['', '守村子'] };
const finSum = () => Object.values(S.finM || {}).reduce((a, v) => a + v, 0);
function finevName(k, i, v, loan){ if (k === 'crisis' && v > 0) return i === 3 ? '地下商會給的錢' : loan ? '借高利貸' : i === 0 ? '變賣設備' : '事務所被收購'; const N = FINEV_N[k]; return (N && N[v > 0 ? 0 : 1]) || '回答問題的花費、收入'; }
let FINEV_D = 0;   // 一題裡面又叫另一題：只在最外面記一次
Object.keys(QH).forEach(k => { const q0 = QH[k]; if (typeof q0 !== 'function') return;
  QH[k] = function(i){ if (FINEV_D || !S) return q0.apply(this, arguments); const s0 = S, m0 = S.finM = S.finM || {}, g0 = S.gold, t0 = finSum(), l0 = S.loan || 0; FINEV_D++;
    try { return q0.apply(this, arguments); } finally { FINEV_D--; try { if (S === s0 && S.finM === m0) { const v = S.gold - g0 - (finSum() - t0); if (Math.abs(v) >= .5) finEv(v, finevName(k, i, v, (S.loan || 0) > l0)); } } catch (e) { console.error(e); } } }; });
