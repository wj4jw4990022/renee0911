// §D1-5-2 鬥技場、特訓、武鬥大會、紮營夜襲的打法（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 方絢 12/22 看過示範影片選「照示範做」：跟野外同一套戰鬥感覺（fightfx.js）：衝上去砍、刀光、閃白後退、火花；對手先縮再撲、他閃紅後退，有時閃開或擋住。
// 只改畫面：輸贏、經驗照舊。這幾段沒有真的傷害數值，所以不跳數字、也不掉錢。
const AR_P = 1200, AR_N = 6;   // 對打一回合幾毫秒；幾回合各退開一次再衝上去
const AR = { at:{}, dust:0 };
// 第 r 回合的安排（固定順序，不用亂數）。solo＝打稻草人、木樁，沒有人回手。回傳 hit＝他打中的時間、took＝對手打過來的時間
function arRound(r, solo){ const q = ((r % AR_N) + AR_N) % AR_N;
  if (solo) return { hit:[{ t:300, crit:q % 3 === 2 }].concat(q % 2 ? [{ t:470 }] : []), took:[] };
  return { hit:q === 1 ? [{ t:300 }, { t:470 }] : [{ t:300, crit:q === 3 }], took:q === 5 ? [] : [{ t:q % 2 ? 900 : 860, x:q === 2 || q === 1 ? { eva:1 } : q === 4 ? { blk:1 } : {} }] }; }
// c＝這條時間軸上的第幾毫秒；只拿前後兩回合。stop 以後的不算（最後一下另外放）
function arList(c, P, solo, stop = 1e15){ const r0 = Math.floor(c / P), L = { hit:[], took:[] };
  for (let r = Math.max(0, r0 - 1); r <= r0 + 1; r++) { const R = arRound(r, solo); R.hit.forEach((q, i) => { if (q.t + r * P < stop) L.hit.push({ ...q, t:q.t + r * P, i }); }); R.took.forEach(q => { if (q.t + r * P < stop) L.took.push({ ...q, t:q.t + r * P }); }); }
  return L; }
// 兩個人隔多開：1＝各退開、0＝貼著打。每 AR_N 回合開頭衝上去，最後一回合打完各退開
function arGap(c, P, stop = 1e15){ if (c < 0) return 1; const L = P * AR_N, q = c % L; return q < 170 ? 1 : q < 290 ? 1 - ffOut2((q - 170) / 120) : q > L - 420 && c < stop ? ffOut2(ffK(q - (L - 420), 300)) : 0; }
const arDash = (c, P) => { const q = c % (P * AR_N); return c >= 0 && q >= 170 && q < 330; };
function arPose(h, hit, c){ const wp = EQ_WP[h.cls] || 'sword', FR = { sword:[0, 1, 2, 3, 4], bow:[1, 2, 3], staff:[1, 2, 3], dagger:[0, 1] }; let p = null;
  hit.forEach(x => { const a = c - x.t + 130, A = wp === 'dagger' && x.i % 2 ? [2, 3] : FR[wp] || FR.sword; if (a >= 0 && a < 300) p = ['attack', A[Math.min(A.length - 1, Math.floor(a / HIT_GAP * A.length))]]; }); return p; }
