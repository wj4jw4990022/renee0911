// §K2-8-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · bufbar.js：他身上有哪些限時加成，一眼看得到（方絢 12/26：讓玩家知道他現在有沒有經驗加成、掉寶加成）
//   ①右下他的狀態列上面一排小牌子：經驗、掉寶、攻擊、膽量，最多四顆，寫最快到期的還剩多久；沒有加成就整排不見、不佔位置
//   ②點一下：小卡列出每一個加成從哪裡來、加多少、什麼時候算、還剩多久
//   ③剛拿到：從他頭上跳出來一次，再飛到那排（字的樣子跟練習、看書跳的一樣：黃字深色描邊）；快到期那顆變紅、一閃一閃
//   只看、只畫，不改任何數值。加了新的限時加成，在 bfList 多一行就好。一直有的（天才、訓練場、套裝……）不放這裡
'use strict';
// ---------- 圖示：外框粗邊 2 格；大的四顆右下角都有綠色往上的箭頭＝變多 ----------
const BFART = (() => { const OL = '#3f2631', art = (rows, pal) => { const W = 16, h = rows.length, w = Math.max(...rows.map(r => r.length)), c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), x0 = (W - w) >> 1, y0 = (W - h) >> 1, P = [];
    rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) P.push([x0 + x, y0 + y, pal[k]]); })); g.fillStyle = OL;
    P.forEach(([x, y]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 3) g.fillRect(x + a, y + b, 1, 1); }); P.forEach(([x, y, k]) => { g.fillStyle = k; g.fillRect(x, y, 1, 1); }); return c.toDataURL(); };
  const U = { G:'#8be05a', g:'#4f9e3c', o:OL };
  return {
    // 四顆大的
    xp:art(['....yy......', '....yy......', '...yYYy.....', 'yyyYYYYyyy..', '.yYYYYYYy...', '..yYYYYyoo..', '..yYYYyoGGo.', '.yYYyyoGGGGo', '.yyy.yooGGoo', '.y....yoggo.', '.......oggo.'], { ...U, y:'#4a9be0', Y:'#c4e6ff' }),
    dr:art(['.nnnnnnnnn..', 'nllllllllln.', 'nbbbbbbbbbn.', 'nnnnyyynnnn.', 'nbbbyoybbbn.', 'nbbbyyyoobn.', 'nbbbbboGGon.', 'nbbbboGGGGo.', 'nnnnnooGGoo.', '......oggo..', '......oggo..'], { ...U, n:'#8a5030', b:'#c98a55', l:'#e8b47c', y:'#ffd84a' }),
    at:art(['..........ww', '.........wWs', '........wWs.', '.......wWs..', '......wWs...', '.r...wWsoo..', '.rr.wWsoGGo.', '..rrWsoGGGGo', '...rr.ooGGoo', '..hhrr.oggo.', '.hh....oggo.'], { ...U, w:'#ffffff', W:'#dbe6f0', s:'#93a6bb', r:'#f2b632', h:'#a8562e' }),
    br:art(['.rrr...rrr..', 'rRRrr.rrrrr.', 'rRrrrrrrrrr.', 'rrrrrrrrrrr.', 'rrrrrrrrrrr.', '.rrrrrroorr.', '..rrrroGGor.', '...rroGGGGo.', '....rooGGoo.', '......oggo..', '......oggo..'], { ...U, r:'#e2574a', R:'#ffc0b4' }),
    // 小卡裡：從哪裡來的
    rd:art(['bbbbb.bbbbb.', 'bwwwwbwwwwb.', 'bwkkwbwkkwb.', 'bwwwwbwwwwb.', 'bwkkwbwkkwb.', 'bwwwwbwwwwb.', 'bwkkwbwkkwb.', 'bwwwwbwwwwb.', 'bbbbbbbbbbb.', '....bbb.....'], { b:'#3a78c8', w:'#fff8e6', k:'#b89a6a' }),
    bd:art(['...bbbbbb...', '..bBBBBBBb..', '.bBwBBwBBBb.', 'bBBwBBwBBwBb', 'bBwBBwBBwBBb', 'bBBBBBBBBBBb', 'bbbbbbbbbbbb', '.bbbbbbbbbb.'], { b:'#b8702e', B:'#e8a85a', w:'#ffe2ac' }),
    ru:art(['.....rr.....', '....rrrr....', '...rrrrrr...', '..rrrrrrrr..', '.rrrrrrrrrr.', '.wwwwwwwwww.', '.wwhhwwwyyw.', '.whhhhwwyyw.', '.wwhhwwwwww.', '.wwwwwwwwww.'], { r:'#d8473a', w:'#fff0cc', h:'#ff7f92', y:'#7ac0ea' }),
    sh:art(['.........ww.', '........wWs.', '.......wWs..', '......wWs...', '.....wWs....', '.r..wWs.....', '.rrwWs......', '..rrs.......', '.hhrr.......', 'hh..........', 'gGGGGGGGGGg.', 'ggggggggggg.'], { w:'#ffffff', W:'#dbe6f0', s:'#93a6bb', r:'#f2b632', h:'#a8562e', g:'#6f7d8c', G:'#a9b6c4' }),
    co:art(['kkk..kkkkk..', 'k..kkwwwwwk.', '...kwwwwwwwk', '...kwwkkwwwk', '...kwwkkwwwk', '...kwwwwwwwk', '....kwwwwwk.', '.....kkkkk..'], { k:'#c9962a', w:'#ffdf6a' }),
    su:art(['pp........pp', 'ppp......ppp', '.pppppppppp.', '.pPPPPPPPPp.', 'pPrrPPPPrrPp', 'pPrrrPPrrrPp', 'pPPPPPPPPPPp', 'pPwPwPPwPwPp', '.pPPPPPPPPp.', '..pppppppp..'], { p:'#5a3a86', P:'#8a63c0', r:'#ff5a4a', w:'#ffffff' }),
    tu:art(['.sss....sss.', '.s.ss..ss.s.', '....ssss....', '...sSSSSs...', '...sSooSs...', '...sSSSSs...', '....ssss....', '.s.ss..ss.s.', '.sss....sss.'], { ...U, s:'#7f90a2', S:'#c6d2de' }) }; })();
