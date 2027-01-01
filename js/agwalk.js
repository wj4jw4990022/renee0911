// §F2 §業-路 §H1-能　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · agwalk.js：v21.96 你跑業務真的走過去（開發者 12/15「玩家出去談案子的時候，就真的在地圖上面走路，來回的時間依照走路來算，能力值加上速度」→ 12:24 依建議）
//   規格樹 業-路、經-速：
//   ①路上的時間照真的走路算，談的時間不動；②走路基礎速度 40（12/21 方絢定，勇者 50），「速度」2 級時 40、每升一級快一成；
//   ③村子裡用走的；商會、貴族在村口搭馬車到王都（付錢一下就到）再走去；據點可走路、騎馬、加錢搭馬車；
//   ④你可以自己買馬（5000 金、每月飼料 100 金，勇者的馬同價），騎馬是走路的 2.5 倍；⑤地圖上看得到你走，點左上你那格鏡頭跟過去
'use strict';
// ---------- 第三種能力：速度（經-速） ----------
AGN.spd = '速度'; AG_CLASS.spd = '驛站的信差教抄近路';
const AG_K4 = ['ren', 'yan', 'spd'];
{ const a0 = agS; agS = function(){ const A = a0(); if (!A.spd) A.spd = [2, 0]; return A; }; }   // 舊存檔沒有速度：從 2 級開始
const AG_WALK_K = 40 / 34;   // 12/21（方絢「經紀人走路是40」）：你走路 40（原本 34），騎馬一樣是走路的 2.5 倍（100）
const agSpdMul = () => AG_WALK_K * (1 + (agLv('spd') - 2) * .1);   // 2 級＝40；每級差一成
// 12/16（開發者「經紀人去談案子在房子裡的走路速度很慢，應該走路速度要維持一致，時間主要消耗在談的時候」）：屋裡走進來、走出去那段照外面走路的速度（原本是談的時間的 6%，談越久走越慢）
//   屋裡那格放大 1.82 倍、外面跟拍的鏡頭放大 1.25 倍，換成畫面上一樣快：屋裡走 58 格＝外面走 58×1.82÷1.25 格；回傳要走幾天
const agInWalkD = () => 58 * 1.82 / AGC_K / (AGW_VIL * agSpdMul()) / 24;
// ---------- 怎麼去（走路／騎馬／搭馬車） ----------
const AGW_N = { walk:'走路', horse:'騎馬', coach:'搭馬車' };
const AGW_VIL = 700;   // 村子裡每小時走多遠：村子畫得比野外寬，勇者在村子裡也是走得快、時鐘放慢補回來（map.js vilTick），換算約野外的 4.4 倍
const agHorse = () => !!(S && S.agHorse);
const AGW_FAR = { mer:'cap', noble:'cap', out:'out' };
function agModes(k){ const f = AGW_FAR[k], m = f === 'cap' ? ['coach'] : f === 'out' ? ['walk', 'coach'] : ['walk']; if (agHorse()) m.splice(f === 'cap' ? 1 : 1, 0, 'horse'); return m; }
function agModeOf(k){ const L = agModes(k); if (BZSEL && BZSEL.k === k && L.includes(BZSEL.m)) return BZSEL.m; return L.includes('horse') && k === 'out' ? 'horse' : L[0]; }
// 目的地：村子裡的門口（大街）或野外的位置
const CLS_B = { ren:'tavern', yan:'temple', spd:'station' };   // v21.99（開發者 12/15 選甲「上課跟跑業務一樣走過去」）：上課的地方；神殿在上層，走到階梯口就算上去了
function agDestX(k){ if (typeof k === 'string' && k.startsWith('cls:')) { const b = CLS_B[k.slice(4)] || 'guild'; return (VT[b] || 0) ? stairOf(0, true, VD.office, VD[b]).lo : VD[b]; }
  if (k === 'guild') return VD.guild; if (k === 'vil') return VD.stage; if (k === 'under') return VD.tavern;
  if (k === 'mer' || k === 'noble') return capDoor(k); return ZONES[agOutDz()].rect0[0] + 30; }   // 採集工分地區（開發者 12/15「要越走越遠」）：選哪一區的據點就走到那區入口
const agOutDz = () => (S && S.agOut && S.agOut.k === 'out' && S.agOut.oz) || (typeof agOutZ === 'function' ? agOutZ() : 1);
let agFare = k => k !== 'out' ? BIZ[k].fare : Math.round(BIZ.out.fare * wideOld(ZONES[agOutDz()].rect0[0]) / wideOld(ZONES[1].rect0[0]) / 10) * 10;   // 車費照遠近：森林 120，越遠越貴   // 商會在王都大街、貴族在城堡那頭；據點在森林入口
// 單程的每一段：{ w:'vil'|'wild'|'coach', x0, x1, hr }
function agRoute(k, m, fx){ const sp = agSpdMul(), rd = m === 'horse' ? UPH.horse / UPH.walk : 1, L = [], dx = agDestX(k), off = fx == null ? VD.office : fx;   // fx：不是從事務所出門（陪完他直接從那裡走）
  const walk = (w, x0, x1) => L.push({ w, x0, x1, hr:(Math.abs(x1 - x0) - (w === 'wild' ? capCut(x0, x1) + wideCut(x0, x1) /* §A2-寬 */ : 0)) / ((w === 'vil' ? AGW_VIL : UPH.walk) * sp * rd) });
  if (!AGW_FAR[k]) { walk('vil', off, dx); return L; }
  walk('vil', off, GX);
  if (m === 'coach') { const cx = AGW_FAR[k] === 'cap' ? CAPCOACH() : dx; L.push({ w:'coach', x0:GX, x1:cx, hr:.25 }); if (AGW_FAR[k] === 'cap') L.push(...capPath(k, cx, UPH.walk * sp * rd)); else if (cx !== dx) walk('wild', cx, dx); return L; }   // 等車 15 分鐘，坐上去一下就到（跟勇者的驛馬車一樣）
  walk('wild', GX + 20, dx); return L; }
