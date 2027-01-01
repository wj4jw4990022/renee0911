// §A2-5-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · branch.js：王都分部（方絢 12/22；順序表在專案資料夾「王都分部和買馬」規劃的甲、乙）
//   甲：荒地講完隔 2 小時、早上 10 點後，商會的人走進事務所問要不要租 → 隔天早上兩人揹行李出發、趕路、掛招牌 → 兩頁卡 → 當晚睡樓上
//   乙：荒地的事做完就回分部睡，睡滿兩晚回村一趟
'use strict';
// S.cb.lack：來問時錢不夠（0 夠、1 不夠；舊存檔沒有這一格，當作不夠）、re：錢夠了又來問過一次
// S.cb＝{ st:'no' 再等等／'yes' 租了還沒搬／'on' 開張了, d:付開張費那週, on:開張那週, om:開張的月, go:出發演過了, due:欠幾個月, shut:1 關著 }
// h.capN：連著在外面睡了幾晚；h.capNt：哪一週算過；h.capB：正在回村
const CB_OPEN = 1500, CB_RENT = 300;
const CB_LEG = ['有了拐杖，走路輕鬆多了', '這個義足好厲害，幾乎跟以前一樣了', '我的腳…以後都好不了了', '醫生說我的腳…以後都好不了了'];
const cbLegSay = x => /拐杖|義足|以後都好不了/.test(x) || (x.length >= 4 && CB_LEG.some(k => (HERO_SAY[k] || []).some(v => v.includes(x))));   // 頭上那句是不是在講腳：六種個性說法不同，認整組，不能只認字
const cbS = () => (S && S.cb) || {}, cbOpen = () => { const c = S && S.cb; return !!(c && c.on != null && !c.shut); };
const cbDoorX = () => capDoor('branch'), CB_Y = () => capY(0);
const cbFar = h => !!h && !['g', 'f'].includes(wGroup(h.x)) && h.x > GX + 30;   // 人在王都或更遠的地方
const cbAt = h => cbOpen() && postZ(h) === 2 && postIn(h);   // 他在分部裡

// ================= 甲、商會的人來問 =================
const CB_MAN = { seed:'q-guild', name:'商會的人', sex:'m', age:45, _cloth:'#3f5a8a' };
const CB_OWN = ['mail', 'sick', 'new', 'rift'];   // 自己收尾的段落：信差、養傷、去新房子（capnew.js）
let CBS = null;   // 正在演的一段：{ k:'ask' 商會的人走進事務所／'go' 走出村口／'sign' 掛招牌, c:演了幾毫秒 }（不存檔）
const cbLook = (x, wild) => { if (typeof MAPZ !== 'undefined') MAPZ = null; V.pan = null; V.drag = null; cam.snap = 1; scnFade(); V.look = { b:{ x:x - 1, w:2, t:0, y:wild ? 128 : null }, hn:H().name, gen:S.gen, me:1, cb:1 }; };
// §A2-5-1（方絢 12/25「照表改」）：打魔王的委託整件做完、打守門那天過了才來；平常打怪等手上這隻打完，不把畫面從打到一半拉走
const cbFight = h => { const m = h.mission, L = m && m.lv; if (m && (m.boss || m.boss2)) { h.bossWk = dk(); return true; } if (h.bossWk === dk() && heroMapRaw(h) !== 'vil') return true;   /* 打完那週還在走回來的路上：到村子再說 */ return gateLive() || defLive() || gateHm(h) || h.act === 'hunt' && (h.gateGo != null && h.gateGo === h.zone && gateOn(h.gateGo) /* 舊存檔會留著打完的記號，要對得上才算 */ || !!(h.target && h.fighting)) || !!(L && !L.done && !L.first && heroMapRaw(h) !== 'vil'); };
const cbFree = () => !cbFight(H()) && !(typeof dunWk === 'function' && dunWk()) /* 地震、第一次下洞那週不問 */ && zgFree(20) && hourOf() >= 10 && !S.agOut && !V.look && !ROADV && !CBS && !(typeof ME_F !== 'undefined' && ME_F) && !document.hidden;
// 第 4、5 階段細跑第 6 條（方絢 12/23 看過順序表；改掉 12/22「不會再來問」裡錢不夠的那種）：當時錢不夠的，至少過 1 個月、金庫扣掉月底要付的（薪酬、開銷）還夠開張費，商會的人再來問一次，只再一次
const cbKeep = () => payNeed() + upkeep();   // 月底一定要付的：薪酬、開銷
const cbRe = c => !(S.debtDays > 0) && S.day - (H().dkClr ?? -99) >= 2 /* 還沒錢、剛清債，別馬上又來要他花錢 */ && c.st === 'no' && c.lack !== 0 && !c.re && dk() - (c.a ?? -9) >= 4 && S.gold - cbKeep() >= CB_OPEN && S.featWk !== dk() && S.featHd !== dk() && !(S.featNew && !S.featQ);
const cbDue = () => { const Z = zg(), c = S.cb; if (!zoneOpen(2)) return false; if (c) return cbRe(c); return Z.w && Z.w.m == null ? zgTalked() : S.featWk !== dk() && S.featHd !== dk() && !(S.featNew && !S.featQ); };   // 剛打開荒地：講完隔 2 小時；舊存檔荒地早就開了：找個早上來問
function cbAsk(){ cbLook(VD.office); CBS = { k:'ask', c:0, lt:performance.now(), dur:4200, end(){ V.look = null; cam.snap = 1; scnFade(); const re = !!S.cb, lack = CB_OPEN - Math.floor(S.gold); S.cb = re ? Object.assign(S.cb, { a:dk(), re:1 }) : { st:'no', a:dk(), lack:lack > 0 ? 1 : 0 }; const Z = zg(); if (Z.w && !re) Z.w.m = S.day; S.featWk = S.featDay = dk();
  ask('cbrent', `（${re ? '那間空店面還在。現在要租嗎？' : '王都大街有間空店面，離荒地很近。要不要租來當分部？'}開張費 ${fmt(CB_OPEN)} 金，之後每個月房租 ${fmt(CB_RENT)} 金。${lack > 0 ? `你還差 ${fmt(lack)} 金。` : ''}）`, [`租下來（${fmt(CB_OPEN)} 金）`, '再等等'], {}, 2); renderAll(); save(); } }; }