const bfIc = (k, z) => `<img src="${BFART[k] || GSART[k]}" width="${z}" height="${z}" alt="" style="image-rendering:pixelated;flex:none">`;

// ---------- 他現在有哪些 ----------
// [代號, 哪幾顆牌子, 名字, 加多少, 什麼時候算, 還剩多久, { own:拿到時本來就會跳字 }]
//   還剩多久：wk＝幾週（含這週）、min＝幾分鐘（現實）、day＝幾天（現實）、next＝下週才開始
const BF_N = { xp:'經驗', dr:'掉寶', at:'攻擊', br:'膽量' }, BF_K = ['xp', 'dr', 'at', 'br'];
const bfW = w => { const r = w - S.t / DAY_SEC; return { ms:r * DAY_SEC * 1000, low:r < .5 && w <= 1, s:w <= 1 ? '這週' : w < 8 ? `${w}週` : `${Math.ceil(w / WK)}月`, l:w <= 1 ? '到這週結束' : w < 8 ? `還有 ${w} 週` : `還有約 ${Math.ceil(w / WK)} 個月` }; };
function bfList(h){ const L = [], n = dk(), pc = v => `+${Math.round(v * 100)}%`, add = (k, g, nm, v, d, left, o) => L.push({ k, g, nm, v, d, left, ...o });
  if (lgLeft(h)) { const on = n > h.lg.r0; add('rd', ['xp'], '讀書心得', `經驗 ${pc(LG_NUM.rd)}`, '在野外打怪', on ? bfW(h.lg.r1 - n + 1) : { ms:1e15, next:1, s:'下週', l:'下週開始' }, { own:1 }); }
  if (bstOf('bx') > 0) { const m = bstMin('bx'); add('bx', ['xp'], '經驗券', `經驗 ${pc(GS_NUM.bst.bx.add)}`, '打怪、委託、副本', { ms:bstOf('bx'), low:m <= 5, s:`${m}分`, l:`還有 ${m} 分鐘` }); }
  if (bstOf('bd') > 0) { const m = bstMin('bd'); add('bd2', ['dr'], '掉寶券', `掉寶 ${pc(GS_NUM.bst.bd.add)}`, '打怪掉的素材和寶箱', { ms:bstOf('bd'), low:m <= 5, s:`${m}分`, l:`還有 ${m} 分鐘` }, { ic:'bdT' }); }
  if (GEM.on() && mcLeft() > 0) { const d = mcLeft(), C = GS_NUM.mc[S.gem.mc.k]; add('mc', ['xp'], C.n, `經驗 ${pc(C.xp)}`, '打怪、委託、副本', { ms:d * 864e5, low:d <= 1, s:`${d}天`, l:d <= 1 ? '今天最後一天' : `還有 ${d} 天` }); }
  if (S.coach && S.coachUntil < 1e8) add('co', ['xp'], '前代來當教練', `經驗 ${pc(.2)}`, '打怪、委託、副本', bfW(Math.max(1, (S.coachUntil - 1) * WK + 1 - n)));   // sim.js dayEnd 每週結束看「到期月 > 這個月＋1」：最後一個月只有第 1 週有
  if (surgeIs()) add('su', ['xp', 'dr'], '魔物大潮', `經驗、掉寶 ${pc(SURGE_X - 1)}`, `打怪的金幣也一樣，怪也強 ${Math.round((SURGE_M - 1) * 100)}%`, bfW(Math.max(1, Math.min(S.surge * WK, S.surgeW || 1e9) - n)), { own:1 });
  if (kinAtk(h)) add('ru', ['at'], '團聚', `攻擊 +${kinAtk(h)}%`, '所有戰鬥', bfW(h.reun.t - n + 1), { own:1 });
  else if (kinNext(h)) add('ru', ['at'], '團聚', `攻擊 +${kinNext(h)}%`, '所有戰鬥', { ms:1e15, next:1, s:'下週', l:'下週開始，三週' }, { own:1 });
  if (brdMul(h) > 1) add('bd', ['at'], '麵包', `攻擊 +${h.dqBr.v}%`, '平常打怪、一般委託', bfW(h.dqBr.w + h.dqBr.t - n), { own:1 });
  if ((h.sharp || 0) > S.day) add('sh', ['at'], '武器磨利了', `攻擊 ${pc(.03)}`, '所有戰鬥', bfW(h.sharp * WK - n));
  if ((h.tune || 0) > n) add('tu', ['at'], '裝備保養過', `攻擊 ${pc(.05)}`, '所有戰鬥', bfW(h.tune - n));
  if (hasT(h, 'timid') && cheerOn(h)) { const r = DAY_SEC - (cheerNow() - h.cheerT); add('ch', ['br'], '你的鼓勵', '膽子變大', '受傷了會多撐一下才撤退', { ms:r * 1000, low:r < DAY_SEC / 2, s:r < DAY_SEC / 2 ? '快完' : '1週', l:r < DAY_SEC / 2 ? '剩不到半週' : '還有約 1 週' }, { ic:'br' }); }
  return L.sort((a, b) => a.left.ms - b.left.ms); }