const agGoHr = (k, m, fx) => agRoute(k, m, fx).reduce((a, s) => a + s.hr, 0);
const agTalkD = (k, a) => { const d = BIZ[k].t[a === 'talk' ? 0 : a === 'wine' ? 1 : 2]; return typeof t1On === 'function' && t1On() ? Math.min(d, 6 / 24) : d; };   // §F2 v22.83（AI 試跑 v22.80 第 84～90 步：19:40 回來，談回的案子、議價、約吃飯擠在同一刻）：新手第一個月談案子最多 6 小時，下午就回來
// 時間：談的時間照舊＋來回路上
{ const d0 = bzDays; bzDays = function(k, a){ if (bzHost(k, a)) return 0; return agTalkD(k, a) + agGoHr(k, agModeOf(k)) * 2 / 24; }; }
// 錢：車費只有搭馬車才付
{ const c0 = bzCost; bzCost = function(k, a, g){ const c = c0(k, a, g); if (bzHost(k, a)) return c; return c - BIZ[k].fare + (agModeOf(k) === 'coach' ? agFare(k) : 0); }; }
BIZ.out.fare = 120; BIZ.mer.fare = 200; BIZ.noble.fare = 200;   // 車費（開發者 12/15 選丙）
BIZ.mer.at = '王都的商會'; BIZ.noble.at = '王都'; Object.defineProperty(BIZ.out, 'at', { get:() => typeof OUTPOST_N !== 'undefined' && OUTPOST_N[agOutDz()] || '據點', configurable:true, enumerable:true });   // 去哪一區的據點就寫哪一個（原本一律寫森林入口）
const hrTxt = h => h < .75 ? '不到 1 小時' : `約 ${Math.round(h * 2) / 2} 小時`;
// 小卡上的時間：「走路約 2 小時＋談半週」
function agTimeTxt(k, a){ return bzHost(k, a) ? '不用出門' : `待 ${dayTxt(agTalkD(k, a))}`; }   // 第二張只寫談多久，路上多久到第三張看
// 小卡上「怎麼去」那一排
// v21.96（開發者 12/15「先選要去拜訪哪一間，在顯示要做什麼，在選要怎麼去，三張卡片」）：找誰 → 做什麼（＋多帶禮）→ 怎麼去（選好按出發）；請他們來住一晚不用出門，第二張就直接出發
const agModeBtns = k => { const cur = agModeOf(k); return `<div class="agmd">${agModes(k).map(m => `<button class="sml agmb${m === cur ? ' on' : ''}" data-bz="m_${m}"><b>${AGW_N[m]}</b><span>來回${hrTxt(agGoHr(k, m) * 2)}${m === 'coach' ? `<br>車費 ${agFare(k)} 金${gdNote()}` : ''}</span></button>`).join('')}</div>`; };
const agModeRow = k => '<div class="f14 mu bzsec">做什麼</div>';
const agActCost = (k, a) => bzCost(k, a, 0) - (!bzHost(k, a) && agModeOf(k) === 'coach' ? agFare(k) : 0);   // 第二張還沒選怎麼去：不算車費
// 採集工分地區（開發者 12/15，草圖_跑業務選哪個據點「小卡可以」）：去據點先選哪一區，每格只寫據點名字和交情；路上時間、車費照舊
const agOutZ = () => { const t = Math.max(1, Math.min(6, topZ())); if (!(BZSEL.oz >= 1 && BZSEL.oz <= t)) BZSEL.oz = t; return BZSEL.oz; };
const agOutPick = () => { const cur = agOutZ(), L = []; for (let z = 1; z <= Math.min(6, topZ()); z++) if (zoneOpen(z)) L.push(z); const i = Math.max(0, L.indexOf(cur)), b = (d, t) => L.length < 2 ? '' : `<button class="sml" data-bz="oz_${L[(i + d + L.length) % L.length]}"><b>${t}</b></button>`;
  return `<div class="ozg">${b(-1, '<i class="arl"></i>')}<div class="ozn">${OUTPOST_N[cur]}<small>${OUT_LVN[safeCap(cur)]}</small></div>${b(1, '<i class="arr"></i>')}</div>`; };   // 12/27：改成左右換一個一個看，每個據點看得到自己的樣子（§業-1-1）
const agNextBtn = k => `<button class="smb" data-bz="next">下一步：怎麼去 ›</button>`;
{ const w0 = bzWho; bzWho = function(){ if (BZSEL.st === 1 && !astOk()) BZSEL.st = 0;   /* §F2-體力：停在第三張時用完了（不會多扣），退回做什麼 */
  if (typeof rmFull === 'function' && !rmFull() && !S.agOut && !bzLock(BZSEL.k)) { BZSEL.a = 'talk'; BZSEL.g = 0; BZSEL.m = 'walk'; return bzWhoNb(); }   /* v22.70：教學期間一頁：只有談案子，直接出發 */
  const k = BZSEL.k, a = BZSEL.a; if (S.agOut || bzLock(k) || bzHost(k, a) || BZSEL.st !== 1) return w0();
    const tot = bzCost(k, a, BZSEL.g), r = agGoHr(k, agModeOf(k)) * 2;
    openPop(`<div class="f14 mu bzsec">怎麼去</div>${agModeBtns(k)}${gdWhy(agModeOf(k)) /* §F3-發-金 */}
      <div class="f14 mu bznt">${BIZ_ACT[a]}${BZSEL.g ? '（多帶一份禮）' : ''}：${r < .75 ? '路上不到 1 小時' : `路上 ${Math.round(r * 2) / 2} 小時`}＋待 ${dayTxt(agTalkD(k, a))}</div>
      ${astGoTx(a)}<button class="sml" data-bz="mback"><b><i class="arl"></i> 回上一步</b></button>
      <button class="smb" data-bz="go" ${S.gold < tot ? 'disabled' : ''}>${S.gold < tot ? `錢不夠，要 ${gIC(fmt(tot))}` : `${agWithH() ? `陪完${esc(H().name)}再出發` : '出發'}${tot ? ` ${gIC(fmt(tot))}` : ''}`}</button>`, `去找${BIZ[k].n}`, IC('任務', 2), true, 1); bzPopB(); }; }
