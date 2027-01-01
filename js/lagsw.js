// §K-順-8-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lagsw.js：卡頓的即時格數和四個測試開關（方絢 1/1 選乙「試玩版加即時格數和測試開關」）。**查完卡頓就整個拿掉。**
//   只有試玩版有（DUETLS 只有試玩版有）；正式版載入了也什麼都不做。排在 lag.js 前面。
//   設定 › 存檔和其他 › 數據 ›「卡頓測試」打開 → 畫面左邊多一塊小牌子，寫現在一秒幾格；點它展開四個開關。
//   一次只開一個，開 12 秒自己恢復（忘了關也不會卡在看不到地圖），恢復後寫「平常幾格 → 這樣幾格」。開著哪一個也寫進卡頓紀錄（lag.js lagRow 的「開著什麼」）。
//   只影響畫面怎麼畫，不動規則、不存檔；重開遊戲就全部是關的。
'use strict';
const LSW = { ui:0, open:0, k:'', t0:0, base:0, n:0, w:0, fps:0, hist:[], res:{}, map:0, half:0 }, LSW_MS = 12000;
const LSW_L = [['map', '不畫大地圖', '地圖會停住'], ['ui', '藏上下的條和字', '體力條、按鈕、訊息先不見'], ['txt', '藏地圖上的字', '名字、對話先不見'], ['half', '地圖畫小一半', '地圖變粗、人會大一點']];
const lswName = () => { const r = LSW_L.find(r => r[0] === LSW.k); return r ? '測試:' + r[1] : ''; };
const lswNo = k => k !== 'ui' && typeof dunOn === 'function' && !!dunOn();   // 副本是另一張畫布，地圖那三個沒有作用
function lswSet(k){ const a = $('app'); LSW.k = k; LSW.open = k ? 0 : 1;   /* 測的時候收起來，不擋到他；測完再展開看結果 */ LSW.t0 = performance.now(); LSW.n = LSW.w = 0; LSW.hist = []; LSW.map = k === 'map' ? 1 : 0; LSW.half = k === 'half' ? 1 : 0;
  if (a) a.classList.toggle('lswU', k === 'ui'); if (cv._px) cv._px.classList.toggle('lswT', k === 'txt');
  try { lagSkip(); } catch (e) {} lswPaint(); }   // 換開關：卡頓紀錄那 10 秒重新算，不要混到上一個
function lswEnd(){ const k = LSW.k, H1 = LSW.hist.slice(1); if (k && H1.length) LSW.res[k] = [LSW.base, Math.round(H1.reduce((s, x) => s + x, 0) / H1.length)]; lswSet(''); }   // 第一秒在切換，不算
function lswTick(t){ if (!LSW.ui) return; requestAnimationFrame(lswTick); if (document.hidden) { LSW.w = 0; return; } if (!LSW.w || t - LSW.w > 5000) { LSW.w = t; LSW.n = 0; return; } LSW.n++; if (t - LSW.w < 1000) return;
  LSW.fps = Math.round(LSW.n / (t - LSW.w) * 1000); LSW.w = t; LSW.n = 0; LSW.hist.push(LSW.fps); if (LSW.hist.length > 20) LSW.hist.shift(); if (LSW.k && performance.now() - LSW.t0 >= LSW_MS) lswEnd(); else lswPaint(); }
function lswPaint(){ const b = $('lswBox'); if (!b) return; const s = LSW.k ? Math.max(0, Math.ceil((LSW_MS - (performance.now() - LSW.t0)) / 1000)) : 0;
  $('lswN').textContent = `一秒 ${LSW.fps || '…'} 格${LSW.k ? `・測試 ${s} 秒` : ''}`; $('lswL').hidden = !LSW.open; if (!LSW.open) return;
  LSW_L.forEach(([k, , d]) => { const e = $('lsw_' + k), r = LSW.res[k]; e.classList.toggle('on', LSW.k === k); e.lastChild.textContent = LSW.k === k ? `測試中，${s} 秒後恢復` : lswNo(k) ? '副本裡不能測這個' : r ? `平常 ${r[0]} → 這樣 ${r[1]} 格` : d; }); }
function lswOpen(on){ LSW.ui = on ? 1 : 0; const old = $('lswBox'); if (!on) { if (LSW.k) lswSet(''); if (old) old.remove(); return; } if (old) return;
  if (!$('lswCss')) { const c = document.createElement('style'); c.id = 'lswCss'; c.textContent = `#lswBox { position:fixed; left:6px; top:42%; z-index:9990; font-family:'GenSen', sans-serif; color:#3b2a35; } #lswBox button { display:block; width:100%; box-sizing:border-box; font:inherit; font-size:14px; text-align:left; color:inherit; background:#fff8e6; border:3px solid #33232f; border-radius:0; padding:6px 10px; min-height:36px; } #lswL { width:190px; } #lswL button { margin-top:4px; min-height:44px; } #lswL button.on { background:#ffd84d; } #lswL small { display:block; font-size:12px; }
#app.lswU #mapw > *:not(canvas):not(#scnFade), #app.lswU #mapw > *:not(canvas):not(#scnFade) *, #app.lswU #rbar, #app.lswU #rbar *, #app.lswU #chat, #app.lswU #chat *, #app.lswU #nav, #app.lswU #nav *, #app.lswU #actRow, #app.lswU #actRow * { visibility:hidden !important; animation:none !important; }
#app.lswU #mapw #bqb, #app.lswU #mapw #bqb *, #app.lswU #mapw #fgHit, #app.lswU #mapw #fgHit *, #app.lswU #mapw #g5btn, #app.lswU #mapw #g5btn * { visibility:visible !important; }   /* 會倒數、要點的不藏 */
canvas.lswT { visibility:hidden !important; }`; document.head.appendChild(c); }
  const b = document.createElement('div'); b.id = 'lswBox'; b.innerHTML = `<button id="lswN"></button><div id="lswL" hidden>${LSW_L.map(([k, n]) => `<button id="lsw_${k}">${n}<small></small></button>`).join('')}</div>`;
  ['click', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(v => b.addEventListener(v, e => e.stopPropagation()));   // 點這塊牌子不要點到後面的地圖
  document.body.appendChild(b); $('lswN').onclick = () => { LSW.open = LSW.open ? 0 : 1; lswPaint(); };
  LSW_L.forEach(([k]) => { $('lsw_' + k).onclick = () => { if (!LSW.fps || lswNo(k)) return; /* 還沒量到平常幾格 */ if (LSW.k === k) { lswEnd(); return; } if (LSW.k) lswEnd(); else { const H3 = LSW.hist.slice(-3); if (H3.length >= 2 || !LSW.base) LSW.base = H3.length ? Math.round(H3.reduce((s, x) => s + x, 0) / H3.length) : LSW.fps; }   /* 剛恢復還沒量到平常的：用上一次的平常 */ lswSet(k); }; });
  LSW.w = 0; LSW.hist = []; lswPaint(); requestAnimationFrame(lswTick); }
if (typeof DUETLS !== 'undefined') { const d0 = drawMap; drawMap = Object.assign(function(){ if (LSW.map) { const now = arguments[0], dt = Math.min(.1, (now - (cam.t || now)) / 1000); cam.t = now; vilTick(dt, now); scnTick(dt, now); eliteTick2(now, dt); bubbleTick(now); return; }   /* 只省畫：drawMap 裡推動走路、委託現場、精英、泡泡的那四個照叫（跟 map.js drawMap 第三行一樣），不然 12 秒內怪不會走過來 */ return d0.apply(this, arguments); }, d0); }
