// §A2-5-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · both.js：你跟他一起住王都（方絢 12/22；規劃的乙、丙、己、庚）
//   你在哪（S.cb.me）・一起趕路・左上角那格換成分部一樓・從分部出門跑業務・村裡寄信來・在分部養傷・想家・新勇者第一次看小房間
'use strict';
// S.cb.me：1＝你住在分部這邊；S.cb.hp：看過「村裡請了助手」那頁；S.cb.mail：信 [{ a:問題, d:哪一週寫的, big }]
// h.capBed：在分部養傷；h.capDoc：醫生什麼時候進門（演 9 秒）；h.capFam：家人哪一週來看過；h.capHeal：哪一週養好；h.capMiss：想家
const cbMe = () => !!(S && !offline && S.cb && S.cb.me && cbOpen());
const cbFarIn = h => !!h && cbOpen() && Math.abs(h.x - cbDoorX()) < 5 && Math.abs(h.y - CB_Y()) < 4;
const capBedOn = h => !!(h && h.capBed && h.act === 'bed'), capBedIn = h => capBedOn(h) && !h.hw && cbFarIn(h);

// ================= 你在哪：他出村去王都，你跟著去；他回到村子，你也回來 =================
const cbPayMe = () => { if (agHs()) return; const f = Math.min(COACH_FARE, Math.max(0, S.gold)); S.gold -= f; finAdd('biz', -f); if (f > 0) ev('', '馬車', `你跟${H().name}一起走，你搭馬車付了 ${f} 金`); };
{ const s0 = staTick; staTick = function(h, hr){ try { if (S.cb && !offline && h === H()) { if (!cbOpen()) S.cb.me = 0; else if (!S.agOut) { if (cbFar(h)) { if (!S.cb.me) { S.cb.me = 1; if (S.cb.on !== dk()) cbPayMe(); } } else if (S.cb.me && h.x <= GX + 2) { S.cb.me = 0; cbPayMe(); } } cbHurtTick(h, hr); } if (h && h.capBaby && h === H() && !cbFar(h) && h.x <= GX + 2) { h.capBaby = 0; if (h.married && !h.child) kidBorn(h); }   /* 小孩出生：到家了才演、才寫 */ } catch (e) { console.error(e); } return s0.apply(this, arguments); }; }
{ const c0 = catchUp; catchUp = function(){ const r = c0.apply(this, arguments); try { if (S.cb) S.cb.me = cbOpen() && cbFar(H()) && !(S.agOut && !S.agOut.cap) ? 1 : 0; } catch (e) {} return r; }; }
// 一起趕路：你也要去的時候，畫面上兩個人；一個騎馬、一個搭車就一起到，照慢的那個算（馬車 15 分鐘；§I5-2 1/1 騎馬改 10 分鐘以後馬車比較慢）
const cbGoes = d => cbOpen() && !S.agOut && (d === 'cap' ? !S.cb.me : !!S.cb.me) && !offline;
{ const r0 = roadGo; roadGo = function(h, d){ const had = !!S.road, r = r0.apply(this, arguments), R = S.road; if (!had && R && cbGoes(d)) { R.me = agHs() ? 'horse' : 'coach'; if (R.m !== R.me) R.left = R.all = .25 * DAY_SEC / 24; } return r; }; }
{ const t0 = roadTry; roadTry = function(now){ const was = ROADV; t0.apply(this, arguments); if (ROADV && ROADV !== was && ROADV.who === 'h' && S.road && S.road.me) { ROADV.who = 'both'; ROADV.M = [S.road.m, S.road.me]; } }; }
{ const l0 = legTxt; legTxt = function(h){ const R = S.road; if (R && R.me && h === H() && !offline) return `你們一起${R.d === 'cap' ? '去王都' : '回村子'}，路上`; return l0.apply(this, arguments); }; }

