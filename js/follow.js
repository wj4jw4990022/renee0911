// §F4-人　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · follow.js：v22.05 有人同行的事做到完（開發者 12/15）
// 「救援、護送之類的，有關於『別人』存在的任務，不能中途跑回家休息，要做到完」
// 「救援人的任務，如果他是在地下層，應該要送他回野外的村莊入口或王都入口」
// 卡片：迷路的旅人選「帶到大門再回去打怪」；血快沒了選「硬撐到倒下」（不准撤退、你也不能叫他撤）
// 「寶箱就算在任務時，也會過去撿」
'use strict';
// ---------- 哪些任務有「別人」 ----------
// 護送（篷車、藥師、公主、使節）、救援（救出…、尋找孩子／遇難者）、守衛伐木工人
const withPerson = o => !!o && !o.boss && !o.boss2 && o.ag !== 'exam' && typeof scnType === 'function' && (['escort', 'rescue'].includes(scnType(o)) || /伐木工人/.test(o.n || ''));
const OT_SAY = { escort:['還沒送到，不能丟下不管', '天黑了也要送到！', '再撐一下，快到了'], rescue:['人還沒帶回去，我不能走', '天黑了也要把人帶回去', '再撐一下，有人在等我'], guard:['工人還在，我不能走', '他們還沒收工，我守到最後'] };
const otSay = o => pickS(OT_SAY[scnType(o)] || OT_SAY.guard);

// ---------- 帶人走到大門（救援救到的人、迷路的旅人） ----------
// h.dlv = { k:'rescue'|'lost', mid, z, dest:'vil'|'cap', tr:[[x, y, 跳過來的]], x, y, left, mv, ph:'walk'|'bye', bw, fw, ew, pet:'cow'|'sheep' }；pet＝找到的牛、羊（k 也是 'rescue'，規矩跟救到的人一樣，只有畫法不同，seekfx.js skFol）
// 計時（bw 道謝、fw 淡入、ew 驚訝泡泡）都是「時鐘有走才累加的秒數」，會跟著存檔，重新整理後照樣接著演（檢查員 12/15：不存 performance.now）
// 草原、森林＝村子大門前；王都以後＝走回王都大街的入口（從荒地、海岸那頭進來的地方），他回家本來就會經過
const DLV_GAP = 16, DLV_BYE = 2.6;
const dlvDestOf = z => z <= 1 ? 'vil' : 'cap';
function dlvXY(d){ return d.dest === 'vil' ? [ENTX() + 22, WY0 + 4] : [CAP.x1 - 46, capY(0)]; }
const dlvMid = o => o ? (o.id || 0) + '|' + o.n : '';
function dlvStart(h, k, x, y, z, extra){ h.dlv = Object.assign({ k, z, dest:dlvDestOf(z), tr:[[Math.round(x), Math.round(y), 0], [Math.round(h.x), Math.round(h.y), 0]], x, y, left:h.x < x, ph:'walk', ew:0, mid:k === 'rescue' ? dlvMid(h.mission) : '' }, extra || {}); }
// 到了沒：在對的那一段路、走過大門前那一點
function dlvAt(h, d){ const [dx] = dlvXY(d); if (inVil(h)) return true;   /* v22.06 檢查員：他已經回到村子（沒經過王都）就算送到，不一直跟著 */ if (layY(h.y) !== 0) return false;
  if (d.dest === 'vil') return wGroup(h.x) === 'g' && h.x <= dx + 2;
  return wGroup(h.x) === 'c' && h.x <= dx + 2; }
// 他要往哪走（任務、打怪時用；回家的路上不改，回家本來就經過大門）
function dlvGoal(h){ const d = h.dlv; if (!d) return null; if (d.k === 'rescue' && d.mid !== dlvMid(h.mission)) return null;
  if (d.ph === 'bye') return [h.x, h.y]; return dlvXY(d); }
