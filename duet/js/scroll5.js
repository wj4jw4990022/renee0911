// §E1-5a §E1-5c　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · scroll5.js：強化卷軸分成五種（方絢 12/24、12/25）——貼上去的規則、鑽石（測試用，沒有真的收款）、每天能買幾張、魔王掉落、舊存檔換算、這些東西的圖示
//   規劃和事件順序表：Claude 文件「強化卷軸：詳細規則和事件順序表」「每天換商品的商店頁」；四種石頭怎麼用在 stones.js，商隊在 dayshop.js
'use strict';
// ---------- 容易改的數字（標「暫定」的還沒跟方絢談） ----------
const GEM_T0 = 20;   // 開局送幾顆鑽石（方絢 12/25「首次登入送20顆」）；每天送的、儲值、月卡在 gemshop.js GS_NUM
// 價錢和一天最多買幾個：p＝金幣、g＝鑽石、lim＝一天上限（沒寫＝不限）
const SH5 = { s0:{ p:200 }, s1:{ p:1000, lim:5 }, s2:{ g:8, lim:5 }, s3:{ g:10, lim:5 }, cube:{ g:10, lim:5 }, xadd:{ g:20, lim:3 }, xmove:{ g:30, lim:2 }, xlock:{ g:10, lim:3 }, tk:{ g:8 },   // 鑽石價錢照價目表（方絢 12/25「好 先這樣 但要試跑」；特階卷軸 12 → 10 顆，方絢 12/25 選）
  bx:{ g:10, lim:1 }, bd:{ g:15, lim:1 } };   // 經驗券、掉寶券（gemshop.js）
// 打倒一次副本頭目掉什麼（%），一次最多一樣；大魔王（守門、骸骨魔王、深淵魔王）是 BDROP_BIG 倍
const BDROP = [['s1', 4], ['s2', 2], ['s3', 1], ['s4', .5], ['cube', 2], ['xadd', .5], ['xmove', .5], ['xlock', .5]], BDROP_BIG = 5;
const SX_MAX = 2;   // 一件裝備最多用幾顆加格石
const GEM_LAW = '此為機會中獎商品，消費者購買或參與活動不代表即可獲得特定商品';

