// §F3-洞-景、§故-2-3-景　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · stagebg.js：整頁演出的背景，跟大畫面同一套（草原坑洞 dunplay.js、故事線 storyplay.js 共用）
//   一、天空、雲、雪山、松林、丘陵＝大畫面那一片（scene.js），風車會轉、草會搖
//   二、村子街上：石板路、草坡、路燈、柵欄、煙囪的煙，跟大畫面的大街同一種顏色
//   三、光：一格一格混過去，不再一圈一圈；洞裡的光照進來有灰塵在飄
//   四、鐵匠鋪、洞穴多畫的東西。近的東西外框 2 格 #3f2631，遠景不描邊；不會動的只畫一次存起來
'use strict';
const SBG = (() => {
const OL = '#3f2631', cvs = {}, cl = (v, a, b) => Math.max(a, Math.min(b, v));
// 演出用白天的天色：早上、下午、傍晚照現在的時間，晚上才看到的一律當傍晚（演的是白天的事）
const hour = () => { const h = sceHr(); return h < 7.5 || h >= 23 ? 9 : Math.min(h, 17.8); };
// 借用大畫面的鏡頭畫遠景，畫完還回去
function withCam(x, f){ const a = cam.x, b = cam.y, z = cam.z; cam.x = x; cam.y = 1e4; cam.z = 1; try { return f(); } finally { cam.x = a; cam.y = b; cam.z = z; } }
// 天空和遠景。hy＝地平線；hr＝幾點（不給就照現在）；mill＝山坡上要不要風車
function back(g, x0, x1, hy, now, o = {}){ const L = Math.floor(x0 / 16) * 16 - 16, R = Math.ceil(x1 / 16) * 16 + 16, T0 = hy - 240, h = 262, cx = Math.round((x0 + x1) / 2), hr = o.hr != null ? o.hr : hour();
  g.fillStyle = sceSkyTile(hr).top; g.fillRect(L, -700, R - L, T0 + 701);
  const c = withCam(cx, () => sceBuf('stg', L, T0, R - L, h, now, [hy, cx, hr.toFixed(1), o.mill ? 1 : 0].join(), 90, q => { sceBack(q, L, R, hy, now, { hr });
    if (o.mill) for (let i = Math.floor((L - 40 - cx * .55) / 150), x; (x = i * 150 + o.mill + cx * .55) < R + 40; i++) if (x > L - 40) { const X = Math.round(x), Y = hy - 10 - Math.round(sceR(i, 3) * 6), M = sceMill(); akPut(q, M, X, Y + 8); sceSail(q, X, Y - 17, now + i * 700); } }));
  g.drawImage(c, L, T0); }
// 會搖的草和花：G＝草地顏色，y0～y1 一排一排越近越疏；no(x, y)＝這裡不要長
function lawn(g, id, x0, x1, y0, y1, now, G, no){ const L = Math.floor(x0 / 16) * 16 - 16, R = Math.ceil(x1 / 16) * 16 + 16, c = sceBuf(id, L, y0 - 8, R - L, y1 - y0 + 8, now, G, 130, q => { const o = SCG, cold = sceCold(), D1 = sceMix(G, '#1e3a14', .36), D2 = sceMix(G, '#1e3a14', .2), LT = sceMix(G, '#ffffff', .22); SCG = q;
    try { for (let r = 0, y = y0 + 4; y < y1; y += 6 + r * .75, r++) { const st = 13 + r * 1.5; for (let i = Math.floor(L / st), x; (x = i * st) < R; i++) { const a = sceR(i, r + 20), b = sceR(i, r + 50), X = Math.round(x + a * st * .8), Y = Math.round(y + b * 6), n = (i % 997 + 997) % 997 + r * 7, p = Math.sin(X / 47 + r * .8) + Math.sin(X / 19 + r * 1.7); if (p < -.6 || no && no(X, Y)) continue;
        if (a < .5) sceTuft(X, Y, n, now, D1, D2, b > .6); else if (a < .5 + .2 * Math.max(0, p)) { if (!cold) sceFlower(X, Y, n, now, D1); } else if (a > .86) { q.fillStyle = LT; q.fillRect(X, Y, 2, 1); q.fillRect(X + 3, Y - 1, 1, 1); } } } } finally { SCG = o; } }); g.drawImage(c, L, y0 - 8); }
function flies(g, cx, y, now){ if (sceCalm || sceCold() || !clearSky() || hour() > 17.5) return;   // 跟大畫面一樣：晴天、傍晚以前才有
  for (let i = 0; i < 3; i++) { const t = now / 1000 + i * 40, x = Math.round(cx + Math.sin(t * .31 + i * 2) * 55), Y = Math.round(y + i * 11 + Math.sin(t * 1.7 + i) * 7), f = Math.floor(now / 110 + i) % 3; g.fillStyle = ['#ffffff', '#ffd45e', '#ffa3c0'][i]; if (f) { g.fillRect(x - 2, Y - 1, 2, 2); g.fillRect(x + 1, Y - 1, 2, 2); g.fillRect(x - 2, Y + 1, 1, 1); g.fillRect(x + 2, Y + 1, 1, 1); } else { g.fillRect(x - 1, Y - 2, 1, 3); g.fillRect(x + 1, Y - 2, 1, 3); } g.fillStyle = OL; g.fillRect(x, Y - 1, 1, 3); } }
// ---------- 下雨（§F3-洞-景、§故-2-3-景）：跟大畫面同一種雨 ----------
const wet = () => S.weather === 'rain' || S.weather === 'storm';
// 路上的水窪、漣漪、濺起來的水花（畫在人後面）。Y＝路的中間；no(x)＝這裡沒有路
function puddles(g, x0, x1, Y, now, no){ if (!wet()) return; const t = sceCalm ? 300 : now, px = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), h); }; g.save();
  for (let c = Math.floor(x0 / 58) - 1; c <= x1 / 58; c++) { const w = 20 + Math.round(sceR(c, 40) * 14), x = Math.round(c * 58 + sceR(c, 41) * 20), y = Y + Math.round(sceR(c, 42) * 8) - 2; if (no && (no(x - 2) || no(x + w + 2))) continue;
    const q = (t + sceR(c, 43) * 900) % 900 / 900; g.globalAlpha = .75; px(x, y, w, 4, '#7c9cc4'); px(x + 3, y - 1, w - 6, 6, '#7c9cc4'); px(x + 4, y + 1, w * .4, 1, '#d8ecfb'); g.globalAlpha = .75 * (1 - q); px(x + w * .55 - q * 6, y + 1, 2 + q * 12, 1, '#eaf6ff'); }
  for (let c = Math.floor(x0 / 12); c <= x1 / 12; c++) { const T = t + sceR(c, 44) * 460, q = T % 460 / 460, r = Math.floor(T / 460) % 97, x = c * 12 + sceR(c, r + 45) * 12, y = Y - 9 + sceR(c, r + 150) * 22; if (q > .5 || no && no(x)) continue; g.globalAlpha = 1 - q; px(x - 2 - q * 4, y - q * 6, 2, 1, '#e6f2fb'); px(x + 1 + q * 4, y - q * 6, 2, 1, '#e6f2fb'); } g.restore(); }