// ================= 左上角那格：分部一樓 =================
{ const t0 = meText; meText = function(){ if (cbMe() && !S.agOut && !(CBS && CBS.k !== 'sick') && !(ROADV && ROADV.who === 'both')) { if (CBS && CBS.who === 'tour') return `帶${H().name}看樓上的房間`; if (capBedIn(H()) && !S.q) return meNight() ? '在分部，守在床邊' : `在分部照顧${H().name}`; if (S.q && S.q.mail) return '村裡寄信來'; const t = t0.apply(this, arguments); return ({ '在事務所看委託':'在分部一樓看委託', '在後面房間睡覺':'在分部房間睡覺', '回後面房間睡覺':'上樓睡覺', '起床，回事務所':'起床，下樓' })[t] || t; } return t0.apply(this, arguments); }; }
// 畫分部一樓（meet.js meCard 叫）：白牆、紅盾牌、書桌、貨架、門；晚上是樓上的房間
function cbMeCard(g, now, vis, v, bed, wk){ const me = bossP(), sh = (x, y) => { meR(g, x, y, 14, 12, MEINK); meR(g, x + 2, y + 2, 10, 7, '#de4646'); meR(g, x + 4, y + 9, 6, 2, '#de4646'); meR(g, x + 6, y + 3, 2, 5, '#ffec96'); meR(g, x + 4, y + 5, 6, 1, '#ffec96'); };
  g.drawImage(rmCv('cap0'), 0, 0);
  if (capBedIn(H()) && !vis) { meRM(g, 'bed_house', 34, 48); sh(8, 12); meRM(g, 'lamp', 80, 41); drawSprite(g, H(), 44, 37, true, now, { moving:false, noEmo:true }); meRM(g, 'blk_house', 46, 42); drawSprite(g, me, 24, 50, false, now, { moving:false, left:false, noEmo:true }); return ''; }   // 守在床邊
  if (bed && wk < 0) { meRM(g, 'bed_house', 50, 48); sh(24, 12); meRM(g, 'lamp', 38, 41); if (vis) { drawSprite(g, v.p, 14, 50, false, now, { moving:false, noEmo:true }); drawSprite(g, me, 34, 50, false, now, { moving:false, left:true, noEmo:true }); return ''; } drawSprite(g, me, 60, 37, true, now, { moving:false, noEmo:true }); meRM(g, 'blk_house', 62, 42); return 'zz'; }
  sh(42, 10); meR(g, 64, 6, 32, 24, MEINK); meR(g, 66, 8, 28, 9, '#b0703c'); meR(g, 66, 19, 28, 9, '#b0703c'); [['#5a9fdc', 68, 11], ['#de4646', 73, 10], ['#8fae6a', 78, 12], ['#f7c94a', 84, 11], ['#8a5a9a', 69, 22], ['#5a9fdc', 75, 21], ['#f7c94a', 82, 22], ['#de4646', 87, 21]].forEach(([c, x, y]) => meR(g, x, y, 4, (y < 18 ? 17 : 28) - y, c));   // 貨架
  meDoor(g, 6, !!vis || wk >= 0); meRM(g, 'table', 60, 50); meRM(g, 'mug', 74, 40); meR(g, 62, 37, 9, 4, MEINK); meR(g, 63, 38, 7, 2, '#fff6e8');   // 桌上的委託單
  if (S.q && S.q.mail) { drawSprite(g, me, 44, 50, false, now, { moving:false, noEmo:true }); const y = 14 + Math.round(Math.sin(now / 300)); meR(g, 37, y, 16, 12, MEINK); meR(g, 39, y + 2, 12, 8, '#fff6e8'); meR(g, 39, y + 2, 2, 1, '#c8a878'); meR(g, 41, y + 4, 2, 1, '#c8a878'); meR(g, 43, y + 6, 4, 1, '#c8a878'); meR(g, 47, y + 4, 2, 1, '#c8a878'); meR(g, 49, y + 2, 2, 1, '#c8a878'); return ''; }
  if (vis) { const k = Math.min(1, (now - QV.t0) / 1000); drawSprite(g, v.p, 14 + 22 * k, 50, false, now, { moving:k < 1, left:false, noEmo:true }); drawSprite(g, me, 54, 50, false, now, { moving:false, left:true, noEmo:true }); return ''; }
  const x = wk >= 0 ? (bed ? 46 - 32 * wk : 14 + 32 * wk) : 46; drawSprite(g, me, x, 50, false, now, { moving:wk >= 0 && wk < 1, left:!!bed, noEmo:true }); return ''; }