NO_AUTO.add('cbrent');   // 停下來等選，不倒數
QH.cbrent = function(i){ if (i === 0 && S.gold >= CB_OPEN) { cbPay(); return; } sys('商會的人說：想租隨時來找我（在「業務」頁）'); };
{ const w0 = qWho; qWho = function(q){ if (q && q.key === 'cbrent') return { p:qSeed('guild'), n:'商會的人', s:'guild' }; return w0.apply(this, arguments); }; }
function cbPay(){ if (S.gold < CB_OPEN) { toast(`還差 ${fmt(CB_OPEN - S.gold)} 金`); return; } S.gold -= CB_OPEN; finAdd('cbopen', -CB_OPEN); S.cb = Object.assign(S.cb || {}, { st:'yes', d:dk() }); S.featWk = dk();
  ev('good', '王都分部', `你租下王都大街的空店面（開張費 ${fmt(CB_OPEN)} 金），明天早上出發`); if (!heroHidden(H())) say('我們要去王都了！'); renderAll(); save(); }

// ================= 隔天早上出發 =================
const cbGoOk = h => { const c = cbS(), m = h.mission, hr = hourOf(); return c.st === 'yes' && dk() > c.d && !S.defPend && !S.tourShow && !heroHidden(h) && hr >= 6.7 && hr < 12 && heroMapRaw(h) === 'vil' && !['bed', 'visit', 'gone', 'private', 'strike', 'slack', 'train', 'dying', 'dead', 'retired', 'left'].includes(h.act) && !(h.bedDays > 0) && !h.hw && !h.dlv && !h.dlv2 && !(m && m.z !== 2) && !S.agOut && !V.look && !ROADV && !CBS && !LFE && !S.q && !document.hidden
  && !(S.bq && S.bq.open) && !uiHold() && !popBusy() && !uiBusy() && !famGrief(h) && !(typeof TRIP !== 'undefined' && TRIP) && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea'); };
// 要出發的那天早上：先不排新的委託、不出門打怪，等你們一起走（手上已經在做的委託，做完那天的隔天早上才出發）
const cbMoveDay = () => { const c = cbS(), h = H(); return !offline && c.st === 'yes' && !c.go && dk() > c.d && !S.defPend /* 怪物潮來了：先守村 */ && hourOf() < 12 && !h.mission && !(h.bedDays > 0) && heroMapRaw(h) === 'vil'; };
{ const q0 = runQueue0; runQueue0 = function(){ if (cbMoveDay()) { if (H().act !== 'rest') setAct('rest'); return true; } return q0.apply(this, arguments); };
  const s0 = startHunt; startHunt = function(){ if (cbMoveDay()) { setAct('rest'); return; } return s0.apply(this, arguments); }; }
// 開分部那天怪物潮來了：先守村，守完的下一週早上再出發（方絢 12/24「可以」）
{ const s0 = defStart; defStart = function(k){ const r = s0.apply(this, arguments), c = cbS(); if (r && k === 'wave' && c.st === 'yes' && !c.go) say(SIX('先守村。王都，不會跑掉。', '王都等一下。村子先！', '先守村！！守完再去！！', '……王都又不會跑。先守村吧。', '王、王都先不要了，村子比較重要……', '王都等我一下喔！先守村！')); return r; }; }
const cbDefHold = () => { const c = S && S.cb; if (c && c.st === 'yes' && !c.go && S.defPend && c.d !== dk()) c.d = dk(); };
const cbMode = h => [h.horse && horseOk(h) ? 'horse' : 'coach', agHs() ? 'horse' : 'coach'];   // 他、你
function cbGo(h){ const c = S.cb, M = cbMode(h); c.go = 1; cbLook(VD.gate - 60); save();
  CBS = { k:'go', M, c:0, lt:performance.now(), dur:4200, end(){ cbRoad('cap', M, () => { cbLook(cbDoorX() - 6, 1); CBS = { k:'sign', M, c:0, lt:performance.now(), dur:8200, end:cbArrive }; }); } }; }
// 兩個人一起趕路：一個騎馬、一個搭車時一起到
function cbRoad(d, M, end){ V.look = null; ROADV = { who:'both', d, m:M[0], M, c:0, dur:roadDur(), lt:performance.now(), end }; }
const cbFare = (h, M) => { if (M[0] === 'coach') { const f = Math.min(COACH_FARE, Math.max(0, h.wallet)); h.wallet -= f; trPay(h, f); } if (M[1] === 'coach') { const f = Math.min(COACH_FARE, Math.max(0, S.gold)); S.gold -= f; finAdd('biz', -f); if (S.tourShow && f) S.tourShow.car = (S.tourShow.car || 0) + f; return f; } return 0; };
const cbHours = (h, M) => M.every(m => m === 'horse') ? RIDE_H(h.horse ? h : null) : .25;   // §I5-2 1/1：騎馬 10 分鐘比馬車快，有一個搭車就照馬車 15 分鐘
// 到了：車費和時間在這裡一次算（演完、跳過、演到一半關掉都走這裡，只算一次）
function cbArrive(quiet){ const h = H(), c = S.cb; if (c.st === 'on') return; const M = cbMode(h), mv = !quiet || (heroMapRaw(h) === 'vil' && ['idle', 'rest', 'hunt'].includes(h.act) && !h.mission && !(h.bedDays > 0) && !h.hw);   // 演到一半關掉、回來時他正躺床、出任務或不在：只記開張，不搬他
  V.look = null; cam.snap = 1; scnFade(); if (!mv) { Object.assign(c, { st:'on', on:dk(), om:S.day, due:0, shut:0 }); ev('good', '王都分部', '王都分部開張了'); renderAll(); save(); return; }
  cbFare(h, M); S.t = Math.min(DAY_SEC * .7, S.t + cbHours(h, M) * DAY_SEC / 24);
  Object.assign(c, { st:'on', on:dk(), om:S.day, due:0, shut:0 }); h.leg = null; h.x = cbDoorX(); h.y = CB_Y(); h.postWake = dk(); if (h.horse) h.horse.out = 1; V.exiting = 0; V.lastRaw = 'wild'; h.capN = 0; h.capB = 0;
  if (h.act === 'mission' && h.mission) h.mission.reGo = null; else if (dareOK(h, 2, 0) && h.sta >= 35 && h.hp >= .5 && !qNoHunt() /* §F3-序-洞：排進副本的那週、留下來養的那週不打怪 */) startHunt(2); else cbStay(h, 1);
  ev('good', '王都分部', '王都分部開張了'); logLife('跟經紀人在王都開了分部'); 
  CBCARD = 1; popMark(); if (quiet) popWhenFree(cbCard); else setTimeout(cbCard, 500); renderAll(); save(); }
// 兩頁卡：沒看完就關掉的，下次開遊戲再跳一次
let CBCARD = 0;
function cbCard(){ const c = S.cb; CBCARD = 1; popMark(); S.featDay = S.featWk = dk(); flipCard(`<img src="${cbPic(0)}" width="93" height="132" alt="分部" draggable="false" style="image-rendering:pixelated">`, '王都分部', ['有遠的任務，就住這裡。', '沒有遠的任務，會一起回村。'], () => { c.card = 1; renderAll(); save(); }); }

// ================= 演出 =================
const cbPack = (x, y, left) => { const s = left ? 1 : -1, R = (a, b, w, q, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + (s < 0 ? a : -a - w)), Math.round(y + b), w, q); }; R(-14, -15, 9, 13, AK_OL); R(-12, -13, 6, 9, '#b0703c'); R(-12, -13, 6, 2, '#e0a060'); R(-12, -8, 6, 1, '#74472a'); R(-14, -18, 9, 4, AK_OL); R(-13, -17, 6, 2, '#5a8ac0'); };   // 背上的行李：皮包＋捲起來的毯子
const cbHop = (now, i) => Math.floor(now / 140 + i) % 2;
// 一個人（騎馬或走路），背著行李
function cbMan(p, hs, x, y, now, left, mv, pack = true, expr = 'happy'){ clwNoBack(() => cbManD(p, hs, x, y, now, left, mv, pack, expr), pack); }
function cbManD(p, hs, x, y, now, left, mv, pack, expr){ x = Math.round(x); if (hs) hsWith(hs, () => { const f = Math.floor(now / 90) % 4; if (mv) { drawRideSpr(ctx, 'horse_run_' + f, x, y + 1, left, RIDE_AX); if (pack) cbPack(x, y - 9, left); drawSprite(ctx, p, x, y - (10 - RIDE_LIFT[f]), false, now, { moving:false, left, noEmo:true, expr }); drawRideSpr(ctx, 'horse_runF_' + f, x, y + 1, left, RIDE_AX); } else { drawRideSpr(ctx, 'horse_stand', x + (left ? 20 : -20), y - 1, left); if (pack) cbPack(x, y, left); drawSprite(ctx, p, x, y, false, now, { moving:false, left, noEmo:true, expr }); } });
  else { if (pack) cbPack(x, y - (mv ? cbHop(now, 0) : 0), left); drawSprite(ctx, p, x, y, false, now, { moving:mv, left, noEmo:true, expr }); } }
