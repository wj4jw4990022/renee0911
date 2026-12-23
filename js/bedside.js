// §D4-2d　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · bedside.js：他受傷、生病躺在村裡，你放下委託去陪他（方絢 12/24「受重傷 經紀人還一直看委託 很沒人情味」，順序表選「照做，跑業務不打斷」）
//   重傷：你跑去村口等 → 擔架擡他，你跟在後面 → 一起進門 → 你在床邊坐下說一句 → 他才說躺好以後那句 → 第一晚守著不回去
//   輕傷、生病、累倒：他躺好了，你從事務所走過去；晚上 10 點走回去睡、早上 7 點再來。出院那天一早就來接他
//   在王都分部養傷是 both.js（原本就守在床邊），這裡不管
'use strict';
// st：off 不在他那邊／walk 走過去／wait 在村口或門口等／with 跟在他後面／in 坐在床邊；boot＝剛打開遊戲、離線剛回來（人已經在他旁邊，不從事務所重走）
// 只記在這次開著的頁面裡，不存檔。存檔的只有 h.bsSaid（這次躺床你說過第一句了）
const BS = { st:'boot', x:0, y:0, left:false, mv:false, P:null, d0:0, g:'', from:null, hs:0, TR:[], lt:0, t0:0, say:null, mp:null, snap:0, k:0, vp:null, vk:0, care:0, call:-1e9, offLog:0, esc:0 };
const bsOn = () => !!S && !offline && BS.st !== 'boot' && BS.st !== 'off';
const bsHeavy = h => h.lastHurtK === 'heavy' && h.hurtEnd != null && dk() <= h.hurtEnd;   // 這次躺床是因為重傷
const bsFresh = h => bsHeavy(h) && h.hurtWk === dk();   // 受重傷的第一天（到隔天早上 6 點）：守夜
const BS_LFE = ['plague', 'cdoc', 'crehab', 'cquit', 'cpick', 'elder', 'f9news'];   // 這幾段演出裡自己會畫你
const bsBusyMe = () => (typeof LFE !== 'undefined' && LFE && (LFE_ME[LFE.k] || BS_LFE.includes(LFE.k))) || (typeof TRIP !== 'undefined' && TRIP && TRIP.me) || cbMe();   // 你人在別的演出裡、或住在王都
// 這時候你該在哪：'gate' 村口、'clinic'／'home' 他躺的地方；不用去就 null（不看你有沒有出門跑業務）
function bsGoal(h){ if (!h || h.act !== 'bed' || h.capBed || S.needPick || bsBusyMe() || performance.now() - BS.call < 2500 /* 事務所有事，你先回去一趟 */) return null; const raw = heroMapRaw(h), pl = bedPlace(h), H0 = hourOf();
  if (h.hw && raw !== 'vil' || vMeet()) return bsHeavy(h) ? 'gate' : null; if (raw !== 'vil') return null;
  if (!bsHeavy(h) && !bsOn() && BS.st !== 'boot' && !BS.care && V.inside !== pl) return null;   // 輕傷、生病：等他躺好你才走過去
  if (bsFresh(h)) return pl;
  if (H0 >= 22) return H0 >= 28.6 && !(h.bedDays > 0) ? pl : null;   // 明天就出院：一早來接他
  if (H0 < 7 && !bsOn()) return null;   // 早上 7 點才來；昨晚守著的就繼續坐著
  return pl; }
// 事務所有事要你在場（前代來坐坐、號外、收稅官）：你從床邊走回事務所，等你到了才開演，演完再走回來。要一直叫；回傳 true＝你已經不在他那邊了
function bsBack(){ const now = performance.now(), h = H(); if (BS.st === 'in' && h && h.bsSaid || now - BS.call < 2500) BS.call = now; return !meAway(); }
const bsNeed = h => S.agOut ? null : bsGoal(h);
// 你從哪裡出發：跑業務回來的路上、正走回事務所的半路、陪他走到一半的地方；都沒有就是事務所門口
function bsStart(){ BS.esc = 0; const F = BS.from; BS.from = null; const M = ME_HM && !ME_HM.out ? ME_HM : null, W = WM.P ? WM : null, A = F || M || W || (ME_F && !ME_F.out ? ME_F : null); BS.hs = F ? F.hs : M && M.hs ? 1 : 0;
  ME_HM = null; ME_LK = null; ME_F = null; ME_TR.length = 0; WM.P = null; BS.x = A ? A.x : VD.office; BS.y = A ? A.y : V_WALK; BS.TR.length = 0; BS.born = performance.now() - (A ? 1e3 : 0); }
