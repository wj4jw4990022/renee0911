// §F3-洞　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dungeon.js：草原坑洞（方絢 12/22「可以」；事件順序表在專案資料夾 建議和點子/副本和套裝_討論紀錄.md 有連結）
//   要調的數字、每天送的券、金錢和經驗副本的算法都在 duntix.js（DUN_NUM）
//   打贏草原守門、森林的路打開的演出一演完 → 他走到旁邊、草原地震、塌出坑洞（方絢 12/29「不用等」）→ 小卡排進行程 → 輪到那週他自己下去（三關，你在洞口喊話）→ 帶回村子鑑定，湊守田人套
//   這裡管規則和存檔；整頁的演出在 dunplay.js，圖在 dunart.js
'use strict';
// ================= 好調的數字 =================
const DUN_CMAX = 5;   // 副本掉的套裝最高到哪個顏色（ICOL：0 普通 1 優良綠 2 精英藍 3 英雄紫 4 傳說金 5 神話紅）。方絢 12/22「可以，但先記起來 我之後可能改」：遠古、深淵只有打造做得出來。要改就改這一個數字
const DUN_N = ['普通', '困難', '惡夢'];
const DUN_COL = [[0, .85, .15, 0, 0, 0], [0, 0, .85, .15, 0, 0], [0, 0, 0, .8, .18, .02]];   // 頭目掉的顏色機率，照上面的順序
const DUN_SHP = [[.1, .2], [.2, .3], [.3, .4]];   // 第 1、2 關撿到碎片的機率
const DUN_SH = 3;   // 幾個碎片換一件
const dunNum = k => k === 3 ? DUN_NUM.setW : DUN_NUM.set, DUN_PART = DUN_NUM.part;   // 一趟的金幣、經驗；三關各給幾成（數字在 duntix.js）
const dunD = (d, k = 0) => d ? dunNum(k).need[d] : gateD(setZ(k));   // 套裝副本的建議戰力：普通＝那一區的守門那麼強
const DUN_X = 1694, DUN_Y = 126;   // 洞在草原地圖上的位置

// S.dun＝{ o:地震的週、om:月、st:0 卡還沒跳／1 黃框帶路／2 講完, ld:帶路開始的週, led:帶路結束的週, tk:打贏草原守門、開始等地震的週, wn:在線上打贏草原守門的那一週（當天接著演）, nx:最早哪週地震, hk:他留在村裡談森林的週數{w,n}, th:沒演到、專程去草原看的週數{w,n}（12/29 以前的 hd 不用了）,
//   best:打贏過最難的（-1 沒有）, sh:碎片, last:上次下洞的週, go:這週正要去, gk:去的是哪個副本（0 草原的坑洞 1 金錢 2 經驗 3 森林的樹洞；樹洞自己的進度在 wd，dunwood.js）, gsp:答應用特殊票券, m1:第一次下洞回來的月, rw:撤退後休息的週, bags:[還沒鑑定的幾件], mk:剛拼好還沒收的那件,
//   w1:第一次下洞的週, bk:撤退 1／打贏 2，還沒按「回去」,
//   t:今天的票、sp:特殊票券、op:{ 1、2:哪個月開的 }、gw:金錢副本贏了幾次、xw:經驗副本贏了幾次（只看級數，12/29 以前的 gz、hz 讀檔時換算掉，lv1＝換算過了；lv2＝12/31 級距拉大時歸零過了、lv2n＝歸零的那一句還沒說、lv2g＝那時取消的一趟要還的金錢鏢）、sw:掃蕩的紀錄、tp、pt:追趕上一代用的、xk:他知道第三個是經驗副本了（12/26 以前是材料副本，留在存檔的 mb、mt 不用了）、kl:{ k, d } 新副本的黃框（都在 duntix.js）、ow:哪個月提醒過欠薪
//   run:{ k:哪個副本, P:建議戰力, a、w:金錢副本這趟的金額、第幾次, 經驗副本也一樣，a 是還沒乘加成的、xg:真的拿到的經驗、l0:下去時幾級, d:難度, r:第幾關, hp、pots:這關開始時, rs:血和藥水已經還他了, m:[第 1、2 關的怪], sh:[第 1、2 關有沒有碎片], it:頭目會掉的那件, g、s:撿到的金幣和碎片 }, seen:{ dodge、go:喊過了, sf:撿過碎片, dup:教過拆, sh3:碎片夠了的卡 }, s3:碎片第一次夠的週, sl:帶去套裝櫃的週 }
//   只記遊戲裡的週和月，不記畫面時間。下一代：洞、碎片、倉庫裡沒穿過的套裝件、打贏過的難度都留著
const dun = () => S.dun || (S.dun = { best:-1, sh:0, seen:{}, lv1:1, lv2:1 });
const dunOn = () => !!DUN_AD.on /* 播廣告 */ || typeof DGN !== 'undefined' && !!DGN.on || typeof STP !== 'undefined' && !!STP.on || typeof TVG !== 'undefined' && !!TVG.on /* §I2-10 酒館小遊戲 */;   // §故-2-3-演：故事線的整頁演出也一樣，時鐘停住、問題先等
const dunQ = k => (S.queue || []).find(x => x.kind === 'dun' && (k == null || (x.dn || 0) === k)), dunQ1 = k => !!dunQ(k);
const dunGoK = k => { const D = S.dun; return !!D && D.go === dk() && ((D.run ? D.run.k : D.gk) || 0) === k; };   // 他今天要去的就是這一個（今天去別的副本，這個照樣能排下週）
const dunLeadOk = k => zgLead() && S.queue.length < Q_MAX && !dunQ(k) && !dunGoK(k) && !S.dun.run && dtkOk(k);   // 黃框要帶他按「排進排程」：那顆按得下去才帶（方絢 12/27「首次打開 但按不了」）
const dunBags = () => { const D = dun(); if (!D.bags) D.bags = []; if (D.bag) { D.bags.push(D.bag); delete D.bag; } /* v23.41 以前只記一件 */ return D.bags; };
const dunOpened = () => !!(S && S.dun && S.dun.o != null);

