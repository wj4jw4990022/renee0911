// §K4-鑽 §K4-券　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gemshop.js：左上角的鑽石、商店「鑽石」頁（假購買，沒有真的收款）、每天送的鑽石和月卡、倉庫「票券」頁、經驗券和掉寶券
//   價錢：Claude 文件「鑽石、月卡和儲值價目表」（方絢 12/25「好 先這樣 但要試跑」）；事件順序表 docs/鑽石和票券_事件順序表.md
//   卷軸、石頭、特殊票券的價錢在 scroll5.js SH5；鑽石怎麼扣也在 scroll5.js GEM
'use strict';
// ================= 要調數值，只改這一張表 =================
const GS_NUM = {
  day:1,   // 每天登入送幾顆（開局送幾顆在 scroll5.js GEM_T0）
  pack:[[300, 225], [30, 20], [150, 110], [690, 540], [990, 800]],   // [台幣, 幾顆]，300 元放最前面
  starter:[30, 40],   // 新手禮包：[台幣, 幾顆]，一人一次
  noad:300,   // 去廣告，付一次永久
  mc:{ s:{ n:'小月卡', p:170, now:30, day:5, xp:.1 }, b:{ n:'大月卡', p:690, now:150, day:15, xp:.1, wk:[['s2', 2], ['cube', 2]] } }, mcD:30, wkN:4,   // 月卡：台幣、買了先給幾顆、每天幾顆、經驗多幾成、每 7 天送什麼；用幾天、一共送幾週
  bst:{ bx:{ n:'經驗券', add:.5, min:60, use:1 }, bd:{ n:'掉寶券', add:.5, min:60, use:1 } } };   // 加成券：多幾成、幾分鐘、一天最多用幾張（買的價錢在 SH5）

// ---------- 圖示：外框粗邊 2 格（方絢看過的草圖 12/25） ----------
const GSART = (() => { const OL = '#3f2631', C = { c:'#9be8ff', W:'#ffffff', l:'#d2f7ff', b:'#4fb8ee', d:'#2a7fc4' };
  const art = (rows, pal, W = 16, H = 16) => { const h = rows.length, w = rows[0].length, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), x0 = (W - w) >> 1, y0 = (H - h) >> 1, P = [];
    rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) P.push([x0 + x, y0 + y, pal[k]]); })); g.fillStyle = OL;
    P.forEach(([x, y]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 3) g.fillRect(x + a, y + b, 1, 1); }); P.forEach(([x, y, k]) => { g.fillStyle = k; g.fillRect(x, y, 1, 1); }); return c.toDataURL(); };
  const o = { bx:art(['BBBBBBBBBBBB', 'LLLLLyyLLLLL', 'BBBByyyyBBBB', '.BByyyyyyBB.', '.BBByyyyBBB.', 'BBBByyyyBBBB', 'BBBBBBBBBBBB', 'KKKKKKKKKKKK'], { B:'#5fb0f2', L:'#c4e6ff', K:'#3a78c8', y:'#ffe25a' }),
    bd:art(['BBBBBBBBBBBB', 'LLLooooooLLL', 'BBoooooooBBB', '.BoooyyooBB.', '.BnnnyynnBB.', 'BBooooooBBBB', 'BBBBBBBBBBBB', 'KKKKKKKKKKKK'], { B:'#7ccf7a', L:'#d2f5c8', K:'#3f9150', y:'#ffe25a', o:'#d28a4a', n:'#7a4a2c' }),
    mc:art(['rrrrrrrrrrrr', 'rwrrrrrrrrwr', 'wwwwwwwwwwww', 'wwwccccccwww', 'wwcWclccbbww', 'wwbbbbbbbbww', 'wwwdbbbbdwww', 'wwwwdbbdwwww', 'wwwwwddwwwww', 'wwwwwwwwwwww', 'eeeeeeeeeeee'], { ...C, r:'#e2574a', w:'#fff8e6', e:'#dcc79c' }),
    st:art(['..yy....yy..', '.y..yyyy..y.', '..yyyyyyyy..', 'rrrrryyrrrrr', 'rRRRRyyRRRRr', 'ddddddoddddd', 'rrrrryyrrrrr', 'rrrrryyrrrrr', 'rrrrryyrrrrr', 'rrrrryyrrrrr', 'ddddddoddddd'], { r:'#e2574a', R:'#ff9a86', d:'#a8322c', y:'#ffd84a', o:'#d29628' }),
    na:art(['tttttttttttt', 'tssssssssstt', 'tsrssssrstdt', 'tssrssrssttt', 'tsssrrssstdt', 'tsssrrsssttt', 'tssrssrssttt', 'tsrssssrsttt', 'tttttttttttt', '..tt....tt..'], { t:'#c98a55', s:'#d2ecff', r:'#e0342c', d:'#ffe25a' }),
    gems:art(['.....cWcc....', '....cWlccb...', '....bbbbbb...', '.....dbbd....', '.cWcc.dd.cWcc', 'cWlccb..cWlcc', 'bbbbbbb.bbbbb', '.dbbbd...dbbd', '..dbd.....dd.'], C, 17, 14) };
  MAT_IMG.bx = o.bx; MAT_IMG.bd = o.bd; return o; })();
