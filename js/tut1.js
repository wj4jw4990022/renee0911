// §新-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.58 新手第一個月（開發者 12/17「新手的第一個月完全走新手教學模式，不加入突發事件，有一套固定的走法」→ 提案第 2 版「做」）
// 提案：專案資料夾 新手第一個月/新手第一個月_教學路線_提案.md；規格樹「新手教學」第一個月那條
// S.tut.m1＝這局走新手第一個月（新開的第一代才有；開場第一題問要不要教，選不用就關掉）
// 第一個月（S.day 0）：不擲突發事件、問題不倒數、他不自己接案、布告欄固定 1 件（第 3 週再補 1 件）、不會累倒或受重傷、功能照週開、黃框出來時鐘停住
// 黃框 9 步：1 回話、2 點他、3 接委託、6 點頭上泡泡、8 打造、9 約吃飯、7 排休假、4 出門談案子、5 帶回來的案子（tut.js 的 TUT 加 6～9）
const t1On = () => !!(S && S.tut && S.tut.on && S.tut.m1 && S.day < 1 && (S.gen || 1) === 1);   // 新手期離開遊戲不補算時間（data.js offNewbie，§A1-4 離線-1）
// v22.70（開發者 12/19 選「只關教學，保護留著」）：開場選「不用，我很熟了」只關教學（黃框、他的解說、固定的教學安排），保護照留：不擲突發事件、問題不倒數、不會累倒、受重傷和倒下只算輕傷（S.tut.safe）
// v22.70（開發者 12/18 選「新手階段拉長到 2 個月」）：第 2 個月（S.day 1）也算新手期：t2On＝有教學的第 2 個月，tNew＝新手期（第 1～2 個月）
const t2On = () => !!(S && S.tut && S.tut.on && S.tut.m1 && S.day === 1 && (S.gen || 1) === 1), tNew = () => t1On() || t2On();
const t1Safe = () => !!(S && S.tut && (tNew() || S.tut.safe && S.day < 2 && (S.gen || 1) === 1));   // 保護（不擲突發、問題不倒數、不會累倒、只受輕傷）到第 2 個月結束
const t1Hr = () => typeof hourOf === 'function' ? hourOf() : 12;
// v22.65（開發者 12/17「一次只開一個東西」「玩家是新手，不可以一次塞太多資訊給他，要一步一步來」→ 選「照提案改」，提案 新手第一個月/一次只開一個東西_提案.md）
// 第一個月所有新東西排同一條隊：黃框那一步、他說給你聽的那一句、新功能卡、他問你的問題，一樣結束後隔 2 小時（遊戲時間，一般速度約 11 秒）才來下一樣
const T1_GAP = DAY_SEC * 2 / 24, t1Now = () => dk() * DAY_SEC + (S.t || 0);
let t1GapR = 0;   // 試跑 12/17：他睡著、開快轉時 2 小時一下就過，另外至少隔 4 秒真的時間（只記在這次開著的頁面）
function t1Gap(){ if (S && S.tut && tNew()) { S.tut.gapAt = t1Now(); t1GapR = performance.now(); } }
function t1Free(){ if (!tNew()) return true; if (t1GapR && performance.now() - t1GapR < 4000) return false; const g = S.tut.gapAt, n = t1Now(); return !g || n < g || n - g >= T1_GAP; }
{ const d0 = tutDone; tutDone = function(n){ const had = S && S.tut && (S.tut.d || []).includes(n); d0(n); if (!had) t1Gap(); }; }
{ const a0 = answer; answer = function(i, silent){ const q = S && S.q; a0(i, silent); if (q && S.q !== q) t1Gap(); }; }
// 黃框出來、說話框看得到時，時鐘停住（main.js uiHold）；按 ✕ 收起來就照走
function tutHold(){ if (offline || !tNew() || !tutCur || tutX) return false;
  try { const el = tutCur.at()[0]; if (el instanceof Element && (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.classList.contains('gy'))) return false; } catch (e) { return false; }   /* 要按的那顆按不下去就不停鐘（檢查員 3） */ const G = document.getElementById('tutG'), B = document.getElementById('tutB'); return !!(B && !B.hidden && (tutCur.line || (G && !G.hidden))); }

// ---------- 開場第一題：要不要新手教學（決定 C：不用教就整個教學關掉，照現在的規則） ----------
// v22.70（開發者 12/18「第一個問題，應該是要不要新手教學」）：簽下他、進村子之後第一題就問（life.js pickHero），答完才問「先從草原開始」
const T1_ASK = '老闆，你以前當過經紀人嗎？要不要我一步一步教你？', T1_OPTS = ['要，教我', '不用，我很熟了'];
// v22.70（開發者 12/19 選「拿掉，他自己去草原」）：不再問「先從草原開始」，答完這題他就自己出門去草原
// §新-1 v23.06（第一階段檢查 12/21，方絢選「不回家，直接去草原」）：答完他直接往村口走、名牌寫去草原，不回家吃早餐（原本走不到家、早餐時間就過了）；h.noBf＝這天的早餐跳過（map.js routineNow）
// §新-1 v23.06（方絢選「改一句接不說話的」）：選「不說話」時他照要教的走，但話接得上
QH.t1Ask = function(i){ const h = H(); if (!S.tut) return; const go = h && h.act === 'idle' && hourOf() < 12 && h.bedDays <= 0;
  if (i === 1) { t1Off(); say(pickS(go ? ['好，那我就不囉嗦了。我先去草原。', '懂了，老手。那我先去草原打打看。'] : ['好，那我就不囉嗦了。', '懂了，老手。那我照自己的步調來。'])); }
  else if (i < 0) say(go ? '……那我就當你要學了。我先去草原看看。' : '……那我就當你要學了。');
  else say(pickS(go ? ['好，我邊做邊教你。那我先去草原看看。', '沒問題，一件一件來。我先去草原看看。'] : ['好，那我邊做邊跟你說。', '沒問題，我一件一件教你。']));
  if (go) { h.noBf = dk(); startHunt(0); } if (typeof tutDraw === 'function') tutDraw(); if (typeof save === 'function') save(); };
// §新-1 v23.06（第一階段檢查 12/21 第 4 條）：關掉教學的入口（開場選「不用，我很熟了」、教學框 ✕「整個教學都關掉」、設定頁開關）都走這裡：教學關掉、選單全開、布告欄換一般的；新手保護照留到第 2 個月底（t1Safe 看 S.tut.safe）
function t1Off(){ if (!S.tut) return; const nb = (S.gen || 1) === 1 && S.day < 2; S.tut.on = 0; S.tut.m1 = 0; if (nb) S.tut.safe = 1; S.tut.line = null; S.tut.lq = []; S.tut.fk = null;
  if (nb) { const o = S.featOpen = S.featOpen || []; (typeof FEAT_V3 !== 'undefined' ? [8, 9, 26, 10, 6, 27 /* 收支、名聲、人際、上課、回憶、信箱也一起開 */, ...FEAT_V3] : []).forEach(x => { if (!o.includes(x)) o.push(x); }); S.shFull = 1; /* 商店的卷軸、賣東西 */ }   /* 選單一開始全開：只在前兩個月（第二輪第 4 條：第 3 個月起按 ✕ 只關教學，小功能照原本的卡一張一張開） */
  tutCur = null; if (nb && S.day < 1 /* v23.09（第二輪第 14 條）：第 2 個月關教學不重抽，那 2 件好打的留著 */ && !(S.queue || []).length) refreshOffers();   /* 布告欄換回一般的（檢查員 10） */ }
function t1AskTick(){ if (!S || !S.tut || !S.tut.m1 || S.tut.asked || !H() || !tutHas('d', 1) || S.q || offline || S.day > 0) return;   // 舊存檔（答完草原那題、還沒問過）補問；新局在 pickHero 就問了
  S.tut.asked = 1; ask('t1Ask', T1_ASK, T1_OPTS, {}, 2); }

// ---------- 布告欄固定 1 件：草原第 1 層、最好打的（v22.70，開發者 12/18 選「布告欄一件」、12/19 選「第 3 週再補一件」） ----------
{ const r0 = refreshOffers; refreshOffers = function(){ r0(); try { const m2 = !t1On() && !!(S && S.tut && S.tut.on && S.tut.m1 && S.day === 1 && (S.gen || 1) === 1); if (!t1On() && !m2) return;   /* v22.70（開發者 12/19 選「布告欄 2 件好打的，掉寶照一般」）：新手第 2 個月布告欄固定 2 件最好打的；寶箱、零件照一般 */ const U = new Set([...(S.queue || []), ...(S.qDone || []), H() && H().mission].map(q => q && q.n));   /* v22.77（新手試玩 v22.75）：他正在做的那件也算接過，第 3 週補的不再補到同名的（試玩看到兩件一模一樣的懷錶，接了兩次） */
  const f = (S.offers || []).filter(o => !o.biz && !o.vg && !o.post && o.z === 0 && isFight(o)).sort((a, b) => (U.has(a.n) - U.has(b.n)) || (a.D || 0) - (b.D || 0)).slice(0, m2 ? 2 : 1);   // 第 3 週補的那件，先挑名字沒接過的
  if (f.length) S.offers = (S.offers || []).filter(o => o.biz || o.vg).concat(f); } catch (e) { console.error(e); } }; }

