// §G2-缺 §惡-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dark.js：「沒錢時的三個月」和「那袋錢」什麼時候發生、發生什麼（方絢 12/24 順序表「都可以」）
//   整頁場景在 darkroom.js、怎麼播在 crookplay.js、他說的話在 dark_lines.js；那袋錢排進 crook.js 那條「這週輪到誰」
//   沒錢＝月底留下維護費後發不出他的薪水，或事務所的錢變負的。S.debtDays＝連續幾個月（sim.js 月底叫 DKR.month）
//   S.dkQ＝{ k:'m2' 他來問你 | 'w3' 最後提醒 | 'm3' 清債, d:哪個月 }；h.dkClr＝上次清債的月份、h.dkN＝清過幾次、h.dkWarn＝提醒過「這次他會走」、h.dkWork＝哪一週去做工
'use strict';
const DKR = {};
(() => {
const { me, np, nar, opt } = CKB.T, L = CKB.L;
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const roundN = v => Math.max(0, Math.round(v || 0));
const P0 = () => S && S.pay && S.pay.g === S.gen ? S.pay : null;

// ================= 甲 沒錢時的三個月 =================　§G2-缺
// 現在欠多少：欠他的薪水，加上變負的錢
DKR.owe = () => { const P = P0(); return S ? roundN(P && P.owe) + Math.max(0, Math.ceil(-S.gold)) : 0; };
// 照現在的錢，月底會差多少
DKR.gap = () => Math.max(0, Math.ceil(payNeed() + upkeep() + (typeof asWage === 'function' ? asWage() : 0) - S.gold));
// 省錢的日子：第 1 個月底以後，補上才結束
DKR.poor = () => !!S && !!H() && !gone(H()) && !(H().jl) && (S.debtDays || 0) > 0 && DKR.owe() > 0;
// 欠薪時不能升設施、不能捐款（要先補薪水）
DKR.lock = () => DKR.poor();
DKR.lockTxt = () => `先補上欠${H().name}的 ${fmt(DKR.owe())} 金`;
DKR.stop = () => { if (!DKR.lock()) return false; toast(DKR.lockTxt()); return true; };
const dkClear = DKR.clear = h => { S.debtDays = 0; S.dkQ = null; if (h) { delete h.dkWarn; delete h.dkEat; delete h.dkSm; } };
// 月底：這個月算不算（離線、關著、養傷的那個月不加）
DKR.month = h => { if (gone(h)) return; const P = P0(), bad = S.gold < 0 || !!P && P.owe > 0;
  if (!bad) { if (S.debtDays) dkClear(h); return; }
  if (offline || h.jl || bedM(h) || S.dkQ && S.dkQ.k === 'm3') return;
  S.debtDays = Math.min(3, (S.debtDays || 0) + 1); if (S.debtDays >= 2) S.dkQ = { k:S.debtDays >= 3 ? 'm3' : 'm2', d:S.day + 1 }; };
// 任何時候補得上（還留得住這個月的維護費）：馬上補給他，月份從頭算
DKR.payUp = () => { const h = H(), P = P0(); if (!S || !(S.debtDays > 0) && !(P && P.owe > 0 && !bedM(h)) || gone(h) || offline || h.jl) return false; const was = S.debtDays > 0;   // 你不在時欠的（月份沒算）也一樣，夠了就補
  const o = roundN(P && P.owe); if (S.gold < 0 || o > 0 && S.gold < o + upkeep()) return false;
  if (o > 0) { const g0 = S.gold; S.gold -= o; finAdd('pay', -o); h.wallet += o; if (typeof wlAdd === 'function') wlAdd(h, 'case', o, '補上欠的薪酬'); P.owe = 0; P.oweN = 0; goldRoll(g0, S.gold, 1600); }
  dkClear(h); adj('trust', 2); adj('mood', 6); h.dkOk = dk(); ev('good', '勇者薪酬', o > 0 ? `錢補上了，欠${h.name}的 ${fmt(o)} 金都發給他了` : '事務所的錢補回來了'); if (was && heroMap(h) === 'vil' && !sleeping() && !(h.bedDays > 0) && !S.agOut) say(L('甲還清')); save(); renderAll(); return true; };

// 第 3 個月要降哪一間：價錢比欠的多、裡面最便宜的；都不夠貴就降最貴的那間。施工中的不算
const facVal = k => officeCost(k, (S.office[k] || 1) - 1);
DKR.fac = owe => { const K = Object.keys(S.office).filter(k => S.office[k] > 0 && !(S.build && S.build.k === k)).sort((a, b) => facVal(a) - facVal(b)); return K.find(k => facVal(k) > owe) || K[K.length - 1] || null; };
// 一年內第二次就離開；新玩家的第一位勇者，前一年不會
const willGo = (h, d) => h.dkClr != null && d - h.dkClr <= 12 && !(S.gen === 1 && d < 12);

const dropT = (k, a) => a > 1 ? `${OFFICE[k].n}會從 ${a} 級降到 ${a - 1} 級` : `${OFFICE[k].n}會整間搬空`;

const PG = {
  // 第 2 個月底：他走進來問
  m2:h => { const g = DKR.owe(), k = DKR.fac(g), nx = k ? `下個月底還是補不上，${OFFICE[k].n}會降一級，賣掉的錢拿來${roundN(P0() && P0().owe) > 0 ? '發他的薪水' : '補事務所欠的'}。` : '下個月底還是補不上，村長會先幫你付清，你和他要幫村子做工一週。';
    return { n:'他走進來', at:'傍晚・事務所', must:1, seq:[nar('m2', { m:'in' }, `還差 ${fmt(g)} 金。你又算了一遍，還是一樣。|腳步聲停在桌子旁邊。`, { min:1600 }), me('m2', { e:'緊張' }, '甲2問')], ask:{ sc:'m2', c:{}, t:'他站在桌子旁邊，等你說話。', o:[opt('say', '老實說'), opt('hand', '答應他會補上')] },
      pick:i => { S.dkQ = null; adj('trust', i ? 1 : 3); if (!i) adj('stress', 3); S.dkAsk = dk(); h.dkSay = i; logLife('問老闆是不是快沒錢了');
        return [nar('m2', { ch:i, r:1 }, i ? '「錢會補上的。」你說。|說得太快了一點。' : '你把帳本轉過去給他看。|他看得很慢，一行一行看。', { min:1100 }), me('m2', { ch:i, e:'認真' }, i ? '甲2會補上' : '甲2老實說', { r0:1500 }), nar('m2', { ch:i }, nx, { r0:1500 })]; },
      end:() => ev('warn', '快沒錢了', `還差 ${fmt(g)} 金。${nx}`) }; },
  // 第 3 個月最後一週：最後一次提醒
  w3:h => { const out = h.bedDays > 0 || h.hw || heroMap(h) !== 'vil' ? 1 : 0, g = DKR.gap(), o = Math.max(1, g), k = DKR.fac(o), go = willGo(h, S.day + 1), T = k ? `月底補不上，${dropT(k, S.office[k])}。` : '月底補不上，村長會先幫你付清，你和他要幫村子做工一週。';
    return { n:'最後一週', at:'晚上・事務所', must:1, seq:[nar('m3', { pk:go ? 1 : 0, out }, `還差 ${fmt(g)} 金。這是第 3 個月的最後一週了。`, { min:900 }), nar('m3', { pk:go ? 1 : 0, out }, T, { r0:1500 })].concat(go && !out ? [me('m3', { pk:1 }, '甲4提醒', { r0:1500 })] : []),
      ask:{ sc:'m3', c:{ pk:go ? 1 : 0, out }, t:go ? '這次再發不出來，他會走。' : '月底前補上，就不會發生。', o:dunOpened() ? [opt('go', '去金錢副本'), opt('look', '再想想辦法')] : [opt('look', '再想想辦法')] },
      pick:i => { S.dkQ = null; S.dkW3 = S.day; h.dkWarn = go ? 1 : 0; PG.dun = i === 0 && dunOpened(); return []; },
      end:() => { ev('warn', '最後一週', `還差 ${fmt(g)} 金。${T}${go ? `這次再發不出來，${h.name}會離開。` : ''}`); if (PG.dun) { PG.dun = 0; setTimeout(() => { try { if (!ckPageOn() && !gone(H())) dunPop(); } catch (e) {} }, 900); } } }; },
  // 第 3 個月底：設備搬走，或村長先付
  m3:h => { const o = DKR.owe(), k = DKR.fac(o), P = P0(), pay = roundN(P && P.owe), go = !!h.dkWarn && h.dkClr != null, first = !go;
    const bye = go ? [nar('ml', {}, '他把行李放在門口。|比你想的還要小一包。', { min:900 }), me('ml', {}, '甲4離開')] : [];
    if (!k) return { n:'村長來了', at:'事務所門口', must:1, seq:[np('t0', { m:'in' }, '村長', go ? 'n村長_他要走' : pay ? 'n村長_先付' : 'n村長_先付帳', { min:1800 }), nar('t0', { pay:1 }, pay ? `村長先把欠他的 ${fmt(pay)} 金付清了。` : `村長先把事務所欠的 ${fmt(o)} 金付清了。`, { min:1500 })].concat(go ? bye : [me('t0', { pay:1, e:'難過' }, '甲3再一次', { r0:1500 }), nar('t0', { pay:1, e:'認真' }, S.dkFn ? '村口的柵欄又被風吹倒了。下週白天，你們要去修，那週不能接委託。' : '下週白天，你們要去村口修柵欄，那週不能接委託。', { r0:1500 })]),
      end:() => { settle(h, pay, null, go); if (!go) { h.dkWork = dk() + 1; h.dkWs = 0; h.dkWp = 0; S.dkFn = 0; ev('warn', '去幫村子做工', `村長先付清了。下週你和${h.name}要去村口修柵欄，做完就兩清`); } } };
    const a = S.office[k], room = OFFICE[k].n;
    return { n:'搬走的設備', at:`事務所・${room}`, must:1, seq:[nar('mv', { k, a, b:a - 1 }, `村民來把${room}的設備搬上車。|最後一件搬上去的時候，沒有人說話。`, { min:7300 }), np('mv', { k, a, b:a - 1, done:1 }, '村民', 'n村民_搬設備'), nar('mp', { no:pay ? 0 : 1 }, pay ? `賣的錢當場發給他。欠的 ${fmt(o)} 金都清了。` : `賣的錢剛好補上事務所欠的 ${fmt(o)} 金。`, { min:1500 })].concat(pay && !go ? [me('mp', {}, '甲3收到錢', { r0:1500 })] : []).concat(first ? [me('mp', { no:pay ? 0 : 1 }, '甲3再一次', { r0:1500 })] : bye),
      end:() => { settle(h, pay, k, go); ev('bad', '清債', `${a > 1 ? `${room}從 ${a} 級降到 ${a - 1} 級` : `${room}整間搬空了`}，欠的 ${fmt(o)} 金都清了`); } }; },
  // 做工那週：早上開始、傍晚做完
  t1:h => ({ n:'修柵欄', at:'早上・村口', must:1, seq:[nar('t1', {}, '村口的柵欄倒了一排。你們一起搬木頭、釘釘子。', { min:2600 }), me('t1', { m:'mid' }, '甲工開始', { r0:3000 })], end:() => { h.dkWs = 1; h.dkW0 = Math.min(15, hourOf()); } }),
  t2:h => ({ n:'修好了', at:'傍晚・村口', must:1, seq:[nar('t1', { end:1 }, '太陽下山以前，最後一根也釘好了。', { min:900 }), me('t1', { end:1 }, '甲工做完'), np('t1', { end:1, my:1 }, '村長', 'n村長_做完', { min:1400 })], end:() => { workDone(h); } }),
};
DKR.PG = PG;
function settle(h, pay, k, go){ const P = P0(); if (k) { f5Flush('built', k); S.office[k] = Math.max(0, S.office[k] - 1); } if (pay > 0) { h.wallet += pay; if (typeof wlAdd === 'function') wlAdd(h, 'case', pay, k ? '賣掉設備發的' : '村長先付的'); } if (P) { P.owe = 0; P.oweN = 0; } if (S.gold < 0) S.gold = 0;
  dkClear(h); h.dkClr = S.day; h.dkN = (h.dkN || 0) + 1; adj('trust', -20); adj('mood', -8); logLife(k ? `事務所沒錢，${OFFICE[k].n}的設備賣掉了` : '事務所沒錢，村長先幫忙付薪水');
  if (go) die('事務所一直發不出薪水，他決定離開', 'left'); }
function workDone(h){ delete h.dkWork; h.dkWs = 0; h.dkWp = 0; S.dkFn = 1; adj('trust', 6); adj('mood', 8); adj('stress', -6); affAdd('mayor', 4); logLife('跟老闆一起把村口的柵欄修好了'); ev('good', '兩清了', `你和${h.name}把村口的柵欄修好了，不用還錢`); }

// 鈴鐺「月底會差 N 金」點開（ui.js renderAlerts）
DKR.payPop = () => { const h = H(), n = payNeed() || roundN(P0() && P0().owe), k = DKR.fac(Math.max(1, DKR.gap())), m = Math.min(3, (S.debtDays || 0) + 1);
  openPop(`<div class="f16">${bedM(h) || S.debtDays > 0 ? '還欠' : '月底要發'} ${gIC(fmt(n))}，現在有 ${gIC(fmt(S.gold))}，要先留維護費 ${gIC(fmt(upkeep()))}<span${TIPA('問號', '錢不夠會怎樣', `月底先付維護費，剩下的拿來發薪。欠的錢，夠了就會馬上補給他。第 1 個月晚餐變簡單，第 2 個月他會來問你，第 3 個月底還補不上，${k ? '會賣掉一間設施的設備來發薪' : '村長會先付，你和他去做工一週'}。欠薪的時候不能升設施、不能捐款。`)}>${IC('問號', 2)}</span></div>${DKR.gap() > 0 ? `<div class="f16 cr" style="margin-top:8px">月底會差 ${fmt(DKR.gap())} 金${m > 1 ? `，已經第 ${m} 個月了` : ''}</div>` : ''}${dunOpened() ? '<div class="bzbt" style="margin-top:10px"><button class="pb au" id="dkDun">去金錢副本</button></div>' : ''}`, '勇者薪酬', '金幣');
  const b = document.getElementById('dkDun'); if (b) b.onclick = () => { closeMission(); setTimeout(() => dunPop(), 60); }; };
// 舊存檔還欠高利貸的：打開時直接結清，說一聲（main.js migrate）
function mig(){ if (!S.dkMig || !crisFree()) return; delete S.dkMig; ev('good', '結清', '以前借的高利貸都結清了，不用再還'); openPop('<div class="f16">以前借的高利貸都結清了，不用再還。</div>', '結清了', '金幣'); save(); }

// ----- 做工那一週 -----
const okWk = h => CKB.okH(h) && !(typeof stkOn === 'function' && stkOn(h)) /* 罷工那幾週只演罷工 */ && !(typeof cbFight === 'function' && cbFight(h)) /* 打守門、打魔王 */ && !(typeof defWeek === 'function' && defWeek()) && !h.jl;
DKR.work = h => !!h && !offline && h.dkWork === dk() && okWk(h);
// 每週開始（sim.js dayStart）：回 true＝這週去做工，別的不排
DKR.week = h => { if (!h || h.dkWork == null || h.dkWork > dk()) return false; if (offline) { workDone(h); return false; }
  if (h.campOut && typeof campEnd === 'function') { campEnd(h); setAct('rest'); }   // 在野外紮營的先收拾回村
  if (h.dkWork < dk() && h.dkWs) { workDone(h); return false; }   // 上週做完了，只是傍晚那段沒看到
  if (!okWk(h)) { h.dkWork = dk() + 1; return false; }
  h.dkWork = dk(); if (h.mission) { misPark(h); if (typeof parkSay === 'function') parkSay(); } h.leg = null; setAct('rest'); return true; };
{ const n0 = CKB.noJob; CKB.noJob = it => DKR.work(H()) && !!it && (it.kind === 'offer' || it.kind === 'ag') && !it.story || n0(it); }
{ const e0 = enqueue; enqueue = function(o){ if (DKR.work(H()) && !(o && o.story)) { closeMission(); toast('這週要幫村子做工，下週再接委託'); return; } return e0.apply(this, arguments); }; }
DKR.fnOn = h => DKR.work(h) && h === H() && !LFE && !h.campOut && !h.mission && hourOf() >= 7.5 && hourOf() < 17.3;
DKR.atFn = () => { const h = H(); return DKR.fnOn(h) && V.x != null && !V.inside && !V.st && Math.abs(V.x - DK_FNX) < 1 && Math.abs(V.y - CK_BRY) < 1; };
const FN = { t0:0, dx:0, k:0, mv:0, l:0, tl:0 }, FN_L = DK_FNX - 34;
const fnPart = h => h && h.dkWork === dk() && !offline ? h.dkWs ? clamp((hourOf() - (h.dkW0 || 7.5)) / (17 - (h.dkW0 || 7.5)), 0, 1) : 0 : S.dkFn ? 1 : 0;
{ const d0 = CKB.brDx, p0 = CKB.brPose, f0 = CKB.brFront, b0 = CKB.brBack;
  // 8 秒一趟：去木頭堆抱一根 → 走到柵欄 → 蹲下來釘
  CKB.brDx = (h, now) => { if (!DKR.atFn()) { if (FN.t0) { V.x += FN.dx; Object.assign(FN, { t0:0, dx:0, k:0, mv:0 }); } return d0(h, now); } if (!FN.t0) FN.t0 = now; if (TS) { FN.t0 += now - (FN.tl || now); FN.tl = now; FN.mv = 0; return FN.dx; } FN.tl = now;
    const p = ((now - FN.t0) % 8000) / 1000, A = 30, B = -26 + 46 * fnPart(h); let x, mv = 1, l = 0, k = 0, hit = 0; if (p < 1.6) { x = B + (A - B) * p / 1.6; } else if (p < 2.2) { x = A; mv = 0; k = p > 1.9 ? 1 : 0; } else if (p < 3.8) { x = A + (B - A) * (p - 2.2) / 1.6; l = 1; k = 1; } else { x = B; mv = 0; l = 1; hit = 1; }
    if (now - FN.t0 < 1600) x *= Math.min(1, (now - FN.t0) / 1600); Object.assign(FN, { dx:x, mv, l, k, hit }); return x; };
  CKB.brPose = h => DKR.atFn() && FN.t0 ? { moving:!!FN.mv, left:!!FN.l, crouch:!!FN.hit && !TS } : p0(h);
  const fence = (n, now) => { const A = window.DKART; if (!A) return; const y = CK_BRY - 4, X = i => FN_L + i * 14; ctx.save(); for (let i = 0; i < n - 1; i++) { ctx.drawImage(A.frail(), X(i) + 1, y - 13); ctx.drawImage(A.frail(), X(i) + 1, y - 7); } for (let i = 0; i < n; i++) ctx.drawImage(A.fpost(), X(i) - 2, y - 18); ctx.restore(); };
  CKB.brBack = now => { b0(now); const h = H(), p = fnPart(h); if (!p && !(h && h.dkWork === dk()) || Math.abs(DK_FNX - cam.x) > 180 / cam.z + 80) return; fence(p >= 1 ? 6 : 1 + Math.floor(p * 5), now); if (p < 1) { const A = window.DKART; [[42, 0], [48, -6], [54, 0]].slice(0, 3 - Math.floor(p * 2.4)).forEach(([a, b]) => ctx.drawImage(A.log(), DK_FNX + a - 12, CK_BRY + b - 3)); } };
  // 你也在：從木頭堆那邊抱木頭過來（你出門跑業務時不在）
  CKB.brFront = now => { f0(now); DKR.emo(now); const h = H(); if (DKR.atFn() && !heroHidden(h)) { const [x, y] = villagePos(h); if (FN.k) ctx.drawImage(window.DKART.log(), Math.round(x) - 13, Math.round(y) - 27); if (FN.hit && !TS) { const u = Math.floor(now / 260) % 3 === 0, a = Math.round(x) - 9, b = Math.round(y) - (u ? 7 : 13); ctx.fillStyle = '#3f2631'; ctx.fillRect(a - 2, b - 2, 8, 6); ctx.fillStyle = '#a8b4c4'; ctx.fillRect(a, b, 4, 2); if (u) { ctx.fillStyle = '#fff6c8'; ctx.fillRect(a - 4, b + 4, 2, 1); ctx.fillRect(a + 6, b + 4, 2, 1); } } }
    if (DKR.fnOn(h) && !S.agOut && !(ME_HM && !ME_HM.out)) { const p = (now % 9000) / 9000, bk = p > .55, mv = p < .45 || p > .55, x = p < .45 ? 52 - 62 * p / .45 : bk ? -10 + 62 * (p - .55) / .45 : -10, y = CK_BRY + 12; drawSprite(ctx, bossP(), Math.round(DK_FNX + x), y, false, now, { moving:mv, left:!bk, noEmo:true }); if (p < .5) ctx.drawImage(window.DKART.log(), Math.round(DK_FNX + x) - 13, y - 27); } }; }
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); return DKR.fnOn(h) && !(g && (g[0] === 'office' && !g[1] || g[0] === 'clinic')) ? ['dkfn', 0, CK_BRY] : g; }; }
{ const l0 = legTxt; legTxt = function(h){ if (h === H() && DKR.fnOn(h)) return DKR.atFn() ? '在村口修柵欄' : '走去村口修柵欄'; return l0.apply(this, arguments); }; }