function arArc(g, x, y, k, d){ if (k < 0 || k >= 1) return; const a = 2.4 * Math.min(1, k * 1.6); g.strokeStyle = `rgba(255,255,255,${1 - k * .7})`; g.lineWidth = 1.6; g.beginPath(); if (d > 0) g.arc(x + 10, y - 8, 9, -1.3, -1.3 + a); else g.arc(x - 10, y - 8, 9, Math.PI + 1.3, Math.PI + 1.3 - a, true); g.stroke(); }
// 飛過去的箭、法術（h＝null：對手射的箭）
function arShot(g, h, x0, x1, y, k){ if (k < 0 || k >= 1) return; const X = Math.round(x0 + (x1 - x0) * k), Y = Math.round(y), s = x1 > x0 ? 1 : -1;
  if (!h || h.cls === 'archer') { g.fillStyle = '#bd6c4a'; g.fillRect(s > 0 ? X - 5 : X + 1, Y, 5, 1); g.fillStyle = '#e6ecf5'; g.fillRect(X, Y - 1, 1, 3); return; }
  g.save(); g.fillStyle = h.br === 'priest' ? '#fff3a0' : h.br === 'fire' ? '#ffb060' : '#d8b0ff'; const a = g.globalAlpha; g.globalAlpha = a * .45; g.fillRect(X - 2, Y - 2, 5, 5); g.globalAlpha = a; g.fillRect(X - 1, Y - 1, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(X, Y, 1, 1); g.restore(); }
// 他：tx＝對手在哪（箭、法術飛去那裡）。影子由叫的人畫
function arHero(g, h, x0, y0, L, c, tx, now, o){ const far = RANGED(h), q = ffHeroPose(L.hit, L.took, c, 1, far) || { ox:0, oy:0, tint:0 }, x = Math.round(x0 + q.ox), y = Math.round(y0 + q.oy);
  FGT.tint = q.tint; FGT.tg = g; try { drawSprite(g, h, x, y, false, now, Object.assign({ moving:false, left:false, noEmo:true, armed:true, tw:1, pose:arPose(h, L.hit, c), expr:'serious' }, o)); } finally { FGT.tint = 0; FGT.tg = null; }
  L.hit.forEach(b => far ? arShot(g, h, x + 10, tx, y - 9, (c - b.t + 110) / 110) : arArc(g, x, y, (c - b.t + 60) / 200, 1)); }
// 對手現在往哪挪、有沒有閃白。reach＝要跑多遠才打得到他（他是弓手、法師，站得遠）：先衝過去、打完退回來
function arFoeX(L, c, far, reach = 0){ const p = ffHitPose(L.hit, c, 1); let dx = p ? p.dx : 0; const t = L.took.map(q => c - q.t);
  if (!p) { const a = t.find(a => a > -140 && a < 170); if (a != null) dx = far ? (a > -40 && a < 120 ? 2 : 0) : ffPounce(a, 1); }
  if (reach > 0 && !far) { const a = t.find(a => a > -330 && a < 420); if (a != null) dx -= reach * (a < -100 ? ffOut2(ffK(a + 330, 230)) : a < 110 ? 1 : 1 - ffOut2(ffK(a - 110, 310))); }
  return { dx, white:!!p && p.kind === 'hurt' && !!p.f }; }
// 路人小人（對手、別人比賽的兩個人）：d＝1 他是站右邊、面向左的；d＝-1 站左邊
function arPerson(g, n, x, y, L, c, hx, d = 1, reach = 0){ const far = n === 'foe_archer', q = arFoeX(L, c, far, reach), im = q.white ? tintRoom(n, 'white') : ART.room && ART.room[n] ? rideCanvas(n, 'room') : null; if (!im) return; const X = Math.round(x + q.dx * d);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(X, y, 5, 1.6, 0, 0, 7); g.fill(); g.save(); g.translate(X, 0); if (d > 0) g.scale(-1, 1); g.drawImage(im, -Math.floor(im.width / 2), Math.round(y) - im.height); g.restore();
  L.took.forEach(b => far ? arShot(g, null, x - 8 * d, hx + 4 * d, y - 9, (c - b.t + 130) / 130) : arArc(g, X, y, (c - b.t + 60) / 200, -d)); }
// 火花、塵土、晃、聲音：每一下打到的那一刻放一次（k＝哪一場；時間倒回去、隔太久都不補放）
function arFx(k, L, c, hx, fx, y, now, o = {}){ const a = AR.at[k]; AR.at[k] = c; if (a == null || c < a || c - a > 400) return; const at = t => t > a && t <= c;
  L.hit.forEach(q => { if (!at(q.t)) return; ffSpark(fx - 4, y - 9, q.crit ? 9 : 4, o.straw ? ['#eac46e', '#fff0a8', '#c99a4a'] : FF_GOLD, now); if (o.straw) ffDust(fx, y - 8, q.crit ? 6 : 3, now, .7); if (q.crit) ffShake(2, now); if (!o.mute && (!o.soft || q.crit)) SFX(q.crit ? 'hit_crit' : sfxHitN(H()), { r:sfxR(), gap:30 }); });
  L.took.forEach(q => { if (!at(q.t)) return; if (q.x.eva) { if (!o.mute) SFX('miss', { r:1.1, gap:30 }); return; } ffSpark(hx + 6, y - 9, q.x.crit ? 8 : 4, q.x.blk ? FF_BLUE : FF_RED, now); if (!q.x.blk) ffShake(q.x.crit ? 3 : 1.2, now); if (!o.mute) { if (q.x.blk) SFX('ui_pick', { r:.8, gap:30 }); else SFX('hurt', { r:sfxR(), gap:30 }); } });
  if (o.dash) { const N = o.dash * AR_N; if (Math.floor((a - 180) / N) !== Math.floor((c - 180) / N)) ffDust(hx - 14, y + 1, 6, now); } }

// ================= 村子的鬥技場：決鬥、新秀挑戰、特訓、帶新人；後院自己練、跟人對練也用（office5.js） =================
const arFight = h => { const am = arenaMode(h); return am && am.fight && am.kind !== 'smith' ? am : null; };
const arVs = h => S.lz && S.lz.vs && lzAt(h, 'train') ? Object.assign(vcP(S.lz.vs), { cls:'warrior' }) : null;   // 跟旅館的客人過招；補上職業才有劍（大畫面、左上小窗同一個人，方絢 1/1「外地勇者空手」）
// §A3-10-約 他正在跟人面對面打（過招、決鬥、新秀挑戰、武鬥大會；yard＝後院對練也算）：別人先不跑來找他、旁邊的人不插話
const arTwo = (h, yard) => { try { const am = h && !offline && arFight(h); return !!am && (am.kind === 'arena' || am.kind === 'tour' || !!arVs(h) || !!yard && !!arYVs(h)); } catch (e) { return false; } };
// 站在鬥技場打鬥範圍裡的村民往兩邊退（map.js 每格叫）；正在走路、爬樓梯、回家的不動
function arAside(list){ const h = H(); if (!arTwo(h) || tourRound() >= 0) return; const a = V.x - 34, b = V.x + 62, T = V.t || 0;
  list.forEach(([n, p], i) => { if (p.cl || (p.t || 0) !== T || Math.abs(p.tx - p.x) >= 2 || p.x < a - 40 || p.x > b + 40) return; p.w = Math.max(p.w || 0, 4); if (p.x > a && p.x < b) { p.tx = p.x - a < b - p.x ? a - 4 - i % 3 * 8 : b + 4 + i % 3 * 8; } }); }
const arYVs = h => lzAt(h, 'ytrain') && typeof oydWho === 'function' ? oydWho().sp || null : null;   // 後院跟人對練
// 自己的時間軸：時鐘有走才往前（暫停、問你問題時停在那一下）；新的一場（中間斷了半秒以上、換了打法）從「各退開」開始
function arClock(now, key){ const d = now - (AR.lt ?? -1e9); if (d > 500 || AR.key !== key) { AR.c = 0; AR.go = 0; AR.at.vil = null; } else if (d <= 0) return AR.c; /* 同一格裡再問一次 */ else if (!AR.go && !lzMeHere(H())) AR.c = 0;   /* 你陪他來練：等你走到他旁邊才開打，不從兩個人中間穿過去（§I2-3c） */ else if (G_MUL > 0 && !S.paused) AR.c += Math.min(100, d); if (AR.c > 0) AR.go = 1; AR.lt = now; AR.key = key; return AR.c; }
// 這一刻：c＝時間軸、off＝他往前多少、foe＝對手站哪（都從 V.x 算）
function arVil(h, now, am){ const yard = lzAt(h, 'ytrain'), solo = ['train', 'coach'].includes(am.kind) && !arVs(h) && !arYVs(h), P = solo ? 1000 : AR_P, c = arClock(now, am.kind + solo + yard + !!(S.lz && S.lz.with) /* 打到一半你才答應陪他：從各退開重來，等你到 */), far = RANGED(h), g = solo || far ? 0 : arGap(c, P);
  return { P, c, solo, yard, g, L:arList(c, P, solo), off:far || yard && solo ? 0 : yard ? -7 * g : solo ? 2 : 12 - 16 * g, foe:yard ? (solo ? OYD_D - OYD_H : far ? 29 : 23 + 5 * g) : solo ? 26 : far ? 44 : 36 + 8 * g, reach:far && !solo ? (yard ? 10 : 22) : 0 }; }   // 後院只有籬笆那麼寬，衝的距離短一點；自己練的時候木樁固定在 OYD_D（office5.js）
const arPos = h => { const p = villagePos(h), am = arFight(h); return am ? [p[0] + arVil(h, performance.now(), am).off, p[1]] : p; };   // 他畫在哪（光圈、名字一起往前；真正的位置不動）
function arDrawHero(h, x, y, now, am){ const A = arVil(h, now, am); if (!A.solo && !RANGED(h) && arDash(A.c, A.P)) ffLines({ x:x - FGT.off, y }, 1);
  arHero(ctx, h, x, y, A.L, A.c, V.x + A.foe, now); arFx('vil', A.L, A.c, x, V.x + A.foe, y, now, { straw:A.solo, soft:A.solo /* 自己練：重的那下才有聲音 */, mute:S.paused || !!S.q || !!V.look || !!sheetT || uiHold(), dash:A.solo || RANGED(h) ? 0 : A.P }); }
// 稻草人：打中閃白往後倒，晃回來兩下
function arDummy(x, y, L, c, g = ctx){ const q = L.hit.filter(q => c >= q.t && c < q.t + 520).pop(), a = q ? c - q.t : 1e9, im = a < 60 ? tintRoom('dummy', 'white') : rideCanvas('dummy', 'room'), tilt = q ? (q.crit ? 20 : 13) * Math.cos(a / 520 * Math.PI * 2.5) * (1 - a / 520) : 0;
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y + 1, 7, 2, 0, 0, 7); g.fill(); g.save(); g.translate(x, y + 1); g.rotate(tilt * Math.PI / 180); g.drawImage(im, -Math.floor(im.width / 2), -im.height); g.restore(); return !!q && !!q.crit && a < 160; }
// 對手（map.js arenaShow 叫；y＝那一層的路）
function arenaFoe(now, n, y, g = ctx){ const h = H(), am = arFight(h); if (!am) return; const A = arVil(h, now, am); arPerson(g, n, V.x + A.foe, y, A.L, A.c, V.x + A.off, 1, A.reach); }
function arenaGuest(now, p, y, g = ctx){ const h = H(), am = arFight(h); if (!am) return; const A = arVil(h, now, am), q = arFoeX(A.L, A.c, RANGED(p), A.reach), b = A.L.took.filter(b => A.c - b.t > -140 && A.c - b.t < 470).pop();
  FGT.tint = q.white ? 1 : 0; FGT.tg = g; FGT.who = p; try { drawSprite(g, p, Math.round(V.x + A.foe + q.dx), y, false, now, { moving:false, left:true, noEmo:true, armed:2, atkT:b ? now - (A.c - b.t + 130) : null }); } finally { FGT.tint = 0; FGT.tg = FGT.who = null; } }
