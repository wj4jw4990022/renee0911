// §I4-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lifev.js：人生大事和道別真的演一段（開發者 12/15「補動畫繼續」→ 草圖「可以」，婚禮選甲：教堂＋喜酒兩段都演；自己畫的東西外框兩格）
//   規格樹 F5-演、玩法樹索引「人生大事和道別」：
//   告白（成功／被拒）、祭典邂逅、求婚（答應／婉拒）、婚禮（教堂）、喜酒（當晚酒館）、孩子出生（診所）、離開／被挖走（村口）、退休道別（事務所前）、熟識的村民過世（墓園）
//   事情發生時鏡頭移過去演 10～20 秒，演的時候時鐘停住；問你問題、開選單、大事頁時一樣停住；數值、機率、結局一概不改
//   你不在（離線補算）不演；他不在村子（出門、住院、出遠門）先記著，回來再演（過太久就不演了）
'use strict';
let LFE = null, LFE_LT = 0, LFE_END = null;
const LFE_TTL = { confess:2, meet:999, propose:2, born:2, wed:99, feast:4, grave:0 };
const LFE_OUT = '#3f2631';   // 自己畫的小東西：外框一律兩格粗
const LFE_V = [0, 1, 2, 3, 4, 5].map(i => ({ seed:'lv-v' + i, name:'', sex:i % 2 ? 'f' : 'm', age:[52, 34, 24, 61, 40, 29][i], _cloth:['#7a5a3a', '#b05a5a', '#4a7a5a', '#6a5a8a', '#8a6a3a', '#3a6a8a'][i] }));
const LFE_PRIEST = { seed:'lv-priest', name:'', sex:'f', age:48, _cloth:'#e8e0d0' };
const lfeBusy = () => (typeof TRIP !== 'undefined' && TRIP) || (typeof VRAID !== 'undefined' && VRAID) || (typeof TS !== 'undefined' && TS) || (typeof SCN !== 'undefined' && SCN) || (typeof CH !== 'undefined' && CH) || (typeof EPC !== 'undefined' && EPC) || (typeof MEET !== 'undefined' && MEET.q && !MEET.done) || !!(typeof vlkOn === 'function' && S && vlkOn(H()));   // 村子裡別的演出、你在看別處時先不演
const lfeCanShow = (h, end) => !offline && !!h && heroMapRaw(h) === 'vil' && !heroHidden(h) && !lfeBusy() && !['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act) && VD.gate != null && V.x != null
  && (end || (!V.inside && !V.st && !V.pk && !h.fighting && !h.leg && !h.dlv && !(typeof sleeping === 'function' && sleeping()) && !(typeof tourRound === 'function' && S.tourShow && tourRound() >= 0)));   // 他在屋裡（洗澡、吃飯）、打鬥、比武大會、睡覺時先排著；離開、退休是最後一幕，在屋裡也演
const lfeRun = end => !document.getElementById('opCv') /* v23.13：重新整理後還停在「點一下開始」，不在底下演掉 */ && !uiHold() && !$('thea') /* §故-2-3-演：整頁劇情、坑洞開著時先等，不在底下演掉 */ && !S.q && !(S.bq && S.bq.open) && !$('evp').classList.contains('on') && !$('mission').classList.contains('on') && !(typeof DR !== 'undefined' && DR) && (end || !S.paused && !uiOpen()) /* 選單、待辦、紀錄開著：等你關掉再演，不在後面演完 */;
const LFE_TAGS = ['戀愛', '失戀', '邂逅', '求婚', '婚禮', '喜事'];
const lfeInVil = h => !offline && !!h && heroMapRaw(h) === 'vil' && !heroHidden(h) && !['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act);
const lfeAdd = (k, o = {}) => { if (offline || !S) return; S.lfeQ = S.lfeQ || []; S.lfeQ.push(Object.assign({ k, at:dk() }, o)); };
// 排著、現在就該演的（廣場晚會要等晚上、他身體好了才演，還沒到時不擋別的事）
const lfeDue = () => !!S && (S.lfeQ || []).some(x => (x.k !== 'meet' && !(x.hr > 24) /* 大事四段現在還不能演的（feel4.js 記 99） */) || (x.k === 'meet' && hourOf() >= x.hr - .5 && hourOf() < 23.5 && !meetLate(x, H())));
const meetLate = (x, h) => { const n = npc(x.id); return h.hw || h.bedDays > 0 || famGrief(h) || (n && (n.sick || 0) > dk()) || (S.lz && S.lz.day === dk() && S.lz.with && !S.lz.done); };   // 他受傷、家裡剛出事、對方生病、他正陪著你：改天晚上
const lfeNpcByText = (t, f, st) => S.npcs.find(n => n.alive && (st ? t.startsWith(f(n)) : t.includes(f(n))));

// ---------- 什麼時候演：照遊戲原本寫進訊息的那一行（ev）來接，不動原本的算法 ----------
{ const l0 = lifeEv; lifeEv = function(kind, tag, text){ try { if (!offline && S && H()) { const h = H();
  if (tag === '求婚' && kind === 'warn' && h.partner != null) lfeAdd('propose', { id:h.partner, yes:0 });
  else if (tag === '婚禮' && h.partner != null) lfeAdd('feast', { id:h.partner, hr:18 });   // v23.13：求婚、教堂先演完（sim.js wedDo），才寫這一行；晚上再喝喜酒
  else if (tag === '喜事' && h.child) lfeAdd('born', { id:h.partner, n:h.child.name });
}   if (LFE_TAGS.includes(tag) && typeof EPQ !== 'undefined') for (let i = EPQ.length - 1; i >= 0; i--) if (EPQ[i].tag === tag) EPQ.splice(i, 1);   // 這幾件改成演一段：不要再讓對方先在街上走過來打招呼
} catch (e) { console.error(e); } return l0.apply(this, arguments); }; }
// 熟識的村民（交情 50 以上，會出大事頁的那種）過世：先在墓園演一段，大事頁等演完才出（他在屋裡、睡覺就等他出來，這週內；他離開村子就不等，大事頁照出）
{ const n0 = npcDies; npcDies = function(n, why){ const h = H(), go = !!n && n.alive && (n.aff >= 50 || famParent(h, n.id)) /* §B7 爸媽照要好的人演 */ && !offline && lfeInVil(h);
  const r = n0.apply(this, arguments); if (go && !n.alive) { S.lfeQ = (S.lfeQ || []).filter(x => x.k !== 'grave'); S.lfeQ.unshift({ k:'grave', at:dk(), id:n.id, n:n.name }); } return r; }; }
{ const b0 = bigTick; bigTick = function(){ if (LFE || (S && S.lfeQ && S.lfeQ.some(x => x.k === 'grave' && x.at === dk()) && lfeInVil(H()))) return; return b0.apply(this, arguments); }; }
// 離開、退休：結局畫面出來之前先演他走（他當時在村子裡才演）
{ const d0 = die; die = function(why, kind){ const h = H(); if ((kind === 'left' || kind === 'retired') && !h.lfeEnd && lfeCanShow(h, 1)) LFE_END = { kind, why:String(why || ''), x:V.inside && VD[V.inside] != null ? VD[V.inside] : V.x }; return d0.apply(this, arguments); }; }
{ const o0 = openEnd; openEnd = function(){ const h = H();
  if (LFE && LFE.end) return;   // 還在演，演完會自己叫
  if (typeof DR !== 'undefined' && DR) return o0.apply(this, arguments);   // 劇場還在演（例如剛答應退休）：原本的會等演完再叫一次
  if (LFE_END && h && h.act === LFE_END.kind && !h.lfeEnd && !offline && !(typeof DR !== 'undefined' && DR)) { const E = LFE_END; LFE_END = null; h.lfeEnd = 1; lfeStart({ k:E.kind === 'left' ? (svIs(h) ? 'sever' /* §J2-6 付了遣散費：在事務所門口道別 */ : 'leave') : 'retire', why:E.why, x0:E.x }, 1); return; }
  LFE_END = null; return o0.apply(this, arguments); }; }

// ---------- 排隊、開演、收尾 ----------
// §F5-演 ② 廣場晚會：演完才寫、才加交情、才說感想
function meetDone(id){ const h = H(), v = npc(id); if (!h || !v || !v.alive) return; affAdd2(v, 20); ev('good', '邂逅', `${h.name}在祭典上和${v.title}${v.name}聊到很晚`); say(pickS([`${v.name}……好像跟我很合得來`, `今天的祭典，我一直跟${v.name}在一起`])); }
const affAdd2 = (v, n) => { v.aff = clamp(v.aff + n, 0, 100); };
// §F5-演 ① 告白（v23.14，細跑第 12 條，方絢 12/23 選「演完才寫結果，選單先收起來」）：成不成決定的當下就抽好（S.cf），演完（跳過、過期、離線也算）才寫訊息、算心情、說那句
function cfDone(){ const c = S && S.cf; if (!c) return; S.cf = null; const h = H(), n = npc(c.id); if (!h || c.hid !== h.gen || ['dead', 'retired', 'left', 'dying'].includes(h.act) || !n || !n.alive || (h.partner != null && h.partner !== n.id)) return;
  if (c.yes) { h.partner = n.id; h.together = S.day; wishHook('partner'); adj('mood', 25); adj('stress', -10); whyDrop('reject'); whyAdd('love', 35); remember('love', { n:n.name }); ev('good', '戀愛', `${h.name}和${n.title}${n.name}在一起了`); logLife(`和${n.name}在一起`); say('成功了！！' + n.name + '答應了！'); if (c.i === 0) keep('love', 1); }
  else { adj('mood', -20); whyAdd('reject', 20, '告白'); affAdd(n.id, -15); ev('warn', '失戀', `${n.name}拒絕了${h.name}的告白`); say('……被拒絕了。今晚讓我一個人靜一靜'); } }
const cfWait = () => !!S && !!S.cf && ((LFE && LFE.k === 'confess') || (S.lfeQ || []).some(x => x.k === 'confess'));
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, r = e0.apply(this, arguments); if (L && S) { if (L.k === 'meet') meetDone(L.it.id); if (L.k === 'confess') cfDone(); if (['meet', 'confess'].includes(L.k) && !offline) { save(); renderAll(); } } return r; }; }
function lfeOk(it, h){ if (dk() > it.at + (it.k === 'propose' && it.yes ? 99 : LFE_TTL[it.k] ?? 2)) return false; const n = it.id != null ? npc(it.id) : null;
  if (it.k === 'meet') return !!n && n.alive && !(n.mate && n.mate !== h.id) && it.hid === h.gen && (h.partner == null || h.partner === it.id);   // 對方過世、離開，或他已經跟別人在一起：不演也不寫
  if (['confess', 'propose'].includes(it.k)) return !!n && n.alive;
  if (it.k === 'wed' || it.k === 'feast') return !!n && n.alive && !!h.married && h.partner === it.id;
  if (it.k === 'born') return !!h.child; if (it.k === 'grave') return !!n && !n.alive && lfeInVil(h); return true; }
