// §F3-洞-裂　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · rift.js：異空裂縫（方絢 12/26「就等於有一個異空裂縫，然後就是金錢或材料副本，王都跟村莊都有入口」「放在最不起眼的地方，不擋到目前的設施位置」）
//   草原坑洞只剩套裝副本；金錢、經驗在裂縫後面。村莊：中層他家右邊的盡頭；王都：中層最右邊、樹後面。兩個入口通到同一個地方，票和進度同一份
//   這裡管：地圖上的裂縫、第一次出現的演出、他走去裂縫、回到原本的入口。裡面的背景在 riftbg.js，打法在 dunplay.js，票和開放的時間在 duntix.js、dungeon.js
'use strict';
const RF_VX = 812, RF_CX = 787;   // 裂縫的位置：村莊（街上座標）、王都（從王都左邊算）
Object.defineProperty(VD, 'rift', { value:RF_VX, enumerable:false }); Object.defineProperty(VT, 'rift', { value:1, enumerable:false }); Object.defineProperty(VD, 'rift2', { value:RF_VX - 34, enumerable:false }); Object.defineProperty(VT, 'rift2', { value:1, enumerable:false }); /* rift2：裂開前，他站在旁邊看 */   // 跟池塘邊一樣：可以走到，不是房子
// S.dun.rf＝{ v:村莊那道 0 還沒出現／1 小（只有金錢）／2 大（兩個都有）, c:1 王都那道看過了, cd:演過了、還沒看卡（1 金錢 2 經驗 3 舊存檔搬家）}；S.dun.at＝今天從哪個入口進去（'v' 村莊 'c' 王都，null 是草原坑洞）
const rfS = () => { const D = dun(); return D.rf || (D.rf = { v:0, c:0, cd:0 }); };
const rfSeen = () => !!(S && S.dun && S.dun.rf && S.dun.rf.v);
const rfSz = () => rfS().v;
// 他今天要去裂縫（bk＝打完了還沒按「回去」）：村莊那邊他是 'home'、王都那邊留在分部；被別的事叫走就不算
const rfDay = (h, bk) => { const D = S && S.dun; return !offline && !!D && !!D.at && isRf(D.gk) && h === H() && (D.go === dk() || !!bk) && h.act === (D.at === 'c' ? 'post' : 'home') && !(h.bedDays > 0); };
const rfAtC = () => { const D = S && S.dun; return !!D && D.go === dk() && D.at === 'c'; };
// 排程輪到：從哪個入口。'' 是兩邊都不在，先回村
const rfWay = h => cbOpen() && cbFar(h) && !cbHomeNow(h) && !h.capB ? 'c' : inVil(h) ? 'v' : '';
const rfCan = h => { if (!rfSeen()) return false; const j = cnJob(); return !(j && j.k !== 'theater' && cbFar(h)); };   // 還沒看過裂縫先不去；當天約了大競技場、大武具店、大劇院演出：下次再去
function rfGo(h){ const D = dun(); D.at = rfWay(h) || 'v'; D.go = dk(); if (D.at === 'c') cbStay(h, 1); else { h.act = 'home'; h.zone = -1; h.target = null; h.fighting = false; h.gateGo = null; h.leg = null; h.tx = GX; h.ty = GY; }
  say(D.run ? '今天去裂縫，接著上次打！' : D.gk === 1 ? pickS(['今天去裂縫，找那隻金蟾！', '金蟾，我來了！']) : pickS(['今天去裂縫，找那隻大蝸牛！', '去敲碎那些晶石！'])); save(); }