// ---------- 圖示：16 格，外框粗邊 2 格 ----------
const S5ART = (() => { const OL = '#3f2631';
  const art = (rows, pal, W = 16, H = 16) => { const h = rows.length, w = rows[0].length, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), x0 = (W - w) >> 1, y0 = (H - h) >> 1, P = [];
    rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) P.push([x0 + x, y0 + y, pal[k]]); })); g.fillStyle = OL;
    P.forEach(([x, y]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 3) g.fillRect(x + a, y + b, 1, 1); }); P.forEach(([x, y, k]) => { g.fillStyle = k; g.fillRect(x, y, 1, 1); }); return c; };
  const gem = art(['..cccccccc..', '.cWWcllccbb.', 'cWWccllccbbb', 'ccccllllcbbb', 'bbbbbbbbbbbb', '.dbbbllbbbd.', '..dbbllbbd..', '...dbbbbd...', '....dbbd....', '.....dd.....'], { c:'#9be8ff', W:'#ffffff', l:'#d2f7ff', b:'#4fb8ee', d:'#2a7fc4' });
  // 石頭：同一顆圓石頭換顏色，中間的記號不一樣（洗鍊轉圈、加格加號、轉移箭頭、鎖定鎖頭）
  const ST = ['...mmmmmm...', '..mWWmmmmn..', '.mWWmmmmmnn.', 'mWmmmmmmmmnn', 'mmmmmmmmmmnn', 'mmmmmmmmmmnn', 'mmmmmmmmmmnn', 'mmmmmmmmmmnn', 'mmmmmmmmmnnn', '.mmmmmmmnnn.', '..mmmmnnnn..', '...nnnnnn...'];
  const stone = (pal, sym) => { const R = ST.map(r => [...r]); sym.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') R[3 + j][3 + i] = c; })); return art(R.map(r => r.join('')), Object.assign({ W:'#ffffff', y:'#ffd84a', d:'#3f2631', w:'#ffffff' }, pal)); };
  // 五種卷軸：顏色不同、點數越多越高階；傳說是金色、軸頭鑲紅寶石、中間一顆星
  const scr = (pal, sym, leg) => { const R = [], rod = leg ? 'grraaaaaarrg'.split('') : 'rrraaaaaarrr'.split(''); for (let y = 0; y < 12; y++) { if (y < 2 || y > 9) R.push(y === 1 || y === 10 ? [...(leg ? 'grrbbbbbbrrg' : 'RRRbbbbbbRRR')] : [...rod]); else R.push([...'..pmmmmmmn..']); }
    sym.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') R[2 + j][2 + i] = c; })); return art(R.map(r => r.join('')), Object.assign({ r:'#c98a55', R:'#96603a', a:'#fff3d8', b:'#dcc79c', w:'#ffffff', y:'#ffe25a' }, pal)); };
  const o = { gem, cube:stone({ m:'#6fb6f5', n:'#3a78c8' }, ['.www..', 'w...w.', 'w.w..w', 'w..w.w', '.w...w', '..www.']), xadd:stone({ m:'#5fc7a0', n:'#2f8f74' }, ['..yy..', '..yy..', 'yyyyyy', 'yyyyyy', '..yy..', '..yy..']),
    xmove:stone({ m:'#f59a6a', n:'#c8603a' }, ['...w..', '...ww.', 'wwwwww', 'wwwwww', '...ww.', '...w..']), xlock:stone({ m:'#a98be0', n:'#6f52ad' }, ['.yyyy.', '.y..y.', 'yyyyyy', 'yyddyy', 'yyddyy', 'yyyyyy']),
    s0:scr({ p:'#fffaf0', m:'#efe0bd', n:'#cdb88c', w:'#4f9e5c' }, ['........', '........', '........', '...ww...', '...ww...']), s1:scr({ p:'#b9e2ff', m:'#5fb0f2', n:'#3a7fc8' }, ['........', '...ww...', '...ww...', '........', '........', '...ww...', '...ww...']),
    s2:scr({ p:'#dcc6ff', m:'#a070dc', n:'#7448b0' }, ['........', '...ww...', '...ww...', '........', '.ww..ww.', '.ww..ww.']), s3:scr({ p:'#ffb8a8', m:'#e2483e', n:'#a82c30' }, ['........', '.ww..ww.', '.ww..ww.', '........', '........', '.ww..ww.', '.ww..ww.']),
    s4:scr({ p:'#fff6b8', m:'#f8c23c', n:'#d08a1e', r:'#d23c46', R:'#d23c46', g:'#ffe25a', a:'#fff6b8', b:'#f0b030' }, ['........', '...ww...', '...ww...', '.wwwwww.', '..wwww..', '..wwww..', '.ww..ww.'], 1),
    // 商隊偶爾帶來的：力量藥劑（紅色藥水，中間一個往上的箭頭）、寶箱鑰匙
    cvb:art(['...kKKk...', '...kKKk...', '...wccg...', '...wccg...', '..wrrrrd..', '.wrryyrrd.', 'wrryyyyrrd', 'rryyyyyyrd', 'rrrryyrrrd', 'rrrryyrrrd', '.rrryyrrd.', '..rrrrdd..'], { k:'#d09a5e', K:'#a8703c', w:'#ffffff', c:'#ffd0c4', g:'#e0a898', r:'#f0563e', d:'#b8322c', y:'#ffe25a' }),
    cvk:art(['..yyyy......', '.yWWyyo.....', 'yW..yyo.....', 'yy...yo.....', 'yyy.yyyyyyyy', '.yyyyyoooooo', '..ooo..yo.yo', '.......oo.oo'], { y:'#ffd84a', W:'#fff6c0', o:'#d0942a' }),
    // 特殊票券：左右各缺一個小口的票
    tk:art(['BBBBBBBBBBBB', 'LLLLLLLLKLLL', 'BBBBBBBBBBBB', '.BLLLLLBKBB.', '.BLKKKLBBBB.', 'BBLLLLLBKBBB', 'BBBBBBBBBBBB', 'KKKKKKKKKKKK'], { B:'#b58be0', L:'#ead6ff', K:'#7a55a8' }) };
  Object.keys(o).forEach(k => { MAT_IMG[k === 'gem' ? 'gem5' : k] = o[k].toDataURL(); delete MAT_IMGEL[k]; }); return o; })();
const gemIC = (n, z = 16) => `<span class="gem5"><img src="${MAT_IMG.gem5}" width="${z}" height="${z}" alt="鑽石">${fmt(n)}</span>`;