// ---------- 點他跳出來的按鈕（v22.70，開發者 12/19 選「新手期間教到才出現」）：新手教學期間只有教到的「加油」（在外面）、「互動」（在村子裡）；休息、換地方、方針、檔案、回村、加班、撤退、回家睡、採集日等教學結束才出現 ----------
const T1_CMD = ['cheer', 'talk'];
{ const c0 = cmdOptions; cmdOptions = function(h){ const L = c0(h); if (!t1On()) return L; const f = L.filter(o => T1_CMD.includes(o[0])); return f.length ? f : L; }; }

// ---------- 不會受重傷、不會累倒 ----------
{ const n0 = nearDeath; nearDeath = function(why, z){ if (t1Safe()) { if (!clinicOn() && !(S.tut && S.tut.nd1)) H().m1Say = dk(); /* §D4-2c 第一個月：講了「差點沒命」那句就不再講「還好藥水夠」 */ injure('light', why);
    // v22.70（開發者 12/19 選「打到沒血時他講一句」）：第一次打到沒血，他講一次「差點沒命、之後不會這麼好運」，讓你知道第 3 個月起打輸會真的重傷；有教學的走教學框那一句（T1L.nd），選「不用教」的直接講
    if (S.tut && !S.tut.nd1) { S.tut.nd1 = 1; if (!t1On()) { const q0 = SAYQ; SAYQ = null; try { TALKN++; say(T1L.nd[0]); } finally { TALKN--; SAYQ = q0; } } }
    return; } return n0(why, z); }; }   // 打到沒血也只是輕傷，不倒下、不瀕死（檢查員 4）
{ const j0 = injure; injure = function(kind, why){ if (kind === 'heavy' && t1Safe()) kind = 'light'; return j0(kind, why); }; }

// ---------- 教學帶著做的第一件：空著的、缺最少的那一格；怪只掉自己的零件，還缺的材料到打造那一步由鐵匠老葛送（方絢 12/26「為什麼打史萊姆會掉稻草」「應該是要做裝備時，鐵匠鋪送他材料」） ----------
function t1Slot(){ const h = H(); if (S.tut.sl && CRAFT_SLOTS.includes(S.tut.sl)) return S.tut.sl; const g = gearOf(h) || {};
  const L = CRAFT_SLOTS.filter(s => s !== 'sub' || subOf(h)), em = L.filter(s => !g[s]);
  const best = (em.length ? em : L).slice().sort((a, b) => smLack(a, 0) - smLack(b, 0))[0]; S.tut.sl = best; return best; }
// 送不送：有開教學的第一位勇者、一件都還沒做過。沒有月份限制（第 1、2 個月沒做成，第 3 個月以後還是送）；關掉教學就不送，缺的照一般的叫他去打
const t1Gift = () => !!H() && paceTut() && (S.gen || 1) === 1 && !S.tut.gf /* 送過了：只送一次，免得賣掉再來拿 */ && !tutHas('d', 8) && !(S.pc && S.pc.mk) && !Object.keys(H().made || {}).length /* 舊存檔做過的 */;
const t1GiftAt = (sl, z) => t1Gift() && z === 0 && sl === t1CraftSl(H());
const t1GiftL = sl => rcpOf(sl, 0).list.map(x => ({ k:x.k, n:x.n, h:Math.min(x.n, haveOf(x.k)) }));   // 要幾個、手上有幾個
// 「收下」小卡：老葛講一句、材料格子缺的是紅的 → 按「收下」當下就給、存檔 → 材料一個一個從老葛那裡飛進格子 → 換成一般的打造小卡
function t1GiftPop(back){ const L = t1GiftL(SM.sl); if (L.every(x => x.h >= x.n)) return false;
  smPop(`${smBub('第一件啊？缺的材料我送你。下次要自己打喔！')}<div class="smm t1gm">${L.map(x => `<div class="${x.h >= x.n ? 'ye' : 'no'}">${matImgTag(x.k, 32)}<span>${matName(x.k)}</span><b>${x.h}／${x.n}</b></div>`).join('')}</div><button class="smb" data-sm="gift">收下</button>`, '打造');
  const B = $('mBox'), bt = B.querySelector('[data-sm="gift"]'); if (!bt) return true;
  bt.onclick = () => { if (bt.disabled) return; bt.disabled = true;
    const T = L.flatMap((x, i) => Array(x.n - x.h).fill(i)); L.forEach(x => { const d = x.n - haveOf(x.k); if (d > 0) { if (isBody(x.k)) shelf()[x.k] = (shelf()[x.k] || 0) + d; else { S.mat = S.mat || {}; S.mat[x.k] = (S.mat[x.k] || 0) + d; } } }); S.tut.gf = 1; S.tut.sl = SM.sl; ev('good', '鐵匠', '老葛送了第一件裝備缺的材料'); save();
    const box = B.querySelector('.t1gm'), C = [...box.children], from = B.querySelector('.fgak .prf').getBoundingClientRect(), z = box.getBoundingClientRect().width / box.offsetWidth || 1, TM = []; let over = false;
    const end = () => { if (over) return; over = true; TM.forEach(clearTimeout); B.removeEventListener('click', skip, true); if (sheetT === 'gear') renderSheet(); if (box.isConnected && $('mission').classList.contains('on')) back(); }, skip = e => { if (e.target.closest('#popX')) { over = true; TM.forEach(clearTimeout); B.removeEventListener('click', skip, true); if (sheetT === 'gear') renderSheet(); return; } e.stopPropagation(); e.preventDefault(); end(); };
    const got = L.map(x => x.h), hit = i => { const x = L[i], c = C[i]; got[i]++; c.querySelector('b').textContent = `${got[i]}／${x.n}`; if (got[i] >= x.n) c.className = 'ye'; c.classList.remove('t1gh'); void c.offsetWidth; c.classList.add('t1gh'); if (typeof SFX === 'function') SFX('pick_mat', { near:1, r:1 + .06 * i }); };
    T.forEach((i, j) => TM.push(setTimeout(() => { if (!box.isConnected || !$('mission').classList.contains('on')) return end(); const im = C[i].querySelector('img, canvas'), to = im.getBoundingClientRect(), f = document.createElement('span'); f.className = 't1gf'; f.innerHTML = matImgTag(L[i].k, 32);
      f.style.setProperty('--gx', `${(from.left + from.width / 2 - to.left - to.width / 2) / z}px`); f.style.setProperty('--gy', `${(from.top + from.height / 2 - to.top - to.height / 2) / z}px`); C[i].appendChild(f); f.style.left = im.offsetLeft + 'px'; f.style.top = im.offsetTop + 'px'; TM.push(setTimeout(() => { f.remove(); hit(i); }, 420)); }, 150 + j * 330)));
    TM.push(setTimeout(end, 150 + T.length * 330 + 700)); setTimeout(() => B.addEventListener('click', skip, true), 0); };
  return true; }