const rfNear = h => { const D = dun(); return D.at === 'c' ? cbAt(h) : heroMap(h) === 'vil' && V.x != null && !V.inside && !V.st && (V.t || 0) === 1 && Math.abs(V.x - RF_VX) < 4; };
// 到了就等你有空：村莊走到裂縫前面直接進去；王都先演他從分部走過去
function rfWait(h){ if (!rfNear(h) || h.leg || !zgFree(24) || !dunShow() || document.hidden) return; if (V.look && dun().at === 'c') return; if (dun().at === 'v' || dun().run) { dunRun(h); return; } if (!rfS().c) { rfWalk(h, () => { const q = H(); if (rfDay(q)) dunRun(q); }); return; } rfWalk(h); }
// 打完、撤退：從原本的入口出來。王都那邊留在分部；村莊從裂縫走回家
function rfHome(won){ const D = dun(), h = H(), at = D.at; if (!at) return false; D.at = null; const t = ((won ? 17 : 14) - 6) / 24 * DAY_SEC; if (S.t < t) S.t = t; V.look = null; cam.snap = 1;
  if (at === 'c' && cbOpen() && cbFar(h)) { cbStay(h, 1); if (!won) h.capR = dk(); } else { goHome(); h.x = GX; h.y = GY; h.leg = null; trReset(RF_VX - 14); V.t = 1; V.left = true; V.lastRaw = 'vil'; if (!won) setAct('rest'); } save(); return true; }

// ================= 第一次出現 =================
// k：1 金錢（空氣裂開）、2 經驗（裂縫變大）、3 舊存檔搬家、4 王都那一道
const RF_T = { open:1700, dur:5200 };
function rfScene(k, then){ const R = rfS(), at = k === 4 ? 'c' : 'v', z0 = k === 2 ? 1 : 0, z1 = k === 4 ? R.v : k === 2 || k === 3 && dunHas(2) ? 2 : 1, h = H();
  if (sheetT) closeSheet(); if (k === 4) R.c = 1; else { R.v = z1; R.cd = k; }   // 先記好：演到一半離開，回來直接看卡
  const both = at === 'v' && !V.inside && vgoFree(h) || k === 4, there = k === 4 || both && vgoOn(h) && VGO.k === 'rift2' && vgoAt('rift2'); save(); if (there) { rfAim(at); if (k !== 4) VGO.t = performance.now() + RF_T.dur; /* 演完再回家 */ } else rfCam(at);
  CBS = { k:'rift', kk:k, at, z0, z1, both, there, me:k !== 4 && !cbMe(), c:0, lt:performance.now(), t0:performance.now(), dur:k === 4 ? 4200 : RF_T.dur, bits:[], end(){ if (k === 4) { V.look = null; cam.snap = 1; scnFade(); ev('good', '異空裂縫', '王都也有一道一樣的裂縫，通到同一個地方'); toast('王都也有一道一樣的裂縫，通到同一個地方'); } else { rfTick(H()); if (V.look && V.look.rf && !document.querySelector('#evp.on, #mission.on')) { V.look = null; cam.snap = 1; scnFade(); } } renderAll(); save(); then && then(); } }; SFX('thunder', { r:.8, v:.7 }); }
function rfCam(at){ if (typeof MAPZ !== 'undefined') MAPZ = null; V.pan = null; V.drag = null; cam.snap = 1; scnFade(); rfAim(at); }
function rfAim(at){ V.look = { b:at === 'c' ? { x:CAP.x0 + RF_CX - 25, w:2, t:0, y:18 } : { x:RF_VX - 21, w:2, t:1 }, hn:H().name, gen:S.gen, me:1, pit:1, rf:1 }; }
const rfLook = () => { if (sheetT) closeSheet(); rfCam('v'); };
// 舊存檔的一頁卡
function rfMoved(){ const two = dunHas(2), done = () => { rfS().cd = 0; if (two) dun().xk = 1; if (V.look && V.look.rf) { V.look = null; cam.snap = 1; scnFade(); } }; if (!dunTut()) { S.featWk = dk(); done(); ev('good', '異空裂縫', `金錢副本搬到異空裂縫了${two ? '，材料副本改成經驗副本，也在裡面' : ''}`); save(); return; }
  zgCard('裂縫', '異空裂縫', [two ? `金錢副本搬到異空裂縫了，在${rfPl()}的右邊。\n材料副本改成經驗副本，也在裡面。` : `金錢副本搬到異空裂縫了，在${rfPl()}的右邊。\n票和打過的紀錄都還在。`], done); }
