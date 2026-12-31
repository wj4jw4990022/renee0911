// §F3-洞-票 §F3-洞-2 §F3-洞-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · duntix.js：三個副本共用的數字、每天送的券、金錢副本的金額、經驗副本的經驗（方絢 12/24 定案，12/26「材料副本改經驗副本」；事件順序表在 Claude 文件「副本次數方案和事件順序表」）
//   副本編號 k：0 草原的坑洞（草帽地鼠王、守田人套）、1 金錢（貪吃金蟾）、2 經驗（背晶大蝸牛；12/26 以前是材料副本）、3 森林的樹洞（織巢大蛛、蛛絲套；§F3-洞-林，方絢 12/29）、4 荒地的古墓（石棺王、古繃帶套；§F3-洞-墓，方絢 12/30）。存檔都在 S.dun（dungeon.js 開頭有寫），樹洞自己的在 S.dun.wd（dunwood.js）、古墓自己的在 S.dun.tb（duntomb.js）
'use strict';
// ================= 要調數值，只改這一張表（方絢 12/24「先把玩法都做好，再調整數值」）=================
const DUN_NUM = {
  free:2,        // 每天早上送幾張券（每個副本各自算）
  adMax:3,       // 每個副本一天最多靠廣告（或去廣告直接領）多幾張
  spMax:3,       // 每個副本一天最多用幾張特殊票券
  hour:6,        // 現實時間早上幾點換新票
  sta:10,        // 下洞一次用掉多少體力
  needHp:.7, needSta:40,   // 血量、體力要到多少才下得去
  // §F3-洞-魔 魔力（方絢 12/27「加魔力，難度照現在」，再選「帶 3 瓶藥水才一樣難」「回兩成」）
  restMp:.2,     // 連著打時，坐下休息回幾成魔力（方絢 12/27「回兩成」）
  mana:{ warrior:1.35, archer:1.7, mage:1.45, thief:1.15,   // 會放招式以後，怪和頭目的血乘多少（方絢 12/27：魔力全滿、再帶 3 瓶小瓶魔力藥水，才跟沒加招式時一樣容易撐過去；照頭目的血不變、「趁現在」沒按到打 1 下算）。這行是還沒轉職，下面是 15、30、45 級轉職後
    sword:[1.35, 1.45, 1.6], knight:[1.25, 1.35, 1.45], lancer:[1.35, 1.35, 1.3], hunter:[1.85, 2.1, 1.95], xbow:[1.6, 1.75, 1.85],
    fire:[1.45, 1.7, 2], ice:[1.65, 1.85, 1.75], priest:[1.65, 1.65, 1.65] /* 治癒還有 2 次是 1.85，用完是 1.45，取中間 */, assassin:[1.4, 1.4, 1.45], rogue:[1.3, 1.35, 1.4] },
  rest:.2,       // 連著打時，在洞口坐下回幾成血（Claude 先定的）
  part:[.2, .3, .5],       // 三關各給幾成（金幣、經驗）
  set:{ gold:[200, 350, 500], xp:[120, 220, 350], need:[0, 60, 100] },   // 套裝：普通、困難、惡夢的金幣、經驗、建議戰力（畫面上乘 100；普通＝草原守門那麼強）
  setW:{ gold:[350, 600, 850], xp:[300, 550, 900], need:[0, 190, 320] },   // §F3-洞-林 森林的樹洞（方絢 12/29「甲」）：普通＝森林守門那麼強
  setT:{ gold:[500, 850, 1200], xp:[750, 1400, 2250], need:[0, 720, 1150] },   // §F3-洞-墓 荒地的古墓（方絢 12/30「依建議」）：普通＝荒地守門那麼強（試玩版約 36k），困難 72k、惡夢 115k；畫面上由 DUN_SHOW 一起寫高兩成；這裡是還沒加兩成的數字，「寫出來加兩成」由別的地方一起加
  wrap:{ at:[[2, 4], [2, 4, 6], .4], need:[10, 12, 13], ms:[2500, 2200, 2000], gap:600, dmg:.26 },   // 石棺王甩繃帶、拖向石棺（方絢 12/30「依建議」）：第幾輪甩（惡夢是第 2 輪起每輪四成）、要連點幾下、幾毫秒內被拖到石棺邊；gap＝掙脫後空多久才出下一顆按鈕；dmg＝沒掙脫關進石棺，扣他全部血的幾成（戰力剛好時）
  silk:{ at:[[2], [2, 4], .3], need:[8, 10, 12], ms:[2500, 2200, 2000], gap:600 },   // 織巢大蛛吐絲（方絢 12/29「依建議」）：第幾輪吐（惡夢是第 2 輪起每輪三成）、要連點幾下、幾毫秒內；gap＝掙脫後空多久才出下一顆按鈕（這段按了不算）
  up:.05,        // 金錢、經驗副本的頭目：第 1 級＝森林第一層那麼強，每打贏一次強幾成，一次一次疊上去，不看走到哪一區、不跟著勇者變強（方絢 12/26「那就+5%」、12/29「只看贏的次數」）
  chase:3,       // 換新勇者：追到上一代最高的紀錄之前，打贏一次算幾次（方絢 12/26 選「追趕」）
  // §F3-洞-級（方絢 12/29「兩個都只看贏的次數慢慢加上去 不看區域」「金錢一級+20 經驗一級+10」「經驗值第一級50」）：金錢、經驗副本只看第幾級（贏過幾次＋1），走到哪一區都一樣
  gold:{ xp:120,   // 金錢：順便拿的經驗（Claude 先定的）
    base:500, add:20 },   // 第 1 級給多少、每升一級多多少
  go:1000,       // 頭目累了，「趁現在！」能按幾毫秒（方絢 12/27「趁現在1秒」；第一次教學放慢，照舊）
  // 金蟾、蝸牛的時機條（方絢 12/26）：指針跑到亮格最準，亮格每次換位置。w＝Perfect、Great、Nice 各佔整條多寬；hit＝Perfect、Great、Nice、Miss 各受幾成傷（方絢選「更難」）；dmg＝Miss 一下扣他全部血的幾成（戰力剛好時）
  bar:{ w:[.1, .3, .6], hit:[0, .5, .8, 1], dmg:.22, grace:250,   // Great、Nice 的寬度、剛出來 0.25 秒內不收：Claude 先定的
    gold:[1200, 1100, 1000, 900, 850, 800], set:[0, 1200, 1000],   // 指針跑一條幾毫秒：金錢、經驗照級數，每 10 級一段（第 1、11、21、31、41、51 級起；方絢 12/29「可以」），套裝照普通／困難／惡夢（普通不用時機條）
    pos:[.4, .7], rev:.3, revFrom:[2, 21],   // 最準那格在跑到幾成的地方（隨機）；從右邊跑過來的機會（暫定，等方絢定）、從哪裡開始會：套裝惡夢、金錢和經驗第 21 級（方絢 12/29）
    leap:[[1, 1], [11, 2], [31, 3]], fake:.3 },   // 金蟾一輪連跳幾下、蝸牛一輪幾招：[第幾級起, 幾招]（方絢 12/29：第 1～10 級 1 招、11～30 級 2 招、31 級起 3 招）；假動作的機會：Claude 先定的
  exp:{ base:50, add:10 } };   // 經驗：第 1 級給多少（還沒乘天才、教練、經驗券那些）、每升一級多多少（方絢 12/29）