// 左上小格子（agwalk.js agcVil）：跟大畫面同一個對手、稻草人
const arDuelP = h => { const o = h && h.mission; if (o && o.rookie && o.dl && typeof seedP === 'function') return Object.assign({ cls:'warrior' }, seedP('rk-' + o.rookie, o.rookie, 'm', 19, '#c04a3a'));   /* §D1-5-4：新秀也畫成一個人（跟他走過來下戰帖時同一個樣子），才看得出誰倒下 */ const n = o && o.duel && typeof npc === 'function' ? npc(o.duel) : null; return n ? (n.cls ? n : Object.assign({}, n, { cls:'warrior' })) : null; };   // §B4-3-戰：決鬥的對手本人（對手自己來下、你去下戰帖都一樣）
function arFoeMini(g, h, now, am, y){ const A = arVil(h, now, am), p = arVs(h) || arYVs(h) || (am.kind === 'arena' ? arDuelP(h) : null); if (A.solo && A.yard) oydDummy(g, A); else if (A.solo) arDummy(V.x + A.foe, y, A.L, A.c, g); else if (p) arenaGuest(now, p.cls ? p : Object.assign({}, p, { cls:'warrior' }), y, g); else arenaFoe(now, am.kind === 'tour' ? ['foe_viking', 'foe_knight', 'foe_archer'][Math.max(0, tourRound()) % 3] : 'foe_viking', y, g); }
// 別人的比賽：兩個路人互打
function arOthers(g, x0, x1, y, now, c = now){ const L = arList(c, AR_P, false), k = arGap(c, AR_P); arPerson(g, 'foe_knight', x0 - 6 * k, y, { hit:L.took.filter(q => !q.x.eva && !q.x.blk), took:L.hit }, c, x1, -1); arPerson(g, 'foe_archer', x1 + 6 * k, y, L, c, x0, 1); }

