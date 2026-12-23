// §H0-景　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · scene4.js：第四批的背景（方絢 12/23 在決定卡上選的；要接在 scene3.js 後面）
//   一、王都（舊-3）：後面有遠山、外城牆和塔、一整片屋頂，塔上旗子會飄，晚上萬家燈火；近的城牆和塔補外框、石頭、掛旗、藤蔓。不加大王宮
//   二、小窗、騎馬、坐馬車、跑業務路上、他家屋外（舊-4）：天空都換成跟大畫面同一片
//   遠景不描邊（跟 scene.js 一樣），近的東西描 2 格。只管畫面，不改數值
'use strict';
// ---------- 遠景長圖：外城牆和塔、一整片屋頂 ----------
const SC4_TW = [[40, 50, 16], [150, 40, 12], [236, 56, 18], [352, 42, 12], [446, 52, 16]];   // 遠遠的塔：[中心, 塔身高, 寬]
function sc4Wall(){ if (SCE.art.cwall) return SCE.art.cwall; const W = SCE.W, H = 90, c = sceCv(W, H), g = c.getContext('2d'), R = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
  R(0, H - 34, W, 34, '#b3bccd'); R(0, H - 34, W, 2, '#c9d1de'); for (let x = 0; x < W; x += 8) R(x, H - 38, 5, 4, '#bdc6d5'); for (let y = H - 28, j = 0; y < H; y += 6, j++) for (let x = j % 2 * 7; x < W; x += 14) if (sceR(x + j * 40, 60) < .4) R(x, y, 6, 1, '#a5afc3');
  SC4_TW.forEach(([x, h, w]) => { const l = x - w / 2, t = H - h; R(l, t, w, h, '#bcc5d4'); R(l + w - 4, t, 4, h, '#a5afc3'); R(l, t, 2, h, '#ced6e2'); R(l - 2, t - 2, w + 4, 5, '#c9d1de'); R(l - 2, t + 3, w + 4, 1, '#98a3b9'); const n = Math.round(w * .8); for (let i = 0; i < n; i++) { const q = Math.round((w / 2 + 2) * (i + 1) / n); R(x - q, t - 2 - n + i, q * 2, 1, '#8391b4'); R(x - q, t - 2 - n + i, Math.max(1, Math.round(q * .7)), 1, '#96a4c4'); } R(x - 1, t + 9, 2, 5, '#7f8bab'); });
  return SCE.art.cwall = c; }
const SC4_RF = [['#9aa3c6', '#838db3'], ['#c79a92', '#b08279'], ['#95b0a6', '#7d998f'], ['#b3a2bd', '#9a89a6'], ['#cbb08a', '#b39872']], SC4_WL = ['#e3dacb', '#d6cdc2', '#ebe3d2'];
const SC4_WIN = [[], []];   // 屋頂那兩排每一扇窗的位置（晚上亮燈用）
function sc4City(k){ const n = 'city' + k; if (SCE.art[n]) return SCE.art[n]; const W = SCE.W, H = k ? 60 : 76, c = sceCv(W, H), g = c.getContext('2d'), put = (x, y, w, h, q) => { g.fillStyle = q; x = Math.round(x); for (const o of [0, -W]) g.fillRect(x + o, Math.round(y), w, h); }, hz = q => sceMix(q, '#c3d0de', k ? .12 : .42);
  for (let x = 0, i = 0; x < W - 6; i++) { let w = 16 + Math.round(sceR(i, 61 + k) * 12); if (x + w > W - 14) w = W - x; const wh = (k ? 13 : 38) + Math.round(sceR(i, 63 + k) * 9), rh = Math.round(w * (.36 + sceR(i, 65 + k) * .14)), t = H - wh, [ra, rb] = SC4_RF[Math.floor(sceR(i, 67 + k) * 5)], wl = SC4_WL[i % 3];
    put(x, t, w, wh, hz(wl)); put(x + w - 4, t, 4, wh, hz(sceMix(wl, '#6a6a8a', .24)));
    if (sceR(i, 69 + k) < .45) { const cx = x + (i % 2 ? w - 7 : 4); put(cx, t - rh + 1, 4, rh, hz('#a99a94')); put(cx - 1, t - rh, 6, 2, hz('#c0b2aa')); }
    for (let j = 0; j < rh; j++) { const q = Math.round((w / 2 + 2) * (j + 1) / rh); put(x + w / 2 - q, t - rh + j, q * 2, 1, hz(j % 3 === 2 ? rb : ra)); put(x + w / 2 + Math.round(q * .4), t - rh + j, Math.max(1, q - Math.round(q * .4)), 1, hz(rb)); }
    put(x - 2, t, w + 4, 1, hz(sceMix(rb, '#4a3a5a', .3)));
    for (let r = 0; r * 8 + 9 < wh + 2; r++) for (let q = 4; q < w - 6; q += 7) { const wx = x + q, wy = t + 4 + r * 8; put(wx, wy, 3, 4, hz('#7f8bab')); put(wx, wy, 3, 1, hz('#a9b6cc')); SC4_WIN[k].push([Math.round(wx) % W, Math.round(wy)]); }
    x += w; }
  return SCE.art[n] = c; }