// v22.70（開發者 12/19 選「兩段都只留要按的」）：教學期間出門談案子收成一頁：談案子（花多久、多少錢）＋出發；應酬、免費幫忙、帶禮、怎麼去都不列
function bzWhoNb(){ const k = BZSEL.k, tot = bzCost(k, 'talk', 0), r = agGoHr(k, agModeOf(k)) * 2;
  openPop(`<div class="f14 mu bzsec">去做什麼</div><div class="sml bzac on"><b>${BIZ_ACT.talk}<small>聊著聊著，就會聽到誰需要幫忙</small><small>${r < .75 ? '路上不到 1 小時' : `路上 ${Math.round(r * 2) / 2} 小時`}，聊 ${dayTxt(agTalkD(k, 'talk'))}</small></b><span>${fmt(tot)} 金</span></div>${astGoTx('talk')}
    <button class="smb${astOk() ? '' : ' astw'}" data-bz="go" ${S.gold < tot || !astOk() ? 'disabled' : ''}>${!astOk() ? `你的體力用完了，${astNo()}` : S.gold < tot ? `錢不夠，要 ${gIC(fmt(tot))}` : `${agWithH() ? `陪完${esc(H().name)}再出發` : '出發'}${tot ? ` ${gIC(fmt(tot))}` : ''}`}</button>`, `去找${BIZ[k].n}`, IC('任務', 2), true, 1); bzPopB(); }
// 出門：記下怎麼走、什麼時候出發
{ const g0 = bizGo; bizGo = function(k, a, g){ const m = agModeOf(k), was = S.agOut, fr = m === 'coach' && !bzHost(k, a) ? agFare(k) : 0, hf = fr > 0 && gdHalf(); g0(k, a, g); const o = S.agOut; if (!o || o === was || o.host || o.k === 'class') return;
    o.m = m; o.fare = fr; if (hf) o.hf = 1; /* §F3-發-金：這趟真的付了多少車費、是不是半價（退費、金老闆那句都看這個） */ o.st = o.back - o.d; o.go = agGoHr(k, m) / 24; }; }
// 回來：照走的路給速度經驗（騎馬一半、坐車不算；騎馬去據點照原本要騎多久再打對折，見 AG_RIDE_XP）
const AG_RIDE_XP = .5;   // §業-路 1/1（方絢選「給原本的一半」）：騎馬去據點改固定 10 分鐘以後，速度經驗照「原本照距離騎要多久」算，再打對折
{ const r0 = bizReturn; bizReturn = function(){ const o = S.agOut; if (o && o.go && o.m) { const L = agRoute(o.ck || o.k, o.m), fx10 = L.some(s => s.xh) ? AG_RIDE_XP : 1, hr = L.reduce((a, s) => a + (s.w !== 'coach' ? s.hr : s.xh || 0), 0) * 2 * fx10; agXp('spd', Math.round(hr * (o.m === 'horse' ? 3 : 6))); } V.look && V.look.me && !V.look.pit && (V.look = null); return r0(); }; }
// ---------- 你現在在哪 ----------
// 回傳 { w:'vil'|'wild'|'coach'|'in', x, left, a（淡入淡出）, mv, ride, back, i（第幾段） }
function agPos(o){ o = o || (S && S.agOut); if (!o || !o.go || !o.m || !(BIZ[o.k] || o.ck)) return null; const K = o.ck || o.k;   // v21.99：上課（o.ck）也照路走
  const t = bzNow() - o.st, gb = o.gb || o.go, back = t > o.go, go = back ? gb : o.go, L = agRoute(K, o.m, back ? null : o.fx), tot = L.reduce((a, s) => a + s.hr, 0) / 24 || go;
  if (t >= o.go && t <= o.d - gb) return { w:'in', x:agDestX(K), y:AGW_FAR[K] === 'cap' ? capY(1) : null, q:clamp((t - o.go) / Math.max(.001, o.d - o.go - gb), 0, 1), e:t - o.go, r:o.d - gb - t };   // e、r：進門多久、離出門還多久（屋裡走路照真的速度，biz.js agAnim）
  const u = clamp(back ? (o.d - t) : t, 0, go) / go * tot * 24;   // 回程＝從事務所出發的那條倒著走（去程可能是從陪他的地方出發）
  let a = 0; for (let i = 0; i < L.length; i++) { const s = L[i]; if (u <= a + s.hr || i === L.length - 1) { const p = clamp((u - a) / Math.max(.001, s.hr), 0, 1), x = s.x0 + (s.x1 - s.x0) * p, dir = Math.sign(s.x1 - s.x0) * (back ? -1 : 1);
      const pv = L[i - 1], nx = L[i + 1], ends = Math.min(!pv || pv.w === 'coach' ? Math.abs(x - s.x0) : 99, !nx || nx.w === 'coach' ? Math.abs(x - s.x1) : 99);   // 走出事務所、走進建築、上下馬車時淡入淡出（出村口換場景不用）
      return { w:s.w, x, y:s.y0 != null ? s.y0 + (s.y1 - s.y0) * p : s.w === 'wild' && inCap(x) ? capY(0) : null, left:dir < 0, a:clamp(ends / 10, 0, 1), mv:true, ride:o.m === 'horse' && s.w !== 'coach', back, i, p, L }; } a += s.hr; }
  return null; }