const gsIc = (k, z = 32) => `<img src="${GSART[k]}" width="${k === 'gems' ? z * 17 / 16 : z}" height="${k === 'gems' ? z * 14 / 16 : z}" alt="" style="image-rendering:pixelated;flex:none">`;

// ================= 存檔 =================
// S.gem＝{ n:幾顆, b:用鑽石買過, i:介紹過鑽石, w:哪一週介紹的, d:最近領到哪一個現實日, st:買過新手禮包, na:買過去廣告, p0:第一次儲值是哪一個現實日, v:沒介紹過但左上角先亮出來, mc:{ k:'s' 或 'b', d0:買的那天, got:給了幾天, w:給了幾週 } }
// S.gt＝手上的加成券 { bx, bd }；S.bst＝用著的，還剩幾毫秒 { bx, bd }；S.mns＝倉庫裡只能自己用、不能交委託和採購單的素材 { 代號:幾個 }；hero.mns＝還在他身上的
// 一天用過幾張記在 shRec()（scroll5.js）的 u
const gsG = () => { if (!GEM.on() || !S) return null; if (!S.gem) S.gem = { n:GEM_T0, b:0 }; return S.gem; };
const GS_KEY = 'yzjjr_buys';   // 這台手機買過、可以恢復的（之後接真的付款時改問商店）
const gsBuys = () => { try { return JSON.parse(localStorage.getItem(GS_KEY) || '{}'); } catch (e) { return {}; } };

// ================= 每天送的鑽石、月卡 =================
const mcOf = () => { const G = S && S.gem, M = G && G.mc; return M && GS_NUM.mc[M.k] ? M : null; };
const mcLeft = () => { const M = mcOf(); return M ? Math.max(0, GS_NUM.mcD - Math.max(0, shDay() - M.d0)) : 0; };   // 還有幾天（含今天）
const gsFree = () => gsClear() && !(typeof popBusy === 'function' && popBusy());
const gsClear = () => !(V.look && V.look.car) && !document.querySelector('#mission.on, #pop.on, #end.on, #dying.on, #evp.on, #thea, #opCv') && !$('app').classList.contains('drama') && !S.q && !(typeof DR !== 'undefined' && DR) && !(typeof LFE !== 'undefined' && LFE);   // 畫面上沒有別的（不看「剛跳過東西的那 6 秒」）
// 有新的一天就給：登入的只給今天，月卡把沒打開的日子一起補（買幾天就是幾天）
// §K2-13（方絢 12/31 選甲）：跟打卡同一套防改時間——這一次真的對到網路時間才發（checkin.js realNow）；原本只看「以前對到過」，關網路把手機日期往後調就能多領。對不到先不發，同一天連上了補發
function gsDaily(){ const G = gsG(); if (!G || !GEM.net() || !gsFree()) return; const rn = typeof realNow === 'function' ? realNow() : tNow(); if (rn == null) return; const d = shDay(rn); if (G.d != null && d <= G.d) return; G.d = d; let n = GS_NUM.day; const M = mcOf(); let end = null;
  if (M) { const C = GS_NUM.mc[M.k], pass = Math.max(0, d - M.d0), days = Math.min(GS_NUM.mcD, pass + 1); if (days > M.got) { n += (days - M.got) * C.day; M.got = days; }
    gsWeek(M, days); if (pass >= GS_NUM.mcD) { end = C.n; delete G.mc; } }
  G.n += n; save(); if (G.i) { gemFly(n); toast(`今天的鑽石 +${n}`); if (end) ev('', '鑽石', `${end}用完了`); } renderTop(); if (sheetT) renderSheet(); }
function gsWeek(M, days){ const C = GS_NUM.mc[M.k]; if (!C.wk) return; const w = Math.min(GS_NUM.wkN, Math.floor((days - 1) / 7) + 1), k = w - (M.w || 0); if (k <= 0) return; M.w = w; S.mat = S.mat || {};
  C.wk.forEach(([x, n]) => { S.mat[x] = (S.mat[x] || 0) + n * k; }); ev('good', C.n, `${C.wk.map(([x, n]) => `${matName(x)} ×${n * k}`).join('、')}放進倉庫了`); }

