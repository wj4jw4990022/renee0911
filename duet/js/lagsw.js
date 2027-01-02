// §K-順-8-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lagsw.js：卡頓的即時格數和四個測試開關（方絢 1/1 選乙「試玩版加即時格數和測試開關」）。**查完卡頓就整個拿掉。**
//   只有試玩版有（DUETLS 只有試玩版有）；正式版載入了也什麼都不做。排在 lag.js 前面。
//   設定 › 存檔和其他 › 數據 ›「卡頓測試」打開 → 畫面左邊多一塊小牌子，寫現在一秒幾格；點它展開四個開關。
//   一次只開一個，開 12 秒自己恢復（忘了關也不會卡在看不到地圖），恢復後寫「平常幾格 → 這樣幾格」。開著哪一個也寫進卡頓紀錄（lag.js lagRow 的「開著什麼」）。
//   只影響畫面怎麼畫，不動規則、不存檔；重開遊戲就全部是關的。
'use strict';
const LSW = { ui:0, open:0, k:'', t0:0, base:0, n:0, w:0, fps:0, hist:[], res:{}, map:0, half:0, run:0, nd:0, goAt:-1e9 }, LSW_MS = 12000;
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
// ---- §K-順-8-2 變慢時按一下，遊戲自己測（方絢 1/2 選甲）----
//   lag.js 每 10 秒算一次，一秒不到 45 格就叫 lswSlow：左邊跳一塊「變慢了，按一下測 40 秒」。按了：時間停住（main.js uiHold、dunplay.js loop），八步各 5 秒，每步換掉一層、量一秒幾格（第一秒在切換不算），測完全部放回來、從原地繼續。
//   頭尾各量一次「照舊」：尾巴那次如果自己變順了，中間的數字就不能信。結果存在這次開遊戲的卡頓紀錄（LAG.ses.tests），後台「複製卡頓紀錄」會一起帶出來。
const LST_MS = 5000, LST_V = [['base', '照舊'], ['blk', '全黑'], ['snd', '關聲音'], ['ui', '收按鈕和條'], ['txt', '收地圖的字'], ['flt', '不調色'], ['nd', '畫面停住'], ['end', '再照舊']],
  LST_D = [['base', '照舊'], ['blk', '全黑'], ['snd', '關聲音'], ['ui', '收底下的按鈕'], ['gui', '收副本的按鈕'], ['txt', '收副本的字'], ['nd', '畫面停住'], ['end', '再照舊']];
