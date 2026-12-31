// §D4-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · hurt_mem.js：受重傷後的回憶（方絢 12/22 草圖、事件順序表「可以」；草圖 專案資料夾 受傷後的回憶/）
//   ① 傷好後走過以前受重傷的地方：停下來「！」→ 畫面暗一點、前面地上淡淡浮出他當時躺著的樣子 → 說一句 → 淡掉、點一下頭 → 繼續走
//   ② 傷好後第一次打倒同一種怪：怪照平常倒下淡掉 → 「！」→ 高舉武器跳兩下、旁邊星星、說「這次換我贏了！」→ 相框、白閃 → 照片停一下 → 縮小飛進相簿
// 每次受重傷兩段最多各演一次；只記最近一次（還沒演完又受重傷，舊的就不演了）。離線、看不到的時候不演，也不算演過。
// h.hm（存檔）＝{ z 哪一區, c 第幾層, x 在哪裡, foe 哪種怪, how 怎麼活下來的（priest 請神官／pass 路過的人救／walk 自己走回來）, d 哪個月, p ①演過, w ②演過 }；不在野外受傷沒有 z，不是被怪打傷沒有 foe
// 演出只放在這個頁面裡（不存檔）；時鐘停住的做法跟性格動作（trait_act.js）一樣。
'use strict';
let HM = null, HMP = null;   // HM＝正在演的；HMP＝剛打倒那種怪，等這一下打完就開演
let HM_O = null, HM_HOW = null, HM_SRC = null, HM_CHK = 0, HM_LAST = -1e9;   // HM_O：正在結算的委託；HM_CHK：問「現在能不能演」時，不把自己算進去（bubq.js bqHide）
const HM_LINE = { pass:'我以前在這裡倒下過。', priest:'那次多虧你請神官救我。', walk:'我以前在這裡受過重傷。' };
const HM_T1 = { ghost:600, say:1200, out:3900, nod:4650, end:5100 }, HM_T2 = { up:1000, snap:1230, say:1250, frame:3000, shot:3420, fly:4870, got:5470, end:6500 };
const hmK = (t, a, b) => clamp((t - a) / (b - a), 0, 1), hmEase = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const hmOn = () => !offline && !!(HM || HMP);   // 演的時候：時鐘、怪、篷車都停住
const hmShown = () => !!HM && !HM_CHK && HM.t >= 0;

// ---------- 記下來：在哪裡、被哪種怪、怎麼活下來的 ----------
const hmNm = nm => String(nm || '').replace(/^(?:發狂的|躲在暗處的|帶頭的|頭目)+/, '');
// 同一種怪：夜行版、發狂的都算原本那種；守門有自己的勝利畫面、魔王有自己的結局，都不記
function hmKey(nm){ nm = hmNm(nm); if (!nm || nm === '魔王' || nm === BOSS.n || nm === BOSS2.n || GATE_N.includes(nm)) return null;
  for (let z = 0; z < NIGHT_NM.length; z++) { const i = NIGHT_NM[z].indexOf(nm); if (i >= 0) return MON_NAMES[z][i]; } return nm; }
