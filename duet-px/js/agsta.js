// §F2-體力　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · agsta.js：你的體力＝可以出門談幾次案子（方絢 12/24「經紀人體力值=可以談幾次委託」「我希望以現實時間算」→ 選「5 格，每 30 分鐘補 1 格」；方絢 12/29「經紀人體力改為10分鐘恢復一次」→ 每 10 分鐘補 1 格，格數、鑽石補滿不動）
//   出門聊聊、請吃飯、幫忙都用 1 格（方絢 12/28）；上課、公會板、陪他、故事不用。廣告不能補；鑽石可以買（方絢 12/24「或是買經濟人體力」）
//   第 3 個月起、「業務還能做更多」（應酬、幫忙）開了以後，第一次打開業務頁才介紹，看完那張卡才開始算（S.ast 還沒有＝不限制）
'use strict';
// ================= 要調數值，只改這一張表 =================
const AST_NUM = { max:5, min:10, day:2 };   // 最多幾格、現實幾分鐘補 1 格、第幾個月起介紹（2＝第 3 個月）
const AST_MS = AST_NUM.min * 6e4;

// S.ast＝{ n:現在幾格, t:從什麼時候開始等下一格（現實時間） }，跟著事務所走，換勇者、換月都不動
let AST_CK = null;   // 手機時間有沒有突然跳掉：{ d:Date.now, p:performance.now }；AST_CK.w＝正在重新對網路時間，先不補
function astClock(){ const d = Date.now(), p = performance.now(), C = AST_CK;   // 剛開遊戲也先對一次網路時間，對好才補
  if (C && C.w) return false;
  if (!C || Math.abs((d - C.d) - (p - C.p)) > 6e4) { AST_CK = { d, p, w:1 }; syncClock().finally(() => { AST_CK = { d:Date.now(), p:performance.now() }; }); return false; }
  AST_CK = { d, p }; return true; }
function ast(){ const A = S && S.ast; if (!A || !astClock()) return A || null; const now = tNow();
  if (now < A.t) { if (SRV_OFF != null) A.t = now; return A; }   // 手機時間往前調過、又調回來：連上網路就從現在重新等，格數不變；沒網路不多給
  if (A.n >= AST_NUM.max) { A.t = now; return A; }
  const k = Math.floor((now - A.t) / AST_MS); if (k > 0) { A.n = Math.min(AST_NUM.max, A.n + k); A.t = A.n >= AST_NUM.max ? now : A.t + k * AST_MS; } return A; }
const astOk = () => { const A = ast(); return !A || A.n > 0; };
const astLeft = () => { const A = ast(); return !A || A.n >= AST_NUM.max ? 0 : Math.max(1, Math.min(AST_NUM.min, Math.ceil((A.t + AST_MS - tNow()) / 6e4))); };   // 還要幾分鐘補 1 格
const astNo = () => `再 ${astLeft()} 分鐘可以出門`;
function astUse(){ const A = ast(); if (!A || A.n < 1) return; if (A.n >= AST_NUM.max) A.t = Math.max(A.t, tNow()); A.n--; }   // 滿的時候用掉才開始等