// ================= 王都大競技場那格（capnew.js）：武鬥大會、大競技場特訓 =================
// 火花塵土放在自己的一包（大地圖那包不能混在一起）
function arPanel(g, t, now, A){ const M = A.mm, h = H(), y = 92, foe = A.foe || 'foe_viking', T0 = 900, c = t - T0, FL = M && M.fl && typeof tdPanel === 'function' ? M.fl : null /* §名-2-打：這一場真的打的過程（tourduel.js） */, PP = FL ? 1e12 : AR_P, end = FL ? FL.T : M ? A.ti - 2300 - T0 : 1e15, q = c - end, win = !!M && !!M.win, far = RANGED(h);
  if (M && M.no) { arOthers(g, 70, 96, y, now, t); cS(g, h, 20, 98, now, { expr:'normal' }); return; }   // 輸掉了：在場邊看別人比
  const L = FL ? tdList(FL, c) : arList(c, AR_P, false, end - 250), gap = c < 0 ? 1 : c > end - 700 ? 0 : arGap(c, PP, end), w = cbK(t, 0, 900), hx = far ? 20 + 38 * w : t < 900 ? 20 + 45 * w : 79 - 14 * gap, fx = 104 + 4 * gap; if (M && !FL) { if (win) L.hit.push({ t:end, crit:1, i:0 }); else L.took.push({ t:end, x:{ crit:1 } }); }   // 最後一下：照早就算好的輸贏（真的打的那種，最後一下就在紀錄裡）
  if (!A.fx) A.fx = { P:[], sh:null, d:0 }; const P0 = FGT.P, s0 = FGT.sh; FGT.P = A.fx.P; FGT.sh = A.fx.sh;
  try { arFx('pan', L, c, hx, fx, y, now, { dash:far ? 0 : PP }); if (M && q >= 120 && !A.fx.d) { A.fx.d = 1; ffDust(win ? fx + 14 : hx - 12, y + 1, 14, now, 1.4); ffShake(3, now); }
    const s = FGT.sh, k = s ? s.a - (now - s.t) / 95 : 0; g.save(); g.translate(k > 0 ? Math.round(Math.sin((now - s.t) / 17 + 1.2) * k * .7) : 0, 0);
    const fall = (d, x, f) => { const e = ffK(q, 380); g.save(); g.translate(x + d * 16 * ffOut2(e), y + 2 - Math.sin(Math.PI * e) * 9); g.rotate(d * Math.PI / 2 * ffOut2(e)); f(); g.restore(); };   // 被打飛，倒在沙地上
    const fp = FL ? tdPer(M.o || M) : null;   // §名-2-打：對手畫成他的職業
    if (M && q >= 0 && win) fall(1, fx, () => fp ? cS(g, fp, 0, 0, now, { expr:'sad', left:true }) : cP(g, foe, 0, 0, true)); else if (M && q >= 420) { if (fp) cS(g, fp, fx, y - cHop(now, 2) * 2, now, { left:true }); else cP(g, foe, fx, y, true, cHop(now, 2) * 2); } else if (fp) tdFoe(g, fp, fx, y, L, c, hx, now, far ? 24 : 0); else arPerson(g, foe, fx, y, L, c, hx, 1, far ? 24 : 0);
    if (M && q >= 0 && !win) fall(-1, hx, () => cS(g, h, 0, 0, now, { expr:'sad' })); else if (M && q >= 420) cS(g, h, hx, y - cHop(now, 1) * 2, now); else if (t < 900) cS(g, h, hx, y, now, { moving:true, expr:'serious' });
    else { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(Math.round(hx), y + 1, 8, 2.4, 0, 0, 7); g.fill(); if (!far && arDash(c, PP) && gap > 0 && ffBits()) { g.fillStyle = 'rgba(255,255,255,.7)'; [[-13, 14], [-8, 20], [-3, 12]].forEach(([b, n]) => g.fillRect(Math.round(hx - 8 - n), y + b, n, 1)); } arHero(g, h, hx, y, L, c, fx, now); }
    ffDrawBits(now, g); g.restore(); if (FL) tdPanel(g, c, M, hx, fx, y);
  } finally { A.fx.P = FGT.P.filter(p => now - p.t0 < p.l); A.fx.sh = FGT.sh; FGT.P = P0; FGT.sh = s0; } }