function bsWalkTo(g){ BS.g = g; BS.st = 'walk'; BS.d0 = bzNow(); const gate = g === 'gate'; BS.P = [{ x:BS.x, y:BS.y }, ...meetFrom({ x:BS.x, y:BS.y }, gate ? VD.gate + 22 : VD[g], gate ? 0 : VT[g] || 0)]; }
// 走到哪了：跟你走回事務所同一個速度，照遊戲時間算（開快速、切到別的畫面也照樣往前走）；到了回傳 true
function bsStep(){ let s = Math.max(0, (bzNow() - BS.d0) * 24 * AGW_VIL * agSpdMul() * (BS.hs && !ME_HM ? 1.5 : 1)); const P = BS.P;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b.x - a.x, b.y - a.y); if (Math.abs(b.x - a.x) > .3) BS.left = b.x < a.x;
    if (s <= l) { const k = l ? s / l : 1; BS.x = a.x + (b.x - a.x) * k; BS.y = a.y + (b.y - a.y) * k; return false; } s -= l; }
  const e = P[P.length - 1]; BS.x = e.x; BS.y = e.y; return true; }
// 跟在他後面：走他走過的路（階梯也是），擔架長，離遠一點
function bsFollow(h, now){ if (V.x == null) { BS.mv = false; return; } const [hx, hy] = villagePos(h), T = BS.TR, L = T[T.length - 1], gap = vCarry() ? 34 : 17, dt = Math.min(.1, Math.max(0, (now - BS.lt) / 1000));
  if (vMeet()) { BS.mv = false; BS.left = BS.x > hx; return; }   // 擔架還沒到：站在他旁邊等
  if (!L || Math.hypot(hx - L.x, hy - L.y) > .8) T.push({ x:hx, y:hy }); while (T.length > 400) T.shift();
  let d = 0, q = null; for (let i = T.length - 1; i > 0 && !q; i--) { d += Math.hypot(T[i].x - T[i - 1].x, T[i].y - T[i - 1].y); if (d >= gap) q = T[i - 1]; }
  if (!q) { BS.mv = false; BS.left = BS.x > hx; return; }
  const dx = q.x - BS.x, dy = q.y - BS.y, r = Math.hypot(dx, dy), st = Math.min(r, V_SPD * 1.25 * Math.max(0, G_MUL || 0) * dt); if (r > .01) { BS.x += dx / r * st; BS.y += dy / r * st; } if (Math.abs(dx) > .3) BS.left = dx < 0; BS.mv = st > .05; }
// 不用陪了（他好了、晚上 10 點）：從門口或走到的地方走回事務所
function bsLeave(now){ const was = BS.st, h = H(); BS.st = 'off'; BS.esc = 0; BS.say = null; if (was === 'off' || was === 'boot' || !h || offline || S.agOut || bsBusyMe() || h.capBed) return; const inn = was === 'in';
  if (inn) { BS.x = VD[BS.g] ?? VD.office; BS.y = V_WALK + VOFF[VT[BS.g] || 0]; } meHomeGo(BS.x, BS.y, now, inn); if (BS.hs && agHs()) ME_HM.hs = 1; BS.hs = 0; }
