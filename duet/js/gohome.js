// §I7-15-1 §B7-8-1 §K2-6-5 §K2-6-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gohome.js：結婚後，約會結束跟伴侶一起走回家；家裡看得到伴侶（方絢 1/1「結婚後 約會結束後跟伴侶一起走回家，家裏要有伴侶的身影」）
//   順序表 專案資料夾 改動日誌/伴侶約會後一起回家…md
//   一起回家：說「我們回家吧」→「嗯，回家。」→ 伴侶走在他前面一點，兩人走回家 → 伴侶先進門 → 他頭上跳「團聚」→ 他進門
//   只有「看到兩人走到家門口」才給團聚（方絢 1/1 選「要看到才給」）；數字和哪一週開始在 kin.js kinReun
//   他臨時有別的事：伴侶說「那我先回家等你。」，自己走回家進門，這次沒有團聚
// GH＝正在演的這一段（只在記憶體，不存檔）；h.mtIn＝伴侶這一週晚上已經回到家（dk），之後不再出現在路上
'use strict';
let MF = null, GH = null, GH_T = 0, MT_D = null, MT_X = { x:null, at:0 };
const ghMate = (n, h) => { const m = kinMate(h || H()); return !!m && m.alive && !!n && n.id === m.id; };
const ghEve = n => !offline && ghMate(n) && hourOf() >= 16;   // 晚上才回家；白天道別照舊走開
const ghL1 = () => SIX('時間不早了，我們回家吧。', '……回家了啦。手給我，路很暗。', '走！我們回家！！', '……好睏。一起回家吧。', '天、天黑了……我們一起回家好不好？', '回家嘍！今天也要一起走。');
const GH_L2 = '嗯，回家。', GH_L3 = '那我先回家等你。', GH_L4 = '我先回店裡了，晚點見。';
const ghShop = n => n.role === 'tavern' && hourOf() < 21;   // 酒館老闆 21 點前還要顧店

// ---------- 路線：從 (x, 第 t 層) 走到家門前的路上，要換層就走階梯（跟勇者同一套階梯）；door＝再走上門前小路 ----------
function ghPath(x, t, st, y, door){ const P = [[x, y != null ? y : V_WALK + VOFF[t]]], X = VD.home, T = VT.home || 0;
  if (st) { t = st.to; x = st.x1; P.push([x, V_WALK + VOFF[t]]); }
  for (let i = 0; i < 4 && t !== T; i++) { const nx = t + Math.sign(T - t), a = Math.min(t, nx), up = t === a, SA = stairOf(a, up, x, X); P.push([up ? SA.lo : SA.hi, V_WALK + VOFF[t]]); x = up ? SA.hi : SA.lo; P.push([x, V_WALK + VOFF[nx]]); t = nx; }
  P.push([X, V_WALK + VOFF[T]]); const n = P.length; if (door) { const d = vDoor('home'); P.push([X, V_DOOR + VOFF[T]]); if (d) P.push([d.dx, d.dy + VOFF[T]]); }
  P.road = n; return P; }
const ghLen = (P, n) => { let L = 0; for (let i = 1; i < (n || P.length); i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
function ghAt(P, s){ for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b); if (s <= L && L > 0) return { x:a + (c - a) * s / L, y:b + (d - b) * s / L, left:c < a }; s -= L; } const e = P[P.length - 1]; return { x:e[0], y:e[1], left:true }; }
const ghRem = h => { const q = V.st ? villagePos(h) : null; return ghLen(ghPath(q ? q[0] : V.x, V.t || 0, V.st, q ? q[1] : null)); };

// ---------- 開始、換成伴侶自己走 ----------
// k：talk＝先說話（河邊約會演完）、walk＝一起走、door＝到了門口、solo＝伴侶自己走回家
function ghStart(k, n, x, t, o){ homeSync(H()); if (VD.home == null) return; const P = ghPath(x, t, null, null, 1); const sd = Math.sign(P[P.road - 2][0] - VD.home) || -1;   // 他停在門口旁邊，讓伴侶先進門
  GH = Object.assign({ k, n, h:H(), P, sd, road:ghLen(P, P.road), all:ghLen(P), s:0, p:0, r:0, a:1, x, t }, o); }