// 這一趟的級數（w＝贏過幾次，第 w+1 級）對到的指針秒數、一輪幾招、會不會從右邊來
const dkMs = w => { const L = DUN_NUM.bar.gold; return L[Math.min(L.length - 1, Math.floor((w || 0) / 10))]; },
  dkLeap = w => { let n = 1; for (const [lv, c] of DUN_NUM.bar.leap) if ((w || 0) + 1 >= lv) n = c; return n; },
  dkRev = w => (w || 0) + 1 >= DUN_NUM.bar.revFrom[1];

const isRf = k => k === 1 || k === 2, tk0 = k => k >= 3 ? 0 : k || 0;   // isRf：在異空裂縫裡的；tk0：用哪一種券（草原、森林、荒地的套裝副本共用「副本入場券」，方絢 12/29「甲」）
const DUN_SK = [0, 3, 4], setK = z => DUN_SK[z] ?? 0;   // 套裝副本的編號，照區排（草原、森林、荒地）；setK：那一區的套裝是哪個副本掉的
const setZ = k => k === 4 ? 2 : k === 3 ? 1 : 0, dF = k => k === 4 ? tbS() : k === 3 ? wdS() : dun();   // 套裝是哪一區的；打贏過的難度、碎片、教過的記號放哪裡（每個洞各記各的）
const DUN_KN = ['套裝副本', '金錢副本', '經驗副本', '森林的樹洞', '荒地的古墓'], DUN_BN = ['草帽地鼠王', '貪吃金蟾', '背晶大蝸牛', '織巢大蛛', '石棺王'],
  dunNm = k => k ? DUN_KN[k] : dunHas(3) || dunHas(4) ? '草原的坑洞' : DUN_KN[0], dunW = k => isRf(k) ? '裂縫' : k === 4 ? '古墓' : k === 3 ? '樹洞' : '坑洞',
  DUN_TNM = ['副本入場券', '金錢副本券', '經驗副本券', '副本入場券', '副本入場券'];   // 每個副本自己的券，名字和顏色都不一樣（方絢 12/27；圖在 dunart.js ticket）

