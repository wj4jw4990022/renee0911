// §業-4-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · guess.js：多要好處＝看客戶猜他在意什麼（方絢 12/26 選「看客戶猜他在意什麼」；順序表 專案資料夾 加談看心意_1226/事件順序表.md）
//   客戶派來的人走進事務所，說一句話、做一個小動作；兩樣好處挑一樣跟他要（方絢 12/27「談加成的選項少一點」）。話和動作各有兩種客戶會用，合起來才是一種。猜對容易成，說到他不想聽的會掉交情
'use strict';
// ================= 要調數值，只改這一張表（方絢 12/26 選「推薦」那組） =================
const NG_NUM = {
  yes:[55, 90], mid:[25, 55], bad:[5, 15],   // 猜對、不好不壞、說到他不想聽的：[起點 %, 最高 %]
  mul:.6,                    // 口才、交情、名聲那些加成乘多少（口才每升一級 3.6%）
  loseMid:1, loseBad:3,      // 沒談成扣幾點交情
  w:{ r:25, d:20, s:20, f:20, n:15 },   // 五種客戶的比例
  r:1.3, pot:3, fame:10, mo:2, mat:2,   // 報酬乘多少、送幾瓶小紅藥水、名聲（乘案子等級＋1）、期限多幾個月、送幾個素材
  eye:4, eye2:7,             // 你的眼光幾級：看得出他的小動作、看得出他不想聽哪一樣
};
const NG_BAD = { r:'d', d:'r', s:'f', f:'s' };   // 哪種客戶不想聽哪一樣
const NG_K = ['r', 's', 'f', 'd'];
const NG_TOP = { r:'T', d:'T', s:'P', f:'P', n:'n' }, NG_ACT = { r:['go', 'bag'], d:['fix', 'sh'], s:['go', 'sh'], f:['fix', 'bag'] };   // 他講什麼、他做什麼動作（一次抽一種）
const ngMate = (w, v) => NG_K.find(k => k !== w && NG_ACT[k].includes(v));   // 會做同一個動作的另一種客戶
const NG_WHO = { guild:'公會的辦事員', vil:'村裡的人', mer:'商會的夥計', out:'據點的隊員', noble:'貴族家的管家', under:'戴兜帽的人' };
const ngPay = (c, x = 1) => misPay(c, x * (c.ag ? c.gold || 0 : c.reward || 0));
const ngHas = (c, a) => a === 's' ? c.D > 0 /* 不用打的案子不會倒下，談這個沒有用 */ : a === 'r' ? ngPay(c, NG_NUM.r) > ngPay(c) /* §G7-1a：到這一區的上限，不給談多三成 */ : true;
const ngList = c => NG_K.filter(a => ngHas(c, a) && (!bzNb() || a === 'r'));   // 教學期間只有報酬
const ngZ = c => c.z >= 0 ? Math.min(6, c.z) : Math.max(0, bestSafeZone()), ngMat = c => matKey(ngZ(c), 2);
const NG_T = { r:() => '多給錢', s:() => '顧安全', f:() => '幫宣傳', d:() => '晚點交' };
const ngSub = (e, a) => { const c = e.c; return a === 'r' ? `${fmt(ngPay(c))} → ${fmt(ngPay(c, NG_NUM.r))} 金` : a === 's' ? `紅藥水 ×${NG_NUM.pot}、包急救` : a === 'f' ? `名聲 +${NG_NUM.fame * (e.t + 1)}` : `+${NG_NUM.mo} 個月、素材 ×${NG_NUM.mat}`; };
// 現在能不能談：你在事務所、不是半夜（剛跟你一起回來的、地下勢力的不管幾點）
function ngNo(e){ if (!ngList(e.c).length) return '這件的報酬已經最高了';
  if (S.agOut || meAway() || cbMe() || meWith() || typeof ROADV !== 'undefined' && ROADV) return '回事務所才能談';
  const hr = hourOf() % 24; return (hr >= 22 || hr < 6) && e.wk !== dk() && e.k !== 'under' ? '太晚了，早上再談' : ''; }

