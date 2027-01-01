// §F3-守 §C2 §任-1a-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.48（開發者 12/17 試跑第三題選甲「打贏有過場」；×10 是測試用，不做自動變慢；草圖 docs/草圖/草圖_打倒守門勝利畫面.png 全照推薦甲）：
//   ① 最後一下：時鐘停 0.3 秒（頓格）、整個畫面白閃、守門頭上冒大大的「!」、鏡頭往他們兩個拉近
//   ② 守門倒下（照原本 GDIE 的倒法）、碎片散一地（v23.09 起每區照守門換，GW_BITS）、寶箱和鑰匙從牠身上跳出來；畫面中間刷出紅色橫幅「打倒了！」停 2 秒收掉
//   ③ 打開新區域：見下面 §D1-5-開路；點一下畫面可以跳過
let GWIN = null;   // 只在記憶裡：{ z, x, y, tk:最後一下打中的時間, pk:這一區的代號, sx, sy:出口的位置 }
// §D1-5-開路（方絢 12/23「打完守門後，打開森林的動畫，要優化」；12/24「往最右邊才是森林」「應該是原本打叉的地方撤掉 然後畫面移到森林」）：
//   看板收掉（3.4 秒）→ 鏡頭到這一區最右邊：紅叉牌、木柵欄、守衛擋著，再過去的下一區暗暗的 → 守衛看到路通了，把紅叉牌拔起來丟掉、柵欄一根一根倒下 → 下一區亮起來 → 畫面一路往右移到下一區，掛出名字 → 回他身上說話
//   王都往荒地：先照原本開城門，再撤掉紅叉牌、往右移到荒地；礦坑→海岸不相連，直接看海岸。時間都在 gwTm
const GW_ROAD = { gate:3.6, off:4.6, txt:5.9, pan:7, ttl:8.7, back:11, say:11.4, end:12 }, GW_CITY = { cap:3.6, off:5.2, pan:7, ttl:8.8, back:11, say:11.4, end:12 }, GW_LOOK = { go:3.6, ttl:3.9, back:6.4, say:6.8, end:7.4 };
const GW_LT = 1.6;   // 荒地：柵欄和暗的地方在王都邊界外面，鏡頭移過去了才倒、才亮，不然看不到
const GW_CAP = GW_CITY.cap, gwTm = () => !GWIN ? GW_LOOK : GWIN.z === 1 ? GW_CITY : GWIN.sx == null ? GW_LOOK : GW_ROAD;
const gwCap = () => !!GWIN && GWIN.z === 1, gwEnd = () => gwTm().end;
const gwPk = z => Object.keys(KZ).find(k => KZ[k] === z), gwGo = z => { const pk = gwPk(z); return !!pk && (EXITS[pk] || []).some(k => KZ[k] === z + 1); };   // 這一區的出口直接通到下一區（草原→森林），鏡頭才一路往右移過去
const gwP = now => GWIN ? (now - GWIN.tk) / 1000 : -9;
function gwStart(h, T, fx){ if (offline) return; V.look = null; V.pan = null; V.drag = null;   /* 你正在看村子別棟、手指正在拖畫面：鏡頭先收回來，不然會被夾在別的地方 */ BUB.q = []; BUB.cur = null;   /* 勝利畫面出來前，頭上還沒講完的別件事先收掉（第一二階段細跑 12/22） */ const z = T.z, pk = gwPk(z);
  GWIN = { z, x:T.x, y:T.y, tk:(fx ? fx.t + fxDly(fx) * 1000 + fxLd(fx) : performance.now()) + 220, left:h.x < T.x, pk, sx:gwGo(z) ? signX(pk) : null, sy:WROAD(), said:0 }; }