// ================= 左上角那一格 =================
function gemCell(){ const w = document.querySelector('#tcard .tcl'); if (!w) return; let b = $('gemC'); const on = !!S && (GEM.open() || !!(GEM.on() && S.gem && S.gem.v));   // v：還沒介紹、但信箱先送到了
  if (!b) { if (!on) return; b = document.createElement('button'); b.id = 'gemC'; b.type = 'button'; b.className = 'tmc'; b.innerHTML = `<img src="${MAT_IMG.gem5}" width="16" height="16" alt="鑽石"><b></b>`; b.onclick = e => { e.stopPropagation(); if (S && !GEM.open()) GEM.intro(); else if (S) { GS.at = ''; openSheet('gear', 'gem'); } }; w.insertBefore(b, $('wx')); }
  b.hidden = !on; const t = fmt(GEM.have()), e = b.lastElementChild; if (on && e.textContent !== t) e.textContent = t; }
{ const r0 = renderTop; renderTop = function(){ r0(); try { gemCell(); } catch (e) { console.error(e); } }; }
// 鑽石從畫面中間飛進那一格，數字跳一下
function gemFly(n){ const c = $('gemC'); if (!c || c.hidden || offline || (typeof pref !== 'undefined' && !pref.fx)) return; const r = c.getBoundingClientRect(); if (!r.width || getComputedStyle(c).visibility === 'hidden') return;
  const A = $('app').getBoundingClientRect(), x0 = A.left + A.width / 2, y0 = A.top + A.height * .45, x1 = r.left + 12, y1 = r.top + r.height / 2, k = Math.min(8, Math.max(2, n));
  for (let i = 0; i < k; i++) { const e = document.createElement('img'); e.src = MAT_IMG.gem5; e.className = 'gemfl'; e.alt = ''; e.style.cssText = `left:${x0 + (i % 4 - 1.5) * 26}px;top:${y0 + (i > 3 ? 24 : 0)}px;--dx:${x1 - x0 - (i % 4 - 1.5) * 26}px;--dy:${y1 - y0 - (i > 3 ? 24 : 0)}px;animation-delay:${i * 70}ms`; document.body.appendChild(e); setTimeout(() => e.remove(), 1100 + i * 70); }
  if (typeof SFX === 'function') try { SFX('coin'); } catch (e) {} setTimeout(() => { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }, 850); }

// ---------- 第一次在商店點開「強化卷軸」：介紹鑽石 ----------
let GS_HOLD = 0;   // 看完「強化卷軸」那張、按去看看過來的：這次先不跳鑽石，離開這頁再點開才講
let GS_IN = 0, GS_AT = 0;   // GS_AT＝什麼時候點進卷軸那一頁：先看得到店主那句，兩秒後才跳
function gsIntro(){ const G = gsG(); if (!G || G.i || GS_IN || offline || OFFP) return; if (!(sheetT === 'gear' && SS('shop') && shIn5())) { GS_AT = 0; if (GS_HOLD && !sheetT && gsFree() && performance.now() - GS_HOLD > 3000) GS_HOLD = 0; return; } if (GS_HOLD || !gsFree()) { GS_AT = 0; return; } if (!GS_AT) GS_AT = performance.now(); if (!noTut() && performance.now() - GS_AT < 1800) return; gsIntroGo(); }
// 介紹卡本身：只跳一次，看完接 cb。信箱第一次領鑽石也叫這個（GEM.intro）
function gsIntroGo(cb, noGo){ const G = gsG(); if (!G || GS_IN) return false; if (G.i) { if (cb) cb(); return false; }
  const end = () => { GS_IN = 0; G.i = 1; G.w = dk(); /* 哪一週介紹的：商隊下一週起來（dayshop.js） */ /* 玩家自己點出來的（強化卷軸、信箱的禮物）不佔這週的空位 */ save(); renderAll(); const c = $('gemC'); if (c) { c.classList.add('pop'); } if (cb) cb(); };
  if (noTut()) { end(); ev('good', '新功能', '高階、特階卷軸要用鑽石買，左上角看得到有幾顆'); return true; }
  GS_IN = 1; popMark(); flipCard(matImgTag('gem5', 80), '鑽石', [shFull() && featOn('shop') ? '高階、特階卷軸要用鑽石買。' : '鑽石先留著，之後在商店用得到。' /* 卷軸還沒擺出來（信箱第 2 個月就開） */, `你現在有 ${G.n} 顆，每天打開遊戲再送 ${GS_NUM.day} 顆。`], () => { end(); ev('good', '新功能', '新功能：鑽石'); }, !noGo /* 看完接著開別張小卡的，不帶去商店 */ && shFull() && featOn('shop') && !(sheetT === 'gear' && SS('shop') && shIn5()) ? scrShop : null); return true; }