// ================= 紮營夜襲（§A3-4 野-3；wild.js campRaid 擲到才來） =================
// RAID＝{ a:演到第幾毫秒, lt:上一格的時間, win, k:哪種怪 }，不存檔。輸贏先擲好記在 h.raidN（有存檔），演完才寫訊息、受傷；看不到營地、離線、演到一半重新整理：直接結清
const crEnd = R => R.win ? 8900 : 7600, CR_BACK = 6900, CR_IN = 8400, CR_OUT = 1300, CR_GO = 2500;   // 演多久；打贏後幾時走回帳篷、幾時鑽進去；他幾時鑽出帳篷；幾時開打（怪先走過來）
const crHits = win => win ? { hit:[{ t:300, i:0 }, { t:1300, i:0 }, { t:1470, i:1 }, { t:2500, crit:1, i:0 }], took:[{ t:850, x:{} }, { t:2000, x:{ eva:1 } }], end:2500 } : { hit:[{ t:300, i:0 }], took:[{ t:850, x:{} }, { t:1800, x:{ crit:1 } }], end:1800 };
const crMX = h => h.campX + 128, crY = h => h.campY + 2;
// 他在哪；還在帳篷裡回 null
function crX(h, R){ const far = RANGED(h), a = R.a, x = h.campX, tent = x + 64, to = far ? x + 92 : x + 106, c = a - CR_GO; if (a < CR_OUT || (R.win && a > CR_IN + 200)) return null;
  const k = far ? ffK(a - CR_OUT, 700) : .35 * ffK(a - CR_OUT, 450) + .65 * ffOut2(ffK(c - 180, 120)), q = c - 1800; if (R.win && a > CR_BACK) return to + (tent - to) * ffK(a - CR_BACK, CR_IN - CR_BACK); return tent + (to - tent) * k - (!R.win && q > 0 ? 18 * ffOut2(ffK(q, 380)) : 0); }