const lstDun = () => typeof DGN !== 'undefined' && !!DGN.on && !!document.querySelector('#thea.dgn');
// 現在可不可以測：有問題在等你、開著頁、整頁演出時不測（時間停不住、或蓋住看不到）
const lstOk = () => { try { if (LSW.run || LSW.k || offline || document.hidden || !S || S.paused || S.q || S.bq || (typeof DR !== 'undefined' && DR) || (typeof DUN_AD !== 'undefined' && DUN_AD.on) || $('opCv') || $('lagBox') || $('lstBox') || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on')) return false;
  return lstDun() || !uiOpen() && !(typeof TS !== 'undefined' && TS) && !(typeof LFE !== 'undefined' && LFE) && !(typeof CBS !== 'undefined' && CBS) && !(typeof ROADV !== 'undefined' && ROADV) && !(typeof GWIN !== 'undefined' && GWIN) && !(typeof EL_DOWN !== 'undefined' && EL_DOWN) && !(typeof CH !== 'undefined' && CH) && !(typeof MC_W !== 'undefined' && MC_W) && !(S.tut && S.tut.line) && !(typeof tutCur !== 'undefined' && tutCur); } catch (e) { return false; } };
const lswHold = () => !!LSW.run;   // 1＝在測，2＝測完、還沒按「回遊戲」：都停著
const lstMute = () => !!(LST && LST.i >= 0 && LST.L[LST.i] && LST.L[LST.i][0] === 'snd');
function lswSlow(fps){ if (typeof DUETLS === 'undefined' || LSW.run) return; const b = $('lstGo'); if (fps >= 45 || !lstOk() || performance.now() - LSW.goAt < 120000) { if (b) b.remove(); return; } if (b) return;
  lstCss(); const e = document.createElement('button'); e.id = 'lstGo'; e.textContent = '變慢了，按一下測 40 秒'; lstStop(e); e.onclick = () => { if (lstOk()) lstRun(); else e.remove(); };
  const x = document.createElement('span'); x.textContent = '✕'; x.onclick = v => { v.stopPropagation(); LSW.goAt = performance.now(); e.remove(); }; e.appendChild(x); document.body.appendChild(e);   // ✕：2 分鐘內不再跳
  const w = setInterval(() => { if (!e.isConnected) clearInterval(w); else if (!lstOk()) e.remove(); }, 400); }   // 開了選單、跳出問題就先收掉
const lstStop = e => ['click', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(v => e.addEventListener(v, x => x.stopPropagation()));
function lstCss(){ if (!$('lswCss')) { lswOpen(1); lswOpen(0); }   /* 收按鈕那幾條樣式在 lswOpen 裡，先放進來 */ if ($('lstCss')) return; const c = document.createElement('style'); c.id = 'lstCss'; c.textContent = `#lstGo, #lstBox button { font:14px 'GenSen', sans-serif; color:#3b2a35; background:#ffd84d; border:3px solid #33232f; border-radius:0; padding:6px 10px; min-height:44px; }
#lstGo { position:fixed; left:6px; top:34%; z-index:9991; padding-right:0; } #lstGo span { display:inline-block; padding:8px 14px; margin-left:4px; } #lstCov { position:fixed; inset:0; z-index:99990; touch-action:none; } #lstCov.blk { background:#000; }
#lstBox { position:fixed; left:50%; top:calc(8px + env(safe-area-inset-top)); transform:translateX(-50%); width:280px; box-sizing:border-box; font:14px/1.6 'GenSen', sans-serif; color:#3b2a35; background:#fff8e6; border:3px solid #33232f; padding:8px 10px; text-align:center; } #lstBox button { margin:8px 4px 0; }
#app.lstB, #app.lstB * { visibility:hidden !important; animation:none !important; } #app.lstF #cv { filter:none !important; } #app.lstG #thea > *:not(canvas), #app.lstG #thea > *:not(canvas) * { visibility:hidden !important; animation:none !important; }`; document.head.appendChild(c); }
let LST = null;
// 換到第 i 步：先全部放回來，再換掉這一步那一層
function lstSet(k){ const a = $('app'), C = $('lstCov'), px = (L => L && L._px)(lstDun() ? document.querySelector('#thea .dcv') : cv); a.classList.toggle('lstB', k === 'blk'); if (C) C.classList.toggle('blk', k === 'blk'); a.classList.toggle('lswU', k === 'ui'); a.classList.toggle('lstG', k === 'gui'); a.classList.toggle('lstF', k === 'flt');
  document.querySelectorAll('canvas.lswT').forEach(e => e.classList.remove('lswT')); if (k === 'txt' && px) px.classList.add('lswT'); LSW.nd = k === 'blk' || k === 'nd' ? 1 : 0; LSW.map = LSW.nd;
  try { if (SFX_AC) { if (k === 'snd') SFX_AC.suspend(); else if (LST && LST.ac && SFX_AC.state === 'suspended') SFX_AC.resume(); } } catch (e) {} }
function lstRun(){ const g = $('lstGo'); if (g) g.remove(); lstCss(); const D = lstDun(), c = document.createElement('div'), b = document.createElement('div'); let ac = 0; try { ac = SFX_AC && SFX_AC.state === 'running' ? 1 : 0; } catch (e) {}
  c.id = 'lstCov'; b.id = 'lstBox'; c.appendChild(b); lstStop(c); document.body.appendChild(c); LSW.run = 1; LST = { D, L:D ? LST_D : LST_V, i:-1, t:0, n:0, r:[], ac, at:lagMin() }; LSW.goAt = performance.now(); try { lagSkip(); } catch (e) {} lstNext(performance.now()); requestAnimationFrame(lstTick); LST.to = setTimeout(() => lstEnd(1), LST_MS * 8 + 20000); }
const lagMin = () => { try { return Math.round((performance.now() - LAG.t0) / 6000) / 10; } catch (e) { return 0; } };
function lstNext(t){ const Q = LST; Q.i++; if (Q.i >= Q.L.length) return lstEnd(); Q.t = t; Q.n = 0; Q.m = 0; lstSet(Q.L[Q.i][0]); const b = $('lstBox'); b.textContent = `測試中 ${Q.i + 1}／${Q.L.length}：${Q.L[Q.i][1]}`; const x = document.createElement('button'); x.textContent = '不測了'; x.onclick = () => lstEnd(1); b.append(document.createElement('br'), '遊戲時間停住了', document.createElement('br'), x); }
function lstTick(t){ const Q = LST; if (!Q) return; requestAnimationFrame(lstTick); if (!Q.m) { if (t - Q.t >= 1000) Q.m = t; return; } Q.n++; if (t - Q.t < LST_MS) return;
  Q.r.push([Q.L[Q.i][1], Math.round(Q.n / (t - Q.m) * 10000) / 10]); lstNext(t); }
const lstTxt = x => `【自動測試】${x.m} 分鐘・${x.d ? '副本' : '大地圖'}：` + x.r.map(r => r[0] + ' ' + r[1]).join('｜');
// 測完、按「不測了」、切出去：東西全部放回來，時間還停著，按「回遊戲」才走（副本裡先倒數 3 秒，讓你手放好）
function lstEnd(stop){ const Q = LST; if (!Q) return; clearTimeout(Q.to); lstSet(''); LST = null; LSW.run = 2; LSW.map = LSW.nd = 0; LSW.goAt = performance.now(); const b = $('lstBox'), x = { m:Q.at, d:Q.D ? 1 : 0, r:Q.r };
  b.textContent = stop ? '測試停了' : '測完了，結果記好了'; const bt = (n, f) => { const e = document.createElement('button'); e.textContent = n; e.onclick = () => f(e); b.appendChild(e); };
  if (stop) b.appendChild(document.createElement('br')); else { try { const s = LAG.ses; (s.tests = s.tests || []).push(x); if (s.tests.length > 12) s.tests.shift(); lagFlush(); } catch (e) {}
    const p = document.createElement('div'); p.style.cssText = 'text-align:left;columns:2'; x.r.forEach(r => { const d = document.createElement('div'); d.textContent = `${r[0]} ${r[1]}`; p.appendChild(d); }); b.appendChild(p);
    bt('複製結果', async e => { const t = document.title + '\n' + lstTxt(x); let y = 0; try { await navigator.clipboard.writeText(t); y = 1; } catch (z) {} e.textContent = y ? '複製好了' : '複製不了，截圖給我'; }); }
  bt('回遊戲', () => { const go = () => { const c = $('lstCov'); if (c) c.remove(); LSW.run = 0; LSW.goAt = performance.now(); try { lagSkip(); } catch (e) {} }; if (!Q.D) return go(); let n = 3; const f = () => { if (!n) return go(); b.textContent = `${n} 秒後繼續`; n--; setTimeout(f, 1000); }; f(); }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) lstEnd(1); });   // 切出去時畫面不更新，要在切換的當下停
if (typeof DUETLS !== 'undefined') { const d0 = drawMap; drawMap = Object.assign(function(){ if (LSW.map) { const now = arguments[0], dt = Math.min(.1, (now - (cam.t || now)) / 1000); cam.t = now; vilTick(dt, now); scnTick(dt, now); eliteTick2(now, dt); bubbleTick(now); return; }   /* 只省畫：drawMap 裡推動走路、委託現場、精英、泡泡的那四個照叫（跟 map.js drawMap 第三行一樣），不然 12 秒內怪不會走過來 */ return d0.apply(this, arguments); }, d0); }
