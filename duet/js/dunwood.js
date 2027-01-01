// §F3-洞-林　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dunwood.js：森林的樹洞（方絢 12/29「森林副本可以」；事件順序表在專案資料夾 改動日誌/事件順序表_森林蛛絲副本.md）
//   打贏森林守門、荒地入口教完、商會問完分部、草原坑洞下過第一次 → 他自己走去看森林的老樹 → 蛛網掉下來露出樹洞 → 小卡排進行程（副本編號 3）→ 三關，頭目「織巢大蛛」掉蛛絲套
//   這裡管：什麼時候打開、他怎麼走過去、地圖上的老樹、黃框和待辦。一趟的規則跟草原共用（dungeon.js），演出在 dunplay.js，圖在 woodart.js，數字在 duntix.js（DUN_NUM.setW、silk）
'use strict';
const WD_X = ZONES[1].rect0[2] - 64 /* §A2-寬：跟著森林右邊走（原本寫死 2384，加寬後會跑到安全點上） */, WD_Y = 126;   // 老樹在森林地圖上的位置（樹根最底下）
const WD_QX = WD_X - 30, wdAtQ = h => Math.abs(h.x - WD_QX) <= 8;   // 他站在樹的左邊看
// S.dun.wd＝{ best:打贏過最難的, sh:蛛絲碎片, seen:{ 教過的記號 }, s3:碎片第一次夠的週, mk:剛拼好還沒收的那件, o:打開的週, om:月, st:0 卡還沒跳／1 黃框帶路／2 講完, m1、w1:第一次下洞回來的月、週,
//   tk:前提都到齊的週, nx:最早哪週, nxo:離線回來延過一次了, hd:他先不接別的事的週數{w,n}, ask、askD:你叫他去看、哪一週叫的, sk:這週去看, sc:原本在第幾層, sa:幾點走到, sn、sx:說過話、這週等不到你的週, qw:演的週,
//   ld、lt:黃框開始的週、小時, l2:-1 第二次帶, lh:這週先收起來 }　只記遊戲裡的週和月。下一代：洞、碎片、打贏過的難度都留著
const wdS = () => { const D = dun(); return D.wd || (D.wd = { best:-1, sh:0, seen:{} }); };
const wdOpen = () => !!(S && S.dun && S.dun.wd && S.dun.wd.o != null);

// ================= 什麼時候打開 =================
// 前提（跟這週有沒有撞到別的無關）：森林守門、荒地入口講完、分部的事問完也搬完、草原坑洞下過第一次（最多等兩個月）
function wdBase(){ const D = S.dun, Z = zg(), c = S.cb; if (!D || D.o == null || !gateWon(1) || !zoneOpen(2)) return false; if (S.featNew && !S.featQ /* 舊存檔先補開 */ || !Z.all && Z.w && Z.w.m == null) return false;
  if (!c || c.a === dk() || c.st === 'yes' || c.on === dk()) return false; return D.m1 != null || S.day - (D.om ?? -9) >= 2; }
// 這週可以（不看他在哪）。你在待辦叫他去的：這週開過別的也照樣去
function wdSoon(){ if (offline || !S || !S.dun || wdOpen()) return false; const W = wdS(), D = S.dun, B = zg().big; if (W.tk == null || dk() < (W.nx ?? 0) || !wdBase() || B && B.d === dk() || D.run || D.go === dk()) return false; if (W.ask || W.sk === dk()) return true;
  return S.featHd !== dk() && S.featWk !== dk() && !dunWk0() && D.sk !== dk() && !(rfPend() && rfLate() < 2) /* 裂縫先；等太久了就不等它 */; }