// 第 4、5 階段細跑第 4 條（方絢 12/23 看過順序表）：打贏剛好升到 10、20、30、40 級，轉職那題（和別的問題）先排著，等慶祝演完、他說完「過去了！」、收工看板收掉才問；點一下跳過慶祝也一樣（sim.js ask、qNext）
let GW_ASK = 0;
const gwHold = () => !offline && (!!GWIN || performance.now() < GW_ASK || !!RES && !!RES.mini && gateHm(H()));
// 時鐘：頓格的 0.3 秒停住，之後到演完都放慢（main.js slowMul）
function gwSlow(){ const p = gwP(performance.now()); if (!GWIN || p < -1) return null; if (p > gwEnd()) { gwSay(); GWIN = null; return null; }   /* v22.53：沒在看草原也要跳「開放了」 */ return p >= 0 && p < .3 ? 0 : 1 / 3; }
// 現在演到哪一段：fight＝看他和守門、gate＝這一區最右邊、cap＝王都城門、go＝直接看下一區、back＝回他身上
const gwPh = p => { const T = gwTm(); return p >= T.back ? 'back' : T.go && p >= T.go ? 'go' : T.cap && p >= T.cap ? 'cap' : T.gate && p >= T.gate ? 'gate' : 'fight'; };
const gwEz = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// 鏡頭（map.js worldCam）：先拉近他和守門，再到最右邊、一路往右移到下一區，最後交還
function gwCam(h, now){ const c = gwCam0(h, now); return c && [c[0], c[1], c[2] / (UZ || 1)]; }   // 你放大過畫面：這段照一般大小演，牌子和柵欄才不會在畫面外，演完回到你放的大小
function gwCam0(h, now){ const p = gwP(now); if (!GWIN || p < 0) return null; const T = gwTm(), ph = gwPh(p); if (ph !== (GWIN.ph || 'fight')) { GWIN.ph = ph; cam.snap = 1; scnFade(); }   // 換地方：跟換場景一樣暗一下、直接跳過去
  if (ph === 'back') return null; const z0 = Math.max(CAMZ, SH / (VH + 3 * DH + 40)); if (ph === 'fight') return [(h.x + GWIN.x) / 2, GWIN.y - 10, z0 * 1.25];
  cam.snap = 1; const n = GWIN.z + 1, R = ZONES[n].rect0, x0 = safeEnd(n) + 64;   // 這幾段鏡頭自己慢慢推
  if (ph === 'go') { const a = clamp((p - T.go) / (T.back - T.go), 0, 1); return [x0 + 50 * a, WROAD() - 12, z0 * (1.12 - .1 * gwEz(a))]; }
  const q = gwEz((p - T.pan) / 2.4), A = ph === 'cap' ? [CAP.x1 - 66, CAPG[0] - 34, CAMZ] : [R[0] - 22, GWIN.sy - 6, z0 * (1.2 + .08 * gwEz((p - T.gate) / 1.2))], B = [Math.min(x0 + 20, R[2] - 100), WROAD() - 12, z0 * 1.05]; return A.map((a, i) => a + (B[i] - a) * q); }
const gwPan = () => { const p = gwP(performance.now()); return !!GWIN && p >= 0 && ['gate', 'cap', 'go'].includes(gwPh(p)); };   // 鏡頭正看著別的地方
const gwFree = () => { const p = gwP(performance.now()); return !!GWIN && p >= 0 && ['gate', 'cap'].includes(gwPh(p)) && (gwPh(p) === 'gate' || p > GW_CITY.pan); };   // 鏡頭要跨過兩區的交界：不停在場景邊上（map.js drawMap）
// 小東西：寶箱、鑰匙（外框兩格粗）
function gwChest(x, y){ x = Math.round(x); y = Math.round(y); const o = '#3f2631';
  ctx.fillStyle = o; ctx.fillRect(x - 7, y - 10, 14, 11); ctx.fillStyle = '#9a5a2a'; ctx.fillRect(x - 5, y - 8, 10, 7); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 5, y - 6, 10, 1); ctx.fillRect(x - 1, y - 6, 2, 3); }
