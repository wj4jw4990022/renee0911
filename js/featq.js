// §K0-1-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · featq.js：新功能不再卡住（什麼時候開哪一樣、一週幾樣、沒輪到的怎麼補，都在這裡；方絢 12/22「照表改，欠的馬上全部補開」、12/25 新手期加快）
//   開著遊戲一週最多跳兩張介紹卡（ui.js featTick）。那週結束還沒開到新東西（離線、被別的事擠掉），最晚那週到了的一樣直接能用、標「新」，第一次打開那一頁才跳它的翻頁介紹，一次講一樣
'use strict';
// ================= §K0-1-1 什麼時候開哪一樣（方絢 12/25 選甲：看資料的頁面分兩批一句一樣帶過，玩法碰到才教；事件順序表在專案資料夾 新手期加快_1225/） =================
// 一週＝遊戲一天，dk() 從 0 算（0＝第 1 個月第 1 週、4＝第 2 個月第 1 週、8＝第 3 個月第 1 週）
// ---------- 數字（方絢 12/25 定） ----------
const FEAT_WN = 2, FEAT_GAP = 6;   // 一週最多開幾樣、兩樣中間隔幾小時（遊戲時間）
const DS_AT = 13;   // 商隊：一直沒介紹過鑽石的人，第 4 個月第 2 週
const DS_G = 5;   // 商隊：介紹過鑽石的下一週就來，最早第 2 個月第 2 週（方絢 12/26「獲得鑽石的時候就應該商隊要來了」，並選「拿到鑽石的下一週就來」）
const DS_BTM = 4;   // §K4-店-換 以物易物：第 5 個月起（方絢 12/29 14:42 定）
const DS_OLD = 5;   // 票券、石頭、加成券：照商隊原本來的第 6 個月起，不跟著提早（少見的一樣跟商隊一起，方絢 12/26）
// 目標（方絢 12/26 選「重要的 10 分，其他 20 分」，一個月約 12 分鐘）：接委託、商店、打造、強化卷軸、照顧在第 1 個月第 3 週教完；其他玩法排到第 2 個月第 3 週
// from＝有教學的人最早哪一週；hit＝碰到了沒；late＝最晚哪一週（沒碰到也開）；need＝要先有什麼
const PC = () => (S.pc = S.pc || {});   // 碰到了沒：{ mk 做過幾件裝備, eq 第一件做好、裝備那頁等著介紹, cl 看過診所卡的那週, bz 出門談過幾次案子, ow 碰過一週打不完的委託 }
const owNow = () => { const h = H(), o = h && h.act === 'mission' && h.mission; return !!(o && ((o.estW || 0) > 1 || (o.d0 != null && dk() > o.d0))); };
const PACE = {
  shop:{ from:1, late:1 }, hero:{ from:2, late:2 }, sch:{ from:2, late:2 }, biz:{ from:3, hit:() => featRow('biz').c(), late:3, need:() => !(typeof t1On === 'function' && t1On()) || featRow('biz').c() /* 第一件委託接過了才教 */ },
  fin:{ from:4, late:4 }, fame:{ from:4, late:4 }, ppl:{ from:4, late:4 }, me:{ from:4, late:4 },
  equip:{ from:0, hit:() => !!PC().eq, late:8 }, ware:{ from:0, hit:() => featRow('ware').c(), late:8 }, craft:{ from:1, hit:() => featRow('craft').c(), late:8 },
  fac:{ from:3, hit:() => featRow('fac').c(), late:9999 },   // 錢夠蓋第一間才開，沒有最晚（方絢 12/25）
  gath:{ from:3, hit:() => gathPay(), late:9999, need:() => gathNeed() },   // §H9-2-1 採集工：付得起才教，沒有最晚；自己先開了的不教（safego.js，方絢 12/26）
  skw:{ from:0, hit:() => (H().job || 0) >= 2 && !skwWait(H()), late:9999, need:() => (H().job || 0) >= 2 && !skwWait(H()) /* §B1-卡-新：先看完「學會新招」，才教用招（記號最久 12 週自己清掉，不會永遠不開） */ && featOn('sch') },   // §D2-本-方 用招的交代：學到第二招才有，沒有最晚
  care:{ from:2, late:2 }, tlk:{ from:4, hit:() => H().lastMeal != null && dk() > H().lastMeal, late:5 },
  comp:{ from:3, late:3 }, otx:{ from:6, hit:owNow /* 正在做的這件一週打不完：排程馬上用得到 */, late:8, need:() => featOn('sch') }, bzx:{ from:5, hit:() => (PC().bz || 0) >= 2, late:6, need:() => featOn('biz') }, smx:{ from:4, late:4, need:() => featOn('craft') && !firstGear() /* 教學帶著做的第一件先做完；一直沒做的第 3 個月直接有 */ },
  mail:{ from:4, late:4, need:() => paceDue('me') /* 跟經紀人同一批；經紀人那頁先開了的，mailbox.js 馬上補開 */ },
  cls:{ from:4, late:4, need:() => featOn('me') || paceDue('me') /* 跟經紀人同一頁講 */ }, why:{ from:8, late:8, need:() => featOn('hero') }, mem:{ from:8, late:8, need:() => featOn('hero') } };
