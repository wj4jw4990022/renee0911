// §F2-體力　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · agsta.js：你的體力＝可以出門談幾次案子（方絢 12/24「經紀人體力值=可以談幾次委託」「我希望以現實時間算」→ 選「5 格，每 30 分鐘補 1 格」）
//   只有出門談案子用 1 格；應酬、免費幫忙、上課、公會板、陪他、故事都不用。廣告不能補；鑽石可以買（方絢 12/24「或是買經濟人體力」），鑽石還沒做，先留位置
//   第 3 個月起、「業務還能做更多」（應酬、幫忙）開了以後，第一次打開業務頁才介紹，看完那張卡才開始算（S.ast 還沒有＝不限制）
'use strict';
// ================= 要調數值，只改這一張表 =================
const AST_NUM = { max:5, min:30, day:2 };   // 最多幾格、現實幾分鐘補 1 格、第幾個月起介紹（2＝第 3 個月）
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
const astNo = () => `再 ${astLeft()} 分鐘可以談`;
function astUse(){ const A = ast(); if (!A || A.n < 1) return; if (A.n >= AST_NUM.max) A.t = Math.max(A.t, tNow()); A.n--; }   // 滿的時候用掉才開始等

// ================= 用鑽石買：先留位置，ready 回 false，按鈕不出現 =================
// 之後接鑽石：ready＝鑽石做好了沒；pay(n)＝扣 n 顆，扣成功回 true。5 顆補滿、一天最多 2 次（方絢 12/24「可以」）
const AST_BUY = { gem:5, max:2, hour:6, ready:() => false, pay:() => false };
const astBuyD = () => { const t = tNow(); return Math.floor((t - new Date(t).getTimezoneOffset() * 6e4 - AST_BUY.hour * 36e5) / 864e5); };   // 現實一天，早上 6 點換（跟副本入場券一樣）
const astBuyN = () => { const b = S.ast && S.ast.b, d = astBuyD(); return Math.max(0, AST_BUY.max - (b && b.d >= d ? b.n : 0)); };   // 今天還能買幾次；時間往回調不會多
const astBuyOk = () => { const A = ast(); return !!A && A.n < 1 && AST_BUY.ready() && astBuyN() > 0; };   // 用完了才出現
const astBuyBtn = () => astBuyOk() ? `<button class="pb ns ofc" data-bz="astbuy">用 ${AST_BUY.gem} 顆鑽石補滿 ${AST_NUM.max} 格 ›</button>` : '';
function astBuyPop(){ if (!astBuyOk()) return; const full = (S.queue || []).length >= Q_MAX;
  bzPop(`<div class="f16 bzc">花 ${AST_BUY.gem} 顆鑽石，把你的體力補滿 ${AST_NUM.max} 格。今天還能買 ${astBuyN()} 次。</div>${full ? '<div class="f14 mu bzc">他的排程已經滿了，現在談回來的案子還排不進去。</div>' : ''}<div class="bzbt"><button class="pb" data-bz="no">先不要</button><button class="pb au" data-bz="astpay">補滿</button></div>`, '補滿你的體力', '閃電'); }
function astBuy(){ if (!astBuyOk() || !AST_BUY.pay(AST_BUY.gem)) return false; const A = S.ast, d = astBuyD(); A.b = A.b && A.b.d >= d ? { d:A.b.d, n:A.b.n + 1 } : { d, n:1 }; A.n = AST_NUM.max; A.t = Math.max(A.t, tNow()); save(); closeMission(); renderSheet(); return true; }
{ const b0 = bizBtn; bizBtn = function(v){ if (v === 'astbuy') return astBuyPop(); if (v === 'astpay') return astBuy(); return b0(v); }; }

