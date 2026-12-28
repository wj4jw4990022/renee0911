// §村-1 §村-2 §村-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · vbuild.js：村子建設（方絢 12/24 看過草圖和事件順序表選「照這樣做」）
//   §村-1 大樹和長椅、§村-2 學堂、§村-3 歷代故事館。第 4 位勇者起，村長來談 → 你選一起蓋 → 一期一期付 → 蓋好蓋布 → 揭幕
//   好處只有心情和故事，不加戰力，也沒有維護費。蓋好以後的生活在 js/vblife.js，圖在 js/vbart.js，台詞在 js/vblines.js
'use strict';

// ---------- 數字都在這裡（之後要調只改這裡；設施 6 級的價錢在 data.js FAC6_P） ----------
const VBN = { wk:4 /* 一期蓋幾週 */, gap:3 /* 揭幕後隔幾個月才談下一樣 */, askWk:1 /* 當月第幾週起村長才來（0＝第 1 週） */,
  settle:3 /* 更後面的勇者：接手幾個月後才談 */, grow:[12, 36, 72] /* 大樹滿幾個月長大一號 */,
  tell:[1, 12] /* 講故事：揭幕後第幾個月、之後隔幾個月 */, fam:[3, 12], sit:[2, 12], yard:[0, 6], mail:[3, 3], gst:[1, 12], stay:3 /* 家人住幾天 */, mood:6 };
const VBK = ['tree', 'school', 'hall'];
const VBD = {
  tree:  { n:'大樹和長椅', p:[10000, 10000, 10000], gen:4, mon:14, st:['種下樹苗', '兩張長椅', '路燈'], sp:'大樹' },
  school:{ n:'村子學堂',   p:[23000, 23000, 24000], gen:4, mon:0,  st:['地基', '牆和屋架', '屋頂和門窗'], sp:'學堂' },
  hall:  { n:'歷代故事館', p:[40000, 40000, 40000], gen:5, mon:6,  st:['地基', '牆和屋架', '屋頂和門窗'], sp:'故事館' } };

// ---------- 狀態：S.vb[樣] = { ask:談過, n:蓋好幾期, w:{ i, at, until }, op:揭幕那個月 }、S.vb.rib = 綁了緞帶的是第幾位 ----------
const vbOf = k => (typeof S !== 'undefined' && S && S.vb && S.vb[k]) || null;
const vbGot = k => { const b = vbOf(k); return !!b && b.op != null; };
const vbBuilt = k => { const b = vbOf(k); return !!b && !!(b.op != null || b.n || b.w); };   // 開工了（付了第一期）：地圖「村子」那頁就有這一格
const vbMut = k => { const V0 = S.vb = S.vb || {}; return k ? (V0[k] = V0[k] || { n:0 }) : V0; };
const vbRib = () => (S.vb && S.vb.rib) || [];
const vbHad = h => S.day - (h.joined ?? h.born ?? S.day);   // 他接手幾個月了
const vbNow = () => VBK.find(k => { const b = vbOf(k); return b && b.ask && b.op == null; }) || null;   // 談過、還沒揭幕的那一樣（一次只有一樣）
const vbLive = h => !!h && !['dead', 'retired', 'left', 'dying'].includes(h.act);
// 下一樣輪到誰：前一樣揭幕、隔滿幾個月、第幾位接手多久
function vbNext(h){ if (!h || vbNow()) return null; const i = VBK.findIndex(k => !vbGot(k)); if (i < 0) return null; const k = VBK[i], D = VBD[k], g = S.gen || 1;
  if (g < D.gen || vbHad(h) < (g === D.gen ? D.mon : Math.min(D.mon, VBN.settle))) return null;
  if (i && S.day - vbOf(VBK[i - 1]).op < VBN.gap) return null; return k; }