// 他先不接別的事去看：最多兩週，沒演成就隔四週再試（跟草原專程去看 dunTrip 的算法一樣）
function wdHold(){ const W = wdS(), K = W.hd = W.hd || { w:dk(), n:1 }; if (K.w === dk()) return K.n <= 2; if (K.n >= 2 && dk() - K.w < 4) return false; K.n = K.n >= 2 ? 1 : K.n + 1; K.w = dk(); return true; }
const wdDay = h => wkOf() > 0 /* 月初留給月結、發薪 */ && !dunUrg() && !S.queue.some(x => x.kind === 'gate' && qCan(x)) && dunDay(h) && h.sta >= 35 && h.hp >= .5 && !cnBusy() /* 當天約了大競技場、大劇院那些 */ && (S.dun.rw ?? -1) < dk() && !S.queue.some(x => x.kind === 'rest' && x.wk === dk()) /* 這週該休息 */;
const wdFar = h => cbOpen() && cbFar(h);
// 早上出門前（sim.js dayStart）、或你在待辦按了「叫他去看看」：從村子走去森林。人在王都超過兩週都沒回來，就專程回村一趟
function wdTrip(h){ if (!wdSoon() || !wdDay(h)) return false; const W = wdS();
  if (wdFar(h)) { if (dk() - W.tk <= 2 || h.capB || h.hw || h.mission) return false; if (!wdHold()) return false; W.sk = dk(); tripPut(); W.sa = W.sc = null; h.capGo = { d:dk(), z:1 }; h.act = 'idle'; h.zone = -1; h.capB = 1; h.capN = 2; say(`我回村一趟，森林那棵老樹我想去看看。${S.dun.pp ? `「${S.dun.pp.n}」改下週。` : ''}`); goHome(); save(); return true; }
  if (!inVil(h) && !(h.postWake === dk() && !h.campOut && !h.hw) /* 沒租分部、在礦坑以後的據點醒來：直接從那裡走去森林 */ || !(W.ask || wdHold())) return false; const g = S.gateCh; S.gateCh = null; startHunt(1); S.gateCh = g ?? null; if (h.act !== 'hunt' || h.zone !== 1) return false;
  W.sk = dk(); tripPut(); W.sa = null; W.sc = h.cell; h.cell = 0; h.gathering = false; h.gateGo = null; h.gateDk = dk(); h.tx = WD_QX; h.ty = 148; say(S.dun.pp && S.dun.pp.d === dk() ? `森林那棵老樹怪怪的，我先去看看。「${S.dun.pp.n}」改下週。` : '森林那棵老樹怪怪的，我去看看。'); save(); return true; }
// ---------- 這週排了事，他又想去看草原怪聲或老樹：早上先問你（方絢 1/1「先問你」，沒空回就照排程） ----------　§F3-洞-先問
// S.dun：tw 這天早上在等你回{d,k:'d' 草原／'w' 老樹,a 問了沒}、tq 哪一週問過（4 週內不再問）、pp 為了去看延到下週的那件{d,n}（真的看到了才寫進紀錄）
const TRIP_WK = 4, tripIt = () => { qSort(); return S.queue.find(x => qCan(x) && !x.riskQ); }, cntOk = K => !K || (K.w === dk() ? K.n <= 2 : !(K.n >= 2 && dk() - K.w < 4));   // cntOk：只看不算次數
const tripIdle = h => h.act === 'rest' || h.act === 'post' && h.postZ === 2 && wdFar(h);   // 在村裡閒著，或人在王都分部裡
const tripWait = () => { const T = S.dun && S.dun.tw; return !!T && T.d === dk(); };   // 這天早上正在等你回（branch.js cbTick：先不動他）
const tripHold = () => { const D = S.dun; return tripWait() || !!D && D.tn === dk() && !D.ask; };   // 正在等你回，或這週說好照排程：每秒檢查那邊不能自己跑去看（你後來按「叫他去看看」就照去）
const tripOn = () => { const h = H(); return tripWait() && !!h && tripIdle(h) && hourOf() >= 7 && hourOf() < dunAmT(); };
const tripD = h => { const D = S.dun; return dunSoon(h) && !dunUrg() && dunDay(h) && inVil(h) && !(cbOpen() && cbFar(h)) && h.sta >= 35 && h.hp >= .5 && !famGrief(h) && !(h.visit > 0) && D.wn !== dk() && D.sk !== dk() && D.sx !== dk() && (D.ask || wkOf() > 0 && !S.queue.some(x => x.kind === 'gate' && qCan(x)) && !cnBusy() && !twLock() && (D.rw ?? -1) < dk() && !S.queue.some(x => x.kind === 'rest' && x.wk === dk()) && cntOk(D.th)); };   // 跟 dunTrip 同一套條件
const tripW = h => { const W = wdS(); return wdSoon() && wdDay(h) && (wdFar(h) ? dk() - W.tk > 2 && !h.capB && !h.hw && !h.mission && cntOk(W.hd) : (inVil(h) || h.postWake === dk() && !h.campOut && !h.hw) && (W.ask || cntOk(W.hd))); };   // 跟 wdTrip 同一套條件
// dayStart（sim.js）：1＝先留著問你、-1＝這週不去看（照排程）、0＝跟這裡無關
function tripMorn(h){ const D = S.dun; if (offline || !D) return 0;
  if (D.ask && wkOf() === 0 && tripD(h)) { D.tw = { d:dk(), k:'d', a:2 }; save(); return 1; }   // 你叫他去看草原怪聲，這週是月初：10 點前留給月結卡，10 點才出門（a:2）
  const it = tripIt(); if (!it) return 0; const k = tripD(h) ? 'd' : tripW(h) ? 'w' : ''; if (!k || (k === 'd' ? D.ask : wdS().ask) /* 你在待辦叫過他去的，不再問 */) return 0;
  if (S.agOut || D.tq != null && dk() - D.tq < TRIP_WK || it.kind === 'rest' /* 排了休息就先休息 */ || it.until === S.day || it.cap || it.wk != null || it.myDuel /* 有日子的延一週會過期 */) { D.tn = dk(); return -1; }
  D.tw = { d:dk(), k, a:0 }; save(); return 1; }