// ================= 從分部出門跑業務 =================
const agCap = () => S && S.agOut && S.agOut.cap != null ? !!S.agOut.cap : cbMe();   // 剛出門那一刻 cap 還沒記，看你人在哪
{ const m0 = agModes; agModes = function(k){ if (!agCap()) return m0.apply(this, arguments); if (AGW_FAR[k] === 'cap') return ['walk']; return agHorse() ? ['coach', 'horse'] : ['coach']; };
  const o0 = agModeOf; agModeOf = function(k){ if (!agCap()) return o0.apply(this, arguments); const L = agModes(k); return BZSEL && BZSEL.k === k && L.includes(BZSEL.m) ? BZSEL.m : L[L.length - 1]; };
  const f0 = agFare; agFare = function(k){ if (!agCap()) return f0.apply(this, arguments); if (AGW_FAR[k] === 'cap') return 0; return k === 'out' && agOutDz() >= 2 ? Math.max(40, f0(k) - COACH_FARE) : COACH_FARE; };
  const r0 = agRoute; agRoute = function(k, m, fx){ if (!agCap()) return r0.apply(this, arguments); const sp = agSpdMul(), rd = m === 'horse' ? UPH.horse / UPH.walk : 1, v = UPH.walk * sp * rd, x0 = cbDoorX(), L = [];
    if (AGW_FAR[k] === 'cap') return capPath(k, x0, v);
    const wild = (a, b) => L.push({ w:'wild', x0:a, x1:b, hr:Math.max(0, Math.abs(b - a) - capCut(a, b) - wideCut(a, b) /* §A2-寬 */) / v }), dx = agDestX(k), st = m === 'horse' ? hsEnt() : CAPCOACH();
    if (AGW_FAR[k] === 'out' && dx > CAP.x1) { if (m === 'horse') { wild(x0, dx); const xh = L.pop().hr; /* 照距離騎要多久：只拿來算速度經驗 */ L.push({ w:'coach', ride:1, x0:x0, x1:dx, hr:RIDE_H(null), xh });   /* 據點在王都東邊：從分部門口直接接趕路畫面，不繞去西城門（檢查員 1/1） */ /* §業-路 1/1：從分部騎馬去更遠的據點也固定 10 分鐘，換成趕路畫面 */ } else { wild(x0, st); L.push({ w:'coach', x0:st, x1:dx - 24, hr:.25 }); wild(dx - 24, dx); } return L; }
    wild(x0, st); L.push({ w:'coach', x0:st, x1:AGW_FAR[k] ? ZONES[1].rect0[0] + 4 : GX, hr:m === 'horse' ? RIDE_H(null) : .25 }); if (AGW_FAR[k]) wild(ZONES[1].rect0[0] + 4, dx); else L.push({ w:'vil', x0:GX, x1:dx, hr:Math.abs(dx - GX) / (AGW_VIL * sp * rd) }); return L; };
  const g0 = bizGo; bizGo = function(k){ const cap = cbMe() ? 1 : 0, was = S.agOut; const r = g0.apply(this, arguments), o = S.agOut; if (o && o !== was) { o.cap = cap; if (cap && o.go) o.go = agGoHr(o.k, o.m) / 24; } return r; };
  const c0 = classGo; classGo = function(){ if (cbMe()) { toast('上課的地方在村裡，回村再去'); return; } return c0.apply(this, arguments); };
  const p0 = agPhaseTxt; agPhaseTxt = function(o){ const P = o && o.cap ? agPos(o) : null; if (!P || P.w === 'in') return p0.apply(this, arguments); const B = BIZ[o.k], by = o.m === 'horse' ? '騎馬' : '走', far = AGW_FAR[o.k] === 'cap';
    if (P.w === 'coach') return `${o.m === 'horse' ? '騎馬' : '搭馬車'}${P.back ? '回王都' : o.k === 'out' ? '去據點' : '回村子'}`; if (P.back) return P.w === 'vil' ? `${by}去村口` : P.i > 0 && !far ? `${by}回馬車那裡` : `${by}回分部`; return P.w === 'wild' && !far && P.i === 0 ? (o.m === 'horse' ? '騎馬出王都' : '走去驛站搭馬車') : `${by}去${o.k === 'out' ? '據點' : B.n}`; }; }
// 回來的時候他在哪邊，你就回哪邊
{ const r0 = bizReturn; bizReturn = function(){ const r = r0.apply(this, arguments); try { if (S.cb && !S.agOut) { const f = cbOpen() && cbFar(H()) && !offline; if (f && !S.cb.me) cbPayMe(); S.cb.me = f ? 1 : 0; } } catch (e) {} return r; }; }

