// §D2-詞　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lines3.js：第三批（八條路、成群的怪、撤退）他說的話。正式台詞還沒寫（要給 Duet 還是 API 等方絢選，工作單在專案資料夾「討論/第三批_台詞工作單_1231.md」）
//   每一場一列：六格依序是 正經、傲嬌、豪邁、懶散、膽小、開朗，每格放幾句。空的就不說話，只演動作和符號
//   句子裡的 {層} {怪} {招} {差} {方針} 由遊戲填進去
'use strict';
const L3 = {
  goElse:[], goLack:[], askZone:[], askYes:[], askNo:[], peek:[], swarm:[], turnBack:[], dashBy:[], allDown:[], wayMiss:[], fledOk:[], fledHurt:[], mpLow:[], reborn:[], healAgain:[], escDown:[], toRage:[],
  priest2:[], priest3:[], priest4:[], priestOwe:[], tutChase:[], tutWay:[] };
const l3Vo = h => ({ timid:4, cheery:5 })[own6(h)] ?? Math.max(0, ['just', 'vain', 'big', 'lazy'].indexOf(voiceOf(h)));
function l3(k, o = {}){ const h = H(), V = L3[k] || [], P = Array.isArray(V[0]) ? V[l3Vo(h)] || V[0] : V; if (!P || !P.length) return ''; return pickS(P).replace(/\{(.+?)\}/g, (_, n) => o[n] != null ? o[n] : ''); }
const say3 = (k, o) => { const t = l3(k, o); if (t) say(t); return !!t; };