// ---------- 鑽石：真的收款還沒做，GEM.pay 只扣測試用的數字 ----------
// S.gem＝{ n:有幾顆, b:用鑽石買過東西, 其他見 gemshop.js }；單機版（Steam）把 GEM_ON 關掉，就沒有任何鑽石的東西
const GEM_ON = 1;
const GEM = { on:() => !!GEM_ON, open:() => GEM.on() && !!(S && S.gem && S.gem.i) /* 介紹過鑽石（第一次在商店點開強化卷軸，gemshop.js gsIntro） */, have(){ if (GEM.on() && !S.gem) S.gem = { n:GEM_T0, b:0 }; return (S.gem && S.gem.n) || 0; },
  net:() => navigator.onLine !== false && (SRV_OFF != null || (gemSync(), false)) /* 開遊戲那次沒對到時間：看到鑽石按鈕的時候自己補對 */, pay(n){ if (GEM.have() < n) return false; S.gem.n -= n; S.gem.b = 1; return true; } };
let GSY = 0; function gemSync(){ if (GSY > Date.now()) return; GSY = Date.now() + 8000; syncClock().then(() => { if (SRV_OFF == null) return; if (sheetT) renderAll(); const b = $('s5B'); if (S5C && b && !S5BUSY && $('mission').classList.contains('on') /* 已經關掉的不要自己跳回來 */) s5Draw(); }); }
// 要用鑽石買的那一刻，先跟網路對一次時間；連不上就不扣
async function gemChk(){ try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 4000), r = await fetch(location.pathname + '?clk=' + Date.now(), { method:'HEAD', cache:'no-store', signal:ac.signal }); clearTimeout(tm);
    const t = Date.parse(r.headers.get('Date') || ''); if (t) SRV_OFF = t + 500 - Date.now(); return !!t; } catch (e) { return false; } }

// ---------- 現實時間早上 6 點換一天：今天買過幾個（S.shd，跟副本票同一套記法） ----------
// 一天一筆 { d:哪一天, b:{ 買過幾個 }, g:當天的貨（dayshop.js） }。時鐘往回調、改時區：用已經有的那一筆，買過的不會重算
const shMs = (t = tNow()) => t - new Date(t).getTimezoneOffset() * 6e4 - 6 * 36e5, shDay = t => Math.floor(shMs(t) / 864e5);
function shRec(d = shDay()){ const L = S.shd = S.shd || [], f = x => L.find(r => r.d === x), r0 = f(d) || f(d + 1) || f(d + 2); if (r0) return r0; const last = L[L.length - 1];
  if (last && SRV_OFF == null && d < last.d) return last; if (last && d < L[0].d) return L[0];
  const r = { d, b:{} }; L.push(r); L.sort((a, b) => a.d - b.d); if (L.length > 400) L.shift(); return r; }
const shLeft = (k, rec = shRec()) => { const o = SH5[k]; return o && o.lim ? Math.max(0, o.lim - (rec.b[k] || 0)) : 99; };
const isTkt = k => k === 'tk' || k === 'bx' || k === 'bd', tktHave = k => k === 'tk' ? (typeof dun === 'function' && dun().sp) || 0 : (S.gt && S.gt[k]) || 0;   // 票券不佔倉庫格子
const matRoom = k => isTkt(k) || (S.mat || {})[k] > 0 || matUsed() < matCap();
const s5T = '手機早上 6 點再來';   // 現實的時間，不是遊戲裡的
// 只看不建：現在算哪一天、那天的那一筆（地圖、選單的「新」用；真的打開頁面才由 shRec 建）
const shPeek = (d = shDay()) => { const L = (S && S.shd) || [], f = x => L.find(r => r.d === x), last = L[L.length - 1]; return f(d) || f(d + 1) || f(d + 2) || (last && SRV_OFF == null && d < last.d ? last : last && d < L[0].d ? L[0] : null); }, shNow = () => { const r = shPeek(); return r ? r.d : shDay(); };
// 現在為什麼不能買（空字串＝可以買）。o＝{ p 或 g：總價, k, n:買幾個, rec, lim1:一天只有一份 }
function shWhy(o){ const { k, rec } = o, gem = o.g != null;
  if (gem && !GEM.on()) return '打魔王拿'; if (gem && !GEM.open()) return '還沒有鑽石';
  if (o.one ? rec.b[o.one] : shLeft(k, rec) < o.n) return '賣完了'; if (o.no) { const w = o.no(); if (w) return w; } if (!o.give && !o.now /* 換裝備時買了馬上用掉，不佔格子 */ && !matRoom(k)) return '倉庫滿了，先清一格或擴充倉庫';
  if (gem && !GEM.net()) return '連上網路才能買'; if (gem && GEM.have() < o.g) return `還差 ${o.g - GEM.have()} 顆鑽石`; if (!gem && S.gold < o.p) return `還差 ${fmt(o.p - S.gold)} 金`; return ''; }
