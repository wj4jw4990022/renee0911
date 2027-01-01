// §錢-5 §錢-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · yard.js：勇者自己的錢包調緊（方絢 12/24 選「中：房子加蓋＋每月生活開銷」，看過草圖和順序表說可以）
//   §錢-5 房子加蓋：院子 → 練功角 → 涼亭 → 小工坊（各 4 萬，走到礦坑起）→ 溫泉池 → 觀星塔（各 8 萬，走到海岸起）→ 之後每次 8 萬換屋頂顏色
//     錢夠了 → 早上他說要蓋 → 扣他自己的錢、搭架子 → 蓋兩週 → 他在村子時演「蓋好了」（晚上立燈籠）→ 之後他真的會去用
//   §錢-6 家裡開銷：走到礦坑起，每月領完薪酬、付完房租，扣他當月進帳的四分之一
//   只加一點心情，不加戰力。要接在 finev.js 後面
'use strict';

const YD = [
  { k:'gar',  n:'院子',   p:40000, z:3, say:'我要把院子整理起來', act:'整理院子',   fin:'以後一開門，就看得到花！' },
  { k:'gym',  n:'練功角', p:40000, z:3, say:'我要在院子弄一個練功角', act:'蓋練功角', fin:'明天早上就來這裡練劍！' },
  { k:'gaz',  n:'涼亭',   p:40000, z:3, say:'我要來蓋涼亭',       act:'蓋涼亭',     fin:'老闆，傍晚來喝茶！' },
  { k:'shop', n:'小工坊', p:40000, z:3, say:'我要來蓋小工坊',     act:'蓋小工坊',   fin:'以後東西壞了，我自己修！' },
  { k:'spa',  n:'溫泉池', p:80000, z:4, say:'我要來挖溫泉池',     act:'挖溫泉池',   fin:'今天晚上就來泡！' },
  { k:'star', n:'觀星塔', p:80000, z:4, say:'我要來蓋觀星塔',     act:'蓋觀星塔',   fin:'天氣好的晚上，就上去看星星！' },
  { k:'roof', n:'新屋頂', p:80000, z:4, say:'我要幫房子換新屋頂', act:'換新屋頂',   fin:'新屋頂好看吧？' } ];
const YD_GAP = 3 * WK, YD_WK = 2, YD_TTL = 4, YD_MID = 3, YD_SEA = 4;   // 隔 3 個月才蓋下一期、蓋兩週、蓋好後最多等 4 週演出；礦坑＝3、海岸＝4
const ydOn = h => !!h && topZ() >= YD_MID;
const ydN = (h = S && H()) => (h && h.house && h.yard && h.yard.n) || 0, ydB = (h = S && H()) => (h && h.house && h.yard && h.yard.b) || null;
const ydHas = k => ydN() > YD.findIndex(x => x.k === k);
// 下一個要存的：沒有就回 null
function ydNext(h){ if (!h.house || h.lv < 15) return null; const y = h.yard || {}, i = Math.min(6, (y.n || 0) + (y.b && y.b.i < 6 ? 1 : 0)), D = YD[i]; return topZ() >= D.z ? { k:'yard', i, n:D.n, t:D.p } : null; }
// sim.js saveTarget 排到「大事、加蓋、退休金」時問這裡；還沒走到礦坑回 undefined（照舊）
function ydTarget(h){ if (!ydOn(h)) return undefined;
  if (h.lv < 15) return h.goal === 'etf' ? retTarget(h, 1) : null;
  if (DREAMS.some(x => !(h.dreams || []).includes(x.k) && x.ok(h))) return dreamOf(h);   // 七件大事還有沒做的：先做
  const n = ydNext(h), etf = h.goal === 'etf'; if (n && n.i < 6) return n;
  if (etf && (!n || (h.richN || 0) <= ((h.yard || {}).c || 0))) return retTarget(h, n ? 0 : 1);   // 六期都蓋好：退休金和換屋頂輪流；還沒走到海岸：只存著
  return n; }

// ---------- §錢-6 每月家裡開銷 ----------
function hcTick(h){ if (!ydOn(h) || h.lv < 15 /* 換代後剛來的新人還沒賺到什麼：Lv15 起才算，跟加蓋同一條線 */ || ['dead', 'retired', 'left'].includes(h.act)) return; const r = wlS(h).r, inc = Object.keys(r).reduce((a, k) => a + (k !== 'big' && r[k] > 0 ? r[k] : 0), 0), v = Math.min(Math.floor(h.wallet || 0), Math.round(inc * .25)); if (v < 1) return;
  h.wallet -= v; wlAdd(h, 'home', -v, '吃的、用的、修東西'); if (!h.hcSay) h.hcSay = dk(); }

// ---------- 什麼時候開工、蓋好 ----------
const ydName = i => YD[i].n;
function ydPay(h, t){ const y = h.yard = h.yard || { n:0 }, D = YD[t.i]; h.wallet -= t.t; wlAdd(h, 'big', -t.t, D.act, 1); y.b = { i:t.i, at:dk() };
  ev('good', '加蓋', `${h.name}拿自己存的 ${fmt(t.t)} 金請工人來${D.act}，兩週後好`); buyFx([{ ic:'金幣', t:`-${fmt(t.t)}`, bad:1 }]); save(); renderAll(); }
function ydFin(h, quiet){ const y = h && h.yard, b = y && y.b; if (!b) return; const D = YD[b.i]; y.b = null; y.last = dk(); if (b.i < 6) y.n = b.i + 1; else y.c = (y.c || 0) + 1;
  adj('mood', 8); adj('stress', -6); ev('good', '加蓋', b.i < 6 ? `${h.name}家的${D.n}蓋好了` : `${h.name}家換了新屋頂`); logLife(b.i < 6 ? `用自己的錢，在家裡蓋了${D.n}` : '用自己的錢，把家裡的屋頂換新');
  if (!offline && !quiet) say(D.fin); if (!offline) { save(); renderAll(); } }
