// §夜-3 §F4-1 §D3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// ================= 晚收工趕進度（v22.42 加班趕委託改來的；開發者 12/16「一週一個太少了，我希望用加班讓他一週多打幾個，用體力藥水來硬撐」「喝體力藥水會傷身體，這樣才符合過勞的狀態」）=================
// 草圖 /mnt/project-files/加班趕委託/草圖_加班趕委託_野外吃晚餐.png、/mnt/project-files/草圖/收工時間和疲累_0101/（方絢 1/1「可以」）
// ① 幾點收工由經紀人在排程頁拉（下面 quitRow）；設比 17:30 晚，17:30 就不回村，留在那裡接著打怪或做委託，18:00 先在野外生火吃晚餐（18:00～18:42，放慢播）
// ② 做完一件委託，同一晚接著出下一件（sim.js qFits 放寬），不回村
// ③ 體力低於 20 自己喝體力藥水（拚命型 30 就喝）；藥水喝完、體力又見底就收工
// ④ 藥水傷身（loot.js potHurt）：每瓶健康 −2，這 4 週喝越多扣越多；太低又一直喝就病倒躺 1～2 週
// ⑤ 他一開始都照做（方絢 1/1「都聽我的，然後性格是決定他們從什麼時候開始進行反抗」）；反抗三段在檔案後面（rvStage）
// 不含有人同行的委託（那種本來就做到完）、夜裡的委託、村子裡的工作。離線不晚收工。
const OT_MEAL = [18, 18.7], OT_MEAL_TO = 21;   // 18:00 起打完手上這隻就坐下吃；爬藤、坐車、走遠路耽擱的，最晚 21:00 前都補得到
// ================= 收工時間由經紀人設定（方絢 1/1「他的收工時間是否可以讓經紀人去做調整」，選「自己拉時間」「委託和打怪都算」「設好每天照做」）=================　§夜-3
// S.quit＝幾點收工：17.5（平常）、18～27（27＝凌晨 3:00）每小時一格、30＝24 小時不休息。排程 › 收工時間（quitRow），取代原本的加班開關（S.otAll，舊存檔讀到就收掉）
// 打怪和做委託都照這個時間：17:30 不回村，18:00 生火吃晚餐，做到設的時間才收工；晚收工的代價在收工那一刻照實際多做的鐘點算（otCharge）
const QUIT_T = [17.5, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 30];   // 30＝24 小時不休息（§夜-3-5，第二批）
const quitVis = () => !!S && typeof featOn === 'function' && featOn('otx') && (S.day >= 2 || (S.gen || 1) > 1);   // 第 3 個月才有（選「不用教」的也一樣：保護期內不能無上限地衝）
function quitFix(){ if (!S || S.quitV) return; S.quitV = 1; const on = !!S.otAll || !!(S.otWk && S.otWk.some(k => k >= dk())); delete S.otAll; delete S.otWk; if (S.quit == null) S.quit = 17.5;
  if (on && !(typeof tNew === 'function' && tNew())) ev('', '收工時間', '加班開關改成排程頁的「收工時間」：現在打怪也照這個時間收工，做得越晚他越累。你之前開著加班，先幫你停在 17:30，要他做晚一點請到排程頁自己拉'); }   // 舊存檔：不直接變成凌晨 2:00（現在打怪也算、又有新的代價）
// 換下一代（sim.js 換勇者那裡叫；方絢 1/1 選「回到 17:30」）：新人先照平常時間收工，要他做晚一點再自己拉
function quitNew(n){ quitFix(); const late = +S.quit > 17.5; S.quit = 17.5; delete S.quit0; return late ? () => ev('', '收工時間', `換成${n.name}了，收工時間先回到 17:30，要${pron(n)}做晚一點請到排程頁再拉一次`) : null; }   // 回傳的那行字等簽約那行之後才寫
const quitHr = () => { if (!S) return 17.5; quitFix(); return quitVis() && QUIT_T.includes(+S.quit) ? +S.quit : 17.5; };
// 今晚實際做到幾點：24 小時不休息時，打怪一路到換週（30）；委託不跨過早上 6:00，做到凌晨 4:00 走回村吃早餐、7:00 再出發
const ALL_MIS = 28, quitAll = () => quitHr() >= 30;
// 當天來回的委託：收工時間再晚，也要留走回村的時間（6 點換週前到家，跟夜裡的委託 mWin 一樣）
function quitTo(hunt, o){ const q = quitAll() ? (hunt ? 30 : ALL_MIS) : quitHr(); return hunt || !o || q < ALL_MIS || mKind(o) !== 'commute' ? q : Math.max(24, Math.min(q, 29.75 - tGoOf(o))); }
const quitTxt = v => v % 1 && v > 18 ? (v >= 24 ? '凌晨 ' : '') + clock24(v) : v >= 30 ? '24 小時' : v <= 17.5 ? '17:30' : v === 24 ? '24:00' : v > 24 ? `凌晨 ${v - 24}:00` : `${v}:00`;
const otRash = h => ['hot', 'brave', 'rash'].includes(h.trait);
const otAllOn = () => quitHr() > 17.5;   // wallet.js：設了晚收工，體力藥水多帶 3 瓶
const otWant = h => quitHr() > 17.5 && rvStage(h) < 2;   // §夜-3c：到「偷偷提早回家」那一段，17:30 就自己走
function otAble0(h, o){ if (!o || h.act !== 'mission' || o.nite || o.ug || MSPOT[o.ag] || !(o.z >= 0) || !isFight(o)) return false;
  if (typeof withPerson === 'function' && withPerson(o)) return false; const k = mKind(o); return k === 'commute' || k === 'trip'; }
const otAble = h => { const o = h.mission; return otAble0(h, o) && !(o.lv && (o.lv.done || o.lv.endWait)) && !wqLead(o) /* §演-7 */; };
// 現在是不是在晚收工（還沒收工、時間在 17:30 到設的時間之間）：otOn＝做委託，otHunt＝打怪（方絢 1/1 選「委託和打怪都算」）
const otOn = h => { if (offline || !h || !h.ot || h.ot.k === 'hunt' || h.ot.d !== dk() || h.ot.stop || h.act !== 'mission' || !h.mission) return false; const hr = hourOf(); return hr >= 17.5 && hr < h.ot.to; };
const otHunt = h => { if (offline || !h || !h.ot || h.ot.k !== 'hunt' || h.ot.d !== dk() || h.ot.stop || h.act !== 'hunt') return false; const hr = hourOf(); return hr >= 17.5 && (allHunt(h) || hr < h.ot.to); };
const otDays = h => !!(h && h.ot && h.ot.k !== 'hunt' && h.ot.d === dk() && !h.ot.stop);   // 今晚做委託做晚一點（包括做完一件、還沒接到下一件的空檔）
// 打怪的人 17:30 能不能留下來：帶著迷路的旅人、等一下有夜裡的工作、剛打贏守門要回家、你叫他今晚早點回來的，照原本 17:30 收工
const otHuntOk = h => h.act === 'hunt' && !(h.bedDays > 0) /* 病倒了 */ && h.zone >= 0 && !h.gathering /* 檢查員：採集日 17:30 以後不採也不打，照常收工 */ && !h.mission && !h.dlv && !h.dlv2 && !gateHm(h) && h.nightHunt !== dk() && !(h.nightOrd && h.nightOrd.day === dk() && h.nightOrd.v < 0);
// 打怪時手上沒在打：沒有目標、沒在走、沒在爬藤坐車、不是採集日、沒被精英怪打倒（午餐坐下吃便當也是看這幾樣，combat.js）
const otHuntFree = h => !inVil(h) && !h.target && !h.fighting && !h.leg && !h.gathering && !(typeof wildWay === 'function' && wildWay(h)) && !(typeof EL_DOWN !== 'undefined' && EL_DOWN) && !(typeof GWIN !== 'undefined' && GWIN) && Math.abs((h.tx ?? h.x) - h.x) < 9 && Math.abs((h.ty ?? h.y) - h.y) < 9;
// 打怪時該吃飯了（18:00 起的晚餐、整晚沒睡的早餐）：打完手上這隻先不找下一隻，也不再往前走，就地坐下（combat.js step2，跟午餐便當一樣）
//   原本只等「剛好沒在打」的那一瞬間，怪多的地方一隻接一隻、或打完一隻「還在打」的記號沒收掉，就整晚等不到（方絢 1/1「加班 沒看到他停下來吃飯」）
function otMealDue(h){ if (offline || !h || h !== H() || h.act !== 'hunt' || h.gathering || inVil(h) || rvSitOn(h)) return false; const hr = hourOf(), b = h.bfast; if (b && b.d === dk() && b.m0 == null && hr >= 6 && hr < 9) return true;
  return otHunt(h) && !h.ot.m0 && otMealHr(h, hr); }