function ghSolo(surp){ if (!GH) return; GH.k = 'solo'; GH.p = 0; GH.r = 0; GH.surp = surp ? 1 : 0; }
// 道別的對象是伴侶：走回家，不走出畫面（wrap.js wpGo）
function ghGo(n, x, surp){ if (!ghEve(n) || ghShop(n)) return false; ghStart('solo', n, x, V.t || 0, { surp:surp ? 1 : 0 }); return !!GH; }
// 村口說完「歡迎回來！」（map.js drawVilGuests）：傍晚以後就走回家，不會走到一半不見
function ghWel(n){ if (GH || !ghEve(n) || !mtSch(n) || hourOf() < MT_L - .6) return false; ghStart('solo', n, VD.gate - 24, 0); return !!GH; }
function ghDone(h){ const G = GH; GH = null; if (h) h.mtIn = dk(); return G; }
const ghOn = h => !!GH && GH.k !== 'solo' && h === GH.h && !offline;
const ghStop = () => !!GH && (GH.k === 'talk' || GH.k === 'door') && !GH.out && tfSeen(V.x, V_WALK + VOFF[V.t || 0]);   // 說話、到門口那幾秒時鐘停住（看得到才停）
const ghBreak = h => heroMap(h) !== 'vil' || heroHidden(h) || V.x == null || !!V.inside || wpUrgent(h) || ['dead', 'retired', 'left', 'dying', 'bed'].includes(h.act);

// ---------- 每一格往前（wrap.js 的時鐘那層叫） ----------
function ghFrame(){ const now = performance.now(), dt = Math.min(100, now - (GH_T || now)); GH_T = now; const G = GH, h = S && H(); if (!G || !h) return;
  if (offline || G.h !== h || !G.n.alive || !ghMate(G.n, h)) { GH = null; return; }
  if (LFE) return;   // 別的大事演出正在演：先停著
  if (G.k === 'solo') { if (G.n && heroMap(h) !== 'vil') { ghDone(h); return; } if (wpBusy() && tfSeen(ghAt(G.P, G.s).x, ghAt(G.P, G.s).y)) return; G.p += dt; if (G.p < (G.surp ? 1000 : 0)) return; G.s += TF_V * dt; if (G.s >= G.all) { G.a -= dt / 400; if (G.a <= 0) ghDone(h); } return; }
  if (ghBreak(h)) { const u = !V.inside && heroMap(h) === 'vil' && wpUrgent(h); if (u) say(wpLine('rush', h)); ghSolo(u); return; }
  const bz = wpBusy(); if (bz && G.k !== 'walk') return;   // 暫停、選單、問題框開著：說話和到門口停著等；走路時他還在慢慢走，伴侶照樣跟著走。都不算進下面的保險時間（檢查員 1/1）
  if (!bz && (G.r += dt) > (G.k === 'walk' ? 90000 : 25000)) { if (G.k === 'door') ghEnd(h); else ghSolo(); return; }   // 卡住了（只是保險）：各走各的
  if (G.k === 'talk') { if (G.p >= 600 && G.p < 700 && G.said && heroTalking()) return; G.p += dt;
    if (!G.said && G.p >= 500) { G.said = 1; if (BUB.h === h) BUB.q = []; say(ghL1()); } if (G.p >= 3400) { G.k = 'walk'; G.r = 0; } return; }
  if (G.k === 'walk') { const want = G.road - Math.max(0, ghRem(h) - 15), v = V_SPD * 1.8 * Math.min(G_MUL, 30) * dt / 1000, ds = Math.min(v, Math.max(0, want - G.s)); G.s += ds; G.mv = ds > .01;
    if (!V.st && !V.pk && (V.t || 0) === (VT.home || 0) && Math.abs(V.x - VD.home - G.sd * 14) < 3 && Math.abs(V.y - V_WALK) < 1 && G.s >= G.road - 16) { G.k = 'door'; G.p = 0; G.r = 0; } return; }
  // door：伴侶先進門，再跳團聚，他才進門
  if (!tfSeen(V.x, V_WALK + VOFF[V.t || 0])) { ghEnd(h); return; }   // 你沒在看：不給，直接進門
  if (G.s < G.all) { G.s += TF_V * dt; return; } if (G.a > 0) { G.a = Math.max(0, G.a - dt / 400); return; }
  G.p += dt; if (!G.got) { G.got = 1; kinReun(h, 10, G.n.id); try { renderAll(); } catch (e) {} ev('good', '團聚', `${h.name}和${G.n.name}一起走回家，下週起三週攻擊 +10%`); }
  if (G.p >= 3100) ghEnd(h); }