// 裂縫已經看過、之前開的是材料副本的進度：講一次改成什麼（方絢 12/26「材料副本改經驗副本」）
function dxMoved(){ const done = () => { dun().xk = 1; S.featWk = dk(); save(); }; if (!dunTut()) { done(); ev('good', '異空裂縫', '材料副本改成經驗副本了'); return; } zgCard('蝸牛', '經驗副本', [`材料副本改成經驗副本了。\n打贏大蝸牛，${H().name}會多很多經驗。`], done); }
// 該裂開哪一道了（0 沒有）；這週可不可以（不看他在哪）
const rfPend = () => { const R = rfS(); return R.cd ? 0 : dunHas(1) && !R.v ? 3 : dunDue(); };
// 等多久了：該開的那個月過了第 1 週還沒開 → 1（三週內，別的新東西先讓它）、2（更久）；0 還不用催
const rfLate = () => { if (offline || !S || !S.dun || S.dun.m1 == null && !dunHas(1)) return 0; const k = rfPend(); if (!k) return 0; const D = S.dun, n = dk() - ((k === 1 ? D.m1 : k === 2 ? D.op[1] : S.day - 9) + 1) * WK; return n < 1 ? 0 : n < 4 ? 1 : 2; };
// 那個角落旁邊是哪一棟：他有自己的房子、租小木屋，招牌寫「○○的家」；租房間、睡馬廄的，那棟是「出租小屋」（map.js 招牌同一個算法）
const rfPl = () => HOME_B !== 'home' ? '出租小屋' : `${H().name}家`;
const rfSay = () => rfPend() === 2 ? '裂縫那邊有怪聲，我去看看。' : `${HOME_B !== 'home' ? '出租小屋' : '我家'}旁邊怎麼有怪聲？我去看看。`;
const rfOkA = (h0 = S.dun.am === dk() ? 7 : 10) => !S.scrNew && !(typeof twLock === 'function' && twLock()) /* §K4-1a 特訓、進修班那天：改天再裂開 */ && S.featWk !== dk() && S.featHd !== dk() && (h0 === 7 || hourOf() >= h0) && !mcAgain() && !g5ArmWk() /* 留給比腕力那週 */ && !dunWant0() && !dunWk0() && !S.agOut && !document.hidden;
// 他人在村裡、閒著：說一句、自己走到家旁邊去看，走到了、你有空才裂開（方絢 12/26：條件一到不要硬切畫面）
function rfCome(k, h){ const D = S.dun; if (!rfOkA()) return false; if (hourOf() >= 20.5 || !dunShow() || !vgoTo('rift2', h)) return false;
  if (D.sk !== dk()) { D.sk = dk(); if (D.am !== dk()) say(rfSay()); save(); }
  if (vgoAt('rift2') && dunSee() && zgFree()) rfScene(k); return true; }
