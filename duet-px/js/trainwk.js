// §K4-1a §D1-5-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · trainwk.js：照顧頁的「特訓 1 週」（方絢 12/26「陪他去特訓場練一週，可是他吃完飯才去，練不到十分鐘就直接回家」「沒有顯示經驗值加多少、體力值扣多少」）
//   按下去：早上 7:30 前、他在村子裡有空，今天就去；其他時候約明天早上。隔天吃完早餐，在事務所門口跟你一起出發，從早練到傍晚 6 點，分 8 段，你一直陪在旁邊。
//   練完頭上跳「經驗 +多少　體力 −多少」，訊息也寫一行。費用、經驗、每小時花的體力、只用掉一週，都跟原本一樣。順序表：專案資料夾 陪練一週_1226/事件順序表.md
//   約好還沒去的，只放在 S.careP 裡（wait:1、w0 哪一週約的）；今天正在練的記在 h.tw = { d 哪一週, s:'on' 正在練／'fin' 練完了, me 你有沒有陪, go 門口那段演完了, sh 正在演, it 付錢那筆, xp 經驗給過了, s0、s1 開始和結束的體力 }
'use strict';
const TW = { now:7.6, eat:6.6, late:10, sta1:17, xp:17.6, end:18, sta:55, wait:4 };   // now 幾點前按下去當天就去、late 門口那段最晚幾點演、sta1 練到幾點（之後不再花體力）、xp 幾點給經驗（先道謝，再跳數字，兩個不疊在一起）、sta 早上體力不到這麼多就先休息一週（練一天會花 48，不會練到累倒）、wait 最多等幾週，還去不成就退錢
const TW_SEG = [[6, 'ystep'], [9, 'tswing'], [10.5, 'tpush'], [12, 'klunch'], [13.2, 'ycalm'], [14.2, 'twater'], [15.3, 'tlast'], [17, 'kthx'], [TW.end, '']];
const TW_N = { ystep:'在鬥技場跟教練練腳步', tswing:'在鬥技場打稻草人', tpush:'在鬥技場做深蹲', klunch:'在鬥技場吃便當', ycalm:'在鬥技場閉眼聽教練說', twater:'在鬥技場喝水休息', tlast:'在鬥技場做最後一輪', kthx:'跟教練道謝' };
const twD = h => !!(h && h.tw && h.tw.d === dk()), twOn = h => twD(h) && h.tw.s === 'on' && h.act === 'train';   // 這一週是特訓週／他現在正在練
const twWait = h => (h && S && S.careP || []).find(x => x.k === 'ctrain' && x.wait && (!x.hid || x.hid === careHid(h))) || null;   // 約好了、還沒去
const twAt = h => twOn(h) && !!h.tw.go && !LFE && heroMap(h) === 'vil' && V.x != null && !V.inside && !V.mv && !V.exiting && Math.abs(V.x - VD.arena) < 4 && (V.t || 0) === (VT.arena || 0);   // 真的走到鬥技場了
const twMe = h => twOn(h) && !!h.tw.me && !!h.tw.go && !S.agOut && !LFE && !offline;   // 你正陪在鬥技場
let TWP = null, TW_GO = 0;   // TWP：你現在畫在哪（不存檔）；TW_GO：正在開演門口那段
// 你站哪：到了鬥技場站他左邊；門口那段沒演到的，跟在他後面一起走過去
const twMX = () => TWP ? TWP.x : VD.arena - 30, twMY = () => TWP ? TWP.y : V_WALK + VOFF[VT.arena || 0];
function twWalk(h, now){ if (V.x == null) return; const [hx, hy] = villagePos(h), at = h.tw.at, tx = at ? VD.arena - 30 : hx + (V.left ? 16 : -16), ty = at ? V_WALK + VOFF[VT.arena || 0] : hy, dt = Math.min(.1, (now - (TWP ? TWP.t : now)) / 1000);
  if (!TWP || TWP.d !== dk() || !at || Math.abs(ty - TWP.y) > 2 || Math.abs(tx - TWP.x) > 70) { const q = TWP && TWP.d === dk() && !at && Math.abs(tx - TWP.x) < 60; TWP = { x:q ? TWP.x + clamp(tx - TWP.x, -90 * dt, 90 * dt) : tx, y:ty, t:now, d:dk(), mv:!at && V.mv, left:!at && V.left }; return; }
  const s = clamp(tx - TWP.x, -40 * dt, 40 * dt); TWP.x += s; TWP.y = ty; TWP.t = now; TWP.mv = Math.abs(s) > .05; TWP.left = TWP.mv && s < 0; }