// 真的買：回傳空字串＝買到了。用金幣買的照小卡那一天算；用鑽石買的過了早上 6 點 10 分就不賣舊的那一批
let S5BUSY = 0;
async function shPay(o){ if (S5BUSY) return '…'; const w = shWhy(o); if (w) return w;
  if (o.g != null) { S5BUSY = 1; let ok = false; try { ok = await gemChk(); } finally { S5BUSY = 0; } if (!ok) return '連不上網路，等一下再試'; const d = shDay(); if (d > o.rec.d + 1 || d === o.rec.d + 1 && (shMs() % 864e5) > 6e5) return '換新的貨了'; const w2 = shWhy(o); if (w2) return w2; if (!GEM.pay(o.g)) return '鑽石不夠'; }
  else { S.gold -= o.p; finAdd('shop', -o.p); }
  o.rec.b[o.one || o.k] = (o.rec.b[o.one || o.k] || 0) + (o.one ? 1 : o.n);
  if (o.give) o.give(); else if (o.k === 'tk') { const D = dun(); D.sp = (D.sp || 0) + o.n; } else if (isTkt(o.k)) { S.gt = S.gt || {}; S.gt[o.k] = (S.gt[o.k] || 0) + o.n; } else { S.mat = S.mat || {}; S.mat[o.k] = (S.mat[o.k] || 0) + o.n; } save(); return ''; }

// ---------- 店主說話（瑪莎；村民接手開店以後用那位村民） ----------
const shTao = () => typeof npc === 'function' ? S.npcs.find(n => n.alive && n.shop) : null, shName = () => { const t = shTao(); return t ? t.name : '瑪莎'; };
const shFace = () => { const t = shTao(); return t ? pimg(t) : typeof faceOf === 'function' ? faceOf(null, '瑪莎') : IC('金幣', 2); };
const shBub = t => `<div class="fgak"><span class="prf">${shFace()}</span><div class="fgbub"><b>${esc(shName())}</b>${esc(t)}</div></div>`;
// 說過的話（S.scn）：a 第一次看卷軸、r 第一次看會失敗的、b 買過卷軸、t 店主叫你去找鐵匠說過了、u 貼過卷軸、w 用過洗鍊石、f 有一件貼滿過
const scn = () => (S.scn = S.scn || {}), noTut = () => !!(S.tut && !S.tut.on);   // 關掉教學的人：這些話都不說，規則在問號裡