function ghEnd(h){ const G = ghDone(h); if (ghShop(G.n)) h.mtIn = 0;   /* 待一下就回去顧店 */ if (G.stay && hourOf() < 21.9 && !(typeof bigAny === 'function' && bigAny()) /* 有大事要找你談：照舊去事務所門口 */) { h.lzWant = { day:dk(), k:'sleep' }; if (typeof bqLzSwap === 'function') bqLzSwap({ key:'daily' }); h.ckIn = [dk(), 'home']; } }   // 河邊約會早早演完：那晚兩個人待在家裡，不再出門

// 兩人正在回家：別的大事演出先排著，到家再演（lifev.js）
{ const p0 = lfePend; lfePend = function(){ if (GH && GH.k !== 'solo') return; return p0.apply(this, arguments); }; }

// ---------- 他往哪走：一起走到家門前的路上、到門口等伴侶進去 ----------
{ const g0 = vilGoal; vilGoal = function(h){ if (ghOn(h) && !ghBreak(h)) { const k = GH.k === 'talk'; if (k) { VD.__gh = V.x; VT.__gh = V.t || 0; } else { VD.__gh = VD.home + GH.sd * 14; VT.__gh = VT.home || 0; } return ['__gh', 0]; } return g0.apply(this, arguments); }; }
const ghTxt = h => ghOn(h) ? `和${GH.n.name}一起走回家` : '';

// ---------- 畫 ----------
function ghDraw(now){ const G = GH, h = H(); if (!G || !h || offline || LFE || heroMap(h) !== 'vil') return;
  const q = ghAt(G.P, G.s), T = G.k === 'talk', sp = G.k === 'solo' && G.p < 1000 && G.surp, mv = T || sp ? false : G.k === 'walk' ? !!G.mv : G.s < G.all, left = T || sp ? V.x < q.x : G.k === 'walk' && !G.mv ? V.x < q.x : q.left;
  if (G.a > 0) { flA(G.a, () => drawSprite(ctx, G.n, q.x, q.y, false, now, { moving:mv, left, noEmo:true, expr:sp || G.k === 'solo' ? undefined : 'happy' })); const um = G.k === 'door' ? 0 : f9UmbIf(G.n, q.x, q.y, now, mv, left);
    if (sp) emoAt('驚訝', q.x, q.y - 22 - um, now); else if (T && G.p >= 900 && G.p < 2600) tfSay(q.x, q.y - 34 - um, GH_L2); else if (T && G.p >= 2600 || G.k === 'walk' && now % 5200 < 1500) emoAt('戀愛', q.x, q.y - 22 - um, now); }
  if (G.k === 'door' && G.got) { const [x, y] = villagePos(h); kinNum(x, y - 34, ['攻擊 +10%', '團聚・下週開始・三週', 0], G.p); lfeHearts(x, y - 22, G.p, now, 2); } }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0.apply(this, arguments); try { ghDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 另外畫的、已經回到家的：不在路上再畫一個（wrap.js wpGuest → map.js guestIds）
const ghGuest = () => { const a = [], h = S && H(); if (MF) a.push(MF.n.id); if (GH) a.push(GH.n.id); else if (h && h.mtIn === dk() && kinMate(h)) a.push(h.partner); return a; };

// ---------- 河邊約會演完，接著一起回家 ----------
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, T = L && L.k === 'dly' && L.it.T.k === 'date' ? L.it.T : null, r = e0.apply(this, arguments);
  try { const h = H(), n = T && npc(T.pid); if (T && !LFE && !LFE_CU && !offline && h && ghMate(n, h) && !ghBreak(h)) ghStart('talk', n, V.x + 14, V.t || 0, { stay:1 }); } catch (e) { GH = null; console.error(e); } return r; }; }