const twLock = () => { const h = S && H(); return !offline && !TW_GO && !!h && twOn(h) && hourOf() >= TW.eat; };   // 出發以後到練完：別的演出都先等（一大早 6 點的年終煙火、月初那些照舊）
const twHold = h => !offline && !h.tw.go && !(h.tw.it && h.tw.it.own) && hourOf() >= TW.eat && offDoor() && uiOpen() && !hidOpening() && !hidPageOn();   // 你還開著選單：他在門口等你，時鐘先停住，關掉就出發
const twV0 = h => expNeed(h.lv) * .45 * WK_Y * 2;   // 以前點他「去練功」（免費）那週的經驗；按鈕 12/26 拿掉了，舊存檔練到一半的那週、付錢特訓的最低值還要用
// §K4-1a-2 付錢的特訓、進修班：比一件委託多兩成（方絢 12/26「訓練應該要比委託多」，選「多兩成，一個月限一次」）。委託照他現在接得到的最高區算（caseTop，跟公會板一樣）；比以前少的照以前
const TW_MIS = 1.2, twV = h => Math.max(twV0(h), TW_MIS * ZONES[caseTop()].exp * 8 * EXP_X);
// 一個月一次：村裡的特訓、王都兩種、他自己報的進修班合起來算；h.twM＝練完那次是哪個月。w＝這次會在哪一週去
const twFull = (h, w) => h.twM != null && h.twM === dkMo(w), TW_FULL = '這個月練過了，下個月再去';
const twCan = h => hourOf() < TW.now && heroMapRaw(h) === 'vil' && !V.exiting && !h.leg && !h.campOut && !h.mission && ['idle', 'rest', 'home', 'hunt'].includes(h.act) && twFit(h) && !twBusy(h);   // 現在按下去，今天就能去
const twWkV = h => twCan(h) ? dk() : dk() + 1, twWkC = h => cnMorn(h) ? dk() : dk() + 1;   // 村裡、王都：現在按下去會是哪一週去
const twArena = () => { const j = cnJob(); return !!(j && j.k === 'arena'); };   // 王都的特訓約好了
const twFx = (h, k = 1) => [`經驗 +${fmt(Math.round(twV(h) * k * expMul(h)))}`, `體力 −${k === 1 ? 3 * STA_USE * 8 : 30}`];   // 照顧頁那張小卡：照他現在的等級算；k 1.5＝王都大競技場