// ================= 丙、村裡有人找你：助手記下來，隔天早上信差送來 =================
const CB_CARD_WK = 4, cbVilQ = q => { try { const w = q && qWho(q); return !!(w && !w.hero && w.id && w.id !== 'rival' && w.id !== 'rival2'); } catch (e) { return false; } };   // 村裡的人來找你（商會、稽查官、討債的自己找得到分部）
const cbMail = () => (S.cb.mail = (S.cb.mail || []).filter(x => (x.g || 1) === (S.gen || 1)));   // 換代了：寄給前一位的信不送
const CB_HMAIL = ['visitNpc', 'npcLoan', 'favor', 'wedding'];   // 村民託他的事（生病、借錢、幫忙、喜酒）：也是信來了他才知道
{ const a0 = ask; ask = function(key, text, opts, data, days){ if (!offline && cbMe() && !CB_NOW) { if (key === 'family') { cbMail().push({ a:[key, text, opts, data || {}, days], d:dk(), g:S.gen, big:1 }); return; } if ((CB_HMAIL.includes(key) || cbVilQ({ key, text, opts, data:data || {} })) && !Q_AUTO.includes(key)) { cbMail().push({ a:[key, text, opts, data || {}, days], d:dk(), g:S.gen }); return; } } return a0.apply(this, arguments); }; }
let CB_NOW = 0;   // 正在把信拿出來問：不要又收回去
function cbMailAsk(M, letter){ S.cb.mail = cbMail().filter(x => x !== M); CB_NOW = 1; try { ask(...M.a); } finally { CB_NOW = 0; } const q = S.q && S.q.key === M.a[0] ? S.q : (S.qq || []).find(x => x.key === M.a[0]); if (letter && q) { q.mail = 1; q.from = qWho(q); if (CB_HMAIL.includes(q.key)) q.text = `信上說，${q.text}`; const m = /^（[^「]*「([\s\S]*)」）$/.exec(q.text || ''); if (m) q.text = `信上寫：「${m[1]}」`;   /* 他沒有真的走進來，只留他講的話 */ renderReplies(); } }
{ const w0 = qWho; qWho = function(q){ if (q && q.mail && q.from && q.from.id && !q.from.hero) { const n = npc(q.from.id); if (n) return { p:n, n:`${n.name}寄來的信`, t:q.from.t, id:q.from.id }; } const w = w0.apply(this, arguments); return q && q.mail && w && !w.hero ? Object.assign({}, w, { n:`${w.n}寄來的信` }) : w; }; }
const CB_POST = { seed:'q-post', name:'信差', sex:'m', age:24, _cloth:'#4a78b0' };
function cbEnv(x, y){ const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h); }; R(-9, -7, 18, 14, AK_OL); R(-7, -5, 14, 10, '#fff6e8'); R(-7, -5, 2, 1, '#c8a878'); R(-5, -4, 2, 1, '#c8a878'); R(-3, -3, 2, 1, '#c8a878'); R(-1, -2, 2, 1, '#c8a878'); R(1, -3, 2, 1, '#c8a878'); R(3, -4, 2, 1, '#c8a878'); R(5, -5, 2, 1, '#c8a878'); R(-2, 0, 4, 3, '#de4646'); }
// 信差走到分部門口敲門，頭上有信封；你點一下才拆（等太久就自己塞進門縫）
function cbPostman(M){ cbLook(cbDoorX() - 6, 1); CBS = { k:'mail', big:M.big, c:0, lt:performance.now(), dur:M.big ? 4200 : 12000, end(){ V.look = null; cam.snap = 1; scnFade(); if (M.big) { cbBigHome(M); return; } if (this.tap) cbMailAsk(M, 1); else { M.d = dk(); renderAll(); }   /* 沒點：信差明天早上再送一次，不自己拆 */ } }; }
// 急事：信差用跑的來，他說要回去，兩個人馬上回村；到了才問、才演
function cbBigHome(M){ const h = H(); M.run = 1; h.capUrg = dk(); if (h.act === 'mission' && h.mission) { misPark(h); h.act = 'idle'; } h.capB = 0; h.capN = Math.max(2, h.capN || 0); if (['rest', 'idle', 'post'].includes(h.act)) h.capR = dk(); say('我得回去！'); goHome(); renderAll(); save(); }
function cbMailDraw(now){ const A = CBS; if (!A || A.k !== 'mail') return; const t = A.c, y = capY(0), X = cbDoorX() + 13, k = clamp(t / (A.big ? 1100 : 2200), 0, 1), x = X + 96 * (1 - k); ctx.save(); ctx.globalAlpha = Math.min(1, t / 250); drawSprite(ctx, CB_POST, Math.round(x), y - (k < 1 ? cbHop(now, 0) * (A.big ? 2 : 1) : 0), false, now, { moving:k < 1, left:true, noEmo:true, expr:A.big ? 'shock' : undefined }); ctx.restore();
  if (k >= 1) { if (!A.kn) { A.kn = 1; SFX('knock', {}); } cbEnv(x, y - 40 + Math.sin(now / 250) * 1.5); if (t < (A.big ? 4200 : 5000)) tfSay(x, y - 50, A.big ? '急信！村裡要你們快回去！' : '有你的信！'); } }
{ const d0 = cbDraw; cbDraw = function(now){ if (CBS && CBS.k === 'mail') cbMailDraw(now); return d0.apply(this, arguments); }; }
cv.addEventListener('click', e => { if (CBS && CBS.k === 'sick') { e.stopImmediatePropagation(); if (CBS.c > 300) cbNext(); return; } if (CBS && CBS.k === 'mail') { e.stopImmediatePropagation(); if (CBS.c > (CBS.big ? 400 : 1200)) { CBS.tap = 1; cbNext(); } } }, true);
// 助手那頁卡
function cbHelpCard(){ S.cb.hp = 1; popMark(); S.featDay = S.featWk = dk(); flipCard(`<img src="${cbPic(0)}" width="93" height="132" alt="分部" draggable="false" style="image-rendering:pixelated">`, '村裡的助手', ['村裡請了助手看店。\n有事他會寫信來。'], () => { S.cb.hp = 2; renderAll(); save(); }); }
setInterval(() => { try { if (CBS && CBS.k === 'sick' && performance.now() - CBS.t0 > 14000 && !S.paused) cbNext();   // 萬一沒畫到，也不要把時間卡住
  if (!S || offline || OFFP || S.needPick || !S.cb || S.cb.st !== 'on' || performance.now() < 6000) return; const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; const L = cbMail(), hr = hourOf();
  if (S.cb.hp === 1 && !document.querySelector('.flipc') && !CB_HC) S.cb.hp = 0;   // 沒看完就關掉：再跳一次
  if (cbOpen() && !S.cb.hp && dk() - S.cb.on >= CB_CARD_WK && !(typeof dunWk === 'function' && dunWk()) && zgFree(20) && hr >= 10) { CB_HC = 1; cbHelpCard(); return; }
  const free = !S.q && !S.bq && !V.look && !ROADV && !CBS && !uiHold() && !popBusy() && !uiBusy() && !S.agOut && !document.hidden && !(typeof DR !== 'undefined' && DR);
  if (!cbMe()) { const M = L.find(x => x.big) || (hr >= 8 && hr < 21 ? L[0] : null); if (M && !S.agOut && !S.q && heroMapRaw(h) === 'vil' && !(h.leg) && free) cbMailAsk(M, 0); return; }   // 回到村子了：那個人自己走來問
  if (!free) return; const big = L.find(x => x.big && !x.run); if (big) { cbPostman(big); return; }
  if (h.capBaby && h.capUrg !== dk() && !h.capB && !capBedOn(h) && cbFar(h)) { cbPostman({ big:1 }); return; }
  if (S.cb.hp === 2) { const M = L.find(x => !x.big && x.d < dk()); if (M && hr >= 7.5 && hr < 20 && !(h.capB) && !cbFight(h) /* 正在打怪：打完這隻再來 */) cbPostman(M); } } catch (e) { console.error(e); } }, 450);