function hmSrc(h, why){ if (h.pkSrc) { const p = h.pkSrc; h.pkSrc = null; return p; }   /* §D4-逃：記決定撤退那裡 */ const o = HM_O, s = {};
  if (offline) { const z = o ? o.z : h.zone; if (z >= 0 && ZONES[z] && !(o && MSPOT[o.ag])) { const r = ZONES[z].rect0; s.z = z; s.c = (o ? o.cell : h.cell) || 0; s.x = Math.round((r[0] + r[2]) / 2); } }   // 離線沒有真的走到哪，記那一層的中間
  else if (!inVil(h)) { const z = routeOf(h.x); if (z >= 0) { s.z = z; s.c = layY(h.y); s.x = Math.round(h.x); } }
  const m = /^在.+?被(.+)(?:打成重傷|打倒|圍攻|打傷|咬傷)$/.exec(String(why || '')), foe = hmKey(o ? o.res && o.res.foe : m && m[1]); if (foe) s.foe = foe; return s; }
{ const r0 = resolveMission; resolveMission = function(){ HM_O = H().mission || null; try { return r0(); } finally { HM_O = null; } }; }   // 結算時委託已經從他身上拿掉，先記著
{ const j0 = injure; injure = function(kind, why){ const h = H(), n0 = h && h.heavyN, s = kind === 'heavy' && h ? HM_SRC || hmSrc(h, why) : null; j0(kind, why);
  if (!s || H() !== h || h.heavyN === n0) return;   // 第 1 個月不會受傷：沒有真的重傷就不記
  HM = HMP = null; if (s.z != null || s.foe) h.hm = Object.assign({}, s, { how:HM_HOW || 'walk', d:S.day }); else delete h.hm; }; }
{ const n0 = nearDeath; nearDeath = function(why, z){ const h = H(), s = hmSrc(h, why); HM_SRC = s; HM_HOW = offline ? 'walk' : 'pass'; try { n0(why, z); } finally { HM_SRC = HM_HOW = null; } if (h.act === 'dying') h.hmF = s; }; }   // 倒下還在等你選：先記著（關掉重開也在）
{ const d0 = dyingChoose; dyingChoose = function(k){ const h = H(); HM_SRC = h.hmF || null; HM_HOW = k === 1 ? 'priest' : 'pass'; delete h.hmF; try { d0(k); } finally { HM_SRC = HM_HOW = null; } }; }

// ---------- 什麼時候演 ----------
const hmBusy = () => { HM_CHK = 1; try { return wpBusy() || mapCovered(); } finally { HM_CHK = 0; } };   // 問題框、大事、選單、小卡、教學框、暫停
const hmOther = h => !!(TA || GWIN || elOn() && elOn().mimic || EL_DOWN || TS || WR || CH || V.look || tfOther() || (typeof FORKFX !== 'undefined' && FORKFX));   // 別的演出正在演、鏡頭在看別的地方
const hmSee = h => !heroHidden(h) && heroMap(h) === 'wild' && tfSeen(h.x, h.y);
const hmTutOn = () => { const b = $('tutB'); return taTut() || !!(b && !b.hidden); };   // 教學框掛著：這次不演、不算演過，下次再演（框可能掛很久，不能停著時鐘等）
const hmWhere = h => [h.act, h.zone, h.act === 'hunt' ? h.cell : '', h.gateGo].join('|');   // 他在做什麼、在哪一區哪一層：變了＝你叫他去做別的
const hmZn = h => { const z = h.act === 'mission' && h.mission ? h.mission.z : h.zone; return ZONES[z] ? ZONES[z].n : '野外'; };
// ② 打倒一隻（combat.js mStep 直接叫；野外在下面包，精英怪和寶箱怪在 map.js eliteWin 叫）
function hmKill(nm, h, fx){ const M = h && h.hm; if (h && (h.gateDk === dk() || famGrief(h) || pkBusy())) return;   // 合成一版 12/22：打守門那天有守門自己的勝利畫面和那句話，這段留到下次打倒再演
  if (offline || HM || !M || M.w || !M.foe || h !== H() || hmKey(nm) !== M.foe) return;
  const s0 = fx && fx.seg && fx.seg[0]; HMP = { h, nm:hmNm(nm), at:hmWhere(h), zn:hmZn(h), left:!!s0 && s0.x < h.x, till:fx ? fx.t + Math.max(fxDly(fx) * 1000 + 1150, taFxMs(fx)) : 0 }; }   // till：倒下淡掉、傷害數字飄完
{ const k0 = monKilled; monKilled = function(h, m, M, r, fx, side){ k0(h, m, M, r, fx, side); if (!side) pkAfter(() => hmKill(M.nm, h, fx)); }; }   // side＝旁邊被掃到的，他還在跟面前那隻打，不演
// ① 走到那個地方前面
function hmPassTry(h, now){ const M = h.hm; if (h.gateDk === dk() || h.gateGo != null) return false;   // 合成一版 12/22：去打守門的路上、打完那天也不停下來
  if (!M || M.p || M.x == null || now - HM_LAST < 3000 || !['hunt', 'mission', 'home'].includes(h.act) || h.hw || h.bedDays > 0) return false;
  if (routeOf(h.x) !== M.z || layY(h.y) !== M.c || Math.abs(M.x - h.x) > 34) return false;
  const y0 = WY0 + M.c * DH, y1 = WY1 + M.c * DH; if (h.y < y0 - 1.5 || h.y > y1 + 1.5) return false;   // 爬藤蔓爬到一半不算
  const mv = (h._wayX != null ? h._wayX : h.tx) - h.x, dir = Math.sign(mv), ahead = (M.x - h.x) * dir; if (Math.abs(mv) < 12 || ahead < -10) return false;   // 要正在走、而且是往那邊走
  const L = h.leg, o = h.act === 'mission' ? h.mission : null; if ((L && ((L.mode && L.mode !== 'walk') || L.stop > now)) || h.dlv || h.dlv2 || h.gSpot || (o && withPerson(o))) return false;   // 騎馬坐車、有人跟著
  const r = ZONES[M.z].rect0, gx = ahead >= 14 ? M.x : clamp(h.x + dir * 22, r[0] + 10, r[2] - 10);
  if (heroFx(h, now) || (h.target && Math.abs(h.target.x - h.x) < (RANGED(h) ? rgFar(h) : 0) + 45) || (h.act === 'hunt' && mons.some(m => m.z === M.z && m.mob && Math.abs(m.x - h.x) < 70))) return false;   // 正在打怪、有怪追著
  const near = m => !m.kt && Math.abs(m.y + 4 - h.y) < 14 && (Math.abs(m.x - gx) < 20 || Math.abs(m.x - h.x) < 20), sc = SCN && !SCN.off && SCN.z === M.z; if ((sc ? SCN.mobs : mons.filter(m => m.z === M.z)).some(near)) return false;   // 有怪站在那裡
  if (S.bq || hmOther(h) || hmBusy() || hmTutOn() || meetHold() || heroTalking() || !hmSee(h)) return false;
  HM = { k:'pass', h, wh:hmWhere(h), t:0, at:now, left:dir < 0, gx:Math.round(gx) }; return true; }