const bfSrc = x => x.ic === 'bdT' ? `<img src="${GSART.bd}" width="32" height="32" alt="" style="image-rendering:pixelated;flex:none">` : bfIc(x.ic || x.k, 32);

// ---------- ① 那一排 ----------
let BF = { hn:null, k:null, seen:{}, wait:[], fly:null, quiet:1 };   // 只在記憶裡：seen＝看過的加成；quiet＝剛開遊戲、剛補算完，直接放上去不演
const bfNo = h => !h || S.needPick || t1On() /* 新手第一個月先不放，一次只看一個新東西 */ || ['dead', 'dying', 'retired', 'left'].includes(h.act);
const bfTaught = () => !!S.bfT || noTut();
function bfTick(){ if (!S || !S.hero) return; const h = H();
  if (offline || OFFP || bfNo(h)) { BF.quiet = 1; BF.wait = []; bfDraw([]); return; }
  if (typeof LFE !== 'undefined' && LFE || typeof GWIN !== 'undefined' && GWIN || typeof CBS !== 'undefined' && CBS || typeof ROADV !== 'undefined' && ROADV) { bfDraw([]); return; }   // 大畫面在演（掛招牌、比腕力加油……）：先收起來，才不會被「幫他加油！」壓住、點偏按到
  if (BF.hn !== h.name + S.gen) { BF.hn = h.name + S.gen; BF.quiet = 1; BF.wait = []; }
  { const t = cheerNow(); if (BF.t != null && Math.abs(t - BF.t) > DAY_SEC / 2) BF.quiet = 1; BF.t = t; }   // 半秒內跳過大半週＝剛補算完離線的時間：直接放，不演
  const L = bfList(h), now = performance.now(), ks = {}; L.forEach(x => { ks[x.k] = 1; if (!BF.seen[x.k] && !BF.quiet && (bfTaught() || !BF.wait.length && !BF.fly && !L.some(y => y !== x && BF.seen[y.k])) /* 第一次那顆還沒點過：後來的先不飛，點過就全部出來 */) { BF.wait.push({ k:x.k, g:x.g[0], t:x.v, own:x.own, at:now }); if (!bfTaught() && BF.wait.length === 1 && !BF.fly) BF.one = x.g[0]; } });
  BF.seen = ks; BF.quiet = 0; BF.wait = BF.wait.filter(w => ks[w.k]);
  const w = BF.wait[0]; if (w && !BF.fly) { if (now - w.at > (w.own ? 2800 : 0) && bfFree(h)) { BF.wait.shift(); bfFly(w); } else if (now - w.at > 15000) BF.wait.shift(); }   // 等不到空檔就直接放上去
  const hold = BF.wait.map(x => x.k).concat(BF.fly ? [BF.fly.k] : []); bfDraw(L.filter(x => !hold.includes(x.k))); }