// ================= §K2-6-5 家裡看得到伴侶：吃飯、煮飯、休息、看書 =================
// 伴侶幾點回家、幾點出門（map.js vSch）：傍晚 17:24 回來，早上 7:12 出門；酒館老闆晚上要顧店，照原本的時間
const MT_L = 17.4, MT_O = 7.2, mtSch = n => ghMate(n) && n.role !== 'tavern' && !mtPond();
// 今晚要在池塘邊約會：伴侶照原本的時間待在外面等，不先回家（不然會從家裡一下子跑到池塘邊）；約會取消了那晚也照原本的時間回家
let MT_P = -1; const mtPond = () => { if (S.tev && S.tev.k === 'date' || typeof rwP === 'function' && rwP('date')) MT_P = dk(); return MT_P === dk(); };
const mtGo = h => { const z = lzOn(h); return !!z && z.k === 'date' && z.id === h.partner && !z.done && !lzByed(z) && !lzDnWait(h, z); };   // 吃完晚餐，正要一起出門約會
// 今晚只是因為「道別過」才從路上收起來的：回到家了照樣算在家
const mtByed = n => { const z = S.lz; return !!z && z.day === dk() && z.id === n.id && lzByed(z) && !(WR && WR.n === n) && !(WR_N && WR_N.n === n); };
// 伴侶現在在不在屋裡
function mtHome(h){ const n = kinMate(h); if (!n || !n.alive || offline || h !== H() || GH || MF || (n.sick || 0) > dk() || CKB.sofa(h)) return null; if (h.mtIn === dk()) return n;
  const hr = hourOf(), p = vilPos.get(n.id); if (!(hr < MT_O || hr >= (mtSch(n) ? MT_L : 23.4)) || !(V.inside === 'home' && mtGo(h)) && !mtByed(n) && guestIds().includes(n.id)) return null;
  if (!mtSch(n) && p && !p.in && (hr >= 23.4 || hr < .6)) return null;   // 酒館散場，還在走回來
  if (hr >= 6 && hr < MT_O && p && !p.in) return null;   // 早上已經出門、在路上了
  return p && !p.in && hr >= MT_O && hr < MT_L + 1 && tfSeen(p.x, (p.y ?? V_WALK) + VOFF[p.t || 0]) ? null : n; }   // 還在路上走回來
const mtSp = (n, x, y, now, o) => drawSprite(ctx, n, Math.round(x), Math.round(y), false, now, Object.assign({ moving:false, noEmo:true }, o));
// 坐在旁邊一起吃：凳子、手上一杯熱的，跟他錯開時間喝
function mtEat(n, x, now, left){ const sip = Math.floor((now + 900) / 1200) % 4 === 0, d = left ? -1 : 1; FD(MEAL_FS.mstool(), x - 6, 48); mtSp(n, x, 40, now, { left, expr:Math.floor(now / 2400) % 2 ? 'happy' : undefined, armF:sip ? 'cheek' : 'out' }); FD(MEAL_FS.mug(), sip ? (left ? x - 7 : x + 4) : left ? x - 9 : x + 6, 40 - (sip ? 4 : 0)); flGrip(n, x, 40, sip ? 'cheek' : 'out', d); }
// 休息時站在離他遠的那一邊；他走過來就慢慢走開讓路，不疊在一起
function mtStand(h, n, now){ const s = typeof LS !== 'undefined' && LS && LS.rm === 'home' ? LS : null, R = LS_RM[h.house ? 'own' : rentK(h) || 'cot'] || LS_RM.cot, hx0 = s && lsX(s) != null ? lsX(s) : h.house ? 58 : 38, hx = s && s.act === 'sweep' && s.t >= s.tw ? R.sw[0] + (R.sw[1] - R.sw[0]) * (s.k || 0) : hx0, A = 30, B = 74, dt = Math.min(100, now - MT_X.at);
  if (MT_X.x == null || now - MT_X.at > 1500) { MT_X.x = Math.abs(hx - A) > Math.abs(hx - B) ? A : B; MT_X.to = MT_X.x; } MT_X.at = now;
  if (Math.abs(hx - MT_X.to) < 22) MT_X.to = MT_X.to === A ? B : A;
  const d = MT_X.to - MT_X.x, mv = Math.abs(d) > .5; MT_X.x += Math.sign(d) * Math.min(Math.abs(d), .03 * dt); mtSp(n, MT_X.x, 47, now, { moving:mv, left:mv ? d < 0 : hx < MT_X.x, expr:'happy' }); return MT_X.x; }
{ const r0 = rmDimK; rmDimK = function(k, now){ const f = MT_D; MT_D = null; if (f) try { f(); } catch (e) { if (!scnErr++) console.error(e); } return r0.apply(this, arguments); }; }   // 先畫伴侶，燈光再蓋上去
const MT_K = {
  meal:(h, n, now) => { const w = wmHere(now) && hourOf() >= 12, k = rentK(h); if (h.house) mtEat(n, 41, now, false); else if (k === 'dorm') mtEat(n, w ? 20 : 68, now, !w); else if (k === 'stable') mtEat(n, 78, now, true); else mtEat(n, w ? 38 : 60, now, false); },
  cook:(h, n, now) => mtSp(n, wmHere(now) ? 82 : 60, 47, now, { left:true, expr:'happy' }),
  home:(h, n, now) => { const x = mtStand(h, n, now); return () => { if (now % 7000 < 1600 && !(LS && LS.talk) && !CKB.fight(h)) emoAt('戀愛', x, 26, now); }; },
  read:(h, n, now) => { const w = wmHere(now); mtSp(n, h.house ? kidHere(h) ? 80 : w ? 26 : 78 : w ? 84 : 66, 47, now, { left:!(h.house && !kidHere(h) && w), expr:'happy' }); },
};
Object.keys(MT_K).forEach(k => { const p0 = PIP_DRAW[k]; PIP_DRAW[k] = function(h, now){ let n = null, top = null; try { n = mtHome(h); } catch (e) { if (!scnErr++) console.error(e); } MT_D = n ? () => { top = MT_K[k](h, n, now); } : null; try { return p0.apply(this, arguments); } finally { MT_D = null; if (typeof top === 'function') top(); } }; });