// ================= 三個副本的券：照現實時間，每天早上 6 點換新的 =================
// S.dun.t＝{ 哪一天:{ u:[用掉幾張], a:[看廣告多幾張], s:[用掉幾張特殊票券] } }，每一天各記一筆；S.dun.sp＝手上的特殊票券（可以留著，每個副本都能用）
const dtkDay = (t = tNow()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4 - DUN_NUM.hour * 36e5) / 864e5);
// 每天次數的紀錄（副本票、以後的每日商店共用）：B＝{ 哪一天:那天的紀錄 }，回到記過的那天就接著用那天的，改時區、改手機時間不會重算
//   沒記過的那天：後一兩天記過（時區往回改）→ 用那筆；沒網路又比記過的最後一天早（時間往回調）→ 用最後那筆；比最早那筆還早 → 用最早那筆；其他才開新的一天
function dayRec(B, d, mk){ if (B[d]) return B[d]; const K = Object.keys(B).map(Number).sort((a, b) => a - b), n = [d + 1, d + 2].find(x => B[x]); if (n != null) return B[n];
  if (K.length) { if (SRV_OFF == null && d < K[K.length - 1]) return B[K[K.length - 1]]; if (d < K[0]) return B[K[0]]; }
  B[d] = mk(); K.push(d); K.sort((a, b) => a - b); while (K.length > 400) delete B[K.shift()]; return B[d]; }
const dtk = () => { const D = dun(); return dayRec(D.t = D.t || {}, dtkDay(), () => ({ u:[0, 0, 0], a:[0, 0, 0], s:[0, 0, 0] })); };
const dtkN = k0 => { const k = tk0(k0), t = dtk(); return Math.max(0, DUN_NUM.free + t.a[k] - t.u[k]); };
const dtkSp = k => Math.max(0, Math.min(dun().sp || 0, DUN_NUM.spMax - dtk().s[tk0(k)]));
const dtkOk = k => dtkN(k) > 0 || dtkSp(k) > 0;
// 用掉一張：先用這個副本自己的券，用完才用特殊票券（要玩家答應過，sp＝1）
function dtkPay(k, sp){ k = tk0(k); const t = dtk(); if (dtkN(k) > 0) { t.u[k]++; return 1; } if (sp && dtkSp(k) > 0) { dun().sp--; t.s[k]++; return 2; } return 0; }
const dtkWhen = () => `手機時間${new Date(tNow()).getHours() < DUN_NUM.hour ? '今天' : '明天'}早上 ${DUN_NUM.hour} 點再來`;
const dtkFree = k => Math.max(0, DUN_NUM.free - dtk().u[tk0(k)]);   // 今天送的還剩幾張（不算看廣告的）
const dunFit = (h, hp = h.hp) => hp >= DUN_NUM.needHp && h.sta >= DUN_NUM.needSta && !(h.bedDays > 0);

