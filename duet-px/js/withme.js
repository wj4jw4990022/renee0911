// §I2-3d　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · withme.js：你陪他進屋裡（看書、陪小孩、吃晚餐、朋友家、酒館、交誼廳）、陪他回老家的時候，你真的在他旁邊（方絢 12/22「說陪看書 但根本沒人影」）
//   順序：答應陪他 → 一起走過去的，跟他一起進門；他已經在屋裡的，你從事務所走過去（左上那格跟著你走）→ 進門、出現在他旁邊 → 才問那一題
//   左上那格：在屋裡就畫跟大畫面同一間房間，不再是空的事務所
'use strict';
// key＝這次陪的是哪一晚、哪一棟；room＝他在哪棟；P＝你還在路上的路線（到了是 null）；t0＝你進門的時刻（只在這次開著的頁面裡，不存檔）
const WM = { key:'', room:'', P:null, i:0, d0:0, L:0, x:0, y:0, left:false, t0:0, t1:-1e9, load:0, W:null, wt:0 };
const wmTrip = h => !!h && h.act === 'visit' && !!h.tripMe && !S.agOut && !offline && !TRIP;   // 陪他回老家，人已經在老家（路上那兩段看 wmTripPos）
const wmCb = () => { const z = meWith(); return !!z && z.k === 'cb'; };   // 正在演一起去王都（branch.js 的 meWith）
// 他現在在屋裡、你正陪著他：回傳那一段；沒有就 null。看他人真的在哪棟，不看休閒的地點：他會先去酒館、回家吃晚餐，你也跟著
function wmIn(){ const h = H(); if (!h || offline || S.agOut || heroMap(h) !== 'vil' || !V.inside) return null; const z = meWith(); if (!z || z.k === 'cb' /* 一起去王都的演出，不是陪他進屋 */) return null;
  const g = lzNow(h); return V.inside !== 'office' || g && g[1] && g[0] === 'office' || WM.key && WM.room === 'office' ? z : null; }   // 他在事務所等你出門的那一下不算
// 你人到了、在他旁邊
const wmOn = () => !!S && !offline && (wmTrip(H()) || !!WM.key && !WM.P);
function wmTick(now){ if ((WM.P || WM.key) && wmCb()) { WM.P = null; WM.key = ''; } const lh = H(), lg = lh && lzNow(lh);
  if (lh && !offline && !WM.load) WM.load = !S.agOut && meWith() && lg && lg[1] && heroMap(lh) === 'vil' ? bzNow() || 1 : -1;   // 剛打開遊戲時你就在陪他：他是從屋裡接著演，你也是
  if (WM.load > 0 && (!meWith() || S.agOut || bzNow() - WM.load > .03)) WM.load = -1;
  const z = wmIn(); if (!z) { if (WM.key && !WM.P) { WM.key = ''; if (V.inside === WM.room) WM.t1 = now; } if (WM.P && !meWith()) return; if (WM.P && !V.inside) { wmWalk(); if (V.exiting) return;   // 你還沒走到、他先出來了：從你走到的地方接著去找他
      ME_F = { x:WM.x, y:WM.y, born:now - 1e3, last:now, left:WM.left, hx:WM.x, hy:WM.y }; ME_MEET.z = meWith(); ME_MEET.g = ''; ME_MEET.go = []; WM.P = null; WM.key = ''; } return; }
  const key = z.day + '|' + V.inside;
  if (key !== WM.key) { WM.key = key; WM.room = V.inside; WM.P = null; WM.t0 = now;
    if (WM.load > 0) { WM.t0 = now - 1e4; WM.load = -1; }
    else if (V.inside !== 'office') { const go = ME_MEET.go && ME_MEET.go.length ? ME_MEET.go.slice() : null, by = ME_F && (now - (ME_F.out || now) < 400), hm = !by && ME_HM && Math.abs(ME_HM.y - V_WALK) < 1 ? ME_HM : null; if (hm) ME_HM = null;   // 你正走回事務所、又答應陪他：從走到的地方轉身過去
      if (!by || go) { const s = by ? { x:ME_F.x, y:ME_F.y } : { x:hm ? hm.x : VD.office, y:V_WALK }; WM.P = [s, ...(go || meetPath(VD[V.inside], VT[V.inside] || 0))]; WM.d0 = bzNow(); WM.x = s.x; WM.y = s.y; } } }   // 他先到、已經在屋裡：你走過去
  if (WM.P && wmWalk()) { WM.P = null; WM.t0 = now; } if (!WM.P) { ME_MEET.z = z; ME_MEET.go = null; } }   // 你也進門了：等一下跟他一起走出來，不從事務所重走一次