// 給別的檔用：GEM.add(n)＝加 n 顆、存檔、左上角那格亮出來、鑽石飛進去；GEM.intro(cb)＝還沒介紹過就跳介紹卡；GEM.fly(n)＝只飛
GEM.add = n => { const G = gsG(); if (!G || !(n > 0)) return false; G.v = 1; G.n += n; save(); renderTop(); if (sheetT) renderSheet(); gemFly(n); return true; };
GEM.intro = (cb, noGo) => gsIntroGo(cb, noGo); GEM.fly = n => gemFly(n);

// ================= 商店「鑽石」頁 =================
const GS = { at:'' };   // at：'' 第一層、'p' 買鑽石、'm' 月卡
const ntd = n => `${fmt(n)} 元`;
const gsTop = t => `<div class="pb ns ofc ckt shtop shtop2"><span class="prf">${shFace()}</span><b class="f14">${esc(shName())}：「${t}」</b><small class="s5h">${gemIC(GEM.have())}<br>測試用</small></div>`;
const gsRow = (id, ic, n, d, tag, off) => `<button class="pb ns shc2 s5r${off ? ' dim' : ''}" data-b="sh_gs_${id}">${ic}<span class="s5n"><small>${n}</small><i>${d}</i></span><b>${tag}</b></button>`;
const gsBack = (k, n) => `<div class="ckhd"><button class="pb ns ckbk" data-b="sh_gs_"><b><i class="arl"></i> 回上一步</b></button><span class="pb ns ckt">${gsIc(k, 22)}<b>${n}</b></span></div>`;
function gemView(){ const G = gsG(); if (!G) return ''; const M = mcOf(), L = mcLeft();
  if (GS.at === 'p') return gsBack('gems', '買鑽石') + gsTop('要哪一包？') + `<div class="gspk">${GS_NUM.pack.map(([p, n], i) => `<button class="pb ns${i ? '' : ' hot'}" data-b="sh_gs_p${i}">${i === 1 ? matImgTag('gem5', 40) : `<span class="gsst">${Array.from({ length:p >= 990 ? 3 : p >= 690 ? 2 : 1 }, () => gsIc('gems', 36)).join('')}</span>`}<b>${n} 顆</b><i>${ntd(p)}</i></button>`).join('')}</div>`;
  if (GS.at === 'm') return gsBack('mc', '月卡') + gsTop('每天打開遊戲就領得到。') + ['s', 'b'].map(k => { const C = GS_NUM.mc[k], on = M && M.k === k, no = M && !on;
    return `<button class="pb ns gsmc${on ? ' on' : no ? ' dim' : ''}" data-b="sh_gs_m${k}"><span class="gsmh">${gsIc('mc', 36)}<span class="s5n"><small>${C.n}</small><i>${on ? `還有 ${L} 天` : no ? `${GS_NUM.mc[M.k].n}用完才能換` : `用 ${GS_NUM.mcD} 天，不會自動續`}</i></span><b>${on ? '用著' : ntd(C.p)}</b></span>
      <span class="gsli"><i>${matImgTag('gem5', 18)}買了先給 ${C.now} 顆</i><i>${matImgTag('gem5', 18)}每天 ${C.day} 顆</i><i>${IC('經驗', 1)}經驗多一成</i>${(C.wk || []).map(([x, n]) => `<i>${matImgTag(x, 18)}每週${matName(x).replace('強化', '')} ×${n}</i>`).join('')}</span></button>`; }).join('');
  return gsTop('要補一點鑽石嗎？') + `<div class="dsl">${gsRow('p', gsIc('gems'), '買鑽石', '挑一包', '<i class="arr"></i>')}${gsRow('m', gsIc('mc'), '月卡', M ? `${GS_NUM.mc[M.k].n}，還有 ${L} 天` : '每天領鑽石，經驗多一成', '<i class="arr"></i>')}${gsRow('s', gsIc('st'), '新手禮包', `鑽石 ${GS_NUM.starter[1]} 顆，一人一次`, G.st ? '買過了' : ntd(GS_NUM.starter[0]), G.st)}${gsRow('n', gsIc('na'), '去廣告', '付一次，以後不用看廣告', G.na ? '買過了' : ntd(GS_NUM.noad), G.na)}</div>
    <button class="gsrs" data-b="sh_gs_r">換手機了？<u>恢復買過的東西</u></button>`; }
