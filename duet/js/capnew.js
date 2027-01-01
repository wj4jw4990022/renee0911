// §A2-5-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · capnew.js：開了王都分部，選單每月多一個新項目（方絢 12/22；規劃的戊表＋四棟新房子做什麼）
//   大武具店（打造多一頁）、大競技場特訓（照顧多一項）、看戲（約出去多一格）、大型代言和綜藝通告（業務的商會多案子）、拍賣預告（商店多一頁）
//   武鬥大會在大競技場比、年度大賞在大劇院頒、拍賣會在拍賣場辦
'use strict';
// S.cb.nw：{ 項目:哪個月開 }；S.cb.nwM：最近一次開是哪個月；S.cb.wp：這個月大武具店的 3 件；S.aucPre：下次拍賣會賣什麼
// S.cb.box：拿到了、還沒選換上還是不換的裝備 [{ it, p, g }]（選了才清掉，中間關掉遊戲，下次打開會再問）
// S.cb.job：約好還沒去做的那一件（run＝正在演；演完才清掉，演到一半關掉遊戲，下次打開會重演） { k, d:哪一週約的, on:哪一週去, paid, it, o, g:第幾代 }
const CN_L = [
  { k:'smith', m:2, b:'weapon', t:'大武具店', pg:['王都有一間大武具店。\n每個月賣 3 件做好的裝備。', '在「打造」裡面，多了一頁「大武具店」。'], go:'craft', at:['#shB [data-b="sm_t_shop"]', '點「大武具店」。'] },
  { k:'arena', m:3, b:'arena', t:'大競技場', pg:['大競技場可以特訓了。\n比村裡的特訓學得多。', '在「照顧」裡面，多了「大競技場特訓」。'], go:'care', at:['#shB [data-crc="cnar"]', '點「大競技場特訓」。'] },
  { k:'theater', m:4, b:'theater', t:'大劇院看戲', pg:['大劇院晚上有戲可以看。\n看完心情會變好。', '點他，按「互動」。\n「約出去」多了「看戲」。'], go:null },
  { k:'show', m:5, b:'theater', t:'大劇院的案子', pg:['大劇院會找他拍大型代言、上綜藝。\n錢和名聲都多一倍。', '去「業務」找商會談，會帶回這種案子。'], go:'biz', at:['#shB [data-bz="k_mer"]', '點「商會」。'] },
  { k:'auction', m:0, b:'auction', t:'拍賣預告', pg:['拍賣場會先公布下次賣什麼。', '在「商店」裡面，多了一頁「拍賣預告」。'], go:'shop', at:['#shS [data-cnau]', '點「拍賣預告」。'] } ];
const cnRow = k => CN_L.find(x => x.k === k), cnNw = () => (S && S.cb && S.cb.nw) || {}, cnOn = k => cnNw()[k] != null, cnJob = () => (S && S.cb && S.cb.job) || null;
const cnSt = () => !!(S && S.cb && S.cb.st === 'on'), cnShut = () => cnSt() && !!S.cb.shut;
const cnBusy = () => { const j = cnJob(); return !offline && !!j && j.on === dk() && ['arena', 'gig'].includes(j.k); };   // 今天要去大競技場、大劇院：先不回村

// ================= 每個月最多亮一個：那個月第 2 週早上 10 點後跳小卡 =================
const cnDue = () => { if (!cbOpen() || S.cb.nwM === S.day) return null; const L = CN_L.filter(x => !cnOn(x.k)); return L.filter(x => x.m && S.day - S.cb.om >= x.m).filter(x => !cnWait(x))[0] /* 要等他到王都的先等著，後面不用等的照跳 */ || (typeof stageOf === 'function' && stageOf() >= 3 && L.find(x => x.k === 'auction')) || null; };
// 第 4、5 階段細跑第 7 條（方絢 12/23 看過順序表）：大競技場、看戲要他人在王都才按得下去，等到按得下去、沒有演出才跳卡、才用黃框帶；等了 1 個月他都沒去王都就只跳卡，不帶
const cnNeed = k => k === 'arena' || k === 'theater', cnShow = () => !!(S.q || CBS || ROADV || LFE || TS || TA || GWIN || DR || V.look);
const cnNo = k => cnWhy(H()) || (k === 'arena' && (careHas('ctrain') || twOn(H()) || twFull(H(), twWkC(H()))) ? '這個月練過了' : '');   // §K4-1a-2：大競技場那格這個月練過也按不下去，介紹卡和黃框一起等下個月
const cnWait = x => { const y = cnNeed(x.k) && cnNo(x.k); if (!y) return false; const w = S.cb.nwW = S.cb.nwW || {}; if (w[x.k] == null) w[x.k] = dk(); return dk() - w[x.k] < 4 || y !== '到王都才能做' && !cbHomeNow(H()); };   // 滿一個月了，人在王都只是在養傷、約了別的：再等一下就好
// 帶到一半他離開王都：黃框先收起來記著（S.cb.fkW），不擋別的卡；他再到王都、那格按得下去、沒有演出才接著帶
function cnPark(h){ const T = S.tut, F = T && T.fk, W = S.cb.fkW; if (F && F.cn && !T.on) { T.fk = null; return; } if (F && F.cn && cnNeed(F.cn) && cnNo(F.cn)) { if (!F.s) S.cb.fkW = (W || []).filter(k => k !== F.cn).concat(F.cn); T.fk = null; tutDraw(); save(); return; }
  if (!W || !W.length) return; if (!T || !T.on) { delete S.cb.fkW; return; } if (T.fk || S.featWk === dk() && CNCARD || cnShow() || cnNo(W[0]) || !cnFree()) return; T.fk = { k:'cn', cn:W.shift(), d:dk() }; tutDraw(); save(); }
let CNCARD = 0;
const cnPic = b => { const c = CA[b](0); return `<img src="${c.toDataURL()}" width="${Math.round(c.width * 1.4)}" height="${Math.round(c.height * 1.4)}" alt="" draggable="false" style="image-rendering:pixelated">`; };
function cnCard(x){ CNCARD = 1; popMark(); S.featDay = S.featWk = dk(); if (sheetT) closeSheet(); const far = cnNeed(x.k) && !!cnNo(x.k), lead = !!(S.tut && S.tut.on) && !far;
  flipCard(cnPic(x.b), x.t, x.pg.concat(far ? ['等他到王都就能約。'] : lead ? ['我帶你去看。\n照黃框按就好。'] : []), () => { CNCARD = 0; (S.cb.nw = S.cb.nw || {})[x.k] = S.day; S.cb.nwM = S.day; if (x.k === 'theater') { const h = H(); h.bondSeen = (h.bondSeen || []).filter(k => k !== 'play'); }
    ev('good', '新功能', `王都多了新的事可以做：${x.t}`); if (lead) S.tut.fk = { k:'cn', cn:x.k, d:dk() }; if (typeof tutDraw === 'function') tutDraw(); renderAll(); save(); }); }
// 黃框帶路：選單 → 那一頁 → 新的那一項
const CNFS = { n:'f', when:() => true, at:() => { const x = cnRow(S.tut.fk.cn), q = s => document.querySelector(s);
  if (x.k === 'theater') { const tm = $('tmenu'); if (tm) return talkPg !== 1 ? [tm.querySelector('[data-pg="1"]'), '點「交情・約出去」。'] : [tm.querySelector('[data-cnplay]'), '「看戲」在這裡。']; if ($('hmenu')) return [q('#hmenu [data-cmd="talk"]'), '按「互動」。']; if (sheetT) return [null, '']; return [tutHero(), '點他。']; }
  if (sheetT === 'menu') return [q(`[data-mb="${x.go}"]`), `點「${MB[x.go].n}」。`]; if (sheetT) return mbK === x.go ? [q(x.at[0]), x.at[1]] : [null, '']; return [$('bMenu'), '點「選單」。']; } };
{ const f0 = t1FS; t1FS = function(){ const F = S.tut.fk; if (!F || !F.cn) return f0.apply(this, arguments); const x = cnRow(F.cn), end = () => { S.tut.fk = null; save(); return null; };
    if (tutHas('k', 'f')) { S.tut.k = S.tut.k.filter(k => k !== 'f'); return end(); } if (!x || !cnOn(x.k) || dk() - F.d > 1) return end();
    if (x.k === 'smith' && sheetT === 'gear' && SS('smith') && SM.tab === 'shop') return end(); if (x.k === 'auction' && sheetT === 'gear' && SS('aucp')) return end();
    if (x.k === 'theater') { if ($('tmenu') && talkPg === 1) { F.s = F.s || Date.now(); if (Date.now() - F.s > 6000) return end(); } else if (F.s) return end(); }
    if (S.q || CBS || ROADV || cnNeed(x.k) && (cnShow() || cnNo(x.k))) return null;   /* 有演出、他離開王都：黃框先收掉，可以按了再接著帶（cnPark） */ return CNFS; }; }