// ---------- 地圖上畫你 ----------
function agWalkDraw(now){ const P = agPos(); if (!P || offline) return;
  if (V.look && V.look.me && !V.look.pit) V.look.b.x = (P.w === 'in' ? agDestX(S.agOut.ck || S.agOut.k) : P.w === 'coach' ? (P.back ? P.L[P.i].x0 /* 從村子出發就是村口；從分部出發是分部那頭（檢查員 1/1） */ : P.L[P.i].x1) : Math.round(P.x)) - 1; if (V.look && V.look.me && !V.look.pit) V.look.b.y = P.y != null && !(P.w === 'coach') ? P.y - 13 : null;   // 鏡頭跟著你（進了建築、上了馬車就停在那裡）
  gdWave(P, now);   // §F3-發-金
  if (P.w === 'in' || P.w === 'coach') return;
  const y = P.w === 'vil' ? V_WALK : Math.round(P.y ?? 141), x = Math.round(P.x), hw = 180 / cam.z; if (x < cam.x - hw - 30 || x > cam.x + hw + 30) return;
  ctx.save(); ctx.globalAlpha = P.a;
  if (!P.ride) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 7, 2.4, 0, 0, 7); ctx.fill(); }
  if (P.ride && ART.ride) { const f = Math.floor(now / 90) % 4; drawRideSpr(ctx, 'horse_run_' + f, x, y + 1, P.left, RIDE_AX); drawSprite(ctx, bossP(), x, y - (10 - RIDE_LIFT[f]), false, now, { moving:false, left:P.left, noEmo:true }); drawRideSpr(ctx, 'horse_runF_' + f, x, y + 1, P.left); }
  else drawSprite(ctx, bossP(), x, y, false, now, { moving:G_MUL > 0, left:P.left, noEmo:true });
  AGW_TAG = cam.z > 1.4 ? [x, y + 9, P.a] : null;
  ctx.restore(); }
