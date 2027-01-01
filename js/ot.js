// §夜-3 §F4-1 §D3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// ================= v22.42 加班趕委託（開發者 12/16「我想讓他有更多的時間做委託，才加班」「一週一個太少了，我希望用加班讓他一週多打幾個，用體力藥水來硬撐」「喝體力藥水會傷身體，這樣才符合過勞的狀態」）=================
// 草圖 /mnt/project-files/加班趕委託/草圖_加班趕委託_野外吃晚餐.png（開發者「做」）：
// ① v23.07（方絢 12/21「想要用一個按鈕，設定是否開啟加班」、選「拿掉，只剩開關」）：排程頁「方針」一個開關「不加班／要加班」（S.otAll），開著就每天都照下面走；點他的「今晚加班」「今晚收工」做委託時不再有；加班中把開關關掉＝當晚收工
// ② 17:30 收工時間到還沒打完：不回村，留在那一層接著打，最晚做到 02:00（OT_END）；18:00 先在野外生火、烤肉、吃晚餐（動畫 18:00～18:42，放慢播）
// ③ 做完一件，同一晚接著出下一件（sim.js qFits 放寬），不回村
// ④ 體力低於 20 自己喝體力藥水（拚命型 30 就喝）；藥水喝完、體力又見底就收工
// ⑤ 藥水傷身（loot.js potHurt）：每瓶健康 −2，這 4 週喝越多扣越多；健康低他會開口，太低又一直喝就病倒躺 1～2 週；謹慎型健康不好時不肯加班、會勸你
// 只對要打的、當天來回或在外面過夜的委託（不含有人同行的：那種本來就做到完；不含夜裡的委託、村子裡的工作）。離線不加班。
const OT_END = 26, OT_MEAL = [18, 18.7];
const otRash = h => ['hot', 'brave', 'rash'].includes(h.trait);
// §夜-3 開關；舊存檔勾過還沒到的「這週加班」→ 直接當成開著
const otAllOn = () => { if (!S) return false; if (S.otWk) { if (S.otWk.some(k => k >= dk()) && !(typeof tNew === 'function' && tNew())) { S.otAll = 1; ev('', '加班', '加班改成排程頁的一個開關，你之前有勾加班，已經幫你打開（開著就每天都會加班）'); } delete S.otWk; } return !!S.otAll; };   // 檢查員 4、5：新手前兩個月看不到開關，不幫他打開；打開了記一行讓你知道
const otWant = h => otAllOn();
function otAble0(h, o){ if (!o || h.act !== 'mission' || o.nite || o.ug || MSPOT[o.ag] || !(o.z >= 0) || !isFight(o)) return false;
  if (typeof withPerson === 'function' && withPerson(o)) return false; const k = mKind(o); return k === 'commute' || k === 'trip'; }