document.addEventListener('click', e => { const F = S && S.tut && S.tut.fk; if (F && F.cn && e.target.closest && (e.target.closest('[data-crc="cnar"]') && F.cn === 'arena' || e.target.closest('[data-bz="k_mer"]') && F.cn === 'show')) S.tut.fk = null; }, true);

// ================= 現在能不能去 =================
// 他人在王都、今晚會回分部，才能約；人在村裡時寫「到王都才能做」
function cnWhy(h){ if (cnShut()) return '分部關著，補清房租就能用'; if (!cbOpen()) return '到王都才能做'; const j = cnJob(); if (j) return j.k === 'smith' ? '他還沒去拿上一件' : '已經約好別的了';
  if (!cbFar(h) || h.capB) return '到王都才能做'; if (h.capBed || h.bedDays > 0) return '他在' + bedN(h); if (!['post', 'hunt', 'rest', 'idle', 'mission'].includes(h.act)) return `${pron(h)}走不開`; const z = h.act === 'hunt' ? h.zone : h.act === 'mission' && h.mission ? h.mission.z : 2; if (z > 2) return '到王都才能做';
  return cbHomeNow(h) ? '今天要回村子了' : ''; }
const cnFree = () => !offline && !S.paused && !S.q && !S.bq && !V.look && !ROADV && !CBS && !LFE && !uiHold() && !uiOpen() && !document.hidden && !S.agOut && !(typeof DR !== 'undefined' && DR) && !document.querySelector("#mission.on, #end.on, #dying.on, #evp.on, #thea");
const cnAdd = o => { S.cb.job = Object.assign({ d:dk(), g:S.gen || 1 }, o); save(); };
const CNN = { arena:'大競技場特訓', smith:'去大武具店拿裝備', theater:'看戲' };
const cnSame = o => o.g === (S.gen || 1) && !['dead', 'retired', 'left'].includes(H().act);   // 還是約好的那位勇者
function cnBack(why){ const j = cnJob(); if (!j) return; S.cb.job = null; if (j.k === 'gig') { if (cnSame(j)) { j.o.agreed = 1; S.queue.unshift(j.o); } return; }
  if (j.k === 'smith') { if (cnSame(j)) { ev('', '大武具店', `大武具店託驛站把${itemName(H(), j.it)}送來了`); cnGive(H(), j.it, j.p); } else cnRefund(j); return; }
  if (j.paid) { S.gold += j.paid; finAdd('shop', j.paid); } sys(`${why}，${CNN[j.k]}沒去成${j.paid ? `，退回 ${fmt(j.paid)} 金` : '，沒有收錢'}`); renderAll(); }

// ================= 演出：從分部走到那棟、進去、走回來 =================
const cnPath = b => { const B = capBld(b), x0 = cbDoorX(), x1 = capDoor(b), y = capY, st = CAP_ST[0]; const L = B.t === 0 ? [[x0, y(0), x1, y(0)]] : [[x0, y(0), CAP.x0 + st[1], y(0)], [CAP.x0 + st[1], y(0), CAP.x0 + st[0], y(1)], [CAP.x0 + st[0], y(1), x1, y(1)]];
  let s = 0; L.forEach(p => { p.n = Math.hypot(p[2] - p[0], p[3] - p[1]); s += p.n; }); return { L, s }; };
const cnAtP = (P, d) => { let k = clamp(d, 0, P.s); for (const p of P.L) { if (k <= p.n) { const q = p.n ? k / p.n : 1; return [p[0] + (p[2] - p[0]) * q, p[1] + (p[3] - p[1]) * q, p[2] < p[0]]; } k -= p.n; } const e = P.L[P.L.length - 1]; return [e[2], e[3], e[2] < e[0]]; };
let CNS = null;   // 屋裡那格畫面
// o：b 哪一棟、k 屋裡演哪一段、ti 屋裡演多久、walk 要不要走路（0＝直接看屋裡）、me 你也去、end 演完、hr 演完幾點
function cnGo(o){ const P = o.walk ? cnPath(o.b) : null, tw = P ? clamp(P.s / 95 * 1000, 1400, 4600) : 500, ti = o.ti; if (sheetT) closeSheet();
  if (o.walk) { cbLook(cbDoorX() - 6, 1); } else cbLook(capDoor(o.b) - 6, 1);
  const t0 = S.t; CBS = Object.assign({ k:'new', c:0, lt:performance.now(), t0:performance.now(), P, tw, T0:t0 }, o, { dur:tw + ti + (o.walk ? tw : 200), end(){ cnPanelOff(); V.look = null; cam.snap = 1; scnFade(); if (o.hr != null) S.t = Math.max(S.t, Math.min((o.hr - 6) / 24, .99) * DAY_SEC); o.end && o.end(); renderAll(); save(); } }); }
const cnTM = { weapon:'去大武具店', arena:'去大競技場', theater:'去大劇院', auction:'去拍賣場' };
function cnMeTxt(){ const A = CBS; return A.me ? `和${H().name}一起${cnTM[A.b]}` : S.agOut ? '出門在外' : '在分部一樓看委託'; }
{ const l0 = legTxt; legTxt = function(h){ if (h === H() && CBS && CBS.k === 'new') return CBS.st || cnTM[CBS.b]; if (h === H() && ((CBS && CBS.skip) || (ROADV && ROADV.skip))) return ROADV && ROADV.d === 'vil' ? '騎馬回村子的路上' /* §D6-5 */ : '去王都的路上'; return l0.apply(this, arguments); }; }
{ const d0 = cbDraw; cbDraw = function(now){ if (CBS && CBS.k === 'new') { try { cnDraw(now); } catch (e) { console.error(e); if (!scnErr++) CBS.c = CBS.dur; } } return d0.apply(this, arguments); }; }
function cnDraw(now){ const A = CBS, h = H(), t = A.c, a = A.tw, b = A.tw + A.ti; if (A.hr != null && t >= a) S.t = A.T0 + Math.max(0, (A.hr - 6) / 24 * DAY_SEC - A.T0) * cbK(t, a, b);   // 屋裡那段天色慢慢過去
  if (t >= a && t < b) { cnPanel(A, t - a, now); return; } if (CNS) cnPanelOff(); if (!A.P) return;
  const back = t >= b, k = back ? 1 - cbK(t, b, b + a) : cbK(t, 0, a), d = A.P.s * k, f = back ? cbK(t, b, b + 300) * (1 - cbK(t, A.dur - 250, A.dur)) : cbK(t, 0, 250) * (1 - cbK(t, a - 300, a));
  const one = (p, off, i) => { const [x, y, lf] = cnAtP(A.P, back ? Math.min(A.P.s, d + off) : d - off); drawSprite(ctx, p, Math.round(x), Math.round(y) - (cbHop(now, i) ? 1 : 0), false, now + i * 60, { moving:true, left:back ? !lf : lf, noEmo:true, expr:back ? 'happy' : 'normal' }); return [x, y]; };
  ctx.save(); ctx.globalAlpha = f; if (A.me && d > 14) one(bossP(), 18, 1); const [x, y] = one(h, 0, 0); if (back && A.it) { flArm(h, 1, 'up'); flArm(h, -1, 'up'); } if (back && A.it) cnItem(x, y - 34, A.it, now); ctx.restore();
  if (A.go1 && !back && t > 300 && t < 2600) tfSay(x, y - 40, A.go1); if (back && A.bk && t > b + 300 && t < b + 2900) tfSay(x, y - (A.it ? 58 : 40), A.bk);
  if (V.look) { V.look.b.x = Math.round(x) - 1; V.look.b.y = 128 - Math.round(capY(0) - y); } }