// ================= 地震：打贏草原守門、森林的路打開演完就來（方絢 12/29「森林的道路一打開之後，接著就演那個套裝副本也跟著打開，不用等」） =================
// 排程裡有緊急的、這個月底到期的：照樣先去
const dunUrg = () => S.queue.some(x => qUrg(x) || x.until === S.day && wkOf() >= 2);
const dunCnt = K => { if (K.w === dk()) return K.n <= 2; if (K.n >= 2 && dk() - K.w < 4) return false; K.n = K.n >= 2 ? 1 : K.n + 1; K.w = dk(); return true; };   // 最多連兩週，之後隔四週再算
// 打贏的下一週他先不接別的事，留在村裡等著跟你談森林（最多兩週；緊急的、這個月底到期的照樣去）。跟洞開了沒無關
function dunHold(){ if (!S || offline || !gateWon(0)) return false; const Z = zg(), B = Z.big; if (Z.all || !B || B.z !== 1 || B.d >= dk() || B.t != null || dunUrg()) return false; const D = dun(); return dunCnt(D.hk = D.hk || { w:dk(), n:1 }); }
// 森林入口那張卡還沒跳：先讓它，坑洞下一週（一次只講一件事；最多讓三週）
const dunFirst = () => { const Z = zg(), B = Z.big; return !Z.all && !!Z.f && Z.f.st === 0 && !!B && B.z === 1 && B.d < dk() && dk() - B.d <= 3; };
// 打贏的下一週他留在村裡，早上就能走進事務所談（出門打怪要傍晚才回來，森林入口那張卡就得再等一週）
function dunTalk(h){ const Z = S.zg, B = Z && Z.big; if (offline || !gateWon(0) || !B || B.z !== 1 || B.d >= dk() || B.t != null || !dunHold()) return false; if (!(h.bedDays > 0)) say('今天先不出門，我有事想跟你說。'); return true; }
const DUN_AWAY = ['mission', 'visit', 'bed', 'gone', 'private', 'camp', 'post', 'dying', 'dead', 'retired', 'left'];
const dunDay = h => !DUN_AWAY.includes(h.act) && !(h.bedDays > 0) && !(h.goneDays > 0) && !h.campOut && !h.offMis && h.gateGo == null && !(h.target && (h.target.gate || h.target.elite)) && !EL_DOWN && !(typeof GWIN !== 'undefined' && GWIN) && !S.agOut && !(h.date && h.date.day === dk());
// §A2-5-1：荒地開了的存檔，先等商會的人問完分部、搬完、開張那週過了才地震（一次只開一個新東西）；人在王都那天也不震（畫面演的是草原）
const dunCb = h => { if (typeof cbFar !== 'function' || !zoneOpen(2)) return false; const c = S.cb; return !c || c.a === dk() || c.st === 'yes' || c.on === dk() || cbOpen() && cbFar(h); };
// 有分部的話，等地震那週他人在村子就改去草原打怪，不然天天在王都、永遠震不到（branch.js startHunt）
const dunNearWk = h => { const D = S.dun; return !!D && !tripHold() /* §F3-洞-先問 */ && D.tk !== dk() && dunSoon(h) && S.gateCh == null && cbOpen() && !cbFar(h); };
// 他去草原看怪聲的那個白天、坑洞的卡還沒跳、他在洞口等你：照 ×1 跑（×10 時早上到傍晚只有四秒，會錯過）
function dunLive(){ if (offline || !S || !gateWon(0)) return false; const D = S.dun, h = H(), hr = hourOf(); if (!D || !h) return false; if (D.o == null) return tripOn() || D.tk != null && (dunWinGo(h) || hr < 17 && D.sk === dk() && h.act === 'hunt' && dunSoon(h) && dunDay(h)); return D.st === 0 && hr < 21 || tripOn() /* §F3-洞-先問 */ || D.am === dk() && hr >= 7 && hr < dunAmT() || hr >= 7 && hr < 21 && vgoOn(h) /* 他走過去看、站著等你 */ || D.go === dk() && (isRf(D.gk) ? rfNear(h) : dunNear(h)) || wdLive(h); }
// ---------- 地震在哪裡、什麼時候演（方絢 12/26「勇者在家深蹲 突然就開草原副本動畫」）：時間到了只先記著，等他人走到草原、手上沒事才演 ----------
const DUN_QX = DUN_X - 40;   // 他站在會塌的地方左邊
const dunAtQ = h => Math.abs(h.x - DUN_QX) <= 8 && layY(h.y) === 0;   // 左右對了、人也站在第 1 層的路上才算走到（守門在第 4 層，剛好在正下方不算）
// 這週可以震（只看時間和有沒有撞到別的新東西，不看他在哪）
function dunSoon(h){ const D = S.dun, B = zg().big, w = !!D && D.wn === dk() /* 在線上打贏的那天：接著演 */; return !offline && !!D && D.o == null && D.tk != null && dk() >= (D.nx ?? 0) && S.featHd !== dk() /* 這週剛補開一批 */ && !dunCb(h) && (w || !(B && B.d === dk()) && S.featWk !== dk()) && !dunFirst(); }
// 打贏草原守門那天：慶祝、森林的路打開都演完，他接著走去看那塊地（等你等到晚上 8 點；你出門跑業務、他晚上有約、有委託就不去，隔天起補演）。
//   收工（wild.js gateHomeTick、main.js）、走過去（dunStep）、喊你（dunTick）、時鐘（dunLive）都看這一個
function dunWinGo(h){ const D = S && S.dun; return !!D && !!h && !offline && D.o == null && D.wn === dk() && D.sk === dk() && D.sx !== dk() && h.act === 'hunt' && h.zone === 0 && hourOf() < 20 && !S.agOut && !h.mission && dunSoon(h) && (!!GWIN || dunDay(h)); }
// 他去看、洞剛塌下去介紹卡和黃框還沒走完：先不收工回村（最晚到 9 點）
const dunWinWait = h => { const D = S && S.dun; return dunWinGo(h) || !!D && !offline && D.wn === dk() && D.o === dk() && D.st < 2 && hourOf() < 21; };
const dunWinDay = () => { const D = S && S.dun; return !!D && !offline && D.wn === dk() && D.o === dk() && hourOf() < 21; };   // 開完洞才收工：過了傍晚也照樣說「回村子慶功」
{ const w0 = gateWin; gateWin = function(h, T){ const r = w0.apply(this, arguments); if (T.z === 0 && !offline) { const D = dun(); if (D.o == null) { D.tk = D.sk = D.wn = dk(); D.sc = D.sa = D.sx = D.sn = D.nx = null; } } return r; }; }
// 打贏那天沒演到的（離線、關掉遊戲、你沒空、舊存檔）：早上出門前（sim.js dayStart）他自己去草原看看，不用等一週；或你在待辦按了「叫他去看看」
//   專程去最多連兩週、之後隔四週（不然天天沒演成，排程永遠做不了）；月初、該休息、特訓、有約、排了守門那週不專程去
function dunTrip(h){ const D = S.dun; if (!dunSoon(h) || dunUrg() || !dunDay(h) || !inVil(h) || cbOpen() && cbFar(h) || h.sta < 35 || h.hp < .5 || famGrief(h) || h.visit > 0 || D.wn === dk() /* 打贏那天先回村了：隔天起才補演，不再叫回草原 */ || D.sk === dk() || D.sx === dk() /* 這週去過了 */) return false;
  if (!D.ask && (wkOf() === 0 || S.queue.some(x => x.kind === 'gate' && qCan(x)) || cnBusy() || twLock() || (D.rw ?? -1) >= dk() || S.queue.some(x => x.kind === 'rest' && x.wk === dk()) || D.tf !== dk() && !dunCnt(D.th = D.th || { w:dk(), n:1 }))) return false; D.tf = dk();   /* tf：這週算過一次了 */ const g = S.gateCh; S.gateCh = null; startHunt(0); S.gateCh = g ?? null; if (h.act !== 'hunt' || h.zone !== 0) return false;
  D.sk = dk(); tripPut(); D.sa = null; D.sc = h.cell; h.cell = 0; h.gathering = false; h.gateGo = null; h.gateDk = dk(); h.tx = DUN_QX; h.ty = 148; say(S.queue.length ? `草原那邊有怪聲，我先去看看。${D.pp ? `「${D.pp.n}」改下週。` : ''}` : '草原那邊有怪聲，我去看看。'); save(); return true; }
// 塌下去那一刻就記好：演到一半離開，回來不重演，直接看卡
function dunBroke(){ const D = dun(), h = H(); if (D.o != null) return; D.o = dk(); D.om = S.day; D.st = 0; D.ask = 0; S.featWk = dk(); if (D.sc != null && D.wn !== dk() /* 打贏那天演完就回村，不回去打怪 */ && h.act === 'hunt' && h.zone === 0) h.cell = D.sc; D.sc = null; ev('warn', '草原', '草原一陣劇烈震動，塌出一個坑洞'); tripLog('草原的怪聲'); try { logLife('草原塌出一個坑洞，下面有風吹上來'); } catch (e) {} save(); }
let DUN_QT = 0;   // 他喊你的那一刻
function dunQuake(){ DGN.open('quake', () => { dunBroke(); setTimeout(() => { try { if (zgClear()) dunCard(); } catch (e) { console.error(e); } }, 500); }); }
const zgClear = () => !document.querySelector('#mission.on, #thea, #evp.on, #end.on, #dying.on') && !S.q && !(typeof DR !== 'undefined' && DR);
// 一次一件：其他新功能卡看這個（zoneguide.js zgHold、zgWait、zgMonth）
const dunWant = () => dunWant0() || rfLate() === 1;   // 裂縫等超過一週：別的新東西先讓它三週
const dunWant0 = () => { if (!S || !gateWon(0) || zg().all) return false; const D = S.dun || {}; return D.o == null ? D.tk != null && dk() - D.tk < 3 : D.st < 2 && dk() - D.o < 2; };
const dunWk0 = () => { const D = S.dun; return !!D && (D.o === dk() || D.w1 === dk() || D.m1 == null && D.gk !== 3 && (D.go === dk() || D.last === dk()) || wdWk()); };   // 只算地震那週、第一次下洞那週；以後每週下洞不擋別的
const dunWk = () => dunWk0() || !!S.dun && (S.dun.sk === dk() || !!S.dun.wd && S.dun.wd.sk === dk());   // sk：他今天正要去看怪聲（草原的地震、裂縫），這週的新東西先留給它
// 小屋的案子那些：第一次下洞回來的下個月再繼續；一直不排，最多等兩個月
const dunMonOk = (mo = S.day) => { const D = S.dun || {}; return D.o == null ? D.tk != null && dk() - D.tk >= 3 : D.m1 != null ? mo > D.m1 : mo - D.om >= 2; };
// 不夠強時帶去強化的黃框：等副本排好（或黃框收掉）的下一週才出
const dunUpWait = () => { const D = S.dun || {}; return D.o == null ? !(D.tk != null && dk() - D.tk >= 3) : !(D.st === 2 && dk() > (D.led ?? D.o)); };

// ================= 卡、黃框、洞口的小卡 =================
function dunImg(z = 1){ const c = document.createElement('canvas'); c.width = 60; c.height = 34; const g = c.getContext('2d'); g.translate(30 - DUN_X, 22 - DUN_Y); dunHole(g); return `<img src="${c.toDataURL()}" width="${60 * z}" height="${34 * z}" alt="坑洞" draggable="false" style="image-rendering:pixelated">`; }
const dunTut = () => !S.tut || !!S.tut.on;   // 關掉教學：介紹卡和黃框都不出現，規則在小卡的問號（方絢 12/24）
function dunCard(){ const D = dun(); if (D.o == null || D.st !== 0) return; if (!dunTut()) { D.st = 2; D.ld = D.led = dk(); QK_NEW = 1; save(); return; }
  zgCard('坑洞', '草原的坑洞', ['裡面有怪，最深的地方有一隻頭目。打贏牠，會拿到套裝。', `每天上線送 ${DUN_NUM.free} 張副本入場券，打一次用 1 張。\n先排進行程，他準備好再去。`],
  () => { D.st = dunLeadOk(0) ? 1 : 2; D.ld = D.led = dk(); QK_NEW = 1; if (D.st === 1) dunLook(); }); }
// §F3-洞-2、§F3-洞-3 金錢、經驗副本打開：介紹卡 → 黃框帶他點右上的副本快捷
const DUN_CD = [0, ['金蟾', '異空裂縫', () => ['裂縫後面是一條淹水的地下水道，\n一隻貪吃金蟾把金幣都吞進肚子裡。', `打贏牠，金幣全部給事務所。打贏越多次，拿得越多。\n這裡用${DUN_TNM[1]}，每天送 ${DUN_NUM.free} 張。`]], ['蝸牛', '裂縫變大了', () => ['裂縫後面多了一座浮在半空的舊礦坑，\n一隻大蝸牛把記憶晶石都背在殼上。', `晶石裡是以前勇者的經驗。打贏牠，${H().name}會多很多經驗。\n這裡用${DUN_TNM[2]}，每天送 ${DUN_NUM.free} 張。`]]];
function dunNewK(k){ const D = dun(), go = () => { (D.op = D.op || {})[k] = S.day; if (k === 2) D.xk = 1; rfS().cd = 0; QK_NEW = 1; if (V.look && V.look.rf) { V.look = null; cam.snap = 1; scnFade(); } }; if (!dunTut()) { S.featWk = dk(); go(); ev('good', '新功能', DUN_CD[k][1]); save(); return; }
  zgCard(DUN_CD[k][0], DUN_CD[k][1], DUN_CD[k][2](), () => { go(); if (zgLead() && !dunQ(k) && !dunGoK(k)) { D.kl = { k, d:dk() }; rfLook(); } }); }   // 鏡頭停在裂縫，黃框直接指它