// 離線：在蓋的照樣蓋好、只寫一行、不演；不開始新的一期（跟 dayEnd 一起跑）
function ydWeek(h){ const b = ydB(h); if (offline && b && dk() + 1 >= b.at + YD_WK) ydFin(h, 1); }
const ydGone = h => !h || ['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act);
// 早上他人在村子、沒受傷、沒別的事
const ydCan = h => !ydGone(h) && !stkOn(h) /* 罷工中 */ && !LFE && flCan1(h) && !(h.bedDays > 0) && !h.hw && !h.dlv && !famGrief(h) && !S.q && !S.bq && !S.dlyP && !lfeDue() && !h.wedGo && !h.wedOn /* 說好要結婚、婚禮還沒辦 */ && !(GPM && !GPM.done || trkOn() /* §I2-3k */) && !ydUp() /* 在塔上、泡湯 */ && !llOn() && !WR && !sitOn(h) && !lzAt(h, 'chat') && !lzAt(h, 'date') /* 跟人聊到一半、道別、顧小孩、約會 */ && !popHold() /* 月結卡、頒獎剛關掉那幾秒 */ && !retWait() /* 退休那題還排著 */;
let YD_SAID = null;   // 說了要蓋，等那句話看完才扣錢
function ydTick(){ if (!S || offline) { YD_SAID = null; return; } const h = H(); if (!h || ydGone(h)) { YD_SAID = null; return; } const now = performance.now(), hr = hourOf();
  if (YD_SAID) { const t = saveTarget(h); if (YD_SAID.h !== h.gen || !t || t.k !== 'yard' || t.i !== YD_SAID.i || h.wallet < t.t || ydB(h) || h.bedDays > 0 || h.hw || famGrief(h) || retWait() || heroHidden(h) || stkNow(h)) { YD_SAID = null; return; }   // 說完到付錢之間出了事：這次不蓋，改天再說
    if (now - YD_SAID.at > 1500 && !LFE && lfeRun() && !(BUB.cur && BUB.cur.t === YD_SAID.t) && !BUB.q.includes(YD_SAID.t)) { YD_SAID = null; ydPay(h, t); } return; }   // 那句話收掉了才扣錢
  if (LFE) return;
  if (h.hcSay && !h.hcOk && dk() > h.hcSay && hr >= 7 && hr < 20 && !BUB.cur && !sleeping() && lfeRun() && !popHold() && !heroHidden(h) && !V.inside && !h.fighting && h.act !== 'bed') { h.hcOk = 1; say('錢賺得多，家裡要花的也變多了。'); return; }
  const y = h.yard, b = ydB(h);
  if (b) { if (dk() - b.at > YD_WK && (stkOn(h) || S.f4Wk === dk())) b.at = dk() - YD_WK;   /* 蓋好了、他在罷工，或這週已經演過別的大事：不算進等的期限 */ const w = dk() - b.at - YD_WK; if (w < 0) return; if (w >= YD_TTL) { ydFin(h, 1); return; }
    if (hr >= 6.7 && hr < 22 /* 試跑 12/24：他天天出門、八點多才到家，只等白天會等到過期都沒演 */ && ydCan(h) && (hr < 12 || lfeCanShow(h)) /* 中午以後不把他從屋裡拉出來，等他走在外面 */ && !(S.f9P || []).some(e => e.k === 'f9bday') /* 生日晚會先 */ && lfeMe() && !f4Wait() && S.f4Wk !== dk() && !(S.f4P || []).length && !(S.f5P || []).length && (!h.leg || !V.exiting)) { flOut(); lfeStart({ k:'yard', i:b.i, at:dk() }, 0); } return; }
  const t = saveTarget(h); if (!t || t.k !== 'yard' || h.wallet < t.t || (y && y.last != null && dk() - y.last < YD_GAP)) { h.ydW = null; return; }
  if (stkOn(h)) { h.ydW = null; return; }   // 罷工中不說「錢存夠了」
  if (h.ydW == null) h.ydW = dk(); const late = dk() - h.ydW >= WK;   // 錢夠了、但早上一直有事（或一直在外地）：等滿一個月，白天、晚上回村也說
  if (hr >= 6.7 && hr < (late ? 22 : 12) && S.f4Wk !== dk() /* 這週已經演過大的：下週再說 */ && !(S.f5P || []).length /* 招牌、設施揭幕先 */ && (late || !bigAny() && !(S.lfeQ || []).some(x => x.k === 'house') /* 新家還沒帶你看過 */) && !BUB.cur && !V.inside && ydCan(h)) { const w = `錢存夠了！${YD[t.i].say}。`; YD_SAID = { h:h.gen, i:t.i, at:now, t:w }; say(w); } }
setInterval(() => { try { ydTick(); } catch (e) { console.error(e); } }, 500);
{ const t0 = tfFlushOff; tfFlushOff = function(){ t0.apply(this, arguments); YD_U.k = null; YD_U.p = 0; /* 回來時不會還浮在塔上 */ const h = S && H(), b = h && ydB(h); if (b && dk() >= b.at + YD_WK) ydFin(h, 1); }; }   // 離線要補算之前：已經蓋好、還沒演的先寫掉

// ---------- 位置：都從他家那一格算（中層） ----------
const YDG = (() => { const b = VSLOTS.find(q => q.k === 'home'), t = VT.home0 != null ? VT.home0 : b.t, gy = V_BASE + VOFF[t] + 2, R = b.x + b.w, L = b.x - 57; return { t, gy, Y:V_WALK + VOFF[t], R, L, hx:b.x, hw:b.w, end:R + 254 }; })();
const YDX = { gaz:YDG.R + 146, spa:YDG.R + 214, star:YDG.R + 12, dm:YDG.R + 94, bench:YDG.L + 40 };
[['ygaz', YDX.gaz - 13], ['yshop', YDX.bench - 14], ['yspring', YDX.spa], ['ytower', YDX.star]].forEach(([k, x]) => { Object.defineProperty(VD, k, { value:x, enumerable:false }); Object.defineProperty(VT, k, { value:YDG.t, enumerable:false }); });
// 院子有東西（或正在蓋）才把那塊山坡往右接長
const YD_T0 = TIERX[YDG.t][1], ydSync = () => { const w = ydN() || ydB() ? Math.max(YD_T0, YDG.end + 26) : YD_T0; if (TIERX[YDG.t][1] !== w) TIERX[YDG.t][1] = w; };

// ---------- 圖（外框 2 格，跟房子同一套顏色） ----------
const ydArt = (k, w, h, fn) => akArt('yd_' + k, w, h, fn);
const ydFence = w => ydArt('fence' + w, w, 19, r => { r(0, 5, w, 3, '#c08a50'); r(0, 5, w, 1, '#d8a468'); r(0, 12, w, 3, '#a87040'); for (let x = 1; x < w - 3; x += 9) { r(x, 1, 4, 18, '#e2b679'); r(x, 1, 1, 18, '#f6d9a4'); r(x + 3, 1, 1, 18, '#b88850'); r(x + 1, 0, 2, 1, '#f6d9a4'); } });
const ydFlow = (w, s) => ydArt('flow' + w + '_' + s, w, 9, r => { for (let x = 0; x < w; x++) { const h = 3 + Math.floor(flR(x + s) * 3); r(x, 9 - h, 1, h, x % 3 ? '#4f9a3c' : '#6cbf4a'); } for (let x = 2, i = s; x < w - 3; x += 5, i++) { const y = Math.floor(flR(i * 7) * 3); r(x, y, 3, 3, ['#ff6b8a', '#ffd45e', '#ffffff', '#b48cff'][i % 4]); r(x + 1, y + 1, 1, 1, '#f2a13a'); } });
const ydMail = () => ydArt('mail', 11, 20, r => { r(4, 9, 3, 11, '#8a5a34'); r(4, 9, 1, 11, '#b07a48'); r(0, 2, 10, 8, '#d9443c'); r(0, 2, 10, 2, '#ff7a68'); r(2, 6, 6, 1, '#7a2028'); r(9, 0, 2, 4, '#ffd45e'); });
const ydRack = () => ydArt('rack', 32, 30, r => { r(0, 14, 3, 16, '#8a5a34'); r(29, 14, 3, 16, '#8a5a34'); r(0, 14, 1, 16, '#b07a48');
  r(6, 3, 3, 18, '#d8e0ea'); r(6, 3, 1, 18, '#ffffff'); r(7, 1, 1, 2, '#ffffff'); r(4, 20, 7, 2, '#ffd45e'); r(6, 22, 3, 4, '#8a5a34'); r(15, 4, 2, 24, '#b07a48'); r(13, 0, 6, 5, '#9aa4b0'); r(13, 0, 6, 1, '#d8e0ea'); r(23, 5, 3, 16, '#d8e0ea'); r(23, 5, 1, 16, '#ffffff'); r(24, 3, 1, 2, '#ffffff'); r(21, 20, 7, 2, '#5f9ae8'); r(23, 22, 3, 4, '#8a5a34');
  r(0, 15, 32, 3, '#a87040'); r(0, 15, 32, 1, '#d8a468'); r(0, 25, 32, 3, '#a87040'); r(0, 25, 32, 1, '#d8a468'); });
const ydDummy = () => ydArt('dummy', 18, 32, r => { r(7, 14, 4, 18, '#8a5a34'); r(7, 14, 1, 18, '#b07a48'); r(0, 14, 18, 4, '#a87040'); r(0, 14, 18, 1, '#d8a468'); r(4, 11, 10, 13, '#e0b860'); r(4, 11, 3, 13, '#f2d488'); r(4, 16, 10, 1, '#b07a30'); r(4, 20, 10, 1, '#b07a30'); r(5, 1, 8, 9, '#f2d488'); r(5, 8, 8, 2, '#d0a048'); r(7, 4, 1, 2, FL_C.k); r(10, 4, 1, 2, FL_C.k); r(7, 0, 4, 1, '#d0a048'); });
const ydGaz = () => ydArt('gaz', 58, 58, r => { for (let i = 0; i < 10; i++) { const w = 6 + i * 5.6; r(29 - w / 2, 2 + i * 2, w, 2, i % 3 ? '#3f78c8' : '#5f9ae8'); } for (let i = 2; i < 10; i++) for (let j = -i; j <= i; j += 2) r(29 + j * 2.7, 3 + i * 2, 1, 1, '#2d5a9c'); r(27, 0, 4, 2, '#ffd45e'); r(0, 22, 58, 4, '#2d5a9c'); r(0, 22, 58, 1, '#5f9ae8');
  [2, 52].forEach(x => { r(x, 26, 4, 28, '#f0dcb8'); r(x, 26, 1, 28, '#ffffff'); r(x + 3, 26, 1, 28, '#c8ac84'); }); r(6, 45, 46, 2, '#d8a468'); for (let x = 8; x < 52; x += 6) if (x < 14 || x > 42) r(x, 47, 2, 7, '#c08a50'); r(0, 54, 58, 4, '#9aa4b0'); r(0, 54, 58, 1, '#c8d0da'); });   // 藍屋頂、白柱子、矮欄杆、石頭地板
const ydTable = () => ydArt('table', 14, 11, r => { r(0, 0, 14, 3, '#c98f4c'); r(0, 0, 14, 1, '#e8b878'); r(5, 3, 4, 8, '#8a5a34'); r(5, 3, 1, 8, '#b07a48'); }), ydStool = () => ydArt('stool', 9, 7, r => { r(0, 0, 9, 3, '#c98f4c'); r(0, 0, 9, 1, '#e8b878'); r(1, 3, 2, 4, '#8a5a34'); r(6, 3, 2, 4, '#8a5a34'); });
const ydPot = () => ydArt('pot', 8, 6, r => { r(1, 1, 5, 5, '#ffffff'); r(1, 4, 5, 2, '#d8cfe6'); r(3, 0, 1, 1, '#ff8fa8'); r(6, 2, 2, 1, '#ffffff'); r(0, 2, 1, 2, '#d8cfe6'); });
const ydShop = lit => ydArt('shop' + (lit ? 1 : 0), 46, 44, r => { r(32, 0, 5, 9, '#8b9bb4'); r(32, 0, 5, 1, '#c8d0da'); for (let i = 0; i < 8; i++) r(7 - i, 4 + i * 2, 32 + i * 2, 2, i % 3 ? '#7a5a9c' : '#9a78c0'); r(0, 18, 46, 2, '#5c4278'); r(3, 20, 40, 21, '#c98f4c'); for (let y = 24; y < 41; y += 5) r(3, y, 40, 1, '#a87040'); r(3, 20, 2, 21, '#e0b070'); r(3, 41, 40, 3, '#9aa4b0'); r(3, 41, 40, 1, '#c8d0da'); r(7, 25, 12, 16, '#6a4028'); r(8, 26, 10, 15, '#8a5a34'); r(8, 26, 1, 15, '#b07a48'); r(16, 33, 1, 2, '#ffd45e'); r(24, 24, 15, 11, '#6a4028'); r(25, 25, 13, 9, lit ? '#ffd98a' : '#9ad0f4'); r(25, 25, 13, 1, lit ? '#fff0b0' : '#d8f0ff'); r(31, 25, 1, 9, '#6a4028'); });
const ydBench = () => ydArt('bench', 18, 10, r => { r(0, 0, 18, 3, '#d8a468'); r(0, 0, 18, 1, '#f0c890'); r(1, 3, 3, 7, '#8a5a34'); r(14, 3, 3, 7, '#8a5a34'); r(4, 6, 10, 1, '#a87040'); });
const ydChair = () => ydArt('chair', 8, 8, r => { r(0, 0, 2, 8, '#a87040'); r(2, 4, 6, 2, '#c98f4c'); r(6, 6, 2, 2, '#8a5a34'); r(0, 0, 2, 1, '#e8b878'); });   // 正在修的小椅子
const ydEll = (r, cx, cy, a, b, c) => { for (let y = -b; y < b; y++) { const w = Math.round(a * Math.sqrt(1 - ((y + .5) / b) ** 2)); r(cx - w, cy + y, w * 2, 1, c); } };
const ydSpa = () => ydArt('spa', 60, 21, r => { ydEll(r, 30, 11, 30, 10, '#9aa4b0'); ydEll(r, 30, 11, 25, 7, '#5fc8d8'); ydEll(r, 27, 9, 17, 3, '#9fe8ee'); [[0, 8], [5, 14], [15, 18], [27, 19], [39, 18], [49, 14], [55, 8], [48, 3], [36, 1], [21, 1], [9, 3]].forEach(([x, y], i) => { r(x, y, 7, 4 - (y > 17 ? 1 : 0), i % 2 ? '#c3cad4' : '#b0b8c4'); r(x, y, 7, 1, '#e0e6ee'); }); });
// 觀星塔：石塔身、上面平台有欄杆，藍色圓頂架在兩根柱子上，他站在圓頂下面用望遠鏡
const YD_TH = 110, YD_DECK = 61;   // 塔高、平台離地多高
const ydTower = nt => ydArt('tower' + (nt ? 1 : 0), 46, YD_TH, r => { r(22, 0, 2, 4, '#ffd45e'); for (let i = 0; i < 16; i++) { const w = Math.round(21 * Math.sqrt(1 - ((15.5 - i) / 16) ** 2)); r(23 - w, 4 + i, w * 2, 1, i > 12 ? '#34408a' : '#4a5aa8'); if (w > 8) r(23 - w + 3, 4 + i, 4, 1, '#7a8ad8'); } [[14, 13], [27, 9], [32, 15], [20, 16]].forEach(([x, y]) => r(x, y, 2, 2, '#ffe14d')); r(1, 20, 44, 3, '#2c3672'); r(1, 20, 44, 1, '#7a8ad8');
  [4, 39].forEach(x => { r(x, 23, 3, 25, '#f0e4c8'); r(x + 2, 23, 1, 25, '#b8a484'); }); r(7, 42, 32, 2, '#a87040'); for (let x = 10; x < 38; x += 5) r(x, 44, 2, 4, '#8a5a34'); r(0, 48, 46, 5, '#a87040'); r(0, 48, 46, 1, '#d8a468'); r(4, 53, 38, 2, '#8a5a34');
  r(12, 55, 22, 55, '#d8c8a8'); r(12, 55, 4, 55, '#f0e4c8'); r(30, 55, 4, 55, '#b8a484'); for (let y = 60; y < 108; y += 7) { r(12, y, 22, 1, '#b8a484'); r(16 + (y % 2) * 8, y - 6, 1, 6, '#c4b290'); }
  r(17, 64, 12, 12, '#6a4028'); r(19, 66, 8, 8, nt ? '#ffd98a' : '#9ad0f4'); r(19, 66, 8, 1, nt ? '#fff0b0' : '#d8f0ff'); r(17, 88, 12, 22, '#6a4028'); r(18, 89, 10, 21, '#8a5a34'); r(18, 89, 1, 21, '#b07a48'); r(26, 99, 1, 2, '#ffd45e'); });
const ydScope = up => ydArt('scope' + up, 20, 20, r => { for (let i = 0; i < 14; i++) r(1 + i, Math.round(13 - i * (up ? .85 : .5)) - (up ? 0 : 2), 3, 4, i > 10 ? '#ffd45e' : i % 5 === 2 ? '#c8d0dc' : '#5a6aa8'); r(7, 11, 2, 9, '#8a5a34'); r(4, 16, 2, 4, '#8a5a34'); r(10, 16, 2, 4, '#8a5a34'); });
// 換過的屋頂：把房子圖裡紅瓦那幾個顏色換掉
const YD_RF = [null, ['#5c94e0', '#2f5ea8'], ['#5cb06a', '#2f7844'], ['#a07ad0', '#6a4a9a'], ['#f0b040', '#b87820']], YD_RI = {};
const ydRoofC = () => { const h = S && H(), L = typeof LFE !== 'undefined' && LFE; return ((h && h.house && h.yard && h.yard.c || 0) + (L && L.k === 'yard' && L.it.i === 6 && L.c >= YD_RV ? 1 : 0)) % YD_RF.length; };
function ydRoofNm(n){ let c = 0; try { c = typeof S !== 'undefined' && S ? ydRoofC() : 0; } catch (e) { return n; } if (!c) return n; const k = n + '_r' + c; if (YD_RI[k]) return k; const im = BFIMG[n], F = BFRONT[n]; if (!im || !im.complete || !im.naturalWidth) return n;
  const w = im.naturalWidth, hh = im.naturalHeight, cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = hh; const g = cv2.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, w, hh), a = D.data, q = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), hi = q(YD_RF[c][0]), lo = q(YD_RF[c][1]);
  for (let i = 0; i < a.length; i += 4) { const t = a[i] << 16 | a[i + 1] << 8 | a[i + 2], m = t === 0xde4646 ? hi : t === 0xa02830 || t === 0xaa2832 ? lo : null; if (m) { a[i] = m[0]; a[i + 1] = m[1]; a[i + 2] = m[2]; } } g.putImageData(D, 0, 0); cv2.complete = true; cv2.naturalWidth = w; cv2.naturalHeight = hh; BFIMG[k] = cv2; BFRONT[k] = F; YD_RI[k] = 1; return k; }

