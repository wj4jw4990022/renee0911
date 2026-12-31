// §K-順-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lag0.js：卡頓紀錄的前半（方絢 1/1 選甲「再多記 4 個數字」）。要在別的遊戲程式之前載入，js/lag.js 每 10 秒來讀一次。
//   只量、不改：所有「等一下再做」「每隔多久做一次」「下一格再做」的程式，各包一層，加總它們花了多久（LAG0.t 毫秒、LAG0.n 次）。
//   回傳的號碼、參數、this 都原樣；出錯照樣往外丟（跟沒包的時候一樣）。
'use strict';
const LAG0 = { t:0, n:0, dom:0, img:0 };
(function(){ try {
  const wrap = f => typeof f !== 'function' ? f : function(){ const a = performance.now(); try { return f.apply(this, arguments); } finally { LAG0.t += performance.now() - a; LAG0.n++; } };
  for (const k of ['setInterval', 'setTimeout', 'requestAnimationFrame']) { const o = window[k]; if (typeof o !== 'function') continue; window[k] = function(f){ const A = Array.prototype.slice.call(arguments); A[0] = wrap(f); return o.apply(window, A); }; }
} catch (e) {} })();