// 記他走過的路，人沿著同一條路跟在後面 gap 格（爬藤蔓、換區也照走；換區時淡出淡入）
function folStep(h, d, gap){ const t = d.tr, last = t[t.length - 1], jd = Math.hypot(h.x - last[0], h.y - last[1]), px = d.x, py = d.y;
  if (jd >= 1) t.push([h.x, h.y, jd > 40 ? 1 : 0]);
  // 從他的位置往回量 gap 格（跳過去的那一段不算長度：他剛換區時人還在舊的地方往出口走，等他在新地方走出 gap 格，人才淡入跟上來）
  // §動-跟（方絢 12/28「被救援的人，走路腳步不會動」→「照建議」）：他到最後一個點之間還沒走滿 1 格的那一小段也算進去。原本只算記下來的點，他每格畫面走不到 1 格時，跟的人一格動、一格不動，走路的動作一直被打斷
  let need = gap, cx = h.x, cy = h.y, i = t.length - 1;
  if (jd < 1 && jd > 0) need -= jd;
  for (; i > 0; i--) { const p = t[i], q = t[i - 1]; if (p[2]) { cx = q[0]; cy = q[1]; continue; }
    const L = Math.hypot(p[0] - q[0], p[1] - q[1]); if (L >= need) { const k = need / (L || 1); cx = p[0] + (q[0] - p[0]) * k; cy = p[1] + (q[1] - p[1]) * k; need = 0; break; } need -= L; cx = q[0]; cy = q[1]; }
  if (i > 1) t.splice(0, i - 1);
  if (need > 0) { cx = d.x; cy = d.y; }   // 還不夠：人先站著
  if (Math.hypot(cx - px, cy - py) > 30) d.fw = 0;   // 換區、換層的那一下：淡入
  d.mv = Math.hypot(cx - px, cy - py) > .15; if (Math.abs(cx - px) > .15) d.left = cx < px; d.x = cx; d.y = cy; }
// 跟的距離變了（牛送走了、換他排前面）：慢慢補上來，不一格跳過去
const folGap = (d, g, sd) => d.gp = d.gp == null || d.gp < g ? g : Math.max(g, d.gp - 24 * sd);
const DEAD_ACT = ['dead', 'dying', 'retired', 'left', 'gone', 'bed'];
// 每一格畫面：救到的人跟在後面 16 格；任務途中撿到的迷路旅人（h.dlv2）跟在更後面
function dlvTick(h, dt){ dlv2Tick(h, dt); const d = h.dlv; if (!d) return;
  if (d.k === 'lost' && h.act === 'mission' && !h.dlv2 && d.ph !== 'bye') { h.dlv2 = d; h.dlv = null; return; }   // v22.06：帶著旅人又出任務：旅人跟著做完再一起送（已經在道謝的照樣演完）
  const run = !S.paused; let sd = run ? Math.min(dt, .1) : 0;
  ['fa', 'bt', 't0'].forEach(k => delete d[k]);   // 舊版存的 performance.now
  if (d.ew != null) d.ew += sd; if (d.fw != null) d.fw += sd;
  if (d.k === 'rescue' && h.act === 'mission' && h.actDays < 2) h.actDays = 2;   // 檢查員 12/15：送人途中換週不結案（送到才收）
  const bad = DEAD_ACT.includes(h.act) || (h.bedDays > 0 && !(d.k === 'rescue' && h.act === 'mission')) /* §演-7：著涼、累倒要「做完才躺」，帶人的路上照樣帶到大門 */ || heroHidden(h) || (d.k === 'rescue' && (h.act !== 'mission' || d.mid !== dlvMid(h.mission)));   // v22.06：旅人在任務收工後也照樣跟著走回去（idle、rest 不算放下）
  if (bad && d.ph !== 'bye') dlvBye(h, d, 1);
  if (d.ph === 'bye') { if (d.pet) sd /= Math.max(1, G_MUL / 2.5);   // 牽牛進大門：快轉最多快 2.5 倍，看得到農夫來牽
    d.bw = (d.bw || 0) + sd;
    if (!bad) { h.tx = h.x; h.ty = h.y; }   // 他停下來看人走進大門
    d.mv = run && d.bw > .9; if (d.mv) { d.x -= 18 * sd; d.left = true; }   // 道謝完往大門（村子、王都都在左邊）走
    if (d.bw >= (d.pet ? SK_BYE : DLV_BYE)) dlvDone(h, d); return; }
  folStep(h, d, d.pet ? SK_GAP : folGap(d, DLV_GAP, sd));
  if (dlvAt(h, d)) dlvBye(h, d, 0); }