// ================= §I7-15-2 在家吃完晚餐，兩人一起出門約會：伴侶跟在他後面走，不會到了才冒出來 =================
// MF＝跟著走的伴侶（只在記憶體）：tr 是他走過的路，伴侶走在 16 格後面；到了約會的地方再走到他旁邊，接 map.js lzGuest
let MF_IN = false; const MF_D = 16;
const mfPos = () => MF.tr[0];
function mfStep(M, go){ const T = M.tr; M.mv = go > .05;
  while (go > 0 && T.length > 1) { const a = T[0], b = T[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.abs(b[0] - a[0]) > .01) M.left = b[0] < a[0]; if (l <= go) { T.shift(); go -= l; } else { T[0] = [a[0] + (b[0] - a[0]) * go / l, a[1] + (b[1] - a[1]) * go / l]; go = 0; } } }
function mfFrame(h){ if (!h || offline || GH || heroMap(h) !== 'vil' || V.x == null || heroHidden(h)) { MF = null; MF_IN = false; return; }
  if (V.inside && !(MF && MF.end != null)) { MF = null; MF_IN = V.inside === 'home' && hourOf() >= MT_L && !!mtHome(h); return; }
  const n = kinMate(h), in0 = MF_IN; MF_IN = false; if (LFE) { MF = null; return; }
  const [x, y] = villagePos(h);
  if (!MF) { if (!in0 || !n || !n.alive || !mtGo(h)) return; MF = { n, tr:[[x, y]], a:0, at:performance.now() }; }
  const M = MF, now = performance.now(), dt = Math.min(100, now - M.at); M.at = now; if (n !== M.n || !n.alive) { MF = null; return; }
  M.a = Math.min(1, M.a + dt / 300); const q0 = mfPos();
  if (WR) { MF = null; return; }
  if (M.end == null && !mtGo(h) && !V.st && Math.abs(V.y - V_WALK) < 1) { M.end = V.t || 0; M.tr.push([x, y]); }   // 不去了：把剩下那一小段走完、踏上路面，伴侶自己回家
  if (M.end != null) { if (M.tr.length < 2) { MF = null; if (ghEve(n)) ghStart('solo', n, q0[0], M.end); return; } mfStep(M, TF_V * dt); return; }
  if (lzAt(h, 'date')) { const d = V.x + 16 - q0[0], ty = V_WALK + VOFF[V.t || 0]; M.mv = true; M.left = d < 0; const s = TF_V * dt; if (Math.abs(d) <= s && Math.abs(q0[1] - ty) < 1) { MF = null; return; } M.tr = [[q0[0] + Math.sign(d) * Math.min(s, Math.abs(d)), ty]]; return; }
  const T = M.tr, e = T[T.length - 1]; if (Math.hypot(x - e[0], y - e[1]) > .2) T.push([x, y]);
  let L = 0; for (let i = 1; i < T.length; i++) L += Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]);
  mfStep(M, L - MF_D); }
function mfDraw(now){ const M = MF, h = H(); if (!M || offline || LFE || heroMap(h) !== 'vil') return; const [x, y] = mfPos(); flA(M.a, () => drawSprite(ctx, M.n, x, y, false, now, { moving:!!M.mv, left:!!M.left, noEmo:true, expr:'happy' })); const um = f9UmbIf(M.n, x, y, now, !!M.mv, !!M.left); if (now % 5200 < 1500) emoAt('戀愛', x, y - 22 - um, now); }
{ const f0 = ghFrame; ghFrame = function(){ f0(); try { if (S && H()) mfFrame(H()); } catch (e) { MF = null; console.error(e); } }; }
{ const d0 = ghDraw; ghDraw = function(now){ d0(now); mfDraw(now); }; }
{ const l0 = lzGuest; lzGuest = function(now){ if (MF || GH && S.lz && GH.n.id === S.lz.id) return; return l0.apply(this, arguments); }; }   // 還在走過來：先不畫站在旁邊的那個