// ---------- 他在意什麼、說哪一句：第一次按才抽，記在 e.gs，關掉重開不重抽 ----------
function ngMake(e){ const c = e.c, L = ngList(c), g = e.gs;
  if (!g || !g.o || !(g.w === 'n' || L.includes(g.w)) || g.o.some(a => !L.includes(a)) || g.o.length < Math.min(2, L.length)) { let w = 'r';
    if (!bzNb()) { const P = Object.keys(NG_NUM.w).filter(k => k === 'n' || L.includes(k)); let x = Math.random() * P.reduce((a, k) => a + NG_NUM.w[k], 0); w = P[P.length - 1]; for (const k of P) { x -= NG_NUM.w[k]; if (x < 0) { w = k; break; } } }
    const v = w === 'n' ? 'n' : bzNb() ? 'go' /* 教學黃框說「他很趕」 */ : pick(NG_ACT[w]); e.gs = { w, v, o:ngPick(w, v, L), p:g ? g.p : 0 }; if (!g) { const same = (S.bizBack || []).filter(x => x !== e && x.k === e.k && x.gs).map(x => ngLook(x)); for (let q = 0; q < 30; q++) { e.gs.p = ri(0, 9999); if (!same.includes(ngLook(e))) break; } } }   // 同一家的兩件，來的人長得不一樣
  if (e.gs.m !== S.day) { e.gs.m = S.day; e.gs.i = ngLine(e.k, NG_TOP[e.gs.w], e.gs.i); save(); }   // 隔了一個月：換說同一種的另一句
  return e.gs; }
// 這次給哪兩樣：他肯給的那樣＋另一樣。另一樣一半是「會說同一種話」的人要的、一半是「會做同一個動作」的人要的，只看一個線索猜不準；左右隨機
function ngPick(w, v, L){ if (L.length < 2) return L.slice(); const mix = A => Math.random() < .5 ? A : A.reverse(), rest = L.filter(a => a !== w); if (w === 'n') { const a = pick(rest); return mix([a, pick(rest.filter(x => x !== a))]); }
  const M = [NG_BAD[w], ngMate(w, v)]; if (Math.random() < .5) M.reverse(); return mix([w, M.find(a => rest.includes(a)) || pick(rest)]); }
function ngLine(k, w, old){ const n = NG_LINE.say[k][w].length, key = k + w, U = S.gsU = S.gsU || {}; let L = [...Array(n).keys()].filter(i => !(U[key] || []).includes(i));
  if (!L.length) { U[key] = []; L = [...Array(n).keys()].filter(i => i !== old || n < 2); } const i = pick(L); (U[key] = U[key] || []).push(i); return i; }   // 全部說過一輪才重複
function ngChance(e, a){ const w = e.gs.w, N = NG_NUM, B = a === w ? N.yes : NG_BAD[w] === a ? N.bad : N.mid; return clamp(Math.round(B[0] + askMod(e.k, e.t, a) * N.mul), 2, B[1]); }

// ---------- 打開：客戶走進來 ----------
let NGO = null, NG_TUT = 0;   // NGO＝{ e, p:哪一段（in 走進來、say 等你挑、ask 你開口、re 他的反應、end 看結果）, t:那一段從什麼時候開始, a, r }；NG_TUT＝教學教到談好處，看完要說收尾那句
function ngOpen(e){ if (!e) return; const c = e.c; if (c.scout != null && gateWon(c.scout)) { closeMission(); scoutDrop(); renderAll(); return; }
  if (e.rv || c.po || ngNo(e)) return;
  if (!bzNb() && !S.gsI && S.tut && S.tut.on) { closeMission(); flipCard(IC('說話', 5), '先聽他說什麼', ['每個客戶在意的事不一樣。他的動作和他說的話要一起看，只看一樣會猜錯。', '說到他不想聽的，他會不高興，跟你的交情會變差。'], () => { S.gsI = 1; save(); if ((S.bizBack || []).includes(e)) ngOpen(e); }); return; }
  ngMake(e); NGO = { e, p:'in', t:performance.now(), who:ngWho(e), L:e.gs.o, n:0 };
  bzPop(`<canvas id="gsCv" class="gscv" width="800" height="430"></canvas><div class="gssay"><b>${NG_WHO[e.k]}${e.wk === dk() ? '・跟你一起回來的' : '・派來問進度的'}</b><span id="gsT"></span></div><div id="gsB"></div>`, '多要一點好處');
  $('gsCv').onclick = ngSkip; ngBody(); ngLoop(); }
