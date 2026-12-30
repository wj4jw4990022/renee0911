// §J2-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · sever.js：付遣散費，換一位勇者（方絢 12/25「遣散費這個部分是要花鑽石的」「可以拉到九十台幣」＝60 顆）
//   事件順序表：專案資料夾 改動日誌/事件順序表_付遣散費換勇者.md
//   勇者 › 檔案最下面一行「換一位勇者 ›」→ 先看會怎樣 → 再確認一次 → 對網路時間 → 扣鑽石、他離開（同一刻存檔）→ 事務所門口告別 → 他的一生 → 選下一代
//   單機版（GEM_ON 關掉）沒有這一行；看過鑽石介紹、或荒地開了才出現，第一次按還沒看過介紹就先介紹（關掉教學的人不跳介紹，直接開小卡）
'use strict';
const SV_NUM = { gem:60 };   // 遣散費幾顆鑽石（方絢 12/25）；簽下幾個月才能換：不限制，當天就能換（方絢 12/25）
// SV_END、svIs（他是不是收了遣散費走的）在 sim.js：開遊戲時停在結局的存檔，這個檔還沒載入就要用到
const svOn = () => typeof GEM !== 'undefined' && GEM.on() && (GEM.open() || zoneOpen(2));   // 荒地開了就看得到；還沒看過鑽石介紹，第一次按會先跳介紹卡（v23.44 試跑：找不到這顆）
const svBad = h => h.burn > 60 || h.trust < 25;   // 走了會到處說壞話（跟 sim.js die 同一條）
const svGem = (n, z = 16) => typeof gemIC === 'function' ? gemIC(n, z) : `${fmt(n)} 顆鑽石`;

// ---------- 現在能不能換：能就回空字串，不能就回原因（寫在灰色按鈕上） ----------
// 黑暗故事演到一半不能換，不然換人就一筆勾銷（欄位在 dark-stories 分支，沒有的時候都是空的）
function svDark(h){ const b = h.dkb || {}, q = h.dq || {}, c = h.ck || {};
  return !!(h.jl || h.jailed || b.job || b.pot || (b.n === 5 && typeof FGB !== 'undefined' && FGB.done && !FGB.done(h)) || (h.fg && !h.fg.end) || q.cur || (q.plan && q.plan.s0 && dk() - q.plan.s0 < 16 /* 阿正來玩過、還沒來借錢；過了這麼久就不會來了（dark3.js debt.hold） */) || q.mail
    || (c.s >= 1 && !c.end) || h.dkWork || S.dqB || S.dkQ || S.quitAfter || S.ugPr); }