// ---------- 每一格的小檢查：體力底線、第 3 週有點累、約吃飯之後開人際、寶箱、問當過經紀人嗎 ----------
function t1Tick(){ try { if (!S || !S.tut || offline) return; if (!document.hidden) S.tut.hold = (typeof uiHold === 'function' ? uiHold() : tutHold()) ? 1 : 0;   /* v23.06（第一階段檢查第 21 條）：翻頁卡、互動選單開著（時鐘也停住）時關掉遊戲，回來一樣不補算 */   /* 教學框開著＝時鐘停住；離開再回來時不補算（main.js catchUp） */ t1AskTick(); if (!t1On()) { const h = t1Safe() && H(); if (h && h.sta < 15) h.sta = 15; if (h && t2On()) t2Tick(h); if (H()) t3Tick(H()); return; } const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (h.sta < 15) h.sta = 15;   // 第一個月不會累倒（體力 0 才倒）
  if (!S.tut.chest && (((h.bag || []).length) || (S.ware || []).length)) S.tut.chest = 1;   // 撿過寶箱了（loot.js chestMul 看這個：沒撿過寶箱掉得多；檢查員 12/17）
  if (!S.tut.bq1 && wkOf() >= 1 && !S.q && !S.agOut && heroMap(h) === 'vil' && ['idle', 'home'].includes(h.act) && !isAsleep() && t1Hr() >= 17.5 && t1Hr() < 20 /* 檢查員 12/18：晚上那次最晚 20 點、睡了不問 */ && !(S.bq && S.bq.q)) t1Dq(h, 'pm');   // v22.65：頭上冒東西被隊伍擋掉時（檢查員 A），空下來再問
} catch (e) { console.error(e); } }
// v22.70（開發者 12/18 選「排休假移到第 2 個月」）：第 2 個月第 2 週傍晚固定「有點累」一次（體力降到 40），排程開、教排休假
function t2Tick(h){ if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  // §新-1 v23.06（第一階段檢查 12/21 第 2、11 條）：只在傍晚（17:30～21:00）他在村子、沒在做委託、沒躺病床、你也沒出門時才「有點累」；那晚沒教到排休假（排程卡被別的擋住、他晚回），過了 21 點就收回，等下一個傍晚再來，不在早上他精神好時說累
  if (S.tut.tired && tutHas('k', 7)) S.tut.tired = 0;   /* v23.06 第二輪第 1 條：排休假那步按「這步先不用」＝這件事結束，不再每天傍晚累 */
  if (S.tut.tired && !tutHas('d', 7) && !(tutCur && tutCur.n === 7) && (S.tut.tiredD !== dk() || t1Hr() >= 21)) { S.tut.tired = 0; S.tut.s = (S.tut.s || []).filter(k => k !== 'tired'); }   /* 隔天傍晚重來時，「有點累」那句也重講 */
  if (!S.tut.tired && featOn('sch') /* v23.09：排程開了才會累，不然教不了、每天傍晚白累 */ && !tutHas('d', 7) && !tutHas('k', 7) && wkOf() >= 1 && t1Hr() >= 17.5 && t1Hr() < 21 && heroMap(h) === 'vil' && !['mission', 'bed'].includes(h.act) && h.bedDays <= 0 && !S.agOut && !isAsleep()) { S.tut.tired = 1; S.tut.tiredD = dk(); }   /* v23.06 第二輪第 7 條：先只記「今晚要累」，體力等「有點累」那句真的講出來才降（下面 tutSayTick） */
  if (S.queue.some(it => it.kind === 'rest' && it.by !== 'hero') && S.tut.tired && !tutHas('d', 7)) tutDone(7); }
// §新-1 v23.07（方絢 12/21 OK 事件順序表）：第 2 個月整個月他都沒說累（例如受傷住院），第 3 個月他第一次自己說「有點累」（體力不到 45，tut.js TUT_SAY tired）時補教一次排休假；他睡了、精神回來了就不教
//   檢查員 1、2：第 3 個月一開始把第 2 個月留下的「說過有點累」清掉；補教只在他這個月、今天真的說了累的那天，教過或排了休假就記完成（只教這一次）
//   第二輪檢查員 1：說累那天黃框出不來（他睡了、你出門、有問題沒回），等下一個傍晚他在村子時再出；黃框真的出來過、那天沒排就算教過了
const t3Tired = () => !!(S && S.tut && S.tut.on && S.tut.m1 && S.day === 2 && (S.gen || 1) === 1 && S.tut.tiredSayM === 2 && !S.tut.t3done && (S.tut.tiredSayD === dk() || t1Hr() >= 17.5 && t1Hr() < 21 && heroMap(H()) === 'vil') && !isAsleep());
// 檢查員 3：說完「有點累」6 秒，黃框才出來（原本靠排程卡等的 6 秒）
let T1_TIREDMS = 0; const t1TiredWait = () => !T1_TIREDMS || performance.now() - T1_TIREDMS >= 6000 || performance.now() < T1_TIREDMS;
{ const s1 = tutSayTick; tutSayTick = function(){ const had = !!(S && S.tut && tutSaid('tired')); s1(); if (S && S.tut && !had && tutSaid('tired')) { T1_TIREDMS = performance.now(); S.tut.tiredSayD = dk(); S.tut.tiredSayM = S.day; } }; }
function t3Tick(h){ const T = S.tut; if (!T || !T.on || !T.m1 || (S.gen || 1) !== 1 || S.day < 2) return;
  if (!T.t3i) { T.t3i = 1; T.tired = 0; if (!tutHas('d', 7) && !tutHas('k', 7)) T.s = (T.s || []).filter(k => k !== 'tired'); }
  if (S.day === 2 && tutCur && tutCur.n === 7) T.t3sh = dk(); if (T.t3sh != null && T.t3sh !== dk() && !tutHas('d', 7)) T.t3done = 1;
  if (S.day === 2 && T.tiredSayM === 2 && !tutHas('d', 7) && !tutHas('k', 7) && S.queue.some(it => it.kind === 'rest' && it.by !== 'hero')) tutDone(7); }
setInterval(t1Tick, 400);
// v22.70（開發者 12/19 選「第一眼只留他的問題」）：新手第一個月剛進村子，只看得到地圖、左上那張、他的問題和教學框；
//   訊息列：第 1 步（回他話）做完才出來（你的回答會寫進去）；選單「新」：第 2 步做完、要教你按選單接委託時才出來；鈴鐺紅點：第 3 步（接委託）做完、他講鈴鐺那句之前才出來
function t1Hide(){ const a = $('app'); if (!a) return; const on = !!(S && S.tut && t1On()), ok = n => tutHas('d', n) || tutHas('k', n);
  a.classList.toggle('t1nf', on && !ok(1)); a.classList.toggle('t1nn', on && !ok(2)); a.classList.toggle('t1nb', on && !ok(3));
  a.classList.toggle('t1nq', t1Safe()); }   // v22.70（開發者 12/19 選「新手期間拿掉那條線」）：新手期間問題不倒數，問題框底下的倒數線也不畫；倒數開始後第一次沒回到，他講一次那條線是倒數（sim.js answer）
setInterval(() => { try { t1Hide(); } catch (e) {} }, 200);
// 第 3 週（wk 2）一早，布告欄空了就再補 1 件最好打的；第一週那件還沒接就不補（v22.70，開發者 12/19 選「第 3 週再補一件」）
setInterval(() => { try { if (S && S.tut && !offline && t1On() && wkOf() >= 2 && !S.tut.b3) { S.tut.b3 = 1; if (!(S.offers || []).some(o => !o.biz && !o.vg && !o.post)) { refreshOffers(); if (typeof renderAll === 'function') renderAll(); } } } catch (e) {} }, 2000);
// §新-1a v23.32（方絢 12/23「照順序表做」）：第一件當天就做完，第 2 週一早布告欄空了也補 1 件（原本空到第 3 週，他沒東西可問）
setInterval(() => { try { if (S && S.tut && !offline && t1On() && wkOf() >= 1 && !S.tut.b2) { S.tut.b2 = 1; if (!(S.offers || []).some(o => !o.biz && !o.vg && !o.post)) { refreshOffers(); if (typeof renderAll === 'function') renderAll(); } } } catch (e) {} }, 1000);
// 第 2 個月一開始，布告欄換成 2 件最好打的（第一個月只有 1 件，第 3 週再補 1 件；第 3 個月起換回一般的；檢查員 10）
setInterval(() => { try { if (S && S.tut && S.tut.m1 && S.day >= 1 && !S.tut.m2 && !offline) { S.tut.m2 = 1; refreshOffers(); }
    if (S && S.tut && S.tut.m1 && S.day >= 2 && !S.tut.m3 && !offline) { S.tut.m3 = 1; refreshOffers(); } } catch (e) {} }, 2000);
// §新-1a v23.32（試跑 12/23：選「不用教」又每週都接的，第 1 個月就把 3 件做光，一般的 5 個月才換一批，第 2 個月起板子一直空著、他也不問）：選「不用教」的，第 2、3 個月一開始板子空了也換一批
setInterval(() => { try { if (!S || !S.tut || offline || !H() || S.tut.m1 || !S.tut.safe || (S.gen || 1) > 1 || ![1, 2].includes(S.day) || S.tut.nb === S.day) return; S.tut.nb = S.day;
  if (!(S.offers || []).some(o => !o.biz && !o.vg && !o.post)) { refreshOffers(); if (typeof renderAll === 'function') renderAll(); if (typeof save === 'function') save(); } } catch (e) { console.error(e); } }, 1000);
Object.assign(ME_SAY, { '要，教我':'要，你教我一下吧', '不用，我很熟了':'不用啦，我很熟了', '去吧，喝一杯':'去吧，好好喝一杯', '去吧，走走也好':'去吧，走走也好', '今晚早點休息':'今晚早點休息吧' });