// 整片變暗加雨絲（畫在人前面）。y0～y1＝看得到的範圍，y1 給地面就只下到地面；雨照地方固定，鏡頭移動時不會黏在畫面上
function rain(g, x0, x1, y0, y1, now){ if (!wet() || y1 <= y0) return; const st = S.weather === 'storm', PW = 170, H = 320, n = st ? 120 : 78, v = st ? .3 : .228, sl = st ? .3 : .1, t = sceCalm ? 0 : now; g.save(); g.fillStyle = st ? 'rgba(20,30,50,.3)' : 'rgba(40,60,90,.2)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 6, y1 - y0 + 2);
  g.beginPath(); g.rect(x0 - 2, y0 - 2, x1 - x0 + 6, y1 - y0 + 2); g.clip(); g.fillStyle = '#dcecfa'; g.globalAlpha = .6;
  for (let i = 0; i < n; i++) { const T = t * v / H + sceR(i, 50), q = T - Math.floor(T), a = sceR(i, 51 + Math.floor(T) % 50) * PW - q * H * sl; for (let j = Math.floor((y0 - q * H) / H); j * H + q * H < y1; j++) for (let k = Math.floor((x0 - a) / PW); k * PW + a < x1 + 2; k++) { const X = Math.round(k * PW + a), Y = Math.round(j * H + q * H); if (Y < y0 - 8) continue; g.fillRect(X, Y, 1, 4); g.fillRect(X - 1, Y + 4, 1, 3); } } g.restore(); }