function lfePend(){ if (!S || LFE) return; const h = H(); if (!h) return;
  if (S.lfeA) { S.lfeA = 0; if (!heroHidden(h)) h.alpha = 1; }   // 演到一半重新整理：讓他出來
  if (!S.lfeQ || !S.lfeQ.length) return; S.lfeQ = S.lfeQ.filter(x => lfeOk(x, h)); if (!S.lfeQ.length) return;
  if (!lfeCanShow(h) || !lfeRun() || isAsleep() || bagFxOn() /* §E1-2-1：頭上正在跳進倉庫的東西，跳完再演 */) return; const hr = hourOf();
  const it = S.lfeQ.find((x, i) => !(x.k === 'meet' && meetLate(x, h)) && !(x.hr && !(hr >= x.hr && hr < 23.5)) && !S.lfeQ.slice(0, i).some(y => y.id === x.id && ['propose', 'wed'].includes(y.k)));   // 喜酒等到晚上；同一對的求婚、婚禮照順序
  if (it) lfeStart(it, 0); }
let LFE_CU = 0;   // 離線回來、正要補算：這時收掉的演出
function lfeStart(it, end){ if (LFE) lfeEnd(1); if (it.k === 'confess') { closeSheet(); if (typeof closeHMenu === 'function') closeHMenu(); $('alerts').classList.remove('open'); $('bell').classList.remove('open'); if ($('app').classList.contains('chatx')) $('chX').click(); }   /* 選單、待辦、紀錄先收起來 */ const h = H(), D = LFED[it.k]; if (!D) return; const X = D.x(it), t = D.t || 0;
  LFE = { it, k:it.k, end, c:0, X, t, Y:V_WALK + VOFF[t], a0:h.alpha, lines:typeof trGrab === 'function' ? trGrab() : [], lnWk:dk(), hide:new Map(), ids:[], crowd:[] };
  LFE.P = it.id != null ? npc(it.id) : null; LFE.ids = (D.ids ? D.ids(it) : []).filter(x => x != null); if (LFE.P) LFE.ids.push(LFE.P.id);
  if (D.crowd) { const ex = new Set(LFE.ids); LFE.crowd = S.npcs.filter(n => n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && !ex.has(n.id) && !((n.sick || 0) > dk())).sort((a, b) => b.aff - a.aff).slice(0, D.crowd); LFE.ids.push(...LFE.crowd.map(n => n.id)); }
  h.alpha = 0; S.lfeA = 1; if (D.start) D.start(LFE, h); }
