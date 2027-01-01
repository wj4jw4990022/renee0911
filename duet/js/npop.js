// §K總-16　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · npop.js：點開來的小窗共用的排法（方絢 1/1「有其他類似這樣的排版頁面嗎？要改掉」）：圖或圖示在上，字一律靠左；標籤小字在左、內容在右；價錢自己一張卡；下面是按鈕
'use strict';
// 數字和後面的字不分開（「8 折」「1 週」不會斷成兩行）
const npT = s => String(s).replace(/(\d) (?=[\u4e00-\u9fff])/g, '$1\u00a0');
const npW = html => `<div class="np0">${html}</div>`;
const npCd = (html, c = '') => `<div class="npcd${c ? ' ' + c : ''}">${html}</div>`;
// 上面那一格：圖示（或怪、人）＋大字＋條＋一句小字
const npHd = (ic, big, mid = '', note = '') => `<div class="nphd"><i>${ic}</i><span><b>${big}</b>${mid}${note ? `<small>${npT(note)}</small>` : ''}</span></div>`;
const npBar = (w, c = '') => `<span class="npbr${c ? ' ' + c : ''}"><u style="width:${clamp(w, 0, 100)}%"></u></span>`;
// 一格一級：亮＝有了、白＝現在能升到、灰＝還沒開放
const npPip = (n, on, can = n) => `<span class="nplv">${Array.from({ length:n }, (_, i) => `<i class="${i < on ? 'on' : i < can ? '' : 'no'}"></i>`).join('')}</span>`;
// 「名字：說明」一段；nx＝綠底（蓋好後、升級後、捐了後）
const npEf = (l, t, nx) => { const s = String(t), i = s.indexOf('：'); return `<div class="npef${nx ? ' nx' : ''}"><small>${l}</small><span><b>${npT(i > 0 ? s.slice(0, i) : s)}</b>${i > 0 ? `<span>${npT(s.slice(i + 1))}</span>` : ''}</span></div>`; };
const npRw = L => L.filter(Boolean).map(([l, t, c]) => `<div class="nprw"><small>${l}</small><span${c ? ` class="${c}"` : ''}>${npT(t)}</span></div>`).join('');
const npPay = (c, a, b = '') => `<div class="npcd nppay"><span>${IC('金幣', 2)}<b>${fmt(c)}</b></span><em>${npT(a)}${b ? `<small>${npT(b)}</small>` : ''}</em></div>`;
const npNt = (...L) => L.filter(Boolean).map(t => `<div class="npnt">${npT(t)}</div>`).join('');
// 建議戰力和他現在的戰力，兩條一起比；顏色照原本的說法（cg 綠、gty 黃、cr 紅）
const npPw = (h, D, P, c, t) => { const M = Math.max(D, P, 1); return `<div class="nppw"><small>建議</small>${npBar(D / M * 100, 'nd')}<b>${pwN(D)}</b><small>${esc(h.name)}</small>${npBar(P / M * 100, c)}<b>${pwN(P)}</b><em class="${c}">${t}</em></div>`; };
// 小窗上面那張房間小圖：跟設施頁同一套畫法，一直會動
let NPT = 0;
function npDraw(){ const cv = document.querySelector('#mBox canvas[data-nprm]'); if (!cv || !$('mission').classList.contains('on')) return; cv.dataset.rm = cv.dataset.nprm; OF5_NOW = performance.now(); m10Room(cv, of5Who()); }
setInterval(() => { try { if (typeof S !== 'undefined' && S && !document.hidden) npDraw(); } catch (e) { if (!NPT) { NPT = 1; console.error(e); } } }, 120);
// ---------- §K總-17 整頁也用同一種排法（委託、出發前、裝備、倉庫、照顧、月結，方絢 1/1 23:19「可以」）。頁面外面包 pgW，樣式在 css 的 .pg0 ----------
const pgW = html => `<div class="m10 pg0">${html}</div>`;
// 小標題：左邊幾個字，右邊可以放按鈕
const pgHd = (t, r = '') => `<div class="pghd"><b>${npT(t)}</b>${r}</div>`;
// 小牌子：g 綠、y 黃、r 紅、b 藍、n 灰
const pgTg = (t, c = 'n') => `<i class="pgtg ${c}">${t}</i>`;
// 一件一張窄卡：圖、名字＋一行小字（誰、多久）、右邊錢和牌子
//   col＝圖框的顏色（裝備的顏色）、d＝換上去戰力差多少
const pgLn = (at, o) => { const t = at ? 'button' : 'div'; return `<${t} class="pgln${o.c ? ' ' + o.c : ''}" ${at}><i class="pgpc"${o.col ? ` style="border-color:${o.col}"` : ''}>${o.pic}</i><span><b>${o.n}</b>${o.s || o.w ? `<small>${o.w ? pimg(o.w) : ''}<span>${npT(o.s)}</span></small>` : ''}</span><em>${o.r ? `<u>${o.r}</u>` : ''}${o.d ? `<u class="${o.d > 0 ? 'up' : 'dn'}">${o.d > 0 ? '▲' : '▼'}${fmt(Math.abs(o.d))}</u>` : ''}${o.tg ? `<u class="pgtgs">${o.tg}</u>` : ''}</em></${t}>`; };
// 一整條：圖、一句話＋小字、右邊的字
const pgRo = (at, ic, n, s, r = '', c = '') => `<${at ? 'button' : 'div'} class="npcd pgro${c ? ' ' + c : ''}" ${at}>${ic}<span><b>${n}</b>${s ? `<small>${s}</small>` : ''}</span>${r}</${at ? 'button' : 'div'}>`;
// 誰說的一句話：頭像、名字、話
const pgSy = (pic, n, t, at = '') => `<div class="pgsy" ${at}><i class="pgfc">${pic}</i><span>${n ? `<small>${n}</small>` : ''}${t}</span></div>`;
// 三格一排：圖示、名稱、字
const pgN3 = L => `<div class="pgn3">${L.map(([ic, n, v, c, at]) => `<${at ? 'span role="button"' : 'span'} class="${c || ''}" ${at || ''}>${ic ? IC(ic, 1) : ''}<i><small>${n}</small><b>${v}</b></i></span>`).join('')}</div>`;
// ---------- §K總-18 打造、倉庫其他頁、商店、業務也用同一種排法（方絢 1/1 23:59「可以」） ----------
// 箭頭、打勾、格子卡（圖＋名字，下面一條寫現在能不能做）、小窗最上面的大圖
const pgAr = '<u>›</u>', pgCk = on => `<i class="pgck">${on ? '✓' : ''}</i>`;
const pgCa = (at, img, n, s, ft, fc, off) => `<button class="pgca${off ? ' off' : ''}" ${at}><span class="hd">${img}<span><b>${n}</b>${s ? `<small>${s}</small>` : ''}</span></span><span class="ft ${fc || ''}">${ft}</span></button>`;
const pgIh = (img, n, s, t = '') => `<div class="pgih"><i>${img}</i><span><b>${n}</b>${s ? `<small>${s}</small>` : ''}${t}</span></div>`;
// 一排選項、最下面的按鈕（固定在小窗底，矮螢幕不用捲就按得到）
const pgSg = (L, c = '') => `<div class="pgsg${c ? ' ' + c : ''}">${L.map(([at, n, on]) => `<button class="${on ? 'on' : ''}" ${at}>${n}</button>`).join('')}</div>`;
const pgBt = (...L) => (L = L.filter(Boolean), `<div class="npbt pin${L.length < 2 ? ' one' : ''}">${L.join('')}</div>`);
// 店主說的話：頭像、名字、話、右邊的字
const pgKp = (face, n, t, r = '') => `<div class="npcd pgkp"><span class="prf">${face}</span><span><small>${n}</small><b>「${t}」</b></span>${r ? `<em>${r}</em>` : ''}</div>`;
// 現在和換上後的戰力兩條；兩件裝備的能力一行一行左右對（a 現在身上的、b 要換的）
const pgPw = (a, b) => { const x = Math.max(a, b, 1), d = Math.round(b * 100) - Math.round(a * 100), c = d > 0 ? 'cg' : d < 0 ? 'cr' : ''; return `<div class="nppw"><small>現在</small>${npBar(a / x * 100, 'nd')}<b>${pwN(a)}</b><small>換上</small>${npBar(b / x * 100, c || 'nd')}<b>${pwN(b)}</b><em class="${c}">${d ? `戰力 ${d > 0 ? '▲' : '▼'}${fmt(Math.abs(d))}` : '戰力一樣'}</em></div>`; };
function pgCmp(h, cur, it, t0, t1){ const ab = x => { const m = new Map(); if (x) [...(itemMain(h, x) || []), ...(x.x || [])].forEach(e => { if (e && e[0]) m.set(e[0], (m.get(e[0]) || 0) + e[1]); }); return m; }, A = ab(cur), B = ab(it);
  const nm = k => k === 'atkx' ? '威力' : statTxt(k, 1).split(' ')[0], tv = (m, k) => !m.has(k) ? '—' : k === 'atkx' ? `×${m.get(k).toFixed(2)}` : statTxt(k, m.get(k)).replace(/^[^ ]* /, '');
  return `<div class="pgcm"><b class="k"></b><small>${t0}</small><span></span><small>${t1}</small>${[...new Set([...A.keys(), ...B.keys()])].map(k => { const a = A.get(k) || 0, b = B.get(k) || 0; return `<b class="k">${nm(k)}</b><b>${tv(A, k)}</b><span>→</span><b class="${b > a + 1e-9 ? 'cg' : b < a - 1e-9 ? 'cr' : ''}">${tv(B, k)}</b>`; }).join('')}</div>`; }
// 裝備頁的「套裝」點進來：湊了幾件、碎片
function setPop(){ const h = H(), t = setPanel(h); if (!t) return; openPop(npW(`<div class="hsets">${t}</div>`), '套裝', '防具', true, 1); $('mBox').querySelectorAll('[data-b]').forEach(b => b.onclick = e => { e.stopPropagation(); buy(b.dataset.b); }); }