const cbK = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function cbDraw(now){ const A = CBS; if (!A) return; const dt = Math.min(100, now - A.lt); A.lt = now; const hd = A.mm && A.mm.fl && (!!sheetT || $('mission').classList.contains('on')); /* §名-2-打：真的打的那場，選單、小卡開著時停住 */ if (hd) A.t0 += dt; else if (!S.paused) A.c += dt; const t = A.c, h = H();
  if (A.k === 'ask') { const y = V_WALK, X = VD.office, w = cbK(t, 0, 2100), back = cbK(t, 3300, 4000), x = X + 74 - 60 * w;   // 商會的人從右邊走過來、敲門、走進事務所
    ctx.save(); ctx.globalAlpha = Math.min(cbK(t, 0, 300), 1 - back); drawSprite(ctx, CB_MAN, Math.round(x - 12 * back), Math.round(y - 8 * back), false, now, { moving:w < 1 || back > 0, left:true, noEmo:true }); ctx.restore();
    if (t > 2300 && t < 3300) { tfSay(x, y - 34, '有人在嗎？'); if (!A.kn) { A.kn = 1; SFX('knock', {}); } } }
  else if (A.k === 'go') { const y = V_WALK, g = VD.gate, [m1, m2] = A.M, k = cbK(t, 900, 4200), x1 = g - 96 + k * 116, x2 = x1 - 34, mv = t > 900;   // 兩個人揹著行李走出村口
    ctx.save(); ctx.globalAlpha = Math.min(cbK(t, 0, 250), 1 - cbK(t, 3800, 4200)); cbMan(bossP(), m2 === 'horse' ? agHs() : null, x2, y, now + 60, false, mv); cbMan(h, m1 === 'horse' ? hsFix(h.horse) : null, x1, y, now, false, mv); ctx.restore(); if (t > 300 && t < 2600) tfSay(x1, y - 40, '出發！'); }
  else if (A.k === 'sign') { const y = capY(0), X = cbDoorX(), bx = CAP.x0 + capBld('branch').x, by = CAPG[0] - 4 - CA.branch(0).height, w = cbK(t, 0, 1700), p = cbK(t, 2700, 4300), shake = t > 4300 && t < 4900 ? Math.floor(t / 80) % 2 : 0;
    // 路人圍過來看
    [[-62, 0, 900], [-48, 0, 1400], [38, 1, 1200], [52, 1, 1700], [-76, 0, 2100]].forEach(([d, lf, t0], i) => { const q = cbK(t, t0 + 1200, t0 + 3000); if (q <= 0) return; const xx = X + d + (lf ? 40 : -40) * (1 - q); ctx.save(); ctx.globalAlpha = Math.min(1, q * 3); drawSprite(ctx, capMan(40 + i), Math.round(xx), y + 7 + i % 2 * 2 - (t > 5200 ? cbHop(now, i) * 2 : 0), false, now, { moving:q < 1, left:!!lf, noEmo:true, expr:t > 4600 ? 'happy' : 'normal' }); ctx.restore(); });
    if (A.M.includes('horse')) { const list = [A.M[0] === 'horse' && hsFix(h.horse), A.M[1] === 'horse' && agHs()].filter(Boolean); if (w >= 1) list.forEach((hs, i) => hsWith(hs, () => drawRideSpr(ctx, 'horse_stand', CAP.x0 + 644 + i * 24, CAPG[0] - 5, false))); }
    cbMan(h, w < 1 && A.M[0] === 'horse' ? hsFix(h.horse) : null, X - 100 + 88 * w, y, now, false, w < 1, t < 2300); cbMan(bossP(), w < 1 && A.M[1] === 'horse' ? agHs() : null, X - 134 + 104 * w, y, now + 60, false, w < 1, t < 2300);
    // 招牌：從他們手上慢慢升上去、釘好，亮一下
    if (p > 0) { const sx = bx + CAPSG[0], sy = by + CAPSG[1]; if (p < 1) { ctx.fillStyle = AK_OL; [sx + 8, sx + 36].forEach(q => ctx.fillRect(Math.round(q), by + 50, 1, Math.round((y - 16 - by - 50) * (1 - p)))); } cbSign(sx, sy + (y - 24 - sy) * (1 - p) + shake); if (t > 4300 && !A.hit) { A.hit = 1; SFX('built', {}); } }
    if (t > 4300 && t < 5600) { const k = cbK(t, 4300, 5600); ctx.save(); ctx.globalAlpha = 1 - k; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, r = 12 + k * 26; ctx.fillStyle = i % 2 ? '#ffec96' : '#ffffff'; ctx.fillRect(Math.round(X - 14 + Math.cos(a) * r * 1.5), Math.round(by + 57 + Math.sin(a) * r), 2, 2); } ctx.restore(); }
    if (t > 5000 && t < 7900) tfSay(X - 12, y - 34, '這裡就是我們在王都的家！');
  }
  if (t >= A.dur && !S.paused) cbNext(); }