// ================= §K2-6-6 結婚後家裡換成雙人床（方絢 1/1 看草圖選「可以，照這張做」） =================
// 租的單人房、租的小屋、自己買的房子；大通鋪、馬廄維持單人床（方絢 1/1 選）。床在家裡每個畫面都是同一張，不會睡覺才變大
// DB＝這一格畫過雙人床：躺下、撐起來吃藥照這張床的被子畫；別的地方（老家、分部、診所）的床不受影響
let DB = null; const DB_M = [];   // DB_M：這一格要躺在裡面那邊的伴侶
const dbKind = h => { const n = kinMate(h); if (!n || !n.alive) return ''; if (h.house) return 'own'; const k = rentK(h); return k === 'single' ? 'single' : k ? '' : 'cot'; };
const DB_C = { own:{ W:'#c8763c', W2:'#9a5428', B:'#e84537', B2:'#a82a30', L:'#f47a68', R:54 }, single:{ W:'#eaa56c', W2:'#bd6c4a', B:'#6c8a68', B2:'#4e6a50', L:'#8aa884', R:54 } }; DB_C.cot = Object.assign({}, DB_C.single, { R:48 });
function dbBed(h, now){ const k = dbKind(h); DB = null; DB_M.length = 0; if (!k) return false; dbBase(DB_C[k]); dbBlanket(DB_C[k]); DB = { k, now }; return true; }
function dbBase(c){ const K = FINK, R = c.R; pR(2, 14, 9, 33, K); pR(4, 16, 5, 29, c.W); pR(7, 16, 2, 29, c.W2); pR(9, 19, R - 10, 27, K); pR(9, 21, R - 12, 21, '#f4eee0'); pR(9, 41, R - 12, 3, c.W2); pR(R - 7, 44, 6, 4, K); pR(3, 45, 7, 3, K);
  [21, 32].forEach(y => { pR(9, y - 2, 11, 12, K); pR(11, y, 8, 8, '#ffffff'); pR(11, y + 6, 8, 2, '#c8d4e8'); }); }
function dbBlanket(c){ const R = c.R; pR(19, 17, R - 19, 26, FINK); pR(21, 19, R - 23, 22, c.B); pR(21, 19, 3, 22, '#fff6e8'); pR(24, 21, R - 28, 1, c.L); pR(24, 29, R - 26, 1, c.B2); pR(24, 38, R - 26, 3, c.B2); }
const dbHead = (p, x, y, now, o) => drawSprite(ctx, p, x, y, true, now, Object.assign({ moving:false, noEmo:true }, o));
const dbClip = (w, f) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, 54); ctx.clip(); try { f(); } finally { ctx.restore(); } };
// 撐起來坐著（在家養傷喝藥水）：只蓋外面那半邊的被子，臉不會被蓋住
const dbIs = now => !!DB && DB.now === now;
const dbTop = (h, now) => { if (!DB || DB.now !== now) return false; const c = DB_C[DB.k], R = c.R; pR(19, 30, R - 19, 13, FINK); pR(21, 32, R - 23, 9, c.B); pR(21, 32, 3, 9, '#fff6e8'); pR(24, 33, R - 28, 1, c.L); pR(24, 38, R - 26, 3, c.B2); return true; };
function dbMate(h, now){ if (!DB || DB.now !== now) return null; const n = mtHome(h); if (n) DB_M.push(n); return n; }
function dbLie(h, x, now, blk){ if (!DB || DB.now !== now || blk !== 'blk_house' && blk !== 'blk_rent') return false;
  dbClip(21 + x - 17, () => { DB_M.forEach(n => dbHead(n, x, 29, now)); dbHead(h, x, 39, now, { expr:pipHurt(h) || pipTired(h) ? 'sick' : undefined });
    if (pipHurt(h)) { pR(x - 7, 27, 2, 10, '#f4eee0'); pR(x - 7, 30, 1, 1, '#e84537'); } else if (pipTired(h)) pR(x - 7, 27, 2, 10, '#a8d4f0'); });
  dbBlanket(DB_C[DB.k]); return true; }