function tripPut(){ const it = tripIt(); S.dun.pp = it ? { d:dk(), n:qShort(it.n) } : null; }
function tripLog(w){ const P = S.dun.pp; if (!P) return; S.dun.pp = null; if (P.d === dk() && S.queue.some(x => qShort(x.n) === P.n)) ev('', '排程', `「${P.n}」改到下週：先去看${w}`); }
function tripGo(h){ S.dun.tw = null; S.dun.tn = dk(); if (tripIdle(h) && !(S.queue.length && runQueue())) dunAmHunt(h); save(); renderAll(); }   // 照排程出門
const tripFree = () => { const b = S.bq; if (!b || b.open) return gpFree(); S.bq = null; try { return gpFree(); } finally { S.bq = b; } };   // 頭上掛著還沒點開的「？」不算忙：這一題有時限，先問
const tripQ = q => !!q && q.key === 'trip';
setInterval(() => { try { const D = S && S.dun, T = D && D.tw, h = T && H(); if (!T || offline || OFFP) return; const drop = () => { D.tw = null; S.qq = (S.qq || []).filter(q => !tripQ(q)); if (tripQ(S.q)) { S.q = null; renderReplies(); } };
  if (T.d !== dk() || !h || !tripIdle(h)) { drop(); return; }
  if (T.a === 2) { if (hourOf() >= 10 && vgoFree(h) || hourOf() >= 12 || S.agOut) { D.tw = null; if (!dunTrip(h)) tripGo(h); } return; }
  if (S.agOut || hourOf() >= dunAmT()) { drop(); tripGo(h); return; }   // 等到 11 點（限時的委託 9 點）你都沒空，就照排程
  const has = tripQ(S.q) || (S.qq || []).some(tripQ); if (T.a && !has) T.a = 0;   /* 問到一半關掉重開：再問一次 */ if (T.a || hourOf() < 7 || !tripFree()) return;
  const it = tripIt(); if (!it) { drop(); tripGo(h); return; } const n = qShort(it.n), t = T.k === 'd'; T.a = 1;
  ask('trip', `${t ? '草原那邊有怪聲' : '森林那棵老樹怪怪的'}，我想去看看。可是這週排了「${n}」……先去哪邊？`, [`照排程，先做「${n}」`, `先去${t ? '草原' : '看老樹'}，「${n}」改下週`], { k:T.k }, 1); } catch (e) { console.error(e); } }, 500);
QH.trip = function(i, d){ const h = H(), D = S.dun; if (!h || !D || !D.tw) return; D.tw = null; if (i >= 0) D.tq = dk();   /* 沒回的不算，下週再問 */ if (!tripIdle(h)) return;
  if (i === 1) { const far = h.act === 'post'; if (far) h.act = 'idle';   /* 人在分部：先起身才走得了 */ if (d.k === 'd' ? dunTrip(h) : wdTrip(h)) { save(); renderAll(); return; } if (far) cbStay(h, 1); say('……今天好像走不開，下次再去看。'); }
  if (i === 0) say(d.k === 'd' ? '好，草原那邊下次再看。' : '好，老樹下次再看。'); tripGo(h); };