const PACE_A = ['hero', 'sch'], PACE_B = ['fin', 'fame', 'ppl', 'me', 'cls', 'mail'], PACE_Q = ['why', 'mem', 'equip', 'otx'];   // 第一批、第二批；PACE_Q＝第 3 個月起直接有、不跳卡
const PACE_ORD = ['craft', 'care', 'ware', 'fac', 'gath', 'skw', 'otx'];
// 打開那一頁才教的（方絢 12/26「教學卡要跟他接下來要做的事對應」）：不自己跳，也不擋別的；時間到了以後，玩家打開那一頁的那一刻才跳，最晚那週以前佔這週的空位。comp 在「出發前」跳（compFirst）
const PACE_TAP = { smx:'craft', tlk:'tlk', bzx:'biz' };
const paceTut = () => !!(S.tut && S.tut.on && S.tut.m1);
function paceDue(k, w = dk()){ const P = PACE[k], f = featRow(k); if (!P || !f || !H() || (S.featOpen || []).includes(fid(f)) || P.need && !P.need()) return false;
  return w >= P.late || (!paceTut() || w >= P.from) && !!(P.hit && P.hit()); }
// 第二批等月結卡看過（玩家把月結卡關掉的不等；過了第 2 個月第 1 週也不等）
const paceMc = () => S.day !== 1 || wkOf() > 0 || S.mcQuiet || !paceTut() || !(S.tut.mcSeen !== S.day && S.mcData && S.mcData.m === S.day - 1 || S.mcPend != null);
// 這週還有沒有空位：一週 FEAT_WN 個，隔 FEAT_GAP 小時；森林、坑洞、比腕力那些佔了這週（featWk），一般的就讓到下週。診所那張不佔
const slotOk = () => { const L = S.featSl, mine = !!L && L.w === dk(); if (S.featWk === dk() && !mine && S.clinWk !== dk()) return false; return !mine || L.n < FEAT_WN && hourOf() - L.h >= FEAT_GAP; };
function slotTake(){ const L = S.featSl, n = L && L.w === dk() ? L.n : 0; S.featSl = { w:dk(), n:n + 1, h:hourOf() }; S.featWk = S.featDay = dk(); popMark(); }
// 接著前一件講的（做好第一件裝備 → 裝備頁、診所卡 → 照顧頁），不佔空位
const paceFree = x => x[0] === 'equip' || x[0] === 'care' && PC().cl === dk();
// 案件簿、對手、強化：不在上面那張表，照原本的條件
const featCan = (f, D) => { const k = f.k[0]; if (PACE[k] || (S.featOpen || []).includes(fid(f)) || k === 'up' && (S.gen || 1) > 1 /* 第二代起強化本來就開著，不跳卡 */ || k === 'rv' && !zgAll() /* §K0-3：對手動向排在森林開了以後（zoneguide.js） */) return false; return rankOf() >= f.r || D >= f.m || !!(f.c && f.c()); };
// 照顧：那一週先等他累了、受傷了，或回到村子（馬上照顧得到）；下午 5 點還沒有就不等了
const careWait = w => { const h = H(); return w === dk() && w === PACE.care.late && hourOf() < 17 && !(heroMap(h) === 'vil' || h.sta < 45 || h.hp < .5 || h.health < 70); };
const featRest = D => FEAT.find(f => featCan(f, D)) || null;
// 現在輪到誰：[一樣] 或 [一批]；沒有就 null。先後：第 4 週業務 → 接著講的（裝備、照顧） → 商店 → 兩批帶過 → 業務 → 其他照 PACE_ORD
function paceNext(w = dk()){ const one = k => paceDue(k, w) ? [k] : null; if (w === 3 && one('biz')) return ['biz']; if (w === dk() && dsFirst()) return null;   /* 商隊第一次該來的那一週：先讓它（dayshop.js） */
  if (w === 3 && w === dk() && paceTut() && featOn('biz') && paceDue('comp') && hourOf() < 20) return null;   // 第 4 週教完業務：第二個空位留給談回來那件的「出發前」（建議戰力），晚上 8 點還沒用到才放給別的
 
  for (const k of ['equip', 'care']) if (one(k) && paceFree([k]) && !(PACE_Q.includes(k) && w >= PACE[k].late)) return [k];   // 接著前一件講的，排在別的前面
  if (one('shop')) return ['shop'];
  const L = [...PACE_A, ...PACE_B].filter(k => paceDue(k, w)); if (L.length) { if (w >= 4 && !paceMc()) return null; return L; }
  for (const k of ['biz', ...PACE_ORD]) if (one(k) && !(PACE_Q.includes(k) && w >= PACE[k].late) && !(k === 'care' && careWait(w))) return [k];
  const f = featRest(Math.floor(w / WK)); return f ? [f.k[0]] : null; }