let AGW_TAG = null;
{ const t0 = drawThings; drawThings = function(now, view){ AGW_TAG = null; t0(now, view); try { agWalkDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const f0 = drawVilFront; drawVilFront = function(now){ f0(now); if (AGW_TAG) { ctx.save(); ctx.globalAlpha = AGW_TAG[2]; nameTag(ctx, agName(), AGW_TAG[0], AGW_TAG[1], 'friend'); ctx.restore(); } }; }   // 名牌畫在池塘、路燈前面，不被擋住
// 鏡頭跟著你：點左上你那格（你在路上時）；走進建築、上了馬車就停在那裡；回來了自動回勇者身上
function agFollow(){ const P = agPos(); if (!P) return false; const x = P.w === 'in' ? agDestX(S.agOut.ck || S.agOut.k) : P.w === 'coach' ? (P.back ? P.L[P.i].x0 /* 從村子出發就是村口；從分部出發是分部那頭（檢查員 1/1） */ : P.L[P.i].x1) : P.x;
  closeMission(); if (typeof MAPZ !== 'undefined') MAPZ = null; V.pan = null; V.drag = null; cam.snap = 1; if (typeof scnFade === 'function') scnFade();
  V.look = { b:{ x:x - 1, w:2, t:0 }, hn:H().name, gen:S.gen, me:1 }; return true; }
{ const tc = $('tcard'), c0 = tc.onclick; tc.onclick = e => { if (S && S.agOut && S.agOut.go && !(V.look && V.look.me) && agFollow()) return; return c0(e); }; }   // 第二次點才打開經紀人資料
// 小窗格（左上那格）的分段：照真的走到哪一段
{ const p0 = agPhase; agPhase = function(o){ const P = agPos(o); if (!P) return p0(o);
    if (P.w === 'in') return { k:'in', q:P.q, far:!!AGW_FAR[o.k], e:P.e, r:P.r };
    const k = P.w === 'coach' ? 'coach' : 'street'; return { k:P.back ? k + '_b' : k, q:P.back ? 1 - P.p : P.p, far:!!AGW_FAR[o.k] }; };
  const t0 = agPhaseTxt; agPhaseTxt = function(o){ const P = agPos(o); if (!P) return t0(o); const B = BIZ[o.k], dn = o.ck ? '上課的地方' : o.k === 'out' ? '據點' : B.n, by = o.m === 'horse' ? '騎馬' : '走';
    if (P.w === 'in') return o.ck ? '在上課' : o.a === 'help' ? '在幫忙' : '坐下來談';
    if (P.w === 'coach') return P.back ? '搭馬車回村子' : `搭馬車去${AGW_FAR[o.k] === 'cap' ? '王都' : dn}`;
    if (P.back) return P.w === 'wild' && P.i > 0 ? `${by}回馬車那裡` : P.w === 'wild' ? `${by}回村子` : `${by}回事務所`;
    if (P.w === 'vil' && AGW_FAR[o.k]) return o.m === 'coach' ? '走去村口搭馬車' : `${by}出村子`;
    return `${by}去${dn}`; }; }
{ const d0 = agDest; agDest = o => o.k === 'class' && o.sk === 'spd' ? 'station' : d0(o); }
// ---------- 你的馬 ----------
const AG_HORSE_P = HORSE_PRICE, AG_HORSE_F = HORSE_FEED;   // 開發者 12/15 選丙（草原一件委託約 150 金，東西不能太便宜）
function agHorseBuy(){ if (agHorse()) return; if (S.gold < AG_HORSE_P) { toast('錢不夠'); return; } S.gold -= AG_HORSE_P; finAdd('other', -AG_HORSE_P); S.agHorse = { d:S.day };
  ev('good', '你的馬', `你在馬廄買了一匹馬（${AG_HORSE_P} 金），之後跑業務可以騎馬去`); renderAll(); }
{ const b0 = bizTick; bizTick = function(){ if (S && H() && S.agHorse && S.bzDay !== S.day && S.agHorse.d !== S.day) { S.gold -= AG_HORSE_F; finAdd('other', -AG_HORSE_F); } return b0(); }; }   // 每月飼料（跟 bizTick 每月那段同一個時間點）
{ const b0 = bizBtn; bizBtn = function(v){ const p = v.split('_');
    if (p[0] === 'm') { BZSEL.m = p[1]; bzWho(); return; }
    if (p[0] === 'oz') { BZSEL.oz = +p[1]; bzWho(); return; }
    if (p[0] === 'next') { BZSEL.st = 1; bzWho(); return; }
    if (p[0] === 'mback') { BZSEL.st = 0; bzWho(); return; }
    if (p[0] === 'k') BZSEL.st = 0;   // 每次點找誰，都從做什麼開始
    if (p[0] === 'horse') { agHorseBuy(); renderSheet && renderSheet(); return; }
    return b0(v); }; }
// 經紀人資料：速度下面一張「你的馬」
function agHorseCard(){ const m = agHorse();
  return `<div class="pb ns ofc agc ag2 aghs"><div class="f14 mu">你的馬</div><div class="agr"><span class="f14">${m ? `有一匹，跑業務可以騎（走路的 2.5 倍快）・每月飼料 ${AG_HORSE_F} 金` : `還沒有。騎馬是走路的 2.5 倍快，每月飼料 ${AG_HORSE_F} 金`}</span>${m ? '' : `<button class="pb ns au" data-bz="horse_buy" ${S.gold < AG_HORSE_P ? 'disabled' : ''}>買一匹 ${gIC(AG_HORSE_P)}</button>`}</div></div>`; }
// v21.98（開發者 12/15「陪勇者的時候，如果有排要去談業務的話，要等陪完勇者」）：陪他的那段時間按出發／上課＝先排著，陪完你才從事務所出門；地圖上不會同時有兩個你
const agWithH = () => { const h = H(), z = h && lzOn(h); if (h && !S.agOut && (typeof wmTrip === 'function' && wmTrip(h) || typeof TRIP !== 'undefined' && TRIP && TRIP.me)) return h; /* §I2-3d：你正陪他回老家，回來再出發 */ return z && (z.with || z.k === 'boss') && hourOf() < lzEndH(z) && !lzHomeward(h) && !(typeof lzByed === 'function' && lzByed(z)) ? h : null; };   // §I7-15：他已經跟朋友道別走了，你不用再等
{ const g1 = bizGo; bizGo = function(k, a, g){ const h = agWithH(); if (!h || S.agOut || bzHost(k, a)) return g1(k, a, g);
    if (bzLock(k)) { toast(bzLock(k)); return; } if (!astOk()) { toast(`你的體力用完了，${astNo()}`); return; } /* §F2-體力：先排著不扣，真的出門才扣 */ if (S.gold < bzCost(k, a, g)) { toast('錢不夠'); return; }
    const lg = lzNow(h); S.agPend = { t:'biz', k, a, oz:k === 'out' ? agOutZ() : 0, vz:vzTake(k, a, k === 'out' ? agOutZ() : 0), g:g ? 1 : 0, m:agModeOf(k), fg:lg && lg[0] }; sys(`（陪完${h.name}，你再去找${BIZ[k].n}${BIZ_ACT[a]}）`); closeMission(); renderAll(); }; }
{ const c1 = classGo; classGo = function(k){ const h = agWithH(); if (!h || S.agOut) return c1(k); if (S.gold < classCost(k)) { toast('錢不夠'); return; }
    S.agPend = { t:'class', k }; sys(`（陪完${h.name}，你再去上課：${AG_CLASS[k]}）`); closeMission(); renderAll(); }; }
{ const b1 = bizTick; bizTick = function(){ const r = b1(); if (S && S.agPend && !S.agOut && H() && !agWithH()) { const p = S.agPend; S.agPend = null;
    if (p.t === 'class') classGo(p.k); else { BZSEL = { k:p.k, a:p.a, g:p.g, m:p.m, st:1, oz:p.oz }; VZ_PEND = p.vz || { c:-1, p:0, i:0, m:S.day, r:0 } /* 舊存檔排著的：沒看過樣子，不算對錯 */; const st0 = typeof astOk === 'function' && !astOk(); bizGo(p.k, p.a, p.g); VZ_PEND = null; if (!S.agOut) ev('warn', '跑業務', st0 ? `體力不夠，先不去找${BIZ[p.k].n}了` : `本來要去找${BIZ[p.k].n}${BIZ_ACT[p.a]}，這次沒去成`); agFrom(p); } } return r; }; }
// 開發者 12/15「然後直接從陪勇者的地方，走去談案子」：去程從陪他的地方出發（在上面幾層就從階梯口出來），回程照樣回事務所
function agFrom(p){ const o = S.agOut; if (!o || !o.go || o.k !== p.k) return;
  const fx = ME_F && Math.abs(ME_F.y - V_WALK) < 17 /* 草地、後院裡也算大街 */ ? ME_F.x : p.fg && VD[p.fg] != null ? ((VT[p.fg] || 0) ? stairOf(0, false, (VT[p.fg] || 0) > 1 ? stairOf(1, false, VD[p.fg], VD.office).lo : VD[p.fg], VD.office).lo : VD[p.fg]) : null; if (fx == null) return;
  const gb = o.go, g2 = agGoHr(o.k, o.m, fx) / 24; o.fx = Math.round(fx); o.gb = gb; o.go = g2; o.d = o.d - gb + g2; o.back = o.st + o.d; }
{ const w1 = bzWho; bzWho = function(){ const p = S.agPend; if (!p || S.agOut) return w1(); const h = H();
    openPop(`<div class="smno">已經排好了：陪完${esc(h.name)}，你就${p.t === 'class' ? `去上課：${AG_CLASS[p.k]}` : `去找${BIZ[p.k].n}${BIZ_ACT[p.a]}（${AGW_N[p.m] || '走路'}去）`}</div><button class="sml" data-bz="pendx"><b>取消這次</b><span><i class="arr"></i></span></button>`, `去找${BIZ[BZSEL.k].n}`, IC('任務', 2), true, 1); bzPopB(); }; }
{ const b2 = bizBtn; bizBtn = function(v){ if (v === 'pendx') { S.agPend = null; toast('取消了'); bzWho(); return; } return b2(v); }; }
// v21.99（開發者 12/15 選甲「上課跟跑業務一樣走過去」）：上課從事務所走去（公會、酒館、神殿、驛站），上 24 小時，再走回來；陪他時排著的照舊陪完才出發
{ const c2 = classGo; classGo = function(k){ const was = S.agOut; c2(k); const o = S.agOut; if (!o || o === was || o.k !== 'class' || o.go) return;
    const ck = 'cls:' + k, g = agGoHr(ck, 'walk') / 24; o.ck = ck; o.m = 'walk'; o.go = g; o.st = bzNow(); o.d = 1 + 2 * g; o.back = o.st + o.d; }; }
// ---------- v22.28 左上你那格跟著你走（開發者 12/16「左上角的經紀人小窗，要跟著經紀人移動」）----------
//   你在村子、野外走路時（跑業務、上課的路上、陪他走過去），左上那格改成一台小鏡頭跟著你：你在正中間走，
//   旁邊是村子真的房子、真的路（野外是那一段真的地面），照你真的走到哪往旁邊滑；走進建築、上馬車照舊播原本那段（室內談、馬車在路上）
const AGC_K = 1.25, AGC_FY = 56;   // 放大幾倍、腳踩在這格的哪個高度
// 12/16（開發者「經紀人小圖 沒樓梯 會飄在空中」）：地面改用大畫面同一張先畫好存起來的村子背景（三層草坡、路、階梯都在上面，map.js bgCache），
//   三層從上往下疊，走階梯時看得到階梯、上下兩層也對得上；房子照大畫面的順序一層一層畫上去
function agcTierBg(t){ if (typeof bgCache !== 'function') return null; const x0 = Math.min(TIERX[t][0], -220), x1 = TIERX[t][1], back = V_BASE + VOFF[t] - 10, bot = t ? V_BASE + VOFF[t - 1] - 8 : VH;
  const L = Math.floor(t ? x0 - 20 : -250), R = Math.ceil(t ? x1 + 80 : VW + 30), T = Math.floor(t === 2 ? back - 130 : VROAD_B + VOFF[t + 1] - 4), B = Math.ceil(t ? bot + 4 : VH + 46);
  return bgCache('vt' + t, [L, R, T, B].join(), L, T, R - L, B - T, 2, () => { vilTier(t, performance.now()); if (t < 2) vilStair(t); }); }   // 跟 map.js vilTierDraw 同一把鑰匙：大畫面已經存好就直接拿來用
function agcVil(g, x, y, now){ const hw = 180 / AGC_K / 2 + 10, h = H(), st = ofStage() /* 房子等招牌掛好才換 */, hm = h && (h.child ? 3 : famRing(h) ? 2 : h.house ? 1 : 0);
  sc4Agc(g, x, y, now, Math.round(108 + (y - 130) * .955), null);   // 跟大畫面同一片天空（scene4.js）
  [2, 1, 0].forEach(t => { const o = agcTierBg(t), gy = V_BASE + VOFF[t] + 2;
    if (o) { const a = Math.max(o.x, Math.floor(x - hw)), b = Math.min(o.x + o.w, Math.ceil(x + hw)); if (b > a) g.drawImage(o.c, (a - o.x) * o.k, 0, (b - a) * o.k, o.c.height, a, o.y, b - a, o.c.height / o.k); }
    VSLOTS.forEach(b => { if (b.t !== t || b.x + b.w < x - hw || b.x > x + hw) return; if (b.k === 'pond') { pondBack(g, pondCx(b), gy, now); return; }   /* 12/16：池塘在廣場右後方，小窗也畫 */ const nm = fName(b.k, b.i, st, hm), F = BFRONT[nm], im = BFIMG[nm]; if (!F || !im || !im.complete) return;
      g.drawImage(im, Math.round(b.x + (b.w - F[0]) / 2), gy - F[1]); }); });
  if (typeof vbMini === 'function') vbMini(g, x, hw, now);   // §村 村子建設
  if (typeof ydMini === 'function') ydMini(g, x, hw, now);   // §錢-5 他家的院子
  if (typeof oydMini === 'function') oydMini(g, x, hw, now);   // 事務所後院（office5.js）
  if (h && heroMap(h) === 'vil' && V.x != null && !V.inside && (!heroHidden(h) || wmTripPos())) { const [hx, hy] = villagePos(h); if (Math.abs(hx - x) < hw && Math.abs(hy - y) < 60) { const ps = lzHeroPose(h, now), am = arenaMode(h);   // §I2-3c：走、躺、蹲、揮擊都跟大畫面同一個判斷
      const af = arFight(h); if (af) { const A = arVil(h, now, af); arFoeMini(g, h, now, af, Math.round(hy)); const DD = typeof dlOn === 'function' ? dlOn(h) : null; if (DD && DD.c >= DD.T && !DD.win) drawSprite(g, h, Math.round(hx + A.off), Math.round(hy), true, now, { moving:false, left:false, noEmo:true }); /* §D1-5-4：決鬥輸了，小格子裡也躺下 */ else arHero(g, h, Math.round(hx + A.off), Math.round(hy), A.L, A.c, hx + A.foe, now); }   // §D1-5-2：鬥技場的打法跟大畫面一樣
      else if (vCarry() && !vMeet()) carryMini(g, h, Math.round(hx), Math.round(hy), now);   // §D4-2d
      else { const wt = ps.wat != null; if (wt) { g.save(); g.beginPath(); g.rect(hx - 30, ps.wat - 80, 60, 80); g.clip(); } /* §錢-5：泡溫泉，水面下的不畫 */ const a0 = g.globalAlpha; if (ps.al != null) g.globalAlpha = a0 * ps.al; drawSprite(g, h, Math.round(hx + (ps.ox || 0)), Math.round(hy - (ps.up || 0)), ps.lie, now, am && am.fight ? { moving:false, left:false, atkT:arenaRound(now, am.kind).t0, noEmo:true } : { moving:ps.moving, left:ps.left, crouch:ps.crouch, expr:ps.expr, shut:ps.shut, sq:ps.sq, noEmo:true }); g.globalAlpha = a0; if (wt) g.restore(); } pondDraw(now, g); } } }   // 他也在旁邊（陪他、或剛好路過）
function agcWild(g, x, y){ const hw = 180 / AGC_K / 2 + 10, W = wildGround(), sx = clamp(Math.round(x - hw - VW), 0, W.width - 1), sw = Math.min(Math.round(hw * 2), W.width - sx);
  g.fillStyle = VC.sky0; g.fillRect(x - hw, y - 80, hw * 2, 100); g.fillStyle = '#76a076'; g.fillRect(x - hw, 64, hw * 2, 40);
  g.drawImage(W, sx, 0, sw, W.height, VW + sx, 0, sw, W.height); }
function agcMe(g, P, now){ const x = Math.round(P.x), y = Math.round(P.y); g.save(); g.globalAlpha = P.a;
  if (!P.ride && !P.lie) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y + 1, 7, 2.4, 0, 0, 7); g.fill(); }
  if (P.ride && ART.ride) { const f = Math.floor(now / 90) % 4; drawRideSpr(g, 'horse_run_' + f, x, y + 1, P.left, RIDE_AX); drawSprite(g, bossP(), x, y - (10 - RIDE_LIFT[f]), false, now, { moving:false, left:P.left, noEmo:true }); drawRideSpr(g, 'horse_runF_' + f, x, y + 1, P.left); }
  else { const q = P.pose; drawSprite(g, bossP(), x + Math.round(q ? q.ox || 0 : 0), y - Math.round(q ? q.up || 0 : 0), !!P.lie, now, Object.assign({ moving:P.mv, left:P.left, crouch:!!P.crouch, noEmo:true }, q && q.o, q && q.d ? (q.d < 0) === !!(q.o && q.o.left) ? { armF:q.a, armB:q.b } : { armF:q.b, armB:q.a } : null)); }   // §I2-3j 跟大畫面同一個動作
  g.restore(); }