// ---------- 畫院子（平常） ----------
const YD_RV = 3800;   // 蓋好那段演出：第幾毫秒亮出來
const ydShow = () => LFE && LFE.k === 'yard' ? LFE : null;
const ydVis = i => { const L = ydShow(); return ydN() > i || !!L && L.it.i === i && L.c >= YD_RV; };
const ydNt = () => hourOf() >= 18 || hourOf() < 6;
let YD_HIT = 0;   // 木樁剛被打到
// 房子後面：觀星塔
function ydBack(g, now){ if (ydVis(5)) akPut(g, ydTower(ydNt()), YDX.star, YDG.gy + 2); }
function ydDraw(g, now){ if (!S || !(ydN() || ydB())) return; const { gy, R, L } = YDG, b = ydB(), at = b ? b.i : -1, big = g === ctx; if (big && (cam.x + 200 / cam.z < L - 10 || cam.x - 200 / cam.z > YDG.end + 10)) return;
  if (ydVis(0)) { if (ydVis(4)) {} else if (at !== 4) { akPut(g, ydFence(58), R + 214, gy); akPut(g, ydFlow(52, 3), R + 214, gy + 2); }
    if (ydVis(3)) {} else if (at !== 3) { akPut(g, ydFence(50), L + 26, gy); akPut(g, ydFlow(42, 1), L + 26, gy + 2); }
    if (!ydVis(2) && at !== 2) akPut(g, ydFlow(26, 6), R + 146, gy + 1); if (!ydVis(1) && at !== 1) akPut(g, ydFlow(18, 9), R + 72, gy + 1);
    akPut(g, ydMail(), R + 26, gy + 4); }
  if (ydVis(1)) { akPut(g, ydRack(), R + 54, gy + 1); const q = big ? performance.now() - YD_HIT : 999, sh = q < 260 ? Math.round(Math.sin(q / 26) * (1 - q / 260) * 2) : 0; akPut(g, ydDummy(), YDX.dm + sh, gy + 2); }
  if (ydVis(2)) { akPut(g, ydGaz(), YDX.gaz, gy + 2); akPut(g, ydStool(), YDX.gaz - 14, gy - 2); akPut(g, ydStool(), YDX.gaz + 14, gy - 2); akPut(g, ydTable(), YDX.gaz, gy - 2); akPut(g, ydPot(), YDX.gaz - 1, gy - 12); }
  if (ydVis(3)) { akPut(g, ydShop(ydNt()), L + 25, gy + 2); akPut(g, ydBench(), YDX.bench + 2, gy + 5); if (typeof lsBench === 'function') lsBench(g, gy); else akPut(g, ydChair(), YDX.bench + 2, gy - 4); }   // §I2-3h 他做到一半、上了漆的那張（leisure.js）
  if (ydVis(4)) { akPut(g, ydSpa(), YDX.spa, gy + 2); if (big) ydSteam(now, 5); } }