// 頭上有沒有空：他在說話、頭上有「？」、有題目、有整頁或小卡、開著選單，都先等
const bfFree = h => typeof sheetT !== 'undefined' && !sheetT && !S.q && !BUB.cur && !(S.bq && !bqHide()) && !heroHidden(h) && gsClear() && !(typeof popBusy === 'function' && popBusy()) && !(typeof LGP !== 'undefined' && LGP) && !(S.tut && (S.tut.line || S.tut.fk)) && !(typeof tutCur !== 'undefined' && tutCur) && !$('hmenu') && !$('app').classList.contains('chatx');
function bfDraw(L){ const r = $('actRow'); if (!r) return; let b = $('bufs'); let G = BF_K.map(g => { const a = L.filter(x => x.g.includes(g)); if (!a.length) return null; return { g, s:a[0].left.s, low:a[0].left.low, next:a[0].left.next }; }).filter(Boolean);
  if (!bfTaught()) { const b1 = BF.wait.length || BF.fly ? null /* 第一顆還在路上：先空著，不拿別的頂 */ : G.find(x => x.g === BF.one) || G[0]; G = b1 ? [b1] : []; if (b1) BF.one = b1.g; }   // 第一次：只放一顆（先來的那顆，不換來換去），點過才全部出來
  const tip = G.length && !bfTaught() && !S.q && !(S.tut && (S.tut.line || S.tut.fk)) && !(typeof tutCur !== 'undefined' && tutCur) && !S.bq;
  const k = G.map(x => [x.g, x.s, x.low ? 1 : 0, x.next ? 1 : 0].join()).join('|') + (tip ? 'T' : ''); if (BF.k === k && (b || !G.length)) return; BF.k = k;
  if (!G.length) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'bufs'; b.type = 'button'; b.onclick = e => { e.stopPropagation(); bfCard(); }; r.appendChild(b); }
  const old = [...b.querySelectorAll('[data-g]')].map(e => e.dataset.g);
  b.setAttribute('aria-label', `${H().name}身上的加成：${G.map(x => `${BF_N[x.g]}${x.next ? '下週開始' : ''}`).join('、')}`);
  b.innerHTML = (tip ? '<em>他有加成，點一下看看</em>' : '') + G.map(x => `<span data-g="${x.g}" class="${x.low ? 'low' : ''}${x.next ? ' nx' : ''}${old.includes(x.g) ? '' : ' pop'}">${bfIc(x.g, 24)}<b>${x.s}</b></span>`).join(''); }