function lfeEnd(skip){ const L = LFE, h = H(); if (!L) return; LFE = null; S.lfeA = 0;
  if (['leave', 'retire', 'sever'].includes(L.k) && L.end) lfePayGo(L);   // 跳過：錢照付
  L.hide.forEach((x, id) => { const p = vilPos.get(id); if (p) p.x = x; });
  if (S.lfeQ) S.lfeQ = S.lfeQ.filter(x => x !== L.it);
  if (h) { h.alpha = L.end ? 0 : (heroHidden(h) ? L.a0 : 1); if (!L.end) { if (typeof trReset === 'function') trReset(Math.round(L.endX != null ? L.endX : L.X)); V.t = L.endT != null ? L.endT : L.t; V.lfeHome = L.home ? dk() : null; } }   /* §K0-1-1 v23.09（試跑 12/22：小皮的事演完，演之前排著的 5 句一口氣冒出來；方絢「可以」）：演完不補講，那些話訊息列裡已經有了 */   /* v22.47（試跑 v22.46）：晚上收起來的話，演完已經隔天就不再冒（原本隔天早上整串重冒一次） */   // 站回演的那一層
  if (!L.end && !offline) { cam.snap = 1; scnFade(); }
  if (L.end) openEnd(); }
// v23.13（方絢 12/23，細跑 12/22 第 4 件）：演完前 0.35 秒慢慢變暗，暗了才換回平常的鏡頭、旁邊的人收起來，再慢慢亮。原本是一格全黑再亮，看起來像突然切掉
const LFE_OUTMS = 350;
function scnDark(k){ if (offline) return; let d = $('scnFade'); if (!d) { scnFade(); d = $('scnFade'); } d.style.transition = 'none'; d.style.opacity = String(Math.max(0, Math.min(1, k))); }
function lfeTick(){ const now = performance.now(), dt = Math.min(.1, (now - (LFE_LT || now)) / 1000); LFE_LT = now; const L = LFE; if (!L || !S) return;
  const h = H(); if (!h || offline) { lfeEnd(1); return; }
  if (!L.end && !(L.k === 'f9news' && h.act === 'bed') /* §I4-10：報紙是送給你的，他躺著也演 */ && !(L.k === 'elder' && !L.it.here && h.act === 'bed') /* §J4-6：他住院時，你和前代兩個人照樣喝茶 */ && ['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act)) { lfeEnd(1); return; }
  const D0 = LFED[L.k].dur(L); if (!lfeRun(L.end)) { if (!L.end && D0 - L.c < LFE_OUTMS) scnDark(0); return; } L.c += dt * 1000; const left = D0 - L.c; if (!L.end && left < LFE_OUTMS) scnDark(1 - Math.max(0, left) / LFE_OUTMS); if (left <= 0) lfeEnd(); }
setInterval(() => { try { if (S && S.cf && !offline && !cfWait()) cfDone(); lfePend(); } catch (e) { console.error(e); } }, 500);
{ const hook = () => { if (typeof slowMul !== 'function' || slowMul.lv) return false; if (typeof rdTick === 'function' && !slowMul.raid) return false;
    const s0 = slowMul; slowMul = function(){ const r = s0(); try { lfeTick(); if (LFE) return 0; } catch (e) { console.error(e); } return r; };
    slowMul.tf = s0.tf; slowMul.tf2 = s0.tf2; slowMul.trip = s0.trip; slowMul.raid = s0.raid; slowMul.lv = 1; return true; };
  let cuOn = false; const cu = () => { if (cuOn || typeof catchUp !== 'function') return cuOn; const c0 = catchUp;   // 只包一次（別的檔之後再包也不會把這層弄掉）
    catchUp = function(base){ try { if (typeof tfWillCatch === 'function' ? tfWillCatch(base) : (tNow() - (base ?? S.lastSave ?? tNow())) / 60000 >= OFF_MIN_PER_DAY / WK) { const wq = (S.lfeQ || []).filter(x => x.k === 'wed' || (x.k === 'propose' && x.yes) || x.k === 'meet' /* 等你回來那天晚上再演 */); if (LFE) { LFE_CU = 1; try { lfeEnd(1); } finally { LFE_CU = 0; } } S.lfeQ = wq.filter(x => !(x.k === 'meet' && !(S.lfeQ || []).includes(x))); cfDone(); /* v23.13：求婚、教堂不會因為你離線就不見，回來再演 */ } } catch (e) { console.error(e); } return c0.apply(this, arguments); };   // 跟 main.js 一樣算：真的要補算才收
    catchUp.raid = c0.raid; catchUp.trip = c0.trip; return (cuOn = true); };
  let a = hook(), b = cu(); if (!a || !b) { const iv = setInterval(() => { a = a || hook(); b = b || cu(); if (a && b) clearInterval(iv); }, 200); } }

// ---------- 鏡頭、左上那格 ----------
{ const w0 = worldCam; worldCam = function(h, hm, now){ const L = LFE; if (!L || h !== H() || V.pan != null) return w0(h, hm, now);
  CAMLOCK = true; V.cx = null; return [L.X, L.Y - 6, Math.max(360 / 160, SH / (VH - VTOP)) * 1.35]; }; }   // 比平常近一點，看得到表情
{ const c0 = pipCtx; pipCtx = function(h){ if (LFE && h === H()) return null; return c0(h); }; }
{ const l0 = legTxt; legTxt = function(h){ const L = LFE; if (L && h === H()) { const D = LFED[L.k]; return typeof D.leg === 'function' ? D.leg(L) : D.leg; } return l0(h); }; }

// ---------- 畫的小工具 ----------
// 一組方塊（[dx, dy, w, h, 顏色]）：先整組描兩格粗的外框，再填色
function lfeArt(x, y, R){ x = Math.round(x); y = Math.round(y); R.forEach(([a, d, w, hh]) => pR2(x + a - 2, y + d - 2, w + 4, hh + 4, LFE_OUT)); R.forEach(([a, d, w, hh, c]) => pR2(x + a, y + d, w, hh, c)); }
const lfeHeart = (x, y) => lfeArt(x, y, [[0, 0, 2, 2, '#e84570'], [3, 0, 2, 2, '#e84570'], [0, 1, 5, 2, '#e84570'], [1, 3, 3, 1, '#e84570'], [2, 4, 1, 1, '#e84570'], [1, 0, 1, 1, '#ffb0c8']]);
function lfeHearts(x, y, el, now, n = 3){ for (let i = 0; i < n; i++) { const k = ((el / 1600) + i / n) % 1; ctx.save(); ctx.globalAlpha *= k < .8 ? 1 : (1 - k) * 5; lfeHeart(x - 3 + Math.sin(now / 300 + i * 2) * 4 + (i - 1) * 6, y - k * 18); ctx.restore(); } }
function lfeRing(x, y, now){ akHalf(tfArt('ringbox'), x + 1, y + 5);   /* §美-1 v23.09（第 21 條）：畫法不變，縮成一半拿在手上，不蓋住臉 */   // 打開的戒指盒（v22.43 重畫：盒蓋打開、深紅絨布上插一枚有寶石的金戒指，外框兩格；開發者 12/16「新圖可以」）
  if (Math.floor(now / 220) % 3 === 0) { lfeArt(x + 7, y - 9, [[0, 0, 1, 1, '#fff6a0']]); lfeArt(x - 6, y - 8, [[0, 0, 1, 1, '#fff6a0']]); } }
function lfeLanterns(x0, x1, y, now){ ctx.fillStyle = LFE_OUT; for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0); pR2(x, Math.round(y + 10 * t * (1 - t) * 2), 1, 2, LFE_OUT); }   // 繩子兩格粗
  for (let x = x0 + 8; x < x1 - 4; x += 16) { const t = (x - x0) / (x1 - x0), yy = Math.round(y + 10 * t * (1 - t) * 2) + 1, c = ['#e84537', '#f2c14e', '#ff9a4a'][Math.round(x / 16) % 3], sw = Math.round(Math.sin(now / 500 + x) * .6);
    lfeArt(x + sw, yy, [[0, 0, 3, 5, c], [1, 1, 1, 3, '#fff0b0']]); } }