// ================= 用鑽石買：5 顆補滿、一天最多 5 次（方絢 12/24「可以」；12/28 從 2 次改 5 次）=================
// 鑽石怎麼扣、現在是哪一天（早上 6 點換）、有沒有網路，都用商店那一套（scroll5.js GEM、shDay、gemChk）
const AST_BUY = { gem:5, max:5 };   // 方絢 12/28「限制用鑽石買五次」：一天最多 5 次（原本 2 次）
const astBuyN = () => { const b = S.ast && S.ast.b; return Math.max(0, AST_BUY.max - (b && b.d >= shDay() ? b.n : 0)); };   // 今天還能買幾次；時間往回調不會多
const astBuyOk = () => { const A = ast(); return !!A && A.n < 1 && GEM.open() && astBuyN() > 0; };   // 介紹過鑽石、體力用完了才出現
const astBuyWhy = () => !GEM.net() ? '連上網路才能買' : GEM.have() < AST_BUY.gem ? `還差 ${AST_BUY.gem - GEM.have()} 顆鑽石` : '';
const astBuyBtn = () => astBuyOk() ? `<button class="pb ns ofc astb" data-bz="astbuy"><b>補滿 ${AST_NUM.max} 格體力</b>${gemIC(AST_BUY.gem)}</button>` : '';
function astBuyPop(){ if (!astBuyOk()) return; const full = (S.queue || []).length >= Q_MAX, w = astBuyWhy();
  bzPop(`<div class="f16 bzc">花 ${AST_BUY.gem} 顆鑽石，把你的體力補滿 ${AST_NUM.max} 格。</div><div class="f14 mu bzc">今天還能買 ${astBuyN()} 次・你有 ${GEM.have()} 顆鑽石（測試用的，不用花錢）</div>${full ? '<div class="f14 mu bzc">他的排程已經滿了，現在帶回來的案子還排不進去。</div>' : ''}<div class="bzbt"><button class="pb" data-bz="no">先不要</button><button class="pb au" data-bz="astpay" ${w ? 'disabled' : ''}>${w || '補滿'}</button></div>`, '補滿你的體力', '閃電'); }
let AST_PAY = 0, AST_FX = 0;   // 正在對網路時間；剛補滿：閃電一個一個亮起來
async function astBuy(){ if (AST_PAY) return false; if (!astBuyOk() || astBuyWhy()) { closeMission(); toast(astBuyWhy() || '剛補到 1 格，沒有扣鑽石'); if (sheetT) renderSheet(); return false; } const S0 = S, b = document.querySelector('#mBox [data-bz="astpay"]'); AST_PAY = 1; if (b) { b.disabled = true; b.textContent = '連線中……'; }
  let ok = false; try { ok = await gemChk(); } catch (e) {} finally { AST_PAY = 0; } if (S !== S0) return false;
  const w = ok ? astBuyWhy() : '連不上網路，等一下再試', gone = !astBuyOk() /* 等的時候剛好補到 1 格：不用買了 */;
  if (w || gone || !GEM.pay(AST_BUY.gem)) { toast(w || (gone ? '剛補到 1 格，沒有扣鑽石' : '鑽石不夠')); if (b && b.isConnected) closeMission(); if (sheetT) renderSheet(); return false; }
  const A = S.ast, d = shDay(); A.b = A.b && A.b.d >= d ? { d:A.b.d, n:A.b.n + 1 } : { d, n:1 }; A.n = AST_NUM.max; A.t = Math.max(A.t, tNow()); save(); AST_FX = performance.now(); if (typeof SFX === 'function') SFX('coin'); if (b && b.isConnected) closeMission(); renderTop(); if (sheetT) renderSheet(); return true; }
{ const b0 = bizBtn; bizBtn = function(v){ if (v === 'astbuy') return astBuyPop(); if (v === 'astpay') { astBuy(); return; } return b0(v); }; }

// ---------- 畫面 ----------
const AST_TIP = `出門找人，每一趟用 1 格，最多存 ${AST_NUM.max} 格。現實時間每 ${AST_NUM.min} 分鐘補 1 格，關掉遊戲也會補。上課不用體力。`;
const astTx = () => { const A = ast(); return A.n >= AST_NUM.max ? '全滿' : `再 ${astLeft()} 分鐘補 1 格`; };
const astIn = () => { const A = ast(); return `<span class="astp${performance.now() - AST_FX < 1500 ? ' fill' : ''}">${Array.from({ length:AST_NUM.max }, (_, i) => IC('閃電', 1.5, i >= A.n)).join('')}</span><span class="astt"><b>你的體力 ${A.n}／${AST_NUM.max}</b><small>${astTx()}</small></span><span class="hq"${TIPA('問號', '你的體力', AST_TIP)}>${IC('問號', 2)}</span>`; };
const astRow = () => !S.ast ? (bzNb() || fnwAt('biz') ? (AST_IN = 1, '') : '') /* 這次打開會先教「業務還能做更多」：體力等下次打開 */ : `<div class="pb ns ofc astr">${astIn()}</div>${astBuyBtn()}`;   // 業務頁最上面那一行
const astGoTx = a => { const A = ast(); return A && A.n > 0 ? `<div class="f14 mu bznt astg">出發後，你的體力剩 ${A.n - 1} 格</div>` : ''; };   // 出發按鈕上面那一行