// 晚餐的時間：18:00～21:00；離收工不到 0.7 小時就不坐下，回家再吃（不然生完火就走人）
function otMealHr(h, hr){ return hr >= OT_MEAL[0] && otEat(h, hr, h.ot.to); }
// 今天還會不會在外面吃：在家吃過的、太晚才出門的、收工前坐不下來的都不會（留下來那句話也看這個，不會半夜說「今天在外面吃」）
const otEat = (h, hr, to) => hr < OT_MEAL_TO && Math.max(hr, OT_MEAL[0]) <= to - .7 && !(h.meals && h.meals.d === dk() && h.meals.dn);
function otTick(h, hr){
  if (offline || !h || H() !== h) return; outCount(h, hr); if (EL_DOWN && EL_DOWN.all) { elDownOn(performance.now()); return; }   // §夜-3-5：昏倒在地上，躺完就擡回村
  { const b = h.bfast; if (b && b.d === dk() && b.m0 == null && hr >= 6 && hr < 9 && h.act === 'hunt' && otHuntFree(h)) { b.m0 = hr; adj('sta', 3); } }   // §夜-3-5：站到路面、手上沒在打才生火吃早餐
  rvSitTick(h, hr);   // §夜-3c 第一段：快收工時坐在路邊不想走
  if (!h.ot || h.ot.d !== dk()) {   // 17:30：要不要留下來
    const hunt = h.act === 'hunt', to = quitTo(hunt, h.mission), all = quitAll();
    if (hr < 17.5 || hr >= to || h.otAsk === dk() || to <= 17.5 || (h.vilGo !== dk() /* §夜-3d：村裡的工作做完剛出村的，還在村口也算留下來 */ && (hr >= 22 || heroMap(h) === 'vil' || inVil(h)))) return;   // 檢查員：人已經回到村子就不拉回野外
    if (hunt ? !otHuntOk(h) : !otAble(h)) return; h.otAsk = dk();
    if (rvStage(h) >= 2) { h.rvHome = dk(); allAskOff(); ev('warn', '收工', `${h.name}沒有照你說的${all ? '做整晚' : '做到 ' + quitTxt(to)}，17:30 就自己收工了（${pron(h)}很累了，讓${pron(h)}放幾週假會好一點）`); return; }   // §夜-3c 第二段：偷偷提早回家，他不開口
    if (h.date && h.date.day === dk() || (h.lzWant && h.lzWant.day === dk() && (h.lzWant.with || h.lzWant.id || h.lzWant.vs))) { allAskOff(); say('今晚跟人約好了，先收工喔'); return; }   // 檢查員：約好今晚出去的不留下來（答應過今晚陪你、找朋友的也算）
    if (h.hp < .5) { allAskOff(); say('傷成這樣，今晚先回去'); ev('warn', '收工', `${h.name}受傷了（血不到一半），今晚沒有${all ? '做整晚' : '做到 ' + quitTxt(to)}`); return; }   // 順序表二：受傷血不到一半不留
    if (famGrief(h) || retWait() || h.capUrg === dk() || (typeof dunHold === 'function' && dunHold()) || (typeof defWeek === 'function' && defWeek())) { allAskOff(); return; }   // 家裡出事、等你談退休、今晚有急事、怪物潮那週：照常收工，不多說
    if (h.sta < 25 && !((h.staPots || 0) + (h.staM || 0) + (h.staL || 0))) { allAskOff(); adj('mood', -2); say(pickS(['體力見底了，藥水也沒了……今晚真的不行', '撐不住了，今天先回去']));
      ev('warn', '收工', `${h.name}體力見底、身上沒有體力藥水，今晚沒辦法${all ? '做整晚' : '做到 ' + quitTxt(to)}`); return; }
    h.ot = { d:dk(), to, n:0, p:0, m0:0, k:hunt ? 'hunt' : 'mis', all:all ? 1 : 0 }; if (!hunt && h.mission.td) h.mission.td.sh = 0;   /* §G2-日：收工牌子跳過才開始晚收工的，收工時再跳一次 */
    const gone = h.vilLn === dk(); delete h.vilLn;   /* §夜-3d：剛出村的，那一行已經寫過「做到幾點」 */
    if (otEat(h, hr, to)) say('還沒到收工時間……今天在外面吃，吃完繼續'); else if (!gone) say('知道了，晚點收工'); else if (hr < OT_MEAL_TO && h.vilHm !== dk()) say('這邊做完了，還早，我出村去打怪');   // 六種口氣在 ev_voice.js（方絢 1/1「可以」）
    if (!gone) ev('warn', '收工', `${h.name}今晚留在${ZONES[hunt ? h.zone : h.mission.z].n}，${all ? (hunt ? '整晚不收工' : `做到${quitTxt(to)} 才收工${to < ALL_MIS ? '（路遠，要留時間回來）' : ''}`) : '做到 ' + quitTxt(to) + ' 才收工'}`); return; }
  if (h.ot.stop) return; h.ot.hr = hr;   // 換週補算用：記到你最後看著的那一刻
  { const k = h.ot.k === 'hunt', to = h.ot.home && quitAll() ? ALL_MIS : !k && !h.mission ? Math.min(h.ot.to, quitTo(false)) : quitTo(k, h.mission); if (to !== h.ot.to) h.ot.to = Math.max(17.5, to); h.ot.all = quitAll() ? 1 : 0; }   // 你中途改了收工時間：當晚就照新的；往前拉到已經過了的鐘點＝當場收工（quitSet）
  if (allHunt(h)) { if (hr >= ALL_MIS && hr < ALL_MIS + .5) { const w = allWhy(h, dk() + 1); if (w) { h.ot.home = 1; h.ot.why = w; h.ot.to = ALL_MIS; } } }   // §夜-3-5：明早不能留在野外的，凌晨 4:00 就自己走回去；能留的不在這裡收工，撐到換週（otDayEnd）
  if (!allHunt(h) && hr >= h.ot.to) { otStop(h, 'time'); return; }
  if (h.sta <= 8 && !((h.staPots || 0) + (h.staM || 0) + (h.staL || 0))) { if (allOn(h)) allFaint(h); else otStop(h, 'tired'); return; }   // §夜-3-5：24 小時不休息撐到藥水沒了＝昏倒被抬回村
  const o = h.mission, meal = () => { if (rvSitOn(h)) return;   /* 正坐在路邊，不同時生火 */ h.ot.m0 = hr; const m = h.meals && h.meals.d === dk() ? h.meals : (h.meals = { d:dk() }); if (!m.dn) { m.dn = 1; adj('sta', 3); } };
  if (h.ot.k === 'hunt') {   // 打怪：一直打到時間到
    if (h.act !== 'hunt') { otStop(h, 'cut'); return; }   // 受傷撤退、累倒、被叫回去：不說「今晚的份做完了」
    if (!h.ot.m0 && otMealHr(h, hr) && otHuntFree(h)) meal();
  } else {
    if (h.act !== 'mission' || !o || !otAble0(h, o)) { if (h.act === 'mission' && o && o.lv && (o.lv.done || o.lv.endWait)) return; otStop(h, 'done'); return; }   // 做完了、沒接到下一件就收工
    // 晚餐：18:00 以後、手上沒在打的時候坐下來
    if (!h.ot.m0 && !elHold() /* §C2-5：跟精英怪打完再坐下 */ && otMealHr(h, hr) && o.lv && !wqLead(o) /* §演-7：牽著牛羊不生火 */ && otGuardGap(o) && otFree(h)) meal(); }
  if (h.ot.m0 && !h.ot.ms && hr - h.ot.m0 >= .3) { h.ot.ms = 1; say(pickS(['吃飽再打！', '好香……再一口就好', '野外吃飯也不錯嘛'])); }
}
// 守田、守驛站：打完一波、下一波還沒來的空檔才坐下（方絢 1/1「全部照建議改」F）；吃飯時下一波會等（wildmis.js wvGuard）。舊的守法沒有分波，照舊回家補吃
const otGuardGap = o => scnType(o) !== 'guard' || wvOk(o) && !!SCN && SCN.wN > 0 && !wvRush(SCN);
// 手上沒在打：正在打的那隻不在旁邊
function otFree(h){ const s = typeof SCN !== 'undefined' && SCN; if (!s || s.off || !s.mobs) return false; const L = h.mission.lv, g = typeof scnGap === 'function' ? scnGap(s) : 14;
  if (typeof skBusy === 'function' && skBusy()) return false;   // §F4-找：正在演翻到東西，演完才坐下吃
  if (Math.abs(h.y - (s.sy + 4)) > 6 || Math.abs((h.tx ?? h.x) - h.x) > 1 || Math.abs((h.ty ?? h.y) - h.y) > 1) return false;   // 檢查員：要站在那一層的路面上、沒在走，才坐下（不會在繩子上、半路生火）
  return !s.mobs.some(m => !m.kt && !m.fl && m.fi === L.fi && Math.abs(m.x - h.x) < g + 26); }
// 坐下的那一段：light 生火 → roast 烤肉 → eat 吃 → stamp 踩熄（共 0.7 小時）；gripe＝快收工時坐在路邊不想走（§夜-3c，rvSitOn）
function otMealPh(h){ if (elOn('mis') || EL_DOWN) return null;   /* §C2-5：正在打精英怪，打完再吃 */ if (!h || h !== H()) return null; if (rvSitOn(h)) return 'gripe';
  { const b = h.bfast; if (b && b.d === dk() && b.m0 != null && h.act === 'hunt' && !h.target && !h.fighting) { const e = hourOf() - b.m0; if (e >= 0 && e < .7) return e < .1 ? 'light' : e < .3 ? 'roast' : e < .6 ? 'eat' : 'stamp'; } }   // §夜-3-5：整晚沒睡的早上，在原地生火吃早餐
  if (!h.ot || !h.ot.m0 || h.ot.d !== dk() || h.ot.stop || h.act !== (h.ot.k === 'hunt' ? 'hunt' : 'mission') || (h.ot.k === 'hunt' && h.target) /* 吃到一半被怪追上：先打，打完接著吃 */) return null; const e = hourOf() - h.ot.m0;
  return e < 0 ? null : e < .1 ? 'light' : e < .3 ? 'roast' : e < .6 ? 'eat' : e < .7 ? 'stamp' : null; }
// 晚收工的代價（方絢 1/1 選「偏難」）：照實際多做的鐘點算。17:30～24:00 每小時壓力 +1、倦怠 +0.5、疲勞 +0.2；24:00 以後每小時壓力 +2、倦怠 +1.5、疲勞 +0.5（壓力照個性再乘，跟其他地方一樣）
const OT_COST = { s:[1, 2], b:[.5, 1.5], f:[.2, .5] };
const otCost = hr => { const a = Math.max(0, Math.min(hr, 24) - 17.5), b = Math.max(0, Math.min(hr, 30) - 24), C = OT_COST; return { s:a * C.s[0] + b * C.s[1], b:a * C.b[0] + b * C.b[1], f:a * C.f[0] + b * C.f[1] }; };
const ALL_COST = { s:20, b:14, f:5 };   // 24 小時不休息一天固定的代價（方絢 1/1 選「偏難」）
function otCharge(h, hr){ let c = otCost(hr); if (h.ot && h.ot.all) c = hr >= h.ot.to - .2 ? ALL_COST : { s:Math.min(c.s, ALL_COST.s), b:Math.min(c.b, ALL_COST.b), f:Math.min(c.f, ALL_COST.f) };   /* 撐滿＝固定；中途停＝照鐘點，不超過固定的 */ if (!(c.s > 0)) return; adj('stress', c.s); h.burn = clamp((h.burn || 0) + c.b, 0, 100); h.fat = Math.min(typeof FAT_MAX !== 'undefined' ? FAT_MAX : 12, (h.fat || 0) + c.f);
  if (hr > 24.2) { h.midRun = (h.midLast != null && h.midLast >= dk() - 1 ? h.midRun || 0 : 0) + (h.midLast === dk() ? 0 : 1); h.midLast = dk(); } }   // 連續幾週做過半夜（反抗的線 −5 用）
// 換週時還沒收工的（做到一半關掉遊戲、重新整理）：算到你關掉的那一刻為止（離線時他照常回家，不多算；也不能靠關遊戲躲掉已經做的）（sim.js dayEnd 最前面）
function otDayEnd(h){ if (!h) return; if (typeof EL_DOWN !== 'undefined' && EL_DOWN && EL_DOWN.all) eliteUp();   /* 剛昏倒還躺在地上就換週：先擡回村 */
  const p = h.allDay && h.allDay.d === dk() ? h.allDay : {}; delete h.allDay; delete h.bfast; if (!allHunt(h)) allAskOff(); if (!h.ot || h.ot.d !== dk() || h.ot.stop) return;
  if (allHunt(h)) { h.ot.stop = 1; otCharge(h, 30); const w = allWhy(h, dk() + 1);   // §夜-3-5：撐過整晚，代價先算完再看能不能留在原地（sim.js dayEnd 不把他放回村口）
    huntBanner(h); if (!w) { h.allDay = { d:dk() + 1, n:(p.n || 0) + 1, q:p.q || 0 }; h.postWake = dk() + 1; } else { allBack(h); ev('', '收工', `天亮了，${h.name}回村子（${w}）`); } return; }
  h.ot.stop = 1; otCharge(h, Math.min(h.ot.to, h.ot.hr || 17.5)); }