// ---------- 約好、出發 ----------
const twFit = h => !S.queue.some(x => qUrg(x) && x.kind === 'rest') /* 他累到自己排了休假 */ && h.sta + (h.lzNext && h.lzNext.day < dk() ? h.lzNext.v : 0) >= TW.sta && h.hp >= .5;
// 這週走不開：有急事、怪物潮、比武大會、答應顧小孩、家裡出事、要去王都、在等你談退休
const twBusy = h => S.defPend || S.queue.some(x => qUrg(x) && x.kind !== 'rest') || S.tourShow && S.tourShow.day === dk() || S.tour && (S.tour.wait || S.tour.delayed || S.tour.due != null || S.day % 12 === 9 && wkOf() === WK - 1 && S.tour.y === curY()) || h.sitKids && h.sitKids.wk === dk() && !h.sitKids.end || famGrief(h) || cnJob() && cnJob().on === dk() || retWait() || S.dun && S.dun.go === dk();
const twNm = it => it && it.own ? '進修班' : '特訓';
// §K4-1a-1 他自己花錢報名的進修班（sim.js heroShop）：走同一套，早上自己去、你不在旁邊；沒去成退回他的錢包。w0：付錢在一週的最後，算下一週約的
function twOwn(h, c){ S.careN = (S.careN || 0) + 1; (S.careP = S.careP || []).push({ k:'ctrain', cid:S.careN, hid:careHid(h), own:1, me:0, wait:1, w0:dk() + 1, wallet:c }); }
function twGo(h, it){ S.careP = S.careP.filter(x => x !== it); h.trainDays = 0; h.tw = { d:dk(), s:'on', me:it.me && !offline ? 1 : 0, it }; if (offline) h.tw.go = 1; setAct('train'); }
// 每週早上輪到他要做什麼的時候先問這裡（sim.js dayStart）；回傳 true＝這週已經排好了
function twMorn(h, ms){ const it = twWait(h); if (h.tw && h.tw.d !== dk()) h.tw = null; if (!it || !careFree(h)) return false;
  if (twBusy(h) || !offline && heroMapRaw(h) !== 'vil') { it.dl = 1; if (!offline) sys(`${h.name}這週走不開，${twNm(it)}往後延一週`); return false; }
  if (ms && !offline && humanEvent()) return true;   // 新的一個月：出走、挖角、談抽成先來（跟平常一樣）
  if (h.hp < .5 && potTot(h) > 0) drinkHp(h);   // 跟平常早上一樣：有血量藥水先喝
  if (!twFit(h)) { it.dl = 1; const i = S.queue.findIndex(x => qUrg(x) && x.kind === 'rest'); if (i >= 0) S.queue.splice(i, 1);   /* 這週就是休那個假，不再休一次 */ setAct('rest'); if (!offline) { say(SIX('體力不夠。今天先休息，下週再去。', '我、我才沒有累！……下週再去啦。', '今天身體好重！！下週一定去！！', '……先睡。下週再說。', '腿軟軟的……下週再去可以嗎……', '今天電池沒電！下週去！')); sys(`${h.name}${h.hp < .5 ? '傷還沒好' : '太累了'}，先休息一週，下週早上再去${it.own ? '上進修班' : '特訓'}`); } return true; }
  twGo(h, it); return true; }
{ const q0 = careQ; careQ = function(k, o = {}){ if (k !== 'ctrain') return q0.apply(this, arguments); const h = H(); if (!h) return; S.careN = (S.careN || 0) + 1;
    const it = Object.assign({ k, cid:S.careN, hid:careHid(h), me:1 /* 出發那刻你在不在，到時候再看 */, wait:1, w0:dk() }, o); S.careP = S.careP || []; S.careP.push(it); if (offline) return;
    if (twCan(h)) { twGo(h, it); h.tw.fast = 1; toast('約好了，現在就去'); }
    else if (o.ask) say(SIX('好。明天早上，門口見。', '明、明天早上別睡過頭喔。', '好！！明天一早就去！！', '……明天早上啊。好吧。', '明、明天早上……我會準時的。', '明天早上！我會先暖身！')); else toast('約好了，明天早上去'); }; }
// 舊存檔排在演出隊伍裡的特訓：改成約好、早上去
function twFix(){ if (!S || !S.careP) return; S.careP.forEach(x => { if (x.k !== 'ctrain' || x.wait) return; x.wait = 1; x.w0 = dk(); S.lfeQ = (S.lfeQ || []).filter(y => y.cid !== x.cid); }); }
{ const t0 = careTick; careTick = function(){ twFix(); return t0.apply(this, arguments); }; }
{ const p0 = lfePend; lfePend = function(){ const h = S && H(); if (h) { twFix(); if (!offline && twOn(h) && !h.tw.go) twShow(h, hourOf()); if (twLock()) return; } return p0.apply(this, arguments); }; }   // 特訓那天別的演出先排著，練完才演；時鐘停著的時候也從這裡看門口那段能不能開演
// 沒去成、沒練到：等太久就退錢；練到一半被別的事叫走，還沒拿到經驗的，改天早上重來
function twTick(h, hr){ const T = h.tw, w = twWait(h);
  if (twOn(h)) { if (hr >= 9 && T.s0 == null) T.s0 = h.sta; if (hr >= TW.sta1 && T.s1 == null) T.s1 = h.sta; }
  if (offline) return;
  if (w && dk() - w.w0 > TW.wait) { S.careP = S.careP.filter(x => x !== w); careRefund(h, w, `${h.name}一直走不開，${twNm(w)}沒去成`); return; }
  if (!twD(h) || T.s !== 'on') return;
  if (h.act !== 'train') { h.tw = null; if (!T.xp && T.it) { (S.careP = S.careP || []).push(Object.assign(T.it, { wait:1, w0:dk(), dl:1 })); sys(`${h.name}有事走開了，${twNm(T.it)}改天早上再去`); } return; }
  if (!T.go) { twShow(h, hr); return; }
  if (!T.at && twAt(h)) T.at = 1;
  if (hr >= TW.xp) twPay(h, 1);
  if (hr >= TW.end) { const me = twMe(h); T.s = 'fin'; setAct('idle'); if (me) meHomeGo(twMX(), twMY(), performance.now(), false); TWP = null; } }