// 每一格問一次（main.js slowMul）：回 0＝時鐘停住、null＝沒在演
function hmSlow(){ try { return hmStep(); } catch (e) { console.error(e); HM = HMP = null; return null; } }   // 出錯就收掉，時鐘不能一直停著
function hmStep(){ const h = H(), now = performance.now();
  if (HMP) { const P = HMP; if (P.h !== h || P.at !== hmWhere(h) || h.hw || hmOther(h) || hmTutOn() || !hmSee(h)) { HMP = null; return null; }   // 打完就撤退、接著遇到精英怪、看不到：不演，下次打倒再演
    if (hmBusy()) return 0; HMP = null; HM = { k:'win', h, wh:P.at, zn:P.zn, t:-Math.max(0, P.till - now), at:now, left:P.left, nm:P.nm }; }
  if (!HM && !hmPassTry(h, now)) return null;
  const A = HM, dt = Math.min(100, Math.max(0, now - A.at)); A.at = now;
  if (A.h !== h) { HM = null; return null; }
  if (A.wh !== hmWhere(h) || heroHidden(h)) { hmEnd(); return null; }   // 演到一半你叫他去做別的：馬上收
  if (hmBusy()) return 0;
  A.t += dt; if (A.t < 0) return 0;
  if (A.k === 'pass') { if (A.t >= HM_T1.say && !A.said) { A.said = 1; hmSay(HM_LINE[h.hm && h.hm.how] || HM_LINE.walk); } if (A.t >= HM_T1.end) { hmEnd(); return null; } }
  else { if (A.t >= HM_T2.say && !A.said) { A.said = 1; hmSay('這次換我贏了！'); }
    if (A.t >= HM_T2.shot && !A.shot) { A.shot = 1; if (BUB.cur && !BUB.cur.pin) BUB.cur = null; hmAlbum(A); }
    if (A.t >= HM_T2.end) { hmEnd(); return null; } }
  return 0; }