function gsBtn(a){ const G = gsG(); if (!G) return; if (a === '' || a === 'p' || a === 'm') { GS.at = a; renderSheet(); $('shB').scrollTop = 0; return; }
  if (a === 'r') { const B = gsBuys(); if (B.na && !G.na) { G.na = 1; save(); toast('去廣告回來了'); renderAll(); } else toast('沒有要恢復的東西'); return; }
  if (a[0] === 'p') { const [p, n] = GS_NUM.pack[+a[1]]; gsBuy('gems', `鑽石 ${n} 顆`, p, [`馬上拿到 <b>${n}</b> 顆鑽石`], () => gsAdd(n)); return; }
  if (a === 's') { if (G.st) return; const [p, n] = GS_NUM.starter; gsBuy('st', '新手禮包', p, [`馬上拿到 <b>${n}</b> 顆鑽石`, '一人只能買一次'], () => { if (G.st) return; gsPaid1(); G.st = 1; gsAdd(n); }); return; }
  if (a === 'n') { if (G.na) return; gsBuy('na', '去廣告', GS_NUM.noad, ['本來要看廣告才拿得到的，直接按就拿得到', '付一次，永久有效'], () => { G.na = 1; try { localStorage.setItem(GS_KEY, JSON.stringify({ ...gsBuys(), na:1 })); } catch (e) {} }); return; }
  if (a[0] === 'm') { if (mcOf()) return; const C = GS_NUM.mc[a[1]]; if (!C) return; gsBuy('mc', C.n, C.p, [`馬上拿到 <b>${C.now + C.day}</b> 顆鑽石（含今天的 ${C.day} 顆）`, `之後每天 <b>${C.day}</b> 顆，一共 ${GS_NUM.mcD} 天；哪天沒打開，下次一起補`, `${GS_NUM.mcD} 天內經驗多一成`, ...(C.wk ? [`每週送${C.wk.map(([x, n]) => `${matName(x)} ${n} ${isStone(x) ? '顆' : '張'}`).join('、')}，共 ${GS_NUM.wkN} 次`] : []), '到期不會自動扣款'], () => { if (mcOf()) return; gsPaid1(); const M = G.mc = { k:a[1], d0:shDay(), got:1, w:0 }; gsAdd(C.now + C.day); gsWeek(M, 1); }); } }
function gsAdd(n){ gsPaid1(); gsG().n += n; renderTop(); gemFly(n); }
// 假購買的小卡：按了直接給
function gsBuy(ic, nm, p, L, ok){ const net = GEM.net();
  openPop(`<div class="smh"><span>${gsIc(ic, 40)}</span><div><b>${nm}</b><small>${ntd(p)}</small></div></div><div class="s5l">${L.map(x => `<div>${x}</div>`).join('')}</div><button class="smb" id="gsB" data-t="買 ${ntd(p)}" ${net ? '' : 'data-net="1" disabled'}>${net ? `買 ${ntd(p)}` : '連上網路才能買'}</button><div class="smno">測試用，按了直接給，不會真的付錢</div>`, `鑽石・${nm}`, IC('金幣', 2), true, 1);
  const b = $('gsB'); b.onclick = () => { b.disabled = true; closeMission(); ok(); save(); toast(`拿到了：${nm}`); renderAll(); }; }

// ================= 經驗券、掉寶券 =================
const bstOf = k => (S && S.bst && S.bst[k]) || 0, bstOn = k => !offline && bstOf(k) > 0, gtN = k => (S && S.gt && S.gt[k]) || 0;
const bstUsed = k => { const u = shRec().u; return (u && u[k]) || 0; };
const bstWhy = k => bstOf(k) > 0 ? '用著' : bstUsed(k) >= GS_NUM.bst[k].use ? '今天用過了' : gtN(k) < 1 ? '沒有券' : '';
function bstUse(k){ if (bstWhy(k)) return false; S.gt[k]--; const r = shRec(); r.u = r.u || {}; r.u[k] = (r.u[k] || 0) + 1; S.bst = S.bst || {}; S.bst[k] = GS_NUM.bst[k].min * 6e4; save(); toast(`${GS_NUM.bst[k].n}開始了，${GS_NUM.bst[k].min} 分鐘`); if (typeof SFX === 'function') try { SFX('ui_new'); } catch (e) {} bstChip(); return true; }
// §K4-券-廣（方絢 12/28）：每天看廣告拿 1 張半小時經驗券。另外算一種（S.gt.bxh），用了跟一小時的同一個效果、同一個倒數（S.bst.bx）
//   建議（要方絢定）：跟鑽石買的共用「一天只能用 1 張經驗券」（shRec().u.bx），用著的時候不能再疊
const BXH = { n:'半小時經驗券', min:30 };
const bxhWhy = () => bstOf('bx') > 0 ? '經驗券用著' : bstUsed('bx') >= GS_NUM.bst.bx.use ? '今天用過經驗券了' : gtN('bxh') < 1 ? '沒有券' : '';
function bxhUse(){ if (bxhWhy()) return false; S.gt.bxh--; const r = shRec(); r.u = r.u || {}; r.u.bx = (r.u.bx || 0) + 1; S.bst = S.bst || {}; S.bst.bx = BXH.min * 6e4; save(); toast(`${BXH.n}開始了，${BXH.min} 分鐘`); if (typeof SFX === 'function') try { SFX('ui_new'); } catch (e) {} bstChip(); return true; }
const bxhAdOk = () => bstShop() && typeof adCan === 'function' && adCan() && dsh().rd !== shNow();   // 加成券介紹的那天先不出，隔天才有
async function bxhAd(){ if (bxhAdOk() && adN('xh') >= 1) { toast('今天領過了，明天早上 6 點再來'); return; } if (!bxhAdOk()) return; const ok = await adRun(); if (!ok || adN('xh') >= 1) return; if (!MAT_IMG.bxh) MAT_IMG.bxh = MAT_IMG.bx;
  S.gt = S.gt || {}; S.gt.bxh = (S.gt.bxh || 0) + 1; adRec().xh = 1; save(); if (typeof shFly === 'function') shFly('bxh', 1, 2); toast(`拿到 1 張${BXH.n}，在倉庫的票券頁`); if (sheetT) renderSheet(); }