function crTick(){ const R = RAID; if (!R) return false; const h = S && H(), now = performance.now(), d = now - R.lt; R.lt = now;
  if (offline || !h || h.act !== 'camp' || !h.campOut || !tfSeen(h.campX, h.campY)) { RAID = null; return false; }
  if (!S.paused && !$('thea') && !document.hidden && !S.q && !sheetT && !uiHold() && !['mission', 'evp', 'end', 'dying'].some(k => $(k).classList.contains('on'))) R.a += Math.min(100, Math.max(0, d)); if (R.a >= crEnd(R)) { if (!R.win) h.x = crX(h, R); RAID = null; return false; }   // 打輸：從他坐著的地方站起來走回去
  if (R.win && R.a > 5400 && !R.w) { R.w = 1; if (h.raidN) h.raidN.s = 1; say(pickS(CR_WIN)); }
  if (R.a >= CR_OUT) { h.alpha = 1; if (!R.s) { R.s = 1; say(pickS(['……睡到一半被吵醒', '外面有聲音……誰？'])); } } return true; }   // 鑽出帳篷才開口（睡著時他是透明的，時鐘停著不會自己變回來）
// 演的時候時鐘停住（睡著時跑三倍、×10 時更快，不停的話還沒打完天就亮了）
{ const hook = () => { if (typeof slowMul !== 'function' || slowMul.cr || !slowMul.raid) return !!(typeof slowMul === 'function' && slowMul.cr); const s0 = slowMul; slowMul = function(){ const r = s0(); try { if (crTick()) return 0; } catch (e) { console.error(e); RAID = null; } return r; }; Object.assign(slowMul, s0); slowMul.cr = 1; return true; };
  const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 200); }