// 頭上舉著新裝備，後面一圈光
let CNIT = null;
function cnItem(x, y, it, now){ if (!CNIT || CNIT.it !== it) { const im = new Image(); im.src = itURL(H(), slotFor(H(), it), it); CNIT = { it, im }; } const c = ICOL[it.c].c; ctx.save(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + now / 900, r = 13 + (i % 2) * 3; ctx.fillStyle = i % 2 ? '#fff6e8' : c; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); } ctx.imageSmoothingEnabled = false; if (CNIT.im.complete) ctx.drawImage(CNIT.im, Math.round(x - 9), Math.round(y - 9), 18, 18); ctx.restore(); }
// 點一下跳過；武鬥大會真的打的那場（十幾二十秒）要點兩下，怕誤點就少看一場（§名-2-打）
function cnSkip(){ const A = CBS; if (!(A && A.k === 'new' && A.c > 300)) return; const n = performance.now(); if (A.mm && A.mm.fl && A.c < A.tw) { A.c = A.tw; return; } /* 還在走去競技場：只跳過走路 */ if (A.mm && A.mm.fl && A.c < A.tw + A.ti && !(A.skT && n - A.skT < 2500)) { A.skT = n; return; } cbNext(); }
cv.addEventListener('click', e => { if (!(CBS && CBS.k === 'new')) return; e.stopImmediatePropagation(); cnSkip(); }, true);
setInterval(() => { try { const A = CBS; if (A && A.k === 'new' && !S.paused && performance.now() - A.t0 > A.dur * 3 + 8000) cbNext(); if (CNS && !(A && A.k === 'new')) cnPanelOff(); } catch (e) { console.error(e); } }, 800);   // 萬一沒畫到，也不要把時間卡住
{ const p0 = pipCtx; pipCtx = function(){ return CBS && CBS.k === 'new' ? null : p0.apply(this, arguments); }; }

// ---------- 屋裡那格畫面（170×104，放大兩倍） ----------
const CNW = 170, CNH = 104;
function cnPanelOff(){ const e = $('cnS'); if (e) e.hidden = true; CNS = null; }
function cnPanel(A, t, now){ let e = $('cnS'); if (!e) { e = document.createElement('div'); e.id = 'cnS'; e.className = 'cns'; e.innerHTML = `<b></b><canvas width="${CNW}" height="${CNH}"></canvas><p></p>`; $('app').appendChild(e); e.onclick = ev0 => { ev0.stopPropagation(); cnSkip(); }; }
  const D = CN_ROOM[A.k2] || CN_ROOM.play; if (!CNS) { CNS = { A }; e.hidden = false; const n = A.nm || capBld(A.b).n; e.firstChild.textContent = n; A.sfx && SFX(A.sfx, {}); }
  const g = e.children[1].getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, CNW, CNH); D(g, t, now, A); { const k = Math.max(1 - cbK(t, 0, 350), cbK(t, A.ti - 350, A.ti)); if (k > 0) { g.fillStyle = `rgba(16,18,30,${k})`; g.fillRect(0, 0, CNW, CNH); } }
  const L = (A.say || []).find(([a, b]) => t >= a && t < b), s = A.skT && now - A.skT < 2500 ? '再點一下跳過這場' : L ? L[2] : ''; if (e.lastChild.textContent !== s) e.lastChild.textContent = s; }