// ----- 省錢的日子：他走到鐵匠鋪看一看，沒買就走（一個月一次） -----
let SM = { t:0, d:0 };
DKR.smOn = h => DKR.poor() && !S.agOut && h === H() && !offline && !LFE && h.dkSm !== S.day && wkOf() >= 1 && CKB.okH(h) && heroMap(h) === 'vil' && !S.q && !S.bq && !ckPageOn() && !lzTwo() && !h.mission && hourOf() >= 15.5 && hourOf() < 17.5 && !DKR.work(h);
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); return DKR.smOn(h) && (!g || g[0] !== 'office') ? ['smith', 0] : g; }; }
function smTick(h){ if (!DKR.smOn(h)) { SM.t = 0; return; } const at = V.x != null && !V.inside && !V.st && !V.pk && Math.abs(V.x - VD.smith) < 2 && Math.abs(V.y - V_WALK) < 3; if (!at) return; if (!SM.t) { SM.t = performance.now(); return; } if (performance.now() - SM.t < 3200) return; SM.t = 0; h.dkSm = S.day; say(L('甲1鐵匠鋪')); save(); }
DKR.emo = now => { const h = H(); if (!h || !SM.t || heroHidden(h)) return; const [x, y] = villagePos(h); emoAt(now - SM.t < 1700 ? '想要錢' : '沮喪', Math.round(x), Math.round(y) - 26, now); };
// 省錢時的晚餐，他說一句（一個月一次）
function eatTick(h){ if (!DKR.poor() || h.dkEat === S.day || !['home', 'tavern'].includes(V.inside) || S.q || S.bq) return; const r = typeof routineNow === 'function' ? routineNow(h) : ''; if (r !== 'dn' && r !== 'dnT') return; h.dkEat = S.day; say(L('甲1晚餐')); }

