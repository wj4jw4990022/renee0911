// §K-順-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lag.js：卡頓紀錄（方絢 12/31「那你直接加到後台數據裡面」）
//   遊戲自己記「畫面順不順」和「東西有沒有越積越多」，存在這台裝置（另外一格 gy_lag，不放進存檔），後台頁 stats.html 的「卡頓」那一區讀它。
//   記什麼：每 10 秒算一次這段時間一秒更新幾次畫面、最久卡了幾毫秒；每分鐘記一行，變慢的時候每 10 秒記一行。
//   一行有：開了幾分鐘、一秒幾格、最久卡多久、大地圖畫一格多久、存著的圖幾張幾 MB、聲音幾 MB、畫面元件幾個、天氣、他在哪、是不是在副本、速度。
//   12/31 多記（方絢「加」）：他在做什麼、鏡頭在哪一區和他在第幾層、鏡頭這 10 秒動了幾格、遠景重畫幾次、整個遊戲一格多久、大地圖畫了幾格、開著什麼頁；變慢時每 10 秒一行。
//   1/1 再多記（方絢選甲）：大地圖那一格以外的程式花多久（js/lag0.js 量）、畫面上的字和條改幾次、怪幾隻、他走幾格、每格畫幾張圖。
//   「大地圖畫一格」「最慢一格」和多記的這幾樣都是記那一行之前最後 10 秒的。
//   要很輕：每格只多做一次減法和比較；數圖片、寫進裝置一分鐘才一次。只記、不改遊戲裡任何東西；出錯也不能影響遊戲（全部包在 try 裡）。
//   這個檔最後載入（要包住別的檔包過的 drawMap）。
'use strict';
const LAG_KEY = 'gy_lag', LAG_MAX = 600, LAG_SES = 6;   // 最多留 600 行、最近 6 次開遊戲
const LAG = { on:0, t0:0, last:0, n:0, gap:0, w0:0, dn:0, ds:0, dx:0, cm:0, cx:null, cy:0, bk:0, fs:0, fn0:0, hx:null, hm:0, W:null, best:0, rowT:-1e9, slowT:-1e9, flT:-1e9, cv:[], made:0, ses:null, all:null };
function lagLoad(){ if (LAG.all) return LAG.all; let o = null; try { o = JSON.parse(localStorage.getItem(LAG_KEY) || 'null'); } catch (e) {} LAG.all = o && o.v === 1 && Array.isArray(o.ses) ? o : { v:1, ses:[] }; return LAG.all; }
function lagFlush(){ try { const A = lagLoad(); while (A.ses.length > LAG_SES) A.ses.shift(); let n = A.ses.reduce((s, x) => s + x.rows.length, 0); while (n > LAG_MAX && A.ses.length > 1) { n -= A.ses[0].rows.length; A.ses.shift(); } const S0 = A.ses[A.ses.length - 1]; if (S0 && S0.rows.length > LAG_MAX) S0.rows.splice(1, S0.rows.length - LAG_MAX);
  localStorage.setItem(LAG_KEY, JSON.stringify(A)); } catch (e) {} }