// ---------- 買一種的小卡（卷軸、石頭、特殊票券；素材也用這張，dayshop.js） ----------
// 不進素材倉庫的（商隊的藥劑、鑰匙、寶物）多三個：no() 現在為什麼不能買、give() 買到後怎麼給、sub 名字下面那行
// o＝{ k, one:一天只有一份的記號, n0:一份幾個, p1／g1:一個的價錢, rec, tl:小字, L:[說明], note, ok(買了幾個) }
let S5C = null;
function s5Card(o){ S5C = o; o.n = o.n || 1; s5Draw(); }
function s5Draw(){ const o = S5C, gem = o.g1 != null, mx = o.one ? 1 : Math.min(99, shLeft(o.k, o.rec)), n = o.n = Math.max(1, Math.min(o.n, Math.max(1, mx))), tot = (gem ? o.g1 : o.p1) * n;
  const q = { k:o.k, rec:o.rec, one:o.one, no:o.no, give:o.give, n:o.one ? o.n0 : n, [gem ? 'g' : 'p']:tot }, why = o.msg || shWhy(q), have = isTkt(o.k) ? tktHave(o.k) : (S.mat || {})[o.k] || 0, u = isTkt(o.k) || /^s\d$/.test(o.k) ? '張' : isStone(o.k) ? '顆' : '個', pr = x => gem ? gemIC(x) : gIC(fmt(x));
  const use = o.one && o.one !== 'r' && !isStone(o.k) && !isTkt(o.k) ? matUse(o.k) : o.L[0], hot = o.L.slice(1).filter(x => /class="cr"|才用得到|不能賣/.test(x)), rest = o.L.slice(1).filter(x => !hot.includes(x));   // 第一行＝作用；紅字、「不能賣」「開了才用得到」一定看得到；其他收進「更多」
  itShow(() => openPop(itHead(matImgTag(o.k, 40), `${esc(o.nm || matName(o.k))}${o.one ? ` ×${o.n0}` : ''}`, o.sub != null ? esc(o.sub) : `${o.one ? '' : `一${u} ${pr(gem ? o.g1 : o.p1)}・`}有 ${have} ${u}`) + itUse(use) + hot.map(x => `<div class="itw">${x}</div>`).join('') + (o.bub ? `<div class="itw">${esc(shName())}：「${esc(o.bub)}」</div>` : '')
    + (o.one ? '' : `<div class="itn"><button class="pb ns" id="s5m" aria-label="少一${u}" ${n <= 1 ? 'disabled' : ''}>－</button><b>${n}</b><button class="pb ns" id="s5p" aria-label="多一${u}" ${n >= mx ? 'disabled' : ''}>＋</button></div>`)
    + `<div class="itbt"><button class="smb" id="s5B" ${why ? 'disabled' : ''}>${why ? esc(why) : `買 ${pr(tot)}`}</button></div>${why ? '' : `<div class="itz">${gem ? `買完剩 ${GEM.have() - tot} 顆鑽石（測試用的，不用花錢）` : `買完剩 ${fmt(S.gold - tot)} 金`}</div>`}${o.odds ? '<button class="itm2" id="s5O" type="button">看機率 ›</button>' : ''}${itMore(rest)}${o.law ? `<div class="s5w">${GEM_LAW}</div>` : ''}`, `${o.ti || '商店'}・${o.nm || matName(o.k)}`, IC('金幣', 2), true, 1));
  const st = d => { o.n = n + d; o.msg = ''; s5Draw(); }; if ($('s5m')) { $('s5m').onclick = () => st(-1); $('s5p').onclick = () => st(1); } if ($('s5O')) $('s5O').onclick = () => oddsPop(() => s5Draw());
  $('s5B').onclick = async () => { { const now = Date.now(); if (now - shopT < 500) return; shopT = now; } const b = $('s5B'); if (gem) { b.disabled = true; b.textContent = '連線中……'; } const r = await shPay(q); if (r === '…') return;
    if (r === '換新的貨了') { if (S5C === o && b.isConnected) closeMission(); toast(r); if (o.late) o.late(); renderAll(); return; }
    if (r) { o.msg = r.startsWith('連不上') ? '' : r; if (!$('mission').classList.contains('on')) toast(r); /* 等連線時已經關掉：只跳提示，小框不自己回來 */ else if (S5C === o && b.isConnected) { s5Draw(); if (r.startsWith('連不上')) toast(r); } return; }
    if (S5C === o && b.isConnected) closeMission(); toast(`買了 ${o.nm || matName(o.k)}${q.n > 1 ? ` ×${q.n}` : ''}`); if (o.ok) o.ok(q.n); else shFly(o.k, q.n, gem); renderAll(); }; }
// 買到的演出：錢飛過去、東西跳進木箱，送進倉庫（畫在最上面，不擋按鈕）
function shFly(k, n, gem){ if (offline || typeof pref !== 'undefined' && !pref.fx) return; const e = document.createElement('div'); e.className = 's5fly';
  e.innerHTML = `${gem === 2 /* 魔王掉的，沒有花錢 */ ? '' : [0, 1, 2].map(i => `<img class="s5c" style="--i:${i}" src="${gem ? MAT_IMG.gem5 : matSrcURL('coin')}" width="22" height="22" alt="">`).join('')}<img class="s5i" src="${matSrcURL(k)}" width="48" height="48" alt=""><i class="s5b"></i>${n > 1 ? `<b>×${n}</b>` : ''}`;
  ($('app') || document.body).appendChild(e); if (typeof SFX === 'function') try { SFX('chest_drop', { v:.5, d:620 }); } catch (er) {} setTimeout(() => e.remove(), 1500); }