// 住王都分部、這週人在村子：改去森林打怪，順路看老樹（branch.js startHunt）
const wdNearWk = h => !offline && !tripHold() /* §F3-洞-先問：這週說好照排程 */ && !!S.dun && !wdOpen() && cbOpen() && !cbFar(h) && S.gateCh == null && wdSoon() && wdDay(h) && wdHold();
// 每一步（dungeon.js dunStep）：走到老樹旁邊站著等你
function wdStep(h){ const D = S.dun, W = D && D.wd; if (!W || W.o != null || W.sk !== dk() || offline || h.act !== 'hunt' || h.zone !== 1) return false; const hr = hourOf(), at = wdAtQ(h); if (h.target || hr >= (at ? 19 : 17) || W.sx === dk() || !wdSoon() || S.agOut && !at) { if (!h.target && W.sc != null) { h.cell = W.sc; W.sc = null; } return false; }   /* 手上這隻打完才走過去；太晚了就照平常過，下次再去 */
  if (W.sc == null) { W.sc = h.cell; h.cell = 0; }
  if (at) { if (W.sa == null) W.sa = hr; if (hr - W.sa >= 2) { W.sx = dk(); h.cell = W.sc; W.sc = null; return false; } }   // 等了兩小時你都沒空看：回去打怪
  h.fighting = false; if (W.sn !== dk() && Math.abs(h.x - WD_QX) < 90) { W.sn = dk(); say('咦？老樹上的蛛網在動……'); } h.tx = at ? h.x : WD_QX; h.ty = at ? h.y : 148; return true; }
const wdLive = h => { const W = S.dun && S.dun.wd; if (!W) return false; const hr = hourOf(); return W.o == null ? W.sk === dk() && W.sx !== dk() && h.act === 'hunt' && h.zone === 1 && hr < 19 && wdSoon() : W.st === 0 && hr < 21; };   // 這段照 ×1 跑
// 演出那週、第一次進樹洞那週：別的新東西先等
const wdWk = () => { const D = S.dun, W = D && D.wd; return !!W && (W.o === dk() || W.w1 === dk() || W.o != null && W.m1 == null && D.gk === 3 && (D.go === dk() || D.last === dk())); };
// 網斷光那一刻就記好（dunplay.js sTree）：演到一半離開，回來不重演，直接看卡
function dunTreeOpen(){ const W = wdS(), h = H(); if (W.o != null) return; W.o = dk(); W.om = S.day; W.st = 0; W.ask = 0; S.featWk = dk(); if (W.sc != null && h.act === 'hunt' && h.zone === 1) h.cell = W.sc; W.sc = null; ev('warn', '森林', '森林的老樹露出一個樹洞'); tripLog('森林的老樹'); try { logLife('森林的老樹上，蛛網全掉了下來，露出一個樹洞'); } catch (e) {} save(); }
// 要去打的那天：走到老樹前面（dungeon.js dunGo；到了由 dunTick 開整頁）
function wdGo(h){ const D = dun(), W = wdS(), g = S.gateCh; S.gateCh = null; startHunt(1); S.gateCh = g ?? null; h.cell = 0; h.gathering = false; h.gateGo = null; h.gateDk = dk(); D.go = dk(); if (W.m1 == null) S.featWk = dk(); h.tx = WD_X; h.ty = 148; say(D.run ? '今天去樹洞，接著上次打！' : W.m1 == null ? '今天去森林的樹洞，看看裡面有什麼！' : '今天去樹洞！'); }

// ================= 一秒看一次（dungeon.js dunTick；裂縫、鑑定都沒事才輪到）。回傳 true＝這一秒有事 =================
let WD_QT = 0;   // 他喊你的那一刻
function wdTick(h){ const W = wdS(), hr = hourOf(); if (W.o != null) { if (W.st === 0) { if (!featFight() && zgFree()) wdCard(); return true; } wdLeadTick(); return false; }
  if (W.tk == null) { if (!wdBase()) return false; W.tk = dk(); if (S.featWk === dk() || S.featHd === dk()) W.nx = dk() + 1; }
  if (!wdSoon() || !wdDay(h)) return false;
  if (h.act !== 'hunt') { if ((W.ask || W.tk === dk() && !tripHold()) && !wdFar(h) && hr >= 7 && hr < 12 && vgoFree(h) && zgFree(12)) return wdTrip(h); return false; }   // 人在村裡：他自己走去森林，不在家裡演
  if (h.zone !== 1 || h.leg || h.gathering || hr >= 19) return false;
  if (W.sk !== dk()) { if (hr >= 9 && hr < 15) { W.sk = dk(); W.sc = W.sa = null; save(); } return false; }   // 本來就在森林打怪：順路走過去
  if (!wdAtQ(h) || h.target || W.sx === dk() || !zgFree(19) || !dunSee()) { WD_QT = 0; return false; }
  if (!WD_QT) { WD_QT = performance.now(); say('老闆，快來森林這邊！'); return true; } if (performance.now() - WD_QT < 1900) return true;
  WD_QT = 0; W.qw = dk(); DGN.open('tree', () => { dunTreeOpen(); setTimeout(() => { try { if (zgClear() && wdS().st === 0) wdCard(); } catch (e) { console.error(e); } }, 500); }); return true; }
{ const s0 = showSummary; showSummary = function(){ const W = S && S.dun && S.dun.wd; if (S && S.dun && S.dun.o != null && !wdOpen() && gateWon(1) && !(W && W.nxo)) { const w = wdS(); w.nx = dk() + 1; if (w.tk != null) w.nxo = 1; } return s0.apply(this, arguments); }; }   // 離線剛回來那週不演，延一週（只延一次）
const wdGen = () => { const W = S.dun && S.dun.wd; if (!W) return; W.sk = W.sc = W.sn = W.sa = W.sx = null; W.ask = 0; W.hd = null; };   // 換新勇者
{ const l0 = legTxt; legTxt = function(h){ const W = S && S.dun && S.dun.wd; if (W && W.o == null && W.sk === dk() && W.sx !== dk() && !offline && h === H() && h.act === 'hunt' && h.zone === 1 && !h.target && h.tx === (wdAtQ(h) ? h.x : WD_QX) && heroMap(h) !== 'vil') return wdAtQ(h) ? '在看森林的老樹' : '去看森林的老樹'; return l0.apply(this, arguments); }; }