// ================= 看廣告、去廣告：先留位置（方絢 12/24）。接好之前 ready、free 都回 false，按鈕不會出現 =================
// 之後接廣告：ready＝現在有沒有廣告可以播；show＝播廣告，看完回 true、中途關掉回 false；free＝買了去廣告
const DUN_AD = { on:0, ready:() => false, show:async () => false, free:() => false };
const adTest = () => typeof DUETLS !== 'undefined' && !DUN_AD.free() && !DUN_AD.ready();   // §K4-廣：試玩版真的廣告還沒接，按了直接給，按鈕旁寫「測試用的，先不播廣告」
const dtkAdN = k => Math.max(0, DUN_NUM.adMax - dtk().a[tk0(k)]);
const dtkAdOk = k => dtkAdN(k) > 0 && (DUN_AD.free() || adTest() /* 方絢 12/28「加」：試玩版副本券這顆也直接給 */ || navigator.onLine !== false && DUN_AD.ready());
const dtkAdT = k => DUN_AD.free() ? `直接領 1 張${DUN_TNM[k]}\n今天還能領 ${dtkAdN(k)} 次` : adTest() ? `多 1 張${DUN_TNM[k]}（今天還能領 ${dtkAdN(k)} 次）\n測試用的，先不播廣告` : `看廣告，多 1 張${DUN_TNM[k]}\n今天還能看 ${dtkAdN(k)} 次`;
// §K4-廣（方絢 12/28）：商隊換一批、鑰匙斷了拿回來、公會板換一批、半小時經驗券共用。一天＝shRec() 那一筆（早上 6 點換），次數記在 rec.ad
//   adTest：試玩版（有 DUETLS）真的廣告還沒接，按了直接給，按鈕上寫「測試用的，先不播廣告」；正式版廣告沒接好之前按鈕不出現（跟副本票那顆一樣）
const adCan = () => DUN_AD.free() || adTest() || navigator.onLine !== false && DUN_AD.ready();
const adRec = (rec = shRec()) => rec.ad = rec.ad || {}, adN = (k, rec) => adRec(rec)[k] || 0;
const adWord = (see, free) => DUN_AD.free() ? free : adTest() ? '測試用的，先不播廣告' : see;   // 按鈕第二行：看廣告／直接拿／測試用
let AD_T = 0;
async function adRun(){ { const now = Date.now(); if (now - AD_T < 500) return false; AD_T = now; }   /* 半秒內連點只算一次 */ if (DUN_AD.on || !adCan()) return false; if (DUN_AD.free() || adTest()) return true;
  let ok = false; DUN_AD.on = 1;   /* 播的時候遊戲停住（dungeon.js dunOn），也擋住別顆廣告鈕 */ try { ok = await DUN_AD.show(); } catch (e) { console.error(e); } finally { DUN_AD.on = 0; } return !!ok; }
async function dtkAd(k){ if (DUN_AD.on || !dtkAdOk(k)) return false; let ok = DUN_AD.free() || adTest(); if (!ok) { DUN_AD.on = 1; /* 播的時候遊戲停住（dungeon.js dunOn） */ try { ok = await DUN_AD.show(); } catch (e) { console.error(e); } finally { DUN_AD.on = 0; } }
  if (!ok) return false; dtk().a[tk0(k)]++; save(); return true; }