const dunBoss = (k, z = 1) => { const c = [() => DGA.moleKing('idle', 'n', 0), () => DGA.toad('idle', 0), () => DGA.snail('idle', 0), wdBossCv][k](); return `<img src="${c.toDataURL()}" width="${c.width * z}" height="${c.height * z}" alt="${DUN_BN[k]}" draggable="false" style="image-rendering:pixelated">`; };
const dtkImg = (k, z = 1.5) => { const c = DGA.ticket(k); /* k＝哪個副本的券，3＝特殊票券 */ return `<img src="${c.toDataURL()}" width="${c.width * z}" height="${c.height * z}" alt="" draggable="false" style="image-rendering:pixelated">`; };
function dunLook(){ if (sheetT) closeSheet(); if (PIP.shown || heroMap(H()) === 'vil') { cam.snap = 1; scnFade(); } V.pan = null; V.drag = null; V.look = { b:{ x:DUN_X - 1, w:2, t:0 }, hn:H().name, gen:S.gen, me:1, pit:1 }; }   // pit：看的是洞，你剛好出門跑業務時鏡頭不跟著你走（agwalk.js）
const dunLeadEnd = () => { const D = dun(); if (D.st === 1) { D.st = 2; D.led = dk(); } };
// 點右上快捷：只開了套裝就直接進小卡；開了兩個以上先選要去哪一個（點草原的洞是 dunPop(0)，點裂縫是 rift.js rfPop）
function dunPop(k, note){ const L = dunKs(); if (k == null && L.length > 1) { L.some(isRf) ? dunPick(L) : dunPick2(); return; } dunPopK(k ?? 0, note, L.length > 1); }
const dunWaitR = k => { const R = S.dun && S.dun.run; return !!R && (R.k || 0) !== k; };   // 別的副本有一趟沒打完：要先打完那趟
// 草原、森林的套裝副本都開了：第一層照舊一格「套裝副本」，點了再選要去哪一個洞（方絢 12/29 事件順序表二）
const dunPkSt = k => dunWaitR(k) ? `先把${dunNm(S.dun.run.k || 0)}打完` : dunGoK(k) ? '今天就去' : dunQ(k) ? '排好了' : '';
const dunPkRow = (k, id, n, a, tk) => `<button class="pb dnk" data-dk="${id}"><span class="dki">${dunBoss(k)}</span><span class="dkt"><b>${n}</b><small>${a}</small><small class="dtn">${tk}</small></span></button>`;
function dunPick(L, t = '選一個副本'){ const two = L.includes(0) && L.includes(3), tk = (k, s) => `${dtkImg(tk0(k))}${DUN_TNM[k]} ${dtkN(k)} 張${s ? '・' + s : ''}`;
  openPop(`<div class="dnp">${L.filter(k => !(two && k === 3)).map(k => two && !k ? dunPkRow(0, 's', DUN_KN[0], '草原的坑洞、森林的樹洞', tk(0, [0, 3].some(dunGoK) ? '今天就去' : [0, 3].some(k => dunQ(k)) ? '排好了' : '')) : dunPkRow(k, k, dunNm(k), dunGet(k), tk(k, dunPkSt(k)))).join('')}</div>`, t, IC('危險', 2), 0, 1);
  document.querySelectorAll('#mBox [data-dk]').forEach(b => b.onclick = () => b.dataset.dk === 's' ? dunPick2() : dunPop(+b.dataset.dk)); }
function dunPick2(){ openPop(`<div class="dnp" data-dkind="s"><div class="f16 dtn">${dtkImg(0)}${DUN_TNM[0]} ${dtkN(0)} 張，兩個洞都能用</div>${[0, 3].map(k => dunPkRow(k, k, dunNm(k), `${DUN_BN[k]}・${SET_D[setZ(k)].n}`, dunPkSt(k))).join('')}${dunKs().some(isRf) ? '<button class="pb qbtn" data-dun="bk">選別的副本</button>' : ''}</div>`, DUN_KN[0], IC('危險', 2), 0, 1);
  document.querySelectorAll('#mBox [data-dk]').forEach(b => b.onclick = () => dunPop(+b.dataset.dk)); const b = document.querySelector('#mBox [data-dun="bk"]'); if (b) b.onclick = () => dunPop(); }
function dunPopK(k, note, many){ const h = H(), D = dun(), P = powerN(h), need = dunNeed(k), q = dunQ(k), full = S.queue.length >= Q_MAX, go = dunGoK(k), R = D.run, mine = !!R && (R.k || 0) === k, n = dtkN(k), sp = dtkSp(k), rf = isRf(k), row = (a, b, c = '') => `<div class="dnr"><span>${a}</span><b class="${c}">${b}</b></div>`;
  const fr = !!sp && DUN_AD.free() && dtkAdOk(k) /* 買了去廣告：免費的先領，再用特殊票券 */, out = !mine && !n && (!sp || fr), no = go || q || R && !mine || out || full, ad = out && !q && !go && !R;
  const tx = go ? '他今天就要去' : R && !mine ? `先把${dunNm(R.k || 0)}打完` : q ? '已經排好了' : out ? `${DUN_TNM[k]}用完了` : full ? '排程滿了，有空位再排' : mine ? '接著上次打，排進排程' : n ? '排進排程' : '用 1 張特殊票券，排進排程';
  openPop(`<div class="dnp" data-dkind="${k}">${rf ? dunBoss(k, 2) : k ? wdImg(2) : dunImg(4)}
    ${rf ? `<div class="f16">${dunGet(k)}</div>${dkCh(k) ? `<div class="f14 co">${dkCh(k)}<br>前輩最高打到第 ${dkP(k) + 1} 級</div>` : ''}` : ''}${row('在哪裡', rf ? '異空裂縫' : k ? '森林那棵老樹底下' : '草原的坑洞')}${row(`建議戰力（${dunNeedN(k)}）`, pwN(need))}${row(`${esc(h.name)}現在的戰力`, pwN(P), Math.round(P) >= Math.round(need) ? 'cg' : 'cr')}${row('身上的血量藥水', `${potTot(h)} 瓶`)}${row('魔力', `${dmMp(h) && Math.floor(h.mpv)}／${maxMp(h)}`, h.mpv < maxMp(h) / 2 ? 'cr' : '')}${row('身上的魔力藥水', `${dmPots(h)} 瓶`)}${row('這週', D.last === dk() ? '去過一趟了' : '還沒去')}
    ${row(`<span class="dtn">${dtkImg(tk0(k))}${DUN_TNM[k]}<span${TIPA('問號', DUN_TNM[k], DUN_TIP(k))}>${IC('問號', 2)}</span></span>`, `<span class="${note === 1 ? 'dtj' : ''}">${n} 張</span>`)}${D.sp ? row(`<span class="dtn">${dtkImg(3)}特殊票券</span>`, `${D.sp} 張`) : ''}
    ${note === 2 ? '<div class="f14 co">這次沒有拿到</div>' : ''}<button class="pb au qbtn" data-dun="q" ${no ? 'disabled' : ''}>${IC('排程', 2)}${tx}</button>
    ${ad ? dtkAdOk(k) ? dunFit(h) ? `<button class="pb qbtn" data-dun="ad">${dtkAdT(k).replace('\n', '<br><small>')}</small></button>` : `<div class="f14 mu">${pron(h)}太累或受傷了，先休息</div>` : `<div class="f14 mu">${dtkWhen()}</div>` : ''}
    ${many ? '<button class="pb qbtn" data-dun="bk">選別的副本</button>' : ''}</div>`, k || many ? dunNm(k) : '草原的坑洞', IC('危險', 2), 0, 1);
  const on = (s, f) => { const b = document.querySelector(`#mBox [data-dun="${s}"]`); if (b) b.onclick = f; };
  on('q', () => { closeMission(); if (dunAdd(k)) toast(`${k || many ? dunNm(k) : '坑洞'}排進排程了`); }); on('bk', () => dunPop()); on('ad', async e => { e.currentTarget.disabled = true; const ok = await dtkAd(k), m = document.querySelector(`#mission.on #mBox .dnp[data-dkind="${k}"]`); if (m) dunPop(k, ok ? 1 : 2); else toast(ok ? `多了 1 張${DUN_TNM[k]}` : '這次沒有拿到'); }); }
// 排進排程（洞口小卡、右上快捷、排程空格都走這裡）；k＝哪個副本，pin＝沒下成、排回最前面
const DUN_QN = ['草原的坑洞', '貪吃金蟾', '背晶大蝸牛', '森林的樹洞'], DUN_QP = k => `去${isRf(k) ? '異空裂縫' : dunW(k)}：`;
function dunAdd(k = 0, pin){ const h = H(), D = dun(), mine = !!D.run && (D.run.k || 0) === k; if (!dunOpened() || dunQ(k) || dunGoK(k)) return false; if (!pin && S.queue.length >= Q_MAX) { toast('排程滿了，有空位再排'); return false; } if (!pin && !mine && (D.run || !dtkOk(k))) return false;
  const zf = !zg().all && (S.queue.some(o => o.zg) || h.mission && h.mission.zg), busy = h.act === 'mission' && h.actDays > 1 || S.queue.some(x => x.pin || qUrg(x));
  S.queue.push({ id:Date.now(), kind:'dun', dn:k, sp:!mine && !dtkN(k) ? 1 : 0, z:setZ(k), n:DUN_QP(k) + DUN_QN[k], days:1, by:'you', agreed:1, wk0:pin ? dk() - 1 : dk(), qs:null, pin:pin ? S.qPin = (S.qPin || 0) + 1 : 0 }); if (k === 3 ? (D.wd || {}).st === 1 : D.st === 1) D.evW = dk();   /* §F3-序-洞：第一次帶你排的那週，不另外叫他收工（sim.js qEveTick） */ k === 3 ? wdLeadEnd() : dunLeadEnd(); if (D.kl && D.kl.k === k) delete D.kl; queueComment(); if (V.look && (V.look.b.x === DUN_X - 1 || V.look.b.x === WD_X - 1 || V.look.rf)) vlkBack();
  if (!pin) say((D.rw ?? -1) > dk() ? '好，下週休息完，再下去一次！' : S.queue.some(x => x.kind === 'rest' && (x.wk == null || x.wk === dk() + 1)) ? '好，休息完就下去！' : zf ? '好，先去森林，再下去看看！' : busy ? '好，手上的事忙完就下去！' : S.queue.some(x => x.kind === 'dun' && (x.dn || 0) !== k) ? `好，前面那個打完，就去${['坑洞', '找那隻金蟾', '敲那隻蝸牛的殼', '森林的樹洞'][k]}！` /* 一週只去一個 */ : D.go === dk() ? `好，今天先去${dunW(D.gk)}，${k === 3 ? '下週再去樹洞！' : k === 1 ? '下週去把金幣拿回來！' : k === 2 ? '下週去敲那隻蝸牛的殼！' : '下週再去坑洞！'}` : k === 1 ? pickS(['好，下週去把金幣拿回來！', '金蟾是吧？下週就去！']) : k === 2 ? pickS(['好，下週去敲牠的殼！', '收到，下週去練功！']) : k === 3 ? wdS().best < 0 ? '好，下週我們就進去！' : pickS(['好，下週再去樹洞！', '收到，下週去找那隻大蜘蛛！']) : D.best < 0 ? '好，下週我們就下去！' : pickS(['好，下週再下去一次！', '收到，下週去坑洞！'])); 
  renderAll(); save(); return true; }