// 待辦點「家旁邊有怪光」：你自己去看
function rfAsk(){ const k = rfPend(), T = S.tut; if (!k || S.agOut || twLock() || !dunShow() || mcAgain() || S.q || S.bq && S.bq.open || LFE || GWIN || DR || T && T.on && (T.fk || T.line) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) { toast('現在有別的事，等一下再去看'); return; } UI_SHUT = 0; rfScene(k); }   // 你自己點的：這週開過別的也照樣去看
// 一秒看一次（dungeon.js dunTick）：卡還沒看、舊存檔要搬家、第一次在王都
function rfTick(h){ const D = S.dun, R = rfS(); if (CBS && CBS.k === 'rift') return true;
  if (R.cd) { if (!featFight() /* §K0-1-打 */ && zgFree() && dunShow()) { if (R.cd === 3) rfMoved(); else dunNewK(R.cd); } return true; }
  S.queue.forEach(x => { if (x.kind === 'dun' && isRf(x.dn)) x.n = DUN_QP(x.dn) + DUN_QN[x.dn]; });
  const ok = () => rfOkA() && dunSee() && !featFight() && zgFree();
  if (rfLate() && D.rn !== rfPend() && heroMap(h) !== 'vil' && (dunBell(h) || [])[2] === 'rfQ' && dunShow() && zgFree()) { D.rn = rfPend(); ev('', '異空裂縫', `${rfPl()}旁邊有怪光。點右上的鈴鐺，可以去看看`); toast(`${rfPl()}旁邊有怪光，點鈴鐺去看`); save(); }   // 他在外面、一直沒空去看：跟你說一次
  if (dunHas(1) && !R.v) return rfCome(3, h);
  if (R.v && dunHas(2) && !D.xk && ok()) { dxMoved(); return true; }
  if (R.v && !R.c && cbOpen() && cbAt(h) && ok()) { rfWalk(h, () => {}); return true; }
  return false; }

// ================= 王都：他從分部走到裂縫 =================
// see：還沒看過那道裂縫，他聽到怪聲走過去看，走到旁邊停下來，裂縫才打開；看完接著做 see
function rfWalk(h, see){ const x0 = cbDoorX(), x1 = CAP.x0 + RF_CX - (see ? 34 : 16), y = t => CAPG[t] - 5, st = CAP_ST[0], L = [[x0, y(0), CAP.x0 + st[1], y(0)], [CAP.x0 + st[1], y(0), CAP.x0 + st[0], y(1)], [CAP.x0 + st[0], y(1), x1, y(1)]]; let s = 0; L.forEach(p => { p.n = Math.hypot(p[2] - p[0], p[3] - p[1]); s += p.n; });
  if (sheetT) closeSheet(); rfCam('c'); V.look.b.x = Math.round(x0) - 1; V.look.b.y = 128; const tw = clamp(s / 105 * 1000, 2000, 6000);
  CBS = { k:'rift', kk:0, at:'c', walk:1, P:{ L, s }, tw, c:0, lt:performance.now(), t0:performance.now(), dur:tw + (see ? 300 : 900), see:!!see, bits:[], end(){ if (see) { rfScene(4, see); return; } V.look = null; cam.snap = 1; const q = H(); if (rfDay(q)) dunRun(q); } }; }

// ================= 畫 =================
// 裂縫：外框兩格；裡面一層一層的紫光，中間看得到另一邊。z 大小、f 第幾格（0～7）、g 裂開幾成
const RF_C = new Map();
function rfCv(z, f, g = 1){ const G = Math.round(g * 10), key = z + '|' + f + '|' + G; if (RF_C.has(key)) return RF_C.get(key); const W = z > 1 ? 11 : 8, HH = z > 1 ? 44 : 34, h = Math.max(4, Math.round(HH * (.35 + .065 * G))), q = DGA.grid(34, 52), cx = 17, y0 = 50 - Math.round((HH - h) / 2) - h;
  for (let j = 0; j < h; j++) { const u = (j + .5) / h, b = Math.sin(u * Math.PI) ** .75 * W * Math.max(.08, G / 10), jag = ((j * 7 + 3) % 5 - 2) * .55 * Math.min(1, b / 3), sh = Math.sin(f / 8 * 6.283 + j / 5) * .8, l = Math.max(.6, b + jag + sh * .5), r = Math.max(.6, b - jag * .8 - sh * .5), mid = cx + Math.round(Math.sin(j / 6.5 + 1) * 1.6);
    for (let x = Math.round(mid - l); x <= mid + r; x++) { const k = Math.abs(x - mid) / Math.max(1, x < mid ? l : r), n = DGA.hsh(x * 3 + f, j - f * 2); q.set(x, y0 + j, k > .82 ? '#f0e2ff' : k > .6 ? '#c79af0' : k > .38 ? '#8a5ad0' : n > .93 ? '#ffffff' : n > .86 ? '#7fe0f0' : ((x + j + f) >> 2) % 2 ? '#3a2470' : '#2c1a58'); } }
  const c = q.out().cv(); if (RF_C.size > 260) RF_C.clear(); RF_C.set(key, c); return c; }
