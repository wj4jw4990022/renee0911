// §F3-洞-票 §F3-洞-2 §F3-洞-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · duntix.js：三個副本共用的數字、副本入場券、金錢副本的階、材料副本的素材（方絢 12/24 定案；事件順序表在 Claude 文件「副本次數方案和事件順序表」）
//   副本編號 k：0 套裝（草帽地鼠王）、1 金錢（貪吃金蟾）、2 材料（背礦大蝸牛）。存檔都在 S.dun（dungeon.js 開頭有寫）
'use strict';
// ================= 要調數值，只改這一張表（方絢 12/24「先把玩法都做好，再調整數值」）=================
const DUN_NUM = {
  free:2,        // 每天早上送幾張副本入場券（每個副本各自算）
  adMax:3,       // 每個副本一天最多靠廣告（或去廣告直接領）多幾張
  spMax:3,       // 每個副本一天最多用幾張特殊票券
  hour:6,        // 現實時間早上幾點換新票
  sta:10,        // 下洞一次用掉多少體力
  needHp:.7, needSta:40,   // 血量、體力要到多少才下得去
  rest:.2,       // 連著打時，在洞口坐下回幾成血（Claude 先定的）
  part:[.2, .3, .5],       // 三關各給幾成（金幣、經驗）
  set:{ gold:[200, 350, 500], xp:[120, 220, 350], need:[0, 60, 100] },   // 套裝：普通、困難、惡夢的金幣、經驗、建議戰力（畫面上乘 100；普通＝草原守門那麼強）
  gold:{ per:5, xp:120, up:.03,   // 金錢：贏幾次升一階、經驗（Claude 先定的）、每升一階頭目強幾成（Claude 先定的）
    z:{ 1:[500, 50, 0, 2] /* 森林：方絢 12/26「第一次打贏給500金 之後每贏一次加50金」，升階不另外加；其他區等方絢定 */, 2:[965, 5, 30, 5], 3:[2020, 5, 30, 7], 4:[2330, 4, 25, 14], 5:[3205, 4, 30, 14], 6:[3850, 3, 20, 28] } },   // 走到哪一區：[第一趟, 每贏一次多, 每升一階再多, 共幾階]；1 森林 2 荒地 3 礦坑 4 海岸 5 雪山 6 魔王城
  // 金蟾、蝸牛的時機條（方絢 12/26）：指針跑到亮格最準，亮格每次換位置。w＝Perfect、Great、Nice 各佔整條多寬；hit＝Perfect、Great、Nice、Miss 各受幾成傷（方絢選「更難」）；dmg＝Miss 一下扣他全部血的幾成（戰力剛好時）
  bar:{ w:[.1, .3, .6], hit:[0, .5, .8, 1], dmg:.22, grace:250,   // Great、Nice 的寬度、剛出來 0.25 秒內不收：Claude 先定的
    gold:{ 1:1200, 2:1100, 3:1000, 4:900, 5:850, 6:800 }, mat:[1200, 1000, 800], set:[0, 1200, 1000],   // 指針跑一條幾毫秒：金錢照地區，材料、套裝照普通／困難／惡夢（套裝普通不用時機條）；方絢 12/26「可以」
    pos:[.4, .7], rev:.3, revFrom:[2, 3, 1],   // 最準那格在跑到幾成的地方（隨機）；從右邊跑過來的機會（暫定，等方絢定）、從哪裡開始會：套裝惡夢、金錢礦坑、材料困難
    leap:{ 1:1, 2:2, 3:2, 4:3, 5:3, 6:3 }, fake:.3, moves:[1, 2, 3] },   // 金蟾一輪連跳幾下（照地區）、假動作的機會、蝸牛一輪幾招（照難度）：Claude 先定的
  mat:{ n:[2, 3, 4], el:[.2, .3, .4], xp:[120, 220, 350], cell:[0, 2, 3] } };   // 材料：偏強和強敵素材各幾個、精英素材的機率、經驗（Claude 先定的）、建議戰力＝那一區第幾層（0 最淺；Claude 先定的）

