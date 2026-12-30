// §F3-洞-魔　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dunskill.js：副本裡的魔力和招式（方絢 12/27「加魔力，難度照現在」）
//   只算「這一次出手放了哪些招、打幾下」，不碰畫面；演出在 dunplay.js，怪的血要加多少在 duntix.js DUN_NUM.mana
//   機率、耗魔跟野外同一套（combat.js skP、loot.js SKCOST），放的順序也一樣。跟野外不同的只有：
//     影分身：副本是他打兩下、怪還一下，不看攻速 → 改成分身跟著補一刀（半下）
//     範圍招式只打面前這一隻：錢和經驗照隻數一隻一隻給（方絢 12/28「副本先不用」群攻）
//     淨化不放：副本裡沒有中毒，也不會打空　　犧牲：血剩三成五以下不放
//     怪還結著冰、暈著時不再放一次；偷襲中了就不放背刺；頭目放大招前冰會先碎（dunplay.js thaw）
'use strict';
// 一趟裡還在持續的招式：blk 鐵壁、rv 逆守之刃、spd 影分身、eva 煙霧彈、nc 怪不能還手；n＝第幾次出手。只在這一趟，不存檔、不帶回野外
const dmNew = () => ({ blk:0, rv:0, spd:0, eva:0, nc:0, n:0 });
const DM_CRT = 1.7;   // 副本的爆擊倍數（dunplay.js swing）
// 他出手一次。s＝能力、st＝上面那個、o.first＝這隻怪的第一下、o.low＝血剩幾成
//   回傳 { fx:[放了哪些招], pre:[招式自己打的那幾下], hits:[武器打的那幾下], self:扣自己幾成血 }；每一下 { m:幾倍, c:1 必定爆擊／0 不爆／不寫＝照機率, k:哪一招 }
function dmTurn(h, s, st, o = {}){
  ['blk', 'spd', 'eva', 'nc'].forEach(k => { if (st[k] > 0) st[k]--; });
  const R = { fx:[], pre:[], hits:[], self:0 }, br = h.br && h.job ? h.br : null, L30 = h.job >= 2, L45 = h.job >= 3, c = h.cls, n = st.n++;
  const use = t => { const v = SKCOST[t] || 0; if ((h.mpv || 0) < v) return false; h.mpv -= v; R.fx.push(t); return true; }, tu = (N, t) => Math.random() < skP(N, t) && use(t);
  if (br === 'knight' && !(st.blk > 0) && tu(5, '鐵壁')) st.blk = 4;
  if (br === 'knight' && !(st.rv > 0) && tu(5, '逆守之刃')) st.rv = 3;
  if (br === 'assassin' && !(st.spd > 0) && tu(5, '影分身')) st.spd = 4;
  if (br === 'rogue' && !(st.eva > 0) && tu(5, '煙霧彈')) st.eva = 4;
  if (br === 'lancer' && L30 && !(st.nc > 0) && tu(5, '龍之咆哮')) st.nc = 4;
  if (br === 'ice' && !(st.nc > 0) && tu(4, L45 ? '暴風雪' : '冰凍')) st.nc = L45 ? 4 : 2;
  let more = 0, mk = '', mul = 1, cr = null, k0 = '';
  if (c === 'archer' && tu(4, '三連射')) { more += 2; mk = '三連射'; }
  if (br === 'hunter' && tu(4, L45 ? '暴風箭雨' : '箭雨')) { more += L45 ? 4 : 2; mk = '箭雨'; }
  if (br === 'sword' && L30 && tu(3, '旋風斬')) { more += 2; mk = '旋風斬'; }
  let all = 1; if (st.rv > 0) { all *= 1 + s.df / 200; st.rv--; }
  if (br === 'lancer' && L45 && (o.low ?? 1) > .35 && tu(5, '犧牲')) { R.self = .1 / TEMPO; all *= 2.5; }
  if (c === 'mage' && tu(4, '火球')) R.pre.push({ m:1.5, c:0, k:'火球' });
  if (br === 'fire' && L30 && n % 2 === 1 && use(L45 ? '隕石' : '爆炎')) R.pre.push({ m:L45 ? 1.6 : .8, k:L45 ? '隕石' : '爆炎' });
  if (br === 'rogue' && L45 && S.gold >= 20 / TEMPO && tu(3, '金錢鏢')) { R.gold = 20 / TEMPO; R.pre.push({ m:3, k:'金錢鏢' }); }
  if (c === 'warrior' && tu(4, '重擊')) { mul *= 2; k0 = '重擊'; }
  if (c === 'thief' && tu(4, '偷襲')) { cr = 1; k0 = '偷襲'; }
  if (br === 'xbow' && tu(4, L45 ? '致命一箭' : '瞄準')) { cr = 1; k0 = L45 ? '致命一箭' : '瞄準'; if (L45) mul *= 4 / DM_CRT; }
  if (br === 'lancer' && o.first && use('突刺')) { mul *= 1.5; k0 = '突刺'; }
  if (br === 'assassin' && L30 && cr == null && tu(2, '背刺')) { cr = 1; k0 = '背刺'; }
  R.hits.push({ m:mul * all, c:cr, k:k0 }); for (let i = 0; i < more; i++) R.hits.push({ m:all, c:null, k:mk });
  if (st.spd > 0) R.hits.push({ m:.5 * all, c:null, k:'影分身' });
  return R; }
// 治癒（僧侶）：血少於一半放，一週兩次，次數跟野外共用。放了回 true，補血由叫的人做
const dmWeek = h => { if (h.skDay !== dk()) { h.skDay = dk(); h.grdN = 0; h.grdSv = 0; h.sk = { heal:2, guard:1, blk:0, spd:0, eva:0, nc:0 }; } return h.sk; };   // 換週重算，跟 combat.js 同一條
function dmHeal(h, low){ if (h.br !== 'priest' || !h.job || low >= .5) return false; const w = dmWeek(h); if (!(w.heal > 0) || (h.mpv || 0) < SKCOST['治癒']) return false; w.heal--; h.mpv -= SKCOST['治癒']; return true; }
const dmMp = h => { const M = maxMp(h); h.mpMax = M; h.mpv = Math.min(M, h.mpv ?? M); return M; };
const dmPots = h => (h.mpPots || 0) + (h.mpM || 0) + (h.mpL || 0);
// 怪的血要乘多少：照職業、轉職到哪一階（duntix.js DUN_NUM.mana）
const dmHp = h => { const L = DUN_NUM.mana, j = h.job || 0; return j && h.br && L[h.br] ? L[h.br][Math.min(j, 3) - 1] : L[h.cls] || 1; };