function dlvBye(h, d, cut){ if (!cut && d.k === 'rescue') wqGate(h);   /* §演-7：走到大門才算成功 */ d.ph = 'bye'; d.bw = 0; d.cut = cut; if (h.act !== 'mission') d.go = [h.tx, h.ty]; d.left = h.x < d.x;   // v22.06：收工回家路上（idle、rest）道謝完也接著走回去
  if (offline || DEAD_ACT.includes(h.act) || (h.bedDays > 0 && h.act !== 'mission')) return;   // 他倒下、躺著時不講話
  if (d.pet) { if (!cut) skSay(['下次別再亂跑喔！', '下次別再亂跑喔！回去吃飽一點']); return; }
  if (cut) say(pickS(['剩下的路，你自己小心走', '前面就是大路了，你先走']));
  else if (d.dest === 'cap') say(pickS(['到王都了，這裡就安全了', '王都到了，路上小心', '平安送到王都了！']));
  else say(d.k === 'lost' ? pickS(['到了，從這裡回去就好', '這裡就是大門了，路上小心']) : pickS(['到了，你安全了', '平安送到了！', '回去讓家人放心吧'])); }
function dlvDone(h, d){ if (h.dlv === d) h.dlv = null; if (h.dlv2 === d) h.dlv2 = null; const z = d.z, Z = ZONES[z] || ZONES[0];
  if (d.k === 'lost') { const g = ri(100, 300) + z * 60; h.wallet += g; addFame(5); adj('mood', 6);
    ev('good', '救人', `${h.name}在${Z.n}找到迷路的旅人，${d.off ? '帶他走出去' : `帶他走到${d.dest === 'vil' ? '村子大門' : '王都'}`}，對方塞了 ${g} 金當謝禮`);
    if (h.act === 'hunt' && (d.cut || hourOf() >= 15.5)) goHome();   // 還早：照原本那區、那層繼續打（自己走回去，不重開一天的打怪，檢查員 12/15）
    else if (d.go && h.act !== 'mission' && h.act !== 'hunt') { h.tx = d.go[0]; h.ty = d.go[1]; }
    return; }
  const o = h.mission; if (o && o.lv && dlvMid(o) === d.mid) o.lv.dlvDone = 1; }