function gwKey(x, y){ x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 5, y - 5, 12, 6); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 3, y - 3, 3, 2); ctx.fillRect(x, y - 3, 5, 1); ctx.fillRect(x + 3, y - 2, 1, 1); }
// 每一區打開時的顏色：名字、從下一區飄過來的東西（葉子、沙、水晶粉、浪花、雪、火星）
const GW_LOOKS = {
  1:{ ti:'#3f9a48', bits:['#74c058', '#3c8c46', '#e8b03a', '#c8d860'] }, 2:{ ti:'#d88a2a', bits:['#f0d49a', '#fff0c8', '#e6c07a', '#d9b06a'] }, 3:{ ti:'#8a6ac8', bits:['#8fd3f4', '#c49af0', '#e8f8ff', '#b0a698'] },
  4:{ ti:'#2f8fc8', bits:['#d8f0ff', '#8fd0f0', '#ffffff', '#f4e0a8'] }, 5:{ ti:'#5a9ad8', bits:['#ffffff', '#ffffff', '#d8f0ff', '#bfe8ff'] }, 6:{ ti:'#a03ad8', bits:['#ff8a3a', '#ffd24a', '#c06cff', '#ff5a4a'] },
};
const gwRot = (c, x, yb, a) => { const m = Math.round(a / 15) * 15 * Math.PI / 180; ctx.save(); ctx.translate(Math.round(x), Math.round(yb)); ctx.rotate(m); ctx.drawImage(c, -Math.round(c.width / 2), -c.height); ctx.restore(); };   // 以腳底為中心倒下去（一次轉 15 度，格子比較整齊）
// 畫面跨過兩區的時候，交界站著下一區高高的東西（森林的大樹、礦坑的岩柱、雪山的雪松、魔王城的塔），背景才不會一刀切開；只在這段演出畫（王都那邊本來就是城牆，不用）
const gwTall = n => akArt('gwtall' + n, 46, 112, r => {
  const pine = (cx, top, w, c, l, d, sn) => { const L = 7, h = (100 - top) / L; for (let i = L - 1; i >= 0; i--) for (let y = 0; y < h + 4; y++) { const Y = Math.round(top + i * h + y), q = Math.max(1, Math.round(w * (.34 + i * .11) * (.4 + .6 * y / (h + 4)))); r(cx - q, Y, q * 2, 1, sn && y < 4 ? '#ffffff' : y > h + 1 ? (sn ? '#f4faff' : d) : c); if (!sn || y >= 4) r(cx - q, Y, Math.max(1, q >> 1), 1, y > h + 1 ? c : l); } r(cx - 3, 102, 6, 10, '#7a5230'); r(cx - 3, 102, 2, 10, '#a07040'); };
  if (n === 1) { pine(32, 12, 13, '#3a8246', '#54a052', '#28643a'); pine(15, 0, 15, '#347a40', '#4f9e50', '#235a34'); }
  else if (n === 5) { pine(32, 12, 13, '#5a8c8a', '#74a8a4', '#416e70', 1); pine(15, 0, 15, '#4f807e', '#6a9e9a', '#3a6466', 1); }
  else if (n === 3) { for (let y = 0; y < 112; y++) { const a = Math.round(9 - y * .07 + Math.sin(y / 9) * 2), b = Math.round(33 + y * .1 + Math.sin(y / 7) * 2), k = y % 16; r(a, y, b - a, 1, k < 2 ? '#7a6a58' : k < 5 ? '#b8a48c' : '#a08e78'); r(b - 6, y, 6, 1, k < 2 ? '#6a5a4a' : '#8a7864'); } [[16, 30, '#8fd3f4'], [25, 58, '#c49af0'], [13, 84, '#8fd3f4']].forEach(([x, y, c]) => { r(x, y, 4, 6, c); r(x, y, 2, 3, '#ffffff'); }); }
  else { for (let i = 0; i < 24; i++) r(23 - i * .7, i, Math.max(1, Math.round(i * 1.4)), 1, i % 6 < 1 ? '#6a2434' : '#8a3040'); r(9, 24, 28, 88, '#4a3a58'); r(9, 24, 5, 88, '#6e5a80'); r(31, 24, 6, 88, '#33263f'); for (let y = 34; y < 112; y += 11) for (let x = 0; x < 3; x++) r(15 + x * 6 + (y % 2) * 2, y, 3, 1, '#33263f'); [[21, 34], [21, 66]].forEach(([x, y]) => { r(x - 1, y - 1, 6, 11, '#2a1838'); r(x, y, 4, 9, '#ffb84a'); r(x, y, 2, 4, '#ffe68a'); }); } });