// 門口那段：演、演完、演不了
function twShow(h, hr){ const T = h.tw, go = () => { T.go = 1; T.sh = 0; if (S.agOut || ME.bed) T.me = 0; if (T.me && !(T.it && T.it.tr)) { adj('trust', 2); if (T.it) T.it.tr = 1; } };   // 信任只給一次（中途被叫走、改天重來的不再給）
  if (T.it && T.it.own) { if (hr >= TW.eat) { go(); say(L('selfStudy')); } return; }   // 他自己報的進修班：吃完早餐自己去，不演門口那段
  if (T.sh) { if (!LFE) go(); }
    else if (hr >= TW.late && !twHold(h)) go();   // 一直有別的東西擋著：不演門口那段，直接去練
    else if (hr >= TW.eat && offDoor() && !(T.me && ME.bed && hr < 8)) { TW_GO = 1; try { if (lfeCanShow(h) && lfeRun() && !bagFxOn()) { if (S.agOut || ME.bed) T.me = 0; T.sh = 1; lfeStart({ k:'ctrain', tw:1, me:T.me, ask:T.it && T.it.ask, at:dk() }, 0); } } finally { TW_GO = 0; } } }
{ const s0 = staTick; staTick = function(h, hr){ const r = s0.apply(this, arguments); try { twTick(h, hr); } catch (e) { if (!scnErr++) console.error(e); } return r; }; }
// 給經驗、寫出數字（一週一次）。回傳 true＝這週的特訓經驗這裡給了，dayEnd 不用再給
function twPay(h, pop){ const T = h.tw; if (!twD(h)) return false; if (T.xp) return true; h.twM = dkMo(T.d); const v = twV(h), n = Math.round(v * expMul(h)); T.xp = n;
  const s = T.s0 != null && T.s1 != null ? Math.max(0, Math.round(T.s0 - T.s1)) : 0, t = `經驗 +${fmt(n)}`, u = s ? `體力 −${s}` : '';
  if (pop) lgPop(u ? `${t}　${u}` : t, 0, 1); ev('good', twNm(T.it), `${T.it && T.it.own ? `${h.name}上完一整週的進修班` : `${T.me ? `你陪${h.name}` : h.name}在鬥技場練了一整週`}，${t}${u ? `，${u}` : ''}`); gainExp(v); return true; }
const twWas = h => twD(h) && h.tw.s === 'fin' && ['idle', 'home', 'rest', 'drink'].includes(h.act) ? 'train' : h.act;   // 傍晚練完、晚上照常過：這一週還是算特訓週（壓力、疲勞照舊）

// ---------- 這一天他去哪、寫什麼 ----------
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); if (h !== H() || !twOn(h) || VRAID || vCarry() || typeof TRIP !== 'undefined' && TRIP) return g; if (LFE) return g;
    if (!h.tw.go && !h.tw.fast && hourOf() < TW.eat) return ['home', 1]; return h.tw.go ? ['arena', 0] : ['office', 0]; }; }
{ const r0 = routineNow; routineNow = function(h){ return h === H() && twOn(h) ? !offline && !h.tw.fast && !h.tw.go && hourOf() < TW.eat ? 'bf' : null : r0.apply(this, arguments); }; }
{ const l0 = legTxt; legTxt = function(h){ if (h !== H() || LFE || !twOn(h) || offline) return l0.apply(this, arguments); if (!h.tw.go) return hourOf() < TW.eat && !h.tw.fast ? h.tw.it && h.tw.it.own ? '在家吃早餐，等等去上進修班' : '在家吃早餐，等等去特訓' : offDoor() ? '在事務所門口，準備去特訓' : '走去事務所，準備去特訓'; return twAt(h) ? LS && LS.g === 'twk' && TW_N[LS.act] || '在鬥技場特訓' : h.tw.it && h.tw.it.own ? '走去上進修班' : '走去鬥技場特訓'; }; }
{ const b0 = bigTick; bigTick = function(){ if (S && H() && twOn(H())) return; return b0.apply(this, arguments); }; }   // 要當面談的大事：練完再說
{ const c0 = cmdOptions; cmdOptions = function(h){ return twOn(h) ? [['talk', '互動', '互動'], ['file', '檔案', '個性']] : c0.apply(this, arguments); }; }   // 正在練：不列回家睡、採集日
{ const o0 = postStayOk; postStayOk = function(h){ return twWait(h) ? false : o0.apply(this, arguments); }; const w0 = campWant; campWant = function(h){ return twWait(h) ? false : w0.apply(this, arguments); }; }   // 約了明天早上特訓：今晚回村子睡
{ const p0 = lzPick; lzPick = function(h){ let z = p0.apply(this, arguments); if (twD(h)) { for (let i = 0; i < 8 && ['train', 'ytrain'].includes(z.k); i++) z = p0.apply(this, arguments); if (['train', 'ytrain'].includes(z.k)) z = { k:'sleep' }; } return z; }; }   // 白天練了一整天，晚上不再去練