function ydSteam(now, n){ for (let i = 0; i < n; i++) { const k = ((now / 2600) + i / n) % 1, x = YDX.spa - 22 + i * 11 + Math.sin(now / 500 + i * 2) * 2; flA(.6 * Math.sin(k * Math.PI), () => { flPx(x, YDG.gy - 12 - k * 20, 3, 4, '#ffffff'); flPx(x + 2, YDG.gy - 15 - k * 20, 2, 3, '#ffffff'); }); } }
// 左上那格小畫面：同樣的東西
function ydMini(g, x, hw, now){ if (x + hw < YDG.L || x - hw > YDG.end) return; ydBack(g, now); ydDraw(g, now); }

// ---------- 蓋的時候：架子、做到一半的東西、三個工人（晚上收工只剩一盞燈） ----------
const ydSpot = i => { const { R, L } = YDG; if (i === 6) { const h = H(), F = BFRONT[fName('home', 0, 1, h.child ? 3 : famRing(h) ? 2 : 1)]; return [YDG.hx + (YDG.hw - F[0]) / 2, F[0], F[1]]; } return [[L + 2, 46, 24], [R + 40, 64, 36], [R + 117, 58, 58], [L + 2, 46, 44], [R + 184, 60, 26], [R - 11, 46, YD_TH]][i]; };
const YD_ART = [() => [ydFence(50), YDG.L + 26], () => [ydDummy(), YDX.dm], () => [ydGaz(), YDX.gaz], () => [ydShop(0), YDG.L + 25], () => [ydSpa(), YDX.spa], () => [ydTower(0), YDX.star]];
function ydHalf(i, k){ if (!YD_ART[i]) return; const [c, x] = YD_ART[i](), hh = Math.max(4, Math.round(c.height * k)); ctx.drawImage(c, 0, c.height - hh, c.width, hh, Math.round(x - c.width / 2), YDG.gy + 2 - hh, c.width, hh); }
function ydSite(now){ const b = ydB(); if (!b || ydShow() || cam.x + 200 / cam.z < YDG.L - 40 || cam.x - 200 / cam.z > YDG.end + 40) return; const [x, w, h] = ydSpot(b.i), gy = YDG.gy, H1 = h + 6, cx = x + w / 2, lift = gy - H1 * .42, hr = hourOf(), done = dk() >= b.at + YD_WK, q = clamp((dk() - b.at + hr / 24) / YD_WK, 0, 1);
  ydHalf(b.i, done ? 1 : .12 + .7 * q); f5Scaf(x, gy, w, H1); if (!done) for (let i = 0; i < 3; i++) f5Plank(x - 25, gy - 3 - i * 3, 17); if (done) return;   // 蓋好、等他來看：東西在架子裡，工人不在
  const wk = clamp(Math.min((hr - 7) / .35, (18 - hr) / .35), 0, 1); if (wk < 1) flA(1 - wk, () => { flPx(cx - 1, lift - 9, 2, 3, FL_C.k); lfeArt(cx - 2, lift - 6, [[0, 0, 4, 4, '#ffd27a']]); }); if (wk > 0) flA(wk, () => f5Crew(x, w, cx, lift, YDG.Y, now)); }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ try { ydSite(now); ydLight(now); } catch (e) { if (!scnErr++) console.error(e); } v0(now); }; }