function svWhy(h){ if (!h || offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return '現在不能換';
  const P = S.pay, hr = hourOf(), owe = P && P.g === S.gen ? Math.round(P.due + P.owe + (P.held || 0)) : 0;
  if (S.underworld) return '要先跟地下商會斷絕往來';
  if (svDark(h)) return '那件事還沒有結果，他現在走不了';
  if (S.debtDays > 0) return '事務所正缺錢，先把帳補平';   // 換人會從頭數缺錢幾個月，不能拿來躲
  if (P && P.g === S.gen && P.owe > 0) return '要先把欠他的薪酬補上';
  if (owe > S.gold) return `還沒發的薪酬 ${fmt(owe)} 金，錢不夠付`;
  if (S.dun && S.dun.run) return '先把副本那一趟打完';   // 換人那趟就沒了，用掉的票不會退
  if (S.dun && typeof dunBags === 'function' && dunBags().length) return '副本帶回來的東西還沒打開看';
  if (S.agOut) return '等你回到事務所';
  if (h.bedDays > 0 || h.act === 'bed') return '他還在' + bedN(h);
  if (famGrief(h) || (S.lfeQ || []).some(x => x.k === 'grave')) return '他家裡剛出事，過一陣子再說';
  if (h.mission || h.offMis) return '等他做完手上的委託';
  if (S.poach) return '別家正在找他談，先處理那件事';
  if (retWait()) return '他正在跟你談退休';
  if (h.wedOn || h.wedGo || (S.lfeQ || []).some(x => ['propose', 'wed', 'feast'].includes(x.k))) return '等他辦完婚禮';
  if (h.strikeDays > 0 || h.slackDays > 0 || ['strike', 'slack'].includes(h.act)) return '他正在鬧脾氣，先跟他談談';
  if (h.trainDays > 0 || h.act === 'train') return '等他上完課';
  if (S.defPend || S.defWait || S.defAsk) return '怪物潮要來了，先守住村子';
  if (S.tour || S.tourShow || S.tourRep || S.tourMs) return '等武鬥大會比完';
  if (S.aucW === dk()) return '等拍賣會結束';
  if (S.q || (S.qq || []).length || S.bq || (S.bigQ || []).some(x => x.lw !== dk() /* 你說晚點再談的不算 */)) return '他有話要跟你說，先聽完';
  if (popHold() || awBusy()) return '先把這個月的結算看完';
  if (hr >= 20 || hr < 8) return '太晚了，早上 8 點以後再談';
  if (heroHidden(h) || heroMapRaw(h) !== 'vil') return '等他回到村子';
  if (V.inside || V.pk) return '等他從屋子裡出來';
  if (LFE || (S.lfeQ || []).length || (S.f4P || []).length || !lfeCanShow(h, 1)) return '等他忙完手上的事';
  return ''; }

// ---------- 小卡：先看會怎樣，再確認一次 ----------
let SV_BUSY = 0, SV_TK = 0;   // SV_TK：每開一次卡加一，連線中關掉卡片就不算
const svHead = (h, a, b) => `<div class="smh"><span>${pimg(h)}</span><div><b>${a}</b><small>${b}</small></div></div>`;
const svRow = (a, b, c = '') => `<div class="svr${c}"><b>${a}</b><span>${b}</span></div>`;
function svPop(){ const h = H(); if (!svOn() || !h) return; if (!GEM.open()) { GEM.intro(() => { if (H() === h && GEM.open()) svPop(); }, 1); return; } const why = svWhy(h), g = GEM.have(), poor = g < SV_NUM.gem, home = h.married || (h.child && h.child.out == null), pp = S.pupil && typeof pupilN === 'function' ? S.pupil.name : '';
  SV_TK++; SV_BUSY = 0;
  openPop(`${svHead(h, `請${esc(h.name)}離開，換一位新勇者`, '他會收下遣散費，不再回來')}
    <div class="svl">${svRow('留給新勇者', '錢、設施、寶物、走過的路')}${svRow('重新開始', `等級、裝備${h.horse ? '、馬' : ''}、跟你的信任`)}${svRow('不會消失', '你的帳本和名聲')}
    ${pp ? svRow('徒弟', `${esc(pp)}會跟著他走`) : ''}${home ? svRow('家人', '留在村子裡生活') : ''}</div>
    ${svBad(h) ? '<div class="svw">他最近過得很糟，走了會到處說壞話：口碑 −12</div>' : ''}${h.retHint ? '<div class="svw">他說過想退休，再等幾個月會自己退休，不用付錢</div>' : ''}
    <button class="smb" id="svA" ${why || poor ? 'disabled' : ''}>${why ? esc(why) : poor ? `還差 ${SV_NUM.gem - g} 顆鑽石` : `付遣散費 ${svGem(SV_NUM.gem)}`}</button>
    <div class="smno">你有 ${g} 顆鑽石</div>`, `換一位勇者・${esc(h.name)}`, IC('歷代', 2), true, 1);
  if ($('svA')) $('svA').onclick = () => { const w = svWhy(H()); if (w) { svPop(); return; } svSure(); }; }
function svSure(msg){ const h = H(), tk = ++SV_TK; SV_BUSY = 0;
  openPop(`${svHead(h, `真的要請${esc(h.name)}離開嗎？`, '付了就不能反悔')}${msg ? `<div class="svw">${esc(msg)}</div>` : ''}
    <div class="ckbt"><button class="smb svno" id="svN">再想想</button><button class="smb" id="svY">請他離開 ${svGem(SV_NUM.gem)}</button></div>`, '換一位勇者', IC('歷代', 2), true, 1);
  $('svN').onclick = () => { SV_TK++; closeMission(); };
  $('svY').onclick = () => svPay(h, tk); }
async function svPay(h, tk){ if (SV_BUSY) return; SV_BUSY = 1; const b = $('svY'), nb = $('svN'); if (b) { b.disabled = true; b.textContent = '連線中……'; } if (nb) nb.disabled = true;
  let ok = false; try { ok = await gemChk(); } catch (e) {}
  if (tk !== SV_TK || !$('svY') || !$('mission').classList.contains('on')) { SV_BUSY = 0; return; }   // 連線中關掉了：當作沒按
  SV_BUSY = 0; if (H() !== h) return; if (!ok) { svSure('連不上網路，等一下再試。沒有扣鑽石'); return; }
  if (svWhy(h) || GEM.have() < SV_NUM.gem) { svPop(); return; }
  svGo(h); }
// 他最後說的話：看他多信任你（告別時說的，「他的一生」那頁也是同一句）
const SV_SAY = [['終於。我早就想走了', '錢我收下了。就這樣吧'], ['我知道了。謝謝你的照顧', '也好。你會找到更適合的人'], ['我還以為，可以一直跟著你', '是我做得不夠好嗎？……我知道了']];
function svGo(h){ h.svSay = pickS(SV_SAY[h.trust >= 70 ? 2 : h.trust >= 40 ? 1 : 0]); h.svTr = h.trust;
  if (!GEM.pay(SV_NUM.gem)) { svPop(); return; }
  SV_TK++; closeSheet(); closeMission(); h.svBad = svBad(h) ? 1 : 0; die(SV_END, 'left'); }   // die 裡面就存檔：扣鑽石和他離開是同一刻
{ const v0 = heroFileView; heroFileView = function(h){ const r = v0.apply(this, arguments); return svOn() && !hfOn() ? `${r}<button class="svgo" data-b="hf_sever">換一位勇者 ›</button>` : r; }; }
{ const p0 = pageBtn; pageBtn = function(k){ if (k === 'hf_sever') { svPop(); return true; } return p0.apply(this, arguments); }; }

// ---------- 告別（事務所門口）：你把遣散費交給他 → 他說一句 → 還沒發的薪酬 → 鞠躬 → 進去拿行李 → 走幾步回頭看招牌 → 走遠 ----------
const SV_T = { come:2600, say:2800, give:5000, stun:7400, word:8400, bow:11400, in_:12600, out:15000, stop:17200, go:19400, end:23400 };
const svPurse = (x, y) => akHalf(akArt('gempurse', 16, 16, r => { r(3, 0, 5, 3, '#4fb8ee'); r(4, 0, 3, 1, '#d2f7ff'); r(9, 1, 4, 3, '#9be8ff'); r(9, 1, 2, 1, '#ffffff');   // 袋口露出兩顆鑽石
  r(3, 3, 10, 3, '#8a68c8'); r(4, 6, 8, 1, '#f2c14e'); r(2, 7, 12, 8, '#7a5ab0'); r(1, 9, 14, 5, '#7a5ab0'); r(3, 8, 3, 4, '#a98be0'); r(3, 14, 10, 1, '#5a4088'); r(11, 9, 3, 4, '#6648a0'); }), x, y);   // 紫色小布袋（金幣那袋是咖啡色），縮成一半拿在手上，不蓋住臉
LFED.sever = { x:() => VD.office, dur:L => SV_T.end + lfePayMs(L), leg:'在事務所門口道別', ids:() => [pupilN() && pupilN().id],
  start:(L, h) => { L.pay = lfeMe() ? payQuitN() : 0; L.pp = pupilN(); /* 徒弟跟師父一起走 */ L.d = VD.gate >= VD.office ? 1 : -1; L.sg = (h.svTr ?? h.trust) >= 70 ? 2 : (h.svTr ?? h.trust) >= 40 ? 1 : 0; },
  draw(L, el0, now, h){ const T = SV_T, d = L.d, P = lfePayMs(L), el = el0 < T.bow ? el0 : Math.max(T.bow, el0 - P), paying = P && el0 >= T.bow && el0 < T.bow + P, X = L.X, Y = L.Y, me = lfeMe(), bx = X - d * 15, hx0 = X + d * 9, sad = L.sg === 2, face = L.sg === 0 ? 'normal' : sad ? 'sad' : 'normal';
    let x = hx0, mv = false, left = d > 0, al = 1, crouch = false, bag = 0;
    if (el < T.come) { const w = lfeW(el, 0, T.come, X + d * 84, hx0); x = w.x; mv = w.mv; }
    else if (lfeIn(el, T.bow, T.in_)) crouch = !paying && lfeIn(el, T.bow + 200, T.bow + 1000);
    else if (lfeIn(el, T.in_, T.out)) { const a = lfeW(el, T.in_, T.in_ + 500, hx0, X); if (el < T.in_ + 1700) { x = a.x; mv = a.mv; al = 1 - lfeFade(el, T.in_ + 350, T.in_ + 750); } else { const b = lfeW(el, T.in_ + 1800, T.out, X, hx0); x = b.x; mv = b.mv; left = d < 0; al = lfeFade(el, T.in_ + 1750, T.in_ + 2100); bag = 1; } }
    else if (el >= T.out) { bag = 1; const a = lfeW(el, T.out, T.stop, hx0, X + d * 44); left = d < 0; if (el < T.stop) { x = a.x; mv = true; } else if (el < T.go) { x = X + d * 44; left = d > 0; } else { const b = lfeW(el, T.go, T.end - 400, X + d * 44, X + d * 112); x = b.x; mv = b.mv; al = 1 - lfeFade(el, T.go + 2200, T.go + 3400); } }
    if (me) { lfeSp(me, bx, Y, now, { left:d < 0, expr:el >= T.bow && !paying ? 'sad' : 'normal' }); if (el >= T.out) emoAt('難過', bx, Y - 24, now); }
    if (al > 0) { ctx.save(); ctx.globalAlpha *= al; lfeSp(h, x, Y, now, { moving:mv, left, crouch, expr:el < T.give ? 'normal' : face }); if (bag) lfeBag(x + (left ? 4 : -11), Y); if (bag && L.pp) lfeSp(L.pp, x + d * 20, Y, now, { moving:mv, left, expr:face }); ctx.restore(); }
    // 遣散費：你從懷裡拿出來，遞過去，他收下
    if (lfeIn(el, T.give, T.give + 3300)) { const q = el - T.give, k = flIO(flK(q, 900, 1700)), up = flBack(flK(q, 0, 260)), got = lfeFade(q, 2200, 2500); ctx.save(); ctx.globalAlpha *= 1 - got; if (got < 1) svPurse(bx + d * 9 + (hx0 - d * 8 - bx - d * 9) * k, Y + 1 - 3 * up - Math.sin(k * Math.PI) * 5 + got * 3); ctx.globalAlpha = 1;
      if (q > 1700 && q < 2900) for (let i = 0; i < 3; i++) flTwk(hx0 - 6 + i * 6, Y - 10 - (i % 2) * 5, (q - 1700 - i * 150) / 700); if (q > 1900) { ctx.globalAlpha = Math.min(1, (q - 1900) / 200) * (1 - lfeFade(q, 2900, 3300)); fxText(`遣散費 ${SV_NUM.gem} 顆鑽石`, X, Y - 46 - Math.min(4, (q - 1900) / 200), '#9be8ff', fz(8)); } ctx.restore(); }
    if (me && lfeIn(el, T.say, T.give)) lfeSay(bx, Y - 44, '謝謝你這段時間');
    if (me && lfeIn(el, T.give, T.give + 1800)) lfeSay(bx, Y - 44, '這是你的遣散費');
    if (lfeIn(el, T.stun, T.word)) emoAt(sad ? '難過' : '疑惑', hx0, Y - 24, now);
    if (lfeIn(el, T.word, T.bow)) { lfeSay(hx0, Y - 44, h.svSay || '我知道了'); }
    if (P) lfePay(L, el0, T.bow, bx + d * 6, hx0 - d * 5, Y);
    if (lfeIn(el, T.stop + 300, T.go)) { emoAt(sad ? '難過' : L.sg ? '無言' : '生氣', X + d * 44, Y - 24, now); }
    if (me && el >= T.go + 600) lfeSay(bx, Y - 44, '……保重'); } };
LFE_ME.sever = n => `在事務所門口送${n}`;
FS_Q.sever = [[SV_T.give, 'pick_mat', .8], [SV_T.give + 1700, 'coins', .8]];