// ---------- 第 2 週晚上固定一個頭上「？」泡泡（隨機的泡泡第一個月不出） ----------
DQ.push({ id:'t1eat', pm:1, c:() => false, t:() => '老闆，今晚想去酒館喝一杯，可以嗎？', o:['去吧，喝一杯', '今晚早點休息'], def:0,
  r:[h => { h.lzWant = { day:dk(), k:(h.wallet || 0) >= 30 ? 'drink' : 'walk' }; adj('mood', 4); }, h => { h.lzWant = { day:dk(), k:'sleep' }; adj('mood', -1); }] });
function t1Dq(h, slot){ if (!t1Free() || tutCur || S.tut.line || S.tut.fk || S.agOut) return false; if (slot !== 'pm' || wkOf() < 1 || S.tut.bq1 || (h.date && h.date.day === dk())) return false;   /* 試跑 12/17：約了吃飯那晚不再問「想去酒館喝一杯」；v22.70（開發者 12/19 選「固定第 2 週他回村那晚」）：第 2 週起他回到村子的第一個傍晚問，不再改早上 */ const q = DQ.find(x => x.id === 't1eat'); if (!q) return false;
  S.tut.bq1 = 1; S.tut.bq1w = dk(); S.bqTip = 1; const poor = (h.wallet || 0) < 30;   // §I2-3 v22.84（Duet 五局第 1 局：答應去酒館，他卻說「今天花太多了」去散步）：錢包不夠喝酒，改問散步
  ask('daily', poor ? '老闆，今晚想去河邊散散步，可以嗎？' : q.t(h), poor ? ['去吧，走走也好', '今晚早點休息'] : typeof dqOpts === 'function' ? dqOpts(q) : q.o, { id:q.id }, 1); return true; }
{ const o0 = bqOpen; bqOpen = function(){ const was = tutCur && tutCur.n === 6; o0(); if (was && S.q && (S.q.data || {}).id === 't1eat') tutDone(6); }; }

// ---------- 新的黃框（tut.js TUT 的第 6～9 步） ----------
const t1MealI = () => TALK.findIndex(t => t.k === 'meal');
TUT.push(
  { n:6, when:() => t1On() && !S.q && !S.agOut /* 12/18 討論決定 1：你出門談案子時先不教，回事務所再教 */ && !!$('bqb') && !bqHide() /* 路上聊天時「？」先收著，冒出來才教 */ && !!(S.bq && S.bq.q && (S.bq.q.data || {}).id === 't1eat') && !sheetT,
    at:() => [$('bqb'), '頭上冒東西，點一下。'] },
  { n:7, when:() => (t2On() && !!S.tut.tired || t3Tired()) && tutSaid('tired') && t1TiredWait() /* v23.06 第二輪第 7 條：「有點累」講了才教 */ && H().act !== 'bed' && !S.agOut /* v23.06：躺病床、你出門時不教 */ && !isAsleep() /* v23.09（第二輪第 12 條）：睡著時不出黃框 */ && (typeof featOn !== 'function' || featOn('sch')) /* v22.70：選單的「排程」先開（新功能卡）才教 */ && !S.queue.some(it => it.kind === 'rest') && S.queue.length < Q_MAX && !S.q /* v22.90（五局試玩：新功能卡說「照黃框按」，他在做委託就沒黃框）：做委託時也教 */,
    at:() => { const r = document.querySelector('#mBox [data-sq="rest"]'); if (r) return [r, '按「排休息」。'];
      if (sheetT === 'quest' && SS('sch')) { const c = [...document.querySelectorAll('#shB [data-sc]')].find(b => !/：/.test(b.getAttribute('aria-label') || '') && !b.classList.contains('now')) || document.querySelector('#shB [data-sc]'); if (c && c.offsetParent) return [c, '點一格空的週。'];
        const ck = [...document.querySelectorAll('#shB [data-ck]')].find(r => /接下來/.test(r.textContent)); return [ck || null, '點「接下來 12 週」。']; }   // 試跑 12/17：排程頁改成小卡後，週曆收在「接下來 12 週」裡面，要先點開
      if (sheetT === 'menu') return [document.querySelector('[data-mb="sch"]'), '按「排程」。'];
      if (sheetT) return [null, ''];
      return [$('bMenu'), '我有點累，幫我排一週休假？']; } },
  { n:8, when:() => (t1On() || t2On() && heroMap(H()) === 'vil' && t1Hr() >= 15 && t1Hr() < 22 && H().act !== 'mission' && !isAsleep() /* 檢查員：第 2 個月只在傍晚他在村裡時教，白天讓新功能卡出來 */) /* v22.90：同上，第一個月沒教到打造，第 2 個月先教打造再教吃飯 */ && typeof featOn === 'function' && featOn('craft') && !S.q && !S.agOut && t1CraftPay() /* v23.06（第一階段檢查第 14 條）：你出門時、錢不夠做那件時先不教；第 2 個月不管約吃飯教過沒都補教 */ && !(H().gjob) && (t1Gift() || t1Make()),
    at:() => { const g = document.querySelector('#mission.on #mBox [data-sm="go"]'); if (g) return [g, '按「打造」。']; const gf = document.querySelector('#mission.on #mBox [data-sm="gift"]:not([disabled])'); if (gf) return [gf, '按「收下」。'];
      if (document.querySelector('#mission.on #mBox [data-sm]')) return [null, ''];   /* v23.32：小卡關掉後內容還留著，要看真的開著（原本按 ✕ 關掉打造小卡，教學框變空的、卡住，第 4 週的業務也教不到） */
      if (sheetT === 'gear' && SS('smith')) { const sl = t1CraftSl(H()); return [document.querySelector(`#shB [data-b="sm_s_${sl}"]`), '點這件。']; }
      if (sheetT === 'menu') return [document.querySelector('[data-mb="craft"]'), '按「打造」。'];
      if (sheetT) return [null, ''];
      return [$('bMenu'), t1Gift() && t1GiftL(t1CraftSl(H())).some(x => x.h < x.n) ? '幫我做件裝備，缺的材料老葛會送。' : S.tut.gf ? '材料齊了，幫我做件裝備。' : '幫我做件裝備，差的零件順便買就好。']; } },   // v23.04（Duet v23.03：說「素材夠了」，打造頁卻要先買兩樣）
  { n:9, when:() => (t1On() && (tutHas('d', 8) || tutHas('k', 8) || wkOf() >= 3) && ((tutHas('d', 6) || tutHas('k', 6)) && S.tut.bq1w !== dk() || wkOf() >= 3) && wkOf() >= 2 || t2On() /* §新-1 v22.90（五局試玩 v22.89 第 1 局：第 4 週受傷躺著、時間快轉到 2 月，約吃飯沒教到）：第一個月沒教到，第 2 個月接著教 */) &&   /* 試跑 12/17：先教頭上泡泡、隔天才約吃飯，不擠在同一晚 */ !S.q && !sheetT && t1Hr() >= 15 && t1Hr() < 22 && heroMap(H()) === 'vil' && H().act !== 'mission' && !isAsleep() && cmdOptions(H()).some(o => o[0] === 'talk') && !S.agOut && !(H().date && H().date.day === dk()) && t1MealI() >= 0 && !talkState(H(), TALK[t1MealI()]).off,
    at:() => { const tm = $('tmenu');
      if (tm) { if (talkPg !== 1) return [tm.querySelector('[data-pg="1"]'), '「交情」是約我出去。點這裡。']; return [tm.querySelector(`[data-ti="${t1MealI()}"]`), '約我吃飯，收工就去。']; }
      if ($('hmenu')) return [document.querySelector('#hmenu [data-cmd="talk"]'), '按「互動」。'];
      return [tutHero(), '今晚一起吃飯？點我。']; } });
{ const t0 = talk; talk = function(i){ const was = tutCur && tutCur.n === 9 && TALK[i] && TALK[i].k === 'meal'; t0(i); const d = H().date; if (was && d && d.day === dk() && d.k === 'meal') tutDone(9); }; }
{ const m0 = smithMake; smithMake = function(h){ const was = tutCur && tutCur.n === 8, sum = () => S.gold + Object.values(S.mat || {}).reduce((a, v) => a + v, 0), b = sum(); m0(h); if (was && sum() !== b) tutDone(8); }; }   // 錢或素材真的扣了才算做好（檢查員 1）
const t1CraftPay = () => { try { const h = H(), sl = t1CraftSl(h), R = rcpOf(sl, (typeof SM !== 'undefined' && SM.z) || 0), tot = R.gold + (t1GiftAt(sl, 0) ? 0 /* 老葛送 */ : bodyBuy(R).reduce((a, x) => a + x.g, 0)); return S.gold >= tot; } catch (e) { return true; } };   // 打造那件要的錢（含要買的本體）付得起
const t1Make = () => { const h = H(); return CRAFT_SLOTS.some(s => (s !== 'sub' || subOf(h)) && smLack(s, 0) === 0); };