const cR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const cP = (g, n, x, y, flip, hop = 0) => { const c = rideCanvas(n, 'room'); if (!c) return; g.save(); g.translate(Math.round(x), 0); if (flip) g.scale(-1, 1); g.drawImage(c, -Math.floor(c.width / 2), Math.round(y) - c.height - hop); g.restore(); };
const cS = (g, p, x, y, now, o = {}) => { try { drawSprite(g, p, Math.round(x), Math.round(y), false, now, Object.assign({ moving:false, noEmo:true, expr:'happy' }, o)); } catch (e) {} };
const cHeart = (g, x, y) => { cR(g, x, y, 2, 2, '#ff6a7a'); cR(g, x + 3, y, 2, 2, '#ff6a7a'); cR(g, x, y + 1, 5, 2, '#ff6a7a'); cR(g, x + 1, y + 3, 3, 1, '#ff6a7a'); cR(g, x + 2, y + 4, 1, 1, '#ff6a7a'); };
const cStar = (g, x, y, c = '#fff6a0') => { cR(g, x - 4, y, 9, 1, c); cR(g, x, y - 4, 1, 9, c); cR(g, x - 1, y - 1, 3, 3, '#fff'); };
const cHop = (now, i) => { const k = Math.floor(now / 160 + i * 1.7) % 6; return k === 0 ? 2 : k === 1 ? 1 : 0; };
const cConf = (g, now, n = 26) => { for (let i = 0; i < n; i++) { const x = (i * 53 + Math.sin(now / 400 + i) * 6 + CNW) % CNW, y = (now / 22 + i * 37) % CNH; cR(g, x, y, 2, i % 2 ? 2 : 3, ['#de4646', '#f2c14e', '#5ca0e8', '#78be60', '#f49696'][i % 5]); } };
// 大劇院：舞台、紅幕、台下的人頭；左邊包廂坐著他和你
function cStage(g, t, now, box, op = 1){ cR(g, 0, 0, CNW, CNH, '#3a2036'); cR(g, 24, 12, 146, 66, '#4a6a9a'); cR(g, 24, 12, 146, 20, '#3a5484'); cR(g, 24, 46, 146, 20, '#5a8a6a'); cR(g, 24, 70, 146, 14, '#b0703c'); cR(g, 24, 70, 146, 2, '#e0a060'); for (let i = 0; i < 9; i++) cR(g, 30 + i * 16, 74, 1, 10, '#74472a'); cR(g, 24, 84, 146, 3, AK_OL); }
function cCurt(g, k){ const w = 73 * (1 - k * .8); [[24, 1], [170 - w, -1]].forEach(([x]) => { cR(g, x, 12, w, 72, '#c83a3a'); for (let i = 3; i < w; i += 8) { cR(g, x + i, 12, 2, 72, '#8e2430'); cR(g, x + i + 3, 12, 1, 72, '#f07a5a'); } }); cR(g, 24, 6, 146, 9, '#a02830'); cR(g, 24, 13, 146, 2, '#f2c14e'); for (let i = 0; i < 12; i++) cR(g, 27 + i * 12, 15, 7, 4, '#a02830'); cR(g, 24, 4, 146, 2, AK_OL); }
function cAud(g, now, on){ for (let i = 0; i < 11; i++) { const y = 95 + i % 2 * 3 - (on ? cHop(now, i) : 0), x = 38 + i * 13; cR(g, x - 1, y - 1, 10, 9, AK_OL); cR(g, x, y, 8, 8, ['#6a4430', '#e8b878', '#3a3a4a', '#a8622e', '#8a5a9a'][i % 5]); cR(g, x - 3, y + 7, 14, 8, AK_OL); } }
function cBox(g, now, me, ex){ cR(g, 0, 20, 32, 84, AK_OL); cR(g, 0, 22, 30, 80, '#5a2e4a'); cR(g, 0, 22, 30, 3, '#f2c14e'); cS(g, H(), me ? 21 : 15, 63, now, { left:false, expr:ex || 'happy' }); if (me) cS(g, bossP(), 7, 63, now, { left:false }); cR(g, 0, 60, 32, 20, AK_OL); cR(g, 0, 62, 30, 16, '#c83a3a'); cR(g, 0, 62, 30, 3, '#f2c14e'); for (let i = 4; i < 30; i += 7) cR(g, i, 66, 1, 12, '#8e2430'); }
const CN_ROOM = {
  // 看戲：騎士救公主、打倒魔王
  play(g, t, now, A){ cStage(g, t, now); const k = cbK(t, 500, 1300) * (1 - cbK(t, A.ti - 1300, A.ti - 600)), f = t > 2600 && t < 5200, win = t >= 5200, kx = 52 + 26 * cbK(t, 1500, 2500) + (f && now % 700 < 200 ? 6 : 0);
    if (!win || t < 5900) { g.save(); g.globalAlpha = 1 - cbK(t, 5200, 5900); drawMonster(g, 'boneking', 130 - (f && now % 700 > 420 ? 5 : 0), 80, win ? 'down' : f ? 'attack' : 'laugh', Math.floor(now / 200) % 4, false, true); g.restore(); }
    cP(g, 'foe_knight', win ? 78 + 44 * cbK(t, 5400, 6300) : kx, 80, false, win && t > 6300 ? cHop(now, 1) : 0); if (win && t > 5600) cP(g, 'cw1', 146 + 22 * (1 - cbK(t, 5600, 6300)), 80, true, cHop(now, 3)); if (f && now % 700 < 160) cStar(g, 94, 62); if (win && t > 6300) { cHeart(g, 131, 46 - (now / 60) % 8); cConf(g, now, 18); }
    cCurt(g, k); cAud(g, now, win); cBox(g, now, A.me, f ? 'shock' : 'happy'); if (win) cHeart(g, 12, 38 - (now / 90) % 6); },
  // 大型代言：大看板前擺姿勢，閃光燈一直閃
  endorse(g, t, now, A){ cStage(g, t, now); const bb = rideCanvas('billboard', 'room'), p = Math.floor(now / 1100) % 3; g.drawImage(bb, 110, 80 - bb.height * 1.4, bb.width * 1.4, bb.height * 1.4); cS(g, H(), 92, 80 - (now % 1100 < 130 ? 2 : 0), now, { left:p === 1 }); cP(g, 'cam_man', 52, 82, false); if (now % 1100 < 150) { cR(g, 58, 66, 9, 9, '#fff'); cR(g, 40, 12, 130, 72, 'rgba(255,255,255,.25)'); } cCurt(g, cbK(t, 400, 1200)); cAud(g, now, t > 1500); if (A.me) cBoss(g, now); },
  // 綜藝：主持人問問題，他轉圈、跳起來，彩紙
  variety(g, t, now, A){ cStage(g, t, now); ['#de4646', '#f2c14e', '#5ca0e8', '#78be60', '#8a5a9a'].forEach((c, i) => cR(g, 50 + i * 22, 24, 16, 22, c)); const q = now % 2200, spin = t > 2200 && q < 700; cP(g, 'host', 128, 80, true, q < 200 ? 1 : 0); cS(g, H(), 90, 80 - (t > 2200 && q > 700 && q < 1100 ? 6 : 0), now, { left:spin && Math.floor(q / 120) % 2 === 1 }); if (t > 2600) cConf(g, now, 20); cCurt(g, cbK(t, 400, 1200)); cAud(g, now, t > 2200); if (A.me) cBoss(g, now); },
  // 年度大賞：聚光燈、獎盃
  award(g, t, now, A){ cStage(g, t, now); cR(g, 24, 12, 146, 58, '#2a2440'); g.fillStyle = 'rgba(255,240,170,.22)'; [70, 124].forEach((x, i) => { g.beginPath(); g.moveTo(x, 12); g.lineTo(96 - 26 + Math.sin(now / 700 + i) * 6, 82); g.lineTo(96 + 26 + Math.sin(now / 700 + i) * 6, 82); g.fill(); }); cR(g, 88, 66, 18, 16, AK_OL); cR(g, 90, 68, 14, 14, '#c0cbdc'); cR(g, 91, 50, 12, 9, '#f2c14e'); cR(g, 91, 50, 12, 2, '#ffec96'); cR(g, 95, 59, 4, 4, '#c89628'); cR(g, 92, 63, 10, 3, '#f2c14e'); cP(g, 'host', 124, 82, true, now % 900 < 200 ? 1 : 0); if (Math.floor(now / 400) % 2) cStar(g, 90, 48); cConf(g, now, 16); cCurt(g, cbK(t, 300, 1200)); cAud(g, now, t > 1200); cBox(g, now, A.me); },
  // 拍賣場：台上主持人敲槌子，台下舉牌子
  auction(g, t, now, A){ cStage(g, t, now); cR(g, 24, 12, 146, 58, '#2f7a68'); for (let i = 0; i < 9; i++) cR(g, 28 + i * 16, 14, 2, 54, '#33695c'); cR(g, 60, 62, 34, 20, AK_OL); cR(g, 62, 64, 30, 18, '#a8703f'); cR(g, 62, 64, 30, 2, '#e2b07a'); cP(g, 'host', 77, 66, false); const d = now % 1300 < 160 ? 4 : 0; cR(g, 94, 50 + d, 9, 5, AK_OL); cR(g, 95, 51 + d, 7, 3, '#f2c14e'); cR(g, 88, 53 + d, 7, 2, '#a8703f'); cR(g, 116, 66, 26, 16, AK_OL); cR(g, 118, 68, 22, 14, '#8a5a9a'); cR(g, 118, 48, 22, 20, '#c83a3a'); cR(g, 118, 48, 22, 2, '#f07a5a'); if (Math.floor(now / 350) % 3 === 0) cStar(g, 138, 46); cAud(g, now, 0); [1, 4, 8].forEach((i, j) => { if (Math.floor(now / 500 + j * 1.3) % 3 !== 0) return; const x = 40 + i * 13; cR(g, x + 6, 76, 2, 20, '#8a5a36'); cR(g, x + 1, 70, 12, 9, AK_OL); cR(g, x + 2, 71, 10, 7, '#fff6e8'); }); cBox(g, now, A.me); },
  // 大武具店：牆上掛滿武器盾牌，老闆把裝備放上櫃台
  weapon(g, t, now, A){ cR(g, 0, 0, CNW, CNH, '#c08a56'); for (let y = 10; y < 70; y += 12) cR(g, 0, y, CNW, 1, '#a8703f'); cR(g, 0, 78, CNW, 26, '#8a5a34'); cR(g, 0, 78, CNW, 2, AK_OL); const sw = (x, y, c) => { cR(g, x - 1, y - 1, 5, 26, AK_OL); cR(g, x, y, 3, 18, c); cR(g, x, y, 1, 18, '#fff'); cR(g, x - 4, y + 17, 11, 4, AK_OL); cR(g, x - 3, y + 18, 9, 2, '#f2c14e'); cR(g, x, y + 20, 3, 4, '#74472a'); }, sh = (x, y, c) => { cR(g, x - 1, y - 1, 18, 16, AK_OL); cR(g, x, y, 16, 14, c); cR(g, x + 2, y + 14, 12, 3, AK_OL); cR(g, x + 7, y + 2, 2, 10, '#fff6e8'); cR(g, x + 3, y + 6, 10, 2, '#fff6e8'); };
    sw(20, 14, '#c0cbdc'); sh(34, 18, '#5ca0e8'); sw(62, 14, '#8fd0b0'); sh(76, 18, '#de4646'); sw(104, 14, '#f2c14e'); sh(118, 18, '#8a5a9a'); sw(148, 14, '#c0cbdc'); cP(g, 'coach', 124, 69, true, t > 900 && t < 1200 ? 2 : 0); cR(g, 84, 66, 62, 22, AK_OL); cR(g, 86, 68, 58, 18, '#a8703f'); cR(g, 86, 68, 58, 3, '#e2b07a');
    const w = cbK(t, 0, 900), it = A.it; cS(g, H(), 20 + 40 * w, 92, now, { moving:w < 1 }); if (A.me) cS(g, bossP(), 0 + 38 * w, 94, now, { moving:w < 1 });
    if (it) { const ox = ctx; if (!CNIT || CNIT.it !== it) { const im = new Image(); im.src = itURL(H(), slotFor(H(), it), it); CNIT = { it, im }; } const u = cbK(t, 1200, 1700), v = cbK(t, 2700, 3200), x = 104 - 44 * v, y = 60 + 14 * (1 - u) - 14 * v; if (u > 0) { const c = ICOL[it.c].c; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + now / 800, r = 15 + i % 2 * 4; cR(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, i % 2 ? '#fff' : c); } if (CNIT.im.complete) g.drawImage(CNIT.im, Math.round(x - 11), Math.round(y - 11), 22, 22); } } },
  // 大競技場：看台坐滿人、旗子、沙地；特訓＝教練喊、武鬥大會＝跟對手打
  arena(g, t, now, A){ const M = A.mm, ev1 = A.k === 'new' && A.sun ? cbK(t, 0, A.ti) : 0; cR(g, 0, 0, CNW, CNH, ev1 > .6 ? '#e8a868' : '#8cc4e8'); cR(g, 0, 12, CNW, 50, '#b8904e'); for (let r = 0; r < 3; r++) { cR(g, 0, 26 + r * 14, CNW, 2, '#8a6432'); for (let i = 0; i < 13; i++) cP(g, 'cw' + ((i + r * 2) % 5), 7 + i * 13 + r % 2 * 5, 27 + r * 14, i > 6, cHop(now, i + r * 2)); } cR(g, 0, 56, CNW, 9, AK_OL); cR(g, 0, 58, CNW, 5, '#e4c484'); [14, 56, 114, 156].forEach((x, i) => { cR(g, x, 0, 2, 20, AK_OL); const w = 10 + Math.round(Math.sin(now / 200 + i)); cR(g, x + 2, 1, w, 8, AK_OL); cR(g, x + 2, 2, w - 1, 6, i % 2 ? '#f2c14e' : '#de4646'); });
    cR(g, 0, 65, CNW, 39, '#e2c48a'); for (let i = 0; i < 14; i++) cR(g, (i * 41) % CNW, 70 + (i * 17) % 30, 3, 1, '#b8904e'); if (ev1) { g.fillStyle = `rgba(240,120,40,${ev1 * .22})`; g.fillRect(0, 0, CNW, CNH); }
    const over = M && t > A.ti - 2300, win = M && M.win, out = M && M.no; arPanel(g, t, now, A);   // §D1-5-2 兩個人對打（arenafx.js）
    if (!M) cP(g, 'coach', 140, 96, true, now % 900 < 260 ? 1 : 0); if (A.me) cS(g, bossP(), 16 - (out ? 10 : 0) + (out ? 0 : -4), 102, now, { left:false }); if (over && win) cConf(g, now, 26); } };