const bxhCard = () => { if (!bxhAdOk()) return ''; if (!MAT_IMG.bxh) MAT_IMG.bxh = MAT_IMG.bx; const got = adN('xh') >= 1; return `<button class="pb ns shc2 s5r${got ? ' dim' : ''}" data-b="sh_gs_xa">${matImgTag('bxh', 32)}<span class="s5n"><small>${BXH.n}</small><i>${got ? '明天再來' : `${adWord('看廣告拿 1 張', '直接領 1 張')}・今天 1 次`}</i></span><b>${got ? '領過了' : DUN_AD.free() || adTest() ? '領' : '看廣告'}</b></button>`; };
const bstMin = k => Math.max(1, Math.ceil(bstOf(k) / 6e4));
// 經驗多幾成（sim.js gainExp）：月卡和經驗券加在一起；離線那段只算月卡
const gemXp = () => 1 + (GEM.on() && mcLeft() > 0 ? GS_NUM.mc[S.gem.mc.k].xp : 0) + (bstOn('bx') ? GS_NUM.bst.bx.add : 0);
// 掉寶多幾成（combat.js 寶箱、loot.js 素材）
const gemDrop = () => bstOn('bd') ? GS_NUM.bst.bd.add : 0;
// 多掉的素材：每一個有五成多一個，記成「只能打造」。先記在他身上，跟著進倉庫
function gemMat(h, k, n, pos){ const p = gemDrop(); if (!p) return; let x = 0; for (let i = 0; i < n; i++) if (chance(p)) x++; if (!x) return; gainMat(h, k, x, pos); const M = h.mns = h.mns || {}; M[k] = (M[k] || 0) + x; }
const matNs = k => Math.min((S.mns && S.mns[k]) || 0, (S.mat || {})[k] || 0), matFree = k => ((S.mat || {})[k] || 0) - matNs(k);   // 倉庫裡幾個不能交出去、幾個可以
{ const h0 = matHome; matHome = function(h, ...a){ const m = h.mns, B = { ...(h.mats || {}) }, r = h0(h, ...a); if (m) { Object.keys(m).forEach(k => { if (B[k] > 0 && !((h.mats || {})[k] > 0)) { S.mns = S.mns || {}; S.mns[k] = matNs(k) + Math.min(m[k], B[k]); delete m[k]; } else if (!(B[k] > 0)) delete m[k]; }); if (!Object.keys(m).length) delete h.mns; } return r; }; }
{ const t0 = matTake; matTake = function(k, n){ const f = {}, L = k === 'e6' ? ['e6', 'b0'] : [k]; L.forEach(x => { f[x] = [matNs(x), (S.mat || {})[x] || 0]; }); t0(k, n); if (S.mns) L.forEach(x => { const used = f[x][1] - ((S.mat || {})[x] || 0), left = Math.max(0, f[x][0] - used); if (left) S.mns[x] = left; else delete S.mns[x]; }); }; }   // 打造、丟棄先用不能交出去的