const otAble = h => { const o = h.mission; return otAble0(h, o) && !(o.lv && (o.lv.done || o.lv.endWait)) && !wqLead(o) /* §演-7 */; };
// 現在是不是在加班（還沒收工、時間在 17:30～02:00 之間、人在做委託）
const otOn = h => { if (offline || !h || !h.ot || h.ot.d !== dk() || h.ot.stop || h.act !== 'mission' || !h.mission) return false; const hr = hourOf(); return hr >= 17.5 && hr < h.ot.to; };
const otDays = h => !!(h && h.ot && h.ot.d === dk() && !h.ot.stop);   // 今晚決定加班了（包括做完一件、還沒接到下一件的空檔）
function otTick(h, hr){
  if (offline || !h || H() !== h) return;
  if (!h.ot || h.ot.d !== dk()) {   // 17:30 收工時間：要不要留下來加班
    if (hr < 17.5 || hr >= 22 || h.otAsk === dk() || !otWant(h) || !otAble(h) || heroMap(h) === 'vil' || inVil(h)) return; h.otAsk = dk();   // 檢查員：人已經回到村子就不拉回野外
    if (h.date && h.date.day === dk()) { say('今晚跟人約好了，不加班喔'); return; }   // 檢查員：約好今晚出去的不加班
    if (h.trait === 'careful' && ((h.health ?? 100) < 60 || (h.potLog || []).length >= 4)) {   // 謹慎型：身體不好就勸你讓他休息
      adj('mood', -2); say(pickS(['……這幾天身體不太對，今晚讓我回去睡吧', '藥水喝太多了，心跳一直很快……今晚先不加班', '老闆，再這樣撐會出事的，讓我休息一晚']));
      ev('warn', '加班', `${h.name}說身體不太對，今晚不加班（健康 ${Math.round(h.health ?? 100)}）`); return; }
    if (h.sta < 25 && !((h.staPots || 0) + (h.staM || 0) + (h.staL || 0))) { adj('mood', -2); say(pickS(['體力見底了，藥水也沒了……今晚真的不行', '撐不住了，今天先回去']));
      ev('warn', '加班', `${h.name}體力見底、身上沒有體力藥水，今晚沒辦法加班`); return; }
    h.ot = { d:dk(), to:OT_END, n:0, p:0, m0:0 }; if (h.mission.td) h.mission.td.sh = 0;   /* §G2-日：收工牌子跳過才打開加班的，加班收工再跳一次 */
    say(pickS(otRash(h) ? ['還早得很！吃個飯接著打', '加班就加班，藥水拿來！', '今天不打完不回去'] : ['收工時間到了……今天在外面吃，吃完繼續', '今晚加班，先生火吃飯', '還沒打完，吃完飯再拚一下']));
    ev('warn', '加班', `${h.name}今晚留在${ZONES[h.mission.z].n}加班趕委託`); return; }
  const o = h.mission;
  if (h.ot.stop) return;
  if (hr >= h.ot.to) { otStop(h, 'time'); return; }
  if (h.act !== 'mission' || !o || !otAble0(h, o)) { if (h.act === 'mission' && o && o.lv && (o.lv.done || o.lv.endWait)) return; otStop(h, 'done'); return; }   // 做完了、沒接到下一件就收工
  if (h.sta <= 8 && !((h.staPots || 0) + (h.staM || 0) + (h.staL || 0))) { otStop(h, 'tired'); return; }
  // 晚餐：18:00 以後、手上沒在打的時候坐下來
  if (!h.ot.m0 && !elHold() /* §C2-5：跟精英怪打完再坐下 */ && hr >= OT_MEAL[0] && hr < 19.5 && o.lv && !wqLead(o) /* §演-7：牽著牛羊不生火 */ && scnType(o) !== 'guard' /* 檢查員：守田時坐下吃飯，別的怪會去啃田 */ && otFree(h)) { h.ot.m0 = hr; const m = h.meals && h.meals.d === dk() ? h.meals : (h.meals = { d:dk() }); if (!m.dn) { m.dn = 1; adj('sta', 3); } }
  if (h.ot.m0 && !h.ot.ms && hr - h.ot.m0 >= .3) { h.ot.ms = 1; say(pickS(['吃飽再打！', '好香……再一口就好', '野外吃飯也不錯嘛'])); }
}
// 手上沒在打：正在打的那隻不在旁邊
function otFree(h){ const s = typeof SCN !== 'undefined' && SCN; if (!s || s.off || !s.mobs) return false; const L = h.mission.lv, g = typeof scnGap === 'function' ? scnGap(s) : 14;
  if (typeof skBusy === 'function' && skBusy()) return false;   // §F4-找：正在演翻到東西，演完才坐下吃
  if (Math.abs(h.y - (s.sy + 4)) > 6 || Math.abs((h.tx ?? h.x) - h.x) > 1 || Math.abs((h.ty ?? h.y) - h.y) > 1) return false;   // 檢查員：要站在那一層的路面上、沒在走，才坐下（不會在繩子上、半路生火）
  return !s.mobs.some(m => !m.kt && !m.fl && m.fi === L.fi && Math.abs(m.x - h.x) < g + 26); }