let CB_HC = 0;

// ================= 庚、在分部養傷 =================
{ const i0 = injure; injure = function(){ const h = H(), far = h && !offline && cbOpen() && cbFar(h); const r = i0.apply(this, arguments); if (far && H() === h && h.act === 'bed') { h.capBed = 1; h.capDoc = 0; h.tx = cbDoorX(); h.ty = CB_Y(); } return r; }; }
function cbHurtTick(h, hr){ if (!h.capBed) return;
  if (h.act !== 'bed') { if (!['dying', 'dead', 'retired', 'left'].includes(h.act) && !(h.bedDays > 0)) { h.capBed = 0; h.capHeal = dk(); h.capN = Math.max(2, h.capN || 0); if (['hunt', 'idle', 'rest', 'home', 'post', 'side', 'train'].includes(h.act)) { h.capR = dk(); ev('good', '分部', `${h.name}在分部養好了身體，你們一起回村住一晚`); if (cbFar(h) && !(h.capB && h.act === 'home')) /* 已經在回村的路上就不再叫一次 */ { h.capB = 0; goHome(); } } } return; }
  if (!cbOpen()) return;   // 欠租關門：branch.js cbTick 送他回村裡診所
  if (!cbFar(h)) { h.capBed = 0; return; }
  if (!h.hw && !cbFarIn(h)) { h.x = h.tx = cbDoorX(); h.y = h.ty = CB_Y(); cam.snap = 1; scnFade(); }   // 輕傷、累倒：搭車回分部躺下，不會躺著滑過去
  if (h.hw && cbFarIn(h)) { delete h.hw; cam.snap = 1; scnFade(); }
  if (!h.hw && cbFarIn(h) && !CBS && !S.q && !S.bq && !ROADV && !popBusy() && !uiBusy() && !S.agOut) { if (!h.capDoc) { h.capDoc = dk() + 1; cbSickScn('doc'); ev('', bedN(h), `王都的醫生走進分部，幫${h.name}看了${bedW(h) === 'hurt' ? '傷' : '病'}`); }
    else if (dk() + 1 > h.capDoc && !h.capFam && hr >= 10 && hr < 16 && cbKin(h)) { h.capFam = dk(); cbSickScn('fam'); const K = cbKin(h); adj('mood', 10); adj('stress', -4); ev('good', '探望', `助手通知了家裡，${K.map(p => p.name).join('和')}搭馬車來看${h.name}`); } } }