const DUN_KN = ['套裝副本', '金錢副本', '材料副本'], DUN_BN = ['草帽地鼠王', '貪吃金蟾', '背礦大蝸牛'];

// ================= 副本入場券：照現實時間，每天早上 6 點換新的 =================
// S.dun.t＝{ 哪一天:{ u:[用掉幾張], a:[看廣告多幾張], s:[用掉幾張特殊票券] } }，每一天各記一筆；S.dun.sp＝手上的特殊票券（可以留著，每個副本都能用）
const dtkDay = (t = tNow()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4 - DUN_NUM.hour * 36e5) / 864e5);
// 每天次數的紀錄（副本票、以後的每日商店共用）：B＝{ 哪一天:那天的紀錄 }，回到記過的那天就接著用那天的，改時區、改手機時間不會重算
//   沒記過的那天：後一兩天記過（時區往回改）→ 用那筆；沒網路又比記過的最後一天早（時間往回調）→ 用最後那筆；比最早那筆還早 → 用最早那筆；其他才開新的一天
function dayRec(B, d, mk){ if (B[d]) return B[d]; const K = Object.keys(B).map(Number).sort((a, b) => a - b), n = [d + 1, d + 2].find(x => B[x]); if (n != null) return B[n];
  if (K.length) { if (SRV_OFF == null && d < K[K.length - 1]) return B[K[K.length - 1]]; if (d < K[0]) return B[K[0]]; }
  B[d] = mk(); K.push(d); K.sort((a, b) => a - b); while (K.length > 400) delete B[K.shift()]; return B[d]; }
const dtk = () => { const D = dun(); return dayRec(D.t = D.t || {}, dtkDay(), () => ({ u:[0, 0, 0], a:[0, 0, 0], s:[0, 0, 0] })); };
const dtkN = k => { const t = dtk(); return Math.max(0, DUN_NUM.free + t.a[k] - t.u[k]); };
const dtkSp = k => Math.max(0, Math.min(dun().sp || 0, DUN_NUM.spMax - dtk().s[k]));
const dtkOk = k => dtkN(k) > 0 || dtkSp(k) > 0;
// 用掉一張：先用副本入場券，用完才用特殊票券（要玩家答應過，sp＝1）
function dtkPay(k, sp){ const t = dtk(); if (dtkN(k) > 0) { t.u[k]++; return 1; } if (sp && dtkSp(k) > 0) { dun().sp--; t.s[k]++; return 2; } return 0; }
const dtkWhen = () => `手機時間${new Date(tNow()).getHours() < DUN_NUM.hour ? '今天' : '明天'}早上 ${DUN_NUM.hour} 點再來`;
const dtkFree = k => Math.max(0, DUN_NUM.free - dtk().u[k]);   // 今天送的還剩幾張（不算看廣告的）
const dunFit = (h, hp = h.hp) => hp >= DUN_NUM.needHp && h.sta >= DUN_NUM.needSta && !(h.bedDays > 0);

// ================= 看廣告、去廣告：先留位置（方絢 12/24）。接好之前 ready、free 都回 false，按鈕不會出現 =================
// 之後接廣告：ready＝現在有沒有廣告可以播；show＝播廣告，看完回 true、中途關掉回 false；free＝買了去廣告
const DUN_AD = { on:0, ready:() => false, show:async () => false, free:() => false };
const dtkAdN = k => Math.max(0, DUN_NUM.adMax - dtk().a[k]);
const dtkAdOk = k => dtkAdN(k) > 0 && (DUN_AD.free() || navigator.onLine !== false && DUN_AD.ready());
const dtkAdT = k => DUN_AD.free() ? `直接領 1 張副本入場券\n今天還能領 ${dtkAdN(k)} 次` : `看廣告，多 1 張副本入場券\n今天還能看 ${dtkAdN(k)} 次`;
async function dtkAd(k){ if (DUN_AD.on || !dtkAdOk(k)) return false; let ok = DUN_AD.free(); if (!ok) { DUN_AD.on = 1; /* 播的時候遊戲停住（dungeon.js dunOn） */ try { ok = await DUN_AD.show(); } catch (e) { console.error(e); } finally { DUN_AD.on = 0; } }
  if (!ok) return false; dtk().a[k]++; save(); return true; }