const ngIdx = () => (S.bizBack || []).indexOf(NGO.e);
function ngBody(){ const G = NGO, e = G.e, b = $('gsB'); if (!b) return;
  if (G.p === 'in' || G.p === 'say') { const on = G.p === 'say', y = agLv('yan'), w = e.gs.w, i = ngIdx(), kou = Math.round((agLv('kou') - 2) * 6 * NG_NUM.mul);
    b.innerHTML = `<div class="gsn">${on && y >= NG_NUM.eye ? esc(NG_LINE.eye[e.gs.v]) + '<br>' : ''}跟他要哪一樣？<span class="gsq"${TIPA('問號', '怎麼猜', `動作和話要一起看。猜對容易成；說到他不想聽的，沒成交情少 ${NG_NUM.loseBad}。${bzNb() ? '' : `普通沒成少 ${NG_NUM.loseMid}。`}包急救：這件做到他倒下，神官的錢他們付。你的口才 ${agLv('kou')} 級${kou > 0 ? `，談成的機會多 ${kou}%` : ''}。`)}>${IC('問號', 2)}</span></div>
      <div class="bzmo gsm${on ? '' : ' off'}">${G.L.map(a => `<button class="pb" ${on ? `data-bz="nego_${a}"` : 'disabled'}><b>${NG_T[a]()}</b><small>${on && y >= NG_NUM.eye2 && NG_BAD[w] === a ? '<i class="cr">他不想聽</i>' : esc(ngSub(e, a))}</small></button>`).join('')}</div>
      <div class="bzbt one ngbt"><button class="pb" data-bz="case_${i}">‹ 不要了</button></div>`; }
  else if (G.p === 'end') { const r = G.r, w = e.gs.w; b.innerHTML = `<div class="gsn ${r.ok ? 'cg' : r.d ? 'cr' : ''}">${esc(r.t)}</div><div class="gssay k"><b>你看懂了</b>${esc(w === 'n' ? NG_LINE.why.n : `${NG_LINE.see[e.gs.v]}，${NG_LINE.top[NG_TOP[w]]}：${NG_LINE.why[w]}`)}</div><div class="bzbt one ngbt"><button class="pb au" data-bz="negogo">知道了，去看案子</button></div>`; }
  else { b.style.minHeight = b.offsetHeight + 'px'; b.innerHTML = ''; return; }   // 他在反應的時候，小卡維持一樣高
  b.style.minHeight = '';
  b.querySelectorAll('[data-bz]').forEach(x => x.onclick = ev0 => { ev0.stopPropagation(); bizBtn(x.dataset.bz); }); }
const ngPhase = p => { NGO.p = p; NGO.t = performance.now(); NGO.n = 0; };
function ngSkip(){ if (!NGO) return; if (NGO.p === 'in') { ngPhase('say'); NGO.full = 1; ngText(); ngBody(); } else if (NGO.p === 'ask' || NGO.p === 're') ngDone(); }