// §K2-9-1 右上「選單」下面的副本快捷（方絢 12/24）：點了開跟點洞一樣的小卡。圖示是所有副本共用的，以後別區開了新副本也不換
function dunIcon(){ const c = document.createElement('canvas'); c.width = 19; c.height = 17; const g = c.getContext('2d'), O = '#3f2631', f = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  f(O, 4, 5, 11, 12); f(O, 2, 6, 15, 10); f(O, 1, 8, 17, 6); f('#a0683a', 4, 7, 11, 8); f('#a0683a', 3, 9, 13, 4); f('#c98a50', 4, 7, 9, 1); f('#1d1119', 5, 9, 9, 4); f('#1d1119', 4, 10, 11, 2);   // 洞
  f(O, 8, 0, 8, 11); f('#d9b06a', 10, 2, 1, 9); f('#d9b06a', 13, 2, 1, 9); [3, 6, 9].forEach(y => f('#d9b06a', 10, y, 4, 1));   // 梯子
  return `<img src="${c.toDataURL()}" width="38" height="34" alt="" draggable="false">`; }
// 介紹卡看完（st 1、2）才有；沒有勇者在的時候收起來
const dunQk = () => { const h = S && !S.needPick && H(), D = S && S.dun; return !!(h && D && D.o != null && D.st >= 1 && !['dead', 'retired', 'left', 'dying'].includes(h.act)); };
const qkOff = () => { const b = $('bDun'); return !!b && !b.hidden && getComputedStyle(b).visibility === 'hidden'; };
let QK_NEW = 0;   // 這次開著遊戲時剛看完介紹卡：按鈕彈出來一下
function qkTick(){ const c = $('qkcol'); if (!c) return; let b = $('bDun'); const on = dunQk();
  if (on && !b) { b = document.createElement('button'); b.id = 'bDun'; b.className = 'qkb'; b.setAttribute('aria-label', '副本'); b.innerHTML = dunIcon(); b.onclick = e => { e.stopPropagation(); if (dunQk() && !document.querySelector('#mission.on')) dunPop(); }; c.appendChild(b); }
  if (b) { if (on && QK_NEW) { QK_NEW = 0; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 600); } b.hidden = !on; }
  c.classList.toggle('off', !!(typeof LFE !== 'undefined' && LFE || typeof GWIN !== 'undefined' && GWIN || typeof CBS !== 'undefined' && CBS || typeof ROADV !== 'undefined' && ROADV)); }   // 地圖上的演出右上有「跳過」，先讓開；趕路畫面也收
setInterval(() => { try { qkTick(); } catch (e) { console.error(e); } }, 500);
// 黃框：洞 → 小卡 → 排進排程（鏡頭離開了就改點右上的副本快捷；選單已經開著就走 排程 → 空格）
const dunEl = () => { const r = cv.getBoundingClientRect(), K = r.width / 360, x = r.left + (180 + (DUN_X - cam.x) * cam.z) * K, y = r.top + (SH / 2 + (DUN_Y + 2 - cam.y) * cam.z) * r.height / SH, a = 30 * cam.z * K, b = 17 * cam.z * K; return x < r.left || x > r.right || y < r.top || y > r.bottom ? null : { getBoundingClientRect:() => ({ left:x - a, top:y - b, right:x + a, bottom:y + b, width:2 * a, height:2 * b }) }; };
const DUN_TQ = { n:'dunq', when:() => true, at:() => { const q = s => document.querySelector(s);
  if (q('#mission.on')) { const b = q('#mBox [data-dun="q"]:enabled') || q('#mBox [data-sq="dun"]:enabled'); return b ? [b, b.dataset.dun ? '排進排程，輪到了我就去。' : `點「${dunGoN()}」。`] : [null, '']; }
  if (sheetT === 'quest' && SS('sch')) return [q('#shB [data-sc].scl2:not(.w):not(.g)'), '點一格空的。'];
  if (sheetT === 'menu') return [q('[data-mb="sch"]'), '點「排程」。']; if (sheetT) return [null, '']; if (V.look && V.look.b.x === DUN_X - 1) return [dunEl(), '點這個洞。']; const b = $('bDun'); return b && !b.hidden ? [b, '點右上這個洞。'] : [$('bMenu'), '點「選單」。']; } };
const DUN_TK = [0, 1, 2].map(k => ({ n:'dunk' + k, when:() => true, at:() => { const q = s => document.querySelector(s); if (q('#mission.on')) { const c = q(`#mBox [data-dk="${k}"]`), p = q(`#mBox [data-dkind="${k}"] [data-dun="q"]`), b = q('#mBox [data-dkind] [data-dun="bk"]'); if (p && p.disabled) return [null, '']; return c ? [c, `點「${DUN_KN[k]}」。`] : p ? [p, '排進排程，輪到了我就去。'] : b ? [b, '點「選別的副本」。'] : [null, '']; } if (sheetT) return [null, '']; if (V.look && V.look.rf) return [rfEl(), '點這道裂縫。']; const b = $('bDun'); return [b && !b.hidden ? b : null, '點右上這個洞。']; } }));   // 一個副本一步：這次先不用，不影響下一個
const DUN_TS = { n:'dunsh', when:() => true, at:() => { const q = s => document.querySelector(s); if (q('#mission.on')) return [null, '']; if (sheetT === 'hero' && SS('gear')) { const b = q('#shB [data-b="gsh"]'), c = [...document.querySelectorAll('#shB [data-ck]')].find(x => /套裝/.test(x.textContent)); return b && b.getClientRects().length ? [b, '點「拼一件」。'] : [c || q('#shB .ckbk'), c ? '點「套裝」。' : '點「回上一步」。']; } if (sheetT === 'menu') return [q('[data-mb="equip"]'), '點「裝備」。']; if (sheetT) return [null, '']; return [$('bMenu'), '點「選單」。']; } };
{ const p0 = tutPick; tutPick = function(){ const D = S && S.dun; if (D && !offline && (D.st === 1 || D.sl != null || D.kl)) {
    if (D.kl && (!zgLead() || dk() > D.kl.d || tutHas('k', 'dunk' + D.kl.k) || dunQ(D.kl.k) || dunGoK(D.kl.k))) delete D.kl;
    if (D.st === 1 && (!zgLead() || dk() > D.ld || tutHas('k', 'dunq') || dunQ(0) || dunGoK(0))) dunLeadEnd();   // 暫時按不了（別的副本打到一半、排程滿了、票用完）只先不指，回來再指；排好了、按了「這步先不用」、一週沒理：收掉
    if (D.sl != null && (!zgLead() || dk() > D.sl || tutHas('k', 'dunsh') || D.sh < DUN_SH)) delete D.sl;
    const m = document.querySelector('#mission.on');
    if (!S.q && !(typeof LFE !== 'undefined' && LFE) && !$('tmenu') && !$('hmenu') && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#thea, #end.on, #dying.on, #evp.on')) {
      if (D.st === 1 && dunLeadOk(0) && (!m || m.querySelector('#mBox :is([data-dun="q"], [data-sq="dun"])'))) return qkOff() && !m && !sheetT && !(V.look && V.look.b.x === DUN_X - 1) ? null : DUN_TQ;   /* 要指的副本快捷正收著（待辦開著、演出中）：先不指 */ if (D.kl && dunLeadOk(D.kl.k) && (!m || m.querySelector('#mBox :is([data-dk], [data-dkind])')) && !(qkOff() && !m && !(V.look && V.look.rf))) return DUN_TK[D.kl.k]; if (D.sl != null && !m) return DUN_TS; } }
  return p0.apply(this, arguments); }; }

// ================= 排程輪到了：走到洞口 =================
// §F3-序-洞 這件副本現在為什麼去不了（空字串＝去得了）；排程小窗、他說的話、要不要留下來休息都看這一份，先後照這裡
function dunWhy(it){ const h = H(), D = dun(), k = it.dn || 0, R = D.run;
  if (offline) return 'off'; if (R && (R.k || 0) !== k) return 'run'; if (!(dk() > (it.wk0 ?? -1))) return 'wk0'; if (!(dk() > (D.rw ?? -1))) return D.rw > dk() ? 'rw2' : 'rw';
  if (!R && D.last === dk()) return 'last'; if (!R && !(dtkN(k) > 0 || !!it.sp && dtkSp(k) > 0)) return 'tix';   /* §F3-洞-票：有票才去；上次沒打完的先接著打，不再用票 */
  if (S.agOut) return 'out'; if (dunBags().length) return 'bag'; if (famGrief(h)) return 'fam'; if (h.visit > 0) return 'visit'; if (!it.pin && zg().mw === dk()) return 'zg';   /* 第一件森林委託做完的同一週不接著下洞 */
  if (isRf(k) && !rfCan(h)) return 'rf'; return dunFit(h) ? '' : 'fit'; }