// ---------- 村長來談 ----------
const vbFree = () => !H().jl /* §惡 他被關著：等他回來 */ && !cbFight(H()) /* 打魔王、守門、守村、正在打怪：村長先不來、也不演（跟商會同一條，v23.44） */ && !offline && !S.paused && !S.q && !(S.qq || []).length && !(S.bq && S.bq.open) && !S.agOut && !(typeof ME !== 'undefined' && ME.bed) && !LFE && !(typeof TS !== 'undefined' && TS) && !(typeof DR !== 'undefined' && DR) && !(typeof MEET !== 'undefined' && MEET.q && !MEET.done)
  && !(typeof VRAID !== 'undefined' && VRAID) && !uiHold() && !uiBusy() && !popHold() && !popBusy() && !mtHold() && !$('evp').classList.contains('on') && !$('mission').classList.contains('on') && !document.querySelector('#opCv, #thea, #end.on, #dying.on');
function vbAsk(){ const h = H(); if (!vbLive(h) || (S.gen || 1) < VBD.tree.gen) return; const hr = hourOf(); if (wkOf() < VBN.askWk || hr < 9 || hr >= 18) return;
  const k = vbNext(h), my = npc('mayor'); if (!k || !my || !my.alive || my.gone || (my.sick || 0) > dk() || typeof stkOn === 'function' && stkOn(h) /* 他在罷工：村長這週不來 */ || famGrief(h) || h.act === 'bed' || S.build && (S.f5P || []).length) return; const D = VBD[k], c = D.p[0]; if (S.gold < c + payNeed() || !vbFree()) return;
  vbMut(k).ask = S.day; S.vb[k].n = S.vb[k].n || 0;
  ask('vbuild', `（村長${my.name}走進事務所：「${vbT('ask_' + k, h)}第一期要 ${fmt(c)} 金，你要不要一起蓋？」）`, [`一起蓋（${fmt(c)} 金）`, '過陣子再說'], { id:my.id, k, c, nt:'（這次先不談，想蓋時去設施頁）', me:1 /* 問你本人的：沒回不寫成他自己決定 */ }, 2); save(); }
QH.vbuild = function(i, d){ const D = VBD[d.k]; if (!D || !vbOf(d.k)) return; if (i === 0 && vbPay(d.k, 0)) { sysSee(`（村長笑著道謝，明天就叫工人來）`); if (S.tut && S.tut.on && !S.vb.led && !S.tut.fk) { S.vb.led = 1; S.tut.fk = { k:'vb', d:dk() }; if (typeof tutDraw === 'function') tutDraw(); } return; }
  if (i === 1) sysSee(`（村長點點頭：「不急。」）`); ev('', '村子建設', `${D.n}：想蓋的時候，去事務所的設施頁付第一期`); };

// ---------- 付一期 ----------
function vbPay(k, i){ const b = vbOf(k), D = VBD[k]; if (!b || b.w || b.op != null || b.n !== i || i > 2) return false; const c = D.p[i]; if (S.gold < c || DKR.stop() /* §G2-缺 欠薪時不能付 */) return false;
  S.gold -= c; finAdd('office', -c, D.n); b.w = { i, at:dk() + 1, until:dk() + 1 + VBN.wk };
  ev('good', '村子建設', `你付了 ${fmt(c)} 金，${D.n}第 ${i + 1} 期（${D.st[i]}）明天開工，${VBN.wk} 週後好`); if (typeof buyFx === 'function') buyFx([{ ic:'金幣', t:`-${fmt(c)}`, bad:1 }]); save(); renderAll(); return true; }
// 蓋好一期：看日期就知道，離線那段也算
function vbWork(){ const k = vbNow(), b = k && vbOf(k); if (!b || !b.w || dk() < b.w.until) return; const D = VBD[k], i = b.w.i; b.n = i + 1; b.w = null;
  ev('good', '村子建設', i < 2 ? `${D.n}的${D.st[i]}好了，可以去設施頁付下一期` : `${D.n}蓋好了，蓋著布等你和他來揭幕`); if (!offline) { save(); renderAll(); } }

// 待辦（方絢 12/25 看過順序表）：蓋好一期、等揭幕各一條，付了或揭幕了就不見。點了：付下一期去設施頁，揭幕去看蓋著布的那一棟
function vbTodo(){ const k = S.vb && vbNow(), b = k && vbOf(k); if (!b || b.w || !b.n) return null; const D = VBD[k]; return b.n < 3 ? ['', `${D.sp}第\u00a0${b.n}\u00a0期好了，可以付下一期`, 'office', 'fac9', '事務所'] : ['', `${D.sp}蓋好了，等你和他揭幕`, 'vbSee', '', '事務所']; }
function vbGoSee(){ const k = vbNow(), b = VBLK.find(x => x.vb === k); if (b) vlkGo(b); }