const crFade = m => { const h = RAID && H(); if (!h || m.x < h.campX - 20 || m.x > h.campX + 230 || Math.abs(m.y - h.campY) > 24) return 1; return Math.max(1 - ffK(RAID.a, 400), ffK(RAID.a - crEnd(RAID) + 500, 500)); };   // 營地旁邊平常的怪先淡掉，不擋到打鬥
// 怪：走過來 → 挨打、撲 → 倒下壓扁揚塵土；他輸了牠留在原地，最後淡掉
function crFoe(now){ const h = H(), R = RAID, y = crY(h), c = R.a - CR_GO, L = crHits(R.win), q = c - L.end, x = R.a < 2200 ? crMX(h) + 82 * (1 - R.a / 2200) : crMX(h), dead = R.win && q >= 0, f = arFoeX(L, c, false, RANGED(h) ? 18 : 0), p = dead ? ffDeath(q, 1, MFLY.has(R.k) ? 7 : 0) : ffHitPose(L.hit, c, 1); if (dead && !p) return;
  ctx.save(); ctx.globalAlpha = p && p.a != null ? p.a : 1 - ffK(R.a - crEnd(R) + 500, 500); drawMonster(ctx, R.k, x + (dead ? p.dx : f.dx), y, p ? p.kind : R.a < 2200 ? 'walk' : 'idle', p ? p.f : Math.floor(now / 150) % 4, false, true, 0, p && p.sq, p && p.lift); ctx.restore();
  if (dead && q > 80 && !R.d) { R.d = 1; ffDust(x + 6, y, 7, now); SFX('poof', { r:1, gap:40 }); }
  if (R.a > 600 && R.a < CR_OUT) emoAt('驚訝', h.campX + 64, y - 26, R.a - 600); }   // 帳篷上先冒「！」
// 他（map.js drawMap 畫他的地方叫；x、y 已經是 crX 算好的）
function crHero(h, x, y, now){ const R = RAID, c = R.a - CR_GO, L = crHits(R.win), q = c - L.end; arFx('camp', L, c, x, crMX(h), y, now); if (!RANGED(h) && c > 180 && !R.g) { R.g = 1; ffDust(h.campX + 80, y + 1, 6, now); }
  if (!R.win && q >= 0) { const k = ffK(q, 380); if (k >= 1 && !R.d) { R.d = 1; ffDust(x, y + 1, 10, now); } FGT.tint = q < 60 ? 1 : q < 160 ? 2 : 0; try { drawSprite(ctx, h, x, Math.round(y - Math.sin(Math.PI * k) * 8), false, now, { moving:false, left:false, noEmo:true, crouch:k >= 1, expr:'sad' }); } finally { FGT.tint = 0; } return; }   // 被打退，撐著坐在地上
  if (R.win && R.a > CR_BACK) { const a1 = ctx.globalAlpha; ctx.globalAlpha = a1 * (1 - ffK(R.a - CR_IN, 200)); drawSprite(ctx, h, x, y, false, now, { moving:R.a < CR_IN, left:true, noEmo:true }); ctx.globalAlpha = a1; return; }   // 走回帳篷繼續睡
  if (!RANGED(h) && c > 180 && c < 300) ffLines({ x:x - FGT.off, y }, 1); const mv = R.a < CR_OUT + (RANGED(h) ? 700 : 450), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * ffK(R.a - CR_OUT, 200);
  arHero(ctx, h, x, y, L, c, crMX(h), now, { expr:R.win && q > 500 ? 'happy' : 'serious', moving:mv, pose:mv ? null : arPose(h, L.hit, c) }); ctx.globalAlpha = a0; }
// 畫他之前把他放到打鬥的位置（光圈、名字、泡泡跟著走），畫完 ffRest 放回去
{ const p0 = ffPlace, r0 = ffRest; let b = null;
  ffPlace = function(h, now){ if (!RAID || h !== H() || h.act !== 'camp' || h.campX == null) return p0.apply(this, arguments); const x = crX(h, RAID); b = { h, y:h.y, a:h.alpha }; FGT.h = h; FGT.x0 = h.x; FGT.off = 0; FGT.eng = null; if (x == null) h.alpha = 0; else { h.x = x; h.y = crY(h); } };
  ffRest = function(){ if (b) { b.h.y = b.y; b.h.alpha = b.a; b = null; } return r0.apply(this, arguments); }; }
// 鏡頭移到帳篷右邊：怪走過來、他衝出去都看得到
{ const w0 = worldCam; worldCam = function(h){ const r = w0.apply(this, arguments); if (RAID && r && h === H() && h.act === 'camp' && h.campX != null && !V.look && V.pan == null) r[0] = h.campX + 72; return r; }; }