// ---------- 第一次打開業務頁：兩頁介紹 ----------
let AST_IN = 0;   // 這次打開業務頁已經看過別的介紹：一次只講一樣，下次再打開才講這張
const astPage = () => sheetT === 'quest' && SS('biz');
const astLate = () => S.day > AST_NUM.day;   // 第 4 個月起還沒介紹到：打開業務頁就講，不看這週的空位（方絢 12/26「1年3月 還沒看到」，跟 featq.js tapLate 同一個做法）
const astDue = () => !S.ast && (S.day >= AST_NUM.day || (S.gen || 1) > 1) && featOn('biz') && !bzNb() && !fnwAt('biz') /* 「業務還能做更多」直接開了、還沒講：先講那張 */ /* 應酬、幫忙開了才介紹：用完時才有別的事能做 */ && (astLate() || (S.featNew ? slotOk() : S.featWk !== dk()) && S.featHd !== dk() && !dsFirst() && !g5ArmWk() && !zgHold() && !(S.tut && S.tut.on && S.tut.m1 && !S.tut.wh && S.day <= 3) /* 第 3 個月初「接下來會碰到的事」先講 */) /* 這週的空位用完了、有別的大事：下次再說（featq.js 同一套） */ && !S.agOut && !S.agPend && !S.needPick;
function astIntro(then){ if (!astDue()) return false;
  if (AST_IN || S.q || (S.tut && S.tut.on && (S.tut.fk || S.tut.line)) || (typeof DR !== 'undefined' && DR) || !then && popBusy() || document.querySelector('#opCv, #mission.on, #end.on, #dying.on, #evp.on, #thea')) return false;
  popMark(); flipCard(IC('閃電', 5), '你的體力', [`出門找人，每一趟用 1 格體力。最多存 ${AST_NUM.max} 格。`, `現實時間每 ${AST_NUM.min} 分鐘補 1 格，關掉遊戲也會補。`], () => {
    if (!S.ast) { S.ast = { n:AST_NUM.max, t:tNow() }; if (!astLate()) slotTake(); save(); } if (astPage()) renderSheet(); if (then) then(); }); return true; }
{ const b0 = bizBtn; bizBtn = function(v){ return v.startsWith('k_') && astIntro(() => b0(v)) ? undefined : b0(v); }; }   // 從經紀人頁、線索直接點進「去找誰」的：先介紹，看完接著開那張小卡
// 業務頁右上「？」：介紹過才多這一條
const AST_HELP = ['閃電', '你的體力', AST_TIP];
function astHelp(){ const L = PG_HELP['quest/biz'], i = L.indexOf(AST_HELP); if (S.ast && i < 0) L.splice(2, 0, AST_HELP); else if (!S.ast && i >= 0) L.splice(i, 1); }
let AST_T = '';
setInterval(() => { try { if (!S || !H() || offline || OFFP) return; astHelp(); if (!astPage()) { AST_IN = 0; AST_T = ''; return; } if (!S.ast) { astIntro(); return; }
  const A = ast(), t = `${A.n}_${astLeft()}`; if (t === AST_T) return; const was = AST_T; AST_T = t; if (!was) return;   // 數字變了才重畫那幾個字
  const r = document.querySelector('.astr'); if (r) { if (was[0] === '0' && A.n > 0) renderSheet(); else r.innerHTML = astIn(); }
  const g = document.querySelector('#mission.on #mBox .astw, #mission.on #mBox .astg'); if (g) bzWho(); } catch (e) { console.error(e); } }, 500);