// 雨從洞口掉進去：越深越少
function rainIn(g, x, w, y0, y1, now){ if (!wet()) return; const t = sceCalm ? 0 : now; g.save(); g.fillStyle = '#dcecfa'; for (let i = 0; i < 9; i++) { const T = t * .2 / (y1 - y0) + i / 9 + sceR(i, 60) * .08, q = T - Math.floor(T), X = Math.round(x + (sceR(i, 61 + Math.floor(T) % 40) - .5) * w), Y = Math.round(y0 + q * (y1 - y0)); g.globalAlpha = .55 * (1 - q); g.fillRect(X, Y, 1, 6); } g.restore(); }
// 兩個顏色之間用格子點混過去（往下 n 格）
function dith(g, x0, x1, y, n, c, up){ g.fillStyle = c; for (let j = 0; j < n; j++) for (let x = Math.floor(x0); x < x1; x++) if (BAYER[((y + j) & 3) * 4 + (x & 3)] < (up ? j + 1 : n - j) / (n + 1) * 16) g.fillRect(x, y + j, 1, 1); }

// ---------- 村子街上：草坡、石板路、路前的草地 ----------
function streetCv(){ if (cvs.st) return cvs.st; const W = 192, c = sceCv(W, 320), g = c.getContext('2d'), Y = 60, r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y + Y, w, h); }, G = VC.g;
  r(0, -56, W, 44, G); r(0, -56, W, 1, sceMix(G, '#ffffff', .25)); dith(g, 0, W, Y - 55, 8, sceMix(G, '#ffffff', .1)); dith(g, 0, W, Y - 26, 12, VC.g2, 1); r(0, -14, W, 2, VC.gd);
  r(0, -12, W, 34, VC.st); r(0, -12, W, 1, sceMix(VC.st, '#ffffff', .35)); for (let j = 0; j < 7; j++) for (let x = -(j % 2) * 8; x < W; x += 16) { const y = -11 + j * 5, q = sceR(((x + 16) % W) / 8 + j * 31, 7); if (q > .72) r(x + 1, y, 14, 4, '#b3aca3'); else if (q < .2) r(x + 1, y, 14, 4, '#9d968f'); r(x + 1, y, 13, 1, '#bcb6ae'); r(x, y + 4, 15, 1, VC.st2); r(x + 15, y, 1, 4, VC.st2); if (q > .45 && q < .52) { r(x + 5, y + 1, 1, 2, '#857f79'); r(x + 6, y + 2, 2, 1, '#857f79'); } if (q > .9) r(x + 11, y + 3, 4, 1, VC.g2); }
  r(0, 21, W, 1, VC.dirt2); r(0, 22, W, 1, OL); r(0, 23, W, 237, G); dith(g, 0, W, Y + 23, 7, VC.gd); return cvs.st = c; }
function street(g, x0, x1, now, o = {}){ const cx = (x0 + x1) / 2; back(g, x0, x1, -62, now, o); const c = streetCv(); for (let x = Math.floor(x0 / 192) * 192; x < x1; x += 192) g.drawImage(c, x, -60); lawn(g, 'stgA', x0, x1, -48, -20, now, VC.g); lawn(g, 'stgB', x0, x1, 28, 200, now, VC.g); puddles(g, x0, x1, 9, now); return cx; }
// 煙囪的煙：一團一團往上飄、慢慢散開
function smoke(g, x, y, now, n = 5){ for (let i = 0; i < n; i++) { const q = (now / 3400 + i / n) % 1, r = Math.round(2 + q * 4), X = Math.round(x + Math.sin(q * 5 + i) * 2 + q * 7), Y = Math.round(y - q * 34); g.globalAlpha = .8 * (1 - q); g.fillStyle = '#b9bcc6'; sceDisc(g, X, Y, r); g.fillStyle = '#e6e8ee'; sceDisc(g, X - 1, Y - 1, Math.max(1, r - 2)); } g.globalAlpha = 1; }
// 路燈：原本那張放大看像一張臉，這裡重畫一盞（on＝傍晚點亮）
const lampA = on => akArt('stg_lp' + (on ? 1 : 0), 11, 40, r => { r(4, 0, 3, 1, '#8c96b0'); r(2, 1, 7, 2, '#5a6078'); r(2, 1, 7, 1, '#8c96b0'); r(1, 3, 9, 1, '#454a60'); r(2, 4, 7, 7, on ? '#ffd87a' : '#cfe6f4'); r(3, 4, 2, 6, on ? '#fff6c8' : '#ffffff'); r(8, 4, 1, 7, on ? '#e8a23a' : '#9cc0da'); r(1, 11, 9, 2, '#5a6078'); r(1, 11, 9, 1, '#8c96b0'); r(4, 13, 3, 24, '#5a6078'); r(4, 13, 1, 24, '#8c96b0'); r(3, 20, 5, 2, '#454a60'); r(2, 36, 7, 4, '#454a60'); r(2, 36, 7, 1, '#8c96b0'); });
const lampP = (g, x, y, on) => { akPut(g, lampA(on), x, y); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; cut(g, x, y - 34, 24, .4, '#ffb040'); g.restore(); } };
// 鐵匠鋪門口插著劍的木桶
const swords = () => akArt('stg_sw', 16, 25, r => { [[3, 1], [7, -1], [11, 2]].forEach(([x, y]) => { r(x, y + 1, 2, 2, '#f2c14e'); r(x, y + 3, 2, 3, '#8a5a3a'); r(x - 2, y + 6, 6, 2, '#f2c14e'); r(x, y + 8, 2, 8, '#c0cbdc'); r(x, y + 8, 1, 8, '#ebf3f6'); }); r(1, 12, 14, 13, '#a0683a'); r(1, 12, 2, 13, '#c98a4a'); r(13, 12, 2, 13, '#7a4c2c'); r(6, 12, 1, 13, '#7a4c2c'); r(10, 12, 1, 13, '#7a4c2c'); r(1, 14, 14, 2, '#8b9bb4'); r(1, 21, 14, 2, '#8b9bb4'); r(1, 14, 14, 1, '#c0cbdc'); });