const featNext = () => paceNext();   // 還有沒有東西在等（商隊那隊會讓：dayshop.js）
// 記成開了；fr＝不佔空位
function featDone(ks, fr){ const o = S.featOpen = S.featOpen || []; ks.forEach(k => { const f = featRow(k); if (f && !o.includes(fid(f))) o.push(fid(f)); }); if (ks.includes('fac')) PC().fcW = dk(); if (fr) { S.featDay = dk(); popMark(); } else slotTake(); }
function paceCard(x){ if (x[0] === 'equip' && x.length < 2 && shFull() && featOn('shop')) { popMark(); if (sheetT) closeSheet(); const f = featRow('equip');   // 第一件做好：裝備和強化卷軸一起講，馬上用得到（不佔空位）
    flipCard(IC(MB.equip.ic, 5), f.t, [[IC(MB.equip.ic, 5), f.t, f.pg[0]], [matImgTag('s0', 80), '強化卷軸', '做好的裝備還能變強。在「商店」買強化卷軸，再到「打造」貼上去。']], () => { GS_HOLD = performance.now(); /* 接著帶去看卷軸：鑽石那張這次先不跳，下次點開再講 */ featDone(x, 1); ev('good', '新功能', '選單開了新功能：裝備。商店多了強化卷軸'); if (typeof t1Gap === 'function') t1Gap(); if (typeof tutDraw === 'function') tutDraw(); renderAll(); save(); }, scrShop); return; }
  if (x.length < 2) { featCard(featRow(x[0]), paceFree(x)); return; }
  // 幾樣一起帶過：一頁一句一樣，每頁換自己的圖和名字；收支和名聲都在事務所，合成一句
  popMark(); if (sheetT) closeSheet(); const pg = [], both = x.includes('fin') && x.includes('fame'); if (x.includes('fin')) x = [...x.filter(k => k !== 'fin' && k !== 'fame'), ...x.filter(k => k === 'fin' || k === 'fame')];   // 事務所放最後一頁，按「去看看」就打開收支
 
  x.forEach(k => { const f = featRow(k); if (both && k === 'fame' || k === 'cls' && x.includes('me')) return; pg.push(k === 'me' && x.includes('cls') ? [IC(MB.me.ic, 5), f.t, '你自己的資料看這裡，去上課也在這裡。'] : both && k === 'fin' ? [IC('事務所', 5), '事務所', '賺多少、花多少、名聲多高，看這裡。'] : [IC(f.ic || MB[k].ic, 5), f.t, f.pg1 || f.pg[0]]); });
  flipCard(pg[0][0], pg[0][1], pg, () => { featDone(x); ev('good', '新功能', `選單開了新功能：${pg.map(p => p[1]).join('、')}${x.includes('me') && x.includes('cls') ? '、上課' : ''}`); if (typeof t1Gap === 'function') t1Gap(); if (typeof tutDraw === 'function') tutDraw(); renderAll(); save(); }, x.includes('fin') ? () => openSheet('office', 'money') : x.includes('sch') ? () => mbOpen('sch') : null); }