function gwSeam(n, x0){ if (!GWIN || GWIN.z !== n - 1 || GWIN.sx == null || !gwFree()) return; const t = gwTall(n); ctx.drawImage(t, Math.round(x0 + 15 - t.width / 2), WROAD() + 3 - t.height); }
// 擋路的紅叉牌、木柵欄、守衛，還有暗暗的下一區（位置跟 map.js drawWild 還沒開放時畫的一樣）：n＝剛打開的那一區，x0、x1＝它的左右邊（drawWild 叫）
function gwBlock(n, x0, x1, now){ if (!GWIN || GWIN.z !== n - 1) return; const T = gwTm(), p = gwP(now); if (!T.off || p >= T.back) return;
  const LT = T.cap ? GW_LT : 0, FX = x0 + 4, q = p - T.off, o = '#3f2631', R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  // 下一區原本暗暗的，柵欄倒下以後從左到右亮起來
  { const e = clamp((q - .9 - LT) / 1.3, 0, 1), bot = VH + 3 * DH + 40; if (e < 1) { const l = FX - 2, w = x1 + 14 - l, G = ctx.createLinearGradient(l, 0, l + w, 0), N = Math.ceil(w / 8); for (let i = 0; i <= N; i++) G.addColorStop(i / N, `rgba(10,12,20,${.5 * clamp(1 - (e * 2.2 - i / 22), 0, 1) * (i ? 1 : 0)})`); ctx.fillStyle = G; ctx.fillRect(l, -400, w, bot + 400); } }   // 一整塊漸層，不分條畫，才不會有細直線
  if (!(ART.wild && ART.wild.fcol)) return; const fc = rideCanvas('fcol', 'wild'), xs = rideCanvas('xsign', 'wild'), gd = rideCanvas('guard', 'wild');
  // 紅叉牌：守衛抓住搖兩下，拔起來往左上丟，轉一圈掉在草地上彈一下、淡掉
  const xc = FX - 30 + xs.width / 2, xb = V_ROAD - 1; if (q < 0) ctx.drawImage(xs, Math.round(FX - 30 + (q > -.45 ? Math.sin(q * 45) * 1.5 : 0)), xb - xs.height);
  else if (q < 2.2) { const t = Math.min(q, .85), y = xb - 100 * t + 122 * t * t, al = clamp((2.2 - q) / .4, 0, 1); ctx.globalAlpha = al; gwRot(xs, xc - 46 * t, Math.min(y, xb + 4), -450 * Math.min(1, q / .85)); ctx.globalAlpha = 1; }
  // 柵欄：一排一排往右倒、揚起塵土
  [[2, V_ROAD_B + 2, .75], [-6, V_ROAD_B + 6, .5]].forEach(([d, b, at]) => { const t = q - at - LT, a = clamp(t / .35, 0, 1); if (t < 1.1) { ctx.globalAlpha = clamp((1.1 - t) / .4, 0, 1); if (a <= 0) ctx.drawImage(fc, Math.round(FX + d + (t > -.2 ? Math.sin(t * 50) : 0)), Math.round(b) - fc.height); else gwRot(fc, FX + d + fc.width / 2 + a * 4, b, 90 * a * a); ctx.globalAlpha = 1; }
    if (t > .25 && t < 1.2) { const u = (t - .25) / .95; ctx.globalAlpha = .7 * (1 - u); for (let i = 0; i < 12; i++) R('#e9dcc0', FX + d + i * 4 - 6 + (i - 4) * u * 6, b - 4 - i % 3 * 4 - u * 9, 5, 3); ctx.globalAlpha = 1; } });
  // 守衛：看到路通了嚇一跳 → 走到牌子旁邊拔 → 讓到左邊，路通的時候開心跳兩下
  { const a = gwEz((q + .9) / .4), b = gwEz((q - .35) / .6), hop = q > -1.1 && q < -.9 ? 3 : q > 1.3 && q < 2.1 ? Math.abs(Math.sin((q - 1.3) / .4 * Math.PI)) * 5 : (b > 0 && b < 1) || (a > 0 && a < 1) ? Math.abs(Math.sin(q * 16)) * 2 : 0, gx = FX - 28 - 4 * a - 30 * b, gy = 146 - 10 * a + 8 * b; ctx.drawImage(gd, Math.round(gx), Math.round(gy - gd.height - hop));
    if (q > -1.1 && q < -.45) { const ax = Math.round(gx + gd.width / 2 - 13), ay = Math.round(gy - gd.height - 13); R(o, ax - 2, ay, 7, 11); R('#ffd24a', ax, ay + 2, 3, 4); R('#ffd24a', ax, ay + 7, 3, 2); } }
  // 從下一區飄過來的
  if (q > .9) for (let i = 0; i < 34; i++) { const t = q - .9 - (i % 12) * .16; if (t < 0 || t > 2.2) continue; const X = FX + 6 + (i * 29) % 60 - (16 + (i * 37) % 40) * t, Y = 92 + (i * 23) % 40 + 6 * t + Math.sin(t * 5 + i) * 4; ctx.globalAlpha = Math.min(1, (2.2 - t) * 2, t * 4); R(GW_LOOKS[n].bits[i % 4], X, Y, Math.floor(t * 6 + i) % 2 ? 3 : 2, 2); } ctx.globalAlpha = 1;
  if (T.txt && p > T.txt && p < T.pan + .7) { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = `往${ZONES[n].n}的路開了！`, tw = Math.ceil(ctx.measureText(t).width), tx = Math.round(x0 - 22 - tw / 2), ty = Math.round(76 - Math.min(1, (p - T.txt) * 4) * 4); R(o, tx - 6, ty - 10, tw + 12, 15); R('#fff8e4', tx - 4, ty - 8, tw + 8, 11); ctx.fillStyle = o; ctx.fillText(t, tx, ty); } }
