// §B7-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · kin.js：家人的好處（方絢 12/22 規劃「家人的好處」）
//   夫妻感情 → 血量 +5%／+10%／+15%；太久沒回家往下掉；另一半過世留一半；孩子 → 體力上限 +5%；團聚（從王都回村走進家門、跟伴侶約會後一起走回家 gohome.js）→ 下週開始、三週，攻擊 +10%（沒結婚的找最好的朋友，+5%，只有當週）
//   每次有變動，都在他頭上跳數字；怪物、對手的強度照沒有這些好處時算（powerS）
'use strict';
// h.fhp：夫妻給的血量 %（null＝還沒開始）；h.fhpW：另一半過世後留著的 { v, n }；h.kidSta：孩子的體力上限已經加上；h.reun：團聚 { v, f:從哪一週開始（舊存檔沒有＝已經開始）, t:哪一週為止, m:跟哪位伴侶 }；h.kinQ：等著跳的數字 [[字, 小字, 掉]]
const kinMate = h => h && h.married && h.partner != null ? npc(h.partner) : null;
const kinWant = h => { const n = kinMate(h); return !n ? 0 : n.aff >= 100 ? 15 : n.aff >= 80 ? 10 : 5; };
const kinHp = h => KIN_OFF || !h ? 0 : h.fhpW ? h.fhpW.v : h.fhp || 0;
const kinAtk = h => !KIN_OFF && h && h.reun && h.reun.t >= dk() && !(h.reun.f > dk()) ? h.reun.v : 0;
const kinNext = h => h && h.reun && h.reun.f > dk() ? h.reun.v : 0;   // 已經拿到、下週才開始
// §B7-8-1 團聚（方絢 1/1）：下週開始、三週；加成還在時又團聚＝重新算三週，不相加，正在生效的不中斷
const KIN_RW = 3;
function kinReun(h, v, m){ const r = h.reun, on = r && r.t >= dk() && !(r.f > dk()) && r.v >= v; h.reun = { v, f:on ? dk() : dk() + 1, t:dk() + KIN_RW }; if (m != null) h.reun.m = m; }
const staMax = h => 100 + (h && h.kidSta && h.child ? 5 : 0);
// KIN_OFF、safeZoneS、powerS 放在 combat.js：開新遊戲時 main.js 就要用，那時這個檔還沒載入
{ const s0 = hStats; hStats = function(h){ const s = s0.apply(this, arguments), a = kinHp(h), b = kinAtk(h); if (a) s.hp *= 1 + a / 100; if (b) s.atk *= 1 + b / 100; return s; }; }
const kinPop = (h, t, sub, dn) => { if (!offline) (h.kinQ = h.kinQ || []).push([t, sub || '', dn ? 1 : 0]); };
const kinPct = v => (Math.round(v * 10) / 10) + '%';

// ---------- 每週看一次：感情往上一格、太久沒回家往下一格 ----------
{ const d0 = dayEnd; dayEnd = function(){ const r = d0.apply(this, arguments); try { const h = H(); if (h && h.fhp != null && kinMate(h)) { const ms = !offline && h.capMiss && cbFar(h), w = ms ? 5 : kinWant(h), v = h.fhp; if (ms) h.kinLow = 1; if (v !== w) { h.fhp = v < w ? Math.min(w, v + 5) : Math.max(w, v - 5); if (h.fhp > v) { kinPop(h, `血量 +${kinPct(h.fhp)}`, h.kinLow ? '常回家了' : '感情變好了'); if (h.fhp >= w) h.kinLow = 0; } else kinPop(h, `血量剩 +${kinPct(h.fhp)}`, ms ? '想家' : '感情變淡了', 1); } } } catch (e) { console.error(e); } return r; }; }
// ---------- 結婚、孩子出生、過世、離婚：等那一段演完才加、才跳 ----------
const kinWait = ks => !!(typeof LFE !== 'undefined' && LFE) || (S.lfeQ || []).some(x => ks.includes(x.k));
function kinTick(){ if (!S || offline) return; const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const n = kinMate(h), wd = famWid(h);
  if (n && n.alive) { if (h.fhp == null && !kinWait(['propose', 'wed', 'feast'])) { h.fhp = 5; h.fhpW = null; kinPop(h, '血量 +5%', '有人在家等他'); } }
  else if (wd && wd.wed) { if (!h.fhpW && !kinWait(['grave'])) { h.fhpW = { v:(h.fhp || 5) / 2, n:wd.n }; h.fhp = null; kinPop(h, `血量 +${kinPct(h.fhpW.v)}`, `帶著${wd.n || '另一半'}的份活下去`); } }
  else if (h.fhp != null && !h.married) { const v = h.fhp; h.fhp = null; kinPop(h, `血量 −${kinPct(v)}`, '分開了', 1); }
  if (h.reun && h.reun.m != null && !(n && n.alive && n.id === h.reun.m)) h.reun = null;   // 伴侶過世、分開了：團聚的加成收掉
  if (h.child && !h.kidSta && !h.capBaby && !kinWait(['born'])) { h.kidSta = 1; kinPop(h, '體力上限 +5%', S.day - (h.child.born ?? S.day) <= 1 ? '當爸媽了' : '孩子在等他'); } }