function ydLight(now){ if (!ydNt() || !ydN()) return; if (ydVis(2)) { flPx(YDX.gaz - 1, YDG.gy - 34, 2, 3, FL_C.k); flPx(YDX.gaz - 2, YDG.gy - 31, 4, 4, '#ffd27a'); flGlow(YDX.gaz, YDG.gy - 26, 24 + Math.sin(now / 300), .22); } }   // 涼亭晚上點一盞燈

// ---------- 蓋好那天（約 10 秒）：工頭說好了 → 架子拆掉 → 煙散開、新東西亮出來 → 他跳一下 ----------
const ydMid = i => { const [x, w] = ydSpot(i); return Math.round(x + w / 2); };
function ydCam(L){ const [, , hh] = ydSpot(L.it.i), z = Math.max(360 / 160, SH / (VH - VTOP)) * 1.35 * (flCalm ? 1 : 1.1), B = houseBox(), top = B.top + 36, y = YDG.gy - Math.max(hh + 13, 58) - 11; return Math.min(-5, Math.max(y - (L.Y - 6) - (top - SH / 2) / z, 14 - (B.bot - SH / 2) / z)); }   // 跟事務所新房間揭幕同一套：橫幅整條看得到、人不被下面蓋住
LFED.yard = { x:it => ydMid(it.i), t:YDG.t, dur:() => 10400, leg:L => L.it.i === 0 ? '看新整理好的院子' : L.it.i === 6 ? '看新換的屋頂' : `看新蓋好的${YD[L.it.i].n}`, crowd:2, start:L => { L.endX = L.X; L.endT = YDG.t; },
  cam:(el, L) => { const uz = UZ || 1; if (flCalm) return [0, ydCam(L), 1 / uz]; const a = flIO(flK(el, 400, 2200)), b = flIO(flK(el, 1800, 3400)); return [0, -5 * a + (ydCam(L) + 5) * b, (1 + .1 * a) / uz]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, i = L.it.i, [x, w, hh] = ydSpot(i), gy = YDG.gy, me = lfeMe(), rv = el >= YD_RV + 700, H1 = hh + 6, dn = flK(el, 2300, 3700), O = { x, w, h:hh, gy }, sd = w / 2 + 14;
    // 架子：木板一片一片掉下來、柱子往下收
    if (el < YD_RV) { ydHalf(i, 1); if (dn <= 0) f5Scaf(x, gy, w, H1); else { [x - 5, x + w + 2].forEach(a => { const p = H1 * (1 - flIO(flK(dn, .45, 1))); if (p > 2) lfeArt(a, gy - p, [[0, 0, 3, p, '#c08a54'], [0, 0, 1, p, '#e2b679']]); }); [.42, .82].forEach((q, j) => { const f = flK(dn, .1 + (1 - j) * .25, .55 + (1 - j) * .25), y = gy - H1 * q * (1 - f * f); if (f < 1) f5Plank(x - 8, y, w + 16); else flBurst(X, gy, dn * 1400, (.55 + (1 - j) * .25) * 1400, 10, ['#e9dcc0', '#c9b090', '#fff4d8'], j + 3, 30, 420); }); } }
    if (ydNt()) flA(flK(el, 150, 650), () => ydLamps(L).forEach(([lx, ly, p]) => { if (!p) return; lfeArt(lx - 1, ly + 8, [[0, 0, 2, gy - ly - 6, '#8a5a34']]); lfeArt(lx - 3, ly, [[0, 0, 6, 2, '#b07a48'], [0, 2, 6, 6, '#ffd27a'], [1, 3, 3, 3, '#fff3c0'], [0, 8, 6, 1, '#b07a48']]); }));   // 晚上：兩邊立燈籠
    f5Cloud(O, el);
    const f = lfeW(el, 0, 1300, X + sd + 44, X + sd + 4); { const y = flMan(F5_WK[0], f.x, Y + 1, now, { left:true, moving:f.mv, armF:rv ? 4 : lfeIn(el, 1400, 2300) ? 3 : 0, expr:'happy', hop:rv ? flHop(flLoop(el, YD_RV + 700, 950), 5) : null }); f5Hat(f.x, y, true); }
    const a = lfeW(el, 100, 1900, X - sd - 56, X - sd + 3), b = lfeW(el, 300, 2200, X - sd - 76, X - sd - 13), wow = lfeIn(el, YD_RV, YD_RV + 700), cheer = rv && el < 9600, up = [4, 4];
    if (me) flMan(me, b.x, Y + 3, now, { moving:b.mv, armF:cheer ? 4 : 0, armB:cheer ? 4 : 0, hop:cheer ? flHop(flLoop(el, YD_RV + 1000, 950), 5) : null, expr:el >= YD_RV ? 'happy' : 'normal' });
    flMan(h, a.x + 6 * flIO(flK(el, YD_RV, YD_RV + 500)), Y, now, { moving:a.mv || wow, armF:cheer ? up[0] : 0, armB:cheer ? up[1] : 0, hop:cheer ? flHop(flLoop(el, YD_RV + 700, 900), 8) : null, expr:el >= YD_RV ? 'happy' : 'normal' });
    [[Math.min(sd + 21, 66), 0], [-Math.min(sd + 30, 70), 1]].forEach(([d, j]) => { const c = lfeW(el, 900 + j * 300, 2700 + j * 300, X + d + (d > 0 ? 44 : -44), X + d); flA(flK(el, 900 + j * 300, 1300 + j * 300), () => { const y = flMan(lfeWho(L, j), c.x, Y + 4, now, { left:d > 0, moving:c.mv, expr:rv ? 'happy' : 'normal' }); if (rv && !c.mv) flClap(lfeWho(L, j), c.x, y, now, j); }); });
    if (rv) { const cy = gy - hh / 2; flBurst(X, cy, el, YD_RV + 700, 22, ['#ffe14d', '#ffffff', '#8fe08a', '#8fc4f0'], 7, 62, 900); flConf(X, Y, el, YD_RV + 750, 30, 62); for (let j = 0; j < 5; j++) flTwk(x + (j * 17) % w, gy - hh + 4 + (j * 13) % hh, ((el + j * 370) % 1500) / 700); flBan(YD[i].n, X, gy - Math.max(hh + 13, 58), flBack(flK(el, YD_RV + 800, YD_RV + 1150)) * (1 - flK(el, 9600, 10000)), el); }
    if (lfeIn(el, 1300, 2600)) lfeSay(f.x, Y - 42, '蓋好啦！來，走近一點看！'); if (lfeIn(el, 5000, 7300)) lfeSay(a.x, Y - 42, SIX('蓋好了。……想先給你看。', '蓋好了。……你是第一個看到的喔。', '蓋好了！！快看快看！！', '……蓋好了。先讓我坐一下。', '真、真的是我的嗎……？', '登登！蓋好了！'), h); if (lfeIn(el, 7300, 10050)) lfeSay(a.x, Y - 42, SIX('每一塊，都是自己存的。', '全、全部是我自己存的喔。', '我自己存的錢！！我自己！！', '……存好久。比打怪累。', '我、我自己存的……真的……', '一枚一枚存的！你看，變成這個了！'), h); } };
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, on = L && L.k === 'yard', ex = V.exiting; if (on) S.f4Wk = dk(); const r = e0.apply(this, arguments);
  if (on) { const h = H(); if (h && ydB(h)) ydFin(h, LFE_CU);   // 離線補算時被收掉：不說話
    if (!offline) { if (ex) V.lastRaw = 'vil'; if (h && hourOf() < 7 && ['hunt', 'mission'].includes(h.act) && !h.leg && h.dlyHang !== dk()) { V.f4St = dk(); VD.__f4 = V.x; VT.__f4 = V.t || 0; } } } return r; }; }   // 跳過也照樣蓋好