// ---------- 商店「買東西 › 強化卷軸」 ----------
let SH_SAY = '';   // 店主現在說的（同一次停在這一頁都不變）：'a' 介紹、'b' 剛買到第一張
const shIn5 = () => typeof CK !== 'undefined' && CK.last === 'gear/shop' && CK.step['gear/shop'] === '強化卷軸';
const scrShop = () => { CK.last = 'gear/shop'; CK.step['gear/shop'] = '強化卷軸'; openSheet('gear', 'shop'); };   // 介紹卡的「去看看」：直接打開這一頁
function shTalk(){ if (!shIn5()) SH_SAY = ''; else if (!SH_SAY && !scn().a && !noTut()) { scn().a = 1; SH_SAY = 'a'; }
  return SH_SAY === 'a' ? '貼在裝備上，能力會變強。' : SH_SAY === 'b' ? '拿去給鐵匠貼。' : '今天要買什麼呀？'; }
const shGoBtn = () => SH_SAY === 'b' ? `<button class="pb au s5go" data-b="sh_gosm">去找鐵匠 ›</button>` : '';
// 一種一行：成功率、價錢；買滿、買不起的也照樣看得到（點進去小卡寫為什麼）
function scrRow(t){ const k = 's' + t, o = SH5[k], gem = o.g != null, full = shLeft(k) <= 0, noG = gem && !GEM.on(), poor = !full && !noG && (gem ? GEM.have() < o.g : S.gold < o.p);
  return `<button class="pb ns shc2 s5r${full || poor || noG ? ' dim' : ''}" data-b="sh_${k}">${matImgTag(k, 32)}<span class="s5n"><small>${SCR_N[t]}</small><i>${`成功率 ${scrOdds(t)}・${poor ? `<em>還差 ${gem ? `${o.g - GEM.have()} 顆` : `${fmt(o.p - S.gold)} 金`}</em>` : `加 ${Math.round(SCR_V[t] * 100)}%`}`}</i></span><b>${noG ? '打魔王拿' : full ? '賣完了' : gem ? gemIC(o.g) : gIC(fmt(o.p))}</b></button>`; }
function scrBuy(k){ const t = +k[1], o = SH5[k], gem = o.g != null, rec = shRec(), lf = shLeft(k, rec); let bub = ''; if (t && !scn().r && !noTut()) { scn().r = 1; bub = '可能會失敗，但裝備不會壞。'; }
  const h = H(), room = SLOTS7.some(sl => scrRoom(h, sl));
  s5Card({ k, rec, bub, law:gem, [gem ? 'g1' : 'p1']:gem ? o.g : o.p, L:[`成功率 <b>${scrOdds(t)}</b>，成功時隨機一行詞條 <b>${scrPlus(t)}</b>（血量、魔力加倍）`, t ? '失敗只用掉卷軸，次數不會少，裝備不會壞' : '貼上去會用掉 1 次能貼的次數', ...(o.lim ? [lf > 0 ? `今天還能買 <b>${lf}</b> 張` : `今天買滿 ${o.lim} 張了`] : []), ...(room ? [] : ['<span class="cr">現在沒有地方可以貼</span>'])],
    ok:n => { const S1 = scn(); shFly(k, n, gem); if (!S1.b) S1.b = 1; if (!S1.t && !noTut() && (typeof sheetOk !== 'function' || sheetOk('gear', 'smith'))) { S1.t = 1; SH_SAY = 'b'; } save(); } }); }
const shBuy5 = k => gsShop(k) ? true : k === 'gosm' ? (SH_SAY = '', scrGo(null), true) : /^s\d$/.test(k) ? (scrBuy(k), true) : /^day_\d$/.test(k) ? (dayBuy(+k[4]), true) : false;   // cards.js shopBuy 先問這裡
// 帶去鐵匠的「貼卷軸」：t＝先選好哪一種
function scrGo(t){ if (typeof sheetOk === 'function' && !sheetOk('gear', 'smith')) { toast('鐵匠那邊還沒開放'); return; } if (t != null) SM.scr = t; else { const x = [0, 1, 2, 3, 4].find(i => (S.mat || {})['s' + i] > 0); if (x != null) SM.scr = x; } SM.um = 'scr'; SM.tab = smUpOn() ? 'up' : 'scr'; openSheet('gear', 'smith'); }
// 強化還沒開，也看得到「貼卷軸」：第 3 個月起手上有卷軸，或買過
const scrTabOn = () => scn().b > 0 || S.day >= 2 && [0, 1, 2, 3, 4].some(i => (S.mat || {})['s' + i] > 0);