// 你現在在地圖上哪裡走（沒有在走就回 null）
function agcWhere(){ const o = S && S.agOut;
  if (o) { const P = agPos(); if (!P || (P.w !== 'vil' && P.w !== 'wild')) return null; return { w:P.w, x:P.x, y:P.w === 'vil' ? V_WALK : P.y ?? 141, a:P.a, mv:G_MUL > 0, left:P.left, ride:P.ride }; }
  if (ME_F && !ME_F.out && typeof meWith === 'function' && meWith() && heroMap(H()) === 'vil') return { w:'vil', x:ME_F.x, y:ME_F.y, a:1, mv:!!ME_F.mv, left:ME_F.left, lie:!!ME_F.lie, crouch:!!ME_F.crouch, pose:ME_F.pose };   // 陪他走過去：你跟在他旁邊
  return null; }
const AGC = { x:null, t:0 };
{ const m0 = meCard; meCard = function(now){ const c = $('meSc'), q = S && S.q, v = q ? qWho(q) : null;
    const P = !c || offline || (LFE && LFE.k === 'first') || (v && !v.hero && v.p && !(typeof bsOn === 'function' && bsOn())) ? null : agcWhere(); if (!P) { AGC.x = null; return m0(now); }
    const t = meText(now), te = $('meT2'); if (te && te.textContent !== t) te.textContent = t;
    AGC.x = AGC.x == null || Math.abs(AGC.x - P.x) > 60 ? P.x : AGC.x + (P.x - AGC.x) * (1 - Math.pow(.65, clamp((now - AGC.t) / (1000 / 30), .5, 6))); AGC.t = now;   // §K-順-4：照隔多久算，這格畫得慢時鏡頭跟得一樣快；鏡頭慢半拍跟上（跟大畫面一樣），跳很遠就直接過去
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 180, 62);
    try { g.save(); g.setTransform(AGC_K, 0, 0, AGC_K, Math.round(90 - AGC.x * AGC_K), Math.round(AGC_FY - P.y * AGC_K));
      if (P.w === 'vil') agcVil(g, AGC.x, P.y, now); else agcWild(g, AGC.x, P.y);
      agcMe(g, P, now); g.restore();
      const hr = hourOf() % 24; if (hr >= 19 || hr < 6) { g.fillStyle = `rgba(20,24,60,${hr >= 23 || hr < 6 ? .4 : .28})`; g.fillRect(0, 0, 180, 62); }
    } catch (e) { g.restore(); if (!scnErr++) console.error(e); } }; }