// ---------- 每秒：券的時間、帶著券出門的、每天的鑽石 ----------
let GS_T = 0;
// 券的時間什麼時候停：暫停、切走、離線，還有看小卡、問話、整頁演出、他過世或在選人的時候
const bstStop = () => S.paused || uiHold() || document.hidden || !!S.q || !!document.querySelector('#mission.on, #pop.on, #end.on, #dying.on, #evp.on, #thea') || $('app').classList.contains('drama') || ['dead', 'dying', 'retired', 'left'].includes(H().act);
function gsTick(){ const now = performance.now(), dt = Math.min(2000, now - GS_T); GS_T = now; if (!S || offline || OFFP || S.needPick || !H()) { bstChip(); return; }
  if (typeof DUN_AD !== 'undefined' && !DUN_AD.gs) { DUN_AD.gs = 1; DUN_AD.free = () => !!(GEM.on() && S.gem && S.gem.na); }   // 去廣告（duntix.js）
  if (S.bst && !bstStop()) Object.keys(S.bst).forEach(k => { if (!GS_NUM.bst[k]) { delete S.bst[k]; return; } S.bst[k] -= dt; if (S.bst[k] <= 0) { delete S.bst[k]; toast(`${GS_NUM.bst[k].n}用完了`); if (sheetT === 'gear' && SS('tkt')) renderSheet(); save(); } });
  [S.offers, S.agTasks].forEach(L => (L || []).forEach(x => { if (x.bst) delete x.bst; }));   // 退回板子上的：帶券的勾也收掉，不然他自己接了會用掉
  { const G = S.gem, st = typeof dsh === 'function' ? dsh().st : {}; if (G && !G.i && (st.tk || st.cube || st.xadd || st.xmove || st.xlock)) G.i = 1; }   // 舊的測試存檔：已經開過要用鑽石買的東西，當作介紹過
  { const b = $('gsB'); if (b && b.dataset.net && GEM.net()) { delete b.dataset.net; b.disabled = false; b.textContent = b.dataset.t; } }   // 小卡開著的時候才連上網路
  const h = H(), o = h.act === 'mission' && h.mission; if (o && o.bst && ['work', 'nwork', 'slot'].includes(mPhase(h))) { const L = o.bst; delete o.bst; L.forEach(k => { if (GS_NUM.bst[k]) bstUse(k); }); }   // 真的開始做了才用掉
  bstChip(); if (performance.now() > 5000) { gsDaily(); gsIntro(); } }
setInterval(() => { try { gsTick(); } catch (e) { console.error(e); } }, 500);
// 用著的券：右下他的狀態列上面那排加成（§K2-8-1，bufbar.js）寫剩幾分鐘；這裡只更新倉庫「票券」頁那一行
function bstChip(){ ['bx', 'bd'].forEach(k => { if (!(bstOf(k) > 0)) return; const l = document.querySelector(`[data-bstl="${k}"]`), t = `用著，還有 ${bstMin(k)} 分鐘`; if (l && l.textContent !== t) l.textContent = t; }); }

// ---------- 商店「買東西 › 加成券」 ----------
const BST_D = { bx:'經驗多五成，用 1 小時', bd:'打怪多掉五成，用 1 小時' };
const bstShop = () => GEM.open() && !!dsh().st.bst, shInB = () => typeof CK !== 'undefined' && CK.last === 'gear/shop' && CK.step['gear/shop'] === '加成券';
DS_STEP.push(['bst', 'bx', '加成券', ['商店多了加成券，用鑽石買。', '經驗券：經驗多五成。掉寶券：打怪多掉五成。各用 1 小時。'], () => S.day >= DS_OLD && GEM.open() && zoneOpen(2)]);   // 跟別的新東西排同一隊（dayshop.js dsTick）
// 第一次儲值的隔天（手機早上 6 點）就輪到加成券，不用排在商隊那幾樣後面（方絢 12/25 選）；荒地還沒開就等荒地開；沒儲值的照原本的順序
const gsPaid = () => { const G = S && S.gem; if (!G) return null; return G.p0 != null ? G.p0 : G.st || G.mc ? 0 : null; }, gsPaid1 = () => { const G = gsG(); if (G && G.p0 == null) G.p0 = gsPaid() ?? shDay(); };   // p0＝第一次買鑽石、月卡、新手禮包的那天；舊的測試存檔買過的當作早就買了
const bstEarly = () => { const p = gsPaid(); return p != null && shNow() > p; };
{ const d0 = dsDue; dsDue = function(){ const x = DS_STEP.find(y => y[0] === 'bst'); return x && !dsh().st.bst && bstEarly() && GEM.open() && zoneOpen(2) /* 儲值過的不用等第 6 個月 */ ? x : d0(); }; }
const bstShopV = () => !bstShop() ? '' : `<div class="shh2">加成券</div><div class="shg">${['bx', 'bd'].map(k => { const o = SH5[k], full = shLeft(k) <= 0, poor = !full && GEM.have() < o.g; return `<button class="pb ns shc2 s5r${full || poor ? ' dim' : ''}" data-b="sh_${k}">${matImgTag(k, 32)}<span class="s5n"><small>${GS_NUM.bst[k].n}</small><i>${poor ? `<em>還差 ${o.g - GEM.have()} 顆</em>` : BST_D[k]}</i></span><b>${full ? '賣完了' : gemIC(o.g)}</b></button>`; }).join('')}${bxhCard()}</div>`;
const BST_L = { bx:'經驗多五成', bd:'打怪掉的素材和寶箱多五成' };
function bstBuy(k){ const B = GS_NUM.bst[k], o = SH5[k], rec = shRec(), lf = shLeft(k, rec);
  s5Card({ k, nm:B.n, rec, g1:o.g, L:[`${BST_L[k]}，用 ${B.min} 分鐘`] }); }