// 守門倒下散出來的碎片：[顏色, 寬, 高, 會飄]，照 GATE_N 的順序
const GW_BITS = [
  [['#c9a64a', 2, 1], ['#e8cf6a', 2, 1]],                                                   // 稻草人大王：稻草
  [['#f4f0e4', 5, 1, 1], ['#5e8a3a', 2, 2, 1], ['#f4f0e4', 1, 4, 1], ['#b5703a', 2, 2, 1]],   // 毒蛛女皇：蛛絲、落葉
  [['#e6d8b0', 4, 2, 1], ['#d8b060', 1, 1], ['#cbb98a', 3, 2, 1], ['#e8c880', 1, 1]],         // 法老木乃伊：布條、沙
  [['#8a8078', 3, 3], ['#b0a698', 2, 2], ['#6a625c', 2, 3]],                                 // 巨石魔像：碎石
  [['#e0683c', 3, 2], ['#8fd0f0', 1, 2], ['#f4a070', 2, 2], ['#d8f0ff', 1, 1]],               // 巨鉗蟹王：殼、水花
  [['#bfe8ff', 2, 3], ['#ffffff', 1, 1, 1], ['#8cc8ee', 2, 2], ['#ffffff', 2, 2, 1]],         // 冰晶巨人：冰塊、雪花
];
// 野外畫面（世界座標，map.js 畫守門倒下之後）：「!」、稻草、寶箱和鑰匙
function gwDraw(now, view){ if (!GWIN || ZONES[GWIN.z].map !== view) return; const p = gwP(now), G = GWIN, d = G.left ? 1 : -1; if (p < 0) return;
  if (p < .7) { const x = Math.round(G.x), y = Math.round(G.y - 46 - Math.min(1, p * 8) * 4); ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 4, y - 16, 8, 14); ctx.fillRect(x - 4, y, 8, 7); ctx.fillStyle = '#ffd24a'; ctx.fillRect(x - 2, y - 14, 4, 10); ctx.fillRect(x - 2, y + 2, 4, 3); }
  if (p > .5 && p < 2.2) for (let i = 0; i < 14; i++) { const t = p - .5, B = GW_BITS[G.z] || GW_BITS[0], K = B[i % B.length], soft = K[3], vx = ((i * 37) % 11 - 5) * 9 + d * 10, vy = -30 - (i * 13) % 25,   // 碎片散開落地：每一區照守門換（第三階段清單第 8 條）
    x = G.x + (soft ? vx * .7 * t + Math.sin(t * 7 + i) * 3 : vx * t), y = G.y - 18 + vy * t + (soft ? 34 : 60) * t * t;   // 輕的（葉子、蛛絲、布條、雪花、黑煙）飄著掉
    if (y > G.y + 3) continue; ctx.globalAlpha = Math.max(0, 1 - t / 1.7); ctx.fillStyle = K[0]; ctx.fillRect(Math.round(x), Math.round(y), K[1], K[2]); } ctx.globalAlpha = 1;
  if (p > .8 && p < 3.6) { const t = clamp((p - .8) / .6, 0, 1), arc = Math.sin(t * Math.PI) * 22;   // 寶箱、鑰匙跳出來落地，閃一下
    gwChest(G.x + d * (6 + 12 * t), G.y + 4 - arc); gwKey(G.x + d * (2 + 22 * t), G.y - 2 - arc * 1.3);
    if (t >= 1 && Math.floor(now / 160) % 2) { ctx.fillStyle = '#fff8b0'; ctx.fillRect(Math.round(G.x + d * 18 - 9), Math.round(G.y - 10), 2, 2); ctx.fillRect(Math.round(G.x + d * 24 + 6), Math.round(G.y - 14), 2, 2); } }
  if (G.tre && p > 1 && p < 3.6) { const im = typeof cxImg === 'function' && TRE_IMG[G.tre] ? cxImg(TRE_IMG[G.tre]) : null, t = clamp((p - 1) / .6, 0, 1), arc = Math.sin(t * Math.PI) * 30, x = Math.round(G.x + d * (10 + 30 * t) - 8), y = Math.round(G.y - 13 - arc);   // §E2-守（方絢 1/1）：這一區的寶物晚寶箱一點跳出來，落在寶箱再外面一點（離他遠的那一邊，不疊在他身上），四角閃星星（寶物圖示本來就是兩格粗外框）
    if (im) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, x, y, 16, 16); ctx.imageSmoothingEnabled = sm; }
    if (t >= 1) { const k = Math.floor(now / 160) % 4; ctx.fillStyle = '#fff8b0'; [[-3, -2], [17, 1], [15, 15], [-2, 13]].forEach((q, i) => { if ((i + k) % 2 === 0) ctx.fillRect(x + q[0], y + q[1], 2, 2); }); } }
  if (p > gwTm().say) gwSay(); }