setInterval(() => { try { kinTick(); } catch (e) { console.error(e); } }, 700);

// ---------- 頭上跳的數字 ----------
let KINP = null;
const kinSee = h => !offline && !heroHidden(h) && !(typeof pipIn === 'function' && pipIn()) && !CBS && !ROADV && !V.look && !(LFE && LFE.k !== 'reun') && !S.q && !popBusy() && !uiBusy() && !h.fighting && !isAsleep();
function kinNum(x, y, P, t){ const k = clamp(t / 3200, 0, 1); ctx.save(); ctx.globalAlpha = Math.min(1, t / 200, (1 - k) * 5); const yy = Math.round(y - 14 * Math.min(1, t / 500) - 6 * k); const T = (s, y1, px, col) => { ctx.font = px + 'px Cubic11, sans-serif'; const x1 = Math.round(x - ctx.measureText(s).width / 2); ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = AK_OL; ctx.strokeText(s, x1, y1); ctx.fillStyle = col; ctx.fillText(s, x1, y1); };
  T(P[0], yy, 12, P[2] ? '#ff9a8a' : '#a8f07a'); if (P[1]) T(P[1], yy + 10, 7, '#fff6e8'); ctx.restore(); }
function kinDraw(now){ const h = H(); if (!h || offline) return; const L = h.kinQ;
  if (!KINP) { if (!L || !L.length || LFE || !kinSee(h) || typeof CKB !== 'undefined' && CKB.fight(h) /* 跟伴侶吵架中：和好以後再跳 */) return; KINP = { P:L.shift(), c:0, lt:now }; }
  KINP.c += Math.min(100, now - KINP.lt); KINP.lt = now; if (KINP.c > 3200) { KINP = null; return; }
  const vil = heroMapRaw(h) === 'vil' && V.x != null, [x, y] = vil ? villagePos(h) : [h.x, h.y]; kinNum(x, y - 34, KINP.P, KINP.c); }
{ const f0 = drawVilFront; drawVilFront = function(now){ const r = f0.apply(this, arguments); try { kinDraw(now); } catch (e) { KINP = null; console.error(e); } return r; }; }

// ---------- 從王都回到村子：走進家門團聚 ----------
const kinPal = h => S.npcs.filter(n => n.alive && !n.gone && !n.dark && !['rival', 'rival2', 'fan2', 'pupil'].includes(n.role) && !((n.sick || 0) > dk())).sort((a, b) => (b.id === h.partner) - (a.id === h.partner) || b.aff - a.aff)[0] || null;
function kinHome(h){ if (offline || h.capUrg === dk() || h.capBaby || famGrief(h) || h.bedDays > 0) return;   // 急信、孩子要出生、家裡剛出事：不演開心的
  const m = kinMate(h), up = m && m.alive && !((m.sick || 0) > dk()), kid = h.child && kidHere(h), p = up ? m : kid || (m && m.alive) ? null : kinPal(h); if (!p && !kid) return;   // 另一半生病：孩子來迎接；沒有孩子就不演
  S.lfeQ = (S.lfeQ || []).filter(x => x.k !== 'reun'); lfeAdd('reun', { id:p ? p.id : null, fam:up || kid ? 1 : 0 }); }