// 商店的強化卷軸、倉庫素材的「丟棄」：做好第一件裝備才有（免得先把打造要的素材丟掉、買了卷軸沒地方貼）；第 3 個月起打造開了就有
const shFull = () => !S.featNew || (S.gen || 1) > 1 || !!S.shFull || S.day >= 2 && featOn('craft');
// 教學帶著做的第一件，保證優良以上，做好就貼得了卷軸（方絢 12/25）；只有這一件；機率表 craftRow 也照這個寫
const firstGear = () => paceTut() && (S.gen || 1) === 1 && S.day < 2 && !tutHas('d', 8) && !PC().mk;
{ const m0 = smithMake; smithMake = function(h){ const sum = () => S.gold + Object.values(S.mat || {}).reduce((a, v) => a + v, 0), b = sum(); m0(h); if (sum() === b) return; const p = PC(); p.mk = (p.mk || 0) + 1; S.shFull = 1; if (S.featNew && !featOn('equip')) { p.eq = 1; if (typeof t1Gap === 'function') t1Gap(); } save(); }; }
{ const g0 = bizGo; bizGo = function(){ const w = !!S.agOut, r = g0.apply(this, arguments); if (!w && S.agOut && S.agOut.k !== 'class') PC().bz = (PC().bz || 0) + 1; return r; }; }