// ---------- 第一個月他另外講的話（每句一句話；tut.js tutSayTick 照順序挑、兩句隔一小段） ----------
// ---------- 他說給你聽的話（開發者 12/17「勇者一直講話又跳很快，其實不太清楚要表達什麼」「字又很多」→ 選「照提案改」，提案 新手第一個月/新手教學_少講話_提案.md） ----------
// 第一個月只在事情剛發生時講這 9 句，一句一件事；講的時候時鐘停住、出現在下面的框，按「知道了」才繼續；講到哪個東西就框哪個。其他介紹按鈕的話第一個月不講
const T1L = { out:[() => H() && (H().act === 'mission' || mPhase(H()) === 'prep') ? '今天有案子，我先去做案子。' /* §A1 v22.84（Duet 五局第 5 局：他有案子卻說「沒案子的日子」） */ : (S.queue || []).some(q => q.kind !== 'rest') ? '排好的案子還沒輪到，我先去打怪。' : '沒案子的日子，我自己去打怪。', 'he'] /* v22.77（新手試玩：剛排了案子他卻說「沒案子的日子」） */, bar:['藍色那條是魔力，放技能會用掉。', 'mp'] /* v22.83（開發者 12/19：藍色是魔力不是體力） */, lv:['升級了！打得贏的案子讓我長最快。', 'he'],
  paid:[() => `報酬整筆先進事務所，月底再發我的勇者薪酬（${100 - cutOf('board')}%）。`, 'gold'], /* §G2-薪 v22.84 */
  mc1:['第一個月過完，要算帳了。事務所收多少、花多少，等一下看得到。', 'he'] /* 月結卡跳出來之前先講（方絢 12/26） */,
  bell2:['還有，右上角的鈴鐺。有事要你決定的時候它會亮，點它就看得到。', 'bell'] /* v23.07 第 2 個月講的鈴鐺 */,
  negoEnd:['談完了。這件接不接，由你決定。', 'he'] /* §新-1 v23.07（Duet v23.06 第 1 局：談完好處教學框直接不見）：收尾一句 */,
  pot:['這格是我身上的藥水。', 'pot'], pot2:['紅的補血，藍的補魔力，我會自己喝。', 'pot'] /* §D3 v23.06（第一階段檢查 12/21 E，方絢選「縮短成兩句」）：一句 18 字內，按了馬上接第二句 */ /* §D3 v22.84（Duet 五局第 2 局：魔力藥水沒人教；開發者 12/19「每個職業都要」） */ /* v22.83（AI 試跑 v22.80：框平常是綠的，寫「紅框」對不上；綠色 10 看不懂） */, wait:[() => S.tut.wt ? '那我現在就去！你看著就好。' : '排好了，輪到那天我自己去。你等著看就好。', 'he'], bizout:[() => `${typeof agName === 'function' ? agName() : '老闆'}，你出門跑業務的時候，我們沒辦法當面說話。要找我一樣點我，你說的話會變成訊息傳過來。`, ''] /* v22.83（AI 試跑 v22.80 第 75、81 步：新手沒發現「你」就是自己） */, bell:['鈴鐺亮了，就是有事要你決定。', 'bell'],
  nd:['剛剛差點沒命。之後可不會這麼好運。', 'he'], hurt:[() => S.tut.hurtT || '我受傷了，要躺幾天。', 'he'] };
TUT_SAY.push({ k:'nd', any:1, c:h => t1On() && !!S.tut.nd1 });
// v22.75（AI 試跑 v22.73，開發者 12/19「修」）：①排好第一件委託，黃框收掉後新手不知道下一步 → 他馬上講一句「你等著看就好」②紅框（藥水）原本等他第一次自己買藥才講，新手一直看不懂 → 第一次打倒怪講完體力條之後就講
{ const e1 = enqueue; enqueue = function(o){ const first = t1On() && !tutSaid('wait'); e1(o); const h = H();
  if (first && h && (S.queue.some(it => it.kind !== 'rest' && it.by !== 'hero') || h.act === 'mission')) { (S.tut.s = S.tut.s || []).push('wait'); if (typeof closeSheet === 'function' && sheetT) closeSheet();   /* 委託頁收起來，回地圖看他（試跑：委託頁一直開著，那句講不出來） */ S.tut.wt = h.act === 'mission' ? 1 : 0; if (S.tut.wt && !tutSaid('out')) S.tut.s.push('out');   /* §新-1a v23.32：當場出發，不再講「今天有案子，我先去做案子」 */ if (S.tut.line) (S.tut.lq = S.tut.lq || []).push('wait'); else S.tut.line = 'wait'; /* v23.06：前一句還沒講完就排在後面，不蓋掉 */ if (typeof tutDraw === 'function') tutDraw(); if (typeof save === 'function') save(); } }; }
{ const p0 = TUT_SAY.find(x => x.k === 'pot'); if (p0) { const c0 = p0.c; p0.c = h => c0(h) || (t1On() && tutSaid('out') && h.act !== 'bed' && !isAsleep()); } }   // v22.83（AI 試跑 v22.80：第 11 步就看到，第 41 步才講）：他第一次出門講完就講   // v22.70：新手期間第一次打到沒血（只算輕傷）之後講
// v22.70（開發者 12/19 選「拿掉月初結帳那句」）：第一個月最後一晚不再講「月初會結一次帳」，月結卡跳出來時他本來就會說
// §D2 v22.84（Duet 五局第 1 局：「藍色那條是魔力」箭頭指著他，沒指著藍條）：框他腳下那條藍的
const t1MpBar = () => { try { if (!tutHero() || typeof HERO_SCR === 'undefined' || !HERO_SCR || performance.now() - HERO_SCR.at > 800) return tutHero(); const r = cv.getBoundingClientRect(), fx = r.width / cv.width, fy = r.height / cv.height, k = HERO_SCR.r / 18;
  const x = r.left + HERO_SCR.x * fx, y = r.top + (HERO_SCR.y + 16.5 * k) * fy, W = 16 * k * fx, Hh = 5 * k * fy; return { getBoundingClientRect:() => ({ left:x - W, top:y - Hh, right:x + W, bottom:y + Hh, width:2 * W, height:2 * Hh }) }; } catch (e) { return tutHero(); } };