// 晚上看的時候：兩盞燈籠把院子和人照亮（夜色蓋上去以後才加光，跟提燈巡邏同一種）
const ydLamps = L => { const i = L.it.i, [x, w] = ydSpot(i), y = YDG.gy - 36, o = [[x + w + 5, y, 1]]; if (i < 4 || i === 5) o.push([x - 42, y, 1]); else o.push([i === 4 ? YDX.gaz : x - 16, y, 0]); if (i === 5) o.push([x + w / 2, YDG.gy - YD_TH + 34, 0]); return o; };   // [x, 上緣, 有沒有燈籠]：右邊在工頭旁邊、左邊在你後面；溫泉池左邊用涼亭那盞、換屋頂左邊只加光（小工坊在那裡）、觀星塔上面多一盞
{ const p0 = patrolLight; patrolLight = function(now){ p0(now); const L = ydShow(); if (!L || !ydNt()) return; const z = cam.z, sx = v => 180 + (v - cam.x) * z, sy = v => SH / 2 + (v - cam.y) * z, lit = (wx, wy, r, a) => { const x = sx(wx), y = sy(wy), R = r * z, g = ctx.createRadialGradient(x, y, 2, x, y, R); g.addColorStop(0, `rgba(255,200,110,${a})`); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); };
  ctx.save(); sceKeep(); /* 光不蓋在台詞上 */ ctx.globalCompositeOperation = 'lighter'; ydLamps(L).forEach(([x, y, p], i) => { const f = (.94 + .06 * Math.sin(now / 260 + i * 2)) * flK(L.c, 150, 650); lit(x, y + 5, 62, .28 * f); if (p) lit(x, y + 5, 12, .4 * f); }); ctx.restore(); }; }
LFE_ME.yard = n => LFE && LFE.it.i === 6 ? `跟${n}一起看新屋頂` : `跟${n}一起看${LFE ? YD[LFE.it.i].n : '院子'}`;   // 左上經紀人小卡：畫大畫面那一塊
{ const s0 = lfeStart; lfeStart = function(){ YD_U.k = null; YD_U.p = 0; return s0.apply(this, arguments); }; }   // 他在塔上、溫泉裡時突然演別的：先當作下來了，演完不會浮在半空
FS_Q.yard = [[400, 'nail', .6], [820, 'nail', .6], [2900, 'pick_mat', .8], [3500, 'pick_mat', .8, .9], [YD_RV - 100, 'poof', .7], [YD_RV + 700, 'built', 1], [YD_RV + 1000, 'clap', .8], [YD_RV + 1900, 'cheers', .6]];