const dunCan = it => !dunWhy(it);
const dunWhyTxt = it => { const h = H(), w = dunWhy(it), k = it.dn || 0; return !w ? (it.lateW === dk() && !dunGoK(k) ? '今天太晚了，下週早上去' : '') : w === 'off' ? '' : w === 'fit' ? (h.bedDays > 0 ? `${pron(h)}還在躺床休養，好了才去` : `${pron(h)}要血量和體力夠了才會去，${it.pin && !it.noRest ? '會先休息養好' : '不夠先做下一件'}`)
  : { run:() => `先把${dunNm(S.dun.run.k || 0)}打完，才會去這個`, wk0:() => '排進去的這週不去，下週起才去', rw2:() => '上次撤退出來，下週要休息，再下一週才去', rw:() => '上次撤退出來，這週要休息，下週才去', last:() => '這週已經下去過了，下週再去', tix:() => `${DUN_TNM[k]}用完了，${dtkWhen()}`,
    out:() => `你出門的時候${pron(h)}不去，等你回來`, bag:() => '上次帶回來的東西還沒打開，打開了才去', fam:() => '家裡有事，這陣子不去', visit:() => `${pron(h)}回老家了，回來才去`, zg:() => '剛做完第一件森林委託，這週不接著去', rf:() => '這週去不了裂縫，下次再去' }[w](); };
function dunGo(h, it){ const D = dun(), g = S.gateCh; D.gk = it && it.dn || 0; D.gsp = it && it.sp ? 1 : 0; D.at = null; if (isRf(D.gk)) { rfGo(h); return; } if (D.gk === 3) { wdGo(h); return; } S.gateCh = null; startHunt(0); S.gateCh = g ?? null; h.cell = 0; h.gathering = false; h.gateGo = null; h.gateDk = dk();   /* 這天不被偷襲 */ D.go = dk(); if (D.m1 == null) S.featWk = dk(); h.tx = DUN_X; h.ty = 148; say(D.run ? '今天去坑洞，接著上次打！' : '今天去坑洞！'); }
// ---------- 他在村裡走過去看（裂縫、拿東西到事務所門口）：每秒續一次，沒人續就照平常過日子 ----------
let VGO = null;   // { k:去哪（VD）, h, t }
const VGO_LZ = ['walk', 'fish', 'read', 'sleep', 'sofa', 'nap', 'pray', 'horse', 'kids', 'guild', 'stars', 'train', 'ytea', 'yshop', 'yspring', 'ystar'];   // 一個人的休閒可以先放下
const vgoFree = h => !offline && !!h && h === H() && (['idle', 'rest', 'home'].includes(h.act) || h.act === 'mission' && lzFree(h) /* 天天有委託的人，收工回到村子也算閒著 */) && inVil(h) && heroMap(h) === 'vil' && V.x != null && !V.exiting && !h.leg && !h.hw && !h.capB && !(h.bedDays > 0) && !sleeping() && !bigWait(h) && !vCarry() && tourRound() < 0 && !errOn(h) && !gjOn(h) && !lzBoss(h) && !lzTwo() /* 你正陪著他 */ && !(lzOn(h) && (S.lz.vs || !VGO_LZ.includes(S.lz.k))) && !routineNow(h);
const vgoOn = h => !!VGO && VGO.h === h && performance.now() - VGO.t < 2500 && vgoFree(h);
const vgoTo = (k, h) => { if (!vgoFree(h)) return false; VGO = { k, h, t:performance.now() }; return true; };
const vgoAt = k => !V.inside && !V.pk && !V.st && (V.t || 0) === (VT[k] || 0) && Math.abs(V.x - VD[k]) < 4;
// ---------- 天天排委託、開著加班：他早出晚歸，白天在外面、半夜才回來，永遠沒空去看（方絢 12/27「已經過下個月了」）→ 早上先去看完再出門 ----------
// 等太久的裂縫、拿回來還沒打開的東西（還沒看的 bags、拼好的 mk）
const dunAmT = () => { const it = S.queue.find(x => qCan(x) && !x.riskQ); return it && tmKind(it) === 'timed' ? 9 : 11; };   // 早上最晚等到幾點（限時的委託早一點走，不然做不完）
const dunAmK = () => { const D = S.dun; return !D || D.o == null ? '' : dunBags().length || dunMk() ? 'office' : rfLate() ? 'rift2' : ''; };
const dunAmOk = h => { const it = S.queue.find(x => qCan(x) && !x.riskQ); return !offline && (it ? !['gate', 'rest'].includes(it.kind) /* 守門晚出門會打不完 */ : S.plan > 0) && wkOf() > 0 /* 月初早上留給月結 */ && !dunUrg() && !S.agOut && inVil(h) && heroMap(h) === 'vil' && !h.campOut && !h.offMis && !(h.bedDays > 0) && !(h.visit > 0) && !famGrief(h) && !twLock(); };
// dayStart（sim.js）：這天早上先不出門
function dunAm(h){ const k = dunAmK(), D = S.dun; if (!k || !dunAmOk(h) || k === 'rift2' && !rfOkA(7)) return false; D.am = dk(); say(k === 'office' ? '等一下，先把帶回來的東西看一看。' : rfSay()); return true; }
// 看完了、確定這週看不成，或等到 11 點你都沒空：出門（有能做的委託就做，沒有就照方針打怪）
function dunAmTick(h){ const D = S.dun; if (D.am !== dk()) return false; if (h.act !== 'rest') { D.am = null; return false; } const k = dunAmK(), hr = hourOf();
  if (CBS || uiOpen() && document.querySelector('#mission.on') || k && hr < dunAmT() && (k === 'rift2' ? rfOkA() : !S.agOut) || !k && rfS().cd && hr < dunAmT()) return false;
  D.am = null; VGO = null; if (S.queue.length && runQueue()) return true;
  dunAmHunt(h); return true; }
// 早上等完了、排程也沒得做：照方針打怪
function dunAmHunt(h){ if (S.plan > 0 && tripIdle(h) && h.sta >= 35 && h.health >= 40 && S.weather !== 'storm' && !qNoHunt() /* §F3-序-洞：排進副本的那週、留下來養的那週不打怪 */) { const pm = S.pinCell && S.pinCell.mat && zoneOpen(S.pinCell.z) ? S.pinCell : pinNx() /* §K4-5a-次：叫他下次去的那層，晚出門也照去 */, z = pm ? pm.z : Math.min(S.plan, topZ() + 1) - 1; startHunt(dareCmd(h, z, pm ? pm.c : 0, pm ? 1 : 0) ? z : Math.min(z, dareZone(h))); } }
const dunSee = () => dunShow() && !V.look && V.pan == null && !document.hidden;   // 鏡頭正跟著他
{ const l0 = legTxt; legTxt = function(h){ const D = S && S.dun; if (D && D.o == null && D.sk === dk() && !offline && h === H() && h.act === 'hunt' && h.tx === (dunAtQ(h) ? h.x : DUN_QX) && !h.target && heroMap(h) !== 'vil') return dunAtQ(h) ? '在看草原的怪聲' : '去看草原的怪聲'; if (vgoOn(h) && vgoAt(VGO.k)) return VGO.k === 'office' ? '在事務所門口等你' : '在看旁邊的怪聲'; return l0.apply(this, arguments); }; }
const dunMk = () => { const D = S.dun; return D && (D.mk || D.wd && D.wd.mk) || null; };   // 剛拼好還沒收的（兩套各一格）
const dunNear = h => Math.abs(h.x - (S.dun && S.dun.gk === 3 ? WD_X : DUN_X)) <= 8;
function dunStep(h){ const D = S.dun; if (D && D.bk && !offline && h.act === 'hunt') { h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; return true; } if (D && D.o == null && D.sk === dk() && !offline && h.act === 'hunt' && h.zone === 0) { const hr = hourOf(), at = dunAtQ(h), wn = D.wn === dk(); if (wn ? !dunWinGo(h) || gwHold() || S.q || (S.qq || []).length || S.paused /* 「過去了！」說完、轉職那些問題都問完才走、才開口 */ : h.target || hr >= (at ? 19 : 17) || D.sx === dk() || !dunSoon(h) || S.agOut) return false;   /* 手上這隻打完才走過去；太晚了就照平常回家，下次再去 */
    if (D.sc == null) { D.sc = h.cell; h.cell = 0; }   // 這時才換到第 1 層：正在打的那隻不會憑空不見
    if (at && !wn) { if (D.sa == null) D.sa = hr; if (hr - D.sa >= 2) { D.sx = dk(); h.cell = D.sc; D.sc = null; return false; } }   // 等了兩小時你都沒空看：回去打怪，下次再來
    h.fighting = false; if (D.sn !== dk()) { D.sn = dk(); say('咦？那邊的地在動……'); } h.tx = at ? h.x : DUN_QX; h.ty = at ? h.y : 148; return true; }
  if (wdStep(h)) return true;
  if (!D || D.go !== dk() || isRf(D.gk) || offline || h.act !== 'hunt' || h.zone !== setZ(D.gk)) return false; h.target = null; h.fighting = false; if (!dunNear(h)) { h.tx = D.gk === 3 ? WD_X : DUN_X; h.ty = 148; return true; } h.tx = h.x; h.ty = h.y; return true; }   // 到了就站在洞口等，dunTick 看你有沒有空再開