const t1El = w => w === 'he' ? tutHero() : w === 'mp' ? t1MpBar() : w === 'gold' ? $('gold') : w === 'pot' ? $('potChip') : w === 'bell' ? $('bell') : null;
const T1LS = { n:0, line:1, when:() => true, at:() => { const L = T1L[S.tut.line] || ['', '']; return [t1El(L[1]), typeof L[0] === 'function' ? L[0]() : L[0]]; } };
function t1LineOk(){ const F = S.tut.fk; if (!S.tut.line && F && F.st === 1) { const f = FEAT.find(x => x.k[0] === F.k); S.tut.fk = null; if (f && typeof addMsg === 'function') addMsg('hero', f.p); t1Gap(); tutCur = null; tutDraw(); if (typeof save === 'function') save(); return; }
  const k = S.tut.line; if (!k) return; const L = T1L[k]; S.tut.line = null;
  if (L) { const t = typeof L[0] === 'function' ? L[0]() : L[0]; if (typeof addMsg === 'function') addMsg('hero', t); }   // 只記進訊息列，不再冒頭上泡泡
  // v23.06：同一件事的第二句（藥水）、排在後面的那句（排好了你等著看），馬上接著講；其他的隔 2 小時
  if (k === 'pot') (S.tut.lq = S.tut.lq || []).unshift('pot2'); const nx = (S.tut.lq || []).shift(); if (nx && T1L[nx]) S.tut.line = nx; else t1Gap();
  tutCur = null; tutDraw(); if (typeof save === 'function') save(); }
{ const s0 = tutSayTick; tutSayTick = function(){ if (S && S.tut && t2On()) {   // v22.70（開發者 12/19 選 7-1「照第一個月」）：第 2 個月他講的話也排隊，前一樣結束隔 2 小時才講
      if (S.q || S.bq /* §新-1 v23.09（第二輪第 10 條）：頭上掛著泡泡（為什麼選我）時，第 2 個月的話先不講 */ || S.tut.line || S.tut.fk || tutCur || !t1Free() || (typeof popBusy === 'function' && popBusy()) || (typeof RES !== 'undefined' && RES && performance.now() - RES.t < 10000) /* v23.07：委託完成橫幅、錢跳完隔 6 秒才講 */ || (typeof sheetT !== 'undefined' && sheetT) || $('tmenu') || $('hmenu')) return;   /* 第三輪檢查員 2：選單、頁面開著先不講（跟第一個月一樣） */
      if (!offline && !S.paused && !isAsleep() && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) { const h = H(), bl = h && S.mcPend == null && !document.querySelector('#pop.on') /* §新-1 v23.09（試跑 12/22：第 2 個月第一天 06:00 鈴鐺那句和月結卡同時出來，框蓋住卡）：月結卡還沒跳、還開著，先不講 */ && TUT_SAY.find(x => x.k === 'bell' && !tutSaid('bell') && (() => { try { return x.c(h); } catch (e) { return false; } })());   // §新-1 v23.07（Duet v23.06 第 1 局：第 2 個月鈴鐺那句只寫進紀錄）：用教學框講，指著鈴鐺，按「知道了」才收
        if (bl && T1L.bell2) { (S.tut.s = S.tut.s || []).push('bell'); S.tut.line = 'bell2'; tutDraw(); if (typeof save === 'function') save(); return; } }
      const n = (S.tut.s || []).length; s0(); const L = S.tut.s || []; if (L.length !== n) { if (L[L.length - 1] !== 'tired') t1Gap(); else { const h = H(); if (h && h.sta > 40) h.sta = 40; if (typeof popMark === 'function') popMark(); } } return; }   /* 「有點累」講完：體力這時才降；排程卡等 6 秒，讓這句先看完（第三輪檢查員 3） */   /* v23.06：「有點累」講完排程卡緊接著跳（同一件事），不隔 2 小時 */
    if (!(S && S.tut && t1On())) return s0();
    if (!S.tut.on || offline || S.paused || S.q || S.tut.line || S.tut.fk || tutCur || !t1Free() || isAsleep() || (typeof popBusy === 'function' && popBusy()) || (typeof RES !== 'undefined' && RES && performance.now() - RES.t < 10000) /* §新-1 v23.07（Duet v23.06 第 1 局：「委託完成」和「報酬整筆先進事務所」一起出來，錢還沒跳）：橫幅、錢跳完隔 6 秒才講 */ || sheetT || $('tmenu') || $('hmenu') /* v23.06：選單開著先不講，等關掉 */ || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) return;
    const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
    const it = TUT_SAY.find(x => !tutSaid(x.k) && (!S.agOut || x.k === 'bizout') && (() => { try { return x.c(h); } catch (e) { return false; } })()); if (!it) return;
    (S.tut.s = S.tut.s || []).push(it.k);
    if (it.ask) ask('tutHi', TUT_HI.q[toneOf(h)], TUT_HI.o.slice(), {}, 1); else if (T1L[it.k]) { S.tut.line = it.k; tutDraw(); }
    if (typeof save === 'function') save(); }; }
{ const b0 = TUT_SAY.find(x => x.k === 'bell'); if (b0) { const c0 = b0.c; b0.c = h => t1On() ? (tutHas('d', 3) || tutHas('k', 3)) && +(($('bellN') && $('bellN').textContent.trim()) || 0) > 0 /* v22.77（新手試玩：鈴鐺 0 件也講「亮了」——原本 "0" 也算有字） */ : c0(h); } }   // 第一個月：鈴鐺真的亮著才講

// ---------- 第 3 個月初（v22.70 從第 2 個月初移過來）：「接下來會碰到的事」卡（開發者 12/17 選「照草圖做」，草圖 新手第一個月/草圖_接下來會碰到的事.png） ----------
// 月結卡關掉、他講完「第一個月過了」那句之後跳一次；只跳一次（S.tut.wh），選「很熟了」跳過教學的不跳
const T1_NEXT = [['危險', '打夠怪，開下一層', '草原 4 層打完，打倒守門就開森林', '下一個目標']];   // v22.65（開發者 12/17「一次只開一個東西」）：只講下一個目標，其他的碰到再講
function t1NextHTML(h){
  const row = ([ic, n, s, t], i) => `<div class="t1nx" style="animation-delay:${.25 + i * .12}s"><span class="t1ic">${IC(ic, 3)}</span><span class="t1tx"><b>${esc(n)}</b>${t ? `<span class="t1tg">${esc(t)}</span>` : ''}<br><small>${esc(s)}</small></span></div>`;
  return `<div class="fgak"><span class="prf">${pimg(h)}</span><div class="fgbub"><b>${esc(h.name)}</b>基本的就這些。下一個目標是這個，其他的碰到再跟你說。</div></div>`
    + `<div>${T1_NEXT.map(row).join('')}</div><div class="fgbt"><button class="smb" id="t1nxOk">知道了</button></div>`; }
// 月結卡真的打開過才算看過（月結卡要先跳，這張接在後面；檢查員 4）
{ const _op = openPop; openPop = function(html, t){ try { if (S && /^月結/.test(String(t || ''))) { S.mcPend = null; if (S.tut && S.tut.m1) S.tut.mcSeen = S.day; } } catch (e) {} return _op.apply(this, arguments); }; }
// §新-1 v23.06（第一階段檢查 12/21 第 12 條，方絢選「回來時補跳這張月結卡」）：第 2 個月初的第一張月結卡，換月時剛好離線或重新整理（排隊等空檔時不見了）就沒跳過 → 回到遊戲、畫面空下來時補跳；「第一個月過了」那句等卡跳了才講（tut.js TUT_SAY month）
{ let mcAsk = 0; setInterval(() => { try { if (!S || offline || mcAsk || MC_Q || performance.now() < 8000 /* 剛打開先等離線補算（檢查表 v22.58 ④） */ || S.mcQuiet || S.mcPend == null || S.day !== 1 || S.mcPend !== 0 || typeof monthCardAgain !== 'function') return;
  const T = S.tut || {}; if (T.on && T.line === 'mc1') { if (!S.bq) return; T.line = null; tutDraw(); }   // 正在講「要算帳了」：按了知道了（或 8 秒）才跳卡；他頭上有泡泡時那句畫不出來，直接跳卡
  mcAsk = 1; const f = () => { mcAsk = 0; if (S.mcPend !== 0 || S.day !== 1) return; if (T.on && T.m1 && !tutSaid('mc1') && !S.bq) { if (T.line || sheetT || $('tmenu') || $('hmenu')) return;   /* 選單開著：關掉再講 */ (T.s = T.s || []).push('mc1', 'month'); T.line = 'mc1'; tutDraw(); save(); return; } monthCardAgain(); }; if (typeof popWhenFree === 'function') popWhenFree(f); else f(); } catch (e) {} }, 1500); }
function t1NextTick(){ try {
  if (!S || !S.tut || !S.tut.m1 || S.tut.wh || S.day < 2 || offline || OFFP || performance.now() < 6000) return;   // v22.70（開發者 12/18 選新手 2 個月）：移到第 3 個月初   // 剛打開先等，不然會擋掉離線補算（檢查員 1）
  if (S.day > 3) { S.tut.wh = 1; return; }   // 舊存檔已經玩很久了就不補跳（檢查員 3）
  if (S.tut.on && !tutSaid('month')) (S.tut.s = S.tut.s || []).push('month');   // v23.06 第二輪第 5 條：到第 3 個月「第一個月過了」還沒講（離線、關掉月結卡、第 2 個月沒上線），不管原因都記成講過、不講出來，這張卡照跳
  if (!S.tut.on) return;
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act) || isAsleep()) return;
  const mc = S.mcData && S.mcData.m === S.day - 1 && !S.mcData.off && !S.mcQuiet && S.day % 12 !== 0;   // 這個月會跳月結卡
  if (mc && S.tut.mcSeen !== S.day && S.day === 2 && wkOf() === 0) return;   // 等月結卡先跳（第 1 週過了還沒跳就不等了）
  if (hourOf() < 7 || hourOf() >= 21 || wkOf() === 0 && hourOf() < 10 || LFE || wkOf() < 2 && lfeDue() /* 他一直在外面、排著的演不了：第 3 週起不等 */ || lfeBusy() || uiOpen()) return;   // 月初早上先留給月結和揭幕，10 點後才跳（跟新功能卡一樣）；村子裡正在演、排著要演的，演完再跳
  if (S.q || S.bq || tutCur || S.tut.line || (typeof popBusy === 'function' && popBusy()) || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on')) return;   // v23.06 第三輪檢查員 6：頭上有泡泡、教學框、剛跳過東西時也等
  if (typeof sheetT !== 'undefined' && sheetT && typeof closeSheet === 'function') closeSheet();   // 跳之前先把開著的頁面收起來（跟新功能卡一樣）
  openPop(t1NextHTML(h), '接下來會碰到的事', '問號', true, true);
  const done = () => { if (!S.tut.wh) { S.tut.wh = 1; slotTake(); /* 佔這週一個空位（featq.js） */ TALKN++; try { say('有新的東西，我再跟你說。');   /* v23.07：卡上已經寫「基本的就這些」，不重講 */ } finally { TALKN--; } if (typeof save === 'function') save(); } closeMission(); };   // 真的關掉才記「看過了」（檢查員 2）
  $('popX').onclick = done; const b = $('t1nxOk'); if (b) b.onclick = done; $('mission').onclick = e => { if (e.target.id === 'mission') done(); };
} catch (e) { console.error(e); } }
setInterval(t1NextTick, 1000);