function bsTick(now){ const h = S && H(); if (!S || !h || offline) { BS.st = 'boot'; BS.say = null; BS.k = 0; return; }
  { const g = now - (BS.kt || now); if (!(G_MUL > 0) || S.paused || g > 1000) BS.call += g; }   // 時鐘停住（暫停、有人在問你）的時候，「先回事務所」不過期
  { const d = Math.min(100, Math.max(0, now - (BS.kt || now))) / 700; BS.kt = now; BS.k = clamp(BS.k + (BS.st === 'in' ? d : -d), 0, 1); }   // 你在床邊出現、離開的淡入淡出，醫生跟著讓位、站回來
  BS.offLog = 0; if (h.act !== 'bed' && h.bsSaid) delete h.bsSaid;
  // 剛剛是你陪他去診所的（看醫生、復健、戒癮、流行病）：演完你就在診所門口，跟著他進去，不從事務所重走
  if (LFE && ['plague', 'cdoc', 'crehab', 'cquit'].includes(LFE.k)) BS.care = lfeMe() ? now : 0; else if (BS.care && now - BS.care > (h.act !== 'bed' ? 1500 /* 演完要等一下他才真的躺床（care.js 每半秒看一次） */ : 8000)) BS.care = 0;
  bsVisTick(now);
  if ((bsOn() || meHmOn()) && !meNight()) ME.bed = false;   // 你醒著、在外面：回到事務所不再演一次「起床」
  // 你辦完事正走回村子裡：不先回事務所，從走到的地方直接去看他
  if (S.agOut && !S.agOut.cap) { const P = agPos(); if (P && P.back && P.w === 'vil' && bsGoal(h)) { BS.from = { x:P.x, y:V_WALK, hs:P.ride ? 1 : 0 }; BS.st = 'off'; bizReturn(); } }
  const g = bsNeed(h); if (!g) { if (BS.st === 'boot') BS.st = 'off'; else if (BS.st !== 'off') bsLeave(now); BS.lt = now; return; }
  if (BS.st === 'boot') { BS.TR.length = 0; BS.hs = 0; BS.g = g; BS.born = now - 1e3; if (g === 'gate') { BS.x = VD.gate + 22; BS.y = V_WALK; BS.left = true; BS.st = 'wait'; } else { BS.x = VD[g] + 18 /* 他正要走進門，不疊在他身上 */; BS.y = V_WALK + VOFF[VT[g] || 0]; BS.left = true; BS.st = 'wait'; } }
  else if (BS.st === 'off') { if (BS.care && g === 'clinic') BS.from = { x:VD.clinic - 18, y:V_WALK + VOFF[VT.clinic || 0], hs:0 }; bsStart(); bsWalkTo(g); }
  if (BS.st === 'in') BS.care = 0;
  const near = () => !vMeet() /* 擔架還沒接到他：先走到他旁邊等 */ && V.x != null && !V.inside && heroMapRaw(h) === 'vil' && Math.abs(villagePos(h)[0] - BS.x) < 40 && Math.abs(villagePos(h)[1] - BS.y) < 4;
  if (BS.st === 'walk' || BS.st === 'wait') { if (g !== BS.g && !(bsHeavy(h) && near())) bsWalkTo(g);
    if (BS.st === 'walk') { const at = bsStep(); BS.mv = !at && G_MUL > 0; if (at) { BS.st = 'wait'; BS.left = g === 'gate' || BS.left; } }
    if (BS.st === 'wait') BS.mv = false;
    if (g !== 'gate' && V.inside === g) { if (BS.st === 'wait') { BS.st = 'in'; BS.g = g; BS.t0 = now; BS.esc = 0; } }
    else if (bsHeavy(h) && near()) { BS.st = 'with'; BS.g = g; BS.TR.length = 0; BS.TR.push({ x:BS.x, y:BS.y }); } }
  else if (BS.st === 'with') { BS.g = g; if (g !== 'gate' && V.inside === g) { bsWalkTo(g); BS.esc = 1; } /* 他進門了：你也走到門口再進去 */ else bsFollow(h, now); }
  else if (BS.st === 'in' && V.inside !== g) { BS.x = VD[g]; BS.y = V_WALK + VOFF[VT[g] || 0]; BS.g = g; BS.st = 'wait'; }
  bsTalk(h, now); BS.lt = now; }
const bsWalking = () => meHmOn() || bsOn() && BS.st === 'walk' || BS.vk > 0 && BS.vk < 2;   // main.js slowMul
// ---------- 你坐下來說的第一句（照你的說話風格：熱血、溫柔、冷酷、呆滯） ----------
const BS_SAY = {
  heavy:[['委託先放著！你給我好好躺，剩下的交給我！', '你撐回來了！這樣就夠了！現在換我守著你！'], ['委託先放著，你好好躺，我在這裡陪你。', '很痛吧……沒關係喔，慢慢養，我哪裡都不去。'], ['委託停了。你躺好。', '別動。錢的事不用你想。'], ['欸……委託……先不看了……我坐這裡。', '你流血了……我帶了點心……等你好了再吃。']],
  light:[['睡飽就會好！我陪你！', '躺好！養足精神，又是一條好漢！'], ['我來看你了，有沒有好一點？', '好好休息喔，我坐在這裡陪你。'], ['來看你。躺好。', '休息。工作不會跑。'], ['欸……你躺在這裡啊……我找了一下。', '……我也坐一下……陪你……']] };
const bsCard = () => !S.clinTut && !(S.tut && !S.tut.on) && !!S.featNew && (S.gen || 1) === 1 && clinicOn();   // 第一次住診所的介紹卡還沒看完：看完才說話
function bsTalk(h, now){ if (BS.st !== 'in' || h.bsSaid || now - BS.t0 < 1500 || S.q || (S.bq && S.bq.open) || S.paused || popBusy() || uiOpen() || BS.g === 'clinic' && bsCard()) return;
  h.bsSaid = 1; const t = pickS(BS_SAY[bsHeavy(h) ? 'heavy' : 'light'][AGV_I[agVoice()]]); BS.say = { t, at:now }; addMsg('me', t); renderFeed(true); save(); }