// 離線補算前（sim.js）：畫面看不到，帶路這段直接算完（救援算送到、旅人照樣給謝禮），不留到下次（檢查員 12/15：接回來時人憑空出現）
function dlvOff(h){ [h.dlv, h.dlv2].forEach(d => { if (d) { d.off = 1; d.cut = 1; dlvDone(h, d); } }); }
// 救援：打贏之後開始帶人走（main.js escortHold 一直等到送到）
function dlvHold(h){ const o = h.mission, L = o && o.lv; if (!L || !L.done || !o.win || typeof scnType !== 'function' || (scnType(o) !== 'rescue' && !skPet(o))) return null;
  if (L.dlvDone) return false;
  if (L.w && (!h.dlv || h.dlv.mid !== dlvMid(o))) { L.dlvDone = 1; return false; }   // §演-7：找到人就開始帶了，到大門才算成功；這裡沒有人跟著＝離線算完的
  if (!h.dlv && routeOf(h.x) !== o.z) { L.dlvDone = 1; return false; }   // 保險：他人已經不在那一區（舊存檔），不從別處生出人
  if (skPet(o) && (!h.dlv || h.dlv.mid !== dlvMid(o))) {   // §F4-找：牛、羊從牠站的那一處開始跟著走
    if (offline || !L.got) { L.dlvDone = 1; return false; }   // 離線算完的：直接算完成，不補演
    const p = L.sp[L.hit] || { x:h.x + 25 }, K = skOf(o), lf = h.x < p.x; dlvStart(h, 'rescue', p.x + (lf ? 6 : -6), skY(SCN || { dy:0 }) - 2, o.z, { pet:K.k, left:lf });
    say(pickS(['走吧，帶你回家', '乖，跟我回村子'])); return true; }
  if (!h.dlv || h.dlv.mid !== dlvMid(o)) { const v = SCN && !SCN.off && SCN.vic && SCN.key === dlvMid(o) ? SCN.vic : [h.x + (L.dir || 1) * 14, h.y - 4];
    dlvStart(h, 'rescue', v[0], v[1] + 4, o.z, { oy:-4 }); if (!offline) say(pickS(['走吧，我送你到大門', '跟緊我，我們回去', '別怕，我帶你出去'])); }
  return true; }
// 畫：跟在他後面的人（救援＝藍衣服村民、迷路＝褐色斗篷旅人）
function drawDlv(now, view){ const h = H(); if (!h || view !== 'wild') return; [h.dlv2, h.dlv, wqWait(h)].forEach(d => { if (d) drawFol(d, now); }); }
function drawFol(d, now){ if (d.pet) { skFol(d, now); return; }
  const key = d.k === 'lost' ? '#b07a4a|lost' : '#59a8ff|3', p = PXP[key] || (PXP[key] = d.k === 'lost' ? { seed:'px#b07a4a|lost', name:'', sex:'m', age:30, _cloth:'#b07a4a' } : { seed:'px#59a8ff|3', name:'', sex:'f', age:22, _cloth:'#59a8ff' });
  let a = d.fw != null ? Math.min(1, d.fw / .5) : 1; if (d.ph === 'bye') a = Math.min(a, 1 - Math.max(0, (d.bw || 0) - 1.7) / (DLV_BYE - 1.7));
  if (a <= 0) return; const al = ctx.globalAlpha; ctx.globalAlpha = al * a; const x = Math.round(d.x), y = Math.round(d.y + (d.oy || 0)), sx = d.x - x, sy = d.y + (d.oy || 0) - y; ctx.translate(sx, sy);   /* §K-順-2：跟勇者一樣走得滑 */   // 救援的人原本畫在路面上 4 格（跟任務演出時一樣）
  try { drawSprite(ctx, p, x, y, false, now, { moving:!!d.mv && !S.paused, left:!!d.left, noEmo:true });
    if (d.ph === 'bye' && (d.bw || 0) < 1.3 && !d.cut) emoAt('開心', x, y - 18, (d.bw || 0) * 1000);   // 道謝
    else if (d.ph === 'walk' && d.k === 'lost' && (d.ew || 0) < 1.6) emoAt('驚訝', x, y - 18, (d.ew || 0) * 1000); } catch (e) {}
  ctx.translate(-sx, -sy); ctx.globalAlpha = al; }

// ---------- 迷路的旅人：看到就走過去，帶他走到大門 ----------
function lostNear(h){ const l = S.mt && S.mt.lost; if (!l || h.act !== 'hunt' || h.dlv || elHold()) return null;
  return l.z === h.zone && layY(l.y) === layY(h.y) && Math.abs(l.x - h.x) < 110 ? l : null; }