// ---------- 挑了一樣：當下就算好、接下、存檔，之後才演 ----------
function ngAsk(a){ const G = NGO; if (!G || G.p !== 'say' || !G.L.includes(a)) return; const e = G.e, c = e.c, i = ngIdx(), b = bzS(e.k); if (i < 0) return;
  try { if (typeof cellTag === 'function') cellTag(c); if (typeof tmMark === 'function') tmMark(c); } catch (er) { console.error(er); }   // §G2 v22.90：限時、哪一層的加成先算好
  const w = e.gs.w, bad = NG_BAD[w] === a, ok = chance(ngChance(e, a) / 100), r0 = c.ag ? c.gold : c.reward, p0 = ngPay(c), n = BIZ[e.k].n.replace(/的人$/, ''); let d = 0, t;
  agS(); S.agAsk[a] = (S.agAsk[a] || 0) + 1; agXp('kou', ok ? 25 : 10); b.push = 0;
  if (ok) { ngDeal(e, a); t = `談成了：${NG_T[a]()}（${a === 'r' ? `${fmt(p0)} → ${fmt(ngPay(c))} 金` : ngSubD(e, a)}）`; c.nego = { ok:1, t:`${NG_T[a]()}${a === 'r' ? '' : `，${ngSubD(e, a)}`}`, r0, r1:c.ag ? c.gold : c.reward }; ev('good', '談條件', t); }
  else { if (!bzNb()) { d = Math.min(Math.ceil(b.a), bad ? NG_NUM.loseBad : NG_NUM.loseMid); if (d > 0) { b.a = Math.max(0, b.a - d); if (e.k === 'out' && c.z >= 1) outAdd(c.z, -d); } }
    t = `沒談成，照原本的條件接${d > 0 ? `。${n}的交情 −${d}` : ''}`; c.nego = { ok:0 }; ev('warn', '談條件', t); }
  G.a = a; G.r = { ok, bad, d, t, say:ok ? pick(NG_LINE.ok[e.k]) : bad ? NG_LINE.bad[w][e.k] : pick(NG_LINE.no[e.k]) }; G.c = c;
  { const q = $('gsT'); if (q) q.style.minHeight = q.offsetHeight + 'px'; }   // 說話那格不要一下矮一下高
  bizTake(i, true); save(); ngPhase('ask'); ngText(); ngBody(); renderAll(); }
const ngSubD = (e, a) => ngSub(e, a);
function ngDeal(e, a){ const c = e.c;
  if (a === 'r') { if (c.reward) c.reward = Math.round(c.reward * NG_NUM.r); if (c.gold) c.gold = Math.round(c.gold * NG_NUM.r); }
  if (a === 's') { c.care = e.k; potBox().pot_h0 = (potBox().pot_h0 || 0) + NG_NUM.pot; ev('good', '藥水', `${NG_WHO[e.k]}留下 ${NG_NUM.pot} 瓶小紅藥水，放進倉庫了`); }
  if (a === 'f') c.fameX = NG_NUM.fame;
  if (a === 'd') { e.until += NG_NUM.mo; c.gift = [ngMat(c), NG_NUM.mat]; } }
// 做完：客戶給的素材（倉庫沒位子的，照素材價折成金幣）
function ngGift(o, nm){ const [k, n] = o.gift; o.gift = null; S.mat = S.mat || {};
  if (matRoom(k)) { S.mat[k] = (S.mat[k] || 0) + n; if (!offline) buyFx([{ src:matSrcURL(k), t:`+${n}` }]); /* 他頭上彈出素材和 +2 */ ev('good', '談條件', `「${nm}」照談好的，客戶送來 ${matName(k)} ×${n}，放進倉庫了`); }
  else { const g = Math.round(matPrice(k) * n); S.gold += g; finAdd('mat', g); ev('good', '談條件', `倉庫滿了，客戶送的 ${matName(k)} ×${n} 換成 ${fmt(g)} 金`); } }
// 重傷的錢客戶付：出這件任務時倒下，救治費不用事務所出（sim.js healPlan 看 h.careP）
let NG_CARE = 0;
{ const r0 = resolveMission; resolveMission = function(){ const o = H() && H().mission; NG_CARE = o && o.care || 0; try { return r0.apply(this, arguments); } finally { NG_CARE = 0; } }; }
{ const n0 = nearDeath; nearDeath = function(){ const h = H(); if (h) h.careP = NG_CARE;   /* 只認這件任務結算的時候：晚上的案子白天也掛在身上，不能看 h.mission */ return n0.apply(this, arguments); }; }
{ const d0 = dyingChoose; dyingChoose = function(k){ const h = H(), w = h && h.careP; try { return d0.apply(this, arguments); } finally { if (w) { h.careP = 0; if (k === 1) ev('good', '神官', `照談好的，救${h.name}的錢${BIZ[w].n}付了`); } } }; }