// 存著的圖：做出來時記一筆（不抓住它，被遊戲丟掉的自己會不見），要記一行時才去數還剩幾張、多大
{ const ce = document.createElement; if (typeof WeakRef === 'function') document.createElement = function(t){ const e = ce.apply(document, arguments); try { if (t === 'canvas' || t === 'CANVAS') { LAG.made++; LAG.cv.push(new WeakRef(e)); } } catch (er) {} return e; }; }
function lagCount(){ let n = 0, px = 0; try { const L = []; for (const w of LAG.cv) { const c = w.deref(); if (c) { n++; px += c.width * c.height; L.push(w); } } LAG.cv = L; } catch (e) {} return [n, Math.round(px * 4 / 104857.6) / 10]; }
function lagRow(fps, gap, slow){ try { const now = performance.now(), [cv, cm] = lagCount(); let au = 0; try { for (const k in SFX_BUF) { const b = SFX_BUF[k]; au += b.length * b.numberOfChannels * 4; } } catch (e) {}
  const h = typeof H === 'function' && S ? H() : null, dg = typeof DGN !== 'undefined' && DGN.on, hp = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 104857.6) / 10 : null;
  const W = LAG.W || {}, r1 = v => v == null ? null : Math.round(v * 10) / 10; let act = '', at = '', pg = '', mn = null; try { mn = h ? mons.filter(m => Math.abs(m.x - h.x) < 120).length : 0; } catch (e) {}   /* 他身邊（左右 120 格內）的怪 */
  try { if (h) { act = h.act + (h.horse && h.horse.out ? '+馬' : '') + (h.fighting ? '+打' : ''); at = (cam.side || '') + (typeof layY === 'function' && /^z/.test(cam.side || '') ? '-' + layY(h.y) : '');   /* 第幾層只有野外才有意義 */ } } catch (e) {}
  try { pg = [typeof sheetT !== 'undefined' && sheetT ? '選單:' + sheetT : '', typeof DR !== 'undefined' && DR ? '大事' : '', typeof LFE !== 'undefined' && LFE ? '演出:' + LFE.k : '', typeof TS !== 'undefined' && TS ? '演出:' + TS.k : '', typeof SCN !== 'undefined' && SCN && !SCN.off ? '委託演出中' : '', typeof PIP !== 'undefined' && PIP.shown ? '屋內' : '', typeof V !== 'undefined' && V.look ? '看別處' : '', S && S.q ? '問你' : '', document.getElementById('lagBox') ? '後台數據' : '', typeof LSW !== 'undefined' && LSW.k ? lswName() : '', ['evp', 'dying', 'end', 'mission'].filter(id => { const e = document.getElementById(id); return e && e.classList.contains('on'); }).join('+')].filter(Boolean).join(' '); } catch (e) {}
  LAG.ses.rows.push([Math.round((now - LAG.t0) / 6000) / 10, Math.round(fps * 10) / 10, Math.round(gap), r1(W.da), Math.round(W.dx || 0), cv, cm, Math.round(au / 104857.6) / 10, document.getElementsByTagName('*').length, hp,
    S ? S.weather || 'clear' : '', dg ? 'dun' : h ? heroMap(h) : '', S ? S.speed || 1 : 0, S ? S.day : 0, slow ? 1 : 0, LAG.made,
    act, at, Math.round(W.cm || 0), W.bk || 0, r1(W.fa), W.dn || 0, pg,
    W.ot == null ? null : Math.round(W.ot), W.dom, mn, Math.round(W.hm || 0), W.img == null ? null : Math.round(W.img)]);   /* 1/1 再多記（方絢選甲）：大地圖那一格以外的程式這 10 秒共幾毫秒、畫面上的字和條這 10 秒改了幾次、怪幾隻、他這 10 秒走了幾格、每格畫幾張圖 */   /* 12/31 多記的七樣：在做什麼、鏡頭在哪一區和他在第幾層、鏡頭這 10 秒動了幾格、遠景重畫幾次、整個遊戲一格多久、大地圖畫了幾格、開著什麼 */
  if (now - LAG.flT > 55000) { LAG.flT = now; lagFlush(); }   /* 寫進裝置最多一分鐘一次（變慢時每 10 秒一行只先記著，免得在已經慢的手機上再多一個小頓）；切出去、打開後台時也會寫 */ } catch (e) {} }