// ================= 貼上去的規則 =================
// 詞條 it.x＝[[能力, 數值, [卷軸每次成功加的點數]]]；數值已經含卷軸加的，第三格只記「哪些是卷軸加的」（洗鍊、轉移要分得出來）
// it.su＝成功貼了幾次、it.sx＝用了幾顆加格石、it.sn＝提醒過「換掉不會跟過去」
const scrMul = k => k === 'hpp' || k === 'mp' ? 2 : 1, scrPt = t => Math.round(SCR_V[t] * 100), scrRec = e => e[2] || [], scrGot = it => (it.x || []).reduce((a, e) => a + scrRec(e).length, 0), scrN = it => it ? Math.max(scrGot(it), it.su || 0) /* 舊存檔分不出加在哪的，也算貼過 */ + (it.sx || 0) : 0;
let HSRAW = null;   // 算上限用：hStats 夾住上限之前的數字（combat.js）
function capRaw(h, sl, it){ const g = gearOf(h), o = g[sl]; g[sl] = it; HSRAW = {}; try { hStats(h); return HSRAW; } finally { HSRAW = null; g[sl] = o; } }
const capHit = (raw, k) => { if (k === 'spd') k = 'aspd'; return CAP2[k] != null && raw[k] >= CAP2[k]; };   // 那項能力全身加起來已經到上限，再加沒有用（防禦 60%、爆擊 50%……）
const scrOpen = (h, sl, it) => { const X = it.x || []; if (!X.length) return []; const raw = capRaw(h, sl, it); return X.filter(e => !capHit(raw, e[0])); };
const scrLeft = it => Math.max(0, scrSlots(it) - (it.su || 0));
function scrRoom(h, sl){ const it = gearOf(h)[sl]; return !!it && (sl !== 'sub' || !!subOf(h)) && scrLeft(it) > 0 && scrOpen(h, sl, it).length > 0; }
// 貼一張：到上限的那行不會抽到；失敗不扣次數
function scrAff(h, sl, it, t){ const L = scrOpen(h, sl, it); if (!L.length) return null; const e = pick(L), ok = chance(SCR_P[t]), v0 = e[1]; scn().u = 1;
  if (ok) { e[1] = v0 + scrPt(t) * scrMul(e[0]); e[2] = scrRec(e).concat([scrPt(t)]); it.su = (it.su || 0) + 1; if (scrLeft(it) <= 0) scn().f = 1; } return { ok, k:e[0], v0, v1:e[1] }; }
// 貼過卷軸的要回收：同一顆按鈕再問一次
function scrSure(id, it){ const b = $(id); if (!b || b.dataset.sure === '2') return true; if (b.dataset.sure) return false; b.dataset.sure = '1'; b.classList.add('g8sure'); b.innerHTML = `真的要回收？<div class="f14">卷軸加的 ${scrN(it)} 次會一起不見</div>`; setTimeout(() => { b.dataset.sure = '2'; }, 600); return false; }

// ================= 魔王掉落 =================
// big＝大魔王（守門、骸骨魔王含復活、深淵魔王）；一次最多一樣
function bossDrop(h, big, pos, from){ if (!h) return null; let x = Math.random() * 100; for (const [k, p0] of BDROP) { const p = p0 * (big ? BDROP_BIG : 1); if (x < p) { gainMat(h, k, 1, pos, from || '魔王'); return k; } x -= p; } return null; }