const SC4_L = [[-124, .16], [-92, .26], [-66, .42]];   // 外城牆、遠的屋頂、近的屋頂：[比地平線高多少, 跟著鏡頭動多少]
const sc4X = (f, px, L) => { const x = Math.floor((px * (1 - f)) % SCE.W), s = Math.floor(L); return s + ((x - s) % SCE.W + SCE.W) % SCE.W - SCE.W; };   // 跟 sceStrip 同一個算法
// 旗子：一格一格跟著風飄。ol＝近的描 2 格外框
function sc4Flag(g, x, y, w, h, now, i, col, lt, ol){ const s = q => sceCalm ? 0 : Math.round(Math.sin(now / 190 - q * .55 + i * 1.7) * Math.min(1.6, q * .28)), cut = q => q > w - 3 ? Math.round((q - w + 3) * .8) : 0; if (ol) for (let q = 0; q < w; q++) { g.fillStyle = ol; g.fillRect(x + q - 1, y + s(q) - 2, 4, h + 4); }
  for (let q = 0; q < w; q++) { const v = cut(q); g.fillStyle = s(q) > s(q + 1) ? lt : col; g.fillRect(x + q, y + s(q) + v, 1, h - v * 2); } }
function sc4Mid(g, L, R, hy, now, px){ for (let x = sc4X(SC4_L[0][1], px, L); x < R; x += SCE.W) SC4_TW.forEach(([tx, h, w], i) => { const X = x + tx, t = hy + SC4_L[0][0] + 90 - h - 2 - Math.round(w * .8); if (X < L - 20 || X > R + 4) return; g.fillStyle = '#7f8bab'; g.fillRect(X, t - 11, 1, 12); sc4Flag(g, X + 1, t - 11, 10, 6, now, i, i % 2 ? '#d8b25a' : '#c9686a', i % 2 ? '#ecd08a' : '#dd8a86'); }); }
const SC4_CAP = { g:'#a59b8e', strips:[[sceMt, -128, .1], [sc4Wall, SC4_L[0][0], SC4_L[0][1]], [() => sc4City(0), SC4_L[1][0], SC4_L[1][1]], [() => sc4City(1), SC4_L[2][0], SC4_L[2][1]]], mid:sc4Mid };
// 萬家燈火：天黑以後一戶一戶亮起來，半夜剩幾戶；擋在前面的王城和塔後面不亮
const sc4Lit = (i, k, hr) => { const a = sceR(i, 71 + k), on = 17.6 + a * 2.2, off = 22 + sceR(i, 73 + k) * 5.5, h = hr < 12 ? hr + 24 : hr; return h >= on && (h < off || a < .12 && h < 30); };
let SC4_LC = null, SC4_LK = '';
function sc4Lights(a, b, hy, now, G){ const hr = hourOf() % 24; if (hr > 7.5 && hr < 17.6) return; const hw = 180 / cam.z, L = Math.floor(Math.max(a, cam.x - hw)) - 2, R = Math.ceil(Math.min(b, cam.x + hw)) + 2, T = hy - 124, w = R - L, h = 134; if (w < 4 || cam.y - SH / 2 / cam.z > hy) return;
  const key = [L, w, T, Math.round(cam.x), Math.floor(hr * 12), Math.floor(now / 700)].join(); if (key !== SC4_LK || !SC4_LC) { SC4_LK = key; if (!SC4_LC) SC4_LC = sceCv(w, h); if (SC4_LC.width !== w || SC4_LC.height !== h) { SC4_LC.width = w; SC4_LC.height = h; } const g = SC4_LC.getContext('2d'), px = Math.round(cam.x); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, -L, -T);
    [0, 1].forEach(k => { if (k) { g.globalCompositeOperation = 'destination-out'; sceStrip(g, sc4City(1), L, R, hy + SC4_L[2][0], SC4_L[2][1], px); g.globalCompositeOperation = 'source-over'; } sc4City(k); for (let x = sc4X(SC4_L[k + 1][1], px, L); x < R; x += SCE.W) SC4_WIN[k].forEach(([wx, wy], i) => { const X = x + wx, Y = hy + SC4_L[k + 1][0] + wy; if (X < L - 4 || X > R || !sc4Lit(i, k, hr)) return; const tw = sceR(i, 75 + Math.floor(now / 700) % 50) < .05; g.fillStyle = 'rgba(255,200,110,.28)'; g.fillRect(X - 1, Y - 1, 5, 6); g.fillStyle = tw ? '#f2b45a' : i % 5 ? '#ffd87a' : '#fff0b0'; g.fillRect(X, Y, 3, 4); }); });
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(L, G[2] - 82, w, 90); SC4_NT(a, b).forEach(tx => g.fillRect(tx - 5, G[2] - 134, 36, 60)); const c = CA.castle(1), C = capBld('castle'); if (c && c.complete !== false) g.drawImage(c, a + C.x, G[2] - 4 - c.height, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
  capLit(SC4_LC, L, T, w, h); }
const SC4_NT = (a, b) => [a + 30, a + 206, a + 478, a + 610, b - 56];   // 近的塔（map.js capBase 同樣的位置）
const sc4Hy = G => G[2] - 72;
function sc4CapBack(a, b, now, G){ const hw = 180 / cam.z, L = Math.max(a, cam.x - hw - 12), R = Math.min(b, cam.x + hw + 12); if (R <= L) return; if (cam.y - SH / 2 / cam.z > G[2] - 70) return;   // 站在大街上看不到天空，不用畫
  ctx.save(); ctx.beginPath(); ctx.rect(a, -2000, b - a, 2000 + G[2]); ctx.clip(); try { sceBackPut('cap', L, R, sc4Hy(G), now, SC4_CAP); } finally { ctx.restore(); } }
// 近的塔頂旗子（城牆畫好以後）、燈火
function sc4CapMid(a, b, now, G){ if (cam.y - SH / 2 / cam.z > G[2] - 70) return; const hw = 180 / cam.z; SC4_NT(a, b).forEach((tx, i) => { if (tx < cam.x - hw - 40 || tx > cam.x + hw + 10) return; const X = tx + 13, y = G[2] - 150; flPx(X - 2, y - 2, 5, 20, FL_C.k); sc4Flag(ctx, X + 2, y, 15, 9, now, i, i % 2 ? '#e0a52c' : '#d23a34', i % 2 ? '#f7c94a' : '#ee6a50', FL_C.k); flPx(X, y, 1, 18, '#e2b07a'); flPx(X - 1, y - 1, 3, 2, '#f7c94a'); });
  sc4Lights(a, b, sc4Hy(G), now, G); }

// ---------- 近的城牆、塔、擋土牆（不會動，先畫好存起來） ----------
const sc4R = (x, y, w, h, c) => { VG.fillStyle = c; VG.fillRect(Math.round(x), Math.round(y), w, h); };
function sc4Ban(x, y, i){ const [c, l, d] = i % 2 ? ['#3f78b8', '#5ca0e8', '#2c5a92'] : ['#d23a34', '#ee6a50', '#a02a2e'], K = AK_OL; sc4R(x - 2, y - 2, 15, 5, K); sc4R(x - 1, y - 1, 13, 3, '#c98f2c'); sc4R(x - 1, y - 1, 13, 1, '#f7c94a'); sc4R(x - 1, y + 2, 13, 22, K); sc4R(x + 1, y + 24, 3, 3, K); sc4R(x + 7, y + 24, 3, 3, K); sc4R(x + 1, y + 2, 9, 20, c); sc4R(x + 1, y + 2, 2, 20, l); sc4R(x + 8, y + 2, 2, 20, d); sc4R(x + 1, y + 22, 3, 2, c); sc4R(x + 7, y + 22, 3, 2, d); sc4R(x + 4, y + 8, 3, 5, '#ffe68a'); sc4R(x + 3, y + 9, 5, 3, '#ffe68a'); sc4R(x + 5, y + 13, 1, 2, '#ffe68a'); }   // 掛在牆上的王都旗
function sc4Vine(x, y, n, i){ for (let q = 0; q < n; q++) { const h = 6 + Math.round(sceR(i * 9 + q, 81) * 20), X = x + q * 4; for (let j = 0; j < h; j += 3) { const s = Math.round(Math.sin(j / 4 + q + i) * 1); sc4R(X + s, y + j, 4, 3, (q + j) % 2 ? '#4f8a48' : '#3f7a40'); sc4R(X + s, y + j, 2, 1, '#78b45c'); } if (sceR(i * 9 + q, 83) < .3) sc4R(X + 1, y + h - 3, 2, 2, '#f49696'); } }   // 從上面垂下來的藤蔓
{ const c0 = capBase; capBase = function(a, b, G, ST){ c0.apply(this, arguments); const K = AK_OL, g2 = G[2];
    // 最後面的城牆：石頭有深有淺、上面一格一格的垛口描外框
    for (let x = a; x < b; x += 12) { const w = Math.min(6, b - x); sc4R(x - 2, g2 - 82, w + 4, 8, K); } sc4R(a, g2 - 76, b - a, 2, K); sc4R(a, g2 - 74, b - a, 66, '#b9b2a6'); for (let x = a; x < b; x += 12) { const w = Math.min(6, b - x); sc4R(x, g2 - 80, w, 6, '#c9c2b6'); sc4R(x, g2 - 80, w, 1, '#e2dccf'); } sc4R(a, g2 - 74, b - a, 2, '#d6d0c2'); sc4R(a, g2 - 62, b - a, 2, '#9a9286');
    for (let y = g2 - 58, j = 0; y < g2 - 8; y += 8, j++) for (let x = a + j % 2 * 10; x < b - 18; x += 20) { const q = sceR(Math.round(x - a) + j * 7, 85); if (q < .3) { sc4R(x, y, 18, 6, '#c4bdb0'); sc4R(x, y, 18, 1, '#d3cdc0'); } else if (q < .5) sc4R(x, y, 18, 6, '#aca598'); sc4R(x + 18, y, 2, 6, '#a39b8e'); sc4R(x, y + 6, 20, 1, '#a39b8e'); }
    // 塔：圓的城塔加藍瓦尖頂、箭孔窗
    SC4_NT(a, b).forEach((tx, i) => { sc4R(tx - 4, g2 - 108, 34, 102, K); sc4R(tx - 2, g2 - 106, 30, 98, '#b6afa3'); sc4R(tx - 2, g2 - 106, 5, 98, '#cfc8bb'); sc4R(tx + 21, g2 - 106, 7, 98, '#968e82'); for (let y = g2 - 96, j = 0; y < g2 - 12; y += 9, j++) for (let q = j % 2 * 5; q < 24; q += 11) if (sceR(q + j * 5 + i * 50, 87) < .55) sc4R(tx + q + 1, y, 6, 1, '#9d9589');
      sc4R(tx - 6, g2 - 108, 38, 10, K); sc4R(tx - 4, g2 - 106, 34, 6, '#c9c2b6'); sc4R(tx - 4, g2 - 106, 34, 1, '#e2dccf'); sc4R(tx + 24, g2 - 105, 6, 5, '#a59d90');
      for (let q = 0; q < 26; q++) { const w = Math.round(19 * (q + 1) / 26); sc4R(tx + 13 - w - 1, g2 - 134 + q, w * 2 + 2, 1, K); } for (let q = 3; q < 25; q++) { const w = Math.round(19 * (q + 1) / 26) - 2; if (w > 0) { sc4R(tx + 13 - w, g2 - 134 + q, w * 2, 1, q % 5 === 4 ? '#34609a' : '#4678b8'); sc4R(tx + 13 - w, g2 - 134 + q, Math.max(1, Math.round(w * .5)), 1, q % 5 === 4 ? '#4678b8' : '#6a9cd8'); sc4R(tx + 13 + Math.round(w * .4), g2 - 134 + q, Math.max(1, w - Math.round(w * .4)), 1, '#34609a'); } } sc4R(tx - 6, g2 - 110, 38, 2, K);
      sc4R(tx + 9, g2 - 90, 8, 14, K); sc4R(tx + 11, g2 - 88, 4, 10, '#5a5264'); sc4R(tx + 11, g2 - 88, 4, 2, '#7a7088'); if (i !== 1 && i !== 2) sc4Ban(tx + 7, g2 - 66, i); });
    sc4R(a, g2 - 8, b - a, 1, VC.st2);
    // 兩層擋土牆：石頭深淺、掛旗、藤蔓（躲開石階和房子的名牌）
    [2, 1].forEach(t => { const y0 = G[t] + 10, y1 = G[t - 1] - 8, S0 = ST[t - 1], sx0 = Math.min(S0.lo, S0.hi) - 22, sx1 = Math.max(S0.lo, S0.hi) + 22, free = (x, w) => x + w < sx0 || x > sx1; for (let y = y0 + 2, j = 0; y < y1 - 6; y += 8, j++) for (let x = a + (((G[t] + 12 + j * 8) / 8 | 0) % 2) * 10; x < b - 18; x += 20) { const q = sceR(Math.round(x - a) + j * 11 + t * 90, 89); if (!free(x, 18)) continue; if (q < .16) { sc4R(x + 1, y + 1, 17, 5, '#a3998c'); sc4R(x + 1, y + 1, 17, 1, '#b3a99b'); } else if (q > .88) sc4R(x + 1, y + 1, 17, 5, '#8a8074'); }
      (t === 2 ? [18, 378, 436, 600, 712] : [136, 262, 640, 752]).forEach((x, i) => { if (free(a + x, 14) && a + x + 14 < b) sc4Ban(a + x, G[t] + 14, i + t); }); (t === 2 ? [[102, 4], [396, 8], [622, 9], [742, 8]] : [[240, 5], [280, 5], [656, 8], [702, 10]]).forEach(([x, n], i) => { if (free(a + x, n * 4) && a + x + n * 4 < b) sc4Vine(a + x, G[t] + 10, n, i + t * 5); }); }); }; }
// 大街前面的草地：跟村子一樣的小草小花（人和攤子畫在它上面）
function sc4Lawn(now, a, b, G){ const hw = 180 / cam.z, L = Math.max(a, Math.floor((cam.x - hw) / 16) * 16 - 16), R = Math.min(b, L + Math.ceil(hw * 2) + 48), T = G[0] + 11, dy = T - (VROAD_B + 1) + 2, h = Math.ceil(cam.y + SH / 2 / cam.z + 10 - T); if (R - L < 8 || h < 8) return; const c = sceBuf('lawnC', L, T, R - L, h, now, sceCold() ? 1 : 0, 140, g => { SCG = g; g.save(); g.translate(0, dy); try { sceLawnP(now, L, R); } finally { SCG = ctx; g.restore(); } }); ctx.drawImage(c, L, T); }

// ---------- 同一片天空：左上小窗、騎馬和坐馬車、跑業務路上、他家屋外 ----------
// 一段一段往前捲的畫面用：S＝捲了多遠
function sc4Back(g, W, hz, S, now, o){ const c0 = cam.x, s = Math.round(S); cam.x = s + W / 2; g.save(); g.beginPath(); g.rect(0, -4, W, hz + 16); g.clip(); g.translate(-s, 0); try { sceBack(g, s, s + W, hz, now, o); } finally { cam.x = c0; g.restore(); } }
// 小圖（100×54）用的遠景：把大畫面那幾條縮小
function sc4Small(k){ const n = 'sm' + k; if (SCE.art[n]) return SCE.art[n]; const s = [sceMt, () => sceHill(0), () => sceHill(1), sc4Wall, () => sc4City(1)][k](), f = k > 2 ? .4 : .3, w = Math.round(s.width * f), h = Math.round(s.height * f), c = sceCv(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); const D = g.getImageData(0, 0, w, h); for (let i = 3; i < D.data.length; i += 4) D.data[i] = D.data[i] > 110 ? 255 : 0; g.putImageData(D, 0, 0); return SCE.art[n] = c; }
const sc4Nt = hr => hr >= 23 || hr < 5 ? .42 : hr >= 19 || hr < 6 ? .3 : hr >= 17.5 ? (hr - 17.5) / 1.5 * .3 : 0;
function sc4Mini(g, W, hz, S, t, hr, city){ const T = sceSkyTile(hr), sh = T.c.height; g.imageSmoothingEnabled = false; for (let x = 0; x < W; x += 8) g.drawImage(T.c, 0, 0, 8, sh, x, 0, 8, hz + 2);
  if (hr >= 19 || hr < 5) { g.fillStyle = '#fff6d0'; if (clearSky()) for (let i = 0; i < 9; i++) if ((Math.floor(t / 700) + i) % 6) g.fillRect((i * 37 + 5) % W, 2 + (i * 11) % 13, 1, 1); }
  const wd = (c, f, y) => { const w = c.width; for (let x = -((Math.round(S * f) % w) + w) % w; x < W; x += w) g.drawImage(c, x, Math.round(y)); }, cl = (x, y, w) => { g.fillStyle = clearSky() ? '#ffffff' : '#c3ccd6'; g.fillRect(x, y, w, 2); g.fillRect(x + 2, y - 2, w - 5, 2); g.fillStyle = clearSky() ? '#d3e2f0' : '#a9b4c0'; g.fillRect(x + 1, y + 2, w - 2, 1); };
  wd(sc4Small(0), .15, hz + 2 - sc4Small(0).height); if (!(hr >= 19 || hr < 5)) [[10, 6, 13], [62, 9, 10], [104, 5, 15]].forEach(([x, y, w]) => cl(Math.round(((x - S * .08 - (sceCalm ? 0 : t / 900)) % (W + 30) + W + 30) % (W + 30)) - 18, y, w));
  if (city) { wd(sc4Small(3), .2, hz + 2 - sc4Small(3).height); wd(sc4Small(4), .35, hz + 2 - sc4Small(4).height); } else { wd(sc4Small(1), .3, hz + 4 - sc4Small(1).height); wd(sc4Small(2), .5, hz + 6 - sc4Small(2).height); }
  const k = sc4Nt(hr); if (k) { g.fillStyle = `rgba(20,24,60,${k})`; g.fillRect(0, hz - 26, W, 28); } }
const sc4Dk = c => { const k = sc4Nt(sceHr()); return k ? sceMix(c, '#141c3c', k) : c; };
// 跑業務的小圖：走在街上、走去搭車、馬車在路上
agSky = function(g, t, dark){ const o = S.agOut, ph = o ? agPhase(o) : null, co = ph && ph.k.startsWith('coach'), q = co ? (ph.k.endsWith('_b') ? 1 - ph.q : ph.q) : 0, hr = dark ? 22 : sceHr(), city = !!(o && typeof AGW_FAR !== 'undefined' && AGW_FAR[o.k] === 'cap' && ph && (ph.k.startsWith('arrive') || co && q > .8));
  sc4Mini(g, 100, 36, co ? q * 240 : 40, t, hr, city); const D = c => dark ? sceMix(c, '#141c3c', .4) : sc4Dk(c), wet = !clearSky() && S.weather !== 'snow', sn = S.weather === 'snow', G = sn ? '#dfeaf0' : '#76a94f', P = city ? VC.st : sn ? '#efe6d8' : wet ? '#a5875f' : VC.dirt; g.fillStyle = D(G); g.fillRect(0, 36, 100, 18); g.fillStyle = D(sceMix(G, '#ffffff', .2)); g.fillRect(0, 36, 100, 1);
  g.fillStyle = D('#3f2631'); g.fillRect(0, 41, 100, 1); g.fillStyle = D(P); g.fillRect(0, 42, 100, 9); g.fillStyle = D(sceMix(P, '#5a4030', .22)); g.fillRect(0, 50, 100, 1); const s = co ? Math.round(q * 1400) : 0; for (let i = 0; i < 12; i++) { const x = ((i * 23 - s) % 110 + 110) % 110 - 5; g.fillRect(x, 43 + i * 5 % 7, 3, 1); g.fillStyle = D(sceMix(G, '#1e3a14', .3)); g.fillRect(((i * 17 - Math.round(s * .7)) % 110 + 110) % 110 - 5, 38 + i % 3, 1, 2); g.fillStyle = D(sceMix(P, '#5a4030', .22)); } };
// 左上那格的小鏡頭：村子後面的天空、野外和王都真的背景
function sc4Agc(g, x, y, now, hy, o){ const hw = 180 / AGC_K / 2 + 10, L = Math.floor(x - hw), T = Math.floor(y - 60), w = Math.ceil(hw * 2) + 4, h = 90, c0 = cam.x; cam.x = x; try { g.drawImage(sceBuf('agc', L, T, w, h, now, Math.round(hy) + (o ? 'c' : ''), 140, q => sceBack(q, L, L + w, hy, now, o)), L, T); } finally { cam.x = c0; } }
agcWild = function(g, x, y){ const now = performance.now(), hw = 180 / AGC_K / 2 + 10, wd = hw * 2;
  if (x >= CAP.x0 - 8 && x <= CAP.x1 + 14) { const a = CAP.x0, b = CAP.x1 + 14, G = CAPG, hr = hourOf() % 24, nt = hr >= 19 || hr < 6; let t = 0; G.forEach((q, i) => { if (Math.abs(q - y) < Math.abs(G[t] - y)) t = i; }); if (y < G[1] + 60) sc4Agc(g, x, y, now, sc4Hy(G), SC4_CAP); const o = BGC.cap || null;
    if (o) { const p = Math.max(o.x, Math.floor(x - hw)), r = Math.min(o.x + o.w, Math.ceil(x + hw)); if (r > p) g.drawImage(o.c, (p - o.x) * o.k, 0, (r - p) * o.k, o.c.height, p, o.y, r - p, o.c.height / o.k); } else { g.fillStyle = '#968c80'; g.fillRect(x - hw, y - 80, wd, 110); g.fillStyle = VC.st; g.fillRect(x - hw, y - 12, wd, 16); }
    CAPB_L.forEach(B => { let c, w, q, Y; if (B.img) { const F = BFRONT[B.img], im = BFIMG[B.img]; if (!F || !im || !im.complete) return; c = im; w = F[0]; q = F[1]; Y = G[B.t] - 6 - q; } else { c = capArt(B, nt); if (!c || c.complete === false) return; w = c.width; q = c.height; Y = G[B.t] - 4 - q; } if (a + B.x > x + hw || a + B.x + w < x - hw || Y > y + 30 || Y + q < y - 70) return; g.drawImage(c, a + B.x, Y, w, q); });
    CAP_LAMP.forEach(([lx, lt]) => { if (lt === t && Math.abs(a + lx - x) < hw + 10) akPut(g, akLamp(nt), a + lx, G[lt] - 4); }); return; }
  sc4Agc(g, x, y, now, RY1 - 34, null); const W = wildGround(), top = RY1 - 20, sx = clamp(Math.round(x - hw - VW), 0, W.width - 1), sw = Math.min(Math.round(wd), W.width - sx); g.drawImage(W, sx, top, sw, W.height - top, VW + sx, top, sw, W.height - top); g.fillStyle = '#5f9048'; g.fillRect(x - hw, top - 1, wd, 1); };
// 他家、分部的屋外（一格畫成好幾點大，跟屋子的格子一樣粗）
function sc4Pip(W, hy, now, city){ const c0 = cam.x; cam.x = W / 2; try { const h = hy + 12; ctx.drawImage(sceBuf('pip', 0, 0, W, h, now, hy + (city ? 'c' : 'v'), 140, g => sceBack(g, 0, W, hy, now, city ? { ...SC4_CAP, nosun:1 } : { nosun:1 })), 0, 0); } finally { cam.x = c0; } }