function gwSay(){ const G = GWIN; if (!G || G.said) return; G.said = 1; GW_ASK = performance.now() + 3600;   /* 他這句說完 */ const h = H(), nx = ZONES[Math.min(6, G.z + 1)].n; if (typeof zoneNews === 'function') zoneNews(G.z);
  gladSay(G.z === 1 ? `${nx}，我來了！` : pickS(h && ['brave', 'hot'].includes(h.trait) ? [`${nx}，我來了！`, '路開了！走走走！'] : h && h.trait === 'careful' ? ['……路開了。先回去準備好再進去。', `${nx}……看起來不好惹。`] : [`過去了！老闆，${nx}我來了`, '守門被我打倒了！路開了！'])); }
// 畫面上（螢幕座標，map.js drawResBanner 旁邊）：白閃、橫幅、跳過提示
const gwTop = G => G.ty ?? (G.ty = akTop());   // 兩塊牌子掛在左上小窗正下方（方絢 1/2），這一場只量一次，不跟著小窗開關跳
function gwOverlay(now){ if (!GWIN) return; const p = gwP(now), G = GWIN; if (p < 0) return;
  if (p < .35) { ctx.fillStyle = `rgba(255,255,255,${.75 * (1 - p / .35)})`; ctx.fillRect(0, 0, 360, SH); }
  if (p > .9 && p < 3.4) { const yb = Math.round(Math.max(SH * .26, gwTop(G) + 4)), hb = 50, a = clamp((p - .9) / .25, 0, 1), b = clamp((p - 3.15) / .25, 0, 1), x0 = Math.round(360 * b), x1 = Math.round(360 * a);
    if (x1 > x0) { ctx.save(); /* §K-順-7-補2：不裁切，牌子才蓋得掉後面的名字 */ ctx.translate(Math.round(-310 * (1 - a) + 310 * b), 0);   // §美-1 v23.09（第 13 條）：整條紅色平塗換成米色底、粗框的牌子，紅色標題（照樣從左邊滑進來、往右邊收走）
      akSign(62, yb - 4, 236, hb + 8); akTitle('打倒了！', 180, yb + 23, 21, '#e8483a');
      ctx.font = '12px Cubic11, sans-serif'; ctx.fillStyle = '#3f2631'; const t2 = `${ZONES[G.z].n}的守門　${GATE_N[G.z]}`; ctx.fillText(t2, 180 - ctx.measureText(t2).width / 2, yb + 41); ctx.restore(); } }
  { const T = gwTm(), q = p - T.ttl + .35, L = T.back - T.ttl + .35; if (q > .35 && q < L) {   // 下一區的名字：從上面掉下來彈一下，換場景前收起來
    const a = clamp((q - .35) / .3, 0, 1), b = clamp((q - L + .25) / .25, 0, 1), y0 = Math.max(SH * .2, gwTop(G)), y = Math.round(y0 - (y0 + 76) * (1 - gwEz(a)) - (y0 + 76) * gwEz(b) + (a >= 1 && q < .85 ? Math.sin((q - .65) / .2 * Math.PI) * 4 * (1 - (q - .65) / .2) : 0)), n = ZONES[Math.min(6, G.z + 1)].n;
    akSign(80, y, 200, 66); ctx.font = '12px Cubic11, sans-serif'; ctx.fillStyle = '#3f2631'; const t = '新的地方'; ctx.fillText(t, 180 - ctx.measureText(t).width / 2, y + 17); akTitle(n, 180, y + 51, 28, GW_LOOKS[G.z + 1].ti); } }
  if (p > .4 && p < gwEnd() - .3) { ctx.font = '9px Cubic11, sans-serif'; ctx.fillStyle = 'rgba(241,236,224,.75)'; const t = '點一下畫面跳過'; ctx.fillText(t, 352 - ctx.measureText(t).width, SH - 8); } }