function dunRun(h){ const D = dun(), R = D.run; if (D.gk === 2) D.xk = 1; /* 改名那張卡還沒看就下去了：裡面寫著經驗副本，不補跳 */ if (R) { if (R.k === 2 && R.a == null) { delete R.mt; R.d = 0; R.w = dxW(); R.a = dxPay(R.w); R.l0 = h.lv; } /* 材料副本打到一半的 */ dunRest(); R.rs = 0; dunSnap(); D.last = dk(); } DGN.open('run'); }
// 他沒走到、你一直在忙：排回最前面，下次再去
function dunBack(){ const D = dun(), t = D.go === dk() && !offline; dunRest(); D.go = null; D.at = null; const k = D.run ? D.run.k || 0 : D.gk || 0; if (!dunQ(k)) dunAdd(k, 1); if (t) say(D.last === dk() ? '今天先到這裡，下週再下去。' : '今天沒下去，下週再去。'); }
// 這關打到一半沒打完：血和藥水還他這關開始時的樣子，只還一次（之後買的、養好的都算他的）
function dunRest(){ const h = H(), R = dun().run; if (!R || R.rs) return; h.hp = R.hp; Object.assign(h, R.pots); if (R.mp != null) h.mpv = R.mp; if (R.mg) { S.gold += R.mg; finEv(R.mg, '撿回來的金錢鏢'); R.mg = 0; } /* 舊存檔沒有後面這幾樣，就照他現在的 */ R.rs = 1; }
// 離開很久才回來：先收掉整頁，該回村的送回村，沒打完的排回最前面
function dunOff(){ const D = S.dun, h = H(); if (!D) return; if (DGN.on) DGN.close(); if (D.bk) { D.bk = 0; D.at = null; if (h.act === 'hunt') goHome(); } else if (D.go != null || D.run && !D.run.rs) { dunBack(); if (h.act === 'hunt') goHome(); } }

// ================= 一趟：選好難度就把全部東西決定好，重新整理也不會變 =================
const dunSnapOf = h => ({ hp:h.hp, pots:{ pots:h.pots || 0, potM:h.potM || 0, potL:h.potL || 0, mpPots:h.mpPots || 0, mpM:h.mpM || 0, mpL:h.mpL || 0 }, mp:h.mpv ?? null });
// 選好難度（金錢副本是按「下去」）才用掉 1 張票；票不夠回 false
function dunBegin(d, k = 0, sw){ const h = H(), D = dun(), pay = dtkPay(k, D.gsp); if (!pay) return false; D.gsp = 0; const R = { k, d, r:0, g:0, s:0, sh:[0, 0], tk:pay }; if (sw) R.sw = 1;
  if (k === 1) { const w = sw ? sw.w : dgW(); Object.assign(R, { w, a:dgPay(w), P:dgD(w), m:[['z0a', 'z3c_'], ['z1a', 'z1c']] }); }
  else if (k === 2) { const w = sw ? sw.w : dxW(); Object.assign(R, { w, a:dxPay(w), xg:0, l0:h.lv, P:dgD(w), m:[['z3a', 'z3c'], ['z3b', 'z3c']] }); }
  else { const z = setZ(k), c = Math.min(DUN_CMAX, wpick(DUN_COL[d])), it = mkItem(h, pick(SET_SLOTS), z, c), L1 = z ? ['z1a_', 'z1c_'] : ['z0a', 'z0c'], L2 = z ? ['z1b', 'z1d'] : ['mini', pick(['z1a', 'mini'])]; it.set = z; if (d) { L1.push(z ? 'z1d_1' : 'z3c'); L2.push(z ? 'z1d_2' : 'z0b'); } Object.assign(R, { P:dunD(d, k), m:[L1, L2], sh:DUN_SHP[d].map(p => chance(p) ? 1 : 0), it }); }
  D.run = Object.assign(R, dunSnapOf(h)); D.last = dk(); adj('sta', -DUN_NUM.sta); save(); return true; }
// 掃蕩：按下去就用票、把整趟的東西全部給好存好，後面只是演（關掉再開就當打完了）。次數不動、紀錄不動
function dunSweep(d, k){ const s = swOf(k, d), h = H(), at = () => h.lv + Math.min(.999, h.exp / expNeed(h.lv)), p0 = at(); if (!s || !dunBegin(d, k, s)) return null; const R = dun().run, l0 = h.lv;
  for (const i of [0, 1]) { R.m[i].forEach((m, j) => dunKill(i, j)); dunRoom(i); } const g = dunWin(); g.g = R.g; g.sh = R.s; g.R = R; if (g.p) g.p[0] = p0; g.lu = k !== 2 && h.lv > l0 ? h.lv : 0; return g; }
// 金錢副本的金幣：全部進事務所，不跟勇者分，也不吃職業和護符加成（小卡寫多少就是多少）
const dunGold = v => { if (v > 0) { S.gold += v; finAdd('dun', v); } return v; };
// 經驗副本：raw 還沒乘加成；升級不補血，跳字和聲音讓副本裡自己演。回傳真的拿到多少
function dxGive(raw){ const h = H(), hp = h.hp, R = dun().run, v = raw * expMul(h) / BAL_EXP; gainExp(raw / BAL_EXP); h.hp = hp; R.xg = (R.xg || 0) + v; return v; }
function dunSnap(){ const D = dun(); if (D.run) Object.assign(D.run, dunSnapOf(H())); save(); }
// §F3-洞 第 1、2 關打倒第 j 隻（從 0 算）就給那一隻的錢（經驗副本給經驗）；給過幾隻記在 run.pk（跟錢同一次存檔），這關重打時給過的不再給。回傳畫面要掉多少
function dunKill(i, j){ const R = dun().run, n = R ? R.m[i].length : 0; if (!R || j < (R.pk || 0) || j >= n) return 0; const K = R.k || 0; if (K === 2) { const x = dxGive(R.a * DUN_PART[i] / n); R.pk = j + 1; save(); return Math.max(1, Math.round(x)); } const rf = isRf(K), G = (rf ? R.a : dunNum(K).gold[R.d]) * DUN_PART[i], at = k => Math.round(G * k / n), g = at(j + 1) - at(j), v = rf ? dunGold(g) : earnG(g); if (!rf) earn(g, 'hunt'); R.g += v; R.pk = j + 1; save(); return v; }
// 過了第 i 關：經驗、碎片（頭目那關的金幣也在這裡給，照打怪的抽成分）
function dunPay(i, sh){ const h = H(), D = dun(), R = D.run, K = R.k || 0, rf = isRf(K), g = i < 2 || K === 2 ? 0 : rf ? R.a - R.g /* 前兩關拿過的扣掉，合起來剛好是寫的金額 */ : Math.round(dunNum(K).gold[R.d] * DUN_PART[i]), hp = h.hp; if (K === 2) { if (i === 2) dxGive(R.a * DUN_PART[2]); } else { if (g) rf ? dunGold(g) : earn(g, 'hunt'); gainExp((rf ? DUN_NUM.gold.xp : dunNum(K).xp[R.d]) * DUN_PART[i]); h.hp = hp; } const G = rf ? g : earnG(g), first = sh > 0 && !dF(K).seen.sf; if (sh) dunShard(sh, K); R.g += G; R.s += sh; return { g:G, sh, first }; }
function dunShard(n, k){ const D = dF(k); D.sh += n; D.seen.sf = 1; if (D.sh >= DUN_SH && D.s3 == null) { D.s3 = dk(); if (k === 3) ev('good', '套裝', `蛛絲碎片存滿 ${DUN_SH} 個了，可以去「套裝」拼一件`); /* 拼的方法守田人套教過了，這次只寫一行 */ } }
function dunRoom(i){ const D = dun(), r = dunPay(i, D.run.sh[i]); D.run.r = i + 1; D.run.pk = 0; dunSnap(); return r; }
function dunWin(){ const h = H(), D = dun(), R = D.run, K = R.k || 0, at = () => h.lv + Math.min(.999, h.exp / expNeed(h.lv)), p0 = at(), r = dunPay(2, 0), rf = isRf(K), W = rf ? '異空裂縫' : dunW(K), nm = rf ? dgT(R.w) : DUN_N[R.d];
  r.bd = typeof bossDrop === 'function' ? bossDrop(h, 0, null, DUN_BN[K]) : null;   // §E1-5c：卷軸、石頭很少才掉，一次最多一樣（三種副本的頭目都算）
  if (R.sw) { r.sw = 1; if (rf) r.all = K === 1 ? R.a : Math.round(R.xg); if (K === 2) { r.p = [p0, at()]; r.l1 = h.lv > R.l0 ? h.lv : 0; } if (!rf) dunBags().push(R.it); ev('good', W, `${h.name}又打贏了${DUN_BN[K]}${rf ? `，${K === 1 ? `事務所拿到 ${fmt(R.a)} 金` : `經驗 +${fmt(r.all)}${r.l1 ? `，升到 Lv${h.lv}` : ''}`}` : `（${DUN_N[R.d]}）`}`); D.bk = 2; dunEnd(); return r; }
  if (rf) swPut(K, R.w);
  if (K === 1) { r.ch = dkWon(1, R.w); r.all = R.a; r.nx = dkV(1); r.n = D.gw; ev('good', '異空裂縫', `${h.name}打贏了${DUN_BN[1]}（${nm}），事務所拿到 ${fmt(R.a)} 金`); }
  else if (K === 2) { r.ch = dkWon(2, R.w); r.all = Math.round(R.xg); r.p = [p0, at()]; r.nx = dkV(2); r.n = D.xw; r.l1 = h.lv > (R.l0 ?? h.lv) ? h.lv : 0; ev('good', '異空裂縫', `${h.name}打贏了${DUN_BN[2]}（${nm}），經驗 +${fmt(r.all)}${r.l1 ? `，升到 Lv${h.lv}` : ''}`); }
  else { const B = dF(K); dunBags().push(R.it); B.best = Math.max(B.best, R.d); ev('good', W, `${h.name}打贏了${W}的${DUN_BN[K]}（${nm}）`); addFame([4, 7, 12][R.d]); }
  try { D.lg = D.lg || {}; const g = (S.gen || 1) + '-' + K + '-' + (rf ? 0 : R.d); const old = !K && (h.log || []).some(x => (x.t || '').includes(`草原坑洞的草帽地鼠王（${DUN_N[R.d]}）`)); /* v23.41 以前寫過的 */ if (!D.lg[g]) { D.lg[g] = 1; if (!old) logLife(`打贏了${W}的${DUN_BN[K]}${rf ? '' : `（${DUN_N[R.d]}）`}`); } } catch (e) {}   // 一天能打好幾次：人生紀錄裡，同一隻同一種難度只寫第一次
  D.bk = 2; dunEnd(); return r; }