// ================= 舊存檔換算（整局一次，main.js migrate） =================
//   舊高階 1 張 → 傳說 3 張；舊中階 1 張 → 新高階 1 張，倉庫和身上合起來每滿 5 張多送 1 張；初階不變；方塊本來就用同一個代號，直接變洗鍊石
//   裝備上的數字超過那個顏色自然抽得到的最大值，超過的部分當成卷軸加的（舊存檔沒有分開記）
function scrOld(o){ if (!o || o.scr5) return; o.scr5 = 1; const h = o.hero || {}, B = [o.mat, h.mats].filter(Boolean); let a = 0, b = 0;
  B.forEach(M => { const x = M.s1 || 0, y = M.s2 || 0; a += x; b += y; delete M.s1; delete M.s2; if (x > 0) M.s2 = x; if (y > 0) M.s4 = y * 3; }); const add = Math.floor(a / 5); if (add) { o.mat = o.mat || {}; o.mat.s2 = (o.mat.s2 || 0) + add; } if (a || b) o.scrNew = { a, b, add };
  const sc = o.scn = o.scn || {}, seen = new Set(), walk = (v, d) => { if (!v || typeof v !== 'object' || seen.has(v) || d > 12) return; seen.add(v); if (!Array.isArray(v) && v.slot && Array.isArray(v.x) && typeof v.c === 'number') { itOld(v); if (v.su > 0) { sc.u = 1; if (v.su >= SCR_SLOTS[v.c]) sc.f = 1; } return; } Object.values(v).forEach(x => walk(x, d + 1)); };
  try { walk(o, 0); } catch (e) { console.error(e); }
  try { if (o.msgs) o.msgs = JSON.parse(JSON.stringify(o.msgs).replace(/隨機一行詞條 \+12%/g, '隨機一行詞條變強').replace(/卷軸 \+(12|2|6)%/g, (_, n) => '卷軸（' + { 2:'初階', 6:'中階', 12:'高階' }[n] + '）')); } catch (e) {} }
function itOld(it){ const R = COL_RANGE[it.c]; if (!(it.su > 0) || !R) return; let left = it.su; it.x.forEach(e => { if (e[2]) return; const m = scrMul(e[0]); let v = Math.floor((e[1] - R[1] * m) / m); const L = []; while (v > 0 && left > 0) { const p = Math.min(12, v); L.push(p); v -= p; left--; } if (L.length) e[2] = L; });
  // 次數比超過的部分多：剩下的每次當成初階的 2 點，從離最小值最遠的那行扣；連 2 點都放不下的就分不出來了
  while (left > 0) { const b = e => (e[1] / scrMul(e[0])) - scrRec(e).reduce((a, p) => a + p, 0) - R[0], e = it.x.filter(x => b(x) >= 2).sort((p, q) => b(q) - b(p))[0]; if (!e) break; (e[2] = e[2] || []).push(2); left--; } }
// 已經擺出來的舊貨（旅店客人、拍賣和預告的高階卷軸、方塊）換成別的（要等存檔放好才知道開到哪一區）
const s5Lot = () => { const z = Math.min(6, Math.max(0, topZ())), k = 'e' + z; return { k:'em', v:k, n:`${matName(k)} 3 個`, d:'裝備跳階加星、打造時的好料', base:Math.round(matPrice(k) * 3 * 1.25 / 10) * 10 }; };   // 暫定：精英素材 3 個，起標＝賣價的 1.25 倍
const cvP3 = z => Math.round(matPrice(matKey(z, 3)) * 2 * 2.5);   // 暫定：遠方強敵素材 2 個，賣價的 2.5 倍（跟商隊原本的材料一樣）
function s5Goods(){ if (!S || S.scr5g) return; S.scr5g = 1; const e = S.vg && S.vg.ev; if (e && e.it === 's2') { e.it = 'mat3'; e.p = cvP3(e.mz); }
  [S.auc, S.aucPre].forEach(A => { if (A && A.lots) A.lots = A.lots.map(L => L.k === 'cube' || L.k === 's2' ? s5Lot() : L); }); }
// 換好以後第一次打開：跳一頁說換成什麼（關掉教學的也要看，手上的東西變了）；沒有舊卷軸就不跳。那天不再介紹別的
setInterval(() => { try { if (!S || !S.scrNew || offline || OFFP || performance.now() < 6000 || S.needPick || !H() || S.featWk === dk() /* 這週已經介紹過別的 */ || !zgFree(23)) return; const N = S.scrNew, L = []; if (N.b) L.push(`舊的高階 ${N.b} 張，換成傳說 ${N.b * 3} 張。`); if (N.a) L.push(`舊的中階 ${N.a} 張，換成高階 ${N.a + N.add} 張。${N.add ? `\n其中多送 ${N.add} 張。` : ''}`);
  popMark(); flipCard(matImgTag('s4', 80), '卷軸分成五種了', [L.join('\n')], () => { delete S.scrNew; S.featWk = S.featDay = dk(); const D = S.dsh = S.dsh || {}; D.rd = shDay(); save(); }); } catch (e) { console.error(e); } }, 1500);