{ const e0 = drawEpisode; drawEpisode = function(now){ if (S && H() && twOn(H()) && (H().tw.go || twAt(H()))) { EPC = null; return; } return e0.apply(this, arguments); }; }   // 練習的時候村民不走過來站在他和稻草人中間；去的路上也不攔下來聊天

// ---------- 分段：動作、說的話（接在 leisure.js 的分段上） ----------
{ const w0 = lsWhere; lsWhere = function(h){ if (!h || offline || !twOn(h)) return w0.apply(this, arguments); if (!twAt(h)) return null; const hr = hourOf(); let i = 0; while (i < TW_SEG.length - 2 && hr >= TW_SEG[i + 1][0]) i++;
    return { g:'twk', L:TW_SEG.slice(0, -1).map(x => x[1]), i, a:TW_SEG[i][0], b:TW_SEG[i + 1][0], id:'tw', p:clamp((hr - 7) / (TW.end - 7), 0, 1) }; }; }
const twStill = () => !!LS && LS.g === 'twk' && ['klunch', 'kthx'].includes(LS.act);   // 吃便當、道謝：不揮劍（map.js arenaMode）
const TW_COACH = { ystep:['先練腳步。站不穩，劍就打不準。', '左、右、左。腳先到，手才到。'], ycalm:['閉上眼睛。想一遍剛才哪裡慢了。', '先聽自己的呼吸，再想下一劍。'], tswing:['手抬高一點，再來！', '好！就是這樣！'] };
const TW_YOU = { tswing:[['再一下！你可以的！！', '打得好！！再來！！'], ['加油，我在這裡看著喔。', '這一下很漂亮。'], ['手再高一點。', '不錯。繼續。'], ['加油……稻草人也加油……', '欸……好快……我沒看清楚。']],
  twater:[['大口喝！等一下還有最後一輪！！', '休息也是練習！喝！'], ['來，喝水。慢慢來沒關係。', '流好多汗，先擦一擦。'], ['喝水。', '休息。還有一輪。'], ['水……給你……我喝過一口。', '欸……我也渴了……']] };
const TW_EAT = ['吃七分飽。下午才動得了。', '便當……是你準備的？還、還不錯啦。', '好吃！！再來三個！！', '……吃完可以睡一下嗎。', '有、有你陪著，比較吃得下……', '飯糰笑得好開心！'], TW_THX = ['謝謝教練。今天的，我都記下來了。', '……還、還算有學到東西。謝了。', '謝謝教練！！我變強了！！', '……謝謝教練。終於結束了。', '謝、謝謝教練……我撐到最後了。', '謝謝教練！謝謝稻草人！'];
{ const p0 = lsPick; lsPick = function(h, z, s){ if (s.g !== 'twk') return p0.apply(this, arguments); const A = s.act, me = twMe(h), put = (w, t, a) => { s.says.push({ w, a, b:a + llMs(t), t }); return a + llMs(t) + 300; }, low = lsLow(h);
    if (TW_YOU[A] && me) { put('m', pick(TW_YOU[A][AGV_I[agVoice()]]), s.u); return; }
    if (TW_COACH[A]) { put('c', pick(TW_COACH[A]), s.u); return; }
    const t = A === 'klunch' ? TW_EAT[me || llVi(h) !== 1 && llVi(h) !== 4 ? llVi(h) : 2] : A === 'kthx' ? TW_THX[llVi(h)] : LS_T[A] && LS_T[A][llVi(h)].replace('*', ''); if (t && !low) put('h', t, s.u); }; }
{ const t0 = lsTxt; lsTxt = function(h){ return LS && LS.g === 'twk' ? TW_N[LS.act] || '' : t0.apply(this, arguments); }; }
{ const p0 = lsPose; lsPose = function(h){ if (!lsOn() || LS.g !== 'twk' || !twStill()) return p0.apply(this, arguments); const t = LS.t;
    if (LS.act === 'klunch') return { moving:false, crouch:true, left:!!twMe(h), expr:'happy' };
    const u = t % 2600; return { moving:false, left:false, sq:u > 300 && u < 1300 ? 3 : undefined, expr:'happy' }; }; }
{ const b0 = lsBack; lsBack = function(now){ b0.apply(this, arguments); if (lsOn() && LS.g === 'twk' && LS.act === 'kthx' && LS.t % 2600 > 1400) flArm(H(), 1, Math.floor(LS.t / 260) % 2 ? 'up' : 'diag'); }; }
{ const f0 = lsFront; lsFront = function(now){ f0.apply(this, arguments); const h = S && H(); if (!h || !lsOn() || LS.g !== 'twk' || V.inside || V.x == null) return; const [x, y] = villagePos(h);
    if (LS.act === 'klunch') { drawBento(x - (twMe(h) ? 8 : -8), y, now); if (twMe(h)) drawBento(twMX() + 8, twMY(), now + 1500); }
    const c = lsSaid('c'), m = lsSaid('m'); if (c) f3Top(() => tfSay(x + 44, y - 33, c.t)); else if (m && twMe(h)) f3Top(() => tfSay(twMX(), y - 31, m.t)); }; }