// 點一下畫面跳過（頓格那一下不算，免得打到最後一下時剛好在點）
let GW_EAT = 0;   // 跳過那一下的 click 也吞掉，不然同一下點到地圖上的東西
cv.addEventListener('pointerdown', e => { const p = gwP(performance.now()); if (GWIN && p > gwEnd()) { gwSay(); GWIN = null; } if (!GWIN || p < .35) return; if (gwPan()) { cam.snap = 1; scnFade(); } gwSay(); GWIN = null; GW_EAT = performance.now(); e.stopImmediatePropagation(); e.preventDefault(); }, true);
cv.addEventListener('click', e => { if (performance.now() - GW_EAT < 600) { GW_EAT = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
// ---------- 王都右邊的城門：往荒地的路（map.js drawCapital 叫） ----------　§K0-3
// 荒地還沒開：門關著、門閂上著、守衛站在門前；打贏森林守門那一刻：守衛嚇一跳讓開 → 門往兩邊拉開、風沙吹進來 → 「往荒地的路開了！」；之後門一直開著（外框 2 格粗）
function gwCapGate(){ const on = gwCap(), p = on ? gwP(performance.now()) - GW_CAP : 0, x = Math.round(CAP.x1 - 64), g = CAPG[0] - 4, o = '#3f2631', W = 20, H0 = 46, R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  const open = !on && zoneOpen(2), k = on ? clamp((p - 1.1) / .9, 0, 1) : open ? 1 : 0, m = on ? clamp((p - .6) / .5, 0, 1) : open ? 1 : 0;   // k：門開多少；m：守衛讓開多少
  // 石頭門框、藍色塔頂
  R(o, x - W - 10, g - H0 - 14, 2 * W + 20, H0 + 16); R('#b9ab98', x - W - 8, g - H0 - 12, 2 * W + 16, H0 + 12); R('#d8cbb6', x - W - 8, g - H0 - 12, 2 * W + 16, 2);
  for (let r = 0; r < 7; r++) { R('#8f806c', x - W - 8, g - H0 + 2 + r * 7, 6, 1); R('#8f806c', x + W + 2, g - H0 + 2 + r * 7, 6, 1); } for (let i = 0; i < 7; i++) R('#8f806c', x - W - 6 + i * 8, g - H0 - 10, 1, 8);
  [-1, 1].forEach(s => { const bx = x + s * (W + 5); R(o, bx - 7, g - H0 - 22, 14, 10); R('#4f8ad8', bx - 5, g - H0 - 20, 10, 7); R('#8fc0f4', bx - 5, g - H0 - 20, 10, 2); });
  ctx.save(); ctx.beginPath(); ctx.rect(x - W, g - H0, 2 * W, H0); ctx.clip();
  if (k > 0) {   // 門洞後面：荒地的天空、沙丘、小路、仙人掌、骨頭
    R('#f6d79a', x - W, g - H0, 2 * W, H0); R('#fbe8bd', x - W, g - H0, 2 * W, 14); R('#fff6d8', x + 5, g - H0 + 6, 8, 8);
    ctx.fillStyle = '#dcae66'; ctx.beginPath(); ctx.moveTo(x - W, g - 14); for (let i = 0; i <= 2 * W; i += 2) ctx.lineTo(x - W + i, g - 17 - Math.round(Math.sin(i / 7) * 4)); ctx.lineTo(x + W, g); ctx.lineTo(x - W, g); ctx.fill();
    R('#c8944c', x - W, g - 9, 2 * W, 9); ctx.fillStyle = '#f0cd88'; ctx.beginPath(); ctx.moveTo(x - 3, g - 15); ctx.lineTo(x + 3, g - 15); ctx.lineTo(x + 13, g); ctx.lineTo(x - 13, g); ctx.fill();
    { const cx = x - 13, cy = g - 7; R(o, cx - 3, cy - 17, 8, 18); R(o, cx - 7, cy - 12, 6, 9); R(o, cx + 3, cy - 14, 6, 8); R('#5aa04a', cx - 1, cy - 15, 4, 15); R('#5aa04a', cx - 5, cy - 10, 2, 5); R('#5aa04a', cx - 5, cy - 7, 5, 2); R('#5aa04a', cx + 5, cy - 12, 2, 4); R('#5aa04a', cx + 2, cy - 9, 5, 2); R('#86c86a', cx - 1, cy - 15, 1, 15); }
    { const bx = x + 9, by = g - 5; R(o, bx, by - 5, 9, 6); R('#f4ecd8', bx + 2, by - 3, 5, 3); R(o, bx + 3, by - 2, 1, 1); } }
  const sh = Math.round(k * (W - 3)); [[-1, x - W - sh], [1, x + sh]].forEach(([s, dx]) => { R(o, dx, g - H0, W, H0); R('#8b5a34', dx + (s < 0 ? 0 : 2), g - H0 + 2, W - 2, H0 - 2); for (let i = 0; i < 4; i++) R('#6d4326', dx + 3 + i * 5, g - H0 + 2, 1, H0 - 2);
    R('#aeb8c4', dx, g - H0 + 9, W, 3); R('#aeb8c4', dx, g - 12, W, 3); R(o, dx, g - H0 + 12, W, 1); R(o, dx, g - 9, W, 1); });
  ctx.restore(); if (k <= 0) { R(o, x - 7, g - 26, 14, 9); R('#f2c14e', x - 5, g - 24, 10, 5); R(o, x - 1, g - 23, 2, 3); }   // 門閂
  if (k > 0) { const L = Math.round(k * 56); [[1, -3], [.86, -1], [.66, 1]].forEach(([q, y], i) => R(['#d9b06a', '#e6c07a', '#f3d79a'][i], x - L * q / 2, g + y + 1, L * q, 3)); }   // 地上的沙
  const gd = rideCanvas('guard', 'wild'), gx = x - gd.width / 2 - Math.round(m * 38); ctx.drawImage(gd, Math.round(gx), CAPG[0] - gd.height + 2);
  if (!on) return;
  if (p >= .5 && p < 1) { R(o, gx + 7, CAPG[0] - gd.height - 9, 7, 11); R('#ffd24a', gx + 9, CAPG[0] - gd.height - 7, 3, 4); R('#ffd24a', gx + 9, CAPG[0] - gd.height - 2, 3, 2); }   // 守衛頭上的「!」
  if (k > 0 && p < 3.3) { const a = clamp((p - 1.2) / 1.6, 0, 1); ctx.globalAlpha = .85 * (1 - a * .6) * clamp((3.3 - p) / .4, 0, 1);   // 風沙吹出來
    for (let i = 0; i < 26; i++) R(i % 3 ? '#f0d49a' : '#fff0c8', x + ((i * 53) % 40 - 20) * (1 + a * 1.7), g - 2 - ((i * 29) % 30) * (.4 + a * .6), i % 4 ? 3 : 6, i % 2 ? 1 : 2); ctx.globalAlpha = 1; }
  if (p > 1.9) { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = `往${ZONES[2].n}的路開了！`, tw = ctx.measureText(t).width, ty = g - H0 - 34; R(o, x - tw / 2 - 6, ty - 10, Math.ceil(tw) + 12, 15); R('#fff8e4', x - tw / 2 - 4, ty - 8, Math.ceil(tw) + 8, 11); ctx.fillStyle = o; ctx.fillText(t, Math.round(x - tw / 2), ty); } }
// v23.09（第三階段重跑）：「打倒了守門」「升格」「撿到寶箱」這幾則訊息，等畫面上橫幅刷出來才顯示；錢和結果照舊當下算好。只是先不畫，存檔裡一直都有
let GW_HOLD = null;   // { L:這次打贏寫的訊息, to:最晚幾點放出來 }
const gwHeld = m => !!GW_HOLD && GW_HOLD.L.has(m) && !!GWIN && gwP(performance.now()) < .9 && performance.now() < GW_HOLD.to;
{ const w0 = gateWin; gateWin = function(){ const last = S.msgs[S.msgs.length - 1], r = w0.apply(this, arguments);
  if (!offline && GWIN) { const i = S.msgs.lastIndexOf(last); GW_HOLD = { L:new Set(S.msgs.slice(i + 1).filter(m => m.k.startsWith('ev'))), to:performance.now() + 8000 }; renderFeed(true);
    const t = setInterval(() => { if (GW_HOLD && S && [...GW_HOLD.L].some(gwHeld)) return; clearInterval(t); GW_HOLD = null; if (S) renderFeed(true); }, 200); } return r; }; }
// 慶祝一收掉馬上問（10 倍速時他一下就到家、開始講別的，不能等每 2 秒那個）：轉職排最前面
{ let was = 0; setInterval(() => { try { if (!S || offline) return; if (gwHold()) { was = (S.qq || []).length ? 1 : 0; return; } if (!was) return; const Q = S.qq || [], i = Q.findIndex(q => q.key === 'job'); if (i < 0) { was = 0; return; } if (S.q) return;
  if (i > 0) Q.unshift(Q.splice(i, 1)[0]); if (qNext()) { was = 0; if (typeof popMark === 'function') popMark(); renderReplies(); renderAll(); } } catch (e) { console.error(e); } }, 80); }
// 演到一半離開很久（要補算好幾週）：先記好「開放了」、收掉這段，不要過了幾週才說「過去了」（tufa2.js tfFlushOff 叫）
const gwLate = () => { if (GWIN || !S || S.zOpen == null) return; const z = [5, 4, 3, 2, 1, 0].find(i => S.gateWon && S.gateWon[i]); if (z != null) zoneNews(z); };   // 演到一半就關掉遊戲：「開放了」還沒報的補上（報過的 zoneNews 自己會擋）
function gwFlush(){ if (!GWIN) { gwLate(); return; } const z = GWIN.z, said = GWIN.said; GWIN = null; GW_ASK = 0; cam.snap = 1; if (!said) zoneNews(z); }
// 演到一半重新整理：演出不重來，讀檔後把「開放了」補上（只補最遠那一區）
{ const t = setInterval(() => { if (!S || offline || document.getElementById('opCv')) return; clearInterval(t); try { gwLate(); } catch (e) { console.error(e); } }, 1000); }