// ---------- 設施頁：多一列「村子建設」 ----------
const vbRowOn = () => !!(S.vb && VBK.some(k => vbOf(k) && vbOf(k).ask != null));
function vbRowTxt(){ const k = vbNow(); if (!k) return VBK.every(vbGot) ? '三樣都蓋好了' : `${VBK.filter(vbGot).map(x => VBD[x].sp).join('、')}蓋好了`; const b = vbOf(k), D = VBD[k];
  return b.w ? `${D.n}：正在做${D.st[b.w.i]}` : b.n >= 3 ? `${D.n}：等揭幕` : b.n ? `${D.n}：可以付下一期` : `${D.n}：還沒開始蓋`; }
{ const f0 = facView; facView = function(){ const t = f0.apply(this, arguments); return vbRowOn() ? t.replace('<button class="pb ns of5cl" data-of="clinic"', `<button class="pb ns of5cl" data-of="vb"><span class="of5ci">${IC('村子', 3)}</span><span><b class="f16">村子建設</b><small>${esc(vbRowTxt())}</small></span><i><i class="arr"></i></i></button><button class="pb ns of5cl" data-of="clinic"`) : t; }; }
{ const b0 = ofBtn; ofBtn = function(v){ if (v === 'vb') { vbPop(); return; } if (/^vbpay_/.test(v)) { const k = v.slice(6), b = vbOf(k); if (b && vbPay(k, b.n)) closeMission(); renderAll(); return; } return b0(v); }; }
function vbPop(){ const k = vbNow() || [...VBK].reverse().find(vbGot), b = vbOf(k), D = VBD[k]; if (!b) return; const n = b.n, end = b.op != null, wait = !b.w && n < 3 && !end, c = wait ? D.p[n] : 0;
  const did = VBK.filter(x => x !== k && vbGot(x)).map(x => VBD[x].n).concat(n ? [`${D.n}（${D.st.slice(0, n).join('、')}）`] : []);
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${IC('村子', 4)}</span><div><b class="f16">${D.n}<span${TIPA('問號', '村子建設', `一樣分三期，每期蓋 ${VBN.wk} 週，沒有維護費。蓋好以後，他會去坐、去講故事，心情會變好；不加戰力。換了勇者也會接著蓋。`)}>${IC('問號', 2)}</span></b>${sqN(3, n)}</div></div>
    <div class="pb ofc mtb"><div><span>蓋好了</span><b>${did.length ? did.join('、') : '還沒有'}</b></div>${end ? '' : b.w ? `<div><span>這一期</span><b>${D.st[b.w.i]}，還要 ${Math.max(1, b.w.until - Math.max(dk(), b.w.at))} 週</b></div>` : n >= 3 ? '<div><span>這一期</span><b>都好了，等你和他一起揭幕</b></div>' : `<div><span>這一期</span><b>${D.st[n]}（蓋 ${VBN.wk} 週）</b></div><div><span>要付</span><b>${fmt(c)} 金</b></div>`}</div>
    ${wait ? payShort(c) : ''}<div class="bzbt">${wait ? `<button class="pb au" data-of="vbpay_${k}" ${S.gold >= c && !DKR.lock() ? '' : 'disabled'}>${DKR.lock() ? '先補薪水' : S.gold >= c ? `付第 ${n + 1} 期` : '錢不夠'}</button>` : ''}<button class="pb" data-of="no">${wait ? '先不要' : '好'}</button></div>`, '村子建設', '村子'); }
// 第一次付完：黃框帶你按到設施頁那一列，只講一句（關了教學就不帶）
const VBFS = { n:'f', when:() => true, at:() => { const q = s => document.querySelector(s); if (sheetT === 'menu') return [q('[data-mb="office"]'), `點「${MB.office.n}」。`]; if (sheetT) return q('[data-of="vb"]') ? [q('[data-of="vb"]'), '之後在這裡付下一期。'] : [null, '']; return [$('bMenu'), '點「選單」。']; } };
{ const f0 = t1FS; t1FS = function(){ const F = S.tut.fk; if (!F || F.k !== 'vb') return f0.apply(this, arguments); const end = () => { S.tut.fk = null; save(); return null; };
    if (tutHas('k', 'f')) { S.tut.k = S.tut.k.filter(k => k !== 'f'); return end(); } if (!vbRowOn() || dk() - F.d > 1) return end();
    if (sheetT === 'office' && document.querySelector('[data-of="vb"]')) { F.s = F.s || Date.now(); if (Date.now() - F.s > 7000) return end(); } else if (F.s) return end(); if (S.q || LFE) return null; return VBFS; }; }
{ const b0 = ofBtn; ofBtn = function(v){ if (v === 'vb' && S.tut && S.tut.fk && S.tut.fk.k === 'vb') { S.tut.fk = null; save(); } return b0(v); }; }   // 自己點進去看了：帶完了

// ---------- 位置 ----------
const VBG = (() => { const s = k => VSLOTS.find(b => b.k === k), TX = Math.round(s('monument').x - 45), HX = Math.round(s('grave').x - 52), g = t => V_BASE + VOFF[t] + 2;
  return { tree:{ X:TX, t:2, gy:g(2), w:82, h:44 }, hall:{ X:HX, t:2, gy:g(2), w:86, h:72 }, school:{ X:106, t:1, gy:g(1), w:76, h:66 } }; })();
const vbLeft = () => vbOf('hall') && (vbOf('hall').n || vbOf('hall').w) ? -195 : -105;   // 鏡頭最左能到哪（故事館開工以後再往左一點）
const vbY = k => V_WALK + VOFF[VBG[k].t];
const vbNt = () => hourOf() >= 18 || hourOf() < 6;
const vbSea = () => { const m = S.day % 12; return m >= 2 && m < 5 ? 'spring' : m >= 5 && m < 8 ? 'summer' : m >= 8 && m < 11 ? 'autumn' : 'winter'; };
const vbYr = () => { const b = vbOf('tree'); if (!b || b.op == null) return 0; const m = S.day - b.op; return VBN.grow.filter(x => m >= x).length; };
const VBLK = VBK.map(k => ({ k:'vb_' + k, vb:k, t:VBG[k].t, x:VBG[k].X - VBG[k].w / 2, w:VBG[k].w, i:0, n:{ tree:'大樹', school:'學堂', hall:'故事館' }[k] }));   // 地圖「村子」那頁的格子（vlook.js）
// 還沒揭幕的：蓋到哪就畫到哪，三期都好了是蓋著布的樣子
const vbCloth = k => VB.memo('cl' + k, () => { const w = k === 'tree' ? 78 : VBG[k].w + 8, h = k === 'tree' ? 38 : VBG[k].h + 6; return VB.raw(w, h, r => { r(-2, -2, w + 4, h + 4, '#3f2631'); r(0, 0, w, h, '#d9d2f0'); r(0, 0, w, 2, '#f4f0ff'); for (let x = 9; x < w - 4; x += 12) r(x, 4, 2, h - 6, '#b9aede'); r(0, Math.round(h * .45), w, 5, '#e0574a'); r(0, Math.round(h * .45), w, 1, '#f08a78'); }); });
const vbPile = () => VB.memo('pile', () => VB.raw(40, 20, r => { [[0, 15, 26], [2, 10, 22], [4, 5, 18]].forEach(([x, y, w]) => { r(x - 2, y - 2, w + 4, 9, '#3f2631'); r(x, y, w, 5, '#b07c46'); r(x, y, w, 1, '#d8a468'); r(x + w - 3, y, 3, 5, '#e8c088'); }); r(31, 1, 3, 19, '#3f2631'); r(28, 0, 12, 9, '#3f2631'); r(30, 2, 8, 5, '#f4eee0'); }));   // 還沒蓋好第一期：一堆木料和一塊牌子
const vbPic = k => { const b = vbOf(k), c = b && b.op == null ? (b.n >= 3 ? vbCloth(k) : !b.n ? vbPile() : k === 'tree' ? VB.tree(0, vbSea()) : VB.stage(k, b.n)) : k === 'tree' ? VB.tree(vbYr(), vbSea()) : VB[k](false); return c._u = c._u || c.toDataURL(); };
const vbTH = () => [26, 44, 56, 66][vbYr()];   // 大樹現在多高

// ---------- 畫（村子座標；g 可以是左上小畫面） ----------
const vbShow = () => LFE && LFE.k === 'vb' ? LFE : null;
function vbTree(g, st, now, rib){ const X = VBG.tree.X, gy = VBG.tree.gy, yr = vbYr(), rw = yr > 1 ? 26 : 22, r = VB.ring(rw); akPut(g, r, X, gy + 1); akPut(g, VB.tree(yr, vbSea()), X, gy - 4); g.drawImage(r, 0, 3, r.width, r.height - 3, X - r.width / 2, gy + 1 - r.height + 3, r.width, r.height - 3);
  if (!yr) { g.fillStyle = '#3f2631'; g.fillRect(X + 5, gy - 26, 5, 21); g.fillStyle = '#d8a468'; g.fillRect(X + 7, gy - 24, 2, 19); g.fillStyle = '#f4eee0'; g.fillRect(X - 1, gy - 16, 9, 2); }   // 樹苗旁邊綁一根木棍撐著
  if (rib) VB.ribbon(g, X, gy - 4, rib, now, yr); if (st >= 2) [-27, 27].forEach(d => akPut(g, VB.bench(), X + d, gy)); if (st >= 3) akPut(g, akLamp(vbNt()), X - 45, gy + 1); }
function vbDraw(g, k, now){ const b = vbOf(k); if (!b || !b.n && !b.w) return; const { X, gy, w, h } = VBG[k], L = vbShow(), open = !!L && L.it.s === 'open' && L.it.b === k, n = b.op != null ? 3 : b.n, cov = b.op == null && n >= 3, big = g === ctx;
  if (k === 'tree') { if (n) vbTree(g, n, now, open ? L.rib || 0 : L && L.rib != null ? L.rib : vbRib().length); }
  else { if (n) akPut(g, n >= 3 ? VB[k](vbNt()) : VB.stage(k, n), X, gy + 1); if (k === 'school' && b.op != null) akPut(g, VB.board(), X - 68, gy + 2); }
  if (cov && big) { const q = open ? L.ck || 0 : 0; if (q < 1) { const ch = k === 'tree' ? 38 : h + 6, cw = k === 'tree' ? 78 : w + 8; f5Cloth(X - cw / 2, gy - ch, cw, ch + 1, now, q, 0 /* 你和他一人一邊拉 */); if (!q) f5Bow(X, gy - ch * .55); } }
  else if (cov) { g.fillStyle = '#3f2631'; const ch = k === 'tree' ? 38 : h + 6, cw = k === 'tree' ? 78 : w + 8; g.fillRect(X - cw / 2 - 2, gy - ch - 2, cw + 4, ch + 4); g.fillStyle = '#d9d2f0'; g.fillRect(X - cw / 2, gy - ch, cw, ch); } }
function vbSee(k, x, hw){ const G = VBG[k]; return G.X + 90 > x - hw && G.X - 90 < x + hw; }
function vbBack(g, now){ if (!S || !S.vb) return; const x = cam.x, hw = 200 / cam.z; VBK.forEach(k => { if (!vbOf(k) || !vbSee(k, x, hw)) return; vbDraw(g, k, now);
    if (vbGot(k) && !LFE && !elvNoTag()) { const G = VBG[k], hN = V.x != null && !V.inside && (V.t || 0) === G.t && Math.abs(V.x - G.X) < 30; if (!hN) nameTag(g, VBD[k].sp === '故事館' ? VBD[k].n : k === 'tree' ? '大樹' : VBD[k].n, G.X, G.gy + 9, 'npc'); }
    if (vbGot(k)) { const G = VBG[k], hh = k === 'tree' ? vbTH() : G.h, ww = k === 'tree' ? 80 : G.w; vilHits.push({ r:[G.X - ww / 2, G.gy - hh, ww, hh], k:'vb', i:k }); } }); }
function vbMini(g, x, hw, now){ if (S && S.vb) VBK.forEach(k => { if (vbOf(k) && vbSee(k, x, hw)) vbDraw(g, k, now); }); }
function vbTap(k){ if (k === 'tree') { const n = vbRib().length; toast(n ? `大樹：樹枝上綁著 ${n} 位前代的緞帶` : '大樹：等第一條緞帶'); } else if (k === 'school') toast('村子學堂：早上八點上學，下午三點放學'); else { if (vbLook()) return; const L = vbItems().map(o => `${o.w.name}的${o.nm}`); toast(L.length ? `歷代故事館：${L.join('、')}` : '歷代故事館'); } }
// 工地：正在做的那一期（晚上收工只剩一盞燈）；已經做好的部分在 vbDraw
function vbSite(now){ const k = vbNow(), b = k && vbOf(k); if (!b || !b.w || vbShow() || !vbSee(k, cam.x, 200 / cam.z)) return; const { X, gy, w, h } = VBG[k], Y = vbY(k), hr = hourOf(), i = b.w.i, tree = k === 'tree', tall = !tree && i > 0, W = tree ? 54 : w, H1 = h + 4, x = X - W / 2, lift = tall ? gy - H1 * .42 : Y - 1;
  if (dk() < b.w.at) { [-25, 6].forEach((o, n) => { for (let j = 0; j < 3 - n; j++) f5Plank(x + (n ? W + o : o), gy - 3 - j * 3, 17); }); return; }   // 剛付錢、明天才開工：木料先送到
  if (tall) f5Scaf(x, gy, W, H1); else if (tree && !i) lfeArt(X - 12, gy - 3, [[0, 0, 24, 4, '#8a5a34'], [2, 0, 20, 1, '#b07a48']]); for (let j = 0; j < 3; j++) f5Plank(x - 25, gy - 3 - j * 3, 17);
  const wk = clamp(Math.min((hr - 7) / .35, (18 - hr) / .35), 0, 1); if (wk < 1) flA(1 - wk, () => { flPx(X - 1, lift - 9, 2, 3, FL_C.k); lfeArt(X - 2, lift - 6, [[0, 0, 4, 4, '#ffd27a']]); }); if (wk > 0) flA(wk, () => f5Crew(x, W, X, lift, Y, now)); }
// 孩子上學、放學（§村-2）：7 點半從各家跑來、8 點敲鐘進門；下午 3 點敲鐘跑回家。下雨撐傘
const VBP_ = (id, name, sex, age, cloth, hair, style) => ({ id, seed:id, name, sex, age, role:'villager', look:{ skin:'#f0c098', hair, style, pants:'#5a4a3a' }, _cloth:cloth });
const VBPK = [['小安', 'm', '#e8a03a', '#4a3a2a', 'bowl'], ['小豆', 'f', '#d8606a', '#a8683a', 'long'], ['小布', 'm', '#5b8fd0', '#e8c860', 'spiky'], ['小露', 'f', '#7ab86a', '#2a2a2e', 'bun']].map(([n, s, c, hh, st], i) => VBP_('vbk' + i, n, s, 8, c, hh, st));
const VBPT = VBP_('vbteach', '老師', 'f', 34, '#7a5a9a', '#6a4428', 'bun');
const VBHOME = VSLOTS.filter(b => b.t === 1 && b.k === 'house').map(b => b.door);
function vbKids(now){ if (!vbGot('school') || vbShow() && LFE.it.s === 'tell') return; const hr = hourOf(), I = hr >= 7 && hr < 8.25, o = hr >= 15 && hr < 16.1; if (!I && !o || !vbSee('school', cam.x - 60, 200 / cam.z + 120)) return; const G = VBG.school, Y = vbY('school'), bell = I ? hr - 7.9 : hr - 15;
  if (bell > 0 && bell < .34) { [[19, -56], [-17, -56]].forEach(([a, b], i) => { const s = Math.floor(now / 160 + i) % 2; flPx(G.X + a + s, G.gy + b, 1, 4, '#fff6d0'); flPx(G.X + a + (a > 0 ? 3 : -3) + s, G.gy + b - 2, 1, 7, '#fff6d0'); }); }
  const T = k => clamp(k, 0, 1); flA(I ? T((hr - 7) * 8) * T((8.25 - hr) * 8) : T((hr - 15) * 8) * T((16.1 - hr) * 8), () => { lfeSp(VBPT, G.X + 14, G.gy + 4, now, { left:true, expr:'happy' }); f9UmbIf(VBPT, G.X + 14, G.gy + 4, now, false, true); });
  VBPK.forEach((p, i) => { const d = VBHOME[i % VBHOME.length] || G.X + 90, s = (I ? 7.1 : 15.08) + i * .1, k = (hr - s) / .72; if (k < 0 || k > 1) return; const a = I ? d : G.X, b = I ? G.X : d, x = a + (b - a) * k, sk = I ? 1 - k : k /* 離學堂多遠 */, y = Y + 1 + i % 2 * 3 - (sk < .1 ? (1 - sk / .1) * (Y + 1 + i % 2 * 3 - G.gy) : 0) /* 踏上門口、走進門裡 */; flA(Math.min(1, (I ? k : 1 - k) * 9, sk * 45), () => { lfeSp(p, x, y, now + i * 170, { moving:true, left:b < a, expr:'happy' }); f9UmbIf(p, x, y, now + i * 170, true, b < a); }); });
  if (I && hr > 7.45 && hr < 8.05 && !LFE && !S.q) lfeSay(G.X + 14, G.gy - 40, S.vb.mo && S.vb.mo[0] === dk() ? S.vb.mo[1] : (S.vb.mo = [dk(), vbT('morning', H())])[1]); }
let VB_BELL = null;
{ const v0 = drawVilGuests; drawVilGuests = function(now){ if (S && S.vb) try { vbSite(now); vbKids(now); } catch (e) { if (!scnErr++) console.error(e); } v0(now); }; }
// 晚上：故事館、學堂的窗、樹下的路燈亮著
{ const p0 = patrolLight; patrolLight = function(now){ p0(now); if (!S || !S.vb || !vbNt()) return; const z = cam.z, P = []; VBK.forEach(k => { if (!vbGot(k) || !vbSee(k, cam.x, 200 / z)) return; const G = VBG[k]; if (k === 'hall') P.push([G.X - 26, G.gy - 24, 30, .3], [G.X + 26, G.gy - 24, 30, .3], [G.X, G.gy - 4, 34, .16]); else if (k === 'school') P.push([G.X - 21, G.gy - 20, 20, .16], [G.X + 21, G.gy - 20, 20, .16]); else P.push([G.X - 45, G.gy - 26, 40, .3]); }); if (!P.length) return;
  ctx.save(); sceKeep(); ctx.globalCompositeOperation = 'lighter'; P.forEach(([x, y, r, a], i) => { const X = 180 + (x - cam.x) * z, Y = SH / 2 + (y - cam.y) * z, R = r * z, g = ctx.createRadialGradient(X, Y, 2, X, Y, R); g.addColorStop(0, `rgba(255,200,110,${a * (.95 + .05 * Math.sin(now / 300 + i))})`); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2); }); ctx.restore(); }; }
setInterval(() => { try { if (!S || offline || !S.hero) return; if (S.vb) vbWork(); vbAsk(); const hr = hourOf(), q = hr >= 7.9 && hr < 8.2 ? 'a' : hr >= 15 && hr < 15.3 ? 'b' : ''; if (q && VB_BELL !== q && vbGot('school') && !LFE && !S.paused && vbSee('school', cam.x, 180 / cam.z) && Math.abs(cam.y - vbY('school')) < 90) SFX('cart_bell', { v:.6 }); VB_BELL = q; } catch (e) { console.error(e); } }, 500);
{ const t0 = tfFlushOff; tfFlushOff = function(){ t0.apply(this, arguments); if (S && S.vb) S.vb.off = 1; }; }   // 離線回來：到期的事只補最近一件（vblife.js）