const rfImg = (z = 2) => { const c = rfCv(rfSz() || 1, 0); return `<img src="${c.toDataURL()}" width="${c.width * z}" height="${c.height * z}" alt="異空裂縫" draggable="false" style="image-rendering:pixelated">`; };
// x、y＝裂縫最下面離地的那一點。浮在離地幾格的地方，下面一圈光，碎片慢慢往裡面飄
function rfDraw(c, x, y, now, z, g = 1, lit){ const f = Math.floor(now / 130) % 8, up = 3 + Math.round(Math.sin(now / 700) * 1.4), im = rfCv(z, f, g), w = z > 1 ? 15 : 11; c.save();
  for (const [a, r] of [[.12, 1.5], [.2, 1]]) { c.fillStyle = `rgba(180,130,240,${a * g})`; c.beginPath(); c.ellipse(x, y, w * r, 3.2 * r, 0, 0, 7); c.fill(); }
  c.drawImage(im, Math.round(x - 17), Math.round(y - 52 - up));
  if (g > .5) for (let i = 0; i < 6; i++) { const q = 1 - (now / 2600 + i / 6) % 1, a = i * 2.4 + 1, R = 9 + q * 13, px = Math.round(x + Math.cos(a) * R), py = Math.round(y - 26 - up + Math.sin(a) * R * 1.1); c.globalAlpha = Math.min(1, (1 - q) * 4, q * 4); c.fillStyle = AK_OL; c.fillRect(px - 1, py - 1, 4, 4); c.fillStyle = i % 2 ? '#e2c6ff' : '#8fe6f2'; c.fillRect(px, py, 2, 2); } c.restore();
  if (lit) { const T = c.getTransform(); BLD_LIT.push([im, T.a * Math.round(x - 17) + T.e, T.d * Math.round(y - 52 - up) + T.f, im.width * T.a, im.height * T.d]); } }   // 晚上夜色蓋上去以後再補畫一次，自己會亮