LFE_TTL.reun = 1;   // 當週沒演到，下週他在村裡時再演；加成從演的那一刻開始算
{ const s0 = staTick; staTick = function(h, hr){ try { if (!offline && h === H() && S.cb && (h.capN || 0) > 0 && !cbFar(h) && h.x <= GX + 2 && h.act !== 'post') { if (h.kinH !== dk()) { h.kinH = dk(); kinHome(h); } } } catch (e) { console.error(e); } return s0.apply(this, arguments); }; }
LFED.reun = { x:it => it.fam ? (homeSync(H()), VD.home) : youth(H()) ? VD.stage : VD.tavern, t:0, dur:() => 8600, leg:L => L.it.fam ? '回到家，家人在門口等他' : `回村，跟${L.P ? L.P.name : '朋友'}聚一聚`,
  start:L => { const h = H(), f = L.it.fam; if (f) kinReun(h, 10, L.P ? L.P.id : null); else if (!(h.reun && h.reun.v > 5 && h.reun.t >= dk())) h.reun = { v:5, t:hourOf() < 12 ? dk() : dk() + 1 }; L.yo = youth(h) || (L.P && L.P.age < 20); L.t = (f ? VT.home : youth(h) ? VT.stage : VT.tavern) || 0; L.Y = V_WALK + VOFF[L.t]; L.kid = f && h.child && kidHere(h) ? kidP(h.child) : null; L.endX = L.X + 6; L.endT = L.t; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, w = lfeW(el, 300, 3000, X + 84, X + 18), f = L.it.fam, wave = el < 3000 ? cbHop(now, 0) * 2 : 0;
    ctx.save(); ctx.globalAlpha = lfeFade(el, 0, 300); if (P) lfeSp(P, X - 16, Y - wave, now, { expr:'happy' }); if (L.kid) { const k = lfeW(el, 1600, 2800, X - 34, P ? X + 1 : X - 4); lfeSp(L.kid, k.x, Y - (el < 1600 ? cbHop(now, 1) * 2 : 0), now, { moving:k.mv, expr:'happy' }); }
    const pk = h.capN || el < 3000; clwNoBack(() => lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:'happy' }), pk); if (pk) cbPack(w.x, Y - (w.mv ? cbHop(now, 0) : 0), true); ctx.restore();
    if (lfeIn(el, 500, 2800)) lfeSay(X - 14, Y - 44, f ? '你回來了！' : '好久不見！'); if (lfeIn(el, 2900, 5000)) lfeSay(X + 18, Y - 44, f ? SIX('我回來了。讓你們久等了。', '我回來了啦！……看什麼看。', '我回來啦！！好香！！有飯嗎！！', '……我回來了。先坐一下。', '我、我回來了……', '我回來了！有沒有人要抱抱！') : L.yo ? SIX('走吧。邊吃邊說。', '走啦，我請你。……就這一次喔。', '走！！吃東西去！！', '……找個有椅子的地方吧。', '那、那個……要不要一起吃東西？', '走，去吃甜的！') : SIX('走吧，喝一杯。慢慢說。', '走啦，喝一杯。我才沒有想你。', '走！！今天不醉不歸！！', '……走，喝一杯。坐著喝。', '那、那個……喝一杯，好嗎？', '走，喝一杯！你先說，我先笑！'), H());
    if (el >= 3000) lfeHearts(X + 2, Y - 26, el, now, f ? 3 : 1); if (el >= 5000) kinNum(X + 2, Y - 40, [`攻擊 +${f ? 10 : 5}%`, f ? '下週開始・三週' : '這一週', 0], (el - 5000) * .9); } };
{ const o0 = lfeOk; lfeOk = function(it, h){ if (it.k === 'reun' && it.id != null) { const n = npc(it.id); if (!n || !n.alive || famGrief(h)) return false; } return o0.apply(this, arguments); }; }

// ---------- 狀態頁 ----------
{ const c0 = chipsOf; chipsOf = function(h){ const c = c0.apply(this, arguments); if (kinAtk(h)) c.unshift(['g', `團聚・攻擊 +${kinAtk(h)}%`]); else if (kinNext(h)) c.unshift(['g', `團聚・下週起攻擊 +${kinNext(h)}%`]); return c; }; }
const kinLine = h => { const L = []; if (kinHp(h)) L.push(`血量 +${kinPct(kinHp(h))}`); if (staMax(h) > 100) L.push('體力上限 +5%'); return L.join('・'); };   // 勇者卡「人際」家人那一行
{ const c0 = catchUp; catchUp = function(){ const d = dk(), r = c0.apply(this, arguments); try { if (dk() !== d && H()) H().kinQ = []; } catch (e) {} return r; }; }   // 離線過了幾週：之前排著的數字不補跳
