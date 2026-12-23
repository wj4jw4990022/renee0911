// §K總-11 開場動畫（方絢 12/20「進入遊戲先播一段開場動畫，播的時候把所有東西載好，進遊戲才不會延遲」；草圖 專案資料夾 `開場動畫_1220/`，選「載好就能點掉」）
// 這個檔最先載入（index.html <body> 第一個），別的程式還在下載時就開始畫：
//   夜裡的村子（月亮、流星、路燈、屋頂睡著的貓）→ 寫著標題的木招牌吊下來 → 下面十枚金幣一枚一枚亮起＝東西載到哪了（程式 75%、音效 25%）
//   房子圖（front.js）載好就從地上彈出來、遊戲開好他就從村口走到事務所門口，你在門口揮手等他；天跟著進度從夜裡慢慢變成早上
//   全部載好 →「點一下開始」一閃一閃，點了才收掉（這一下也順便打開聲音）；載好之後中途點也直接進遊戲
(() => {
  const cv = document.createElement('canvas'); cv.id = 'opCv';
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;background:#0e1222;touch-action:none;image-rendering:pixelated;transition:opacity .45s';
  document.body.appendChild(cv);
  const c = cv.getContext('2d'), T0 = performance.now(), OL = '#3f2631';
  let shown = 0, bootAt = 0, walk0 = 0, endAt = 0, loadAt = 0, gone = false, font = false, readyAt = 0; const coinAt = [];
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
  function otext(t, x, y, sz, fill){ c.font = sz + 'px Cubic11, sans-serif'; c.textAlign = 'center'; c.fillStyle = OL;
    const q = sz > 30 ? 4 : 2, z = sz > 30 ? 3 : 2; for (const [dx, dy] of [[-q, 0], [q, 0], [0, -q], [0, q], [-z, -z], [z, z], [-z, z], [z, -z]]) c.fillText(t, x + dx, y + dy); c.fillStyle = fill; c.fillText(t, x, y); }
  // ---------- 畫面（v23.15，方絢 12/23「開場動畫也要改」）：整張先畫在一張小畫布（一格＝螢幕 3 點，跟人、房子同一種粗細），再放大；只有字直接畫在大畫布 ----------
  const lo = document.createElement('canvas'), g = lo.getContext('2d'), calm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  let LX = 0, LY = 0, LW = 0, LH = 0;   // 小畫布左上角在哪（0,0＝393×852 那塊的左上），寬高
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const rnd = (i, s = 0) => { const v = Math.sin(i * 91.7 + s * 37.3 + 1.3) * 43758.5453; return v - Math.floor(v); };
  const io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2), sg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const disc = (x, y, r, col) => { g.fillStyle = col; for (let i = -r; i < r; i++) { const w = Math.round(Math.sqrt(r * r - (i + .5) * (i + .5))); g.fillRect(Math.round(x) - w, Math.round(y) + i, w * 2, 1); } };
  const GY = 214, RB = 229;   // 房子站的地面、路的下緣
  // 天空：一階一階的顏色，交界用交錯的點；雪山、松林、丘陵三層，照天亮的程度換色（分 24 階，換階才重畫）
  let BG = null, bgK = '';
  function backdrop(day){ const d = Math.round(day * 24) / 24, key = [d, LX, LY, LW, LH].join(); if (key === bgK) return; bgK = key; BG = BG || document.createElement('canvas'); BG.width = LW; BG.height = LH; const b = BG.getContext('2d'); b.translate(-LX, -LY);
    const px = (x, y, w, h, col) => { b.fillStyle = col; b.fillRect(x, y, w, h); }, C = [['#0e1230', '#2a2c5e', '#5aa6e0'], ['#141a3e', '#4a3a72', '#74b8ea'], ['#1c2450', '#8a5080', '#92cbf2'], ['#26305e', '#d0787a', '#b2def6'], ['#303c6c', '#f0a070', '#d2ecf4'], ['#3a4878', '#ffd08a', '#f0f4e0']].map(a => tri(a[0], a[1], a[2], d)), H = 190, st = H / C.length;
    px(LX, LY, LW, -LY + 1, C[0]); C.forEach((col, i) => { px(LX, Math.round(i * st), LW, Math.ceil(st) + 1, col); if (i) for (let q = 0; q < 6; q++) { const y = Math.round(i * st) - 3 + q; for (let x = LX + ((q * 2) % 4); x < LX + LW; x += q === 0 || q === 5 ? 4 : 2) px(x + (q % 2), y, 1, 1, q < 3 ? col : C[i - 1]); } });
    px(LX, H, LW, 60, C[5]);
    // 雪山
    const PK = [[-60, 40], [-14, 58], [30, 44], [66, 64], [104, 46], [150, 60], [196, 44], [242, 56], [290, 42], [330, 58], [-108, 56], [-154, 44], [-196, 58]], ma = tri('#232c58', '#7a5a88', '#8fb4d8', d), mb = tri('#1b234a', '#5e4878', '#78a0c8', d), sn = tri('#4a588c', '#f4c0b0', '#ffffff', d), sn2 = tri('#3c4a7c', '#d49aa8', '#dcecf8', d);
    for (let x = LX; x < LX + LW; x++) { let top = 0, pk = null; PK.forEach(p => { const h = p[1] - Math.abs(x - p[0]) * 1.05 + Math.round(rnd(Math.floor(x / 2), 3) * 2); if (h > top) { top = h; pk = p; } }); if (!pk) continue; const lit = x < pk[0], y = Math.round(192 - top), cap = Math.round(top - (pk[1] - 17) + (rnd(Math.floor(x / 3), 5) * 5 - 2)); px(x, y, 1, top, lit ? ma : mb); if (cap > 0) px(x, y, 1, Math.min(cap, 14), lit ? sn : sn2); }
    // 松林
    const fa = tri('#16213c', '#44406a', '#5f9a7c', d), fb = tri('#121a32', '#38345c', '#4c8468', d); px(LX, 186, LW, 20, fb);
    for (let i = Math.floor((LX - 10) / 6); i < (LX + LW + 10) / 6; i++) { const x = i * 6 + Math.round(rnd(i, 8) * 3), h = 12 + Math.round(rnd(i, 9) * 9), y = 190 - h; for (let r = 0; r < h; r++) { const w = 1 + Math.floor((r % 5) * .8 + r * .16); px(x - w, y + r, w, 1, fa); px(x, y + r, w, 1, fb); } }
    // 丘陵、草地、路
    const ha = tri('#1c2e34', '#4e5a50', '#8ec46a', d), hb = tri('#182830', '#444e4a', '#7cb45c', d); for (let x = LX; x < LX + LW; x++) { const y = Math.round(195 + Math.sin(x / 17) * 3 + Math.sin(x / 41 + 1) * 4); px(x, y, 1, 40, hb); px(x, y, 1, 3, ha); }
    const ga = tri('#1e3a34', '#51683e', '#6cb84e', d), gb = tri('#183028', '#435a38', '#58a242', d), gl = tri('#27473c', '#6a7e46', '#8ed062', d); px(LX, 206, LW, GY - 206, ga); for (let x = LX; x < LX + LW; x++) if (rnd(x, 2) > .55) px(x, 206 - (rnd(x, 4) > .6 ? 2 : 1), 1, 2, ga);
    const ra = tri('#4a4660', '#9a7a6a', '#e4c48e', d), rb = tri('#3e3a54', '#846656', '#d0aa74', d), rl = tri('#575270', '#b49080', '#f2dcae', d); px(LX, GY, LW, RB - GY, ra); px(LX, GY, LW, 2, rl); px(LX, RB - 2, LW, 2, rb);
    for (let i = 0; i < LW / 4; i++) { const x = LX + Math.floor(rnd(i, 11) * LW), y = GY + 3 + Math.floor(rnd(i, 12) * (RB - GY - 7)); px(x, y, 2 + (i % 2), 1, i % 3 ? rb : rl); }
    px(LX, RB, LW, LY + LH - RB, ga); px(LX, RB, LW, 1, OL); px(LX, RB + 1, LW, 2, gl);
    for (let i = 0; i < LW * 1.2; i++) { const x = LX + Math.floor(rnd(i, 21) * LW), y = RB + 6 + Math.floor(rnd(i, 22) * (LY + LH - RB - 6)); px(x, y, 1, 2, i % 3 ? gb : gl); px(x + 2, y + 1, 1, 1, i % 3 ? gb : gl); } }
  // 房子：晚上整棟暗下來，只有窗戶是亮的（從圖上找暖黃色那幾格）；同一個暗度畫一次就存著
  const FC = new Map();
  function house(nm, dark, lit){ try { const F = BFRONT[nm], im = BFIMG[nm]; if (!F || !im || !im.complete || !im.naturalWidth) return null; const lv = Math.round(dark * 12) / 12, key = nm + lv + lit; let o = FC.get(key); if (o) return o;
    o = document.createElement('canvas'); o.width = F[0]; o.height = F[1]; const q = o.getContext('2d'); q.drawImage(im, 0, 0, F[0], F[1]); if (lv > 0) { const D = q.getImageData(0, 0, F[0], F[1]), P = D.data; for (let i = 0; i < P.length; i += 4) { if (!P[i + 3]) continue; const r = P[i], G = P[i + 1], b = P[i + 2], win = r > 200 && G > 140 && b < 130 && r - b > 95 || b > 180 && b - r > 40; if (win && lit) { P[i] = 255; P[i + 1] = r > b ? Math.min(255, G + 24) : 206; P[i + 2] = r > b ? 110 : 112; continue; } P[i] = r + (26 - r) * lv; P[i + 1] = G + (28 - G) * lv; P[i + 2] = b + (66 - b) * lv; } q.putImageData(D, 0, 0); }
    FC.set(key, o); return o; } catch (e) { return null; } }
  // 載好了就從地上彈出來：先壓扁再彈高，腳邊噴一圈灰
  const popAt = {};
  function putHouse(nm, x, now, dark, lit, wait){ const o = house(nm, dark, lit); if (!o) return null; if (popAt[nm] == null) popAt[nm] = now + wait; const t = now - popAt[nm]; if (t < 0) return o; const k = calm ? 1 : sg(t, 0, 420), h = Math.max(2, Math.round(o.height * (k < 1 ? back(k) : 1))), w = Math.round(o.width * (k < 1 ? 1 + (1 - k) * .25 : 1)); g.drawImage(o, Math.round(x + (o.width - w) / 2), GY - h, w, h);
    if (t < 620 && !calm) for (const ed of [2, 0]) for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, q = sg(t, 60, 620), r = Math.round((4 - q * 4) * (1 - (i % 4) * .12)); if (r > 0) disc(x + (s < 0 ? 0 : o.width) + s * (q * (6 + (i % 4) * 5)), GY - 2 - q * (2 + (i % 4) * 2), r + ed, ed ? OL : '#fff4e0'); }   // 先描全部的框再填色，連成一朵
    return o; }
  // 人：遊戲裡真的走路動作（kenCanvas），原大小
  const boss = () => { try { return bossP(); } catch (e) { return typeof ME_LOOK !== 'undefined' ? ME_LOOK : null; } }, me = () => S.needPick ? null : H();   // bossP：先套上你捏的樣子
  const away = h => !!h && (['dead', 'retired', 'left', 'dying', 'gone', 'bed'].includes(h.act) || h.bedDays > 0 || h.goneDays > 0 || !!h.jailed || !!h.dlv || !!h.hw);   // 他瀕死、過世、離開、住院、被關：不演團圓，只有你在門口等
  function man(who, x, y, kind, f, o = {}){ try { const k = kenCanvas(who, kind, f, o.expr || 'happy'), X = Math.round(x), Y = Math.round(y), u = o.up || 0; g.fillStyle = 'rgba(30,20,40,.28)'; g.fillRect(X - 6 + (u > 3 ? 1 : 0), Y - 1, 12 - (u > 3 ? 2 : 0), 2); g.save(); if (o.left) { g.translate(X * 2, 0); g.scale(-1, 1); } g.drawImage(k, X - 24, Y - u - KEN_FOOT, KEN_W, KEN_H); g.restore();
    if (o.arm) { const s = o.left ? -1 : 1, sk = '#f0c090', a = Math.round(o.arm), yy = Y - u - 8 - a; let c0 = sk; try { c0 = typeof flSkin === 'function' ? flSkin(who) : sk; } catch (e) {} R(X + s * 8 - 3, yy - 1, 7, 6, OL); R(X + s * 8 - 2, yy - 2, 5, 8, OL); R(X + s * 8 - 1, yy, 3, 4, c0); } } catch (e) {} }
  const spr = (M, C, x, y) => M.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') R(x + i, y + j, 1, 1, C[ch]); }));
  const fat = (M, C, x, y) => { M.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { R(x + i - 1, y + j, 3, 1, OL); R(x + i, y + j - 1, 1, 3, OL); } })); spr(M, C, x, y); };   // 圖裡的框是一格，外面再描一格＝兩格粗
  // 屋頂的貓：晚上縮成一團睡覺，天亮了伸懶腰、坐起來搖尾巴
  const CC = { O:OL, a:'#f0a050', b:'#d07a38', w:'#fff4e0', k:'#3f2631' };
  function cat(x, y, day, now){ if (day < .62) { fat(['...OOOOOO....', '..OaabaabO.O.', '.OabaabaaaOaO', 'OaaabaabaaaaO', 'OOOOOOOOOOOO.'], CC, x, y - 5 - (Math.sin(now / 700) > .2 ? 1 : 0)); R(x, y - 1, 12, 1, OL); if (!calm) for (let i = 0; i < 2; i++) { const q = ((now / 1900 + i * .5) % 1); if (q < .85) spr(['zzz', '.z.', 'zzz'], { z:'#dfe6ff' }, x + 12 + q * 6, y - 9 - q * 12); } return; }
    const tl = Math.sin(now / 260) > 0; fat(tl ? ['..OO', '.OaO', 'OaO.', 'OO..'] : ['.OO.', '.OaO', '.OaO', 'OOO.'], CC, x + 7, y - 5); fat(['O.O......', 'OaOaO....', 'OaaaaO...', 'OkakaO...', 'OawaaO...', '.OaabaO..', '.OaaabaO.', '.OwaaabO.', '.OwaaaaO.', '.OOOOOOO.'], CC, x, y - 10); }
  // 路燈：天亮就熄
  function lamp(x, y, on, now){ R(x - 3, y - 32, 6, 32, OL); R(x - 5, y - 4, 10, 4, OL); R(x - 6, y - 44, 12, 14, OL); R(x - 4, y - 46, 8, 3, OL); R(x - 1, y - 31, 1, 30, '#7a6a8a'); R(x, y - 31, 1, 30, '#54486a'); R(x - 3, y - 41, 6, 8, on > .05 ? '#ffe08a' : '#a8c0d4'); if (on > .05) R(x - 1, y - 40, 2, 5, '#fffbe0'); R(x - 3, y - 41, 6, 1, OL); }
  function glow(x, y, r, a){ if (a <= 0) return; [[1, .22], [.72, .26], [.44, .34]].forEach(([k, q]) => { g.globalAlpha = a * q; disc(x, y, Math.round(r * k), '#ffc868'); }); g.globalAlpha = 1; }
  // 一格出錯也不能卡在這頁：照樣排下一格、照樣能點；一秒最多 30 格（跟遊戲一樣），慢手機才不會搶載入的時間
  let lastF = -99, bad = 0; const loop = now => { if (gone) return; requestAnimationFrame(loop); if (now - lastF < 30 || !innerWidth || !innerHeight) return; lastF = now;
    try { draw(now); } catch (e) { if (!bad++) console.error(e); if (progress(now) >= 1) cv.dataset.ready = '1'; } };
  function draw(now){
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H0 = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H0 * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H0 * dpr); }
    const tgt = progress(now); shown += (tgt - shown) * .15; if (tgt >= 1 && shown > .985) shown = 1;
    const ready = tgt >= 1 && shown >= 1, sc = Math.min(W / 393, H0 / 852), ox = (W - 393 * sc) / 2, oy = (H0 - 852 * sc) / 2;
    if (booted() && !walk0) walk0 = now;
    const wt = walk0 ? now - walk0 : -1, wk = wt < 0 ? 0 : clamp(wt / 2600, 0, 1), day = clamp(Math.min(shown, ready ? 1 : .9) * .7 + wk * .3, 0, 1), T = now - T0;
    if (ready && !readyAt) readyAt = now; const rt = readyAt ? now - readyAt : -1, night = clamp(1 - day * 1.5, 0, 1);
    LX = Math.floor(-ox / sc / 3) - 1; LY = Math.floor(-oy / sc / 3) - 1; const lw = Math.ceil(W / sc / 3) + 3, lh = Math.ceil(H0 / sc / 3) + 3; if (lw !== LW || lh !== LH) { LW = lo.width = lw; LH = lo.height = lh; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; backdrop(day);
    g.save(); g.beginPath(); g.drawImage(BG, 0, 0); g.translate(-LX, -LY);
    // 星星一閃一閃、一顆流星、月亮慢慢淡掉
    if (day < .6) { const a = clamp(1 - day * 1.8, 0, 1); g.globalAlpha = a; for (let k = 0; k < 46; k++) { const x = LX + Math.floor(rnd(k, 31) * LW), y = LY + Math.floor(rnd(k, 32) * (142 - LY)), tw = Math.sin(now / 420 + k * 2.4); R(x, y, 1, 1, tw > .4 ? '#ffffff' : '#a8b4e4'); if (k % 7 === 0 && tw > .5) { R(x - 1, y, 3, 1, '#fff6c8'); R(x, y - 1, 1, 3, '#fff6c8'); } }
      const q = (T % 5200) / 700; if (q < 1 && T > 600 && !calm) for (let i = 0; i < 9; i++) { g.globalAlpha = a * (1 - i / 9) * Math.sin(q * 3.14); R(18 + q * 62 - i * 2, 22 + q * 26 - i * .85, 2, 1, '#fff6c8'); } g.globalAlpha = 1; }
    { const my = 28 + io(clamp(day * 1.6, 0, 1)) * 34, a = clamp(1.3 - day * 2.6, 0, 1); if (a > 0) { g.globalAlpha = a * .25; disc(65, my, 17, '#c8d4ff'); g.globalAlpha = a; disc(65, my, 11, OL); disc(65, my, 9, '#fff2c0'); disc(67, my + 1, 7, '#fff8dc'); R(60, my - 3, 3, 2, '#e8d69a'); R(66, my + 3, 3, 2, '#e8d69a'); R(68, my - 4, 2, 2, '#e8d69a'); g.globalAlpha = 1; } }
    // 太陽從山後面升上來，八道光芒一長一短
    if (day > .3) { const k = sg(day, .3, 1), e = 1 - Math.pow(1 - k, 2), x = 106, y = 194 - e * 78, on = Math.floor(now / 380) % 2; g.save(); g.beginPath(); g.rect(LX, LY, LW, 189 - LY); g.clip(); g.globalAlpha = .16 + .1 * e; disc(x, y, 30, '#fff0a0'); disc(x, y, 23, '#fff0a0'); g.globalAlpha = 1; for (const c0 of [OL, mix('#ffc070', '#fff6c8', e)]) for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4 + (calm ? 0 : now / 9000), l = (a + (calm ? 0 : on)) % 2 ? 6 : 4; for (let r = 14; r < 14 + l; r++) { const o = c0 === OL ? 3 : 1; R(x + Math.cos(an) * r - o, y + Math.sin(an) * r - o, o * 2, o * 2, c0); } }
      disc(x, y, 11, OL); disc(x, y, 9, mix('#ff9a50', '#ffd84a', e)); disc(x - 1, y - 2, 6, mix('#ffc890', '#fff2a0', e)); if (day > .85) { const bl = now % 2600 < 130; R(x - 4, y - (bl ? 0 : 1), 2, bl ? 1 : 3, OL); R(x + 2, y - (bl ? 0 : 1), 2, bl ? 1 : 3, OL); R(x - 1, y + 3, 2, 1, OL); R(x - 2, y + 2, 1, 1, OL); R(x + 1, y + 2, 1, 1, OL); R(x - 7, y + 2, 2, 1, '#ff9a6a'); R(x + 5, y + 2, 2, 1, '#ff9a6a'); } g.restore();
      // 山擋在太陽前面：把山以下那一塊再蓋回來
      { g.save(); g.beginPath(); for (const p of [[-60, 40], [-14, 58], [30, 44], [66, 64], [104, 46], [150, 60], [196, 44]]) { g.moveTo(p[0] - p[1], 193); g.lineTo(p[0], 193 - p[1]); g.lineTo(p[0] + p[1], 193); } g.clip(); g.drawImage(BG, LX, LY); g.restore(); } }
    // 雲：慢慢飄
    { const c1 = tri('#2c3564', '#c88a94', '#ffffff', day), c2 = tri('#232b56', '#a87088', '#dcecf8', day); [[8, 104, 1, .9], [84, 132, .8, 1.4], [52, 58, .7, .6], [140, 88, 1.1, 1.1]].forEach(([x0, y, s, v], i) => { const span = LW + 60, x = LX - 30 + (((x0 - LX + 30 + (calm ? 0 : now / 1000 * v * 2)) % span) + span) % span; [[-11, 2, 6], [-3, -2, 8], [7, 0, 7], [14, 3, 4]].forEach(([a, b, r]) => disc(x + a * s, y + b, Math.round(r * s), c2)); [[-11, 1, 5], [-3, -3, 7], [7, -1, 6], [14, 2, 3]].forEach(([a, b, r]) => disc(x + a * s, y + b, Math.round(r * s), c1)); }); }
    // 天亮了，一群鳥飛過去
    if (day > .6 && !calm) { const q = ((now - T0) % 9000) / 9000 * 1.6; for (let i = 0; i < 5; i++) { const x = LX - 20 + q * (LW + 60) - Math.abs(i - 2) * 8 + (i < 2 ? -3 : 0), y = 112 - q * 30 + (i - 2) * 6, up = Math.floor(now / 140 + i) % 2; spr(up ? ['O...O', '.O.O.', '..O..'] : ['..O..', '.O.O.', 'O...O'], { O:tri('#1a2040', '#4a3a5a', '#4a5a7a', day) }, x, y); } }
    // 房子一棟一棟彈出來
    const dark = clamp(.62 * (1 - day * 1.35), 0, .62); let st = 1; try { st = Math.max(1, Math.min(4, (typeof ofStage === 'function' ? ofStage() : stageOf()) || 1)); } catch (e) {}
    putHouse('house', -18, now, dark, 1, 0); const OX = st > 2 ? 42 : 57 /* 三、四級比較寬，往左挪才不會被手機切掉 */, OF = booted() ? putHouse('office_' + st, OX, now, dark, 1, 0) : null /* 等讀到存檔、知道幾級才彈出來，不先彈一間小的 */, door = OX + (OF ? OF.width : 65) / 2 - 4, sh = popAt['office_' + st] != null && now - popAt['office_' + st] > 420;
    const lx = 35; lamp(lx, GY + 3, night, now); glow(lx, GY - 34, 15 + (Math.sin(now / 300) > .6 ? 1 : 0), night); if (night > 0) { g.globalAlpha = night * .22; g.fillStyle = '#ffd890'; g.beginPath(); g.ellipse(lx, GY + 5, 24, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (OF && sh) { const top = GY - OF.height, W2 = OF.width; try { if (typeof f5Sign === 'function') { const q = f5Sign(typeof ofStage === 'function' ? ofStage() : stageOf()), sy = top + ({ 1:33, 2:36, 3:46, 4:50 })[st]; g.drawImage(q, Math.round(OX + W2 / 2 - q.width / 2), sy - q.height); if (dark > 0) { g.globalAlpha = dark * .8; g.fillStyle = '#1a1c42'; g.fillRect(Math.round(OX + W2 / 2 - q.width / 2) + 2, sy - q.height + 2, q.width - 4, q.height - 4); g.globalAlpha = 1; } } } catch (e) {}
      if (!calm) for (let i = 0; i < 4; i++) { const q = ((now / 2600 + i / 4) % 1), r = Math.round(1 + q * 3); g.globalAlpha = (1 - q) * .8; disc(OX + 15 + q * 7 + Math.sin(now / 500 + i) * 1.5, top - 1 - q * 20, r, tri('#5a6090', '#d8b0a8', '#ffffff', day)); } g.globalAlpha = 1;   // 煙囪冒煙
      if (st === 1) cat(OX + 38, top + 8, day, now); }
    // 你在門口等：看到他來揮手；新遊戲還沒選勇者，走過來的是你
    const h0 = wt >= 0 ? me() : null, gone0 = away(h0), hero0 = gone0 ? null : h0, B = wt >= 0 ? boss() : null, end = hero0 ? door - 9 : door, hop = (t, a, h) => { const q = t - a; return calm || q < 0 ? 0 : Math.max(0, Math.sin((q % 460) / 460 * Math.PI)) * h; }, FT = GY + 9;
    if (hero0 && B) { const ap = sg(wt, 420, 770), see = wt > 1200, met = wt > 2600; if (ap > 0) { g.globalAlpha = ap; man(B, door + 9, FT, 'idle', 0, { left:true, up:met && wt < 4500 ? hop(wt, 2600, 5) : 0, arm:met ? (wt < 4500 ? 5 : 0) : see ? (Math.floor(now / 170) % 2 ? 5 : 2) : 0, expr:see ? 'happy' : 'normal' }); g.globalAlpha = 1; } }
    if (gone0 && B) { const ap = sg(wt, 350, 750); if (ap > 0) { g.globalAlpha = ap; man(B, door, FT, 'idle', 0, { left:Math.floor(wt / 2200) % 2 === 0, expr:'normal' }); g.globalAlpha = 1; } }
    if (wt >= 0 && !gone0) { const who = hero0 || B, x = -16 + (end + 16) * wk; if (who) { if (wk < 1 && !calm) for (let i = 0; i < 3; i++) { const q = ((wt / 380 + i / 3) % 1); g.globalAlpha = 1 - q; R(x - 7 - q * 7, FT - 2 - q * 4, 2, 2, '#fff0d0'); } g.globalAlpha = 1;
      const mt = wt - 2600; man(who, x, FT, wk < 1 ? 'walk' : 'idle', wk < 1 ? Math.floor(wt / 130) % 4 : 0, { up:mt > 0 && mt < 1900 ? hop(mt, 230, 6) : 0, arm:mt > 0 && mt < 1900 ? 5 : 0 });
      // 碰面：小愛心和星星往上飄
      if (mt > 0 && mt < 2400 && !calm) for (let i = 0; i < 6; i++) { const q = sg(mt, i * 130, i * 130 + 1100); if (q <= 0 || q >= 1) continue; const X = end + 9 + (i - 2.5) * 6 + Math.sin(q * 6 + i) * 2, Y = FT - 26 - q * 22; i % 2 ? fat(['.O.O.', 'OrOrO', 'OrrrO', '.OrO.', '..O..'], { O:OL, r:'#ff6a88' }, X - 2, Y) : fat(['..O..', '.OyO.', 'OyyyO', '.OyO.', '..O..'], { O:OL, y:'#ffe14d' }, X - 2, Y); }
      if (mt > 2400 && typeof drawEmo === 'function') { try { drawEmo(g, '開心', x, FT - 20, mt - 2400, 1); } catch (e) {} } } }
    // 路前面：木籬笆、會彎的草和花；晚上螢火蟲、白天蝴蝶
    { const fy = RB + 11, fc = tri('#4a4060', '#94685a', '#d29a5c', day), fl = tri('#5c5274', '#b07e68', '#ecc084', day), F0 = Math.floor(LX / 12) * 12, gap = x => x > 40 && x < 95;   // 門口那段留空給人走
      for (let x = F0; x < LX + LW; x += 12) if (!gap(x) && !gap(x + 12)) { R(x, fy - 6, 12, 7, OL); } for (let x = F0; x < LX + LW; x += 12) if (!gap(x)) { R(x - 2, fy - 11, 8, 16, OL); R(x - 1, fy - 12, 6, 1, OL); }
      for (let x = F0; x < LX + LW; x += 12) if (!gap(x)) { if (!gap(x + 12)) { R(x + 4, fy - 4, 8, 1, fl); R(x + 4, fy - 3, 8, 2, fc); } R(x, fy - 10, 4, 13, fc); R(x, fy - 10, 1, 13, fl); }
      const gd = tri('#142a26', '#364a30', '#3f8a34', day), FLW = ['#ffffff', '#ffd84a', '#ff9ab0', '#a8d8ff']; for (let i = 0; i < 26; i++) { const x = LX + 3 + i * (LW - 6) / 26 + rnd(i, 41) * 4, y = RB + 17 + Math.floor(rnd(i, 42) * 5) + (i % 4 === 0 ? 34 : 0), s = calm ? 0 : Math.round(Math.sin(now / 700 + x / 14)); R(x, y - 3, 1, 3, gd); R(x + s, y - 5, 1, 2, gd); R(x - 2, y - 2, 1, 2, gd); R(x + 2, y - 2, 1, 2, gd); if (i % 3 === 0) { const c0 = mix('#4a5080', FLW[i % 4], clamp(day * 1.3, 0, 1)); R(x + s - 1, y - 7, 3, 1, c0); R(x + s, y - 8, 1, 3, c0); R(x + s, y - 7, 1, 1, '#f0a030'); } }
      if (night > 0) for (let i = 0; i < 9; i++) { const x = LX + (i + .5) * LW / 9 + Math.sin(now / 1300 + i * 2) * 8, y = RB - 14 + Math.cos(now / 1000 + i * 1.7) * 11 + (i % 3) * 9, a = night * clamp(Math.sin(now / 520 + i * 1.3) + .4, 0, 1); g.globalAlpha = a * .3; disc(x, y, 3, '#d8ff8a'); g.globalAlpha = a; R(x, y, 1, 1, '#f8ffd0'); } g.globalAlpha = 1;
      if (day > .75 && !calm) for (let i = 0; i < 3; i++) { const x = 20 + i * 44 + Math.sin(now / 1100 + i * 2) * 15, y = RB + 22 + Math.sin(now / 760 + i * 3) * 8 + (i % 2) * 22, op = Math.floor(now / 120 + i) % 2, c0 = ['#ffffff', '#ffe14d', '#ffb0c8'][i]; if (op) { R(x - 3, y - 2, 3, 3, c0); R(x + 1, y - 2, 3, 3, c0); } else { R(x - 1, y - 3, 1, 4, c0); R(x + 1, y - 3, 1, 4, c0); } R(x, y - 2, 1, 3, OL); } }
    // 標題的木招牌：兩條繩子從上面吊下來，晃一晃停住
    const drop = calm ? 1 : back(sg(T, 250, 1050)), BY = Math.round(-46 + (62 + 46) * drop), sw = calm ? 0 : Math.sin(T / 420) * (T < 1050 ? 1.5 : 1.5 * Math.exp(-(T - 1050) / 1400) + .5), BX = Math.round(65.5 - 53 + sw);
    { const nl = night * .3, dk = (c0) => nl > 0 ? mix(c0, '#1a1c42', nl) : c0; [[BX + 14, 14], [BX + 90, 90]].forEach(([x, d]) => { for (let y = LY; y < BY; y += 1) { const X = x - Math.round(sw * (1 - (y - LY) / (BY - LY))); R(X - 2, y, 6, 1, OL); } for (let y = LY; y < BY; y += 1) { const X = x - Math.round(sw * (1 - (y - LY) / (BY - LY))); R(X, y, 2, 1, dk((y - BY) % 4 ? '#d8a860' : '#a87038')); } });
      R(BX - 2, BY + 2, 110, 28, OL); R(BX, BY, 106, 32, OL); R(BX, BY + 2, 106, 28, dk('#a86a38')); R(BX, BY + 2, 106, 2, dk('#d89a58')); R(BX + 4, BY + 6, 98, 20, OL); R(BX + 5, BY + 7, 96, 18, dk('#6a3e28')); [7, 13, 19].forEach((y, i) => { R(BX + 5, BY + y, 96, 1, dk('#7c4c30')); R(BX + 12 + i * 23, BY + y + 3, 13, 1, dk('#5a3222')); }); R(BX, BY + 28, 106, 2, dk('#7a4826')); [[2, 4], [102, 4], [2, 26], [102, 26]].forEach(([x, y]) => { R(BX + x, BY + y, 2, 2, dk('#f7d468')); });
      // 上面掛一面小盾牌
      fat(['.OOOOOOOOO.', 'OOyyyyyyyOO', 'OybbbbbbbyO', 'OybbwwwbbyO', 'OybwwwwwbyO', 'OybbwwwbbyO', 'OyybbwbbyyO', '.OyybbbyyO.', '..OyyyyyO..', '...OOOOO...'], { O:OL, y:dk('#f7c94a'), b:dk('#4a90d8'), w:dk('#ffffff') }, BX + 47, BY - 7); }
    // 十枚金幣：從上面掉下來落進格子，彈一下、閃一下
    { const n = Math.floor(shown * 10 + 1e-6), sx = 65.5 - 50, y = 246; R(sx - 5, y - 4, 109, 19, OL); R(sx - 3, y - 2, 105, 15, tri('#4a3a4e', '#8a5a40', '#b87a48', day)); R(sx - 3, y - 2, 105, 1, tri('#66546a', '#b07a58', '#e0a468', day)); for (let k = 0; k < 10; k++) { const x = sx + k * 10; R(x, y, 9, 11, '#3a2434'); R(x, y, 9, 1, OL); if (k < n && coinAt[k] == null) coinAt[k] = now; }
      for (let k = 0; k < 10; k++) { if (coinAt[k] == null) continue; const t = now - coinAt[k], x = Math.round(sx + k * 10 - 1.5), f = sg(t, 0, 260), b = t > 260 ? Math.max(0, Math.sin(sg(t, 260, 470) * Math.PI)) * 4 : 0, wv = ready && !calm ? Math.max(0, Math.sin((rt - k * 70) / 1500 * Math.PI * 2 - 0) - .86) * 26 : 0; g.globalAlpha = calm ? 1 : clamp(f * 3, 0, 1); g.drawImage(COIN, x, Math.round(y - .5 - (calm ? 0 : (1 - f * f) * 26 + b + wv))); g.globalAlpha = 1; if (t > 260 && t < 620) { const q = sg(t, 260, 620); for (let i = 0; i < 4; i++) { const an = i * 1.57 + .8; R(x + 6 + Math.cos(an) * (6 + q * 6), y + 5 + Math.sin(an) * (6 + q * 6), q < .6 ? 2 : 1, q < .6 ? 2 : 1, '#fff3a0'); } } } }
    // 全部載好：灑一把花瓣
    if (rt >= 0 && !calm) for (let i = 0; i < 26; i++) { const t = rt - i * 45, q = t / 3600; if (t < 0 || q > 1) continue; const x = LX + rnd(i, 51) * LW + Math.sin(t / 400 + i) * 6, y = LY + q * (LH + 10); g.globalAlpha = q > .8 ? (1 - q) * 5 : 1; const f = Math.floor(t / 160 + i) % 2; R(x, y, f ? 3 : 2, f ? 2 : 3, ['#ffb0c8', '#ffffff', '#ffe08a'][i % 3]); } g.globalAlpha = 1;
    g.restore();
    // 放大到螢幕上，再把字疊上去
    c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy); c.imageSmoothingEnabled = false; c.drawImage(lo, LX * 3, LY * 3, LW * 3, LH * 3);
    // 標題：一個字一個字跳出來；載好後一道光從左掃到右
    if (font || T > 1500) { const TX = ['勇', '者', '經', '紀', '人']; TX.forEach((ch, i) => { const t = T - 1000 - i * 110, k = calm ? 1 : back(sg(t, 0, 300)); if (k <= 0) return; const x = (BX + 53) * 3 + (i - 2) * 54, y = (BY + 16) * 3 + 18 - (calm ? 0 : Math.max(0, Math.sin(sg(t, 300, 560) * Math.PI)) * 9); c.save(); c.translate(x, y - 18); c.scale(k, k); otext(ch, 0, 18, 48, '#f7c94a');
        c.beginPath(); c.rect(-30, -28, 60, 24); c.clip(); c.fillStyle = '#ffe88a'; c.fillText(ch, 0, 18); c.restore();
        const s = ((T - 2600) % 4200) / 900; if (T > 2600 && s < 1 && !calm) { const X = -170 + s * 340 - (i - 2) * 54; if (X > -46 && X < 46) { c.save(); c.translate(x, y - 18); c.beginPath(); c.moveTo(X, -30); c.lineTo(X + 16, -30); c.lineTo(X + 2, 30); c.lineTo(X - 14, 30); c.clip(); c.textAlign = 'center'; c.font = '48px Cubic11, sans-serif'; c.fillStyle = '#ffffff'; c.fillText(ch, 0, 18); c.restore(); } } }); }
    if (ready) { const b = calm ? 0 : Math.abs(Math.sin(rt / 420)) * 4, y = 816 - b, k = calm ? 1 : back(sg(rt, 0, 320)); c.save(); c.translate(196.5, y - 9); c.scale(k, k); c.fillStyle = OL; c.fillRect(-93, -21, 186, 42); c.fillRect(-90, -24, 180, 48); c.fillStyle = '#ffec96'; c.fillRect(-87, -18, 174, 36); c.fillStyle = '#fff8d0'; c.fillRect(-87, -18, 174, 6); c.fillStyle = '#e0a83a'; c.fillRect(-87, 12, 174, 6); c.font = '22px Cubic11, sans-serif'; c.textAlign = 'center'; c.fillStyle = OL; c.fillText('點一下開始', 0, 8); c.restore(); }
    else otext(`準備中…${Math.round(shown * 100)}%`, 196.5, 814, 18, '#fff6e0');
    cv.dataset.ready = ready ? '1' : '';
  }
  // 點一下：手放開才收（淡出那半秒還是蓋著接住點擊，不會按到底下的按鈕）
  function close(){ if (gone || endAt) return; endAt = performance.now(); cv.style.opacity = '0';
    setTimeout(() => { gone = true; cv.remove(); }, 520); }
  cv.addEventListener('pointerup', e => { e.preventDefault(); if (cv.dataset.ready) close(); });
  cv.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
  addEventListener('keydown', e => { if (!gone && cv.dataset.ready && (e.key === 'Enter' || e.key === ' ')) close(); });
  requestAnimationFrame(loop);
})();