const cBoss = (g, now) => { cR(g, 0, 50, 26, 54, AK_OL); cR(g, 0, 50, 24, 54, '#c83a3a'); cR(g, 6, 50, 2, 54, '#8e2430'); cR(g, 16, 50, 2, 54, '#8e2430'); cS(g, bossP(), 13, 96, now, { left:false }); };
// ================= ① 大武具店 =================
const cnTab = () => cnOn('smith') ? `<button class="${SM.tab === 'shop' ? 'g' : ''}" data-b="sm_t_shop">大武具店</button>` : '';
// §A2-5-2 §製-3（方絢 12/26「維持原本的價錢」）：打造改用前三層的素材後，大武具店這三種照換材料之前的素材算價：[強弱, 幾個]
const CAP_PM = { w:[[3, 2], [2, 2]], sub:[[2, 1], [3, 1]], acc:[[1, 2], [3, 1]] };
// 每個月 3 件：2 件菁英、1 件英雄；他的職業能穿、他現在打得動的地區；先挑身上比較差的那幾格
function cnStock(h){ const k = [S.day, S.gen || 1, h.cls].join('|'), c = S.cb; if (c.wp && c.wp.k === k) return c.wp.L; let z = Math.max(0, Math.min(6, topZ(), safeZoneS())); while (z > 0 && h.lv < ZLV[z]) z--;
  const g = gearOf(h), sc = s => { const o = g[s]; return o ? o.z * 6 + o.c : -1; }, sls = CRAFT_SLOTS.filter(s => s !== 'sub' || subOf(h)).sort(() => Math.random() - .5).sort((a, b) => sc(a) - sc(b)).slice(0, 5).sort(() => Math.random() - .5).slice(0, 3);
  c.wp = { k, L:sls.map((s, i) => { const R = rcpOf(s, z, 1); return { it:mkItem(h, s, z, i === 2 ? 3 : 2), p:Math.round((R.gold + bodyBuy(R).reduce((a, x) => a + x.g, 0) + (CAP_PM[s] || RCP[s].p).reduce((a, [t, n]) => a + matPrice(matKey(z, t)) * n, 0)) * 3 / 10) * 10 }; }) }; save(); return c.wp.L; }
function cnShopView(h){ const L = cnStock(h), why = cnWhy(h); return `${why ? `<div class="pb ns ofc cnwhy f16">${esc(why)}</div>` : ''}<div class="cnsh">${L.map((x, i) => { const it = x.it, sl = slotFor(h, it), no = x.s || why; return `<button class="pb ns bzp cnit${no ? ' off' : ''}" data-cni="${i}" ${x.s ? 'disabled' : ''}><span style="box-shadow:inset 0 0 0 3px ${ICOL[it.c].c}">${gearImg(h, sl, it, 40)}</span><span class="bzpn"><b style="color:${ICOL[it.c].tx}">${esc(itemName(h, it))}</b><small>${ICOL[it.c].n}・${smSlN(h, it.slot)}</small></span><span class="pb ns etag bzt ${x.s ? 'bzf0' : 'bzpr'}">${x.s ? '賣掉了' : gIC(x.p)}</span><i><i class="arr"></i></i></button>`; }).join('')}</div>`; }
function cnShopPop(i){ const h = H(), x = cnStock(h)[i]; if (!x || x.s) return; const it = x.it, sl = slotFor(h, it), cur = gearOf(h)[sl], why = cnWhy(h), poor = S.gold < x.p;
  openPop(`<div class="ofr" style="gap:6px;align-items:stretch">${lootCard(h, '身上', cur, sl)}<b class="f22" style="align-self:center">→</b>${lootCard(h, '店裡這件', it, sl, cur || null)}</div><div style="height:8px"></div>
    <button class="smb" id="cnBuy" ${why || poor ? 'disabled' : ''}>${why ? esc(why) : poor ? `還差 ${fmt(Math.ceil(x.p - S.gold))} 金` : `買下來 ${gIC(fmt(x.p))}`}</button>${why || poor ? '' : `<div class="crno" style="color:#6b452d">${cbAt(h) ? '現在就去拿' : `${pron(h)}收工後去拿`}</div>`}`, '大武具店', IC('鐵匠', 2), true, 1);
  const b = $('cnBuy'); if (b) b.onclick = () => { if (cnWhy(h) || S.gold < x.p || x.s) return; S.gold -= x.p; finAdd('smith', -x.p, '大武具店'); x.s = 1; if (S.tut && S.tut.fk && S.tut.fk.cn === 'smith') S.tut.fk = null; closeMission(); closeSheet(); cnAdd({ k:'smith', it, p:x.p }); ev('good', '大武具店', `買下${itemName(h, it)}（${fmt(x.p)} 金），${pron(h)}${cbAt(h) ? '現在去拿' : '收工後去拿'}`); renderAll(); }; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cni]'); if (b && !b.disabled) cnShopPop(+b.dataset.cni); });

// ================= ② 大競技場特訓 =================
const cnArC = h => careCoachC(h) * 2;
const cnMorn = h => cbAt(h) && hourOf() < 10.5 && !(h.act === 'mission' && h.mission);   // 他早上在分部：今天就去
{ const c0 = careItems; careItems = function(h){ const L = c0.apply(this, arguments), j = cnJob(), dn = lo => j && j.k === 'arena' && !!j.lo === lo ? (j.on > dk() ? '明天早上去' : '準備出發') : '';
    if (cbOpen() && cbFar(h)) { const x = L.find(q => q.k === 'train'), w = x && cnWhy(h); if (x && (!w || dn(true))) { x.done = dn(true); x.why = ''; Object.assign(x, { s:'去大競技場練・經驗變多', d:`${pron(h)}去王都的大競技場練一週，價錢跟村裡一樣。經驗變多，但會很累。`, opts:[['cntr', '去特訓', cnMorn(h) ? '現在就出發（有畫面）' : '明天早上出發（有畫面）']] }); } }   // 人在王都：村裡那種特訓也能做，價錢一樣
    if (!cnOn('arena')) return L; const c = cnArC(h), done = dn(false), poor = S.gold < c ? `還差 ${fmt(Math.ceil(c - S.gold))} 金` : '', P = pron(h), i = L.findIndex(x => x.k === 'train');
    const x = { k:'cnar', sec:0, ic:'戰力', n:'大競技場特訓', s:'跟高手練・經驗再多一半', c, d:`${P}去大競技場，在滿場觀眾前面練一週。比村裡的特訓多學一半，也一樣會累。`, fx:['經驗 ＋＋', '體力 －'], opts:[['cnar', '去特訓', cnMorn(h) ? '現在就出發（有畫面）' : '明天早上出發（有畫面）']], done };
    x.why = done ? '' : cnWhy(h) || poor; L.splice(i < 0 ? 0 : i + 1, 0, x); return L; };
  const b0 = careBuy; careBuy = function(k){ if (k !== 'cnar' && k !== 'cntr') return b0.apply(this, arguments); const h = H(), lo = k === 'cntr', c = lo ? careCoachC(h) : cnArC(h); if ((!lo && !cnOn('arena')) || cnWhy(h)) return true; if (careHas('ctrain') || twOn(h) || twFull(h, twWkC(h))) return true;   /* §K4-1a-2 一個月一次 */ if (S.gold < c) { toast('錢不夠'); return true; } S.gold -= c; const now = cnMorn(h); cnAdd({ k:'arena', lo:lo ? 1 : 0, paid:c, on:now ? dk() : dk() + 1 }); toast(now ? '約好了，現在出發' : '約好了，明天早上去'); return true; }; }