// ================= §K0-1-3 沒輪到的直接開、標「新」 =================
// S.featNw：[直接開了、還沒介紹的]（數字＝FEAT 的號碼、'z:case' 這種＝森林那條）；S.featOff：這次離線直接開了幾樣（回來的小卡寫一行）；S.featHd：剛補開、剛離線回來的那週，不再跳一般的介紹卡；S.featQ：舊存檔補開過了（2＝照新的先後補過）
// 在哪一頁介紹（MB 的按鈕）；tlk 在他的互動選單。FNW_SB＝要到那顆按鈕裡的哪幾頁才介紹（沒列的＝打開按鈕就介紹）
const FNW_AT = { cls:'me', rv:'office', fin:'office', fame:'office', fac:'office', mem:'hero', comp:'q', smx:'craft', bzx:'biz', otx:'sch', skw:'sch', why:'hero', up:'craft' }, FNW_Z = { case:'q', camp:'hero', safe:'office', rv:'office', mer:'biz' };
const FNW_SB = { fin:['money'], fame:['fame', 'comp'], fac:['fac9', 'asst'], rv:['comp'], safe:['asst'], mem:['album', 'promise', 'mem'], why:['state'], camp:['state'] };
// 原本要帶你去按、沒有翻頁介紹的三樣
const FNW_PG = { craft:['可以請鐵匠打一件裝備了。', '材料要他打怪帶回來。原料夠的話，打造時會順手加工。'], biz:['你也可以自己出門，去公會找人聊聊。', '案子是聊出來的。聊著聊著，就會聽到誰需要幫忙。'], fac:['事務所可以蓋房間，讓事務所變強。', '錢夠了就能蓋。'] };
const FNW_OFF = 3;   // 一次離線最多直接開幾樣
const fnwL = () => (S && S.featNw) || [];
const fnwKy = x => typeof x === 'string' ? x.slice(2) : (FEAT.find(f => fid(f) === x) || { k:[''] }).k[0];
const fnwK = x => typeof x === 'string' ? FNW_Z[x.slice(2)] : FNW_AT[fnwKy(x)] || fnwKy(x);
const fnwAt = k => fnwL().some(x => fnwK(x) === k), fnwAny = () => fnwL().some(x => fnwK(x) !== 'tlk');   // 互動不在選單裡，不亮選單的「新」
const fnwPg = (t, s) => { const m = mbFind(t, s); return fnwL().some(x => fnwK(x) === m && (FNW_SB[fnwKy(x)] || []).includes(s)); };   // 這一頁有還沒介紹的：分頁上也標「新」
const fnwTx = () => fnwAny() ? '選單有新東西' : '「互動」有新東西';

// 直接打開一樣
const fnwAdd = x => { (S.featNw = S.featNw || []).push(x); if (offline) S.featOff = (S.featOff || 0) + 1; };
function featQuiet(f){ const o = S.featOpen = S.featOpen || [], id = fid(f); if (o.includes(id)) return; o.push(id); fnwAdd(id); }
function zgQuiet(k, D){ const Z = zg(), L = ZG_L[k]; Z.o[k] = 1; Z.last = D; if (L.go) L.go(); fnwAdd('z:' + k); }
const PACE_ALL = ['shop', ...PACE_A, ...PACE_B, 'biz', 'equip', 'craft', 'care', 'ware', 'fac', 'comp', 'smx', 'tlk', 'bzx', 'otx', 'skw', 'why', 'mem'];

// 舊存檔補開：照新的先後，最晚那週已經過了的一次全開（整局一次）；案件簿聽到傳聞就算
const FEAT_BY = { up:36, rv:40, book:0 };
function featFix(){ if (S.featQ === 2) return 0; const was = S.featQ; S.featQ = 2; featMig(); if (S.day < 2) return 0; const n0 = fnwL().length;
  for (let i = 0; i < 2; i++) PACE_ALL.forEach(k => { if (PACE[k].late < dk() && paceDue(k)) featQuiet(featRow(k)); });   // 兩輪：有的要等別樣先開
  if (!was) { FEAT.forEach(f => { if (FEAT_BY[f.k[0]] < dk() && featCan(f, S.day)) featQuiet(f); });
    if (!S.dun || S.dun.o == null /* 坑洞還沒塌出來：森林那條先補 */ || dunMonOk()) for (let i = 0; i < 8; i++) { const k = zgNext(S.day - 1); if (!k) break; const Z = zg(); zgQuiet(k, (Z.last ?? Z.hut ?? Z.m1 + 1) + 1); } }
  return fnwL().length - n0; }