// ---------- 倉庫「票券」頁 ----------
const spN = () => (S && S.dun && S.dun.sp) || 0, tktOn = () => !!S && (!!S.gt || spN() > 0);
function tktView(){ const R = [], row = (k, n, d, bt, cl = '') => `<div class="pb ns shc2 s5r ${cl}">${matImgTag(k, 32)}<span class="s5n"><small>${n}</small><i>${d}</i></span>${bt}</div>`, B = (id, t, off, au) => `<button class="pb gsgo${au ? ' au' : ''}" data-b="sh_gs_${id}" ${off ? 'disabled' : ''}>${t}</button>`;
  if (spN() > 0) R.push(row('tk', `特殊票券 ×${spN()}`, '副本的券用完，還能多打', typeof dunQk === 'function' && dunQk() ? B('d', '去副本 ›') : ''));
  ['bx', 'bd'].forEach(k => { const n = gtN(k), on = bstOf(k) > 0, w = bstWhy(k), nm = GS_NUM.bst[k].n; if (on) R.push(row(k, `${nm}${n ? ` ×${n}` : ''}`, `<span data-bstl="${k}">用著，還有 ${bstMin(k)} 分鐘</span>`, '', 'gson')); else if (n) R.push(row(k, `${nm} ×${n}`, w || BST_D[k], B('u' + k, '用 1 張', !!w, 1))); });
  if (gtN('bxh') > 0) { if (!MAT_IMG.bxh) MAT_IMG.bxh = MAT_IMG.bx; const w = bxhWhy(); R.push(row('bxh', `${BXH.n} ×${gtN('bxh')}`, w || `經驗多五成，用 ${BXH.min} 分鐘`, B('xh', '用 1 張', !!w, 1))); }   // §K4-券-廣
  return R.length ? `<div class="dsl">${R.join('')}</div>` : '<div class="pb ns ofc mnote wk">現在沒有票券</div>'; }

// ---------- 出發前：帶一張券（cards.js ckMis） ----------
let GS_TK = { id:null, L:[] };   // 正在看的那件勾了哪幾種
const bstPick = o => { if (GS_TK.id !== o.id) GS_TK = { id:o.id, L:[] }; const q = k => (S.queue || []).filter(x => x !== o && (x.bst || []).includes(k)).length; return ['bx', 'bd'].filter(k => gtN(k) > q(k) + (((H().mission || {}).bst || []).includes(k) ? 1 : 0)); };
const bstRow = o => bstPick(o).map(k => { const on = GS_TK.L.includes(k); return pgRo(`data-gtk="${k}"`, matImgTag(k, 28), `帶 1 張${GS_NUM.bst[k].n}`, bstUsed(k) >= GS_NUM.bst[k].use ? '今天用過了，明天以後出門才會用' : '他開始做才算時間', `<u class="pgtg ${on ? 'g' : 'n'}">${on ? '帶著' : '沒帶'}</u>`, on ? 'on' : ''); }).join('');
function bstRowBind(M, o){ M.querySelectorAll('[data-gtk]').forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.gtk, i = GS_TK.L.indexOf(k); if (i < 0) GS_TK.L.push(k); else GS_TK.L.splice(i, 1); const on = i < 0; b.classList.toggle('on', on); const u = b.querySelector('u'); u.textContent = on ? '帶著' : '沒帶'; u.className = 'pgtg ' + (on ? 'g' : 'n'); }); }
const bstTake = o => { const L = GS_TK.id === o.id ? GS_TK.L.filter(k => bstPick(o).includes(k)) : []; if (L.length) o.bst = L; else delete o.bst; GS_TK = { id:null, L:[] }; };

// 商店、票券頁的按鈕都從 shopBuy 進來（cards.js shBuy5 之前先問這裡）
const gsShop = k => k === 'gs_xa' ? (bxhAd(), true) : k === 'gs_xh' ? (bxhUse() && renderSheet(), true) : k.startsWith('gs_') ? (k === 'gs_d' ? (closeSheet(), dunPop()) : k.startsWith('gs_u') ? (bstUse(k.slice(4)) && renderSheet()) : gsBtn(k.slice(3)), true) : k === 'bx' || k === 'bd' ? (bstBuy(k), true) : false;