// ---------- 之後他真的會去用 ----------
// 晚上的休閒多這幾件；看星星原本的池塘邊照舊也會去
function ydLz(h, W){ const nt = hourOf() >= 17; if (ydHas('gaz')) W.ytea = .7; if (ydHas('shop') && clearSky()) W.yshop = .4 + hx(h, 'C') * .4; if (ydHas('spa')) W.yspring = nt && clearSky() ? .9 : 0; if (ydHas('star')) W.ystar = nt && clearSky() ? .8 : 0; }
// 上塔、下水、坐上凳子的過程：YD_U.p 從 0 到 1；要走了再倒回 0（這時先不走，ydHold）
let YD_U = { k:null, p:0, at:0 }; const YD_UT = { ystar:1500, yspring:650, ytea:320 };
const ydIn = () => { const h = S && H(); return !!h && heroMap(h) === 'vil' && !V.inside; };   // 他不在村子外面的路上、也不在屋裡：下面幾個記號才算數
const ydUp = () => (YD_U.k === 'ystar' || YD_U.k === 'yspring') && YD_U.p > 0 && ydIn();
const ydLift = () => YD_U.k === 'ystar' && YD_U.p >= .5 && ydIn() ? YD_DECK : 0;   // 他站在塔上：名字、泡泡、點他的範圍一起上去
const ydMidUp = () => YD_U.k === 'ystar' && YD_U.p > .25 && YD_U.p < .75;   // 正在塔裡爬樓梯：看不到他，名字、泡泡也先不畫
function ydHold(){ return !!YD_U.k && YD_U.p > 0 && ydIn() && !(H() && lzAt(H(), YD_U.k)); }
function ydMove(h, now){ const dt = Math.min(100, Math.max(0, now - (YD_U.at || now))); YD_U.at = now; const k = Object.keys(YD_UT).find(q => lzAt(h, q)) || null;
  if (heroMap(h) !== 'vil' || V.inside || V.st || LFE || offline) { YD_U.k = null; YD_U.p = 0; return; }
  if (k && YD_U.k !== k) { if (YD_U.k && YD_U.p > 0) { YD_U.p = Math.max(0, YD_U.p - dt / YD_UT[YD_U.k]); return; } YD_U.k = k; YD_U.p = 0; }
  if (YD_U.k) { YD_U.p = clamp(YD_U.p + (k ? 1 : -1) * dt / YD_UT[YD_U.k], 0, 1); if (!k && YD_U.p <= 0) YD_U.k = null; } }
const YD_WAT = YDG.gy - 8;   // 溫泉水面
function ydPose(h, now){ if (h !== H()) return null; ydMove(h, now); const k = YD_U.k, p = YD_U.p; if (!k) return lzAt(h, 'yshop') ? { left:false, moving:false } : null; if (p <= 0) return { left:false };
  if (k === 'ytea') return { left:false, moving:false, crouch:p > .3 && lzMeHere(h), up:Math.round(7 * flIO(p) + Math.sin(p * Math.PI) * 3) };
  if (k === 'yspring') return { left:false, moving:false, crouch:p > .5, up:Math.round(8 * flIO(p) + Math.sin(p * Math.PI) * 7), wat:p > .5 ? YD_WAT : null, shut:p >= 1 && Math.floor(now / 2400) % 3 !== 0, expr:'happy' };
  return p < .4 ? { left:false, moving:p < .25, al:1 - p / .4 } : p < .6 ? { al:0 } : { left:false, moving:false, up:YD_DECK, ox:-6, al:(p - .6) / .4, expr:'happy' }; }