const cbSign = (x, y) => { const R = (a, b, w, q, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, q); }; R(-3, -2, 50, 12, AK_OL); R(-1, 0, 46, 8, '#855233'); R(-1, 0, 46, 1, '#ae7343'); capSign(x, y); };
// 卡片上的分部：掛著招牌的樣子
function cbPic(){ const b = CA.branch(0), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); const R = (a, y, w, h, k) => { g.fillStyle = k; g.fillRect(CAPSG[0] + a, CAPSG[1] + y, w, h); }; R(17, 0, 10, 8, AK_OL); R(19, 1, 6, 5, '#de4646'); R(20, 6, 4, 1, '#de4646'); R(21, 2, 2, 3, '#ffec96'); R(20, 3, 4, 1, '#ffec96'); return c.toDataURL(); }
function cbNext(){ const A = CBS; if (!A) return; CBS = null; A.end(); }
{ const f0 = drawVilFront; drawVilFront = function(now){ const r = f0.apply(this, arguments); try { cbDraw(now); } catch (e) { console.error(e); const A = CBS; CBS = null; if (A) A.end(); } return r; }; }
// 點一下跳過：整段（走出村口、趕路、掛招牌）一起跳
cv.addEventListener('click', e => { if (!(CBS && !CB_OWN.includes(CBS.k)) && !(ROADV && ROADV.end)) return; e.stopImmediatePropagation(); if (CBS && CBS.k === 'ask') { if (CBS.c > 250) cbNext(); return; } if (CBS && CBS.c < 250) return; const sk = (CBS && CBS.skip) || (ROADV && ROADV.skip) || cbArrive; CBS = null; ROADV = null; sk(); }, true);
// 左上角那格：你也出門了，字寫你在做什麼
{ const t0 = meText; meText = function(){ if (CBS && CBS.k === 'ask') return '商會的人來找你'; if (CBS && CBS.k === 'mail') return '信差來敲門'; if (CBS && CBS.k === 'gsee') return '看採集工開工'; if (CBS && CBS.k === 'gsend') return '收採集工的東西'; if (CBS && CBS.k === 'new') return cnMeTxt(); if ((CBS && CBS.k !== 'sick') || (ROADV && ROADV.who === 'both')) return CBS && CBS.k === 'sign' ? `和${H().name}一起掛招牌` : `和${H().name}一起${ROADV && ROADV.d === 'vil' ? '回村子' : '去王都'}`; return t0.apply(this, arguments); };
  const w0 = meWith; meWith = function(){ if ((CBS && !['ask', 'mail', 'sick', 'rift', 'gsee', 'gsend'].includes(CBS.k) && !(CBS.k === 'new' && !CBS.me)) || (ROADV && ROADV.who === 'both')) return { k:'cb' }; return w0.apply(this, arguments); }; }