// ---------- 12/16 陪完他，你從原地走回事務所（開發者「經紀人陪勇者出去，結束時卻閃現出現在事務所裡面，應該是要走回去」）----------
//   原本陪完（或約他的那晚結束）你在原地淡掉、下一刻就在事務所；改成從你站的地方（他進屋的話從那棟的門口淡淡走出來）沿路走回事務所門口再進門，
//   上面幾層先走到階梯、一階一階下來；速度跟你跑業務走路一樣（看「速度」等級）；路上左上那格鏡頭跟著你、寫「走回事務所」。
//   陪完接著去跑業務（先排好的）就照舊直接從那裡出發，不走回來
let ME_HM = null, ME_LK = null;
function meHomeGo(x, y, now, fade){ let t = 0, dd = 1e9; VOFF.forEach((o, i) => { const e = Math.abs(y - (V_WALK + o)); if (e < dd) { dd = e; t = i; } });
  const P = [{ x, y }]; { const up = V_WALK + VOFF[t] - y; if (up > 1 && up < 17) P.push({ x, y:V_WALK + VOFF[t] }); }   /* §A3-9 從池塘旁的草地、後院裡：先直直走回路上 */ let cx = x; for (let a = t - 1; a >= 0; a--) { const SA = stairOf(a, false, cx, VD.office); P.push({ x:SA.hi, y:V_WALK + VOFF[a + 1] }, { x:SA.lo, y:V_WALK + VOFF[a] }); cx = SA.lo; } P.push({ x:VD.office, y:V_WALK });
  let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
  ME_HM = { P, L, d0:bzNow(), born:fade ? now : now - 1000, x, y, left:VD.office < x, mv:true, out:0 }; }