// 他那句「躺好以後才說的話」等你說完：你還在路上、還沒開口，或剛說完 4 秒內
const bsHold = () => { const h = S && H(); if (!h || !bsOn() || !bsNeed(h)) return false; return !h.bsSaid || !!(BS.say && performance.now() - BS.say.at < 4200); };
{ const m0 = meetTopBub; meetTopBub = function(){ m0.apply(this, arguments); const s = BS.say, p = BS.mp, now = performance.now(); if (!s || BS.st !== 'in') return; if (now - s.at > 4000) { BS.say = null; return; }
    if (!p || now - p.t > 300 || !PIP.shown) return; const r = cv.width / 360; drawBubble(s.t, p.x / r, p.y / r); }; }
// ---------- 畫 ----------
// 有人來診所找你談事情：醫生先走出去，那個人才走進來站在你旁邊；談完他走了、醫生再回來
const bsVis = () => { const v = S.q ? qWho(S.q) : null; return v && !v.hero && v.p ? v.p : null; };
// 來的人走進來（0～1 醫生走出去、1～2 他走進來），談完照樣走出去、醫生再回來
function bsVisTick(now){ const p = BS.st === 'in' && BS.g === 'clinic' ? bsVis() : null, d = Math.min(100, Math.max(0, now - (BS.vt || now))) / 900; BS.vt = now;
  if (p && BS.vk <= 1) BS.vp = p; BS.vk = clamp(BS.vk + (p && p === BS.vp ? d : -d), 0, 2); if (!BS.vk) BS.vp = null; }
// 床邊的你：map.js rClinic（診所）、PIP_DRAW.hurt（在家躺）叫。沒有陪就不畫，回傳 false
function bsMe(h, now, x, y){ const k = BS.k, bye = BS.st !== 'in', hr = hourOf(); if (!(k > 0)) return false; const dz = !bye && bsFresh(h) && (hr >= 23 || hr < 6) && !BS.say && !bsVis(), sad = bsHeavy(h) && !dz;
  ctx.save(); ctx.globalAlpha *= k; drawSprite(ctx, bossP(), x + Math.round((1 - k) * 12), y + (dz && Math.floor(now / 1100) % 3 === 0 ? 1 : 0), false, now, { moving:k < 1, left:!bye, noEmo:true, shut:dz, expr:sad ? 'nervous' : undefined }); ctx.restore();
  if (!BS.snap) { const t = ctx.getTransform(); BS.mp = { x:t.a * x + t.e, y:t.d * (y - 24) + t.f, t:now }; } return dz ? 2 : 1; }
function bsClinic(h, now){ const p = BS.vp, k = BS.k, out = Math.min(1, BS.vk), w = BS.vk - 1, go = !bsVis(), mv = k > 0 && k < 1 || out > 0 && out < 1;
  if (k > 0) RM('stool', 65, 48);
  if (out < 1) RM('doctor', Math.round(62 + 21 * k + 24 * out), 48 - (mv ? Math.floor(now / 140) % 2 : 0));   // 你來了，醫生讓到旁邊
  const r = bsMe(h, now, 70, 45); if (p && w > 0) drawSprite(ctx, p, Math.round(108 - 19 * w), 48, false, now, { moving:w < 1, left:!go, noEmo:true });
  return r; }
// 路上的你
const bsOut = () => bsOn() && BS.st !== 'in';
{ const f0 = meFollow; meFollow = function(now){ const r = f0.apply(this, arguments); const h = S && H(); if (!h || !bsOut() || heroMap(h) !== 'vil') return r; const x = Math.round(BS.x), y = Math.round(BS.y); ctx.save(); ctx.globalAlpha = clamp((now - (BS.born || 0)) / 600, 0, 1);
    if (BS.hs && agHs() && ART.ride) hsWith(agHs(), () => { const f = Math.floor(now / 90) % 4; drawRideSpr(ctx, BS.mv ? 'horse_run_' + f : 'horse_stand', x, y + 1, BS.left, RIDE_AX); drawSprite(ctx, bossP(), x, y - 10, false, now, { moving:false, left:BS.left, noEmo:true }); });
    else drawSprite(ctx, bossP(), x, y, false, now, { moving:BS.mv, left:BS.left, noEmo:true, expr:bsHeavy(h) ? 'nervous' : undefined }); ctx.restore();
    if (bsHeavy(h) && (vMeet() || BS.st === 'wait')) emoAt('緊張', x, y - (BS.hs ? 30 : 18), now); return r; }; }