// ---------- 24 小時不休息（方絢 1/1 選「一直做，但會提醒」；順序表第十節）----------　§夜-3-5
// 不能整晚留在野外的原因（空字串＝可以留）。看三次：凌晨 4:00（來得及自己走回村）、換週那一刻、早上排好今天的事之後。wk＝要看哪一週的事
function allWhy(h, wk){ if (!quitAll()) return '你把收工時間改了'; if (h.hp < .5 || h.hw) return '受傷了'; if (h.bedDays > 0) return '病倒了'; if (rvStage(h) >= 2) return `${pron(h)}太累，撐不下去了`; if (h.dlv || h.dlv2) return '要帶人回村';
  if (typeof defWeek === 'function' && defWeek() || S.defPrep && S.day >= S.defNext - 1) return '怪快來攻村了'; if (retWait()) return '有話要跟你談'; if (famGrief(h)) return '家裡有事';
  if (S.tour && (S.tour.delayed || S.tour.y === curY() && S.day % 12 === 9)) return '要準備武鬥大會'; if (h.trainDays > 0 || typeof twWait === 'function' && twWait(h)) return '約好了特訓'; if (typeof vbEveIn === 'function' && vbEveIn()) return '今晚有約';
  if (h.mission || qNowAny()) return '排程有事要做'; if (typeof dunHold === 'function' && dunHold() || typeof qNoHunt === 'function' && qNoHunt() || S.gateCh != null) return '排程有事要做';
  if (S.gatherDay === wk) return '要去採集'; return allPlace(h, wk); }
// 他現在待的區，是不是下一週該去的那一區（空字串＝是）。早上不重新挑地方，所以臨時繞去別區的（走錯路、做完委託順便打、去看怪聲、那天自己選的）都要先回村，不會變成一直留在那裡
function allPlace(h, wk){ const P = S.pinCell && S.pinCell.mat ? S.pinCell : null, go = '要換個地方打'; if (P) return P.z === h.zone ? '' : go;   // 打造缺零件，你叫他去打的那一區
  if (!(S.plan > 0)) return '沒排程的時候你要他休息'; if (typeof pinNx === 'function' && pinNx()) return go;   // §K4-5a-次：「下次去那層」還沒去的，先回村再出門去那裡
  const N = S.pinNow; if (N && N.g === (S.gen || 1) && N.z === h.zone && N.day >= wk - 1) return '';   // 你叫他馬上去的：這週和下週都算（跟平常一樣，dare.js pinNowOn）
  const w = S.plan - 1; return h.zone === w || ['timid', 'careful'].includes(h.trait) && h.zone === Math.min(w, dareZone(h)) /* 不敢去你指定的區、先去淺一點的 */ ? '' : go; }
const allHunt = h => !offline && !!h && h === H() && h.act === 'hunt' && h.zone >= 0 && !!h.ot && h.ot.d === dk() && h.ot.all === 1 && h.ot.k === 'hunt' && !h.ot.stop && !h.ot.home;   // 正在整晚不收工
const allOn = h => !h.dlv && !h.dlv2 && (allHunt(h) || (!offline && !!h && !!h.allDay && h.allDay.d === dk() && h.allDay.ok === 1 && quitAll() && h.act === 'hunt'));   // 帶著旅人的照原本累倒那套走回村
function allDrop(h){ delete h.allDay; delete h.bfast; if (h.postWake >= dk()) delete h.postWake; allAskOff(); }
// 不再留在野外：「要繼續嗎」收掉（掛著的、還排著沒問出口的都收）
function allAskOff(){  const q = x => x && x.key === 'allDay', ch = q(S.q) || (S.qq || []).some(q); S.qq = (S.qq || []).filter(x => !q(x)); if (q(S.q)) S.q = null; if (ch && !offline) try { renderReplies(); } catch (e) {} }
function allBack(h){ allDrop(h); if (!offline) scnFade(); h.leg = null; h.target = null; h.fighting = false; h.x = h.tx = GX; h.y = h.ty = GY; }
// 早上（sim.js dayStart，排在反抗、排程前面）：人還在野外，生火吃早餐，7:00 接著打。第一次撐過整晚的早上問一次還要不要繼續，沒回答就繼續；你出門談案子就等你回來那個早上再問
function allMorning(h){ const a = h && h.allDay; if (!a || a.d !== dk()) return false; if (!offline && h.act === 'hunt' && typeof pinTick === 'function') pinTick(h);   // 打零件：夠了、滿 4 週就換地方
  const w = offline || h.act !== 'hunt' || !(h.zone >= 0) ? '有別的事' : allWhy(h, dk());
  if (w) { allBack(h); if (h.act === 'hunt') { h.act = 'idle'; h.zone = -1; } if (!offline) ev('', '收工', `天亮了，${h.name}回村子（${w}）`); return false; }   // 早上才冒出來的事：回村，照平常的早上往下走
  a.ok = 1; h.target = null; h.fighting = false; h.bfast = { d:dk(), m0:null }; h.huntGain = 0; h.huntKills = 0; h.restStreak = 0; h.scolded = Math.max(0, (h.scolded || 0) - 1); if (!h.scolded) h.scoldGood = 0;
  { const P = S.pinCell; if (P && P.mat && P.z === h.zone && P.d0 !== dk()) { P.day = P.d0 = dk(); P.wk = (P.wk || 0) + 1; } }
  ev('warn', '不休息', `${h.name}整晚沒睡，在${ZONES[h.zone].n}吃完早餐接著打（連續 ${a.n} 晚沒回村）`);
  if (!a.q && !S.agOut) { a.q = 1; ask('allDay', '老闆……我整晚沒睡。今天還要繼續嗎？', ['繼續', '回去睡'], {}); }
  if (typeof gateAsk === 'function') gateAsk(h); if (typeof gateBub === 'function') gateBub(h); return true; }
// dayStart 在更前面就排好別的事了（修柵欄、約好的特訓、躺床……），沒輪到上面那段：轉黑放回村子，他要做什麼不動
function allAfter(h){ const a = h && h.allDay; if (!a || a.d !== dk() || a.ok) return; allBack(h); if (!offline) ev('', '收工', `天亮了，${h.name}回村子（今天有別的事）`); }
{ const d0 = dayStart; dayStart = function(){ const r = d0.apply(this, arguments); try { allAfter(H()); } catch (e) { console.error(e); } return r; }; }
if (typeof QH !== 'undefined') QH.allDay = i => { const h = H(); if (!h || h.act !== 'hunt' || !h.allDay || h.allDay.d !== dk()) return; if (i !== 1) { if (i === 0) say('好。那我自己看著辦。'); return; }   // 沒回答（-1）：繼續，不說話
  if (EL_DOWN) eliteUp(); if (h.act !== 'hunt') return; allDrop(h); goHome(); setAct('rest'); say('謝謝。我會好好睡一覺。'); ev('', '收工', `${h.name}照你說的收工去睡覺，這一週休息（收工時間還是 24 小時，要停請到排程 › 收工時間，把 24 小時不休息關掉）`); };
// 撐到昏倒：藥水喝完、體力見底。先倒在原地（跟被精英怪打倒同一個姿勢，約 1.5 秒）→ 畫面轉黑 → 村口兩個人用擔架擡他去躺
function allFaint(h){ if (EL_DOWN || (!offline && upWay(h)) /* 正在爬藤蔓：踩到路面再倒，不會躺在半空 */) return; if (h.ot && h.ot.d === dk() && !h.ot.stop) { h.ot.stop = 1; otCharge(h, hourOf()); } h.faintDay = dk(); h.wkFaint = 1;
  if (h.target && h.target.gate) gateLost(h, h.target, 'dusk'); pkCh().forEach(m => pkCalm(m, 1)); delete h.fl; h.pkf = 0; h.pkSw = 0; h.pkSrc = null;   /* 圍著的怪散開 */ h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; if (!offline) say('……眼皮好重……先、先睡一下……');
  if (offline || document.hidden) { allCarry(h); return; } EL_DOWN = { h, act:h.act, all:1, t:performance.now(), at:performance.now(), fn:() => allCarry(h) }; }
function allCarry(h){ allDrop(h); huntBanner(h); h.leg = null; h.x = h.tx = GX; h.y = h.ty = GY; goHome();   /* 先搬到村口再叫：人在王都以遠時 goHome 會改成住分部 */ h.bedDays = Math.max(h.bedDays || 0, 1); h.bedWhy = h.bedWhy || 'rest';
  if (!offline) { scnFade(); S.carry = { day:dk(), ph:'carry' }; } setAct('bed'); if (!offline && !h.hw) h.hw = { k:'sick', d:dk() };   /* 重新整理過的也照正常速度擡 */
  ev('bad', '累倒', `${h.name}撐到昏倒，被路過的人擡回村子，要躺到${bedEnd(h.bedDays)}結束`); logLife('24 小時不休息，撐到昏倒被擡回村子'); }