function meHomePos(){ const M = ME_HM; let s = Math.max(0, (bzNow() - M.d0) * 24 * AGW_VIL * agSpdMul());
  for (let i = 1; i < M.P.length; i++) { const a = M.P[i - 1], b = M.P[i], l = Math.hypot(b.x - a.x, b.y - a.y); if (s <= l) { const k = l ? s / l : 1; if (Math.abs(b.x - a.x) > .3) M.left = b.x < a.x; M.x = a.x + (b.x - a.x) * k; M.y = a.y + (b.y - a.y) * k; return false; } s -= l; }
  M.x = VD.office; M.y = V_WALK; return true; }   // 走到門口了
const meHmOn = () => !!(ME_HM && !ME_HM.out && !meHomeDone()), meAway = () => meHmOn() || typeof bsOn === 'function' && bsOn() /* §D4-2d 在診所陪他 */ || typeof twMe === 'function' && !!S && !!H() && twMe(H()) /* §K4-1a 在鬥技場陪他 */;   // 走回去的路上：事務所裡、交稅那段不畫你（office5.js、tufa2.js）
function meHomeDone(){ if (!ME_HM) return true; if (!ME_HM.out && meHomePos()) { ME_HM = null; return true; } return false; }   // 照時間算到哪了；畫面不在村子時也照樣往前走、到了就算進門
// 走回去的半路被叫去跑業務、上課：從你走到的地方出發（上面幾層就從階梯口出來），不從事務所門口冒出來
function meHomeOut(){ const o = S.agOut; ME_LK = null; if (!ME_HM) return; const M = ME_HM; ME_HM = null; if (M.out || !o || !o.go || !o.m || o.fx != null || o.gb || Math.abs(bzNow() - o.st) > .02) return;
  const fx = Math.abs(M.y - V_WALK) < 17 /* 含池塘旁的草地、後院裡 */ ? M.x : stairOf(0, false, M.y < V_WALK + VOFF[1] - 3 ? stairOf(1, false, M.x, VD.office).lo : M.x, VD.office).lo, gb = o.go, g2 = agGoHr(o.ck || o.k, o.m, fx) / 24; o.fx = Math.round(fx); o.gb = gb; o.go = g2; o.d = o.d - gb + g2; o.back = o.st + o.d; }
{ const f0 = meFollow; meFollow = function(now){ const h = H(), w = typeof meWith === 'function' ? meWith() : null;
    if (!h || offline) { ME_HM = null; ME_LK = null; return f0(now); }
    if (S.agOut) { meHomeOut(); return f0(now); }
    if (w) { const g = lzNow(h); if (g) ME_LK = V.inside && WM.key && VD[V.inside] != null ? V.inside : g[0];   /* §I2-3d：從你們真的待的那棟門口走出來 */ if (ME_HM && !ME_HM.out) ME_HM.out = now; }   // 又約了：走到一半的那個你淡掉，照舊跟著他
    if (ME_HM && !w && ME_F && !ME_F.out) ME_F = null;   // 已經在走回去了：不在他旁邊再生一個你
    if (w || ME_F || !lzHomeward(h)) f0(now);   // 他要回家洗澡了：你已經轉身回去，不再生一個你
    if (!w && ME_LK && !ME_HM) { if (S.agPend) ME_LK = null;   // 陪完接著跑業務：照舊直接從那裡出發
      else if (ME_F && !ME_F.out && !lzHomeward(h) /* 還在路上他就要回家洗澡了：你從走到的地方轉身，左上那格也跟著（原本左上先跳回事務所、22 點又出現在半路） */) { /* 約好的時間過了，他還在那裡（散步、看星星到 22:30）：你照舊陪著，他走了你才走 */ }
      else { const k = ME_LK; ME_LK = null;
        if (ME_F) { meHomeGo(ME_F.x, ME_F.y, now, false); ME_F = null; }   // 他走了：你從站的地方轉身走回去
        else if (VD[k] != null) meHomeGo(VD[k], V_WALK + VOFF[VT[k] || 0], now, true); } }   // 你們在屋裡：從門口淡淡走出來
    const M = ME_HM; if (!M || heroMap(h) !== 'vil') return;
    const home = M.out ? true : meHomePos(); if (home && !M.out) M.out = now; M.mv = !home && G_MUL > 0;
    const a = Math.min(1, (now - M.born) / 600) * (M.out ? 1 - (now - M.out) / 400 : 1); if (M.out && a <= 0) { ME_HM = null; return; }   // 進門淡掉
    ctx.save(); ctx.globalAlpha = Math.max(0, a); drawSprite(ctx, bossP(), Math.round(M.x), Math.round(M.y), false, now, { moving:M.mv, left:M.left, noEmo:true }); ctx.restore(); }; }
{ const w0 = agcWhere; agcWhere = function(){ const r = w0(); if (r || !S || S.agOut || !meHmOn()) return r; return { w:'vil', x:ME_HM.x, y:ME_HM.y, a:1, mv:ME_HM.mv, left:ME_HM.left }; }; }   // 走回去的路上，左上那格鏡頭跟著你
{ const t0 = meText; meText = function(now){ if (S && !S.agOut && !S.q && meHmOn()) return '走回事務所'; return t0.apply(this, arguments); }; }
// 跑業務、上課出門的那一刻：走回去途中的你接著從那裡出發
{ const g1 = bizGo; bizGo = function(k, a, g){ const was = S.agOut; g1(k, a, g); if (S.agOut && S.agOut !== was) meHomeOut(); }; }
{ const c1 = classGo; classGo = function(k){ const was = S.agOut; c1(k); if (S.agOut && S.agOut !== was) meHomeOut(); }; }