// 醫生、家人走進來那 5 秒時間停住（不然外面一下就天黑）；點一下跳過
function cbSickScn(who){ if (V.look) { V.look = null; cam.snap = 1; } CBS = { k:'sick', who, c:0, t0:performance.now(), lt:performance.now(), dur:5600, end(){} }; }
// 腳治不好那句：等他躺好、醫生看過才說（在分部＝醫生走出去以後；在村裡＝躺進診所以後）。h.lameSay＝還沒說（1 腳治不好、2 一般重傷：躺在床上說的話）
function lameTick(){ const h = S && H(); if (!h || !h.lameSay || offline) return; if (h.act === 'dying' || h.hw) return; if (h.act !== 'bed') { if (!(h.bedDays > 0)) delete h.lameSay; return; }
  if (bsHold() /* §D4-2d 你先說，他才說 */ || CBS || S.q || (S.bq && S.bq.open) || uiBusy() || popBusy() || hourOf() < 6.5 || hourOf() >= 22) return; if (h.capBed ? !h.capDoc : !(V.inside === 'clinic' || h.bedHome && V.inside)) return;
  const k = h.lameSay; delete h.lameSay; say(k === 2 ? L('hurtHeavy') : '醫生說我的腳…以後都好不了了'); }
setInterval(() => { try { lameTick(); } catch (e) { console.error(e); } }, 700);
function cbKin(h){ const L = []; const p = h.married && h.partner != null && npc(h.partner); if (p && p.alive && !p.gone) L.push(p); if (h.child && kidHere(h)) L.push(kidP(h.child)); return L.length ? L : null; }
{ const i0 = injure; injure = function(){ const h = H(); if (h) h.capFam = 0; return i0.apply(this, arguments); }; }
// 樓上房間：他躺著、你坐在床邊；醫生來、家人來都從右邊的門走進來
function cbSick(h, now){ rmBack('cap'); RM('bed_house', 4, 48); RM('rug', 44, 51); pR(44, 9, 14, 12, AK_OL); pR(46, 11, 10, 7, '#de4646'); pR(48, 18, 6, 2, '#de4646'); pR(50, 12, 2, 5, '#ffec96'); pR(48, 14, 6, 1, '#ffec96');
  rLie(h, 17, now, 'blk_house'); const A = CBS && CBS.k === 'sick' ? CBS : null; if (A) cbDraw(now); const t = A ? A.c : 0, out = t < 1200 ? 1 - t / 1200 : t > 4400 ? (t - 4400) / 1200 : 0;
  if (cbMe() && !S.agOut) drawSprite(ctx, bossP(), 40, 48, false, now, { moving:false, left:true, noEmo:true });
  if (A && A.who === 'doc') RM('doctor', 50 + 50 * out, 49 - (out > 0 ? Math.floor(now / 140) % 2 : 0));
  else if (A) (cbKin(h) || []).forEach((p, i) => drawSprite(ctx, p, 58 + i * 16 + 50 * out, 48, false, now, { moving:out > 0, left:t < 4400, noEmo:true, expr:'happy' }));
  rmDimK(A || (rNight() && !isNightNow()) ? 'cap' : 'capZ', now);   // 有人來看他、或還沒到睡覺時間（21:00）時燈開著
  if (A) { if (A.who !== 'doc' && t > 1500 && t < 4400) pBubble(22, 6, now, 'heart'); }
  else if (isNightNow()) rZ(24, 12, now); }