function hmSay(t){ BUB.q = []; if (BUB.cur && !BUB.cur.pin) BUB.cur = null; say(t); }
// 收尾：演到看得懂的地方才算演過（①影子浮出來、②照片拍好），不然下次再演
function hmEnd(){ const A = HM; HM = null; HM_LAST = performance.now(); if (!A || !A.h.hm) return;
  if (A.k === 'pass') { if (A.t >= HM_T1.say) A.h.hm.p = 1; } else if (A.img) hmAlbum(A);
  save(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden || !S) return; HMP = null; if (HM) hmEnd(); });   // 切到別的畫面：立刻收尾

// ---------- 照片 ----------
// 在畫他之後、畫泡泡和數字之前拍（map.js drawMap），照片裡只有他和野外
function hmSnap(){ const A = HM; if (!A || A.k !== 'win' || A.img || A.t < HM_T2.snap) return; const R = hmBox(), k = cv.width / 360, W = 360, Hh = 204, c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d'), sw = R.w * k; if (sw < W) { const z = Math.max(2, Math.ceil(W / sw)); c.width = Math.round(sw * z); c.height = Math.round(R.h * k * z); g.imageSmoothingEnabled = false; }   /* §K-順-7（方絢 12/30「修」）：畫布小一級以後這一塊不到 360 點寬，放大會糊 → 照整數倍放大、不抹平，一格一格清楚 */ else { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
  g.drawImage(cv, R.x * k, R.y * k, sw, R.h * k, 0, 0, c.width, c.height); A.img = c; }
// 相框框住的地方（畫面座標）：他在中間，寬 80 格、高 45 格
function hmBox(){ const h = HM.h, w = 80 * cam.z, hh = w * 204 / 360, x = 180 + (h.x + (FGT.h ? 0 : FGT.off) - cam.x) * cam.z, y = SH / 2 + (h.y - cam.y) * cam.z; return { x:clamp(x - w / 2, 0, Math.max(0, 360 - w)), y:clamp(y - hh * .82, 0, Math.max(0, SH - hh)), w, h:hh }; }
const hmCap = A => `這次換他贏${A.nm}了！`;
function hmAlbum(A){ const h = A.h; if (A.saved || !A.img || !h.hm) return; A.saved = 1; h.hm.w = 1;
  try { albLoad().push({ g:h.gen || S.gen, d:S.day, age:Math.floor(h.age), t:hmCap(A), img:A.img.toDataURL('image/jpeg', .82), nm:h.name, z:A.zn, sc:3, hm:1 }); albSave(); } catch (e) { console.error(e); } }   // 另外多收一張，不跟每個月那張搶（hm:1：月結卡先挑別張，monthcard.js）