// ================= 金錢副本：越打越多，頭目也越來越強 =================
// S.dun.gw＝總共贏了幾次（第 gw+1 級）。只看級數，不看走到哪一區（方絢 12/29）；打輸退一次（方絢 12/26「加」），自己按撤退不退；換新勇者重算
const dgW = () => dun().gw || 0, dxW = () => dun().xw || 0, dkW = k => k === 2 ? dxW() : dgW();   // 這個副本算到第幾次（打贏加一、打輸退一）
// §F3-洞-級 舊存檔（12/29 以前照區域算的）換成只看級數：dkMig 在 main.js（migrate 前面；整理舊存檔的要放在讀檔以前就載入的檔）
// 追趕上一代：S.dun.tp＝{ 1、2:這一位最高打到第幾次 }、pt＝上幾代最高的（追到就拿掉，只追一次）。換代時從頭算，追到以前打贏一次算 3 次，不超過上一代
const dkP = k => (dun().pt || {})[k] || 0;
function dkWon(k, w){ const D = dun(), p = dkP(k), n = p > w ? Math.min(p, w + DUN_NUM.chase) : w + 1; D[k === 1 ? 'gw' : 'xw'] = n; D.tp = D.tp || {}; D.tp[k] = Math.max(D.tp[k] || 0, n); const ch = p > w ? n >= p ? 2 : 1 : 0; if (p && n >= p) delete D.pt[k]; return ch; }   // 回傳 1 追趕中、2 剛好追到
function dkGen(){ const D = dun(); D.pt = D.pt || {}; D.tp = D.tp || {}; for (const k of [1, 2]) { const n = Math.max(D.pt[k] || 0, D.tp[k] || 0, dkW(k)); if (n) D.pt[k] = n; } D.gw = D.xw = 0; D.tp = {}; }
const dkCh = k => dkP(k) > dkW(k) ? `追趕前輩，贏一次升 ${DUN_NUM.chase} 級` : '';
const dkCv = (k, own) => dkCh(k) ? `追趕前輩（最高打到第 ${dkP(k) + 1} 級），${own ? '自己打' : ''}贏一次升 ${DUN_NUM.chase} 級。` : '';   // 洞口用的；own＝旁邊有掃蕩可選（掃蕩不升級）
const dgPay = w => DUN_NUM.gold.base + DUN_NUM.gold.add * w;   // 沒有上限，每贏一次照樣加
const dgD = (w = dgW()) => cellD0(1, 0) * Math.pow(1 + DUN_NUM.up, w);   // 頭目的建議戰力（金錢、經驗共用）：森林第一層起算
const dgT = w => `第 ${w + 1} 級`;   // 畫面上叫「級」：贏一次升一級、輸一次退一級（方絢 12/27「下一級」）

// ================= 經驗副本：跟金錢副本同一套（不分難度，越打越多，只看級數；方絢 12/26「經驗副本跟金錢副本 不分等級」、12/29） =================
// S.dun.xw＝總共贏了幾次。R.a＝這趟的經驗（還沒乘加成），dxN＝他現在真的會拿到多少（畫面上都寫這個）
const dxPay = w => DUN_NUM.exp.base + DUN_NUM.exp.add * w, dxN = (raw, h = H()) => Math.max(1, Math.round(raw * expMul(h) / BAL_EXP));
// ================= 掃蕩（原本叫速刷，方絢 12/27 改名；方絢 12/26「已經打過上一關的人，可以直接速刷」）：打贏過的不用再自己操作 =================
// S.dun.sw＝{ 1、2:{ g:第幾代、w:那次贏過幾次 } }，記級數最高的那次；套裝看 D.lg（這一代打贏過哪種難度）。沒打贏過回 null；v＝穩拿多少
function swOf(k, d){ const D = dun(), g = S.gen || 1, L = D.lg || {}; if (!isRf(k)) return L[`${g}-${k || 0}-${d}`] || !k && (H().log || []).some(x => (x.t || '').includes(`草原坑洞的草帽地鼠王（${DUN_N[d]}）`)) /* v23.41 以前寫在人生紀錄裡 */ ? { d } : null; const W = D.sw = D.sw || {};
  if (!W[k] && L[`${g}-${k}-0`] && dkW(k) > 0) W[k] = { g, w:dkW(k) - 1 };   // 有速刷以前就打贏過的
  const s = W[k]; return s && s.g === g ? { ...s, v:dkV(k, s.w) } : null; }