// ---------- 開了新功能：帶你自己按進去（開發者 12/17「開了新東西，要不就是直接做一個翻頁的教學，不然就是引導玩家自己去按」→ 選「照提案改」，草圖 新手第一個月/草圖_開新東西_引導自己去按.png） ----------
// 新功能卡按「去看看」→ S.tut.fk＝{k, st:0}：箭頭指「選單」→ 指那顆新按鈕 → 按進去（st:1）他講一句這頁怎麼用，按「知道了」結束
const T1FS = { n:'f', when:() => true, at:() => { const F = S.tut.fk, go = FEAT_GO[F.k] || F.k;
  if (sheetT === 'menu') return [document.querySelector(`[data-mb="${go}"]`), `點「${MB[go].n}」。`];
  if (sheetT) return [null, ''];
  return [$('bMenu'), '點「選單」。']; } };
const T1FL = { n:'fl', line:1, when:() => true, at:() => { const f = FEAT.find(x => x.k[0] === S.tut.fk.k); return [null, f ? f.p : '']; } };
// §H9-2-1 採集工（方絢 12/26）：卡看完已經打開「人手」，指「＋ 開設」→ 小窗裡草原那行的「開設」；關掉事務所頁就不再帶
const T1G = { n:'f', when:() => true, at:() => { const q = s => document.querySelector(s); if (q('#mission.on')) return [q('#mBox [data-of="safeok_0"]'), '按「開設」，草原就有採集工了。'];
  return SS('asst') ? [q('#shB [data-of="safenew"]'), '點「＋ 開設」。'] : [[...document.querySelectorAll('#shS [data-mt]')].find(b => b.textContent.trim() === '人手'), '點「人手」。']; } };
function t1FS(){ const F = S.tut.fk; if (!F || !MB[FEAT_GO[F.k] || F.k]) { S.tut.fk = null; return null; }
  if (tutHas('k', 'f')) { S.tut.k = S.tut.k.filter(x => x !== 'f'); S.tut.fk = null; return null; }   // 按 ✕「這步先不用」
  if (F.k === 'gath') { if (sheetT !== 'office' || safeAny() || S.gold < SAFE_COST[0]) { S.tut.fk = null; if (typeof t1Gap === 'function') t1Gap(); return null; } return S.q ? null : T1G; }
  if (S.q || $('tmenu') || $('hmenu')) return null;
  if (F.st !== 1 && sheetT && sheetT !== 'menu' && mbK === (FEAT_GO[F.k] || F.k)) { F.st = 1; if (typeof save === 'function') save(); }
  return F.st === 1 ? T1FL : T1FS; }
// v22.75（AI 試跑 v22.73「第 4 週 08:10 三樣一起來」：其實是教學框、黃框，加上底下訊息列還留著前一句他說的話）：新手期間教學框出來時，底下訊息列調淡，一眼只看教學框
{ const d0 = tutDraw; tutDraw = function(){ d0.apply(this, arguments); try { const b = $('tutB'); $('app').classList.toggle('t1dim', !!(tNew() && b && !b.hidden)); } catch (e) {} }; }

// v22.77（新手試玩 v22.75「受傷的消息被倉庫卡擋住、案子延後也沒說」）：新手期間第一次受傷，他在教學框講一句要躺到哪一週、排好的案子等他好了再去（新功能卡等這句講完才跳）
// §新-1 v23.06（第一階段檢查 12/21 第 1 條：第一個月不會受傷〔v23.03〕，這句只會在第 2 個月講，但教學框第 2 個月不畫，被清掉又記成講過）：第 2 個月照方絢 12/21 選 B「第 2 個月講話不停鐘」→ 冒在他頭上、一定記進訊息列，隔 2 小時才來下一樣；記號 hurt1 跟一般受傷那句分開（講了這句，一般那句內容重複就不再講）
{ const j1 = injure; injure = function(kind, why){ const nb = !offline && S.tut && S.tut.on && tNew() && !tutSaid('hurt1'), q0 = nb ? SAYQ : null; if (q0) SAYQ = null;   // v23.06 第二輪第 6 條：委託結算時受傷（話原本先收起來留到晚上 7 點），新手第一次受傷的喊痛和「要躺到…」當下就講，順序：喊痛 → 要躺到哪週；這次委託其他的話照舊晚上講
  try { j1(kind, why); hurtSay(); } finally { if (q0) SAYQ = q0; } };
  function hurtSay(){ try { if (offline || !S.tut || !S.tut.on || !tNew() || tutSaid('hurt1')) return; const h = H(); if (!h || !(h.bedDays > 0)) return;
  S.tut.hurtT = `我受傷了，要躺到${typeof bedEnd === 'function' ? bedEnd(h.bedDays) : '下週'}結束。` + ((S.queue || []).some(q => q.kind !== 'rest') ? '排好的案子等我好了再去。' : '');
  if (t1On()) { if (!S.tut.line) { (S.tut.s = S.tut.s || []).push('hurt1', 'hurt'); S.tut.line = 'hurt'; if (typeof tutDraw === 'function') tutDraw(); } return; }
  (S.tut.s = S.tut.s || []).push('hurt1', 'hurt'); const n = (S.msgs || []).length; say(S.tut.hurtT); if ((S.msgs || []).length === n && typeof addMsg === 'function') addMsg('hero', S.tut.hurtT); t1Gap(); if (typeof save === 'function') save(); } catch (e) { console.error(e); } } }
// §新-1 v22.84（Duet 五局第 5 局：他講一句、時間就停住等你按「知道了」，只看不按的玩家一直卡著；開發者 12/19「依建議」）：他講的這種一句話，8 秒沒按就自己收掉，時間繼續走（話留在訊息列）
// §新-1z v23.06（第一階段檢查 12/21 第 3 條）：8 秒只算那句真的畫在畫面上的時間（選單、點他的小框、互動選單、問題框、小卡開著，或分頁在背景都不算）；原本藏著也照算，話沒看到就收掉、還順便擋掉正在框的黃框
const t1LineVis = () => !document.hidden && !document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on') && !S.q && !S.bq /* §新-1 v23.09（第二輪第 22 條）：頭上有泡泡時教學框不畫，8 秒也不數 */ && !sheetT && !$('tmenu') && !$('hmenu');
{ let k0 = null, acc = 0, t0 = 0; setInterval(() => { try { const k = S && S.tut && S.tut.line, now = performance.now(); if (!k) { k0 = null; return; } if (k !== k0) { k0 = k; acc = 0; t0 = now; return; }
  if (t1LineVis()) acc += now - t0; t0 = now; if (acc > 8000) { k0 = null; t1LineOk(); } } catch (e) {} }, 500); }
// §新-1 v23.07（Duet v23.06 第 3 局：選「不用」的人看到「你分 88」、完成時事務所 +146，以為算錯；方絢 12/21 看過事件順序表）：選「不用」的人第一件委託做完，橫幅、錢跳完隔 6 秒，他頭上講一句（不跳框、不停時間），只講一次
setInterval(() => { try { const T = S && S.tut; if (!T || T.on || !T.safe || (S.gen || 1) > 1 || offline || T.paidSay || tutSaid('paid') || !(typeof yr === 'function' && yr().mis >= 1)) return;
  const h = H(); if (!h || S.q || isAsleep() || ['dead', 'retired', 'left', 'dying', 'bed'].includes(h.act) || (typeof popBusy === 'function' && popBusy()) || (typeof RES !== 'undefined' && RES && performance.now() - RES.t < 10000) || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) return;
  T.paidSay = 1; (T.s = T.s || []).push('paid'); TALKN++; try { say(`報酬整筆先進事務所，月底再發我的勇者薪酬（${100 - cutOf('board')}%）。`); } finally { TALKN--; }   /* 檢查員：也寫進紀錄 */ if (typeof save === 'function') save(); } catch (e) {} }, 1500);