const rfDark = () => { const hr = hourOf() % 24; return hr >= 18.5 || hr < 7; }, rfOn = at => CBS && CBS.k === 'rift' && CBS.at === at && !CBS.walk ? CBS : null;
// 正在裂開：先閃幾下，再一格一格撐開
const rfG = A => { const t = A.c; if (A.z0) return [t < RF_T.open ? 1 : 2, t < RF_T.open ? 1 : .7 + .3 * cbK(t, RF_T.open, RF_T.open + 500)]; return [A.z1, t < 500 ? 0 : t < 900 ? .15 + .1 * (Math.floor(t / 90) % 2) : cbK(t, 900, RF_T.open) * .95 + .05]; };
function rfAt(at, X, Y, now){ const A = rfOn(at), on = at === 'c' ? rfS().c : rfS().v; if (!A && !on) return; if (Math.abs(X - cam.x) > 180 / cam.z + 40) return; const [z, g] = A ? rfG(A) : [rfSz(), 1]; if (g > 0) rfDraw(ctx, X, Y, now, z, g, rfDark()); }
{ const e0 = vilExtras; vilExtras = function(now){ e0(now); try { if (!S || !S.dun || !(S.dun.rf && S.dun.rf.v)) return; const Y = V_BASE + VOFF[1] + 4; rfAt('v', RF_VX, Y, now); const h = H(), near = heroMap(h) === 'vil' && V.x != null && !V.inside && (V.t || 0) === 1 && Math.abs(V.x - RF_VX) < 30; if (!rfOn('v') && !near && Math.abs(RF_VX - cam.x) < 180 / cam.z + 30) nameTag(ctx, '異空裂縫', RF_VX, V_BASE + VOFF[1] + 11, 'npc'); if (!rfOn('v')) vilHits.push({ r:[RF_VX - 17, Y - 52, 34, 58], k:'rift' }); } catch (e) { if (!scnErr++) console.error(e); } }; }
function rfCap(now){ if (S && S.dun && S.dun.rf) rfAt('c', CAP.x0 + RF_CX, CAPG[1] - 3, now); }
const rfHitC = (x, y) => !!(S && S.dun && S.dun.rf && S.dun.rf.c) && Math.abs(x - CAP.x0 - RF_CX) < 18 && y > CAPG[1] - 58 && y < CAPG[1] + 6;
// 點裂縫：只開了金錢就直接進小卡，兩個都開了先選
function rfPop(){ const L = dunKs().filter(isRf); if (!L.length) return; if (L.length > 1) { dunPick(L, '異空裂縫'); return; } dunPopK(L[0], 0, dunKs().length > 1); }
// 黃框指裂縫（鏡頭停在村莊那道的時候）
const rfEl = () => { const r = cv.getBoundingClientRect(), K = r.width / 360, x = r.left + (180 + (RF_VX - cam.x) * cam.z) * K, y = r.top + (SH / 2 + (V_BASE + VOFF[1] - 24 - cam.y) * cam.z) * r.height / SH, a = 19 * cam.z * K, b = 30 * cam.z * K; return x < r.left || x > r.right || y < r.top || y > r.bottom ? null : { getBoundingClientRect:() => ({ left:x - a, top:y - b, right:x + a, bottom:y + b, width:2 * a, height:2 * b }) }; };

// 演出
const rfHide = () => !!(CBS && CBS.k === 'rift' && CBS.both);   // 他也在裂縫旁邊看：原本那一個先不畫
let RF_ART = null;
{ const d0 = cbDraw; cbDraw = function(now){ const A = CBS; if (A && A.k === 'rift') { try { A.walk ? rfWalkDraw(A, now) : rfOpenDraw(A, now); } catch (e) { console.error(e); if (!scnErr++) A.c = A.dur; } } return d0.apply(this, arguments); }; }
function rfOpenDraw(A, now){ const t = A.c, v = A.at === 'v', X = v ? RF_VX : CAP.x0 + RF_CX, Y = v ? V_BASE + VOFF[1] + 4 : CAPG[1] - 3, G = Y + 7; RF_ART = RF_ART || { coin:DGA.coin(), rock:DGA.mem(0), mem1:DGA.mem(1) };
  if (t > RF_T.open - 60 && !A.hit) { A.hit = 1; SFX(A.kk === 2 ? 'gate_hit' : 'forge_star', { v:.8 }); const L = A.kk === 4 ? [] : A.z1 > 1 ? A.kk === 3 ? ['coin', 'rock', 'coin', 'mem1'] : ['rock', 'mem1', 'rock', 'mem1'] : ['coin', 'coin', 'coin', 'coin', 'coin']; L.forEach((k, i) => A.bits.push({ k, t:RF_T.open + i * 170, x1:X - 12 - i * 9 + (i % 2) * 34 })); }
  if (t > RF_T.open && t < RF_T.open + 700) { const k = cbK(t, RF_T.open, RF_T.open + 700); ctx.save(); ctx.globalAlpha = 1 - k; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 14 + k * 26; ctx.fillStyle = i % 2 ? '#e2c6ff' : '#8fe6f2'; ctx.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y - 26 + Math.sin(a) * r), 2, 2); } ctx.restore(); }
  A.bits.forEach(b => { const q = t - b.t; if (q < 0) return; const c = RF_ART[b.k], k = Math.min(1, q / 520), k2 = clamp((q - 520) / 260, 0, 1), x = X + (b.x1 - X) * k, y = Y - 26 + (G - Y + 26) * k * k - Math.sin(k2 * Math.PI) * 6 * (k2 < 1 ? 1 : 0); if (q > 480 && !b.s) { b.s = 1; SFX(b.k === 'coin' ? 'coin' : 'chest_drop', { v:.5, gap:60 }); } ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); });
  if (!A.me && !A.both) return; const yw = v ? V_WALK + VOFF[1] : CAPG[1] - 5, one = (p, x1, d, i) => { const k = cbK(t, d, d + 1500), x = x1 - 74 * (1 - k); if (k <= 0) return x1; ctx.save(); ctx.globalAlpha = Math.min(1, k * 5); drawSprite(ctx, p, Math.round(x), Math.round(yw) - (k < 1 ? cbHop(now, i) : 0), false, now + i * 60, { moving:k < 1, left:false, noEmo:true, expr:t > RF_T.open ? 'shock' : 'normal' }); ctx.restore(); return x; };
  const me = X - (A.both ? 58 : 36), hx = X - 34; if (A.me) one(bossP(), me, 1300, 1); if (A.both) one(H(), hx, A.there ? -2000 : 1500, 2); if (A.me && t > 3000) emoAt('疑惑', me, yw - 22, now);
  if (A.both && t > (A.there ? 2300 : 3100) && t < 5000) tfSay(hx + 4, yw - 40, A.kk === 2 ? '裂縫變大了！' : '這是什麼？'); }