// ================= ③ 看戲 =================
const CN_PLAY = 200, cnEve = () => { const h = hourOf(); return h < 21.5; };
BOND.push({ k:'play', n:'看戲', need:0, cost:CN_PLAY, pix:'生平', me:'今晚去大劇院看戲吧', hide:() => !cnOn('theater'),
  st(h){ const j = cnJob(); if (j && j.k === 'theater') return { off:1, t:'今晚去' }; const l = talkLeft(h, 'play'); if (l && cbOpen()) return null; const w = cnWhy(h); if (w) return { off:1, t:/分部/.test(w) ? '分部關著' : w }; return cnEve() ? null : { off:1, t:'太晚了' }; },
  go(h, B){ if (S.gold < B.cost) { toast('錢不夠'); return; } cnAdd({ k:'theater', on:dk() }); addMsg('me', B.me); TALKN++; try { say(SIX('看戲？好。我會準時到。', '看、看戲？只有我們兩個？……幾點。', '看戲！？去去去！！', '……看戲可以坐著。去。', '好、好啊……不會演很可怕的吧？', '看戲！我要坐最前面！')); } finally { TALKN--; } toast('約好了，晚上去（去了才算錢）'); renderAll(); },
  f(h){ adj('mood', 14); adj('stress', -8); adj('trust', 3); say(SIX('騎士最後，沒有丟下任何人。……好戲。', '我才沒有哭。……是台上煙太大。', '騎士最後那一刀！！我手都在抖！！', '……我只有中間睡著一下。真的，一下。', '公主獲救的時候……我、我鬆了一口氣……', '下次換我上台演樹！')); } });
TALK_CD.play = 3;
{ const c0 = bondCells; bondCells = function(){ return c0.apply(this, arguments).replace(new RegExp(`data-bi="${BOND.findIndex(b => b.k === 'play')}"`), m => m + ' data-cnplay="1"'); };
  const d0 = dateState; dateState = function(h, k){ const j = cnJob(); if (j && j.k === 'theater' && j.on === dk() && DATE_K.includes(k)) return { off:1, t:'今晚看戲', tip:'今晚已經約好去看戲' }; return d0.apply(this, arguments); }; }

// ================= ④ 大型代言、綜藝通告 =================
function cnGigMake(k, t){ if (k !== 'mer' || !cnOn('show') || !cbOpen()) return null; if (S.cb.gig1 && !chance(.35)) return null; S.cb.gig1 = 1; const v = chance(.5) ? 'variety' : 'endorse', o = bzAg(k, t, v, v === 'variety' ? `王都綜藝：${pick(['勇者大挑戰', '王都今晚聊', '誰是大力士'])}` : `大型代言：${pick(['王都銀行', '皇家馬車行', '大武具店', '王都香皂'])}`); o.gold *= 2; o.fame = Math.round(o.fame * 2); o.cap = 1; return o; }
const cnGigOk = hr => offline || !!(cbOpen() && !S.agOut && !cnJob() && (hr ?? hourOf()) < 11);   // 大劇院的案子：分部開著、你也在、早上才出發（sim.js qCan 看這裡）

// ================= 每一件：時候到了就演 =================
// 早上要去的（特訓、大劇院的案子、武鬥大會）：那天先不出門打怪、不接別的
const cnHold = h => { const T = S.tourShow, m = !(h.bedDays > 0) && !h.mission; return !offline && m && ((cnBusy() && hourOf() < 13) || (T && T.cap === 1 && T.day === dk()) || (S.tour && S.tour.y === curY() && (S.tour.wait || S.tour.due === dk() && !S.agOut) && hourOf() < 13) /* §名-2：等著開打的那天早上（還在問怎麼打也算），先不出門 */); };
{ const q0 = runQueue0; runQueue0 = function(){ if (cnHold(H())) { if (!['rest', 'post'].includes(H().act)) setAct('rest'); return true; } return q0.apply(this, arguments); };
  const s0 = startHunt; startHunt = function(){ if (cnHold(H())) { if (H().act !== 'post') setAct('rest'); return; } return s0.apply(this, arguments); };
  const t0 = startTask; startTask = function(it){ if (it && it.cap && !offline && cbOpen() && !S.agOut && !cnJob()) { cnAdd({ k:'gig', o:it, on:dk() }); setAct('rest'); say(SIX('今天要去大劇院。衣服，燙過了。', '大劇院啊……我、我看起來可以嗎？', '今天去大劇院！！讓他們看看！！', '……大劇院。要站多久啊。', '大、大劇院……好多人會看我……', '今天去大劇院！我要跟觀眾揮手！')); return; } return t0.apply(this, arguments); }; }
const cnHome = h => { if (cbOpen() && cbFar(h) && !(h.bedDays > 0)) { if (cbHomeNow(h) && hourOf() < 20) goHome(); else cbStay(h, 1); } };
// 從村子一起去王都（大劇院的案子、武鬥大會）：走出村口、趕路，到了才接著演
function cnTrip(h, then){ const M = cbMode(h); cbLook(VD.gate - 60); const arr = () => { cbFare(h, M); S.t = Math.min(DAY_SEC * .9, S.t + cbHours(h, M) * DAY_SEC / 24); V.look = null; cam.snap = 1; scnFade(); if (cbOpen()) { S.cb.me = 1; h.leg = null; h.x = cbDoorX(); h.y = CB_Y(); h.postWake = dk(); if (h.horse) h.horse.out = 1; V.exiting = 0; V.lastRaw = 'wild'; h.capN = 0; h.capB = 0; cbStay(h, 1); } then(); };
  CBS = { k:'go', M, c:0, lt:performance.now(), dur:4200, skip:arr, end(){ cbRoad('cap', M, arr); ROADV.skip = arr; } }; }
const cnVilOk = h => heroMapRaw(h) === 'vil' && ['idle', 'rest', 'home'].includes(h.act) && !h.mission && !(h.bedDays > 0) && !h.hw && !h.dlv && !famGrief(h);
function cnRunJob(){ const j = cnJob(), h = H(), hr = hourOf(); if (!j || (CBS && CBS.k === 'new')) return; if (j.g !== (S.gen || 1) || ['dead', 'retired', 'left', 'dying'].includes(h.act)) { cnBack(j.g !== (S.gen || 1) ? '換了新勇者' : `${h.name}出事了`); return; }
  if (cnShut()) { cnBack('分部關門了'); return; } const at = cbAt(h) && !h.capBed && !(h.bedDays > 0), free = cnFree();
  if (j.k === 'smith') { if (at && free && hr < 22.5) { j.run = 1; cnFetch(h, j.it, j.p); } else if (!cbFar(h) && h.x <= GX + 2 && free && dk() > j.d) { S.cb.job = null; ev('', '大武具店', `大武具店託驛站把${itemName(h, j.it)}送來了`); cnGive(h, j.it, j.p); } return; }
  if (j.k === 'theater') { if (dk() > j.on || (hr > 22.5 && !j.run)) { cnBack('今晚走不開'); return; } if (at && free && hr >= 17.5) { j.run = 1; cnPlay(h); } return; }
  if (j.k === 'arena') { if (dk() > j.on || (j.on === dk() && ((hr > 12.5 && !j.run) || h.bedDays > 0 || (!cbFar(h) && hr > 6.5) || cbMust(h)))) { cnBack(S.agOut ? '你還沒回來' : `${h.name}走不開`); return; } if (j.on === dk() && at && free && hr >= 6.5) { j.run = 1; cnTrain(h, j.lo); } return; }
  if (j.k === 'gig') { if (dk() > j.on || (hr > 13 && !j.run) || h.bedDays > 0 || cbMust(h)) { cnBack(''); return; } if (!free || hr < 6.7) return; if (at) { j.run = 1; cnGig(h, j.o); } else if (cnVilOk(h)) { cnTrip(h, () => { j.run = 1; cnGig(h, j.o); }); } } }