// ---------- 你：一直陪在他左邊 ----------
{ const f0 = meFollow; meFollow = function(now){ const r = f0.apply(this, arguments), h = S && H(); if (!h || !twMe(h) || heroMap(h) !== 'vil') return r; twWalk(h, now); const A = LS && LS.g === 'twk' ? LS.act : '', p = bossP(), x = twMX(), y = twMY(), ch = twAt(h) && ['tswing', 'tlast'].includes(A);
    if (ch) flArm(p, 1, Math.floor(now / 320) % 2 ? 'up' : 'diag'); drawSprite(ctx, p, x, y, false, now, { moving:TWP.mv, left:TWP.left, noEmo:true, crouch:A === 'klunch', expr:ch || A === 'klunch' || A === 'kthx' ? 'happy' : undefined }); if (ch) f7Flag(x + 7, y - 9, now); return r; }; }
{ const w0 = agcWhere; agcWhere = function(){ const h = S && H(); return h && twMe(h) ? { w:'vil', x:twMX(), y:twMY(), a:1, mv:!!(TWP && TWP.mv), left:!!(TWP && TWP.left), crouch:!!(LS && LS.g === 'twk' && LS.act === 'klunch') } : w0.apply(this, arguments); }; }
{ const t0 = meText; meText = function(){ const h = S && H(); return h && !S.q && twMe(h) ? `陪${h.name}特訓` : t0.apply(this, arguments); }; }
// 事務所有事找你：你先走回去（他自己練完）；陪到一半出門跑業務、上課：從鬥技場出發，不從事務所冒出來
{ const b0 = bsBack; bsBack = function(){ const h = S && H(); if (h && twMe(h)) { h.tw.me = 0; meHomeGo(twMX(), twMY(), performance.now(), false); } return b0.apply(this, arguments); }; }
{ const go = f0 => function(){ const h = S && H(), p = h && twMe(h) ? { x:twMX(), y:twMY() } : null, was = S.agOut, r = f0.apply(this, arguments); if (S.agOut && S.agOut !== was && p) { h.tw.me = 0; bsGoOut(p); } return r; }; bizGo = go(bizGo); classGo = go(classGo); }

// ---------- 照顧頁：寫出經驗、體力多少 ----------
{ const c0 = careItems; careItems = function(h){ const L = c0.apply(this, arguments); L.forEach(x => { if (x.k === 'train') { x.fx = twFx(h); if (cbOpen() && cbFar(h)) x.fx[1] = '體力 −30'; else { if (twWait(h)) x.done = twWait(h).own ? '他自己報了進修班' : twWait(h).dl || !careFree(h) || h.bedDays > 0 ? '等他有空的早上去' : '明天早上去'; else if (twOn(h)) x.done = h.tw.it && h.tw.it.own ? '正在上進修班' : '正在特訓'; if (x.done) x.why = ''; x.opts[0] = ['c', '陪他去', '你陪在旁邊一整天（有畫面）']; } } else if (x.k === 'cnar') x.fx = twFx(h, 1.5);
    if (!['train', 'cnar'].includes(x.k)) return; const cap = x.k === 'cnar' || cbOpen() && cbFar(h); x.d += '一個月一次。';
    if (!x.done) x.why = (cap ? careHas('ctrain') || twD(h) && h.act === 'train' : 0) || twArena() ? '已經約好特訓了' : twFull(h, cap ? twWkC(h) : twWkV(h)) ? TW_FULL : x.why; }); return L; }; }