// 走到哪了：跟你走回事務所同一個速度（agwalk.js meHomePos）；到門口回傳 true
function wmWalk(){ let s = Math.max(0, (bzNow() - WM.d0) * 24 * AGW_VIL * agSpdMul()); const P = WM.P;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b.x - a.x, b.y - a.y); if (Math.abs(b.x - a.x) > .3) WM.left = b.x < a.x;
    if (s <= l) { const k = l ? s / l : 1; WM.x = a.x + (b.x - a.x) * k; WM.y = a.y + (b.y - a.y) * k; return false; } s -= l; }
  return true; }
const wmHere = now => wmOn() || now - WM.t1 < 500 && !!V.inside && V.inside === WM.room;   // 在旁邊，或正要轉身走掉的那半秒
// 屋裡把你畫出來（map.js PIP_DRAW 各場景叫）：剛進門時往前走一步、淡淡出現；陪完要走了，轉身淡淡走掉。沒有陪就不畫，回傳 false
function wmMe(x, y, now, o){ if (!wmHere(now)) return false; const bye = !wmOn(); const k = bye ? 1 - (now - WM.t1) / 500 : wmTrip(H()) ? 1 : clamp((now - WM.t0) / 500, 0, 1), left = !!(o && o.left);
  ctx.save(); ctx.globalAlpha *= k; drawSprite(ctx, bossP(), x + Math.round((1 - k) * 10) * (left ? 1 : -1), y, !!(o && o.lie), now, Object.assign({ moving:k < 1, noEmo:true }, o, { left:bye ? !left : left }, k < 1 ? { armF:0 } : null));   /* 走進來、走掉時手上沒東西，不舉 */ ctx.restore(); return k >= 1; }
// 你也拿一本書看（藍色封面，外框兩格粗），跟他輪流翻頁
function wmRead(x, now, left){ if (!wmMe(x, 47, now, { left, expr:'happy' })) return; const bx = left ? x - 10 : x + 3, t = Math.floor((now + 1200) / 2500) % 4 === 3;
  hO(bx, 35, 7, 5, t ? '#f4eee0' : '#6eaadc'); pR(bx + 1, 35, 5, 5, '#f4eee0'); pR(bx + 3, 35, 1, 5, '#8b9bb4'); pR(bx + 1, 37, 1, 1, '#8b9bb4'); pR(bx + 5, 37, 1, 1, '#8b9bb4'); }
// 陪他在家吃晚餐：你坐在桌子另一邊，喝一杯熱的
function wmMeal(x, yb, now, left, seat){ if (!wmHere(now)) return; if (!seat) FD(MEAL_FS.mstool(), x - 6, yb); if (!wmMe(x, yb - 8, now, { left, expr:Math.floor(now / 2200) % 2 ? 'happy' : undefined, armF:Math.floor(now / 1100) % 4 === 0 ? 'cheek' : 'out' })) return;
  const sip = Math.floor(now / 1100) % 4 === 0, d = left ? -1 : 1; FD(MEAL_FS.mug(), sip ? (left ? x - 7 : x + 4) : left ? x - 9 : x + 6, yb - 8 - (sip ? 4 : 0)); flGrip(bossP(), x, yb - 8, sip ? 'cheek' : 'out', d); }