const cnGive = (h, it, p) => { (S.cb.box = S.cb.box || []).push({ it, p:p || 0, g:S.gen || 1 }); save(); };   // 放進盒子，cnBoxTick 看有空就打開來問
const cnRefund = o => { if (!o.p) return; S.gold += o.p; finAdd('smith', o.p, '大武具店退錢'); ev('', '大武具店', `那件裝備退回大武具店，拿回 ${fmt(o.p)} 金`); };
let CNBX = 0;
function cnBoxTick(h){ const B = S.cb.box; if (!B || !B.length) return; const o = B[0]; if (!cnSame(o)) { B.shift(); cnRefund(o); save(); return; } if (h.act === 'dying' || !cnFree() || document.querySelector('#mission.on') || performance.now() - CNBX < 600) return; CNBX = performance.now();
  showLoot(h, o.it, { title:`${ICOL[o.it.c].n}・${itemName(h, o.it)}`, head:'大武具店', done(){ const i = B.indexOf(o); if (i >= 0) B.splice(i, 1); } /* §E1-5b：真的選好了才從盒子拿掉（中間還會問要不要搬卷軸） */ }); if ($('popX')) $('popX').style.display = 'none'; $('mission').onclick = null;   // §E3-倉：買回來的先進倉庫（showLoot 一開就放進去），只留「收進倉庫」
}
function cnFetch(h, it, p){ cnGo({ b:'weapon', k2:'weapon', ti:4200, walk:1, me:cbMe(), it, go1:SIX('去大武具店吧。', '走啦，我只是去看看。', '去大武具店！！快！！', '……走吧。不遠吧？', '店、店裡的人會不會很兇？', '逛街囉！'), bk:SIX('我會好好用它。', '算、算你有眼光啦。', '這件太帥了！！', '……好。至少不重。', '真、真的可以給我嗎……', '它在發光耶！'), st:'去大武具店拿裝備', say:[[300, 1300, '老闆：歡迎光臨！'], [1300, 2800, '老闆：這件是店裡最好的。'], [2900, 4200, `${h.name}：${SIX('……謝謝。我會珍惜。', '……還、還不錯啦。謝謝。', '哇！！是我的了！！', '……謝了。不重，很好。', '真、真的給我？……謝謝。', '哇——！你好，新朋友！')}`]], end(){ S.cb.job = null; cbStay(h, 1); cnGive(h, it, p); } }); }
function cnPlay(h){ const B = BOND.find(b => b.k === 'play'); cnGo({ b:'theater', k2:'play', ti:8600, walk:1, me:cbMe(), hr:Math.min(23, hourOf() + 2.5), go1:SIX('快開演了，走吧。', '走快點啦，要開演了！', '快跑！！要開演了！！', '……走吧。椅子要軟的。', '快、快開演了，好黑喔……', '快開演了！走走走！'), bk:SIX('……是一場好戲。', '還、還可以啦。', '騎士好帥！！', '……椅子很好坐。', '還好，最後是好的……', '我也要當騎士！'), st:'去大劇院看戲', say:[[600, 2500, '「騎士來了！把公主還來！」'], [2600, 5100, '鏘！鏘！'], [5300, 8300, '「公主，我們回家吧。」']], end(){ S.cb.job = null; if (S.gold >= B.cost) { h.talked.play = S.day; bondFire(h, B); ev('good', '看戲', `你和${h.name}去大劇院看了一齣戲`); logLife('第一次去大劇院看戲'); } else sys('錢不夠買票，沒看成'); cbStay(h, 1); } }); }
function cnTrain(h, lo){ cnGo({ b:'arena', k2:'arena', ti:7600, walk:1, me:cbMe(), hr:17.6, sun:1, foe:'foe_viking', sfx:'train', go1:SIX('去大競技場。', '走，讓他們看看我。', '去大競技場！！', '……走吧。不能不去嗎。', '好、好多人的地方……', '去大競技場囉！'), bk:SIX('……還差得遠。明天再練。', '呼……我、我可沒有輸喔。', '哈……哈……過癮！！', '……手，抬不起來了。', '呼……我、我有撐到最後……', '呼……流好多汗，好好玩！'), st:'在大競技場特訓', say:[[600, 2600, '教練：站穩！再來！'], [2700, 4700, `${h.name}：${SIX('喝！', '看我的！', '喝啊啊！！', '……嘿。', '呀、呀啊！', '嘿呀！')}`], [4800, 7400, '觀眾：好耶！']], end(){ S.cb.job = null; h.twM = dkMo(dk()); const v = twV(h) * (lo ? 1 : 1.5), n = Math.round(v * expMul(h)); gainExp(v); adj('stress', 4); h.capR = 0; adj('mood', 4); const s0 = h.sta; adj('sta', -30); ev('good', '特訓', `${h.name}在大競技場練了一整週，經驗 +${fmt(n)}，體力 −${Math.round(s0 - h.sta)}`);   /* §K4-1a 寫出數字 */ cbStay(h, 1); cnHome(h); } }); }
function cnGig(h, o){ const v = o.ag === 'variety'; cnGo({ b:'theater', k2:v ? 'variety' : 'endorse', ti:7200, walk:1, me:cbMe(), hr:12, go1:SIX('……好。上台。', '看、看好了，我要上台了。', '上台啦！！', '……上台。快去快回。', '腿、腿不會動了……', '上台囉！大家好！'), bk:SIX('辛苦了。……你也是。', '結、結束了啦。……你有在看嗎？', '哈哈！！好好玩！！', '……結束了。可以坐了。', '呼……結、結束了嗎……', '明天還可以再來嗎！'), st:v ? '在大劇院上綜藝' : '在大劇院拍代言', say:v ? [[600, 2200, '主持人：歡迎今天的勇者！'], [2300, 4600, '主持人：來，轉一圈！'], [4700, 7000, '觀眾：哈哈哈！']] : [[600, 2600, '攝影師：看這邊！'], [2700, 4900, '攝影師：很好，換個姿勢！'], [5000, 7000, '觀眾：好帥！']],
    end(){ S.cb.job = null; const nt = h.capN; h.mission = Object.assign({}, o); h.act = 'mission'; try { resolveAg(); } finally { if (h.mission && h.mission.cap) h.mission = null; } if (cbOpen() && !(h.bedDays > 0) && !['dying', 'dead', 'left'].includes(h.act)) { h.leg = null; h.x = cbDoorX(); h.y = CB_Y(); h.capN = nt; cbStay(h, 1); cnHome(h); } } }); }

// ================= ⑤ 拍賣預告 =================
const cnAucY = () => moNow() < 10 || (moNow() === 10 && S.aucY !== curY()) ? curY() : curY() + 1;
function cnAucPre(h){ const y = cnAucY(), P = S.aucPre; if (!P || P.y !== y) { S.aucPre = { y, cls:h.cls, lots:aucLots(h) }; save(); } else { const no = P.lots.findIndex(L => L.k === 'horse' && (h.horse || careHas('chorse') || careHas('chbuy')) || (L.k === 'set' && P.cls !== h.cls)); if (no >= 0) { P.lots[no] = { k:'gold', n:'古金幣袋', d:'轉賣大約值 1.3 倍', base:ri(10, 30) * 100 }; P.cls = h.cls; save(); } } return S.aucPre; }
function cnAucLots(h){ const P = S.aucPre; if (!P || P.y !== curY()) return null; const L = cnAucPre(h).lots; S.aucPre = null; return L; }
function cnAucView(h){ if (cnShut()) return '<div class="pb ns ofc cnwhy f16">分部關著，補清房租就能用</div>'; const P = cnAucPre(h), n = (P.y - 1) * 12 + 10 - S.day; return `<div class="pst f16">${IC('時間', 2)}<b>${n > 0 ? `再 ${n} 個月開賣` : '這個月開賣'}</b></div><div class="cnsh">${P.lots.map(L => `<div class="pb ns bzp cnit"><span>${lotIc(L)}</span><span class="bzpn"><b>${esc(L.n)}</b><small>${esc(L.d)}</small></span><span class="pb ns etag bzt bzpr">${gIC(fmt(L.base) + ' 起')}</span></div>`).join('')}</div>`; }
{ const t0 = tabs8; tabs8 = function(h){ if (sheetT === 'gear' && SS('aucp')) return cnAucView(h); return t0.apply(this, arguments); };
  const r0 = renderSheet; renderSheet = function(){ const r = r0.apply(this, arguments); if (mbK === 'shop') { const b = [...document.querySelectorAll('#shS [data-mt]')].find(x => x.textContent.startsWith('拍賣預告')); if (b) b.dataset.cnau = 1; } return r; }; }