// ----- 什麼時候演 -----
let T0 = 0;
const dayOk = k => { const t = hourOf(); return k === 't1' ? t >= 7.5 && t < 15 && DKR.atFn() : k === 't2' ? t >= 17.3 && t < 21 : k === 'w3' ? t >= 18 && t < 22.5 : k === 'm2' ? t >= 16 && t < 21 : t >= 8 && t < (DKR.fac(DKR.owe()) ? 21 : 17); };
function want(h){ if (h.dkWork === dk() && DKR.work(h)) return h.dkWs ? 't2' : 't1';
  const q = S.dkQ; if (q) return q.k; if (monEnd() && S.debtDays === 2 && S.dkW3 !== S.day && !h.jl && DKR.gap() > 0) return 'w3'; return null; }
function tick(){ if (!S || !S.hero || offline || typeof dk !== 'function' || performance.now() < 8000) { T0 = 0; return; } const h = H(); if (gone(h)) { T0 = 0; return; }
  mig(); DKR.payUp(); if (h.jl) { T0 = 0; return; }
  smTick(h); eatTick(h); if (DKR.atFn() && h.dkWs === 1 && !h.dkWp && !S.agOut && hourOf() >= 12.5) { h.dkWp = 1; say(L('甲工中間')); }
  const k = want(h); if (!k || S.agOut || ckPageOn() || hidOpening() || S.dkNo === dk() || !dayOk(k) || !crisFree() || typeof twLock === 'function' && twLock() /* §K4-1a 他在特訓：練完再開 */ || sleeping() || typeof cpyHold === 'function' && cpyHold()) { T0 = 0; return; }
  if (k !== 'm3' && k !== 't2' && (h.bedDays > 0 || h.hw || heroMap(h) !== 'vil') && !(k === 'w3' && hourOf() > 20)) { T0 = 0; return; }   // 他在外面：等他回來再問你
  if (k === 'm3' && (h.hw || h.bedDays > 0 || heroMap(h) !== 'vil') && dk() - S.dkQ.d * WK < 2) { T0 = 0; return; }
  if ((T0 += 500) < 1500) return; T0 = 0; apStory('dk', '……老闆，有件事要跟你說。', () => DKR.play(k)); }   // §K3-1-4 先冒「！」
DKR.play = k => { const h = H(), D = PG[k](h); D.id = 'dk_' + k; const e0 = D.end; D.end = () => { if (e0) e0(); renderAll(); }; D.quit = () => {}; if (typeof popMark === 'function') popMark(); return ckPlay(D); };
setInterval(() => { try { tick(); } catch (e) { if (!DKR.err) { DKR.err = 1; console.error(e); } } }, 500);
DKR.want = want;
})();