const isNightNow = () => { const h = hourOf() % 24; return h >= 21 || h < 6; };

// ================= 想家：在外面超過兩晚（委託沒做完）=================
{ const d0 = dayEnd; dayEnd = function(){ const h = H(); try { if (h && h.capMiss && (offline || !cbOpen())) h.capMiss = 0; if (h && offline && capBedOn(h) && !h.capDoc) { h.capDoc = dk() + 1; ev('', bedN(h), `王都的醫生走進分部，幫${h.name}看了${bedW(h) === 'hurt' ? '傷' : '病'}`); }   /* §I2-5c：離線時醫生也先來，家人後來 */ if (h && offline && capBedOn(h) && !h.capFam && cbKin(h)) { h.capFam = dk(); adj('mood', 10); ev('good', '探望', `${cbKin(h).map(p => p.name).join('和')}搭馬車到王都分部看${h.name}`); } if (h && !offline && cbOpen()) { if (cbFar(h) && (h.capN || 0) > 2 && !capBedOn(h)) { h.capMiss = 1; adj('mood', -5); whyAdd('homesick', 10); if (chance(.5)) say(pickS(['有點想家了……', '這件做完，我們就回村好不好'])); } else h.capMiss = 0; } } catch (e) { console.error(e); } return d0.apply(this, arguments); }; }
WHYK.homesick = { ic:'村子', do:'cheer', t:'想家' };
{ const c0 = chipsOf; chipsOf = function(h){ const c = c0.apply(this, arguments); if (h && h.capMiss && cbFar(h)) c.unshift(['o', '想家']); return c; }; }

// ================= 換下一代：新勇者第一次住進來，你帶他看小房間 =================
setInterval(() => { try { const h = S && !offline && H(); if (!h || !cbAt(h) || h.capTour || !S.cb || hourOf() < 12 || hourOf() > 22 || S.q || S.bq || V.look || ROADV || CBS || popBusy() || uiBusy() || S.agOut) return; h.capTour = 1; if ((S.gen || 1) === (S.cb.gen || S.gen || 1)) { S.cb.gen = S.cb.gen || S.gen || 1; return; } S.cb.gen = S.gen; cbSickScn('tour'); sys(`你帶${h.name}上樓，看了分部的小房間`); setTimeout(() => { try { if (H() === h) say(pickS(['這間房間是給我的嗎？', '窗戶外面就是王都耶'])); } catch (e) {} }, 1500); } catch (e) {} }, 700);
{ const r0 = cbRoom; cbRoom = function(h, now, sl, mood){ if (CBS && CBS.k === 'sick') cbDraw(now); if (CBS && CBS.who === 'tour') { const T = CBS.c; r0(h, now, 0, 2); drawSprite(ctx, bossP(), 66 + (T < 1000 ? 30 * (1 - T / 1000) : 0), 48, false, now, { moving:T < 1000, left:true, noEmo:true }); return; } return r0.apply(this, arguments); }; }
