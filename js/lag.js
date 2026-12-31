// §K-順-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lag.js：卡頓紀錄（方絢 12/31「那你直接加到後台數據裡面」）
//   遊戲自己記「畫面順不順」和「東西有沒有越積越多」，存在這台裝置（另外一格 gy_lag，不放進存檔），後台頁 stats.html 的「卡頓」那一區讀它。
//   記什麼：每 10 秒算一次這段時間一秒更新幾次畫面、最久卡了幾毫秒；每分鐘記一行，變慢的那一刻另外馬上記一行（最多 30 秒一行）。
//   一行有：開了幾分鐘、一秒幾格、最久卡多久、大地圖畫一格多久、存著的圖幾張幾 MB、聲音幾 MB、畫面元件幾個、天氣、他在哪、是不是在副本、速度。
//   要很輕：每格只多做一次減法和比較；數圖片、寫進裝置一分鐘才一次。只記、不改遊戲裡任何東西；出錯也不能影響遊戲（全部包在 try 裡）。
//   這個檔最後載入（要包住別的檔包過的 drawMap）。
'use strict';
const LAG_KEY = 'gy_lag', LAG_MAX = 360, LAG_SES = 6;   // 最多留 360 行、最近 6 次開遊戲
const LAG = { on:0, t0:0, last:0, n:0, gap:0, w0:0, dn:0, ds:0, dx:0, best:0, rowT:-1e9, slowT:-1e9, cv:[], made:0, ses:null, all:null };
function lagLoad(){ if (LAG.all) return LAG.all; let o = null; try { o = JSON.parse(localStorage.getItem(LAG_KEY) || 'null'); } catch (e) {} LAG.all = o && o.v === 1 && Array.isArray(o.ses) ? o : { v:1, ses:[] }; return LAG.all; }
function lagFlush(){ try { const A = lagLoad(); while (A.ses.length > LAG_SES) A.ses.shift(); let n = A.ses.reduce((s, x) => s + x.rows.length, 0); while (n > LAG_MAX && A.ses.length > 1) { n -= A.ses[0].rows.length; A.ses.shift(); } const S0 = A.ses[A.ses.length - 1]; if (S0 && S0.rows.length > LAG_MAX) S0.rows.splice(1, S0.rows.length - LAG_MAX);
  localStorage.setItem(LAG_KEY, JSON.stringify(A)); } catch (e) {} }
// 存著的圖：做出來時記一筆（不抓住它，被遊戲丟掉的自己會不見），要記一行時才去數還剩幾張、多大
{ const ce = document.createElement; if (typeof WeakRef === 'function') document.createElement = function(t){ const e = ce.apply(document, arguments); try { if (t === 'canvas' || t === 'CANVAS') { LAG.made++; LAG.cv.push(new WeakRef(e)); } } catch (er) {} return e; }; }
function lagCount(){ let n = 0, px = 0; try { const L = []; for (const w of LAG.cv) { const c = w.deref(); if (c) { n++; px += c.width * c.height; L.push(w); } } LAG.cv = L; } catch (e) {} return [n, Math.round(px * 4 / 104857.6) / 10]; }
function lagRow(fps, gap, slow){ try { const now = performance.now(), [cv, cm] = lagCount(); let au = 0; try { for (const k in SFX_BUF) { const b = SFX_BUF[k]; au += b.length * b.numberOfChannels * 4; } } catch (e) {}
  const h = typeof H === 'function' && S ? H() : null, dg = typeof DGN !== 'undefined' && DGN.on, hp = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 104857.6) / 10 : null;
  LAG.ses.rows.push([Math.round((now - LAG.t0) / 6000) / 10, Math.round(fps * 10) / 10, Math.round(gap), LAG.dn ? Math.round(LAG.ds / LAG.dn * 10) / 10 : null, Math.round(LAG.dx), cv, cm, Math.round(au / 104857.6) / 10, document.getElementsByTagName('*').length, hp,
    S ? S.weather || 'clear' : '', dg ? 'dun' : h ? heroMap(h) : '', S ? S.speed || 1 : 0, S ? S.day : 0, slow ? 1 : 0, LAG.made]);
  LAG.dn = LAG.ds = LAG.dx = 0; lagFlush(); } catch (e) {} }