function lfePetals(x0, x1, y0, y1, now){ for (let i = 0; i < 9; i++) { const x = x0 + ((i * 41 + now / 45) % (x1 - x0)), y = y0 + ((i * 59 + now / 28) % (y1 - y0)); lfeArt(x, y, [[0, 0, 2, 1, i % 3 ? '#f7a8c0' : '#ffffff']]); } }
function lfeTable(x, y, w, up, now){ lfeArt(x, y - 9, [[0, 0, w, 2, '#a87a48'], [2, 2, 2, 7, '#7a5a32'], [w - 4, 2, 2, 7, '#7a5a32']]);
  for (let k = 5; k < w - 4; k += 12) { const j = up ? Math.round(Math.sin(now / 150 + k) * 1) - 3 : 0; lfeArt(x + k, y - 14 + j, [[0, 0, 3, 4, '#f2c14e'], [0, 0, 3, 1, '#ffffff']]); } }
const lfeMug = (x, y, now) => lfeArt(x, y + Math.round(Math.sin(now / 160)), [[0, 0, 3, 4, '#f2c14e'], [0, 0, 3, 1, '#ffffff'], [3, 1, 1, 2, '#c09030']]);
const lfeFlowers = (x, y) => lfeArt(x, y, [[1, -6, 1, 6, '#4a8a3a'], [4, -6, 1, 6, '#4a8a3a'], [7, -6, 1, 6, '#4a8a3a'], [0, -8, 3, 2, '#e84570'], [3, -9, 3, 2, '#f2c14e'], [6, -8, 3, 2, '#ffffff']]);
const lfeSword = (x, y) => lfeArt(x, y, [[0, -14, 2, 10, '#d8dde8'], [-2, -4, 6, 2, '#8a6a30'], [0, -2, 2, 3, '#5a3a20']]);
const lfeBag = (x, y) => lfeArt(x, y, [[0, -8, 7, 6, '#8a5a30'], [2, -10, 3, 1, '#5a3a20'], [0, -6, 7, 1, '#5a3a20']]);
const lfeStone = (x, y) => lfeArt(x, y, [[-4, -12, 8, 12, '#a8a8b0'], [-3, -13, 6, 1, '#a8a8b0'], [-1, -10, 2, 6, '#8a8a92'], [-3, -8, 6, 2, '#8a8a92'], [-7, -1, 14, 1, '#7a5a3a']]);
function lfeFlag(x, y, now){ const w = Math.floor(now / 300) % 2; lfeArt(x, y, [[0, -30, 1, 16, '#5a3a20'], [1, -30, 8, 5 + w, '#c0c8e0'], [3, -29, 2, 2, '#6a7ab0']]); }
// 人：o 可以是村民、他、你；左右、走路、表情
const lfeSp = (o, x, y, now, opt = {}) => drawSprite(ctx, o, Math.round(x), Math.round(y), !!opt.lying, now, Object.assign({ moving:false, left:false, noEmo:true }, opt));
const lfeGen = i => LFE_V[i % LFE_V.length];
const lfeWho = (L, i) => L.crowd[i] || lfeGen(i + 1);
const lfeSay = (x, y, t) => pxSay(Math.round(x), Math.round(y), t);
// el 在 [a, b) 之間；走路：從 x0 走到 x1（a～b 毫秒）
const lfeIn = (el, a, b) => el >= a && el < b;
const lfeW = (el, a, b, x0, x1) => { const k = Math.max(0, Math.min(1, (el - a) / (b - a))); return { x:x0 + (x1 - x0) * k, mv:el >= a && el < b }; };
const lfeFade = (el, a, b) => Math.max(0, Math.min(1, (el - a) / (b - a)));
const lfeMe = () => LFE && (LFE.k === 'first' || LFE.k === 'f9year' /* 過年煙火你一定在廣場；早上六點，左上小卡原本還寫你在睡覺 */) ? bossP() /* v23.13：簽新人那天你一定在門口接他（談案子談到一半也先回來） */ : ((typeof S.agOut !== 'undefined' && S.agOut) || (typeof ME !== 'undefined' && ME.bed)) ? null : bossP();   // 你出門或在後面房間睡了就不在現場（v22.07）