// combat.js step2 呼叫：回 true＝這一下不打怪
function lostStep(h){ if (offline) return false; const d = h.dlv;
  if (d && d.k === 'lost') { if (h.target && h.target.amb) return false; /* 路上被偷襲：先打（ambush 照舊） */ h.target = null; h.fighting = false; const g = dlvGoal(h); if (g) { h.tx = g[0]; h.ty = g[1]; } return true; }
  if (h.target) return false; const l = lostNear(h); if (!l) return false;
  if (Math.abs(h.x - l.x) > 14 || Math.abs(h.y - l.y) > 6) { h.tx = l.x + (h.x < l.x ? -12 : 12); h.ty = l.y; h.fighting = false; return true; }
  S.mt.lost = null; S.lostW = dk(); /* 半年從碰到那天重算 */ dlvStart(h, 'lost', l.x, l.y, l.z, { hz:h.zone }); h.dlv.left = h.x < l.x;
  say(pickS(['找到你了！我帶你出去', '別怕，跟著我走', '迷路了嗎？我送你到大門'])); return true; }

// ---------- 任務中看到寶箱也過去撿 ----------
// 同一區、同一層、離他 110 格內；附近 60 格沒有怪（有人跟著的任務要整層都沒怪）、魔王戰不去；寶箱怪照野外一樣當場打（map.js mimicMeet），任務中打輸只掉血不受傷
function msnChest(h){ const o = h.mission, mt = S.mt; if (offline || skBusy() || qStand(h) || !mt || !mt.chests || h.act !== 'mission' || !o || !o.lv || o.lv.done || h.dlv || elHold()) return null;
  const s = SCN; if (!s || s.off || s.t === 'boss' || mPhase(h) !== 'work' || layY(h.y) !== (o.cell || 0)) return null;
  const now = performance.now(), popD = c => { const p = CHEST_POP.get(c); return p != null && now < p + 600; };   // 還在彈出來：先不走過去
  if (o.lv.endWait) return now < (o.lv.dieEnd || 0) && o.lv.dieEnd - now < 10000 ? null : mt.chests.find(c => c.mis && !popD(c) && c.z === o.z && (c.cell || 0) === (o.cell || 0) && Math.abs(c.x - h.x) < 240) || null;   // §F4-箱：都打完了，只撿這件掉的，旁邊站著別種的怪也不管（不去碰別的箱子，免得又打起寶箱怪）
  const c = mt.chests.find(c => !c.open && !popD(c) && c.z === o.z && (c.cell || 0) === (o.cell || 0) && Math.abs(c.x - h.x) < 110); if (!c) return null;
  const wp = withPerson(o), near = s.mobs.some(m => !m.kt && !m.fl && ((wp && !o.lv.w /* §演-7：路上一直有怪，附近沒有就好 */) || Math.abs(m.x - h.x) < 60 || Math.abs(m.x - c.x) < 60)); return near ? null : c; }   // 有人跟著的任務：整層都沒怪才去（不丟下篷車、被救的人）
// main.js 走位用：回寶箱的位置；走到了就開
function msnChestGoal(h){ if (elHold() && h.act === 'mission') return [h.x, h.y];   // 跟寶箱怪、精英怪對打時站著
  { const g = qDoGoal(h); if (g) return g; }   // §F1-3-順：舉起剛撿到的東西、順手做路邊那幾處
  const c = msnChest(h); if (!c) return null; if (Math.abs(h.x - c.x) > 8) return [c.x, monGY(c.z) + 4];
  chestOpen(h, c); return null; }
// combat.js mStep：走去撿寶箱、寶箱怪對打的時候不打任務的怪
const msnChestBusy = h => qStand(h) || !!qNear(h) || skBusy() /* §F4-找：正在演翻到的那一下 */ || elHold() || !!msnChest(h) || (typeof lostMsn === 'function' && !!lostMsn(h));   // v22.06：走去帶旅人時也先不打

