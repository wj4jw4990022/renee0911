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
// h.dlv = { k:'rescue'|'lost', mid, z, dest:'vil'|'cap', tr:[[x, y, 跳過來的]], x, y, left, mv, fa, ph:'walk'|'bye', bt, g }
// 草原、森林＝村子大門前；王都以後＝走回王都大街的入口（從荒地、海岸那頭進來的地方），他回家本來就會經過
const DLV_GAP = 16, DLV_BYE = 2600;
const dlvDestOf = z => z <= 1 ? 'vil' : 'cap';
function dlvXY(d){ return d.dest === 'vil' ? [ENTX() + 22, WY0 + 4] : [CAP.x1 - 46, WY0 + 4]; }
const dlvMid = o => o ? (o.id || 0) + '|' + o.n : '';
function dlvStart(h, k, x, y, z, extra){ h.dlv = Object.assign({ k, z, dest:dlvDestOf(z), tr:[[Math.round(x), Math.round(y), 0], [Math.round(h.x), Math.round(h.y), 0]], x, y, left:h.x < x, ph:'walk', mid:k === 'rescue' ? dlvMid(h.mission) : '' }, extra || {}); }
// 到了沒：在對的那一段路、走過大門前那一點
function dlvAt(h, d){ const [dx] = dlvXY(d); if (layY(h.y) !== 0) return false;
  if (d.dest === 'vil') return wGroup(h.x) === 'g' && h.x <= dx + 2;
  return wGroup(h.x) === 'c' && h.x <= dx + 2; }
// 他要往哪走（任務、打怪時用；回家的路上不改，回家本來就經過大門）
function dlvGoal(h){ const d = h.dlv; if (!d) return null; if (d.k === 'rescue' && d.mid !== dlvMid(h.mission)) return null;
  if (d.ph === 'bye') return [h.x, h.y]; return dlvXY(d); }
// 每一格畫面：記他走過的路，人沿著同一條路跟在後面 16 格（爬藤蔓、換區也照走；換區時淡出淡入）
function dlvTick(h, dt){ const d = h.dlv; if (!d) return; const now = performance.now();
  const bad = ['dead', 'dying', 'retired', 'left', 'gone', 'bed'].includes(h.act) || h.bedDays > 0 || heroHidden(h) || (d.k === 'rescue' && (h.act !== 'mission' || d.mid !== dlvMid(h.mission))) || (d.k === 'lost' && !['hunt', 'home'].includes(h.act));
  if (bad && d.ph !== 'bye') { dlvBye(h, d, now, 1); }
  if (d.ph === 'bye') { const t = now - d.bt;
    if (!bad) { h.tx = h.x; h.ty = h.y; }   // 他停下來看人走進大門
    const sp = 18 * Math.min(dt, .1); d.mv = t > 900; if (d.mv) { d.x -= sp; d.left = true; }   // 道謝完往大門（村子、王都都在左邊）走
    if (t >= DLV_BYE) dlvDone(h, d); return; }
  const t = d.tr, last = t[t.length - 1], jd = Math.hypot(h.x - last[0], h.y - last[1]);
  if (jd >= 1) t.push([h.x, h.y, jd > 40 ? 1 : 0]);
  // 從他的位置往回量 16 格（跳過去的那一段不算長度：他剛換區時人還在舊的地方往出口走，等他在新地方走出 16 格，人才淡入跟上來）
  let need = DLV_GAP, cx = h.x, cy = h.y, i = t.length - 1, px = d.x, py = d.y;
  for (; i > 0; i--) { const p = t[i], q = t[i - 1]; if (p[2]) { cx = q[0]; cy = q[1]; continue; }
    const L = Math.hypot(p[0] - q[0], p[1] - q[1]); if (L >= need) { const k = need / (L || 1); cx = p[0] + (q[0] - p[0]) * k; cy = p[1] + (q[1] - p[1]) * k; need = 0; break; } need -= L; cx = q[0]; cy = q[1]; }
  if (i > 1) t.splice(0, i - 1);
  if (need > 0 && t.length) { cx = d.x; cy = d.y; }   // 還不夠 16 格：人先站著
  if (Math.hypot(cx - px, cy - py) > 30) d.fa = now;   // 換區、換層的那一下：淡入
  d.mv = Math.hypot(cx - px, cy - py) > .15; if (Math.abs(cx - px) > .15) d.left = cx < px; d.x = cx; d.y = cy;
  if (dlvAt(h, d)) dlvBye(h, d, now, 0); }
function dlvBye(h, d, now, cut){ d.ph = 'bye'; d.bt = now; d.cut = cut; if (h.act === 'home' || h.act === 'hunt') d.go = [h.tx, h.ty]; d.left = h.x < d.x;
  if (offline) return;
  if (cut) say(pickS(['剩下的路，你自己小心走', '前面就是大路了，你先走']));
  else say(d.k === 'lost' ? pickS(['到了，從這裡回去就好', '這裡就是大門了，路上小心']) : pickS(['到了，你安全了', '平安送到了！', '回去讓家人放心吧'])); }
function dlvDone(h, d){ h.dlv = null; const z = d.z, Z = ZONES[z] || ZONES[0];
  if (d.k === 'lost') { const g = ri(100, 300) + z * 60; h.wallet += g; addFame(5); adj('mood', 6);
    ev('good', '救人', `${h.name}在${Z.n}找到迷路的旅人，帶他走到${d.dest === 'vil' ? '村子大門' : '王都'}，對方塞了 ${g} 金當謝禮`);
    if (h.act === 'hunt' && !d.cut) { if (hourOf() < 15.5 && typeof startHunt === 'function') startHunt(d.hz != null ? d.hz : z); else goHome(); }
    else if (d.go && h.act === 'home') { h.tx = d.go[0]; h.ty = d.go[1]; }
    return; }
  const o = h.mission; if (o && o.lv && dlvMid(o) === d.mid) o.lv.dlvDone = 1; }