function otStop(h, why){ if (!h.ot || h.ot.stop) return; h.ot.stop = 1; const o = h.mission, n = h.ot.n || 0, p = h.ot.p || 0, hr = hourOf(), hunt = h.ot.k === 'hunt';
  otCharge(h, hr); if (hunt) allAskOff();
  const L = [n ? `做完 ${n} 件委託` : '', p ? `喝了 ${p} 瓶體力藥水` : ''].filter(Boolean).join('、');
  ev(why === 'sick' ? 'bad' : why === 'cut' ? 'warn' : 'good', '收工', `${h.name}${why === 'tired' ? '撐不住了，' : ''}做到 ${clock24(hr)} ${why === 'cut' ? '就中斷了' : '收工'}${h.ot.why && why === 'time' ? `（${h.ot.why}）` : ''}${L ? '，' + L : ''}`);
  if (why === 'sick' || why === 'cut') return;
  say(pickS(why === 'tired' ? ['……真的撐不住了，收工', '眼睛快睜不開了……今天到這裡'] : why === 'done' ? ['今晚的份做完了，回去睡覺', '收工！好睏……'] : why === 'off' ? ['好，今晚就到這裡', '可以收工了？那我回去囉'] : hr >= 24 ? ['半夜了……今天到這裡'] : ['時間到了，今天到這裡']));
  if (hunt) return;   // 打怪的：接下來照平常打怪收工那一段走（main.js：住小屋、紮營或回村）
  if (h.act === 'mission' && o && mKind(o) === 'commute' && !o.stay && ((o.z >= 1 && OUTPOST[o.z]) || (typeof mcFar === 'function' && mcFar(h, o))) && typeof stayTick === 'function' && o.lv && !o.lv.done) { h.otPitch = 1; stayTick(h, 18); h.otPitch = 0; }   // 有獵人小屋的地方住小屋，不半夜走回村
}
// 做完一件：同一晚接著出下一件（sim.js qFits）
const otChain = (h, it, hr) => !!h && hr >= 12 && hr < quitTo(false, it) - 1.5 && !!it && it.kind !== 'rest' && (vilDone(h) ? vilFit(h, it.z, hr, false, it) && dayAble(h, it) : otDays(h) ? otAble0({ act:'mission' }, it) : otDay(h, hr) && dayAble(h, it)) && !(typeof tmKind === 'function' && tmKind(it) === 'timed') /* 檢查員：限時的晚上才出發，02:00 一收工就算到期，不接 */ && (heroMap(h) !== 'vil' || vilDone(h));
// ---------- 委託提早做完（方絢 12/24「13：00就打完一個委託，卻直接收工了？」「我有開加班」，看過順序表選「接下一件，沒有就打怪」） ----------　§夜-3a
// 今天還能不能繼續待在外面：受傷、累了、約好見面、家裡有事、帶著旅人、等你談退休的都直接回村
const outOk = h => !!h && !offline && h === H() && !(h.bedDays > 0) && !h.hw && h.hp >= .5 && h.sta >= 35 && !h.dlv && !h.dlv2 && !h.offMis && !(h.date && h.date.day === dk()) && h.capUrg !== dk() && !famGrief(h) && !retWait() && !(typeof sitOn === 'function' && sitOn(h)) && !(typeof dunHold === 'function' && dunHold());
// 下午可以接著出發的：村外的委託都行（採草藥、割稻也可以）；有人同行的、夜裡的、村子裡的不接；人在王都那頭，不趕回草原、森林
const dayAble = (h, it) => it.z >= 0 && !it.nite && !it.ug && !MSPOT[it.ag] && it.kind !== 'gate' && it.kind !== 'dun' && !(typeof withPerson === 'function' && withPerson(it)) && ['commute', 'trip'].includes(mKind(it)) && !(it.z < 2 && cbOpen() && cbFar(h)) && (isFight(it) || hourOf() < 14) /* 採草藥、割稻 17:30 一到就算完成，太晚去等於沒做就領錢 */;
// 開著加班、17:30 以前做完：不管幾點都接下一件（原本加班要等到 17:30 手上還有委託才開始，中午以後做完就回村）；謹慎型身體不好時不接，跟不肯加班一樣
const otDay = (h, hr) => hr < 17.5 && otWant(h) && outOk(h);   // 方絢 1/1「都聽我的」：謹慎的人身體不好就不肯接的規則拿掉，改成個性決定幾時開始反抗（rvStage）
// 做完牌子收掉後說的那句（main.js eveSay）：還要繼續做事，換掉「打完收工」「晚餐吃什麼」那些感想；過了 17:30 就不說（那時換說加班那句）
// E.vil＝村裡工作的感想（vilOut 標的）：出村那句之前先說；只記在那段感想上，下一件做完就換掉，不會說兩次、也不會隔天才冒出來
function earlySay(L){ const E = S.evening, k = E && E.vil && !E.early && E.day === dk() && (E.lines || []).length ? E.lines[0] : null; S.evening = { day:dk(), hid:H().gen, lines:[...(k ? [k] : []), pickS(L)], at:hourOf(), early:1 }; }
// 沒有下一件可以接：留在他現在站的那一區、那一層接著打怪。收工 17:30 的，還不到 15:00 才打、打到 17:30；設了晚收工的，還能再打滿 2 小時就打到收工時間，17:30 以後做完的也一樣（方絢 1/1「全部照建議改」A）。你把「沒排程時」設成休息的，不多打
// 不叫 startHunt：那個會重新挑一層、把怪重排、重抽要走去哪，他會先爬去別層才回來
const EARLY_TO = 15, otOnDay = h => !!h.ot && h.ot.d === dk();
// 人還在委託那一層（帶人送到大門、王都入口的，做完已經不在那裡，直接回村）
const earlyAt = (h, z, c) => { const [x0, y0, x1, y1] = ZONES[z].rect0; return !inVil(h) && !h.leg && h.x >= x0 - 10 && h.x <= x1 + 10 && h.y >= y0 + c * DH - 24 && h.y <= y1 + c * DH + 24; };
function earlyHunt(h, o, hr){ if (!o || !o.win || o.nite || !(o.z >= 0) || !zoneOpen(o.z) || MSPOT[o.ag] || o.boss || o.boss2 || o.defW || hr < 7 || (h.lateWake === dk() && hr < 9) || (h.dlyHang === dk() && hr < 11) /* 這幾種早上還沒到出門時間，改成打怪會被拉回村口 */ || !(hr < EARLY_TO || otWant(h) && hr + VIL_MIN <= quitTo(true)) || hr >= 17.5 && (!otDays(h) /* 今晚已經收工、或不留下來 */ || vilRest()) /* 下一格排了休息 */ || gateHm(h) || h.act !== 'idle' || h.mission || !outOk(h) || !(S.plan > 0) || S.weather === 'storm' || (h.goal === 'health' && h.sta < 55) || (typeof t1On === 'function' && t1On()) || (typeof cnHold === 'function' && cnHold(h))) return false;
  const z = o.z, c = wqCell(o); if (c > cellOpen(z) || !earlyAt(h, z, c) || (typeof withPerson === 'function' && withPerson(o)) || danger(ratio(h, cellD(z, c))).i > 1) return false;
  if (h.gateGo != null) { S.gateCh = h.gateGo; h.gateGo = null; }   // 說好要去打守門的留到下次出門，這半天只打附近的怪
  h.act = 'hunt'; h.zone = z; h.cell = c; h.zonesSeen[z] = 1; cellMark(h, z, c); h.restStreak = 0; h.gateHome = null; h.gathering = false; h.gNext = 0; h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; h.huntGain = 0; h.huntKills = 0;
  h.earlyD = dk(); S.huntDay = { day:dk(), k0:h.kills || 0, z, e0:h.earnToday || 0 };   // 收工的牌子只寫多打的這一段
  if (otDays(h)) { h.ot.k = 'hunt'; h.ot.to = quitTo(true); if (!o.story) S.evening = null;   /* 「下班了」那些感想不說 */   // 17:30 以後做完的：今晚從「做委託」改成「打怪」，代價接著算、不重來
    ev('', '收工', `「${o.n}」做完了，${h.name}留在${ZONES[z].n}接著打怪，${quitAll() ? '整晚不收工' : '做到 ' + quitTxt(quitHr()) + ' 才收工'}`); return true; }
  if (!o.story) earlySay(['時間還早，我在附近再打一下', '還早嘛，順便多打幾隻再回去', '天還亮著，再打一會兒']); return true; }
// ---------- 村子裡的工作做完（義賣、代言、見面會……）還早：出村接著做（方絢 1/1「下午做慈善義賣之後，就一直待在村子」，選「出村，能打滿 2 小時才去」） ----------　§夜-3d
// 設了晚收工才有。先接下一件打得完的委託（otChain），沒有就去「沒排程時」那一區打怪（vilHunt）。扣掉走路，收工前打不滿 2 小時就留在村裡
// 不是做完那一刻就走（方絢 1/1「全部照建議改」）：每一格看一次（vilWatch）。有大事、信要跟你談，或正在吃晚餐、買東西，就先做完再走；去不了的寫一行原因，那天就不再看
// h.vilJob＝今天做完村裡的工作、還沒出門；vilGo＝今天出村了；vilOff＝今天留在村裡了；vilNo＝[日子, 原因] 今天一定不再出村；vilQ＝談完要先看看有沒有下一件委託；wkD＝今天做完過工作
const VIL_MIN = 2, vilLate = h => h.vilJob === dk() && quitHr() > 17.5, vilDone = h => vilLate(h) && !vilStay(h) && !vilHold(h);
// 做完一件（main.js）：試藥那天身體虛、夜班做完已經很晚，都不再出村（方絢 1/1，B、C）
function vilMark(h, o){ h.wkD = dk(); const nt = nightJob(o) && (o.ug || MSPOT[o.ag]) /* 檯面下的也算 */; if (nt) h.vilNo = [dk(), '夜班做完了']; if (!nt && !MSPOT[o.ag]) return; if (o.ag === 'trial') h.vilNo = [dk(), '剛試完藥']; h.vilJob = dk(); delete h.vilOff; }
// 送人、救人做完，人已經在大門口的（不在那一層，earlyHunt 不會接著打）：跟村裡工作做完一樣，回到村裡再看一次（方絢 1/1，A）
function vilEsc(h, o, hr){ if (!o || !o.win || o.nite || o.boss || o.boss2 || o.defW || !(o.z >= 0) || MSPOT[o.ag] || h.act !== 'idle' || otOnDay(h) || !(typeof withPerson === 'function' && withPerson(o)) || vilRest()) return; h.vilJob = dk(); delete h.vilOff; }
const vilRest = () => !!S.queue.length && S.queue[0].kind === 'rest' && !qRestLater(S.queue[0]);   // 下一格排了休息
// 今晚跟人有約：自己一個人的休閒不算（出門時收掉）
const vilMeet = h => { const z = S.lz, w = h.lzWant; return !!(h.date && h.date.day === dk() || z && z.day === dk() && !z.done && (z.with || z.id || z.vs || ['boss', 'eat', 'grave'].includes(z.k)) || w && w.day === dk() && (w.with || w.id || w.vs) || typeof vbEveIn === 'function' && vbEveIn()); };
// 今天不出村的原因（空字串＝可以去）
function vilStay(h){ if (h.vilNo && h.vilNo[0] === dk()) return h.vilNo[1]; if (otOnDay(h) ? h.ot.stop : h.otAsk === dk()) return '今天已經收工了';
  if (rvStage(h) >= 2) return '太累了，不想再出門'; if (h.bedDays > 0 || h.hw || h.hp < .5) return '受傷了'; if (h.sta < 45 || h.goal === 'health' && h.sta < 55) return '體力不夠'; if (h.act === 'rest') return '今天先休息';
  if (S.weather === 'storm') return '颱風天'; if (S.gatherDay === dk()) return '今天是採集日'; if (famGrief(h)) return '家裡有事'; if (vilMeet(h)) return '今天有約';
  if (h.nightOrd && h.nightOrd.day === dk() && h.nightOrd.v < 0) return '你叫他早點休息'; if (typeof defWeek === 'function' && defWeek()) return '怪快來攻村了'; if (retWait()) return '有話要跟你談';
  return outOk(h) ? '' : '今天還有別的事'; }
const vilAskLz = b => !!b && !!b.q && ['lzJoin', 'lzTalk'].includes(b.q.key);   // 「要不要陪他去」：出門時跟休閒一起收掉
// 先別走：等你談大事、拿信來、正在演別的、去拿東西買東西、吃晚餐
function vilHold(h){ return !!(S.bq && !S.agOut && (S.bq.open || !vilAskLz(S.bq)) /* 頭上掛著問號在等你 */ || bigWait(h) || ltrWait(h) || typeof CKB !== 'undefined' && CKB.wait && CKB.wait(h) || DR || LFE || errOn(h) || gjOn(h) || ['dn', 'dnT'].includes(routineNow(h))); }
// 村外的委託現在能不能接（main.js qFits，中午以前的也看）：颱風天、採集日、還有話要談的時候不接
const vilBar = (h, it) => !!h && !offline && vilLate(h) && it.z >= 0 && !MSPOT[it.ag] && !!(h.vilNo && h.vilNo[0] === dk() || S.weather === 'storm' || S.gatherDay === dk() || vilHold(h));
const vilFit = (h, z, hr, hunt, o) => z >= 0 && hr + missionTGo(h, o || { z }) + VIL_MIN <= quitTo(hunt, o);
// 去哪打：打零件的那一區 → 「下次去」的 → 沒排程時那一區（跟早上一樣，sim.js dayStart）；膽小、謹慎的不敢去就去他敢去的最深那一區
function vilZone(h){ const P = S.pinCell && S.pinCell.mat && zoneOpen(S.pinCell.z) ? S.pinCell : null, N = !P && S.plan > 0 ? pinNx() : null; if (!(S.plan > 0)) return -1; let z = P ? P.z : N ? N.z : Math.min(S.plan - 1, topZ());
  if (z > 0 && ['timid', 'careful'].includes(h.trait) && !dareOK(h, z, 0) && !(dareSame(h, z, 0) && S.dare[z + '_0'].ok) /* 你勸過「去吧」的照去 */) z = Math.min(z, dareZone(h)); return z; }