// ---------- ② 小卡 ----------
function bfCard(){ const h = H(); if (!h || S.needPick || document.querySelector('#mission.on')) return; const L = bfList(h); if (!L.length) return; if (!S.bfT) { S.bfT = 1; save(); }
  openPop(`<div class="bfl">${L.map(x => `<div class="pb ns${x.left.next ? ' nx' : ''}">${bfSrc(x)}<span><b>${esc(x.nm)}</b><small>${esc(x.d)}</small></span><span class="bfr"><b>${esc(x.v)}</b><small class="${x.left.low ? 'low' : ''}">${x.left.l}</small></span></div>`).join('')}</div>`, `加成・${h.name}身上`, '時間', false, true); }

// ---------- ③ 剛拿到：頭上跳出來，再飛到那排 ----------
function bfFly(w){ const h = H(), pt = heroScr(), st = $('mapw'); if (!pt || typeof pref !== 'undefined' && !pref.fx || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const A = st.getBoundingClientRect(); if (pt.x < 0 || pt.x > A.width || pt.y < 0 || pt.y > A.height) return;
  const z = UIZ || 1, e = document.createElement('div'); e.className = 'buffly'; e.innerHTML = `${bfIc(w.g, Math.round(32 * z))}${w.own ? '' : `<b style="font-size:${Math.round(16 * z)}px">${esc(w.t)}</b>`}`; document.body.appendChild(e);
  const x = clamp(A.left + pt.x, A.left + 80, A.right - 80), y = Math.max(A.top + 70, A.top + pt.y - 62 * z); e.style.left = x + 'px'; e.style.top = y + 'px'; BF.fly = { k:w.k };
  const im = e.firstElementChild, end = () => { e.remove(); BF.fly = null; bfTick(); };
  setTimeout(() => { try { const t = $('bufs') || $('actw'), q = t.getBoundingClientRect(), i = im.getBoundingClientRect(); if (!q.width || sheetT || $('mission').classList.contains('on')) { end(); return; }
    e.classList.add('go'); im.style.transform = `translate(${Math.round((t.id === 'bufs' ? q.left - 20 : q.right - 24) - i.left - i.width / 2)}px,${Math.round((t.id === 'bufs' ? q.top + q.height / 2 : q.top - 18 - (t.classList.contains('sk') ? 29 * z : 0) /* §K2-8-1-疊：招式冷卻那排在，牌子會出現在上面一排 */) - i.top - i.height / 2)}px) scale(.75)`; setTimeout(end, 620); } catch (er) { console.error(er); end(); } }, w.own ? 700 : 1700); }
setInterval(() => { try { bfTick(); } catch (e) { console.error(e); } }, 500);