// ---------- 光 ----------
// 一團光：中間亮、往外一格一格變淡（分很多階，階和階之間用格子點混），看不出一圈一圈
function glow(r, a, k = '#000'){ r = Math.max(2, Math.round(r / 2) * 2); const id = r + '|' + a.toFixed(2) + k; if (cvs[id]) return cvs[id]; const n = Object.keys(cvs); if (n.length > 140) n.filter(q => q.includes('|')).forEach(q => delete cvs[q]);
  const c = sceCv(r * 2, r * 2), g = c.getContext('2d'), D = g.createImageData(r * 2, r * 2), v = parseInt(k.length === 4 ? k.slice(1).replace(/./g, '$&$&') : k.slice(1), 16), N = 18; for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x - r + .5, y - r + .5) / r; if (d >= 1) continue; const s = (1 - d * d) ** 2 * N, l = Math.floor(s + BAYER[(y & 3) * 4 + (x & 3)] / 16), i = (y * r * 2 + x) * 4; D.data[i] = v >> 16; D.data[i + 1] = v >> 8 & 255; D.data[i + 2] = v & 255; D.data[i + 3] = Math.round(Math.min(1, l / N) * a * 255); } g.putImageData(D, 0, 0); return cvs[id] = c; }
const cut = (g, x, y, r, a, k) => { const c = glow(r, a, k); g.drawImage(c, Math.round(x) - (c.width >> 1), Math.round(y) - (c.height >> 1)); };
// 一道斜斜照下來的光：上窄下寬，越往下越淡
function beam(g, x, y0, y1, w0, w1, dx, a, k){ g.fillStyle = k; for (let y = y0; y < y1; y += 2) { const q = (y - y0) / (y1 - y0), w = Math.round(w0 + (w1 - w0) * q), X = Math.round(x + dx * q); g.globalAlpha = a * (1 - q * .75); g.fillRect(X - (w >> 1), y, w, 2); g.globalAlpha = a * .5 * (1 - q * .75); g.fillRect(X - (w >> 1) - 2, y, 2, 2); g.fillRect(X + w - (w >> 1), y, 2, 2); } g.globalAlpha = 1; }
function motes(g, x, y0, y1, w, now, n, k = '#fff3c8'){ if (sceCalm) return; g.fillStyle = k; for (let i = 0; i < n; i++) { const q = (sceR(i, 5) + now / (9000 + i * 700)) % 1; g.globalAlpha = Math.sin(q * Math.PI) * .7; g.fillRect(Math.round(x + (sceR(i, 6) - .5) * w + Math.sin(now / 900 + i) * 3), Math.round(y0 + q * (y1 - y0)), 1, 1); } g.globalAlpha = 1; }