// 每次螢幕更新叫一次：只算「跟上一次隔多久」
function lagTick(t){ try { requestAnimationFrame(lagTick); if (document.hidden) { LAG.last = 0; return; } const d = LAG.last ? t - LAG.last : 0; LAG.last = t; if (!LAG.w0) { lagSkip(); LAG.last = t; LAG.w0 = t; LAG.n = 0; LAG.gap = 0; return; } if (d > 5000) { lagSkip(); LAG.last = t; LAG.w0 = t; LAG.n = 0; LAG.gap = 0; return; }   /* 切出去再回來：這段不算 */
  LAG.n++; if (d > LAG.gap) LAG.gap = d; if (t - LAG.w0 < 10000) return;
  const fps = LAG.n / (t - LAG.w0) * 1000, gap = LAG.gap; LAG.w0 = t; LAG.n = 0; LAG.gap = 0;
  { const fn = typeof FRAME_N === 'number' ? FRAME_N : 0, gf = fn - LAG.fn0; LAG.W = { dn:LAG.dn, da:LAG.dn ? LAG.ds / LAG.dn : null, dx:LAG.dx, cm:LAG.cm, bk:LAG.bk, fa:gf > 0 ? LAG.fs / gf : null, ot:null, dom:null, hm:LAG.hm, img:null }; try { if (typeof LAG0 !== 'undefined') { LAG.W.ot = Math.max(0, LAG0.t - LAG.fs); LAG.W.dom = LAG0.dom; LAG.W.img = gf > 0 ? LAG0.img / gf : null; LAG0.t = LAG0.n = LAG0.dom = LAG0.img = 0; } } catch (e) {} LAG.hm = 0; LAG.fn0 = fn; LAG.dn = LAG.ds = LAG.dx = LAG.cm = LAG.bk = LAG.fs = 0; }   /* 這 10 秒的：大地圖畫幾格、一格多久、鏡頭動多少、遠景重畫幾次、整格多久 */ if (!S || typeof offline !== 'undefined' && offline) return; if (typeof LSW !== 'undefined' && LSW.run) return; /* 自動測試中不記，也不算進「最順」 */ if (fps > LAG.best) LAG.best = fps; if (LAG.ses.rows.length && typeof lswSlow === 'function') lswSlow(fps);
  const slow = LAG.ses.rows.length > 0 /* 剛開遊戲那一段在載入，不算變慢 */ && (fps < LAG.best * .7 || gap > 400); if (slow) {   /* 變慢的時候每 10 秒都記一行（方絢 12/31「加」），才看得到中間 */ LAG.slowT = LAG.rowT = t; lagRow(fps, gap, 1); } else if (t - LAG.rowT >= 60000 || typeof LSW !== 'undefined' && LSW.k /* 測試開關開著：這 10 秒一定記一行 */) { LAG.rowT = t; lagRow(fps, gap, slow); } } catch (e) {} }