// 事務所裡：約好的那晚、跟朋友打牌、睡沙發，都畫交誼廳（跟設施頁同一間，office5.js of5Lounge）；原本只畫他一個人站在辦公桌前面
{ const o0 = PIP_DRAW.office; PIP_DRAW.office = function(h, now, c){ const lv = facLv('lounge'), z = lzOn(h); let W = lv && z && V.inside === 'office' ? of5Who() : null;
    if (W && ['bar', 'cards', 'sofa'].includes(W.hero)) { W.me = W.hero === 'bar' && wmOn() ? 'bar' : ''; WM.W = W; WM.wt = now; } else W = lv && now - WM.wt < 600 ? WM.W : null;   // 剛結束、正要走出去的那一下，還是同一間房間（不閃成辦公桌）
    if (!W) return o0.apply(this, arguments);
    const x0 = OFX, t0 = OF5_NOW; OFX = ctx; OF5_NOW = now;
    try { RM('bg_tavern', 0, 54); of5Lounge(lv, W); } finally { OFX = x0; OF5_NOW = t0; }
    if (W.hero === 'cards') wmMe(88, 49, now, { left:true, expr:'happy' }); if (W.hero === 'sofa') wmMe(62, 49, now, { left:false }); }; }
// ---------- 你還在路上 ----------
{ const f0 = meFollow; meFollow = function(now){
    if (WM.P && (!meWith() || S.agOut)) { const { x, y } = WM; WM.P = null; WM.key = ''; if (!S.agOut) { ME_LK = null; ME_F = null; meHomeGo(x, y, now, false); } }   // 走到一半他就散了：從走到的地方轉身回去
    if (WM.load > 0) return;   // 剛打開遊戲、他正要回到屋裡：你不從事務所重走一次
    f0(now); if (WM.P && !offline) { const x = Math.round(WM.x), y = Math.round(WM.y), sx = WM.x - x, sy = WM.y - y; ctx.translate(sx, sy); /* §K-順-2：跟勇者一樣走得滑 */ drawSprite(ctx, bossP(), x, y, false, now, { moving:G_MUL > 0, left:WM.left, noEmo:true }); ctx.translate(-sx, -sy); } }; }
// 陪他回老家，還在村子裡走的那兩段（去車站、下車走回事務所）你在哪（位置跟 trip.js trDraw 一樣）
function wmTripPos(){ const T = TRIP, h = H(); if (!T || !T.me || T.k !== 'visit' || S.agOut || !h || V.x == null) return null;
  if (T.ph === 'out' && T.st === 'drive' || T.ph === 'in' && T.st === 'coach') return { w:'vil', x:Math.min(T.cx, VW - 90 / AGC_K), y:V_WALK, a:1, mv:G_MUL > 0, coach:1 };   // 你們都在馬車上；鏡頭停在村口，不拍到村子外面的空白
  if (heroMapRaw(h) !== 'vil' || T.wild && T.tv == null) return null;   // 他還在野外走回來：你在事務所等
  if (T.ph === 'out' && ['walk', 'board'].includes(T.st) || T.ph === 'in' && ['off', 'walk', 'talk'].includes(T.st)) { const [x, y] = villagePos(h), L = T.ph === 'in' && T.st === 'off' ? false : V.left;
    if (T.ph === 'in') return { w:'vil', x:x + (L ? 18 : -18), y, a:1, mv:V.mv, left:L };
    const j = Math.min(1, (T.c - (T.tv ?? T.t0)) / 2500), tx = x - (L ? -18 : 18); return { w:'vil', x:VD.office + (tx - VD.office) * j, y, a:1, mv:V.mv || j < 1, left:j < 1 ? tx < VD.office : L }; }
  return null; }
{ const w0 = agcWhere; agcWhere = function(){ if (S && !S.agOut && !offline) { if (WM.P && !wmCb()) return { w:'vil', x:WM.x, y:WM.y, a:1, mv:G_MUL > 0, left:WM.left }; const t = wmTripPos(); if (t) return t; } return w0(); }; }
// 左上那格也看得到那輛馬車：開著的時候你坐在裡面，停在站上等的時候畫在你後面
{ const c0 = agcMe; agcMe = function(g, P, now){ const T = TRIP, hs = T && T.me && T.k === 'visit' && ART.ride && !offline && (P.coach || T.ph === 'out' && ['walk', 'board'].includes(T.st) || T.ph === 'in' && T.st === 'off');
    if (hs) { g.save(); g.globalAlpha = clamp((VD.gate + (P.coach ? 40 : 34) - T.cx) / (P.coach ? 24 : 20), 0, 1); drawRideSpr(g, 'coach_' + (P.coach && P.mv ? Math.floor(now / 170) % 4 : 0), Math.round(T.cx), V_WALK + 1, false); g.restore(); }
    if (!P.coach) c0(g, P, now); }; }