// ================= 介紹卡、黃框 =================
function wdCard(){ const W = wdS(); if (W.o == null || W.st !== 0) return; if (!dunTut()) { W.st = 2; save(); return; }   // 關掉教學：訊息列已經寫了，規則在小卡的問號
  zgCard('樹洞', '森林的樹洞', ['這裡的頭目會掉蛛絲套。\n跟草原的坑洞用同一種券。'], () => { W.st = zgLead() && !tutHas('k', 'dunk3') ? 1 : 2; W.ld = dk(); W.lt = zgNow(); W.l2 = W.lh = 0; if (W.st === 1 && dunLeadOk(3)) wdLook(); }); }
function wdLook(){ if (sheetT) closeSheet(); if (PIP.shown || heroMap(H()) === 'vil') { cam.snap = 1; scnFade(); } V.pan = null; V.drag = null; V.look = { b:{ x:WD_X - 1, w:2, t:0 }, hn:H().name, gen:S.gen, me:1, pit:1 }; }
const wdLooking = () => !!V.look && !!V.look.b && V.look.b.x === WD_X - 1;
const wdLeadEnd = () => { const W = wdS(); if (W.st === 1) W.st = 2; };
// 兩小時沒理先收掉，下一週再帶一次，再不理就不帶；那顆按鈕暫時按不了就先藏著
function wdLeadTick(){ const W = wdS(); if (W.st !== 1) return; if (!zgLead() || tutHas('k', 'dunk3') || dunQ(3) || dunGoK(3)) { wdLeadEnd(); return; }
  if (dk() > W.ld) { if (W.l2 === -1) { wdLeadEnd(); return; } W.l2 = -1; W.lh = 0; W.ld = dk(); W.lt = zgNow(); return; }
  if (W.lh) return; if (!dunLeadOk(3) || uiOpen() || document.querySelector('#mission.on')) { W.lt = zgNow(); return; } if (zgNow() - W.lt >= 2) { if (W.l2 === -1) wdLeadEnd(); else W.lh = 1; if (wdLooking()) vlkBack(); } }