// 切出去再回來、離線回來補算的那一下：不是遊戲卡，這一段重新算
const lagSkip = () => { LAG.last = 0; LAG.w0 = 0; LAG.dn = LAG.ds = LAG.dx = LAG.cm = LAG.bk = LAG.fs = 0; LAG.cx = LAG.hx = null; LAG.hm = 0; try { LAG.fn0 = FRAME_N; } catch (e) {} try { LAG0.t = LAG0.n = LAG0.dom = LAG0.img = 0; } catch (e) {} if (document.hidden && LAG.ses) lagFlush(); };   /* 多記的那幾樣也一起重新算；切出去的時候順便寫進裝置 */
document.addEventListener('visibilitychange', lagSkip); window.addEventListener('pageshow', lagSkip); window.addEventListener('focus', lagSkip); window.addEventListener('blur', lagSkip);
function lagStart(){ if (LAG.on) return; LAG.on = 1; try { const A = lagLoad(), inApp = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone);
  LAG.t0 = performance.now(); LAG.ses = { at:Date.now(), ver:document.title.replace('勇者經紀人', '').trim(), ua:(navigator.userAgent.match(/iPhone OS [\d_]+|iPad; CPU OS [\d_]+|Android [\d.]+|Mac OS X [\d_.]+|Windows NT [\d.]+/) || [''])[0], scr:innerWidth + '×' + innerHeight + '@' + (window.devicePixelRatio || 1), app:inApp ? 1 : 0, rows:[], errs:typeof ERR_L !== 'undefined' ? ERR_L : [] /* 跳過的錯（main.js frameErr，§節-1-1） */ }; A.ses.push(LAG.ses);
  if (typeof drawMap === 'function') { const d0 = drawMap; drawMap = function(){ const a = performance.now(); try { return d0.apply(this, arguments); } finally { const d = performance.now() - a; LAG.dn++; LAG.ds += d; if (d > LAG.dx) LAG.dx = d; try { if (LAG.cx != null) { const m = Math.abs(cam.x - LAG.cx) + Math.abs(cam.y - LAG.cy); if (m < 200) LAG.cm += m; }   /* 換場景那一下鏡頭直接跳過去，不算 */ LAG.cx = cam.x; LAG.cy = cam.y; const hh = H(); if (hh) { if (LAG.hx != null) { const m = Math.abs(hh.x - LAG.hx); if (m < 50) LAG.hm += m; } LAG.hx = hh.x; } } catch (e) {} } }; }
  if (typeof sceBack === 'function') { const b0 = sceBack; sceBack = function(){ LAG.bk++; return b0.apply(this, arguments); }; }   /* 遠景（天空、山、雲）整張重畫一次算一次 */
  if (typeof frame === 'function') { const f0 = frame; frame = function(){ const a = performance.now(); try { return f0.apply(this, arguments); } finally { LAG.fs += performance.now() - a; } }; }   /* 整個遊戲這一格（算時間、畫圖、更新字）總共多久 */
  if (typeof catchUp === 'function') { const c0 = catchUp; catchUp = Object.assign(function(){ try { return c0.apply(this, arguments); } finally { lagSkip(); } }, c0); }   /* 別的檔在 catchUp 上做的記號（.ck、.hid）照留，不然它們會以為還沒包過、再包一次 */
  try { new MutationObserver(L => { LAG0.dom += L.length; }).observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true }); } catch (e) {}   /* 畫面上的字、條、小卡改了幾次（不是畫在大地圖上的那些） */
  try { if (typeof ctx !== 'undefined' && Object.prototype.hasOwnProperty.call(ctx, 'drawImage')) { const d1 = ctx.drawImage; ctx.drawImage = function(){ LAG0.img++; return d1.apply(this, arguments); }; } } catch (e) {}   /* 大地圖那張畫布一載入就換過自己的 drawImage（map.js pxText），下面換共用的那份數不到它，另外包 */
  try { const P = CanvasRenderingContext2D.prototype, d0 = P.drawImage; P.drawImage = function(){ LAG0.img++; return d0.apply(this, arguments); }; } catch (e) {}   /* 每格畫了幾張圖 */
  requestAnimationFrame(lagTick); } catch (e) {} }
lagStart();
// 從遊戲裡打開後台數據（手機加到主畫面玩時，另外用瀏覽器開 stats.html 讀不到同一份）：整頁蓋上去，按「回遊戲」收掉；遊戲在底下照常走
function lagOpen(){ try { lagFlush(); try { if (typeof statFlush === 'function') statFlush(); } catch (e) {} try { if (typeof save === 'function') save(); } catch (e) {}   /* 後台「這一局」讀的是存檔：打開前照平常的方式存一次，看到的才是現在 */ if (document.getElementById('lagBox')) return;
  const b = document.createElement('div'); b.id = 'lagBox'; b.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fcfcfb;display:flex;flex-direction:column';
  const x = document.createElement('button'); x.textContent = '‹ 回遊戲'; x.style.cssText = 'flex:none;font:inherit;font-size:16px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;text-align:left;border:0;border-bottom:1px solid #ddd;background:#fff;color:#222'; x.onclick = () => b.remove();
  const f = document.createElement('iframe'); f.src = 'stats.html?t=' + Date.now(); f.title = '後台數據'; f.style.cssText = 'flex:1;border:0;width:100%'; b.append(x, f); document.body.appendChild(b); } catch (e) {} }