// 畫面下面寫「點一下跳過」
{ const m0 = meetTop; meetTop = function(now){ m0(now); try { let el = $('cbSkip'); const on = !!CBS && CBS.k !== 'ask' && !(CBS.k === 'mail' && CBS.c < 2200); if (!on) { if (el) el.hidden = true; } else { if (!el) { el = document.createElement('div'); el.id = 'cbSkip'; el.className = 'cbskip'; $('app').appendChild(el); } { const t = CBS.k === 'mail' && !CBS.big ? '點一下拆信' : '點一下跳過'; if (el.textContent !== t) el.textContent = t; el.classList.toggle('lo', CBS.k === 'sick'); } el.hidden = false; } const b = $('vlkB'); if (b && V.look && V.look.cb) b.hidden = true; } catch (e) {} }; }

// ================= 乙、住哪邊 =================
// 荒地這一區的據點換成分部（名字：pages7.js cbPostN）；其他地區照舊
{ const c0 = campPos; campPos = function(z){ return z === 2 && cbOpen() ? [cbDoorX() - 9, CB_Y() - 1] : c0.apply(this, arguments); }; }
function cbStay(h, quiet){ h.act = 'post'; h.postZ = 2; h.postD = S.day; h.zone = -1; h.target = null; h.fighting = false; h.tx = cbDoorX(); h.ty = CB_Y(); h.leg = null; if (!quiet && !offline && h.capS !== dk()) { h.capS = dk(); say(SIX('今晚住分部。明天早點出發。', '今天就住分部。……不是因為累喔。', '收工！！回分部吃飯！！', '走幾步就有床。……王都真好。', '分、分部的燈有開嗎……', '收工！分部的床，我來囉！')); } }
const cbNearJob = () => { const q = S.queue && S.queue[0]; return !!q && q.kind !== 'rest' && !(q.kind === 'dun' && isRf(q.dn)) /* 異空裂縫王都也有入口 */ && !rfAtC() && (qInVil(q) || (q.z != null && q.z >= 0 && q.z < 2)); };   // 下一件在村子、草原或森林：先回村
const cbMust = h => twWait(h) && !cnJob() /* §K4-1a 約了明天早上在村裡特訓 */ || h.capUrg === dk() || h.capHeal === dk() || h.dlv || famGrief(h) || (h.date && h.date.day === dk()) || vbEveIn() /* §村-3：打魔王前一晚回村 */ || (cbS().on !== dk() /* 開張那天一定住樓上，隔天早上再回去 */ && !cnBusy() && cbNearJob()), cbHomeNow = h => ((h.capN || 0) >= 2 && !cnBusy()) || cbMust(h);   // 睡滿兩晚、帶著人、家裡有事、今晚跟你約好了：回村
{ const s0 = postStayOk; postStayOk = function(h){ if (cbS().st === 'yes' && !cbS().go) return false;   // 付了開張費：收工先回村，隔天早上一起出發
    if (cbOpen() && h.zone > 2 && cbHomeNow(h)) return false;   // 礦坑以後照住據點，在外面睡滿兩晚也回村一趟
    return h.zone === 2 && cbOpen() ? !cbHomeNow(h) : s0.apply(this, arguments); };
  const p0 = postStay; postStay = function(h){ return h.zone === 2 && cbOpen() ? cbStay(h) : p0.apply(this, arguments); };
  const w0 = campWant; campWant = function(h){ return (h.zone === 2 && cbOpen()) || (cbS().st === 'yes' && !cbS().go) ? false : w0.apply(this, arguments); };
  const g0 = goHome; goHome = function(){ const h = H(); if (!offline && cbOpen() && cbFar(h) && !cbHomeNow(h) && !h.capB && !h.hw && !h.mission) { if (h.campOut) campEnd(h); cbStay(h); return; } if (cbOpen() && cbFar(h) && !h.capB && !offline) { h.capB = 1; if (!h.dlv && h.capBS !== dk()) /* 一週只說一次（方絢 12/23「修」） */ { h.capBS = dk(); const n = BUB.q.length; say(SIX('該回村了。', '回去吧。……我只是想念我的枕頭。', '回村啦！！', '……回村吧。自己的床，還是不一樣。', '我、我們回村好不好……', '收一收，回村囉！')); if (BUB.q.length > n) { const t = BUB.q.pop(), k = BUB.q.filter(cbLegSay), r = BUB.q.filter(x => !k.includes(x)); if (k.length) { const a = k.pop(); k.push(a + (/[。！？…]$/.test(a) ? '' : '，') + t); } else k.push(t); BUB.q = k.concat(r); } /* 排到最前面，跟「有了拐杖」接成一句：不然人都到村子了才輪到這句 */ } } return g0.apply(this, arguments); };
  const st0 = postStall; postStall = function(h){ if (cbOpen() && postZ(h) === 2) { if (!offline) bagHome(); return; } return st0.apply(this, arguments); }; }   // 分部的倉庫跟村裡同一個，不用跟小攤買貴的藥水