const wdEl = () => { const r = cv.getBoundingClientRect(), K = r.width / 360, x = r.left + (180 + (WD_X - cam.x) * cam.z) * K, y = r.top + (SH / 2 + (WD_Y - 12 - cam.y) * cam.z) * r.height / SH, a = 24 * cam.z * K, b = 18 * cam.z * K; return x < r.left || x > r.right || y < r.top || y > r.bottom ? null : { getBoundingClientRect:() => ({ left:x - a, top:y - b, right:x + a, bottom:y + b, width:2 * a, height:2 * b }) }; };
const WD_TQ = { n:'dunk3', when:() => true, at:() => { const q = s => document.querySelector(s);
  if (q('#mission.on')) { const p = q('#mBox [data-dkind="3"] [data-dun="q"]'), c = q('#mBox [data-dk="3"]'), s = q('#mBox [data-dk="s"]'), b = q('#mBox [data-dkind] [data-dun="bk"]'); return p ? p.disabled ? [null, ''] : [p, '排進排程，輪到了我就去。'] : c ? [c, '點「森林的樹洞」。'] : s ? [s, '點「套裝副本」。'] : b ? [b, '點「選別的副本」。'] : [null, '']; }
  if (sheetT) return [null, '']; if (wdLooking()) return [wdEl(), '點這個樹洞。']; const b = $('bDun'); return [b && !b.hidden ? b : null, '點右上這個洞。']; } };
{ const p0 = tutPick; tutPick = function(){ const D = S && S.dun, W = D && D.wd; if (W && W.st === 1 && !W.lh && !offline && D.st !== 1 && !D.kl && dunLeadOk(3) && !tutHas('k', 'dunk3')) { const m = document.querySelector('#mission.on');
    if (!S.q && !(typeof LFE !== 'undefined' && LFE) && !$('tmenu') && !$('hmenu') && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#thea, #end.on, #dying.on, #evp.on') && (!m || m.querySelector('#mBox :is([data-dk], [data-dkind])')) && !(qkOff() && !m && !wdLooking())) return WD_TQ; }
  return p0.apply(this, arguments); }; }

// ================= 待辦：等超過一週還沒去看 =================
function wdBell(){ const W = S.dun && S.dun.wd; return W && W.o == null && W.tk != null && dk() > W.tk && (!W.ask || dk() - (W.askD ?? dk()) >= 3 /* 叫過他，隔三週還沒去成：再列出來 */) && W.sk !== dk() && wdBase() ? ['', '森林那棵老樹怪怪的', 'wdQ', '', '問號'] : null; }
function wdAsk(){ const W = wdS(), h = H(), far = wdFar(h); openPop(`<div class="dnp">${wdImg(2)}<div class="f16">${esc(h.name)}說，森林那棵老樹怪怪的。${far ? '<br>他在王都，回村那週就去。' : ''}</div><button class="pb au qbtn" data-dnask="1">${far ? '好，回村再去' : '叫他去看看'}</button></div>`, '森林的老樹', IC('問號', 2), 0, 1);
  document.querySelector('#mBox [data-dnask]').onclick = () => { W.ask = 1; W.askD = dk(); closeMission(); const hr = hourOf(); if (far || !(wdSoon() && wdDay(h) && h.act !== 'hunt' && hr >= 7 && hr < 12 && vgoFree(h) && wdTrip(h))) toast(far ? `${h.name}回村那週就去` : `${h.name}有空就去看看`); renderAll(); save(); }; }

// ================= 森林地圖上的老樹（還沒打開：包滿蛛網；打開後：看得到樹洞，晚上洞口有一點亮） =================
let WD_LIT = null;
function wdLitCv(){ if (WD_LIT) return WD_LIT; const c = document.createElement('canvas'); c.width = 18; c.height = 18; const g = c.getContext('2d'), f = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; f('rgba(127,224,192,.16)', 3, 5, 12, 13); f('rgba(127,224,192,.2)', 5, 9, 8, 9);
  [[4, 14, '#8ff0d0'], [11, 12, '#b99af0'], [8, 15, '#8ff0d0']].forEach(([x, y, k]) => { f(k, x, y, 4, 2); f('#ffffff', x + 1, y, 1, 1); f('#d8f8ec', x + 1, y + 2, 2, 2); }); return WD_LIT = c; }
function wdMap(L, R){ if (WD_X + 60 < L || WD_X - 60 > R) return; const o = wdOpen(); WDA.treePut(ctx, o ? 2 : 0, WD_X, WD_Y); if (o && rfDark()) { const T = ctx.getTransform(), c = wdLitCv(); BLD_LIT.push([c, T.a * (WD_X - 9) + T.e, T.d * (WD_Y - 18) + T.f, 18 * T.a, 18 * T.d]); } }
const wdHit = (x, y, vw) => wdOpen() && vw === ZONES[1].map && Math.abs(x - WD_X) < 30 && y > WD_Y - 92 && y < WD_Y + 8;
// 小卡和翻頁卡的圖：老樹下半截和樹洞
const wdImg = (z = 1) => { const c = document.createElement('canvas'); c.width = 84; c.height = 64; c.getContext('2d').drawImage(WDA.tree(wdOpen() ? 2 : 0), -10, -44); return `<img src="${c.toDataURL()}" width="${84 * z}" height="${64 * z}" alt="老樹" draggable="false" style="image-rendering:pixelated">`; };
const wdBossCv = () => { const s = WDA.spider('idle', 'n', 0), c = document.createElement('canvas'); c.width = s.width; c.height = s.height - 8; c.getContext('2d').drawImage(s, 0, -8); return c; };