// ---------- 畫 ----------
const hmStar = () => haSpr('hm_star', ['..Y..', '..Y..', 'YYWYY', '..Y..', '..Y..'], { Y:'#ffd75e', W:'#fff8dc' });
const hmBook = () => haSpr('hm_book', ['RRRRRRRRRR', 'RrrrrrrrrR', 'RrWWWWWWrR', 'RrWssssWrR', 'RrWsggsWrR', 'RrWggggWrR', 'RrWWWWWWrR', 'RrrrrrrrrR', 'RrYYYYYYrR', 'RRRRRRRRRR', 'WWWWWWWWWW'], { R:'#a03c46', r:'#c8505a', W:'#f7efd8', s:'#a8dcf4', g:'#7cc25a', Y:'#ffd75e' });
const hmGa = t => hmK(t, HM_T1.ghost, HM_T1.ghost + 700) * (1 - hmK(t, HM_T1.out, HM_T1.out + 700));
// 當時躺著的樣子：罩一層淡淡的藍紫色
function hmGhost(A){ if (A.gh) return A.gh; const c = document.createElement('canvas'); c.width = KEN_W; c.height = KEN_H; const g = c.getContext('2d'); g.drawImage(kenCanvas(A.h, 'down', 0, 'sick', false), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(150,160,230,.3)'; g.fillRect(0, 0, KEN_W, KEN_H); return A.gh = c; }
// 野外畫面，畫他之前（map.js drawMap）：①畫面暗一點、地上的影子
function hmDraw(){ const A = HM; if (!A || A.t < 0 || A.k !== 'pass') return; const ga = hmGa(A.t); if (ga <= 0) return;
  const t = ctx.getTransform(), p = Math.max(1, Math.round(KEN_SCALE * t.a)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = `rgba(70,60,110,${.28 * ga})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = .85 * ga;
  const sx = Math.round(t.a * A.gx + t.e), sy = Math.round(t.d * A.h.y + t.f); if (A.left) { ctx.translate(sx, 0); ctx.scale(-1, 1); ctx.drawImage(hmGhost(A), -24 * p, sy - KEN_FOOT * p, KEN_W * p, KEN_H * p); } else ctx.drawImage(hmGhost(A), sx - 24 * p, sy - KEN_FOOT * p, KEN_W * p, KEN_H * p);
  ctx.restore(); }
// 舉高武器：dy 跳、up 手舉多高（0～1）
function hmCheer(t){ const c = t - HM_T2.up; return c < 0 ? null : { c, dy:c < 1040 ? -Math.round(Math.sin(Math.PI * (c % 520) / 520) * 6) : 0, up:hmEase(c / 220) * (1 - hmEase((t - HM_T2.got - 100) / 250)) }; }
const hmPose = () => !!HM && HM.k === 'win' && HM.t >= HM_T2.up;   // 舉武器時腳下的血條、名字先收起來（照片比較乾淨）
const hmUp = () => { const P = hmPose() && hmCheer(HM.t); return P ? Math.round(14 * P.up) : 0; };   // 說話泡泡讓開頭上的武器
function hmWpn(A){ if (A.wp) return A.wp; const w = myWpn(A.h), G = myWGrid(w, 0), { l, b } = gripOf(G, w.t);
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); G.forEach((row, y) => row.forEach((k, x) => { if (k) { g.fillStyle = k; g.fillRect(x, y, 1, 1); } })); return A.wp = { c, l, b }; }
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){
  const A = HM; if (!A || A.t < 0 || c !== ctx || !S || h !== A.h || lying) return d0(c, h, x, y, lying, now, opt);
  const a = A.t, P = A.k === 'win' ? hmCheer(a) : null, o = { moving:false, left:A.left, armed:!P || P.up <= .05, pose:['idle', 0], noEmo:true };
  if (!P || P.up <= .05) { const dy = A.k === 'pass' && a >= HM_T1.nod && a < HM_T1.nod + 250 ? 1 : 0; d0(c, h, x, y + dy, false, now, o); if (a < 850) emoAt('驚訝', x, y - 24, a); return; }
  const arm = P.up > .6 ? 'up' : P.up > .3 ? 'diag' : 'out', [ax, ay] = flHandAt(arm);   // 舉武器的就是他自己那隻手（feel.js FL_AP），武器握在手上
  const a0 = FL.arm; FL.arm = { h, F:arm, B:0 }; try { d0(c, h, x, y + P.dy, false, now, Object.assign(o, { expr:'happy' })); } finally { FL.arm = a0; }
  const t = c.getTransform(), p = Math.max(1, Math.round(KEN_SCALE * t.a)), W = hmWpn(A), sk = sprLooks(h).skin, top = P.dy + ay - 1;
  c.save(); c.setTransform(p, 0, 0, p, Math.round(t.a * x + t.e), Math.round(t.d * y + t.f)); if (A.left) c.scale(-1, 1); c.imageSmoothingEnabled = false;
  c.drawImage(W.c, ax - 1 - W.l, top - W.b);
  c.fillStyle = sk; c.fillRect(ax - 1, top, 2, 2); c.restore();   // 手指在武器前面
  if (P.c > 150 && a < HM_T2.got) [[-20, -6], [24, 2], [-17, -26], [24, -20]].forEach(([dx, dy], i) => { const u = ((P.c + i * 210) % 840) / 840; if (u < .9) taBlit(c, hmStar(), x + dx, y - 6 + dy, u < .2 || u > .75 ? .5 : 1); });
}; }
function hmPhoto(A){ if (A.card) return A.card; const w = 212, hh = 158, k = 2, c = document.createElement('canvas'); c.width = w * k; c.height = hh * k; const g = c.getContext('2d'); g.scale(k, k);
  g.fillStyle = '#3f2631'; g.fillRect(0, 0, w, hh); g.fillStyle = '#fdf6e0'; g.fillRect(3, 3, w - 6, hh - 6); g.fillStyle = '#3f2631'; g.fillRect(9, 9, w - 18, 116); g.imageSmoothingEnabled = true; g.drawImage(A.img, 12, 12, w - 24, 110);
  g.font = '13px GenSen, Cubic11, sans-serif'; g.textAlign = 'center'; g.fillText(hmCap(A), w / 2, 144); return A.card = c; }
// 畫面上（螢幕座標，map.js 最後）：②相框、白閃、照片、飛進相簿
function hmOverlay(){ const A = HM; if (!A || A.k !== 'win' || A.t < HM_T2.frame) return; const t = A.t, ink = '#3f2631';
  if (t < HM_T2.shot) { const R = hmBox(), L = 22; [[R.x, R.y, 1, 1], [R.x + R.w, R.y, -1, 1], [R.x, R.y + R.h, 1, -1], [R.x + R.w, R.y + R.h, -1, -1]].forEach(([x, y, a, b]) => { const box = (d, w, h) => ctx.fillRect(Math.min(x - a * d, x + a * (w + d)), Math.min(y - b * d, y + b * (h + d)), w + d * 2, h + d * 2);
      ctx.fillStyle = ink; box(2, L, 4); box(2, 4, L); ctx.fillStyle = '#fff'; box(0, L, 4); box(0, 4, L); }); return; }
  if (!A.img) return; const p = t - HM_T2.shot, B = hmBook(), bx = 322, by = Math.round(SH * .24), got = t >= HM_T2.got, u = got ? 1 : hmEase((t - HM_T2.fly) / (HM_T2.got - HM_T2.fly));
  ctx.save(); const al = 1 - hmK(t, HM_T2.end - 250, HM_T2.end);
  if (p > 900) { const s = got && t < HM_T2.got + 250 ? 3 : 2.4; ctx.globalAlpha = Math.min(al, (p - 900) / 200); ctx.imageSmoothingEnabled = false; ctx.drawImage(B, bx - B.width * s / 2, by - B.height * s / 2, B.width * s, B.height * s); }
  if (!got) { const P = hmPhoto(A), s = (p < 220 ? .8 + .2 * hmEase(p / 220) : 1) * (1 - u * .88), w = 212 * s, hh = 158 * s; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.translate(180 + (bx - 180) * u, SH * .42 + (by - SH * .42) * u); ctx.rotate(-.05 * (1 - u)); ctx.drawImage(P, -w / 2, -hh / 2, w, hh); }
  else { ctx.globalAlpha = al; ctx.font = '13px GenSen, Cubic11, sans-serif'; const s = '照片放進相簿了', w = Math.ceil(ctx.measureText(s).width) + 18, x = bx - 26 - w; ctx.fillStyle = ink; ctx.fillRect(x, by - 14, w, 28); ctx.fillStyle = '#fff3d6'; ctx.fillRect(x + 2, by - 12, w - 4, 24); ctx.fillStyle = ink; ctx.fillText(s, x + 9, by + 5); }
  ctx.restore();
  if (p < 260) { ctx.fillStyle = `rgba(255,255,255,${.95 * (1 - p / 260)})`; ctx.fillRect(0, 0, 360, SH); } }