// ---------- 鐵匠鋪裡面多畫的東西（q、bx 是 storyplay.js room() 的畫筆：平的一塊、有 2 格外框的一塊） ----------
function smithy(g, q, bx, RX, RY, w){ const at = (x, y, a, b, k) => q(x, y, a, b, k);
  // 屋頂：斜木板、第二根橫樑、柱子兩邊的斜撐
  q(RX, -RY, w, 34, '#4a3034'); for (let x = RX; x < RX + w; x += 15) { q(x, -RY, 1, 34, '#33202a'); q(x + 1, -RY, 1, 34, '#5e4040'); } bx(RX - 4, -174, w + 8, 7, '#7a4c2c'); q(RX, -174, w, 1, '#a8703f'); for (let x = RX + 11; x < RX + w; x += 41) q(x, -171, 17, 1, '#5e3a24');
  [-66, 22, 176].forEach(x => { bx(x, -166, 8, 45, '#7a4c2c'); q(x, -166, 1, 45, '#a8703f'); for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const X = x + (s > 0 ? 9 + i : -4 - i); q(X - 1, -144 + 21 - i - 1, 5, 8, OL); } for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const X = x + (s > 0 ? 9 + i : -4 - i); q(X, -144 + 21 - i, 3, 5, '#8a5a36'); q(X, -144 + 21 - i, 3, 1, '#b87c48'); } bx(x - 1, -124, 10, 3, '#5a6078'); });
  // 煙囪往上接到屋頂
  bx(103, -206, 18, 94, '#8f8a8a'); q(103, -206, 3, 94, '#b5b0ac'); q(118, -206, 3, 94, '#6f6a6c'); for (let y = -204, r = 0; y < -114; y += 9, r++) { q(103, y, 18, 1, '#6f6a6c'); q(108 + (r % 2) * 5, y, 1, 9, '#6f6a6c'); } bx(100, -126, 24, 5, '#5a6078'); q(100, -126, 24, 1, '#8c96b0'); bx(100, -178, 24, 4, '#5a6078');
  // 牆：磚頭深淺、裂縫、爐子四周燻黑
  for (let y = -RY + 36, r = 4; y < -16; y += 9, r++) for (let x = RX - (r % 2) * 9; x < RX + w; x += 18) { const n = sceR(x + r * 51, 12); if (Math.abs(x - 110) < 40 && y > -114) continue; if (n > .93) { q(x + 6, y + 2, 1, 3, '#4e3843'); q(x + 7, y + 4, 2, 1, '#4e3843'); q(x + 9, y + 5, 1, 3, '#4e3843'); } else if (n < .06) q(x + 3, y + 3, 7, 1, '#8a6c72'); }
  const D = g.fillStyle; for (let y = -112; y < -2; y++) for (let x = 56; x < 168; x++) { if (x > 78 && x < 146 && y > -80) continue; const d = Math.hypot((x - 111) / 56, (y + 82) / 66); if (d < 1 && BAYER[(y & 3) * 4 + (x & 3)] < (1 - d) * 11) { g.fillStyle = 'rgba(34,18,30,.34)'; g.fillRect(x - RX, y + RY, 1, 1); } } g.fillStyle = D;
  // 牆上：馬蹄鐵、圓盾、掛鍊和鉤子
  const shoe = (x, y) => { [[0, 0, 3, 8], [6, 0, 3, 8], [1, 7, 7, 3]].forEach(([a, b, c, d]) => q(x + a - 2, y + b - 1, c + 4, d + 2, OL)); [[0, 0, 3, 8], [6, 0, 3, 8], [1, 7, 7, 3]].forEach(([a, b, c, d]) => q(x + a - 1, y + b - 2, c + 2, d + 4, OL)); [[0, 0, 3, 8], [6, 0, 3, 8], [1, 7, 7, 3]].forEach(([a, b, c, d]) => q(x + a, y + b, c, d, '#a0a8bc')); q(x, y, 1, 7, '#dfe6f0'); q(x + 1, y + 3, 1, 1, OL); q(x + 7, y + 3, 1, 1, OL); }; shoe(-12, -84); shoe(3, -84);
  bx(152, -96, 16, 14, '#b4493b'); bx(154, -98, 12, 18, '#b4493b'); q(152, -96, 16, 14, '#b4493b'); q(154, -98, 12, 18, '#b4493b'); q(154, -98, 12, 1, '#e07a62'); q(152, -95, 1, 10, '#e07a62'); q(157, -92, 6, 6, '#f2c14e'); q(157, -92, 6, 1, '#fff3a0'); q(159, -98, 2, 6, '#c0cbdc'); q(159, -86, 2, 6, '#c0cbdc');
  const chain = (x, n) => { for (let i = 0; i < n; i++) { q(x - 3, -111 + i * 5, 7, 6, OL); q(x - 1, -110 + i * 5, 3, 4, i % 2 ? '#8c96b0' : '#b5bfd2'); q(x, -109 + i * 5, 1, 2, OL); } const y = -110 + n * 5; bx(x - 1, y, 3, 5, '#a0a8bc'); bx(x + 2, y + 4, 3, 3, '#a0a8bc'); q(x - 1, y, 1, 5, '#dfe6f0'); q(x + 1, y + 4, 2, 2, '#a0a8bc'); }; chain(72, 4); chain(146, 3); chain(188, 5);
  // 門邊的酒桶、爐子右邊立著的鐵料、地上的煤屑和鐵屑
  bx(-34, -19, 9, 19, '#8b9bb4'); q(-34, -19, 2, 19, '#c0cbdc'); bx(-31, -26, 3, 26, '#a0683a'); q(-31, -26, 1, 26, '#c98a4a'); bx(-37, -30, 14, 6, '#5a6078'); q(-37, -30, 14, 1, '#8c96b0');
  for (let i = 0; i < 70; i++) { const x = 66 + sceR(i, 31) * 110, y = 3 + sceR(i, 32) * 26 * sceR(i, 33); at(Math.round(x), Math.round(y), 1 + (i % 3 === 0), 1, ['#4a3a40', '#5c4a4c', '#3a2a30', '#c0cbdc'][i % 9 === 0 ? 3 : i % 3]); }
  for (let y = 40; y < 110; y++) { g.fillStyle = 'rgba(40,22,38,.22)'; for (let x = 0; x < w; x++) if (BAYER[(y & 3) * 4 + (x & 3)] < (y - 40) / 70 * 16) g.fillRect(x, y + RY, 1, 1); }   // 靠近鏡頭的地板慢慢暗下去
}
// 風箱：開店時一壓一放；打烊、回憶裡停著
function bellows(g, x, y, now){ const k = Math.max(0, Math.sin(now / 620)), h = Math.round(16 - k * 6), r = (a, b, w, q, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, q); }, bx = (a, b, w, q, c) => { r(a - 2, b - 1, w + 4, q + 2, OL); r(a - 1, b - 2, w + 2, q + 4, OL); r(a, b, w, q, c); };
  bx(15, -8, 9, 3, '#8c96b0'); bx(0, -3, 17, 3, '#8a5a36'); bx(1, -3 - h, 15, h, '#a8483a'); for (let i = 0; i < 3; i++) { const Y = -3 - h + Math.round((i + .5) * h / 3); r(1, Y, 15, 1, '#7c2f2e'); r(1, Y - 1, 15, 1, '#cf6a52'); } bx(-1, -6 - h, 19, 3, '#a0683a'); r(-1, -6 - h, 19, 1, '#d09a5e'); bx(-7, -7 - h, 6, 2, '#7a4c2c'); }