// 道別時把錢袋交給他（v23.14，細跑第 16 條）：a 起拿出來 → 0.9 秒後遞過去 → 他收下、左上的錢慢慢往下數；沒欠他錢、你不在現場就沒有這一段（你不在的，選好下一位時才付）
const lfePayMs = L => L.pay > 0 ? (L.k === 'leave' ? 5700 : 4200) : 0;   // 離開那段多出來的是他走到你面前的時間
function lfePayGo(L){ if (!L || L.paid || !(L.pay > 0)) return; L.paid = 1; payQuit(null, `交給${H().name}了`); }
function lfePay(L, el, a, x0, x1, Y, tx = 0){ if (el < a || el > a + 4200) return; const q = el - a, k = flIO(flK(q, 900, 1700)), up = flBack(flK(q, 0, 260)), out = lfeFade(q, 3400, 3900), in_ = lfeFade(q, 1900, 2200); if (q >= 1500) lfePayGo(L);
  ctx.save(); ctx.globalAlpha = 1 - in_; if (in_ < 1) dlyPurse(x0 + (x1 - x0) * k - 3, Y - 3 - 3 * up - Math.sin(k * Math.PI) * 5 + in_ * 3); ctx.globalAlpha = 1 - out; if (q > 1700 && q < 2900) for (let i = 0; i < 3; i++) flTwk(x1 - 6 + i * 6, Y - 10 - (i % 2) * 5, (q - 1700 - i * 150) / 700);
  fxText(`還沒發的薪酬 ${fmt(L.pay)} 金`, (x0 + x1) / 2 + tx, Y - 46 - Math.min(4, q / 200), '#ffd860', fz(8)); ctx.restore(); }