// 救援：打贏之後開始帶人走（main.js escortHold 一直等到送到）
function dlvHold(h){ const o = h.mission, L = o && o.lv; if (!L || !L.done || !o.win || typeof scnType !== 'function' || scnType(o) !== 'rescue') return null;
  if (L.dlvDone) return false;
  if (!h.dlv || h.dlv.mid !== dlvMid(o)) { const v = SCN && !SCN.off && SCN.vic && SCN.key === dlvMid(o) ? SCN.vic : [h.x + (L.dir || 1) * 14, h.y - 4];
    dlvStart(h, 'rescue', v[0], v[1] + 4, o.z, { oy:-4 }); if (!offline) say(pickS(['走吧，我送你到大門', '跟緊我，我們回去', '別怕，我帶你出去'])); }
  return true; }
// 畫：跟在他後面的人（救援＝藍衣服村民、迷路＝褐色斗篷旅人）
function drawDlv(now, view){ const h = H(), d = h && h.dlv; if (!d || view !== 'wild') return;
  const key = d.k === 'lost' ? '#b07a4a|lost' : '#59a8ff|3', p = PXP[key] || (PXP[key] = d.k === 'lost' ? { seed:'px#b07a4a|lost', name:'', sex:'m', age:30, _cloth:'#b07a4a' } : { seed:'px#59a8ff|3', name:'', sex:'f', age:22, _cloth:'#59a8ff' });
  let a = d.fa ? Math.min(1, (now - d.fa) / 500) : 1; if (d.ph === 'bye') a = Math.min(a, 1 - Math.max(0, now - d.bt - 1700) / (DLV_BYE - 1700));
  if (a <= 0) return; const al = ctx.globalAlpha; ctx.globalAlpha = al * a; const x = Math.round(d.x), y = Math.round(d.y + (d.oy || 0));   // 救援的人原本畫在路面上 4 格（跟任務演出時一樣）
  try { drawSprite(ctx, p, x, y, false, now, { moving:!!d.mv && !S.paused, left:!!d.left, noEmo:true });
    if (d.ph === 'bye' && now - d.bt < 1300 && !d.cut) emoAt('開心', x, y - 18, now - d.bt);   // 道謝
    else if (d.ph === 'walk' && d.k === 'lost' && now - (d.t0 || 0) < 1600) emoAt('驚訝', x, y - 18, now - (d.t0 || 0)); } catch (e) {}
  ctx.globalAlpha = al; }

// ---------- 迷路的旅人：看到就走過去，帶他走到大門 ----------
function lostNear(h){ const l = S.mt && S.mt.lost; if (!l || h.act !== 'hunt' || h.dlv || (typeof ELX !== 'undefined' && ELX)) return null;
  return l.z === h.zone && layY(l.y) === layY(h.y) && Math.abs(l.x - h.x) < 110 ? l : null; }
// combat.js step2 呼叫：回 true＝這一下不打怪
function lostStep(h){ if (offline) return false; const d = h.dlv;
  if (d && d.k === 'lost') { h.target = null; h.fighting = false; const g = dlvGoal(h); if (g) { h.tx = g[0]; h.ty = g[1]; } return true; }
  if (h.target) return false; const l = lostNear(h); if (!l) return false;
  if (Math.abs(h.x - l.x) > 14 || Math.abs(h.y - l.y) > 6) { h.tx = l.x + (h.x < l.x ? -12 : 12); h.ty = l.y; h.fighting = false; return true; }
  S.mt.lost = null; dlvStart(h, 'lost', l.x, l.y, l.z, { hz:h.zone, t0:performance.now() }); h.dlv.left = h.x < l.x;
  say(pickS(['找到你了！我帶你出去', '別怕，跟著我走', '迷路了嗎？我送你到大門'])); return true; }

// ---------- 任務中看到寶箱也過去撿 ----------
// 同一區、同一層、離他 110 格內；附近 60 格沒有怪、魔王戰不去；寶箱怪照野外一樣當場打（elxTick 任務中也演）
function msnChest(h){ const o = h.mission, mt = S.mt; if (offline || !mt || !mt.chests || h.act !== 'mission' || !o || !o.lv || o.lv.done || h.dlv || (typeof ELX !== 'undefined' && ELX)) return null;
  const s = SCN; if (!s || s.off || s.t === 'boss' || mPhase(h) !== 'work' || layY(h.y) !== (o.cell || 0)) return null;
  const c = mt.chests.find(c => !c.open && c.z === o.z && (c.cell || 0) === (o.cell || 0) && Math.abs(c.x - h.x) < 110); if (!c) return null;
  const near = s.mobs.some(m => !m.kt && !m.fl && (Math.abs(m.x - h.x) < 60 || Math.abs(m.x - c.x) < 60)); return near ? null : c; }
// main.js 走位用：回寶箱的位置；走到了就開
function msnChestGoal(h){ if (typeof ELX !== 'undefined' && ELX && h.act === 'mission') return [h.x, h.y];   // 跟寶箱怪對打時站著
  const c = msnChest(h); if (!c) return null; if (Math.abs(h.x - c.x) > 8) return [c.x, monGY(c.z) + 4];
  chestOpen(h, c); return null; }
// combat.js mStep：走去撿寶箱、寶箱怪對打的時候不打任務的怪
const msnChestBusy = h => (typeof ELX !== 'undefined' && !!ELX) || !!msnChest(h);