// ---------- 坑洞：土裡埋的東西、洞壁的紋路（solid(x, y, 半寬, 半高)＝這一塊全是土） ----------
function soil(g, C, solid, open, mix){ const r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x - C.x0), Math.round(y - C.y0), w, h); };
  const box = (x, y, L, k) => { L.forEach(([a, b, w, h]) => { r(x + a - 2, y + b - 1, w + 4, h + 2, OL); r(x + a - 1, y + b - 2, w + 2, h + 4, OL); }); L.forEach(([a, b, w, h, c]) => r(x + a, y + b, w, h, c || k)); };
  const stone = (x, y, s) => { const d = Math.min(1, y / 380), a = mix('#a88a7c', '#6a5264', d), b = mix('#c9ab98', '#86708a', d), z = mix('#7d6259', '#4c3a4c', d); box(x, y, s ? [[0, 2, 14, 6], [3, 0, 8, 8]] : [[0, 1, 9, 4], [2, 0, 5, 6]], a); if (s) { r(x + 3, y, 7, 1, b); r(x + 1, y + 2, 3, 1, b); r(x + 1, y + 7, 12, 1, z); r(x + 8, y + 3, 1, 2, z); r(x + 9, y + 4, 2, 1, z); } else { r(x + 2, y, 4, 1, b); r(x + 1, y + 4, 7, 1, z); } };
  const bone = (x, y) => box(x, y, [[0, 0, 3, 2], [0, 3, 3, 2], [2, 1, 9, 3], [10, 0, 3, 2], [10, 3, 3, 2]], '#e6dcc4'), snail = (x, y) => { box(x, y, [[1, 0, 8, 9], [0, 1, 10, 7]], '#c9a878'); r(x + 2, y + 1, 6, 1, '#e8cfa0'); [[2, 2, 1, 5], [3, 7, 5, 1], [7, 3, 1, 4], [4, 3, 3, 1], [4, 4, 1, 2], [5, 5, 1, 1]].forEach(([a, b, w, h]) => r(x + a, y + b, w, h, '#8a6848')); }, pot = (x, y) => { box(x, y, [[2, 0, 6, 2], [0, 3, 10, 6], [2, 2, 6, 9]], '#c0714a'); r(x + 1, y + 3, 2, 4, '#e09a6a'); r(x, y + 5, 10, 1, '#7c3f2e'); r(x + 3, y + 8, 2, 1, '#7c3f2e'); };
  const gem = (x, y) => { box(x, y, [[1, 2, 3, 6], [5, 0, 3, 8], [9, 3, 3, 5]], '#6eb4dc'); [[1, 2], [5, 0], [9, 3]].forEach(([a, b]) => { r(x + a, y + b, 1, 5, '#d0f0ff'); r(x + a + 2, y + b + 1, 1, 5, '#4a86b8'); }); };
  for (let i = 0; i < 90; i++) { const x = C.x0 + 6 + sceR(i, 61) * (C.w - 26), y = 44 + sceR(i, 62) * (C.h - 40), big = sceR(i, 63) > .55; if (!solid(x + 6, y + 4, 12, 9)) continue; if (sceR(i, 64) < .42) stone(Math.round(x), Math.round(y), big); }
  [[bone, 236, 66], [snail, 134, 78], [pot, 252, 104], [gem, 146, 112], [bone, 236, 150], [snail, 178, 152], [gem, 262, 152], [pot, 356, 200], [bone, 104, 210], [gem, 214, 258], [bone, 262, 260], [snail, 110, 300], [bone, 200, 392], [pot, 262, 396], [gem, 150, 398]].forEach(([f, x, y]) => { if (solid(x + 6, y + 4, 11, 8)) f(x, y); });
  // 草根從地面垂下來
  for (let x = C.x0 + 4; x < C.x0 + C.w - 4; x += 5 + Math.round(sceR(x, 71) * 9)) { const n = 5 + Math.round(sceR(x, 72) * 13); for (let i = 0; i < n; i++) { const X = x + Math.round(Math.sin(i / 3 + x) * 1.6), Y = 31 + i; if (!solid(X, Y, 2, 1)) break; r(X, Y, i < n * .4 ? 2 : 1, 1, i % 4 ? '#b98a60' : '#d9ac7c'); if (i === (n >> 1) && n > 9) r(X + 2, Y, 3, 1, '#a87850'); } }
}
// 洞壁：後面還有黑黑的小地道、岩塊的亮邊和裂縫、地鼠的爪痕、地上的小石子
function walls(g, C, inRoom){ const r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x - C.x0), Math.round(y - C.y0), w, h); };
  C.rooms.forEach((m, n) => { const dk = ['#543a36', '#48343a', '#3e2c3e'][n], lt = ['#80604e', '#705454', '#644a5e'][n], hole = ['#33232a', '#2c1f2a', '#251a28'][n];
    for (let i = 0; i < 46; i++) { const x = Math.round(m.a + 6 + sceR(i, 80 + n) * (m.b - m.a - 24)), y = Math.round(m.top + 8 + sceR(i, 90 + n) * (m.fl - m.top - 26)), w = 6 + Math.round(sceR(i, 84) * 9), h = 4 + Math.round(sceR(i, 85) * 4); if (!inRoom(x, y, n) || !inRoom(x + w, y + h, n)) continue; r(x + 1, y, w - 2, 1, lt); r(x, y + 1, 1, h - 2, lt); r(x + 1, y + h, w - 1, 1, dk); r(x + w, y + 1, 1, h - 1, dk); if (i % 5 === 0) { r(x + 3, y + 2, 1, 2, dk); r(x + 4, y + 3, 2, 1, dk); } }
    [[[226, 26], [282, 20]], [[172, 22], [296, 24]], [[178, 24], [286, 30]]][n].forEach(([x, w]) => { const b = m.fl - 7; for (let j = 0; j < w * .8; j++) { const k = Math.round(w / 2 * Math.sqrt(Math.max(0, 1 - (j / (w * .8)) ** 2))); r(x - k - 2, b - j - 1, k * 2 + 4, 2, lt); r(x - k - 1, b - j, k * 2 + 2, 1, dk); } for (let j = 0; j < w * .8 - 2; j++) { const k = Math.round((w / 2 - 1) * Math.sqrt(Math.max(0, 1 - (j / (w * .8 - 2)) ** 2))); r(x - k, b - j, k * 2, 1, hole); if (j < 4) r(x - k + 2, b - j, Math.max(0, k * 2 - 4), 1, dk); } });
    [[262, 34], [210, 38], [236, 40]].slice(n, n + 1).forEach(([x, d]) => { for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) r(x + s * 4 + (i >> 1), m.fl - d + i, 1, 1, i < 8 ? hole : lt); });
    for (let i = 0; i < 26; i++) { const x = Math.round(m.a + 8 + sceR(i, 95 + n) * (m.b - m.a - 20)), y = m.fl + 1 + Math.round(sceR(i, 96) * 5); if (!inRoom(x, y, n)) continue; r(x, y, 2, 1, sceMix(lt, '#ffe0b0', .35)); r(x, y + 1, 2, 1, dk); } }); }