// ---------- 左上那格：畫同一間房間 ----------
//   場景只會畫在大畫布上：趁這一格屋裡還沒畫，先借大畫布左上角畫一次、拷下來、再把原本的放回去
const WM_C = { out:null, bak:null, ok:false, t:0 };
function wmSnap(now){ WM_C.ok = false; const h = H(); if (!h || S.agOut || !(BS.st === 'in' && bsOn() /* §D4-2d 坐在他床邊 */ || wmOn() && !wmTripPos() && (wmTrip(h) || wmIn()))) return; const c = pipCtx(h); if (!c || !PIP_DRAW[c.k]) return;
  if (!WM_C.out) for (const k of ['out', 'bak']) { const e = WM_C[k] = document.createElement('canvas'); e.width = 180; e.height = 62; }
  const b = WM_C.bak.getContext('2d'), o = WM_C.out.getContext('2d'), hs = HERO_SCR, ht = HERO_TOP, nb = typeof G5_PB !== 'undefined' ? G5_PB.length : 0; b.clearRect(0, 0, 180, 62); b.drawImage(cv, 0, 0, 180, 62, 0, 0, 180, 62);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.rect(0, 0, 180, 62); ctx.clip(); ctx.clearRect(0, 0, 180, 62); ctx.translate(-2, 62 - 54 * 1.82 + 6); ctx.scale(1.82, 1.82);   // 跟事務所那格同一個大小
  try { ctx.save(); BS.snap = 1; RM_LAST = -1; PIP_DRAW[c.k](h, now, c); WM_C.ok = true; WM_C.t = now; WM_C.dim = RM_LAST === now; } catch (e) { if (!scnErr++) console.error(e); } finally { BS.snap = 0; ctx.restore(); }
  o.clearRect(0, 0, 180, 62); o.drawImage(cv, 0, 0, 180, 62, 0, 0, 180, 62); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, 180, 62); ctx.drawImage(WM_C.bak, 0, 0); ctx.restore();
  HERO_SCR = hs; HERO_TOP = ht; if (typeof G5_PB !== 'undefined') G5_PB.length = nb; }
{ const d0 = drawPip; drawPip = function(now){ try { if (S) { wmTick(now); wmSnap(now); } } catch (e) { if (!scnErr++) console.error(e); } return d0.apply(this, arguments); }; }
{ const m0 = meCard; meCard = function(now){ const c = $('meSc'), q = S && S.q, v = q ? qWho(q) : null; if (!c || offline || !WM_C.ok || now - WM_C.t > 300 || (v && !v.hero && v.p && !bsOn())) return m0(now);
    const t = meText(now), te = $('meT2'); if (te && te.textContent !== t) te.textContent = t;
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 180, 62); g.drawImage(WM_C.out, 0, 0);
    const hr = hourOf() % 24; if ((hr >= 19 || hr < 6) && !WM_C.dim) { g.fillStyle = 'rgba(20,24,60,.28)'; g.fillRect(0, 0, 180, 62); } }; }   // 新畫的房間自己有燈光，不再蓋一層
{ const t0 = meText; meText = function(now){ const h = S && H(); if (h && !S.q && (wmTrip(h) || wmTripPos())) return TRIP && TRIP.ph === 'in' ? `和${h.name}從老家回來` : `陪${h.name}回老家`; return t0.apply(this, arguments); }; }
