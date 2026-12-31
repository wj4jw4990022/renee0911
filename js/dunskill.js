// §F3-洞-魔　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dunskill.js：副本裡的魔力和招式（方絢 12/27「加魔力，難度照現在」；12/31 第三批換成新的八條路）
//   放哪一招、花多少、冷卻幾秒都問同一本招式書（skillbook.js），不碰畫面；演出在 dunplay.js，怪的血要加多少在 duntix.js DUN_NUM.mana
//   跟野外不同的只有：
//     副本是他打兩下、怪還一下，不看攻速和連擊；鷹眼的攻速換成「多補一箭的機會」
//     掃一群的招只打面前這一隻：錢和經驗照隻數一隻一隻給（方絢 12/28「副本先不用」群攻）
//     神聖守護、復活不用掉：副本裡血太少會自己先逃，不會倒下
//     冷卻照副本裡真的在打的時間算，你在想要選哪個的時候不走；頭目放大招前，牠身上的冰會先碎（dunplay.js thaw）
'use strict';
const DM_CRT = 1.7;   // 副本的爆擊倍數（dunplay.js strike）
const dmNew = h => sbDry(h || H());   // 一趟裡還在持續的招式、冷卻、怒氣：另外一份，只在這一趟，不存檔、不帶回野外
// 他出手一次。s＝能力、K＝上面那個、m＝面前這隻、o.dt＝離上次出手幾秒、o.low＝血剩幾成、o.boss＝頭目。回傳招式書 sbTurn 那一份（魔力在這裡扣掉）
function dmTurn(h, s, K, m, o = {}){ const M = maxMp(h); if (o.dt > 0) { sbTick(K, o.dt, h); sbFoeTick([m], o.dt); }
  const R = sbTurn(h, Object.assign({}, s, { cmb:0 }), K, { cur:m, near:[], mp:h.mpv || 0, mx:M, low:o.low ?? 1, strong:!!o.boss, hard:m.hp / Math.max(1, s.atk * 1.2) });
  if (R.mp) h.mpv = Math.max(0, (h.mpv || 0) - R.mp); if (!R.wait && K.eye > 0 && Math.random() < K.eye / 100) R.hits.push({ m:1, c:null, k:'', ao:0 });
  return R; }
// 這一下乘幾倍、爆擊多幾成：怒氣、冰凍後的爆炎、破甲箭（副本的怪沒有防禦，只剩爆擊那一半）
const dmMul = (h, K, q, m) => (isRage(h) ? q.ra || 1 + SB_RAGE.top * (K.rage || 0) / 100 : 1) * (q.k === '爆炎' && sbIs(m, 'fz') ? 1.5 : 1);
const dmCri = h => h.br === 'xbow' && h.job >= 3 ? .1 : 0;
// 怪打他一下：f＝他全部血量的幾成。回傳 { sha 打到影子, eva 閃開, blk 擋住, f 真的受幾成, back 反打回去是平常一下的幾倍 }
function dmIn(h, s, K, f){ const on = K.on, kn = h.br === 'knight' && h.job, j = h.job || 0;
  if (on['影分身'] > 0 && (K.sh1 || Math.random() < .5)) return { sha:1, eva:1, f:0, back:0 };
  const big = on['千刃亂舞'] > 0, sm = on['煙霧彈'] > 0, ev = big ? .9 : clamp(.08 + s.eva / 100 + (sm ? .4 : 0), 0, sm ? .9 : .5);
  if (Math.random() < ev) return { eva:1, f:0, back:h.br === 'rogue' && j >= 3 ? SB['閃身反擊'].m : 0 };
  f *= on['怒吼'] > 0 ? .7 : 1; const blk = on['鐵壁'] > 0 && Math.random() < .4; let back = 0;   // 平常的擋已經算在戰力裡，只有舉盾時另外擋（照舊）
  if (blk) { f *= .2; if (kn) { back = .5; if (j >= 3) K.pn = Math.min(s.atk * 2, (K.pn || 0) + s.atk * .6); } }
  sbHurt(h, s, K); return { blk, f, back }; }
const dmMp = h => { const M = maxMp(h); h.mpMax = M; h.mpv = Math.min(M, h.mpv ?? M); return M; };
const dmPots = h => (h.mpPots || 0) + (h.mpM || 0) + (h.mpL || 0);
// 怪的血要乘多少：照職業、轉職到哪一階（duntix.js DUN_NUM.mana）
const dmHp = h => { const L = DUN_NUM.mana, j = h.job || 0; return j && h.br && L[h.br] ? L[h.br][Math.min(j, JOB_MAX) - 1] : L[h.cls] || 1; };