// 從村裡接了下一件委託出門的，17:30 以後也算晚收工（otTick）
function vilWent(h){ if (vilLate(h) && h.act === 'mission' && h.mission && h.mission.z >= 0 && !MSPOT[h.mission.ag]) vilOut(h); return true; }
// 出門了：這一天的記號用掉（外面那件做完不會再說一次「出村」）；感想還沒說的留著先說；一個人的休閒收掉
function vilOut(h){ delete h.vilJob; delete h.vilQ; h.vilGo = dk(); if (S.lz && S.lz.day === dk() && !S.lz.done) S.lz = null; if (vilAskLz(S.bq) && !offline) { S.bq = null; bqDraw(); } const E = S.evening; if (!E || E.early || E.day !== dk() || !(E.lines || []).length) return; if (hourOf() < 17.5) E.vil = 1; else { S.evening = null; say(E.lines[0]); } }
// 今天留在村裡：寫一行原因，這一天不再看（你把收工時間往後拉會再看一次）
function vilOffSay(h, why){ h.vilOff = dk(); delete h.vilQ; if (!why || h.vilWy && h.vilWy[0] === dk() && h.vilWy[1] === why) return; h.vilWy = [dk(), why]; ev('', '收工', `工作做完了，${h.name}今天留在村子（${why}）`); }
// 你把收工時間往後拉（quitSet）：今天做完工作、人在村裡的，再看一次來不來得及出門（方絢 1/1，D）
function vilAgain(h){ if (offline || !h || !(h.act === 'idle' && h.wkD === dk() || h.act === 'home') || h.mission || gateHm(h)) return; h.vilJob = h.vilQ = dk(); delete h.vilOff; }
function vilWatch(h, hr){ if (offline || !h || h !== H() || !vilLate(h) || h.vilOff === dk() || h.mission || h.leg) return; if (!['idle', 'home', 'rest'].includes(h.act)) { h.vilOff = dk(); return; }
  const out = heroMap(h) !== 'vil'; if (out && !(h.act === 'home' && h.vilQ === dk())) return;   // 做完工作走回來的路上：到了再看。打完怪正往回走、你把時間往後拉的：當場掉頭，不先走回村
  if (typeof t1On === 'function' && t1On()) { h.vilOff = dk(); return; } if (typeof cnHold === 'function' && cnHold(h)) return;   // 要去比賽、領獎：忙完再看
  const no = vilStay(h); if (no) { vilOffSay(h, no); return; } if (sleeping() || hr >= MEAL_T.bath[0]) { vilOffSay(h, '太晚了'); return; }
  if (typeof pinTick === 'function') pinTick(h);   // 零件湊夠了就不去那一區
  const far = x => x < 2 && cbOpen() && cbFar(h), z0 = vilZone(h), z = z0 >= 0 && zoneOpen(z0) && !far(z0) ? z0 : -1, fit = vilFit(h, z, hr, true);
  if (!out && vilHold(h)) { h.vilQ = dk(); if (z >= 0 && !fit) vilOffSay(h, `扣掉走路，收工前打不滿 ${VIL_MIN} 小時`); return; }
  if (vilRest()) { vilOffSay(h, '接下來排了休息'); return; }
  if (h.vilQ === dk()) { delete h.vilQ; if (!out && S.queue.length && runQueue(hr)) { const o = h.mission, far2 = h.act === 'mission' && o && !MSPOT[o.ag]; vilWent(h); if (far2 && hr >= 12 && hr < 17.5) earlySay(['時間還早，接著做下一件！', '還早，下一件也去做一做', '好，換下一件！']); save(); renderAll(); return; } }
  if (qDunWait() || qNoHunt()) { vilOffSay(h, S.dun && S.dun.evW === dk() ? '' /* 已經說過「今天先收工」 */ : '排程有事要做'); return; }
  if (!(S.plan > 0)) { vilOffSay(h, '沒排程的時候你要他休息'); return; } if (z < 0) { vilOffSay(h, '現在沒有去得了的地方'); return; }
  if (!fit) { vilOffSay(h, `扣掉走路，收工前打不滿 ${VIL_MIN} 小時`); return; }
  vilHunt(h, z, hr, out); save(); renderAll(); }
function vilHunt(h, z, hr, out){ const g = S.gateCh, hm = h.act === 'home', k = h.huntKills, n = h.huntGain; S.gateCh = null; startHunt(z); S.gateCh = g;   // 說好要去打守門的留到下次一早出門
  if (h.act !== 'hunt' || !(h.zone >= 0)) { h.vilOff = dk(); return false; } vilOut(h); h.earlyD = dk(); S.huntDay = { day:dk(), k0:h.kills || 0, z:h.zone, e0:h.earnToday || 0 };   // 照做村裡工作的那天算，不當成打了一整天怪；收工的牌子只寫出村以後的
  if (hm) { h.vilHm = dk(); h.huntKills = k; h.huntGain = n; }   // 白天本來就在打怪、收工後你才把時間往後拉的：照打了一整天怪算，白天打的也算進去
  if (hr >= 17.5) h.vilLn = dk();   // 馬上就要開始晚收工（otTick），那邊不再寫一行
  ev('', '收工', `${out ? '' : '工作做完了，'}${h.name}${out ? '掉頭回' : '出村去'}${ZONES[h.zone].n}打怪，${quitAll() ? '整晚不收工' : '做到 ' + quitTxt(quitHr()) + ' 才收工'}`);
  if (hr < 17.5) earlySay(['這邊做完了，還早，我出村去打怪']); return true; }   // 六種口氣在 ev_voice.js
// 出村以後（或晚收工時）在村外待了幾小時：滿 4 小時，那一週就算有工作的一週（方絢 1/1，G；sim.js dayEnd）。走去、走回來的路不算
const OUT_MIN = 4;
function outCount(h, hr){ if (!h.outW || h.outW.d !== dk()) h.outW = { d:dk(), n:0, l:null }; const w = h.outW, on = (h.vilGo === dk() || h.earlyD === dk()) && ['hunt', 'mission'].includes(h.act) && !h.leg && heroMap(h) !== 'vil'; if (on && w.l != null) w.n += clamp(hr - w.l, 0, .5); w.l = on ? hr : null; }
const outWk = h => !!h.outW && h.outW.d === dk() && h.outW.n >= OUT_MIN && (h.vilGo === dk() || h.earlyD === dk() && otOnDay(h));   // 收工 17:30、做完委託順便多打的照舊
// ---------- 收工時間那一頁 ----------　§夜-3-1
// 收工時間那一頁（排程 › 收工時間；草圖 `草圖/收工時間和疲累_0101/草圖_收工時間_滑桿和天色_第二版_0101.png`，方絢 1/1「不用箭頭」「可以」）：
//   上面一塊畫面（天色照你拉的時間變）、可以滑的橫條（一小時一格，放開才算數）、四格代價；24 小時不休息是另外一個開關，免得滑到底不小心拉到
const QZ = { v:null, drag:0, at:0, er:0 };   // v＝手指還按著時停在哪一格（放開就清掉）
const QZ_N = QUIT_T.filter(t => t < 30), qzOff = () => QZ_N.includes(+S.quit0) ? +S.quit0 : 17.5;   // S.quit0＝打開「24 小時不休息」之前設的時間，關掉就回到那裡
const QZ_W = ['不增加', '一點點', '有一些', '不少', '很多', '非常多'];
function qzTop(v){ const late = v > 17.5, slp = 30.5 - Math.max(22.5, v + .5), sub = v >= 30 ? '整晚不睡，三餐在野外吃' : !late ? '照常回村，睡滿 8 小時' : `${v === 18 ? '多打半小時' : `多打約 ${Math.round(v - 18.2)} 小時`}，${slp >= 8 ? '睡滿 8 小時' : `只睡 ${slp} 小時`}`;
  return `<b>${v >= 30 ? '不收工' : quitTxt(v) + (v > 24 ? '' : ' 收工')}</b><span>${sub}</span>`; }
function qzCost(v){ const all = v >= 30, c = all ? ALL_COST : otCost(v), slp = 30.5 - Math.max(22.5, v + .5), n5 = (x, m) => Math.min(5, Math.ceil(x / m));
  const pot = all ? 6 : v > 17.5 ? Math.round((Math.max(0, Math.min(v, 21) - 18.2) * 7 + Math.max(0, v - 21) * 8 + (8 - slp) * 3) / 30) : 0;   // 多花的體力（打怪每小時 7、晚上 9 點後 8、少睡的每小時 3）換成幾瓶 30 的體力藥水
  const w = n => [QZ_W[n], n >= 4 ? 'r' : n >= 2 ? 'y' : ''];
  return [['壓力', '壓力', ...w(n5(c.s, 4))], ['月亮', '倦怠', ...w(n5(c.b, 3))], ['體力', '疲勞', ...w(n5(c.f, 1))], ['體力藥水', '藥水', pot ? `約 ${pot} 瓶` : '不用', pot >= 5 ? 'r' : pot >= 2 ? 'y' : '']]
    .map(([ic, n, t, k]) => `<span class="wk1 ${k}">${IC(ic, 2)}<small>${n}</small><b>${t}</b></span>`).join(''); }
const qzP = v => QZ_N.indexOf(v) / (QZ_N.length - 1);
function quitRow(h){ if (!quitVis()) return ''; QZ.drag = 0; QZ.v = null; const v = quitHr(), all = v >= 30, s = all ? qzOff() : v, p = qzP(s);   /* 整頁重畫＝手指已經放開 */
  return `<div class="wkc${all ? ' off' : ''}"><canvas class="wks" id="qzS" width="672" height="336" aria-hidden="true"></canvas><div class="wkh" id="qzH">${qzTop(all ? 30 : s)}</div>
    <div class="wkt" id="qzT" data-t="${sheetT}" role="slider" aria-label="收工時間" aria-valuemin="0" aria-valuemax="${QZ_N.length - 1}" aria-valuenow="${QZ_N.indexOf(s)}" aria-valuetext="${quitTxt(s)} 收工" aria-disabled="${all}" style="--p:${p}"><i><u></u></i><em></em></div>
    <div class="wkl">${[0, 4, 7, 10].map(i => `<small style="--p:${i / (QZ_N.length - 1)}">${i === 10 ? '3:00' : quitTxt(QZ_N[i])}</small>`).join('')}</div><div class="wk4" id="qzC">${qzCost(all ? 30 : s)}</div></div>
    <button class="wkc wka${all ? ' on' : ''}" id="qzA" role="switch" aria-checked="${all}"><span><b>24 小時不休息</b><small>體力見底會昏倒，要躺一週</small></span><i></i></button>`; }