function ngDone(){ ngPhase('end'); NGO.full = 1; ngText(); ngBody(); }
function ngEnd(){ const G = NGO; if (!G || !G.c) return; const c = G.c, tu = NG_TUT; if (c.nego) c.nego.seen = 1; NGO = null; NG_TUT = 0; closeMission(); renderAll(); save();
  if (tu && t1On()) { T1_NEGO = { t:performance.now(), c }; ngTutLine(); return; }   // 教學：先說收尾那句，說完才開出發前那張（tut1.js）
  setTimeout(() => { if ((S.offers || []).includes(c) || (S.agTasks || []).includes(c)) openMission(c); }, 60); }
function ngTutLine(){ if (S.tut.line) (S.tut.lq = S.tut.lq || []).push('negoEnd'); else S.tut.line = 'negoEnd'; tutDraw(); }

// ---------- 他說的話：一個字一個字出來 ----------
function ngText(){ const el = $('gsT'), G = NGO; if (!el || !G) return; const s = G.p === 'ask' ? '' : G.r ? G.r.say : NG_LINE.say[G.e.k][NG_TOP[G.e.gs.w]][G.e.gs.i], ms = performance.now() - G.t - (G.p === 'in' ? 1000 : 0), n = G.full ? s.length : clamp(Math.floor(ms / 45), 0, s.length);
  if (G.n !== n || !n) { G.n = n; el.innerHTML = `${esc(s.slice(0, n))}<i>${esc(s.slice(n))}</i>`; } return n >= s.length; }   // 還沒說的字先占位，框不會一直變高

// ---------- 畫面 ----------
const NG_LOOK = { guild:['#3f6ea0', '#4f7eb4'], vil:['#8db050', '#c97b4a', '#b0586a'], mer:['#7a4f9a', '#5a5aa0'], out:['#8a5a41', '#6a6a4a'], noble:['#2f3550'], under:['#3a3f55'] };
const ngLook = e => { const w = ngWho(e); return w.look.hair + w.look.style + w.look.skin; };
function ngWho(e){ const p = e.gs.p, at = (L, k) => L[Math.floor(p / k) % L.length], sx = p % 2 ? 'f' : 'm';
  return { id:'gs' + p, name:'', role:'gs_' + e.k, sex:sx, age:[26, 34, 45, 38][p % 4], pw:0, seed:'gs' + e.k + p, hex:{ H:50, E:50, X:50, A:50, C:50, O:50 }, _cloth:at(NG_LOOK[e.k], 3), look:{ style:sx === 'f' ? at(['long', 'side'], 5) : at(['side', 'short'], 5), hair:e.k === 'noble' ? '#c8c4bc' : at(['#6b452d', '#5f4a6a', '#a8703f', '#8a8690'], 7), skin:at(['#f6dcc4', '#eab890', '#d8a888'], 11) } }; }