// 左上那格：路上跟著你走；坐在床邊就畫跟大畫面同一間（withme.js wmSnap）
{ const w0 = agcWhere; agcWhere = function(){ return bsOn() && BS.st !== 'in' ? { w:'vil', x:BS.x, y:BS.y, a:1, mv:BS.mv, left:BS.left, ride:!!(BS.hs && agHs()) } : w0.apply(this, arguments); }; }
{ const t0 = meText; meText = function(){ const h = S && H(), v = S && S.q ? qWho(S.q) : null; if (!h || offline || (v && !v.hero)) return t0.apply(this, arguments); const n = h.name;
    if (S.agOut && !S.agOut.cap && h.act === 'bed' && !h.capBed && bsHeavy(h)) return `${n}受重傷，辦完就趕回去`; if (!bsOn()) return t0.apply(this, arguments); const w = BS.g === 'home' ? `${n}家` : '診所';
    if (BS.g === 'gate') return BS.st === 'walk' ? `趕去村口接${n}` : `在村口等${n}`; { const w = BS.st === 'in' && byeDoor(); if (w) return `${w.name}在${byeSpot() === 'clinic' ? '診所' : '事務所'}門口等你`; }
    if (BS.st === 'with' || BS.esc) return BS.g === 'home' ? `陪${n}回家` : `陪${n}去診所`; if (BS.st !== 'in') return `去${w}看${n}`;
    const hr = hourOf(); return bsFresh(h) && (hr >= 22 || hr < 6) ? `在${w}，守在床邊` : `在${w}照顧${n}`; }; }
{ const d0 = drawPip; drawPip = function(now){ try { bsTick(now); } catch (e) { if (!scnErr++) console.error(e); } return d0.apply(this, arguments); }; }   // 每一格先算你在哪，再畫左上那格和大畫面
// 躺著的時候你出門跑業務、上課：從診所門口（或你走到的地方）出發，不從事務所冒出來
function bsGoOut(p){ if (!p || !S.agOut) return; BS.st = 'off'; BS.say = null; ME_HM = { x:p.x, y:p.y, out:0 }; meHomeOut(); }
const bsAt = () => !bsOn() ? null : BS.st === 'in' ? { x:VD[BS.g], y:V_WALK + VOFF[VT[BS.g] || 0] } : { x:BS.x, y:BS.y };
{ const g1 = bizGo; bizGo = function(){ const was = S.agOut, p = bsAt(), r = g1.apply(this, arguments); if (S.agOut && S.agOut !== was) bsGoOut(p); return r; }; }
{ const c1 = classGo; classGo = function(){ const was = S.agOut, p = bsAt(), r = c1.apply(this, arguments); if (S.agOut && S.agOut !== was) bsGoOut(p); return r; }; }
// 離線：這次躺床寫一行你有去陪他（回來時人已經坐在床邊，不補演）
{ const d0 = dayEnd; dayEnd = function(){ const h = H(); try { if (offline) { BS.st = 'boot'; BS.k = 0; BS.care = 0; BS.call = -1e9; ME_HM = null; }   /* 沒關頁面、切走很久再回來也一樣：不接著走離開前那段 */ if (h && h.act !== 'bed') { delete h.bsSaid; BS.offLog = 0; } if (h && offline && h.act === 'bed' && !h.capBed && !S.agOut && !BS.offLog) { h.bsSaid = 1; BS.offLog = 1; ev('', '探望', `${h.name}躺著的這段時間，你有去陪他`); } } catch (e) { console.error(e); } return d0.apply(this, arguments); }; }
// 還在路上就有人來談事情：他站在你旁邊說
{ const c0 = agcMe; agcMe = function(g, P, now){ const r = c0.apply(this, arguments), p = bsOn() && BS.st !== 'in' ? bsVis() : null; if (p) { const L = BS.left; drawSprite(g, p, Math.round(P.x) + (L ? -20 : 20), Math.round(P.y), false, now, { moving:false, left:!L, noEmo:true }); } return r; }; }
// 又受傷了：重新算一次
{ const i0 = injure; injure = function(){ const h = H(); if (h) delete h.bsSaid; BS.offLog = 0; return i0.apply(this, arguments); }; }