// 滑：按住拉（或點橫條上任何一處），停在最近的一格；上下滑還是捲頁面。手指按著時整頁不重畫（ui.js CUT_DRAG），放開才真的改
function qzShow(v){ const T = $('qzT'); if (!T) return; QZ.v = v; T.style.setProperty('--p', qzP(v)); T.setAttribute('aria-valuenow', QZ_N.indexOf(v)); T.setAttribute('aria-valuetext', quitTxt(v) + ' 收工'); $('qzH').innerHTML = qzTop(v); $('qzC').innerHTML = qzCost(v); QZ.at = 0; qzDraw(); }
function qzSet(v){ quitSet(v); renderAll(); }
function qzBind(B){ const T = B.querySelector('#qzT'); if (!T) return; const A = B.querySelector('#qzA');
  const at = e => { const r = T.getBoundingClientRect(), k = r.width / (T.offsetWidth || 1), a = 17 * k; return QZ_N[Math.round(clamp((e.clientX - r.left - a) / Math.max(1, r.width - 2 * a), 0, 1) * (QZ_N.length - 1))]; };
  T.onpointerdown = e => { if (quitAll() || QZ.drag) return; QZ.drag = 1; QZ.id = e.pointerId; CUT_DRAG = T; try { T.setPointerCapture(e.pointerId); } catch (x) {} T.classList.add('wkd'); qzShow(at(e)); };
  T.onpointermove = e => { if (!QZ.drag || e.pointerId !== QZ.id) return; const v = at(e); if (v !== QZ.v) qzShow(v); };
  const end = ok => e => { if (!QZ.drag || e.pointerId !== QZ.id) return; const v = QZ.v; QZ.drag = 0; QZ.v = null; CUT_DRAG = null; T.classList.remove('wkd'); const on = sheetT === T.dataset.t && $('sheet').classList.contains('on');   /* 按著時選單被別的事關掉：不改 */
    if (!on) return; if (ok && v != null && v !== quitHr()) qzSet(v); else if (ok) renderSheet(); else { qzShow(quitHr()); QZ.v = null; } };   // 變成上下捲頁面：只把鈕放回原位，不整頁重畫
  T.onpointerup = end(1); T.onpointercancel = end(0);
  A.onclick = () => { if (quitAll()) { qzSet(qzOff()); return; } S.quit0 = quitHr(); qzSet(30); };
  QZ.at = 0; qzDraw(); }
// 上面那塊畫面：17:30 他走回村；晚了就留在野外升火烤肉，月亮慢慢往西走；快天亮時天邊變粉紅。頁面開著才畫（menu10.js m10Draw 那個節拍）
function qzDraw(){ const cv = $('qzS'); if (!cv) return; const now = Date.now(); if (now - QZ.at < 120) return; QZ.at = now; const fl = typeof FL !== 'undefined' ? [FL.lf, FL.hlf, FL.ha] : null;   // drawSprite 會記他的朝向和手上有沒有武器，畫完放回去，才不會動到大地圖上的他
  try { const g = cv.getContext('2d'), W = 168, Hh = 84, all = quitAll(), v = all ? 29 : QZ.v != null ? QZ.v : quitHr(), eve = v <= 17.5, h = H(), R = (c, x, y, w, k) => { g.fillStyle = c; g.fillRect(x, y, w, k); }, disc = (c, x, y, r) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt((r + .4) * (r + .4) - i * i)); g.fillRect(x - w, y + i, w * 2 + 1, 1); } };
    g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    const sky = eve ? ['#f7a860', '#f9c27a', '#fbdc9c'] : v < 19 ? ['#5a5a98', '#a8749c', '#f0a080'] : v < 26 ? ['#232a58', '#2e3a6e', '#435088'] : v < 28 ? ['#2e3468', '#4a4a86', '#7a6498'] : ['#4a4a86', '#8a6a9c', '#e0948c'];
    R(sky[0], 0, 0, W, 8); R(sky[1], 0, 8, W, 8); R(sky[2], 0, 16, W, Hh);
    if (eve) disc('#fff0b0', 128, 13, 6); else { if (v >= 19) [[12, 6], [34, 13], [52, 5], [70, 16], [88, 8], [108, 14], [150, 7], [160, 18], [22, 18]].forEach(([x, y], i) => { if ((Math.floor(now / 700) + i) % 6) R('#ffffff', x, y, 1, 1); }); const mx = Math.round(146 - (Math.min(v, 29) - 18) / 11 * 118); disc('#fff6c8', mx, 11, 5); disc(sky[0], mx + 3, 9, 4); }
    const st = zoneStrip(0); g.drawImage(st, 150, 92, W, 62, 0, 22, W, 62);   // 草原那一段的地面（92 起是草地）
    R(eve ? 'rgba(240,120,40,.16)' : v < 19 ? 'rgba(60,40,90,.28)' : v >= 28 ? 'rgba(50,34,84,.36)' : 'rgba(24,26,80,.45)', 0, 22, W, Hh - 22);
    const y = 70, al = h && !['dead', 'dying', 'left', 'retired', 'gone'].includes(h.act);
    if (eve) { if (al) { const x = W + 14 - (now / 55) % (W + 28); drawSprite(g, h, Math.round(x), y, false, now, { noEmo:true, moving:true, left:true, armed:true }); } }
    else { const fx = 96, put = (c, x, yb) => g.drawImage(c, Math.round(x - c.width / 2), Math.round(yb - c.height));
      put(otmArt('logs'), fx, y + 2); const gr = g.createRadialGradient(fx, y - 5, 1, fx, y - 5, 24); gr.addColorStop(0, 'rgba(255,200,100,.4)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(fx - 24, y - 29, 48, Hh - y + 29);
      const fc = bldCanvas(Math.floor(now / 180) % 2 ? 'fire' : 'fire2', 10, 10, 'night'); g.drawImage(fc, fx - 6, y - 11); put(otmArt(Math.floor(now / 600) % 2 ? 'spit1' : 'spit0'), fx, y + 2);
      if (al) drawSprite(g, h, 76, y, false, now, { noEmo:true, moving:false, left:false, armed:true, expr:v >= 25 ? 'down' : undefined }); }
  } catch (e) { if (!QZ.er) { QZ.er = 1; console.error(e); } } finally { if (fl) [FL.lf, FL.hlf, FL.ha] = fl; } }
// 收工時間：改了記成你說的話、他回一句；正在晚收工時往前拉到已經過了的鐘點＝當場收工
function quitSet(v){ v = QUIT_T.includes(+v) ? +v : 17.5; quitFix(); if ((+S.quit || 17.5) === v) return; S.quit = v; const h = H(), here = !offline && !S.agOut && h && !['dead', 'retired', 'left', 'gone', 'private', 'dying', 'visit'].includes(h.act) && !(typeof noReach === 'function' && noReach(h));   // 檢查員 8：他不在身邊、你出門了，不回話
  addMsg('me', v >= 30 ? '之後 24 小時不休息' : v > 17.5 ? `之後做到 ${quitTxt(v)} 再收工` : '之後照常 17:30 收工');   // 檢查員 9：跟旁邊的方針一樣，記成你說的話
  if (h && h.ot && h.ot.d === dk() && !h.ot.stop && hourOf() >= v) { otStop(h, 'off'); return; }
  if (here) say(v > 17.5 ? '知道了，晚點收工' : '好，照常收工'); if (v > 17.5) vilAgain(h); }
// ---------- 畫面 ----------
let OTM_SCR = null;
// v22.43 重畫成跟勇者同一套（開發者 12/16「檢查畫風」第 2 項）：柴堆、串肉、便當盒、踩熄的炭都用 haSpr 畫（外框兩格、角修圓、有亮暗面）
const OTM_ART = {
  logs:[['..RBBBBBBR..', '..rbbbbbbr..', 'RBBBBBBBBBBR', 'rbbbbbbbbbbr'], { R:'#dea070', r:'#b07848', B:'#966036', b:'#6b4423' }],
  ash:[['..RBBBBBBR..', '..rbbEbbbr..', 'RBBBBBBBBEBR', 'rbbbbbbbbbbr'], { R:'#9aa3ad', r:'#6b6f75', B:'#4a4e5c', b:'#262b44', E:'#e05020' }],
  spit0:[['Y...............Y', 'YY..LM..LM..LM.YY', 'SSSSMMSSMMSSMMSSS', '.Y..MD..MD..MD.Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.'], { S:'#b07848', Y:'#966036', M:'#b0602a', L:'#e09050', D:'#704424' }],   // 肉串橫放在兩根叉子上
  spit1:[['Y...............Y', 'YY..DM..DM..DM.YY', 'SSSSMMSSMMSSMMSSS', '.Y..ML..ML..ML.Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.', '.Y.............Y.'], { S:'#b07848', Y:'#966036', M:'#b0602a', L:'#e09050', D:'#704424' }],   // 翻一面
  bento:[['BBBBBB', 'BWRWGB', 'BWWWGB', 'DDDDDD'], { B:'#c98b52', D:'#a0683a', W:'#fff6e8', R:'#de4646', G:'#78be60' }],
};
const OTM_BITE = n => haSpr('otm_bite' + n, ['LM', 'MD', '.S', 'LM', 'MD', '.S', 'LM', 'MD', '.S', '.S'].slice((3 - n) * 3), { S:'#b07848', M:'#b0602a', L:'#e09050', D:'#704424' });   // 手上的串：還剩幾塊（3→1）
const otmArt = n => haSpr('otm_' + n, OTM_ART[n][0], OTM_ART[n][1]);
const otmPut = (c, cx, yb) => ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(yb - c.height));
function drawOtMeal(x, y, now, ph){ x = Math.round(x); y = Math.round(y); const fx = x + 12, fy = y;
  const pr = (c, X, Y, w, hh) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X), Math.round(Y), w, hh); };
  if (ph === 'light' || ph === 'roast' || ph === 'eat') otmPut(otmArt('logs'), fx, fy + 2);
  if (ph === 'light') { const k = Math.floor(now / 120) % 4; [[0, -7], [2, -9], [-2, -8], [1, -11]].forEach((d, i) => { if ((i + k) % 2) pr(i % 2 ? '#ffd060' : '#ff8030', fx + d[0], fy + d[1], 1, 1); }); pr('rgba(220,220,220,.7)', fx, fy - 12 - Math.floor(now / 200) % 3, 1, 2); }   // 敲火花、冒一縷煙
  if (ph === 'roast' || ph === 'eat') { const g = ctx.createRadialGradient(fx, fy - 5, 1, fx, fy - 5, 22); g.addColorStop(0, 'rgba(255,200,100,.35)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(fx - 24, fy - 28, 48, 32);
    drawBld(ctx, Math.floor(now / 180) % 2 ? 'fire' : 'fire2', fx - 5, fy - 11, 10, 10, 'night'); const t = ctx.getTransform(); OTM_SCR = { x:t.a * fx + t.e, y:t.d * (fy - 5) + t.f, r:30 * t.a, at:performance.now() }; }
  if (ph === 'roast') { otmPut(otmArt(Math.floor(now / 600) % 2 ? 'spit1' : 'spit0'), fx, fy + 2);   // 肉串橫放架在火上烤（開發者 12/16「直接躺著讓肉串烤肉」），隔一下翻一面
    if (Math.floor(now / 300) % 2) pr('rgba(255,255,255,.7)', fx - 2, fy - 24, 1, 2); }
  if (ph === 'eat') { const k = Math.floor(now / 500) % 2, b = Math.floor(now / 1500) % 3;   // 拿到嘴邊一口一口咬，便當盒放腳邊
    otmPut(OTM_BITE(3 - b), x + 2, y - 5 + k); otmPut(otmArt('bento'), x - 19, y + 2); if (Math.floor(now / 400) % 3 === 0) pr('rgba(255,255,255,.6)', x - 19, y - 9, 1, 2); }
  if (ph === 'stamp') { const a = Math.floor(now / 180) % 3; otmPut(otmArt('ash'), fx, fy + 2);   // 踩熄，冒幾縷灰煙
    for (let i = 0; i < 4; i++) { const yy = fy - 7 - ((a + i) % 3) * 4 - i * 2, xx = fx - 3 + i * 2 + ((a + i) % 2); ctx.fillStyle = `rgba(200,200,200,${.75 - i * .15})`; ctx.fillRect(xx, yy, 3, 3); } } }