// 打贏後「再打一次」：同一天、同一個副本，不用重新排；先在洞口坐下回一些血
function dunAgain(k, sp, sw){ const D = dun(), h = H(); D.bk = 0; D.go = dk(); D.gk = k; D.gsp = sp ? 1 : 0; if (!sw) { h.hp = Math.min(1, h.hp + DUN_NUM.rest); const M = dmMp(h); h.mpv = Math.min(M, h.mpv + M * DUN_NUM.restMp); } /* 掃蕩沒扣血和魔力，也不補 */ save(); }
// auto＝他撐不住自己逃出來，算打輸：次數退一次（最少 0），回傳 1；你叫他撤退的不算
function dunFled(auto){ const h = H(), D = dun(), R = D.run, K = R && R.k || 0; let dn = 0; if (auto && isRf(K) && R.w > 0) { swOf(K); D.tp = D.tp || {}; D.tp[K] = Math.max(D.tp[K] || 0, R.w); /* 最高紀錄先記好再退（追趕前輩用） */ D[K === 1 ? 'gw' : 'xw'] = R.w - 1; dn = 1; } { const w = isRf(K) ? '異空裂縫' : dunW(K); ev('warn', w, `${h.name}從${w}撤退，下週先休息${K === 2 && R.xg >= 1 ? `。經驗 +${fmt(Math.round(R.xg))}${h.lv > (R.l0 ?? h.lv) ? `，升到 Lv${h.lv}` : ''}` : ''}`); } D.bk = 1; dunEnd(); D.rw = dk() + 1; if (!S.queue.some(x => x.kind === 'rest' && x.wk === dk() + 1)) S.queue.push({ id:Date.now(), kind:'rest', n:'休息', days:1, by:'hero', wk:dk() + 1 }); save(); return dn; }
function dunEnd(){ const D = dun(), k = D.run ? D.run.k || 0 : D.gk || 0; D.run = null; D.go = null; if (k === 3) { const W = wdS(); if (W.m1 == null) { W.m1 = S.day; W.w1 = dk(); } } else if (D.m1 == null) { D.m1 = S.day; D.w1 = dk(); } save(); }
// 回到村子：打贏是傍晚五點，撤退是下午兩點
function dunHome(won){ dun().bk = 0; if (rfHome(won)) return; const h = H(), t = ((won ? 17 : 14) - 6) / 24 * DAY_SEC; if (S.t < t) S.t = t; goHome(); h.x = GX; h.y = GY; h.leg = null; trReset(VD.office); if (!won) setAct('rest'); V.look = null; cam.snap = 1; save(); }

// ================= 鑑定、拆碎片、拼一件 =================
function dunInfo(h, it){ const g = gearOf(h), D = dun(), sl = it.slot, w = g[sl], z = it.set, B = setBox(), at = s => g[s] && g[s].set === z ? g[s] : B.find(x => x.set === z && x.slot === s), old = dunMk() === it ? null : at(sl), have = SET_SLOTS.filter(at), box = !!old && old !== w, cmp = box ? old : w;
  const pw = x => fgTry(h, sl, x, () => power(h));
  const d = pw(it) - pw(cmp); return { own:old, box, have, n:have.filter(s => s !== sl).length, dp:Math.abs(d) < .005 ? 0 : d, tut:!!old && !D.seen.dup, back:0 }; }
function dunTake(h, it, I, i){ const D = dun(), W = it.set === 1 ? wdS() : D, mk = W.mk === it;   // §E3-倉（方絢 12/31）：鑑定、拼出來的一律先進倉庫；「給他穿」＝標著等他回村換（gearware.js），舊的那時才放回倉庫
  if (mk) W.mk = null; else D.bags = dunBags().filter(x => x !== it);
  if (I.own) { D.seen.dup = 1; if (i === 1) { if ((I.own.f || 0) > (it.f || 0)) it.f = I.own.f; /* 舊的拆掉，它帶著的＋幾留給這件 */ if (I.box) { const e = I.own.eq; gqDel(I.own); gqAdd(it, { nw:1 }); if (e && !gqNo(h, it)) { it.eq = 1; delete it.nw; } /* 舊的那件正等他換：換這件等 */ } else { equipItem(h, it, it.slot); it.bd = [h.gen || S.gen || 1, h.name]; setAfterEquip(h, it); } /* 身上那件同一格同一套的直接換掉（舊的拆成碎片） */ } dunShard(1, it.set === 1 ? 3 : 0); }
  else { gqAdd(it, { nw:1 }); if (i === 0 && !gqNo(h, it) && !(gearOf(h)[it.slot] && scrN(gearOf(h)[it.slot]) > 0) /* 身上那件貼過卷軸：先放倉庫，到倉庫按「給他穿」才會問搬不搬 */) { S.gwBindSeen = 1;   /* 這張卡上寫了「穿上就綁定他」，等於問過 */ gqBox().forEach(x => { if (x !== it && x.eq && x.slot === it.slot) delete x.eq; }); it.eq = 1; delete it.nw; } }
  ev('good', '套裝', `${mk ? '拼出' : '鑑定出'}一件${ICOL[it.c].n}的${setName(it)}${I.own ? '（重複的拆成 1 個碎片）' : ''}`); save(); }
// 裝備頁：碎片那一格（撿過碎片才出現）
const dunShN = z => z === 1 ? '蛛絲碎片' : '守田人碎片';
const dunPanel = () => [0, 3].map(k => { const D = S.dun && (k ? S.dun.wd : S.dun); if (!D || !D.seen || !D.seen.sf) return ''; const ok = D.sh >= DUN_SH; return `<div class="pb ofc"><div class="ofr dnsh">${dunShImg(32, k)}<b class="f16">${dunShN(setZ(k))}</b><b class="f16">${D.sh}／${DUN_SH}</b><span class="rsp"></span><button class="pb${ok ? ' au' : ''} qbtn" data-b="gsh${k || ''}" ${ok ? '' : 'disabled'}>拼一件</button></div><div class="f14 mu">${ok ? '缺哪一件，就拼哪一件。' : `存滿 ${DUN_SH} 個，可以拼一件缺的。`}</div></div>`; }).join('');
const dunShImg = (w, k) => { const c = k === 3 ? WDA.shard() : DGA.shard(); return `<img src="${c.toDataURL()}" width="${w}" height="${Math.round(c.height * w / c.width)}" alt="" style="image-rendering:pixelated">`; };
const dunMkC = k => Math.min(DUN_CMAX, [1, 2, 3][clamp(dF(k).best, 0, 2)]);
// k＝用哪一種碎片（0 守田人、3 蛛絲）：顏色照他在那個洞打贏過最難的
function dunMakePop(sl, k = 0){ const h = H(), D = dF(k), z = setZ(k), T = dunShN(z), g = gearOf(h), c = dunMkC(k); if (D.sh < DUN_SH) return; if (!k) delete D.sl; if (D.mk) { toast('上一件還沒拼好，先看看那一件'); return; } const has = s => g[s] && g[s].set === z || setBox().some(x => x.set === z && x.slot === s);
  if (!sl) { openPop(`<div class="dnp"><div class="f16">用 ${DUN_SH} 個碎片拼一件，要拼哪一件？</div><div class="dnm">${SET_SLOTS.map(s => `<button class="pb ns" data-dm="${s}">${gearImg(h, s, { slot:s, z, c, set:z }, 48)}<b>${SLOT_N[s]}</b><small class="${has(s) ? 'mu' : 'co'}">${has(s) ? '有了' : '還缺'}</small></button>`).join('')}</div></div>`, T, IC('寶物', 2), 0, 1); document.querySelectorAll('#mBox [data-dm]').forEach(b => b.onclick = () => dunMakePop(b.dataset.dm, k)); return; }
  openPop(`<div class="dnp">${gearImg(h, sl, { slot:sl, z, c, set:z }, 64)}<b class="f18">${setName({ set:z, slot:sl })}</b><span class="dnc" style="background:${ICOL[c].c}">${ICOL[c].n}</span><div class="f14 mu">${c < 3 ? `打贏「${DUN_N[Math.max(0, D.best) + 1]}」以後，拼出來的顏色會更好。` : ''}</div><div class="ofr" style="gap:8px;width:100%"><button class="pb qbtn" data-dm="b" style="flex:1">重選</button><button class="pb au qbtn" data-dm="g" style="flex:1">拼起來</button></div></div>`, T, IC('寶物', 2), 0, 1);
  document.querySelector('#mBox [data-dm="b"]').onclick = () => dunMakePop(null, k); document.querySelector('#mBox [data-dm="g"]').onclick = () => { if (D.sh < DUN_SH || D.mk) return; D.sh -= DUN_SH; const it = mkItem(h, sl, z, c); it.set = z; D.mk = it; save(); closeMission(); if (sheetT) closeSheet(); toast(inVil(h) ? '他拿到事務所門口，就會拼起來' : '等他回到村子，就會拼起來'); }; }
function dunSh3(){ zgCard('碎片', '碎片夠了', [`碎片有 ${dun().sh} 個了。${DUN_SH} 個可以拼一件套裝，缺哪一件就拼哪一件。`, zgLead() ? '在「裝備」頁拼。我帶你去。' : '在「裝備」頁按「拼一件」。'], () => { const D = dun(); D.seen.sh3 = 1; if (zgLead()) D.sl = dk(); }); }

const dunGoN = () => dunKs().length > 1 ? '去副本' : '去坑洞';   // 排程空格那顆按鈕