// 住在分部的早上接到荒地（或更遠）的委託：直接從這裡出發，不先回村子準備
{ const m0 = mPhase; mPhase = function(h){ const p = m0.apply(this, arguments); return p === 'prep' && !offline && (h.mission.z >= 2 && cbOpen() && cbFar(h) || h.mission.z >= 1 && h.postWake === dk() && !inVil(h)) /* 住遠方據點的早上也一樣 */ ? 'camp' : p; }; }
// 每一步看一次：沒事做、人還在王都那邊 → 回分部；數睡了幾晚；回到村子歸零
function cbTick(h, hr){ if (!S.cb || S.cb.st !== 'on') return;
  if (!offline && S.tourShow && S.tourShow.cap === 2 && S.tourShow.at && S.tourShow.day === dk()) return;   // 他正在大競技場比賽：不回村、不算在分部休息
  if (offline) { if (h.capBed && h.act === 'bed') { h.x = h.tx = cbDoorX(); h.y = h.ty = CB_Y(); return; } if (h.capBed || (cbFar(h) && ['rest', 'idle'].includes(h.act))) { h.capBed = 0; h.x = h.tx = GX; h.y = h.ty = GY; } if (h.capN || h.capB || h.act === 'post') { h.capN = h.capB = 0; if (h.act === 'post' && h.postZ === 2) { h.act = 'idle'; h.x = h.tx = GX; h.y = h.ty = GY; } } return; }
  if (!cbFar(h)) { if (h.capGo) { const G = h.capGo; if (G.d !== dk() || h.mission || hr > 12) h.capGo = null; else if (h.x <= GX + 2 && ['idle', 'home', 'rest'].includes(h.act)) { h.capGo = null; h.capN = h.capB = 0; startHunt(G.z); return; } }
    if (h.x <= GX + 2 && (h.capN || h.capB) && h.act !== 'post') { h.capN = 0; h.capB = 0; } return; }
  if (!cbOpen()) { if (h.capBed && h.act === 'bed') { h.capBed = 0; delete h.hw; h.x = h.tx = GX; h.y = h.ty = GY; h.capN = h.capB = 0; if (h.horse) h.horse.out = 0; cam.snap = 1; scnFade(); ev('warn', '王都分部', `分部關門了，${h.name}搭車送回村裡的診所躺著`); return; } if (h.act === 'post' && h.postZ === 2) { h.capB = 1; goHome(); } return; }
  if ((h.act === 'post' || mPhase(h) === 'camp') && hr >= 23 && h.capNt !== dk()) { h.capNt = dk(); h.capN = (h.capN || 0) + 1; }
  if (h.act === 'side' && !h.mission) { if (hr < 10 && h.sta >= 35 && h.hp >= .5 && dareOK(h, 2, 0) && !qNoHunt() /* §F3-序-洞：排進副本的那週、留下來養的那週不打怪 */) startHunt(2); else cbStay(h, 1); return; }   // 人在王都，村裡的外快不接了
  if (['train', 'strike', 'slack', 'visit', 'private', 'gone'].includes(h.act) || (h.act === 'bed' && !h.hw && !h.capBed)) { if (h.act === 'bed' && cbFar(h) && typeof capBedOn === 'function') { h.capBed = 1; h.capDoc = 0; h.capFam = 0; h.tx = cbDoorX(); h.ty = CB_Y(); return; }   /* 生病、累倒：在分部樓上躺 */ if (h.act === 'train' && cbFar(h) && typeof kinHome === 'function') kinHome(h);   /* 早上搭車回村的也有團聚 */ const sick = h.act === 'bed'; h.x = h.tx = GX; h.y = h.ty = GY; h.capN = h.capB = 0; if (h.horse) h.horse.out = 0; cam.snap = 1; scnFade(); if (h.act !== 'gone') ev('', '王都分部', sick ? `${h.name}身體不舒服，搭車送回村裡躺著了` : `${h.name}一早就搭車回村了`); return; }   // 今天的事在村子裡：早上就算回到村了
  if (tripWait() && tripIdle(h)) return;   // §F3-洞-先問：他在分部等你回答要不要回村看老樹，先不動
  if (['idle', 'rest'].includes(h.act) && !h.mission && !h.capB && !h.hw && !(h.bedDays > 0)) { if (h.act === 'rest') h.capR = dk(); if (cbHomeNow(h)) goHome(); else cbStay(h, hr < 16); }
  if (h.act === 'post' && h.postZ === 2 && hr >= 7 && hr < 16 && cbHomeNow(h)) goHome(); }
{ const s0 = staTick; staTick = function(h, hr){ try { cbTick(h, hr); } catch (e) { console.error(e); } return s0.apply(this, arguments); }; }
// 白天待在分部休息，跟在家休息一樣恢復
{ const r0 = staRate; staRate = function(h, hr){ if (h.act === 'post' && h.postZ === 2 && cbOpen() && hr >= 6.5 && hr < 20.5 && postIn(h)) return 2.5 * fatK(h); return r0.apply(this, arguments); }; }
// 在分部休息的那一週照休假算（不算上班）
{ const d0 = dayEnd; dayEnd = function(){ const h = H(); let far = 0; if (h && !offline && h.capR === dk() && !h.mission && ['post', 'home'].includes(h.act)) { far = cbFar(h) && h.act === 'post'; h.act = 'rest'; if (far) h.postWake = dk() + 1; } return d0.apply(this, arguments); }; }
// 早上從村子出發去荒地：說一句
{ const s0 = startHunt; startHunt = function(z){ { const h = H(); if (h) h.capR = 0; if (h && z >= 2 && typeof dunNearWk === 'function' && dunNearWk(h)) { z = 0; say('草原最近怪怪的，我去看看。'); } else if (h && z >= 2 && typeof wdNearWk === 'function' && wdNearWk(h)) { z = 1; say('森林那棵老樹怪怪的，我去看看。'); } /* §F3-洞-林：老樹等著他去看，這週改去森林打怪 */ if (!offline && cbOpen() && cbFar(h) && !h.capB && z < 2) { const near = S.gateCh != null && S.gateCh < 2 && typeof gateOn === 'function' && gateOn(S.gateCh); const asked = h.obeyed && S.plan - 1 === z || S.pinCell && S.pinCell.mat && S.pinCell.z === z || S.plan > 0 && !!pinNx() && pinNx().z === z /* §K4-5a-次 */;   /* 你的方針排草原、森林，或打造叫他去打零件：先回村再去 */ if (!near && !asked && !cbMust(h) && dareOK(h, 2, 0)) z = 2; else { h.capGo = { d:dk(), z }; h.act = 'idle'; h.zone = -1; h.capB = 0; h.capN = 2; goHome(); return; } } }   // 人在王都：沒事就在荒地打怪；太危險或有村子那邊的事就回村
  const r = s0.call(this, z), h = H(); if (!offline && cbOpen() && h.act === 'hunt' && h.zone >= 2 && !cbFar(h) && h.capSay !== dk()) { h.capSay = dk(); say(SIX('行李帶好了。去王都。', '我行李只有一點點。……三包而已。', '去王都！！住兩晚！！', '……去王都。枕頭帶了。', '要、要在外面住兩晚嗎……', '去王都住！像旅行一樣！')); } return r; }; }