// 火光畫在夜色之後（螢幕座標），晚上才亮得起來
function otMealLight(now){ const s = OTM_SCR; if (!s || performance.now() - s.at > 200 || hourOf() < 18.3) return; const f = .85 + .15 * Math.sin(now / 160);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r * 1.6);
  g.addColorStop(0, `rgba(255,190,100,${.42 * f})`); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * 1.6, s.r * 1.1, 0, 0, 7); ctx.fill(); ctx.restore(); }
// 喝體力藥水：瓶子舉到嘴邊仰頭喝，頭上跳「+30 體力」（1.4 秒）
let OT_POT_IMG = null, POT_FX = null;
function drawPotSip(h, x, y, now){ const t0 = POT_FX && POT_FX.t; if (!t0 || h !== H()) return; const e = performance.now() - t0; if (e < 0 || e > 1400) { if (e > 1400) POT_FX = null; return; }
  if (!OT_POT_IMG && typeof ART !== 'undefined' && ART.ui && ART.ui['體力藥水']) { OT_POT_IMG = new Image(); OT_POT_IMG.src = ART.ui['體力藥水'][2]; }
  x = Math.round(x); y = Math.round(y); const d = (FL.hlf ? -1 : 1) * (myWpn(h) ? -1 : 1); if (e < 1000) flArm(h, d, 'cheek');   // 拿武器的手不放開，用另一隻喝
  if (OT_POT_IMG && OT_POT_IMG.complete && e < 1000) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x + d * 9, y - 7); ctx.scale(d, 1); ctx.rotate(e < 350 ? -.4 * e / 350 : -1.3); ctx.drawImage(OT_POT_IMG, -5, -7, 10, 13); ctx.restore(); flGrip(h, x, y, 'cheek', d); }
  const up = Math.min(10, e / 90), a = e > 1000 ? 1 - (e - 1000) / 400 : 1; ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = '8px Cubic11'; const s = `+${POT_FX.v || 30} 體力`;
  ctx.fillStyle = '#3f2631'; ctx.fillText(s, x + 9, y - 15 - up); ctx.fillStyle = '#7ee07e'; ctx.fillText(s, x + 8, y - 16 - up); ctx.restore(); }
// ---------- 藥水傷身（開發者 12/16「喝體力藥水會傷身體，這樣才符合過勞的狀態」→「做」）----------
// 藥水是借明天的體力：每喝一瓶健康 −2，這 4 週每多喝過一瓶再多扣 0.5（一瓶最多 −6）；健康掉到 50 以下他會開口（一週一次，照個性講）；
// 健康不到 30 還一直靠藥水撐（4 週內 4 瓶以上）就病倒，躺 1～2 週（在做委託的話做完才躺，加班當場收工）
function potHurt(h, v){ if (!h) return; const k = dk(); h.potLog = (h.potLog || []).filter(x => x > k - 4); const n = h.potLog.length; h.potLog.push(k);
  h.health = clamp((h.health ?? 100) - Math.min(6, 2 + n * .5), 0, 100);
  if (h.ot && h.ot.d === dk() && !h.ot.stop) h.ot.p = (h.ot.p || 0) + 1;
  if (!offline && h === H()) { POT_FX = { t:performance.now(), v:v || STA_POT_V };   /* 畫面用的時間不放進存檔 */ if (otRash(h) && otOn(h) && chance(.35)) say(pickS(['藥水再來一瓶，我還能打！', '咕嚕咕嚕……好，繼續！', '這點累算什麼'])); }
  const hl = h.health;
  if (hl < 30 && h.potLog.length >= 4 && h.potSick !== k) { h.potSick = k; const d = ri(1, 2); h.bedDays = Math.max(h.bedDays || 0, d); h.bedWhy = 'sick'; adj('mood', -6);
    ev('bad', '過勞', `${h.name}靠體力藥水硬撐太久，身體撐不住病倒了${h.act === 'mission' ? '，這件做完要躺' : '，要躺'} ${d} 週`); logLife('靠體力藥水硬撐到病倒');
    if (!offline) say(pickS(['……頭好暈，手一直在抖', '對不起……真的撐不住了'])); if (h.ot && !h.ot.stop) otStop(h, 'sick'); return; }
  if (hl < 50 && h.potW !== k) { h.potW = k; ev('warn', '身體', `${h.name}最近靠體力藥水硬撐，健康掉到 ${Math.round(hl)}`);
    if (!offline) say(h.trait === 'careful' ? pickS(['老闆，藥水這樣喝下去身體會壞掉，下週讓我休息吧', '心跳好快……藥水不能再這樣喝了']) : otRash(h) ? pickS(['沒事啦，再撐一下就好……', '有點喘而已，藥水還有吧？']) : pickS(['最近好累，喝藥水也撐不太住了', '胸口悶悶的……是不是藥水喝太多了'])); } }
// ================= 反抗三段（方絢 1/1「都聽我的，然後性格是決定他們從什麼時候開始進行反抗」，選「分三段」「照這張表」）=================　§夜-3c
// 一開始都聽經紀人的；壓力和倦怠比較高的那一個，過了他個性的線才開始：①抱怨（快收工時坐在路邊不想走）②偷偷提早回家（17:30 自己走）③罷工或出走（每週早上看一次）
// 三個數字＝抱怨／偷偷提早回家／罷工或出走。副個性往它的方向拉一半（跟撤退線的算法一樣）
const RV_BASE = [50, 65, 80], RV_T = { timid:[35, 50, 75], careful:[40, 55, 75], rash:[45, 60, 80], calm:[55, 70, 85], cheery:[55, 70, 85], brave:[60, 75, 88], loyal:[60, 80, 90] };   // 熱血、探路、好勝＝RV_BASE
function rvLine(h){ const a = RV_T[h.trait] || RV_BASE, b = h.trait2 && TRAITS[h.trait2] ? RV_T[h.trait2] || RV_BASE : a;
  let d = 0; if (h.goal === 'health') d -= 10;   /* 想歸田的 */ if (hx(h, 'C') < .3) d -= 5;   /* 不自律 */ if ((h.trust ?? 50) < 30) d -= 10; else if ((h.trust ?? 50) >= 70) d += 10;
  if ((h.midRun || 0) >= 4 && (h.midLast ?? -9) >= dk() - 1) d -= 5;   /* 連續四週做過半夜 */ return a.map((v, i) => v + (b[i] - v) * .5 + d); }
