// §K總-11 開場動畫（方絢 12/20「進入遊戲先播一段開場動畫，播的時候把所有東西載好，進遊戲才不會延遲」；草圖 專案資料夾 `開場動畫_1220/`，選「載好就能點掉」）
// 這個檔最先載入（index.html <body> 第一個），別的程式還在下載時就開始畫：
//   夜裡的村子 → 標題「勇者經紀人」→ 下面十枚金幣一枚一枚亮起＝東西載到哪了（程式 75%、音效 25%）
//   房子圖（front.js）載好就出現、遊戲開好他就從村口走到事務所門口；天跟著進度從夜裡慢慢變成早上
//   全部載好 →「點一下開始」一閃一閃，點了才收掉（這一下也順便打開聲音）；載好之後中途點也直接進遊戲
(() => {
  const cv = document.createElement('canvas'); cv.id = 'opCv';
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;background:#0e1222;touch-action:none;image-rendering:pixelated;transition:opacity .45s';
  document.body.appendChild(cv);
  const c = cv.getContext('2d'), T0 = performance.now(), OL = '#3f2631';
  let shown = 0, bootAt = 0, walk0 = 0, endAt = 0, loadAt = 0, gone = false, font = false;
  addEventListener('load', () => { loadAt = performance.now(); });
  try { document.fonts.load('48px Cubic11').then(() => { font = true; }); } catch (e) { font = true; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hx = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hx(a), B = hx(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
  const tri = (a, b, d, k) => k < .5 ? mix(a, b, k * 2) : mix(b, d, k * 2 - 1);   // 夜 → 黎明 → 早上
  // 金幣：程式畫的，外框兩格粗（金幣圖示 ART 還沒載好時也畫得出來）
  const COIN = (() => { const o = document.createElement('canvas'); o.width = o.height = 12; const g = o.getContext('2d');
    const M = ['...OOOOOO...', '..OOOOOOOO..', '.OOLLYYYYOO.', 'OOLLYYDYYYOO', 'OOLYYYDYYYOO', 'OOYYYYDYYDOO', 'OOYYYYDYYDOO', 'OOYYYYDYYDOO', 'OOYYYYYYDDOO', '.OOYYYYDDOO.', '..OOOOOOOO..', '...OOOOOO...'];   // 外框兩格粗
    M.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === 'O' ? OL : ch === 'L' ? '#fff4b0' : ch === 'D' ? '#c98a1c' : '#f2c14e'; g.fillRect(x, y, 1, 1); })); return o; })();
  const booted = () => { try { return typeof S !== 'undefined' && S && S.hero && typeof kenGrid === 'function'; } catch (e) { return false; } };
  // 進度：程式檔下載了幾個、音效解好幾個
  function progress(now){
    let js = 0, snd = 0;
    try { const tot = Math.max(document.querySelectorAll('script[src*="js/"]').length - 1, 75);
      const got = new Set(performance.getEntriesByType('resource').filter(e => /\/js\/[^/]+\.js/.test(e.name) && !/opening\.js/.test(e.name)).map(e => e.name.split('?')[0])).size;
      js = clamp(got / tot, 0, 1); } catch (e) { js = 0; }
    if (booted()) { js = 1; if (!bootAt) bootAt = now; }
    try { if (typeof SFX_BUF !== 'undefined' && typeof SFX_VOL !== 'undefined') {
      const ks = Object.keys(SFX_VOL), have = ks.filter(k => SFX_BUF[k]).length, busy = typeof SFX_LOADING !== 'undefined' ? Object.keys(SFX_LOADING).length : 0;   // 正在載的（含背景音樂）都載完才算好；點畫面解鎖、自己先載兩個入口都看得到
      snd = have >= ks.length && !busy ? 1 : clamp(have / (ks.length + 2), 0, .99); if (!window.AudioContext && !window.webkitAudioContext) snd = 1; } } catch (e) {}
    if (bootAt && now - bootAt > 7000) snd = 1;   // 網路慢、聲音載不完：先讓你進遊戲，聲音邊玩邊補
    if (loadAt && now - loadAt > 12000) { js = 1; snd = 1; }   // 萬一遊戲沒開起來，也不要卡在這頁
    return js * .75 + snd * .25;
  }
  const FC = new Map();   // 同一個暗度的房子畫一次就存起來（暗度分 10 級），不要每格都重開畫布
  function front(nm, x, by, P, dark){ try { const F = BFRONT[nm], im = BFIMG[nm]; if (!F || !im || !im.complete) return;
    const lv = Math.round(dark * 20) / 20, key = nm + lv; let o = FC.get(key);
    if (!o) { o = document.createElement('canvas'); o.width = F[0]; o.height = F[1]; const g = o.getContext('2d'); g.drawImage(im, 0, 0);
      if (lv > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(16,18,48,${lv})`; g.fillRect(0, 0, F[0], F[1]); } FC.set(key, o); }
    c.drawImage(o, Math.round(x), Math.round(by - F[1] * P), F[0] * P, F[1] * P); return F; } catch (e) {} }
  // 走路用遊戲裡真的走路動作（kenCanvas 'walk' 四格，踩地的腳釘在地上）；新遊戲還沒選勇者，走過來的是你（經紀人）
  function hero(cx, foot, P, kind, f){ try { const who = S.needPick && typeof ME_LOOK !== 'undefined' ? ME_LOOK : H(), k = kenCanvas(who, kind, f, 'happy');
      c.drawImage(k, Math.round(cx - 24 * P), Math.round(foot - KEN_FOOT * P), KEN_W * P, KEN_H * P); } catch (e) {} }
  function otext(t, x, y, sz, fill){ c.font = sz + 'px Cubic11, sans-serif'; c.textAlign = 'center'; c.fillStyle = OL;
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [-2, 2], [2, -2]]) c.fillText(t, x + dx, y + dy); c.fillStyle = fill; c.fillText(t, x, y); }
  function draw(now){
    if (gone) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H0 = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H0 * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H0 * dpr); }
    const tgt = progress(now); shown += (tgt - shown) * .08; if (tgt >= 1 && shown > .985) shown = 1;
    const ready = tgt >= 1 && shown >= 1, sc = Math.min(W / 393, H0 / 852), ox = (W - 393 * sc) / 2, oy = (H0 - 852 * sc) / 2;
    if (booted() && !walk0) walk0 = now;
    const wk = walk0 ? clamp((now - walk0) / 2600, 0, 1) : 0, day = clamp(Math.min(shown, ready ? 1 : .9) * .7 + wk * .3, 0, 1);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingEnabled = false;
    // 天空（整個螢幕）
    const sky = c.createLinearGradient(0, 0, 0, oy + 600 * sc); sky.addColorStop(0, tri('#0e1222', '#26304e', '#7fb2dc', day)); sky.addColorStop(1, tri('#26304e', '#d98a62', '#f4dca8', day));
    c.fillStyle = sky; c.fillRect(0, 0, W, H0);
    c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy); c.imageSmoothingEnabled = false;
    const L = -ox / sc - 2, R = (W - ox) / sc + 2;   // 畫面比 393 寬時，地面、山往兩邊延伸
    // 星星：天亮就淡掉，一閃一閃
    c.globalAlpha = clamp(1 - day * 1.6, 0, 1); c.fillStyle = '#fff6c8';
    for (let k = 0; k < 40; k++) { if (Math.floor(now / 500 + k * 7) % 9 === 0) continue; const x = (k * 97) % 393, y = (k * 53) % 420, s = k % 5 ? 2 : 4; c.fillRect(x, y, s, s); }
    c.globalAlpha = 1;
    // 太陽：圓的、外框兩格粗，周圍一圈暖光、八道光芒一長一短輪流閃；從右邊山後面慢慢升起（先橘紅、越高越黃）
    if (day > .3) { const k = clamp((day - .3) / .7, 0, 1), e = 1 - Math.pow(1 - k, 2), cx = 366 - e * 4, cy = 575 - e * 455, P = 3;
      const halo = c.createRadialGradient(cx, cy, 10, cx, cy, 70); halo.addColorStop(0, `rgba(255,236,150,${.35 + .25 * e})`); halo.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = halo; c.fillRect(cx - 70, cy - 70, 140, 140);
      const ray = mix('#ffc070', '#fff6c8', e), on = Math.floor(now / 380) % 2;
      for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4, long = (a + on) % 2, r0 = 33, r1 = long ? 48 : 41;
        for (let r = r0; r < r1; r += P) { c.fillStyle = OL; c.fillRect(Math.round(cx + Math.cos(ang) * r) - 3, Math.round(cy + Math.sin(ang) * r) - 3, 6 + 2, 6 + 2); } }
      for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4, long = (a + on) % 2, r0 = 33, r1 = long ? 48 : 41;
        for (let r = r0; r < r1; r += P) { c.fillStyle = ray; c.fillRect(Math.round(cx + Math.cos(ang) * r) - 2, Math.round(cy + Math.sin(ang) * r) - 2, 4 + 2, 4 + 2); } }
      const body = mix('#ff9a50', '#ffd84a', e), lite = mix('#ffc890', '#fff6b0', e);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 8) continue;
        c.fillStyle = d > 6 ? OL : (x + y < 11 && d < 5 ? lite : body); c.fillRect(Math.round(cx - 24 + x * P), Math.round(cy - 24 + y * P), P, P); } }
    // 遠山、地面、路
    c.fillStyle = tri('#1f2b30', '#2a3a3a', '#7a9a6a', day);
    for (let x = Math.floor(L / 6) * 6; x < R; x += 6) { const y = 520 + Math.round(Math.sin(x / 40) * 14 + Math.sin(x / 13) * 4); c.fillRect(x, y, 6, 600 - y); }
    c.fillStyle = tri('#24382a', '#2f4a34', '#5a9a4a', day); c.fillRect(L, 590, R - L, 900);
    c.fillStyle = tri('#4a4038', '#6a5a4a', '#d8b884', day); c.fillRect(L, 640, R - L, 44); c.fillStyle = OL; c.fillRect(L, 638, R - L, 2); c.fillRect(L, 684, R - L, 2);
    // 村子現在的房子和事務所（跟遊戲裡晚上一樣暗一點，天亮就恢復）
    const dark = clamp(.45 * (1 - day * 1.4), 0, .45);
    let st = 1; try { st = Math.max(1, Math.min(4, stageOf() || 1)); } catch (e) {}   // 事務所照現在的等級（跟村子裡看到的一樣）
    front('house', -10, 641, 2, dark); const OF = front('office_' + st, 196, 641, 3, dark) || [65, 52];
    // 他：從村口走到事務所門口（兩步一顛），到了冒開心
    if (walk0) { const door = 196 + OF[0] * 1.5, x = Math.round(14 + (door - 14) * wk);
      hero(x, 662, 3, wk < 1 ? 'walk' : 'idle', wk < 1 ? Math.floor((now - walk0) / 160) % 4 : 0);
      if (wk >= 1 && typeof drawEmo === 'function') { try { drawEmo(c, '開心', x, 662 - 60, now - walk0 - 2600, 2); } catch (e) {} } }
    // 標題
    if (font || now - T0 > 1500) otext('勇者經紀人', 196.5, 230, 48, '#f2c14e');
    // 十枚金幣格：亮的那枚先彈一下
    const n = Math.floor(shown * 10 + 1e-6), sx = 196.5 - 5 * 30 + 3;
    for (let k = 0; k < 10; k++) { const x = sx + k * 30, y = 730; c.fillStyle = OL; c.fillRect(x - 2, y - 2, 28, 28); c.fillStyle = '#20263a'; c.fillRect(x, y, 24, 24);
      if (k < n) { const up = k === n - 1 && shown * 10 - k < .35 ? 4 : 0; c.drawImage(COIN, x, y - up, 24, 24); } }   // 剛亮的那枚往上彈一下
    c.textAlign = 'center';
    if (ready) { if (Math.floor((now - T0) / 450) % 3) otext('點一下開始', 196.5, 800, 22, '#fff6c8'); }
    else { c.font = '16px Cubic11, sans-serif'; c.fillStyle = '#f1ece0'; c.fillText(`準備中…${Math.round(shown * 100)}%`, 196.5, 800); }
    cv.dataset.ready = ready ? '1' : '';
    requestAnimationFrame(draw);
  }
  // 點一下：手放開才收（淡出那半秒還是蓋著接住點擊，不會按到底下的按鈕）
  function close(){ if (gone || endAt) return; endAt = performance.now(); cv.style.opacity = '0';
    setTimeout(() => { gone = true; cv.remove(); }, 520); }
  cv.addEventListener('pointerup', e => { e.preventDefault(); if (cv.dataset.ready) close(); });
  cv.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
  addEventListener('keydown', e => { if (!gone && cv.dataset.ready && (e.key === 'Enter' || e.key === ' ')) close(); });
  requestAnimationFrame(draw);
})();