// 畫在他前面的：茶杯、槌子、水面、望遠鏡
{ const f0 = drawVilFront; drawVilFront = function(now){ f0.apply(this, arguments); try { ydFront(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
let YD_LH = -1;
function ydFront(now){ const h = S && H(); if (!h || !ydN()) return; const { gy } = YDG;
  if (ydVis(5)) { const on = YD_U.k === 'ystar' && YD_U.p > .5; akPut(ctx, ydScope(on && starUp() ? 1 : 0), YDX.star + 9, gy - YD_DECK + (on ? Math.round(Math.sin(now / 1900)) : 0)); }   // 望遠鏡一直放在平台上，他在看的時候慢慢轉
  const k = YD_U.k, p = YD_U.p, [x, y0] = k || lzAt(h, 'yshop') ? villagePos(h) : [0, 0];
  if (k === 'ystar') { if (p > .15 && p < .85) { const q = flK(p, .2, .8); flGlow(YDX.star, gy - 22 - 40 * q, 6, .8); }   // 提著燈上樓：塔裡的燈光一層一層往上
    if (p >= 1) { const t = now % 9000; if (t < 1500) emoAt('驚訝', x - 6, gy - YD_DECK - 24, now); else if (t > 4500 && t < 6500) emoAt('開心', x - 6, gy - YD_DECK - 24, now); } }
  if (k === 'yspring') { const q = (now % 1500) / 1500; if (p > .5) { [0, .5].forEach(o => { const u = (q + o) % 1, w = 9 + u * 11; flA(.7 * (1 - u), () => { flPx(x - w, YD_WAT + 1 + u * 2, w * .7, 1, '#ffffff'); flPx(x + w * .3, YD_WAT + 1 + u * 2, w * .7, 1, '#ffffff'); }); }); flPx(x - 8, YD_WAT - 1, 16, 1, '#9fe8ee'); }
    if (p > .4 && p < 1) flBurst(x, YD_WAT, (p - .4) * 650, 0, 12, ['#9fe8ee', '#ffffff', '#5fc8d8'], 5, 26, 400);
    if (p >= 1) { const ty = YD_WAT - 13; lfeArt(x - 5, ty, [[0, 0, 10, 3, '#ffffff'], [0, 2, 10, 1, '#d8cfe6'], [2, 0, 1, 3, '#ff8fa8']]); if (now % 6000 < 2300) flNotes(x + 10, ty - 2, now % 6000, 0, 2, 6); }   // 頭上放一條毛巾，舒服到哼歌
    ydSteam(now + 700, 4); }
  const yA = k === 'ytea' && lsOn() ? LS.act : '', yT = yA ? LS.t : 0;   // §I2-3k 你陪他喝茶：你倒茶 → 一起喝 → 喝完放下杯子伸懶腰（duo.js）
  if (yA === 'yend' && yT > 1800 && p >= 1) [9, 16].forEach(d => lfeArt(x + d, y0 - 6, [[0, 0, 4, 3, '#ffffff'], [0, 2, 4, 1, '#d8cfe6']]));
  else if (k === 'ytea' && p >= 1 && lzMeHere(h)) { const t = now % 5200, sip = t > 1200 && t < 3000, u = Math.round(4 * Math.sin(flK(t, 1200, 3000) * Math.PI)), cup = (cx, cy) => lfeArt(cx, cy, [[0, 0, 4, 3, '#ffffff'], [0, 2, 4, 1, '#d8cfe6'], [4, 0, 1, 2, '#ffffff']]), y = y0 - 7;
    const cu = u > 1 ? 'cheek' : 'out', [hx, hy] = flHandAt(cu), X = Math.round(x + hx - 3), Yc = Math.round(y + hy - 3); flArm(h, 1, cu); cup(X, Yc); flGrip(h, x, y, cu); for (let i = 0; i < 2; i++) { const s = ((now / 1500) + i / 2) % 1; flA(.7 * (1 - s), () => flPx(X + 1 + i * 2, Yc - 4 - s * 7, 1, 2, '#ffffff')); } if (!sip && t > 3300 && t < 4900) emoAt('開心', x, y - 22, now);
    const z = lzOn(h); if (yA === 'ypour' && yT % 4600 < 2200 && ME_F && ME_F.at) { const q = flK(yT % 4600, 0, 500) * (1 - flK(yT % 4600, 1700, 2200)), px = Math.round(ME_F.x - 13), py = Math.round(ME_F.y - 7 - 5 * q); lfeArt(px, py, [[0, 0, 7, 5, '#5aa07a'], [0, 0, 7, 1, '#8fd0a8'], [-2, 2, 2, 1, '#5aa07a'], [2, -1, 3, 1, '#3a7058']]); flGrip(bossP(), Math.round(ME_F.x), Math.round(ME_F.y), 'diag', -1); if (q >= 1) { for (let i = 0; i < 3; i++) flPx(px - 3, py + 3 + ((yT / 60 + i * 2) % 6), 1, 2, '#c8a850'); } }
    else if (z && z.with && ME_F && ME_F.at) { const mu = Math.sin(flK((now + 2100) % 5200, 1200, 3000) * Math.PI) > .25 ? 'cheek' : 'out', [mx, my] = flHandAt(mu, -1); flArm(bossP(), -1, mu); const X2 = Math.round(ME_F.x) - 2, Y2 = Math.round(ME_F.y) + 1; cup(X2 + mx - 2, Y2 + my - 2); flGrip(bossP(), X2 + 1, Y2, mu, -1); } }
  if (lzAt(h, 'yshop')) { const ham = typeof lsHam !== 'function' || lsHam() /* §I2-3h 鋸、磨、上漆那幾段不敲 */, C = 5200, t = now % C, n = Math.floor(t / 620), on = t < 3100, q = (t % 620) / 620, dn = on && q > .5, bx = YDX.bench; if (!ham) {} else if (on) { const u = dn ? 'out' : 'up'; flArm(h, 1, u); ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); f5Ham(-15, y0 - (dn ? 6 : 4), dn); ctx.restore(); flGrip(h, x, y0, u);   /* 槌子朝右，柄握在他手上 */
    if (dn) { flBurst(bx, gy - 12, (q - .5) * 620, 0, 7, ['#ffe14d', '#ffffff', '#ff9d3e'], n, 16, 240); const id = Math.floor(now / 620); if (YD_LH !== id) { YD_LH = id; if (Math.abs(cam.x - x) < 120) SFX('nail', { v:.25 }); } } } else { const end = t > 4100 && !(typeof LS !== 'undefined' && LS && LS.g === 'yshop') /* 還有磨、漆要做，滿意留到最後 */; emoAt(end ? '開心' : '疑惑', x, y0 - 24, now); if (end) for (let i = 0; i < 3; i++) flTwk(bx - 6 + i * 7, gy - 14 - (i % 2) * 5, ((t + i * 230) % 900) / 600); }   // 敲幾下、歪頭看一看、滿意
    for (let i = 0; i < 3; i++) { const s = ((now / 2400) + i / 3) % 1; flA(.55 * (1 - s), () => flPx(YDG.L + 36 + Math.sin(s * 6) * 2, gy - 44 - s * 18, 3 + s * 3, 3 + s * 3, '#d2d2d2')); } } }

// 早上練功：有練功角的，走到木樁前面練（動作、秒數照舊，前面多走一段）；原本不會早起練功的人，蓋了也會偶爾去，只加一點心情
const YD_WALK = 1900, YD_DR = DLYD.dawnRun, ydEarly = h => hx(h, 'C') > .6 || dw(h, 'physical');
{ const e = TEV.find(x => x.k === 'dawnRun'), c0 = e.cond; e.cond = h => c0(h) || (ydHas('gym') && h.house && h.sta > 40 && !busyAway(h) && !atPost(h));
  const f0 = DLY_F0.dawnRun; DLY_F0.dawnRun = function(h){ if (ydEarly(h) || !ydHas('gym')) return f0.apply(this, arguments); adj('mood', 3); ev('good', '早起練功', `${h.name}一早在自己家的練功角揮劍`); };
  const m0 = YD_DR.mkV; YD_DR.mkV = function(T, h){ m0.apply(this, arguments); if (!ydHas('gym') || HOME_B !== 'home') return; T.yd = 1; T.x = YDX.dm - 17; T.t = YDG.t; T.dur += YD_WALK; T.cue += YD_WALK; T.endX = T.x; T.leg = '在練功角揮劍'; };
  const p0 = YD_DR.pose; YD_DR.pose = function(T, p, now){ if (!T.yd) return p0.apply(this, arguments); const q = p - YD_WALK; if (q >= 0) { const w0 = T.wasIn; T.wasIn = false; try { return p0.call(this, T, q, now); } finally { T.wasIn = w0; } }
    const k = flK(p, 0, YD_WALK - 100), dx = (VD.home + 4 - T.x) * (1 - k); flSh(T.x + dx, T.y); return { a:T.wasIn ? flK(p, 0, 400) : 1, dx, opt:{ moving:true, left:false } }; };
  ['draw', 'top'].forEach(n => { const d0 = YD_DR[n]; if (!d0) return; YD_DR[n] = function(T, p, now, h){ if (!T.yd) return d0.apply(this, arguments); const q = p - YD_WALK; if (n === 'top' && q < 0) return; d0.call(this, T, Math.max(0, q), now, h);
    if (n === 'top' && dlyIn(q, 1200, 5800)) { const s = Math.floor((q - 1200) / 650), u = (q - 1200) % 650; if (u > 200 && T.ydHit !== s) { T.ydHit = s; YD_HIT = performance.now(); } flBurst(YDX.dm - 3, YDG.gy - 16, u, 200, s % 4 === 3 ? 12 : 6, ['#f2d488', '#e0b860', '#fff3a0'], s, s % 4 === 3 ? 26 : 16, 380); } }; });   // 每一下木樁晃一晃、掉一點稻草
  const c1 = YD_DR.cam; if (c1) YD_DR.cam = function(el, L){ return L && L.it && L.it.T && L.it.T.yd ? c1.call(this, Math.max(0, el - YD_WALK), L) : c1.apply(this, arguments); }; }