// 每一家的人身上一樣看得出來的東西
{ const R = g => (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, O = '#3f2631', in0 = (g, f) => { g.globalCompositeOperation = 'source-atop'; f(R(g)); g.globalCompositeOperation = 'source-over'; };
  GM_DECO.gs_guild = (g, y) => { const r = R(g); r(26, y + 12, 2, 2, '#f2c14e'); r(26, y + 12, 1, 1, '#fff3a0'); };
  GM_DECO.gs_mer = (g, y) => { const r = R(g); r(17, y - 1, 14, 4, O); r(19, y - 3, 10, 4, O); r(20, y - 1, 8, 2, '#7a4f9a'); r(20, y - 1, 8, 1, '#a87ac8'); };
  GM_DECO.gs_out = (g, y) => in0(g, r => { r(18, y + 10, 12, 2, '#c0503a'); r(18, y + 10, 12, 1, '#dc7a58'); });
  GM_DECO.gs_noble = (g, y) => in0(g, r => { r(22, y + 10, 4, 3, '#f4eee0'); r(23, y + 10, 2, 1, '#a02830'); });
  GM_DECO.gs_under = (g, y) => { const r = R(g); r(15, y - 1, 18, 5, O); r(15, y + 3, 4, 8, O); r(29, y + 3, 4, 8, O); r(18, y - 3, 12, 3, O); r(18, y, 12, 3, '#4a4f68'); r(19, y - 1, 10, 1, '#6a7090'); r(17, y + 3, 1, 6, '#4a4f68'); r(30, y + 3, 1, 6, '#4a4f68'); }; }
const NG_POT = new Image();
function ngLoop(){ const G = NGO, c = $('gsCv'); if (!G || !c || !$('mission').classList.contains('on')) { if (G && !G.c) NGO = null; else if (G) { const tu = NG_TUT; NGO = null; NG_TUT = 0; if (tu && t1On()) ngTutLine(); } return; }   // ✕ 關掉：案子已經在委託頁
  const t = performance.now() - G.t; const said = ngText();
  if (G.p === 'in' && t > 1000 && said) { ngPhase('say'); G.full = 1; ngBody(); } else if (G.p === 'ask' && t > 650) { G.full = 0; ngPhase('re'); if (typeof SFX === 'function') SFX(G.r.ok ? 'deal' : G.r.bad ? 'trust_down' : 'ui_no'); } else if (G.p === 're' && t > 2100 && said) ngDone();
  try { ngDraw(c, G); } catch (er) { if (!G.er) { G.er = 1; console.error(er); } } requestAnimationFrame(ngLoop); }
function ngDraw(c, G){ const g = c.getContext('2d'), now = performance.now(), t = now - G.t, p = G.p, w = G.e.gs.v, r = G.r, K = '#3f2631', me = bossP(), who = G.who; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.scale(11, 11); g.translate(-3, -15);
  const px = (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); }, S1 = p === 're' ? clamp(t / 1000, 0, 1) : p === 'end' ? 1 : 0, leave = r && r.bad && !r.ok;
  agRM(g, 'my_office', 0, 54); if (typeof elvShelf === 'function') elvShelf(g);
  // 門：進來、想走的時候開著；外面照現在的天色
  const hr = hourOf() % 24, dark = hr < 6 || hr >= 19, open = p === 'in' && t < 1100 || (p === 'in' || p === 'say') && w === 'go' || leave && (p === 're' || p === 'end');
  px(3, 16, 13, 34, K); if (open) { px(5, 18, 9, 32, dark ? '#2a2f4a' : hr >= 17 ? '#e8a878' : '#a8d8f0'); px(5, 40, 9, 10, dark ? '#3c5030' : '#7cbf5a'); px(5, 18, 3, 32, '#6b452d'); } else { px(5, 18, 9, 32, '#8a5a3c'); px(7, 21, 5, 11, '#a8703f'); px(12, 35, 1, 2, '#f8c844'); }
  let cx = 32, mx = 62, ex = 'normal', mex = 'normal', mv = false, back = false, al = 1, emo = null, dy = 0;
  const X0 = w === 'sh' ? 24 : 32;   // 縮在門邊的，不走近
  if (p === 'say') cx = X0; if (p === 'in') { const q = clamp(t / 1000, 0, 1); cx = 11 + (X0 - 11) * q; mv = q < 1; al = clamp(t / 250, 0, 1); }
  if (p === 'ask') { mx = 62 - 4 * clamp(t / 300, 0, 1); }
  if (r && p !== 'ask') { mx = 58;
    if (r.ok) { cx = X0 + (40 - X0) * S1; mv = S1 < 1; ex = mex = 'happy'; mx = 58; emo = p === 're' && t > 1000 && t < 2600 ? '開心' : null; dy = p === 're' && t > 1000 ? (Math.floor(t / 160) % 2) : 0; }
    else if (r.bad) { ex = 'angry'; mex = 'nervous'; const q = p === 're' ? clamp((t - 1100) / 1000, 0, 1) : 1; back = p === 'end' || t > 900; cx = X0 - (X0 - 18) * q; mv = p === 're' && q > 0 && q < 1; emo = p === 're' ? '生氣' : null; }
    else { cx = X0; emo = p === 're' ? '無言' : null; back = p === 're' && t < 1200 && Math.floor(t / 200) % 2 === 1; mex = 'sad'; } }
  const idle = p === 'say' || p === 'in' && !mv; if (idle) { if (w === 'go') { back = Math.floor(now / 900) % 3 === 1; mv = true; } }
  const spr = (h, x, left, e1, walk) => { const im = kenCanvas(h, walk ? 'walk' : 'idle', walk ? Math.floor(now / 150) % 4 : 0, e1); g.save(); g.translate(Math.round(x), 0); if (left) g.scale(-1, 1); g.drawImage(im, -24, 50 - KEN_FOOT, KEN_W, KEN_H); g.restore(); };
  g.globalAlpha = al; if (idle && w === 'sh') g.translate(0, 1); spr(who, cx, back || false, ex, mv); if (idle && w === 'sh') g.translate(0, -1); g.globalAlpha = 1; spr(me, mx, true, mex, p === 'ask' && t < 300);
  const sk = who.look.skin, hand = (x, y) => { px(x - 1, y - 1, 4, 4, K); px(x, y, 2, 2, sk); }, k = now % 2400;
  if (idle) { const o = Math.floor(now / 180) % 2;
    if (w === 'go') { const y = 31 + (k / 2400) * 5; px(cx + (back ? -9 : 7), y, 3, 4, K); px(cx + (back ? -8 : 8), y + 1, 1, 2, '#8fd0f0'); }   // 坐不住：原地踏步、看門口、冒汗
    if (w === 'fix') { const u = k < 1200; hand(cx + 4, (u ? 39 : 43) + o); hand(cx - 6, (u ? 43 : 39) + o); }   // 整理衣服：兩隻手上上下下拉
    if (w === 'bag') { const y = 38 - (k < 500 ? o : 0); px(cx + 7, y + 1, 10, 9, K); px(cx + 9, y - 1, 6, 3, K); px(cx + 8, y + 2, 8, 7, '#a8703f'); px(cx + 8, y + 2, 3, 3, '#d8a060'); px(cx + 10, y, 4, 1, '#d8a060'); px(cx + 11, y + 4, 3, 3, '#f8c844'); if (k < 700) { px(cx + 18, y - 1, 1, 3, '#f8c844'); px(cx + 17, y, 3, 1, '#f8c844'); } }   // 鼓鼓的錢袋：掂一掂
    if (w === 'sh') { hand(cx + 1, 43); hand(cx - 2, 43 + (k < 300 ? 1 : 0)); if (k > 1500) { px(cx + 9, 34, 2, 2, '#fff'); px(cx + 12, 32, 1, 1, '#fff'); } } }   // 縮在門邊：手握在前面，嘆一口氣
  if (r && r.ok && p !== 'ask' && S1 >= 1) { const x = Math.round((cx + mx) / 2) - 4; px(x, 41 - dy, 9, 4, K); px(x + 1, 42 - dy, 4, 2, sk); px(x + 5, 42 - dy, 3, 2, me.look && me.look.skin || '#f6dcc4'); }   // 握手
  if (r && r.ok && G.a === 's' && p !== 'ask' && S1 >= 1) { const im = NG_POT.src ? NG_POT : (NG_POT.src = matSrcURL('pot_h0'), NG_POT), n = p === 'end' ? NG_NUM.pot : clamp(Math.floor((t - 1000) / 280) + 1, 0, NG_NUM.pot); if (im.complete && im.naturalWidth) for (let j = 0; j < n; j++) { const q = p === 'end' ? 1 : clamp((t - 1000 - j * 280) / 260, 0, 1), x1 = 37 + j * 8; g.drawImage(im, x1, Math.round(45 - 16 * (1 - q) - 6 * Math.sin(q * Math.PI)), 8, 8); } }   // 小紅藥水一瓶一瓶放到你面前
  if (leave && mv && Math.floor(now / 130) % 2) { px(cx + 10, 48, 3, 2, '#e8dcc4'); }
  if (p === 'ask') agBub(g, mx - 7, 24, 'dots', now); if (emo) drawEmo(g, emo, cx, 34, r.ok ? t - 1000 : t, .72);
  if (dark) { g.fillStyle = 'rgba(20,24,60,.22)'; g.fillRect(0, 0, 100, 60); } }