// ================= 武鬥大會：一起去王都的大競技場，一場一場比 =================
// S.tourShow.cap：1＝你們一起去（一場一場演）、2＝你不在，他自己去（照時間算，村子裡看不到他）；at：到王都了；r：下一場；ask：等你回答
const cnAway = h => { const T = S && S.tourShow; if (typeof trTourIn === 'function' && h === H() && trTourIn(h)) return true;   /* 比完坐車回來，還沒下車 */ return !offline && h === H() && !!T && !!T.cap && T.day === dk() && (T.cap === 1 ? !!T.at && !cbOpen() : !!T.at && hourOf() < T.start + 7); };
{ const t0 = tourStart; tourStart = function(){ const r = t0.apply(this, arguments), T = S.tourShow; if (T && !offline) { T.cap = S.agOut ? 2 : 1; T.r = 0; const h = H(); if (T.cap === 1 && !cbFar(h) && ['hunt', 'idle', 'home'].includes(h.act)) setAct('rest'); } return r; }; }
// 一起去比的那天：頭上掛著的「？」先收掉（信留著改天再拿來），不然兩場之間會一直等它，等到天黑比賽就看不到了
const cnTourOn = () => { const T = S && S.tourShow; return !offline && !!T && T.cap === 1 && T.day === dk(); };
const cnTourDay = () => cnTourOn() || !!(!offline && S && S.tour && S.tour.due === dk() && !S.agOut);   // 比賽那天（含等著開打的早上）：不冒新的「？」、不拿信來
function cnTourBq(){ const b = S.bq; if (!b || b.open) return; S.bq = null; if (/^lz/.test(b.q.key)) bqAuto(b.q, true); else bqKeep(b.q, H()); bqDraw(); save(); }   // 跟住院那套一樣：該問的留到改天早上再問，當天才有意義的安靜收掉，不替你選
// 你出門時他自己去：走到驛馬車站上車，出村口（trip.js）；比完坐車回來。已經住在王都分部的不用趕路
function cnTourSolo(T, h){ if (!T.at && !S.agOut && hourOf() < 13 && T.day === dk() && !offline) { T.cap = 1; return; }   /* 他還沒出發你就回來了：一起去 */ if (T.at || offline || T.day !== dk() || TRIP || S.q || hourOf() < 6.7 || h.act === 'bed' || h.bedDays > 0 || hourOf() >= T.start + 7) return; if (cbOpen() && cbFar(h)) { T.at = 1; T.far = 1; return; } T.at = 1; trOut(h, 'tour'); save(); }
function cnTour(){ const T = S.tourShow, h = H(); if (T && T.cap === 2) { cnTourSolo(T, h); return; } if (!T || T.cap !== 1 || T.day !== dk() || offline) return; if (S.agOut) { T.cap = 2; return; } cnTourBq(); if (T.pz && !(S.q && S.q.key === 'tAdv') && !(S.qq || []).some(q => q.key === 'tAdv')) { T.pz = 0; S.paused = false; }
  if (!cnFree() || hourOf() < 6.7) return; if (!T.at) { if (cbAt(h)) { T.at = 1; return; } if (heroMapRaw(h) !== 'vil') { if (hourOf() > 14) { T.cap = 2; } return; } cnTrip(h, () => { T.at = 1; cnTourGo(T); }); return; } cnTourGo(T); }
function cnTourGo(T){ const h = H(), pl = T.pl, r = T.r || 0; if (r >= 3) { cnTourEnd(T); return; } tdFixPl(T); while (pl.done <= r) tourCalc(pl); const mm = pl.my.find(x => x.r === r), lost = !mm;
  const next = () => { T.r = lost ? 3 : r + 1; if (mm) { if (mm.win && r < 2) say(mm.ag ? pickS([`贏了${mm.n}！${mm.ag}的人臉都綠了`, `終於贏了${mm.n}一次`]) : L('tWin')); else if (!mm.win) say(L('tLose')); }
    if (T.r < 3) { while (pl.done <= T.r) tourCalc(pl); const m2 = pl.my.find(x => x.r === T.r); if (m2) { T.pz = 1; S.paused = true; ask('tAdv', tdQ(T.r, m2), ['開打'], { k:T.r }, 1);   /* §名-2-打：對手介紹，按「開打」才開始 */ } } save(); };
  const fl = mm && mm.fl ? mm.fl : null, tf = fl ? fl.T + 3200 : 7200;   // §名-2-打：真的打的那一場，演多久照實際打多久
  cnGo({ b:'arena', k2:'arena', ti:lost ? 4200 : tf, walk:r === 0 && cbAt(h) ? 1 : 0, me:1, sfx:'tourney', nm:lost ? '武鬥大會・在場邊看' : `武鬥大會・${TRN[r]}`, foe:['foe_viking', 'foe_knight', 'foe_archer'][r % 3], mm:mm || { no:1 }, hr:T.start + r * 2.5 + 2, st:lost ? '在場邊看武鬥大會' /* 已經輸了：不寫四強、決賽 */ : `武鬥大會${TRN[r]}`, one:1,
    say:lost ? [[400, 4000, `${h.name}在場邊看別人比完`]] : fl ? [[400, 2400, `${h.name} 對上 ${mm.ag ? mm.ag + '的' : ''}${mm.n}！`], [fl.T + 900, tf - 100, mm.win ? '勝！' : '敗……']] : [[400, 2600, `${h.name} 對上 ${mm.ag ? mm.ag + '的' : ''}${mm.n}！`], [2700, 4800, '觀眾：上啊！'], [4900, 7100, mm.win ? '勝！' : '敗……']], end:next }); }
const cnTourQ = () => { const T = S.tourShow; if (T && T.pz) { T.pz = 0; S.paused = false; } if (S.q && S.q.key === 'tAdv') S.q = null; S.qq = (S.qq || []).filter(q => q.key !== 'tAdv'); };   // 沒按的「開打」不留到比完
function cnTourEnd(T){ cnTourQ(); const h = H(), far = cbOpen() && cbFar(h); S.t = Math.max(S.t, (T.start + 7 - 6) / 24 * DAY_SEC); tourApply(T.pl); if (!far) { const M = cbMode(h); T.car = (T.car || 0) + cbFare(h, M); S.t = Math.max(S.t, Math.min(DAY_SEC * .6, S.t + cbHours(h, M) * DAY_SEC / 24)); sys('比賽結束，你們一起回到村子'); } else if (!(h.bedDays > 0)) cnHome(h); if (T.car) ev('', '車錢', `去王都比武的車錢 ${fmt(T.car)} 金`); save(); renderAll(); }

// ================= 一直看著 =================
setInterval(() => { try { if (!S || offline || OFFP || S.needPick || performance.now() < 6000) return; const h = H(); if (!h) return; cnTour(); if (S.tourShow) return; if (!cnSt()) return; cnRunJob(); cnBoxTick(h); if (cnShut() && (S.queue || []).some(o => o.cap)) { S.queue = S.queue.filter(o => !o.cap); sys('分部關著，大劇院的案子先取消了，不扣名聲'); renderAll(); save(); }
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return; if (CNCARD && !document.querySelector('.flipc')) CNCARD = 0; if (cnShut()) delete S.cb.nwW; cnPark(h); if (CNCARD || !S.cb.card || !cbOpen()) return;
  if (wkOf() >= 1 && hourOf() >= 10 && S.featWk !== dk() && S.featHd !== dk() /* §K0-1-3：剛離線回來那週不跳 */ && !(S.tut && S.tut.on && S.tut.fk) && !cnShow() && cnFree() && zgFree(20)) { const x = cnDue(); if (x) cnCard(x); } } catch (e) { console.error(e); } }, 400);
// 離線前約好的：收錢的退回、裝備送來、案子排回去；換代的新勇者不接手上一位約好的
{ const c0 = catchUp; catchUp = function(base){ const d = dk(), will = tfWillCatch(base), A = CBS && CBS.k === 'new' ? CBS : null, lk = V.look;
    if (will) { try { if (A) { CBS = null; cnPanelOff(); V.look = null; if (!S.tourShow) A.end(); } if (S.tourShow) cnTourQ(); } catch (e) { console.error(e); } }   // 正在演的直接算做完；武鬥大會沒比完的場次由補算比完
    const r = c0.apply(this, arguments); if (!will && A) { CBS = A; A.lt = performance.now(); V.look = lk; }   // 只離開一下下：接著演
    try { const j = cnJob(); if (j && dk() > d && j.k !== 'smith') cnBack('你不在的時候'); } catch (e) { console.error(e); } return r; }; catchUp.raid = c0.raid; catchUp.trip = c0.trip; }