// 換週那一刻（main.js）：p＝剛過完的那一週
function featWeek(p){ if (!S || !H()) return; const D = Math.floor(p / WK), w = p % WK; if (S.featNew ? featFix() : false) return; if (D < 2) return;   // 前兩個月照教學走
  if (offline && (S.featOff || 0) >= FNW_OFF) return;   // 一次離線最多補幾樣，其他回來再照順序跳卡
  const L = S.featSl, got = !!L && L.w === p || S.featWk === p && S.clinWk !== p;   // 這週開過新東西了（診所那張不算）
  const k = w === 3 && dunMonOk(D) /* 照剛過完的那個月算 */ ? zgNext(D) : null; if (k) { zgQuiet(k, D); return; } if (!S.featNew) return;   // 第二代起一般的功能本來就全開，只有森林那條要排   // 森林那條：月底還沒開到，一定往前一樣
  if (got || g5().arm === p) return;   // 這週比過腕力，不再加新東西
  const x = PACE_ALL.find(q => PACE[q].late <= p && paceDue(q, p)), f = x ? featRow(x) : featRest(D);   // 只補最晚那週到了的
  if (f) featQuiet(f); }

// ================= 打開那一頁才教（PACE_TAP、出發前）=================
// 過了最晚那週（tapLate，方絢 12/26「1年3月 還沒看到」）：不看空位、不等隔 2 小時、不讓別的卡，打開那一頁就跳；只等畫面上正在講的那一件（tapBusy），講完、頁面還開著就接著跳。第 3 個月起還沒開的直接有（fnwTick）
const TAP_ALL = ['comp', ...Object.keys(PACE_TAP)];
const tapLate = k => paceDue(k) && dk() > PACE[k].late;
const tapBusy = near => !!(S.q || typeof DR !== 'undefined' && DR || S.tut && S.tut.on && (S.tut.fk || S.tut.line) || tutCur && !(tutCur.n >= 4 && tutCur.n <= 5) /* 談案子那兩步會一直掛著，不等 */ || !near && (popBusy() || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')));
// near＝接在談完條件後面的出發前：不等「前一樣隔 2 小時」，只看這週的空位
const tapOk = (k, near) => !!S.featNew && !offline && !OFFP && tapLate(k) ? !tapBusy(near) : !!S.featNew && !offline && !OFFP && paceDue(k) && slotOk() && S.featHd !== dk() && !(S.day >= 2 && S.featQ !== 2) && !dsFirst() && !g5ArmWk() && !(typeof zgHold === 'function' && zgHold())
  && !(S.tut && S.tut.on && (S.tut.fk || S.tut.line || S.tut.m1 && !S.tut.wh && S.day >= 2 && S.day <= 3)) && !(tutCur && !(near && tutCur.n !== 3)) && !S.q && !(typeof DR !== 'undefined' && DR) && (near || !S.bq && !popBusy() && t1Free() && !document.querySelector('#mission.on'));
function tapCard(k, then){ const f = featRow(k), id = fid(f), nw = fnwL().includes(id), fr = tapLate(k) /* 過了最晚那週補教的不佔空位 */, biz4 = !!tutCur && tutCur.n >= 4 && tutCur.n <= 5; popMark();
  flipCard(IC(f.ic || (MB[k] || MB[FEAT_GO[k]]).ic, 5), f.t, f.pg, () => { if (nw) S.featNw = fnwL().filter(y => y !== id); else { featDone([k], fr); ev('good', '新功能', `新功能：${f.t}`); } if (biz4) tutDraw(); /* 正帶著談案子：黃框接著帶 */ else t1Gap(); menuBadge(); if (sheetT) renderSheet(); then(); save(); }); }
// 出發前：第一次打開一件要打的委託，先講建議戰力、找人一起去，看完接著打開同一件（sim.js openMission 先問這裡）
function compFirst(o){ if (!o || !canFightComp(o) || offline || !(fnwL().includes(19) || tapOk('comp', 1))) return false; tapCard('comp', () => openMission(o)); return true; }

// ================= 第一次打開那一頁：跳它的介紹 =================
let FNW_IN = null;   // 這次打開的頁已經介紹過了（一次只講一樣；換頁或關掉再開才講下一樣）
function fnwTick(){ if (!S || !S.featNew && !fnwL().length || offline || OFFP || !H() || S.needPick) return;
  if (S.featNew && S.featQ !== 2 && performance.now() > 6000) { if (featFix()) { S.featHd = dk(); ev('good', '新功能', `${fnwTx()}，標「新」的就是`); menuBadge(); save(); } }
  if (S.featNew && !PC().ow && owNow()) PC().ow = 1;
  if (S.featNew && S.day >= 2 && performance.now() > 6000 && !document.querySelector('#mission.on')) { const q = [...PACE_Q, ...TAP_ALL].filter(k => paceDue(k) && dk() >= PACE[k].late); if (q.length) { q.forEach(k => featQuiet(featRow(k))); menuBadge(); save(); } }   // 第 3 個月起：心情原因、回憶、還沒做過裝備的人的「裝備」，還有打開才教的四樣，直接有，標「新」、打開才講
  const at = $('tmenu') ? 'tlk' : sheetT && sheetT !== 'menu' ? mbK : null, sb = at && at !== 'tlk' ? sub[sheetT] || (SUBS[sheetT] ? SUBS[sheetT][0][0] : '') : '', pgk = at + '/' + sb; if (!at) { FNW_IN = null; return; } if (at === FNW_IN || pgk === FNW_IN) return;
  if (S.otxCard && fnwL().includes(23)) S.featNw = fnwL().filter(x => x !== 23);   // 加班已經用別的卡介紹過
  const x = fnwL().find(y => y !== 19 /* 出發前那樣在「出發前」講（compFirst） */ && fnwK(y) === at && (!FNW_SB[fnwKy(y)] || FNW_SB[fnwKy(y)].includes(sb))); if (x == null) { if (Object.keys(PACE_TAP).some(k => PACE_TAP[k] === at && (tapLate(k) ? tapBusy() : paceDue(k) && popBusy()))) return;   /* 剛關掉別的：隔 6 秒再看一次 */ FNW_IN = pgk; const t = Object.keys(PACE_TAP).find(k => PACE_TAP[k] === at && tapOk(k)); if (t) { if (at === 'tlk') closeTalkMenu(); tapCard(t, () => { if (at === 'tlk') { FNW_IN = pgk; openTalkMenu(); } }); } return; }
  if (tutCur && (tutCur.n === 8 || tutCur.n === 10)) return;   // 正帶著做第一件裝備、帶著去倉庫給他穿：做完再介紹
  if (S.tut && S.tut.on && (S.tut.fk || S.tut.line)) return;   // 教學正在講話、黃框還在：講完再介紹
  if (S.q || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) return;   // 有小卡、問題先等
  FNW_IN = pgk; const z = typeof x === 'string' ? ZG_L[x.slice(2)] : null, f = z || FEAT.find(y => fid(y) === x), k = z ? '' : f.k[0], pg = z ? z.pg() : k === 'craft' && typeof t1Gift === 'function' && t1Gift() ? STEP_PG.craft.slice(0, 2) : f.pg || FNW_PG[k]; if (at === 'tlk') closeTalkMenu();
  popMark(); flipCard(z ? IC(z.ic, 5) : IC(f.ic || (MB[k] || MB[FEAT_GO[k]]).ic, 5), f.t, pg, () => { S.featNw = fnwL().filter(y => y !== x); if (k === 'otx') S.otxCard = 1; if (at === 'tlk') openTalkMenu(); menuBadge(); if (sheetT) renderSheet(); save(); }); }
setInterval(() => { try { fnwTick(); } catch (e) { console.error(e); } }, 150);
{ const o0 = openSheet; openSheet = function(){ const r = o0.apply(this, arguments); setTimeout(() => { try { fnwTick(); } catch (e) { console.error(e); } }, 0); return r; }; }   // 同一下還會開別的小卡的（例：裝備空格直接打造），等那張關掉再講