// ---------- 畫面 ----------
const AST_TIP = `出門談一次案子用 1 格，最多存 ${AST_NUM.max} 格。現實時間每 ${AST_NUM.min} 分鐘補 1 格，關掉遊戲也會補。應酬、免費幫忙、上課不用體力。`;
const astTx = () => { const A = ast(); return A.n >= AST_NUM.max ? '全滿' : `再 ${astLeft()} 分鐘補 1 格`; };
const astIn = () => { const A = ast(); return `<span class="astp">${Array.from({ length:AST_NUM.max }, (_, i) => IC('閃電', 1.5, i >= A.n)).join('')}</span><span class="astt"><b>你的體力 ${A.n}／${AST_NUM.max}</b><small>${astTx()}</small></span><span class="hq"${TIPA('問號', '你的體力', AST_TIP)}>${IC('問號', 2)}</span>`; };
const astRow = () => S.ast ? `<div class="pb ns ofc astr">${astIn()}</div>${astBuyBtn()}` : '';   // 業務頁最上面那一行
const astGoTx = a => { const A = ast(); return A && a === 'talk' && A.n > 0 ? `<div class="f14 mu bznt astg">出發後，你的體力剩 ${A.n - 1} 格</div>` : ''; };   // 出發按鈕上面那一行

// ---------- 第一次打開業務頁：兩頁介紹 ----------
let AST_IN = 0;   // 這次打開業務頁已經看過別的介紹：一次只講一樣，下次再打開才講這張
const astPage = () => sheetT === 'quest' && SS('biz');
const astDue = () => !S.ast && (S.day >= AST_NUM.day || (S.gen || 1) > 1) && featOn('biz') && !bzNb() /* 應酬、幫忙開了才介紹：用完時才有別的事能做 */ && S.featWk !== dk() && S.featHd !== dk() /* 這週開過別的新東西：下週再說 */ && !S.agOut && !S.agPend && !S.needPick;
function astIntro(then){ if (!astDue()) return false;
  if (typeof fnwAt === 'function' && fnwAt('biz')) { AST_IN = 1; return false; }
  if (AST_IN || S.q || (S.tut && S.tut.on && (S.tut.fk || S.tut.line)) || (typeof DR !== 'undefined' && DR) || !then && popBusy() || document.querySelector('#opCv, #mission.on, #end.on, #dying.on, #evp.on, #thea')) return false;
  popMark(); flipCard(IC('閃電', 5), '你的體力', [`出門談一次案子，會用掉你 1 格體力。最多存 ${AST_NUM.max} 格。`, `現實時間每 ${AST_NUM.min} 分鐘補 1 格，關掉遊戲也會補。`], () => {
    if (!S.ast) { S.ast = { n:AST_NUM.max, t:tNow() }; S.featWk = dk(); save(); } if (astPage()) renderSheet(); if (then) then(); }); return true; }
{ const b0 = bizBtn; bizBtn = function(v){ return v.startsWith('k_') && astIntro(() => b0(v)) ? undefined : b0(v); }; }   // 從經紀人頁、線索直接點進「去找誰」的：先介紹，看完接著開那張小卡
// 業務頁右上「？」：介紹過才多這一條
const AST_HELP = ['閃電', '你的體力', AST_TIP];
function astHelp(){ const L = PG_HELP['quest/biz'], i = L.indexOf(AST_HELP); if (S.ast && i < 0) L.splice(2, 0, AST_HELP); else if (!S.ast && i >= 0) L.splice(i, 1); }
let AST_T = '';
setInterval(() => { try { if (!S || !H() || offline || OFFP) return; astHelp(); if (!astPage()) { AST_IN = 0; AST_T = ''; return; } if (!S.ast) { astIntro(); return; }
  const A = ast(), t = `${A.n}_${astLeft()}`; if (t === AST_T) return; const was = AST_T; AST_T = t; if (!was) return;   // 數字變了才重畫那幾個字
  const r = document.querySelector('.astr'); if (r) { if (was[0] === '0' && A.n > 0) renderSheet(); else r.innerHTML = astIn(); }
  const g = document.querySelector('#mission.on #mBox .astw, #mission.on #mBox .astg'); if (g) bzWho(); } catch (e) { console.error(e); } }, 500);