// ---------- 十段 ----------
const LFED = {
  // ① 告白：池塘邊。成功：一起走回去；被拒：對方走開，他一個人蹲在池邊
  confess:{ x:() => VD.pond, dur:L => L.it.yes ? 15600 : 17000, leg:'在池塘邊告白', start:(L) => { L.endX = L.X + (L.it.yes ? 40 : -6); },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, w = lfeW(el, 0, 2600, X - 84, X - 6), yes = L.it.yes;
      if (yes && el >= 11600) { const k = lfeW(el, 11600, 15600, 0, 46); ctx.save(); ctx.globalAlpha = 1 - lfeFade(el, 14600, 15600); lfeSp(h, X - 6 + k.x, Y, now, { moving:true, expr:'happy' }); lfeSp(P, X + 6 + k.x, Y, now, { moving:true, expr:'happy' }); lfeHearts(X + k.x, Y - 28, el, now, 2); ctx.restore(); return; }
      let px = X + 12, pl = true, pa = 1; if (!yes && el >= 11000) { const k = lfeW(el, 11000, 14000, X + 12, X + 70); px = k.x; pl = false; pa = 1 - lfeFade(el, 12500, 14000); }
      ctx.save(); ctx.globalAlpha = Math.min(pa, lfeFade(el, 0, 500)); lfeSp(P, px, Y, now, { left:pl, moving:!yes && el >= 11000 && el < 14000, expr:yes && el >= 8600 ? 'happy' : !yes && el >= 8600 ? 'sad' : 'blush' }); ctx.restore();
      const sad = !yes && el >= 11000; lfeSp(h, w.x, Y, now, { moving:w.mv, crouch:!yes && el >= 14000, expr:yes && el >= 8600 ? 'happy' : sad ? 'sad' : 'nervous' });
      if (lfeIn(el, 2600, 7600)) { emoAt('緊張', X - 6, Y - 24, now); emoAt('害羞', X + 12, Y - 24, now); }
      if (lfeIn(el, 4600, 7600)) lfeSay(X + 2, Y - 44, '我……一直很喜歡你');
      if (lfeIn(el, 7600, 8600)) emoAt('驚訝', X + 12, Y - 24, now);
      if (yes && lfeIn(el, 8600, 11600)) { lfeSay(X + 12, Y - 46, '……我也是'); lfeHearts(X + 3, Y - 26, el, now); }
      if (!yes && lfeIn(el, 8600, 11000)) lfeSay(X + 12, Y - 44, '對不起……');
      if (sad) { emoAt('難過', X - 6, Y - (el >= 14000 ? 20 : 24), now); if (el >= 14000) lfeSay(X - 6, Y - 44, '……'); } } },
  // ② 祭典邂逅：舞台前掛燈籠，聊到很晚
  meet:{ x:() => VD.stage, dur:() => 11500, leg:'祭典上，在舞台前聊天', crowd:2, start:L => { L.endX = L.X - 6; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, w = lfeW(el, 0, 2600, X - 84, X - 6);
      lfeLanterns(X - 76, X + 76, Y - 50, now);
      lfeSp(lfeWho(L, 0), X - 46, Y, now, { left:false }); lfeSp(lfeWho(L, 1), X + 40, Y, now, { left:true, moving:Math.floor(now / 700) % 3 === 0 });
      ctx.save(); ctx.globalAlpha = lfeFade(el, 0, 500); lfeSp(P, X + 8, Y, now, { left:el >= 2000, expr:el >= 5000 ? 'happy' : 'normal' }); ctx.restore();
      lfeSp(h, w.x, Y, now, { moving:w.mv, expr:el >= 5000 ? 'happy' : 'normal' });
      if (lfeIn(el, 2600, 5000)) lfeSay(X - 6, Y - 44, '你也來看表演？');
      if (lfeIn(el, 5000, 7500)) { lfeSay(X + 8, Y - 44, '嗯！一起看吧'); emoAt('開心', X + 8, Y - 24, now); }
      if (el >= 7500) { emoAt(Math.floor(el / 1200) % 2 ? '開心' : '害羞', X - 6, Y - 24, now); emoAt(Math.floor(el / 1200) % 2 ? '害羞' : '開心', X + 8, Y - 24, now); lfeSay(X + 1, Y - 44, '（聊到很晚）'); } } },
  // ③ 求婚：池塘邊單膝跪下拿戒指。答應：愛心；婉拒：對方走開
  propose:{ x:() => VD.pond, dur:L => L.it.yes ? 13500 : 15500, leg:'在池塘邊求婚', start:L => { L.endX = L.X - 4; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, yes = L.it.yes, w = lfeW(el, 0, 2600, X - 84, X - 4), kneel = el >= 4000 && !(yes && el >= 10000);
      let px = X + 12, pl = true, pa = 1; if (!yes && el >= 11000) { const k = lfeW(el, 11000, 14000, X + 12, X + 70); px = k.x; pl = false; pa = 1 - lfeFade(el, 12500, 14000); }
      ctx.save(); ctx.globalAlpha = Math.min(pa, lfeFade(el, 0, 500)); lfeSp(P, px, Y, now, { left:pl, moving:!yes && el >= 11000 && el < 14000, expr:yes && el >= 8200 ? 'happy' : !yes && el >= 8200 ? 'sad' : 'normal' }); ctx.restore();
      lfeSp(h, w.x, Y, now, { moving:w.mv, crouch:kneel, expr:yes && el >= 8200 ? 'happy' : !yes && el >= 11000 ? 'sad' : 'nervous' });
      if (lfeIn(el, 2600, 4000)) emoAt('緊張', X - 4, Y - 24, now);
      if (el >= 4000 && (yes ? el < 10000 : el < 15500)) lfeRing(X + 3, Y - 7, now); else if (yes && el >= 10000) lfeRing(X + 8, Y - 7, now);
      if (lfeIn(el, 4000, 7000)) lfeSay(X - 4, Y - 44, '願意跟我結婚嗎？');
      if (lfeIn(el, 7000, 8200)) emoAt('驚訝', X + 12, Y - 24, now);
      if (yes && el >= 8200) { if (el < 11200) lfeSay(X + 12, Y - 44, '……我願意！'); lfeHearts(X + 4, Y - 26, el, now); if (el >= 11200) { emoAt('開心', X - 4, Y - 24, now); emoAt('開心', X + 12, Y - 24, now); } }
      if (!yes && lfeIn(el, 8200, 11000)) lfeSay(X + 12, Y - 44, '……我還沒準備好');
      if (!yes && el >= 11000) emoAt('難過', X - 4, Y - 20, now); } },
  // ④ 婚禮：教堂前，修女證婚，村民排兩邊，花瓣
  wed:{ x:() => VD.temple, t:VT.temple || 0, dur:() => 14500, leg:'在教堂舉行婚禮', crowd:5, ids:() => [lfePriestN() && lfePriestN().id], start:L => { L.endX = L.X; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, pr = lfePriestN() || LFE_PRIEST, me = lfeMe(), w = lfeW(el, 0, 3200, X - 70, X - 10), happy = el >= 9000;
      if (el >= 6000) lfePetals(X - 80, X + 80, Y - 70, Y + 4, now);
      lfeSp(pr, X + 14, Y - 2, now, { left:true });
      const L5 = [[-54, 0], [-44, 1], [32, 2], [43, 3], [54, 4]]; L5.forEach(([d, i]) => lfeSp(lfeWho(L, i), X + d, Y + 6, now, { left:d > 0, moving:happy && Math.floor(now / 400 + i) % 3 === 0, expr:happy ? 'happy' : 'normal' }));
      if (me) lfeSp(me, X - 34, Y + 6, now, { moving:happy && Math.floor(now / 500) % 4 === 0, expr:happy ? 'happy' : 'normal' });
      lfeSp(h, w.x, Y + 6, now, { moving:w.mv, expr:happy ? 'happy' : 'blush' }); lfeSp(P, w.x + 12, Y + 6, now, { moving:w.mv, expr:happy ? 'happy' : 'blush' });
      if (lfeIn(el, 3400, 6000)) lfeSay(X + 14, Y - 32, '今天，我們在這裡見證兩個人……');
      if (lfeIn(el, 6000, 9000)) lfeSay(X + 14, Y - 32, '我宣布，從今天起你們就是一家人了');
      if (happy) { lfeHearts(X - 4, Y - 20, el, now); if (me) emoAt('開心', X - 34, Y - 18, now); emoAt('開心', X + 43, Y - 18, now); }
      if (lfeIn(el, 11000, 14500)) lfeSay(X - 10, Y - 38, '謝謝大家！'); } },
  // ⑤ 喜酒：當晚酒館門口擺長桌，乾杯
  feast:{ x:() => VD.tavern + 10, dur:() => 12500, leg:'在酒館喝喜酒', crowd:4, ids:() => [lfeTao() && lfeTao().id], start:L => { L.endX = L.X; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, t = lfeTao(), w = lfeW(el, 0, 2600, X - 84, X - 6), up = lfeIn(el, 5000, 8000);
      lfeTable(X - 30, Y, 60, up, now);
      [[-34, 0], [-22, 1], [26, 2], [38, 3]].forEach(([d, i]) => lfeSp(lfeWho(L, i), X + d, Y, now, { left:d > 0, moving:el >= 7500 && Math.floor(now / 500 + i) % 3 === 0, expr:'happy' }));
      if (t) { const k = (now / 6000) % 1, tx = X + 52 - Math.abs(k * 2 - 1) * 90; lfeSp(t, tx, Y, now, { moving:true, left:k < .5 }); lfeMug(tx + (k < .5 ? -6 : 4), Y - 16, now); }
      lfeSp(h, w.x, Y, now, { moving:w.mv, expr:'happy' }); lfeSp(P, w.x + 12, Y, now, { moving:w.mv, expr:'happy', left:!w.mv });
      if (up) { lfeMug(X - 8, Y - 26, now); lfeMug(X + 6, Y - 26, now + 80); }
      if (lfeIn(el, 2600, 5000)) lfeSay(X + 30, Y - 44, '恭喜恭喜！');
      if (lfeIn(el, 5000, 7500)) lfeSay(X - 6, Y - 44, '乾杯！');
      if (el >= 7500) { emoAt('開心', X - 34, Y - 24, now); emoAt('開心', X + 38, Y - 24, now); lfeHearts(X, Y - 30, el, now, 2); if (el < 11000) lfeSay(X - 28, Y - 44, Math.floor(el / 1700) % 2 ? '再來一杯！' : '新人喝一個！'); } } },
  // ⑥ 孩子出生：抱著嬰兒從診所出來，你走過去
  born:{ x:() => VD.clinic, dur:() => 11000, leg:'孩子出生了', start:L => { L.endX = L.X - 4; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, me = lfeMe(), m = lfeW(el, 0, 3000, X - 84, X - 24);
      ctx.save(); ctx.globalAlpha = lfeFade(el, 0, 800); if (P && P.alive) lfeSp(P, X + 10, Y, now, { left:true, expr:'happy' }); lfeSp(h, X - 4, Y, now, { expr:'happy', left:true }); akPut(ctx, akBaby(), X - 6, Y + 1);   /* §美-1 v23.09（第 20 條）：寶寶有臉了，抱在胸口，露出勇者的臉 */
      ctx.restore();
      if (me) lfeSp(me, m.x, Y, now, { moving:m.mv, expr:el >= 6000 ? 'happy' : 'normal' });
      if (lfeIn(el, 3000, 6000)) { lfeSay(X - 2, Y - 44, '老闆！你看，是我的孩子'); emoAt('開心', X - 4, Y - 24, now); }
      if (lfeIn(el, 6000, 8500)) { lfeSay(X - 24, Y - 44, '恭喜！好可愛'); if (me) emoAt('開心', X - 24, Y - 24, now); }
      if (el >= 8500) { emoAt('戀愛', X - 4, Y - 24, now); fxText(`孩子：${L.it.n || ''}`, X - 4, Y - 46 - Math.min(4, (el - 8500) / 300), '#ffd860', fz(8)); } } },
  // ⑦ 離開／被挖走：村口。被挖角有對手的馬車
  leave:{ x:() => VD.gate - 30, dur:L => 9500 + lfePayMs(L), leg:'離開了村子', start:L => { L.coach = /挖/.test(L.it.why); L.pay = lfeMe() ? payQuitN() : 0; /* 你不在現場：沒得親手給，選好下一位時才付（sim.js payQuit） */ },
    draw(L, el0, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), g = VD.gate, P = lfePayMs(L), el = Math.max(0, el0 - P), w = P ? (el0 < P ? lfeW(el0, 0, 1600, X - 84, X - 28) : lfeW(el, 0, 3400, X - 28, L.coach ? g + 14 : g + 6)) : lfeW(el, 0, 4000, X - 70, L.coach ? g + 14 : g + 6), gone = L.coach ? lfeFade(el, 4000, 4800) : lfeFade(el, 4000, 6500);
      let cx = g + 30; if (L.coach && el >= 5000) cx += (el - 5000) / 1000 * 30;
      if (L.coach) { ctx.save(); ctx.globalAlpha = 1 - lfeFade(el, 7500, 9000); drawRideSpr(ctx, 'coach_0', Math.round(cx), Y + 1, false); lfeFlag(cx - 14, Y, now); ctx.restore(); }
      if (me) { lfeSp(me, X - 46, Y, now, { expr:el >= 3000 ? 'sad' : 'normal' }); if (el >= 3000) emoAt('難過', X - 46, Y - 24, now); }
      if (gone < 1) { const ox = L.coach ? 0 : (el >= 4000 ? (el - 4000) / 1000 * 22 : 0); ctx.save(); ctx.globalAlpha = 1 - gone; lfeSp(h, w.x + ox, Y, now, { moving:w.mv || (!L.coach && el >= 4000), left:!!P && el0 >= 1600 && el0 < P, expr:'down' }); lfeBag(w.x + ox - 8, Y); ctx.restore(); }
      if (P) lfePay(L, el0, 1800, X - 40, X - 31, Y, 26);   // 你把還沒發的薪酬裝在錢袋裡給他，他收下就走
      if (P ? lfeIn(el, 400, 3400) : lfeIn(el, 1500, 4500)) lfeSay(w.x, Y - 44, '（沒有回頭）');
      if (el >= 6500) lfeSay(X - 46, Y - 44, '……保重'); } },
  // ⑧ 退休道別：事務所門口把劍交給你，熟識的村民圍過來，你把還沒發的薪酬交給他
  retire:{ x:() => VD.office, dur:L => 13500 + lfePayMs(L), leg:'在事務所前道別', crowd:4, start:L => { L.pay = lfeMe() ? payQuitN() : 0; /* 你不在現場：沒得親手給，選好下一位時才付（sim.js payQuit） */ },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = lfeMe(), w = lfeW(el, 0, 2800, X - 84, X - 6), k = lfeFade(el, 6000, 7500), P = lfePayMs(L), e2 = el - P;
      if (me) lfeSp(me, X + 12, Y, now, { left:true, expr:el >= 6000 ? 'sad' : 'normal' });
      lfeSp(h, w.x, Y, now, { moving:w.mv, expr:e2 >= 10000 ? 'happy' : 'normal' });
      if (!P || el < 10000) lfeSword(w.x + 5 + k * 3, Y - 2 - Math.sin(k * Math.PI) * 4); else lfeSword(X + 18, Y - 2);   // 你把武器換到另一隻手，空出手拿錢袋
      const vk = lfeFade(el, 7000, 10000); [[-40, 0], [-52, 1], [40, 2], [52, 3]].forEach(([d, i]) => { ctx.save(); ctx.globalAlpha = vk; lfeSp(lfeWho(L, i), X + d + (d < 0 ? -1 : 1) * (1 - vk) * 40, Y, now, { moving:vk < 1, left:d > 0, expr:'sad' }); ctx.restore(); });
      if (lfeIn(el, 2800, 6000)) lfeSay(X - 6, Y - 44, '我的武器，留在事務所吧');
      if (vk >= 1 && e2 < 13500) { emoAt('難過', X - 40, Y - 24, now); emoAt('難過', X + 52, Y - 24, now); }
      if (P) lfePay(L, el, 10000, X + 6, X + 1, Y);
      if (lfeIn(e2, 10000, 13500)) { if (me) lfeSay(X + 12, Y - 44, '……辛苦了'); emoAt('開心', X - 6, Y - 24, now); } } },
  // ⑨ 熟識的村民過世：墓園，他蹲下放花，修女說「願你安息」
  grave:{ x:() => VD.grave + 10, t:VT.grave || 0, dur:() => 12000, leg:L => `在墓園送${L.it.n || ''}最後一程`, crowd:2, ids:() => [lfePriestN() && lfePriestN().id], start:L => { L.endX = L.X + 12; L.endT = L.t; L.home = 1; },   /* v22.57（開發者 12/17「從神殿回家的時候會瞬移」）：演完站在墓前（他蹲下放花的地方），再自己走下階梯回家；原本一演完就直接出現在家門口 */
    draw(L, el, now, h){ const X = L.X, Y = L.Y, pr = lfePriestN() || LFE_PRIEST, w = lfeW(el, 0, 3000, X + 90, X + 12), down = el >= 3000;
      lfeStone(X, Y); if (el >= 3600) lfeFlowers(X - 4, Y);
      lfeSp(pr, X - 20, Y, now, { left:false }); lfeSp(lfeWho(L, 0), X + 36, Y, now, { left:true, expr:'sad' }); lfeSp(lfeWho(L, 1), X + 48, Y, now, { left:true, expr:'sad' });
      lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, crouch:down && el < 10500, expr:'sad' });
      if (down) emoAt('難過', X + 12, Y - (el < 10500 ? 20 : 24), now);
      if (lfeIn(el, 6000, 9000)) lfeSay(X - 20, Y - 44, '願你安息');
      if (lfeIn(el, 9000, 12000)) lfeSay(X + 12, Y - 44, `${L.it.n || ''}……`); } },
};
// v22.57（開發者 12/17「從神殿回家的時候會瞬移」）：墓園那段演完，沒有別的事要做就自己走回家（走階梯、有走路動畫）；走到家門口、有別的事、或換週就不再拉他回家（V 不存檔）
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); if (V.lfeHome == null) return g;
    if (g || V.lfeHome !== dk() || h !== H()) { V.lfeHome = null; return g; }
    if (!V.st && (V.t || 0) === (VT.home || 0) && V.x != null && Math.abs(V.x - VD.home) < 4) { V.lfeHome = null; return g; }
    return ['home', 0]; }; }
// 左上經紀人那格：你在現場時寫你在哪
const LFE_ME = { wed:n => `在教堂參加${n}的婚禮`, born:n => `在診所看${n}的孩子`, retire:n => `在事務所門口送${n}`, leave:n => `在村口送${n}` };
{ const m0 = meText; meText = function(now){ const L = LFE; try { if (L && LFE_ME[L.k] && lfeMe() && !S.q) return LFE_ME[L.k](H().name); } catch (e) { console.error(e); } return m0.apply(this, arguments); }; }
const lfePriestN = () => S.npcs.find(n => n.role === 'priest' && n.alive && n.id !== H().partner);
const lfeTao = () => S.npcs.find(n => n.role === 'tavern' && n.alive && n.id !== H().partner);

// ---------- 畫：接在村子裡別的演出後面（夜色蓋好之後），演的時候把用到的村民從街上收起來，免得同一個人出現兩次 ----------
function lfeDraw(now){ const L = LFE, h = S && H(); if (!L || !h || offline) return;
  L.ids.forEach(id => { const p = vilPos.get(id); if (!p) return; if (!L.hide.has(id)) L.hide.set(id, p.x); p.x = 1e6; });
  LFED[L.k].draw(L, L.c, now, h); }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { lfeDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