// 會發光的菇（外框 2 格）
const shroom = k => akArt('stg_mu' + k, 13, 12, r => { const [a, b, c] = k ? ['#9a78e0', '#d8c4ff', '#6a4cae'] : ['#58c4b8', '#c8fff0', '#2f8f8c']; r(3, 5, 3, 7, '#efe6d2'); r(5, 5, 1, 7, '#c9b898'); r(1, 1, 7, 4, a); r(2, 0, 5, 1, a); r(2, 1, 3, 1, b); r(1, 4, 7, 1, c); r(6, 2, 1, 1, b); r(10, 8, 2, 4, '#efe6d2'); r(9, 6, 4, 2, a); r(9, 6, 2, 1, b); });
const MU = [[178, 124, 0], [314, 124, 1], [308, 233, 1], [242, 234, 0], [180, 361, 0], [238, 361, 1]];   // 避開石頭、蘿蔔、怪和他站的地方
function shrooms(g, now, fog){ MU.forEach(([x, y, k], i) => { const f = fog[y < 130 ? 0 : y < 240 ? 1 : 2]; if (f > .6) return; akPut(g, shroom(k), x, y + 2); }); }
function shroomLight(cutF, now, fog){ MU.forEach(([x, y, k], i) => { if (fog[y < 130 ? 0 : y < 240 ? 1 : 2] > .3) return; cutF(x, y - 7, 13 + Math.round(Math.sin(now / 900 + i) * 2) * 2, .7); }); }
function shroomTint(g, now, fog){ g.save(); g.globalCompositeOperation = 'lighter'; MU.forEach(([x, y, k], i) => { if (fog[y < 130 ? 0 : y < 240 ? 1 : 2] > .3) return; cut(g, x, y - 7, 18, .26, k ? '#7a50d8' : '#2fa89c'); }); g.restore(); }
// 洞頂滴水：掉下來、濺一下
function drips(g, C, now, fog){ if (sceCalm) return; [[270, 0], [210, 1], [330, 1], [248, 2], [146, 2]].forEach(([x, n], i) => { if (fog[n] > .3) return; const m = C.rooms[n], q = (now + i * 830) % 3300, y0 = m.top + 6, y1 = m.fl; g.fillStyle = '#a8dcf4'; if (q < 700) g.fillRect(x, y0, 1, 1 + Math.floor(q / 300)); else { const y = y0 + 240 * ((q - 700) / 1000) ** 2; if (y < y1) g.fillRect(x, Math.round(y), 1, 3); else if (y < y1 + 22) { const s = 1 + Math.round((y - y1) / 8); g.fillRect(x - s, y1 - 2, 1, 1); g.fillRect(x + s, y1 - 2, 1, 1); g.fillRect(x - s, y1, s * 2 + 1, 1); } } }); }
// 屋裡看出去的天色：跟街上同一個時間、天氣；太陽照得進來的時候才有光束
const pane = () => sceSkyTile(hour()).low, sunny = () => clearSky() && hour() < 16.5;
return { wet, puddles, rain, rainIn, hour, pane, sunny, back, lawn, flies, dith, street, smoke, lampP, swords, glow, cut, beam, motes, smithy, bellows, soil, walls, shrooms, shroomLight, shroomTint, drips };
})();