// 每次螢幕更新叫一次：只算「跟上一次隔多久」
function lagTick(t){ try { requestAnimationFrame(lagTick); if (document.hidden) { LAG.last = 0; return; } const d = LAG.last ? t - LAG.last : 0; LAG.last = t; if (!LAG.w0) { LAG.w0 = t; LAG.n = 0; LAG.gap = 0; return; } if (d > 5000) { LAG.w0 = t; LAG.n = 0; LAG.gap = 0; return; }   /* 切出去再回來：這段不算 */
  LAG.n++; if (d > LAG.gap) LAG.gap = d; if (t - LAG.w0 < 10000) return;
  const fps = LAG.n / (t - LAG.w0) * 1000, gap = LAG.gap; LAG.w0 = t; LAG.n = 0; LAG.gap = 0; if (!S || typeof offline !== 'undefined' && offline) return; if (fps > LAG.best) LAG.best = fps;
  const slow = LAG.ses.rows.length > 0 /* 剛開遊戲那一段在載入，不算變慢 */ && (fps < LAG.best * .7 || gap > 400); if (slow && t - LAG.slowT > 30000) { LAG.slowT = LAG.rowT = t; lagRow(fps, gap, 1); } else if (t - LAG.rowT >= 60000) { LAG.rowT = t; lagRow(fps, gap, slow); } } catch (e) {} }
// 切出去再回來、離線回來補算的那一下：不是遊戲卡，這一段重新算
const lagSkip = () => { LAG.last = 0; LAG.w0 = 0; };
document.addEventListener('visibilitychange', lagSkip); window.addEventListener('pageshow', lagSkip); window.addEventListener('focus', lagSkip); window.addEventListener('blur', lagSkip);
function lagStart(){ if (LAG.on) return; LAG.on = 1; try { const A = lagLoad(), inApp = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone);
  LAG.t0 = performance.now(); LAG.ses = { at:Date.now(), ver:document.title.replace('勇者經紀人', '').trim(), ua:(navigator.userAgent.match(/iPhone OS [\d_]+|iPad; CPU OS [\d_]+|Android [\d.]+|Mac OS X [\d_.]+|Windows NT [\d.]+/) || [''])[0], scr:innerWidth + '×' + innerHeight + '@' + (window.devicePixelRatio || 1), app:inApp ? 1 : 0, rows:[] }; A.ses.push(LAG.ses);
  if (typeof drawMap === 'function') { const d0 = drawMap; drawMap = function(){ const a = performance.now(); try { return d0.apply(this, arguments); } finally { const d = performance.now() - a; LAG.dn++; LAG.ds += d; if (d > LAG.dx) LAG.dx = d; } }; }
  if (typeof catchUp === 'function') { const c0 = catchUp; catchUp = Object.assign(function(){ try { return c0.apply(this, arguments); } finally { lagSkip(); } }, c0); }   /* 別的檔在 catchUp 上做的記號（.ck、.hid）照留，不然它們會以為還沒包過、再包一次 */
  requestAnimationFrame(lagTick); } catch (e) {} }
lagStart();
// 從遊戲裡打開後台數據（手機加到主畫面玩時，另外用瀏覽器開 stats.html 讀不到同一份）：整頁蓋上去，按「回遊戲」收掉；遊戲在底下照常走
function lagOpen(){ try { lagFlush(); try { if (typeof statFlush === 'function') statFlush(); } catch (e) {} try { if (typeof save === 'function') save(); } catch (e) {}   /* 後台「這一局」讀的是存檔：打開前照平常的方式存一次，看到的才是現在 */ if (document.getElementById('lagBox')) return;
  const b = document.createElement('div'); b.id = 'lagBox'; b.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fcfcfb;display:flex;flex-direction:column';
  const x = document.createElement('button'); x.textContent = '‹ 回遊戲'; x.style.cssText = 'flex:none;font:inherit;font-size:16px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;text-align:left;border:0;border-bottom:1px solid #ddd;background:#fff;color:#222'; x.onclick = () => b.remove();
  const f = document.createElement('iframe'); f.src = 'stats.html?t=' + Date.now(); f.title = '後台數據'; f.style.cssText = 'flex:1;border:0;width:100%'; b.append(x, f); document.body.appendChild(b); } catch (e) {} }