const rvLv = h => Math.max(h.stress || 0, h.burn || 0);
const rvSafe = () => (typeof t1Safe === 'function' && t1Safe()) || ((S.gen || 1) === 1 && S.day < 2);   // 新手前兩個月不反抗
function rvStage(h){ if (!h || !S || offline || h !== H() || rvSafe() || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return 0; const L = rvLine(h), v = rvLv(h); return v >= L[2] ? 3 : v >= L[1] ? 2 : v >= L[0] ? 1 : 0; }
// ---------- 第一段：抱怨 ----------
// 快收工前約 20 分鐘（0.3 小時）、手上沒在打：蹲坐在路邊說一句，心情 −2（跟現在他不肯留下來時一樣），坐到收工時間才走。一天一次；冷靜的人不演（他直接來談，rvMorning）
const RV_SIT = .3;
function rvSitTick(h, hr){ if (h.rvSit && h.rvSit.d !== dk()) delete h.rvSit; if (h.rvSit || h.rvSitD === dk() || hr < 12 || h.trait === 'calm') return;
  const hunt = h.act === 'hunt', mis = h.act === 'mission' && h.mission; if (!hunt && !mis || heroMap(h) === 'vil' || inVil(h)) return;
  const st = rvStage(h); if (st < 1) return; if (h.ot && h.ot.d === dk() && (h.ot.m0 ? hr - h.ot.m0 < .75 : otMealHr(h, hr))) return;   // 檢查員：晚餐還沒吃完（或還沒吃）不坐路邊，營火不會演到一半不見
  const on = h.ot && h.ot.d === dk() && !h.ot.stop, stay = on || (hr < 17.5 && quitHr() > 17.5 && st < 2 && (hunt ? otHuntOk(h) : otAble(h))), end = on ? h.ot.to : stay ? quitHr() : 17.5;
  if (hr < end - RV_SIT || hr >= end - .05) return;
  if (hunt ? !(h.zone >= 0 && otHuntFree(h) && !h.dlv && !h.dlv2 && !gateHm(h)) : !(otAble0(h, mis) && mis.lv && !mis.lv.done && !mis.lv.endWait && !wqLead(mis) && scnType(mis) !== 'guard' && !elHold() && mPhase(h) === 'work' && otFree(h))) return;   // 守田、牽著牛羊、打精英怪、帶著旅人時不坐下
  h.rvSit = { d:dk(), t:hr, to:end }; h.rvSitD = dk(); adj('mood', -2);
  say(st >= 3 ? '……我不想動了' : st >= 2 ? '……好想回家' : '……腳好重');
  ev('warn', '累了', `${h.name}坐在路邊不想走（${pron(h)}很累了，讓${pron(h)}放幾週假會好一點）`); }
const rvSitOn = h => { const s = h && h.rvSit; if (!s || s.d !== dk() || offline || h.target || h.fighting) return false; const hr = hourOf(); return hr >= s.t && hr < s.to && (h.act === 'hunt' || h.act === 'mission') && heroMap(h) !== 'vil'; };
// ---------- 第三段：罷工或出走；冷靜的人到抱怨那條線先來談 ----------
// sim.js dayStart 最前面叫（排滿委託的人也看得到）。回傳 true＝今天的事已經安排好
function rvMorning(h){ if (h && h.strikeWhy && !(h.strikeDays > 0)) delete h.strikeWhy;   // sim.js 排在「罷工還有幾週」那行後面，走到這裡就是罷工結束了
  if (offline || !h || h !== H() || rvSafe() || !(typeof lifeOk !== 'function' || lifeOk(h))) return false;
  if (h.bedDays > 0 || h.goneDays > 0 || h.privDays > 0 || h.visit > 0 || h.strikeDays > 0 || h.slackDays > 0 || h.strikeDef || ['bed', 'gone', 'private', 'visit', 'strike', 'slack', 'train'].includes(h.act)) return false;
  if (!(inVil(h) || heroMap(h) === 'vil') || h.campOut || h.dlv || h.dlv2 || h.hw) return false;   // 人在野外（紮營、住小屋）的那週先不看，回到村子那週再看
  if (typeof defWeek === 'function' && defWeek()) return false;   // 怪物潮那週先守村
  const o = h.act === 'mission' ? h.mission : null; if (o && (o.boss || o.boss2 || o.story || o.defW || o.myDuel || o.ug || (typeof withPerson === 'function' && withPerson(o)))) return false;   // 魔王、故事、守村、他自己的戰帖、帶著人的：做完再說
  if (h.rvRest && !o) { delete h.rvRest; setAct('rest'); return true; }   // 冷靜的人談好「做完這件就休息」
  const st = rvStage(h); if (!st) delete h.rvWarn; else if (h.rvWarn == null) h.rvWarn = dk();
  if (st >= 1 && st < 3 && h.trait === 'calm' && h.rvTalkM !== S.day && !S.agOut && !S.q) { h.rvTalkM = S.day; ask('rvTalk', '老闆，這樣排下去我撐不久。這一週讓我休息。', ['好，休息一週', '再撐一下'], {}); return false; }   // 冷靜的人不抱怨，直接來談條件；一個月一次
  if (st < 3) return false;
  if (!(h.rvWarn < dk())) return false;   // 檢查員：一定先有過一週看得到的警告（坐路邊、疲累的樣子），不會保護期一過就直接罷工
  { if (typeof qSort === 'function') qSort(); const it = (S.queue || [])[0];   // 檢查員：今天排程要出發的那一件也要看
    if (it ? it.kind === 'rest' : !(S.plan > 0)) return false;   // 你已經排了這週休息（或沒排程時設休息）：讓他照休，不罰
    if (it && (it.boss || it.boss2 || it.story || it.defW || it.myDuel || it.kind === 'gate' || it.kind === 'dun' || (typeof qUrg === 'function' && qUrg(it)) || (typeof tmKind === 'function' && tmKind(it) === 'timed') || (typeof withPerson === 'function' && withPerson(it)))) return false; }   // 魔王、故事、守村、戰帖、副本守門、急件、限時、有人同行的：做完再說
  if (o) misPark(h);   // 做到一半的委託先放著，回來再接
  h.humanCd = Math.max(h.humanCd || 0, ri(3, 6));   // 這陣子不再另外擲每個月那一題的出走、擺爛
  const why = `${pron(h)}${(h.burn || 0) >= (h.stress || 0) ? '累積太累' : '壓力太大'}了，一直沒有好好放假`;
  if (h.trait === 'timid') {   // 膽小：不敢當面說，半夜留紙條走
    h.goneDays = ri(2, 5); setAct('gone'); h.alpha = 0; repAdd(-6, '勇者受不了而出走');
    ev('bad', '出走', `${h.name}半夜留下一張紙條，離開了村子（${why}）`); logLife('累到半夜留紙條，離開了村子');
    ask('gone', '（桌上留了一張紙條：「對不起，我撐不下去了。」要怎麼辦？）', ['寫信給' + pron(h), '花 300 金派人去找', '放手，讓' + pron(h) + '靜一靜'], {}, h.goneDays); return true; }
  if (h.trait === 'loyal' && (h.trust ?? 50) >= 50) {   // 忠誠、信任夠：不走，但躺著不動
    h.slackDays = ri(1, 3); setAct('slack'); ev('warn', '擺爛', `${h.name}起不來了，接下來 ${h.slackDays + 1} 週打算整天躺著（${why}）`);
    say('老闆……對不起，我今天起不來'); logLife('累到起不了床，躺了好幾週'); return true; }
  h.strikeDays = ri(1, 2) - 1; h.strikeWhy = 'tired'; setAct('strike');
  ev('warn', '罷工', `${h.name}坐在事務所門口，說這${h.strikeDays ? ' 2 週' : '一週'}不出門（${why}）`);
  say('我不是鐵打的。這幾天我不出門。'); logLife('太累了，坐在事務所門口罷工'); return true; }
if (typeof QH !== 'undefined') QH.rvTalk = i => { const h = H(); if (!h || ['dead', 'retired', 'left', 'dying', 'gone'].includes(h.act)) return;
  if (i !== 0) { say('好。那我自己看著辦。'); return; }
  if (!['idle', 'home', 'rest', 'hunt', 'mission'].includes(h.act) || h.campOut || h.dlv || h.dlv2) { h.rvRest = 1; say('謝謝。手上的事做完我就休息。'); return; }   // 檢查員：回答得晚，他已經在紮營、住小屋、特訓：不硬改狀態，下個早上再休
  if (h.act === 'mission' && h.mission) { const o = h.mission; if (o.boss || o.boss2 || o.story || o.defW || (typeof withPerson === 'function' && withPerson(o))) { say('這件做完我就休息。謝謝。'); h.rvRest = 1; return; } misPark(h); }
  if (!(inVil(h) || heroMap(h) === 'vil')) goHome(); setAct('rest'); say('謝謝。我會好好睡一覺。'); };
// ---------- 疲累的樣子四段（草圖 `草圖/收工時間和疲累_0101/草圖_疲累的樣子_四段.png`，方絢 1/1「可以」）----------　§夜-3e
// 跟反抗的段數同一條線：1 有點累（黑眼圈、頭上一滴汗）2 很累（眼睛半閉、站著冒 Zz）3 快撐不住（臉色發灰、頭上烏雲、走路腳後有拖痕）。只畫玩家的勇者；躺著、蹲著不畫臉上的
const rvLook = h => h && S && h === S.hero && !offline ? rvStage(h) : 0;
const rvFace = (h, expr) => rvLook(h) >= 3 && !['angry', 'hurt', 'ouch', 'blush'].includes(expr) ? 'sick' : expr;   // 第三段：臉色發灰（用遊戲裡本來的那張臉色）
const RV_EYES = new WeakMap();
function rvEyes(cv){ let E = RV_EYES.get(cv); if (E !== undefined) return E; E = null;
  try { const x0 = KEN_OX, y0 = KEN_FOOT - 15, D = cv.getContext('2d').getImageData(x0, y0, 16, 10).data, k = KEN_COL.k, R = parseInt(k.slice(1, 3), 16), G = parseInt(k.slice(3, 5), 16), B = parseInt(k.slice(5, 7), 16), P = [];
    for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { const i = (y * 16 + x) * 4; if (D[i + 3] > 200 && D[i] === R && D[i + 1] === G && D[i + 2] === B) P.push([x, y]); }
    const xs = [...new Set(P.map(p => p[0]))].sort((a, b) => a - b);
    if (xs.length === 2 && P.length <= 6) { const top = Math.min(...P.map(p => p[1])), bot = Math.max(...P.map(p => p[1])), mx = Math.round((xs[0] + xs[1]) / 2), i = (top * 16 + mx) * 4; E = { xs:xs.map(x => x + x0), top:top + y0, bot:bot + y0, skin:`rgb(${D[i]},${D[i + 1]},${D[i + 2]})` }; } } catch (e) {}
  RV_EYES.set(cv, E); return E; }
// map.js drawSprite 畫完身體之後叫：螢幕座標，p＝一格幾個像素
function rvDraw(c, h, cv, sx, sy, p, left, kind, now){ const st = rvLook(h); if (!st) return; const OL = '#3f2631', r = (x, y, w, hh, col) => { c.fillStyle = col; c.fillRect(sx + x * p, sy + y * p, w * p, hh * p); };
  const X = col => left ? 23 - col : col - 24;   // 畫布第幾格 → 離人物中心幾格（朝左時鏡像）
  if (['idle', 'walk'].includes(kind)) { const E = rvEyes(cv); if (E) { const yb = E.bot + 1 - KEN_FOOT, yt = E.top - KEN_FOOT; E.xs.forEach(x => { r(X(x), yb, 1, 1, '#7a4f78'); if (st >= 2 && E.bot > E.top) r(X(x), yt, 1, 1, st >= 3 ? 'rgba(207,199,160,1)' : E.skin); }); } }
  if (c !== ctx) return;   /* 頭像、相簿、小畫面不畫頭上的東西（會被框切掉） */ const side = left ? -1 : 1, up = kind === 'idle' || kind === 'walk';
  if (st === 1 && up) { const bx = side > 0 ? 8 : -13; r(bx, -24, 5, 6, OL); r(bx + 2, -22, 1, 2, '#7ec8f0'); }   // 一滴汗（外框兩格）
  if (st === 2 && kind === 'idle') { const k = Math.floor(now / 600) % 2, bx = side > 0 ? 8 : -12, z = (x, y, n) => { r(x, y, n, 1, OL); r(x, y + n - 1, n, 1, OL); for (let i = 1; i < n - 1; i++) r(x + n - 1 - i, y + i, 1, 1, OL); };
    z(bx, -20 - k, 3); z(bx + 3, -26 - k, 5); }
  if (st >= 3) { const cx = -8, cy = -34 - (Math.floor(now / 700) % 2); r(cx + 2, cy - 1, 12, 9, OL); r(cx, cy + 1, 16, 7, OL); r(cx + 4, cy + 1, 8, 5, '#8c8596'); r(cx + 2, cy + 3, 12, 3, '#8c8596');
    const d = Math.floor(now / 250) % 3; [4, 8, 12].forEach((x, i) => r(cx + x, cy + 9 + ((d + i) % 3), 1, 2, '#6fa8d8'));
    if (kind === 'walk') { r(-side * 12 - 2, -1, 5, 1, '#a8987a'); r(-side * 18 - 1, -1, 3, 1, '#a8987a'); } } }
// 太累了罷工的牌子：木樁上一塊白板寫「今天不出門」（外框兩格），立在他旁邊
function rvSign(x, y, now){ const OL = '#3f2631', bx = x + 12, by = y - 30, w = 46, hh = 13, r = (X, Y, W, H2, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X), Math.round(Y), W, H2); };
  r(bx + w / 2 - 3, by + hh, 6, y - by - hh + 2, OL); r(bx + w / 2 - 1, by + hh, 2, y - by - hh, '#966036');
  r(bx - 2, by - 2, w + 4, hh + 4, OL); r(bx, by, w, hh, '#fff6e8');
  ctx.save(); ctx.font = '8px Cubic11'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#c0392b'; ctx.fillText('今天不出門', bx + 3, by + 10); ctx.restore(); }