const dkV = (k, w = dkW(k)) => k === 2 ? dxN(dxPay(w)) : dgPay(w), dkT = (k, v) => k === 2 ? `${fmt(v)} 經驗` : `${fmt(v)} 金`;
function swPut(k, w){ const D = dun(), o = swOf(k); D.sw = D.sw || {}; if (!o || w >= o.w) D.sw[k] = { g:S.gen || 1, w }; }

// ================= 哪幾個副本開了、下一個什麼時候開 =================
// S.dun.op＝{ 1:金錢開的月, 2:經驗開的月 }。金錢：第一次下洞的下個月；經驗：再下個月
const dunHas = k => { const D = S.dun; return !!D && D.o != null && (k === 4 ? tbOpen() && D.tb.st >= 1 : k === 3 ? wdOpen() && D.wd.st >= 1 : k ? !!D.op && D.op[k] != null : D.st >= 1); };
const dunKs = () => [0, 3, 4, 1, 2].filter(dunHas);
const dunDue = () => { const D = S.dun; if (!D || D.m1 == null) return 0; const o = D.op || {}; return o[1] == null ? S.day > D.m1 ? 1 : 0 : o[2] == null && S.day > o[1] ? 2 : 0; };
const DUN_SHOW = 1.2;   // §F3-洞-寫（方絢 12/30 選甲、12/31「照建議」）：小卡和排程上寫的建議戰力寫高兩成，難度不動（真的打的時候照 dgD、dunD 原本的數字比）
const dunNeed = k => { return (isRf(k) ? dgD(dkW(k)) : dunD(Math.min(2, dF(k).best + 1), k)) * DUN_SHOW; };   // 小卡上寫的建議戰力
const dunNeedN = k => isRf(k) ? dgT(dkW(k)) : DUN_N[Math.min(2, dF(k).best + 1)];
const dunGet = k => k === 1 ? `打贏拿 ${fmt(dgPay(dgW()))} 金` : k === 2 ? `打贏拿 ${fmt(dxN(dxPay(dxW())))} 經驗` : `打贏拿${SET_D[setZ(k)].n}`;
const chN = k => dkCh(k) ? `追上前輩的紀錄以前，打贏一次升 ${DUN_NUM.chase} 級，獎勵和頭目都一次加 ${DUN_NUM.chase} 級的份。` : '';
const DUN_TIP = k => `手機時間每天早上 ${DUN_NUM.hour} 點送 ${DUN_NUM.free} 張，打一次用 1 張，沒用完的不留到隔天。先撤退也算打一次，${k === 2 ? '拿到的經驗都算數' : '撿到的都帶走'}。${[DUN_SK.filter(dunHas).length > 1 ? `${DUN_SK.filter(dunHas).map(q => q ? DUN_KN[q] : '草原的坑洞').join('、')}用同一種券。` : '', `金幣全部給事務所。打贏升一級，多 ${DUN_NUM.gold.add} 金，頭目也強 ${Math.round(DUN_NUM.up * 100)}%；打輸退一級。打贏過的可以掃蕩。${chN(1)}`, `記憶晶石裡是以前勇者的經驗，打碎了就是${H().name}的。打贏升一級，多 ${DUN_NUM.exp.add} 經驗（加成另外算），頭目也強 ${Math.round(DUN_NUM.up * 100)}%；打輸退一級。打贏過的可以掃蕩。${chN(2)}`][tk0(k)]}他太累或受傷就不能去。魔力夠才放得出招式，怪也比較耐打，魔力藥水記得帶。`;