// ================= 一直看著（一秒一次） =================
const dunShow = () => !MC_W && !AW_ON && !S.awM && !CBS && !ROADV;   // 月結卡排著隊、王都的演出、趕路、頒獎：先等它們
function dunTick(){ if (!S || offline || OFFP || performance.now() < 6000 || S.needPick) return; const h = H(); if (!h || !gateWon(0)) return; const D = dun(), k = DGN.on;
  if (k) { if (k === 'quake' && D.qw !== dk() || k === 'tree' && wdS().qw !== dk() || k === 'run' && D.go !== dk() && D.run) DGN.close(); return; }   // 開著的時候離開很久、換週了：先收起來，下次再演
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) { D.go = null; return; }
  if (D.gen !== (S.gen || 1)) { if (D.gen != null) { D.run = null; D.go = null; D.bk = 0; dkGen(); /* 換新勇者：頭目和獎勵都從第一次重算，追趕上一代（duntix.js） */ } D.gen = S.gen || 1; VGO = null; D.sk = D.sc = D.sn = D.sa = D.sx = D.am = D.rn = null; D.ask = 0; D.hd = D.hk = D.th = D.wn = D.tf = D.tw = D.tq = D.tn = D.pp = null; wdGen(); }
  if (D.lv2g) { const g = D.lv2g; delete D.lv2g; S.gold += g; finEv(g, '撿回來的金錢鏢'); save(); }   // §F3-洞-級：歸零時取消的那一趟丟出去的金錢鏢（main.js dkMig2）
  if (D.lv2n && zgFree() && dunShow() && !S.q && !(S.bq && S.bq.open) && !(typeof uiBusy === 'function' && uiBusy()) && !(S.tut && S.tut.on && (S.tut.line || S.tut.fk)) && !document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) { delete D.lv2n; const t = dunHas(2) && D.xk /* 他知道第三個是經驗副本了 */ ? '金錢、經驗副本改了規則，都從第 1 級重新打起' : '金錢副本改了規則，從第 1 級重新打起', t1 = D.lv2t ? '。打到一半的那一趟取消了，票還你一張' : ''; delete D.lv2t; ev('', '異空裂縫', t + t1); save(); /* 先記再跳：跳到一半重開不會再跳 */ popMark(); flipCard(rfImg(2), '副本改了規則', [t.replace('，', '，\n') + '。' + (t1 ? '\n打到一半的那一趟取消了，\n票還你一張。' : '')], () => { renderAll(); save(); }); return; }   /* 方絢 12/31：原本只飄 1.6 秒的字會被副本那頁蓋住，改成自己按的小卡 */   // §F3-洞-級（方絢 12/31 選乙「全部回第 1 級重打」）：舊存檔歸零後說一聲，只說一次（main.js dkMig2）
  if (h.jobN && zgFree()) { delete h.jobN; if (h.job < JOB_MAX && h.lv >= JOB_LV[h.job + 1]) askJob(); return; }   // 一次跨過兩次轉職的第二題
  if (D.o == null) { if (D.tk == null) { if (S.featNew && !S.featQ /* 舊存檔先補開（featq.js） */) return; D.tk = dk(); if (S.featWk === dk() || S.featHd === dk() /* 這週剛補開一批 */) D.nx = dk() + 1; /* 守門早就打贏的舊存檔、離線打贏的：這週已經開過別的，地震下一週再來 */ } const hr = hourOf(), wn = dunWinGo(h); if (!dunSoon(h) || !dunDay(h)) return;
    if (wn && !gwHold()) dunStep(h);   // 打贏那天：傍晚以後不再一下一下交手（main.js），這裡接著叫他走
    if (h.act !== 'hunt') { if (hr >= 7 && hr < 13 && !tripHold() /* §F3-洞-先問 */ && vgoFree(h) && zgFree(13)) dunTrip(h); return; }   // 人在村裡：他自己走去草原，不在家裡演
    if (h.zone !== 0 || h.leg || h.gathering || hr >= (wn ? 20 : 19)) return;
    if (D.sk !== dk()) { if (hr >= 10 && hr < 15) { D.sk = dk(); D.sc = D.sa = null; save(); } return; }   // 本來就在草原打怪：順路走過去
    if (!dunAtQ(h) || h.target || D.sx === dk() || D.wn === dk() && (!wn || gwHold()) || !zgFree(wn ? 21 : 19) || !dunSee()) { DUN_QT = 0; return; }
    if (!DUN_QT) { DUN_QT = performance.now(); say('老闆，快來草原這邊！'); return; } if (performance.now() - DUN_QT < 1900) return;
    DUN_QT = 0; D.qw = dk(); dunQuake(); return; }
  if (D.bk) { const w = D.bk === 2; D.bk = 0; if (h.act === 'hunt' || rfDay(h, 1)) dunHome(w); return; }   // 還沒按「回去」就重新整理：直接送他回村
  if (D.go != null && (D.go !== dk() || (isRf(D.gk) ? !rfDay(h) || hourOf() >= 20 : h.act !== 'hunt'))) { const old = isRf(D.gk) && !D.at && h.act === 'hunt'; dunBack(); if (old) goHome(); /* 搬家以前就走在草原上的：先回村 */ return; }
  if (D.st === 0) { if (!featFight() && zgFree() /* §K0-1-打 */) dunCard(); return; }
  if (D.go === dk()) { if (isRf(D.gk)) { rfWait(h); return; } if (dunNear(h) && !(h.leg) && zgFree(24)) dunRun(h); return; }
  if (dunAmTick(h)) return;
  if (rfTick(h)) return;
  if ((dunBags().length || dunMk()) && !S.agOut && vgoTo('office', h)) { if (vgoAt('office') && zgFree(23) && dunSee()) DGN.open(dunBags().length ? 'ident' : 'make', dunMk()); return; }   // 他先走到事務所門口，才打開來看
  if (wdTick(h)) return;   // §F3-洞-林：裂縫、帶回來的東西先
  if (D.s3 != null && !S.scrNew /* 卷軸換算那張先跳 */ && !D.seen.sh3 && dk() > D.s3 && D.sh >= DUN_SH && S.featWk !== dk() && hourOf() >= 10 && !dunWant() && !featFight() && zgFree()) { dunSh3(); return; }
  // §F3-洞-2、§F3-洞-3 新副本：換月的月結卡看完、這週沒有別的新東西，他人在村裡、走過去看，才演出來（rift.js rfCome）
  const nk = dunDue(); if (nk && (rfSeen() || !dunHas(1)) /* 舊存檔先演搬家 */ && rfCome(nk, h)) return;
  // §F3-洞-2 上個月欠薪：這個月提醒一次還有免費次數（不提廣告）
  const PL = S.pay && S.pay.g === S.gen && S.pay.last; if (PL && PL.owe > 0 && S.pay.owe > 0 && D.ow !== S.day && !nk && dunHas(1) && dtkFree(1) > 0 && !dunQ(1) && D.go == null && dunFit(h) && dk() > (D.rw ?? -1) /* 他去得了才提醒 */ && dunShow() && !mcAgain() && zgFree()) { D.ow = S.day; ev('', '異空裂縫', '金錢副本今天還有免費次數'); toast('金錢副本今天還有免費次數'); save(); } }
setInterval(() => { try { dunTick(); } catch (e) { console.error(e); } }, 1000);

// 待辦（鈴鐺）：等了一週他還沒去看 → 留一條，點了叫他去（ui.js renderAlerts）
function dunBell(h){ const D = S.dun; if (!D || offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return null;
  if (D.o == null) return D.tk != null && dk() > D.tk && !D.ask && D.sk !== dk() && dunSoon(h) ? ['', '草原那邊有怪聲', 'dunQ', '', '問號'] : null;
  return rfLate() && !S.agOut && !(h.act === 'visit' || h.visit > 0 || famGrief(h)) && hourOf() >= (wkOf() ? 7 : 10) && hourOf() < 21 /* 這幾種時候後面的介紹卡跳不出來，先不列 */ ? ['', `${rfPl()}旁邊有怪光`, 'rfQ', '', '問號'] /* 裂縫先 */ : wdBell(); }
function dunAsk(){ const D = dun(), h = H(); openPop(`<div class="dnp"><div class="f16">門衛說，草原那邊有怪聲。</div><button class="pb au qbtn" data-dnask="1">叫他去看看</button></div>`, '草原有怪聲', IC('問號', 2), 0, 1);
  document.querySelector('#mBox [data-dnask]').onclick = () => { D.ask = 1; closeMission(); if (!(h.act !== 'hunt' && hourOf() >= 7 && hourOf() < 13 && vgoFree(h) && dunTrip(h))) toast(`${h.name}有空就去看看`); renderAll(); save(); }; }

// ================= 草原地圖上的洞 =================
function dunHole(g){ const X = DUN_X, Y = DUN_Y, O = '#3f2631', el = (c, a, b, dy = 0) => { g.fillStyle = c; for (let y = -b; y <= b; y++) { const w = Math.round(a * Math.sqrt(1 - (y / (b + .5)) ** 2)); g.fillRect(X - w, Y + y + dy, w * 2, 1); } };
  el(O, 24, 9); el('#8a5a41', 22, 7); el('#4a2f30', 19, 5, 1); el('#1d1119', 16, 4, 2);
  [[-24, -3, 7, 5], [-19, 5, 5, 4], [19, 4, 7, 5], [13, 8, 4, 3]].forEach(([x, y, w, h]) => { g.fillStyle = O; g.fillRect(X + x - 2, Y + y - 2, w + 4, h + 4); g.fillStyle = '#a8a4b0'; g.fillRect(X + x, Y + y, w, h); g.fillStyle = '#d8d4dc'; g.fillRect(X + x, Y + y, w - 2, 1); });
  g.fillStyle = O; g.fillRect(X + 13, Y - 18, 10, 16); g.fillStyle = '#a0683a'; g.fillRect(X + 15, Y - 16, 6, 12); g.fillStyle = '#d9b06a'; g.fillRect(X + 15, Y - 10, 6, 3); g.fillStyle = O; g.fillRect(X + 4, Y - 10, 11, 5); g.fillRect(X + 1, Y - 8, 5, 12); g.fillStyle = '#d9b06a'; g.fillRect(X + 5, Y - 8, 10, 1); g.fillRect(X + 3, Y - 6, 1, 9); }
function dunMap(){ if (dunOpened()) dunHole(ctx); }
const dunHit = (x, y, vw) => dunOpened() && vw === ZONES[0].map && Math.abs(x - DUN_X) < 28 && y > DUN_Y - 20 && y < DUN_Y + 14;
