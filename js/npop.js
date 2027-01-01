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
const pgLn = (at, o) => { const t = at ? 'button' : 'div'; return `<${t} class="pgln${o.c ? ' ' + o.c : ''}" ${at}><i class="pgpc">${o.pic}</i><span><b>${o.n}</b>${o.s || o.w ? `<small>${o.w ? pimg(o.w) : ''}<span>${npT(o.s)}</span></small>` : ''}</span><em>${o.r ? `<u>${o.r}</u>` : ''}${o.tg ? `<u class="pgtgs">${o.tg}</u>` : ''}</em></${t}>`; };
// 一整條：圖、一句話＋小字、右邊的字
const pgRo = (at, ic, n, s, r = '', c = '') => `<${at ? 'button' : 'div'} class="npcd pgro${c ? ' ' + c : ''}" ${at}>${ic}<span><b>${n}</b>${s ? `<small>${s}</small>` : ''}</span>${r}</${at ? 'button' : 'div'}>`;
// 誰說的一句話：頭像、名字、話
const pgSy = (pic, n, t, at = '') => `<div class="pgsy" ${at}><i class="pgfc">${pic}</i><span>${n ? `<small>${n}</small>` : ''}${t}</span></div>`;
// 三格一排：圖示、名稱、字
const pgN3 = L => `<div class="pgn3">${L.map(([ic, n, v, c, at]) => `<${at ? 'span role="button"' : 'span'} class="${c || ''}" ${at || ''}>${ic ? IC(ic, 1) : ''}<i><small>${n}</small><b>${v}</b></i></span>`).join('')}</div>`;
// 裝備頁的「套裝」點進來：湊了幾件、碎片
function setPop(){ const h = H(), t = setPanel(h); if (!t) return; openPop(npW(`<div class="hsets">${t}</div>`), '套裝', '防具', true, 1); $('mBox').querySelectorAll('[data-b]').forEach(b => b.onclick = e => { e.stopPropagation(); buy(b.dataset.b); }); }