function rfWalkDraw(A, now){ const t = A.c, h = H(), d = A.P.s * cbK(t, 0, A.tw), q = A.see ? 0 : cbK(t, A.tw, A.tw + 700), [x, y, lf] = cnAtP(A.P, d), X = CAP.x0 + RF_CX, xx = x + (X - x) * q; ctx.save(); ctx.globalAlpha = cbK(t, 0, 250) * (A.see ? 1 : 1 - cbK(t, A.tw + 350, A.tw + 700)); const mv = !A.see || t < A.tw; drawSprite(ctx, h, Math.round(xx), Math.round(y) - (q < 1 && mv ? cbHop(now, 0) : 0), false, now, { moving:mv, left:lf, noEmo:true }); ctx.restore();
  if (t > 300 && t < 2400) tfSay(xx, y - 40, A.see ? '那邊有怪聲，去看看。' : '走吧，去裂縫！'); if (q > .4 && !A.hit) { A.hit = 1; SFX('forge_star', { v:.8 }); }
  if (V.look) { V.look.b.x = Math.min(Math.round(xx) - 1, CAP.x0 + RF_CX - 25); V.look.b.y = 128 - Math.round(CAPG[0] - 5 - y); } }
cv.addEventListener('click', e => { if (!(CBS && CBS.k === 'rift')) return; e.stopImmediatePropagation(); if (CBS.c > 400) cbNext(); }, true);
setInterval(() => { try { const A = CBS; if (A && A.k === 'rift' && !S.paused && performance.now() - A.t0 > A.dur * 3 + 8000) cbNext(); } catch (e) { console.error(e); } }, 800);   // 萬一沒畫到，也不要把時間卡住
{ const p0 = pipCtx; pipCtx = function(){ return CBS && CBS.k === 'rift' ? null : p0.apply(this, arguments); }; }
{ const t0 = meText; meText = function(){ if (CBS && CBS.k === 'rift') return CBS.walk && !CBS.see ? `送${H().name}去異空裂縫` : '看見一道裂縫'; return t0.apply(this, arguments); }; }
{ const l0 = legTxt; legTxt = function(h){ if (h === H() && rfDay(h)) { if (S.dun.at === 'c') return CBS && CBS.walk ? CBS.see ? '去看怪聲' : '走去異空裂縫' : '準備去異空裂縫'; if (rfNear(h)) return '在異空裂縫前面等你'; } return l0.apply(this, arguments); }; }