// ---------- v22.06（開發者 12/15「迷路的人就算在任務中也要觸發」，卡片選「旅人跟著，做完任務一起送」） ----------
// 任務途中（含護送、救援、送人回去的路上）碰到迷路的旅人：同一區同一層、110 格內、附近 60 格沒有怪就走過去；
// 旅人跟在他後面（有被救的人時排在後面），他照樣做任務，收工回家順路送到大門（村子大門／王都），道謝給謝禮
function lostMsn(h){ const l = S.mt && S.mt.lost, o = h.mission; if (offline || skBusy() || !l || h.act !== 'mission' || !o || h.dlv2 || (h.dlv && (h.dlv.k === 'lost' || h.dlv.ph === 'bye')) || heroHidden(h) || elHold()) return null;
  if (mPhase(h) !== 'work' || routeOf(h.x) !== l.z || layY(l.y) !== layY(h.y) || Math.abs(l.x - h.x) >= 110) return null;
  const s = SCN, wp = withPerson(o); if (s && !s.off && s.mobs.some(m => !m.kt && !m.fl && Math.abs(m.y - (h.y - 4)) < 14 && ((wp && !wqOn(o)) || Math.abs(m.x - h.x) < 60 || Math.abs(m.x - l.x) < 60))) return null;   // 正在打、旅人旁邊有怪：先打完；有人跟著的任務要整層沒怪才去（不丟下篷車）
  return l; }
function lostMsnGoal(h){ const l = lostMsn(h); if (!l) return null;
  if (Math.abs(h.x - l.x) > 14 || Math.abs(h.y - l.y) > 6) return [l.x + (h.x < l.x ? -12 : 12), l.y];
  S.mt.lost = null; S.lostW = dk(); h.dlv2 = { k:'lost', z:l.z, dest:dlvDestOf(l.z), tr:[[Math.round(l.x), Math.round(l.y), 0], [Math.round(h.x), Math.round(h.y), 0]], x:l.x, y:l.y, left:h.x < l.x, ph:'walk', ew:0 };
  say(pickS(['迷路了嗎？先跟著我，做完事一起回去', '別怕，跟緊我，等我做完就送你出去', '找到你了！我還有工作，你跟在後面'])); return null; }
// 任務中他往哪走：送人道謝時站著 → 去帶旅人 → 送救到的人 → 撿寶箱
function msnGoal(h){ const d = h.dlv; if (d && d.ph === 'bye') return dlvGoal(h); if (elHold()) return [h.x, h.y]; { const p = wqWait(h); if (p && p.go) return [p.x - 14, p.y]; } return wqLeadGoal(h) /* §演-7：帶人回去的路上，擋路的怪先打 */ || lostMsnGoal(h) || dlvGoal(h) || msnChestGoal(h); }
// 旅人跟著：他在帳篷、小屋裡時旅人原地等；任務做完（或送完救到的人）就換成一般的帶路（h.dlv），回家路上到大門道謝
function dlv2Tick(h, dt){ const d = h.dlv2; if (!d) return; const run = !S.paused, sd = run ? Math.min(dt, .1) : 0;
  if (d.ew != null) d.ew += sd; if (d.fw != null) d.fw += sd;
  if ((DEAD_ACT.includes(h.act) || h.bedDays > 0) && !h.dlv) { h.dlv = d; h.dlv2 = null; return; }   // 他倒下：交給 dlvTick，旅人道別自己走（謝禮照給）
  if (DEAD_ACT.includes(h.act) || h.bedDays > 0) { d.cut = 1; dlvDone(h, d); return; }
  if (!h.dlv && (h.act !== 'mission' || dlvAt(h, d))) { h.dlv = d; h.dlv2 = null; return; }   // 收工了、或任務途中（例如每天收工回村）走到大門：開始送
  if (heroHidden(h)) { d.mv = false; return; }
  folStep(h, d, folGap(d, h.dlv ? (h.dlv.pet ? 64 : 44) : 30, sd)); }   // 離他遠一點，打怪時不會跟著衝到前面