// 樓上的小房間：乾淨的牆、床、地毯、牆上掛著事務所的盾牌、床邊一盞燈、行李放在牆角（map.js 屋內 post 叫這裡）
function cbRoom(h, now, sl, mood){ rmBack('cap'); RM('bed_house', 4, 48); RM('rug', 44, 51);
  pR(44, 9, 14, 12, AK_OL); pR(46, 11, 10, 7, '#de4646'); pR(48, 18, 6, 2, '#de4646'); pR(50, 12, 2, 5, '#ffec96'); pR(48, 14, 6, 1, '#ffec96');
  RM('table', 62, 48); RM('mug', 66, 38);
  pR(84, 37, 13, 11, AK_OL); pR(86, 39, 9, 7, '#b0703c'); pR(86, 39, 9, 2, '#e0a060'); pR(86, 42, 9, 1, '#74472a'); pR(84, 33, 13, 5, AK_OL); pR(86, 34, 9, 3, '#5a8ac0');
  if (sl) { rLie(h, 17, now, 'blk_house'); rmDimK('capZ', now); rZ(24, 12, now); return; }
  drawSprite(ctx, h, 40, 47, false, now, { moving:false, noEmo:true }); rmDimK('cap', now); if (mood === 2) pBubble(26, 6, now, 'heart'); else if (mood === 0) pBubble(26, 6, now, '…'); }

// ================= 房租 =================
// 開張的下個月月底開始付；沒開張不收。錢不夠：第一個月房東來提醒，連兩個月先關門；離線不關
function cbRent(){ const c = S.cb; if (!c || c.st !== 'on' || S.day <= c.om || c.shut) return; if (S.gold >= CB_RENT) { const n = Math.min(1 + (c.due || 0), Math.floor(S.gold / CB_RENT)); S.gold -= n * CB_RENT; finAdd('cbrent', -n * CB_RENT); c.due = 1 + (c.due || 0) - n; return; }   // 有欠的一起收
  if (offline) { if (!c.due) ev('warn', '王都分部', `你不在的時候付不出分部的房租（${fmt(CB_RENT)} 金）。房東說：下個月再沒付，就要先關門了`); c.due = Math.max(c.due || 0, 1); return; } c.due = (c.due || 0) + 1; if (c.due === 1) { ev('warn', '王都分部', `這個月付不出分部的房租（${fmt(CB_RENT)} 金）。房東說：下個月再沒付，就要先關門了`); return; }
  c.shut = 1; ev('bad', '王都分部', `連兩個月沒付房租，王都分部先關門了，你們回村子住。補 ${fmt(CB_RENT * 2)} 金隨時再開，裡面的東西都還在`); }