// ================= 金錢副本：越打越多，分好幾階 =================
// S.dun.gz＝在哪一區打的、gw＝在那一區贏了幾次。走到新的一區，從那一區的第一趟重新開始；輸了不退
const dgZ = () => clamp(topZ(), 1, 6), dgW = () => { const D = dun(); return D.gz === dgZ() ? D.gw || 0 : 0; };
const dgUp = (w, z = dgZ()) => Math.min(Math.floor(w / DUN_NUM.gold.per), DUN_NUM.gold.z[z][3] - 1);   // 升過幾階（到頂不再升）
const dgPay = (w, z = dgZ()) => { const G = DUN_NUM.gold.z[z]; return G[0] + G[1] * w + G[2] * dgUp(w, z); };   // 沒有上限，每贏一次照樣加
const dgD = (w = dgW(), z = dgZ()) => cellD0(z, 0) * (1 + DUN_NUM.gold.up * dgUp(w, z));

// ================= 材料副本：素材照他走到的那一區 =================
const dmD = (d, z = dgZ()) => cellD0(z, DUN_NUM.mat.cell[d]);
const dmRoll = (d, z = dgZ()) => { const L = [[matKey(z, 2), DUN_NUM.mat.n[d]], [matKey(z, 3), DUN_NUM.mat.n[d]]]; if (chance(DUN_NUM.mat.el[d])) L.push(['e' + z, 1]); return L; };
const dmTxt = L => L.map(([k, n]) => `${matName(k)} ×${n}`).join('、');

// ================= 哪幾個副本開了、下一個什麼時候開 =================
// S.dun.op＝{ 1:金錢開的月, 2:材料開的月 }。金錢：第一次下洞的下個月；材料：再下個月
const dunHas = k => { const D = S.dun; return !!D && D.o != null && (k ? !!D.op && D.op[k] != null : D.st >= 1); };
const dunKs = () => [0, 1, 2].filter(dunHas);
const dunDue = () => { const D = S.dun; if (!D || D.m1 == null) return 0; const o = D.op || {}; return o[1] == null ? S.day > D.m1 ? 1 : 0 : o[2] == null && S.day > o[1] ? 2 : 0; };
const dunNeed = k => { const D = dun(); return k === 1 ? dgD() : k === 2 ? dmD(Math.min(2, (D.mb ?? -1) + 1)) : dunD(Math.min(2, D.best + 1)); };   // 小卡上寫的建議戰力
const dunNeedN = k => k === 1 ? `第 ${dgUp(dgW()) + 1} 階` : DUN_N[Math.min(2, (k ? dun().mb ?? -1 : dun().best) + 1)];
const dunGet = k => k === 1 ? `第 ${dgUp(dgW()) + 1} 階，打贏拿 ${fmt(dgPay(dgW()))} 金` : k === 2 ? `打贏拿${ZONES[dgZ()].n}的素材` : `打贏拿${SET_D[0].n}`;
const DUN_TIP = k => `手機時間每天早上 ${DUN_NUM.hour} 點送 ${DUN_NUM.free} 張，打一次用 1 張，沒用完的不留到隔天。先撤退也算打一次，${k === 2 ? '素材要打贏頭目才拿得到' : '撿到的都帶走'}。${['', `金幣全部給事務所。打贏一次就多一點，每贏 ${DUN_NUM.gold.per} 次升一階，${DUN_NUM.gold.z[dgZ()][2] ? '再多一筆，' : ''}頭目也強一點。打輸不會退。走到新的一區，從那一區重新算。`, '素材是他走到的那一區的，強化升星用得到。'][k]}他太累或受傷就不能去。`;