// 晚餐動畫在哪一段：light 生火 → roast 烤肉 → eat 吃 → stamp 踩熄（共 0.7 小時）
function otMealPh(h){ if (elOn('mis') || EL_DOWN) return null;   /* §C2-5：正在打精英怪，打完再吃 */ if (!h || h !== H() || !h.ot || !h.ot.m0 || h.ot.d !== dk() || h.ot.stop || h.act !== 'mission') return null; const e = hourOf() - h.ot.m0;
  return e < 0 ? null : e < .1 ? 'light' : e < .3 ? 'roast' : e < .6 ? 'eat' : e < .7 ? 'stamp' : null; }
function otStop(h, why){ if (!h.ot || h.ot.stop) return; h.ot.stop = 1; const o = h.mission, n = h.ot.n || 0, p = h.ot.p || 0, hr = hourOf();
  h.fat = Math.min(typeof FAT_MAX !== 'undefined' ? FAT_MAX : 12, (h.fat || 0) + .5);   // 加班一晚，累積疲勞多半點
  const L = [n ? `做完 ${n} 件委託` : '', p ? `喝了 ${p} 瓶體力藥水` : ''].filter(Boolean).join('、');
  ev(why === 'sick' ? 'bad' : 'good', '加班', `${h.name}${why === 'tired' ? '撐不住了，' : ''}加班到 ${clock24(hr)} 收工${L ? '，' + L : ''}`);
  if (why === 'sick') return;
  say(pickS(why === 'tired' ? ['……真的撐不住了，收工', '眼睛快睜不開了……今天到這裡'] : why === 'done' ? ['今晚的份做完了，回去睡覺', '收工！好睏……'] : why === 'off' ? ['好，今晚就到這裡', '不加班了？那我收工囉'] : ['兩點了……今天到這裡', '天快亮了，先回去睡']));
  if (h.act === 'mission' && o && mKind(o) === 'commute' && !o.stay && ((o.z >= 1 && OUTPOST[o.z]) || (typeof mcFar === 'function' && mcFar(h, o))) && typeof stayTick === 'function' && o.lv && !o.lv.done) { h.otPitch = 1; stayTick(h, 18); h.otPitch = 0; }   // 有獵人小屋的地方住小屋，不半夜走回村
}
// 做完一件：同一晚接著出下一件（sim.js qFits）
const otChain = (h, it, hr) => !!h && hr >= 12 && hr < OT_END - 1.5 && !!it && it.kind !== 'rest' && (otDays(h) ? otAble0({ act:'mission' }, it) : otDay(h, hr) && dayAble(h, it)) && !(typeof tmKind === 'function' && tmKind(it) === 'timed') /* 檢查員：限時的晚上才出發，02:00 一收工就算到期，不接 */ && heroMap(h) !== 'vil';
// ---------- 委託提早做完（方絢 12/24「13：00就打完一個委託，卻直接收工了？」「我有開加班」，看過順序表選「接下一件，沒有就打怪」） ----------　§夜-3a
// 今天還能不能繼續待在外面：受傷、累了、約好見面、家裡有事、帶著旅人、等你談退休的都直接回村
const outOk = h => !!h && !offline && h === H() && !(h.bedDays > 0) && !h.hw && h.hp >= .5 && h.sta >= 35 && !h.dlv && !h.dlv2 && !h.offMis && !(h.date && h.date.day === dk()) && h.capUrg !== dk() && !famGrief(h) && !retWait() && !(typeof sitOn === 'function' && sitOn(h)) && !(typeof dunHold === 'function' && dunHold());
// 下午可以接著出發的：村外的委託都行（採草藥、割稻也可以）；有人同行的、夜裡的、村子裡的不接；人在王都那頭，不趕回草原、森林
const dayAble = (h, it) => it.z >= 0 && !it.nite && !it.ug && !MSPOT[it.ag] && it.kind !== 'gate' && it.kind !== 'dun' && !(typeof withPerson === 'function' && withPerson(it)) && ['commute', 'trip'].includes(mKind(it)) && !(it.z < 2 && cbOpen() && cbFar(h)) && (isFight(it) || hourOf() < 14) /* 採草藥、割稻 17:30 一到就算完成，太晚去等於沒做就領錢 */;
// 開著加班、17:30 以前做完：不管幾點都接下一件（原本加班要等到 17:30 手上還有委託才開始，中午以後做完就回村）；謹慎型身體不好時不接，跟不肯加班一樣
const otDay = (h, hr) => hr < 17.5 && otWant(h) && outOk(h) && !(h.trait === 'careful' && ((h.health ?? 100) < 60 || (h.potLog || []).length >= 4));
// 做完牌子收掉後說的那句（main.js eveSay）：還要繼續做事，換掉「打完收工」「晚餐吃什麼」那些感想；過了 17:30 就不說（那時換說加班那句）
function earlySay(L){ S.evening = { day:dk(), hid:H().gen, lines:[pickS(L)], at:hourOf(), early:1 }; }
// 沒有下一件可以接、還不到 15:00：留在他現在站的那一區、那一層打怪到 17:30（照平常打怪收工）。你把「沒排程時」設成休息的，不多打
// 不叫 startHunt：那個會重新挑一層、把怪重排、重抽要走去哪，他會先爬去別層才回來
const EARLY_TO = 15;
// 人還在委託那一層（帶人送到大門、王都入口的，做完已經不在那裡，直接回村）
const earlyAt = (h, z, c) => { const [x0, y0, x1, y1] = ZONES[z].rect0; return !inVil(h) && !h.leg && h.x >= x0 - 10 && h.x <= x1 + 10 && h.y >= y0 + c * DH - 24 && h.y <= y1 + c * DH + 24; };
function earlyHunt(h, o, hr){ if (!o || !o.win || o.nite || !(o.z >= 0) || !zoneOpen(o.z) || MSPOT[o.ag] || o.boss || o.boss2 || o.defW || hr < 7 || (h.lateWake === dk() && hr < 9) || (h.dlyHang === dk() && hr < 11) /* 這幾種早上還沒到出門時間，改成打怪會被拉回村口 */ || hr >= EARLY_TO || h.act !== 'idle' || h.mission || !outOk(h) || !(S.plan > 0) || S.weather === 'storm' || (h.goal === 'health' && h.sta < 55) || (typeof t1On === 'function' && t1On()) || (typeof cnHold === 'function' && cnHold(h))) return false;
  const z = o.z, c = wqCell(o); if (c > cellOpen(z) || !earlyAt(h, z, c) || (typeof withPerson === 'function' && withPerson(o)) || danger(ratio(h, cellD(z, c))).i > 1) return false;
  if (h.gateGo != null) { S.gateCh = h.gateGo; h.gateGo = null; }   // 說好要去打守門的留到下次出門，這半天只打附近的怪
  h.act = 'hunt'; h.zone = z; h.cell = c; h.zonesSeen[z] = 1; cellMark(h, z, c); h.restStreak = 0; h.gateHome = null; h.gathering = false; h.gNext = 0; h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; h.huntGain = 0; h.huntKills = 0;
  h.earlyD = dk(); S.huntDay = { day:dk(), k0:h.kills || 0, z, e0:h.earnToday || 0 };   // 收工的牌子只寫多打的這一段
  if (!o.story) earlySay(['時間還早，我在附近再打一下', '還早嘛，順便多打幾隻再回去', '天還亮著，再打一會兒']); return true; }
// §夜-3 v23.07 排程頁「加班」開關：按了他說一句、記一行；加班中關掉＝今晚收工
function otSet(v){ v = v ? 1 : 0; if (otAllOn() === !!v) return; S.otAll = v; const h = H(), here = !offline && !S.agOut && h && !['dead', 'retired', 'left', 'gone', 'private', 'dying', 'visit'].includes(h.act) && !(typeof noReach === 'function' && noReach(h));   // 檢查員 8：他不在身邊、你出門了，不回話
  addMsg('me', v ? '委託打不完的話，就留下來加班吧' : '之後不用加班了，照常收工');   // 檢查員 9：跟旁邊的方針一樣，記成你說的話
  if (!v && h && h.ot && h.ot.d === dk() && !h.ot.stop) { otStop(h, 'off'); return; }
  if (here) say(v ? (otRash(h) ? pickS(['加班？好啊，多打幾件！', '藥水多帶幾瓶就好']) : pickS(['好，委託打不完我就留下來做', '知道了，打不完就晚點收工'])) : pickS(['好，照常收工', '知道了，不加班'])); }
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
