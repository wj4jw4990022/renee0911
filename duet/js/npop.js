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