const cbBack = () => CB_RENT * Math.max(2, cbS().due || 0);
const cbShutOk = () => { const c = cbS(); return c.st === 'on' && !!c.shut && S.gold - cbKeep() >= cbBack(); };   // 鈴鐺提醒（ui.js renderAlerts）
function cbReopen(){ const n = cbBack(); if (S.gold < n) { toast(`還差 ${fmt(n - S.gold)} 金`); return; } S.gold -= n; finAdd('cbrent', -n); S.cb.shut = 0; S.cb.due = 0; ev('good', '王都分部', '房租補清了，王都分部重新開門'); renderAll(); save(); }
// 「業務」頁多一行：還沒租、或關著的時候
function cbRow(){ const c = S && S.cb; if (!c || S.q && S.q.key === 'cbrent' || !zoneOpen(2)) return ''; const b = (k, t, s, n) => `<div class="bzbks"><button class="pb ns bzbk" data-cb="${k}" ${S.gold < n ? 'disabled' : ''}>${`<img src="${CA.branch(2).toDataURL()}" width="31" height="44" alt="" style="image-rendering:pixelated">`}<b>${t}</b><small>${S.gold < n ? `還差 ${fmt(Math.ceil(n - S.gold))} 金` : s}</small></button></div>`;
  if (c.st === 'no') return b('rent', '租王都分部', `${fmt(CB_OPEN)} 金・每月 ${fmt(CB_RENT)} ›`, CB_OPEN); if (c.st === 'on' && c.shut) return b('back', '補清分部房租', `${fmt(cbBack())} 金，馬上再開門 ›`, cbBack()); return ''; }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-cb]'); if (!t || t.disabled || !S) return; if (t.dataset.cb === 'rent') { closeSheet(); cbPay(); } if (t.dataset.cb === 'back') { cbReopen(); } });

// ================= 一直看著 =================
setInterval(() => { try { if (!S || offline || OFFP || S.needPick || performance.now() < 6000) return; const h = H(), c = S.cb; if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (c && c.st === 'yes' && c.go && !CBS && !(ROADV && ROADV.end)) { if (!S.q && !uiHold()) cbArrive(1); return; }   // 演到一半關掉遊戲：直接算到了
  if (c && c.st === 'on' && !c.card && !CBCARD && !CBS && zgFree(20)) { cbCard(); return; }
  cbDefHold(); if (cbDue() && cbFree()) { cbAsk(); return; } if (c && c.st === 'yes' && cbGoOk(h)) cbGo(h); } catch (e) { console.error(e); } }, 400);
// 換一代、切走、離線：正在演的先收掉
// 離線前人在分部：照過了幾週算今晚該住哪邊（住兩晚、回村一晚），該在分部就直接出現在分部
{ const c0 = catchUp; catchUp = function(){ let at = null; try { const A = CBS; CBS = null; if (A) V.look = null; const h = H(); if (cbOpen() && h && cbFar(h) && (!OFF_STOP || typeof OFFP !== 'undefined' && OFFP && OFFP.boot) /* §A1-4 時間停住：只有剛打開遊戲才把他放回分部門口，切走再回來不動他 */) at = { h, d:dk(), n:h.capN || 0, bed:capBedOn(h) }; } catch (e) {} const r = c0.apply(this, arguments);
  try { const h = H(); if (at && h === at.h && cbOpen()) { const w = dk() - at.d, n = w ? (at.n + w) % 3 : at.n, o = h.offMis && h.offMis.o; if ((n || !w) && (['idle', 'rest'].includes(h.act) && !h.mission || h.act === 'mission' && h.mission && h.mission.z === 2) && !h.hw && !(h.bedDays > 0) && !at.bed && !(o && !(o.z >= 2)) && !cbMust(h)) { h.x = cbDoorX(); h.y = CB_Y(); if (h.act === 'rest') h.capR = dk(); if (!h.mission) cbStay(h, 1); else { h.tx = h.x; h.ty = h.y; /* §A2-5-界：高度也一起，不留關遊戲前地底的舊值 */ } h.capN = n; if (hourOf() < 12) h.postWake = dk(); if (h.horse) h.horse.out = 1; V.lastRaw = 'wild'; V.exiting = 0; cam.snap = 1; } } } catch (e) { console.error(e); } return r; }; catchUp.raid = c0.raid; catchUp.trip = c0.trip; }
// 分部門口拴馬
function cbTieDraw(){ if (!capOn()) return; const h = H(), hs = h && h.horse; akPut(ctx, hsRail(), CAP.x0 + 656, CAPG[0] - 6); if (hs && cbAt(h) && !(CBS && CBS.k === 'sign')) hsWith(hsFix(hs), () => drawRideSpr(ctx, 'horse_stand', CAP.x0 + 656, CAPG[0] - 5, false)); }