// §新-1 v23.09（試跑 12/22：談條件沒談成那一刻，上面的字、「談完了」黃框、出發前卡三樣同時出來，框蓋在卡中間；方絢「可以」）：
// 新手第一個月談完條件，先講「談完了」那句，按「知道了」（或 8 秒自己收掉）才跳出發前的卡
let T1_NEGO = null;   // 談完要開的那張卡（只在這次開著的頁面；重新整理就照一般從委託頁點開）
{ const b0 = bizTake; bizTake = function(i, nego){ if (nego && t1On() && tutCur && tutCur.n === 5) T1_NEGO = { t:performance.now() }; return b0.apply(this, arguments); }; }   /* 檢查員 1：「談完了」那句是談完之後才排進去，扣卡不能等它排好；教到第 5 步時談條件就先扣住 */
addEventListener('DOMContentLoaded', () => { const o0 = openMission; openMission = function(o){ if (T1_NEGO && !T1_NEGO.c && performance.now() - T1_NEGO.t < 1500 && o && typeof o === 'object') { T1_NEGO.c = o; T1_NEGO.t = performance.now(); tutDraw(); return; } return o0.apply(this, arguments); }; });   /* 等全部程式載完再包：cards.js 教學期間會直接開一頁的出發前，包在它外面才扣得住（試跑 m3） */
{ const l0 = t1LineOk; t1LineOk = function(){ const k = S && S.tut && S.tut.line, r = l0.apply(this, arguments); if (k === 'negoEnd' && T1_NEGO && T1_NEGO.c) { const c = T1_NEGO.c; T1_NEGO = null; setTimeout(() => { try { if (S.offers.includes(c) || S.agTasks.includes(c)) openMission(c); } catch (e) { console.error(e); } }, 400); } return r; }; }
setInterval(() => { try { if (T1_NEGO && T1_NEGO.c && performance.now() - T1_NEGO.t > 3000 && !(S.tut && (S.tut.line === 'negoEnd' || (S.tut.lq || []).includes('negoEnd')))) { const c = T1_NEGO.c; T1_NEGO = null; openMission(c); } } catch (e) {} }, 1000);   // 保險：扣住了卻沒排進「談完了」，3 秒後照常開卡

// ---------- §新-1a 沒案子時他來問接案、第一件委託當天出發（v23.32，方絢 12/23「勇者主動來問接案」→「照順序表做」；專案資料夾 新手第一天試跑_1223/事件順序表_主動來問接案.md） ----------
// 新手試跑 v23.27：四局沒自己打開委託板的，第 2 個月一件都沒做；第一筆報酬約 4 分鐘才拿到
// ①新手期（第 1～2 個月，教不教都算）排程空的、中午前排了委託，他已經在去打怪的路上或在打怪也當天轉去做（原本只有在村裡閒著才算，開場他直接走去草原就變成下週）
const t1Field = () => { const h = H(); return !!(h && !offline && t1Safe() && ['hunt', 'home'].includes(h.act) && !isAsleep() && h.hp >= .5 && h.sta >= 35 /* 血少撤退、累了在家：先養好，下週再去 */ && !gateHm(h) && !GWIN /* 打贏守門那天先慶功 */ && hourOf() < 12 && !h.mission && !h.dayOut /* 接了晚上的委託，白天先去打怪 */ && !h.offMis && !h.campOut && !h.hw && !(h.bedDays > 0) && !(h.visit > 0) && !(h.goneDays > 0) && S.gateCh == null && h.gateGo == null && !(S.q && BIG_Q.has(S.q.key))); };
{ const e2 = enqueue; enqueue = function(o){ if (t1Safe() && t1Field() && !S.queue.length && typeof taCut === 'function') taCut();   /* §D4-4：性格動作演到一半先照算 */
  const w0 = tutSaid('wait'), pk = S.tut && S.tut.jobPk === dk(); e2(o); if (pk) { S.tut.jobPk = null; if (w0 || !tutSaid('wait')) say(H().act === 'mission' && !(typeof nightJob === 'function' && nightJob(H().mission)) ? pickS(['好，我這就去！', '收到，我出發了。', '這件交給我！']) : H().act === 'mission' ? '好，晚上我就去。' : H().qGo === dk() ? '好，我先回村子，今天就去。' /* 村裡的工作：走回村就開工 */ : '排好了，下週我就去。'); } }; }
{ const g0 = goNow; goNow = function(){ const h = H(); if (t1Safe() && h && (h.hp < .5 || h.sta < 35)) return false;   /* 新手期還沒養好：下週再去 */ return g0() || t1Field(); }; }
// ②第 2 週起，早上排程空的、委託板有案子、他沒受傷 → 問一次；一週最多一次。月初等月結卡看完（8 點後）
const T1_JOB_Q = '老闆，這週沒案子。要不要幫我挑一件？', T1_JOB_O = ['好，我來挑', '你挑就好', '這週先不用'];
const t1JobL = () => { const h = H(); return (S.offers || []).filter(o => !o.biz && !o.vg && !o.post && !o.zg && !(o.until != null && S.day > o.until) && !(o.D && ratio(h, misD(o)) < .6)); };
function t1JobDue(){ const h = H(); if (!h || offline || !t1Safe() || dk() < 1 || S.tut.jobD === dk() || (S.queue || []).length || S.agOut || h.mission || h.dayOut || S.gateCh != null || h.gateGo != null || !['idle', 'rest', 'hunt', 'home' /* 早上在家養精神，晚點才出門 */].includes(h.act)) return false;
  if (h.bedDays > 0 || h.hw || h.offMis || h.campOut || gateHm(h) || GWIN || h.sta < 25 /* 太累會先跟你談，那天不問 */ || hourOf() >= 10.5 /* 中午前排好才當天出發，留時間挑 */) return false;
  return !(tutCur && tutCur.n === 3) /* 黃框正在帶他接委託，就不重複問 */ && t1JobL().length > 0; }
function t1JobTick(){ if (!S || !S.tut || !t1JobDue() || hourOf() < (wkOf() === 0 ? 8 : 6.8) || wkOf() === 0 && S.mcPend != null) return;
  if (S.q || (S.qq || []).length || S.bq || S.paused || document.hidden || isAsleep() || tutCur || S.tut.line || S.tut.fk || !t1Free() || uiBusy() || uiHold() || popBusy() || (typeof DR !== 'undefined' && DR) || (typeof LFE !== 'undefined' && LFE) || performance.now() < 6000 || OFFP || document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on, #pop.on')) return;
  S.tut.jobD = dk(); ask('t1Job', T1_JOB_Q, T1_JOB_O.slice(), { wk:dk() }, 1); if (typeof save === 'function') save(); }
QH.t1Job = function(i){ const h = H(); S.tut.jobAt = t1Now(); const L = t1JobL(), out = heroMap(h) !== 'vil', no = () => say(h.act === 'rest' || h.act === 'home' ? '那我先休息一下。' : out ? '那我繼續打怪。' : '那我去打怪。');
  if (!L.length || i < 0 || i > 1) { no(); return; }
  if (i === 0) { S.tut.jobPk = dk(); setTimeout(() => { try { if (!S.q && !offline) mbOpen('q'); } catch (e) { console.error(e); } }, 250); return; }   // 打開委託板讓你挑；沒挑就關掉＝這週不接
  const o = L.slice().sort((a, b) => (a.D || 0) - (b.D || 0) || (b.g || 0) - (a.g || 0))[0];   // 他挑最有把握的
  const w0 = tutSaid('wait'); mComp = null; /* 之前選過又關掉的同伴不帶 */ enqueue(o); if (w0 || !tutSaid('wait')) say(H().act === 'mission' ? `那我接「${o.n}」！` : `那我接「${o.n}」，下週就去。`); };   // 教學框正要講「那我現在就去」時不再多講一句
setInterval(() => { try { t1JobTick(); } catch (e) { console.error(e); } }, 500);
// 同一個早上要跳新功能卡：先問接案，答完隔 2 小時才跳
{ const f0 = featTick; featTick = function(){ if (S && S.tut && !offline && t1Safe()) { try { if (t1JobDue() || S.tut.jobAt != null && t1Now() >= S.tut.jobAt && t1Now() - S.tut.jobAt < T1_GAP) return; } catch (e) { console.error(e); } } return f0.apply(this, arguments); }; }
Object.assign(ME_SAY, { '好，我來挑':'好，我來幫你挑', '你挑就好':'你挑就好，我相信你', '這週先不用':'這週先不用喔' });
